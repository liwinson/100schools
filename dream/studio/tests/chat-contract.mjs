import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handleChat } from '../dream-chat-worker.mjs';
import { createChatModel } from '../chat-model.js';

const dream = 'https://dream.example';
const tea = 'https://tea.hundredschools.org';
const key = 'fixture-member-code';
const hall = {id: 'hall', title: 'Hall', scope: 'public', phase: 'open'};
const patio = {id: 'patio', title: 'Patio', scope: 'public', phase: 'open'};
const invited = {id: 'night-school', title: 'Night School', scope: 'restricted', phase: 'grace'};
const future = {id: 'tomorrow', title: 'Tomorrow', scope: 'members', phase: 'upcoming'};

function setup() {
  const calls = [];
  const log = new Map();
  const nonces = new Map();
  const options = {invitation: true, closedHall: false, loseNextReceipt: false, delayRead: null};
  async function upstream(url, init) {
    const target = new URL(url);
    assert.equal(target.origin, tea);
    assert.equal(init.redirect, 'manual');
    assert.equal(init.headers.get('Cookie'), null);
    const auth = init.headers.get('Authorization');
    assert.ok(auth === null || auth === 'Bearer ' + key);
    const path = target.pathname.replace(/^\/api\/v1\//, '');
    calls.push({path, method: init.method, auth, nonce: init.headers.get('Idempotency-Key')});
    if (path === 'me') return Response.json({id: 'test-id', name: 'Test member', role: 'member'});
    if (path === 'meetings') {
      const meetings = [hall, patio];
      if (auth) meetings.push(future);
      if (auth && options.invitation) meetings.push({...invited, invites: ['other-member']});
      return Response.json({meetings, closedHall: options.closedHall});
    }
    const [,room,action] = path.split('/');
    if (room === invited.id && (!auth || !options.invitation)) return Response.json({error: 'unavailable'}, {status: 404});
    if (action === 'attendance' && auth) {
      assert.ok(['present','observing','left'].includes(init.body.get('state')));
      return Response.json({ok: true});
    }
    if (action !== 'messages') return Response.json({error: 'unavailable'}, {status: 404});
    const entries = log.get(room) || [];
    if (init.method === 'GET') {
      assert.equal(target.searchParams.get('limit'), '12');
      if (options.delayRead) await options.delayRead;
      return Response.json({meeting: room, next: entries.length, latest: entries.length, messages: entries.slice(-12)});
    }
    assert.ok(auth);
    const token = init.headers.get('Idempotency-Key');
    const dedupe = room + ':' + token;
    if (nonces.has(dedupe)) return Response.json({ok: true, duplicate: true, id: nonces.get(dedupe)});
    const id = entries.length + 1;
    entries.push({id, name: 'Test member', text: init.body.get('text'), at: 1, files: []});
    log.set(room, entries);
    nonces.set(dedupe, id);
    if (options.loseNextReceipt) {
      options.loseNextReceipt = false;
      return Response.json({error: 'upstream receipt unavailable'}, {status: 503});
    }
    return Response.json({ok: true, id});
  }
  const fetcher = (path, init) => {
    const headers = new Headers(init.headers);
    headers.set('Origin', dream);
    // Simulate an unrelated browser cookie. Only the supplied bearer is forwarded.
    headers.set('Cookie', 'unrelated=dream');
    return handleChat(new Request(dream + path, {...init, headers}), upstream);
  };
  const model = createChatModel({fetcher, online: true, schedule: () => 1, unschedule: () => {}});
  return {model, calls, log, options, fetcher};
}

test('a guest reads public chat, with no attendance or posting', async () => {
  const {model, calls} = setup();
  await model.refresh();
  assert.deepEqual(model.state.rooms.map(r => r.id), ['hall', 'patio']);
  await model.selectRoom('patio');
  assert.equal(model.state.stage, 'chat');
  model.setDraft('Tea for two');
  await model.send();
  assert.ok(calls.every(c => c.method === 'GET' && c.auth === null));
});

test('sign-in, joining, and refresh keep Wui’s nonclosed tables and hide a reserved hall', async () => {
  const {model, calls, options} = setup();
  await model.connect(key);
  assert.deepEqual(model.state.member, {id: 'test-id', name: 'Test member'});
  assert.deepEqual(model.state.rooms.map(r => r.id), ['hall', 'patio', 'tomorrow', 'night-school']);
  assert.equal(Object.hasOwn(model.state.rooms.at(-1), 'invites'), false);
  options.closedHall = true;
  await model.refresh();
  assert.deepEqual(model.state.rooms.map(r => r.id), ['patio', 'tomorrow', 'night-school']);
  await model.selectRoom(invited.id);
  assert.deepEqual(calls.slice(-2).map(c => [c.path, c.method]), [
    ['meetings/night-school/attendance', 'POST'], ['meetings/night-school/messages', 'GET'],
  ]);
});

test('an ambiguous send can be retried once after posting to another room', async () => {
  const {model, calls, options, log} = setup();
  await model.connect(key);
  await model.selectRoom(hall.id);
  model.setDraft('Steeping');
  options.loseNextReceipt = true;
  await model.send();
  assert.equal(model.state.draft, 'Steeping');
  await model.back();
  await model.selectRoom(patio.id);
  model.setDraft('Ready');
  await model.send();
  await model.back();
  await model.selectRoom(hall.id);
  assert.equal(model.state.draft, 'Steeping');
  await model.send();
  const hallSends = calls.filter(c => c.path === 'meetings/hall/messages' && c.method === 'POST');
  assert.equal(hallSends.length, 2);
  assert.equal(hallSends[0].nonce, hallSends[1].nonce);
  assert.equal(log.get('hall').length, 1);
  assert.equal(model.state.draft, '');
  assert.equal(model.state.entries[0].text, 'Steeping');
});

test('revoking an invitation clears private entries on the next read', async () => {
  const {model, options, log} = setup();
  log.set(invited.id, [{id: 1, name: 'An invitee', text: 'Private fixture', at: 1, files: []}]);
  await model.connect(key);
  await model.selectRoom(invited.id);
  assert.equal(model.state.entries[0].text, 'Private fixture');
  options.invitation = false;
  await model.refresh();
  assert.deepEqual(model.state.entries, []);
  assert.equal(model.state.room, null);
  assert.equal(model.state.stage, 'rooms');
  assert.equal(model.state.rooms.some(r => r.id === invited.id), false);
});

test('a late private response after disconnect cannot restore member state', async () => {
  const {model, options, log} = setup();
  log.set(invited.id, [{id: 1, name: 'An invitee', text: 'Private fixture', at: 1, files: []}]);
  await model.connect(key);
  await model.selectRoom(invited.id);
  let resume;
  options.delayRead = new Promise(resolve => {resume = resolve;});
  const inFlight = model.refresh();
  await model.disconnect();
  resume();
  await inFlight;
  assert.equal(model.state.member, null);
  assert.deepEqual(model.state.entries, []);
  assert.deepEqual(model.state.rooms, []);
});

import {monoWave,questInput} from '../meeting-input.js';
import {paginate} from '../projection.js';
test('meeting file index, bytes and voice upload use a scoped bearer and reject other content',async()=>{
 const seen=[];
 const upstream=async(url,init)=>{
   assert.equal(init.headers.get('Authorization'),'Bearer '+key);
   assert.equal(init.redirect,'manual');seen.push(url);
   if(url.endsWith('/files'))return Response.json({files:[
     {id:'drawing',mime:'image/webp',size:3,name:'Drawing',url:'https://untrusted.example/x'},
     {id:'script',mime:'text/html',size:3,name:'Executable'}]});
   if(url.endsWith('/files/drawing'))return new Response('raw',{headers:{'content-type':'image/webp'}});
   if(url.endsWith('/files/md')||url.endsWith('/files/txt')||url.endsWith('/files/html')){
     return new Response('**Tea**',{headers:{'content-type':'application/octet-stream',
       'content-disposition':"attachment; filename*=UTF-8''Tea%20notes."+url.split('/').at(-1)}});
   }
   if(url.endsWith('/files/script'))return new Response('bad',{headers:{'content-type':'text/html'}});
   assert.equal(url,tea+'/api/v1/meetings/hall/messages');
   assert.equal(init.method,'POST');assert.equal(init.headers.get('Idempotency-Key'),'synthetic-clip-1234');
   const f=init.body.get('file');assert.match(f.name,/\.wav$/);assert.equal(f.type,'audio/wav');assert.equal(f.size,50);
   return Response.json({ok:true,id:1});
 };
 const request=(name,body,auth=true,origin=dream)=>handleChat(new Request(dream+'/chat-api/rooms/hall/'+name,{
   method:'POST',headers:{Origin:origin,'Idempotency-Key':'synthetic-clip-1234','Content-Type':name==='voice'?'audio/wav':'application/json',
    ...(auth?{Authorization:'Bearer '+key}:{})},body:name==='voice'?body:JSON.stringify(body)}),upstream);
 const index=await (await request('files',{})).json();
 assert.equal(index.files.length,1);assert(!('url' in index.files[0]));
 const r=await request('files',{fileId:'drawing'});
 assert.equal(await r.text(),'raw');assert.equal(r.headers.get('cache-control'),'private, no-store');
 assert.equal((await request('files',{fileId:'script'})).status,415);
 assert.equal((await request('files',{fileId:'../secret'})).status,400);
 const note=monoWave([.2,.6,-.4]);
 assert.equal((await request('voice',note,false)).status,401);
 assert.equal((await request('voice',note,true,'https://elsewhere.example')).status,403);
 const post=await handleChat(new Request(dream+'/chat-api/rooms/hall/voice',{method:'POST',headers:{
   Origin:dream,Authorization:'Bearer '+key,'Content-Type':'audio/wav','Content-Length':String(note.size),'Idempotency-Key':'synthetic-clip-1234'},body:note}),upstream);
 assert.equal(post.status,200);
 assert.equal(seen.length,4);
 for(const [id,type] of [['md','text/markdown'],['txt','text/plain'],['html',null]]){
   const doc=await request('files',{fileId:id});
   if(!type)assert.equal(doc.status,415);
   else{assert.equal(doc.headers.get('content-type'),type);assert.equal(await doc.text(),'**Tea**');}
 }
});
test('native keyboard preserves previous dictation, dismissal never sends or closes, and stale text cannot leak',()=>{
 const model=createChatModel({online:true,fetcher:()=>assert.fail(),schedule:()=>1,unschedule(){}});
 Object.assign(model.state,{stage:'chat',open:true,room:{id:'hall'},draft:'A cup'});
 const doc={body:{appendChild(f){doc.field=f;}},createElement:()=>({style:{},setAttribute(){},focus(){doc.activeElement=this;},remove(){doc.field=null;}})};
 const session={isSystemKeyboardSupported:true},kb=questInput(model,()=>session,doc);
 model.touch();
 assert(kb.open());const f=doc.field;
 f.value='of tea';f.oninput();f.onblur();
 assert.equal(model.state.draft,'A cup of tea');assert(model.state.open);assert(!doc.field);
 assert(kb.open());const stale=doc.field;model.close();assert.equal(stale.oninput,null);assert.equal(stale.value,'');
 session.isSystemKeyboardSupported=false;assert(!kb.open());
});
test('Markdown wraps long lines and treats markup as text',()=>{
 const pages=paginate('# First\n'+('大'.repeat(50)+'\n').repeat(5)+'<img src=x>',true,s=>s.length,14);
 assert.equal(pages[0][0].style,'heading');assert.equal(pages[0][0].text,'First');
 assert.equal(pages.flat().at(-1).text,'<img src=x>');assert.equal(pages.length,3);
});

test('a stale file fetch cannot restore another table’s preview after close',async t=>{
 const {createGallery}=await import('../projection.js');
 const saved=Object.getOwnPropertyDescriptor(globalThis,'document');
 const ctx={createLinearGradient:()=>({addColorStop(){}}),fillRect(){},strokeRect(){},fillText(){},measureText:()=>({width:1})};
 Object.defineProperty(globalThis,'document',{value:{createElement:()=>({getContext:()=>ctx})},configurable:true});
 t.after(()=>saved?Object.defineProperty(globalThis,'document',saved):delete globalThis.document);
 let notify,resolve,indexCalls=0;
 const room={id:'room'};
 const state={open:true,stage:'chat',room,entries:[],readStamp:1,presented:null};
 const model={state,touch(){notify(state);},listen(f){notify=f;},files(id){
   if(!id){indexCalls++;return Promise.resolve({files:[{id:'notes',name:'Tea',mime:'text/plain',size:3}]});}
   return new Promise(done=>resolve=done);
 }};
 const g=createGallery(model,{});
 await notify(state);assert.equal(g.current.id,'notes');
 state.open=false;await notify(state);
 resolve(new Blob(['tea'],{type:'text/plain'}));
 await new Promise(done=>setImmediate(done));
 assert.equal(g.current,null);assert.equal(g.pages.length,0);assert.equal(indexCalls,1);
});

test('guest walkway honours reservations without acquiring a members table',async()=>{
  const calls=[];
  let roster={rooms:[patio],closedHall:false};
  const model=createChatModel({online:true,fetcher:async(path,init)=>{
    calls.push(path);
    assert.equal(init.headers.Authorization,undefined);
    return Response.json(roster);
  }});
  assert.equal(await model.hallOpen(),true);
  assert.equal(model.state.room,null);
  assert.deepEqual(model.state.rooms,[]);
  for(const v of [{rooms:[patio],closedHall:true},{rooms:[hall,patio],closedHall:true},
      {rooms:[],closedHall:false},{rooms:[patio]},
      {rooms:[{...hall,phase:'closed'},patio],closedHall:false}]){
    roster=v; assert.equal(await model.hallOpen(),false);
  }
  assert.deepEqual(calls,Array(6).fill('/chat-api/rooms'));
});
