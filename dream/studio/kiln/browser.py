"""Browser check of local files in a fresh context. No server, network or logins."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse
import json,os,sys
B=Path(__file__).resolve().parent/'build'
D=B/'browser'
D.mkdir(exist_ok=True)
motion="reduce"
def capture(p,name):
    p.evaluate("document.fonts.ready.then(()=>true)")
    p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))')
    p.screenshot(path=D/(name+'.png'),animations='disabled',full_page=True)
    dims=p.evaluate('''()=>[document.documentElement.scrollWidth,innerWidth,document.body.scrollHeight,innerHeight]''')
    print('view',name,dims,flush=True)
    assert dims[0]<=dims[1]+1, (name,dims)
def start(browser,name,w=1440,h=914,touch=False,flat=False,anim=False):
    page=browser.new_page(viewport=dict(width=w,height=h),device_scale_factor=1,has_touch=touch,
                          reduced_motion='no-preference' if anim else motion)
    page.set_default_timeout(25000)
    errors=[];outside=[]
    def log(e):
        print(str(e)[:400],flush=True);errors.append(str(e)[:400])
    page.on("pageerror",log)
    page.on("console",lambda msg:print('console',msg.type,msg.text[:240],flush=True) if msg.type in ('error','warning') else None)
    def route(r):
        if urlparse(r.request.url).scheme in ('http','https','ws','wss'):
            outside.append(urlparse(r.request.url).hostname);r.abort()
        else:r.continue_()
    page.route("**/*",route)
    page.context.set_offline(True)
    if flat:page.add_init_script('''const orig=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...args){return t.startsWith('webgl')?null:orig.call(this,t,...args)}''')
    page.goto((B/(name+'.html')).as_uri(),wait_until="domcontentloaded")
    kind=page.wait_for_function('document.documentElement.dataset.ready',timeout=60000).json_value()
    print(name,kind,flush=True)
    assert kind==('menu' if name=='Crossing' else 'still' if flat else 'webgl'), kind
    # A collision between a button name and an SVG symbol can silently
    # intercept getElementById while the keyboard shortcut still works.
    assert page.evaluate("()=>{const ids=[...document.querySelectorAll('[id]')].map(e=>e.id);return ids.length===new Set(ids).size}"),name
    return page,errors,outside
def finish(p,errors,outside):
    assert not errors,errors
    assert not outside,outside
    p.close()
def probe(p):
    return p.evaluate('window.probe()')
def move(p,selector,dx,dy,u=.5,v=.5):
    rect=p.locator(selector).bounding_box()
    x,y=rect['x']+rect['width']*u,rect['y']+rect['height']*v
    p.mouse.move(x,y);p.mouse.down()
    p.mouse.move(x+dx,y+dy,steps=5);p.mouse.up()
def ferry(b):
    p,e,o=start(b,'Ferry-test')
    capture(p,'ferry')
    out=[probe(p)]
    assert out[-1]['triangles']==22958,out[-1]
    for i,scene in enumerate(['bridge','moon','boat','home']):
        p.click('[data-n="%s"]'%i)
        p.wait_for_function('()=>Math.abs(probe().yaw-probe().target)<0.001')
        if i:capture(p,'ferry-'+scene)
        out.append(probe(p))
        assert out[-1]['dock']==i
    p.click('#light');p.keyboard.press('h')
    p.wait_for_function('()=>probe().fold===1&&probe().warm===0')
    capture(p,'ferry-folded')
    p.click('#scrollOpen');capture(p,'ferry-scroll')
    rect=p.locator('#art').bounding_box()
    p.mouse.click(rect['x']+.885*rect['width'],rect['y']+.71*rect['height'])
    assert probe(p)['dock']==2
    p.keyboard.press('r')
    p.wait_for_function('()=>probe().fold===0&&probe().warm===1')
    yaw=probe(p)['yaw'];move(p,'#stage3',-92,63);p.click('#more')
    p.wait_for_function('()=>probe().zoom>1.03')
    assert abs(probe(p)['yaw']-yaw)>.13
    p.keyboard.press('h');p.keyboard.press('l')
    p.click('button[data-open=about]');p.click('#quiet');p.keyboard.press('Escape')
    p.keyboard.press('l');p.click('#spin')
    p.wait_for_function('()=>probe().spin>.005 && probe().running')
    p.click('#spin');out.append(probe(p))
    finish(p,e,o)
    p,e,o=start(b,'Ferry',390,844,True)
    p.tap('[data-n="1"]');capture(p,'ferry-mobile')
    p.tap('#fold');p.tap('#light');p.tap('[data-n="3"]')
    for w,h in [(320,678),(768,1024),(844,390),(1280,720)]:
        p.set_viewport_size(dict(width=w,height=h));capture(p,'ferry-%d'%w)
    finish(p,e,o)
    p,e,o=start(b,'Ferry',1150,802,flat=True)
    src=p.locator('#still').get_attribute('src');p.click('[data-n="3"]')
    assert p.locator('#still').get_attribute('src')!=src
    capture(p,'ferry-fallback');finish(p,e,o)
    return out
def engine(play):
    return play.chromium.launch(executable_path=os.getenv('DREAM_CHROME') or None,headless=True,
        args=['--no-sandbox','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--use-gl=angle',
              '--use-angle=swiftshader','--disable-dev-shm-usage'])
def run(name,fn):
    with sync_playwright() as pw:
        b=engine(pw)
        data=dict(engine=b.version,trial=name,result=fn(b),network_requests=0,errors=0)
        b.close()
    (D/(name+'.json')).write_text(json.dumps(data,indent=2)+'\n')
    print('PASS',name)
if __name__=='__main__':run('ferry',ferry)
