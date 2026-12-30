"""Portable, versioned, gzip-compressed pose geometry for the two Dream builds."""
from atelier import *
def pack(data):
    # Split streams let gzip see the repeated UV rows, joint indices and topologies.
    p=data['position'];n=data['normal'];f=data['index'];uv=data['uv'];labels=data['label']
    assert len(p)<65536 and len(data['joints'])<=32, (data['name'],len(p),len(data['joints']))
    assert p.min()>-3.25 and p.max()<3.25 and f.min()>=0 and f.max()<len(p), data['name']
    assert (np.ptp(labels[f][:,:,1].astype(np.int32),axis=1)==0).all()
    small=np.maximum(1.e-6,np.linalg.norm(n,ord=1,axis=1,keepdims=True))
    octn=n/small
    v=octn[:,:2].copy()
    below=octn[:,2]<0
    v[below]=np.where(v[below]<0,-1,1)*(1-abs(v[below][:,::-1]))
    quv=(np.clip(uv,0,1)*65535).round().astype('<u2')
    def delta(a):
        plain=np.asarray(a).flatten().astype(np.int32)
        return np.diff(plain,prepend=0).astype('<i2').tobytes()
    vertices=np.rint(p*10000.)
    # One tenth of a millimetre in each dimension, positions in metres.
    raw=b''.join([delta(vertices.T),np.rint(v.T*127).astype('i1').tobytes(),np.rint(data['color'].T*255).astype('u1').tobytes(),
                   labels.T.tobytes(),quv.T.tobytes(),delta(f)])
    meta=dict(v=2,name=data['name'],points=len(p),tris=len(f),joints=data['joints'],
         min=[round(float(x),5) for x in p.min(0)],max=[round(float(x),5) for x in p.max(0)])
    head=json.dumps(meta,separators=(',',':')).encode()
    return struct.pack('<I',len(head))+head+raw
def compress(arrays):
    raw=b'DC02'+struct.pack('<I',len(arrays))+b''.join(pack(data) for data in arrays)
    zipped=gzip.compress(raw,compresslevel=7,mtime=0)
    assert gzip.decompress(zipped)==raw
    return zipped
