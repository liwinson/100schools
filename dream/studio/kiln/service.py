"""A reversible recipe for Old Null's table. All dimensions here are millimetres.
--edition play keeps a low-cost silhouette; --edition relay also batches materials.
"""
import argparse,json
from pathlib import Path
from math import sin,cos,pi,tau,atan2
import numpy as np
from wheel import Piece,rgb,blend,join,curve,spline,unit,angles
from glb import Writer
from clay import CAT, SPECS, GOLD, GILT, J, TEAL, CHALK, INDIGO, seal, hollow, cap_end, liquid
from atelier import moon,plum,tray
from crane import censer
ROOT=Path(__file__).resolve().parent
B=ROOT/'build'
MAPS=B/'maps'
def pot(q=1,light=False):
    a=Piece('Tide',CAT['Tide'],q)
    # Within a quality tier the shoulder and the well share a continuous edge.
    n=36 if light else 80
    sole=[(4,5),(54,5),(59,0),(64,0),(66,9)] if light else [
        (4,5),(51,5),(54,4.6),(55,1.5),(57,0),(63,0),(65,1.3),(66,6.6),(66,9)]
    foot=a.turn('Unglazed foot','Stone',sole,'#a07146',n)
    cap_end(a,foot,a.count(n),'#a07146','Stone',True)
    seal(a,4.70,1.56,simple=light)
    # The first and last rings meet the foot and the neck, respectively.
    if light:
        wall=[(66,9),(93,20),(114,36),(126,57),(130,82),(127,108),(116,131),(94,149),(72,157)]
        throat=[(72,157),(70,169),(62,169),(60,155),(111,120),(116,89),(60,25)]
    else:
        wall=[(66,9),(69,11),(82,15),(95,21),(109,31),(118,41),(125,54),(129,69),(130,84),
              (128.5,100),(124.8,114),(117,129),(106,140),(92,149),(80,155),(72,157)]
        throat=[(72,157),(70.4,161),(71.2,165),(71.3,167.4),(70,169.2),(63,169.2),(62,168),(61.9,158),
                (67,151),(82,146),(101,136),(114,120),(121,97),(121,69),(112,48),(92,32),(60,25)]
    def inlay(th,r,z,t):
        return (th-pi/2)/tau,np.clip(1-(z-8)/151,.006,.994)
    def glaze(th,r,z,t):
        return blend('#548c7c','#a6d4bb',np.clip(.23+.64*np.sin(t*2.6)+.09*np.cos(th*17.)**2,0,1))
    a.turn('Lotus chase','Swallows',wall,glaze,n,uv=inlay)
    neck=a.turn('Double wall','Celadon',throat,lambda th,r,z,t:blend('#abd7c2','#164d47',np.clip(t*1.5-.46,0,1)),n)
    cap_end(a,neck,a.count(n),'#154741','Celadon',False,'Well')
    if not light:a.rim('Base of collar','Iron',71.43,159.6,.86,GOLD,68,5)
    if light:a.disk('Oolong','Tea',94,133,'#743716',24)
    else:liquid(a,102,136)
    # Open handle made with two Bezier spans. Its upper attachment clears the lid.
    h=join(curve([(-82,0,121,21),(-119,0,181,19),(-163,0,188,17),(-183,0,151,15.6)],7 if light else 16),
           curve([(-183,0,151,15.6),(-201,0,116,14),(-156,0,56,12),(-96,0,44,15.2)],7 if light else 18))
    a.coil('Arched handle','Celadon',h,J,n=12 if light else 18)
    def ring_on(seq,f,radius,w,c,n=16):
        i=int(f*(len(seq)-1))
        p=seq[i];v=unit(seq[i+1,:3]-seq[i-1,:3])
        band=np.array([p+[*(v*t),radius*(1-.52*abs(t)/w)]for t in (-w,0,w)]) if not light else np.array([p+[*(v*t),radius]for t in (-w,w)])
        a.coil('Bound gold','Iron',band,c,n=n)
    for f in (.188,.268):
        ring_on(h,f,1.51,2.4,GOLD,10 if light else 19)
    # Hollow lip and a shaded interior return. No fluid-flow simulation.
    sp=join(curve([(88,0,52,37),(163,0,42,46),(157,0,119,26),(191,0,153,20)],6 if light else 19),
            curve([(191,0,153,20),(204,0,166,18),(222,0,179,16.3),(238,0,180,19)],4 if light else 12))
    m=14 if light else 20
    spout=a.coil('Rising spout','Celadon',sp,lambda path,s,pt:blend('#74a893','#b8dfc8',.5+.45*np.sin(np.linspace(.08,2.3,len(path))[:,None])+.05*np.cos(s[...,0]*4)),n=m)
    ring_on(sp,.943,1.45,2.05,GOLD,m)
    hollow(a,spout,sp,m,'Celadon',light,'#15413b','#b7dfd2')
    a.group='lid'
    if light:
        lid=[(5,166),(54,166),(56,159),(60,159),(60,170),(75,170),(74,177),(48,189),(19,194),(5,194)]
    else:
        lid=[(5,166),(52,166),(54,163),(55,159),(58.8,159),(60,160),(60,169.23),(70,169.56),(74.6,170.4),
             (76,172),(76,175),(75,178),(65,183),(47,190),(34,193),(26,193),(24,195),(19,197),(5,197)]
    k=32 if light else 64
    def emboss(th,r,z,t):
        v=np.clip((z-175)/5,0,1)*np.clip((r-20)/28,0,1)*np.clip((74-r)/7,0,1)
        return r,z+.93*np.cos(th*16)*v
    cover=a.turn('Petalled lid','Celadon',lid,lambda th,r,z,t:blend('#567e72','#b2dbc5',np.clip((z-169)/14,0,1)),n=k,bend=None if light else emboss)
    cap_end(a,cover,a.count(k),'#588e80','Celadon',True,'Underside of lid')
    cap_end(a,cover,a.count(k),J,'Celadon',False,'Top of dome')
    if light:
        a.turn('Rim of lid','Iron',[(75.61,171.),(75.42,174.2)],GILT,28)
        bud=[(8,193),(12,203),(19,209),(16,219),(2.7,235),(1.,238)]
    else:
        a.rim('Gold leaf','Iron',75.9,173.1,1.13,GILT,68,5)
        a.rim('Plinth','Celadon',27.1,194.4,2.,J,44,6)
        a.rim('Foot of the bud','Iron',15.9,199.1,1.1,GOLD,40,5)
        bud=[(7,193),(10,198.6),(15,201),(11,205),(14,207),(18,211),(18.5,215),(16.5,219),(8,228),(2.1,235),(1.,238)]
    def crease(th,r,z,t):
        return r*(1+.07*np.cos(10*th)*np.clip((z-201)/6,0,1)),z
    b=a.turn('Jade bud','Celadon',bud,lambda th,r,z,t:blend('#639e8a','#deeed9',.38+.53*t+.095*np.cos(th*10)),n=12 if light else 40,bend=None if light else crease)
    cap_end(a,b,a.count(12 if light else 40),J,'Celadon',False,'Bud tip')
    a.group='body'
    return a
def cup(q=1,light=False):
    a=Piece('Reeds',CAT['Reeds'],q)
    n=36 if light else 64
    foot=a.turn('Foot','Porcelain',[(3,3),(29,3),(30,0),(34,0),(35,8)],'#c1d9d6',n)
    cap_end(a,foot,a.count(n),'#b3d2d1','Porcelain',True)
    seal(a,2.76,.98,'Porcelain',INDIGO,light)
    if not light:a.rim('Potter’s ring','Porcelain',34.65,5,.67,INDIGO,52,5)
    profile=[(35,8),(42,16),(52,31),(60,48),(64.3,63),(66,76)]
    def painted(th,r,z,t):return (th-pi/2)/tau,1-(z-8)/68
    def white(th,r,z,t):return blend('#b6ccc9',CHALK,.31+.67*np.sin(t*pi/1.9))
    a.turn('Reed cup','Cobalt',profile,white,n=n,uv=painted)
    rim=[(66,76),(65.9,78),(65.2,79),(63,79),(62,77),(60.9,65),
         (57,51),(47,32),(33,17),(24,14),(4,14)]
    if light:rim=[(66,76),(65.3,79),(62,79),(60.8,66),(46,33),(25,14),(4,14)]
    well=a.turn('Rim and well','Porcelain',rim,CHALK,n=n)
    cap_end(a,well,a.count(n),CHALK,'Porcelain',False,'Well')
    a.turn('Iron oxide lip','Iron',[(66.16,75.5),(66.38,76.5),(66.18,77.)],GOLD,n=n)
    a.rim('Blue inside','Porcelain',61.78,72,.82,INDIGO,n=n,k=4)
    # Tea has its own child so the viewer can empty and refill it.
    liquid(a,59.28,64,n=n,group=True)
    return a
def boat(q=1,light=False):
    a=Piece('Lotus',CAT['Lotus'],q)
    n=60 if light else 96
    foot=[(4,5),(38,5),(43,0),(48,0),(51,5)]
    shell=a.turn('Foot','Stone',foot,'#ad7654',n=n)
    cap_end(a,shell,a.count(n),'#b67e55','Stone',True)
    seal(a,4.8,1.56,'Celadon',TEAL,light)
    # Twelve lobes. A 12 mm level pad supports the foot of the cup.
    prof=[(51,5),(71,7),(92,13),(102,20),(105,22),(105,23.6),(103,24.6),(90,19),(69,14),(48,12),(4,12)]
    def flute(th,r,z,t):
        s=np.clip((r-48)/57,0,1)**1.55
        w=np.cos(th*12)
        return r+3.2*w*s,z+s*(1.42*w+.53*np.cos(th*24))
    def porcelain(th,r,z,t):
        return blend('#6d9e96','#fbf5df',np.clip(.04+.90*np.sqrt(np.clip((r-44)/60,0,1))+.10*np.cos(12*th)*np.clip((r-6)/64,0,1),0,1))
    shell=a.turn('Petal rim','Celadon',prof,porcelain,n=n,bend=flute)
    cap_end(a,shell,a.count(n),'#b5d7ca','Celadon',False,'Seat')
    a.turn('Iron oxide','Iron',[(105.3,22),(105.4,23.7),(104.2,24.55)],GOLD,n=n,bend=flute)
    if not light:
        a.rim('Enamel ring','Celadon',49,12,.86,'#397464',n=60,k=5)
        a.rim('Hairline ring','Iron',53,12.29,.37,GOLD,n=60,k=4)
    return a
def rain(q=1,light=False):
    a=Piece('Rain',CAT['Rain'],q)
    n=80
    foot=[(4,4),(50,4),(52,0),(56,0),(58,6)]
    bot=a.turn('Bare biscuit','Stone',foot,'#ae866b',n)
    cap_end(a,bot,a.count(n),'#b98f69','Stone',True)
    seal(a,3.74,1.64,'Stone','#704531')
    wall=[(58,6),(70,11),(79,18),(89,27),(96,38),(99,45),(101,53),(101.4,58),
          (100.7,60),(98,60.3),(97,58),(94,48),(88,36),(76,24),(62,17),(44,13),(5,12)]
    def color(th,r,z,t):
        return blend('#5f9298','#f5fbf1',np.clip(.34+.42*np.sin(pi*t)+.24*np.exp(-((z-60)/8)**2)+.065*np.sin(th*9+z*.02),0,1))
    a2=a.turn('Fine crackle','Crackle',wall,color,n)
    cap_end(a,a2,a.count(n),'#92aca8','Celadon',False,'Well')
    a.rim('Pool','Celadon',58.6,6.2,1.47,'#487875',64,6)
    return a
FACTORY={'Moon':moon,'Plum':plum,'Weave':tray,'Crane':censer,'Tide':pot,'Reeds':cup,'Lotus':boat,'Rain':rain}
def save_to(v,dest,spec=SPECS,maps=MAPS):
    w=Writer(spec,maps);w.add(v);report=w.save(dest)
    return {**report,**w.cost[v.id]}
def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('names',nargs='*')
    ap.add_argument('--edition',choices=['play','relay','full','master'],default='full')
    ap.add_argument('--trace',action='store_true')
    args=ap.parse_args()
    dest=B if args.edition=='full' else B/args.edition
    lite=args.edition in ('play','relay')
    names=args.names or (['Tide','Reeds','Lotus'] if lite else list(FACTORY))
    if any(k not in (('Tide','Reeds','Lotus') if lite else FACTORY) for k in names):
        ap.error('Unsupported name or edition. Use Tide, Reeds or Lotus for play and relay.')
    batch=Writer(SPECS,MAPS)
    report={} if not args.names or not (dest/'catalogue-data.json').exists() else json.loads((dest/'catalogue-data.json').read_text())
    for name in names:
        v=FACTORY[name](q=2 if args.edition=='master' else 1,light=args.edition in ('play','relay'))
        if args.trace:print(v.id,[(p.name,len(p.faces)) for p in v.parts])
        if args.edition=='relay':
            from relay import pack
            spec,paints=pack(v,MAPS)
            report[name]=save_to(v,dest/(name+'.glb'),spec,paints)
        else:
            report[name]=save_to(v,dest/(name+'.glb'))
        print(name,report[name]['triangles'],report[name]['draws'],report[name]['bytes'])
        if not args.names and args.edition=='full': batch.add(v)
    if not args.names and args.edition=='full':
        report['kiln']=batch.save(dest/'kiln.glb')
        print('kiln',report['kiln'])
    (dest/'catalogue-data.json').write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
if __name__=='__main__':main()
