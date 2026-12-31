// The campus owns the room, input and one validated design. The four readers
// have no dependency on a member, a chat connection, or an untrusted web page.
import {chapter} from './chapters.js';
import {tableService} from './table-service.js';
import {bindVolume} from './volume.js';
import {recipe} from './turn.mjs';
import {asCup} from './guest.mjs';
import {readMark,imprint} from './postmark.mjs';
import {handWheel} from './hand-wheel.js';

const key='dream-cup-v1';
function recall(){
  try{
    const s=localStorage.getItem(key);
    if(s&&s.length<=14)return asCup(readMark(s)).r;
  }catch{}
  return null;
}
function save(v){
  try{
    if(v)localStorage.setItem(key,imprint(v));
    else localStorage.removeItem(key);
    return true;
  }catch{return false}
}
const style=`
#kiln-page{position:fixed;inset:0;width:100%;height:100%;height:100dvh;max-width:none;max-height:none;box-sizing:border-box;overflow:hidden;border:0;margin:0;padding:0;overscroll-behavior:contain;background:#081f20;color:#fff1d2;border-radius:0}
#kiln-page[open]{display:flex;flex-direction:column}
#kiln-page::backdrop{background:#081f20}
#kiln-page>div{display:flex;align-items:center;gap:12px;flex:none;box-sizing:border-box;border-bottom:1px solid #eac88551;padding:max(7px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) 7px max(14px,env(safe-area-inset-left));background:#092323}
#kiln-page span{font:14px/1.3 system-ui;color:#eadabc;flex:1;text-align:right}
#kiln-page button{background:#173e39;border:1px solid #f3daa25c;min-height:40px;padding:7px 16px;border-radius:24px;color:#fff1d2;font:600 14px/1.2 system-ui;cursor:pointer}
#kiln-page button:hover,#kiln-page button:focus-visible{border-color:#f5d89d;color:#fff}
#kiln-page [hidden]{display:none!important}
#kiln-page #kiln-return{background:#f3d8a4;color:#0d2b28}
#kiln-page iframe{border:none;flex:1;min-height:0;display:block;width:100%;background:#081f20}
#kiln-page p{font:italic 28px/1.2 Georgia,serif;text-align:center;align-self:center;max-width:22em;padding:20px;margin:auto}
#garden-dock #open-kiln{color:#ffe2ad;border-color:#efcd87aa;background:#193831f5}
@media(max-width:600px){
  body[data-room=tea] #camera-status{max-width:calc(100% - 284px)}
  body[data-room=tea] #location{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #kiln-page>div{gap:5px;justify-content:space-between}#kiln-page span{display:none}#kiln-page button{padding:7px 12px;font-size:13px}}
@media(max-width:440px){body[data-room=tea] #camera-status{top:50px;max-width:calc(100% - 20px)}}
@media(max-height:530px){#kiln-page>div{padding-block:3px}#kiln-page button{min-height:34px}}
`;

export function inRoom(opts){
  const {scene,hit,viewport,pause,focus,announce,xr,serve,canOpen,openPalm}=opts;
  const table=tableService(opts);
  const tasks=[false,false,false];
  const skin=document.createElement('style');
  skin.textContent=style;document.head.append(skin);
  const dock=document.createElement('button');
  dock.id='open-kiln';dock.type='button';dock.textContent='Make a cup';
  dock.setAttribute('aria-haspopup','dialog');dock.setAttribute('aria-keyshortcuts','K');
  dock.title='A cup for the crossing · K';dock.hidden=true;
  document.getElementById('quick-map').before(dock);
  const page=document.createElement('dialog');
  page.id='kiln-page';page.setAttribute('aria-label','A cup for the crossing');
  page.innerHTML='<div><button id="kiln-return" type="button" autofocus>‹ Back to Dream</button><span aria-live="polite"></span><button id="kiln-remove" type="button" hidden>Clear my cup</button></div><p role="status"></p>';
  viewport.append(page);
  const notice=page.querySelector('p'),label=page.querySelector('span');
  const back=page.querySelector('#kiln-return'),remove=page.querySelector('#kiln-remove');
  let cup=recall(),draft=cup,setting=null,reader=null,controller=null,dirty=false,saved=true,confirmed=false;
  bindVolume(scene,hit);
  function describe(){
    dock.textContent=cup?'My cup':'Make a cup';
    remove.hidden=!cup;
    back.textContent=cup&&setting&&table.available?'Serve & return':setting?'‹ Tea House':'‹ Back to Dream';
    label.textContent=!cup?'A cup for the crossing':cup.paint+' · '+cup.glaze+'   /   '+(saved?'Saved on this device':'This visit only');
  }
  function choose(value){
    cup=value?asCup(value).r:null;
    if(cup)draft=cup;
    saved=save(cup);dirty=true;describe();
  }
  async function place(fill){
    const expected=cup,at=setting;
    const inside=!!at;
    const agree=()=>expected===cup&&inside===!!setting;
    if(!table.available){
      if(fill&&at)announce('Tableware did not load. Your design is still on the wheel.');
      return;
    }
    try{
      await table.set(expected,at,fill);
      if(!agree())return;
      if(!expected){if(dirty)announce(saved?'The original bowl is back.':'Bowl restored for this visit. Device storage is unavailable.');return}
      if(!setting){if(fill)announce('Your cup will be waiting when you enter the Tea House.');return}
      if(fill&&table.ready){
        tasks[1]=true;
        serve();
        announce(setting.seat>0&&setting.seat<=12?'Old Null pours tea into your '+cup.glaze.toLowerCase()+' cup.':'Old Null sets your cup on the long table. Choose a cushion to bring it to you.');
      }
    }catch{if(agree())announce('Couldn’t load your glaze. Open My cup to try again.')}
  }
  function room(s){
    setting=s;dock.hidden=!s;describe();
    if(cup||table.ready)place(false);
  }
  function seat(s){if(setting){setting=s;table.seat(s)}}
  function leave(){
    if(!page.open)return;
    if(reader?.contentWindow?.kilnShelf?.recipe){
      try{draft=recipe(reader.contentWindow.kilnShelf.recipe)}catch{}
    }
    controller?.abort();controller=null;
    reader?.remove();reader=null;
    page.close();pause(false);focus();
    if(dirty||cup)place(!!cup);
  }
  function escape(frame){
    frame.contentDocument.addEventListener('keydown',e=>{
      if(e.key!=='Escape'||e.defaultPrevented||e.isComposing||frame.contentDocument.querySelector('dialog[open]'))return;
      if(frame.contentDocument.getElementById('interim')&&!frame.contentDocument.getElementById('interim').hidden)return;
      e.preventDefault();leave();
    });
  }
  function attach(f,signal){
    if(signal.aborted||f!==reader)return;
    const book=f.contentWindow?.kilnShelf;
    if(!book)return;
    book.readChapter=k=>chapter(k,signal);
    book.didOpen=escape;
    book.tasks=tasks;book.recipe=draft&&recipe(draft);
    Object.defineProperty(book,'cup',{configurable:false,get:()=>cup&&recipe(cup),set:value=>{if(!signal.aborted)choose(value)}});
    escape(f);
    book.home();
    notice.hidden=true;f.hidden=false;
  }
  async function open(){
    if(!canOpen()||page.open)return;
    if(xr()){openPalm();return}
    pause(true);dirty=false;confirmed=false;describe();
    remove.textContent='Clear my cup';
    notice.hidden=false;notice.textContent='Unwrapping the book…';
    page.showModal();
    const {signal}=controller=new AbortController();
    try{
      const payload=await chapter('Home',signal,(n,s)=>{if(!signal.aborted)notice.textContent='Unwrapping the book · '+Math.floor(100*n/s)+'%'});
      const src=await new Response(new Blob([payload]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
      if(signal.aborted)return;
      const f=reader=document.createElement('iframe');
      f.title='A cup for the crossing';f.hidden=true;f.allowFullscreen=true;
      f.addEventListener('load',()=>attach(f,signal));
      f.srcdoc=src;page.append(f);
    }catch{if(!signal.aborted)notice.textContent='Couldn’t open the book. Return to Dream and try again in a current browser.'}
  }
  remove.onclick=()=>{
    if(!confirmed){confirmed=true;remove.textContent='Restore original bowl?';return}
    choose(null);leave();
  };
  dock.onclick=back.onclick=()=>page.open?leave():open();
  page.addEventListener('cancel',e=>{e.preventDefault();leave()});
  const wheel=handWheel({current:()=>cup,inside:()=>!!setting,ready:()=>table.available,apply:value=>{
    choose(value);draft=cup;place(!!cup);
  }});
  return {open,room,seat,leave,paint:wheel,sync:table.sync,frame:table.frame,
    get visible(){return page.open},get ready(){return table.ready},
    pour(){if(setting&&table.ready){table.pour();tasks[1]=true;return true}return false}};
}
