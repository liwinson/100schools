"""Bake a seamless close-range surface atlas for outdoor architecture.

R holds the material tone, G and B hold signed derivatives of its relief.
Each quadrant is one square metre repeated in a building's surface frame.
Optional authoring tool, requires numpy and Pillow. Run from dream/studio.
"""
from pathlib import Path
import math
import numpy as np
from PIL import Image

SIZE = 768
rng = np.random.default_rng(246031)
y, x = np.mgrid[:SIZE, :SIZE].astype(float) / SIZE
tau = 2 * np.pi


def wash(rows, columns=None):
    """Periodic, eased value noise. Rows and columns set the physical scale."""
    cols = columns or rows
    samples = rng.uniform(-1, 1, (rows, cols))
    yy, xx = y * rows, x * cols
    v, u = yy % 1, xx % 1
    v, u = v*v*(3-2*v), u*u*(3-2*u)
    i, j = yy.astype(int), xx.astype(int)
    a = (1-u)*samples[i, j] + u*samples[i, (j+1)%cols]
    b = (1-u)*samples[(i+1)%rows, j] + u*samples[(i+1)%rows, (j+1)%cols]
    return (1-v)*a + v*b


def stamp(field, cx, cy, half_x, half_y, angle, strength, exponent=1.0):
    # Work in a rotated local ellipse. Periodic addressing keeps edges seamless.
    radius = int(max(half_x, half_y)) + 2
    yy, xx = np.mgrid[-radius:radius+1, -radius:radius+1]
    u = (xx*math.cos(angle)+yy*math.sin(angle)) / half_x
    v = (-xx*math.sin(angle)+yy*math.cos(angle)) / half_y
    mark = np.maximum(0, 1-u*u-v*v)**exponent
    field[(int(cy)+yy)%SIZE, (int(cx)+xx)%SIZE] += strength * mark


def packed(albedo, relief, scale):
    slope_x = np.roll(relief,-1,axis=1)-np.roll(relief,1,axis=1)
    slope_y = np.roll(relief,-1,axis=0)-np.roll(relief,1,axis=0)
    return np.clip(np.stack([128+albedo,128+scale*slope_x,128+scale*slope_y],axis=2),0,255).astype('uint8')


def lime():
    # Overlapping trowel passes sit below shell flecks and pinholes.
    base = 20*wash(4)+12*wash(15)+9*wash(44)+6*wash(130)
    face = base.copy()
    for _ in range(280):
        stamp(face,*rng.uniform(0,SIZE,2),rng.uniform(16,65),rng.uniform(1.8,6),
              rng.normal(-.16,.26),rng.uniform(-8,10))
    for _ in range(4600):
        radius = rng.uniform(.7,2.8)
        stamp(face,*rng.uniform(0,SIZE,2),radius*1.31,radius,
              rng.uniform(0,tau),rng.choice([-23,-14,12,24]))
    grit = rng.normal(0,4,(SIZE,SIZE))
    return packed(face+grit,face+grit*.45,3.6)


def cedar():
    warp = .015*wash(3,4)+.007*wash(8,4)+.005*np.sin(tau*y)
    for cx, cy in [(.23,.71),(.80,.19),(.62,.91)]:
        dx = (x-cx+.5)%1-.5
        dy = (y-cy+.5)%1-.5
        warp += .080*np.sign(dx)*np.exp(-((dx/.075)**2+(dy/.150)**2))*(1-np.exp(-abs(dx)*35))
    phase = x+warp
    rings = np.sin(tau*(32*phase+.37*wash(3,6)))
    grain = 20*rings-19*np.maximum(0,rings-.45)**2+9*np.sin(tau*91*phase)
    grain += 16*wash(5,34)+8*wash(17,109)+6*wash(18,205)
    for _ in range(260):
        stamp(grain,*rng.uniform(0,SIZE,2),rng.uniform(5,45),rng.uniform(.65,1.9),
              rng.normal(np.pi/2,.035),-rng.uniform(11,30))
    return packed(grain+.9*rng.normal(0,3,(SIZE,SIZE)),grain,2.3)


def clay():
    # Fired glaze pools slightly lower around inclusions, iron spots and crazing.
    glaze = 16*wash(6)+11*wash(17)+8*wash(61)
    seeds = rng.uniform(0,1,(40,2))
    first = np.full_like(x,3); second = first.copy()
    warp_x = .004*wash(28); warp_y = .004*wash(31)
    for cx,cy in seeds:
        dx=(x+warp_x-cx+.5)%1-.5;dy=(y+warp_y-cy+.5)%1-.5
        dist=np.hypot(dx,dy)
        second=np.minimum(second,np.maximum(first,dist))
        first=np.minimum(first,dist)
    lines=np.maximum(0, 1-(second-first)*590)
    glaze -= (11+10*wash(9))*lines
    for _ in range(1400):
        r=rng.uniform(.7,2.6)
        stamp(glaze,*rng.uniform(0,SIZE,2),r,r*.8,0,rng.uniform(-23,10))
    return packed(glaze,glaze-9*lines,2.0)


def mulberry():
    face=17*wash(7)+12*wash(26)+8*wash(72)+5*wash(160)
    for _ in range(2600):
        theta=rng.normal(.20,.73)
        stamp(face,*rng.uniform(0,SIZE,2),rng.uniform(3,17),rng.uniform(.55,1.6),
              theta,rng.uniform(-20,25))
    # Fine laid-screen impressions in the sheet, underneath the bark fibres.
    face+=4*np.sin(tau*(y*84+.14*wash(3)))
    return packed(face,face,1.7)


def atlas():
    a=np.concatenate([lime(),cedar()],axis=1)
    b=np.concatenate([clay(),mulberry()],axis=1)
    return Image.fromarray(np.concatenate([a,b],axis=0))


if __name__ == '__main__':
    path=Path(__file__).resolve().parents[1]/'site'/'facade-matter.webp'
    atlas().save(path,'WEBP',quality=86,method=6)
