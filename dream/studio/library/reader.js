import {racks,publicLink,editionOf,archiveVolume,recapPage} from './catalog.mjs';
import {leaf} from '../academy/leaves-of-reading.js';

const cached=new Map();
const copies={essays:'essays',textbooks:'textbooks',archives:'archives',changes:'history',drafts:'drafts',experiments:'experiments',notes:'notes'};
const trials={
 circle:['Diameter (cm)',5,25,1,10,d=>(d*Math.PI).toFixed(2)+' cm of thread for one turn.'],
 yard:['Diameter (cm)',5,50,1,10,d=>'Around the rim ≈ '+(d*Math.PI).toFixed(2)+' cm'],
 sine:['Angle (degrees)',0,360,15,90,d=>'Vertical height on the unit circle ≈ '+(+Math.sin(d*Math.PI/180).toFixed(3))],
 fold:['Side length (cm)',1,30,1,8,d=>'The crease from corner to corner measures about '+(Math.SQRT2*d).toFixed(2)+' cm.'],
 lens:['Focal length (cm)',3,30,1,12,d=>'Parallel light converges '+d+' cm from an ideal thin convex lens.']
};
let snapshot;
function backup(){
 if(!snapshot)snapshot=(globalThis.DreamRegistry?Promise.resolve(globalThis.DreamRegistry):fetch('./registry.json',{credentials:'omit'}).then(r=>r.json())).catch(()=>{snapshot=null;return null});
 return snapshot;
}
function check(data,id,page){
 return data&&data.id===id&&data.page===page&&Number.isInteger(data.pages)&&data.pages>=page&&data.pages<=999&&
    publicLink(data.source)&&Array.isArray(data.list)&&data.list.length<=300&&data.list.every(e=>
    typeof e.name==='string'&&typeof e.about==='string'&&publicLink(e.url)&&(!e.plain||editionOf(e.plain))&&(!e.edition||publicLink(e.edition))&&(!e.branch||Object.hasOwn(racks,e.branch)));
}
async function getIndex(id,page,signal){
 const key=id+(page>1?'/'+page:''),a=cached.get(key);
 if(a&&a.until>Date.now())return a.data;
 if(!globalThis.DreamOffline&&(location.protocol==='https:'||location.hostname==='127.0.0.1'||location.hostname==='localhost')){
   try{
     const res=await fetch('/library-api/'+key,{signal,credentials:'omit',referrerPolicy:'no-referrer'});
     if(res.ok){
       const data=await res.json();
       if(check(data,id,page)){cached.set(key,{data,until:Date.now()+115000});return data}
     }
   }catch{}
 }
 const copy=(await backup())?.[key];
 if(check(copy,id,page))return {...copy,snapshot:true};
 return {id,title:racks[id][0],page,pages:page,source:'https://hundredschools.org'+racks[id][1],list:[],error:true};
}
const el=(tag,c,text)=>{const n=document.createElement(tag);n.className=c;if(text)n.textContent=text;return n};
const btn=(t,run,c='')=>{const b=el('button',c,t);b.type='button';b.onclick=run;return b};
function external(t,url){
 const a=el('a','reader-link',t);const arrow=el('i','way-arrow');arrow.setAttribute('aria-hidden','true');a.append(' ',arrow);
 if(publicLink(url)){a.href=url;a.rel='noreferrer noopener';a.target='_blank'}
 return a;
}
// The eight complete archives run to tens of thousands of paragraphs.
// Index the original strings once. Only one section becomes DOM nodes or
// canvas-measured text at a time. Never split a paragraph or a code point.
function sections(lines){
 const parts=[];
 let current=[],length=0;
 for(const line of lines){
   if(current.length&&(current.length>=80||length+line.length>8192)){
     parts.push(current);current=[];length=0;
   }
   current.push(line);length+=line.length;
 }
 if(current.length)parts.push(current);
 return parts;
}
export function readingDesk({inVR,notify,stop,focus}){
 const panel=el('dialog','reading-desk');panel.id='book-window';panel.setAttribute('aria-labelledby','book-title');document.body.append(panel);
 const head=el('div','book-head'),body=el('div','book-body'),bar=el('div','book-foot');
 panel.append(head,body,bar);
 let ctl,timer,serial=0;
 const s={text:null,open:false,id:null,data:null,detail:null,busy:false,frame:null,trial:null,stamp:0};
 function clear(){
   ++serial;ctl?.abort();clearTimeout(timer);s.text=null;s.frame=null;s.trial=null;s.busy=false;
   body.replaceChildren();head.replaceChildren();bar.replaceChildren();
 }
 function close(){
   clear();s.open=false;s.data=null;s.detail=null;s.id=null;
   if(panel.open)panel.close();if(!inVR())focus();
   s.stamp++;notify(false);
 }
 panel.addEventListener('cancel',e=>{e.preventDefault();if(s.frame||s.text)back();else close()});
 function start(){
   stop();s.open=true;
   if(!inVR()&&!panel.open)panel.showModal();
 }
 function redraw(){
   s.stamp++;notify(s.open);if(!s.open||inVR())return;
   head.replaceChildren();body.replaceChildren();bar.replaceChildren();body.scrollTop=0;
   const d=s.data,it=s.detail,f=s.frame;
   const title=el('h2','',it?.name||(s.busy?racks[s.id][0]:d?.title||'Library'));title.id='book-title';
   const main=el('div','book-heading');main.append(el('small','',f?'ORIGINAL EDITION':it?(d?.title||'SCHOOL OBJECT'):'LIBRARY  ·  藏書閣'),title);
   head.append(main,btn('Close ×',close,'reader-close'));
   panel.classList.toggle('reading-page',!!f);
   if(s.busy){body.append(el('p','book-empty',it?'Opening the public edition…':'Fetching the latest public index…'));return}
   if(s.text){
      const page=el('article','book-plain');page.lang=s.text.english?'en':it.lang==='lzh'||it.url==='https://hundredschools.org/text/'?'lzh':'en';
      for(const t of s.text.lines)page.append(el('p','',t));
      body.append(page);bar.append(btn('‹ Back',back));
      if(s.text.parts){
        const {parts,section:i}=s.text, jump=el('select','shelf-list');
        jump.setAttribute('aria-label','Archive section');
        for(let j=0;j<parts.length;j++)jump.add(new Option((j+1)+' / '+parts.length,j));
        jump.value=i;jump.onchange=()=>turnSection(Number(jump.value));
        const prev=btn('‹',()=>turnSection(i-1)),next=btn('›',()=>turnSection(i+1));
        prev.disabled=i===0;next.disabled=i+1===parts.length;
        prev.setAttribute('aria-label','Previous section');next.setAttribute('aria-label','Next section');
        bar.append(prev,jump,next);
      }
      bar.append(external('Open original',s.text.source));return;
   }
   if(f){
      const frame=el('iframe','source-frame');
      frame.title=it?.name||'School page';frame.referrerPolicy='no-referrer';
      frame.setAttribute('sandbox','allow-scripts allow-forms allow-popups allow-downloads');
      frame.setAttribute('credentialless','');frame.src=f;
      body.append(frame);
      bar.append(btn('‹ Back',back));
      // Some published pages deliberately prevent embedding. Keep a native
      // reading route alongside every frame, even if the iframe never loads.
      if(canRead())bar.append(btn('Plain text',()=>read(false),'reader-major'));
      bar.append(external('Open original in tab',f));
      return;
   }
   if(it){
      const section=el('div','book-detail');
      section.append(el('p','',it.about));
      if(s.trial){
        const t=s.trial,box=el('div','book-test'),n=el('output','',''),read=el('p','');
        function load(){n.textContent=t.label+'   '+t.value;read.textContent=t.measure(t.value)}
        const adjust=a=>{offset(a);load()};
        box.append(btn('−',()=>adjust(-1)),n,btn('+',()=>adjust(1)),read);load();section.append(box);
      }
      body.append(section);
      if(d)bar.append(btn('‹ '+d.title,back));
      else if(it.key!=='closed')bar.append(btn('Library',()=>shelf('main')));
      if(it.branch)bar.append(btn('Browse shelf',()=>shelf(it.branch),'reader-major'));
      if(it.url&&publicLink(it.url)){
        if(it.url.startsWith('https://hundredschools.org/')&&!/\.(?:txt|md|pdf)$/i.test(it.url))
          bar.append(btn(it.lang==='lzh'?'Read 文言':'Read here',()=>frame(it.url),'reader-major'));
        bar.append(external(it.url.endsWith('.md')&&!it.url.includes('github.com')?'Download Markdown':it.lang==='lzh'?'文言':'Open source',it.url));
      }
      if(it.edition)bar.append(external('English archive',it.edition));
      if(canRead())bar.append(btn(it.key==='bench'?'Published recaps':it.edition?'Plain text 文言':'Plain text',()=>read(false),
          it.key==='bench'||it.url?.includes('github.com/')?'reader-major':''));
      if(canRead(true))bar.append(btn('Read in English',()=>read(true),'reader-major'));
      return;
   }
   if(!d)return;
   const tools=el('div','rack-tools'),list=el('div','rack-list');
   const picker=el('select','shelf-list');
   picker.setAttribute('aria-label','Browse the Library');
   for(const [id,[title]] of Object.entries(racks))picker.add(new Option(title,id));
   picker.value=s.id;picker.onchange=()=>shelf(picker.value);tools.append(picker);
   const find=el('input','find-book');
   find.type='search';find.autocomplete='off';find.placeholder=d.pages>1?'Find on this page':'Find on this shelf';
   find.setAttribute('aria-label',find.placeholder);
   if(d.list.length>2)tools.append(find);
   body.append(tools,list);
   function rows(){
     const q=find.value.trim().toLocaleLowerCase();list.replaceChildren();
     for(const [i,item] of d.list.entries()){
        if(q&&!(item.name+' '+item.about).toLocaleLowerCase().includes(q))continue;
        const row=btn('',()=>detail(item),'spine');
        const label=el('span','');label.append(el('b','',item.name),el('small','',item.about));
        row.append(el('i','',String(i+1).padStart(2,'0')),label,el('span','','›'));
        list.append(row);
     }
     if(!list.childElementCount)list.append(el('p','book-empty',d.error?'The index is unavailable. Open the public shelf below.':s.id==='textbooks'&&!q?'No textbooks have been published on this shelf yet. The two classrooms next door have short exercises.':'No matches here.'));
   }
   find.oninput=rows;rows();
   if(d.snapshot)bar.append(el('span','saved-index','Saved index'));
   else if(!d.error)bar.append(el('span','saved-index',d.total+' '+(d.total===1?'entry':'entries')));
   if(d.pages>1){
     const jump=el('select','shelf-list');jump.setAttribute('aria-label','History page');
     for(let i=1;i<=d.pages;i++)jump.add(new Option(i+' / '+d.pages,i));jump.value=d.page;
     jump.onchange=()=>shelf('history',Number(jump.value));
     const prev=btn('‹',()=>shelf('history',d.page-1)),next=btn('›',()=>shelf('history',d.page+1));
     prev.disabled=d.page===1;next.disabled=d.page===d.pages;
     prev.setAttribute('aria-label','Newer changes');next.setAttribute('aria-label','Older changes');
     bar.append(prev,jump,next);
   }
   if(d.id!=='textbooks')bar.append(external('Full index',d.source));
 }
 function offset(n){const t=s.trial;if(!t)return;t.value=Math.min(t.max,Math.max(t.min,t.value+n*t.stride));s.stamp++;notify(true)}
 function frame(url){if(publicLink(url)){s.frame=url;redraw()}}
 function canRead(english=false){
   if(globalThis.DreamOffline||!s.detail)return false;
   if(!s.data&&s.detail.key==='bench'&&s.detail.url===recapPage)return !english;
   if(!s.data)return !!(!english&&s.detail.key&&editionOf(s.detail.url)&&leaf(s.detail.key).link===s.detail.url);
   if(!s.data.list.includes(s.detail))return false;
   return !!editionOf(english?s.detail.edition:s.detail.plain||s.detail.url);
 }
 async function read(english=false){
   if(!canRead(english)||s.busy)return;
   const work=s.detail,d=s.data;
   const target=english?work.edition:work.plain||work.url;
   clear();const seq=serial;
   s.busy=true;redraw();ctl=new AbortController();timer=setTimeout(()=>ctl.abort(),14500);
   const path=d?'read/'+[d.id,d.page,d.list.indexOf(work),english?'english':'original'].join('/'):work.key==='bench'?'journal':'leaf/'+work.key;
   let lines;
   try{
     const res=await fetch('/library-api/'+path,{signal:ctl.signal,credentials:'omit',referrerPolicy:'no-referrer'});
     if(res.ok){
       const book=await res.json();
       if(book.url===target&&Array.isArray(book.lines)&&book.lines.length&&book.lines.every(line=>typeof line==='string'))lines=book.lines;
     }
   }catch{}
   if(!s.open||seq!==serial)return;
   clearTimeout(timer);
   const parts=lines&&((d?.id==='archives'&&!english&&archiveVolume(target))||lines.length>160||lines.reduce((n,s)=>n+s.length,0)>24576)?sections(lines):null;
   s.text={english,source:target,parts,section:0,lines:parts?.[0]||lines||['The text edition is unavailable or the shelf has changed. Reopen the shelf or use the original page in the browser.']};
   s.busy=false;redraw();
 }
 function turnSection(i,fromEnd=false){
   const t=s.text;
   if(!Number.isInteger(i)||!t?.parts?.[i])return;
   s.text={...t,section:i,lines:t.parts[i],fromEnd};
   redraw();
   if(!inVR())bar.querySelector('select')?.focus({preventScroll:true});
 }
 function back(){
   if(s.text)s.text=null;
   else if(s.frame)s.frame=null;
   else if(s.detail&&s.data){s.detail=null;s.trial=null}
   else return close();
   redraw();
 }
 function detail(item){
   const trial=trials[item.key];
   s.trial=trial?{label:trial[0],min:trial[1],max:trial[2],stride:trial[3],value:trial[4],measure:trial[5]}:null;
   s.detail=item;s.frame=null;redraw();
 }
 async function shelf(id,page=1){
   if(!Object.hasOwn(racks,id)||!Number.isInteger(page)||page<1||page>999)return;
   clear();start();s.data=null;s.detail=null;s.id=id;s.busy=true;redraw();
   const n=serial;ctl=new AbortController();timer=setTimeout(()=>ctl.abort(),8300);
   const v=await getIndex(id,page,ctl.signal);
   if(!s.open||serial!==n)return;
   clearTimeout(timer);s.data=v;s.busy=false;redraw();
 }
 function show(id){
   if(Object.hasOwn(copies,id))return shelf(copies[id]);
   clear();start();s.id=null;s.data=null;
   const a=leaf(id);detail({name:a.title,about:a.body,key:id,url:a.link,branch:trials[id]?'experiments':undefined});
 }
 return {shelf,show,detail,state:s,offset,back,close,redraw,frame,canRead,read,turnSection};
}
