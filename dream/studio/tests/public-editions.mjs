// One pass over public catalogue entries. No chat sockets or credentials.
// Use the deployed catalogue's own traversals against the actual public
// pages, reusing an index fetched once for multiple works. Audit only.
// Do not follow links found in a work. Only the metadata report is saved.
import {createHash} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
import {catalogue,editionOf,racks,archiveVolume} from '../library/catalog.mjs';
import {readings,leaf} from '../academy/leaves-of-reading.js';
import {setTimeout as delay} from 'node:timers/promises';
const saved=JSON.parse(await readFile('site/registry.json','utf8'));
const meta={},indexMemo=new Map(),distinct=new Map(),issues=[],dirs=[],catalogues={};
let requests=0,last=0,actions=0,archiveLines=0,archiveCount=0;
const log={date:new Date().toISOString(),commit:process.env.GITHUB_SHA};
const readerURL='https://dream.hundredschools.org/library-api/';
const publicSite='https://hundredschools.org';
let n=0;
async function real(url,init,cache=false){
 const u=new URL(url);
 if(!(u.origin===publicSite||u.origin==='https://raw.githubusercontent.com'&&u.pathname.startsWith('/liwinson/100schools/'))||
    u.search||u.username||u.password||u.hash||init.method!=='GET'||init.credentials!=='omit'||init.redirect!=='manual')throw Error('Unexpected source');
 if(indexMemo.has(url))return new Response(indexMemo.get(url));
 // One request at a time, a minimum of 450ms between starts, and a ceiling.
 if(requests>=650)throw Error('Audit budget exhausted');
 await delay(Math.max(0,last+450-Date.now()));
 const opt={method:'GET',headers:init.headers,credentials:'omit',redirect:'manual',signal:init.signal};
 requests++;last=Date.now();
 let result;
 try {result=await fetch(url,opt)}
 catch(e){meta[url]={status:e.name};throw e;}
 const m=meta[url]={status:result.status,bytes:Number(result.headers.get('content-length'))||null,
      mime:result.headers.get('content-type'),framing:result.headers.get('x-frame-options')||result.headers.get('content-security-policy')?.match(/frame-ancestors[^;]*/)?.[0]||null};
 if(result.status===429){console.log('Rate limited. Stopping.');process.exit(2)}
 if(result.status!==200){console.log('Source',result.status,u.pathname);return result;}
 if(cache){
    const buf=new Uint8Array(await result.arrayBuffer());
    if(buf.length>1350000)throw Error('Index too large');
    m.bytes=buf.length;indexMemo.set(url,buf);return new Response(buf)
 }
 return result;
}
async function shelf(key){
 const response=await catalogue(new Request(readerURL+key),(u,f)=>real(u,f,true));
 if(!response.ok){issues.push({key,reason:'Index unavailable'});return null;}
 const data=await response.json();
 catalogues[key]=[data.list.length,data.total,data.pages];
 return data;
}
async function test(key,url){
 if(!url)return;
 const origin=editionOf(url);
 if(!origin){dirs.push([key,url]);return;}
 actions++;
 if(distinct.has(origin))return;
 let failure;
 try{
  const t=Date.now(),res=await catalogue(new Request(readerURL+key),(u,f)=>real(u,f));
  let parsed=await res.json();
  if(res.status!==200||parsed.url!==url||!Array.isArray(parsed.lines)||!parsed.lines.every(t=>typeof t==='string')||!parsed.lines.join('').trim()){
    failure={expected:url,actual:parsed.url||null,status:res.status,upstream:meta[origin]||null};
  }else{
    const bytes=parsed.lines.join('\n');
    const stats={key,url,lines:parsed.lines.length,chars:bytes.length,elapsed:Date.now()-t,
       sha256:createHash('sha256').update(bytes).digest('hex')};
    distinct.set(origin,stats);
    if(archiveVolume(url)){archiveCount++;archiveLines+=parsed.lines.length}
    if(++n%25===0||archiveVolume(url))console.log('Read',n,'unique editions. Latest',key,stats.lines,'paragraphs');
    return;
  }
 }catch(e){failure={expected:url,exception:e.message};}
 console.log('Unreadable',key,JSON.stringify(failure));
 distinct.set(origin,null);issues.push({key,...failure});
}
for(const id of ['archives','notes','quad','essays','portraits','experiments','drafts','textbooks','script','main','history']){
 if(!Object.hasOwn(racks,id))throw Error('Unknown key');
 let pages=1;
 for(let page=1;page<=pages;page++){
  const k=page===1?id:id+'/'+page,data=await shelf(k);
  if(!data)continue;
  if(page===1)pages=data.pages;
  if(!Number.isSafeInteger(pages)||pages>80)throw Error('Revisit pagination');
  for(const [i,entry] of data.list.entries()){
    await test('read/'+id+'/'+page+'/'+i+'/original',entry.plain||entry.url);
    if(entry.edition)await test('read/'+id+'/'+page+'/'+i+'/english',entry.edition);
  }
 }
 console.log(id, 'complete', n,'readable',issues.length,'issues');
}
for(const key of Object.keys(readings))await test('leaf/'+key,leaf(key).link);
const unmatchedSaved=[];
for(const [key,tab] of Object.entries(saved))for(const entry of tab.list){
 for(const url of [entry.plain||entry.url,entry.edition].filter(Boolean)){
    const origin=editionOf(url);
    if(origin&&!distinct.get(origin))unmatchedSaved.push([key,url]);
 }
}
const summary={actions,unique:distinct.size,readable:n,archiveCount,archiveLines,requests,issues,unmatchedSaved,dirs,
    framing:Object.values(meta).filter(v=>v.framing).length};
console.log(JSON.stringify(summary).slice(0,3700));
await writeFile('public-shelves.json',JSON.stringify({...log,summary,catalogues,editions:[...distinct.values()].filter(Boolean),meta},null,1));
if(issues.length||unmatchedSaved.length)process.exitCode=1;
