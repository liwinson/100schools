"""Local build for the Dream workshop. No HTTP requests, deployment or model calls.

Start with 'python run.py dish', then 'python run.py wheel --checks'.
For the full collection use 'python run.py all --draft --checks' in a fresh checkout.
The slow motion picture, private imports and archived campus are separate opt-ins.
"""
from pathlib import Path
import argparse,json,os,shlex,subprocess,sys,time
ROOT=Path(__file__).resolve().parent
B=ROOT/'build'
FAMILY=['Tide','Reeds','Lotus','Weave','Plum','Rain','Crane','Moon']
EXTRAS=['Spring','Tide:lift','Crane:lift','Tide:mark','Moon:reverse',*[x+':macro' for x in FAMILY]]
MOMENTS=['Ferry:moon','Ferry:ferry','Ferry:windows']
STEPS=['dish','wheel','lantern','service','inspector','table','all']
def go():
    p=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('target',choices=STEPS)
    p.add_argument('--checks',action='store_true',help='Check exported files and operate finished pages offline')
    p.add_argument('--threads',type=int,default=4,help='CPU threads per Blender task')
    p.add_argument('--draft',action='store_true',help='Fast, grainy preview plates only. Geometry is unchanged.')
    args=p.parse_args()
    if not __debug__:p.error('Remove -O and PYTHONOPTIMIZE so verification assertions run.')
    if args.threads<1:p.error('Choose a positive thread count.')
    B.mkdir(exist_ok=True)
    t=args.target
    def want(*names):return t=='all' or t in names
    if want('lantern','table') and any(B.glob('*/film.json')):
        p.error('An image sequence may depend on the current master files. Use a fresh build folder to protect your edit.')
    checks=args.checks
    log=[]
    def run(*argv):
        cmd=list(map(str,argv))
        print('\n>',shlex.join(cmd),flush=True)
        start=time.monotonic()
        subprocess.run(cmd,cwd=ROOT,check=True)
        log.append(dict(cmd=cmd[1:] if cmd[0]==sys.executable else cmd,seconds=round(time.monotonic()-start,2)))
    def py(file,*a):run(sys.executable,'-Bu',file+'.py',*a)
    def js(file,*a):run('node',file+'.mjs',*a)
    def blender(file,*a):
        run(os.getenv('BLENDER','blender'),'-b','--factory-startup','--disable-autoexec',
            '-t',args.threads,'--python-exit-code','1','--python',file+'.py','--',*a)
    def plates(views,master=False,wide=False):
        w,s=(448,5) if args.draft else ((1680,40) if wide else (1024,32) if master else (880,24))
        blender('photograph',*views,'--width',w,'--samples',s,*(['--master'] if master else []))
    def bundle(mode):
        js('stitch',mode)
        if checks:js('stitch',mode,'--test')
    if want('dish','table'):
        py('first')
        py('first','--lobes',6,'--segments',72,'--out','build/Six.glb')
        if t=='dish' and checks:js('validate','Spring.glb','Six.glb')
    if want('wheel','table','lantern','inspector'):py('screens')
    if want('wheel','table'):
        py('papers')
        js('throw','examples/Traveller.json','build/wheel/Traveller.glb','build/paper')
        if checks:
            js('check_throw')
            js('check_marks')
            js('verify_turn')
            files=['wheel/'+f.name for f in sorted((B/'wheel').glob('*.glb'))]
            js('validate',*files)
        bundle('wheel')
        if checks:py('check_wheel')
    if want('lantern','table'):
        py('lantern')
        if checks:
            js('validate','Ferry.glb')
            blender('test_ferry')
        plates(['Ferry:bridge'],master=True)
        plates(MOMENTS)
        py('prints')
        bundle('ferry')
        if checks:py('browser')
    if want('service','table','inspector'):
        py('brush')
        py('narrows')
        py('service')
        for tier in ['play','relay']:py('service','--edition',tier)
        py('service','--edition','master','Tide')
        if checks:
            js('validate')
            blender('intersections')
    if want('inspector'):
        run(os.getenv('CXX','c++'),'-std=c++17','-O3','-fPIC','-shared','raster.cpp','-o','build/raster.so')
        py('measure')
        py('depths')
        bundle('bench')
        if checks:py('check_bench')
    if want('table'):
        py('timber')
        plates(['kiln'],master=True,wide=True)
        plates(FAMILY,master=True)
        plates(EXTRAS)
        py('prints')
        bundle('table')
        if checks:
            py('check_table')
            py('check_table','--motion')
    if t=='all':
        py('anthology')
        if checks:py('check_book')
    total=sum(step['seconds'] for step in log)
    receipt=B/('run-'+t+'.json')
    receipt.write_text(json.dumps(dict(options=vars(args),total_seconds=round(total,2),commands=log),indent=2)+'\n')
    print('\nCompleted',t,'in',round(total,1),'seconds. Receipt → build/'+receipt.name)
if __name__=='__main__':go()
