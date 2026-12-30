"""Check public readers and mapped rooms in a clean browser. No member login or chat."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os,json,re
from urllib.parse import urlsplit
host='https://dream.hundredschools.org/'
out=Path('build/landmarks')
out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    proxy={'server':os.environ['HTTPS_PROXY']} if os.getenv('HTTPS_PROXY') else None
    with pw.chromium.launch(executable_path=os.environ.get('DREAM_CHROME'),proxy=proxy,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']) as br:
        p=br.new_page(viewport={'width':1440,'height':960},reduced_motion='reduce',service_workers='block')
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
            target=urlsplit(r.request.url)
            if target.scheme not in ('blob','data') and (
                target.scheme!='https' or target.hostname not in ('dream.hundredschools.org','hundredschools.org','www.hundredschools.org')):
                return r.abort()
            r.continue_()
        p.route('**/*',watch)
        p.on('response',lambda r:print(r.status,r.url[len(host):],flush=True) if r.url.startswith(host+'library-api/') else None)
        def capture(name):
            p.wait_for_function("""() => {
              const d=document.body.dataset;
              return d.submitted && d.pose===JSON.stringify(JSON.parse(d.submitted).pose)
            }""")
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
        p.focus('#view')
        before = p.evaluate('JSON.parse(document.body.dataset.pose).z')
        p.keyboard.down('w')
        p.wait_for_function('z => JSON.parse(document.body.dataset.pose).z<z',arg=before)
        p.keyboard.up('w')
        stopped = p.locator('body').get_attribute('data-pose')
        p.evaluate("() => new Promise(done=>{let left=6;function frame(){if(--left)requestAnimationFrame(frame);else done(true)};requestAnimationFrame(frame)})")
        assert p.locator('body').get_attribute('data-pose')==stopped
        print('PASS movement stops after release')
        p.click('#quick-map')
        p.wait_for_function("()=>document.querySelector('#illustration img').naturalWidth>1000")
        digest=p.locator('#illustration img').evaluate("""async img=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await (await fetch(img.src)).arrayBuffer())),c=>c.toString(16).padStart(2,'0')).join('')""")
        assert digest=='c392f0844494c20dd44a815fe16fbe0354fcf741bec8ab7c8ad931844ab479cd'
        print('approved v7 matches',flush=True)
        assert p.locator('.map-frame button[data-place]').count()==26
        assert p.locator('#atlas-links button[data-place]').count()==55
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
        p.wait_for_selector('.spine')
        assert p.locator('select[aria-label="History page"]').input_value()==str(last)
        assert p.locator('button[aria-label="Older changes"]').is_disabled()
        capture('all')
        shelf('essays')
        p.locator('#book-window .spine').first.click()
        p.get_by_role('button',name='Plain text',exact=True).click()
        p.wait_for_selector('.book-plain p:nth-of-type(2)')
        print('live essay paragraphs',p.locator('.book-plain p').count(),flush=True)
        capture('text')
        p.locator('#book-window .book-foot button').first.click()
        p.get_by_role('button',name='Read here',exact=True).click()
        frame = p.locator('iframe.source-frame')
        assert frame.get_attribute('sandbox') is not None
        assert frame.get_attribute('referrerpolicy')=='no-referrer'
        p.frame_locator('iframe.source-frame').locator('main').first.wait_for()
        assert p.get_by_role('button',name='Plain text',exact=True).is_visible()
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
        p.close()
        mobile=br.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,
                           device_scale_factor=1,reduced_motion='reduce',service_workers='block')
        mobile.set_default_timeout(120000)
        mobile.add_init_script("window.WebSocket=class{constructor(){throw new Error('No live guests')}}")
        mobile.on('pageerror',lambda e:errors.append(str(e)))
        # data-residents lists only high-detail outfits. A portrait phone
        # frames the court from outside the high-detail radius. Verify the
        # five interleaved walk packs, a submitted camera pose and the
        # actual court image, then test a close-up at Aster's stop.
        loaded_packs=set()
        def received(response):
            leaf=urlsplit(response.url).path.rsplit('/',1)[-1]
            if leaf.startswith('cast-walk-') and response.status==200:loaded_packs.add(leaf)
        mobile.on('response',received)
        mobile.on('console',lambda m:errors.append(m.text[:160]) if
            any(s in m.text for s in ('Costume pack unavailable','High detail unavailable','Shader Error','GL_INVALID')) else None)
        mobile.route('**/*',watch)
        mobile.goto(host,wait_until='domcontentloaded')
        mobile.wait_for_function("document.body.dataset.artReady==='yes' && !document.querySelector('.dream-opening')")
        assert mobile.evaluate("document.documentElement.scrollWidth <= innerWidth+1")
        assert mobile.get_by_role('link',name='The Hundred Schools home').is_visible()
        mobile.wait_for_function("""() => {
            const packs = performance.getEntriesByType('resource').filter(r=>
             /^\\/cast-walk-0[1-5]\\.bin$/.test(new URL(r.name).pathname));
            return new Set(packs.map(r=>r.name)).size===5;
        }""")
        assert loaded_packs=={'cast-walk-0'+str(i)+'.bin' for i in range(1,6)},loaded_packs
        mobile.locator('#quick-map').tap()
        mobile.locator('#atlas-links button[data-place="rally"]').tap()
        mobile.wait_for_function("""() => {
          const d = document.body.dataset;
          const pos=JSON.parse(d.pose);
          return d.room==='grounds' && pos.campus && !pos.seat &&
            ((pos.x===11.13 && pos.z===-.32)||(pos.x===12.53 && pos.z===-2.42)||(pos.x===10.2 && pos.z===1.15)) &&
            d.submitted && JSON.stringify(JSON.parse(d.submitted).pose) === d.pose
        }""")
        phone_pose=mobile.evaluate('JSON.parse(document.body.dataset.pose)')
        print('PASS portrait court camera',phone_pose['x'],phone_pose['z'],'with all walking packs',flush=True)
        mobile.locator('#view').scroll_into_view_if_needed()
        mobile.locator('#view').screenshot(path=str(out/'touch-court.jpg'),quality=94)
        mobile.screenshot(path=str(out/'touch-sideline.jpg'),quality=91)
        mobile.select_option('#places','companion:aster')
        mobile.wait_for_function("""() => {
          const d=document.body.dataset;
          return (d.residents||'').split(' ').includes('aster') && d.submitted &&
            JSON.stringify(JSON.parse(d.submitted).pose) === d.pose &&
            document.querySelector('#talk-near').textContent==='Talk to Aster'
        }""")
        print('PASS close-up loaded at Aster',flush=True)
        mobile.locator('#talk-near').tap()
        assert mobile.locator('#talk-name').inner_text()=='Aster'
        lines=[mobile.locator('#talk-words').inner_text()]
        for i in range(2):
            mobile.locator('#talk-choices button').nth(i).tap()
            lines.append(mobile.locator('#talk-words').inner_text())
        assert len(set(lines))==3
        assert mobile.locator('#campus-talk').evaluate('el=>el.scrollWidth<=el.clientWidth+1&&el.getBoundingClientRect().bottom<=innerHeight+1')
        mobile.screenshot(path=str(out/'touch-aster.jpg'),quality=91)
        mobile.locator('#talk-leave').tap()
        mobile.locator('#quick-map').tap()
        mobile.locator('#open-shelf').tap()
        book=mobile.locator('#book-window')
        book.locator('.rack-tools select').select_option('essays')
        book.locator('button.spine').first.tap()
        book.get_by_role('button',name='Plain text',exact=True).tap()
        book.locator('article.book-plain p').nth(1).wait_for()
        assert book.evaluate("el=>el.scrollWidth<=el.clientWidth+1&&el.getBoundingClientRect().right<=innerWidth+1")
        book.locator('.reader-close').tap()
        mobile.locator('#quick-map').tap()
        mobile.locator('#atlas-links button[data-place="tea"]').tap()
        mobile.wait_for_function("""() => document.body.dataset.campus==='out' &&
          document.querySelector('#status').textContent.includes('Hall unavailable')""")
        mobile.locator('#quick-map').tap()
        mobile.locator('#atlas-links button[data-place="20"]').tap()
        mobile.wait_for_function("JSON.parse(document.body.dataset.pose).seat===20")
        mobile.locator('#rise').tap()
        mobile.wait_for_function("!JSON.parse(document.body.dataset.pose).seat")
        assert not errors and mobile.url==host,errors
        print('PASS 390 x 844 touch rally, character choices, reading, closed hall and public patio')
