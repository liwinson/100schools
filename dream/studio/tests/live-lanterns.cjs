// Opt-in production smoke test. Use only to check the public binding.
// Two brief, silent connections. No position, voice, personal data, member
// requests or public messages. Never print a welcome packet or any chat.
const WebSocket=require('../qa/emulator/node_modules/ws');
const assert=require('node:assert/strict');
const origin='https://dream.hundredschools.org';
const sockets=[];let success=false;
const roles=new Map(),arrivals=new Set(),departures=new Set();
const deadline=setTimeout(()=>{console.error('Guest handshake timed out');finish(1)},22000);
function finish(code){clearTimeout(deadline);for(const s of sockets)s.terminate();process.exit(code)}
function connect(who){
 const s=new WebSocket('wss://dream.hundredschools.org/chat-api/campus','dream.guest.v1',{origin});
 sockets.push(s);
 s.on('error',err=>{console.error('Guest connection',err.code||err.name);finish(1)});
 s.on('unexpected-response',(_,res)=>{console.error('Guest handshake status',res.statusCode);finish(1)});
 s.on('message',(bytes,binary)=>{
   if(binary)return;
   const p=JSON.parse(bytes);
   if(p.kind==='welcome'){
     if(!p.self?.id||s.protocol!=='dream.guest.v1')return finish(1);
     roles.set(who,p.self.id);
     if(who==='first')connect('second');
     if(who==='second'){
       assert(p.visitors.some(q=>q.id===roles.get('first')));
       assert(roles.get('first')!==roles.get('second'));
       s.close(1000);
     }
   }
   if(who==='first'&&p.kind==='arrival')arrivals.add(p.person.id);
   if(who==='first'&&p.kind==='leave')departures.add(p.id);
   if(roles.has('second')&&arrivals.has(roles.get('second'))&&departures.has(roles.get('second'))){
     console.log('PASS shared Dream guest service, distinct identities, arrival and departure. No guest payloads sent.');
     success=true;s.close(1000);clearTimeout(deadline);
   }
 });
}
process.on('beforeExit',()=>{if(!success)process.exitCode=1});
connect('first');
