"""Real reader, top-layer map and released cascading styles, with a local article fixture."""
import json,os,subprocess,re
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path('build/contrast')
out.mkdir(exist_ok=True,parents=True)
source="""
import {readingDesk} from './library/reader.js';
import {bindMap,atlasImage} from './academy/map.js';
const noop=()=>{},reader=readingDesk({inVR:()=>false,notify:noop,stop:noop,focus:noop});
const m=document.querySelector('#illustration');
bindMap(m,id=>window.place=id,id=>reader.shelf(id),noop);
window.openMap=async()=>{m.showModal();await atlasImage(m)};
window.readShelf=id=>reader.shelf(id);
"""
subprocess.run(['node_modules/.bin/esbuild','--bundle','--outfile=build/contrast/fixture.js'],input=source,text=True,check=True)
root=Path('site')
doc=re.sub('<script type="module".*?</script>','<script src="/fixture.js"></script>',(root/'index.html').read_text())
shelves=json.loads((root/'registry.json').read_text())
first=shelves['essays']['list'][0]
def route(r):
    path=r.request.url.removeprefix('http://127.0.0.1/').split('?')[0]
    if not path:return r.fulfill(content_type='text/html; charset=utf-8',body=doc)
    if path=='fixture.js':return r.fulfill(path=out/path)
    if path=='library-api/read/essays/1/0/original':
        return r.fulfill(json=dict(url=first.get('plain',first['url']),lines=['An afternoon in the Library.','Paper and green ink, in the shade by a window.']*16))
    if path.startswith('library-api/'):return r.fulfill(json=shelves[path[12:]])
    if path in ('room.css','campus-map-e48e7349-a.bin','campus-map-e48e7349-b.bin','dream-ink.woff2'):return r.fulfill(path=root/path)
    r.abort()
ratio=r"""n=>{
    const rgb=s=>s.match(/[.\d]+/g).map(Number);
    const l=c=>c.slice(0,3).reduce((v,x,i)=>{x/=255;return v+[.2126,.7152,.0722][i]*(x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4))},0);
    const fg=rgb(getComputedStyle(n).color);
    let bg,t=n;
    do{bg=rgb(getComputedStyle(t).backgroundColor);t=t.parentElement}while(t&&bg[3]===0);
    if(bg[3]===0)return 0;
    return (Math.max(l(fg),l(bg))+.05)/(Math.min(l(fg),l(bg))+.05)
}"""
with sync_playwright() as pw:
    with pw.chromium.launch(executable_path=os.getenv('DREAM_CHROME')) as b:
        p=b.new_page(reduced_motion='reduce')
        p.set_default_timeout(4000)
        p.route('**/*',route)
        p.goto('http://127.0.0.1/')
        def check(sel):
            n=p.locator(sel).first
            n.wait_for(state='visible')
            value=n.evaluate(ratio)
            assert value>=4.5,(sel,value,width)
            scores.append(value)
        def snap(sel,file):
            n=p.locator(sel)
            n.screenshot(path=out/f'{width}-{file}.jpg',quality=91)
            overflow=n.evaluate("""dialog=>[dialog,...dialog.querySelectorAll('.book-body,.book-head,.book-foot,.rack-tools,.map-hd')].filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>[e.className,e.scrollWidth,e.clientWidth])""")
            assert not overflow,(width,file,overflow)
        for width,height in [(1440,920),(390,844),(320,640),(780,372)]:
            scores=[]
            p.set_viewport_size(dict(width=width,height=height))
            p.evaluate("document.body.classList.toggle('room-full',true)")
            p.evaluate('openMap()')
            check('#illustration .map-hd span')
            check('#atlas-links button:not(.threshold)')
            check('#atlas-links button.threshold')
            snap('#illustration','map')
            p.click('#illustration .map-frame [data-place="axioms"]')
            assert p.evaluate('window.place')=='axioms'
            p.evaluate("readShelf('history')")
            check('.spine b')
            check('.spine small')
            check('.spine i')
            snap('#book-window','history')
            p.locator('#book-window .rack-tools select').select_option('essays')
            p.locator('#book-window .spine').first.click()
            check('.reader-link')
            snap('#book-window','detail')
            p.get_by_role('button',name='Plain text',exact=True).click()
            check('.book-plain p:nth-child(1)')
            check('.book-plain p:nth-child(2)')
            snap('#book-window','text')
            p.click('.reader-close')
            print('PASS',width,'min contrast',round(min(scores),2),'expanded map and shelf',flush=True)
