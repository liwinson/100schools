"""Bake the room's authored polygons. Coordinates in the source are Y-up."""
import bpy, numpy as np, math, json, gzip, struct, sys
from pathlib import Path
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

root=Path.cwd()
raw=root/'build/raw'
out=root/'build'
out.mkdir(exist_ok=True)
room=json.loads((raw/'rooms.json').read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.engine='CYCLES'
sc.cycles.samples=64
sc.cycles.max_bounces=5
sc.cycles.diffuse_bounces=4
sc.cycles.transparent_max_bounces=4
sc.cycles.use_denoising=False
sc.world=bpy.data.worlds.new('Rain at the western lattice')
sc.world.use_nodes=True
sky=sc.world.node_tree.nodes.get('Background')
sky.inputs[0].default_value=(.32,.48,.68,1)
sky.inputs[1].default_value=.44

verts=[]; tris=[]; colors=[]; kinds=[]; vert_offset=0
for part in room:
    key=str(part['id'])
    p=np.fromfile(raw/(key+'.xyz'),'<f4').reshape(-1,3)
    rgb=np.fromfile(raw/(key+'.rgb'),'<f4').reshape(-1,3)
    ix=np.fromfile(raw/(key+'.idx'),'<u4').reshape(-1,3)
    k=np.fromfile(raw/(key+'.kind'),np.uint8)
    verts.append(np.stack((p[:,0],-p[:,2],p[:,1]),axis=1))
    tris.append(ix+vert_offset)
    colors.append(np.clip(rgb,.018,.84))
    kinds.append(k)
    part['vertexStart']=vert_offset
    vert_offset+=len(p)
verts=np.concatenate(verts); tris=np.concatenate(tris)
colors=np.concatenate(colors); kinds=np.concatenate(kinds)
mesh=bpy.data.meshes.new('Tea hall polygons • source order')
mesh.from_pydata(verts.tolist(),[],tris.tolist())
mesh.update()
obj=bpy.data.objects.new('Tea Hall • baked architecture and furniture',mesh)
sc.collection.objects.link(obj)
bpy.context.view_layer.objects.active=obj; obj.select_set(True)
for part in room:
    vg=obj.vertex_groups.new(name=part['name'])
    vg.add(list(range(part['vertexStart'],part['vertexStart']+part['vertices'])),1.,'REPLACE')
attr=mesh.color_attributes.new(name='Pigment',type='FLOAT_COLOR',domain='POINT')
rgba=np.concatenate([colors,np.ones((len(colors),1),'f4')],axis=1).astype('f4')
attr.data.foreach_set('color',rgba.ravel())
size=2048
image=bpy.data.images.new('Room irradiance • linear',size,size,float_buffer=True,alpha=False)
for k in range(11):
    mat=bpy.data.materials.new(['Cut stone and clay','Walnut','Lacquered boards','Woven grass','Silk damask','Indigo silk','Lantern paper','Chased bronze','Hewn stone','Oiled wood','Rain slate'][k])
    mat.use_nodes=True; nodes=mat.node_tree.nodes
    bs=nodes.get('Principled BSDF')
    pigment=nodes.new('ShaderNodeVertexColor'); pigment.layer_name='Pigment'
    mat.node_tree.links.new(pigment.outputs['Color'],bs.inputs['Base Color'])
    bs.inputs['Roughness'].default_value=[.64,.36,.33,.82,.73,.8,.8,.28,.8,.38,.5][k]
    if k==7: bs.inputs['Metallic'].default_value=.52
    if k==6:
        name='Emission Color' if 'Emission Color' in bs.inputs else 'Emission'
        bs.inputs[name].default_value=(1.,.48,.14,1.)
        bs.inputs['Emission Strength'].default_value=1.85
    target=nodes.new('ShaderNodeTexImage'); target.image=image; nodes.active=target
    obj.data.materials.append(mat)
mesh.polygons.foreach_set('material_index',kinds.astype('i4'))
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(66),island_margin=.001,correct_aspect=True,scale_to_bounds=True)
bpy.ops.object.mode_set(mode='OBJECT')
assert len(mesh.loops)==sum(p['corners'] for p in room)
li=np.empty(len(mesh.loops),'i4'); mesh.loops.foreach_get('vertex_index',li)
assert np.array_equal(li,tris.ravel())
uv=np.empty(len(mesh.loops)*2,'f4'); mesh.uv_layers.active.data.foreach_get('uv',uv)
uv=np.rint(np.clip(uv,0,1)*65535).astype('<u2')
def coord(p): return Vector((p[0],-p[2],p[1]))
def area(name,p,look,energy,color,size):
    data=bpy.data.lights.new(name,'AREA'); data.energy=energy; data.color=color; data.shape='DISK'; data.size=size
    ob=bpy.data.objects.new(name,data); sc.collection.objects.link(ob); ob.location=coord(p)
    ob.rotation_euler=(coord(look)-ob.location).to_track_quat('-Z','Y').to_euler()
for x in (-1.58,1.58): area('Amber silk over Long Table',(x,2.18,1.54),(x,.45,1.54),74,(1.,.54,.24),.65)
for x in (-4.47,4.47): area('Cabinet paper lantern',(x,2.22,-3.54),(x,.78,-3.4),62,(1.,.55,.28),.62)
area('West sky',(-6.42,2.03,.37),(1.2,.76,2.7),540,(.58,.77,1.),3.4)
area('Last light',(5.9,2.32,3.83),(-2,.35,.1),360,(1.,.68,.40),1.27)
area('Veranda bounce',(0,2.9,6.15),(0,1.,1.54),280,(.68,.82,1.),3.8)
sc.render.bake.margin=4
sc.render.bake.use_pass_direct=True; sc.render.bake.use_pass_indirect=True; sc.render.bake.use_pass_color=False
bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},margin=4)
pixels=np.empty(size*size*4,'f4'); image.pixels.foreach_get(pixels)
lit=pixels.reshape(size,size,4)[:,:,:3]
assert np.isfinite(lit).all() and np.max(lit)>.15
np.save(out/'light.npy',np.flipud(lit).copy())
header=[]; off=0
for part in room:
    if part['receiver']: header.append(dict(name=part['name'],vertices=part['vertices'],corners=part['corners'],offset=off))
    off+=part['corners']*2
js=json.dumps(header,separators=(',',':')).encode()
with gzip.open(root/'site/studio-uv.gz','wb',compresslevel=9) as f:
    f.write(struct.pack('<I',len(js))); f.write(js); f.write(uv.tobytes())
# Two lat-long room captures use Blender's forward -Z and camera up +Y.
# With camera pointed to Three -Z, equator centre is -Z and right is +X.
cam=bpy.data.cameras.new('Reflection capture'); ob=bpy.data.objects.new('Local reflection camera',cam)
sc.collection.objects.link(ob); sc.camera=ob
cam.type='PANO'
if hasattr(cam,'panorama_type'): cam.panorama_type='EQUIRECTANGULAR'
else: cam.cycles.panorama_type='EQUIRECTANGULAR'
ob.rotation_euler=Vector((0,1,0)).to_track_quat('-Z','Y').to_euler()
sc.render.resolution_x=768; sc.render.resolution_y=384; sc.render.resolution_percentage=100
sc.render.image_settings.file_format='OPEN_EXR'; sc.render.image_settings.color_mode='RGB'
sc.cycles.samples=24
for label,point in [('table',(0,.97,1.54)),('counter',(0,1.36,-3.23))]:
    ob.location=coord(point)
    path=out/('probe-'+label+'.exr')
    sc.render.filepath=str(path)
    bpy.ops.render.render(write_still=True)
    capture=bpy.data.images.load(str(path))
    values=np.empty(768*384*4,'f4'); capture.pixels.foreach_get(values)
    np.save(out/('probe-'+label+'.npy'),np.flipud(values.reshape(384,768,4)[:,:,:3]).copy())
    bpy.data.images.remove(capture)
image.filepath_raw=str(out/'room-irradiance.exr'); image.file_format='OPEN_EXR'; image.save(); image.pack()
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Tea-Hall-Lighting.blend'),compress=True)
(out/'light-report.json').write_text(json.dumps(dict(engine='Cycles CPU',diffuseSamples=64,probeSamples=24,maxBounces=5,atlas=size,
    receivers=len(header),geometry=len(room),triangles=len(tris),probes=['Long Table','counter'],
    irradiancePercentiles=np.percentile(lit[lit>.001],[10,50,90,99]).tolist())))
