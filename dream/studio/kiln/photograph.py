"""Reference photographs directly from the shipped rigid glTFs.
Inside Blender. No installed scripts, calls or downloads.
blender -b -t 4 --factory-startup --disable-autoexec --python-exit-code 1 --python photograph.py -- Ferry:bridge --width 900 --samples 24
"""
import argparse
import math
import sys
from mathutils import Vector
from pathlib import Path
import bpy
ROOT=Path(__file__).resolve().parent
BUILD=ROOT/'build'
F=BUILD/'stills'
F.mkdir(parents=True,exist_ok=True)
p=argparse.ArgumentParser(description=__doc__)
p.add_argument('view',nargs='*')
p.add_argument('--samples',type=int,default=32)
p.add_argument('--width',type=int,default=1080)
p.add_argument('--master',action='store_true')
p.add_argument('--source',default='build')
args=p.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
def look(o,pos):
    o.rotation_euler=(Vector(pos)-o.location).to_track_quat('-Z','Y').to_euler()
def light(typ,name,loc,intensity,col,width,height=0,focus=(0,0,.13)):
    data=bpy.data.lights.new(name,typ)
    ob=bpy.data.objects.new(name,data)
    bpy.context.scene.collection.objects.link(ob)
    ob.location=loc
    data.energy=intensity
    data.color=col
    if typ=='AREA':
        data.shape='RECTANGLE'
        data.size=width
        data.size_y=height or width
        look(ob,focus)
    if typ=='POINT':data.shadow_soft_size=width
    return ob
def init(base):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene
    s.render.engine='CYCLES'
    s.cycles.device='CPU'
    s.cycles.samples=args.samples
    s.cycles.use_denoising=False
    s.cycles.max_bounces=6
    s.cycles.glossy_bounces=3
    s.cycles.diffuse_bounces=2
    s.cycles.sample_clamp_indirect=2.5
    s.cycles.adaptive_threshold=.016
    s.cycles.seed=71
    s.view_settings.view_transform='AgX'
    s.view_settings.look='AgX - Medium High Contrast'
    s.world=bpy.data.worlds.new('Evening')
    s.world.use_nodes=True
    bg=s.world.node_tree.nodes['Background']
    bg.inputs[0].default_value=(.53,.75,.84,1)
    bg.inputs[1].default_value=.215 if base=='Ferry' else .36
    s.render.resolution_percentage=100
    s.render.image_settings.color_mode='RGB'
    s.render.image_settings.file_format='PNG'
    s.render.resolution_x=args.width
    s.render.resolution_y=round(args.width*(1.17 if base=='Ferry' else .64 if base=='kiln' else .504 if base=='Spring' else .898))
    return s
def insert(name):
    bpy.ops.object.select_all(action='DESELECT')
    bpy.ops.import_scene.gltf(filepath=str(ROOT/args.source/(name+'.glb')))
    oo=list(bpy.context.selected_objects)
    root=next(o for o in oo if o.parent is None)
    if name!='kiln':
        root.location=(0,0,0)
        root.rotation_mode='XYZ'
        root.rotation_euler=(0,0,0)
    return root,oo
def setfloor(dusk):
    # A sweep bending up away from the subject. Keep a single soft shadow under each foot.
    sweep=[(-4,0),(.48,0)]+[(.48+.8*math.sin(i*math.pi/32),.8*(1-math.cos(i*math.pi/32)))for i in range(1,17)]+[(1.28,6.)]
    verts=[(x,y,z)for y,z in sweep for x in(-5.,5.)]
    mesh=bpy.data.meshes.new('Cove')
    mesh.from_pydata(verts,[],[(i,i+1,i+3,i+2)for i in range(0,len(verts)-2,2)])
    for f in mesh.polygons:f.use_smooth=True
    g=bpy.data.objects.new('Still life cove',mesh)
    bpy.context.scene.collection.objects.link(g)
    m=bpy.data.materials.new('Ink and satin')
    m.use_nodes=True
    p=m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value=((.009,.023,.036,1) if dusk else (.017,.052,.047,1))
    p.inputs['Roughness'].default_value=.37 if dusk else .48
    g.data.materials.append(m)
def capture(view):
    name,_,detail=view.partition(':')
    s=init(name)
    root,objects=insert(name)
    dusk=name=='Ferry'
    setfloor(dusk)
    cam=bpy.data.objects.new('Studio camera',bpy.data.cameras.new('Portrait lens'))
    s.collection.objects.link(cam)
    cam.data.clip_start=.002
    cam.data.lens=69
    s.camera=cam
    def frame(center,width,tilt,az=0):
        dist=width*cam.data.lens/36
        tilt,az=math.radians(tilt),math.radians(az)
        cam.location=Vector(center)+Vector((dist*math.cos(tilt)*math.sin(az),-dist*math.cos(tilt)*math.cos(az),dist*math.sin(tilt)))
        look(cam,center)
    if dusk:
        root.rotation_euler.z=-math.tau*(dict(bridge=.511,moon=.688,ferry=.889,windows=.361,fold=.36,detail=.61).get(detail,.511)-.5)
        for o in objects:
            if o.get('part')=='bail':
                o.rotation_mode='XYZ'
                o.rotation_euler.x=math.radians(68 if detail=='fold' else 8)
        for m in bpy.data.materials:
            if m.name.startswith(('Silk','Halo')):
                p=m.node_tree.nodes.get('Principled BSDF')
                if p:
                    p.inputs['Emission Strength'].default_value=(1.06 if m.name.startswith('Silk') else 2.34) if detail!='unlit' else 0.
                    for key in ['Base Color','Emission Color']:
                        if not p.inputs[key].is_linked:continue
                        node=m.node_tree.nodes.new('ShaderNodeGamma')
                        node.inputs[1].default_value=1.33
                        node.location=(-300,500 if key=='Base Color' else -500)
                        m.node_tree.links.new(p.inputs[key].links[0].from_socket,node.inputs[0])
                        m.node_tree.links.new(node.outputs[0],p.inputs[key])
        light('AREA','Last sun',(-.40,-.34,.53),3.8,(1,.72,.51),.29,.62)
        light('AREA','Night sky',(.36,-.22,.39),2.3,(.52,.82,1),.20,.67)
        light('AREA','Edge catch',(.1,.43,.47),7,(1,.6,.32),.7,.09)
        light('AREA','Cool bounce',(-.38,.29,.29),4.4,(.34,.75,.96),.11,.65)
        light('AREA','Reflection',(.04,-.31,.05),.3,(1,.63,.31),.28,.07)
        light('AREA','Cove wash',(-.14,.47,.33),4.8,(.33,.73,.91),.6,.35,focus=(0,1,.15))
        light('POINT','Light on the step',(.025,-.099,.034),.115 if detail!='unlit' else 0.,(1,.39,.09),.045)
        frame((0,0,.200),.50,6)
        if detail=='detail':frame((0,-.068,.244),.203,12)
    elif name=='Spring':
        root.location=(-.087,.019,0)
        root.rotation_euler.z=.3
        other,_=insert('Six')
        other.location=(.086,-.019,0)
        other.rotation_euler.z=.06
        light('AREA','Main',(-.25,-.14,.32),3.8,(1,.84,.69),.28,.21)
        light('AREA','Cold',(.32,-.20,.105),1.7,(.66,.85,1),.18,.32)
        light('AREA','Long',(-.06,.22,.31),4.2,(1,.77,.5),.38,.07)
        light('AREA','Short',(-.39,.16,.21),2.1,(.61,.81,1),.16,.04)
        frame((0,0,.012),.43,46)
    else:
        light('AREA','Large window',(-1.12,-.67,1.21),34.,(1,.86,.67),1.13,1.58,focus=(-.15,0,.13))
        light('AREA','North light',(.94,-.58,.79),10.7,(.69,.83,1),.47,1.05,focus=(.27,0,.15))
        light('AREA','Edge light',(.12,.72,1.04),31.,(1,.78,.52),1.26,.30)
        light('AREA','Paper screen',(-.32,-1.06,.38),6.,(1,.9,.72),.36,.68)
        light('AREA','Rim glint',(-.9,.64,.64),16.,(.51,.83,.98),.29,.71)
        if name=='kiln':
            cam.data.lens=63
            frame((-.025,0,.104),1.498,23,5)
        else:
            root.location=(0,0,0)
            dims={'Tide':(.015,.108,.512,16),'Reeds':(0,.039,.17,29),'Lotus':(0,.017,.243,46),
                  'Plum':(.006,.072,.393,19),'Crane':(0,.136,.41,17),'Moon':(0,.135,.391,9),
                  'Weave':(0,.025,.576,42),'Rain':(0,.036,.237,30)}
            x,z,w,tilt=dims.get(name,dims['Tide'])
            if detail=='macro':
                x,y,z,w,tilt={'Tide':(0,-.101,.103,.153,13),'Reeds':(.012,-.030,.066,.103,31),
                 'Lotus':(.055,-.048,.023,.095,32),'Plum':(-.02,-.071,.065,.136,7),'Crane':(0,-.047,.200,.203,15),
                 'Moon':(0,-.046,.129,.165,2),'Weave':(.105,-.115,.022,.179,17),'Rain':(0,-.029,.061,.144,26)}[name]
                frame((x,y,z),w,tilt)
            else:
                if detail=='reverse':root.rotation_euler.z=math.pi
                if detail=='mark':
                    root.rotation_euler.x=math.pi
                    heights=dict(Tide=.238,Reeds=.079,Lotus=.026,Plum=.165,Moon=.286,Rain=.061,Crane=.278,Weave=.042)
                    root.location.z=heights[name]+.002
                    z=root.location.z*.99
                    w={'Tide':.217,'Reeds':.107,'Lotus':.148,'Plum':.14,'Moon':.152,'Crane':.195,'Rain':.17,'Weave':.21}[name]
                    x=0;tilt=75.
                if detail=='lift':
                    if name=='Crane': w=.431;z=.155
                    elif name=='Tide': w=.543;z=.139
                    for o in objects:
                        if o.get('part')=='lid':o.location.z+=.046
                frame((x,0,z),w,tilt,17 if name=='Tide' and detail!='reverse' else 3 if name=='Plum' else 0)
    s.render.filepath='//Plate.png'
    if args.master:
        # The .blend is a portable working copy. Preserve modifier edits back in the recipes.
        bpy.ops.file.pack_all()
        bpy.context.preferences.filepaths.save_version=0
        bpy.ops.wm.save_as_mainfile(filepath=str(BUILD/(name+'.blend')),compress=True)
    s.render.filepath=str(F/(view.replace(':','-')+'.png'))
    bpy.ops.render.render(write_still=True)
for view in args.view or ['Ferry:bridge']:capture(view)
