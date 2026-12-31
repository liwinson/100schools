"""A family of procedural shapes. Millimetres and Z up in, metres and Z up out.
Walk from under a foot up the outside, across its rim and down the inside.
The writer rotates to Y up. The zero of texture V is the top of the image.
"""
import math
from math import pi,sin,cos,tau
import numpy as np
from glb import ROT

def unit(a):
    return a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-24)

def rgb(c):
    if isinstance(c,str):
        a=np.frombuffer(bytes.fromhex(c.strip('#')),np.uint8)/255.
        return np.where(a<.04045,a/12.92,((a+.055)/1.055)**2.4)
    return np.asarray(c,dtype=float)

def angles(n):
    return np.linspace(.5*pi,2.5*pi,n+1)

def curve(seq,n):
    """A Bezier path with both endpoints. A fourth column may carry thickness."""
    pts=np.array(seq,float)
    t=np.linspace(0,1,n+1)[:,None]
    k=len(seq)-1
    return sum(math.comb(k,i)*t**i*(1-t)**(k-i)*p for i,p in enumerate(pts))

def spline(seq,n):
    """Equal number of samples per Catmull-Rom span. Includes end points."""
    seq=np.array(seq,float)
    ext=np.vstack((2*seq[0]-seq[1],seq,2*seq[-1]-seq[-2]))
    out=[]
    s=np.arange(n)[:,None]/n
    for a,b,c,d in zip(ext,ext[1:],ext[2:],ext[3:]):
        out.extend(.5*(2*b+(-a+c)*s+(2*a-5*b+4*c-d)*s*s+(-a+3*b-3*c+d)*s*s*s))
    return np.array([*out,seq[-1]])

def blend(a,b,t):
    t=np.asarray(t)
    return rgb(a)*(1-t[...,None])+rgb(b)*t[...,None]

def join(*paths):
    return np.concatenate([paths[0]]+[p[1:] for p in paths[1:]])

class Part:
    def __init__(self,name,group,mat,pts,faces,paint,uv=None,seams=()):
        self.name,self.group,self.mat=name,group,mat
        self.pos=np.asarray(pts,dtype=float).reshape(-1,3)*.001
        self.uv=np.zeros((len(self.pos),2)) if uv is None else np.asarray(uv).reshape(-1,2)
        self.color=np.broadcast_to(rgb(paint).reshape(-1,3),self.pos.shape).copy()
        faces=np.asarray(faces,dtype=int).reshape(-1,3)
        a,b,c=self.pos[faces].transpose(1,0,2)
        n=np.cross(b-a,c-a)
        if not (np.linalg.norm(n,axis=1)>1e-17).all():
            raise ValueError(f'{name} has a zero area face')
        self.faces=faces
        n=unit(n)
        nor=np.zeros_like(self.pos)
        for i in range(3):
            v=self.faces[:,i]
            a=self.pos[self.faces[:,(i+1)%3]]-self.pos[v]
            b=self.pos[self.faces[:,(i+2)%3]]-self.pos[v]
            theta=np.arccos(np.clip((unit(a)*unit(b)).sum(1),-1,1))
            np.add.at(nor,v,n*theta[:,None])
        self.edges=[]
        for ids in seams:
            idx=np.array(ids)
            self.edges.append(idx)
            nor[idx]=nor[idx].sum(axis=1,keepdims=True)
        if np.any(np.linalg.norm(nor,axis=1)<1e-13):
            raise ValueError(f'{name} has an unresolved normal')
        self.nor=unit(nor)

    def tangent(self):
        tri=self.faces
        a,b,c=self.pos[tri].transpose(1,0,2)
        uv0,uv1,uv2=self.uv[tri].transpose(1,0,2)
        u,v=uv1-uv0,uv2-uv0
        sign=np.sign(u[:,0]*v[:,1]-v[:,0]*u[:,1])[:,None]
        t=unit((b-a)*v[:,1:2]-(c-a)*u[:,1:2])*sign
        j=unit((c-a)*u[:,0:1]-(b-a)*v[:,0:1])*sign
        T,B=np.zeros_like(self.pos),np.zeros_like(self.pos)
        for idx in tri.T:
            np.add.at(T,idx,t)
            np.add.at(B,idx,j)
        n=self.nor
        T=T-n*(n*T).sum(1,keepdims=True)
        bad=np.linalg.norm(T,axis=1)<1e-8
        T[bad]=np.cross(np.eye(3)[np.argmin(abs(n[bad]),axis=1)],n[bad])
        T=unit(T)
        return np.column_stack((T@ROT,np.where((np.cross(n,T)*B).sum(1)<0,-1.,1.)))

class Piece:
    def __init__(self,name,meta,quality=1):
        self.id,self.meta,self.parts=name,meta,[]
        self.group='body'
        self.quality=quality
        self.pivots={}

    def count(self,n):
        return max(3,round(n*self.quality))

    def add(self,name,mat,pts,triangles,color,uv=None,seams=()):
        p=Part(name,self.group,mat,pts,triangles,color,uv,seams)
        self.parts.append(p)
        return p

    def grid(self,name,mat,pts,color,uv=None,wrap=True,loop=False,flip=False):
        pts=np.asarray(pts)
        m,n,_=pts.shape
        i=np.arange(n*m).reshape(m,n)
        a=i[:-1,:-1].ravel()
        tri=np.vstack([np.stack((a,a+1,a+n+1),axis=-1),np.stack((a,a+n+1,a+n),axis=-1)])
        if flip:tri=tri[:,::-1]
        if uv is None:
            uv=np.stack(np.meshgrid(np.linspace(0,1,n),np.linspace(1,0,m)),axis=-1)
        edges=[]
        if wrap:edges.append(i[:,[0,n-1]])
        if loop:edges.append(i[[0,m-1]].T)
        return self.add(name,mat,pts,tri,color,uv,edges)

    def turn(self,name,mat,profile,color,n=64,bend=None,uv=None,center=(0,0),squash=(1,1),
             axis=None,loop=False,flip=False):
        """bend(theta,r,z,t) returns radius and height maps. axis maps local into world."""
        th=angles(self.count(n))[None,:]
        data=np.asarray(profile,float)
        r,z=[col[:,None] for col in data.T]
        s=np.linspace(0,1,len(r))[:,None]
        if bend is not None:r,z=bend(th,r,z,s)
        x,y=r*np.cos(th)*squash[0]+center[0],r*np.sin(th)*squash[1]+center[1]
        xyz=np.stack(np.broadcast_arrays(x,y,z),axis=-1)
        if axis is not None:xyz=axis(xyz)
        if callable(color):color=color(th,r,z,s)
        color=np.broadcast_to(rgb(color),xyz.shape)
        if callable(uv):uv=uv(th,r,z,s)
        if uv is not None:
            uv=np.stack(np.broadcast_arrays(*uv),axis=-1)
        return self.grid(name,mat,xyz,color,uv,loop=loop,flip=flip)

    def rim(self,name,mat,r,z,w,color,n=64,k=6,bend=None,center=(0,0),squash=(1,1),axis=None,h=None):
        profile=[(r+w*cos(t),z+(h or w)*sin(t)) for t in np.linspace(0,tau,self.count(k)+1)]
        return self.turn(name,mat,profile,color,n,bend=bend,loop=True,center=center,squash=squash,axis=axis)

    def coil(self,name,mat,path,color,n=10,ref=(0,1,0),loop=False,uv=None,aspect=1.,flip=False):
        """Parallel transport a circle along (x,y,z,radius) samples."""
        path=np.array(path,float)
        xyz=path[:,:3]
        d=unit(np.gradient(xyz,axis=0))
        if loop:d[0]=d[-1]=unit(xyz[1]-xyz[-2])
        basis=[]
        u=np.asarray(ref,float)
        for t in d:
            u=u-np.dot(u,t)*t
            if np.linalg.norm(u)<1e-7:
                u=np.cross(np.eye(3)[np.argmin(abs(t))],t)
            u=unit(u)
            basis.append(u)
        f=np.array(basis)
        if loop:
            angle=math.atan2(np.cross(f[-1],f[0])@d[-1],f[-1]@f[0])
            twist=np.linspace(0,angle,len(path))[:,None]
            f=f*np.cos(twist)+np.cross(d,f)*np.sin(twist)
        a=np.linspace(0,tau,self.count(n)+1)[None,:,None]
        up=np.cross(d,f)
        pts=xyz[:,None,:]+path[:,None,3:4]*(np.cos(a)*f[:,None,:]+aspect*np.sin(a)*up[:,None,:])
        if callable(color):color=color(path,a,pts)
        return self.grid(name,mat,pts,np.broadcast_to(rgb(color),pts.shape),uv,loop=loop,flip=flip)

    def bead(self,name,mat,ctr,radii,color,n=12,steps=7,angle=0,tilt=0):
        q=np.linspace(-pi/2+.01,pi/2-.01,self.count(steps)+1)
        rot=np.array([[cos(angle),-sin(angle),0],[sin(angle),cos(angle),0],[0,0,1]])
        rot=rot@np.array([[cos(tilt),0,-sin(tilt)],[0,1,0],[sin(tilt),0,cos(tilt)]])
        return self.turn(name,mat,list(zip(np.cos(q),np.sin(q))),color,n,
                         axis=lambda pts:(pts*np.array(radii))@rot.T+np.array(ctr))

    def cap(self,name,mat,ring,color,down=False,center=None,uv=None):
        ring=np.asarray(ring)
        n=len(ring)
        indices=np.arange(n)
        triangles=np.column_stack((indices,(indices+1)%n,np.full(n,n)))
        if down:triangles=triangles[:,::-1]
        return self.add(name,mat,np.vstack([ring,ring.mean(axis=0) if center is None else center]),triangles,color,uv)
    def disk(self,name,mat,r,z,color,n=32,down=False,center=(0,0)):
        th=angles(self.count(n))[:-1]
        x,y=center
        ring=np.column_stack((x+r*np.cos(th),y+r*np.sin(th),np.full(len(th),z)))
        return self.cap(name,mat,ring,color,down)
    def stroke(self,name,mat,xy,z,w,color,down=False):
        path=np.asarray(xy,float)
        tangent=unit(np.gradient(path,axis=0))
        offset=tangent[:,[1,0]]*np.array([-1,1])*w/2
        pts=np.stack((path-offset,path+offset))
        pts=np.concatenate([pts,np.full((*pts.shape[:2],1),z)],axis=2)
        return self.grid(name,mat,pts,color,wrap=False,flip=down)
    @property
    def triangle_count(self):return sum(len(p.faces) for p in self.parts)
