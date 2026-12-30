"""Companion checks against the ordinary built page. No private sessions or model services."""
import json
import math
from playwright.sync_api import expect


def pose(page):
    return page.locator('body').get_attribute('data-pose')


def settle(page):
    page.evaluate('() => new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))')


def pet_scene(page, touch=False):
    pet = 'isaac' if touch else 'biscuit'
    panel = page.locator('#campus-talk')
    view = page.locator('#view')
    prompt = page.locator('#talk-near')
    page.select_option('#places', 'companion:'+pet)
    settle(page)
    before = pose(page)
    assert json.loads(before)['campus']
    expect(panel).to_be_hidden()
    expect(prompt).to_be_visible()
    label = prompt.inner_text()
    assert pet.lower() in label.lower(), label
    # The finder centres a legal public viewing angle without activating a character.
    # Let the browser dispatch a real mouse or touch event to the visible model.
    if touch:
        view.tap()
    else:
        view.click()
    expect(panel).to_be_visible()
    expect(panel.locator('#talk-name')).to_be_focused()
    assert pet in panel.locator('#talk-name').inner_text().lower()
    assert 'scripted' in panel.inner_text().lower()
    page.keyboard.press('w')
    initial = panel.locator('#talk-words').inner_text()
    item = panel.locator('#talk-choices button').first
    item.tap() if touch else item.click()
    expect(item).to_have_attribute('aria-pressed','true')
    assert panel.locator('#talk-words').inner_text()!=initial
    assert panel.evaluate('p=>p.scrollWidth<=p.clientWidth+1')
    assert page.locator('#public-window').is_hidden()
    assert page.locator('#meeting-window').is_hidden()
    page.keyboard.press('Escape')
    expect(panel).to_be_hidden()
    expect(view).to_be_focused()
    assert pose(page)==before
    if touch:
        prompt.tap()
    else:
        page.keyboard.press('Enter')
    expect(panel).to_be_visible()
    assert panel.locator('#talk-words').inner_text()==initial
    page.click('#talk-story')
    expect(panel).to_be_hidden()
    expect(page.locator('#book-window')).to_be_visible()
    page.locator('#book-window .reader-close').click()
    expect(page.locator('#book-window')).to_be_hidden()
    assert pose(page)==before
    print('PASS',pet,'touch' if touch else 'desktop','finder, character, reply, focus, story',flush=True)


def tea_scene(page):
    # The first cushion faces the counter. Its centre line crosses the public
    # tray below Old Null's face. Exercise both keyboard access and mouse rays.
    page.select_option('#seat-choice','1')
    settle(page)
    before = pose(page)
    assert json.loads(before)['seat']==1
    panel = page.locator('#campus-talk')
    expect(panel).to_be_hidden()
    expect(page.locator('#talk-near')).to_contain_text('Old Null')
    page.focus('#view')
    page.keyboard.press('Enter')
    expect(panel).to_be_visible()
    expect(panel.locator('#talk-name')).to_contain_text('Old Null')
    page.click('#talk-leave')
    expect(panel).to_be_hidden()
    assert page.locator('#status').inner_text()!='Serving tea at the counter.'
    # Project the actual upper-body target (-2.67,1.32,-3.97) from seat one.
    p = json.loads(before)
    x,y,z=-2.67-p['x'],1.32-p['eye'],-3.97-p['z']
    pitch=-.14
    depth=-z*math.cos(pitch)+y*math.sin(pitch)
    vertical=z*math.sin(pitch)+y*math.cos(pitch)
    page.locator('#view').scroll_into_view_if_needed()
    box=page.locator('#view').bounding_box()
    scale=box['height']/2/math.tan(math.radians(34))/depth
    page.mouse.click(box['x']+box['width']/2+x*scale,box['y']+box['height']/2-vertical*scale)
    expect(panel).to_be_visible()
    expect(panel.locator('#talk-name')).to_contain_text('Old Null')
    page.click('#talk-pour')
    expect(panel).to_be_hidden()
    expect(page.locator('#status')).to_have_text('Serving tea at the counter.')
    assert pose(page)==before and page.locator('#meeting-window').is_hidden()
    print('PASS Old Null, voluntary tea from the first cushion',flush=True)
