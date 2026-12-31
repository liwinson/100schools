"""Print private notebook. Never contain credentials or a platform expiring download URL."""
from pathlib import Path
from hashlib import sha256
import json,textwrap,ast
import argparse,zipfile
p=argparse.ArgumentParser(description=__doc__)
p.add_argument('package',type=Path)
p.add_argument('--out',type=Path,required=True)
args=p.parse_args()
r=args.out
r.mkdir(parents=True,exist_ok=True)
h=sha256(args.package.read_bytes()).hexdigest()
with zipfile.ZipFile(args.package) as z:
    for f in ('run.sh','shoot.py','prepare.sh','finish.py','render_policy.py'):
        src=Path(__file__).resolve().parent
        if f=='render_policy.py':src=src.parent
        if z.read(f)!=(src/f).read_bytes():raise ValueError(f+' differs from this guarded runner')
    if any(Path(n).name=='approval.json' for n in z.namelist()):raise ValueError("Remove approval records")
    batch=sha256(z.read('CHECKSUMS.txt')).hexdigest()
note=f"""HUNDRED SCHOOLS   /   DREAM     ·     GEMINI IN COLAB
Status   PENDING   ·   Instructions only. No new render has been requested.
Reference job   The Last Crossing, seven shots, 1,164 frames, 24 fps, 48.5 seconds, 1920 × 1080
Expected output   The-Last-Crossing.mp4, stereo sound, report.json, proof and timing logs
Input   {args.package.name}
ZIP SHA-256   {h}
Job manifest SHA-256   {batch}

Please read the notebook source and describe this job before running anything. The existing film is already final. Do not rerender it for practice. Help me determine whether existing footage is sufficient. Before I choose, list purpose, proposed files, destinations, estimated GPU time, setup and transfer time, available units and cost. If the rate is unknown please say so. Wait for me to authorize a named job, budget, route and stage. Leave every switch off. No Run all, automatic uploads, new paid services or Drive mount.

Only after I approve Colab, work with me inside a GPU runtime. Check the meter and record the opening units. I will choose the approved ZIP myself. Use only the checksum-matching files. Show the device and approved proof. Stop on CPU rendering fallback, driver failure, missing texture, damaged file, risk of exceeding my limit or an unapproved change. A proof alone does not authorize production. For proof only, download the proof, release the runtime and wait. If I approved the entire job, inspect the proof before proceeding, record actual times, check duration, download the movie, logs and report, compare hashes and confirm that the runtime has ended. Never assume compute is free.
"""
(r/'Gemini-handoff.txt').write_text(note)
cells=[]
def cell(t,s):
    src=textwrap.dedent(s).strip()+'\n'
    d={'cell_type':t,'metadata':{},'source':src.splitlines(keepends=True)}
    if t=='code':
        ast.parse(src);d.update(execution_count=None,outputs=[])
    cells.append(d)
def words(s):cell('markdown',s)
def code(s):cell('code',s)
words("""# The Last Crossing · Dream Kiln
**Stopped by default.** The reference film is finished. This file is for a future, explicitly authorized job. A request for a handoff is not permission to render.

Use **Gemini-handoff.txt** as the prompt for Gemini in Colab. Review the project and expected cost with Winson before connecting, uploading, renting or rendering. Sign off the job, compute limit and approved stages first. Skip Run all. GPU availability and compute-unit cost vary. Never use CPU as a fallback.

Only after approval, select **Runtime → Change runtime type → GPU**. Keep the session private. There is no Drive mount. Download your work before disconnecting.""")
code("""
# Winson controls these switches. Keep them closed in every shared copy.
authorized_session=False
decision_reference=""
unit_limit=""
if not (authorized_session is True and decision_reference.strip() and unit_limit.strip()):
    raise RuntimeError("Paused for Winson's decision on this exact Colab job and budget.")
from google.colab import files
import os, subprocess as sp, hashlib, pathlib, time, json, shutil, zipfile, tempfile
from pathlib import Path
from IPython.display import Image as Picture, display
root=Path(tempfile.mkdtemp(prefix='ferry-',dir='/content'))
print('Live project', root)
def run(*cmd,env=None):
    sp.run(cmd,cwd=root,env=env or os.environ.copy(),check=True)
run('nvidia-smi','--query-gpu=name,driver_version,memory.total','--format=csv')
print('Free disk GiB',shutil.disk_usage(root).free // (1024**3))
assert shutil.disk_usage(root).free > 9 * 1024**3
""")
words("""## Bring the project aboard

Choose the small GPU project ZIP from Extras. The large editable project kit is a different file. Only the project you select is uploaded to this virtual machine. If the checksum differs the notebook stops.""")
code("""
os.chdir(root)
inputs=files.upload()
assert len(inputs)==1
z,data=next(iter(inputs.items()))
assert hashlib.sha256(data).hexdigest()=='HASH','Check the project ZIP version'
with zipfile.ZipFile(z) as a:
    assert all(not Path(i).is_absolute() and '..' not in Path(i).parts for i in a.namelist())
    a.extractall()
run('sha256sum','-c','CHECKSUMS.txt')
job=hashlib.sha256((root/'CHECKSUMS.txt').read_bytes()).hexdigest()
if job!='BATCH_DIGEST':raise ValueError('Different batch')
os.environ['DREAM_GPU_ROUTE']='colab'
def permit(scope):
    if not authorized_session or not decision_reference.strip() or not unit_limit.strip():
        raise RuntimeError('Approval missing')
    (root/'approval.json').write_text(json.dumps(dict(approved=True,scope=scope,job=job,route='colab',
        decision=decision_reference,limit=unit_limit)))
print('Approved input fingerprint',job)
print((root/'run.sh').read_text())
""".replace('HASH',h).replace('BATCH_DIGEST',batch))
words("""## Prepare Blender

Use Blender 4.3.2 on x86-64 Linux. Download it from Blender's official release directory, verify its published checksum, and install the small Python dependencies in this temporary folder. This cell does not launch a render. If the GPU and driver combination cannot run this version, stop before spending more units.""")
code("""
import urllib.request, platform
assert platform.machine()=='x86_64'
base='https://download.blender.org/release/Blender4.3/'
name='blender-4.3.2-linux-x64.tar.xz'
manifest=urllib.request.urlopen(base+'blender-4.3.2.sha256', timeout=35).read().decode()
expected=next(x.split()[0] for x in manifest.splitlines() if x.split()[-1].lstrip('*')==name)
assert expected=="4da1c956673c0485e63054e563ee69198cc8f80d8157dd7592dffc8a6a5592e6", 'The published checksum changed. Stop and verify the Blender release.'
run('curl','-fsSL','--retry','2',base+name,'-o',name)
with open(name,'rb') as f:
    assert hashlib.file_digest(f,'sha256').hexdigest()==expected
run('tar','-xf',name)
os.environ['BLENDER']=str(root/'blender-4.3.2-linux-x64/blender')
run(os.environ['BLENDER'],'--version')
if not shutil.which('ffmpeg') or not shutil.which('ffprobe'):
    run('apt-get','-qq','update')
    run('apt-get','-qq','install','-y','ffmpeg')
run('python3','-m','pip','install','-q','--target',str(root/'python'),'numpy>=1.26,<3','pillow>=10','fonttools>=4','OpenEXR>=3.3,<4')
""")
words("""## See frame 90

Leave the proof switch off unless this job has proof approval. A proof-only session ends after the proof download. The proof includes device warm-up and can be slower than later frames. Look for amber light, clean type and a painted lantern. A magenta texture, lost highlight or missing device is a reason to stop. The film uses GPU Cycles and a separate CPU finishing pass. Check the printed device, frame time and compute-unit meter.""")
code("""
make_proof=False
if make_proof is not True:raise RuntimeError('Proof paused for explicit approval.')
permit('proof')
t=time.time()
try:
    run('bash','run.sh','proof')
finally:
    if (root/'proof.log').exists():print((root/'proof.log').read_text()[-1100:])
print((root/'output/proof.jsonl').read_text(), 'Elapsed',round(time.time()-t,2),'seconds')
display(Picture(filename=str(root/'lamp.jpg')))
files.download(str(root/'lamp.jpg'))
print('Proof only? Download the proof, note remaining units, disconnect and delete the runtime now.')
""")
words("""## Optional • 1,164 frames

**This step consumes compute.** Only after you decide to proceed, set `make_movie` to True. Check time and units. There is no guarantee the runtime will last for the entire job. Keep the tab available, operate interactively and disconnect when finished. A runtime reset clears files. Do not restart a failed job automatically. Preserve logs and obtain a fresh decision before any further run.""")
code("""
make_movie=False
if make_movie is True:
    if not (root/'proof.ok').is_file():raise RuntimeError("No proof to inspect.")
    permit('full')
    started=time.time()
    try:
        run('bash','run.sh','full')
    finally:
        for name in ['grade.log','render.log']:
            if (root/name).exists():print((root/name).read_text()[-480:])
    print('Elapsed',round(time.time()-started,2),'seconds')
else:
    print('Paused before the full movie. Change make_movie only after inspecting the proof.')
""")
words("""## Save your film

Check duration, frames and checksum before disconnecting. The MP4, report and timing log download separately. Allow those downloads if your browser asks. Open the downloaded movie once. Then choose **Runtime → Disconnect and delete runtime** to release the GPU.""")
code("""
v=root/'movie/The-Last-Crossing.mp4'
receipt=root/'report.json'
if v.is_file() and receipt.is_file():
    d=json.loads(receipt.read_text())
    assert d['frames']==1164 and hashlib.sha256(v.read_bytes()).hexdigest()==d['sha256']
    print(d['byShot'], d['streams'])
    files.download(str(v))
    files.download(str(receipt))
    files.download(str(root/'output/timing.jsonl'))
    print("Confirm the downloaded checksum and note ending units. Disconnect and delete the runtime.")
else:
    print('No completed film. Check render.log and grade.log.')
""")
doc=dict(nbformat=4,nbformat_minor=4,metadata=dict(kernelspec=dict(display_name='Python 3',name='python3',language='python'),colab=dict(name='The Last Crossing.ipynb')),cells=cells)
path=r/'The Last Crossing.ipynb'
path.write_text(json.dumps(doc,indent=1,ensure_ascii=False)+'\n')
print(path,len(cells),path.stat().st_size)
