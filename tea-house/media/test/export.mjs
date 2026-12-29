import test from 'node:test';
import assert from 'node:assert/strict';
import {unzipSync} from 'fflate/browser';
import {writeFileSync} from 'node:fs';
import {exportMeeting} from '../index.mjs';

const png = Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII='),x=>x.charCodeAt(0));
const txt = new TextEncoder().encode('<script>secret</script>');
const records=[{id:'img_08',name:'茶點 樣本.png',mime:'image/png',size:png.length,caption:'<茶> & coffee',figure:8,url:'/f/1?token=private',preview:'/f/1?key=hidden'},{id:'../bad',name:'../../bad.html',mime:'text/html',size:txt.length,caption:'',url:'/f/2'}];
const data={meeting:{id:'m-first',title:'<a>茶館',zh:'來歸之會',channel:'hall',scope:'private',owner:'w',phase:'live',start:1740000000000,end:1740000300000},
 messages:[{id:1,name:'Wui',user:'w',at:1740000002000,text:'第一句\nnext line',tea:'紅茶',files:[records[0]],reply:null,edited:1740000003000},{id:2,name:'x',user:'x',at:1740000004000,text:'<script>window.sideEffect=true</script>',reply:1,files:[records[1]],tea:'',edited:null}],
 files:records,edits:[{id:1,at:1740000003000,text:'old message'}],attendance:[{id:'w',name:'Wui',state:'observing',at:1740000001500}],
 recap:{published:false,body:'Draft\n<script>block</script>'}};
const readFile=async id=>id==='img_08'?png.buffer:txt.buffer;
const str=buf=>new TextDecoder().decode(buf);
test('JSONL contains one complete UTF-8 record per message, metadata, edits, file reference, no credentials',async()=>{
 const r=await exportMeeting(data,'jsonl',readFile);
 assert.equal(r.status,200);assert.match(r.headers.get('content-type'),/x-ndjson/);
 assert.match(r.headers.get('cache-control'),/no-store/);
 const raw=await r.text(), rows=raw.trimEnd().split('\n').map(s=>JSON.parse(s));
 assert.equal(rows.length,2);
 assert.equal(rows[0].text,data.messages[0].text);assert.equal(rows[0].history[0].text,'old message');
 assert.equal(rows[0].files[0].figure,8);assert.equal(rows[1].reply,1);assert.equal(rows[0].time,new Date(data.messages[0].at).toISOString());
 assert.doesNotMatch(raw,/token=|key=hidden/);
});
test('Markdown has stable links in ZIP and no executable HTML',async()=>{
 const raw=await (await exportMeeting(data,'md',readFile)).text();
 assert.match(raw,/第一句/);assert.doesNotMatch(raw,/<script>/);assert.match(raw,/↳ #1/);
});
test('streaming zip, no compression, safe relative assets and no links carrying extra access',async()=>{
 const attempted=[];
 const r=await exportMeeting(data,'zip',async id=>{attempted.push(id);return readFile(id)});
 assert.equal(attempted.length,0);
 const bytes=new Uint8Array(await r.arrayBuffer());
 const members=unzipSync(bytes);
 assert.deepEqual(attempted,['img_08','../bad']);
 assert.equal(Object.keys(members).length,7); assert.deepEqual(Object.keys(members).slice(0,6),['meeting.json','index.html','transcript.md','transcript.jsonl','recap.md','files/img_08-茶點_樣本.png']);
 assert.deepEqual(members['files/img_08-茶點_樣本.png'],png);
 assert.match(Object.keys(members).at(-1),/html\.download$/);
 assert.deepEqual(members[Object.keys(members).at(-1)],txt);
 assert(Object.keys(members).every(n=>!n.includes('..')&&!n.startsWith('/')));
 for(const key of Object.keys(members).filter(n=>!n.startsWith('files/'))){
  assert.doesNotMatch(str(members[key]),/token=|key=hidden/);
 }
 const rendered=str(members['index.html']);
 assert.doesNotMatch(rendered,/lang="lzh"|來歸之會/);
 assert.match(rendered,/第一句/);
 assert.equal(JSON.parse(str(members['meeting.json'])).meeting.zh,'來歸之會');
 assert.match(rendered,/&lt;script&gt;/);assert.doesNotMatch(rendered,/<script>/);
 assert.match(rendered,/href="#m1"/); assert.match(rendered,/img_08-%E8/);assert.match(rendered,/Draft recap/);
 assert.match(str(members['transcript.md']),/files\/img_08-/);
 assert.equal(str(members['transcript.jsonl']),await (await exportMeeting(data,'jsonl',readFile)).text());
 if(process.env.TEST_ARCHIVE === 'true') {
  writeFileSync(new URL('./archive.zip',import.meta.url),bytes);
  writeFileSync(new URL('./fixture.json',import.meta.url),JSON.stringify(data));
 }
});
test('missing file aborts rather than silently losing a meeting attachment',async()=>{
 const r=await exportMeeting(data,'zip',async()=>null);
 await assert.rejects(()=>r.arrayBuffer(),/Missing or changed/);
});
test('unknown format is rejected',async()=>{
 assert.equal((await exportMeeting(data,'toString',readFile)).status,400);
});
test('empty meetings yield usable archives without a draft',async()=>{
 const data0={...data,messages:[],files:[],edits:[],attendance:[],recap:null};
 const b=new Uint8Array(await (await exportMeeting(data0,'zip',readFile)).arrayBuffer());
 const zip=unzipSync(b);
 assert.equal(zip['transcript.jsonl'].length,0);assert.match(str(zip['recap.md']),/No recap/);
});
test('exact 8 MB attachment survives round-trip',async()=>{
 const next={...data,messages:[],files:[{id:'b',name:'b.txt',mime:'text/plain',size:8_000_000}]};
 const b=new Uint8Array(8_000_000);b[0]=42;b[7_999_999]=101;
 const r=await exportMeeting(next,'zip',async()=>b.buffer);
 const bytes=new Uint8Array(await r.arrayBuffer());
 assert.deepEqual(unzipSync(bytes)['files/b-b.txt'],b);
});
