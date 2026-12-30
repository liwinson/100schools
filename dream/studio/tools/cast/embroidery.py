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
