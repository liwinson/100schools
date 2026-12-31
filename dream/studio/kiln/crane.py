"""A pierced bronze incense keeper. Ports are open tubes, never painted ovals."""
from wheel import Piece,blend,curve,join,unit,spline,rgb
from math import cos,sin,pi,tau,atan2
import numpy as np
from clay import GOLD as gold, GILT as gilt, CAT, cap_end as cap, seal
ink='#184340';aged='#9b582b'
def censer(q=1,light=False):
    a=Piece('Crane',CAT['Crane'],q)
    def wire(r,z,d,color,mat='Iron',n=68,k=6):
        a.rim('Cast wire',mat,r,z,d,color,n,k)
    def dot(pt,r,c,mat='Iron',n=8,steps=4,ang=0,tilt=0):
        a.bead('Chased dot',mat,pt,r,c,n=n,steps=steps,angle=ang,tilt=tilt)
    def rad(theta,r,z):return [r*cos(theta),r*sin(theta),z]
    def band(name,p,c,mat='Cloud',n=72,loop=False):
        return a.turn(name,mat,p,c,n,loop=loop)
    for i in range(3):
        t=tau*i/3-pi/2
        x,y=rad(t,68,0)[:2]
        v=a.turn('Bronze foot','Cloud',[(6,0),(9,1),(8.9,4),(6,6),(5,13),(5,25),(9,31),(10,36),(8,40)],
                 '#b76530',n=18,center=(x,y))
        cap(a,v,a.count(18),aged,'Cloud',True)
        for z,r in [(4,8.3),(26,6.3)]:
            a.rim('Foot ring','Iron',r,z,1.17,gilt,n=18,k=5,center=(x,y))
        dot([x,y,32],(12,11,10),gold,n=10,steps=6)
    bowl=band('Belly',[(4,24),(58,24),(70,30),(77,35),(80,40),(87,48),(92,59),(94,77),(93,93),
                (89,105),(87,115),(91,125),(99,130),(99,134),(94,137),(85,137),
                (83,125),(79,114),(83,104),(86,92),(86,70),(81,54),(62,36),(4,34)],'#bc7548')
    cap(a,bowl,a.count(72),aged,'Cloud',True)
    cap(a,bowl,a.count(72),'#3d3029','Patina',False,'Bowl')
    seal(a,23.62,2.04,'Iron',gilt)
    a.disk('Spent ash','Patina',84.9,81,'#3c4135',n=66)
    for r,z,w,c in [(68,29.5,1.4,gilt),(78,37,2.,gold),(88.5,49,2.4,gilt),(94,79,2.,gold),
                    (93.5,91,1.34,gilt),(88.6,106,.98,gold),(88,111,1.59,gilt),
                    (89,121,1.2,gold),(98,130,2.67,gilt),(97,135,1.35,gold)]:
        wire(r,z,w,c)
    # Repoussé lotus frieze and alternating flecks of inset malachite.
    for i in range(22):
        u=tau*i/22
        arc=[]
        for j in range(11):
            t=-1+j*.2
            z=51+25*(1-t*t)
            arc.append([*rad(u+t*pi/22,94-.0088*(76-z)**2,z),1.04])
        a.coil('Lotus leaf','Iron',arc,gilt,n=5,ref=(0,0,1))
        dot(rad(u,92.9,62.9),(1.8,2.4,5.7),ink if i%2 else aged,'Patina',7,4,u)
        dot(rad(u,93.9,84.9),(2.9,2.9,2.9),gilt,'Iron',7,4,u)
    for i in range(16):
        u=tau*(i+.5)/16
        dot(rad(u,90.56,101.),(3.24,4.66,3.6),'#397f71','Patina',10,5,u)
        a.rim('Setting','Iron',5.,0,1,gold,14,4,
          axis=lambda p:np.stack(((91+p[...,2])*cos(u)-p[...,0]*sin(u),
                                (91+p[...,2])*sin(u)+p[...,0]*cos(u),p[...,1]+101),axis=-1))
    for side in [-1,1]:
        seq=spline([(side*x,0,z,r)for x,z,r in [(81,0+68,6),(103,72,5),(124,105,4.7),(131,140,4.57),
                               (129,158,4.8),(120,162,5.2),(108,153,4.3),(98,129,4.3),(91,122,6)]],4)
        a.coil('Raised ear','Cloud',seq,'#b67949',n=13)
        for delta in [-1,1]:
            v=seq.copy();v[:,1]+=delta*v[:,3]*.89;v[:,3]=1.18
            a.coil('Ear edge','Iron',v,gilt,n=6)
        dot((93*side,0,70),(8.5,7.4,8.5),gold)
    a.group='lid'
    band('Lid seat',[(82,129),(82,137.4),(92.35,138.6),(92.6,141.3),(90,145),(85,146),
                     (81,143),(79,139),(79,129),(82,129)],'#955727',n=72,loop=True)
    wire(90,143.3,2.1,gilt)
    def ports(n,r0,r1,z0,z1,phase):
        k=4*a.count(4)
        span=pi/n
        thickness=3.75
        def XYZ(x,y,t,depth=0):
            r=r0+(r1-r0)*(.5+.5*y)-depth
            z=z0+(z1-z0)*(.5+.5*y)
            return rad(t+span*x,r,z)
        # Segmented tiles share their boundary edges. Each aperture has a return.
        for j in range(n):
            u=tau*(j+phase)/n
            inner=[];outer=[];inside=[];outside=[]
            for h in range(k+1):
                theta=tau*h/k+pi/4
                x,y=cos(theta),sin(theta)
                cx,cy=x/max(abs(x),abs(y)),y/max(abs(x),abs(y))
                f=lambda a:np.sign(a)*abs(a)**.68
                ax,ay=.703*f(x)*(1-y*.076),.785*f(y)
                inner.append(XYZ(ax,ay,u))
                outer.append(XYZ(cx,cy,u))
                inside.append(XYZ(ax,ay,u,thickness))
                outside.append(XYZ(cx,cy,u,thickness))
            def tile(pts,c,flip=False):
                a.grid('Pierced tile','Cloud',pts,c,flip=flip)
            tile([inner,outer],'#bb723c',True)
            tile([inside,outside],'#754623')
            tile([inner,inside],'#744228')
            rim=np.column_stack((np.array(inner),np.full(k+1,1.087)))
            a.coil('Window moulding','Iron',rim,gilt,n=5,ref=(cos(u),sin(u),0),loop=True)
    ports(16,87,71,145,171,.5)
    band('Fillet',[(66.7,170),(71,170),(71.7,174),(68.5,177),(63.15,177),(66.7,170)],'#bb7645',loop=True)
    wire(70,173,2.,gilt)
    ports(12,68.7,35,176,190,.17)
    band('Crown',[(31,188.5),(35,189),(34.8,194),(23,197),(16.4,199),(15.7,205),
                  (18,207),(12,210),(2,210)],'#b06c3d',n=48)
    wire(34.5,192,1.7,gilt);wire(18,206,1.46,gold,n=34)
    # A crane looking downriver. Swept tail, two legs, recurved neck and folded wings.
    for s in [-1,1]:
        a.coil('Shin','Iron',[(s*6.8,s*3.4,209,1.41),(s*4.5,s*5,216,1.3),
                 (s*4.9-1,s*5,224,1.87),(s*8,s*5,231,1.95)],gilt,n=7)
        a.coil('Claw','Iron',[(s*6.8-6,s*3.4,210,1.0),(s*6.8,s*3.4,211,1.19),(s*6.8+7,s*3.4,209.7,.7)],gilt,n=6)
    dot((-4,0,232),(24.3,9,10),gilt,'Iron',20,10,0,.044)
    for s in [-1,1]:
        dot((-9,6.5*s,234),(20,4.5,7),'#ae6b38','Cloud',13,6,0,-.057)
        for i in range(4):
            a.coil('Folded flight','Iron',curve([(-1,8.9*s,238-i*2,1.32),(-15,s*12,242-i*2,1.7),
                              (-30,s*9,233-i*2,1.3),(-44+i*2,5*s,236-i*3,.24)],9),gilt,n=5)
    a.coil('Recurved neck','Iron',spline([(9,0,228,7.7),(18,0,234,7),(21,0,242,4.15),
          (16,0,254,3.4),(14,0,264,3.5),(20,0,271,4.1),(28,0,271,4.1)],5),gilt,n=11)
    dot((27,0,271),(7.15,5.21,5.33),gilt,'Iron',12,8)
    dot((27,0,275.25),(4.22,3.94,1.86),'#97382c','Relief',10,5)
    a.coil('Bill','Iron',[(31,0,270,2.62),(44,0,268,1.24),(63,0,263,.3)],gold,n=8)
    for s in [-1,1]:dot((29.74,s*4.4,271.69),(1.2,1.03,1.16),'#071c21','Patina')
    a.group='body'
    return a
