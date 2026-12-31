"""Operate the actual bound book. No probes, no remote pages or file access flags."""
from browser import B,D,capture,start,finish,run
from pathlib import Path
import json,hashlib,time
from playwright.sync_api import expect
code='0Q6W-4YSX-MFA4'
gift=json.loads((Path(__file__).parent/'examples/Traveller.json').read_text())
def check(b):
    p,e,o=start(b,'Crossing',1440,916)
    p.set_default_timeout(65000)
    out=[]
    def overview(p,w,h):
        p.set_viewport_size(dict(width=w,height=h))
        capture(p,'cover-'+str(w))
    for w,h in [(1440,916),(1024,768),(834,1100),(390,844),(320,568),(844,390),(1920,1080)]:
        overview(p,w,h)
    p.set_viewport_size(dict(width=1440,height=916))
    p.click('#info')
    p.keyboard.press('Escape')
    p.click('#openGift')
    def child(page,s,kind='webgl'):
        title={'Kiln':'Old Null','Wheel':'The potter','Ferry':'The ferryman','Inspect':'One pot'}[s]
        t=time.monotonic()
        page.locator('#book[title^="'+title+'"]').wait_for(timeout=60000)
        page.locator('#interim').wait_for(state='hidden',timeout=60000)
        f=page.locator('#book').element_handle().content_frame()
        f.locator('html[data-ready='+kind+']').wait_for(timeout=60000)
        f.evaluate("document.fonts.ready.then(()=>true)")
        width,ww=f.evaluate('[document.documentElement.scrollWidth,innerWidth]')
        assert width<=ww+1,(width,ww,s)
        assert f.locator('#toCover').is_visible()
        out.append([s,ww,kind,round(time.monotonic()-t,2)])
        print('opened',out[-1],flush=True)
        return f
    def home(page,f):
        f.click('#toCover')
        page.locator('#cover').wait_for()
        assert page.locator('#book').count()==0
    f=child(p,'Wheel')
    f.fill('#enterMark',code);f.click('#applyMark')
    assert p.evaluate('kilnShelf.recipe')==gift
    with p.expect_download() as d:f.click('#glb')
    src=B/'wheel/Traveller.glb'
    assert Path(d.value.path()).read_bytes()==src.read_bytes()
    assert f.inner_text('#setting')=='Take to tea'
    capture(p,'book-Wheel')
    for width,height in [(1152,760),(965,715),(844,390),(390,830)]:
        p.set_viewport_size(dict(width=width,height=height))
        assert f.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        expect(f.locator('#setting')).to_be_in_viewport()
        capture(p,'wheel-bound-'+str(width))
    p.set_viewport_size(dict(width=1440,height=916))
    f.click('#setting')
    f=child(p,'Kiln')
    expect(f.locator('#bring')).to_have_attribute('aria-pressed','true')
    assert p.evaluate('kilnShelf.cup')==gift
    f.locator('html[data-key=Reeds]').wait_for()
    capture(p,'book-Kiln')
    f.click('#side')
    f.locator('html[data-mode=pour]').wait_for()
    f.click('#clue');f.click('#step1');f.click('#main')
    f.locator('html[data-found="110"]').wait_for()
    expect(f.locator('#main')).to_have_text('Light the way home')
    assert 'The tea is ready' in f.inner_text('#poem')
    f.click('#main')
    assert all(p.evaluate('kilnShelf.tasks'))
    capture(p,'book-Last')
    f.click('#third')
    f=child(p,'Ferry')
    f.click('[data-n="1"]');f.click('#fold')
    capture(p,'book-Ferry')
    home(p,f)
    capture(p,'book-return')
    p.click('[data-page=Inspect]')
    f=child(p,'Inspect')
    home(p,f)
    p.click('[data-page=Kiln]')
    f=child(p,'Kiln')
    expect(f.locator('#bring')).to_have_attribute('aria-pressed','true')
    assert f.locator('html').get_attribute('data-found')=='111'
    f.click('#bring');f.click('#goWheel')
    f=child(p,'Wheel')
    assert p.evaluate('kilnShelf.recipe')==gift
    f.click('#presets-Moon')
    assert f.inner_text('#setting')=='Fit a cup'
    f.click('#setting')
    assert f.inner_text('#setting')=='Take to tea'
    home(p,f)
    finish(p,e,o)
    p,e,o=start(b,'Crossing',320,620,touch=True)
    p.tap('#begin')
    f=child(p,'Wheel')
    f.tap('#post');f.wait_for_selector('#sendCard:enabled')
    f.tap('[data-close][aria-label="Close postcard"]')
    for tab in ['Form','Send','Art']:
        f.tap('#go'+tab)
        button=f.locator('#setting')
        assert button.is_visible() and button.inner_text()=='Take to tea'
        expect(button).to_be_in_viewport()
    capture(p,'book-phone-cta')
    f.tap('#setting')
    f=child(p,'Kiln')
    capture(p,'book-small')
    home(p,f)
    p.tap('[data-page=Ferry]')
    f=child(p,'Ferry');home(p,f)
    p.tap('[data-page=Inspect]')
    f=child(p,'Inspect');home(p,f)
    finish(p,e,o)
    p,e,o=start(b,'Crossing',1130,810,flat=True)
    for k in ['Wheel','Kiln','Ferry','Inspect']:
        p.click('[data-page='+k+']')
        f=child(p,k,'still')
        if k=='Wheel':assert 'Take to tea' not in f.inner_text('#setting')
        if k=='Kiln':assert not f.is_visible('#bring')
        home(p,f)
    finish(p,e,o)
    return dict(gift=code,sha256=hashlib.sha256(src.read_bytes()).hexdigest(),opens=out)
if __name__=='__main__':run('crossing',check)
