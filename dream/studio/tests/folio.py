"""Real canvas with simulated Quest controllers. No network beyond localhost."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,base64,re,subprocess,os,threading,functools
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
root=Path(__file__).resolve().parents[1]
os.chdir(root)
out=root/'build/folio';out.mkdir(parents=True,exist_ok=True)
kiln=root/'kiln/edition.json'
define='--define:__KILN_PAGES__='+(kiln.read_text().strip())
subprocess.run(['node_modules/.bin/esbuild','tests/folio.mjs','--bundle',define,'--global-name=folio','--outfile=build/folio/test.js'],check=True)
script=(out/'test.js').read_bytes()
index=re.sub(r'<script type="module".*?</script>',r'<script src="/test.js"></script>',Path('site/index.html').read_text()).encode()
registry=json.loads(Path('site/registry.json').read_text())
essays=registry['essays']
archives=registry['archives']
volume=json.dumps(dict(url=archives['list'][2]['url'],lines=['Line '+str(i+1) for i in range(22497)])).encode()
article=json.dumps(dict(url=essays['list'][0]['url'],lines=['A public reading.','茶、山、月。','Bring a book to the window.','A new leaf on the desk.','Pages remain in the room.','Another line','page twelve','the last line.'])).encode()
class Test(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def do_GET(self):
    if self.path=='/':data,mime=index,'text/html'
    elif self.path=='/test.js':data,mime=script,'text/javascript'
    elif self.path=='/library-api/essays':data,mime=json.dumps(essays).encode(),'application/json'
    elif self.path=='/library-api/read/essays/1/0/original':data,mime=article,'application/json'
    elif self.path=='/library-api/journal':data,mime=json.dumps(dict(url='https://tea.hundredschools.org/recaps',lines=['Public journal fixture','A pair of tea cups.'])).encode(),'application/json'
    elif self.path=='/library-api/archives':data,mime=json.dumps(archives).encode(),'application/json'
    elif self.path=='/library-api/read/archives/1/2/original':data,mime=volume,'application/json'
    else:return super().do_GET()
    self.send_response(200);self.send_header('Content-Type',mime);self.end_headers();self.wfile.write(data)
with ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Test,directory=str(root/'site'))) as http:
 threading.Thread(target=http.serve_forever,daemon=True).start()
 with sync_playwright() as pw:
    with pw.chromium.launch(executable_path=os.environ.get('DREAM_CHROME'),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']) as b:
        page=b.new_page()
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.route('**/*',lambda r:r.continue_() if r.request.url.startswith(('http://127.0.0.1:','data:','blob:')) else r.abort())
        page.goto('http://127.0.0.1:%d/'%http.server_port)
        results=page.evaluate('folio.setup()')
        assert not errors,errors
        for name,data in results.items():(out/(name+'.jpg')).write_bytes(base64.b64decode(data.split(',',1)[1]))
        print("PASS Quest folio: sky control, controller rays, modal isolation, map, paged reader, trial, voice switch, colours, system keyboard, guest expiry and member isolation",len(results),'frames')

        result=page.evaluate('folio.review()')
        print("Rendered thresholds",result,flush=True)
        assert not result['failures'] and not errors,(result,errors)
