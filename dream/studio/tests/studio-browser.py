from pathlib import Path
import json,math,sys,functools,threading,contextlib,os
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from PIL import Image,ImageStat,ImageChops
from playwright.sync_api import sync_playwright
from browser import ROOT,serve,room_view
@contextlib.contextmanager
def serve_path(path):
    class Handler(SimpleHTTPRequestHandler):
        def log_message(self,*args): pass
    with ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(path))) as http:
        th=threading.Thread(target=http.serve_forever,daemon=True);th.start()
        try: yield 'http://127.0.0.1:%d/'%http.server_port
        finally: http.shutdown();th.join()
out=ROOT/'build/previews';out.mkdir(parents=True,exist_ok=True)
def snapshot(browser,site,edition):
    errors=[]
    with serve_path(site) as url,browser.new_context(viewport={'width':1440,'height':900},device_scale_factor=1,reduced_motion='reduce') as ctx:
        page=ctx.new_page()
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('console',lambda m:errors.append(m.text[:1700]) if m.type=='error' and ('shader' in m.text.lower() or 'webgl' in m.text.lower()) else None)
        page.goto(url,timeout=120000)
        page.wait_for_function("document.body.dataset.ready==='yes' && document.body.dataset.artReady==='yes' && !document.querySelector('.dream-opening')",timeout=120000)
        ready=page.evaluate("document.body.dataset.studio || 'legacy'")
        if edition=='studio': assert ready=='ready',page.locator('#status').inner_text()
        page.locator('[data-place="table"]').click()
        page.wait_for_function("JSON.parse(document.body.dataset.pose).seat===3")
        page.wait_for_timeout(750)
        page.locator('#view').screenshot(path=str(out/(edition+'-long-table.png')),timeout=90000)
        receivers=page.evaluate("Number(document.body.dataset.bakedReceivers||0)")
        if edition=='studio':
            assert receivers>=16
            box=page.locator('#view').bounding_box()
            dx,dy,dz=-.46,.602-.99,1.54-2.64
            pitch=.14; focal=box['height']/(2*math.tan(math.radians(34)))
            yy=dy*math.cos(pitch)-dz*math.sin(pitch); depth=-(dy*math.sin(pitch)+dz*math.cos(pitch))
            px=box['x']+box['width']/2+focal*dx/depth; py=box['y']+box['height']/2-focal*yy/depth
            page.mouse.move(px,py);page.mouse.down()
            page.wait_for_function("document.body.dataset.hand==='holding'",timeout=8000)
            page.mouse.move(px+35,py-65,steps=6)
            page.mouse.up();page.wait_for_function("document.body.dataset.hand==='free'")
            page.locator('#settings').click();page.locator('#reset-service').click()
            page.locator('#settings').click()
            page.locator('[data-place="patio"]').click()
            page.locator('#view').screenshot(path=str(out/'studio-entrance.png'),timeout=90000)
        assert not errors,errors
        return dict(edition=edition,bakedReceivers=receivers,shaderErrors=errors,heldAndReleased=(edition=='studio'))
with sync_playwright() as p:
    with p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']) as browser:
        before=snapshot(browser,Path(sys.argv[1]),'previous');after=snapshot(browser,ROOT/'site','studio')
        version=browser.version
a=Image.open(out/'previous-long-table.png').convert('RGB');b=Image.open(out/'studio-long-table.png').convert('RGB')
assert a.size==b.size
delta=sum(ImageStat.Stat(ImageChops.difference(a,b)).mean)/3
assert delta>3,('fixed-seat scene did not materially change in pixels',delta)
for ed,pic in [('before',a),('after',b)]:
    w,h=pic.size;pic.crop((int(.22*w),int(.45*h),int(.61*w),int(.89*h))).save(out/(ed+'-service-detail.png'))
panel=Image.new('RGB',(a.width,a.height*2));panel.paste(a,(0,0));panel.paste(b,(0,a.height));panel.thumbnail((1050,1250));panel.save(out/'comparison.jpg',quality=88)
(ROOT/'build/browser-report.json').write_text(json.dumps(dict(browser=version,renderer='Chromium SwiftShader',comparisonMeanChannelDifference=round(delta,2),views=[before,after]),indent=2))
print('Same-camera mean absolute channel change',round(delta,2))
