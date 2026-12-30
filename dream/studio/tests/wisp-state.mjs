import assert from 'node:assert/strict';
import {GuestRoom,KEEP_MS,MAX_LINES,MAX_GUESTS,CHANNEL,defaultPalette} from '../social/guest-room.mjs';
import {publicGarden,paletteKey} from '../social/together.js';
import {together} from '../dream-chat-worker.mjs';

// Deterministic deadlines for the server and two independent client views.
class Tick {
 t=1_801_000_000_000; timers=new Map();serial=0;
 now=()=>this.t;
 setInterval(){return null} clearInterval(){}
 setTimeout(f,ms){let n=++this.serial;this.timers.set(n,[f,this.t+ms]);return n}
 clearTimeout(n){this.timers.delete(n)}
 advance(ms){
   let end=this.t+ms;
   for(;;){
     let next;
     for(const [k,[fn,t]] of this.timers)if(t<=end&&(!next||t<next[2]))next=[k,fn,t];
     if(!next)break;
     this.clearTimeout(next[0]);this.t=next[2];next[1]();
   }
   this.t=end;
 }
}
const time=new Tick(),sockets=new Set(),origin='https://dream.hundredschools.org';
const hub=new GuestRoom({getWebSockets:()=>[...sockets]},time.now,time);
let persistent={};
function visitor(skew=0,pos=['grounds',1.53,1.58,-4.62]){
 const createSocket=(url,protocol)=>{
    assert.equal(url,'wss://dream.hundredschools.org/chat-api/campus');assert.equal(protocol,CHANNEL);
    const client={readyState:1,send:m=>hub.receive(server,m),close(){hub.leave(server);sockets.delete(server);this.readyState=3}};
    const server={readyState:1,send:m=>{if(!client.pause)client.onmessage({data:m})},close(code){sockets.delete(server);client.onclose({code})},serializeAttachment(o){this.meta=structuredClone(o)},deserializeAttachment(){return this.meta}};
    sockets.add(server);time.setTimeout(()=>hub.join(server),1);return client;
 };
 const a=publicGarden({origin,storage:{getItem:k=>persistent[k],setItem:(k,v)=>persistent[k]=v},clock:time,wall:()=>time.t+skew,monotonic:time.now,createSocket,
   getAnchor:()=>pos});
 a.join();time.advance(1);return a;
}
const last=['grounds',1.53,1.58,-4.62];
const a=visitor(99003),b=visitor(-900000,last);
assert.deepEqual(a.state.colours,defaultPalette);
assert.deepEqual(a.state.people.get(b.state.self.id).pos,['grounds',1.5,1.6,-4.6]);
last[1]=3.26;b.anchor(true);last[1]=6.44;b.anchor(true);
time.advance(311);
assert.deepEqual(a.state.people.get(b.state.self.id).pos,['grounds',6.4,1.6,-4.6]);
a.style(['#3377ff','#a26d40','#89bb00']);time.advance(450);
assert.deepEqual(a.state.colours,b.state.people.get(a.state.self.id).colours);
const id=a.state.self.id;
assert(a.say('a small carried light'));
for(const ws of sockets)assert.equal(JSON.stringify(ws.meta).includes('small carried light'),false);
assert.equal(a.state.lines.length,1);assert.deepEqual(a.state.lines,b.state.lines);
assert.equal(b.state.lines[0].by,id);
assert.deepEqual(Object.keys(persistent),[paletteKey]);assert.equal(JSON.stringify(persistent).includes('small carried light'),false);
assert.equal(a.say('x'.repeat(321)),false);
const t0=time.t;
time.advance(KEEP_MS-3);
const c=visitor();assert.equal(c.state.lines.length,1);
assert(b.say('second leaf'));
time.advance(1);assert.equal(time.t,t0+KEEP_MS-1);
for(const x of [a,b,c])assert.equal(x.state.lines.length,2);
time.advance(1);
for(const x of [hub,a.state,b.state,c.state])assert.deepEqual(x.lines.map(m=>m.body),['second leaf']);
const d=visitor();assert.deepEqual(d.state.lines.map(m=>m.body),['second leaf']);
d.mute(b.state.self.id);assert(!d.state.lines.length);d.leave();
a.suspend(true);assert.equal(a.state.lines.length,0);assert.equal(a.state.mode,'paused');
time.advance(KEEP_MS);
assert(!hub.lines.length);assert.equal(hub.timer,null);
const e=visitor();assert.equal(e.state.lines.length,0);
for(let n=0;n<MAX_LINES+10;n++){time.advance(2100);b.say('notice '+n)}
assert.equal(hub.lines.length,MAX_LINES);assert.equal(c.state.lines[0].body,'notice 10');
const f=visitor();assert.deepEqual(c.state.lines,f.state.lines);
for(const s of [a,b,c,e,f])s.leave();
assert.equal(hub.people.size,0);
time.advance(KEEP_MS);assert.equal(hub.lines.length,0);
const check=async (extra={},path='')=>{
 const req=new Request(origin+'/chat-api/campus'+path,{headers:{Origin:origin,Upgrade:'websocket','Sec-WebSocket-Protocol':CHANNEL,...extra}});
 const fake={WISPS:{idFromName:()=>1,get:()=>({fetch:r=>{
   assert.deepEqual([...r.headers.keys()],['sec-websocket-protocol','upgrade']);
   assert.equal(r.url,'https://garden.internal/together');return new Response('ok');
 }})}};
 return (await together(req,fake)).status;
};
assert.equal(await check({Cookie:'dummy=1'}),200);
assert.equal(await check({Authorization:'Bearer synthetic'}),403);
assert.equal(await check({Origin:'https://elsewhere.invalid'}),403);
assert.equal(await check({},'?x=y'),403);
console.log('Public Dream • 3,599,999 / 3,600,000 ms, refresh, clock offset, private pause, max '+MAX_LINES+', generated names, colour-only saves and credential isolation passed.');
