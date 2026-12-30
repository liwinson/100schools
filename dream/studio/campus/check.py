"""Local test only. No production URL, cookies, attendance or message writes."""
import io,sys,os,time,json,math,hashlib
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont,ImageStat
from playwright.sync_api import sync_playwright
sys.path.insert(0,'tests')
from browser import ROOT,serve
from companions import pet_scene,tea_scene
out=ROOT/'build/walk'
out.mkdir(parents=True,exist_ok=True)
report={'source':os.getenv('GITHUB_SHA'),'pages':{},'views':{},'requests':[]}
def hashes():
    return {name:hashlib.sha256((ROOT/'site'/name).read_bytes()).hexdigest()
            for name in (ROOT/'campus/manifest.txt').read_text().splitlines()}
report['sha256']=hashes()
errors=[]
def pose(p):
    return json.loads(p.locator('body').get_attribute('data-pose'))
def settle(p):
    p.wait_for_function("""()=>{const d=document.body.dataset;return d.submitted && JSON.stringify(JSON.parse(d.submitted).pose)===d.pose}""",timeout=165000)
    p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')
def take(p,filename):
    settle(p)
    raw=p.locator('#view').screenshot(timeout=165000)
    im=Image.open(io.BytesIO(raw)).convert('RGB')
    im.thumbnail((1536,1024))
    im.save(out/(filename+'.jpg'),quality=90)
    data=json.loads(p.locator('body').get_attribute('data-submitted'))
    report['views'][filename]=data
    print(filename,data,flush=True)
    assert sum(ImageStat.Stat(im).stddev)>25,'Empty frame'
def open_page(br,url,label,w=1520,h=940):
    p=br.new_page(viewport={'width':w,'height':h},reduced_motion='reduce',has_touch=w<500,is_mobile=w<500)
    p.set_default_timeout(165000)
    if os.getenv('DREAM_TEST_DPR'):
        p.add_init_script("Object.defineProperty(window,'devicePixelRatio',{value:%f})"%float(os.environ['DREAM_TEST_DPR']))
    p.on('pageerror',lambda ex:(errors.append(str(ex)),print('PAGE ERROR',str(ex)[:280])))
    p.on('console',lambda m:print('console',m.type,m.text[:360]) if m.type in ('error','warning') else None)
    t=time.time()
    p.goto(url,timeout=120000)
    p.wait_for_function("""()=>document.body.dataset.ready==='yes'&&!document.querySelector('.dream-opening')||!document.querySelector('#viewport-error').hidden""",timeout=120000)
    assert p.locator('#viewport-error').is_hidden(),p.locator('#viewport-error').text_content()
    d=p.evaluate('()=>({...document.body.dataset})')
    assert d['studio']=='ready' and d['artReady']=='yes',(label,d)
    if label!='original':assert d.get('lettering')=='seal',(label,d)
    report['pages'][label]={'startup_seconds_software':round(time.time()-t,2),'baked':d.get('bakedReceivers'),'geometry':d.get('campusGeometry')}
    print(label,report['pages'][label])
    return p
def choose(p,i):
    p.select_option('#places',str(i))
    settle(p)
def step(p,*segments):
    p.evaluate("""path=>{
        for(const [id,n] of path){
            for(let i=0;i<n;i++)document.getElementById(id).click();
        }
    }""",segments)
    settle(p)
    return pose(p)
def middle(p):
    b=p.locator('#view').bounding_box()
    p.mouse.click(b['x']+b['width']*.5,b['y']+b['height']*.5)
def annotate():
    im=Image.open(out/'survey.jpg')
    pen=ImageDraw.Draw(im)
    def at(x,z):return ((.5+x/148)*im.width,(.5+(z+13)/116)*im.height)
    for x,z,dx,dz in [(-16,0,1,0),(16,0,-1,0),(0,-14,0,1),(4,-26,0,-1),(0,29,0,-1),(0,20,0,-1),(22,21,-1,0),(42,-42,0,-1)]:
        for sz,color in [(1.22,'#383427'),(1,'#ffde90')]:
            pen.polygon([at(x+sz*(u*dx-v*dz),z+sz*(u*dz+v*dx)) for u,v in [(-.5,-.38),(2,-.38),(2,-1.14),(3.7,0),(2,1.14),(2,.38),(-.5,.38)]],fill=color)
    pen.text(at(42,-42),'N',fill='#ffdf8d',stroke_width=2,stroke_fill='#292821',anchor='mt',font_size=22)
    pen.line([at(27,35),at(37,35)],width=5,fill='white')
    pen.text(at(32,34),'10 m',anchor='mb',font_size=16,stroke_width=2,stroke_fill='#292821')
    im.save(out/'entrances.jpg',quality=93)
def make_sheet():
    names=['gate','atrium','signpost','quad','library','commons','house','interior','seated','garden','bridge','entrances']
    tileW,tileH=500,300
    im=Image.new('RGB',(tileW*3,4*tileH),'#f5efdf')
    d=ImageDraw.Draw(im)
    try:font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf',19)
    except:font=ImageFont.load_default()
    for j,name in enumerate(names):
        a=Image.open(out/(name+'.jpg'))
        a.thumbnail((tileW-10,tileH-38))
        x,y=(j%3)*tileW,(j//3)*tileH
        im.paste(a,(x+(tileW-a.width)//2,y+4))
        d.text((x+10,y+tileH-32),name.title(),font=font,fill='#263b34')
    im.save(out/'walk.jpg',quality=88)
with serve() as url,sync_playwright() as pw:
    with pw.chromium.launch(executable_path=os.getenv('DREAM_CHROME'),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']) as br:
        p=open_page(br,url,'desktop')
        assert pose(p)['z']==35
        for i,name in [(0,'gate'),(1,'atrium'),(2,'signpost'),(3,'quad'),(4,'library'),(5,'commons'),(6,'house'),(7,'west'),(8,'east'),(9,'patio'),(20,'seated'),(10,'garden'),(11,'bridge'),(12,'bank'),(14,'yard'),(15,'map')]:
            choose(p,i);take(p,name)
        # Exercise the Signpost from its standing stop. Its Tea House arm
        # is projected through the same yaw, incline and field of view as the player.
        choose(p,2)
        bb=p.locator('#view').bounding_box()
        dx,dz,dy=-1.06-pose(p)['x'],14.71-pose(p)['z'],2.88-pose(p)['eye']
        yaw=pose(p)['turn']*math.pi/6
        horiz=dx*math.cos(yaw)-dz*math.sin(yaw)
        camZ=dx*math.sin(yaw)+dz*math.cos(yaw)
        depth=-camZ*math.cos(.157)+dy*math.sin(.157)
        vert=camZ*math.sin(.157)+dy*math.cos(.157)
        scale=.5*bb['height']/math.tan(math.radians(34))/depth
        p.mouse.click(bb['x']+bb['width']*.5+horiz*scale,bb['y']+bb['height']*.5-vert*scale)
        assert pose(p)['z']==-10.6 and pose(p)['x']==0,'Signpost arm did not land at the entrance'
        p.click('#atlas')
        p.wait_for_function("()=>document.querySelector('#illustration img').naturalWidth>1000")
        original=(ROOT/'site/campus-v7.png').read_bytes()
        digest=p.locator('#illustration img').evaluate("""async img=>{
           const body=await (await fetch(img.src)).arrayBuffer();
           const hash=await crypto.subtle.digest('SHA-256',body);
           return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')
        }""")
        assert digest==hashlib.sha256(original).hexdigest()
        print('PASS illustrated map matches the original',digest)
        p.keyboard.press('Escape')
        mode=['closed']
        def roster(route):
            report['requests'].append(route.request.method+' '+route.request.url.split('/chat-api/')[1])
            assert route.request.url.endswith('/rooms') and route.request.method=='POST'
            if mode[0]=='error':return route.fulfill(status=503,json={})
            route.fulfill(json={'closedHall':mode[0]=='closed','rooms':[{'id':'patio','phase':'open','scope':'public','title':'The Patio'}]})
        p.route('**/chat-api/**',roster)
        pet_scene(p)
        choose(p, 'companion:old-null')
        assert pose(p)['z']==-10.6 and not report['requests']  # front door only
        # From the south side at x=4, the hidden northern door is directly
        # in line. A level click must stop against the building.
        choose(p,6)
        a=step(p,['right',3],['forward',27],['left',3])
        box=p.locator('#view').bounding_box()
        p.mouse.click(box['x']+box['width']*.5,box['y']+box['height']*.667)
        settle(p)
        assert not report['requests'] and pose(p)==a,'Selected a hidden rear target'
        choose(p,6);middle(p)
        p.wait_for_function("()=>document.querySelector('#status').textContent.includes('unavailable')",timeout=45000)
        assert pose(p).get('campus')
        take(p,'closed')
        for turn,opposite in [('left','right'),('right','left')]:
            choose(p,6)
            a=step(p,[turn,3],['forward',56],[opposite,3],['forward',116],[opposite,3],['forward',56],[turn,3])
            print('walked',turn,a)
            assert a['campus'] and abs(a['x'])<.1 and abs(a['z']+28)<.1
            p.click('#go-pond');assert pose(p)['seat']==20
            p.click('#rise');assert pose(p)['seat']==0
        assert report['requests']==['POST rooms']
        mode[0]='error';p.click('#go-tea')
        p.wait_for_function("()=>document.querySelector('#status').textContent.includes('unavailable')")
        assert pose(p).get('campus')
        mode[0]='open';p.click('#go-tea');p.wait_for_selector('#back-pond')
        assert pose(p)['z']==5.43
        take(p,'interior')
        # Traverse the actual aisle using the same steps available on a phone.
        a=step(p,['right',3],['forward',25],['left',3],['forward',67],['right',3],['forward',7],['left',3],['forward',28])
        print('north threshold',a)
        assert a['campus'] and a['z']==-27.4
        choose(p,9)
        a=step(p,['right',3],['forward',27],['right',3],['forward',10])
        p.wait_for_selector('#back-pond')
        assert pose(p)['turn']==6 and pose(p)['z']==-8.06
        for seat,x in [(15,-1.98),(16,-.18)]:
            p.select_option('#seat-choice',str(seat))
            assert pose(p)['seat']==seat and pose(p)['z']==-7.97 and pose(p)['x']==x
            p.click('#rise')
            assert not pose(p)['seat'] and pose(p)['z']==-6.91
        p.select_option('#seat-choice','3');assert pose(p)['seat']==3
        p.click('#rise');p.click('#back-pond');assert pose(p)['z']==-27.4
        assert report['requests']==['POST rooms']*4, report['requests']
        # Verify that landing, releasing and tabbing away clear the last walk.
        choose(p,0)
        p.focus('#view')
        assert p.evaluate("()=>document.activeElement===document.getElementById('view') && !document.hidden")
        p.keyboard.down('w')
        p.wait_for_function('()=>JSON.parse(document.body.dataset.pose).z<35')
        print('Gate key step',pose(p))
        p.keyboard.up('w')
        before=pose(p);p.wait_for_timeout(240)
        assert pose(p)==before
        p.keyboard.down('w')
        p.focus('#places');p.keyboard.up('w')
        before=pose(p);p.wait_for_timeout(240)
        assert pose(p)==before
        print('PASS initial W step, key release and focus loss')
        p.close()
        p=open_page(br,url+'?survey','survey',1480,1160)
        take(p,'survey');p.close();annotate();make_sheet()
        p=open_page(br,(ROOT/'Dream-Campus.html').as_uri(),'detached')
        p.click('#go-tea');p.wait_for_selector('#back-pond')
        assert pose(p)['z']==5.43
        p.click('#back-campus');assert pose(p)['z']==-12.9
        assert p.locator('#meeting-toggle').is_hidden()
        p.close()
        p=open_page(br,url,'touch',393,852)
        assert p.evaluate('()=>document.documentElement.scrollWidth<=innerWidth+1')
        note=p.locator('#music-switch')
        assert note.get_attribute('aria-pressed')=='true'
        p.evaluate("""()=>{
            window.firstScoreClip=null;
            const start=HTMLMediaElement.prototype.play;
            HTMLMediaElement.prototype.play=function(){
                 if(this.src.includes('song-'))window.firstScoreClip=this;
                 return start.call(this);
            };
        }""")
        p.tap('#go-pond');assert pose(p)['seat']==20
        p.wait_for_function("()=>window.firstScoreClip && !firstScoreClip.paused && firstScoreClip.currentTime>0",timeout=18000)
        assert note.get_attribute('aria-pressed')=='true'
        note.tap()
        assert note.get_attribute('aria-pressed')=='false'
        assert p.evaluate("()=>localStorage.getItem('dream-music-v1')")== 'off'
        take(p,'mobile')
        pet_scene(p,touch=True)
        p.tap('#go-pond');assert pose(p)['seat']==20
        p.tap('#rise');assert pose(p)['seat']==0
        p.close()
        p=open_page(br,(ROOT/'Tea-House.html').as_uri(),'original')
        assert pose(p)['z']==7.72 and not pose(p).get('campus')
        tea_scene(p)
        assert p.locator('#campus-nav').is_hidden()
        p.close()
assert report["sha256"]==hashes(), "Site changed during walkthrough"
assert not errors,errors
(out/'report.json').write_text(json.dumps(report,indent=2))
print('PASS campus captures, offline + connected gate, touch, Tea House regression')
