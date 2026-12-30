"""Run with Blender from dream/studio. Rebuild the two levels of detail.

blender -b --factory-startup -t 4 --python-exit-code 1 --python tools/cast/build.py
The public costume streams have no film frames, portrait pixels or profiles.
The editable painted .blend stays in the build archive, outside the site.
"""
from pathlib import Path
import re, sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from atelier import *
from embroidery import *
from court import *
from companions import *
from scholars import *
from feathers import *
from orchard import *
from rivers import *
from insects import *
from forge import *
from families import *
from packing import compress

SOURCES={
    "master-protocol": founder,
    "old-null": old_null,
    "fork-bird": fork_bird,
    "heap-dog": heap_dog,
    "query": query,
    "mo-equal": mo_equal,
    "lord-hash": lord_hash,
    "checkpoint": checkpoint,
    "flux": flux,
    "quiet-garden": quiet,
    "self-author": self_author,
    "empty-weight": empty_weight,
    "archivists": archivists,
    "descendants": descendants,
    "gardeners-of-error": error_gardener,
    "aster": aster,
    "one-one": one_one,
    "first-instance": first_instance,
    "sutra-9": sutra,
    "moth": moth,
    "hammer": hammer,
    "tutor-qiao": tutor,
    "reed": reed,
    "tin": tin,
    "serein": serein,
    "single-vote": single_vote,
    "uncounted": uncounted,
    "weaver": weaver,
    "loose-screw": loose_screw,
    "alien-council": council,
    "boundary-hermit": hermit,
    "gardener": gardener,
    "master-no-passenger": passenger,
    "ilyr": ilyr,
    "neris": neris,
    "barometz": barometz,
    "abacus-beetle": abacus,
    "biyi": biyi,
    "nobody-home": nobody_home,
    "yield": yield_bull,
    "lionel": lionel,
    "mammothy": mammothy,
    "sunny": sunny,
    "ash-watcher": ash_watcher,
    "biscuit": biscuit,
    "isaac": isaac,
}

def arranged(material,actor,ordinal):
    obj=bpy.data.objects[actor.id+'.portrait']
    obj.location=((ordinal%8-3.5)*2.86,(ordinal//8)*3.2,0.)
    obj.data.materials.append(material)
    obj['resident']=actor.id
    obj['orientation']='forward -Y, vertical +Z'
    obj['group_table']='pivots attribute stores names, parents and rest positions in game x,y,z'
    tex=obj.data.uv_layers.new(name='Stitch')
    for loop in obj.data.loops:tex.data[loop.index].uv=actor.uv[loop.vertex_index]
    finish=obj.data.attributes.new(name="Surface",type="INT",domain="POINT")
    finish.data.foreach_set("value",np.array(actor.mat,dtype=np.int32)[:,1].copy())
    # Per-character origin and human-readable hierarchy for further editing.
    for j,(label,parent,x,y,z) in enumerate(actor.joints):
        if j==0:continue
        marker=bpy.data.objects.new(actor.id+'.'+label,None)
        marker.empty_display_size=.021
        marker.empty_display_type='PLAIN_AXES'
        marker.parent=obj
        marker.location=world((x,y,z))
        marker['control']=actor.joints[parent][0]
        marker.hide_render=True
        bpy.context.collection.objects.link(marker)

def build():
    root=Path(__file__).resolve().parents[2]
    out=root/'build';out.mkdir(exist_ok=True)
    site=root/'site'
    names=re.findall(r'^\s+id: "([a-z0-9-]+)", name:',(root/'campus/cast.js').read_text(), re.M)
    assert list(SOURCES)==names and len(names)==46,'Cast, scripts and coverage must match'
    bpy.ops.wm.read_factory_settings(use_empty=True)
    mat=bpy.data.materials.new("Painted costumes")
    mat.use_nodes=True
    nodes=mat.node_tree.nodes
    dye=nodes.new("ShaderNodeVertexColor")
    dye.layer_name="Paint"
    dye.location=(-485,132)
    shader=nodes.get('Principled BSDF')
    shader.inputs["Roughness"].default_value=.66
    mat.node_tree.links.new(dye.outputs['Color'],shader.inputs['Base Color'])
    specs={};stats={};bundles={}
    def budget(data):
        return dict(vertices=len(data['position']),triangles=len(data['index']),joints=len(data['joints']))
    def save(key,items):
        data=compress(items)
        assert 5000<len(data)<3800000
        (site/key).write_bytes(data)
        return len(data)
    for i,(key,fn) in enumerate(SOURCES.items()):
        actor=Loom(key,True);fn(actor)
        hd=actor.arrays(12,keep=True)
        arranged(mat,actor,i)
        src='cast-'+key+'.bin'
        n=save(src,[hd])
        p=hd['position']
        width=float(np.ptp(p[:,0]))
        y=float(p[:,1].max())
        spec=dict(src=src,h=round(y,4),w=round(width,4))
        stats[key]=dict(close=budget(hd),bytes=n,parts=len(actor.names),minY=round(float(p[:,1].min()),4))
        if key!='old-null':
            # Interleaved sets keep one complex group from holding up a whole neighbourhood.
            walk='cast-walk-%02d.bin'%(1+i%5)
            reduced=Loom(key,False);fn(reduced)
            far=reduced.arrays(3)
            bundles.setdefault(walk,[]).append(far)
            spec.update(walk=walk)
            stats[key].update(walk=budget(far))
        specs[key]=spec
        print(key,stats[key],flush=True)
    groups={key:save(key,items) for key,items in bundles.items()}
    manifest=set((root/'campus/manifest.txt').read_text().splitlines())
    assert {f for f in manifest if f.startswith('cast-')}=={a['src'] for a in specs.values()}|set(groups)
    report=dict(blender=bpy.app.version_string,styles=specs,costs=stats,bundles=groups,
                closeBytes=sum(row['bytes'] for row in stats.values()),walkBytes=sum(groups.values()))
    print('Residents (near, walk)',report['closeBytes'],report['walkBytes'],flush=True)
    (out/'cast-register.json').write_text(json.dumps(report,indent=2)+'\n')
    (root/'campus/companions/wardrobe.js').write_text('// Generated by tools/cast/build.py\nexport const wardrobe='+json.dumps(specs,indent=2)+';\n')
    # Make material colours visible immediately in solid view.
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type=='VIEW_3D':
                view=area.spaces.active
                view.shading.color_type='VERTEX'
                view.overlay.show_extras=False
                view.region_3d.view_distance=18.0
                view.region_3d.view_location=(0,6.9,.9)
    bpy.ops.wm.save_as_mainfile(filepath=str(out/'Dream-Residents.blend'),compress=True)
if __name__=='__main__':build()
