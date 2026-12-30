// A real pair of workers and three synthetic visitors. No external endpoints,
// microphone access, recorded audio, or production chat messages.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {setTimeout as wait} from 'node:timers/promises';
import {GuestRoom,CHANNEL} from '../social/guest-room.mjs';
import {RATE,SAMPLES,FRAME,HEADER,audible} from '../social/near.mjs';
import {rms,compress,expand} from '../social/voice-codec.js';
const require=createRequire(new URL('../qa/emulator/package.json',import.meta.url));
const {Miniflare}=require('miniflare'),WS=require('ws');
const wave=Float32Array.from({length:SAMPLES},(_,i)=>.186*Math.sin(i*.186));
const chunk=compress(wave),roundtrip=expand(chunk);
assert.equal(chunk.byteLength,FRAME);
assert(rms(roundtrip.map((v,i)=>v-wave[i]))<.01);
assert(!audible(['tea',0,1,0],['library',0,1,0]));
assert(audible(['library',-7,1,-7],['library',7,1,7])>.44);
assert(audible(['grounds',0,1,0],['grounds',2.1,1,0])>.3);
assert.equal(audible(['grounds',0,1,0],['grounds',3.75,1,0]),0);
const shared={compatibilityDate:'2025-09-01',modules:true,modulesRules:[{type:'ESModule',include:['**/*.js','**/*.mjs'],fallthrough:true}]};
const mf=new Miniflare({host:'127.0.0.1',port:0,workers:[
 {...shared,name:'app',scriptPath:'dream-chat-worker.mjs',durableObjects:{WISPS:{className:'FireflyGarden',scriptName:'air',useSQLite:true}}},
 {...shared,name:'air',scriptPath:'social/firefly-worker.mjs'}]});
const sockets=[];
async function until(condition){for(let i=0;i<130;i++){if(condition())return;await wait(20)}throw Error('Missing event')}
try{
 const base=(await mf.ready).origin;
 async function join(){
   const w=new WS(base.replace('http','ws')+'/chat-api/campus',CHANNEL,{origin:base});
   sockets.push(w);w.frames=[];w.messages=[];
   w.on('message',(v,b)=>b?w.frames.push(v):w.messages.push(JSON.parse(v)));
   w.msg=obj=>w.send(JSON.stringify(obj));
   w.move=(zone,x)=>w.msg({kind:'move',pos:[zone,x,1.6,0]});
   w.ears=(listen,mic=false)=>w.msg({kind:'ears',listen,mic});
   await until(()=>w.messages[0]?.kind==='welcome');w.id=w.messages[0].self.id;
   return w;
 }
 const [a,b,c]=await Promise.all([join(),join(),join()]);
 a.move('grounds',0);b.move('grounds',2.09);c.move('grounds',3.8);
 a.send(chunk);a.ears(true,true);b.ears(true);c.ears(true);
 await until(()=>b.messages.some(v=>v.kind==='mic'&&v.id===a.id));
 await wait(45);a.send(chunk);
 await until(()=>b.frames.length===1);
 const got=b.frames.shift();assert.equal(got.length,FRAME+HEADER);
 assert.equal(got.subarray(0,36).toString(),a.id);assert(got.subarray(HEADER).equals(Buffer.from(chunk)));
 assert(!a.frames.length&&!c.frames.length);
 b.move('library',0);await until(()=>a.messages.some(p=>p.kind==='position'&&p.id===b.id&&p.pos[0]==='library'));a.send(chunk);await wait(130);
 assert(!b.frames.length&&!c.frames.length);
 a.move('library',7);c.move('library',-6);
 await until(()=>b.messages.some(v=>v.kind==='mic'&&!v.mic));
 a.send(chunk);await wait(65);assert(!b.frames.length&&!c.frames.length);
 a.ears(true,true);c.ears(false);await wait(235);a.send(chunk);
 await until(()=>b.frames.length===1&&c.messages.some(v=>v.kind==='pulse'&&v.id===a.id));assert(!c.frames.length);
 a.ears(false);a.send(chunk);await wait(95);assert.equal(b.frames.length,1);
 const f=await join();assert(!f.frames.length);assert.equal(f.messages[0].lines.length,0);
 assert(!f.messages[0].visitors.find(v=>v.id===a.id).mic);
 console.log('Voice • '+SAMPLES+' samples @ '+RATE+' Hz, '+FRAME+' bytes, RMS error '+rms(roundtrip.map((v,i)=>v-wave[i])).toFixed(5)+'. Server attribution, opt-in, same room, outdoors, mute, move, disarm, no history passed.');
}finally{for(const w of sockets)w.close();await mf.dispose()}
