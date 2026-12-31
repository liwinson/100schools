"""Depth maps for the three illustrated angle rows in the inspector.
Only computed measurements are plotted. No photographs are used as sources.
"""
from pathlib import Path
import json,io,base64
from PIL import Image
import numpy as np
from measure import stat,projector,cast,B

STOPS=[9,-30,43]
TONES=['#80bdac','#f2df95','#e7a059','#f17357','#c75e96','#7ecff9']
def draw_map(ref,c):
    u=np.isfinite(ref);v=np.isfinite(c)
    mask=u&v
    errors=np.abs(ref[mask]-c[mask])
    shades=np.digitize(errors,[1,4,10])
    out=np.zeros(ref.shape,np.uint8)
    out[mask]=1+shades
    out[u&~v]=5
    out[v&~u]=6
    img=Image.fromarray(out).convert('P')
    colors=[0,0,0]+[n for tone in TONES for n in bytes.fromhex(tone[1:])]
    img.putpalette(colors)
    return img
if __name__=='__main__':
    rows=json.loads((B/'bench.json').read_text())
    angles=json.loads((B/'angles.json').read_text())
    out=B/'plots'
    out.mkdir(exist_ok=True)
    draw=projector()
    src=stat(B/rows[0]['path'])[1:]
    w=angles['px']
    gallery={}
    for row in rows:
        tag=row['label']
        gallery[tag]=cols=[]
        geom=stat(B/row['path'])[1:]
        for el in STOPS:
            ref=cast(draw,*src,0,el,w)
            c=cast(draw,*geom,0,el,w)
            data=next(q for q in angles['angles'][tag] if q['yaw']==0 and q['elevation']==el)
            img=draw_map(ref,c)
            file=out/(tag.replace(' ','-')+'-'+str(el)+'.png')
            img.save(file,transparency=0,bits=4)
            cols.append(dict(**data,src='data:image/png;base64,'+base64.b64encode(file.read_bytes()).decode('ascii')))
    (B/'plots.json').write_text(json.dumps(gallery,separators=(',',':'))+'\n')
