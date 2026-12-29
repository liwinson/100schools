"""Paint an original repeating riverside on the vessel's cylindrical UV."""
from pathlib import Path
import math,random
import numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import gaussian_filter
rng=random.Random(481); np_rng=np.random.default_rng(481)
w,h=1536,768
x,y=np.meshgrid(np.arange(w),np.arange(h))
grain=gaussian_filter(np_rng.normal(0,1,(h,w)),.72)*2.4
tone=grain+2.4*np.sin(2*np.pi*x/w)*np.cos(y/47)
base=np.stack([218+tone,226+tone,211+tone],axis=2)
image=Image.fromarray(np.uint8(np.clip(base,0,255)),'RGB')
d=ImageDraw.Draw(image)
def line(points,color,width=1):
    d.line(points,fill=color,width=width,joint='curve')
def mountain(y0,a,f,c):
    ridge=[(i,y0+a*math.sin(2*math.pi*i/w*f+.8)+a*.43*math.cos(2*math.pi*i/w*(f+3))) for i in range(0,w+4,4)]
    d.polygon(ridge+[(w,h),(0,h)],fill=c)
mountain(318,74,3,(156,184,180))
mountain(373,53,5,(109,153,158))
mountain(423,23,7,(75,123,139))
d.rectangle((0,455,w,631),fill=(183,207,200))
for j in range(370):
    xx=rng.randrange(w); yy=rng.randrange(461,617); length=rng.randrange(3,40)
    line([(xx,yy),(xx+length*.38,yy-2),(xx+length,yy+1)],rng.choice([(102,149,157),(151,180,175),(207,219,202)]),rng.choice([1,2,3]))
for cx,cy,scale in [(224,434,1.),(815,430,.8),(1195,440,.62)]:
    def pts(p): return [(cx+xx*scale,cy+yy*scale) for xx,yy in p]
    for xx in [-42,-13,15,43]: line(pts([(xx,0),(xx,-42)]),(49,84,99),4)
    d.polygon(pts([(-63,-35),(-58,-42),(-39,-39),(0,-71),(39,-39),(60,-44),(65,-34),(0,-44)]),fill=(36,72,96))
    line(pts([(-47,0),(47,0),(54,6),(-54,6)]),(53,89,102),5)
    for xx in range(-36,39,6): line(pts([(xx,-10),(xx,-4)]),(64,95,105),2)
    line(pts([(-86,9),(-54,5),(54,5),(78,11)]),(72,122,136),4)
for cx in [34,350,590,965,1370]:
    cy=571+rng.randrange(-12,25)
    for j in range(13):
        length=rng.randint(26,92); tilt=rng.randint(-57,57)
        bias=rng.randint(-9,9)
        points=[(cx+bias+tilt*(u/12)**1.4,cy-length*u/12) for u in range(13)]
        line(points,rng.choice([(58,101,116),(45,83,103),(103,142,140)]),rng.randrange(2,5))
        end=points[-1]; line([(end[0],end[1]),(end[0]+tilt*.1,end[1]-10)],(83,94,95),4)
for cx,cy,size in [(454,303,1.),(497,283,.63),(1049,339,.76),(80,296,.54)]:
    def p(seq): return [(cx+i*size,cy+j*size) for i,j in seq]
    d.polygon(p([(-54,-33),(-34,-31),(-4,-11),(8,-8),(2,-1),(-23,-13)]),fill=(31,69,91))
    d.polygon(p([(-3,-8),(15,-35),(30,-52),(25,-28),(8,-4)]),fill=(42,83,104))
    line(p([(-18,6),(1,-1),(12,-2),(19,2),(28,-1),(30,-5),(42,-6)]),(27,63,84),3)
for top in [105,634]:
    for o in [0,6,29,35]: d.rectangle((0,top+o,w,top+o+2),fill=(58,93,114))
    for i in range(0,w,32):
        line([(i,top+24),(i+2,top+11),(i+25,top+11),(i+25,top+21),(i+10,top+21),(i+10,top+16),(i+19,top+16)],(74,113,129),2)
Path('build').mkdir(exist_ok=True)
image.save('build/river-porcelain.jpg',quality=94,subsampling=0)
# Tangent-space detail and roughness, all original material layers at fixed scale.
src=np.asarray(Image.open('site/rain-materials.webp').convert('RGB').resize((1024,1024)),float)/255
atlas=np.zeros((1024,1024,3),np.uint8)
for row,col,base_r,amplitude in [(0,0,.62,3.4),(0,1,.36,2.5),(1,0,.22,1.8),(1,1,.34,1.9)]:
    tile=src[row*512:(row+1)*512,col*512:(col+1)*512]
    lum=tile@np.array([.24,.58,.18]); rel=lum-gaussian_filter(lum,5,mode='wrap')
    n=np.stack([-(np.roll(rel,-1,1)-np.roll(rel,1,1))*amplitude,
                -(np.roll(rel,-1,0)-np.roll(rel,1,0))*amplitude,np.ones_like(rel)],axis=2)
    n/=np.linalg.norm(n,axis=2,keepdims=True)
    atlas[row*512:(row+1)*512,col*512:(col+1)*512]=np.uint8(255*np.clip(np.dstack((n[:,:,:2]*.5+.5,base_r+.24*(.5-lum)+rel*.4)),0,1))
Image.fromarray(atlas).save('site/studio-finishes.webp',quality=95,method=6)
