"""Make the lacquer and thin inlay for the table. Coordinates in millimetres.
The centre is left quiet. A line of small wakes in the wood leads to a tiny boat.
"""
from pathlib import Path
import math
import numpy as np
from PIL import Image,ImageDraw
from brush import smooth
R=Path(__file__).resolve().parent/'build'/'room'
W,H=1500,970
def main():
    R.mkdir(exist_ok=True,parents=True)
    r=np.random.default_rng(2111)
    w,h=W,H
    y,x=np.mgrid[:h,:w]
    a=smooth(r,w,h,4)
    v=y+.0011*x+np.sin(x/120+y/250)*1.2+a*4+smooth(r,w,h,13)*1.4
    g=np.sin(v*1.08)*.2+np.sin(v*.61)*.27+np.cos(v*1.52)*.2+.2*np.sin(v*2.3+x*.001)
    # An off-axis cat's eye near the right brass key.
    for x1,y1 in [(1297,361),(203,209),(670,820)]:
        b=np.sqrt(((x-x1)/7.2)**2+(v-y1)**2)
        g+=np.sin(b*1.01+x*.0011)*np.exp(-b/29)
    noise=r.normal(size=(h,w))
    d=g*.67+a*.14+smooth(r,w,h,50)*.18+noise*.14+np.interp(v,np.arange(-50,h+50),r.normal(size=h+100))*.32
    c=.18+.28*np.cos(x*.0037-2.5)*np.sin(y*.005)+.08*a
    lacquer=np.array([80,41,26])+d[...,None]*[18,12,9]+c[...,None]*[33,20,14]
    surface=Image.fromarray(np.clip(lacquer,0,255).astype('uint8')).resize((w*2,h*2),Image.Resampling.BICUBIC)
    p=ImageDraw.Draw(surface,'RGBA')
    gold=(230,183,100,201);old=(233,180,114,119)
    for b,m,k in [(11,31,4),(15,27,1),(28,18,2),(31,15,1)]:
        p.rounded_rectangle((2*b,2*b,2*(w-b)-1,2*(h-b)-1),2*m,None,gold if b<=28 else old,k)
    for flip in [0,1]:
        for vert in [0,1]:
            def at(x,y):return (round((w-x if flip else x)*2),round((h-y if vert else y)*2))
            def stroke(xy,a=2):p.line([at(*pair) for pair in xy],gold,a,joint='curve')
            for reverse in (False,True):
                xy=[(38,38),(108,38),(108,46),(100,46),(100,42),(88,42),(88,49),(68,49),(68,56),(77,56),(77,45),(45,45),(45,62),(55,62),(55,57)]
                stroke([point[::-1]if reverse else point for point in xy])
            for x1,y1 in [(135,38),(38,135),(58,58)]:
                u,v=at(x1,y1);p.polygon([(u-5,v),(u,v-5),(u+5,v),(u,v+5)],gold)
    # Small skiff inlaid in front of the tray.
    for j in range(3):
        p.line([(2*x,round(2*(h-40-6*j+2.35*math.sin(x/10+1.1*j)))) for x in range(646+j*24,852-j*24)],old,2)
    v=2*(h-61)
    p.polygon([(1456,v-10),(1472,v),(1522,v+3),(1544,v-8),(1524,v+9),(1472,v+7)],gold)
    p.polygon([(1505,v-49),(1530,v-5),(1505,v-8)],gold)
    p.polygon([(1501,v-41),(1499,v-7),(1479,v-8)],old)
    p.line([(1503,v-53),(1502,v+3)],gold,2)
    surface=surface.resize((w,h),Image.Resampling.LANCZOS)
    surface.save(R/'lacquer.jpg',quality=92,subsampling=0,optimize=True)
    shade=r.normal(size=(120,512))*2
    edge=np.where((np.arange(120)[:,None]<22)|(np.arange(120)[:,None]>106),1,0)
    cols=(np.array([90.,41.,29.])+np.repeat(np.sin(np.arange(120)[:,None]*.62),512,axis=1)[...,None]*[4,3,3]+edge[...,None]*[12,6,4]+shade[...,None])
    Image.fromarray(np.clip(cols,0,255).astype('uint8')).save(R/'edge.jpg',quality=84,optimize=True)
if __name__=='__main__':main()
