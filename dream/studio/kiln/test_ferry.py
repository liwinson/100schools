"""Test the emitted geometry with Blender's built-in triangle BVH.
blender -b --factory-startup --disable-autoexec --python-exit-code 1 --python test_ferry.py
No C++ extension, add-on or hosted service is required.
"""
import sys
from pathlib import Path
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
import numpy as np
import json,math,hashlib
ROOT=Path(__file__).resolve().parent
sys.path.insert(0,str(ROOT))
from glb import load_glb,read_accessor,ROT
from lantern import make_lantern
def test(file,q=1):
    blob=file.read_bytes()
    doc,buf=load_glb(blob)
    source=make_lantern(q)
    expected={}
    triangles={}
    world={}
    pivots={}
    labels={}
    for p in source.parts:
        expected.setdefault(p.group,{}).setdefault(p.mat,[]).append(p)
    for ob in doc['nodes'][1:]:
        part=ob['extras']['part']
        pivot=1000*np.array(ob.get('translation',[0.,0.,0.]))@ROT.T
        assert np.allclose(pivot,source.pivots.get(part,(0.,0.,0.)))
        pivots[part]=pivot
        pos,tri,names=[],[],[]
        for prim in doc['meshes'][ob['mesh']]['primitives']:
            material=doc['materials'][prim['material']]['name']
            v=read_accessor(doc,buf,prim['attributes']['POSITION'])
            v=(v@ROT.T).astype(float)*1000+pivot
            f=read_accessor(doc,buf,prim['indices']).reshape(-1,3).astype(int)
            if q==1:
                pts=expected[part][material]
                assert np.allclose(np.concatenate([p.pos for p in pts])*1000,v,atol=.00003)
                names.extend([p.name for p in pts for _ in p.faces])
            else:names.extend([material]*len(f))
            tri.extend(f+len(pos))
            pos.extend(v)
        world[part]=np.array(pos)
        triangles[part]=np.array(tri)
        labels[part]=np.array(names)
    assert sorted(world)==['bail','body','flight','tasselL','tasselR']
    def tree(part,x=0,z=0,skip=()):
        rot=Matrix.Rotation(math.radians(x),3,'X')@Matrix.Rotation(math.radians(z),3,'Z')
        vertices=(world[part]-pivots[part])@np.asarray(rot).T+pivots[part]
        keep=np.logical_not(np.isin(labels[part],skip))
        return BVHTree.FromPolygons(vertices,triangles[part][keep],all_triangles=True),labels[part][keep]
    count=0
    failures={}
    def check(a,b,label):
        nonlocal count
        count+=1
        hits=a[0].overlap(b[0])
        for i,j in hits:
            k=str(a[1][i])+' vs '+str(b[1][j])
            failures.setdefault(k,label)
    # Only the pivot pin is an intended fixed attachment for the red cords.
    body=tree('body')
    trim=tree('body',skip=('Hinge',))
    cords=[]
    for hand in ('tasselL','tasselR'):
        for i in range(-9,10):
            shape=tree(hand,i)
            check(shape,trim,hand+' at '+str(i))
            if i in (-9,0,9):cords.append(shape)
    for deg in range(73):
        arm=tree('bail',x=deg)
        check(arm,body,'bail at '+str(deg))
        for cord in cords:check(arm,cord,'bail at '+str(deg))
    for angle in range(360):
        check(tree('flight',z=angle),body,'rotor at '+str(angle))
    print('Triangle tests',count,failures)
    report=dict(file=file.name,sha256=hashlib.sha256(blob).hexdigest(),
            vertices=sum(len(x) for x in world.values()),triangles=sum(len(t)for t in triangles.values()),
            bounds_mm=np.round(np.stack((np.concatenate(list(world.values())).min(axis=0),np.concatenate(list(world.values())).max(axis=0))),4).tolist(),
            probes=count,bail_inclusive=[0,72],tassels_inclusive=[-9,9],flight_inclusive=[0,359],
            excluded='Cord against fixed hinge only. These share the hanging attachment.',
            failures=failures)
    (ROOT/'build'/(file.stem+'-clearance.json')).write_text(json.dumps(report,indent=2)+'\n')
    assert not failures,failures
if __name__=='__main__':test(ROOT/'build/Ferry.glb')
