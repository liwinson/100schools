"""Blender readback tests. Mechanism contacts, not rigid-body scores."""
from pathlib import Path
import sys,math,json
from collections import Counter
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
ROOT=Path(__file__).resolve().parent
sys.path.insert(0,str(ROOT))
from glb import load_glb,read_accessor,ROT
from service import CAT,FACTORY
B=ROOT/'build'
def geometry(directory,key,light=False):
    data=directory.joinpath(key+'.glb').read_bytes()
    doc,buf=load_glb(data)
    source=FACTORY[key](light=light)
    parts={}
    allnames=[]
    for obj in doc['nodes'][1:]:
        name=obj['extras']['part']
        base=np.array(obj.get('translation',[0,0,0]))@ROT.T*1000
        group=[p for p in source.parts if p.group==name]
        ps=[];fs=[];tags=[]
        for prim in doc['meshes'][obj['mesh']]['primitives']:
            mat=doc['materials'][prim['material']]['name']
            v=read_accessor(doc,buf,prim['attributes']['POSITION'])@ROT.T*1000+base
            f=read_accessor(doc,buf,prim['indices']).reshape(-1,3)
            sub=[p for p in group if p.mat==mat]
            if not sub:sub=group
            orig=np.concatenate([p.pos for p in sub])*1000
            assert orig.shape==v.shape and np.allclose(v,orig,atol=.00005)
            fs.extend(f.astype(int)+len(ps));ps.extend(v)
            tags.extend(p.name for p in sub for t in p.faces)
        assert len(tags)==len(fs)
        parts[name]=(np.asarray(ps),np.asarray(fs),np.array(tags))
    return parts
def tree(obj,x=0,y=0,z=0,theta=0):
    verts,faces,tags=obj
    xy=np.array([[math.cos(theta),math.sin(theta),0],[-math.sin(theta),math.cos(theta),0],[0,0,1]])
    return BVHTree.FromPolygons(verts@xy+[x,y,z],faces,all_triangles=True),tags
def hits(a,b):
    overlap=a[0].overlap(b[0])
    return Counter(str(a[1][i])+' vs '+str(b[1][j]) for i,j in overlap)
def check(directory,light=False):
    report={};parts={};world={}
    issues={};seats={}
    for key in (['Tide','Reeds','Lotus'] if light else FACTORY):
        p=geometry(directory,key,light)
        parts[key]=p
        if 'lid' in p:
            base=tree(p['body'])
            rows={}
            for h in range(0,CAT[key]['lid']+1,1):
                h0=h
                c=hits(base,tree(p['lid'],z=h0))
                if c:
                    for issue in c:rows.setdefault(issue,[]).append(h)
            if rows:issues[key]=dict((k,(min(v),max(v))) for k,v in rows.items())
            report[key+'-positions']=CAT[key]['lid']+1
        x,z,y=CAT[key]['origin'];t=CAT[key]['yaw']
        world[key]={k:tree(v,x*1000,-y*1000,z*1000,t)for k,v in p.items()}
    for i,(key,groups) in enumerate(world.items()):
        for name,other in list(world.items())[i+1:]:
            cross=Counter()
            for a in groups.values():
                for b in other.values():cross.update(hits(a,b))
            pair=key+'/'+name
            if cross:
                top,bottom=(key,name) if CAT[key].get('stand')==name else (name,key)
                if CAT[top].get('stand')==bottom:
                    # Sole and level support intentionally share one plane.
                    x,z,y=CAT[top]['origin']
                    hit=Counter()
                    for obj in parts[top].values():
                        pos=tree(obj,x*1000,-y*1000,z*1000+.02,CAT[top]['yaw'])
                        for b in world[bottom].values():hit.update(hits(pos,b))
                    if not hit:
                        seats[pair]=dict(closed_contacts=sum(cross.values()),with_20_microns_clearance=0)
                        continue
                issues[pair]=dict(cross)
    report['seated']=seats
    report['hits']=issues
    print(directory.name,report)
    return report
if __name__=='__main__':
    result={d.name:check(d,d!=B) for d in [B,B/'play',B/'relay'] if (d/'Reeds.glb').is_file()}
    (B/'clearances.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    assert all(not v['hits'] for v in result.values()),result
