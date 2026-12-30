"""Dream's articulated theatre. Rebuild in Blender, no external art libraries.
Sculpt in game coordinates (Y up, +Z toward the visitor). In the .blend
all vertices, normals and control empties use Blender's native Z-up space.
One costume per resident, with separately nameable and paintable forms.
"""
import bpy, bmesh, math, random, json, struct, gzip, hashlib, sys, os, colorsys
from math import pi, sin, cos, sqrt, atan2, tau, exp
from mathutils import Vector, Matrix, Euler
from mathutils.bvhtree import BVHTree
try:
    import numpy as np
except ModuleNotFoundError as err:
    # Distro Blender uses an isolated sys.path even with python3-numpy installed.
    if err.name != 'numpy' or not os.path.isdir('/usr/lib/python3/dist-packages'):
        raise
    sys.path.append('/usr/lib/python3/dist-packages')
    import numpy as np

# Pigments in artists' sRGB. Etched highlights have their own finish.
SATIN, FUR, SILK, EYE, LIGHT, GOLD, WOOD, STRAW, TILE, CHECK, INK = range(11)
def rgb(c):
    if isinstance(c,(tuple,list)): return c
    if isinstance(c,str): c=int(c,16)
    return (c>>16&255,c>>8&255,c&255)
def mix(c,k,f):
    a,b=rgb(c),rgb(k)
    return tuple(u*(1-f)+v*f for u,v in zip(a,b))
def stain(c,t):
    return tuple(max(0,min(255,x*t)) for x in rgb(c))
def ramp(*stops):
    def paint(u,v,pt):
        t=max(0,min(.999999,v))*(len(stops)-1)
        return mix(stops[int(t)],stops[int(t)+1],t-int(t))
    return paint
def S(x): return max(0,min(1,x))
def smooth(x):
    x=S(x)
    return x*x*(3-2*x)
def radial(c1,c2):
    return lambda u,v,p: mix(c1,c2,.28+.72*max(0,cos(u*tau))*sin(v*pi))
def knots(a,t):
    n=len(a)-1
    s=max(0,min(n-.0000001,t*n));i=int(s)
    p0,p1,p2,p3=a[max(0,i-1)],a[i],a[i+1],a[min(n,i+2)]
    s-=i
    return tuple(b+.5*s*((c-a)+s*((2*a-5*b+4*c-d)+s*(3*(b-c)+d-a))) for a,b,c,d in zip(p0,p1,p2,p3))
def rot(x=0,y=0,z=0):
    return Euler((x,y,z),'XYZ').to_matrix()
def circle(ax=0,ay=0,az=0): return rot(ax,ay,az)
def world(p): return (p[0],-p[2],p[1])
def local(p): return (p[0],p[2],-p[1])
def translate(p,q): return tuple(a+b for a,b in zip(p,q))
def scaled(p,f): return tuple(v*f for v in p)
def point(x,y,z):return Vector((x,y,z))

class Loom:
    def __init__(self,name,detail=True):
        self.id=name; self.fine=detail; self.d=1. if detail else .45
        self.seed=int(hashlib.sha1(name.encode()).hexdigest()[:7],16)
        self.random=random.Random(self.seed)
        self.joints=[];self.links={};self.index=[];self.p=[];self.dye=[];self.uv=[];self.mat=[];self.names=[]
        self.shift=Vector((0,0,0));self.M=Matrix.Identity(3);self.factor=1.
        self.bone('root',(0,0,0),None)
        self.pick('root')
    def pos(self,p):
        return self.shift+self.M@Vector(p)*self.factor
    def bone(self,name,p,parent='root'):
        if name in self.links:raise ValueError('duplicated control '+self.id+'/'+name)
        self.links[name]=len(self.joints)
        self.joints.append((name,self.links[parent] if parent is not None else -1,*[round(x,6) for x in self.pos(p)]))
        return self.pick(name)
    def pick(self,name):
        self.active=self.links[name];return self
    def frame(self,origin=(0,0,0),size=1,angle=(0,0,0)):
        k=self
        class Stack:
            def __enter__(self):
                self.values=(k.shift,k.M,k.factor,k.active)
                k.shift=k.pos(origin);k.M=k.M@rot(*angle);k.factor*=size
                return k
            def __exit__(self,*args):
                k.shift,k.M,k.factor,k.active=self.values
        return Stack()
    def resolution(self,n,minimum=5):
        return max(minimum,round(n*self.d))
    def lathe(self,fn,c,rows,n,mat=SATIN,closed=False,tag='form',uv=None,flip=False):
        # First/last stations converge on single poles. Other sections wrap seamlessly.
        m=self.resolution(rows,3);ns=self.resolution(n,5)
        start=len(self.p)
        rings=[]
        for j in range(m if closed else m+1):
            v=j/m; ring=[]
            for i in range(1 if (not closed and j in (0,m)) else ns):
                u=i/ns; p=fn(u,v)
                col=c(u,v,p) if callable(c) else rgb(c)
                ring.append(len(self.p));self.p.append(world(self.pos(p)));self.dye.append(col)
                self.uv.append(uv(u,v,p) if uv else (u,v))
                self.mat.append((self.active,mat))
            rings.append(ring)
        if closed:rings.append(rings[0])
        for a,b in zip(rings,rings[1:]):
            for i in range(ns):
                j=(i+1)%ns
                if len(a)==1: self.index.append((a[0],b[j],b[i]))
                elif len(b)==1: self.index.append((a[i],a[j],b[0]))
                else:
                    self.index.append((a[i],a[j],b[i]));self.index.append((a[j],b[j],b[i]))
        self.names.append((tag,start,len(self.p)))
    def oval(self,p,r,c,mat=SATIN,angle=(0,0,0),n=18,rows=None,carve=None,power=1,tag='oval',uv=None):
        m=rot(*angle);pos=Vector(p)
        def fn(u,v):
            a=tau*u;h=pi*(v-.5);co=cos(h)
            x,y,z=co*sin(a),sin(h),co*cos(a)
            if power!=1:x,y,z=[math.copysign(abs(q)**power,q) for q in (x,y,z)]
            if carve:x,y,z=carve(x,y,z,u,v)
            return pos+m@point(x*r[0],y*r[1],z*r[2])
        self.lathe(fn,c,rows or round(n*.61),n,mat,tag=tag,uv=uv)
    def profile(self,a,c,mat=SATIN,n=24,sub=2,carve=None,power=1,tag='turned',uv=None):
        # (height, breadth, depth, forward offset, lateral offset)
        a=[(*r,*([0]*(5-len(r)))) for r in a]
        def fn(u,v):
            y,w,d,z0,x0=knots(a,v);sn,cs=sin(tau*u),cos(tau*u)
            x=max(0,w)*math.copysign(abs(sn)**power,sn);z=max(0,d)*math.copysign(abs(cs)**power,cs)
            if carve:x,y,z=carve(x,y,z,u,v)
            return (x+x0,y,z+z0)
        self.lathe(fn,c,(len(a)-1)*sub,n,mat,tag=tag,uv=uv)
    def path(self,a,c,mat=SATIN,n=10,sub=2,axis=None,flute=0,tag='line',uv=None):
        # Parallel transport retains each strand's broad side around bends.
        a=[r if len(r)==5 else (*r,r[3]) for r in a]
        rows=max(4,round((len(a)-1)*sub));m=self.resolution(rows,3);points=[]
        prior=None
        for j in range(m+1):
            v=j/m;x,y,z,w,h=knots(a,v)
            t=Vector(knots(a,v+.0005)[:3])-Vector(knots(a,v-.0005)[:3])
            if t.length<1e-8:t=Vector((0,1,0))
            t.normalize()
            ref=Vector(axis or (0,0,1)) if prior is None else prior
            r=t.cross(ref)
            if r.length<.07:r=t.cross(Vector((0,1,0)))
            if r.length<.07:r=t.cross(Vector((1,0,0)))
            r.normalize();f=r.cross(t).normalized();prior=f
            points.append((point(x,y,z),r*max(0,w),f*max(0,h)))
        def fn(u,v):
            p,r,f=points[round(v*m)]
            return p+(r*sin(u*tau)+f*cos(u*tau))*(1+flute*cos(u*5*tau))
        self.lathe(fn,c,rows,n,mat,tag=tag,uv=uv)
    def line(self,points,r,c,mat=SATIN,n=7,sub=2,tag='inlay'):
        p=[Vector(q) for q in points]
        a=[(*(p[0]+(p[0]-p[1]).normalized()*r*.60),0),*[(q.x,q.y,q.z,r) for q in p],(*(p[-1]+(p[-1]-p[-2]).normalized()*r*.60),0)]
        self.path(a,c,mat,n,sub,tag=tag)
    def ring(self,p,r,w,c,mat=SATIN,angle=(0,0,0),n=24,verts=7,shear=None,tag='ring'):
        M=rot(*angle);pos=Vector(p)
        rx,rz=(r,r) if isinstance(r,(float,int)) else r
        def fn(u,v):
            a,b=u*tau,v*tau
            d=w*cos(a)
            x,y,z=(rx+d)*sin(b),-w*sin(a),(rz+d)*cos(b)
            if shear:x,y,z=shear(x,y,z,b)
            return pos+M@point(x,y,z)
        self.lathe(fn,c,n,verts,mat,closed=True,tag=tag)
    def tuft(self,a,c,b=None,mat=FUR,n=9,axis=None,tag='lock'):
        # Gradated leaf-shaped locks. Thin at the root, splayed, then taper.
        if b is None:b=mix(c,0xffefa4,.24)
        def pigment(u,v,p):
            t=.13+.60*v+.14*cos(u*tau)+.08*sin(3*tau*u)
            return mix(c,b,S(t))
        self.path(a,pigment,mat,n,2.6,axis=axis,flute=.043,tag=tag)
    def mesh(self,clean=False):
        # Author the loop topology, custom paint layers and rigid control groups
        # in Blender. Recalculate island normals outward before the bake.
        name=self.id+('.portrait' if self.fine else '.walk')
        mesh=bpy.data.meshes.new(name);mesh.from_pydata(self.p,[],self.index);mesh.update()
        if mesh.validate(verbose=False): raise ValueError('Invalid sculpt '+name)
        bm=bmesh.new();bm.from_mesh(mesh)
        bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
        for face in bm.faces: face.smooth=True
        bm.to_mesh(mesh);bm.free();mesh.update()
        obj=bpy.data.objects.new(name,mesh)
        bpy.context.collection.objects.link(obj)
        assert len(mesh.vertices)==len(self.p)
        for i,(joint,parent,*p) in enumerate(self.joints):
            g=obj.vertex_groups.new(name=joint)
            g.add([i0 for i0,(j,_) in enumerate(self.mat) if j==i],1.0,'REPLACE')
        obj['pivots']=json.dumps(self.joints)
        if clean:
            col=mesh.color_attributes.new(name='Paint',type='BYTE_COLOR',domain='POINT')
            for j,k in enumerate(self.dye):col.data[j].color_srgb=[q/255 for q in rgb(k)]+[1.]
            obj['components']=len(self.names)
        return obj

    def arrays(self,ambient=0,keep=False):
        obj=self.mesh(keep); mesh=obj.data
        count=len(mesh.vertices)
        pos=np.empty(3*count,np.float32);mesh.vertices.foreach_get('co',pos)
        nor=np.empty(3*count,np.float32);mesh.vertices.foreach_get('normal',nor)
        face=np.empty(3*len(mesh.polygons),np.int32);mesh.polygons.foreach_get('vertices',face)
        def game(m):
            m=m.reshape(-1,3);return np.stack([m[:,0],m[:,2],-m[:,1]],axis=1)
        p=game(pos);n=game(nor);f=face.reshape(-1,3)
        assert (np.isfinite(p).all() and np.isfinite(n).all() and np.linalg.norm(n,axis=1).min()>.90), self.id
        c=np.array(self.dye,np.float32)/255.
        if ambient:
            # A cosine-weighted contact pass. Keep lacquer eyes and catchlights clear.
            tree=BVHTree.FromPolygons(p.tolist(),f.tolist(),all_triangles=True)
            def occlusion(q,N):
                v=Vector(N);o=Vector(q)+.00115*v;d=0
                right=v.orthogonal().normalized();up=right.cross(v)
                for j in range(ambient):
                    a=2.399963*j;r=sqrt((j+.47)/ambient)
                    direction=v*sqrt(1-r*r)+(right*cos(a)+up*sin(a))*r
                    dist=tree.ray_cast(o,direction,.17)[3]
                    if dist is not None:d+=1/(1+dist*13)
                return 1-d*(.51/ambient)
            occ=np.array([1 if a[1] in (LIGHT,EYE,INK) else occlusion(q,N) for q,N,a in zip(p,n,self.mat)],np.float32)
            c*=occ[:,None]
        if not keep:
            bpy.data.objects.remove(obj,do_unlink=True);bpy.data.meshes.remove(mesh)
        return dict(position=p,normal=n,color=c.clip(0,1),label=np.array(self.mat,np.uint8),
                    uv=np.array(self.uv,np.float32),index=f,joints=self.joints,name=self.id)
