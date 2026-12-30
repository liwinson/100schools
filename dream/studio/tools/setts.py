"""Carve an original repeating courtyard pavement in a 3.24 metre square.
Only numpy and Pillow needed. Source units are metres, bevels are heights.
Run from dream/studio as python tools/setts.py. The site ships the baked
image to preserve a single sample in place of the old flagstone detail.
"""
import math
from pathlib import Path
import numpy as np
from PIL import Image

def pavement(seed=617823, side=1536):
    rng=np.random.default_rng(seed)
    def field(cells):
        # Interpolate on the torus, including the last row/column.
        keys=rng.uniform(-1.,1.,(cells,cells)).astype('f')
        t=np.arange(side,dtype='f')*(cells/side)
        a=t.astype(int)
        b=(a+1)%cells
        f=t-np.floor(t)
        f=f*f*(3-2*f)
        u=keys[:,a]*(1-f)+keys[:,b]*f
        return u[a]*(1-f[:,None])+u[b]*f[:,None]
    def clip(v):
        return np.clip(v,0.,1.)
    def smooth(a,b,u):
        v=clip((u-a)/(b-a))
        return v*v*(3.-2.*v)
    def salt():
        return rng.uniform(-1.,1.,(side,side)).astype('f')
    spread=field(4)
    fog=field(27)
    quartz=field(105)
    grit=field(392)
    grit2=field(672)
    speck=salt()
    chips=clip(2.58*quartz+2.*grit+.63*grit2-1.39)
    y,x=np.indices((side,side),dtype='f')/side
    u=x+.004*field(9)+.002*field(41)+.00096*field(186)+.00055*grit
    v=y+.0045*field(11)+.0017*field(48)+.00087*field(132)+.00042*grit2
    # Gently bowed courses, dressed smaller on alternate runs.
    X=3.24*u
    Y=3.24*v+.090*np.cos(4*math.pi*u)+.023*np.sin(8*math.pi*u)
    row=Y/.27
    j=np.floor(row).astype(int)%12
    flip=np.sin(4*math.pi*u)*.286-.11*np.cos(8*math.pi*u)
    xx=np.zeros(x.shape,dtype='f');ww=xx.copy();ii=j*0
    X=X+flip*.27*(row-np.floor(row)-.5)
    for k,num in enumerate((8,9,8,8,7,9,8,7,8,8,9,8)):
        ids=(j==k)
        widths=rng.uniform(.89,1.11,num).astype('f')
        widths*=3.24/widths.sum()
        edges=np.r_[0.,np.cumsum(widths)]
        q=(X[ids]+.205*(k%2)+.081*np.sin(k*2.3))%3.24
        a=np.clip(np.searchsorted(edges,q,side='right')-1,0,num-1)
        ii[ids]=a;ww[ids]=widths[a];xx[ids]=q-edges[a]-.5*widths[a]
    yy=(row-np.floor(row)-.5)*.27
    def stone():
        return rng.uniform(-1,1,(12,9)).astype('f')[j,ii]
    width=ww*.5
    tone=stone(); grey=stone(); wear=stone(); split=stone()
    h=.134+.003*wear
    W=width-.002
    r=.028+.012*grey+.006*tone
    qx=np.abs(xx)-W+r
    qy=np.abs(yy)-h+r
    edge=r-np.hypot(np.maximum(qx,0),np.maximum(qy,0))-np.minimum(np.maximum(qx,qy),0)
    edge-=.0018+.001*tone+.004*chips+.0007*speck
    top=smooth(.0006,.006,edge)
    polish=smooth(.001,.017+.005*wear,edge)
    crease=xx-.08*grey+.71*yy*split+.033*np.sin(yy*25+grey)+.003*fog+.003*quartz+.001*grit
    crack=(1.-smooth(.00036,.00215,np.abs(crease)))*smooth(.58,.88,split)*smooth(-.055,.062,yy*grey)
    leaf=smooth(.37,.64,spread*.38+fog*.4+.3*quartz+.42*grit+.21*chips)*(1.-smooth(-.001,.021,edge))
    # Shallow chisel cuts in the edge catch the last light of day.
    z=.0081*polish+.0023*smooth(0.,.079,edge)+.00055*quartz+.00022*grit-.00173*crack-.00045*chips
    dz=lambda a:(np.roll(z,-1,a)-np.roll(z,1,a))*(side/6.48)
    slope=(.78*dz(1)-.5*dz(0))
    value=(.648+.071*tone+.047*spread+.038*fog+.019*quartz+.033*grit+.024*grit2+.036*speck
           +.009*salt()+.007*salt()+.027*np.cos(xx*28+yy*9.))
    value-=.017*chips+.147*crack
    # Each stone has its own grain direction. Carry ochre mineral seams through
    # dressed faces. Cluster small pits near them and catch lime on high spots.
    cross=field(63)
    vein=field(18)*.6+cross*.35+quartz*.34+grit*.12
    vein+=.19*np.cos((xx*(23.+9.*tone)+yy*19.*split)*2.1)+grey*.52
    thin=1.-smooth(.012,.086,np.abs(vein-.109))
    rim=smooth(.15,.7,wear+.46*cross)
    oxide_spot=smooth(.28,.83,quartz*.53+fog*.4+grit*.52+speck*.18)
    buff=smooth(.28,.68,-.29*cross+.35*quartz-.61*grit+.19*speck)
    pit=smooth(.44,.81,.51*grit+.29*grit2+.41*speck-.27*quartz)
    value+=.049*cross+.036*quartz+.028*grit+.074*thin*rim
    value-=.207*pit+.066*oxide_spot+.04*buff
    value*=.73+.27*polish
    value+=np.clip(.38*slope,-.157,.205)
    value+=.067*smooth(.53,.86,field(210)*.48+grit*.48+speck*.32)
    alter=.026*grey+.013*fog+.008*grit+.019*field(5)
    alter+=.016*cross+.065*oxide_spot-.032*buff
    stain=.014*np.sin(u*math.tau*5+v*math.tau*6+.34*fog)
    mortar=.241+.066*fog+.045*quartz+.079*speck+.032*grit
    leaf=np.maximum(leaf,.62*smooth(.33,.71,.46*cross+.29*spread+.43*quartz+.37*grit)*(1.-smooth(.003,.041,edge)))
    moss=.265+.088*speck+.11*quartz+.09*grit
    rgb=[]
    for hue,oxide,lichen in [(value+.016+alter+stain,1.,.91),(value+.001,.94,1.18),(value-.013-alter*1.4-stain,.80,.57)]:
        c=hue*top+mortar*oxide*(1-top)
        rgb.append(np.uint8(255.*clip(c*(1-leaf)+leaf*moss*lichen)))
    return Image.fromarray(np.stack(rgb,-1)).resize((1024,1024),Image.Resampling.LANCZOS)

if __name__=='__main__':
    pavement().save(Path('site')/'petal-path.webp','WEBP',quality=91,method=6)
