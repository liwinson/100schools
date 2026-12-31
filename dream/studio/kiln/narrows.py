"""Two original cobalt roundels. Export a diptych so the reverse can be discovered."""
from math import sin,cos,tau,pi
from PIL import Image,ImageDraw
from brush import Brush,curve,R,jpg,swallow,petal
import numpy as np
D=(13,42,102)
B=(25,65,136)
C=(61,100,154)
G=(124,160,183)
P=(244,242,227)
def line(a,p1,p2,width,c):a.l([p1,p2],width,c)
def pine(a,r,x,y,s,dir=1):
    def p(u,v):return x+s*u*dir,y+s*v
    def trunk(pts,w1,w2):
        v=[p(u,v)for u,v in pts]
        a.stroke(v,w1*s,w2*s,(*D,234),.21*s)
        a.l(curve([(u-1*s,v)for u,v in v],18),1.2*s,(*P,147))
        a.l(curve([(u+2*s,v)for u,v in v],18),.83*s,(*P,109))
    trunk([(0,0),(132,-44),(52,-111),(109,-143),(170,-116),(148,-192)],16,4)
    trunk([(27,-14),(76,-32),(129,-28),(145,-69),(204,-48)],6,2)
    trunk([(137,-125),(177,-155),(193,-117),(225,-151)],6,1)
    trunk([(82,-77),(55,-114),(50,-129),(54,-160)],6,2)
    trunk([(147,-170),(185,-187),(193,-192)],5,1)
    for xx,yy,big in [(56,-158,.82),(149,-184,1),(202,-197,.9),(222,-152,.7),(129,-133,.76),(185,-60,.82),(246,-162,.7),(228,-60,.56),(40,-92,.74)]:
        trunk([(xx,yy+13),(xx-3,yy),(xx+14,yy-12)],4,1)
        X,Y=p(xx,yy)
        for j in range(7):
            dx=r.normal()*22*big*s
            dy=r.uniform(-7,13)*big*s+.12*abs(dx)
            b=r.uniform(.49,1.29)*s*big
            a.e(X+dx,Y+dy,21*b,9*b,(*D,148))
            for i in range(26):
                u=r.uniform(-pi,0)
                h=r.uniform(.41,1.21)*b
                a.stroke([(X+dx,Y+dy),(X+dx+cos(u)*27*h,Y+dy+sin(u)*14*h)],1.82*s,.35,(*D,195))
            for i in range(6):a.e(X+dx+r.normal()*14*b,Y+dy+r.normal()*7*b,1.43*s,1.1*s,(*P,188))
def landscape(back):
    a=Brush(1024,1024,2,'#faf6eb')
    r=R(934+back)
    # Four ridge lines. Keep a blank path of fog under the moon.
    a.e(614,303,76,76,(*G,47))
    a.e(614,303,72,72,(*P,245))
    a.circle(614,303,73,2.7,(*C,92))
    for y in range(200,410,6):
        q=90*np.sqrt(max(.01,1-((303-y)/99)**2))
        x=605+r.uniform(-75,69)
        a.l([(x-q,y),(x+q,y-1)],1.3,(*C,47))
    for i,(top,level,amp,opacity) in enumerate([(345,524,97,45),(412,541,142,70),(493,569,177,107),(537,598,130,145)]):
        pts=[]
        for x in range(75,951,2):
            v=(x-90)*.016+i*1.24
            y=top+amp*(.19*sin(v)+.09*cos(2.5*v)+.046*cos(6.2*v)+.021*sin(10*v)
                      +.63*np.exp(-((x-545)/118)**2)-.63*np.exp(-((x-764-43*sin(i))/72)**2))
            y+=r.normal()*2.6
            pts.append((x,y))
        a.p([*pts,(950,level),(75,level)],(*C,opacity))
        a.l(pts,1.3+.5*i,(*B,opacity))
        for j,(x,y)in enumerate(pts):
            if r.random()>.27:continue
            l=r.uniform(.2,1.12)*max(0,level-y)
            a.stroke([(x,y),(x+6,y+l*.36),(x+r.normal()*15,y+l*.74),(x+r.normal()*22,min(level,y+l))],2.8,.35,(*D,opacity//2))
        for j in range(13):
            y=level-r.uniform(2,47)
            a.stroke([(125,y),(430,y+7),(815,y-8),(910,y)],.63,1.,(*P,117),r.uniform(2,8))
        if i>0:
            for j in range(124):
                x,y=pts[r.integers(240,423)]
                s=r.uniform(.55,4.2)
                a.e(x,y+s,s*.91,1.36*s,(*D,r.integers(48,166).item()))
    a.p([(76,582),(950,574),(950,898),(74,905)],(*G,43))
    for x,y,h in zip(r.uniform(70,950,450),r.uniform(580,889,450),r.uniform(4,109,450)):
        a.stroke([(x-h,y),(x,y+r.normal()*2),(x+h,y)],.1,.1,(*B,int(r.uniform(31,128))),r.uniform(.62,3.04))
    for j in range(33):
        x=r.normal()*24+622;y=587+j*6
        h=r.uniform(3,18)*(2-j*.03)
        a.l([(x-h,y),(x+h,y-1)],r.uniform(1,4),(*P,213))
    # Tiny house on the far bank, scroll-like curved eaves.
    def house(x,y,s):
        a.p([(x-48*s,y),(x+48*s,y),(x+46*s,y-57*s),(x-46*s,y-57*s)],(*P,250))
        for j in [-45,-26,0,26,45]:
            line(a,(x+j*s,y),(x+j*s,y-55*s),5*s,(*D,234))
        for j in range(-16,17,7):
            line(a,(x+j*s,y-8*s),(x+j*s,y-38*s),2*s,(*D,221))
        for j in range(3):
            a.l([(x-48*s,y-5*s*j),(x+48*s,y-5*s*j)],2.17*s,(*D,222))
        v=curve([(x-78*s,y-75*s),(x-53*s,y-60*s),(x-11*s,y-76*s),(x,y-91*s)],22)
        a.p([*v,*[(2*x-u,t)for u,t in v[::-1]],(x+55*s,y-51*s),(x-55*s,y-51*s)],(*D,248))
        a.arc([(x-78*s,y-75*s),(x-49*s,y-33*s),(x+59*s,y-33*s),(x+78*s,y-75*s)],3*s,(*D,255))
        for u in range(-10,11):
            a.arc([(x+u*3.7*s,y-77*s),(x+u*4*s,y-65*s),(x+u*5.4*s,y-52*s)],1*s,(*P,155))
        a.e(x,y-93*s,2.4*s,6*s,(*D,225))
        a.l([(x-58*s,y),(x+58*s,y)],4*s,(*D,255))
    house(771,533,.96)
    house(675,541,.58)
    for j in range(5):
        a.stroke([(608,j*7+546),(671,j*4+549),(752,j*10+540),(885,j*4+547)],1.4,.7,(*D,194),5)
    def skiff(x,y,s):
        def p(u,v):return (x+u*s,y+v*s)
        a.p([p(-112,0),p(-55,8),p(62,5),p(104,-4),p(75,20),p(-79,18)],(*D,255))
        line(a,p(-19,-3),p(-25,-146),3.3*s,(*D,252))
        a.p([p(-20,-138),*curve([p(-20,-138),p(-74,-74),p(-90,-25),p(-91,-16)],25),p(-18,-3)],(*B,250))
        a.p([p(-14,-95),p(23,-12),p(-14,-5)],(*D,232))
        for j in range(6):
            a.arc([p(-18,-21-j*17),p(-48,-27-j*16),p(-83+j*9,-29-j*15)],1.8*s,(*P,196))
        for j in range(5):
            a.stroke([p(-115+j*11,26+j*6),p(0,36+j*5),p(123-j*9,26+j*6)],.2,.2,(*D,168),s*3.2)
    if not back:skiff(516,681,.77)
    else:
        x,y=532,659
        for j in [0,18,23]:
            a.arc([(223,y+33+j),(387,401+j),(663,401+j),(817,y+29+j)],6 if not j else 4,(*D,238))
        for s in np.linspace(.14,.86,21):
            p=curve([(223,y+33),(387,401),(663,401),(817,y+29)],100)[round(s*100)]
            a.l([p-[0,26],p+[0,5]],3.8,(*D,253))
        a.arc([(223,y+7),(387,375),(663,375),(817,y+3)],3.6,(*D,238))
        # Red pigment appears here alone.
        a.stroke([(521,492),(539,462),(514,441)],19,4,(*D,254))
        a.e(518,434,7,8,(*D,255))
        a.l([(544,455),(534,405)],3.5,(*D,255))
        red=(173,56,33,253)
        a.p([*curve([(463,435),(500,375),(573,367),(604,409)],28),(534,416)],red)
        a.stroke([(462,435),(518,414),(605,409)],1,1,red,6)
        a.e(532,390,3,5,red)
        for j in range(4):a.arc([(358,697+9*j),(494,789+6*j),(695,688+j*4)],1.4,(*B,120))
    for i in [-1,1]:
        a.p([(512+472*i,520),(512+267*i,595),(512+217*i,701),(512+87*i,833),(512+240*i,932),(512+464*i,904)],(*B,172))
        for j in range(102):
            y=r.uniform(613,859)
            x=512+i*(r.uniform(-49,92)+212-.46*(y-692))
            v=r.uniform(7,36)
            a.e(x,y,v,v*.48,(*(D if j%3 else C),169))
            a.arc([(x-v*.85,y),(x,y-v*.75),(x+v*.8,y-v*.16)],1.7,(*P,201))
        for j in range(23):
            x=512+i*r.uniform(96,250)
            y=r.uniform(725,831)
            for k in range(4):petal(a,x,y,r.uniform(16,58),6,r.uniform(-1.2,1.2),D,201)
    pine(a,r,131,666,1.23)
    pine(a,r,870,683,.57,-1)
    for x,y,s in [(410,304,.64),(541,352,.37),(478,243,.33)]:
        swallow(a,x,y,s,D,214,bank=.21)
    # Reserve the flat ivory margin for raised porcelain and actual brass rings.
    m=Image.new('L',a.a.size,0);ImageDraw.Draw(m).ellipse((296,296,1752,1752),fill=255)
    a.a=Image.composite(a.a,Image.new('RGB',a.a.size,'#faf6eb'),m)
    a.d=ImageDraw.Draw(a.a,'RGBA')
    for radius,w in [(361,7.5),(372,2.7),(387,2.7),(430,4.3),(438,1.8),(467,7),(480,3)]:
        a.circle(512,512,radius,w,(*D,242))
    for j in range(48):
        u=tau*j/48
        def coord(rho,t=0):return 512+rho*cos(u+t),512+rho*sin(u+t)
        a.e(*coord(407,.03),3.4,3.4,(*B,242))
        a.arc([coord(391),coord(458,.032),coord(387,.066)],2.43,(*B,240))
        a.arc([coord(391,.066),coord(458,.098),coord(387,.132)],2.1,(*B,200))
        a.l([coord(445),coord(454,.027),coord(445,.057),coord(454,.081),coord(446,.112)],2.5,(*D,234))
        a.e(*coord(460),2,2,(*B,220))
    return a.wash(1109+back,1024,1.4,3.1)
def draw():
    sheet=Image.new('RGB',(2048,1024),'#faf6eb')
    for i in (0,1):sheet.paste(landscape(i),(i*1024,0))
    jpg(sheet,'Narrows',q=94)
if __name__=='__main__':draw()
