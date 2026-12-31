"""Single still from The Last Crossing. For motion use gpu/pack.py."""
from pathlib import Path
import sys,os,subprocess,json,time,hashlib,argparse
from render_policy import cpu_window,still
ROOT=Path(__file__).resolve().parent
B=ROOT/'build'
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def run():
    ap=argparse.ArgumentParser()
    ap.add_argument('--width',type=int,default=1920)
    ap.add_argument('--samples',type=int,default=12)
    ap.add_argument('--threads',type=int,default=6)
    ap.add_argument('--first',type=int,default=0)
    ap.add_argument('--stop',type=int,help='Exclusive frame limit. Defaults to one proof frame.')
    ap.add_argument('--size',type=int,default=6)
    ap.add_argument('--out',default='negative')
    ap.add_argument('--keep-exr',action='store_true')
    ap.add_argument('--raw',action='store_true')
    args=ap.parse_args()
    if args.stop is None:args.stop=args.first+1
    try:cpu_window(1164,24,args.first,args.stop)
    except ValueError as e:ap.error(str(e))
    if not 0<args.size<=16:ap.error('Invalid group size.')
    try:still(B,args.first,args.width,args.samples)
    except ValueError as e:ap.error(str(e))
    from PIL import Image
    from develop import Develop,render
    folder=B/args.out;folder.mkdir(parents=True,exist_ok=True)
    log=folder/'camera.log'
    manifest=folder/'film.json'
    settings=dict(samples=args.samples,width=args.width,files={
       n:sha(ROOT/n) for n in ['crossing.py','develop.py','build/kiln.blend','build/Ferry.blend']})
    if manifest.exists():
        assert json.loads(manifest.read_text())==settings,'Settings or master changed. Choose a fresh --out folder.'
    else:manifest.write_text(json.dumps(settings,indent=2)+'\n')
    def checked(path):
        with Image.open(path) as pic:
            assert pic.size==(args.width,args.width*9//16) and pic.mode=='RGB'
            pic.verify()
    t0=time.monotonic()
    dev=Develop(args.threads)
    for start in range(args.first,args.stop,args.size):
        stop=min(start+args.size,args.stop)
        files=[folder/('shot-%04d.png'%j) for j in range(start,stop)]
        t=time.monotonic()
        if not all(file.exists() or file.with_suffix('.exr').exists() for file in files):
            cmd=[os.getenv('BLENDER','blender'),'-b','--factory-startup','--disable-autoexec','-t',str(args.threads),
                 '--python-exit-code','1','--python',str(ROOT/'crossing.py'),'--','--first',str(start),'--stop',str(stop),
                 '--width',str(args.width),'--out',args.out,'--threads',str(args.threads),'--samples',str(args.samples)]
            with log.open('a')as fh:
                subprocess.run(cmd,check=True,cwd=ROOT,stdout=fh,stderr=subprocess.STDOUT)
        for png in files:
            if png.exists():checked(png);continue
            exr=png.with_suffix('.exr')
            tmp=png.with_name(png.stem+'-in-progress.png')
            render(dev,exr,tmp,proof=args.raw)
            checked(tmp);tmp.replace(png)
            # Only delete this runner's generated intermediate after checking the RGB frame.
            if not args.keep_exr:exr.unlink()
        stopclock=time.monotonic()
        print('COMPLETE',start,stop-1,'seconds/frame',round((stopclock-t)/len(files),2),
              'total',round(stopclock-t0),'seconds',flush=True)
    dev.close()
if __name__=='__main__':run()
