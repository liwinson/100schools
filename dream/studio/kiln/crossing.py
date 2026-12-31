"""The last crossing | a short film rendered from the same two glTF assets.

The CLI is for an isolated still only. Use the GPU runner for animation.
Both paths stage the same meshes, lights, liquid and camera.
"""
import bpy,os,sys,argparse,math,time,hashlib,json
from math import cos,sin,pi,sqrt,tau,radians
from mathutils import Vector,Matrix,Euler
from pathlib import Path
B=Path(__file__).resolve().parent/'build'
FPS=24
CUT=(0,188,389,571,757,872,1018,1164)
def clamp(x):return max(0.,min(1.,x))
def smooth(t):return clamp(t)**2*(3-2*clamp(t))
def ease(x,a,b):return smooth((x-a)/(b-a))
def mix(l,r,t):return l+(r-l)*t
def vec(l,r,t):return Vector(l).lerp(Vector(r),t)
def hide(ob,flag=True):
    ob.hide_render=flag
    for child in ob.children:hide(child,flag)
def locate(name):return bpy.data.objects.get(name)
def group(name,g):return next(o for o in locate(name).children if o.get('part')==g)
def asset(name,xyz=(0,0,0),yaw=0,tilt=0,bank=0):
    ob=locate(name)
    ob.location=xyz
    ob.rotation_mode='XYZ'
    ob.rotation_euler=(radians(tilt),radians(bank),radians(yaw))
    return ob
def orient(o,v):o.rotation_euler=(Vector(v)-o.location).to_track_quat('-Z','Y').to_euler()
def shot(s,pt,w,h,phi,mm=75,focus=None,fstop=7):
    c=s.camera
    c.data.lens=mm
    dist=w*mm/36
    a,b=radians(h),radians(phi)
    c.location=Vector(pt)+Vector((sin(b)*cos(a)*dist,-cos(b)*cos(a)*dist,sin(a)*dist))
    orient(c,pt)
    c.data.dof.use_dof=focus is not None
    if focus:
        c.data.dof.focus_distance=(Vector(focus)-c.location).length
        c.data.dof.aperture_fstop=fstop
        c.data.dof.aperture_blades=8
def add_light(kind,pos,power,col,size,focus=(0,0,.14),name='Extra light'):
    data=bpy.data.lights.new(name,kind)
    ob=bpy.data.objects.new(name,data);bpy.context.collection.objects.link(ob)
    ob.location=pos;data.energy=power;data.color=col
    if kind=='AREA':
        data.shape='DISK';data.size=size;orient(ob,focus)
    else:data.shadow_soft_size=size
    return ob
def composition(n,w,samples,*,multilayer=True):
    with_lamp=n in (0,1)
    src='Ferry' if with_lamp else 'kiln'
    bpy.ops.wm.open_mainfile(filepath=str(B/(src+'.blend')),load_ui=False,use_scripts=False)
    s=bpy.context.scene
    if n==6:
        with bpy.data.libraries.load(str(B/'Ferry.blend'),link=False) as (src,dst):
            dst.objects=[o for o in src.objects if o.startswith('Ferry')]
        for obj in dst.objects:
            bpy.context.collection.objects.link(obj)
        add_light('POINT',(-.345,.118,.13),.65,(1,.39,.12),.086)
    visible=[['Ferry'],['Ferry'],['Moon'],['Crane'],['Plum','Weave'],
             ['Tide','Reeds','Lotus'],['Moon','Tide','Plum','Crane','Reeds','Lotus','Rain','Weave','Ferry']][n]
    for ob in ('Moon','Tide','Plum','Crane','Reeds','Lotus','Rain','Weave','Ferry'):
        if locate(ob):hide(locate(ob),ob not in visible)
    if n==0:
        cool=locate('Cool bounce')
        cool.location=(-.57,.24,.58)
        cool.data.energy=3.
        cool.data.size=.16
        cool.data.size_y=.46
        orient(cool,(.138,0,.16))
        locate('Light on the step').location.x+=.138
    if n==5:
        liquid_setup()
        add_light('AREA',(-.35,.4,.24),4.2,(1,.56,.19),.25,focus=(0,0,.15))
    if n==6:
        add_light('POINT',(-.46,.10,.08),.215,(1,.58,.22),.08)
    s.cycles.sample_clamp_indirect=2.12
    s.cycles.max_bounces=4;s.cycles.glossy_bounces=2;s.cycles.diffuse_bounces=1
    s.cycles.samples=samples
    s.cycles.seed=11467
    s.cycles.use_animated_seed=False
    s.cycles.use_denoising=False
    s.cycles.use_adaptive_sampling=False
    s.view_layers[0].cycles.denoising_store_passes=True
    s.render.engine='CYCLES'
    s.render.resolution_percentage=100;s.render.resolution_x=w;s.render.resolution_y=w*9//16
    s.render.image_settings.file_format='OPEN_EXR_MULTILAYER' if multilayer else 'OPEN_EXR'
    s.render.image_settings.color_depth='16'
    s.render.image_settings.exr_codec='ZIPS'
    s.render.use_persistent_data=True
    s.render.fps=FPS
    return s
def liquid_setup():
    # A warm glossy ribbon swept along a time-varying ballistic path.
    # This illustrates the spout and cup coordinates. No fluid solver.
    m=bpy.data.materials.new('Pour')
    m.use_nodes=True
    p=m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value=(.26,.063,.009,1)
    p.inputs['Roughness'].default_value=.104
    p.inputs['IOR'].default_value=1.336
    p.inputs['Transmission Weight'].default_value=.24
    p.inputs['Coat Weight'].default_value=.47
    p.inputs['Emission Color'].default_value=(.15,.021,.004,1)
    p.inputs['Emission Strength'].default_value=.26
    cr=bpy.data.curves.new('Thread of tea','CURVE')
    cr.dimensions='3D';cr.bevel_depth=.0041;cr.bevel_resolution=4;cr.use_fill_caps=True
    path=cr.splines.new('POLY')
    path.points.add(44)
    ob=bpy.data.objects.new('Thin stream',cr)
    bpy.context.collection.objects.link(ob);cr.materials.append(m)
    for j in range(4):
        bpy.ops.mesh.primitive_torus_add(major_segments=64,minor_segments=8,major_radius=1,minor_radius=.046)
        ring=bpy.context.object; ring.name='Ring %d'%j;ring.data.materials.append(bpy.data.materials['Tea'])
        for f in ring.data.polygons:f.use_smooth=True
    for j in range(6):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=8,radius=1.)
        drop=bpy.context.object;drop.name='Drop %d'%j;drop.data.materials.append(m)
        for f in drop.data.polygons:f.use_smooth=True
def tea(t):
    asset('Lotus');asset('Reeds',(0,0,.012),-7)
    q=ease(t,.044,.296)*(1-ease(t,.65,.93))
    tilt=13+23*q
    p=Vector((-.089+.048*q,.008-.008*q,.226-.029*q+.003*sin(t*9)))
    pot=asset('Tide',bank=tilt)
    lip=Vector((.238,0,.179))
    pot.location=p-pot.rotation_euler.to_matrix()@lip
    z=.012+mix(.029,.064,ease(t,.245,.806))
    liq=group('Reeds','liquid')
    # Follow the wall inside the cup as the liquid level rises.
    r=mix(43.8,59.28,ease(t,.245,.806))
    liq.scale=(r/59.28,r/59.28,1)
    liq.location.z=z-.076
    obs=locate('Thin stream')
    flow=ease(t,.184,.253)*(1-ease(t,.713,.763))
    obs.hide_render=flow<.01
    splash=Vector((.003+.004*sin(13*t),.001,z))
    for i,b in enumerate(obs.data.splines[0].points):
        u=i/44
        v=u*ease(t,.186,.246)
        x=p.x+(splash.x-p.x)*(.15*v*v+.85*v)
        y=p.y+(splash.y-p.y)*v
        h=p.z-(p.z-z+.0025)*(.74*v*v+.26*v)
        b.co=(x,y,h,1)
        b.radius=(1.6-.9*v+.052*sin(70*u-159*t))*flow
    for j in range(4):
        w=((t-.239)*3.7+j/4)%1
        o=locate('Ring %d'%j)
        o.location=splash
        o.location.z-=.00053
        a=.0035+w*.0331;o.scale=(a,a,.018*(1.17-w))
        o.hide_render=t<.244 or t>.825 or o.scale.z<.012
    for j in range(6):
        d=locate('Drop %d'%j)
        u=(t-.757-.03*(j//3))
        a=.001+(j%3)*.00054
        d.scale=(a,a,a*1.27)
        if j in (0,3):
            w=u*12.52
            d.location=(-.052+.043*w, .002,.197-.123*w*w)
            d.hide_render=w<0 or w>1
        else:
            w=((t-.239)*5.2+j*.31)%1
            d.location=splash+Vector((cos(j*9)*.017*w,sin(j*9)*.017*w,.028*sin(pi*w)))
            d.hide_render=t<.256 or t>.75
def lantern(t,heat,angle,place,fold=8):
    o=asset('Ferry',place,yaw=angle)
    p=group('Ferry','flight')
    p.rotation_mode='XYZ';p.rotation_euler.z=.385*t
    p=group('Ferry','bail')
    p.rotation_mode='XYZ';p.rotation_euler.x=radians(fold)
    for k,sg in [('tasselL',1),('tasselR',-1)]:
        p=group('Ferry',k)
        p.rotation_mode='XYZ';p.rotation_euler.x=sg*radians(2.5*sin(3.2*t)*math.exp(-t*.29)+1.2*sin(1.32*t))
    for m in bpy.data.materials:
        if m.name.startswith(('Silk','Halo')):
            node=m.node_tree.nodes['Principled BSDF']
            node.inputs['Emission Strength'].default_value=(.83 if m.name.startswith('Silk') else 1.65)*heat
    if locate('Light on the step'):locate('Light on the step').data.energy=.16*heat
def stage(s,n,f):
    t=(f-CUT[n])/(CUT[n+1]-CUT[n]-1)
    e=smooth(t)
    if n==0:
        heat=.013+ease(t,.075,.368)*.98
        lantern(t*7.85,heat,mix(-117,-65,e),(.138,0,0),mix(40,8,ease(t,.06,.805)))
        shot(s,(.002,0,.194),mix(1.121,.892,e),mix(10,5,e),mix(-7,0,e),80)
    elif n==1:
        lantern((f/FPS),1,mix(-66,-4,ease(t,.047,.877)),(0,0,0))
        shot(s,(0,-.077,mix(.26,.135,ease(t,.14,.863))),mix(.255,.122,ease(t,.06,.96)),
             mix(8,3,e),mix(8,0,e),100,(0,-.082,mix(.26,.135,ease(t,.14,.863))),11.)
    elif n==2:
        r=ease(t,.17,.915)
        asset('Moon',yaw=180-184*r)
        shot(s,(.004*(1-e),-.042+.042*e,.143-.011*e),mix(.112,.605,ease(t,0,.706)),mix(1.,9.,e),0,90)
    elif n==3:
        asset('Crane',yaw=mix(-22.,9.,e))
        lift=group('Crane','lid')
        lift.location.z=.048*ease(t,.17,.556)*(1-ease(t,.68,1.))
        center=vec((.014,-.009,.253),(0,0,.142),ease(t,.20,.81))
        center.z+=lift.location.z*.365*ease(t,.26,.664)
        shot(s,center,mix(.177,.686,ease(t,.055,.754)),mix(6,13,e),mix(-27,14,e),82)
    elif n==4:
        asset('Plum',(0,0,.036),yaw=-6+26*e)
        asset('Weave')
        shot(s,(0,-.063+.051*e,.091+.022*e),.159+.259*e,11+6*e,-13+18*e,77)
    elif n==5:
        tea(t)
        shot(s,(-.046+.034*e,0,.126-.032*e),.413-.128*e,13+13*e,17-13*e,91)
    elif n==6:
        lantern(f/FPS,1.04,4,(-.321,.405,0),11)
        asset('Moon',(-.007,.223,0),yaw=186)
        asset('Crane',(.38,.061,0),yaw=-9)
        asset('Tide',(-.426,.008,0),yaw=9)
        shot(s,(-.038,0,.177),mix(1.359,1.786,e),mix(15,21,e),mix(-14,1,e),66)
    bpy.context.view_layer.update()
def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--out',default='proofs')
    ap.add_argument('--width',type=int,default=768)
    ap.add_argument('--samples',type=int,default=6)
    ap.add_argument('--frames',type=int,nargs=1,help='One proof frame')
    ap.add_argument('--first',type=int)
    ap.add_argument('--stop',type=int)
    ap.add_argument('--threads',type=int)
    args=ap.parse_args(sys.argv[sys.argv.index('--')+1:])
    sys.path.insert(0,str(B.parent))
    from render_policy import cpu_window,still
    if args.frames and (args.first is not None or args.stop is not None):
        ap.error('Choose one frame or one range.')
    first=args.frames[0] if args.frames else (args.first or 0)
    stop=args.stop if args.stop is not None else first+1
    try:frames=cpu_window(CUT[-1],FPS,first,stop)
    except ValueError as e:ap.error(str(e))
    try:still(B,first,args.width,args.samples)
    except ValueError as e:ap.error(str(e))
    dest=B/args.out;dest.mkdir(parents=True,exist_ok=True)
    group=-1
    for f in frames:
        assert 0<=f<CUT[-1]
        n=next(i for i,j in enumerate(CUT[1:]) if f<j)
        name='shot-%04d'%f
        target=dest/(name+'.exr')
        if target.exists() or (dest/(name+'.png')).exists():continue
        if n!=group:
            group=n
            scene=composition(n,args.width,args.samples)
            if args.threads:
                scene.render.threads_mode='FIXED'
                scene.render.threads=args.threads
        stage(scene,n,f)
        partial=dest/(name+'-in-progress.exr')
        scene.render.filepath=str(partial)
        bpy.ops.render.render(write_still=True)
        partial.replace(target)
        print('FRAME',f,n,flush=True)
if __name__=='__main__':main()
