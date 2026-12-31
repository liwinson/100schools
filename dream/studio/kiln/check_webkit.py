"""Optional WebKit exercise on the final offline book. This is not a Safari device test."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from hashlib import sha256
import os,json,re
R=Path(__file__).resolve().parent
B=R/'build'
out=B/'webkit'
out.mkdir(exist_ok=True)
def page(b):
    p=b.new_page(viewport={"width":1300,"height":832},device_scale_factor=1,reduced_motion='reduce',accept_downloads=True)
    p.set_default_timeout(65000)
    errors,online=[],[]
    p.on("requestfailed",lambda q:print('Request failed',q.url[:42],q.failure,flush=True))
    p.on("pageerror",lambda err:(errors.append(str(err)),print('page error',str(err)[:250],flush=True)))
    p.on("console",lambda m: print('console',m.type,m.text[:200]) if m.type in ('error','warning') else None)
    def observe(q):
        if q.url.startswith(('http:','https:','wss:','ws:')):
            online.append(q.url[:50]);q.abort()
        else:q.continue_()
    p.route(re.compile(r'^(?:https?|wss?)://'),observe)
    p.goto((B/'Crossing.html').as_uri(),wait_until='domcontentloaded')
    p.wait_for_selector('#begin')
    # Playwright's simulated network-offline mode also disables local iframes in WebKit.
    # The HTTP and WebSocket route guard stays in effect throughout.
    p.evaluate("document.fonts.ready.then(()=>true)")
    print('origin',p.evaluate('''()=>[location.protocol, typeof DecompressionStream,typeof WebGL2RenderingContext,document.readyState]'''))
    p.screenshot(path=out/'cover.png',full_page=True)
    def inside(label):
        if not p.evaluate("typeof DecompressionStream==='function'"):raise RuntimeError('no gzip')
        p.wait_for_selector('#book')
        el=p.locator('#book')
        f=el.element_handle().content_frame()
        p.wait_for_selector('#interim',state='hidden')
        f.wait_for_function("document.documentElement.dataset.ready")
        k=f.evaluate("document.documentElement.dataset.ready")
        f.evaluate("document.fonts.ready.then(()=>true)")
        print(label,k,f.evaluate("[innerWidth,document.documentElement.scrollWidth,document.body.scrollHeight]"),flush=True)
        f.wait_for_selector('#toCover')
        assert f.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        assert k=='webgl'
        p.screenshot(path=out/(label+'.png'),full_page=True)
        return f,k
    p.click('#openGift')
    f,k=inside('Wheel')
    f.fill('#enterMark','0Q6W-4YSX-MFA4')
    f.click('#applyMark')
    assert p.evaluate('kilnShelf.recipe.height')==80
    assert k=='webgl','This optional pass needs a working WebGL 2 context. Use check_book.py for the no-WebGL route.'
    f.click('#presets-Moon');f.click('#undo');assert p.evaluate('kilnShelf.recipe.height')==80
    f.click('#redo');assert p.evaluate('kilnShelf.recipe.height')==198
    f.click('#undo');assert p.evaluate('kilnShelf.recipe.height')==80
    with p.expect_download() as info:f.click('#glb')
    v=info.value.path().read_bytes()
    assert v==(B/'wheel/Traveller.glb').read_bytes(),sha256(v).hexdigest()
    print('Matched export',len(v),sha256(v).hexdigest())
    p.screenshot(path=out/'cup.png',full_page=True)
    f.click('#setting')
    g,table=inside('table')
    assert g.get_attribute('#bring','aria-pressed')=='true'
    g.click('#clue');g.click('#step1');g.click('#main')
    g.wait_for_function("document.documentElement.dataset.found[0]==='1'")
    g.click('#clue');g.click('#step2')
    g.wait_for_function("document.documentElement.dataset.found==='110'")
    assert 'Light the way home' in g.locator('#main').inner_text()
    g.click('#main')
    assert p.evaluate('kilnShelf.tasks.every(Boolean)')
    p.screenshot(path=out/'end.png',full_page=True)
    g.click('#third')
    l,lamp=inside('lantern')
    l.click('[data-n="1"]')
    l.click('#toCover')
    p.click('[data-page=Inspect]')
    k2,study=inside('study')
    k2.click('#toCover')
    assert not errors and not online,(errors,online)
    (out/'webkit.json').write_text(json.dumps(dict(engine=b.version,formats=[k,table,lamp,study],matched=len(v),errors=errors,network=online)))
    p.close()
with sync_playwright() as pw:
    b=pw.webkit.launch(executable_path=os.getenv("DREAM_WEBKIT") or None,headless=True)
    print(b.version,flush=True)
    try: page(b)
    finally:b.close()
print('PASS second engine')
