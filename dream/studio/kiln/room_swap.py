"""Offline test only. Read a known tour or GLB, write to build/study.
Refuses other releases. No credential, service or production publishing actions.
The existing room deletes the root transform. Retain the scale on its children.
"""
from pathlib import Path
import argparse,copy,hashlib,json,base64
from glb import load_glb,glb,Writer,read_accessor
from measure import mip
import io
from PIL import Image
import numpy as np
ROOT=Path(__file__).resolve().parent
B=ROOT/'build'
S=B/'study'
TOUR='b6c200384671b3340ed1c9ac8d4ed45469a0ad30712e37efcff06586e2d22757'
SOURCE='f1cbf080492990e02b041607c84fb4af9092fe3c0d921be1b4642bdb9feb64ff'
PREFIX=b'data:model/gltf-binary;base64,'
SLOTS=dict(RiverEwer='Tide',RiverBowl='Reeds',RiverSaucer='Lotus',TeaOfferings=None)
COUNT=dict(RiverEwer=2,RiverBowl=12,RiverSaucer=12,TeaOfferings=2)
# Measure with seat.mjs after the real room's 90 Hz Rapier bodies settle.
# A 12 mm high saucer seat on a 448 mm mat, 482 mm ewer stand.
OFF={'RiverEwer':1.10,'RiverBowl':3.10}
DIM=[267/238,(207-OFF['RiverEwer'])/180,148/130]
CUP=[1,(65-OFF['RiverBowl'])/64,1]
def read(path):
    raw=path.read_bytes()
    if path.suffix.lower()=='.glb':return raw,None
    assert hashlib.sha256(raw).hexdigest()==TOUR,'Use the pinned archive, not a live export.'
    start=raw.index(PREFIX+b'Z2xURg',80000000)+len(PREFIX)
    n=((1781248+2)//3)*4
    return base64.b64decode(raw[start:start+n],validate=True),(raw[:start],raw[start+n:])
def report(raw):
    a,b=load_glb(raw)
    out=dict(bytes=len(raw),sha256=hashlib.sha256(raw).hexdigest(),draws=0,submitted=0,stored=0,mips=0,images=[],slots={})
    for j in a['scenes'][0]['nodes']:
        root=a['nodes'][j]
        name=root['name']
        assert name in SLOTS
        tris=calls=0;cloud=[]
        for idx in root['children']:
            part=a['nodes'][idx]
            for p in a['meshes'][part['mesh']]['primitives']:
                calls+=1
                tris+=len(read_accessor(a,b,p['indices']))//3
                cloud.extend(read_accessor(a,b,p['attributes']['POSITION'])*part.get('scale',[1,1,1])+part.get('translation',[0,0,0]))
        out['draws']+=calls
        out['submitted']+=COUNT[name]*tris
        out['stored']+=tris
        out['slots'][name]=dict(calls=calls,triangles=tris,instances=COUNT[name],
                              bounds_mm=np.round(np.array([np.min(cloud,0),np.max(cloud,0)],float)*1000,3).tolist())
    assert set(out['slots'])==set(SLOTS)
    for entry in a['images']:
        v=a['bufferViews'][entry['bufferView']]
        image=Image.open(io.BytesIO(b[v.get('byteOffset',0):][:v['byteLength']]))
        out['images'].append(image.size);out['mips']+=mip(*image.size)
    return out
def replace(raw,folder):
    original,buf=load_glb(raw)
    old={v['name']:v for v in original['nodes']}
    out=Writer({})
    out.d['extensionsUsed']=['KHR_materials_clearcoat']
    out.d['scenes'][0]['name']='Room test, offline'
    for slot,choice in SLOTS.items():
        slotRoot=old[slot]
        root=dict(name=slot,children=[],translation=slotRoot['translation'])
        out.d['scenes'][0]['nodes'].append(len(out.d['nodes']))
        out.d['nodes'].append(root)
        if choice:
            d,b=load_glb((folder/(choice+'.glb')).read_bytes())
            base=d['nodes'][0]
            assert base['name']==choice
        else:
            d,b=original,buf
            base=slotRoot
        def view(v):
            a=d['bufferViews'][v]
            assert 'byteStride' not in a
            src=b[a.get('byteOffset',0):][:a['byteLength']]
            return out.view(src,a.get('target'))
        def accessor(j):
            val=d['accessors'][j].copy()
            val['bufferView']=view(val['bufferView'])
            out.d['accessors'].append(val)
            return len(out.d['accessors'])-1
        materials={}
        def paint(i):
            if i in materials:return materials[i]
            m=copy.deepcopy(d['materials'][i])
            for k in ('baseColorTexture','metallicRoughnessTexture','normalTexture'):
                v=m.get(k,m['pbrMetallicRoughness'].get(k))
                if v is None:continue
                t=d['textures'][v['index']]
                assert not t.get('sampler')
                im=d['images'][t['source']].copy()
                im['bufferView']=view(im['bufferView'])
                v['index']=len(out.d['textures'])
                out.d['textures'].append(dict(source=len(out.d['images'])))
                out.d['images'].append(im)
            materials[i]=len(out.d['materials'])
            out.d['materials'].append(m)
            return materials[i]
        for idx in base['children']:
            child=d['nodes'][idx].copy()
            assert set(child).issubset({'name','extras','mesh'})
            m=copy.deepcopy(d['meshes'][child['mesh']])
            for p in m['primitives']:
                p['indices']=accessor(p['indices'])
                p['attributes']={k:accessor(a) for k,a in p['attributes'].items()}
                p['material']=paint(p['material'])
            if slot in OFF:
                child['scale']=DIM if slot=='RiverEwer' else CUP
                child['translation']=[0,OFF[slot]*.001,0]
            child['mesh']=len(out.d['meshes'])
            out.d['meshes'].append(m)
            root['children'].append(len(out.d['nodes']))
            out.d['nodes'].append(child)
    # A renderer may instance these children but the interaction still moves the whole pot.
    assert np.allclose(np.array([238,180,0])*DIM+[0,OFF['RiverEwer'],0],[267,207,0])
    assert abs(CUP[1]*64+OFF['RiverBowl']-65)<1.e-5
    return glb(out.d,out.bin)
def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('source',type=Path)
    ap.add_argument('--edition',choices=['relay','play','full'],default='relay')
    args=ap.parse_args()
    raw,html=read(args.source)
    assert hashlib.sha256(raw).hexdigest()==SOURCE,'The Tea House service contract changed. Recheck it.'
    S.mkdir(exist_ok=True)
    replacement=replace(raw,B/('' if args.edition=='full' else args.edition))
    reports={}
    for label,data in [('baseline',raw),(args.edition,replacement)]:
        item=report(data)
        reports[label]=item
        print(label,item['stored'],item['draws'],item['submitted'],item['bytes'],item['mips'])
        path=S/(label+'.glb')
        if path.resolve()==args.source.resolve():raise ValueError('Keep the input outside build/study.')
        path.write_bytes(data)
        if html:
            page=S/(label+'.html')
            assert page.resolve()!=args.source.resolve()
            with page.open('wb') as dst:
                dst.write(html[0]);dst.write(base64.b64encode(data));dst.write(html[1])
    assert reports['baseline']['slots']['TeaOfferings']==reports[args.edition]['slots']['TeaOfferings']
    (S/(args.edition+'.json')).write_text(json.dumps(reports,indent=2)+'\n')
if __name__=='__main__':main()
