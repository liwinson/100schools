"""The ferryman's lantern. A cross-project exercise for wheel.py and glb.py.

The shade has one UV seam under the back rib. The shade and fretwork stay still.
The bail, inner carousel and two tassels have their own physical pivots.
"""
from math import sin,cos,pi,tau
from pathlib import Path
import argparse
import json
import numpy as np
from wheel import Piece,angles,curve,blend,rgb,join,spline,unit
from glb import Writer,load_glb,read_accessor
ROOT=Path(__file__).resolve().parent
HERE=ROOT/'build'
MATERIALS={
    'Bronze':dict(metal=.84,rough=.3,coat=.17),
    'Lacquer':dict(metal=.22,rough=.28,coat=.5,coatRough=.14),
    'Silk':dict(metal=0.,rough=.65,map='Homecoming.jpg',emit=[.86,.73,.51],double=True),
    'Halo':dict(metal=.05,rough=.56,emit=[1.,.42,.094]),
    'Thread':dict(metal=.03,rough=.46,coat=.08),
    'Flight':dict(metal=.78,rough=.3,double=True)}
RIBS=[0,.175,.422,.601,.802]
GOLD='#d49750'
GILT='#edc880'
DEEP='#563022'
INK='#0b3437'
JADE='#36726a'
RED='#b0351b'
PINS=274
# Reversible animation range. Pins are the only intended handle contact.
def xyz(u,r,z):return (-r*sin(u*tau),r*cos(u*tau),z)
def polar(u,r,z,w):return (*xyz(u,r,z),w)

def make_lantern(q=1):
    a=Piece('Ferry',dict(title='The ferryman’s lantern',han='歸舟燈',origin=[0,0,0],yaw=0,
        pins=[0,.274,0],travelDegrees=[0,72],rim_mm=94,silk=[48,241],ribs=RIBS,
        stops={'bridge':.511,'moon':.688,'ferry':.889,'windows':.361}),q)
    def band(name,profile,col,mat='Lacquer',n=60):return a.turn(name,mat,profile,col,n)
    def gold(name,r,z,w=1.,c=GOLD,k=4,n=60,h=None):
        a.rim(name,'Bronze',r,z,w,c,k=k,n=n,h=h)
    def ball(name,pt,sz,col,mat='Bronze',n=10,steps=5):
        a.bead(name,mat,pt,sz,col,n=n,steps=steps)
    # Neutral silk coordinates. The seam is buried under a continuous rear strip.
    h0,h1=48,241
    def radius(t):return 75+8*np.sin(t*pi)**.82
    levels=np.linspace(0,1,17)
    def shade(th,r,z,t):
        shade=.76+.24*np.sin(t*pi)**.4
        return np.array([.97,.95,.94])*(shade+.012*np.cos(th*45))[...,None]
    def fold(th,r,z,t):
        return r+.34*np.cos((z-h0)*pi/6.)+.23*np.sin(30*th),z
    # Offset the pavilion past the left cord. An unmodified wrap obscures its windows.
    def wrap(th,r,z,t):
        x=(th-pi/2)/tau
        return np.interp(x,[0,.175,.285,.361,.422,.511,1],[0,.117,.219,.295,.384,.511,1]),1-t
    a.turn('River panorama','Silk',list(zip(radius(levels),h0+(h1-h0)*levels)),shade,n=80,bend=fold,uv=wrap)
    # Folded binding, gesso on the lower edge, two dark wood ribbons.
    for j,u in enumerate(RIBS):
        edge=np.array([polar(u,rr+1.58,zz,2.85 if j==0 else 1.84)
                       for rr,zz in zip(radius(levels),h0+(h1-h0)*levels)])
        a.coil('Back seam' if j==0 else 'Split bamboo','Lacquer',edge,INK,n=6,
               ref=xyz(u,1,0),aspect=1.17)
        a.coil('Spun gold line','Bronze',[(x,y,z,.49)for x,y,z in
               [xyz(u,rr+(4.38 if j==0 else 3.35),zz)for rr,zz in zip(radius(levels),h0+(h1-h0)*levels)]],GILT,n=4)
        for z,d in ((h0,1),(h1,-1)):
            a.coil('Silk ties','Bronze',[polar(u,77,z,3.4),polar(u,78.1,z+d*3,3.3),polar(u,78.65,z+d*10,1.35)],GOLD,n=6)
    # Foot and underside. All metal mouldings are real profiles in millimetres.
    base=[(57,3),(58,0),(64,0),(66,2.7),(65,4),(61,6),(61,9),(72,12),(79,13),(81,15),(80,17),(74,18)]
    band('Carved plinth',base,lambda th,r,z,t:blend('#102324','#1e5650',.36+.24*np.cos(t*25+th*4)))
    a.disk('Lower disc','Lacquer',57,3,'#712e1d',n=60,down=True)
    gold('Foot ring',65,2.5,1.15,GILT)
    gold('Threaded rim',74,12.8,1.38)
    gold('Lower rail',79.3,17,1.6)
    # Lower diamond grille. Each rhombus consists of two tilted, continuous cords.
    band('Lower furnace',[(66,14),(66,43)],'#f8bf63','Halo')
    for sign in (-1,1):
        line=[polar(k/48,74.0,28.35+9.2*sign*cos(pi*k/2),1.28) for k in range(49)]
        a.coil('Bound lozenge','Bronze',line,GILT if sign>0 else GOLD,n=5,ref=(0,0,1),loop=True)
    for k in range(12):
        u=k/12.
        a.coil('Mortise','Lacquer',[polar(u,74,17,2.48),polar(u,74,39,2.48)],INK,n=5)
        ball('Amber pin',xyz(u,76,28),(2.9,2.9,2.9),'#ed9642',n=6,steps=3)
    band('Lower lacquer',[(73,37),(80,38),(82,41),(82,45),(79,46),(79,51),(74.5,51.5)],INK)
    gold('Bottom piping',80,38.8,1.35,GILT)
    gold('Iron-red stripe',81.75,42.9,.8,'#bc6f35')
    gold('Lower gesso',78.5,50.9,1.28,GILT)
    # Upper backlight and two rails. The shadow-figures occupy an independent air gap.
    band('Upper lacquer',[(75,238.6),(80,239),(83,242),(85,246),(84,249),(76,251)],INK)
    gold('Upper gesso',80.5,240,1.34,GILT)
    gold('Carved moulding',84.2,245,1.34)
    gold('Upper sill',81.5,249,1.5,GILT)
    band('Upper furnace',[(66,248),(66,277)],'#ffc167','Halo')
    for k in range(12):
        u=(k+.5)/12
        edge=[polar(u,81,248,3),polar(u,81,253,1.55),polar(u,81,269,1.55),polar(u,81,274,3)]
        a.coil('Window post','Lacquer',edge,INK,n=6)
    # Ogee arches above the rotating swallows.
    arch=[]
    for k in range(12):
        for delta,z in [(0,263),(.18,269),(.36,269.3),(.5,272.5),(.64,269.3),(.82,269)]:
            arch.append(polar((k+.5+delta)/12,82,z,1.25))
    a.coil('Twelve clouds','Bronze',arch+[arch[0]],GILT,ref=(0,0,1),loop=True,n=5)
    band('Crown',[(67,270),(87,271.5),(90,274),(90,277),(85,279),(82,283),(70,284),(62,288),(55,290),(43,295),(29,298),(16,299),(8,298)],INK,n=64)
    gold('Rain catch',89,273,1.75)
    gold('Eave glint',90,277,1.4,GILT)
    gold('Crown seam',81.2,282,1.3)
    gold('Crown seam',56,290,1.1,GILT)
    for j in range(10):
        u=j/10+.05
        a.coil('Ridge','Bronze',[polar(u,83,281.8,1.48),polar(u,69,285,1.33),
            polar(u,43,295,1.11),polar(u,16,300,.74)],GOLD,n=5,ref=(0,0,1))
    band('Jade finial',[(8,296),(16,298.5),(16,301.3),(9,303),(10.5,307),(9,312),(4,316),(.8,321)],'#429886',n=26)
    gold('Collar',15,301,1.5,GILT,n=26)
    gold('Top pin',3,317,.82,GILT,n=14)
    # Side barrels have a fixed axle, independent of the swinging bail.
    for side in (-1,1):
        def axis(xyz):return np.stack([side*(84+xyz[...,2]),xyz[...,0],PINS+side*xyz[...,1]],axis=-1)
        a.turn('Hinge','Bronze',[(8.5,0),(9.5,5),(9.5,8),(5.5,9),(5.5,22),(9,23),(8.5,25),(5,26)],GOLD,20,axis=axis)
        ball('Cabochon',(110*side,0,PINS),(2.7,5.2,5.2),'#64b29b','Lacquer')
        # Cord, sliding bead, knot, flared thread bundle, very small tip.
        xx=side*97.
        g='tasselL' if side<0 else 'tasselR'
        a.pivots[g]=(xx,0,267.)
        a.group=g
        a.coil('Cord','Thread',[(xx,0,271,1.4),(xx,0,221,1.13)],'#a62c16',n=6)
        for z,s,c in [(240,3.1,GILT),(221,4.3,GOLD),(214,6.6,'#3d9480'),(206,3.7,GILT)]:
            ball('Threaded jewel',(xx,0,z),(s,s,s*1.12),c,'Lacquer' if z==214 else 'Bronze',n=8,steps=4)
        knot=[(xx+7*cos(t),2.4*cos(2*t),196+9*sin(2*t),1.5)for t in np.linspace(0,tau,25)]
        a.coil('Endless knot','Thread',knot,RED,n=5,loop=True)
        a.turn('Skirt','Thread',[(8.8,129),(7,144),(5.5,177),(4.1,181),(5.4,185),(1.5,189)],
            lambda th,r,z,t:blend('#7d1c14','#ee4825',.43+.23*np.cos(9*th)+.28*np.cos(t*25)),22,center=(xx,0))
        a.turn('Binding','Bronze',[(5.7,177),(5.9,180),(4.6,181.7)],GILT,12,center=(xx,0))
        for j in range(8):
            ang=tau*j/8
            rr=9.65+cos(j)*1.72
            a.coil('Fringe','Thread',[(xx+v*cos(ang),v*sin(ang),z,w)for v,z,w in [(5,177,1.32),(7.9,142,1.65),(rr,124+5*sin(j*3.8),.26)]],
                   '#cc3518' if j%2 else '#ed623b',n=4)
        a.group='body'
    # Inner rotunda. Each little swallow has two swept wings and a forked tail.
    a.group='flight'
    a.pivots['flight']=(0,0,259.)
    for i in range(8):
        u=i/8
        def flight(x,z):return xyz(u+x/(tau*73),73,259+z)
        # A small fan around each part prevents long chords intersecting the liner.
        for piece in [[(12,0),(8,1.6),(3,1.1),(-7,0),(-6,-2),(-1,-2.6),(7,-1.8),(9,-.3)],
                      [(4,0),(0,3),(-6,7),(-2,0)],[(3,-1),(-1,-6.7),(-3,-1.3)],
                      [(-4,0),(-12,2.7),(-7,-1)],[(-4,-1),(-12,-3.8),(-7,-.2)]]:
            verts=[flight(x,z*(.95 if i%2 else 1.04)) for x,z in piece]
            tri=[(0,k,k+1) for k in range(1,len(verts)-1)]
            a.add('Swallow','Flight',verts,tri,'#291613')
        a.coil('Bearing','Flight',[polar(u,73,248, .6),polar(u,73,258,.47)],'#60311e',n=3)
    # Swing around local X. Test with the actual saved vertices in test_ferry.py.
    a.group='bail'
    a.pivots['bail']=(0,0,PINS)
    for side in (-1,1):
        a.rim('Eye','Bronze',8.16,0,2.32,GILT,n=14,k=6,
              axis=lambda p:np.stack((p[...,2]+103*side,p[...,0],p[...,1]+PINS),axis=-1))
    def rail(start,end,r,k):
        return [(103*cos(t),0,PINS+128*sin(t),r)for t in np.linspace(start,end,k+1)]
    a.coil('Swing','Bronze',rail(.046,pi-.046,2.55,42),GOLD,n=8)
    a.coil('Bamboo grip','Lacquer',rail(1.14,pi-1.14,5.4,18),DEEP,n=10)
    for sign in (-1,1):
        for index,t in enumerate([.325,.399,.45]):
            m=pi/2+sign*t
            a.coil('Handle binding','Bronze',rail(m-.016,m+.016,5.91 if t<.44 else 3.5,1),GILT,n=10)
    return a

def save(dest=HERE,q=1):
    a=make_lantern(q)
    out=Writer(MATERIALS,ROOT/'art')
    out.d['scenes'][0]['name']='Home by moonlight'
    out.add(a)
    res=out.save(dest/'Ferry.glb')
    res.update(out.cost['Ferry'])
    res.update(parts=list(dict.fromkeys(p.group for p in a.parts)),pivots_mm=a.pivots)
    (dest/'lantern.json').write_text(json.dumps(res,indent=2)+'\n')
    print('Ferry',res)
    return res
if __name__=='__main__':save()
