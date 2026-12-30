// Exercise the actual fetch implementation of workerd, without outside traffic.
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const require=createRequire(new URL('../qa/emulator/package.json',import.meta.url));
const {Miniflare,Response:Reply}=require('miniflare');
const hits=[];
const mf=new Miniflare({host:'127.0.0.1',port:0,compatibilityDate:'2025-09-01',modules:true,modulesRules:[{type:'ESModule',include:['**/*.js','**/*.mjs'],fallthrough:true}],scriptPath:'dream-chat-worker.mjs',outboundService:async r=>{
 const url=new URL(r.url);
 assert(!r.headers.has('authorization')&&!r.headers.has('cookie'));
 hits.push(url.pathname);
 if(url.href==='https://tea.hundredschools.org/api/v1/recaps')return new Reply(JSON.stringify({recaps:[{title:'Outside',body:'Two cups'}]}),{headers:{'Content-Type':'application/json'}});
 if(url.hostname==='raw.githubusercontent.com')return new Reply('[]');
 if(url.hostname!=='hundredschools.org')return new Reply('',{status:404});
 if(url.pathname==='/essays/en/')return new Reply('<main><a href="/essays/water/en/"><h2>Water</h2><p>A public essay.</p></a></main>');
 if(url.pathname==='/essays/water/en/')return new Reply('<main><article><p>Drink tea.</p></article></main>');
 if(url.pathname==='/scriptorium/en/')return new Reply('',{status:302,headers:{location:'https://hundredschools.org/essays/en/'}});
 return new Reply('',{status:404});
}});
try{
 for(const [shelf,status] of [['textbooks',200],['essays',200],['read/essays/1/0/original',200],['script',503]]){
   const r=await mf.dispatchFetch('https://dream.hundredschools.org/library-api/'+shelf);
   const body=await r.json();
   console.log(shelf,r.status,hits.length);
   assert.equal(r.status,status,shelf);
   if(shelf==='essays')assert.equal(body.list[0].name,'Water');
   if(shelf==='textbooks')assert.equal(body.list.length,0);
   if(shelf.startsWith('read/'))assert.deepEqual(body.lines,['Drink tea.']);
 }
 assert.equal(hits.length,5);
 const journal=await mf.dispatchFetch('https://dream.hundredschools.org/library-api/journal');
 assert.equal(journal.status,200);assert.equal(journal.headers.get('Cache-Control'),'no-store');
 assert.deepEqual((await journal.json()).lines,['Published Tea House recaps','Outside','Two cups']);
 assert.deepEqual(hits.slice(5),['/api/v1/recaps']);console.log('PASS Worker guest shelves, plain reading and blocked redirect.');
}finally{await mf.dispose()}
