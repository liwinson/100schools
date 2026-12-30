"""Run with Playwright and tests/guest-server.mjs. Local fake audio only."""
import os,time,sys,subprocess,json
from pathlib import Path
from playwright.sync_api import sync_playwright
folder=Path('build/check');folder.mkdir(exist_ok=True,parents=True)
server=subprocess.Popen(['node','tests/guest-server.mjs'],stdout=subprocess.PIPE,text=True)
def test():
 base=server.stdout.readline().strip()
 assert base.startswith('http://127.0.0.1:'),base
 events=[]
 with sync_playwright() as pw:
    with pw.chromium.launch(executable_path=os.environ.get('DREAM_CHROME'),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--no-sandbox','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--autoplay-policy=no-user-gesture-required']) as br:
      def visitor(i):
        p=br.new_page(viewport={'width':1110,'height':760},device_scale_factor=.55,reduced_motion='reduce',permissions=['microphone'])
        p.set_default_timeout(185000)
        p.on('pageerror',lambda e:events.append(str(e)))
        p.on('console',lambda m:print('error',m.text[:400]) if m.type=='error' else None)
        p.on('websocket',lambda w:w.on('framereceived',lambda d:events.append(i) if isinstance(d,bytes) else None))
        p.add_init_script("""const voices=[{lang:'en-US',name:'Test',localService:true}];
         window.uttered=[];
         Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>voices,speak:u=>window.uttered.push(u.text),cancel:()=>{}}});
         Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class{constructor(text){this.text=text;}}});
         window.media=[];
         const gum=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
         navigator.mediaDevices.getUserMedia=async x=>{const m=await gum(x);media.push(m);return m};
         """)
        p.goto(base,wait_until='domcontentloaded')
        return p
      def click(p,id):p.evaluate('e=>document.getElementById(e).click()',id)
      a=visitor(1);b=visitor(2)
      for i,p in enumerate([a,b]):
        p.wait_for_function("document.body.dataset.ready==='yes'&&!document.querySelector('.dream-opening')||!document.querySelector('#viewport-error').hidden")
        assert p.locator('#viewport-error').is_hidden(),p.locator('#viewport-error').text_content()
        click(p,'public-toggle');click(p,'public-join')
        p.wait_for_function("document.querySelector('#public-name').textContent.startsWith('Guest ')")
        print('guest',i,'ready',flush=True)
      b.wait_for_function("document.querySelector('#public-context').textContent.includes('2 HERE')")
      click(b,'public-read')
      def say(p,v):p.evaluate("v=>{document.querySelector('#public-draft').value=v;document.querySelector('#public-send').requestSubmit()}",v)
      say(a,'synthetic pond test')
      b.wait_for_function("uttered.includes('synthetic pond test')")
      assert b.locator('#public-list p').first.text_content()=='synthetic pond test'
      click(b,'public-stop')
      a.evaluate("()=>{const c=document.querySelector('#hue-left');c.value='#ff6311';c.dispatchEvent(new Event('input'))}")
      a.wait_for_timeout(400)
      assert a.evaluate("localStorage.getItem('dream-wisp-v1').includes('#ff6311')")
      click(a,'public-mic')
      a.wait_for_function("document.querySelector('#public-mic').getAttribute('aria-pressed')==='true'||!document.querySelector('#public-note').hidden")
      assert a.locator('#public-mic').get_attribute('aria-pressed')=='true',a.locator('#public-note').text_content()
      for _ in range(120):
        b.wait_for_timeout(200)
        if 2 in events:break
      print('received',events.count(2),'voice packets',flush=True)
      assert 2 in events
      assert not events.count(1)
      a.screenshot(path=str(folder/'mic.png'))
      click(a,'meeting-toggle')
      a.wait_for_function("media.length>0&&media.every(m=>m.getTracks().every(t=>t.readyState==='ended'))")
      assert a.locator('#public-window').is_hidden() and a.locator('#public-list p').count()==0
      assert a.locator('#public-draft').input_value()==''
      assert not a.evaluate("JSON.stringify([localStorage,sessionStorage]).includes('synthetic pond test')")
      b.wait_for_function("document.querySelector('#public-context').textContent.includes('1 HERE')")
      assert b.locator('#public-list p').count()==1
      click(b,'public-leave')
      assert not b.locator('#public-list p').count()
      errors=[e for e in events if isinstance(e,str)]
      assert not errors,errors
      print('Two browsers • public text, simulated local TTS, palette, synthetic mic, server relay, private cutover and storage passed')
try:test()
finally:server.terminate();server.wait(timeout=8)
