"""Editable metric porcelain service. Blender Z-up, glTF Y-up on export."""
import bpy, math
from mathutils import Vector
from pathlib import Path
from math import sin,cos,pi
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
def mat(name,color,rough,metal=0,coat=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value=(*color,1); b.inputs['Roughness'].default_value=rough
    b.inputs['Metallic'].default_value=metal
    i=b.inputs.get('Coat Weight') or b.inputs.get('Clearcoat')
    if i: i.default_value=coat
    i=b.inputs.get('Coat Roughness') or b.inputs.get('Clearcoat Roughness')
    if i: i.default_value=.12
    return m
celadon=mat('Longquan pale celadon • clear glaze',(.49,.72,.64),.20,0,.42)
ink=mat('Quiet river • underglaze iron and cobalt',(1,1,1),.24,0,.35)
im=bpy.data.images.load(str(Path('build/river-porcelain.jpg').resolve())); im.pack()
tex=ink.node_tree.nodes.new('ShaderNodeTexImage'); tex.image=im
ink.node_tree.links.new(tex.outputs[0],ink.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])
grain=bpy.data.images.load(str(Path('build/porcelain-normal.png').resolve())); grain.colorspace_settings.name='Non-Color';grain.pack()
for m in [ink,celadon]:
    detail=m.node_tree.nodes.new('ShaderNodeTexImage'); detail.image=grain
    bump=m.node_tree.nodes.new('ShaderNodeNormalMap');bump.inputs['Strength'].default_value=.5
    m.node_tree.links.new(detail.outputs['Color'],bump.inputs['Color'])
    m.node_tree.links.new(bump.outputs['Normal'],m.node_tree.nodes.get('Principled BSDF').inputs['Normal'])
bronze=mat('Burnished brass wire',(.49,.28,.105),.27,.79,.13)
foot=mat('Unglazed stoneware foot',(.23,.16,.118),.77)
tea=mat('Amber oolong',(.12,.038,.009),.105,.03,.65)
dark=mat('Indigo lacquer',(.018,.042,.057),.27,.20,.28)
def root(name):
    o=bpy.data.objects.new(name,None); sc.collection.objects.link(o); return o
def surface(name,rows,material,parent,seam=True):
    count=len(rows[0]); assert all(len(r)==count for r in rows)
    p=[v for row in rows for v in row]; faces=[]; uvs=[]
    for i in range(len(rows)-1):
        for j in range(count):
            l=(j+1)%count
            faces.append((i*count+j,i*count+l,(i+1)*count+l,(i+1)*count+j))
            uvs.extend([(j/count,i/(len(rows)-1)),((j+1)/count,i/(len(rows)-1)),((j+1)/count,(i+1)/(len(rows)-1)),(j/count,(i+1)/(len(rows)-1))])
    m=bpy.data.meshes.new(name); m.from_pydata(p,[],faces); m.update(); u=m.uv_layers.new(name='Wheel and brush')
    for i,uv in enumerate(uvs): u.data[i].uv=uv
    for f in m.polygons: f.use_smooth=True
    o=bpy.data.objects.new(name,m); sc.collection.objects.link(o); o.parent=parent; o.data.materials.append(material); return o
def lathe(name,profile,material,parent,n=72,flutes=0):
    rows=[]
    for r,z in profile:
        row=[]
        for j in range(n):
            t=2*pi*j/n; rr=r*(1+flutes*(.5+.5*cos(16*t)))
            row.append((rr*cos(t),rr*sin(t),z))
        rows.append(row)
    return surface(name,rows,material,parent)
def band(name,r,z,radius,material,parent,n=80):
    profile=[(r+radius*cos(2*pi*i/8),z+radius*sin(2*pi*i/8)) for i in range(9)]
    return lathe(name,profile,material,parent,n)
def tube(name,path,material,parent,n=20):
    pts=[Vector(p[:3]) for p in path]; rows=[]
    for i,(pt,p) in enumerate(zip(pts,path)):
        tangent=(pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]).normalized()
        side=Vector((0,1,0)); alt=tangent.cross(side).normalized()
        rows.append([pt+p[3]*(cos(2*pi*j/n)*side+sin(2*pi*j/n)*alt) for j in range(n)])
    return surface(name,rows,material,parent)
def cubic(a,b,c,d,t):
    return tuple((1-t)**3*a[i]+3*t*(1-t)**2*b[i]+3*t*t*(1-t)*c[i]+t**3*d[i] for i in range(4))
def bezier(a,b,c,d,n):
    return [cubic(a,b,c,d,i/n) for i in range(n+1)]
pot=root('RiverEwer')
lathe('Thrown belly • cobalt panorama',[(.067,.018),(.088,.022),(.102,.029),(.119,.045),(.135,.067),(.145,.092),(.148,.116),(.144,.137),(.134,.154),(.120,.170),(.104,.179),(.086,.186),(.076,.192)],ink,pot,96)
lathe('Foot and punt',[(.002,.007),(.066,.007),(.076,.002),(.080,.003),(.082,.011),(.080,.021),(.072,.026)],foot,pot)
lathe('Celadon lid',[(.076,.188),(.082,.193),(.082,.200),(.076,.202),(.070,.207),(.058,.214),(.047,.223),(.027,.229),(.010,.230)],celadon,pot)
band('Fine bronze at lid seam',.081,.197,.0015,bronze,pot)
band('Glaze at shoulder',.094,.182,.0017,celadon,pot)
lathe('Lotus bud finial',[(.014,.227),(.019,.232),(.018,.238),(.014,.242),(.018,.250),(.017,.258),(.011,.265),(.002,.271)],celadon,pot,64,.095)
for h,r in [(.232,.018),(.243,.014)]: band('Gilt fillet',r,h,.0012,bronze,pot)
spout=bezier((.106,0,.069,.050),(.178,0,.066,.043),(.182,0,.159,.027),(.230,0,.190,.020),22)
spout+=bezier(spout[-1],(.244,0,.200,.019),(.252,0,.207,.018),(.267,0,.207,.021),12)[1:]
tube('Swan-neck spout',spout,celadon,pot,32)
inner=tube('Deep open spout bore',[(x,y,z,r*.72) for x,y,z,r in reversed(spout[-10:])],dark,pot,32)
inner.data.flip_normals()
end=Vector(spout[-1][:3]); direction=(end-Vector(spout[-2][:3])).normalized()
axis=Vector((0,1,0)); axis2=direction.cross(axis).normalized()
lip=[]
for advance,ratio in [(-.001,.96),(0,1.),(.0015,.96),(.0015,.76),(0,.72),(-.001,.72)]:
    lip.append([end+advance*direction+spout[-1][3]*ratio*(axis*cos(2*pi*i/32)+axis2*sin(2*pi*i/32)) for i in range(32)])
surface('Rounded porcelain mouth around the open bore',lip,celadon,pot)
handle=bezier((-.112,0,.148,.022),(-.229,0,.260,.019),(-.264,0,.088,.016),(-.162,0,.068,.017),36)
handle+=bezier(handle[-1],(-.147,0,.061,.018),(-.128,0,.065,.022),(-.113,0,.073,.023),9)[1:]
tube('Swept celadon handle',handle,celadon,pot,26)
for i in [4,5,28]: tube('Handle brass ferrule',[(x,y,z,r*1.075) for x,y,z,r in handle[i:i+2]],bronze,pot,28)
cup=root('RiverBowl')
lathe('Porcelain bowl outside',[(.025,.002),(.031,.002),(.033,.008),(.034,.013),(.042,.022),(.051,.036),(.060,.056),(.065,.071),(.066,.076)],ink,cup,72)
lathe('Glazed interior',[(.066,.076),(.065,.079),(.063,.079),(.062,.076),(.058,.062),(.050,.044),(.036,.022),(.023,.016),(.002,.016)],celadon,cup,72)
band('Fine iron rim',.064,.078,.00085,bronze,cup,72)
lathe('Tea surface and meniscus',[(.058,.061),(.056,.0597),(.044,.0590),(.002,.0590)],tea,cup,72)
saucer=root('RiverSaucer')
lathe('Porcelain saucer with raised well',[(.003,.004),(.043,.004),(.048,.001),(.051,.002),(.055,.007),(.081,.008),(.099,.012),(.107,.017),(.108,.020),(.106,.021),(.097,.018),(.080,.014),(.054,.010),(.037,.010),(.003,.010)],celadon,saucer,72)
band('Fine inlaid blue rim',.101,.0184,.0010,dark,saucer,72)
band('Inner brush ring',.074,.0128,.0007,ink,saucer,72)
food=root('TeaOfferings')
bamboo=mat('Steamed bamboo',(.42,.239,.095),.66)
paper=mat('Warm steamer lining',(.68,.62,.47),.86)
bun=mat('Pleated dough',(.73,.62,.44),.74,0,.035)
orange=mat('Dried mandarin skin',(.77,.214,.030),.65)
lathe('Split bamboo box',[(.002,.002),(.084,.002),(.092,.006),(.098,.012),(.101,.035),(.100,.038),(.096,.038),(.094,.034),(.09,.013),(.083,.010),(.002,.010)],bamboo,food,64)
for z in [.008,.012,.027,.034]: band('Bound bamboo reeds',.096+.10*z,z,.0018,bamboo,food,64)
lathe('Rice-paper disk',[(.090,.013),(.075,.012),(.002,.012)],paper,food,48)
for xx,yy,rad,stretch in [(-.038,.021,.042,1.),(.026,-.033,.039,.88)]:
    profile=[(.003,.013),(.68*rad,.014),(.92*rad,.020),(rad,.027),(.93*rad,.037),(.77*rad,.049),(.53*rad,.057),(.29*rad,.060),(.10*rad,.058),(.002,.055)]
    rows=[]
    for i,(rr,zz) in enumerate(profile):
        row=[]
        for j in range(64):
            th=2*pi*j/64; twist=.75*(i/len(profile)); fold=.50+.50*cos(10*(th+twist))
            rr0=rr*(1-.125*fold*min(1,i/4))
            row.append((xx+rr0*cos(th),yy+rr0*sin(th),.013+(zz-.013)*stretch+.0022*fold))
        rows.append(row)
    surface('Pleated lotus bun',rows,bun,food)
peel=[]
for i in range(28):
    th=i/27*1.7*pi
    xx=.038+.018*cos(th);yy=.030+.018*sin(th);zz=.016+i*.00085
    peel.append([(xx+.004*cos(th),yy+.004*sin(th),zz-.006),(xx+.006*cos(th),yy+.006*sin(th),zz+.004),
                 (xx+.0048*cos(th),yy+.0048*sin(th),zz+.005),(xx+.0029*cos(th),yy+.0029*sin(th),zz-.005)])
surface('A curling sliver of mandarin peel',peel,orange,food)
pot.location.x=-.24;cup.location.x=.15;saucer.location.x=.40;food.location.x=.70
# Editable objects remain named and grouped. Exporter joins slots by root for bounded draw cost.
bpy.ops.wm.save_as_mainfile(filepath=str(Path('build/Tea-Service.blend').resolve()),compress=True)
for par in [pot,cup,saucer,food]:
    bpy.ops.object.select_all(action='DESELECT')
    children=list(par.children)
    for o in children: o.select_set(True)
    bpy.context.view_layer.objects.active=children[0]; bpy.ops.object.join()
    bpy.context.view_layer.objects.active.name=par.name+'Mesh'
bpy.ops.export_scene.gltf(filepath=str(Path('site/tea-service.glb').resolve()),export_format='GLB',export_yup=True,export_apply=True,export_texcoords=True,export_materials='EXPORT',export_cameras=False,export_lights=False)
