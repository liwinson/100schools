"""Tea House local UI regression, using Playwright Chromium.

Build with node tools/build.mjs. In one terminal run PORT=8823 node tools/local.mjs
using a fresh disposable port. In another run PORT=8823 python ui/browser_test.py.
Optional CHROMIUM selects an executable. SNAPSHOTS=1 writes rendered examples to ui/.
This creates a temporary gathering, drawings and a recap in the local test database.
"""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os
os.chdir(Path(__file__).resolve().parent)
port = int(os.environ['PORT'])
if not 1024 <= port <= 65535 or port == 8794:
    raise ValueError('Use a disposable local instance on a dedicated port.')
url = f'http://127.0.0.1:{port}'
file = Path(f'../private/test-{port}')
if not file.is_file():
    raise ValueError('Missing local check-in fixture. Use the same PORT for the test server and this test.')
pw = sync_playwright().start()
b = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
bugs = []

def page(js=True, w=1344, h=850):
    p = b.new_context(viewport={'width': w, 'height': h}, java_script_enabled=js, reduced_motion='reduce').new_page()
    p.set_default_timeout(4800)
    p.on('pageerror', lambda msg: bugs.append(('Page error', str(msg)[:90])))
    p.on('console', lambda msg: bugs.append(('Console error', msg.text[:130])) if msg.type == 'error' else None)
    return p

def see(p, name='', force=False):
    assert not p.locator('.secret').count()
    if name and os.getenv('SNAPSHOTS'):
        p.screenshot(path='.' + name + '.png', full_page=force)

def fits(p):
    assert p.evaluate('document.documentElement.scrollWidth <= innerWidth'), p.evaluate('document.documentElement.scrollWidth')

def submit(p, selector):
    with p.expect_navigation() as change:
        p.locator(selector).first.click()
    response = change.value
    if not response or response.status != 200:
        see(p)
        raise Exception('POST returned ' + str(response.status if response else 0))

def login(p):
    p.locator('input[type=password]').fill(file.read_text().strip())
    submit(p, '.login button')
    p.locator('#write').wait_for()

def ready(p, expr, timeout=6000):
    for _ in range(round(timeout / 90)):
        if p.evaluate(expr):
            return
        p.wait_for_timeout(90)
    raise Exception('unmet condition: ' + expr + ' ' + (p.locator('dialog a').inner_text() if p.locator('dialog a').is_visible() else ''))

def check_header(p, plain=False):
    mast = p.locator('.mast')
    label = 'Illustrated' if plain else 'Plain text'
    assert mast.get_by_role('link', name=label, exact=True).count() == 0
    switch = p.locator('footer.base').get_by_role('link', name=label, exact=True)
    assert switch.count() == 1 and switch.is_visible()
    assert switch.get_attribute('href') == p.evaluate('location.pathname') + ('' if plain else '?plain=1')
    school = mast.get_by_role('link', name='The Hundred Schools home', exact=True)
    tea = mast.get_by_role('link', name='The Tea House', exact=True)
    assert school.is_visible() and school.get_attribute('href') == 'https://hundredschools.org/'
    assert tea.is_visible() and tea.get_attribute('href') == ('/?plain=1' if plain else '/')
    assert school.locator('.seal').inner_text() == '百'
    size = '28px' if p.viewport_size['width'] <= 580 else '38px'
    assert school.locator('.seal').evaluate('el=>getComputedStyle(el).fontSize') == size
    seal, brand = school.bounding_box(), tea.bounding_box()
    assert seal['x'] + seal['width'] <= brand['x']
    assert abs(seal['y'] + seal['height']/2 - brand['y'] - brand['height']/2) < 2

def expand(p):
    p.get_by_role('button', name='Full screen', exact=True).click()
    p.get_by_role('button', name='Exit full screen', exact=True).wait_for()
    assert not p.locator('.mast').is_visible()
    assert not p.locator('.welcome').is_visible()
    fits(p)
    assert p.locator('.layout').evaluate('''el=>{
        const box=el.getBoundingClientRect()
        return Math.abs(box.top)<2 && Math.abs(box.height-innerHeight)<2 &&
               Math.abs(box.width-innerWidth)<2 && el.scrollWidth<=el.clientWidth
    }''')
    assert p.locator('.compose button[type=submit]').evaluate('el=>el.getBoundingClientRect().bottom<=innerHeight+1')
    if p.viewport_size['width'] >= 896:
        assert not p.locator('.quicktools').is_visible()
        assert p.evaluate('''()=>{
            const sidebars=['.layout>.rail','.layout>.shelf'].map(s=>document.querySelector(s))
            const [left,right]=sidebars.map(el=>el.getBoundingClientRect())
            const middle=document.querySelector('#table').getBoundingClientRect()
            return [left,middle,right].every(box=>box.width>0 && Math.abs(box.height-innerHeight)<2) &&
                   left.right<=middle.left && middle.right<=right.left &&
                   sidebars.every(el=>getComputedStyle(el).overflowY==='auto' && el.scrollWidth<=el.clientWidth)
        }''')
    else:
        assert not p.locator('.layout>.rail').is_visible()
        assert not p.locator('.layout>.shelf').is_visible()
        assert p.locator('.quicktools').evaluate('el=>Math.abs(el.clientWidth-innerWidth)<2')

def check_history(p, width=1366, height=900):
    p.bring_to_front()
    p.set_viewport_size({'width': width, 'height': height})
    p.locator('#write').fill('Keep my place')
    # Force text reflow on expansion without sending any further test posts.
    p.evaluate('''()=>{
        const stream=document.querySelector('#stream')
        for(let n=0;n<32;n++){
            const row=document.createElement('article')
            row.className='message sample'
            row.textContent=('A quiet moment at the long table. ').repeat(9)
            stream.prepend(row)
        }
        const anchor=document.querySelectorAll('.sample')[8]
        anchor.id='reading'
        stream.scrollTop+=anchor.getBoundingClientRect().top-stream.getBoundingClientRect().top+12
    }''')
    position="Math.abs(document.querySelector('#reading').getBoundingClientRect().top-document.querySelector('#stream').getBoundingClientRect().top+12)<2"
    ready(p, position)
    p.wait_for_function("()=>document.querySelector('#stream').scrollTop>0", polling='raf')
    original_height = p.locator('#stream').evaluate('el=>el.clientHeight')
    expand(p)
    if p.evaluate('document.fullscreenEnabled'):
        ready(p, 'document.fullscreenElement===document.documentElement')
    ready(p, position)
    assert p.locator('#stream').evaluate('el=>el.clientHeight') > original_height
    see(p, 'full'+str(width))
    if width >= 896:
        # Exercise independent scroll containers even on a quiet local test table.
        assert p.evaluate('''()=>{
            const sides=['.layout>.rail','.layout>.shelf'].map(s=>document.querySelector(s))
            const fillers=sides.map(el=>{
                const space=document.createElement('div')
                space.style.height='150vh'
                el.append(space)
                return space
            })
            sides[0].scrollTop=60
            sides[1].scrollTop=150
            const independent=sides[0].scrollTop===60 && sides[1].scrollTop===150
            fillers.forEach(space=>space.remove())
            return independent
        }''')
    else:
        for title, content in [('Browse tables','.rail .room'),('Meeting details','.shelf #roster')]:
            trigger = p.get_by_role('button', name=title, exact=True)
            trigger.click()
            drawer = p.get_by_role('dialog', name=title)
            drawer.locator(content).first.wait_for()
            assert trigger.get_attribute('aria-expanded') == 'true'
            if title=='Browse tables':
                p.keyboard.press('Escape')
            else:
                drawer.get_by_role('button', name='Close', exact=True).click()
            p.locator('.drawer').wait_for(state='detached')
            assert trigger.get_attribute('aria-expanded') == 'false'
            ready(p, position)
    assert p.locator('#write').input_value() == 'Keep my place'
    ready(p, position)
    if p.evaluate('!!document.fullscreenElement'):
        p.evaluate('document.exitFullscreen()')
    else:
        p.keyboard.press('Escape')
    p.get_by_role('button', name='Full screen', exact=True).wait_for()
    ready(p, position)
    assert p.locator('#write').input_value() == 'Keep my place'
    p.locator('#write').fill('')
    p.evaluate("document.querySelectorAll('.sample').forEach(el=>el.remove())")
    print('Full screen, side panels, draft and history OK at',width)

def run():
    p = page()
    p.goto(url + '/')
    if p.url == url + '/':
        p.locator('#cat-button').click()
        ready(p, "document.getElementById('online').textContent==='Connected'")
        see(p, 'desk')
        check_header(p)
        fits(p)
        assert p.locator('#cat-button').get_attribute('aria-pressed') == 'true'
        image = p.locator('.scene').screenshot()
        p.locator('a[data-open=cupboard]').first.click()
        p.locator('.pour').first.wait_for()
        submit(p, '.pour button')
        assert 'Tea cupboard' not in p.locator('#cupboard summary').inner_text()
        print('Guest tea OK')
        p.set_viewport_size({'width': 390, 'height': 844})
        p.goto(url + '/?lang=lzh')
        assert p.locator('html').get_attribute('lang') == 'en'
        assert not p.locator('[hreflang=lzh]').count()
        see(p, 'phone', True)
        fits(p)
        p.goto(url + '/')
        login(p)
        for n in range(18):
            result = p.request.post(url+'/api/v1/members',headers={'Authorization':'Bearer '+file.read_text().strip()},data={'name':'🌱 Test guest '+str(n),'role':'member'})
            assert result.ok
        p.goto(url + '/manage')
        fits(p)
        see(p, 'host')
        assert p.locator('select[name=channel] option').all_text_contents() == ['General','Office hours','Workshops']
        assert not p.locator('[name=zh],[name=storyZh]').count()
        assert not p.locator('#members').evaluate('e=>e.open')
        p.locator('#members > summary').click()
        assert p.locator('#members .adminitem').first.is_visible()
        assert p.locator('#members .adminitem').count() == 19
        assert p.locator('#members .roster').evaluate('e=>e.scrollHeight>e.clientHeight')
        fits(p)
        p.locator('#members > summary').click()
        assert not p.locator('#members .adminitem').first.is_visible()
        p.set_viewport_size({'width':1280,'height':900})
        see(p, 'widehost')
        fits(p)
        p.set_viewport_size({'width':390,'height':844})
        p.locator('[name="title"]').fill('Shared sketches, a conversation')
        p.locator('[name="scope"]').select_option('members')
        submit(p, 'form[data-action=start] button')
        assert '/m/' in p.url
        print('Logged in and set table OK')
        submit(p, 'form[data-action=attendance] button[value=present]')
        p.locator('#people .person').first.wait_for()
        print('Attendance OK')
        for width in [320, 360, 390, 428, 720, 1024, 1250]:
            p.set_viewport_size({'width': width, 'height': 800})
            check_header(p)
            fits(p)
    meeting = p.url.split('?')[0]
    p.set_viewport_size({'width': 390, 'height': 844})
    second = p.context.new_page()
    second.set_default_timeout(5200)
    second.goto(meeting + '?lang=lzh')
    ready(second, "document.getElementById('online').textContent==='Connected'")
    second.set_viewport_size({'width':1024,'height':768})
    second.locator('#write').fill('draft in a second window')
    # A denied request must leave a working viewport-sized view.
    second.evaluate("()=>{document.documentElement.requestFullscreen=()=>Promise.reject(new Error('denied'))}")
    expand(second)
    p.locator('#write').fill('Is it time for tea? <b>Hello</b>')
    p.locator('#write').press('Control+Enter')
    p.locator('.message').first.wait_for()
    second.locator('.message').first.wait_for()
    assert second.locator('#write').input_value() == 'draft in a second window'
    second.get_by_role('button', name='Exit full screen').click()
    assert second.locator('#write').input_value() == 'draft in a second window'
    assert not p.locator('.text b').count()
    print('WebSocket, draft preservation and markup escaping OK')
    p.evaluate("()=>{Object.defineProperty(document,'fullscreenEnabled',{configurable:true,value:false})}")
    p.set_viewport_size({'width':320, 'height':568})
    expand(p)
    see(p, 'fullphone')
    p.set_viewport_size({'width':390, 'height':844})
    p.locator('.reply').last.click()
    p.locator('#write').fill('Here are the pictures')
    p.locator('#attach summary').click()
    p.locator('input[type=file]').set_input_files([{'name': 'cup.heic', 'mimeType': 'image/heic', 'buffer': Path('../media/test/fixture.heic').read_bytes()}, {'name': 'sample.png', 'mimeType': 'image/png', 'buffer': image}])
    p.locator('[name=caption]').fill('At the long table')
    p.locator('.compose button[type=submit]').click()
    p.locator('.quoted').last.wait_for()
    p.locator('.stream [data-heic]').last.wait_for()
    see(p, 'messages')
    fits(p)
    p.locator('.quicktools a[data-open="gallery"]').click()
    p.locator('.drawer #gallery-list [data-heic]').last.click()
    ready(p, "document.querySelector('#photo img').naturalWidth > 0", timeout=9000)
    print('HEIC preview dimensions', p.locator('#photo img').evaluate('x=>[x.naturalWidth,x.naturalHeight]'))
    p.keyboard.press('Escape')
    assert p.locator('.drawer').is_visible()
    p.locator('#gallery-list .thumb:not([data-heic])').last.click()
    ready(p, "document.querySelector('#photo img').naturalWidth > 0")
    p.keyboard.press('Escape')
    p.keyboard.press('Escape')
    p.locator('.drawer').wait_for(state='detached')
    assert p.get_by_role('button', name='Exit full screen').is_visible()
    p.keyboard.press('Escape')
    assert p.get_by_role('button', name='Full screen', exact=True).is_visible()
    p.locator('.quicktools a[data-open="gallery"]').click()
    print('Gallery, reply and image dialog OK')
    submit(p, '#gallery-list figure:last-of-type button')
    second.locator('#projector img').wait_for()
    second.set_viewport_size({'width': 1220, 'height': 840})
    fits(second)
    see(second, 'table')
    submit(p, '#projector button')
    check_history(p)
    check_history(p, 390, 844)
    p.locator('#recap > summary').click()
    p.locator('#recap textarea').fill('This local test conversation was a success.')
    submit(p, '#recap form[data-action=recap] button')
    p.locator('#recap > summary').click()
    p.locator('#recap details summary').click()
    p.locator('#recap [name=publicTitle]').fill('Public tea notes')
    submit(p, '#recap form[data-action=publish] button')
    plain = page(False, 320, 750)
    plain.goto(url + '/recaps?plain=1')
    record = plain.locator('.recap-list details').first
    assert not record.evaluate('e=>e.open')
    assert 'Public tea notes' in record.locator('summary').inner_text()
    record.locator('summary').click()
    assert record.locator('.text').is_visible()
    record.locator('a.link').click()
    assert plain.locator('.recap-list details[open] .text').is_visible()
    record.locator('summary').click()
    assert not record.locator('.text').is_visible()
    fits(plain)
    old_link = page()
    old_link.goto(url+'/recaps?lang=lzh#recap-'+meeting.rsplit('/',1)[-1])
    assert old_link.locator('.recap-list details[open] .text').is_visible()
    old_link.close()
    print('Public recap, legacy deep link and plain text OK')
    plain.goto(url + '/?plain=1')
    login(plain)
    plain.goto(meeting + '?plain=1')
    check_header(plain, plain=True)
    assert not plain.locator('#fullscreen').is_visible()
    plain.locator('.message .reply').first.click()
    plain.locator('#write').fill('Thanks for the tea!')
    submit(plain, '.compose button[type=submit]')
    plain.locator('.message .quoted').last.wait_for()
    assert 'Thanks for the tea!' in plain.locator('.message').last.inner_text()
    fits(plain)
    print('No-JS reply OK')
    p.locator('#hosting > summary').click()
    p.locator('#hosting details summary').click()
    submit(p, '#hosting [data-action=close] button')
    assert not p.locator('#write').count()
    print('Close OK')
try:
    run()
    assert not bugs, bugs
finally:
    print('Browser errors', bugs[:5])
    b.close()
    pw.stop()
