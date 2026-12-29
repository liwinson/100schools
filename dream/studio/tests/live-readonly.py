"""Confirm the published Dream client and read-only meeting entry points."""
from pathlib import Path
import hashlib,json,sys
from urllib.request import Request,urlopen
from urllib.error import HTTPError
from playwright.sync_api import sync_playwright
proof=json.loads(Path(sys.argv[1]).read_text())
host='https://dream.hundredschools.org'
for path,entry in proof['files'].items():
    url=host+(path if path!='/index.html' else '/')+'?build='+entry['hash']
    request=Request(url,headers={'User-Agent':'Hundred Schools Dream release check','Accept-Encoding':'identity'})
    with urlopen(request,timeout=45) as res: data=res.read()
    assert hashlib.sha256(data).hexdigest()==entry['sha'],path
with sync_playwright() as p:
    with p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']) as browser:
        page=browser.new_page(viewport={'width':1280,'height':860},reduced_motion='reduce')
        errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(host,timeout=120000)
        page.wait_for_function("document.body.dataset.studio==='ready' && document.body.dataset.artReady==='yes'",timeout=120000)
        page.locator('[data-place="table"]').click()
        page.wait_for_function("JSON.parse(document.body.dataset.pose).seat===3")
        page.locator('#view').focus();page.keyboard.press('c')
        page.locator('#meeting-window[open]').wait_for(timeout=10000)
        page.locator('#meeting-window [data-action="close"]').click()
        page.locator('#settings').click()
        page.locator('#capture').click()
        page.wait_for_timeout(4200)
        page.locator('#capture').click()
        timing=page.locator('#timing-report').evaluate("async a=>await (await fetch(a.href)).json()")
        assert timing['maxDrawCalls']>0 and timing['maxRenderedTriangles']>0
        print('Seated public WebGL draw submission',json.dumps({'softwareRenderer':True,'drawCalls':timing['maxDrawCalls'],'renderedTriangles':timing['maxRenderedTriangles']}))
        assert not errors,errors
print('Public asset hashes, seated view, ready studio and C meeting shortcut checked for '+proof['commit'])
