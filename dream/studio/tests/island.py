"""Detached file tour. No server and no network, including at the gate."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
errors=[]
with sync_playwright() as pw:
  with pw.chromium.launch(executable_path=os.getenv('DREAM_CHROME'),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage']) as b:
    p=b.new_page(viewport={'width':1160,'height':768},reduced_motion='reduce')
    p.set_default_timeout(120000)
    def warn(t):
      if not t.startswith('Failed to load resource: net::ERR_FILE_NOT_FOUND'):print(t[:300],flush=True)
      errors.append(t[:300])
    p.on('pageerror',lambda e:warn(str(e)))
    p.on('console',lambda m:warn(m.text) if m.type=='error' else None)
    requested=[]
    p.on('request',lambda r:requested.append(r.url[:122]) if r.url.startswith(('http:','https:','ws:','wss:')) else None)
    p.on('websocket',lambda w:requested.append(w.url[:122]))
    p.add_init_script("Object.defineProperty(window,'devicePixelRatio',{value:.39})")
    p.route('http**',lambda r:r.abort())
    p.goto((root/'Dream-Campus.html').as_uri(),wait_until='domcontentloaded')
    p.wait_for_function("()=>document.body.dataset.ready==='yes'&&!document.querySelector('.dream-opening')||!document.querySelector('#viewport-error').hidden")
    assert p.locator('#viewport-error').is_hidden(),p.locator('#viewport-error').text_content()
    assert p.get_attribute('body','data-studio')=='ready'
    assert p.locator('#public-toggle').is_hidden() and p.locator('#meeting-toggle').is_hidden()
    print("Detached tour at the gate",flush=True)
    p.click('#quick-map')
    p.wait_for_function("()=>document.querySelector('#illustration img').naturalWidth>1000")
    p.keyboard.press('Escape')
    p.select_option('#places','library')
    p.wait_for_function("()=>document.body.dataset.room==='library'")
    p.locator('#annex-nav .stop').last.click()
    p.wait_for_selector('.spine')
    p.locator('.shelf-list').first.select_option('history')
    p.wait_for_selector('.book-foot select')
    p.locator('.reader-close').click()
    p.evaluate("""()=>document.querySelector('#atlas-links button[data-place="tea"]').click()""")
    p.wait_for_function("()=>document.body.dataset.room==='tea'")
    p.click('#back-pond')
    p.wait_for_function("()=>document.body.dataset.room==='grounds'")
    assert not requested and not errors,(requested,errors)
    print('PASS Detached campus, illustrated atlas, catalogue, library, tea and pond without network.')
