"""Companion recipes, kept independent of the three live table slots."""
from math import sin,cos,pi,tau,atan2
import numpy as np
from wheel import Piece,rgb,blend,curve,spline,unit,join,angles
from clay import CAT, cap_end, seal, liquid, hollow, GILT, GOLD, CHALK, INDIGO, CLAY, DARK, TEAL

def moon(q=1,light=False):
    a=Piece('Moon',CAT['Moon'],q)
    def band(name,r,z,w,c,sy=1,n=64,k=6):
        a.rim(name,'Iron' if c in (GOLD,GILT) else 'Porcelain',r,z,w,c,n=n,k=k,squash=(1,sy))
    # Oval foot, with a narrow silver and blue stepped base.
    prof=[(3,5),(46,5),(51,0),(62,0),(66,3),(66,6),(63,8),(65,12),(62,16),(54,22),(39,23)]
    foot=a.turn('Oval foot','Porcelain',prof,CHALK,64,squash=(1,.59))
    cap_end(a,foot,a.count(64),'#cbb38d','Porcelain',True)
    seal(a,4.71,1.18,'Porcelain',INDIGO)
    for r,z,w,c in [(65,3,1.6,INDIGO),(65,6,1.1,GOLD),(65,12,1.26,INDIGO),(59,18,1.1,INDIGO)]:
        band('Porcelain step',r,z,w,c,.59,n=52,k=4)
    # Front and back have the same orientation to a viewer. Their turns share an equator.
    h=127
    for i in range(2):
        side=1-2*i
        def axis(p):
            return np.stack((p[...,0]*side,-p[...,2]*side,h+p[...,1]),axis=-1)
        def uv(th,r,z,t):
            return (i+.5+r*np.cos(th)/228)/2,.5-r*np.sin(th)/228
        body=[(113,0),(112.8,7),(111,14),(107,22),(101,28),(94,33),(87,36),(77,39),
              (62,42.5),(43,44.7),(22,46.2),(3,47)]
        shell=a.turn('Ferry' if i==0 else 'Returning home','Underglaze',body,CHALK,88,axis=axis,uv=uv)
        ring=shell.pos.reshape(-1,a.count(88)+1,3)[-1,:-1]*1000
        u,v=uv(angles(a.count(88))[:-1],3,0,1)
        a.cap('Seal of the horizon','Underglaze',ring,CHALK,uv=np.vstack((np.column_stack((u,v)),[(i+.5)/2,.5])))
        for rad,z,c,w in [(112,10,INDIGO,1.95),(110,16,GOLD,1.23),(106,23,INDIGO,1.29),(97.6,30.6,GILT,1.14)]:
            a.rim('Cobalt and gold','Porcelain' if c==INDIGO else 'Iron',rad,z,w,c,n=68,k=5,axis=axis)
        # The opposite handles are ribbons edged with two separate brass wires.
        pts=spline([(side*x,0,z,r)for x,z,r in [(20,256,7),(37,249,6),(59,257,6.4),(71,255,7),(77,243,6),(74,230,6),(64,216,7),(59,215,7)]],4)
        a.coil('Ribbon','Porcelain',pts,INDIGO,n=12)
        for d in (-1,1):
            b=pts.copy();b[:,1]=d*(b[:,3]-.2);b[:,3]=1.17
            a.coil('Wire edging','Iron',b,GILT,n=6,ref=(1,0,0))
        flourish=curve([(64*side,0,223,3.7),(68*side,0,248,3.3),(43*side,0,222,1.76),(60*side,0,233,1.6)],16)
        a.coil('Ruyi','Porcelain',flourish,INDIGO,n=7)
        a.bead('Turquoise','Porcelain',(60*side,0,233),(3,3,3),'#41777a',n=8,steps=4)
    neck=[(34,219),(34,229),(30,234),(22,238),(19,246),(18,262),(20,270),(26,276),(26.5,282),
          (25.8,285),(22,286),(21.3,283),(21.4,278),(16,268),(15.2,258),(15.5,238)]
    k=a.turn('Porcelain neck','Porcelain',neck,CHALK,48)
    cap_end(a,k,a.count(48),'#537292','Porcelain',False,'Shadow inside')
    for r,z,w,c in [(31.1,232,1.87,INDIGO),(21,240,1.13,GOLD),(18.68,249,.89,INDIGO),
                    (18.34,261,1.17,INDIGO),(20,270,.87,INDIGO),(26,277,2.2,INDIGO),(24.4,285,.91,GOLD)]:
        band('Cobalt line',r,z,w,c,n=44,k=5)
    return a

def plum(q=1,light=False):
    a=Piece('Plum',CAT['Plum'],q)
    c='#e38a65'
    prof=[(4,4),(41,4),(43,0),(52,0),(55,4),(68,9),(79,17),(88,30),(92,42),
          (92.5,56),(89,68),(83,79),(73,90),(60,97),(53,101),(48,103),(47,108),
          (46,110),(39.5,110),(39,102),(43,97),(63,91),(74,80),(82,67),(85,50),(81,31),(73,22),(55,14),(4,14)]
    body=a.turn('Sand clay','Clay',prof,c,72)
    cap_end(a,body,a.count(72),'#803d27','Relief',True)
    cap_end(a,body,a.count(72),'#642a17','Relief',False,'Well')
    seal(a,3.59,1.50,'Relief','#491b10')
    a.rim('Wheel ridge','Relief',48.1,104,1.3,'#9b4930',n=44,k=5)
    a.rim('Tool line','Relief',53.5,4,1.1,'#6e2c1f',n=52,k=5)
    liquid(a,63.9,90,n=48)
    handle=spline([(-62,0,77,15),(-96,0,102,14),(-124,0,101,11),(-143,0,79,10.5),
                   (-147,0,52,9.1),(-128,0,23,9.5),(-98,0,21,10),(-74,0,34,13)],5)
    a.coil('Pulled loop','Clay',handle,c,n=16)
    sp=spline([(69,0,40,17),(100,0,50,18),(116,0,75,14),(126,0,104,10),(143,0,121,10.1),(157,0,125,12)],6)
    v=a.coil('Pulled spout','Clay',sp,c,n=18)
    hollow(a,v,sp,18,'Relief',False,c,'#452019',3.5)
    # A branch follows the thrown wall. Flowers do not float on a flat decal.
    def surface(u,z,r=0):
        rr=np.interp(z,*np.array(prof[4:16]).T[::-1])+r
        return np.array([rr*sin(u),-rr*cos(u),z])
    for i,seq in enumerate([[(-1.48,20),(-.58,26),(-.72,53),(.12,45),(.72,87)],
             [(-.53,43),(-.57,64),(-.25,80),(-.41,86)],[(.13,57),(.32,40),(.84,41),(.95,55)],
             [(-1.36,23),(-.82,17),(-.62,20),(-.63,29)]]):
        path=[(*surface(u,z,.54),w) for (u,z),w in zip(curve(seq,31),np.linspace(2.1 if i==0 else 1.54,.42,32))]
        a.coil('Plum wood','Relief',path,'#683521',7,ref=(1.,0.,0.))
    def flower(u,z,f):
        p=surface(u,z,1.)
        a.bead('Receptacle','Relief',p,(3.1*f,3.1*f,3.1*f),'#692917',8,4)
        for j in range(5):
            t=tau*j/5+u
            k=surface(u+.055*f*cos(t),z+f*5.68*sin(t),2.01)
            a.bead('Blossom','Relief',k,(4.9*f,1.94*f,4.35*f),('#f5c3a2','#ecae8a','#f8dcbd')[j%3],10,5,angle=u,tilt=.31*cos(t))
            k=surface(u+.023*f*cos(t),z+2.6*f*sin(t),4.3)
            a.bead('Stamen','Relief',k,(.83*f,1.1*f,.83*f),GOLD,6,4,angle=u)
        a.bead('Pistil','Relief',surface(u,z,4.35),(2.09*f,1.5*f,2.09*f),'#9c4a30',8,5,angle=u)
    for u,z,s in [(-.87,26,.52),(-.51,45,.84),(-.39,71,.89),(-.081,52,1.22),(.43,70,.68),(.56,45,.86)]:
        flower(u,z,s)
    for u,z in [(-.4,84),(-.36,80),(.71,86),(.91,52),(-.63,28),(.10,57)]:
        a.bead('Bud','Relief',surface(u,z,1.2),(2.94,2.3,3.65),'#ec956a',9,5,angle=u)
    a.group='lid'
    lid=[(3,110),(33,110),(34,103),(38,103),(38,110),(46,110.35),(50,112),
         (50,115),(49,117),(44,120),(34,123),(16,126),(4,126)]
    top=a.turn('Cap','Clay',lid,c,56)
    cap_end(a,top,a.count(56),'#a74e28','Relief',True,'Inside lid')
    cap_end(a,top,a.count(56),CLAY,'Relief',False,'Button')
    a.rim('Cord lip','Relief',49.,117.6,.84,'#89341d',52,6)
    handle=spline([(-25,0,121,4.1),(-14,0,128,5.9),(-11,0,139,4.7),(-3,0,145,4.8),
                   (16,0,147,4.1),(29,0,140,3.7),(24,0,129,3.9),(32,0,121,5.4)],4)
    a.coil('Twig','Clay',handle,'#aa512e',n=11)
    a.coil('Spur','Clay',curve([(6,1,146,3.8),(13,-10,155,3.8),(4,-11,161,1.4)],10),c,n=9)
    a.bead('Bud','Relief',(4,-11,161),(3.7,3.1,3.2),'#efd0a8')
    a.group='body'
    return a
def tray(q=1,light=False):
    a=Piece('Weave',CAT['Weave'],q)
    def rail(w,h,r,z,q=5):
        pts=[]
        for i in range(4):
            for t in np.linspace(i*pi/2,(i+1)*pi/2,q+1):
                x=((w-r) if i in [0,3] else (r-w))+cos(t)*r
                y=((h-r) if i<2 else (r-h))+sin(t)*r
                pts.append([x,y,z])
        pts.append(pts[0]);return np.array(pts)
    def wood(name,w,h,r,profile,c,mat='Lacquer',cap=False):
        pts=np.stack([rail(w+x,h+x,r+x,z,a.count(5))for x,z in profile])
        v=a.grid(name,mat,pts,c)
        if cap:
            for j in [0,-1]:a.cap('End',mat,pts[j][:-1],c,down=j==0)
        return v
    wood('Dark well',219,125,17,[(-2,7),(0,10),(0,24)],'#4d261c',cap=True)
    wood('Lacquered sides',225,131,22,[(-5,5),(0,8),(1,12),(1,32),(0,37),(-2,39),(-5,39),(-8,37),(-9,29),(-9,7),(-5,5)],'#7a3620')
    for w,z,c in [(226,12,GOLD),(226,33,GILT),(222,39,GOLD)]:
        xy=rail(w,w-94,22.,z,a.count(6))
        a.coil('Inlaid brass','Iron',np.column_stack([xy,np.full(len(xy),.85)]),c,n=6,ref=(0,0,1),loop=True)
    # Eleven real steam-bent slats. Each reads a different stretch of the bamboo.
    for j in range(11):
        y=(j-5)*21.78
        outline=[(-9,25),(-10.23,27),(-10.23,34),(-8.19,35.65),(-6.7,36),(6.7,36),(8.19,35.65),(10.23,34),(10.23,27),(9,25),(-9,25)]
        xs=[-214,-212,-204,-122,-34,51,123,198,212,214]
        edge=6 if j in (0,10) else 0
        xyz,uv=[],[]
        for x in xs:
            r=.93 if abs(x)==214 else 1.
            xyz.append([[x-edge*np.sign(x) if abs(x)>198 else x,y+l*r,z-(1.-r)*13]for l,z in outline])
            uv.append([[(x+215)/430,(34+17*j+h*1.38)/256] for h in range(len(outline))])
        tint=.93+.032*cos(3*j)
        a.grid('Bamboo','Bamboo',xyz,np.array([1.,.84,.57])*tint,uv=uv,flip=True)
        for i in [0,-1]:
            a.cap('Bamboo end','Lacquer',xyz[i][:-1],'#985f32',down=i==-1)
    for sign in [-1,1]:
        for y in [-8,0,8]:
            xy=curve([(214*sign,y,29),(213*sign,y,45),(230*sign,y,46),(225*sign,y,19)],12)
            a.coil('Ties','Iron',np.column_stack([xy,np.full(len(xy),1.32)]),GILT,n=6)
        for y in [-92,92]:
            foot=a.turn('Pad','Lacquer',[(12,0),(13,1.5),(12.5,7),(10,8)],'#44271a',20,center=(sign*186,y))
            cap_end(a,foot,a.count(20),'#44271a','Lacquer',True)
    seal(a,6.72,2.21,'Iron',GILT)
    return a
