// One anonymous, public-only route for bibliographic metadata. No upstream
// request is made to a URL supplied by a visitor or by a scraped page.
// See library/README.md for the publication contract.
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
function plain(t='',limit=128){
 const clean=String(t).replace(/<[^>]+>/g,'').replace(/&(#x[\da-f]+|#\d+|\w+);/gi,(raw,key)=>{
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
export function collect(id,html='',page=1){
 if(!Object.hasOwn(racks,id)||!Number.isInteger(page)||page<1||page>999||page>1&&id!=='history')throw Error('Invalid shelf');
 let list=[],pages=1,total,title=racks[id][0],origin=racks[id][1];
 if(id==='history'&&page!==1)origin='/record-of-changes/all/'+page+'/en/';
 const keep=(link,name,blurb,extras={})=>{
    const url=link.startsWith('/')?at(link):link;
    if(!name||!publicLink(url)||list.some(e=>e.url===url)||list.length>=300)return;
    list.push({name:plain(name),about:plain(blurb,325),url,...extras});
 };
 const main=html.split(/<main\b[^>]*>/i).at(-1).split(/<\/main>/i)[0];
 if(id==='main')for(const [name,path,desc,branch] of index)keep(path,name,desc,branch?{branch}:{});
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
   for(const m of main.matchAll(/<article>([\s\S]*?)<\/article>/gi)){
     const path=first(m[1],/href="([^"]+)"/);
     if(cardRoutes.notes.test(path))keep(path,first(m[1],/<h3>(.*?)<\/h3>/),first(m[1],/<p>(.*?)<\/p>/));
   }
 }else if(id==='archives'){
   keep('/text-archives/en/','Public reading editions','Read about the School’s downloadable editions in English, Literary Chinese and Egyptian.');
   for(const [,url,part] of main.matchAll(anchor)){
     if(!url.startsWith(repo)||!url.includes('/text-archive/downloads'))continue;
     if(url.endsWith('/downloads'))keep(url,'All public editions','The School’s original files on GitHub.');
     else keep(url,plain(decodeURIComponent(url.split('/').at(-1)).replace(/\.md$/i,'')),part);
   }
 }else{
    for(const [,path,part] of main.matchAll(anchor)){
      if(!cardRoutes[id].test(path))continue;
      const name=id==='portraits'?first(part,/<strong class="profile-name">([\s\S]*?)<\/strong>/,first(part,/<b>([^<]*)<\/b>/)).replace(/<span aria-hidden="true"[^>]*>.*?<\/span>/g,''):first(part,/<h[23]\b[^>]*>([\s\S]*?)<\/h[23]>/);
      if(!name)continue;
      const desc=id==='portraits'?first(part,/<small class="stance">([\s\S]*?)<\/small>/,first(part,/<small class="being">([^<]*)<\/small>/)):first(part,/<p\b[^>]*>([\s\S]*?)<\/p>/);
      const slug=first(path,lang),extra=topics[path]?{branch:topics[path]}:{};
      if(slug){
        extra.lang='lzh';
        if(Object.hasOwn(english,slug))extra.edition=repo+'blob/3768e10b67bc0b467aaf5aebea837fb9f37aacd5/text-archive/english/main-nav/quadrangle--'+slug+'.md';
      }
      keep(path,name,desc,extra);
    }
 }
 if(id!=='textbooks'&&!list.length)throw Error('No public entries');
 return {id,title,page,pages,total:total??list.length,source:at(origin),list};
}

const json=(v,status=200)=>Response.json(v,{status,headers:{'Cache-Control':status===200?'public, max-age=120, stale-if-error=1800':'no-store','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin','Referrer-Policy':'no-referrer'}});
async function loadPage(url,send){
 const c=new AbortController(),clock=setTimeout(()=>c.abort(),6500);
 try{
   const r=await send(url,{method:'GET',redirect:'error',signal:c.signal,credentials:'omit',
      headers:{Accept:'text/html, application/json, text/plain','User-Agent':'HundredSchools-Dream/1.0 (+https://dream.hundredschools.org/)'},
      cf:{cacheEverything:true,cacheTtlByStatus:{'200-299':300,'400-599':0}}});
   if(!r.ok||!r.body)throw Error('Offline');
   const reader=r.body.getReader(),decoder=new TextDecoder();
   let bytes=0,raw='';
   for(;;){
     const {done,value}=await reader.read();
     if(done)return raw+decoder.decode();
     bytes+=value.byteLength;
     if(bytes>1350000){await reader.cancel();throw Error('Source too large')}
     raw+=decoder.decode(value,{stream:true});
   }
 }finally{clearTimeout(clock)}
}
export async function catalogue(request,send=fetch){
 const u=new URL(request.url);
 const m=/^\/library-api\/([a-z]{1,16})(?:\/([1-9][0-9]{0,2}))?$/.exec(u.pathname);
 if(request.method!=='GET'||request.headers.has('Authorization')||u.search||!m||!Object.hasOwn(racks,m[1])||m[2]&&m[1]!=='history')return json({error:'Unknown shelf.'},404);
 const id=m[1],page=Number(m[2]||1);
 const uri=id==='textbooks'?textbookFeed:at(page===1?racks[id][1]:'/record-of-changes/all/'+page+'/en/');
 try{return json(collect(id,id==='main'?'':await loadPage(uri,send),page))}
 catch{return json({error:'Open the published index or use the saved shelf.'},503)}
}
