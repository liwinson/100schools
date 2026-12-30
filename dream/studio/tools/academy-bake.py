"""Offline light baker. Use pinned Three and Embree 4, then run python3 tools/academy-bake.py."""
from pathlib import Path
import json,os,subprocess,sys,time
from PIL import Image
base=Path('build/academy')
base.mkdir(exist_ok=True,parents=True)
exe=base/'rays'
lib=Path('qa/headers/usr/include')
opts=['-I'+str(lib),'-l:libembree4.so.4'] if lib.exists() else ['-lembree4']
if not exe.exists() or exe.stat().st_mtime<Path('tools/academy-light.cpp').stat().st_mtime:
 subprocess.run(['g++','-ffast-math','-O3','-march=native','-std=c++17','-fopenmp','tools/academy-light.cpp',*opts,'-o',str(exe)],check=True)
ids=sys.argv[1:]
subprocess.run(['node','tools/academy-export.mjs',*ids],check=True)
if not ids: ids=sorted(p.stem for p in base.glob('*.bin'))
level=os.getenv('RAYS','30')
for name in ids:
 inp=base/(name+'.bin');raw=base/(name+'.rgb')
 info=json.loads((base/(name+'.json')).read_text())
 fn='site/lantern-'+name+'.webp'
 start=time.time()
 subprocess.run([str(exe),str(inp),str(raw),level],env={**os.environ,'OMP_NUM_THREADS':os.getenv('THREADS','6')},check=True)
 img=Image.frombytes('RGB',(info['w'],info['h']),raw.read_bytes())
 img.save(fn,quality=94,method=5)
 print(name,Path(fn).stat().st_size,'bytes',round(time.time()-start,2),'seconds',flush=True)
