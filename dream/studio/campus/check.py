"""Local test only. No production URL, cookies, attendance or message writes."""
import io,sys,os,time,json
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont,ImageStat
from playwright.sync_api import sync_playwright
sys.path.insert(0,'tests')
from browser import ROOT,serve
out=ROOT/'build/walk'
report={'source':os.getenv('GITHUB_SHA'),'pages':{},'views':{},'requests':[]}
errors=[]
def pose(p):
    return json.loads(p.locator('body').get_attribute('data-pose'))
def settle(p):
    p.wait_for_function("""()=>{const d=document.body.dataset;return d.submitted && JSON.stringify(JSON.parse(d.submitted).pose)===d.pose}""",timeout=25000)
    p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')
def take(p,filename):
    settle(p)
    raw=p.locator('#view').screenshot(timeout=35000)
    im=Image.open(io.BytesIO(raw)).convert('RGB')
    im.thumbnail((1536,1024))
    im.save(out/(filename+'.jpg'),quality=90)
    data=json.loads(p.locator('body').get_attribute('data-submitted'))
    report['views'][filename]=data
    print(filename,data,flush=True)
    assert sum(ImageStat.Stat(im).stddev)>25,'Empty frame'
def open_page(br,url,label,w=1520,h=940):
    p=br.new_page(viewport={'width':w,'height':h},reduced_motion='reduce',has_touch=w<500,is_mobile=w<500)
    p.on('pageerror',lambda ex:(errors.append(str(ex)),print('PAGE ERROR',str(ex)[:280])))
    p.on('console',lambda m:print('console',m.type,m.text[:360]) if m.type in ('error','warning') else None)
    t=time.time()
    p.goto(url,timeout=120000)
    p.wait_for_function("""()=>document.body.dataset.ready==='yes'&&!document.querySelector('.dream-opening')||!document.querySelector('#viewport-error').hidden""",timeout=120000)
    assert p.locator('#viewport-error').is_hidden(),p.locator('#viewport-error').text_content()
    d=p.evaluate('()=>({...document.body.dataset})')
    assert d['studio']=='ready' and d['artReady']=='yes',(label,d)
    report['pages'][label]={'startup_seconds_software':round(time.time()-t,2),'baked':d.get('bakedReceivers'),'geometry':d.get('campusGeometry')}
    print(label,report['pages'][label])
    return p
def choose(p,i):
    p.select_option('#places',str(i))
    settle(p)
def middle(p):
    b=p.locator('#view').bounding_box()
    p.mouse.click(b['x']+b['width']*.5,b['y']+b['height']*.5)
def make_sheet():
    names=['gate','atrium','signpost','quad','library','commons','house','interior','seated','garden','bridge','survey']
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
    with pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']) as br:
        p=open_page(br,url+'?campus=1','desktop')
        assert pose(p)['z']==35
        for i,name in [(0,'gate'),(1,'atrium'),(2,'signpost'),(3,'quad'),(4,'library'),(5,'commons'),(6,'house'),(7,'west'),(8,'east'),(9,'patio'),(20,'seated'),(10,'garden'),(11,'bridge'),(12,'bank'),(14,'yard'),(15,'map')]:
            choose(p,i);take(p,name)
        p.click('#atlas')
        assert p.locator('#illustration img').evaluate('(img)=>img.naturalWidth')>1000
        p.keyboard.press('Escape')
        mode=['closed']
        def roster(route):
            report['requests'].append(route.request.method+' '+route.request.url.split('/chat-api/')[1])
            assert route.request.url.endswith('/rooms') and route.request.method=='POST'
            if mode[0]=='error':return route.fulfill(status=503,json={})
            route.fulfill(json={'closedHall':mode[0]=='closed','rooms':[{'id':'hall','phase':'open','scope':'public','title':'Hall'}]})
        p.route('**/chat-api/**',roster)
        choose(p,6);middle(p)
        p.wait_for_function("()=>document.querySelector('#status').textContent.includes('unavailable')",timeout=7500)
        assert pose(p).get('campus')
        take(p,'closed')
        for i in [7,8]:
            choose(p,i);p.click('#go-pond');assert pose(p)['seat']==20
            p.click('#rise');assert pose(p)['seat']==0
        mode[0]='error';p.click('#go-tea')
        p.wait_for_function("()=>document.querySelector('#status').textContent.includes('unavailable')")
        assert pose(p).get('campus')
        mode[0]='open';p.click('#go-tea');p.wait_for_selector('#back-pond')
        assert pose(p)['z']==5.43
        take(p,'interior')
        p.select_option('#seat-choice','3');assert pose(p)['seat']==3
        p.click('#rise');p.click('#back-pond');assert pose(p)['z']==-27.4
        assert report['requests']==['POST rooms']*3, report['requests']
        p.close()
        p=open_page(br,url+'?campus=1&survey','survey',1520,1050)
        take(p,'survey');p.close();make_sheet()
        p=open_page(br,(ROOT/'Dream-Campus.html').as_uri(),'detached')
        p.click('#go-tea');p.wait_for_selector('#back-pond')
        assert pose(p)['z']==5.43
        p.click('#back-campus');assert pose(p)['z']==-12.9
        assert p.locator('#meeting-toggle').is_hidden()
        p.close()
        p=open_page(br,url+'?campus=1','touch',393,852)
        assert p.evaluate('()=>document.documentElement.scrollWidth<=innerWidth+1')
        p.tap('#go-pond');assert pose(p)['seat']==20
        take(p,'mobile')
        p.tap('#rise');assert pose(p)['seat']==0
        p.close()
        p=open_page(br,url,'original')
        assert pose(p)['z']==7.72 and not pose(p).get('campus')
        assert p.locator('#campus-nav').is_hidden()
        p.close()
assert not errors,errors
(out/'report.json').write_text(json.dumps(report,indent=2))
print('PASS campus captures, offline + connected gate, touch, Tea House regression')
