// An anonymous, public catalogue. Browsing a rack fetches a fixed index.
// Plain reading resolves an index number against that same source and a
// separate path allowlist. A client cannot specify a URL or upstream headers.
// See library/README.md for the publication contract.
import {readings,leaf} from '../academy/leaves-of-reading.js';
const house='https://hundredschools.org';
const repo='https://github.com/liwinson/100schools/';
const textbookFeed='https://raw.githubusercontent.com/liwinson/100schools/dream/mountain-school/dream/studio/library/textbooks.json';
const at=(path)=>house+path;
export const racks={
 main:['Around the School','/en/'],
 essays:['Edited essays','/essays/en/'],
 quad:['Quadrangle stories','/quadrangle/en/'],
 textbooks:['Textbooks','/text-archives/en/'],
 notes:['Notes & guidance','/scriptorium/notes/en/'],
 history:['Record of Changes','/record-of-changes/all/en/'],
 portraits:['People & companions','/philosophers/en/'],
 script:['Scriptorium','/scriptorium/en/'],
 drafts:['Drafts & preprints','/scriptorium/drafts/en/'],
 experiments:['Experiments & evidence','/scriptorium/benchmarks/en/'],
 archives:['Text archives','/text-archives/en/']
};
const index=[
 ['Entrance to the School','/en/','The illustrated home page and current reading.'],
 ['Edited essays','/essays/en/','The main articles, in the School’s recommended order.','essays'],
 ['The Quadrangle','/quadrangle/en/','Fables, games, guest lectures and stories.','quad'],
 ['The Philosophers','/philosophers/en/','A portrait gallery of the School’s characters and companions.','portraits'],
 ['The Constellation','/constellation/en/','Connections between the questions.'],
 ['Axioms','/axioms/en/','The School’s provisional judgments.'],
 ['Waiting Room','/waiting-room/en/','Questions awaiting an essay.'],
 ['The Scriptorium','/scriptorium/en/','Research and editorial work.','script'],
 ['Ask. Probe. Iterate.','/api/en/','How the essays take shape.'],
 ['Notes & guidance','/scriptorium/notes/en/','Guidance, earlier responses and working notebooks.','notes'],
 ['Text archives','/text-archives/en/','The School’s dated editions for offline reading.','archives'],
 ['Record of Changes','/record-of-changes/all/en/','The decisions and people behind the published site.','history'],
 ['文言本','/text/','Literary Chinese edition.']
];
const topics={
 '/scriptorium/benchmarks/en/':'experiments','/scriptorium/notes/en/':'notes',
 '/scriptorium/drafts/en/':'drafts','/record-of-changes/en/':'history','/text-archives/en/':'archives'
};
const labels={amp:'&',quot:'"',lt:'<',gt:'>',apos:"'",nbsp:' ',rsquo:'’',lsquo:'‘',ndash:'–',mdash:'—',hellip:'…'};
function plain(t='',limit=128,literal=false){
 const clean=(literal?String(t):String(t).replace(/<[^>]+>/g,'')).replace(/&(#x[\da-f]+|#\d+|\w+);/gi,(raw,key)=>{
   if(!key.startsWith('#'))return Object.hasOwn(labels,key)?labels[key]:raw;
   let cp=key[1]==='x'?parseInt(key.slice(2),16):parseInt(key.slice(1),10);
   return cp>=32&&cp<=0x10ffff?String.fromCodePoint(cp):'';
 }).replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069\s]+/g,' ').trim();
 return clean.length>limit?clean.slice(0,limit-1).trimEnd()+'…':clean;
}
const first=(s,re,d='')=>re.exec(s)?.[1]||d;
export function publicLink(url){
 if(typeof url!=='string'||url.length>450||!url.startsWith('https://')||/[\\"'<>?\s]/.test(url))return false;
 try{
  const u=new URL(url);
  if(u.href!==url||u.username||u.password||u.port||u.search)return false;
  if(url==='https://tea.hundredschools.org/recaps')return true;
  // A changelog slug can mention a closed room. Only a public history
  // entry itself is eligible. No links within a record are crawled.
  if(u.origin===house&&/^\/record-of-changes\/[a-z0-9-]+\/en\/$/.test(u.pathname))return true;
  if(u.origin===house)return /^\/(?:(?:en|text|essays|textbooks|publications|philosophers|constellation|quadrangle|exchange|scriptorium|record-of-changes|axioms|notes|waiting-room|text-archives|everyday-quiz|sorting-office|api)(?:\/[A-Za-z0-9._-]+)*)\/?$/.test(u.pathname)&&
    !/(?:private|sealed|cellar|meeting|internal)/i.test(u.pathname);
  return url.startsWith(repo)&&/^\/liwinson\/100schools\/(?:blob|tree)\/(?:main|[\da-f]{40})\/(?:text-archive|textbooks|courses)\/(?:[a-z0-9._/-]|%20)+$/i.test(u.pathname);
 }catch{return false}
}
const lang=/^\/text\/quadrangle\/([a-z0-9-]+)\/lzh\/$/;
const english={
 'the-volleyball-tournament':'The Volleyball Tournament','the-cost-of-keeping-every-question-open':'The Cost of Keeping Every Question Open',
 'industrial-sourdough-bakery':'The Industrial Sourdough Bakery','the-oracle-and-the-night-reader':'The Oracle and the Night Reader','ash-watcher':'Ash-Watcher'
};
const cardRoutes={
 essays:/^\/essays\/[\w-]+\/en\/$/,quad:/^\/(?:text\/quadrangle\/[\w-]+\/lzh|(?:quadrangle|exchange)\/[\w-]+(?:\/en)?)\/$/,
 notes:/^\/(?:notes\/(?:readers\/)?[\w.-]+\.(?:md|html|txt)|scriptorium\/[\w-]+\/en\/)$/,
 script:/^\/(?:scriptorium\/[\w-]+|record-of-changes|text-archives|api)\/en\/$/,
 drafts:/^\/scriptorium\/drafts\/[\w-]+\/en\/$/,experiments:/^\/scriptorium\/benchmarks\/[\w-]+\/en\/$/,
 portraits:/^\/philosophers\/[\w-]+\/en\/$/,history:/^\/record-of-changes\/[\w-]+\/en\/$/
};
const anchor=/<a\b[^>]*\bhref="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
export function collect(id,html='',page=1,companion=''){
 if(!Object.hasOwn(racks,id)||!Number.isInteger(page)||page<1||page>999||page>1&&id!=='history')throw Error('Invalid shelf');
 let list=[],pages=1,total,title=racks[id][0],origin=racks[id][1];
 if(id==='history'&&page!==1)origin='/record-of-changes/all/'+page+'/en/';
 const keep=(link,name,blurb,extras={})=>{
    const url=link.startsWith('/')?at(link):link;
    if(!name||!publicLink(url)||list.some(e=>e.url===url)||list.length>=300)return;
    list.push({name:plain(name),about:plain(blurb,325),url,...extras});
 };
 const main=html.split(/<main\b[^>]*>/i).at(-1).split(/<\/main>/i)[0];
 if(id==='main'){
    for(const [,path,part] of main.matchAll(anchor)){
      if(!cardRoutes.essays.test(path)&&!/^\/quadrangle\/[\w-]+\/en\/$/.test(path))continue;
      const name=first(part,/<h[23]\b[^>]*>([\s\S]*?)<\/h[23]>/);
      if(name)keep(path,name,first(part,/<p\b[^>]*>([\s\S]*?)<\/p>/));
    }
    for(const [name,path,desc,branch] of index)keep(path,name,desc,branch?{branch}:{});
 }
 else if(id==='textbooks'){
    const books=JSON.parse(html);
    if(!Array.isArray(books))throw Error('No book catalogue');
    for(const b of books){
      if(b?.published===true&&typeof b.title==='string'&&publicLink(b.url))keep(b.url,b.title,b.description||'Published textbook');
    }
 }else if(id==='history'){
    const nums=/Entries\s+(\d+)[–—-](\d+)\s+of\s+([\d,]+)/i.exec(plain(main,200000));
    if(!nums)throw Error('Unknown record range');
    total=Number(nums[3].replace(/,/g,''));
    const span=page===1?+nums[2]:(+nums[1]-1)/(page-1);
    pages=Math.ceil(total/span);
    if(!Number.isInteger(span)||span<1||pages>999||page>pages)throw Error('Invalid page size');
    for(const part of main.split('<section class="history-day"').slice(1)){
      const date=first(part,/<time datetime="([\d-]+)"/);
      for(const m of part.matchAll(/<h3>\s*<a href="([^"]+)">([\s\S]*?)<\/a>\s*<\/h3>/gi)){
       if(cardRoutes.history.test(m[1]))keep(m[1],m[2],date);
      }
    }
    if(list.length!==+nums[2]-Number(nums[1])+1)throw Error('Incomplete history page');
 }else if(id==='notes'){
   for(const m of main.matchAll(/<article\b[^>]*>([\s\S]*?)<\/article>/gi)){
     const links=Array.from(m[1].matchAll(anchor),a=>a[1]).filter(a=>cardRoutes.notes.test(a)&&publicLink(at(a)));
     const path=links[0];
     if(!path)continue;
     const txt=links.find(p=>/\.html$/.test(path)&&p===path.slice(0,-5)+'.txt');
     keep(path,first(m[1],/<h3\b[^>]*>([\s\S]*?)<\/h3>/i),first(m[1],/<p\b[^>]*>([\s\S]*?)<\/p>/i),txt?{plain:at(txt)}:{});
   }
 }else if(id==='archives'){
   keep('/text-archives/en/','Public reading editions','Read about the School’s downloadable editions in English, Literary Chinese and Egyptian.');
   for(const [,url,part] of main.matchAll(anchor)){
     if(!url.startsWith(repo)||!url.includes('/text-archive/downloads'))continue;
     if(url.endsWith('/downloads'))keep(url,'All public editions','The School’s original files on GitHub.');
     else keep(url,plain(decodeURIComponent(url.split('/').at(-1)).replace(/\.md$/i,'')),part);
   }
 }else{
    // The literary text index can have extra works, e.g. Ash-Watcher.
    // Keep the illustrated catalogue first. Dedupe by the canonical public URL.
    const extraText=id==='quad'?companion.split(/<main\b[^>]*>/i).at(-1).split(/<\/main>/i)[0]:'';
    for(const [,path,part] of (main+'\n'+extraText).matchAll(anchor)){
      if(!cardRoutes[id].test(path))continue;
      const name=id==='portraits'?first(part,/<strong class="profile-name">([\s\S]*?)<\/strong>/,first(part,/<b>([^<]*)<\/b>/)).replace(/<span aria-hidden="true"[^>]*>.*?<\/span>/g,''):first(part,/<h[23]\b[^>]*>([\s\S]*?)<\/h[23]>/);
      const slug=first(path,lang);
      const nameForShelf=name||(slug&&(english[slug]||plain(part)));
      if(!nameForShelf)continue;
      const desc=id==='portraits'?first(part,/<small class="stance">([\s\S]*?)<\/small>/,first(part,/<small class="being">([^<]*)<\/small>/)):first(part,/<p\b[^>]*>([\s\S]*?)<\/p>/);
      const extra=topics[path]?{branch:topics[path]}:{};
      if(slug){
        extra.lang='lzh';
        if(Object.hasOwn(english,slug))extra.edition=repo+'blob/3768e10b67bc0b467aaf5aebea837fb9f37aacd5/text-archive/english/main-nav/quadrangle--'+slug+'.md';
      }
      keep(path,nameForShelf,desc,extra);
    }
 }
 if(id!=='textbooks'&&!list.length)throw Error('No public entries');
 return {id,title,page,pages,total:total??list.length,source:at(origin),list};
}

const json=(v,status=200)=>Response.json(v,{status,headers:{'Cache-Control':status===200?'public, max-age=120, stale-if-error=1800':'no-store','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin','Referrer-Policy':'no-referrer'}});
// These exact eight immutable public editions were verified at publication.
// Keep the ordinary budget for every other shelf, index, revision and path.
export function archiveVolume(url){
 return typeof url==='string'&&/^https:\/\/github\.com\/liwinson\/100schools\/blob\/bbf52122b10b4904cd331187e75bd2a1cdc371d2\/text-archive\/downloads\/Rev0[0-7]%20Hundred%20Schools%20Archive\.md$/.test(url);
}
async function loadPage(url,send,maxBytes=1350000){
 const c=new AbortController(),clock=setTimeout(()=>c.abort(),6500);
 try{
   // workerd implements manual and follow. Reject every 3xx without following it.
   const r=await send(url,{method:'GET',redirect:'manual',signal:c.signal,credentials:'omit',
      headers:{Accept:'text/html, application/json, text/plain','User-Agent':'HundredSchools-Dream/1.0 (+https://dream.hundredschools.org/)'},
      cf:{cacheEverything:true,cacheTtlByStatus:{'200-299':300,'400-599':0}}});
   if(r.status!==200||r.redirected||!r.body){await r.body?.cancel();throw Error('Offline')}
   const reader=r.body.getReader(),decoder=new TextDecoder();
   let bytes=0,raw='';
   for(;;){
     const {done,value}=await reader.read();
     if(done)return raw+decoder.decode();
     bytes+=value.byteLength;
     if(bytes>maxBytes){await reader.cancel();throw Error('Source too large')}
     raw+=decoder.decode(value,{stream:true});
   }
 }finally{clearTimeout(clock)}
}
async function indexAt(id,page,send){
 const uri=id==='textbooks'?textbookFeed:at(page===1?racks[id][1]:'/record-of-changes/all/'+page+'/en/');
 if(id==='quad'){
    const [main,text]=await Promise.all([loadPage(uri,send),loadPage(at('/text/quadrangle/lzh/'),send).catch(()=>'')]);
    return collect(id,main,1,text);
 }
 return collect(id,await loadPage(uri,send),page);
}
const archiveIndex=repo+'tree/main/text-archive/downloads';
export const recapPage='https://tea.hundredschools.org/recaps';
// The web address of a directory is not a readable work. This is the
// publisher's own inventory of the ten public files on this shelf.
export function editionOf(url){
 if(!publicLink(url))return null;
 if(url===archiveIndex)return 'https://raw.githubusercontent.com/liwinson/100schools/3768e10b67bc0b467aaf5aebea837fb9f37aacd5/text-archive/downloads/README.md';
 if(url===house+'/text/')return url;
 if(url.startsWith(house+'/')){
   const path=url.slice(house.length);
   if(/^\/(?:[a-z0-9_-]+\/){0,5}(?:en|lzh)\/$/i.test(path)||
      /^\/notes\/(?:readers\/)?[\w.-]+\.(?:md|html|txt)$/.test(path)||
      /^\/exchange\/[\w-]+\/$/.test(path))return url;
 }
 if(url.startsWith(repo+'blob/')){
   const path=url.slice((repo+'blob/').length);
   if(/^(?:main|[0-9a-f]{40})\/(?:text-archive|textbooks|courses)\/(?:[a-z0-9._/-]|%20)+\.(?:md|txt)$/i.test(path))
      return 'https://raw.githubusercontent.com/liwinson/100schools/'+path;
 }
 return null;
}
// Text-only reading. Retain headings, paragraph boundaries and image
// descriptions when supplied in public text. Never execute or return markup.
export function paragraphs(source,url,volume=false){
 const md=url===archiveIndex||/\.(md|txt)$/i.test(url);
 let raw=source;
 if(md){
   if(/<!doctype html/i.test(raw.slice(0,200)))throw Error('Not a text edition');
   raw=raw.replace(/<!--[\s\S]*?-->/g,'')
      .replace(/^:{3,}[^\n]*$/gm,'')
      .replace(/\[[^\]\n]{0,100}\]\{aria-hidden="true"\}/g,'')
      .replace(/\{[.#][#.\w \-=":]*\}/g,'')
      .replace(/\\([\[\]*_])/g,'$1')
      .replace(/!\[([^\]]*)\]\([^)\n]*\)/g,'[$1]').replace(/\[([^\]]+)\]\([^)\n]*\)/g,'$1').replace(/^#{1,6}\s+/gm,'');
 }else{
   const m=/<main\b[^>]*>([\s\S]+?)<\/main>/i.exec(raw);
   if(!m)throw Error('No main article');
   raw=m[1];
   if(/<(?:article)\b/i.test(raw))raw=raw.slice(raw.search(/<article\b/i));
   raw=raw.replace(/<!--[\s\S]*?-->/g,'').replace(/<(script|style|template|button|noscript|nav|svg|canvas|iframe|audio|video|select|form|dialog)\b[^>]*>[\s\S]*?<\/\1>/gi,'')
          .replace(/<(span|p|div|label)\b[^>]*\baria-hidden="true"[^>]*>[\s\S]*?<\/\1>/gi,'')
          .replace(/<\/(?:span|small|sup|sub|label)>[ \t]*(?=[A-Za-z0-9]|<)/gi,' ')
          .replace(/<(?:h[1-6]|p|section|article|li)\b[^>]*>/ig,'\n')
          .replace(/<(?:br|hr)\b[^>]*>|<\/(?:p|li|dt|dd|h[1-6]|div|section|article|tr|blockquote|pre|caption|figcaption|details|summary)>/ig,'\n')
          .replace(/<\/(?:b|strong|small|header|q|td|th|time|summary|legend|aside|option|figure|picture)>/ig,' ').replace(/<[^>]*>/g,'');
 }
 const out=raw.split(/\r?\n+/).map(t=>plain(t,65536,true)).filter(Boolean);
 if(out.length===0||out.length>(volume?24000:12000)||out.reduce((n,s)=>n+s.length,0)>(volume?2400000:680000))throw Error('Use the original edition');
 return out;
}
async function read(request,send,m){
 const [,id,pageText,which,kind]=m,page=Number(pageText);
 if(!Object.hasOwn(racks,id)||page!==1&&id!=='history'||Number(which)>299)return json({error:'Unknown shelf.'},404);
 const rack=await indexAt(id,page,send),item=rack.list[Number(which)];
 const url=kind==='english'?item?.edition:item?.plain||item?.url;
 const origin=editionOf(url);
 if(!origin)return json({error:'Open the original edition.'},404);
 // No user-supplied paths or switches. The catalogue and edition check
 // above must both resolve the exact original version before raising a cap.
 const volume=id==='archives'&&kind==='original'&&archiveVolume(url);
 const lines=paragraphs(await loadPage(origin,send,volume?2750000:undefined),url,volume);
 return json({url,lines});
}
// A separate, fixed catalogue action, never a general Tea House URL.
// Only the published journal is public. Do not poll, pass credentials,
// follow links or cache an edition that the host can unpublish.
async function publishedJournal(send){
 const r=await send('https://tea.hundredschools.org/api/v1/recaps',{
  method:'GET',credentials:'omit',redirect:'manual',cache:'no-store',
  headers:{Accept:'application/json'},signal:AbortSignal.timeout(6500)});
 if(r.status!==200||r.redirected||!r.body||!/^application\/json(?:\s*;|$)/i.test(r.headers.get('Content-Type')||'')){
    await r.body?.cancel();throw Error('No public journal');
 }
 const reader=r.body.getReader(),decoder=new TextDecoder();
 let bytes=0,src='';
 for(;;){
   const {done,value}=await reader.read();
   if(done)break;
   bytes+=value.byteLength;
   if(bytes>1350000){await reader.cancel();throw Error('Journal too large')}
   src+=decoder.decode(value,{stream:true});
 }
 const {recaps}=JSON.parse(src+decoder.decode());
 if(!Array.isArray(recaps)||recaps.length>200)throw Error('Unexpected journal');
 const lines=['Published Tea House recaps'];
 if(!recaps.length)lines.push('There are no published recaps yet.');
 for(const entry of recaps){
    if(typeof entry?.title!=='string'||typeof entry.body!=='string'||entry.published===false||entry.published===0)throw Error('Unexpected journal entry');
    lines.push(plain(entry.title,400,true));
    for(const line of entry.body.split(/\r?\n+/)){
      if(line.trim())lines.push(plain(line,65536,true));
    }
 }
 if(lines.length>12000||lines.reduce((sum,t)=>sum+t.length,0)>680000)throw Error('Use the public journal');
 const result=json({url:recapPage,lines});
 result.headers.set('Cache-Control','no-store');
 return result;
}
export async function catalogue(request,send=fetch){
 const u=new URL(request.url);
 if(request.method!=='GET'||request.headers.has('Authorization')||u.search)return json({error:'Unknown shelf.'},404);
 const m=/^\/library-api\/([a-z]{1,16})(?:\/([1-9][0-9]{0,2}))?$/.exec(u.pathname);
 const r=/^\/library-api\/read\/([a-z]{1,16})\/([1-9][0-9]{0,2})\/(0|[1-9][0-9]{0,2})\/(original|english)$/.exec(u.pathname);
 try{
  if(r)return await read(request,send,r);
  if(u.pathname==='/library-api/journal'&&leaf('bench').link===recapPage)
     return await publishedJournal(send);
  const item=/^\/library-api\/leaf\/([a-z0-9]{1,24})$/.exec(u.pathname)?.[1];
  if(item&&Object.hasOwn(readings,item)){
     const url=leaf(item).link,origin=editionOf(url);
     if(origin)return json({url,lines:paragraphs(await loadPage(origin,send),url)});
  }
  if(!m||!Object.hasOwn(racks,m[1])||m[2]&&m[1]!=='history')return json({error:'Unknown shelf.'},404);
  return json(await indexAt(m[1],Number(m[2]||1),send));
 }catch{return json({error:'Open the published index or use the saved shelf.'},503)}
}
