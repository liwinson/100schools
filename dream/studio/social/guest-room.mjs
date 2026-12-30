// Public Dream guests have no connection to Tea House identities, recaps or rooms.
// The durable object provides one rendezvous point. Its chat buffer is *volatile*.
// No storage, backups, scheduled jobs, console logging, URL parameters or cookies.
import {FRAME,HEADER,audible} from './near.mjs';
export const KEEP_MS=60*60*1000,MAX_LINES=120,MAX_GUESTS=64,CHANNEL='dream.guest.v1';
export const defaultPalette=['#70ead4','#ffd58b','#c5acff'];
export const guestZones=['grounds','tea','library','foyer','ink','fold','lecture','gallery','commons','lab','script','axioms','arrival','registrar','sorting','pavilion','commune','fog','stars','shed','lexicon','press'];
export const validPalette=p=>Array.isArray(p)&&p.length===3&&p.every(c=>typeof c==='string'&&/^#[a-f0-9]{6}$/i.test(c));
const nouns=['Pine','Snow','Reed','Fern','Leaf','Bamboo','Willow','Cloud','Mist','Lily','Lotus','Plum','Moss','Kite','Dawn','Moon','Brook','Dew','Iris','Maple','Birch','Rain','Dusk','Pebble'];
const mutedChars=/[\x00-\x1f\x7f-\x9f\u061c\u200b\u200e\u200f\u2028-\u202e\u2066-\u2069\ufeff]/gu;
function clean(value){
 if(typeof value!=='string'||value.length>640)return '';
 const line=value.replace(mutedChars,' ').replace(/\s+/gu,' ').trim();
 return Array.from(line).length<=320&&/[^\s\p{C}]/u.test(line)?line:'';
}
function position(v){
 if(!Array.isArray(v)||v.length!==4||!guestZones.includes(v[0]))return;
 if(!v.slice(1).every(Number.isFinite))return;
 const [zone,x,y,z]=v;
 if(Math.abs(x)>68||Math.abs(z)>82||y<.56||y>20)return;
 if(zone!=='grounds'&&(Math.abs(x)>12||Math.abs(z)>11||y>2.5))return;
 // Body anchor only. Never send raw headset, hand or camera movement.
 return [zone,...[x,y,z].map(n=>Math.round(n*10)/10)];
}
const payload=p=>({id:p.id,name:p.name,colours:p.colours,pos:p.pos,mic:!!p.mic});
function send(socket,packet){
 try{if(socket.readyState===1){socket.send(JSON.stringify(packet));return true;}}catch{}
 return false;
}
export class GuestRoom {
 constructor(ctx,now=()=>Date.now(),clock=globalThis){
   this.ctx=ctx;this.now=now;this.clock=clock;
   this.people=new Map();this.lines=[];this.timer=null;this.air=new Map();
   // An idle instance may hibernate when its volatile chat is empty. Socket
   // attachments contain public avatar state only. No chat is ever serialized.
   for(const socket of ctx.getWebSockets()){
     const state=socket.deserializeAttachment();
     if(state?.v===1)this.people.set(socket,state);
   }
 }
 broadcast(packet,except){
   for(const socket of this.people.keys())if(socket!==except)send(socket,packet);
 }
 sweep(){
   const now=this.now();
   let changed=false;
   while(this.lines.length&&(this.lines[0].at+KEEP_MS<=now||this.lines.length>MAX_LINES)){
     this.lines.shift();changed=true;
   }
   if(changed)this.broadcast({kind:'cut',first:this.lines[0]?.id||'',now});
   if(!this.lines.length&&this.timer!=null){this.clock.clearTimeout(this.timer);this.timer=null;}
   if(this.lines.length&&this.timer==null){
     const delay=Math.max(1,this.lines[0].at+KEEP_MS-now);
     this.timer=this.clock.setTimeout(()=>{this.timer=null;this.sweep()},delay);
   }
 }
 join(socket){
   this.sweep();
   if(this.people.size>=MAX_GUESTS){socket.close(4001,'Garden full');return;}
   const id=crypto.randomUUID(),name=nouns[parseInt(id.slice(0,2),16)%nouns.length]+' '+id.slice(2,7).toUpperCase();
   const existing=Array.from(this.people.values(),payload);
   const state={v:1,id,name,colours:defaultPalette.slice(),pos:null,lastChat:0,lastStyle:0,lastMove:0,rateAt:0,requests:0};
   this.people.set(socket,state);socket.serializeAttachment(state);
   send(socket,{kind:'welcome',self:payload(state),visitors:existing,lines:this.lines,now:this.now()});
   this.broadcast({kind:'arrival',person:payload(state)},socket);
 }
 leave(socket){
   const p=this.people.get(socket);if(!p)return;
   this.people.delete(socket);this.air.delete(socket);
   this.broadcast({kind:'leave',id:p.id});
 }
 // No recording, replay, cache or off-platform peer connection. Voice and
 // active-speaker state expire with the call. Fair cap of four talkers per ear.
 voice(socket,p,raw,now){
   if(raw.byteLength!==FRAME){this.leave(socket);socket.close(4008,'Invalid voice packet');return;}
   let v=this.air.get(socket);
   if(!v)this.air.set(socket,v={at:now,credits:5});
   v.credits=Math.min(5,v.credits+(now-v.at)/76);v.at=now;
   if(v.credits<1||!p.mic||!p.pos){if((v.bad=(v.bad||0)+1)>30){this.leave(socket);socket.close(4008,'Please reconnect later');}return;}
   v.bad=0;v.credits-=1;
   const data=new Uint8Array(FRAME+HEADER);
   data.set(new TextEncoder().encode(p.id));new DataView(data.buffer).setFloat64(36,now,true);
   data.set(new Uint8Array(raw),HEADER);
   // Do not store any levels. A short visual cue is enough for a nearby
   // guest who has opted out of sound. It doesn't travel through walls.
   const pulse=now-(v.pulse||0)>=221;
   if(pulse)v.pulse=now;
   for(const [peer,q] of this.people){
     if(peer===socket||!audible(p.pos,q.pos)||peer.readyState!==1)continue;
     if(!q.listen){if(pulse)send(peer,{kind:'pulse',id:p.id});continue;}
     let v=this.air.get(peer);if(!v)this.air.set(peer,v={at:now,credits:5});
     const seen=v.speakers??=new Map();
     for(const [id,t] of seen)if(t<=now-420)seen.delete(id);
     if(!seen.has(p.id)&&seen.size>=4)continue;
     seen.set(p.id,now);
     try{peer.send(data.buffer)}catch{}
   }
 }
 receive(socket,raw){
   const p=this.people.get(socket);if(!p)return;
   const now=this.now();
   if(raw instanceof ArrayBuffer){this.voice(socket,p,raw,now);return;}
   if(now-p.rateAt>=1e4){p.rateAt=now;p.requests=0}
   if(++p.requests>65||typeof raw!=='string'||raw.length>1880){this.leave(socket);socket.close(4008,'Please reconnect later');return;}
   let msg;try{msg=JSON.parse(raw)}catch{return;}
   if(!msg||typeof msg!=='object'||Array.isArray(msg))return;
   const error=detail=>send(socket,{kind:'notice',detail});
   if(msg.kind==='say'){
     const body=clean(msg.body);
     if(!body)return error('Write up to 320 characters.');
     if(now-p.lastChat<1800)return error('Please leave a moment between messages.');
     this.sweep();
     p.lastChat=now;
     const line={id:crypto.randomUUID(),by:p.id,name:p.name,tint:p.colours[0],body,at:now};
     this.lines.push(line);this.sweep();
     this.broadcast({kind:'line',line,now});
   }else if(msg.kind==='dress'){
     if(!validPalette(msg.colours)||now-p.lastStyle<300)return;
     p.lastStyle=now;p.colours=msg.colours.slice();
     this.broadcast({kind:'arrival',person:payload(p)});
   }else if(msg.kind==='ears'){
     if(typeof msg.listen!=='boolean'||typeof msg.mic!=='boolean')return;
     p.listen=msg.listen;
     const mic=!!p.pos&&msg.mic;
     if(mic!==!!p.mic){p.mic=mic;this.broadcast({kind:'mic',id:p.id,mic});}
   }else if(msg.kind==='move'){
     const pos=position(msg.pos);
     if(!pos||now-p.lastMove<220&&p.pos?.[0]===pos[0])return;
     if(p.mic&&p.pos?.[0]!==pos[0]){p.mic=false;this.broadcast({kind:'mic',id:p.id,mic:false});}
     const previous=p.pos;p.pos=pos;p.lastMove=now;
     // Ignore duplicate moves. Send only coarse, public room positions.
     if(!previous||previous.some((v,i)=>v!==pos[i]))this.broadcast({kind:'position',id:p.id,pos},socket);
   }else return;
   socket.serializeAttachment(p);
 }
}
