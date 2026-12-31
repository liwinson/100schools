"""A matched-angle geometry test with a small, auditable CPU rasterizer.
Build raster.cpp first. Never forward private input meshes to a third party.
This measures the glTF geometry, not the textures, UX, precision of physics or fps.
"""
from pathlib import Path
import ctypes as C
import argparse,hashlib,io,itertools,json
from math import sin,cos,radians
import numpy as np
from PIL import Image
from glb import load_glb,read_accessor
ROOT=Path(__file__).resolve().parent
B=ROOT/'build'
SET=[
  ('Master','master/Tide.glb','Study','Twice the radial samples of the finished body. Reference for this rebuild.'),
  ('Studio','Tide.glb','Table','Paint, roughness, clearcoat and a very fine normal map. Try the seal underneath.'),
  ('Traveller','play/Tide.glb','Play','Lighter rings, fewer cuts and a smaller seal. The spout and grip stay in place.'),
  ('Relay','relay/Tide.glb','Room','Same points and faces as Traveller. A small chart holds the surface finishes.'),
  ('Meshy','external/Meshy.glb','As received','One connected skin. The shadows suggest a lid but no part can lift.'),
  ('Meshy fit','external/MeshyFit.glb','Fitted','Locked extremes, smaller textures and tangent frames. The lid remains attached.'),
  ('Tripo','external/Tripo.glb','As received','Five separate shells in one primitive. Look under the foot.'),
  ('Tripo fit','external/TripoFit.glb','Fitted','Reclaimed lid, underside, foot and a shallow throat. Open joins remain elsewhere.')]
def mip(width,height):
    pixels=0
    while True:
        pixels+=width*height
        if width==height==1:return pixels*4
        width,height=max(1,width//2),max(1,height//2)
def stat(file):
    data=file.read_bytes()
    d,b=load_glb(data)
    rec=dict(bytes=len(data),sha256=hashlib.sha256(data).hexdigest(),mips=0,triangles=0,
             calls=0,vertices=0,images=[],lift=False)
    for a in d.get('images',[]):
        v=d['bufferViews'][a['bufferView']]
        img=Image.open(io.BytesIO(b[v.get('byteOffset',0):][:v['byteLength']]))
        rec['images'].append(img.size)
        rec['mips']+=mip(*img.size)
    if file.stem in ('Tripo','Meshy'):
        from adapters import fit
        P,_,_,I,xf=fit(file.stem,d,b)
        rec.update(xf,calls=1,triangles=len(I),vertices=len(P))
    else:
        V=[];F=[]
        for node in d['nodes']:
            if 'mesh' not in node:continue
            # Only single prop files with vertices in common local space.
            assert not any(k in node for k in ['translation','scale','matrix','rotation'])
            if node.get('extras',{}).get('part')=='lid':rec['lift']=True
            for prim in d['meshes'][node['mesh']]['primitives']:
                p=read_accessor(d,b,prim['attributes']['POSITION'])
                i=read_accessor(d,b,prim['indices']).reshape(-1,3).astype(int)
                V.append(p)
                F.append(i+rec['vertices'])
                rec['vertices']+=len(p)
                rec['triangles']+=len(i)
                rec['calls']+=1
        P,I=np.concatenate(V),np.concatenate(F)
    return rec,np.array(P,dtype=np.float64)*1000,np.ascontiguousarray(I,dtype=np.uint32)
def projector():
    lib=C.CDLL(str(B/'raster.so'))
    draw=lib.raster
    draw.restype=C.c_int64
    draw.argtypes=[C.c_void_p,C.c_void_p,C.c_int64,C.c_int,C.c_void_p]
    def render(V,F,res):
        P=np.ascontiguousarray(V,dtype='d')
        ix=np.ascontiguousarray(F,dtype='uint32')
        assert P.shape[1]==3 and ix.shape[1]==3 and ix.max()<len(P) and np.isfinite(P).all()
        ret=np.empty((res,res),'d')
        border=draw(P.ctypes.data,ix.ctypes.data,len(ix),res,ret.ctypes.data)
        if border:raise ValueError('Expand the field, a projected triangle is off the viewport.')
        return ret
    return render
def control(draw):
    # Sloping square, plus overlapping plate on the right at constant depth.
    P=[[1,1,0],[6,1,5],[6,6,15],[1,6,10],[4,1,19],[6,1,19],[6,6,19],[4,6,19]]
    I=np.array([[0,1,2],[0,2,3],[4,5,6],[4,6,7]])
    expected=np.full((8,8),-np.inf)
    for x,y in itertools.product(range(1,7),repeat=2):
        expected[y,x]=19 if x>=4 else x+2*y-3
    for ix in [I,I[::-1],I[:,::-1]]:
        assert np.allclose(draw(P,ix,8),expected)
def cast(draw,V,F,theta,phi,w):
    a,e=radians(theta),radians(phi)
    cam=np.array([cos(e)*sin(a),sin(e),cos(e)*cos(a)])
    right=np.array([cos(a),0,-sin(a)])
    up=np.cross(cam,right)
    out=(V-[0,119,0])@np.column_stack((right,-up,cam))
    out[:,:2]=out[:,:2]*(w/560)+(w-1)/2
    return draw(out,F,w)
def turn(draw,model,ref,size):
    angles=itertools.product((-30,9,43),range(0,360,60))
    rows=[]
    for elev,yaw in angles:
        a=cast(draw,*ref,yaw,elev,size)
        c=cast(draw,*model,yaw,elev,size)
        u=np.isfinite(a);v=np.isfinite(c)
        overlap=u&v
        err=np.abs(a[overlap]-c[overlap])
        rows.append(dict(yaw=yaw,elevation=elev,pixels=int(overlap.sum()),
             iou=float(overlap.sum()/(u|v).sum()),depth95=float(np.percentile(err,95)),
             mm=float(np.mean(err)),max=float(err.max())))
    return rows
def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--study',action='store_true')
    ap.add_argument('--size',default=560,type=int)
    args=ap.parse_args()
    assert 64<=args.size<=2048
    draw=projector();control(draw)
    ref=stat(B/SET[0][1])[1:]
    results=[];details={};geo={}
    for label,path,role,note in SET[:8 if args.study else 4]:
        entry,V,I=stat(B/path)
        data=turn(draw,(V,I),ref,args.size)
        entry.update(label=label,path=path,role=role,note=note,vendor=path.startswith('external/'))
        entry.update(iou=float(np.mean([r['iou'] for r in data])),depth95=float(np.mean([r['depth95'] for r in data])),
                     worstIou=float(min(r['iou'] for r in data)))
        details[label]=data
        geo[label]=V[I]
        print(f"{label:12} {entry['triangles']:5} {entry['calls']:2} {entry['bytes']:8} {entry['mips']/1048576:.3f} MiB    {entry['iou']*100:7.3f}% {entry['depth95']:6.3f} mm  worst {entry['worstIou']*100:5.2f}%")
        results.append(entry)
    def ordered(tris):
        a=tris.reshape(-1,9)
        return a[np.lexsort(a[:,::-1].T)]
    assert np.array_equal(ordered(geo['Relay']),ordered(geo['Traveller']))
    assert results[0]['iou']==1 and results[0]['depth95']==0
    assert details['Traveller']==details['Relay']
    (B/'bench.json').write_text(json.dumps(results,indent=2,ensure_ascii=False)+'\n')
    (B/'angles.json').write_text(json.dumps(dict(px=args.size,width_mm=560,angles=details),indent=2)+'\n')
if __name__=='__main__':main()
