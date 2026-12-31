"""Paint three new repeatable vessel wraps. The lower strip holds the foot stamp."""
from pathlib import Path
import numpy as np,math
from brush import Brush,lotus,swallow,petal,R,curve
from narrows import pine
from PIL import Image,ImageDraw
from math import cos,sin,tau
OUT=Path(__file__).resolve().parent/'build'/'paper'
def art(n):
    a=Brush(1600,512,s=3)
    rng=R(501+n)
    ink=(18,45,96);water=(24,80,88);pink=(155,46,30)
    for i in range(160):
        y=rng.uniform(132,316);x=rng.uniform(-50,1600)
        a.l([(x,y),(x+rng.uniform(7,83),y)],rng.uniform(.3,.92),(*water,17))
    if n==0:
        # The high point of the main scene sits on the front of the pot.
        for x in [355,1124]:
            a.e(x,87,45,45,(*ink,37));a.e(x,87,43,43,(255,253,244,200))
        for j,(y,w) in enumerate([(154,48),(184,22),(201,49)]):
            pts=[]
            for x in range(0,1601,2):
                t=tau*x/1600
                z=y+w*(.74*sin(4*t+j*2.1)+.24*sin(8*t+j)+.09*cos(27*t+j)+.034*cos(80*t))
                pts.append((x,z+rng.normal()*.9))
            a.p([*pts,(1600,212),(0,212)],(*ink,44+20*j))
            a.l(pts,1.52,(*ink,88+24*j))
            for x,z in pts[::2]:
                if z>209 or rng.uniform()<.35:continue
                a.stroke([(x,z),(x-4,z+(211-z)*.32),(x+2,z+(211-z)*.65),(x-1,rng.uniform(z,211))],
                    1.23,.11,(*ink,97))
        for x,h,s,d in [(100,256,.68,1),(231,242,.54,-1),(304,237,.41,-1),(478,223,.29,1),
                        (546,238,.36,1),(649,245,.73,-1),(606,232,.68,-1),(1008,235,.47,1),(1061,247,.67,1),
                        (1180,254,.64,-1),(1324,246,.45,1),(1470,209,.22,1)]:
            pine(a,rng,x,h,s,d)
            a.stroke([(x-59*s,h+2),(x+2,h-9*s),(x+80*s,h+6)],1,.34,(*ink,206),23*s)
            for k in range(10):
                e=rng.uniform(-89,27)*s
                a.l([(x+e,h+k*1.49),(x+e+rng.uniform(4,86)*s,h+k*1.49)],1.34,(*ink,173))
        for i,x in enumerate([795,1360,357]):
            y=256+sin(i)*22
            a.p([(x-66,y-5),(x-44,y+11),(x+33,y+14),(x+66,y-4),(x+39,y),(x-31,y)],(*ink,251))
            a.l([(x-9,y-62),(x-10,y)],2,(*ink,234))
            a.p([(x-11,y-64),(x-45,y-9),(x-12,y-7)],(*ink,214))
            a.p([(x-7,y-53),(x+16,y-8),(x-8,y-7)],(*ink,176))
            for j in range(5):a.stroke([(x-74+j*8,y+17+j*3),(x+3,y+19+j*3),(x+79-j*6,y+18+j*3)],1.,.24,(*ink,174),2.34)
            swallow(a,x+57,80,.41,ink,212,1,-.25)
            swallow(a,x+101,101,.28,ink,197,1,-.17)
    if n==1:
        for i in range(7):
            x=116+228*i
            lotus(a,x,234+21*cos(i),1.14 if i%2 else .86,water,(33,112,111))
            swallow(a,x-26,101+23*sin(i),.91 if i%2 else .72,water,224,(-1)**i,.33*cos(i))
            if i%2:swallow(a,x+46,67,.37,water,176,1,.19)
            for j in range(2):
                a.stroke([(x-69+j*26,295),(x,298+9*j),(x+72-j*32,294+j*11)],1.75,.3,(*water,168),1.7)
    if n==2:
        # Peeling branches, hand-sized five-petal flowers, a sleeping moon.
        for x in [320,812,1393]:
            a.e(x,99,48,48,(192,87,28,62))
            a.circle(x,99,46,3,(164,56,42,156))
            swallow(a,x+18,117,.58,(42,48,62),201,1,-.22)
        for j in range(4):
            x=j*400+36
            def branch(pts,b,e,shade=(67,46,40,217)):
                seq=[(x+i,k)for i,k in pts]
                a.stroke(seq,b,e,shade,1.3)
                for u,(p,q) in enumerate(curve(seq,62)):
                    if rng.uniform()<.54:a.e(p+2,q,1.14,1.25,(43,32,29,221))
            branch([(1,316),(36,258),(116,216),(86,123),(195,73)],11.,1.)
            branch([(42,261),(83,236),(208,265),(298,204)],6.7,.73)
            branch([(89,186),(122,156),(181,178),(227,117)],4.7,.75)
            branch([(123,148),(98,110),(63,101),(69,76)],3.1,.7)
            branch([(219,236),(242,185),(220,196),(264,165)],2.85,.49)
            for px,y,d in [(183,80,.67),(133,122,1.36),(96,188,1.1),(81,238,1.36),(70,98,1.1),(155,246,.86),(229,225,1.12),(190,153,.8),(294,206,.7),(257,178,.63),(203,265,.45)]:
                px+=x+rng.normal()*4.;y+=rng.normal()*4.
                for k in range(5):
                    u=tau*k/5+px
                    petal(a,px,y,23*d,23*d,u,pink,155,pink,.05)
                    for off in (-.28,.12,.33):
                        g=(px+sin(u+off)*d*9,y-cos(u+off)*d*9)
                        a.l([(px,y),g],1.12,(133,60,24,199));a.e(*g,d*1.58,d*1.58,(202,137,36,232))
                a.e(px,y,d*3,d*3,(114,41,35,255))
    if n<3:
        c=[ink,water,pink][n]
        for y,w in [(16,3.5),(23,1.6),(322,2.),(328,5.5),(337,1.7)]:a.l([(0,y),(1600,y)],w,(*c,213))
        for j in range(32):
            x=j*50
            a.arc([(x,38),(x+25,16),(x+50,38)],2.25,(*c,165))
            a.e(x+25,37,2.6,2.6,(*c,194))
    # Stamp, swatch and barcode-free margins outside the painted band.
    x,y=96,427
    c=[ink,water,pink,(63,41,34)][n]
    a.p([(0,353),(1600,353),(1600,512),(0,512)],(255,255,255,255))
    def stamp(seq,w=5):a.l([(x+i,y+j)for i,j in seq],w,(*c,243))
    stamp([(-46,-45),(46,-45),(46,45),(-46,45),(-46,-45)],5)
    stamp([(-32,17),(-10,-19),(12,4),(21,-8),(34,17)],6)
    stamp([(-28,25),(30,25)],4)
    a.e(x+23,y-22,8,8,(*c,244))
    img=a.wash(512+n,1200,1.,1.8)
    # Seam on the back. Fade paint to the porcelain over a narrow strip.
    p=np.asarray(img,dtype='f').copy()
    weight=np.clip(np.minimum(np.arange(1200),1199-np.arange(1200))/17,0,1)
    p=255+(p-255)*weight[None,:,None]
    p[272:,246:]=255
    return Image.fromarray(np.uint8(np.clip(p,0,255)))
def main():
    OUT.mkdir(exist_ok=True,parents=True)
    for i,k in enumerate(['River','Wings','Plum','Bare']):
        im=art(i)
        im.save(OUT/(k+'.jpg'),quality=94,subsampling=0,optimize=True)
        print(k,im.size,(OUT/(k+'.jpg')).stat().st_size,flush=True)
if __name__=='__main__':main()
