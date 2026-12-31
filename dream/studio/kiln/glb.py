"""Rigid glTF 2.0. Input Z-up metres in Blender, output right-handed Y-up.
A Writer is single-use. No encoders or hosting requests are hidden here.
"""
import hashlib
import json
import struct
from pathlib import Path
import numpy as np

ROT = np.array(((1,0,0),(0,0,-1),(0,1,0)),dtype=np.float32)

def load_glb(data):
    magic,ver,length,n,kind=struct.unpack_from('<4sIII4s',data)
    assert (magic,ver,length,kind)==(b'glTF',2,len(data),b'JSON')
    doc=json.loads(data[20:20+n])
    size,kind=struct.unpack_from('<I4s',data,20+n)
    assert kind==b'BIN\0' and 28+n+size==length
    assert len(doc['buffers'])==1 and 'uri' not in doc['buffers'][0]
    return doc,data[28+n:28+n+doc['buffers'][0]['byteLength']]

def glb(d,b):
    d['buffers']=[dict(byteLength=len(b))]
    raw=json.dumps(d,ensure_ascii=False,allow_nan=False,separators=(',',':')).encode('utf8')
    raw+=b' '*(-len(raw)%4)
    b=bytes(b)+b'\0'*(-len(b)%4)
    return (struct.pack('<4sIII4s',b'glTF',2,28+len(raw)+len(b),len(raw),b'JSON')+raw+
            struct.pack('<I4s',len(b),b'BIN\0')+b)

def read_accessor(doc,buf,index):
    acc=doc['accessors'][index]
    view=doc['bufferViews'][acc['bufferView']]
    dtype=np.dtype({5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'}[acc['componentType']])
    n={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[acc['type']]
    offset=view.get('byteOffset',0)+acc.get('byteOffset',0)
    step=view.get('byteStride',dtype.itemsize*n)
    a=np.ndarray((acc['count'],n),dtype,buf,offset,(step,dtype.itemsize))
    return a.reshape(-1) if n==1 else a

class Writer:
    def __init__(self,registry,paints=None):
        self.d=dict(asset={'version':'2.0','generator':'Hundred Schools · Kiln 1'},
                    scene=0,scenes=[dict(name='Old Null’s collection',nodes=[])],nodes=[],meshes=[],
                    materials=[],accessors=[],bufferViews=[],images=[],textures=[])
        self.bin=bytearray()
        self.registry=registry
        self.maps=paints
        self.mats={}
        self.textures={}
        self.cost={}

    def view(self,data,t=None):
        self.bin.extend(b'\0'*(-len(self.bin)%4))
        a=dict(buffer=0,byteOffset=len(self.bin),byteLength=len(data))
        if t:a['target']=t
        self.bin.extend(data)
        self.d['bufferViews'].append(a)
        return len(self.d['bufferViews'])-1

    def texture(self,name):
        if name not in self.textures:
            p=Path(name)
            data=(self.maps/p).read_bytes() if not isinstance(self.maps,dict) else self.maps[name]
            i=len(self.d['textures'])
            self.d['images'].append(dict(name=p.stem,bufferView=self.view(data),
                                        mimeType='image/jpeg' if p.suffix in ('.jpg','.jpeg') else 'image/png'))
            self.d['textures'].append(dict(source=i))
            self.textures[name]=i
        return dict(index=self.textures[name])

    def material(self,key):
        if key in self.mats:return self.mats[key]
        spec=self.registry[key]
        params=dict(metallicFactor=spec['metal'],roughnessFactor=spec['rough'])
        rec=dict(name=key,pbrMetallicRoughness=params)
        if spec.get('map'):params['baseColorTexture']=self.texture(spec['map'])
        if spec.get('normal'):
            rec['normalTexture']={**self.texture(spec['normal']),"scale":spec['strength']}
        if spec.get('coat'):
            rec['extensions']=dict(KHR_materials_clearcoat=dict(clearcoatFactor=spec['coat'],
                                                               clearcoatRoughnessFactor=spec.get('coatRough',.18)))
            used=self.d.setdefault('extensionsUsed',[])
            if 'KHR_materials_clearcoat' not in used: used.append('KHR_materials_clearcoat')
        if spec.get('emit'):
            rec['emissiveFactor']=spec['emit']
            if spec.get('map'):rec['emissiveTexture']=self.texture(spec['map'])
        if spec.get('double'):rec['doubleSided']=True
        if spec.get('mr'):
            params['metallicRoughnessTexture']={**self.texture(spec['mr']),'texCoord':spec.get('mrCoord',1)}
        self.mats[key]=len(self.d['materials'])
        self.d['materials'].append(rec)
        return self.mats[key]

    def accessor(self,a,kind=5126,normalized=False,pos=False):
        raw=np.ascontiguousarray(a,dtype={5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'}[kind])
        shape=raw.shape
        spec=dict(bufferView=self.view(raw.tobytes(),34963 if raw.ndim==1 else 34962),
                  componentType=kind,count=shape[0],type=('SCALAR' if raw.ndim==1 else 'VEC'+str(shape[1])))
        if normalized:spec['normalized']=True
        if pos:spec.update(min=raw.min(axis=0).tolist(),max=raw.max(axis=0).tolist())
        self.d['accessors'].append(spec)
        return len(self.d['accessors'])-1

    def add(self,art):
        name=art.id
        theta=art.meta['yaw']*.5
        root=dict(name=name,children=[],extras=art.meta,translation=art.meta['origin'],
                  rotation=[0.,float(np.sin(theta)),0.,float(np.cos(theta))])
        self.d['scenes'][0]['nodes'].append(len(self.d['nodes']))
        self.d['nodes'].append(root)
        stats=self.cost[name]=dict(vertices=0,triangles=0,draws=0)
        groups={}
        for p in art.parts:
            groups.setdefault(p.group,{}).setdefault(p.mat,[]).append(p)
        for group,paints in groups.items():
            prim=[]
            pivot=np.array(getattr(art,'pivots',{}).get(group,[0.,0.,0.]))*.001
            for key,parts in paints.items():
                pos,nor,uv,rgb=[np.concatenate([getattr(p,k) for p in parts]) for k in ('pos','nor','uv','color')]
                offsets=np.cumsum([0]+[len(p.pos) for p in parts][:-1])
                ix=np.concatenate([p.faces.ravel()+n for p,n in zip(parts,offsets)])
                assert np.isfinite(pos).all() and np.isfinite(nor).all() and np.isfinite(uv).all()
                assert ix.min()>=0 and ix.max()<len(pos) and np.allclose(np.linalg.norm(nor,axis=1),1,atol=1e-4)
                assert uv.min()>=-1.e-6 and uv.max()<=1.00001,(name,key,uv.min(),uv.max())
                packed=np.column_stack([np.clip(np.rint(rgb*255),0,255),np.full(len(rgb),255)])
                attr=dict(POSITION=self.accessor((pos-pivot)@ROT,pos=True),
                          NORMAL=self.accessor(nor@ROT),COLOR_0=self.accessor(packed,5121,True))
                if self.registry[key].get('map') or self.registry[key].get('normal') or self.registry[key].get('mrCoord')==0:
                    attr['TEXCOORD_0']=self.accessor(np.rint(np.clip(uv,0,1)*65535),5123,True)
                if self.registry[key].get('mr') and self.registry[key].get('mrCoord',1)==1:
                    uv2=np.concatenate([p.uv2 for p in parts])
                    attr['TEXCOORD_1']=self.accessor(np.rint(np.clip(uv2,0,1)*65535),5123,True)
                if self.registry[key].get('normal'):
                    attr['TANGENT']=self.accessor(np.concatenate([p.tangent() for p in parts]))
                prim.append(dict(attributes=attr,material=self.material(key),
                                 indices=self.accessor(ix,5123 if len(pos)<65535 else 5125)))
                stats['vertices']+=len(pos)
                stats['triangles']+=len(ix)//3
                stats['draws']+=1
            obj=name+' · '+group
            root['children'].append(len(self.d['nodes']))
            part=dict(name=obj,mesh=len(self.d['meshes']),extras={'part':group})
            if pivot.any():part['translation']=(pivot@ROT).tolist()
            self.d['nodes'].append(part)
            self.d['meshes'].append(dict(name=obj,primitives=prim))
        verts=np.concatenate([p.pos for p in art.parts])@ROT
        stats['bounds_mm']=np.round(1000*np.stack((verts.min(0),verts.max(0))),3).tolist()

    def save(self,file):
        for k in ('images','textures'):
            if not self.d.get(k):self.d.pop(k,None)
        file.parent.mkdir(parents=True,exist_ok=True)
        data=glb(self.d,self.bin)
        file.write_bytes(data)
        return dict(bytes=len(data),sha256=hashlib.sha256(data).hexdigest(),
                    triangles=sum(r['triangles'] for r in self.cost.values()),
                    draws=sum(r['draws'] for r in self.cost.values()),images=len(self.textures))
