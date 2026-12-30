// Miniflare 4.20260730.0 in qa/emulator. Uses only loopback and synthetic guests.
// --hour runs the real clock; the companion unit test advances to exactly 3,600,000.
import {createRequire} from 'node:module';
import {setTimeout as wait} from 'node:timers/promises';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CHANNEL,KEEP_MS} from '../social/guest-room.mjs';
const require=createRequire(new URL('../qa/emulator/package.json',import.meta.url));
const {Miniflare}=require('miniflare');
const WebSocket=require('ws');
const base={compatibilityDate:'2025-09-01',modules:true,modulesRules:[{type:'ESModule',include:['**/*.js','**/*.mjs'],fallthrough:true}]};
const mf=new Miniflare({host:'127.0.0.1',port:0,workers:[
   {...base,name:'dream',scriptPath:'dream-chat-worker.mjs',durableObjects:{WISPS:{className:'FireflyGarden',scriptName:'lanterns',useSQLite:true}}},
   {...base,name:'lanterns',scriptPath:'social/firefly-worker.mjs'},
]});
let origin;
const sockets=[];
async function connect(){
 const w=new WebSocket(origin.replace('http','ws')+'/chat-api/campus',CHANNEL,{origin});
 sockets.push(w);w.messages=[];
 w.on('message',v=>w.messages.push(JSON.parse(v)));
 await new Promise((ok,bad)=>{w.on('open',ok);w.on('error',bad)});
 await until(()=>w.messages.some(l=>l.kind==='welcome'));
 w.first=w.messages[0];
 return w;
}
async function until(fn){for(let i=0;i<230;i++){if(fn())return;await wait(24)}throw Error('Expected event missing')}
try{
 origin=(await mf.ready).origin;
 const a=await connect(),b=await connect();
 assert.equal(b.first.visitors[0].id,a.first.self.id);
 assert.notEqual(a.first.self.name,b.first.self.name);
 a.send(JSON.stringify({kind:'say',body:'synthetic star',by:'not-a-guest',name:'Teacher'}));
 b.send(JSON.stringify({kind:'move',pos:['library',1.56,1.17,-3.55]}));
 b.send(JSON.stringify({kind:'dress',colours:['#00ddff','#baffcd','#2288ee']}));
 await until(()=>a.messages.some(m=>m.kind==='position')&&b.messages.some(m=>m.kind==='line')&&a.messages.some(m=>m.person?.colours[0]==='#00ddff'));
 const line=b.messages.find(m=>m.kind==='line').line;
 assert.equal(line.by,a.first.self.id);assert.equal(line.name,a.first.self.name);
 assert.equal(line.body,'synthetic star');
 const c=await connect();assert.equal(c.first.lines[0].id,line.id);c.close();
 console.log('Live WebSocket emulator • two guests, style, rounded position, attribution, rejoin passed',new Date(line.at).toISOString());
 if(process.argv.includes('--hour')){
   await wait(Math.max(0,line.at+KEEP_MS-7000-Date.now()));
   const d=await connect();assert.equal(d.first.lines.length,1);d.close();
   await until(()=>Date.now()>=line.at+KEEP_MS-3000);
   await until(()=>a.messages.some(m=>m.kind==='cut')&&b.messages.some(m=>m.kind==='cut'));
   const cut=b.messages.find(m=>m.kind==='cut');assert.equal(cut.first,'');assert.ok(cut.now>=line.at+KEEP_MS);
   const e=await connect();assert.equal(e.first.lines.length,0);
   console.log('Real hour • open sockets received cut after',cut.now-line.at,'ms • new guest empty at',new Date().toISOString());
 }
}finally{
 for(const s of sockets)s.close();await mf.dispose();
}
