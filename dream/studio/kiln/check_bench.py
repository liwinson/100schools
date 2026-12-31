"""Read the comparison through the controls, including equal pairs and fallback."""
from browser import *
def settled(p):
    p.wait_for_function("()=>probe().ready&&!probe().busy&&probe().stamp>0")
    p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))')
    return probe(p)
def bench(b):
    items=json.loads((B/'bench.json').read_text())
    p,e,o=start(b,'Inspect-test',1452,910)
    both=p.locator('#choiceA option').count()==8
    tests=[]
    def snap(name):
        t=settled(p);tests.append(t)
        print(name,t,flush=True)
        capture(p,'compare-'+name)
        if t['style']=='Paint':
            for i,j,h,tri,calls in t['choices']:
                assert i==j
                assert tri==items[j]['triangles'] and calls==items[j]['calls']
        return t
    snap('first')
    p.click('#lift')
    t=snap('lid');assert t['choices'][1][2]>.060
    if both:assert t['choices'][0][2]==0
    move(p,'#view',85,-22,.17,.42)
    assert abs(settled(p)['yaw'])>.2
    p.click('[data-angle="1"]');snap('bottom')
    p.click('[data-style="Depth"]');snap('map')
    p.click('[data-angle="2"]');assert probe(p)['angle']==2
    for n in reversed(range(6 if both else 3)):
        p.click('#lessons')
        if n==1:capture(p,'compare-guides')
        p.locator('#guides button').nth(n).click()
        snap('pair'+str(n))
    p.select_option('#choiceA',index=3)
    p.select_option('#choiceB',index=3)
    snap('same')
    p.click('#view',position={'x':100,'y':160})
    p.keyboard.press('+');p.keyboard.press('l')
    p.wait_for_function("()=>probe().hoist==1")
    assert probe(p)['zoom']>1
    p.click('[data-style="Wire"]');snap('wire')
    p.click('[data-style="Paint"]');p.click('#reset');p.click('button[data-open=about]')
    capture(p,'compare-help')
    p.keyboard.press('Escape')
    finish(p,e,o)
    p,e,o=start(b,'Inspect',390,844,True)
    p.tap('#lift');capture(p,'compare-phone')
    p.tap('[data-style="Depth"]');p.tap('[data-angle="1"]')
    capture(p,'compare-phone-map')
    for w,h in [(320,640),(760,970),(844,390)]:
        p.set_viewport_size(dict(width=w,height=h));capture(p,'compare-'+str(w))
    p.tap('[data-style="Paint"]');capture(p,'compare-lay')
    finish(p,e,o)
    p,e,o=start(b,'Inspect',1280,800,flat=True)
    p.select_option('#choiceA',index=1);p.click('[data-angle="1"]')
    assert not p.is_visible('#view')
    p.click('#lessons');p.locator('#guides button').first.click()
    assert p.is_visible('#legend')
    capture(p,'compare-still');finish(p,e,o)
    return tests
if __name__=='__main__':run('inspector',bench)
