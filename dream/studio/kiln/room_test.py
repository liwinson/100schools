"""Play the archived, local HTML via its normal controls in a fresh offline context.
No DOM edits. Read its existing data-submitted value and capture the WebGL canvas.
"""
import os,sys,argparse,json,time
from pathlib import Path
from urllib.parse import urlparse
from browser import engine,sync_playwright,B
D=B/'comparison'
def settle(page,count=3):
    page.evaluate('''n=>new Promise(r=>{let c=()=>n--?requestAnimationFrame(c):r(1);requestAnimationFrame(c)})''',count)
def run(browser,kind,edition,width,height):
    ctx=browser.new_context(viewport={'width':width,'height':height},device_scale_factor=1,reduced_motion='reduce')
    ctx.set_offline(True)
    p=ctx.new_page()
    p.set_default_timeout(145000)
    errors=[];outgoing=[];rows={}
    def route(r):
        if urlparse(r.request.url).scheme in ('ws','wss','http','https'):
            outgoing.append(urlparse(r.request.url).netloc);r.abort()
        else:r.continue_()
    ctx.route("**/*",route)
    p.on('pageerror',lambda e:errors.append(str(e)[:240]))
    p.on('console',lambda m:print("CONSOLE",m.type,m.text[:175],flush=True)if m.type=='error' else None)
    D.mkdir(exist_ok=True)
    def snap(key):
        settle(p)
        state=p.evaluate("()=>JSON.parse(document.body.dataset.submitted)")
        rows[key]=state
        print(kind,key,state,flush=True)
        if state.get('pose',{}).get('seat',0):assert state['pose']['seat']==5
        el=p.locator('#view')
        box=el.bounding_box()
        p.screenshot(path=D/(kind+'-'+key+'.png'),clip=box,animations='disabled')
    def look(dx,dy):
        box=p.locator('#view').bounding_box()
        x=box['x']+.37*box['width'];y=box['y']+.11*box['height']
        p.mouse.move(x,y);p.mouse.down()
        p.mouse.move(x+dx,y+dy,steps=2);p.mouse.up()
        settle(p)
    try:
        p.goto((B/'study'/(edition+'.html')).as_uri(),wait_until="domcontentloaded")
        print(kind,'loaded',flush=True)
        p.wait_for_function("document.body.dataset.ready==='yes'&&document.body.dataset.artReady==='yes'")
        print(kind,'ready',flush=True)
        p.wait_for_function("!document.querySelector('#reset-service').disabled")
        p.locator('#go-tea').click()
        p.wait_for_function("document.querySelector('#seat-choice').options.length>=13")
        settle(p)
        snap('doorway')
        el=p.locator('#seat-choice')
        el.select_option('5')
        p.wait_for_function("JSON.parse(document.body.dataset.submitted).pose.seat===5")
        snap('seat')
        look(-69,93)
        snap('service')
        look(135,-22)
        snap('across')
        p.locator('#settings').click()
        p.locator('#settings-panel').wait_for(state='visible')
        p.locator('#reset-service').click()
        p.wait_for_function("/back in place/.test(document.getElementById('status').textContent)")
        assert not errors,errors
        print(kind,'blocked outgoing requests',sorted(set(outgoing)),'errors',errors,flush=True)
        rows['outside']=sorted(set(outgoing))
        rows['errors']=errors
    except Exception:
        print(kind,'diagnostic',p.evaluate("()=>[JSON.stringify(document.body.dataset),document.querySelector('#status')?.innerText]"),errors)
        p.screenshot(path=D/(kind+'-failure.png'))
        raise
    finally:
        ctx.close()
    return rows
def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--edition',choices=['relay','play','full'],default='relay')
    ap.add_argument('--width',type=int,default=1728)
    ap.add_argument('--height',type=int,default=1010)
    a=ap.parse_args()
    with sync_playwright() as pw:
        browser=engine(pw)
        stats=dict(engine=browser.version,edition=a.edition)
        for k,v in [('before','baseline'),('after',a.edition)]:
            stats[k]=run(browser,k,v,a.width,a.height)
            (D/(k+'.json')).write_text(json.dumps(stats[k],indent=2)+'\n')
        for key in ['doorway','seat','service','across']:
            assert stats['before'][key]['pose']==stats['after'][key]['pose']
        browser.close()
    (D/'room.json').write_text(json.dumps(stats,indent=2)+'\n')
    print('PASS',a.edition)
if __name__=='__main__':main()
