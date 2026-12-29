from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
root=Path.cwd()
for name,src,limit in [('studio-light','light',6.),('studio-table','probe-table',8.),('studio-counter','probe-counter',8.)]:
    img=np.load(root/'build'/(src+'.npy'))
    if src=="light":
        smooth=gaussian_filter(img,sigma=(.85,.85,0),mode="nearest")
        blend=.63*np.exp(-np.mean(np.abs(smooth-img),axis=2,keepdims=True)/.28)
        img=img*(1-blend)+smooth*blend
    encoded=np.round(255*np.log1p(np.clip(img,0,limit))/np.log1p(limit)).astype('uint8')
    Image.fromarray(encoded).save(root/'site'/(name+'.webp'),quality=96,method=6)
