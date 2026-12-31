"""Make a new five-lobed rinse dish with only Python and NumPy.
Run in a fresh folder alongside wheel.py and glb.py. Output is a game prop.
"""
import argparse
import hashlib
from pathlib import Path
import numpy as np
from wheel import Piece, rgb
from glb import Writer, load_glb

# One section of the wall, in millimetres, from underside to interior.
# Small central rings avoid a vanishing normal. Two small fans close the ends.
SECTION=[
    (5,4),(27,4),(29,3),(30,0),(34,0),(35,3),(37,5),
    (50,9),(65,16),(74,24),(77,30),(76.5,32),(75,33),
    (73.5,32),(73,30),(70,25),(63,20),(49,13),(39,10),(29,9),(5,9)]
def dish(lobes=5,segments=60):
    clay=Piece('Spring',dict(title='Spring water',origin=[0.,0.,0.],yaw=0.))
    def lip(theta,r,z,t):
        # The ripple fades out before it reaches the foot.
        wave=np.cos(lobes*theta)*np.clip((r-40)/37,0,1)**2
        return r+3.7*wave,z+2.4*wave
    def colour(theta,r,z,t):
        pale,dark=rgb('#aedcce'),rgb('#508981')
        a=(.17+.81*np.exp(-((z-9)/5)**2))[...,None]
        return pale*(1-a)+dark*a
    part=clay.turn('Foot, wall, lip and well','Jade',SECTION,colour,n=segments,bend=lip)
    for j,end in [(0,0),(-1,len(SECTION)-1)]:
        ring=part.pos.reshape(len(SECTION),segments+1,3)[j,:-1]*1000
        center=[0.,0.,SECTION[end][1]]
        ids=np.arange(segments)
        tri=np.column_stack((ids,(ids+1)%segments,np.full_like(ids,segments)))
        if not end:tri=tri[:,::-1]
        clay.add('Well' if end else 'Foot pad','Jade',np.vstack((ring,center)),tri,
                 part.color.reshape(len(SECTION),segments+1,3)[j,0])
    return clay

def main():
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--lobes',type=int,default=5,choices=range(3,10))
    cli.add_argument('--segments',type=int,default=60)
    cli.add_argument('--out',type=Path,default=Path('build/Spring.glb'))
    args=cli.parse_args()
    if not 6*args.lobes<=args.segments<=720 or args.segments%args.lobes:
        cli.error('Use a multiple of the lobes, between six steps per lobe and 720 steps total.')
    clay=dish(args.lobes,args.segments)
    out=Writer({'Jade':dict(rough=.235,metal=0,coat=.48,coatRough=.12)},None)
    out.d['scenes'][0]['name']='Spring water'
    out.add(clay)
    out.save(args.out)
    raw=args.out.read_bytes()
    nodes,_=load_glb(raw)
    check=out.cost['Spring']
    assert len(nodes['meshes'])==1 and check['draws']==1
    assert check['triangles']==args.segments*len(SECTION)*2
    assert check['bounds_mm'][0][1]==0 and check['bounds_mm'][1][1]<=35.401
    print(args.out,len(raw),'bytes',hashlib.sha256(raw).hexdigest())
    print(check)
if __name__=='__main__': main()
