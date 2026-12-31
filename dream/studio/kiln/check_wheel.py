
"""Recover a real offline browser download in fresh Node, then bring it to tea."""
from browser import *
from hashlib import sha256
import subprocess
from PIL import Image
HERE=B.parent
W=B/'wheel'
W.mkdir(exist_ok=True)
def digest(f):return sha256(f.read_bytes()).hexdigest()
def save(p,sel,out):
    with p.expect_download() as d:p.click(sel)
    d.value.save_as(out)
    assert not d.value.failure()
def project(p,k):
    return p.evaluate('''k=>{const g=document.querySelector('[data-dim='+k+'] .handle'),r=g.getBoundingClientRect();return [r.left+.5*r.width,r.top+.5*r.height]}''',k)
def check(b):
    p,e,o=start(b,'Wheel-test',1380,878)
    out={}
    capture(p,'wheel')
    q=probe(p)
    assert q['r']['height']==198
    assert p.is_disabled('button#undo') and p.is_disabled('button#redo')
    # The profile must change the model, with one undo entry for the whole drag.
    x,y=project(p,'belly')
    p.mouse.move(x,y);p.mouse.down()
    p.mouse.move(x-16,y+6,steps=5);p.mouse.up()
    v=probe(p)
    assert v['r']['belly']<185 and v['undo']==1,v
    p.keyboard.press('Control+z');assert probe(p)['r']==q['r']
    p.click('#redo');assert probe(p)['r']==v['r']
    x,y=project(p,'height')
    p.mouse.move(x,y);p.mouse.down();p.mouse.move(x,y+32,steps=4);p.mouse.up()
    assert probe(p)['r']['height']<182
    p.click('#rim');p.keyboard.press("ArrowRight")
    p.click('#base');capture(p,'wheel-base')
    p.click('#section');capture(p,'wheel-section')
    assert probe(p)['section'] and not probe(p)['base']
    p.click('#wire');p.click('#quality-Light');capture(p,'wheel-wire')
    assert probe(p)['wire'] and probe(p)['triangles']<4000
    p.click('#reset');move(p,'#pot',-129,51)
    assert abs(probe(p)['orbitA'])>.35
    p.click('#run')
    p.wait_for_function('probe().run && Math.abs(probe().orbitA)>0.65')
    p.click('#run')
    p.click('#presets-Plum');p.click('#glazes-Dawn')
    assert p.locator('#setting').get_attribute('data-fits')=='false'
    save(p,'#glb',W/'Vase.glb')
    p.click('#setting')
    assert probe(p)['r']['glaze']=='Dawn' and probe(p)['r']['height']==79
    p.click('#glazes-Porcelain');p.click('#lobes-8')
    p.click('#quality-Light');p.focus('#shoulder')
    for _ in range(4):p.keyboard.press('ArrowRight')
    p.focus('#height');p.keyboard.press('ArrowUp')
    p.click('#reset')
    assert p.locator('#setting').get_attribute('data-fits')=='true'
    obj=probe(p)['r']
    assert obj['shoulder']==123 and obj['height']==80,obj
    capture(p,'wheel-cup')
    for ext,sel in [('glb','#glb'),('json','#recipe')]:
        save(p,sel,W/('Saved.'+ext))
    p.click('#post');p.wait_for_selector('#sendCard:enabled')
    assert p.input_value('#mark')=='0Q6W-4YSX-MFA4'
    p.fill('#greeting','I kept you a saucer.')
    capture(p,'wheel-card')
    save(p,'#sendCard',W/'Saved.png')
    with Image.open(W/'Saved.png') as im:
        assert im.size==(1440,960) and im.info['Dream wheel']=='0Q6W-4YSX-MFA4'
        im.verify()
    p.keyboard.press('Escape')
    p.click('#presets-Moon');p.click('#open')
    p.fill('#enterMark','0Q6W-4YSX-MFA3');p.click('#applyMark')
    assert 'Check' in p.inner_text('#openStatus')
    p.fill('#enterMark','0q6w 4ysx mfa4');p.click('#applyMark')
    assert probe(p)['r']==obj
    for current in ['Saved.json','Saved.glb','Saved.png']:
        p.click('#chance')
        before=probe(p)['loaded']
        p.set_input_files('#file',W/current)
        # The previous success toast can outlive the next click. Wait for an
        # actual decode, even if a random shape happened to be identical.
        p.wait_for_function("n=>probe().loaded===n+1",arg=before)
        assert probe(p)['r']==obj,(current,probe(p)['r'])
        subprocess.run(['node','throw.mjs',str(W/current),str(W/'Copy.glb'),str(B/'paper')],cwd=HERE,check=True)
        for ext in ['.glb','.json']:
            assert (W/('Copy'+ext)).read_bytes()==(W/('Saved'+ext)).read_bytes(),(ext,current)
        out[current]=dict(sha256=digest(W/current),bytes=(W/current).stat().st_size,identical=True)
    # A delayed read may never replace a more recent shape. Defer one real
    # file in the test tab, change the shape, then resolve its bytes.
    p.evaluate("""()=>{
      const read=File.prototype.arrayBuffer
      File.prototype.arrayBuffer=function(){
        File.prototype.arrayBuffer=read
        return new Promise(r=>{window.releaseRead=()=>read.call(this).then(r)})
      }
    }""")
    prior=probe(p)['loaded']
    p.set_input_files('#file',W/'Saved.glb')
    p.wait_for_function("!!window.releaseRead")
    p.click('#presets-Plum')
    p.evaluate("()=>window.releaseRead()")
    assert probe(p)['loaded']==prior and probe(p)['r']['height']==245
    p.click('button#undo')
    assert probe(p)['r']==obj
    p.click('button#redo')
    assert probe(p)['r']['height']==245
    p.click('button#undo')
    assert probe(p)['r']==obj
    out['recipe']=obj
    # Malformed input must not lose the current form or invoke network, HTML, or code.
    for obj2 in [{**obj,'paint':'</script><img src="file:/" onload=alert(42)>'},{**obj,'height':-20},{**obj,'quality':'constructor'}]:
        p.set_input_files('#file',dict(name='broken.json',mimeType='application/json',buffer=json.dumps(obj2).encode()))
        p.wait_for_selector('#trouble[open]')
        assert probe(p)['r']==obj
        p.keyboard.press('Escape')
    p.click('#presets-Bowl');capture(p,'wheel-bowl')
    for w,h in [(1920,1080),(1440,941),(1220,830),(1280,720),(1138,660),(960,728),(834,1112),(845,390),(390,844),(320,618)]:
        p.set_viewport_size(dict(width=w,height=h))
        if w<=960:p.click('#goForm')
        capture(p,'wheel-'+str(w))
        if w>960:
            d=p.evaluate('''()=>Object.fromEntries(['.nav','.colours','.heading','.saving','.shaping','#lobes','footer'].map(k=>{
             const r=document.querySelector(k).getBoundingClientRect();return [k,[r.top,r.bottom]]}))''')
            assert d['.colours'][0]>=d['.nav'][1] and d['.saving'][0]>=d['#lobes'][1]-0.1,(w,h,d)
            assert min(d['.heading'][0],d['.shaping'][0])>=d['.nav'][1] and max(d['.saving'][1],d['.shaping'][1])<=d['footer'][0]+1,(w,h,d)
        if w<=960:
            p.click('#goArt');capture(p,'wheel-art-'+str(w))
            p.click('#goSend');capture(p,'wheel-send-'+str(w))
    finish(p,e,o)
    p,e,o=start(b,'Wheel',390,844,touch=True)
    assert not p.evaluate('Boolean(window.probe)')
    p.tap('#presets-Cup');p.tap('#goArt');p.tap('#glazes-Celadon')
    p.tap('#panels-River');p.tap('#goSend')
    save(p,'#glb',W/'Phone.glb')
    p.tap('#post');p.wait_for_selector('#sendCard:enabled');capture(p,'wheel-card-phone')
    save(p,'#sendCard',W/'Phone.png');p.keyboard.press('Escape')
    p.tap('#open');capture(p,'wheel-open-phone');p.keyboard.press('Escape')
    p.set_input_files('#file',W/'Saved.glb');p.wait_for_function('document.getElementById("tag").textContent==="Recipe opened"')
    save(p,'#glb',W/'Phone-copy.glb')
    assert digest(W/'Phone-copy.glb')==digest(W/'Saved.glb')
    finish(p,e,o)
    p,e,o=start(b,'Wheel',1230,800,flat=True)
    p.set_input_files('#file',W/'Saved.json')
    p.wait_for_function('document.getElementById("tag").textContent==="Recipe opened"')
    capture(p,'wheel-flat')
    save(p,'#glb',W/'Flat.glb')
    p.click('#post');p.wait_for_selector('#sendCard:enabled')
    save(p,'#sendCard',W/'Flat.png');p.keyboard.press('Escape')
    assert digest(W/'Flat.glb')==digest(W/'Saved.glb')
    finish(p,e,o)
    subprocess.run(['node','validate.mjs',*['wheel/'+s for s in ['Saved.glb','Vase.glb','Phone.glb','Flat.glb']]],cwd=HERE,check=True)
    return out
if __name__=='__main__':run('wheel',check)
