"""Offline exterior sun/sky solve. Run in dream/studio after npm ci and subsetting the font."""
import json, re, functools, http.server, os, subprocess, threading, gzip, shutil
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
os.chdir(ROOT)
out=Path('build/sun')
out.mkdir(exist_ok=True,parents=True)
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
 def do_GET(self):
    if self.path=='/':
        self.send_response(200);self.send_header('Content-Type','text/html');self.end_headers()
        self.wfile.write(b'<!doctype html><body><script type="module" src="/courtyard.mjs"></script>');return
    if self.path=='/courtyard.mjs':
        self.send_response(200);self.send_header('Content-Type','text/javascript');self.end_headers()
        self.wfile.write((out/'courtyard.mjs').read_bytes());return
    super().do_GET()
 def do_POST(self):
    size=int(self.headers.get('content-length','0'))
    if self.path!=self.server.accept or not 16<size<220000000 or self.headers.get('Origin')!='http://127.0.0.1:'+str(self.server.server_port):
        return self.send_error(403)
    dest=out/'valley.dat' if self.path=='/geometry' else Path('site/views.webp' if self.path=='/views' else 'site/shore.webp')
    with dest.open('wb') as f:
        while size>0:
            b=self.rfile.read(min(1048576,size))
            if not b:raise OSError('Early end of stream')
            f.write(b);size-=len(b)
    self.send_response(204);self.end_headers()
def execute(*args,**kwargs):subprocess.run(list(map(str,args)),check=True,**kwargs)
def export(shore=False):
 execute('node_modules/.bin/esbuild','tools/windows.mjs' if shore=='windows' else 'tools/shore.mjs' if shore else 'tools/courtyard.mjs','--bundle','--format=esm','--outfile=build/sun/courtyard.mjs')
 with http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(ROOT/'site'))) as server:
    server.accept='/views' if shore=='windows' else '/strip' if shore else '/geometry'
    threading.Thread(target=server.serve_forever,daemon=True).start()
    try:
        with sync_playwright() as pw:
            cmd=os.getenv('DREAM_CHROME') or ('qa/browser/chromium' if Path('qa/browser/chromium').exists() else None)
            with pw.chromium.launch(executable_path=cmd,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage']) as browser:
                page=browser.new_page()
                page.on('pageerror',lambda err:print(err))
                page.goto('http://127.0.0.1:%d/'%server.server_port)
                page.wait_for_function("()=>!!document.body.dataset.state",timeout=150000)
                print(page.locator('body').inner_text(),flush=True)
                assert page.get_attribute('body','data-state')=='done'
    finally:server.shutdown()
def bake():
 lib=Path('qa/headers/usr/include')
 opts=['-I'+str(lib),'-l:libembree4.so.4'] if lib.exists() else ['-lembree4']
 execute('g++','-ffast-math','-O3','-march=native','-std=c++17','-fopenmp','tools/courtyard.cpp',*opts,'-o',out/'rays')
 n=int(os.getenv('SUN_SIZE','2048'))
 execute(out/'rays',out/'valley.dat',out/'tint.rgb',out/'lighting',n,os.getenv('RAYS','32'),env={**os.environ,'OMP_NUM_THREADS':os.getenv('THREADS','7')})
 # Nine bytes per station, XYZ here mean direct sun, sky access and lamplight.
 sundial=Path('campus/companions/sundial.js')
 head=sundial.read_text().split('export const siteLight=',1)[0]
 tiles=json.loads(head.split('export const tiles=')[1].strip().rstrip(';'))
 names=[key for key in re.findall(r'^    id: "([a-z0-9-]+)", name:',Path('campus/cast.js').read_text(),re.M) if key!='old-null']
 assert list(tiles)==names and len(names)==45
 raw=(out/'residents.rgb').read_bytes()
 assert len(raw)==9*len(names)
 probes={key:list(raw[i*9:i*9+9]) for i,key in enumerate(names)}
 suns=[a[3] for a in probes.values()]
 assert min(suns)<max(suns)
 print('Costume lighting',len(names),'stations | chest sunlight from',min(suns),'to',max(suns),'|',sum(v<128 for v in suns),'in shade')
 sundial.write_text(head+'export const siteLight='+json.dumps(probes,separators=(',',':'))+';\n')
 img=Image.frombytes('RGB',(n,n),(out/'tint.rgb').read_bytes())
 img.save('site/ridge-light.webp',quality=92,method=6)
 (Path('site')/'ridge-shade.bin').write_bytes(gzip.compress((out/'lighting').read_bytes(),compresslevel=8,mtime=0))
 print([(p.name,p.stat().st_size) for p in Path('site').glob('ridge-*')])
if __name__=='__main__':
 if not os.getenv('SHORE_ONLY') and not os.getenv('VIEWS_ONLY'):
    if not os.getenv('REUSE_COURT'):export()
    bake()
 if not os.getenv('VIEWS_ONLY'):export(True)
 export('windows')
