import assert from 'node:assert/strict';
import {archiveVolume,catalogue,collect,editionOf,paragraphs,publicLink} from '../library/catalog.mjs';
import service from '../dream-chat-worker.mjs';
import {readFileSync} from 'node:fs';
const root='https://hundredschools.org',base='https://dream.hundredschools.org/library-api/';
const essay='<main><a href="/essays/water/en/"><h2>Water</h2><p>A public essay.</p></a></main>';
const plus=essay.replace('</main>','<a href="/essays/ink/en/"><h2>Ink and light</h2></a></main>');
const page='<header>Nav</header><main><nav>Menu</nav><article><h1>School</h1><p>A &lt; B &amp; C</p><script>forbidden()</script><p>See <em>ink</em>.</p></article></main><footer>Fin</footer>';
let current=essay,seen=[];
const send=async (addr,opt)=>{
   seen.push(addr);
   assert.equal(opt.method,'GET');assert.equal(opt.credentials,'omit');assert.equal(opt.redirect,'manual');
   const h=new Headers(opt.headers);for(const name of ['Authorization','Cookie','Referer','Origin'])assert(!h.has(name));
   return new Response(addr===root+'/essays/en/'?current:page,{headers:{'Content-Type':'text/html'}});
};
async function request(p,o={}){
 const res=await catalogue(new Request(base+p,o),send);
 assert.equal(res.headers.get('X-Content-Type-Options'),'nosniff');
 return res.ok?await res.json():res.status;
}
assert.equal((await request('essays')).total,1);
current=plus;
assert.equal((await request('essays')).total,2);
assert.deepEqual(paragraphs('## Ratios\n2 < 3 > 1\nA &lt; T \n文','algebra.md'),['Ratios','2 < 3 > 1','A < T','文']);
const one=await request('read/essays/1/1/original',{headers:{Cookie:'none'}});
assert.deepEqual(one,{url:root+'/essays/ink/en/',lines:['School','A < B & C','See ink.']});
assert.equal(seen.at(-1),root+'/essays/ink/en/');
assert.equal(await request('read/essays/1/2/original'),404);
assert.equal(await request('read/essays/1/0/english'),404);
assert.equal(await request('read/essays/2/0/original'),404);
const shared=await request('leaf/trust');
assert.equal(shared.url,root+'/essays/where-did-that-answer-come-from/en/');
assert.equal(seen.at(-1),shared.url);
const q=collect('quad','<main><a href="/text/quadrangle/example/lzh/"><h2>Example</h2></a></main>',1,
 '<main><a href="/text/quadrangle/example/lzh/">異</a><a href="/text/quadrangle/ash-watcher/lzh/">守燼</a><a href="/text/quadrangle/fresh/lzh/">書</a></main>');
assert.deepEqual(q.list.map(e=>e.name),['Example','Ash-Watcher','書']);
assert(q.list[1].edition);
const n=seen.length;
for(const p of ['leaf/constructor','leaf/key', 'leaf/bench','leaf/../../','leaf/hack%2F','leaf/trust?path=http:'])assert.equal(await request(p),404);
for(const p of ['unknown','private','main?q=yes','essays/4','read/catalogue/1/1/english','https://elsewhere.invalid','read/notes/1/0/https%3aexample','read/essays/0/0/original'])assert.equal(await request(p),404);
for(const options of [{headers:{Authorization:'Bearer placeholder'}},{method:'POST'}])assert.equal(await request('essays',options),404);
assert.equal(seen.length,n);
for(const url of ['javascript:1','//example.org','https://other.invalid/essays/x/en/',root+'/private/en/',root+'/scriptorium/sealed/en/',root+'/foo',root+'/notes/%2Fchange.md','https://tea.hundredschools.org/m/',root+'/essays/b/../en/']){
 assert(!publicLink(url));assert.equal(editionOf(url),null);
}
const t=collect('textbooks',JSON.stringify([{published:true,url:root+'/textbooks/birds/en/',title:'Birds'},{published:false,url:root+'/textbooks/cats/en/',title:'Cats'},{title:'Unknown',published:true,url:'https://unrelated.invalid/'}]));
assert.equal(t.total,1);assert.equal(t.list[0].name,'Birds');
const saved=globalThis.fetch;
try{
 const notice='<main><article id="notice"><a href="/notes/time.html">Interactive</a><a href="/notes/time.txt">Plain</a><h3>Time</h3><p>Clock</p></article></main>';
 globalThis.fetch=async url=>new Response(url===root+'/en/'?plus:url===root+'/scriptorium/notes/en/'?notice:url===root+'/notes/time.txt'?'Hello, reader.':'Unknown');
 const origin=await service.fetch(new Request(base+'main'),{});
 assert(origin.ok);assert.equal((await origin.json()).list[1].url,one.url);
 const row=(await (await service.fetch(new Request(base+'notes'),{})).json()).list[0];
 assert.equal(row.url,root+'/notes/time.html');assert.equal(row.plain,root+'/notes/time.txt');
 assert.deepEqual(await (await service.fetch(new Request(base+'read/notes/1/0/original'),{})).json(),{lines:['Hello, reader.'],url:row.plain});
}finally{globalThis.fetch=saved}
const master=JSON.parse(readFileSync('site/registry.json'));
for(const [key,d]of Object.entries(master)){
 assert(publicLink(d.source),key);
 for(const item of d.list){assert(publicLink(item.url),item.url);if(item.edition)assert(editionOf(item.edition));}
 assert.equal(d.list.length,new Set(d.list.map(a=>a.url)).size);
}
const history=[];
for(let j=1;j<=master.history.pages;j++){
  const d=master[j>1?'history/'+j:'history'];
  assert.equal(d.page,j);assert.equal(d.total,master.history.total);
  history.push(...d.list.map(a=>a.url));
}
assert.equal(history.length,master.history.total);
assert.equal(new Set(history).size,master.history.total);
console.log('PASS Live insert, plain reader, anonymous routing, textbook opt-in, saved links and '+history.length+' public changes');

// Known volumes exceed the ordinary byte, line and character limits. Replay
// their saved links anonymously, and prove no neighbouring path gets the cap.
const volumes=master.archives.list.filter(item=>archiveVolume(item.url));
assert.equal(volumes.length,8);
const source=volumes[0].url;
const long=('water '.repeat(19)+'\n').repeat(14000);
const asArchive=async (url,text,shelf='archives')=>{
  const idx=shelf==='archives'?'<main><a href="'+url+'">Original</a></main>':
      JSON.stringify([{published:true,url,title:'Other shelf'}]);
  const position=shelf==='archives'?1:0;
  const path='read/'+shelf+'/1/'+position+'/original';
  return catalogue(new Request(base+path), async (addr,opt)=>{
     assert.equal(opt.credentials,'omit');assert.equal(opt.redirect,'manual');
     return new Response(addr===editionOf(url)?text:idx);
  });
};
const volume=await (await asArchive(source,long)).json();
assert.equal(volume.url,source);assert.equal(volume.lines.length,14000);
assert.equal(volume.lines.at(-1),long.split('\n')[0].trim());
assert.equal((await asArchive(source,'水'.repeat(917000))).status,503); // over 2.75 MB
assert.equal((await asArchive(source,'a\n'.repeat(24001))).status,503);
assert.equal((await asArchive(source,('a'.repeat(201)+'\n').repeat(12000))).status,503);
assert.equal((await asArchive(source,long,'textbooks')).status,503);
for(const link of [source.replace(/Rev0\d/,'Rev08'), source.replace(/blob\/[0-9a-f]+/,'blob/main'),
                   source.replace('Archive.md','Draft.md')]){
   assert(!archiveVolume(link));
   assert.equal((await asArchive(link,('水'.repeat(200)+'\n').repeat(2300))).status,503); // bytes alone
   assert.equal((await asArchive(link,long)).status,503);
}
assert.throws(()=>paragraphs('a\n'.repeat(12001),source));
assert.throws(()=>paragraphs(('b'.repeat(100)+'\n').repeat(6801),source));
console.log('PASS eight exact archive URLs, larger published volume, unchanged ordinary limits');

const indexUrl='https://github.com/liwinson/100schools/tree/main/text-archive/downloads';
assert.equal(editionOf(indexUrl),'https://raw.githubusercontent.com/liwinson/100schools/3768e10b67bc0b467aaf5aebea837fb9f37aacd5/text-archive/downloads/README.md');
assert.equal(editionOf(root+'/text/'),root+'/text/');
assert.equal(editionOf(indexUrl+'/elsewhere'),null);
assert.equal(editionOf('https://tea.hundredschools.org/recaps'),null);
let journalHits=0;
async function journal(path,source,opts={}){
 return catalogue(new Request(base+path,opts),async (addr,ok)=>{
   journalHits++;assert.equal(addr,'https://tea.hundredschools.org/api/v1/recaps');
   assert.equal(ok.method,'GET');assert.equal(ok.credentials,'omit');assert.equal(ok.cache,'no-store');assert.equal(ok.redirect,'manual');
   assert.deepEqual(Object.keys(ok.headers),['Accept']);
   return source instanceof Response?source:Response.json(source);
 });
}
const journalBody={recaps:[{title:'Water',body:'The table\nsettles.',id:'ignored',author:'ignored',other:'ignored'}],other:'ignored'};
const safeJournal=await journal('journal',journalBody,{headers:{cookie:'visitor=unused'}});
assert.equal(safeJournal.headers.get('Cache-Control'),'no-store');
assert.deepEqual(await safeJournal.json(),{url:'https://tea.hundredschools.org/recaps',lines:['Published Tea House recaps','Water','The table','settles.']});
for(const endpoint of ['journal/1','journal?room=someone','journal/private','leaf/bench'])assert.equal((await journal(endpoint,journalBody)).status,404);
for(const opts of [{method:'POST'},{headers:{Authorization:'not accepted'}}])assert.equal((await journal('journal',journalBody,opts)).status,404);
assert.equal(journalHits,1);
for(const invalid of [
  {recaps:[{title:'Draft',body:'Not for the journal',published:false}]},
  {body:'No list'}, {recaps:[{title:'Only a title'}]},
  new Response('',{status:302,headers:{location:'https://tea.hundredschools.org/m/private'}}),
  new Response('<h1>Not JSON</h1>')]){
   const failed=await journal('journal',invalid);
   assert.equal(failed.status,503);assert(!JSON.stringify(await failed.json()).includes('Draft'));
}
console.log('PASS anonymous journal, two indexes, no Tea House URL input or caching.');
