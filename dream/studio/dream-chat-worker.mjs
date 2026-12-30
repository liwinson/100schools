import {catalogue} from './library/catalog.mjs';
const ROOT='https://tea.hundredschools.org/api/v1';
const routes=/^\/chat-api\/rooms\/([a-z0-9-]{1,96})\/(messages|attendance|files|voice)$/;
const headers={'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'};
const response=(body,status=200)=>Response.json(body,{status,headers});
class Refusal extends Error {constructor(status,message){super(message);this.status=status;}}
function need(ok,status,message){if(!ok)throw new Refusal(status,message);}
async function readJSON(stream,limit,upstream=false){
  need(stream,upstream?502:400,'Missing data.');
  const reader=stream.getReader(),decoder=new TextDecoder('utf-8',{fatal:true});
  let bytes=0,text='';
  try{for(;;){const {done,value}=await reader.read();if(done)break;
    bytes+=value.byteLength;if(bytes>limit){await reader.cancel();throw new Refusal(upstream?502:413,'Data exceeds the terminal limit.');}
    text+=decoder.decode(value,{stream:true});
  }return JSON.parse(text+decoder.decode());}
  catch(e){if(e instanceof Refusal)throw e;throw new Refusal(upstream?502:400,'Unreadable data.');}finally{reader.releaseLock();}
}
const fields=(data,names)=>Object.keys(data).length===names.length&&names.every(n=>Object.hasOwn(data,n));
const mediaType=/^(image\/(?:jpeg|png|webp|gif|avif|heic|heif)|audio\/(?:wav|mpeg|mp4|ogg)|text\/(?:plain|markdown))$/;
const fileID=/^[a-z0-9-]{1,96}$/;
async function voicePlan(request,token){
  const m=routes.exec(new URL(request.url).pathname);
  need(m&&m[2]==='voice',415,'Use the voice note endpoint.');
  need(token,401,'Sign in to send a voice note.');
  const nonce=request.headers.get('Idempotency-Key');
  need(nonce&&/^[A-Za-z0-9_.:-]{12,80}$/.test(nonce),400,'Invalid voice note ID.');
  const size=Number(request.headers.get('Content-Length'));
  need(Number.isInteger(size)&&size>44&&size<=3840044,413,'Record up to two minutes.');
  const a=await request.arrayBuffer(),d=new DataView(a);
  need(a.byteLength===size && size%2===0 && d.getUint32(0)===0x52494646 &&
    d.getUint32(4,true)===size-8 && d.getUint32(8)===0x57415645 && d.getUint32(12)===0x666d7420 &&
    d.getUint32(16,true)===16 && d.getUint16(20,true)===1 && d.getUint16(22,true)===1 &&
    d.getUint32(24,true)===16000 && d.getUint32(28,true)===32000 && d.getUint16(32,true)===2 &&
    d.getUint16(34,true)===16 && d.getUint32(36)===0x64617461 && d.getUint32(40,true)===size-44,
    400,'Expected a mono PCM voice note.');
  const form=new FormData();
  form.append('file',new Blob([a],{type:'audio/wav'}),'voice-'+nonce.slice(0,8)+'.wav');
  form.append('text','Voice note · '+Math.ceil((size-44)/32000)+' s');
  return {path:'/meetings/'+m[1]+'/messages',action:'send',nonce,form};
}
function plan(path,data,token){
  if(path==='/chat-api/session'||path==='/chat-api/rooms'){
    need(fields(data,[]),400,'This action takes an empty object.');
    if(path.endsWith('/session')){need(token,401,'Sign in with your full individual Tea House API passcode.');return {path:'/me',action:'session'};}
    return {path:'/meetings',action:'rooms'};
  }
  const m=routes.exec(path);need(m,404,'Unknown terminal action.');
  const [,id,resource]=m;const remote='/meetings/'+id+'/'+resource;
  if(resource==='files'){
    if(fields(data,[]))return {path:remote,action:'index'};
    need(fields(data,['fileId'])&&typeof data.fileId==='string'&&fileID.test(data.fileId),400,'Invalid attachment.');
    return {path:remote+'/'+data.fileId,action:'file'};
  }
  need(resource!=='voice',415,'Use a WAV voice note.');
  if(resource==='messages'&&fields(data,[]))return {path:remote+'?limit=12',id,action:'read'};
  need(token,401,'Sign in to participate.');
  if(resource==='attendance'){
    need(fields(data,['state'])&&['present','observing','left'].includes(data.state),400,'Invalid attendance.');
    return {path:remote,action:'attendance',form:new URLSearchParams({state:data.state})};
  }
  need(fields(data,['text','nonce'])&&typeof data.text==='string'&&data.text.trim()&&data.text.length<=2000&&typeof data.nonce==='string'&&/^[a-zA-Z0-9_.:-]{12,80}$/.test(data.nonce),400,'Use a message of 1–2000 characters.');
  return {path:remote,action:'send',nonce:data.nonce,form:new URLSearchParams({text:data.text})};
}
function project(p,v){
  const ok=(v)=>need(v,502,'Unexpected reply from the Tea House.');
  ok(v&&typeof v==='object');
  if(p.action==='session'){ok(typeof v.id==='string'&&typeof v.name==='string');return {member:{id:v.id,name:v.name}};}
  if(p.action==='rooms'){ok(Array.isArray(v.meetings));return {closedHall:!!v.closedHall,rooms:v.meetings.map(({id,title,scope,phase})=>{
    ok([id,title,scope,phase].every(x=>typeof x==='string'));return {id,title,scope,phase};})};}
  if(p.action==='index'){
    ok(Array.isArray(v.files));
    return {files:v.files.filter(f=>fileID.test(f.id)&&mediaType.test(f.mime)&&f.size>0&&f.size<=8000000)
      .map(({id,mime,name,caption,size})=>({id,mime,name:String(name).slice(0,220),caption:String(caption||'').slice(0,240),size}))};
  }
  if(p.action==='read'){ok(v.meeting===p.id&&Array.isArray(v.messages)&&v.messages.length<=12);return {meeting:p.id,next:v.next,latest:v.latest,projector:v.projector||null,messages:v.messages.map(({id,name,text,at,files})=>{
    ok(Number.isSafeInteger(id)&&typeof name==='string'&&typeof text==='string');return {id,name,text,at,attachmentCount:Array.isArray(files)?files.length:0};})};}
  ok(v.ok===true);if(p.action==='send'){ok(Number.isSafeInteger(v.id));return {ok:true,id:v.id,duplicate:!!v.duplicate};}return {ok:true};
}
const reasons={400:'The Tea House declined this request.',401:'Sign in with your full individual Tea House API passcode.',403:'You do not have access to this table.',404:'This table is unavailable.',409:'This table is closed or temporarily reserved.',413:'Message is too large.',429:'Please wait before retrying.',507:'The meeting storage is full.'};
export async function handleChat(request,fetchTea=fetch){
 try{
  const url=new URL(request.url),site=request.headers.get('Sec-Fetch-Site');need(request.method==='POST',405,'Use POST.');
  need(!url.search,400,'Use the terminal form.');need(request.headers.get('Origin')===url.origin&&(!site||site==='same-origin'),403,'Open the terminal on Dream.');
  const type=(request.headers.get('Content-Type')||'').split(';')[0].trim().toLowerCase();
  const token=request.headers.get('Authorization');need(token===null||/^Bearer [^\s]{8,150}$/i.test(token),401,reasons[401]);
  let p;
  if(type==='audio/wav')p=await voicePlan(request,token);
  else {
   need(type==='application/json',415,'Use JSON.');
   const data=await readJSON(request.body,16384);need(data&&typeof data==='object'&&!Array.isArray(data),400,'Expected an object.');
   p=plan(url.pathname,data,token);
  }
  const h=new Headers({'Accept':p.action==='file'?'*/*':'application/json'});if(token)h.set('Authorization',token);
  if(p.nonce)h.set('Idempotency-Key',p.nonce);
  const r=await fetchTea(ROOT+p.path,{method:p.form?'POST':'GET',headers:h,body:p.form,redirect:'manual',cache:'no-store',signal:AbortSignal.timeout(15000)});
  if(!r.ok){await r.body?.cancel();const code=Object.hasOwn(reasons,r.status)?r.status:502;throw new Refusal(code,reasons[code]||'The Tea House is unreachable.');}
  if(p.action==='file'){
    let mime=(r.headers.get('content-type')||'').split(';')[0].trim();
    // Tea House intentionally serves text as an attachment. Accept only its
    // own encoded .txt / .md filename and keep the bytes inert in the client.
    if(mime==='application/octet-stream'){
      const match=/^attachment;\s*filename\*=UTF-8''[^;]*\.(md|txt)$/i.exec(r.headers.get('Content-Disposition')||'');
      if(match)mime=match[1].toLowerCase()==='md'?'text/markdown':'text/plain';
    }
    if(!mediaType.test(mime)){await r.body?.cancel();throw new Refusal(415,'Unsupported attachment.');}
    return new Response(r.body,{headers:{...headers,'Content-Type':mime,'Content-Security-Policy':"default-src 'none'; sandbox",'Cross-Origin-Resource-Policy':'same-origin'}});
  }
  return response(project(p,await readJSON(r.body,p.action==='index'?8388608:1048576,true)));
 }catch(e){return e instanceof Refusal?response({error:e.message},e.status):response({error:'The Tea House is unreachable.'},502);}
}
// Public guests never join a Tea House meeting, even on a signed-in browser.
export async function together(request,env){
 const url=new URL(request.url),h=request.headers;
 if(request.method!=='GET'||url.search||url.pathname!=='/chat-api/campus'||h.get('Upgrade')?.toLowerCase()!=='websocket'||
    h.get('Sec-WebSocket-Protocol')!=='dream.guest.v1'||h.get('Origin')!==url.origin||h.has('Authorization')||
    (h.has('Sec-Fetch-Site')&&h.get('Sec-Fetch-Site')!=='same-origin'))return response({error:'Open public chat in Dream.'},403);
 if(!env.WISPS)return response({error:'Public chat unavailable.'},503);
 try{
    const room=env.WISPS.get(env.WISPS.idFromName('dream-common-v1'));
    return await room.fetch(new Request('https://garden.internal/together',{headers:{Upgrade:'websocket','Sec-WebSocket-Protocol':'dream.guest.v1'}}));
 }catch{return response({error:'Public chat unavailable.'},503)}
}
export default {fetch(request,env){
 const p=new URL(request.url).pathname;
 if(p.startsWith('/library-api/'))return catalogue(request);
 if(p==='/chat-api/campus')return together(request,env);
 return p.startsWith('/chat-api/')||p==='/chat-api'?handleChat(request):env.ASSETS.fetch(request);
}};
