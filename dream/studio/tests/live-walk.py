"""Check public readers and mapped rooms in a clean browser. No member login or chat."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os,json,hashlib,re
host='https://dream.hundredschools.org/'
out=Path('build/landmarks')
out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    proxy={'server':os.environ['HTTPS_PROXY']} if os.getenv('HTTPS_PROXY') else None
    with pw.chromium.launch(executable_path=os.environ.get('DREAM_CHROME'),proxy=proxy,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']) as br:
        p=br.new_page(viewport={'width':1440,'height':960},reduced_motion='reduce')
        p.set_default_timeout(75000)
        if os.getenv('DREAM_TEST_DPR'):
            p.add_init_script("Object.defineProperty(window,'devicePixelRatio',{value:%f})"%float(os.environ['DREAM_TEST_DPR']))
        errors=[]
        p.on('pageerror',lambda err:errors.append(str(err)))
        # This tour may only read public web pages. Member routes and guest
        # connections are entirely disabled. The real roster has a separate test.
        p.add_init_script("window.WebSocket=class{constructor(){throw new Error('Guest connections disabled for shelf test')}}")
        def watch(r):
            if r.request.url==host+'chat-api/rooms':
                return r.fulfill(json={'closedHall':True,'rooms':[]})
            if r.request.url.startswith(host+'chat-api/'):
                errors.append('unexpected meeting request')
                return r.abort()
            if r.request.method!='GET':return r.abort()
            r.continue_()
        p.route('**/*',watch)
        p.on('response',lambda r:print(r.status,r.url[len(host):],flush=True) if r.url.startswith(host+'library-api/') else None)
        def capture(name):
            p.wait_for_timeout(720)
            p.screenshot(path=str(out/(name+'.jpg')),quality=90)
        def tour(name):
            p.click('#quick-map')
            p.locator('#atlas-links button[data-place="'+name+'"]').first.click()
            p.wait_for_function("v=>document.body.dataset.room===v",arg=name)
            print('entered',name,flush=True)
        def shelf(k):
            p.locator('#book-window .rack-tools select').select_option(k)
            p.wait_for_selector('#book-window .saved-index')
            assert 'Saved index' not in p.locator('#book-window .saved-index').inner_text()
        p.goto(host,timeout=120000)
        p.wait_for_function("""()=>document.body.dataset.studio==='ready'&&document.body.dataset.campus==='out'&&document.body.dataset.artReady==='yes'&&!document.querySelector('.dream-opening')""",timeout=120000)
        for name in ['app.js','room.css']:
            expected=re.search(r'\./'+name+r'\?v=[a-f0-9]+',Path("site/index.html").read_text()).group(0)
            assert expected in p.content(),expected
        print('PASS current public HTML and versioned bundle references',flush=True)
        capture('gate')
        p.click('#quick-map')
        p.wait_for_function("()=>document.querySelector('#illustration img').naturalWidth>1000")
        digest=p.locator('#illustration img').evaluate("""async img=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await (await fetch(img.src)).arrayBuffer())),c=>c.toString(16).padStart(2,'0')).join('')""")
        assert digest=='c392f0844494c20dd44a815fe16fbe0354fcf741bec8ab7c8ad931844ab479cd'
        print('approved v7 matches',flush=True)
        capture('map')
        p.locator('#illustration .map-frame button[data-place="library"]').click()
        p.wait_for_function("()=>document.body.dataset.room==='library'")
        capture('library')
        p.select_option('#seat-choice','1')
        p.focus('#view')
        p.keyboard.press('l')
        p.wait_for_selector('.spine')
        capture('main')
        shelf('history')
        p.wait_for_selector('select[aria-label="History page"]')
        last=p.locator('select[aria-label="History page"] option').count()
        p.locator('select[aria-label="History page"]').select_option(str(last))
        p.wait_for_selector('.spine:has-text("A home for the school")')
        capture('all')
        shelf('essays')
        p.locator('#book-window .spine').first.click()
        p.get_by_role('button',name='Plain text',exact=True).click()
        p.wait_for_selector('.book-plain p:nth-of-type(2)')
        print('live essay paragraphs',p.locator('.book-plain p').count(),flush=True)
        capture('text')
        p.locator('#book-window .book-foot button').first.click()
        p.get_by_role('button',name='Read here',exact=True).click()
        p.frame_locator('iframe.source-frame').locator('main').wait_for()
        print('PASS original framed public edition')
        capture('illustrated')
        p.locator('.reader-close').click()
        assert json.loads(p.locator('body').get_attribute('data-pose'))['seat']==1
        p.click('#rise')
        tour('foyer')
        capture('foyer')
        for n in ['script','lexicon','press','lab','fog','stars','pavilion','commune','sorting','registrar','arrival','shed','axioms','fold','ink','lecture','gallery','commons']:
            tour(n)
            if n in ['lab','script','fog']:
                capture(n)
            if n=='lab' or n=='script':
                p.locator('#annex-nav .stop').last.click()
                p.wait_for_selector('.spine')
                print(n,p.locator('.saved-index').inner_text())
                assert p.locator('#book-window .rack-tools select').input_value()==('experiments' if n=='lab' else 'script')
                capture(n+'-reading')
                p.locator('.reader-close').click()
        assert p.url==host
        assert not errors,errors
        print('PASS production indoor URLs, public reading and mapped transitions')
