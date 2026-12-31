"""A 1 mm sampled readback over the recovered lid's full 61 mm travel.
This checks the physical gap too. A lid completely inside an opaque solid could
pass an edge-overlap test, so it is important to look at the opened object.
Run in Blender after the optional private adapters step.
"""
from pathlib import Path
import sys, json
import numpy as np
from mathutils.bvhtree import BVHTree
from mathutils import Vector
ROOT=Path(__file__).resolve().parent
sys.path.insert(0,str(ROOT))
from glb import load_glb,read_accessor
B=ROOT/'build'/'external'
d,b=load_glb((B/'TripoFit.glb').read_bytes())
groups={}
for nd in d['nodes'][1:]:
    name=nd['extras']['part']
    V=[];F=[]
    for p in d['meshes'][nd['mesh']]['primitives']:
        f=read_accessor(d,b,p['indices']).astype(int).reshape(-1,3)
        v=read_accessor(d,b,p['attributes']['POSITION'])
        F.extend(f+len(V));V.extend(v*1000)
    groups[name]=np.array(V),np.array(F)
def tree(name,h=0.):
    v,f=groups[name]
    return BVHTree.FromPolygons(v+[0,h,0],f,all_triangles=True)
report={'zero':[], 'hits':{},'heights':62}
body=tree('body')
for h in range(62):
    lid=tree('lid',h)
    overlap=lid.overlap(body)
    if overlap:report['hits'][str(h)]=len(overlap)
    if h==0:
        for name,t in [('body',lid),('lid',body)]:
            dist=min(t.find_nearest(Vector(v))[3] for v in groups[name][0])
            report['zero'].append(round(dist,6))
print(report)
(B/'lid.json').write_text(json.dumps(report,indent=2)+'\n')
assert not report['hits'] and min(report['zero'])>.2
