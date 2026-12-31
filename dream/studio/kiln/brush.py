"""Kiln glazes. A small, local drawing vocabulary. Rebuilds from fixed seeds.
The brush works in a 1,600-unit panorama or a 1,024-unit square.
Only the lantern uses an external illustration.
"""
from math import cos,sin,tau,pi
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter
from wheel import curve
B=Path(__file__).resolve().parent/'build'/'maps'
R=np.random.default_rng
def smooth(r,w,h,s):
    a=r.standard_normal((max(2,round(h/s)),max(2,round(w/s)))).astype('f')
    return np.asarray(Image.fromarray(a).resize((w,h),Image.Resampling.BICUBIC))
def jpg(im,name,w=None,q=93):
    B.mkdir(exist_ok=True,parents=True)
    if w and w!=im.width:
        im=im.resize((w,round(im.height*w/im.width)),Image.Resampling.LANCZOS)
    im.convert('RGB').save(B/(name+'.jpg'),quality=q,subsampling=0,optimize=True)
def plate(a):return Image.fromarray(np.uint8(np.clip(np.rint(a),0,255)))
def normals(v,d):
    y,x=np.gradient(v.astype(float))
    a=np.stack((-x*d,y*d,np.ones_like(x)),axis=-1)
    return plate(127.5+127.5*a/np.linalg.norm(a,axis=-1)[...,None])
class Brush:
    def __init__(self,w=1600,h=400,s=3,base='#ffffff'):
        self.a=Image.new('RGB',(s*w,s*h),base)
        self.d=ImageDraw.Draw(self.a,'RGBA')
        self.w,self.h,self.s=w,h,s
    def p(self,pts,ink):self.d.polygon([(x*self.s,y*self.s)for x,y in pts],fill=ink)
    def l(self,pts,w,ink):self.d.line([(x*self.s,y*self.s)for x,y in pts],width=max(1,round(w*self.s)),fill=ink,joint='curve')
    def e(self,x,y,w,h,ink):
        q=self.s
        self.d.ellipse(((x-w)*q,(y-h)*q,(x+w)*q,(y+h)*q),fill=ink)
    def circle(self,x,y,r,w,ink):
        self.l([(x+r*cos(t),y+r*sin(t)) for t in np.linspace(0,tau,550)],w,ink)
    def arc(self,seq,w,c):self.l(curve(seq,25),w,c)
    def stroke(self,seq,a,b,c,bulge=0):
        v=curve(seq,33)
        t=np.linspace(0,1,len(v))
        w=a+(b-a)*t+bulge*np.sin(pi*t)**.82
        n=np.gradient(v,axis=0)[:,::-1]*[-1,1]
        n=n*w[:,None]/np.maximum(.00001,np.linalg.norm(n,axis=1)[:,None])*.5
        self.p([*(v+n),*(v-n)[::-1]],c)
    def wash(self,seed,w=None,salt=2.5,var=4.,mix=.22):
        w=w or self.w
        rng=R(seed);h=round(w*self.h/self.w)
        a=self.a.resize((w,h),Image.Resampling.LANCZOS)
        b=a.filter(ImageFilter.GaussianBlur(w/1130))
        v=np.asarray(Image.blend(a,b,mix)).astype('f')
        noise=salt*rng.normal(size=(h,w))+var*smooth(rng,w,h,w/55)+.61*var*smooth(rng,w,h,w/12)
        return plate(v+noise[...,None])
def petal(a,x,y,length,width,u,ink,alpha=140,edge=None,curl=.18):
    dx,dy=sin(u)*length,-cos(u)*length
    def at(t,d):return (x+dx*t-dy*d*width/length,y+dy*t+dx*d*width/length)
    ap=at(1,curl)
    s=curve([(x,y),at(.38,-.74),at(.78,-.45),ap],20)
    b=curve([(x,y),at(.29,.72),at(.73,.31),ap],20)
    a.p([*s,*b[::-1]],(*ink,alpha))
    if edge:a.l(s,max(.8,width/22),(*edge,round(alpha*.82)))
    a.stroke([(x,y),at(.52,-.025),ap],width*.085,.1,(*ink,min(226,alpha+18)))
def lotus(a,x,y,s,ink=(16,91,83),lite=(72,147,136)):
    for sign in [-1,1]:
        for i,(rad,L,W) in enumerate([(1.35,67,23),(1.02,61,28),(.64,58,25),(.34,51,26)]):
            petal(a,x,y,s*L,s*W,rad*sign,lite if i in (1,3) else ink,112,ink,.2*sign)
    petal(a,x,y,47*s,29*s,0,ink,120,ink)
    for sign in [-1,1]:
        petal(a,x+sign*3*s,y-1*s,34*s,22*s,.88*sign,ink,120,ink,.22)
        for j in range(3):
            a.e(x+(4+7*j)*sign*s,y-(20+2*j)*s,s*1.45,1.5*s,(248,211,126,220))
    for sign in [-1,1]:
        a.stroke([(x,y+3*s),(x+sign*33*s,y+7*s),(x+sign*94*s,y-2*s)],2,.15,(*ink,157),1.7)
        a.stroke([(x+sign*38*s,y+13*s),(x+sign*96*s,y+14*s),(x+sign*129*s,y+9*s)],1,.1,(*ink,143),1.75)
    a.stroke([(x-50*s,y+23*s),(x+21*s,y+20*s),(x+72*s,y+26*s)],.6,.1,(*ink,97),2.3)
def swallow(a,x,y,s,c=(18,65,66),alpha=162,sign=1,bank=0):
    def p(u,v):
        return (x+sign*s*(u*cos(bank)+v*sin(bank)),y+s*(v*cos(bank)-u*sin(bank)))
    for pts,w,ink in [([(0,0),(-21,-25),(-50,-13),(-74,10)],17,alpha),
                       ([(1,-1),(19,-36),(50,-38),(77,-36)],15,alpha+19),
                       ([(-38,16),(-4,-3),(14,-3)],7,alpha),
                       ([(-22,9),(-45,14),(-57,36)],5,alpha-25),
                       ([(-19,9),(-46,3),(-68,21)],4,alpha-18)]:
        a.stroke([p(u,v) for u,v in pts],.6,.1,(*c,ink),max(1.1,w*s))
    a.e(*p(12,-4),s*5,s*3,(*c,alpha))
    a.stroke([p(-27,8),p(-4,-3),p(12,-4)],.24,.4,(*c,200),10*s)
    a.p([p(12,-5),p(14,-3),p(24,-7)],(*c,alpha))
def tide():
    a=Brush()
    for x,light in [(0,.85),(390,.66),(797,1.12),(1180,.75),(1600,.85)]:
        lotus(a,x,244+15*sin(.03*x),light)
    for j in range(8):
        x=101+j*199
        if j%2==0:
            swallow(a,x+28,113+8*cos(j),.85,bank=.21*(-1)**j,sign=(-1)**(j//2))
        else:
            swallow(a,x-3,142+7*cos(j),.83,bank=.18,sign=-1)
            swallow(a,x+57,89,.46,alpha=124,bank=.41,sign=-1)
        for t in [-1,1]:
            a.stroke([(x+8*t,300),(x+36*t,295),(x+97*t,300)],1,.12,(22,82,77,116),2.2)
    for j in range(48):
        x=1600*j/48
        petal(a,x,368,43 if j%2 else 50,29,0,(11,94,77),85,(6,83,70),0)
        a.arc([(x-16.66,369),(x-18,340),(x,306 if j%2 else 300),(x+18,340),(x+16.7,369)],2.8,(11,87,77,131))
    for y,wt in [(376,4.8),(386,1.5),(38,1.2),(47,2.3)]:
        a.l([(0,y),(1600,y)],wt,(20,80,64,119))
    img=a.wash(3371,1536,1.9,2.4)
    # Supply an unpainted sample for the fittings in a merged material.
    ImageDraw.Draw(img).rectangle((33,0,95,18),'white')
    jpg(img,'Returning',q=96)
def reeds():
    a=Brush(1200,384,s=3)
    ink=(16,46,119)
    for i in range(8):
        x=150*i
        if i%2==0:lotus(a,x,205,.91,ink,(56,95,167))
        else:
            for sign in [1,-1]:
                for j in range(3):
                    petal(a,x+sign*5,220,66-j*7,16,sign*(.24+.53*j),ink,151,ink)
                a.stroke([(x,216),(x+9*sign,168),(x+32*sign,98)],4,.7,(*ink,207))
                a.stroke([(x+32*sign,98),(x+43*sign,74)],5,.5,(*ink,212),5)
            for k in range(3):
                a.arc([(x-83+k*25,230+k*9),(x,244+k*7),(x+83-k*19,230+k*9)],2,(*ink,147))
    for j in range(48):
        x=25*j
        a.l([(x,48),(x+21,48),(x+21,65),(x+7,65),(x+7,55),(x+15,55)],2.3,(*ink,215))
        a.arc([(x,302),(x+12,262),(x+25,302)],2,(*ink,215))
        a.e(x+12,296,2.6,2.6,(*ink,230))
    for y,w in [(6,3),(35,4.6),(40,1.),(75,1.7),(275,2.6),(310,5),(318,1.8),(355,6),(374,2)]:
        a.l([(0,y),(1200,y)],w,(*ink,213))
    jpg(a.wash(284,1000,1.4,2.6),'Reeds',q=96)
def glaze():
    w,h=1024,256;r=R(1703)
    y,x=np.indices((h,w));x=x.astype(float);y=y.astype(float)
    xp=x+smooth(r,w,h,7)*.78+smooth(r,w,h,22)*3
    yp=y+smooth(r,w,h,7)*.77+smooth(r,w,h,23)*3
    d=cKDTree(np.stack((r.uniform(0,w,185),r.uniform(0,h,185)),1),boxsize=(w,h)).query(np.stack((xp,yp),2),k=2)[0]
    line=np.exp(-abs(d[...,1]-d[...,0])*.94)
    channels=r.normal(size=(h,w))*.44+smooth(r,w,h,3)*.52+smooth(r,w,h,9)*1.34+smooth(r,w,h,46)*1.4
    jpg(normals(channels-4.1*line,.068),'Glaze',q=91)
    lines=115*line+smooth(r,w,h,5)*4.2+smooth(r,w,h,52)*8.9
    decay=np.stack((lines*.8,lines*.56,lines*.48),-1)
    sky=np.array([213,229,220])[None,None,:]+np.cos(y[:,:,None]/19)*[4.35,3.,1.6]
    jpg(plate(sky-decay),'Rain',q=94)
    clay=r.normal(size=(h,w))*2.4+smooth(r,w,h,1.6)*3.9+smooth(r,w,h,9)*2.8+smooth(r,w,h,50)*5.3
    for a,b,c in zip(r.integers(0,h,1260),r.integers(0,w,1260),r.uniform(15,59,1260)):clay[a,b]+=c
    jpg(plate(193+clay[:,:,None]*.86+[23,4,-13]),'Clay',q=94)
    jpg(normals(clay,.1),'Tooth',q=84)
    metal=2.83*smooth(r,w,h,1.8)+7.3*smooth(r,w,h,6)+13.4*smooth(r,w,h,19)+8.1*smooth(r,w,h,121)
    patina=np.clip((metal-8)/46,0,.88)**1.44
    jpg(plate((235+metal[...,None]*.65+[15,-6,-22])*(1-patina[...,None])+patina[...,None]*[55,166,157]),'Copper',q=92)
    grain=smooth(r,w,h,6)*.45+smooth(r,w,h,15)*.55+smooth(r,w,h,40)*1.24
    grain+=np.sin(y*1.26+grain)*.53+np.sin(y*.55+grain*.41)*.71
    grain+=r.normal(size=(h,w))*.23
    veins=grain*9+7*np.sin(y*2.1+smooth(r,w,h,14)*.37)
    jpg(plate([219,190,143]+veins[...,None]*[.95,1.49,1.85]),'Bamboo',q=94)
    jpg(normals(gaussian_filter(veins,.7),.022),'Grain',q=91)
if __name__=='__main__':
    tide();reeds();glaze()
