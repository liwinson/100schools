"""Public-edition regression. Never log into a meeting or write a message."""
import json, os, sys, contextlib, hashlib
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
from browser import ROOT,serve
out=ROOT/'build/kiln-tests';out.mkdir(parents=True,exist_ok=True)

def exercise(b,url,mobile=False):
    kind='phone' if mobile else 'desk'
    c=b.new_context(viewport={'width':393,'height':850} if mobile else {'width':1440,'height':900},
                    reduced_motion='reduce',has_touch=mobile,is_mobile=mobile)
    p=c.new_page();p.set_default_timeout(75000)
    if os.getenv('DREAM_TEST_DPR'):
        p.add_init_script("Object.defineProperty(window,'devicePixelRatio',{value:%f})"%float(os.environ['DREAM_TEST_DPR']))
    errors=[];asked=[];hits=[];denied=[True]
    def intercept(r):
        asked.append((r.request.method,r.request.url.split('/chat-api/')[-1]))
        if r.request.url.endswith('/rooms'):
            return r.fulfill(json={'closedHall':denied[0],'rooms':[{'id':'patio','phase':'open','scope':'public','title':'The Patio'}]})
        return r.abort()
    p.on('request',lambda r:hits.append(r.url) if '/kiln-' in r.url else None)
    p.on('pageerror',lambda e:(errors.append(str(e)),print('Error',str(e)[:180],flush=True)))
    p.on('console',lambda m:print(m.type,m.text[:200]) if m.type=='error' else None)
    p.route('**/chat-api/**',intercept)
    p.route('**/cdn-cgi/**',lambda r:r.abort())
    p.route('https://static.cloudflareinsights.com/**',lambda r:r.abort())
    def load():
        p.goto(url,wait_until='domcontentloaded',timeout=150000)
        p.wait_for_function("()=>document.body.dataset.ready==='yes'&&!document.querySelector('.dream-opening')",timeout=150000)
        assert p.get_attribute('body','data-studio')=='ready'
    def steady():
        p.wait_for_function("()=>{const d=document.body.dataset;return d.submitted&&JSON.stringify(JSON.parse(d.submitted).pose)===d.pose}")
        p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')
    def pic(title):
        p.screenshot(path=str(out/(kind+'-'+title+'.jpg')),quality=91)
        print(kind,title,len(hits),p.inner_text('#status')[:86],flush=True)
    def body():
        return p.get_attribute('body','data-pose')
    def tap_book():
        import math
        box=p.locator('#view').bounding_box()
        position=json.loads(body())
        pitch=-.14
        x=-.119-position['x']
        y=.452-position['eye'];z=1.934-position['z']
        d=-z*math.cos(pitch)+y*math.sin(pitch)
        scale=.5*box['height']/math.tan(math.radians(34))/d
        p.mouse.click(box['x']+.5*box['width']+x*scale,
                      box['y']+.5*box['height']-(z*math.sin(pitch)+y*math.cos(pitch))*scale)
    def seat(n):
        p.select_option('#seat-choice',str(n));steady()
        assert json.loads(body())['seat']==n
    def cover():
        f=p.frame_locator('#kiln-page iframe')
        f.locator('#begin').wait_for()
        return f
    def book(f):
        child=f.frame_locator('#book')
        child.locator('html[data-ready=webgl]').wait_for()
        return child
    def click(q):
        if mobile:q.tap()
        else:q.click()
    try:
        load()
        assert not hits and not asked
        assert p.is_hidden('#open-kiln')
        if not mobile:
            p.select_option('#places','kiln');shelf=cover()
            for name in ('Ferry','Inspect'):
                click(shelf.locator(f'[data-page="{name}"]'))
                leaf=book(shelf)
                click(leaf.locator('#toCover'))
                shelf.locator('#cover').wait_for()
                assert shelf.locator('#book').count()==0
                print('Opened and closed',name,flush=True)
            p.click('#kiln-return')
            assert not asked
            p.click('#go-tea')
            p.wait_for_function("()=>document.querySelector('#status').textContent.includes('unavailable')")
            assert json.loads(body()).get('campus') and p.is_hidden('#open-kiln')
        denied[0]=False
        click(p.locator('#go-tea'));p.wait_for_selector('#open-kiln');seat(3)
        before=body();pic('before')
        if mobile:
            left=p.locator('#camera-status').bounding_box();right=p.locator('#garden-dock').bounding_box()
            assert left['x']+left['width']<=right['x'] or left['y']>=right['y']+right['height']
            click(p.locator('#open-kiln'))
        else:
            tap_book()
        f=cover();pic('cover')
        click(f.locator('#begin'))
        wheel=book(f)
        if wheel.locator('#goArt').is_visible():click(wheel.locator('#goArt'))
        click(wheel.locator('#glazes-Celadon'))
        click(wheel.locator('#panels-Plum'))
        click(wheel.locator('#lobes-8'))
        pic('wheel')
        click(wheel.locator('#setting'))
        table=book(f)
        table.locator('#clue').wait_for()
        assert f.locator('html').evaluate('()=>{let v=window.kilnShelf.cup;return v?.glaze==="Celadon"&&v.paint==="Plum"&&v.lobes===8}')
        pic('table')
        click(p.locator('#kiln-return'))
        p.wait_for_function("()=>document.querySelector('#status').textContent.includes('Old Null pours')")
        steady();pic('served')
        assert body()==before and p.is_hidden('#meeting-window')
        code=p.evaluate("()=>localStorage.getItem('dream-cup-v1')")
        assert len(code)==14
        if not mobile:
            # The thrown bowl must still be movable using the existing grip.
            box=p.locator('#view').bounding_box()
            x=box['x']+box['width']*.5
            y=box['y']+box['height']*.462
            p.mouse.move(x,y);p.mouse.down()
            assert p.get_attribute('body','data-hand')=='holding'
            p.mouse.move(x-44,y-26,steps=4);p.mouse.up()
            assert p.get_attribute('body','data-hand')=='free'
            print('Cup grip and release confirmed',flush=True)
            p.click('#settings');p.click('#reset-service');p.click('#settings');steady()
            print('Reset confirmed',flush=True)
            seat(1);p.focus('#view');p.keyboard.press('Enter')
            p.wait_for_selector('#talk-kiln');p.click('#talk-kiln')
            f=cover();assert f.locator('html').evaluate('()=>window.kilnShelf.tasks[1]')
            p.keyboard.press('Escape')
            p.wait_for_selector('#kiln-page',state='hidden')
            p.click('#back-campus');p.wait_for_selector('#campus-nav');assert p.is_hidden('#open-kiln')
            load();p.click('#go-tea');p.wait_for_selector('#open-kiln');seat(3)
            assert p.inner_text('#open-kiln')=='My cup'
            p.focus('#view');p.keyboard.press('k')
            f=cover();assert f.locator('html').evaluate('()=>window.kilnShelf.cup.glaze==="Celadon"')
            p.click('#kiln-remove');p.click('#kiln-remove')
            assert not p.evaluate("()=>localStorage.getItem('dream-cup-v1')")
            assert p.inner_text('#open-kiln')=='Make a cup'
        assert asked==[('POST','rooms')]*(1 if mobile else 3),asked
        if not mobile:
            names={s.split('/')[-1] for s in hits}
            edition=json.loads((ROOT/'kiln/edition.json').read_text())
            expected={'kiln-'+part+'.bin' for k in ('Home','Wheel','Kiln','Ferry','Inspect','Plum') for part in edition[k][2:]}
            assert names==expected,(names-expected,expected-names)
        assert not errors,errors
        print('PASS',kind,asked,flush=True)
    except Exception:
        print('DIAGNOSTIC',[(f.name,f.url[:38])for f in p.frames],flush=True)
        print(p.evaluate("()=>[document.body.dataset.ready,document.querySelector('#viewport-error').textContent.slice(0,260),document.querySelector('#status').textContent]"),flush=True)
        pic('failure')
        raise
    finally:c.close()
if __name__=='__main__':
    origin=contextlib.nullcontext('https://dream.hundredschools.org/') if os.getenv('DREAM_LIVE_KILN')=='1' else serve()
    proxy={'server':os.environ['HTTPS_PROXY']} if os.getenv('DREAM_LIVE_KILN')=='1' and os.getenv('HTTPS_PROXY') else None
    with origin as url, sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('DREAM_CHROME'),proxy=proxy,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']) as b:
            for arg in sys.argv[1:] or ['desk','phone']:
                exercise(b,url,arg=='phone')
