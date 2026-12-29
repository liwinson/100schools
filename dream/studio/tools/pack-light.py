from pathlib import Path
import numpy as np
from PIL import Image
root=Path.cwd()
for name,src,limit in [('studio-light','light',6.),('studio-table','probe-table',8.),('studio-counter','probe-counter',8.)]:
    img=np.load(root/'build'/(src+'.npy'))
    encoded=np.round(255*np.log1p(np.clip(img,0,limit))/np.log1p(limit)).astype('uint8')
    Image.fromarray(encoded).save(root/'site'/(name+'.webp'),quality=96,method=6)
