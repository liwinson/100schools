import {FRAME,HEADER,audible} from './near.mjs';
import {KEEP_MS,MAX_LINES,CHANNEL,defaultPalette,validPalette} from './guest-room.mjs';
export const paletteKey='dream-wisp-v1';
// Nothing besides these three colours is saved on the device. In particular,
// meeting details, public messages and public IDs are all absent from storage.
export function storedColours(store){
  try{const p=JSON.parse(store.getItem(paletteKey));if(validPalette(p))return p;}catch{}
  return defaultPalette.slice();
}
export function publicGarden({origin,createSocket=(url,protocol)=>new WebSocket(url,protocol),clock=globalThis,wall=()=>Date.now(),monotonic=()=>performance.now(),storage,onChange=()=>{},onMove=()=>{},onAudio=()=>{},onLine=()=>{},getAnchor=()=>null}){
 const state={mode:'solo',self:null,colours:storedColours(storage),people:new Map(),lines:[],muted:new Set(),note:'',unread:0,open:false,listen:false,mic:false};
 let socket=null,desired=false,suspended=false,deadline=null,retry=null,sendStyle=null,delay=1300,step=null,previous=null,lastAnchor=-Infinity,correction=null;
 let sampledServer=0,sampledWall=0,sampledMono=0;
 const now=()=>sampledServer+Math.max(0,wall()-sampledWall,monotonic()-sampledMono);
 function sync(t){
    if(!Number.isSafeInteger(t))return;
    sampledServer=sampledServer?Math.max(t,now()):t;sampledWall=wall();sampledMono=monotonic();
 }
 const notify=()=>onChange(state);
 const send=(msg)=>{if(!socket||socket.readyState!==1)return false;try{socket.send(JSON.stringify(msg));return true}catch{return false}};
 function purge(change=true){
    if(deadline!=null)clock.clearTimeout(deadline);deadline=null;
    const t=now(),n=state.lines.length;
    state.lines=state.lines.filter(m=>m.at+KEEP_MS>t&&!state.muted.has(m.by)).slice(-MAX_LINES);
    state.unread=Math.min(state.unread,state.lines.length);
    if(state.lines.length)deadline=clock.setTimeout(()=>purge(),Math.max(1,state.lines[0].at+KEEP_MS-t));
    if(change&&n!==state.lines.length)notify();
 }
 function reset(mode){
    state.self=null;state.listen=false;state.mic=false;state.lines=[];state.note='';state.mode=mode;state.unread=0;state.people.clear();
    sampledServer=0;previous=null;lastAnchor=-Infinity;
    if(correction!=null)clock.clearTimeout(correction);correction=null;
    if(step!=null)clock.clearInterval(step);step=null;
    for(const id of [deadline,retry,sendStyle])if(id!=null)clock.clearTimeout(id);
    deadline=retry=sendStyle=null;notify();onMove(state);
 }
 function anchor(force=false){
   if(state.mode!=='live')return;
   const raw=getAnchor();if(!raw)return;
   const pos=[raw[0],...raw.slice(1).map(n=>Math.round(n*10)/10)];
   if(force||!previous||pos.some((v,i)=>v!==previous[i])){
     // A teleport between two points in one room can occur in the same
     // interval as our last update. Coalesce it rather than leaving the
     // receiver at the old voice position after the visitor stops moving.
     const remaining=299-(monotonic()-lastAnchor);
     if(remaining>0&&pos[0]===previous?.[0]){
       if(correction==null)correction=clock.setTimeout(()=>{correction=null;anchor()},Math.ceil(remaining));
       return;
     }
     if(send({kind:'move',pos})){previous=pos;lastAnchor=monotonic();}
   }
 }
 function ears(listen,mic=false){
   if(state.mode!=='live')return false;
   state.listen=!!listen;state.mic=!!mic;
   return send({kind:'ears',listen:state.listen,mic:state.mic});
 }
 function transmit(block){
   if(!state.mic||!socket||socket.readyState!==1||block.byteLength!==FRAME||socket.bufferedAmount>FRAME*3)return false;
   try{socket.send(block);return true}catch{return false}
 }
 function receive(raw){
   if(raw instanceof ArrayBuffer){
     if(!state.listen||raw.byteLength!==FRAME+HEADER)return;
     const id=new TextDecoder().decode(new Uint8Array(raw,0,36));
     const remote=state.people.get(id);
     if(!remote?.mic||state.muted.has(id))return;
     const vol=audible(getAnchor(),remote.pos);
     if(vol&&Math.abs(now()-new DataView(raw).getFloat64(36,true))<1450)onAudio(remote,new Uint8Array(raw,HEADER),vol);
     return;
   }
   let m;try{m=JSON.parse(raw)}catch{return}
   if(!m||!m.kind)return;
   sync(m.now);
   if(m.kind==='welcome'){
     state.note='';state.mode='live';state.self=m.self;state.people.clear();
     for(const visitor of m.visitors)state.people.set(visitor.id,visitor);
     state.lines=m.lines;delay=1300;
     send({kind:'dress',colours:state.colours});
     anchor(true);step=clock.setInterval(anchor,350);
   }else if(m.kind==='mic'){
     const who=m.id===state.self?.id?state.self:state.people.get(m.id);if(!who)return;
     who.mic=!!m.mic;if(!who.mic)who.speaking=0;
   }else if(m.kind==='pulse'){
     // Visible speech energy, even for listeners with voice playback off.
     const p=state.people.get(m.id);
     if(p?.mic&&!state.muted.has(p.id)&&audible(getAnchor(),p.pos)){
       p.speaking=monotonic()+360;p.level=.72;onMove(state);
     }
     return;
   }else if(m.kind==='position'){
     const p=state.people.get(m.id);if(p)p.pos=m.pos;
     onMove(state);return;
   }else if(m.kind==='arrival'){
     if(m.person.id===state.self?.id)state.self=m.person;
     else state.people.set(m.person.id,m.person);
   }else if(m.kind==='leave')state.people.delete(m.id);
   else if(m.kind==='line'){
     if(!state.muted.has(m.line.by)&&!state.lines.some(v=>v.id===m.line.id)){
       if(m.line.at+KEEP_MS<=now())return;
       state.lines.push(m.line);
       const who=m.line.by===state.self?.id?state.self:state.people.get(m.line.by);
       if(who)who.flash=monotonic()+2220;
       onLine(m.line);
       if(!state.open&&m.line.by!==state.self?.id)state.unread++;
       if(m.line.by===state.self?.id)state.note='';
     }
   }else if(m.kind==='cut'){
     const i=state.lines.findIndex(l=>l.id===m.first);
     if(!m.first)state.lines=[];
     else if(i>0)state.lines.splice(0,i);
   }else if(m.kind==='notice')state.note=m.detail;
   purge(false);notify();onMove(state);
 }
 function dial(){
   if(suspended||socket||!desired)return;
   reset('joining');
   let ws;
   try{ws=createSocket(origin.replace(/^http/,'ws')+'/chat-api/campus',CHANNEL)}catch{reset('offline');return;}
   socket=ws;ws.binaryType="arraybuffer";
   ws.onmessage=e=>{if(socket===ws)receive(e.data)};
   ws.onerror=()=>{if(socket===ws)state.note='Connection interrupted.'};
   ws.onclose=e=>{
     if(socket!==ws)return;socket=null;
     const full=e.code===4001,limited=e.code===4008;
     if(full||limited)desired=false;
     reset(full?'full':limited?'limited':'offline');
     if(desired&&!suspended){retry=clock.setTimeout(dial,delay);delay=Math.min(30000,delay*1.8);}
   }
 }
 function hang(mode){
   const ws=socket;socket=null;
   try{ws?.close(1000,'Left campus')}catch{}
   reset(mode);
 }
 function join(){
   desired=true;if(!socket&&!suspended)dial();
 }
 function leave(){desired=false;state.muted.clear();hang('solo')}
 function suspend(flag){
   if(flag===suspended)return;
   suspended=flag;if(flag){if(desired||socket)hang('paused');}else if(desired)dial();
 }
 function style(colours){
   if(!validPalette(colours))return;
   state.colours=colours.slice();
   try{storage?.setItem(paletteKey,JSON.stringify(state.colours))}catch{}
   if(sendStyle!=null)clock.clearTimeout(sendStyle);
   sendStyle=clock.setTimeout(()=>{if(state.mode==='live')send({kind:'dress',colours:state.colours})},360);
   notify();
 }
 function say(body){
   if(state.mode!=='live'||typeof body!=='string'||!body.trim()||Array.from(body.trim()).length>320)return false;
   return send({kind:'say',body:body.trim()});
 }
 function mute(id){
   if(!id||state.self?.id===id)return;
   if(state.muted.has(id))state.muted.delete(id);
   else state.muted.add(id);
   purge(false);notify();onMove(state);
 }
 function show(isOpen){state.open=isOpen;if(isOpen)state.unread=0;purge(false);notify()}
 return {state,ears,transmit,join,leave,style,say,mute,suspend,show,purge,anchor,now};
}
