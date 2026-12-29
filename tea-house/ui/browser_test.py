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

def run():
    p = page()
    p.goto(url + '/')
    if p.url == url + '/':
        p.locator('#cat-button').click()
        ready(p, "document.getElementById('online').textContent==='Connected'")
        see(p, 'desk')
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
        see(p, 'phone', True)
        fits(p)
        p.goto(url + '/')
        login(p)
        p.goto(url + '/manage')
        fits(p)
        see(p, 'host')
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
            fits(p)
    meeting = p.url.split('?')[0]
    p.set_viewport_size({'width': 390, 'height': 844})
    second = p.context.new_page()
    second.set_default_timeout(5200)
    second.goto(meeting + '?lang=lzh')
    ready(second, "document.getElementById('online').textContent==='相通'")
    second.locator('#write').fill('draft in a second window')
    p.locator('#write').fill('Is it time for tea? <b>Hello</b>')
    p.locator('#write').press('Control+Enter')
    p.locator('.message').first.wait_for()
    second.locator('.message').first.wait_for()
    assert second.locator('#write').input_value() == 'draft in a second window'
    assert not p.locator('.text b').count()
    print('WebSocket, draft preservation and markup escaping OK')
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
    p.locator('#gallery-list [data-heic]').last.click()
    ready(p, "document.querySelector('dialog img').naturalWidth > 0", timeout=9000)
    print('HEIC preview dimensions', p.locator('dialog img').evaluate('x=>[x.naturalWidth,x.naturalHeight]'))
    p.keyboard.press('Escape')
    p.locator('#gallery-list .thumb:not([data-heic])').last.click()
    ready(p, "document.querySelector('dialog img').naturalWidth > 0")
    p.keyboard.press('Escape')
    print('Gallery, reply and image dialog OK')
    submit(p, '#gallery-list figure:last-of-type button')
    second.locator('#projector img').wait_for()
    second.set_viewport_size({'width': 1220, 'height': 840})
    fits(second)
    see(second, 'table')
    submit(p, '#projector button')
    p.locator('#recap > summary').click()
    p.locator('#recap textarea').fill('This local test conversation was a success.')
    submit(p, '#recap form[data-action=recap] button')
    p.locator('#recap > summary').click()
    p.locator('#recap details summary').click()
    p.locator('#recap [name=publicTitle]').fill('Public tea notes')
    submit(p, '#recap form[data-action=publish] button')
    plain = page(False, 320, 750)
    plain.goto(url + '/recaps?plain=1')
    assert plain.locator('.journal article h2').first.inner_text() == 'Public tea notes'
    fits(plain)
    print('Public recap and plain text OK')
    plain.goto(url + '/?plain=1')
    login(plain)
    plain.goto(meeting + '?plain=1')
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
