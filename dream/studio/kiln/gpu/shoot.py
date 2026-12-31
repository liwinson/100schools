"""GPU-only Cycles film runner, called by Blender in background mode."""
import sys,os,time,json,hashlib
from pathlib import Path
from time import perf_counter as clock
import bpy
R=Path(__file__).resolve().parent
sys.path.insert(0,str(R))
import crossing as c
from render_policy import gpu_permission
start=clock()
dest=Path(os.environ.get('REEL',str(R/'output')));dest.mkdir(parents=True,exist_ok=True)
mode=sys.argv[sys.argv.index('--')+1:]
if mode not in (['proof'],['full']):raise SystemExit('Use proof or full')
gpu_permission(R,mode[0])
proof=mode==['proof']
tick=open(dest/('proof.jsonl' if proof else 'timing.jsonl'),'a',buffering=1)
def event(**kw):
    kw.update(elapsed=round(clock()-start,4),epoch=time.time())
    tick.write(json.dumps(kw)+'\n')
    if 'frame' not in kw or kw['frame']%24==0 or proof: print('REEL',kw,flush=True)
manifest=json.loads((R/'film.json').read_text())
for n,h in manifest['files'].items():
    assert hashlib.sha256((R/n).read_bytes()).hexdigest()==h,n
assert manifest['samples']==12 and manifest['width']==1920
def gpu():
    p=bpy.context.preferences.addons['cycles'].preferences
    for api in ('OPTIX','CUDA'):
        try:
            p.compute_device_type=api
            p.refresh_devices()
            active=[]
            for d in p.devices:
                d.use=d.type==api
                if d.use:active.append(d.name)
            if active:return api,active
        except Exception as e:print(e,flush=True)
    raise RuntimeError('No supported NVIDIA Cycles GPU. CPU fallback forbidden.')
api,devices=gpu()
event(blender=bpy.app.version_string,api=api,devices=devices,parameters=manifest)
def setup(n):
    scene=c.composition(n,1920,12,multilayer=False)
    if gpu()!=(api,devices):raise RuntimeError('GPU selection changed')
    scene.cycles.device='GPU'
    scene.view_layers[0].cycles.denoising_store_passes=False
    scene.cycles.use_denoising=True
    try:
        scene.cycles.denoiser='OPENIMAGEDENOISE'
        scene.cycles.denoising_input_passes='RGB_ALBEDO_NORMAL'
        scene.cycles.denoising_use_gpu=True
    except Exception:scene.cycles.denoiser='OPTIX'
    fmt=scene.render.image_settings
    fmt.file_format='OPEN_EXR';fmt.color_mode='RGB';fmt.color_depth='16';fmt.exr_codec='NONE'
    scene.render.use_persistent_data=True
    if scene.cycles.device!='GPU' or scene.cycles.samples!=12:raise RuntimeError('GPU preflight failed')
    missing=[im.name for im in bpy.data.images if im.source=='FILE' and not im.packed_file and not os.path.isfile(bpy.path.abspath(im.filepath)) and im.name!='Render Result' and im.users>0]
    assert not missing,missing
    event(shot=n,denoiser=scene.cycles.denoiser,gpu_denoise=getattr(scene.cycles,'denoising_use_gpu',None),engine=scene.render.engine,device=scene.cycles.device)
    return scene
group=-1;count=0
for f in ([90] if proof else range(c.CUT[-1])):
    stem='proof' if proof else 'shot-%04d'%f
    target=dest/(stem+'.exr')
    if target.exists() or (dest/(stem+'.png')).exists():raise RuntimeError('Use a fresh job directory')
    n=next(i for i,j in enumerate(c.CUT[1:]) if f<j)
    if n!=group:scene=setup(n);group=n
    if not proof:
        deadline=clock()+90
        while len(list(dest.glob('shot-*.exr')))>=64:
            if clock()>deadline or (dest/'develop-error').exists():raise RuntimeError('Postprocessing stopped')
            time.sleep(.15)
    t=clock()
    c.stage(scene,n,f)
    if proof:bpy.ops.wm.save_as_mainfile(filepath=str(R/'Lamp-proof.blend'),copy=True,compress=True)
    whole=dest/(stem+'-writing.exr')
    scene.render.filepath=str(whole)
    t1=clock()
    bpy.ops.render.render(write_still=True)
    assert whole.exists() and whole.stat().st_size>9_000_000
    whole.replace(target)
    count+=1
    event(frame=f,shot_index=n,paint_seconds=round(clock()-t1,4),total_seconds=round(clock()-t,4))
event(done=True,frames=count)
