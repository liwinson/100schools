"""Optional. Inspect the two archived vendor outputs, never call the services.
Use only with the two original files and the input picture. This is a tailored
repair, not a general remesher. Units after fitting are metres. Use an offline
viewer to judge the cuts, rear, mark, foot, and lid motion under hard light.
"""
import argparse,hashlib,io,json,subprocess
from pathlib import Path
from collections import defaultdict
import numpy as np
from PIL import Image
from scipy.sparse.csgraph import connected_components
from scipy.sparse import coo_matrix
from glb import Writer,load_glb,read_accessor,glb,ROT
from wheel import Part,Piece,unit
ROOT=Path(__file__).resolve().parent
B=ROOT/'build'
D=B/'external'
PINS={
'Tide.png':'ad2c613a1f371b125ed20c5bde9db253e91e1ef35604de10bbff9081a1911add',
'Tripo.glb':'547f35d183783d2f342ab480505a25febc707164bb67aba5626766de943453b7',
'Meshy.glb':'e6aa6806f1b1ed4ae8b0c8fd23cf0f7c2f53f791b6228426d5fba4ae03506b53'}
def connect(n,e):
    return connected_components(coo_matrix((np.ones(len(e)),tuple(e.T)),shape=(n,n)),directed=False)
def census(P,I):
    # Only the audit proxy is welded. Preserve all chart seams in the actual mesh.
    _,idx,ref=np.unique(P,axis=0,return_index=True,return_inverse=True)
    W=P[idx]
    f=ref[I]
    edges,c=np.unique(np.sort(f[:,[(0,1),(1,2),(2,0)]].reshape(-1,2),axis=1),axis=0,return_counts=True)
    n,labels=connect(len(W),edges)
    boundary=edges[c==1]
    open_verts=np.unique(boundary)
    ringlist=[]
    if len(boundary):
        assert np.all(np.bincount(boundary.ravel())[open_verts]==2)
        v,index=np.unique(boundary,return_inverse=True)
        count,loops=connect(len(v),index.reshape(-1,2))
        ringlist=[W[v[loops==i]] for i in range(count)]
    return labels[ref],ringlist,dict(unique=len(W),parts=n,open_edges=len(boundary),
              nonmanifold_edges=int((c>2).sum()),loops=sorted(len(r) for r in ringlist))
def fit(name,d,b):
    assert len(d['nodes'])==1 and len(d['meshes'])==1
    prim=d['meshes'][0]['primitives'][0]
    arrays=prim['attributes']
    values=lambda k:read_accessor(d,b,arrays[k]).astype(float)
    source=values('POSITION')
    S=np.array([[-1,0,0],[0,1,0],[0,0,-1]]) if name=='Meshy' else np.array([[0,0,1],[0,1,0],[-1,0,0]])
    R=source@S
    # The widest pair across the belly fixes the horizontal centre.
    lo,hi=R[np.argmin(R[:,2])],R[np.argmax(R[:,2])]
    base=(lo+hi)/2
    base[1]=R[:,1].min()
    factor=.238/np.ptp(R[:,1])
    points=(R-base)*factor
    norms=values('NORMAL')@S
    uv=values('TEXCOORD_0')
    indices=read_accessor(d,b,prim['indices']).astype(int).reshape(-1,3)
    assert np.linalg.det(S)==1 and (uv>=0).all() and (uv<=1).all()
    return points,norms,uv,indices,dict(rotation=S.tolist(),scale=factor,sourceOffset=base.tolist())
def resize_maps(d,b):
    # 1k colour and two 1k data maps. Re-normalize tangent-space detail after filtering.
    paint={}
    for slot,(name,quality) in enumerate([('paint.jpg',89),('rough.jpg',94),('pores.png',None)]):
        a=d['images'][d['textures'][slot]['source']]
        view=d['bufferViews'][a['bufferView']]
        image=Image.open(io.BytesIO(b[view.get('byteOffset',0):][:view['byteLength']])).convert('RGB')
        assert image.size==(2048,2048)
        image=image.resize((1024,1024),Image.Resampling.LANCZOS)
        buf=io.BytesIO()
        if quality:
            image.save(buf,format='JPEG',quality=quality,subsampling=0,optimize=True)
        else:
            v=unit(np.asarray(image).astype('f')-127.5)
            # The input detail is very fine. Keep 63 evenly spaced full-scale steps.
            q=np.round((v*.5+.5)*63)
            image=Image.fromarray(np.uint8(np.clip(np.rint(q*255/63),0,255)))
            image.save(buf,format='PNG',compress_level=9)
        paint[name]=buf.getvalue()
    return paint
def repair(obj,loops):
    # The three lathed join loops lie in just two horizontal planes.
    flat=[r for r in loops if np.ptp(r[:,1])<1.e-7]
    assert sorted(len(r)for r in flat)==[16,32,32]
    base,other,third=sorted(flat,key=lambda r:r[0,1])
    neck,lid=sorted([other,third],key=len,reverse=True)
    assert len(neck)==32 and len(lid)==16 and abs(neck[0,1]-lid[0,1])<1.e-6
    # Convert from glTF back into wheel space. Sort counter-clockwise in XY.
    def lathe(r):
        v=(r@ROT.T)*1000
        return v[np.argsort(np.arctan2(v[:,1],v[:,0]))]
    obj.group='body'
    obj.cap('Flat sole','Fill',lathe(base),'#9b7554',down=True)
    ring=lathe(neck)
    throat=ring*[.78,.78,1]-[0,0,5.1]
    obj.grid('Inner mouth','Fill',[np.vstack([a,a[0]]) for a in (ring,throat)],'#a5cbbb')
    obj.cap('Dark well','Fill',throat,'#203c34')
    obj.group='lid'
    obj.cap('Underside','Fill',lathe(lid),'#8cbca8',down=True)
    # Give the mating lips a 0.25 mm clearance. Do not hide this in the fit report.
    for p in obj.parts:
        if p.group=='lid':p.pos[:,2]+=.00025
def adjust(folder,name):
    file=folder/(name+'.glb')
    d,b=load_glb(file.read_bytes())
    P,N,U,I,xf=fit(name,d,b)
    lab,rings,old=census(P,I)
    old.update(xf)
    assert (old['parts'],old['open_edges'])==((1,0) if name=='Meshy' else (5,249))
    # Identify the independent top geometrically, not by the order of the indices.
    lid=lab[P[:,1].argmax()]
    separate=name=='Tripo'
    if separate:
        assert P[lab==lid,1].min()>.17 and np.sum(lab[I[:,0]]==lid)==328
    hold=np.zeros(len(P),np.uint8)
    for ax in range(3):
        hold[P[:,ax]==P[:,ax].min()]=1;hold[P[:,ax]==P[:,ax].max()]=1
    if rings:
        fixed={tuple(p)for r in rings for p in r}
        for i,p in enumerate(P):
            if tuple(p) in fixed:hold[i]=1
    request=dict(pos=P.ravel().tolist(),uv=U.ravel().tolist(),tri=I.ravel().tolist(),
                 target=2855 if separate else 3000,lock=hold.tolist())
    reduced=json.loads(subprocess.check_output(['node',str(ROOT/'simplify.mjs')],input=json.dumps(request).encode()))
    new=np.array(reduced['indices']).reshape(-1,3)
    assert np.all(lab[new]==lab[new[:,[0]]])
    print(name,len(new),old,flush=True)
    obj=Piece(name+'Fit',dict(yaw=0.,origin=[0.,0.,0.],id=name+'Fit',lid=61 if separate else 0))
    images=resize_maps(d,b)
    spec={'Fill':dict(metal=.0,rough=.37),'Scanned':dict(map='paint.jpg',mr='rough.jpg',mrCoord=0,
                      rough=1.,metal=1.,normal='pores.png',strength=.68,coat=.17,double=not separate)}
    for tag in (['body','lid'] if separate else ['body']):
        tri=new[(lab[new[:,0]]==lid)==(tag=='lid')] if separate else new
        ind,inv=np.unique(tri,return_inverse=True)
        obj.group=tag
        part=obj.add(name+' '+tag,'Scanned',P[ind]@ROT.T*1000,inv.reshape(-1,3),'#ffffff',uv=U[ind])
        part.nor=N[ind]@ROT.T
    if separate:repair(obj,rings)
    store=Writer(spec,images)
    store.add(obj)
    fitted=store.save(D/(obj.id+'.glb'))
    fitted.update(error=reduced['error'],added=144 if separate else 0)
    assert fitted['triangles']==len(new)+fitted['added']
    print(name,fitted,flush=True)
    return dict(source=old,fitted=fitted)
def run():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--inputs',type=Path,default=ROOT/'inputs')
    directory=ap.parse_args().inputs.resolve()
    for f,sha in PINS.items():
        assert hashlib.sha256((directory/f).read_bytes()).hexdigest()==sha,f
    D.mkdir(parents=True,exist_ok=True)
    report={name:adjust(directory,name)for name in ('Meshy','Tripo')}
    for name in report:
        # Preserve the unmodified original only under ignored build/external.
        (D/(name+'.glb')).write_bytes((directory/(name+'.glb')).read_bytes())
    (D/'surgery.json').write_text(json.dumps(report,indent=2)+'\n')
if __name__=='__main__':run()
