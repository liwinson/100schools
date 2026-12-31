"""Procedural backdrop plates for the browser. Optional embedded OFL type.
The included subsets are the default. Set KILN_FONTS to rebuild them from TTF files.
"""
import math,os,sys
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
from io import BytesIO
ROOT=Path(__file__).resolve().parent
B=ROOT/'build'/'room'
def font(name,key):
    dest=B/(key+'.woff')
    actual=os.getenv('KILN_FONTS')
    packaged=ROOT/'art'/'type'/dest.name
    if not actual:
        if packaged.is_file():
            dest.write_bytes(packaged.read_bytes())
        else:
            print('Font absent, using system face for',key)
            if dest.exists():dest.unlink()
        return
    home=Path(actual)
    if not (home/name).is_file():
        raise FileNotFoundError(home/name)
    opt=subset.Options()
    opt.hinting=False
    opt.name_IDs=[0,1,2,3,4,5,6,13,14]
    opt.layout_features=['kern','liga','calt','locl','case','onum','zero']
    f=TTFont(home/name)
    ss=subset.Subsetter(options=opt)
    ss.populate(unicodes=[*range(32,384),*range(0x2000,0x2040),0x2070,0x20ac,0x2190,0x2192,0x2212])
    ss.subset(f)
    for platform,encoding,lang in ((3,1,1033),(1,0,0)):
        for i in (1,3,4,6):
            f['name'].setName('Kiln'+key,i,platform,encoding,lang)
    f.flavor='woff'
    f.save(dest)
def fonts():
    for file,k in [('cormorant-garamond/CormorantGaramond_400Regular','Roman'),
                    ('cormorant-garamond/CormorantGaramond_400Regular_Italic','Italic'),
                    ('dm-sans/DMSans_400Regular','Sans'),('dm-sans/DMSans_700Bold','Bold')]:
        font(file+'.ttf',k)
def noise(rng,w,h,size):
    a=rng.standard_normal((round(h/size)+1,round(w/size)+1)).astype('f')
    return np.asarray(Image.fromarray(a).resize((w,h),Image.Resampling.BICUBIC))
def hills(dark=True):
    w,h=2100,1190
    rng=np.random.default_rng(37)
    x,y=np.meshgrid(np.linspace(0,1,w,dtype='f'),np.linspace(0,1,h,dtype='f'))
    def tint(c1,c2,z):
        a,b=[np.array(c,dtype='f') for c in(c1,c2)]
        return a+(b-a)*np.clip(z[...,None],0,1)
    def wash(c,mask):
        nonlocal m
        m=m+(np.asarray(c,dtype='f')-m)*np.clip(mask[...,None],0,1)
    lt=(135,158,156) if dark else (151,163,137)
    m=tint((7,29,42) if dark else (10,40,37),lt,y*.9+np.exp(-10*(x-.7)**2-28*(y-.39)**2)*.57)
    nc=noise(rng,w,h,160)
    veil=noise(rng,w,h,57)
    for k in range(5):
        t=np.linspace(0,1,w)
        r=.27+.092*k+.077*np.sin(t*9+k*1.81)+.051*np.cos(17*t+k*2.04)
        for n,amp in ((14,.044),(38,.022),(145,.008),(435,.003),(1610,.0017)):
            r+=np.interp(t,np.linspace(0,1,n),rng.normal(size=n))*amp
        if k<2:r+=.135*np.exp(-((t-.71)/.21)**2)
        d=y-r[None,:]
        face=(.78+nc*.06+veil*.026)*np.exp(-np.maximum(d,0)*2.65)
        col=tint((77-10*k,110-12*k,124-13*k)if dark else (79-11*k,108-13*k,88-10*k),
                 (9,30,41)if dark else (10,32,29),np.clip(d*4+k*.11+nc*.1,0,1))
        wash(col,np.clip(d*620+.55,0,1)*face)
        wash(lt,.185*np.exp(-((y-.531-.053*k+.022*np.sin(6*x+1.7*k)+.009*nc)/.027)**2))
    water=.724
    d=np.maximum(y-water,0.)
    trace=(np.cos(y*2040+np.sin(23*x)*1.3+2.4*veil)+.28*np.cos(y*2782+nc*6))
    wash(tint((49,86,92)if dark else (71,92,76),(6,26,37)if dark else (9,32,30),d*5+veil*.086+trace*.039),(y>water)*.95)
    glint=np.clip(trace-.54,0,1)*np.exp(-((x-.702)/(.035+.15*d))**2)*.36
    wash((241,197,124),(y>water)*glint)
    plate=Image.fromarray(np.clip(m,0,255).astype('uint8'))
    pen=ImageDraw.Draw(plate)
    # One far landing on each bank.
    for ux,n in ((.135,4),(.894,3),(.826,2),(.286,1)):
        xx=int(w*ux)
        yy=int(h*water)
        z=(22,46,50)if dark else (25,48,40)
        for i in range(12):
            x0=xx+int(rng.normal(0,86))
            ry=int(rng.uniform(6,26))
            pen.ellipse((x0-ry*3,yy-ry,x0+ry*3,yy+ry//4),fill=z)
        for i in range(n):
            l=xx+i*49
            top=yy-int(rng.uniform(19,44))
            pen.rectangle((l,top,l+39,yy-2),fill=z)
            pen.polygon([(l-9,top-4),(l-4,top-2),(l+16,top-15),(l+25,top-15),(l+47,top-2),(l+52,top-4),(l+48,top+2),(l-8,top+2)],fill=z)
            for j in (5,13,23,31):
                if rng.uniform()>.35:
                    pen.rectangle((l+j,top+6,l+j+3,top+12),fill=(215,147,74))
    def pine(cx,cy,length,angle,bend,order):
        x1=cx+length*math.cos(angle)
        y1=cy+length*math.sin(angle)
        c=(15,38,44) if dark else (15,42,36)
        pen.line((cx,cy,x1,y1),fill=c,width=max(1,round(length/9)))
        if order:
            pine(x1,y1,length*.81,angle+rng.uniform(-.7,.7),bend*.8,order-1)
            pine(x1,y1,length*.61,angle+bend,bend*.77,order-1)
        else:
            for k in range(6):
                r=length*rng.uniform(.43,1.5)
                j=x1+length*rng.normal()*.65
                z1=y1+length*rng.normal()*.62
                pen.ellipse((j-r,z1-.48*r,j+r,z1+.26*r),fill=c)
    for x0,n in [(0,68),(.073,55),(.145,52),(.922,44),(.985,79),(.342,25),(.821,20)]:
        pine(x0*w,water*h,n,-1.57,(-1 if x0>.5 else 1)*.78,6)
    p=plate.filter(ImageFilter.GaussianBlur(2.3))
    dust=rng.normal(0,2.1,size=(h,w,1))
    arr=np.asarray(p).astype('f')+dust+nc[...,None]*1.5
    Image.fromarray(np.clip(arr,0,255).astype('uint8')).save(B/('river.jpg' if dark else 'hills.jpg'),quality=89,optimize=True)
def main():
    B.mkdir(exist_ok=True,parents=True)
    fonts()
    hills(True)
    hills(False)
    print('Screen assets',[(p.name,p.stat().st_size)for p in sorted(B.glob('*'))])
if __name__=='__main__':main()
