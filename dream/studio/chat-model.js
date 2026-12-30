export function createChatModel({fetcher=fetch,online=location.protocol!=='file:',schedule=setInterval,unschedule=clearInterval}={}) {
 const state={open:false,stage:'rooms',rooms:[],room:null,entries:[],draft:'',status:'',busy:false,member:null,revision:0,readStamp:null,presented:null};
 const listeners=new Set(),drafts=new Map(),pending=new Map();let token='',timer=null,epoch=0,request=null;
 function change(){if(!state.open||state.stage!=='chat')state.readStamp=null;state.revision++;for(const fn of listeners)fn(state);}
 function cancel(){++epoch;request?.abort();request=null;state.busy=false;}
 function erase(){cancel();token='';drafts.clear();pending.clear();Object.assign(state,{stage:'rooms',member:null,room:null,rooms:[],entries:[],draft:'',status:''});}
 async function api(path,body={},auth=token,signal){
  if(!online)throw new Error('Connect to dream.hundredschools.org to use the live terminal.');
  const h={'Content-Type':'application/json'};if(auth)h.Authorization='Bearer '+auth;
  const voice=path.endsWith('/voice'),binary=path.endsWith('/files')&&body.fileId;
  if(voice){h['Content-Type']='audio/wav';h['Idempotency-Key']=body.nonce;}
  const r=await fetcher('/chat-api/'+path,{method:'POST',headers:h,body:voice?body.clip:JSON.stringify(body),credentials:'omit',cache:'no-store',signal});
  if(binary&&r.ok)return r.blob();
  let data;try{data=await r.json();}catch{throw new Error('The live meeting service is unavailable.');}
  if(!r.ok){const e=new Error(data.error||'Could not reach the Tea House.');e.status=r.status;throw e;}return data;
 }
 async function run(task,quiet=false){
  if(state.busy||request)return;
  const generation=epoch,ctl=new AbortController();request=ctl;
  if(!quiet){state.busy=true;change();}
  try{await task((path,body,auth)=>api(path,body,auth,ctl.signal),()=>generation===epoch);}
  catch(e){if(generation===epoch){if(e.status===401&&token){erase();state.stage='connect';}state.status=e.message||'The request failed.';change();}}
  finally{if(generation===epoch){request=null;state.busy=false;change();}}
 }
 function stash(){if(state.room)drafts.set(state.room.id,state.draft);}
 function clearIntervalIfSet(){if(timer!==null)unschedule(timer);timer=null;}
 function close(){stash();cancel();clearIntervalIfSet();state.open=false;if(state.stage==='connect')state.draft='';change();}
 function toggle(){if(state.open)return close();state.open=true;change();refresh();timer=schedule(()=>{if(state.open&&state.stage==='chat'&&!state.busy&&!globalThis.document?.hidden)refresh(true);},12000);}
 function setDraft(v){state.draft=String(v).slice(0,state.stage==='connect'?150:2000);change();}
 function availableRooms(roster){
  return roster.rooms.filter(room=>room.phase!=='closed'&&room.phase!=='archived'&&!(room.id==='hall'&&roster.closedHall));
 }
 function forgetRoom(id){
  drafts.delete(id);pending.delete(id);
  state.rooms=state.rooms.filter(room=>room.id!==id);
  if(state.room?.id===id){
   Object.assign(state,{stage:'rooms',room:null,entries:[],draft:''});
  }
 }
 async function read(call,valid){
  const id=state.room.id;
  let v;
  try{v=await call('rooms/'+id+'/messages',{});}
  catch(e){
   if(valid()&&(e.status===403||e.status===404))forgetRoom(id);
   throw e;
  }
  if(valid()&&state.room?.id===id){
    state.readStamp=v.latest??v.messages.at(-1)?.id??0;
    state.presented=v.projector||null;
    state.entries=v.messages.map(m=>({id:m.id,author:m.name,text:m.text+(m.attachmentCount?' ['+m.attachmentCount+' attachment'+(m.attachmentCount===1?'':'s')+']':'')}));}
 }
 function refresh(quiet=false){
  if(state.stage==='connect')return;if(!quiet&&request&&!state.busy)cancel();
  return run(async(call,valid)=>{if(state.stage==='chat'){await read(call,valid);if(valid()&&!quiet)state.status='Latest messages refreshed.';}else{
    const v=await call('rooms',{});if(valid()){state.rooms=availableRooms(v);state.status=state.member?'Connected as '+state.member.name:'Guest access · public tables';}}
  },quiet===true);
 }
 function back(){stash();cancel();state.stage='rooms';state.room=null;state.entries=[];state.draft='';state.status='';change();return refresh();}
 function beginConnect(){stash();cancel();state.room=null;state.entries=[];state.stage='connect';state.draft='';state.status='';change();}
 function connect(code){code=String(code).trim();if(!code)return;return run(async(call,valid)=>{
  const v=await call('session',{},code);if(!valid())return;
  const roster=await call('rooms',{},code);if(!valid())return;
  if(state.member?.id!==v.member.id){drafts.clear();pending.clear();}
  token=code;
  Object.assign(state,{member:v.member,room:null,entries:[],draft:'',stage:'rooms',
   status:'Connected as '+v.member.name,rooms:availableRooms(roster)});
 });}
 function disconnect(){erase();state.status='Disconnected.';change();if(state.open)return refresh();}
 function selectRoom(id){
  const room=state.rooms.find(r=>r.id===id);if(!room)return;
  cancel();return run(async(call,valid)=>{
    if(token){
     try{await call('rooms/'+id+'/attendance',{state:'present'});}
     catch(e){if(valid()&&e.status===404)forgetRoom(id);throw e;}
    }
    if(!valid())return;
    state.room=room;state.stage='chat';state.draft=drafts.get(id)||'';state.entries=[];state.status=token?'Joined as '+state.member.name:'Reading as a guest';await read(call,valid);
  });
 }
 function send(){if(state.busy||state.stage!=='chat'||!token||!state.draft.trim())return;if(request)cancel();
  const text=state.draft,id=state.room.id;
  let attempt=pending.get(id);
  if(attempt?.text!==text){
   attempt={text,nonce:crypto.randomUUID()};
   pending.set(id,attempt);
  }
  return run(async(call,valid)=>{const v=await call('rooms/'+id+'/messages',attempt);if(!valid())return;
    pending.delete(id);
    if(state.draft===text){state.draft='';drafts.delete(id);}else drafts.set(id,state.draft);
    state.status=v.duplicate?'Message already delivered.':'Message delivered.';change();await read(call,valid);
  });
 }
 async function files(fileId,signal){
  const id=state.room?.id;
  if(!id||!state.open||state.readStamp===null)throw Error('Select a meeting first.');
  try{return await api('rooms/'+id+'/files',fileId?{fileId}:{},token,signal);}
  catch(e){
    if(!signal.aborted&&state.room?.id===id&&state.open){
      if(e.status===401){erase();state.stage='connect';change();}
      else if(e.status===403||(!fileId&&e.status===404)){cancel();forgetRoom(id);change();}
      else if(fileId&&e.status===404)refresh(true);
    }
    throw e;
  }
 }
 function postVoice(clip,nonce,confirmed){
  if(!state.open||state.busy||state.stage!=='chat'||!token||!clip)return;
  if(request)cancel();
  const id=state.room.id;
  return run(async(call,valid)=>{
    const v=await call('rooms/'+id+'/voice',{clip,nonce});
    if(!valid())return;
    confirmed();state.status=v.duplicate?'Voice note already delivered.':'Voice note delivered.';
    change();await read(call,valid);
  });
 }
 function leave(){if(!state.room||!token)return back();cancel();return run(async(call,valid)=>{await call('rooms/'+state.room.id+'/attendance',{state:'left'});if(valid()){stash();state.room=null;state.entries=[];state.draft='';state.stage='rooms';state.status='Left the meeting.';}});}
 async function hallOpen(signal){
  const v=await api('rooms',{},token,signal);
  // Roster visibility applies to conversations. Guests normally see Patio
  // but never Long Table. The reservation flag is shared across both views.
  if(v.closedHall!==false || !Array.isArray(v.rooms))return false;
  const hasHall=v.rooms.some(r=>r.id==='hall');
  return availableRooms(v).some(r=>hasHall?r.id==='hall':r.id==='patio'&&r.scope==='public');
 }
 return {hallOpen,state,touch:change,files,postVoice,toggle,close,setDraft,back,beginConnect,connect,disconnect,selectRoom,refresh,send,leave,listen(f){listeners.add(f);return()=>listeners.delete(f);}};
}
