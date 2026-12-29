const ROOT='https://tea.hundredschools.org/api/v1';
const routes=/^\/chat-api\/rooms\/([a-z0-9-]{1,96})\/(messages|attendance)$/;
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
function plan(path,data,token){
  if(path==='/chat-api/session'||path==='/chat-api/rooms'){
    need(fields(data,[]),400,'This action takes an empty object.');
    if(path.endsWith('/session')){need(token,401,'Sign in with your full individual Tea House API passcode.');return {path:'/me',action:'session'};}
    return {path:'/meetings',action:'rooms'};
  }
  const m=routes.exec(path);need(m,404,'Unknown terminal action.');
  const [,id,resource]=m;const remote='/meetings/'+id+'/'+resource;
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
  if(p.action==='read'){ok(v.meeting===p.id&&Array.isArray(v.messages)&&v.messages.length<=12);return {meeting:p.id,next:v.next,latest:v.latest,messages:v.messages.map(({id,name,text,at,files})=>{
    ok(Number.isSafeInteger(id)&&typeof name==='string'&&typeof text==='string');return {id,name,text,at,attachmentCount:Array.isArray(files)?files.length:0};})};}
  ok(v.ok===true);if(p.action==='send'){ok(Number.isSafeInteger(v.id));return {ok:true,id:v.id,duplicate:!!v.duplicate};}return {ok:true};
}
const reasons={400:'The Tea House declined this request.',401:'Sign in with your full individual Tea House API passcode.',403:'You do not have access to this table.',404:'This table is unavailable.',409:'This table is closed or temporarily reserved.',413:'Message is too large.',429:'Please wait before retrying.'};
export async function handleChat(request,fetchTea=fetch){
 try{
  const url=new URL(request.url),site=request.headers.get('Sec-Fetch-Site');need(request.method==='POST',405,'Use POST.');
  need(!url.search,400,'Use the terminal form.');need(request.headers.get('Origin')===url.origin&&(!site||site==='same-origin'),403,'Open the terminal on Dream.');
  need((request.headers.get('Content-Type')||'').split(';')[0].trim().toLowerCase()==='application/json',415,'Use JSON.');
  const token=request.headers.get('Authorization');need(token===null||/^Bearer [^\s]{8,150}$/i.test(token),401,reasons[401]);
  const data=await readJSON(request.body,16384);need(data&&typeof data==='object'&&!Array.isArray(data),400,'Expected an object.');
  const p=plan(url.pathname,data,token),h=new Headers({'Accept':'application/json'});if(token)h.set('Authorization',token);
  if(p.nonce)h.set('Idempotency-Key',p.nonce);
  const r=await fetchTea(ROOT+p.path,{method:p.form?'POST':'GET',headers:h,body:p.form,redirect:'manual',cache:'no-store',signal:AbortSignal.timeout(15000)});
  if(!r.ok){await r.body?.cancel();const code=Object.hasOwn(reasons,r.status)?r.status:502;throw new Refusal(code,reasons[code]||'The Tea House is unreachable.');}
  return response(project(p,await readJSON(r.body,1048576,true)));
 }catch(e){return e instanceof Refusal?response({error:e.message},e.status):response({error:'The Tea House is unreachable.'},502);}
}
export default {fetch(request,env){const p=new URL(request.url).pathname;return p.startsWith('/chat-api/')||p==='/chat-api'?handleChat(request):env.ASSETS.fetch(request);}};
