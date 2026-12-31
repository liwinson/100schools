
"""Exercise the standalone edition, including exports from check_wheel.py."""
from browser import *
import time
W=B/'wheel'
def stable(p):p.wait_for_function('document.documentElement.dataset.steady==="true"',timeout=60000)
def lit(p,f):p.wait_for_function(f,timeout=60000)
def clickModel(p,item):
    c=p.locator('#work').bounding_box()
    x,y=probe(p)['anchors'][item]
    p.mouse.click(c['x']+c['width']*x,c['y']+c['height']*y)
    lit(p,'probe().item==="'+item+'"')
def seat(p,m):
    p.click('#bring');p.set_input_files('#cupFile',W/m)
    lit(p,'probe().guest?.height===80')
    assert probe(p)['guest']==json.loads((W/'Saved.json').read_text())
def report(p):return p.evaluate('document.documentElement.dataset')
def experiment(b):
    requireFiles=[W/'Saved.json',W/'Saved.glb',W/'Vase.glb']
    for x in requireFiles:assert x.exists(), 'Run check_wheel.py first.'
    out={}
    p,e,o=start(b,'Kiln-test',w=1470,h=925)
    capture(p,'table')
    out['start']=probe(p)
    assert out['start']['physics']['overlaps']==[]
    # Main shortcut out of story order may count a completed pour. It should
    # never reveal the visitor without discovering the far bank first.
    p.click('#main');p.click('#clue')
    assert p.is_disabled('#step3')
    p.keyboard.press('Escape');p.click('#back')
    lit(p,"probe().which==='whole'&&!!probe().anchors.Moon")
    clickModel(p,'Moon')
    p.click('#main')
    lit(p,'probe().tasks[0]&&probe().tasks[1]')
    assert p.inner_text('#main').strip()=='Light the way home'
    assert 'The tea is ready' in p.inner_text('#poem')
    capture(p,'table-Moon-action')
    p.click('#clue');p.click('#step3')
    lit(p,'probe().lit && probe().which==="home"')
    capture(p,'table-home')
    p.click('#main');assert not probe(p)['lit']
    p.click('#main');p.click('#side');p.click('#back')
    for n in ['warm','rain','ferry','day']:
        p.click('#'+n);assert probe(p)['light']==n
        if n=='warm':capture(p,'table-warm')
    for k in ['Tide','Crane','Rain','Reeds','Lotus','Weave','Plum']:
        p.click('#slot'+k);p.click('#main')
        assert probe(p)['item']==k
        if k in ['Tide','Crane','Plum']:
            lit(p,'probe().lift===1')
            p.click('#main');lit(p,'probe().lift===0')
        if k=='Reeds':lit(p,'probe().cupFull===0')
        if k=='Rain':lit(p,'probe().stay>=2.3')
        p.click('#detail');p.click('#mark')
        lit(p,'probe().mark')
        p.click('#main');assert not probe(p)['mark']
    p.click('#back');p.click('#side')
    assert probe(p)['which']=='arrange'
    capture(p,'table-arrange')
    ux,uy=probe(p)['anchors']['Rain']
    move(p,'#work',46,-52,ux,uy)
    assert probe(p)['chosen']=='Rain'
    p.keyboard.press('2');p.keyboard.press('ArrowRight')
    st=probe(p)['physics']
    assert st['points']['Lotus']!=[0,0],st
    p.click('#side')
    assert all(n==[0,0] for n in probe(p)['physics']['points'].values())
    out['stress']=p.evaluate('kilnTest.stress(10000)')
    assert 'problem' not in out['stress'],out
    print('Ten thousand attempted moves',out['stress'],flush=True)
    p.click('#back')
    p.click('#bring')
    p.set_input_files('#cupFile',W/'Vase.glb')
    lit(p,'document.getElementById("guestError").textContent.includes("height")')
    assert not probe(p)['guest']
    p.click('#tryCup')
    lit(p,'probe().guest?.height===86')
    capture(p,'table-sample')
    p.click('#main')
    lit(p,'probe().cupFull===0')
    p.click('#third');assert probe(p)['mark']
    p.click('#main')
    seat(p,'Saved.json')
    capture(p,'table-guest')
    p.click('#side')
    for pot in ['Tide','Plum']:
        if pot=='Plum':p.click('#side')
        for t in [0,.43,1]:
            p.evaluate('t=>kilnTest.setTime(t)',t)
            v=probe(p)
            assert v['guest']['height']==80 and v['pot']==pot
            if t==.43:
                assert v['frame']['stream'],v
                capture(p,'table-guest-'+pot)
            if t==1:assert abs(v['frame']['height']-.083)<.0001
            p.evaluate('kilnTest.continue()')
    seat(p,'Saved.glb')
    p.click('#back');p.click('#side');p.keyboard.press('2');p.keyboard.press('ArrowDown')
    out['custom']=probe(p)
    p.click('#main')
    capture(p,'table-guest-whole')
    p.click('#bring');p.click('#removeCup')
    assert not probe(p)['guest']
    assert p.is_visible('#detail') and p.locator('#pieceNo').inner_text()=='02 / 08'
    p.keyboard.press('Escape')
    if p.is_visible('#live'):
        p.click('#live');capture(p,'table-compare')
        stops=[]
        for i in range(4):
            p.keyboard.press('ArrowLeft')
            stops.append(p.locator('#where').inner_text())
            p.click('#before');a=p.locator('#seatImage').get_attribute('src')
            p.click('#after');assert p.locator('#seatImage').get_attribute('src')!=a
        assert len(set(stops))==4
        p.keyboard.press('Escape')
        out['room']=stops
    p.click('#bring');p.fill('#teaMark','0Q6W-4YSX-MFA4');p.click('#codeCup button')
    lit(p,'probe().guest?.height===80')
    assert probe(p)['guest']==json.loads((W/'Saved.json').read_text())
    p.click('#bring');p.click('#removeCup')
    seat(p,'Saved.png')
    p.click('#bring');p.click('#removeCup')
    # WebGL context loss also falls back when a custom guest was active.
    seat(p,'Saved.glb');p.evaluate('kilnTest.release()')
    lit(p,'document.documentElement.dataset.ready==="still"')
    assert p.is_hidden('#bring')
    p.click('#slotReeds');p.click('#main');p.wait_for_selector('#detailDialog[open]')
    finish(p,e,o)
    p,e,o=start(b,'Kiln',390,844,touch=True)
    assert not p.evaluate('Boolean(window.probe||window.kilnTest)')
    p.tap('#clue');p.tap('#step1');p.tap('#main')
    lit(p,'document.documentElement.dataset.found==="100"')
    p.tap('#clue');p.tap('#step2')
    assert p.inner_text('#main').strip()=='Light the way home'
    capture(p,'table-phone-porch')
    p.tap('#main')
    assert report(p)['found']=='111'
    capture(p,'table-phone-home')
    assert p.is_visible('#clue')
    p.tap('#bring');p.tap('#tryCup')
    lit(p,'document.documentElement.dataset.key==="Reeds"')
    for w,h in [(320,588),(390,844),(745,1040),(810,404),(1120,652)]:
        p.set_viewport_size(dict(width=w,height=h))
        capture(p,'table-cup-'+str(w))
        assert not p.evaluate('''Array.from(document.querySelectorAll("button, h1")).filter(b=>b.getBoundingClientRect().width>0&&b.getBoundingClientRect().right>innerWidth+.1).map(b=>b.id)''')
    finish(p,e,o)
    p,e,o=start(b,'Kiln',850,728,flat=True)
    assert p.is_hidden('#bring')
    p.click('#main');p.click('#main');p.click('#clue');p.click('#step2')
    p.click('#clue');p.click('#step3')
    assert report(p)['found']=='111'
    p.click('#main');assert report(p)['found']=='000'
    p.click('#slotTide');p.click('#main');p.click('#side')
    capture(p,'table-still')
    finish(p,e,o)
    return out
def animate(b):
    p,e,o=start(b,'Kiln-test',820,645,anim=True)
    p.click('#audio');assert not probe(p)['sound']['active']
    p.click('#audio')
    seat(p,'Saved.glb')
    p.evaluate("""() => {
        window.teaEvents=[]
        const start=AudioBufferSourceNode.prototype.start
        AudioBufferSourceNode.prototype.start=function(...args){
            window.teaEvents.push([probe().stream,this.buffer.duration])
            return start.apply(this,args)
        }
    }""")
    p.click('#side')
    startAt=time.monotonic()
    lit(p,'probe().stream>.25 && probe().stream<.74')
    mid=probe(p)
    assert p.evaluate('teaEvents.length')==0
    assert mid['frame']['stream'] and mid['pot']=='Tide'
    lit(p,'probe().stream===1 && probe().tasks[1]')
    end=probe(p)
    elapsed=time.monotonic()-startAt
    events=p.evaluate('teaEvents')
    assert len(events)==1 and .813<=events[0][0]<.93 and events[0][1]<.5,events
    assert 6.55<=elapsed<=15.2,elapsed
    assert end['frame']['height']>.0829 and set(end['sound']['clips'])=={'lid','drop','tea'},end
    print('Pour finished after',elapsed,'seconds in the software browser',flush=True)
    p.click('#side');lit(p,'probe().stream>0 && probe().stream<1')
    p.click('#main');lit(p,'probe().stream===1')
    p.click('button[data-open=help]');p.click('#quiet');p.keyboard.press('Escape')
    assert p.is_hidden('#play')
    assert p.evaluate('teaEvents')==events
    finish(p,e,o)
    return {'elapsed':elapsed,'teaEvents':events,'mid':mid,'end':end}
if __name__=='__main__':
    if '--motion' in sys.argv:run('table-motion',animate)
    else:run('table',experiment)
