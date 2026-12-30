"""Hand-painted facial planes, seams, fur and hand props, all original."""
from atelier import *
INKBROWN=0x361e2a
FLECK=0xfff5cd
BRASS=0xe1ab56
PARCH=0xffe7ae
TEAK=0x753e28
JADE=0x367868
SABLE=0x2a1922

def eye(k,side,pos,w,h=None,iris=0x794428,yaw=.35,tilt=0,mood=0,lash=0,white=0xffefd9,blink=True,ink=INKBROWN,pupil=.665):
    """Layer the cornea inside its socket. Eyelid shapes follow the canthus."""
    h=w*1.20 if h is None else h
    parent=k.joints[k.active][0]
    if blink:
        name=('bat' if side>0 else 'wink')+str(len(k.joints))
        k.bone(name,pos,parent)
    with k.frame(pos,1,(0,yaw*side,side*tilt)):
        depth=min(w,h)
        def carve(x,y,z,u,v):return x,y*(.93-.21*abs(x))+.11*x*x,z
        k.oval((0,0,0),(w*1.10,h*1.13,depth*.47),ink,INK,n=16,carve=carve,tag='socket line')
        k.oval((0,-h*.045,depth*.075),(w,h,depth*.49),ramp(0xf6d6b2,white,0xe2c3ac),EYE,n=18,carve=carve,tag='sclera')
        x0=-side*w*.114;z0=.344*depth
        k.oval((x0,0,z0),(w*.807,h*.94,.319*depth),ramp(mix(iris,FLECK,.26),iris,ink,ink),EYE,n=18,tag='iris')
        k.oval((x0,h*.07,depth*.495),(w*pupil,h*(pupil+.13),.22*depth),ramp(0x402229,0x25141c,0x170e18),EYE,n=16,tag='pupil')
        k.oval((x0-w*.234,h*.365,depth*.689),(w*.192,h*.198,depth*.075),0xfff9e8,LIGHT,n=11,tag='catchlight')
        if k.fine:
            k.oval((x0+w*.297,-h*.277,depth*.693),(w*.079,h*.091,.041*depth),0xffda99,LIGHT,n=9,tag='bounce')
            k.path([(-.42*w,-.54*h,.531*depth,0),(-.02*w,-.71*h,.572*depth,w*.077),(.298*w,-.63*h,.57*depth,0)],mix(iris,FLECK,.52),LIGHT,5,2)
        k.path([(side*x*w,y*h,depth*z,w*t) for x,y,z,t in [
             (-1.16,.22,.02,0),(-.68,.69,.246,.105),(-.09,.996,.234,.149),(.56,.82,.196,.123),(1.04,.39,.005,.082),(1.26,.384,-.08,0)]],ink,INK,8,2,tag='upper lid')
        if lash:
            for i in range(lash):
                a=(i+.13)/lash
                x=.982-.57*a;y=.48+.48*a
                k.path([(side*(x-.1)*w,y*h,.155*depth,0),(side*x*w,y*h,.174*depth,w*.086),(side*(x+.24)*w,(y+.18)*h,.23*depth,w*.062),(side*(x+.31-.1*a)*w,(y+.45)*h,.24*depth,0)],ink,INK,6,2,tag='lash')
    if blink:k.pick(parent)
def brow(k,side,p,w,c=INKBROWN,angle=.25,raiseby=0,h=.016):
    with k.frame(p,1,(0,side*angle,0)):
        k.path([(side*x*w,y*h+raiseby*(1-x)*.5,z*h,r*h,r*h*.60)for x,y,z,r in [(-1.,-.32,-.44,0),(-.69,.24,.52,.93),(-.21,.94,.93,.99),(.47,.77,.48,.79),(1.15,-.36,-.98,0)]],c,FUR,9,3,tag='brow')
def flower(k,p,r,petals=5,c=0xe86a7e,angle=(0,0,0),jewel=0xffc046):
    with k.frame(p,r,angle):
        for j in range(petals):
            a=tau*j/petals
            with k.frame((0,0,0),1,(0,0,a)):
                k.oval((0,.52,0),(.36,.56,.138),ramp(stain(c,.73),c,mix(c,FLECK,.26)),SILK,(.19,0,0),n=13,carve=lambda x,y,z,u,v:(x*(1+.21*y),y,z+.88*x*x),tag='petal')
                if k.fine:k.path([(0,.22,.115,0),(0,.52,.14,.019),(0,.90,.189,0)],mix(c,0xffffff,.44),SILK,n=5,sub=2)
        k.oval((0,0,.12),(.28,.28,.156),jewel,GOLD,n=14,tag='pollen')
        if k.fine:
            for j in range(8):
                k.oval((.21*sin(j*pi/4),.21*cos(j*pi/4),.258),(.036,.036,.034),0xffdf88,SILK,n=7)
def tuftfan(k,p,r,c,high,span=(-1.,1.),count=9,axis=(0,0,1),phase=0,spin=0):
    with k.frame(p,1,(0,0,spin)):
        for j in range(count):
            u=(j+.5)/count; a=span[0]+(span[1]-span[0])*u
            v=float((j*17+5)%13)/13
            angular=(span[1]-span[0])*r[0]/count
            x,y=sin(a),cos(a)
            w=angular*(.59+.23*v)
            l=1.+.104*sin(phase+7.7*j)+.048*cos(j*1.4+phase)
            z=(.25+.15*cos(a*4)+.22*v)*r[2]
            k.tuft([(x*r[0]*.47,y*r[1]*.44,0,0),
                    (x*r[0]*.66,y*r[1]*.68,z*.8,w*.94,w*.53),
                    ((x-.058*y)*r[0]*.85,y*r[1]*.868,z,w*.83,w*.49),
                    ((x-.127*y)*r[0]*l,(y+.05*x)*r[1]*l,z*.89,0)],
                   stain(c,.86+.22*v),high,axis=axis,n=9)
def roundear(k,s,p,scale,c,inner,angle=.38,flop=0):
    # One cupped, two-colour pinna. The canal is recessed into its rolled rim.
    with k.frame(p,scale,(.09,-s*angle,-s*flop)):
        def skin(u,v):
            a=tau*u
            r,z=knots([(0,-.39),(.59,-.30),(.93,-.066),(1.,.208),(.83,.353),(.675,.243),(.45,.034),(0,-.043)],v)
            return r*sin(a),r*cos(a)*1.06,z
        def dye(u,v,p):
            return mix(stain(c,.81+.24*sin(v*pi)),mix(inner,stain(inner,.54),v**5),smooth((v-.52)*14))
        k.lathe(skin,dye,15,24,FUR,tag='ear bowl')
        if k.fine:
            for i in range(3):
                x=-s*(.55-.14*i)
                k.tuft([(x,-.54,.12,0),(x,-.35,.28,.142,.055),(x+s*.187,-.21+.17*i,.359,0)],mix(c,inner,.53),mix(c,FLECK,.33),n=8)
def toes(k,p,w,h,d,c,nails,count=3,angle=(0,0,0),fur=True):
    with k.frame(p,1,angle):
        k.oval((0,0,0),(w,h,d),ramp(stain(c,.78),c,mix(c,FLECK,.13)),FUR if fur else SATIN,n=17,power=.885,tag='paw')
        for j in range(count):
            a=(j-(count-1)*.5)*(1.26/(count-1))
            k.oval((a*w,-h*.11,d*(.698-.23*a*a)),(w*1.055/count,.729*h,d*.42),nails,SATIN,n=12,power=.89,tag='toecap')
def teardrop(k,p,r,c,mat=SILK,angle=(0,0,0)):
    k.oval(p,r,c,mat,angle,n=14,carve=lambda x,y,z,u,v:(x*(1-.51*y),y,z*(1-.36*y)))
def leaf(k,p,q,w,c,vein=0xdbc471,mat=SILK,axis=(0,0,1)):
    a=Vector(p);b=Vector(q);d=b-a;t=d.normalized();N=Vector(axis);N=(N-N.dot(t)*t).normalized()
    k.tuft([(*a,0),(*(a+.32*d+N*.25*w),.94*w,.24*w),(*(a+.57*d+N*.34*w),.94*w,.24*w),(*(a+.77*d+N*.31*w),.61*w,.16*w),(*b,0)],stain(c,.68),mix(c,FLECK,.32),mat,9,axis)
    if k.fine and vein:k.path([(*a,0),(*(a+.31*d+N*.499*w),.054*w),(*(a+.59*d+N*.589*w),.044*w),(*(a+.95*d+N*.14*w),0)],vein,SATIN,6)
def pouch(k,p,scale,c,angle=(0,0,0)):
    with k.frame(p,scale,angle):
        k.oval((0,0,0),(.128,.116,.058),ramp(stain(c,.72),c),SILK,n=15,power=.63,tag='pouch')
        k.oval((0,.037,.05),(.125,.075,.026),mix(c,FLECK,.18),SILK,n=16,power=.7,tag='envelope')
        k.oval((0,-.013,.078),(.019,.021,.011),BRASS,GOLD,n=11)
def block(k,p,r,c,mat=WOOD,angle=(0,0,0),bevel=.29,tag='fitted case'):
    k.oval(p,r,c,mat,angle,n=16,rows=10,power=bevel,tag=tag)

def pin(k,p,r,c=BRASS,fixture='star'):
    with k.frame(p,r):
        k.oval((0,0,0),(1,1,.21),stain(c,.68),GOLD,n=14)
        k.ring((0,0,.148),.864,.093,c,GOLD,(pi/2,0,0),n=17)
        if fixture=='star':
            for j in range(5):
                a=tau*j/5; x=sin(a);y=cos(a)
                k.tuft([(0,0,.21,0),(x*.30,y*.30,.21,.239,.064),(x*.835,y*.835,.22,0)],0xffdb81,0xffffe4,GOLD,n=6)
        elif fixture=='jade':
            k.oval((0,0,.14),(.608,.648,.34),ramp(0x205967,0x59af8c,0xffefb7),TILE,n=13)
        elif fixture=='bolt':
            k.oval((0,0,.159),(.664,.664,.211),0xc3ab8e,GOLD,n=8,power=.7)
            k.line([(-.38,-.27,.362),(.38,.27,.362)],.075,0x462c27,INK,6)
        elif fixture=='wave':
            for y in (-.24,.13):
                k.line([(-.61,y+.15,.22),(-.25,y+.01,.27),(.26,y+.18,.26),(.64,y-.09,.22)],.097,0x6abbcb,TILE,6)
def belt(k,y,w,d,h,c,edge=BRASS,z=0,sl=0):
    def shape(x,y,z1,u,v): return x,y+sl*x,z1
    k.profile([(y-h,0,0,z),(y-h,.81*w,.81*d,z),(y-h*.97,w,d,z),(y,w,d*1.01,z),(y+h*.97,w,d,z),(y+h,.81*w,.81*d,z),(y+h,0,0,z)],
       ramp(stain(c,.65),c,stain(c,1.13),c),SILK,n=30,sub=2,carve=shape,tag='sash')
    for a in (-1,1):
        k.ring((0,y+a*h*.787,z),(w*1.007,d*1.007),min(.0065,h*.131),edge,SILK,n=30,verts=6,shear=lambda x,y,z,u:(x,y+sl*x,z))
def book(k,p,scale=1,binding=0x812d39,openbook=True,angle=(-.49,.05,.03),ribbon=None,stamp=None):
    with k.frame(p,scale,angle):
        for s in ((-1,1) if openbook else (1,)):
            with k.frame(((0 if openbook else -.08),0,0),1,(0,s*.332 if openbook else 0,0)):
                block(k,(s*.094,0,-.012),(.096,.129,.011),binding,SILK,bevel=.19,tag='book cover')
                block(k,(s*.092,0,.024),(.084,.116,.026),ramp(0xdead76,PARCH,0xf2d69c),STRAW,bevel=.24,tag='leaves')
                if not openbook:block(k,(s*.094,0,.051),(.096,.129,.011),binding,SILK,bevel=.2)
                z=.017
                for i in range(3 if k.fine else 1):
                    k.line([(s*.015,.118,z+i*.009),(s*.116,.118,z+i*.009),(s*.161,.113,z+i*.009)],.0013,0xa47240,STRAW,5)
                for j in range(6 if k.fine else 2):
                    a=(j-3)*.032+.013
                    if openbook:
                        k.path([(s*.028,a,.052,0),(s*.043,a,.053,.0022),(s*(.127+.017*cos(j*2+s)),a,.053,.0022),(s*(.136+.017*cos(j*2+s)),a,.053,0)],0xa57547,INK,n=5,sub=1)
                if not openbook or ribbon==s:
                    k.ring((s*.094,0,.05),(.056,.087),.003,BRASS,GOLD,(pi/2,0,0),n=18)
                if ribbon==s:
                    block(k,(s*.131,.093,.068),(.025,.084,.003),0xfff4da,SILK,bevel=.27)
                    if stamp=='?':
                        k.line([(s*.119,.122,.072),(s*.121,.131,.074),(s*.14,.132,.074),(s*.144,.122,.074),(s*.133,.105,.074),(s*.133,.093,.074)],.0036,0x931d34,INK,n=6)
                        k.oval((s*.133,.081,.076),(.004,.004,.003),0x90233a,INK,n=7)
                if not openbook and stamp=='X':
                    for sign in [-1,1]:
                        k.line([(.055,.042*sign,.071),(.134,-.042*sign,.071)],.009,0xfae66a,SILK)
                if not openbook and stamp=='tied':
                    for x in [.081,.119]:
                        k.line([(x,-.121,.066),(x+.02,.123,.066)],.0048,0xd8462e,SILK)
                    k.ring((.112,0,.072),.023,.004,0xe7473b,SILK,(pi/2,.22,0),n=15)
                if not openbook and stamp=='garden':
                    leaf(k,(.062,-.041,.072),(.133,.048,.072),.026,0x88ad52,FLECK)
        if openbook:
            k.line([(0,-.121,.007),(0,0,.01),(0,.127,.007)],.009,stain(binding,.6),SILK,n=9)
def brush(k,p,scale,angle=(0,0,0),pencil=False):
    with k.frame(p,scale,angle):
        k.line([(0,-.163,0),(0,.175,0)],.013,0xe0a149 if pencil else TEAK,WOOD,n=10)
        for y in [.14,.158,-.147]:
            k.ring((0,y,0),.014,.0028,BRASS,GOLD,n=12,verts=5)
        if not pencil:
            k.path([(0,.14,0,0),(0,.169,0,.021),(.002,.205,.002,.019),(-.016,.245,.008,0)],ramp(0xefd298,0xfdedd5,0x382934),FUR,n=11,tag='brush hairs')
        else:k.path([(0,.162,0,0),(0,.177,0,.016),(0,.233,0,0)],ramp(0xe7b55e,PARCH,INKBROWN),STRAW,n=9)
def sprig(k,p,size=1,tilt=0,color=0x759329):
    with k.frame(p,size,(0,0,tilt)):
        k.path([(0,-.06,0,0),(.003,.022,0,.008),(-.002,.091,.004,.005),(0,.14,0,0)],0x49732d,SILK,7)
        leaf(k,(0,.048,.002),(-.107,.111,.022),.042,stain(color,.79))
        leaf(k,(0,.073,.004),(.093,.159,-.015),.045,color)
def roll(k,p,size,angle=(0,0,0),paper=0xe1c690,cord=JADE):
    with k.frame(p,size,angle):
        k.profile([(-.162,0,0),(-.161,.039,.039),(.162,.039,.039),(.163,0,0)],paper,STRAW,n=18,sub=1,tag='scroll')
        for yy in [-.162,.162]:
            k.ring((0,yy,0),.023,.006,0xb28350,STRAW,n=15,verts=5)
        belt(k,0,.042,.042,.022,cord,stain(cord,1.24))
def spectacle(k,r=.071,half=.117,height=.02,depth=.231,c=0x6e2034):
    for s in (-1,1):
        k.ring((s*half,height,depth),(r,r*.993),.007,c,TILE,(pi/2,.068*s,0),n=29,verts=8)
        k.line([(s*(half+r),height,depth),(s*.236,height,.123),(s*.229,height+.045,-.058)],.0056,c,TILE,n=7)
        if k.fine:
            k.path([(s*half-r*.73,height+r*.68,depth+.006,0),(s*half-r*.529,height+r*.845,depth+.006,.0026),
                    (s*half-r*.1,height+r*.995,depth+.006,0)],0xffc692,LIGHT,5)
    k.line([(-half+r,height,depth),(-.022,height+.018,depth+.012),(.022,height+.018,depth+.012),(half-r,height,depth)],.0064,c,TILE,n=8)
def keys(k,p,r=1):
    with k.frame(p,r,(.12,-.103,.18)):
        k.ring((0.,0,0),.052,.008,BRASS,GOLD,(pi/2,0,0),n=20)
        for s in (-1,1):
            with k.frame((.025*s,-.044,.004),1,(0,0,s*.239)):
                k.line([(0,0.,0),(0,-.107,0)],.011,BRASS,GOLD,9)
                k.ring((0,0,0),.016,.004,0xffdf95,GOLD,(0,0,pi/2),n=14)
                for x,y in [(.019,-.074),(.011,-.089),(.018,-.105)]:
                    block(k,(x*s,y,0),(.015,.005,.006),0xffcf70,GOLD,bevel=.46)
def robe(k,cloth,lining,trim=0xe8bd78,build=1.,style=0,hem=.079,top=.984,prop=None,footcolor=None,waist=True,arm=True,skin=0xffdfbe,sleeve=None,pattern=None,slug=''):
    """A full flared haori cut in a wrap, with a raised neck and a joined inner skirt."""
    base=slug+'hips'
    k.bone(base,(0,.236,0))
    w=build
    if footcolor is not False:
        for s in (-1,1):
            x=s*.114*w
            with k.frame((x,0,.044),1,(0,.126*s,0)):
                k.oval((0,.085,.045),(.099,.068,.164),ramp(0x382632,footcolor or stain(cloth,.49),stain(lining,.89)),SILK,n=15,power=.66,tag='cloth shoe')
                k.oval((0,.026,.044),(.099,.026,.167),0x543934,WOOD,n=12,power=.57,tag='sole')
                k.oval((0,.17,-.015),(.072,.132,.086),stain(cloth,.73),SILK,n=13)
    def pleats(x,y,z,u,v):
        theta=tau*u
        f=1.+(.013+.042*(1-v)**2)*cos((9+style%3)*theta+.25*sin(8*y)+.24*style)
        y+=sin(theta*5+style*.9)*.012*(1-v)+.009*sin(theta*3.13)*v
        return x*f,y,z*f
    def dyed(u,v,p):
        a=tau*u
        val=.92+.11*sin(10*a+.4*cos(p[1]*9+style))+ .032*cos(a*18+v*5)
        return stain(mix(stain(cloth,.59),cloth,S(v*2.07+.067*cos(a*6.+.52))),val)
    hp=top/1.
    k.profile([(hem+.043,0,0),(hem+.021,.274*w,.229,-.027),(hem,.321*w,.261,-.027),(hem+.033,.326*w,.261,-.026),(hem+.083,.311*w,.249,-.024),(.29*hp,.28*w,.212,-.019),(.488*hp,.226*w,.174,-.017),
              (.66*hp,.237*w,.188,-.012),(.813*hp,.27*w,.204,-.014),(.884*hp,.267*w,.175),(.977*hp,.182*w,.146),(top,0,0)],
              pattern or dyed,SILK,n=42,sub=3,carve=pleats,tag='pleated robe')
    def edging(x,y,z,a):
        f=1.+.039*cos((9+style%3)*a+.25*sin(8*y)+.24*style)
        return x*f,y+.010*sin(a*5+style*.9),z*f
    for dy,th,co in [(.025,.013,lining),(.057,.0052,trim)]:
        k.ring((0,hem+dy,-.026),((.328 if dy<.04 else .321)*w,.263 if dy<.04 else .259),th,co,SILK,n=48,verts=6,shear=edging,tag='hem embroidery')
    # Long facing crossing the skirt. Close to the surface from the belt to the hem.
    for s in (1,-1):
        k.path([(x*w,y*hp,z,r*w,d) for x,y,z,r,d in [
            ((.126 if s==1 else -.136),.504,.128,0,0),
            (-s*.021,.706,.19,.045,.022),
            (s*.117,.873,.168,.051,.028),
            (s*.182,.993,.069,.069,.032),
            (s*.157,1.045,-.096,.042,.032),
            (0,.947,-.157,0,0)]],ramp(stain(lining,.7),lining,mix(lining,FLECK,.19),lining),SILK,n=12,sub=3,tag='upper facing')
        k.path([(x*w,y*hp,z,r) for x,y,z,r in [(-s*.082,.607,.167,0),(-s*.023,.702,.208,.006),
            (s*.107,.878,.199,.006),(s*.16,.998,.105,.005),(s*.132,1.048,-.048,0)]],trim,SILK,n=6,tag='piping')
    k.oval((0,.871*hp,.012),(.161*w,.181*hp,.162),ramp(cloth,lining),SILK,n=20,tag='inner wrap')
    if waist:
        belt(k,.517*hp,.244*w,.192,.056*hp,lining,trim,z=-.01,sl=.02)
        pin(k,(-.052*w,.517*hp,.188),.036,trim,'jade' if style%2 else 'star')
        if style%4==0:
            pouch(k,(-.211*w,.421,.132),.754,stain(lining,.685),(0,-.443,-.13))
        for i in (-1,1):
            x=i*.022
            k.tuft([(-.061,.55,.159,0),(-.064+x,.46,.195,.029,.016),(-.042+x*1.63,.332,.215,.023,.01),(-.032+x*2.23,.235+.028*i,.237,0)],
                 lining,mix(lining,trim,.46),SILK,n=8)
    if arm:
        for s,tag in ((-1,'L'),(1,'R')):
            k.bone(slug+'fore'+tag,(s*.212*w,.81*hp,-.043),base)
            holding=prop in ['book','case','brush','ballot','chart','flag','pan','spool']
            hx=(.184 if holding else .221)*w*s;hy=(.654 if holding else .555)*hp;hz=.288 if holding else .202
            if prop=='brush' and s==1:hy+=.094
            if prop=='pan' and s==1:hy+=.167;hx+=.108
            cl=sleeve or cloth
            k.path([(s*.16*w,.91*hp,-.085,0,0),(s*.238*w,.823*hp,-.036,.116*w,.111),(s*.306*w,.657*hp,.065,.124*w,.125),
                    (s*.299*w,.566*hp,.165,.13*w,.12),(hx*1.135,hy-.031,hz-.034,.101*w,.097),(hx,hy,hz,0,0)],
                    ramp(stain(cl,.63),cl,cl,stain(cl,.79),lining),SILK,n=18,sub=3,flute=.042,tag='sleeve')
            k.oval((hx*1.055,hy-.02,hz-.021),(.092*w,.082,.081),lining,SILK,n=15)
            k.oval((hx,hy,hz+.023),(.068*w,.063,.054),ramp(stain(skin,.73),skin,mix(skin,FLECK,.36)),FUR,n=16,tag='hand')
            for j in range(3):
                k.oval((hx-.031*s,hy-.035+.030*j,hz+.063),(.032,.015,.02),skin,FUR,(0,s*.37,-.215*s),n=10,tag='finger')
            if style%3==0 and k.fine: pin(k,(s*.335*w,.742*hp,.055),.023,trim,'bolt')
    k.pick(base)
    return base
def key_wheel(k,p,r,c=BRASS):
    with k.frame(p,r):
        k.ring((0,0,0),.714,.128,c,GOLD,(pi/2,0,0),n=19)
        for i in range(9):
            with k.frame((.845*sin(tau*i/9),.845*cos(tau*i/9),0),1,(0,0,-tau*i/9)):
                block(k,(0,0,0),(.124,.163,.081),c,GOLD,bevel=.54)
            if i%3==0:k.line([(0,0,.014),(.68*sin(tau*i/9),.68*cos(tau*i/9),0)],.057,c,GOLD,n=6)
        k.oval((0,0,0),(.23,.23,.145),stain(c,.75),GOLD,n=11)
