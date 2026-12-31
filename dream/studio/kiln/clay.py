"""Palette, scene placement, and shared clay forms in millimetres."""
from math import cos,sin,pi,tau
import numpy as np
from wheel import blend,unit
SPECS={
  'Celadon':dict(rough=.225,metal=0.,coat=.42,coatRough=.16),
  'Swallows':dict(rough=.231,metal=.0,coat=.42,coatRough=.16,map='Returning.jpg',normal='Glaze.jpg',strength=.32),
  'Iron':dict(rough=.265,metal=.86,coat=.16,coatRough=.13),
  'Stone':dict(rough=.68,metal=0.),
  'Porcelain':dict(rough=.199,metal=.0,coat=.48,coatRough=.12),
  'Cobalt':dict(rough=.212,metal=0.,coat=.46,coatRough=.13,map='Reeds.jpg',normal='Glaze.jpg',strength=.31),
  'Tea':dict(rough=.128,metal=.12,coat=.7,coatRough=.069),
  'Crackle':dict(rough=.18,metal=0.,coat=.5,coatRough=.11,map='Rain.jpg',normal='Glaze.jpg',strength=.56),
  'Clay':dict(rough=.545,metal=.01,map='Clay.jpg',normal='Tooth.jpg',strength=.23),
  'Relief':dict(rough=.37,metal=.0,coat=.14,coatRough=.19),
  'Underglaze':dict(rough=.235,metal=0.,coat=.48,coatRough=.16,map='Narrows.jpg'),
  'Bamboo':dict(rough=.39,metal=.0,coat=.16,coatRough=.19,map='Bamboo.jpg',normal='Grain.jpg',strength=.55),
  'Lacquer':dict(rough=.31,metal=.04,coat=.53,coatRough=.18),
  'Cloud':dict(rough=.33,metal=.83,coat=.09,map='Copper.jpg',normal='Glaze.jpg',strength=.47),
  'Patina':dict(rough=.44,metal=.61),
}
GOLD='#ce9247'
GILT='#e4b970'
J='#a1d2bc'
CHALK='#f7f4e7'
INDIGO='#123265'
CLAY='#c15e3d'
DARK='#704829'
TEAL='#285955'
def record(name,title,han,x,z,r,mm=0,yaw=0,**kw):
    return dict(id=name,title=title,han=han,origin=[x/1000,mm/1000,z/1000],
                yaw=yaw,radius=r,**kw)
# Origins locate the feet in the presentation, Y up and Z toward the viewer.
CAT={
 'Tide':record('Tide','Returning swallows','燕歸',-433,-110,138,yaw=-.082,
               spout=[238,180],neck=[63,168],lid=61,grip=[-188,126],fluid=136),
 'Reeds':record('Reeds','Six lotus winds','風荷',-340,236,66,mm=12,stand='Lotus',fluid=64),
 'Lotus':record('Lotus','Petal boat','蓮舟',-340,236,109),
 'Plum':record('Plum','First plum','初梅',37,208,91,mm=36,yaw=.069,
               spout=[157,125],neck=[39,115],lid=45,stand='Weave',fluid=91),
 'Moon':record('Moon','Across the narrows','渡月',-57,-251,122,yaw=.084),
 'Rain':record('Rain','Rain on the pond','雨霽',417,225,103),
 'Crane':record('Crane','Keeper of the mist','鶴煙',352,-116,122,yaw=-.11,lid=103),
 'Weave':record('Weave','Eleven reeds','竹席',37,208,254,yaw=.017),
}
def seal(a,z=5,s=1,material='Stone',ink='#743020',simple=False):
    """Twin Peaks. A sun, two summits and the line of a river on the sole."""
    # Read from below. Vertical on screen points down local Y.
    def line(xy,w):
        a.stroke('Potter’s mark',material,np.array(xy)*[s,-s],z,w*s,ink,down=True)
    line([(-16,-9),(-5,9),(4,-3),(9,4),(16,-9)],2.35)
    line([(-14,-12),(14,-12)],1.83)
    a.disk('Sun',material,3.1*s,z,ink,16 if simple else 20,down=True,center=(9*s,-10*s))
    if not simple:
        line([(-19,17),(19,17),(19,-17),(-19,-17),(-19,17)],1.72)
        line([(-17,-15),(-17,15),(2,15)],.77)
def hollow(a,shell,path,m,mat,light,shade,rimcolour,deep=4.3):
    """Return along the tube's original transported frames. Preserve ring order."""
    verts=shell.pos.reshape(-1,a.count(m)+1,3)*1000
    path=np.array(path)
    end=path[-1,:3]
    axis=unit(end-path[-2,:3])
    def ring(i,gap,along=0):
        o=path[i,:3]
        return o+(verts[i]-o)*(1-gap/path[i,3])+along*axis
    rings=[verts[-1],ring(-1,deep*.4,1.24),ring(-1,deep)]
    if light:rings=[verts[-1],ring(-1,deep)]
    rings+=([ring(-3,deep)] if light else [ring(-2,deep),ring(-3,deep),ring(-4,deep)])
    color=blend(rimcolour,shade,np.linspace(.01,.92,len(rings))**1.5)
    a.grid('Inside lip',mat,rings,np.repeat(color[:,None,:],a.count(m)+1,axis=1))
    a.cap('Spout shade',mat,rings[-1][:-1],shade)
def cap_end(a,shell,n,color,mat,down,name='Thrown base'):
    ring=shell.pos.reshape(-1,n+1,3)[0 if down else -1,:-1]*1000
    a.cap(name,mat,ring,color,down=down)
def liquid(a,r,h,n=64,group=False):
    if group:a.group='liquid'
    a.disk('Oolong','Tea',r,h,'#60280b',n)
    a.turn('Meniscus','Tea',[(r-.05,h-.12),(r+.92,h+.46),(r+1.63,h+1.06)],'#863e0d',n=n)
    if group:a.group='body'
