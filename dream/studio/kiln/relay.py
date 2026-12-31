"""Pack the three frequent table props by moving part, with two UV domains.
The colour map has a white well for unpainted vertices. The linear property map
uses one constant swatch per material. Preserve child names, points and normals.
"""
import io
import numpy as np
from PIL import Image
from clay import SPECS

NAMES=('Tide','Reeds','Lotus')
def png_bytes(image):
    stream=io.BytesIO()
    image.save(stream,format='PNG',compress_level=9)
    return stream.getvalue()

def pack(obj,source):
    if obj.id not in NAMES:
        raise ValueError('Only Tide, Reeds and Lotus have a relay contract.')
    names=sorted({p.mat for p in obj.parts})
    keys=sorted({SPECS[name]['map'] for name in names if 'map' in SPECS[name]})
    assert len(keys)<=1
    encoded={}
    key=obj.id+' glaze'
    mr=obj.id+'-finish.png'
    spec=dict(mr=mr,rough=1.,metal=1.,coat=.26,coatRough=.158)
    # 32 px per swatch with a 16 px guard either side of the sample.
    bands=Image.new('RGB',(32*len(names),32))
    uv={}
    for i,name in enumerate(names):
        s=SPECS[name]
        bands.paste((255,round(255*s['rough']),round(255*s['metal'])),(32*i,0,32*i+32,32))
        uv[name]=np.array([(i+.5)/len(names),.5])
    encoded[mr]=png_bytes(bands)
    if keys:
        img=Image.open(source/keys[0]).convert('RGB')
        size=(1152,288) if obj.id=='Tide' else (944,304)
        img=img.resize(size,Image.Resampling.LANCZOS)
        w,h=size
        pad=24
        # The opposite edges of the illustration meet at the back of the prop.
        layer=np.pad(np.array(img),((0,0),(pad,pad),(0,0)),mode='wrap')
        layer=np.pad(layer,((pad,pad),(0,0),(0,0)),mode='edge')
        atlas=Image.new('RGB',(w+2*pad,h+2*pad+80),'white')
        atlas.paste(Image.fromarray(layer))
        stream=io.BytesIO()
        atlas.save(stream,format='JPEG',quality=91,subsampling=0,optimize=True)
        spec['map']=obj.id+'-paint.jpg'
        encoded[spec['map']]=stream.getvalue()
    else:
        # A second set with no first set would be illegal in glTF.
        spec['mrCoord']=0
    for part in obj.parts:
        swatch=np.broadcast_to(uv[part.mat],part.uv.shape)
        if keys:
            part.uv2=swatch
            if SPECS[part.mat].get('map'):
                part.uv=(part.uv*size+pad)/atlas.size
            else:
                part.uv=np.broadcast_to([.5,1-40/atlas.height],part.uv.shape)
        else:
            part.uv=swatch
        part.mat=key
    return {key:spec},encoded
