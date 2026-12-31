"""Film lab for CPU Cycles. Process raw 3D renderer outputs, not browser captures.
Use Python 3.12 + OpenEXR 3.5.5 + oidn 0.2.1 on Linux x64.
Separate from the game builds. Inputs are local multilayer Cycles frame files.
"""
import argparse,sys,ctypes,os
from pathlib import Path
from time import monotonic
import numpy as np
from scipy.ndimage import gaussian_filter
from PIL import Image,ImageDraw
import OpenEXR,oidn
lib=oidn.__dict__['__lib_oidn']
flag=lib.oidnSetFilter1b
flag.argtypes=[ctypes.c_void_p,ctypes.c_char_p,ctypes.c_bool]
flag.restype=None
pin=lib.oidnSetDevice1i
pin.argtypes=[ctypes.c_void_p,ctypes.c_char_p,ctypes.c_int]
pin.restype=None
def raw(path):
    f=OpenEXR.File(str(path))
    row=lambda s:f.channels()['ViewLayer.'+s].pixels
    color=np.ascontiguousarray(row('Combined')[:,:,:3],dtype='f')
    albedo=np.ascontiguousarray(row('Denoising Albedo')[:,:,:3],dtype='f')
    normal=np.ascontiguousarray(np.stack([row('Denoising Normal.'+k) for k in 'XYZ'],axis=2),dtype='f')
    return color,albedo,normal
class Develop:
    def __init__(self,threads=3):
        self.d=oidn.NewDevice()
        pin(self.d,b'numThreads',threads)
        oidn.CommitDevice(self.d)
        if oidn.GetDeviceError(self.d):raise RuntimeError('CPU denoiser unavailable')
        self.f=None
    def create(self,inputs):
        if self.f is not None:oidn.ReleaseFilter(self.f)
        self.f=oidn.NewFilter(self.d,'RT')
        self.arrays=[np.zeros_like(inputs[0]) for i in range(4)]
        for k,a in zip(['color','albedo','normal','output'],self.arrays):
            h,w,_=a.shape
            oidn.SetSharedFilterImage(self.f,k,a,oidn.FORMAT_FLOAT3,w,h)
        flag(self.f,b'hdr',True)
        oidn.CommitFilter(self.f)
        if oidn.GetDeviceError(self.d):raise RuntimeError('Denoising guides rejected')
    def __call__(self,raw):
        if not self.f or self.arrays[0].shape!=raw[0].shape:self.create(raw)
        for src,dst in zip(raw,self.arrays):np.copyto(dst,src)
        oidn.ExecuteFilter(self.f)
        if oidn.GetDeviceError(self.d):raise RuntimeError('CPU denoise failed')
        return self.arrays[3]
    def close(self):
        if self.f:oidn.ReleaseFilter(self.f)
        oidn.ReleaseDevice(self.d)
def stock(a,ev=0.,glow=.031):
    # HDR display mapping with a soft shoulder. Keep the hand-painted detail.
    a=np.maximum(a,0)
    a=a*2**ev
    if glow:
        src=Image.fromarray(np.uint8(np.clip(np.sqrt(np.maximum(a-.72,0))*82,0,255)))
        w,h=src.size
        from PIL import ImageFilter
        small=src.resize((max(1,w//5),max(1,h//5)),Image.Resampling.BOX)
        bloom=small.filter(ImageFilter.GaussianBlur(w/313)).resize((w,h),Image.Resampling.BILINEAR)
        a=a+glow*(np.asarray(bloom,dtype=np.float32)/82.)**2
    # Compress chroma more gently than a pure channel clamp.
    a*=.802
    y=a*(2.51*a+.03)/(a*(2.43*a+.59)+.14)
    mean=np.mean(y,2,keepdims=True)
    y=(y-mean)*.86+mean
    v=np.maximum(y+.004,0.)
    v=np.minimum(1,1.055*v**(1/2.4)-.055)
    return Image.fromarray(np.uint8(np.clip(np.rint(v*255),0,255)))
def render(dev,path,out,ev=0.,factor=1.,proof=False):
    start=monotonic()
    buf=raw(path)
    hdr=dev(buf)
    fin=stock(hdr,ev)
    if factor!=1:fin=fin.resize((round(fin.width*factor),round(fin.height*factor)),Image.Resampling.LANCZOS)
    fin.save(out,compress_level=2)
    if proof:
        stock(buf[0],ev).save(out.with_name(out.stem+'-direct.png'))
    print('Finished',out.name,fin.size,round(monotonic()-start,3),flush=True)
if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('inputs',nargs='+',type=Path)
    ap.add_argument('--ev',type=float,default=0.)
    ap.add_argument('--threads',type=int,default=3)
    ap.add_argument('--proof',action='store_true')
    args=ap.parse_args()
    dev=Develop(args.threads)
    for src in args.inputs:render(dev,src,src.with_suffix('.png'),args.ev,proof=args.proof)
    dev.close()
