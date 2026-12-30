"""Read the public roster only. No messages, membership or attachment requests."""
from playwright.sync_api import sync_playwright
import json,os
host='https://dream.hundredschools.org/'
with sync_playwright() as pw:
    with pw.chromium.launch(executable_path=os.environ.get("DREAM_CHROME"),proxy={"server":os.environ["HTTPS_PROXY"]} if os.getenv("HTTPS_PROXY") else None,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']) as br:
        p=br.new_page(viewport={'width':1320,'height':870},reduced_motion='reduce')
        p.set_default_timeout(150000)
        if os.getenv('DREAM_TEST_DPR'):
            p.add_init_script("Object.defineProperty(window,'devicePixelRatio',{value:%f})"%float(os.environ['DREAM_TEST_DPR']))
        errors=[];rosters=[]
        p.on('pageerror',lambda err:errors.append(str(err)))
        def watch(r):
            if r.request.method!='POST' or r.request.url!=host+'chat-api/rooms':
                errors.append('unexpected API request')
                return r.abort()
            r.continue_()
        p.route('**/chat-api/**',watch)
        p.goto(host,timeout=120000)
        p.wait_for_function("""()=>document.body.dataset.studio==='ready'&&document.body.dataset.campus==='out'&&document.body.dataset.artReady==='yes'&&!document.querySelector('.dream-opening')""",timeout=120000)
        def pose():return json.loads(p.locator('body').get_attribute('data-pose'))
        assert p.url==host and pose()['z']==35 and pose()['campus']
        print('PASS regular Dream URL, gate and ready studio')
        p.click('#atlas')
        p.wait_for_function("()=>document.querySelector('#illustration img').naturalWidth>1000")
        p.keyboard.press('Escape')
        p.click('#go-pond');assert pose()['seat']==20
        p.click('#rise');assert pose()['seat']==0
        with p.expect_response(lambda r:r.url==host+'chat-api/rooms') as response:
            p.click('#go-tea')
        roster=response.value.json()
        assert any(x['id']=='patio' and x['scope']=='public' for x in roster['rooms'])
        assert not any(x['id']=='hall' for x in roster['rooms']), 'Unexpected Long Table visibility'
        permitted=roster['closedHall'] is False
        if permitted:
            p.wait_for_selector('#back-pond')
            p.locator('[data-place="table"]').click()
            assert pose()['seat']==3
            print('PASS existing Tea House, Long Table cushion 3')
        else:
            p.wait_for_function("()=>document.querySelector('#status').textContent.includes('unavailable')")
            assert pose()['campus']
            p.click('#go-pond')
            print('Hall currently unavailable. PASS closed hall and public patio')
        before=pose();p.focus('#view')
        with p.expect_response(lambda r:r.url==host+'chat-api/rooms') as response:
            p.keyboard.press('c')
        assert response.value.ok
        p.locator('#meeting-window[open]').wait_for()
        p.locator('#meeting-window [data-action="close"]').click()
        assert pose()==before
        if permitted:p.click('#back-pond')
        assert pose()['campus'] and p.url==host
        assert not errors,errors
        print('PASS public meeting window, same seat, return outside, same URL, no messages or attendance writes')
