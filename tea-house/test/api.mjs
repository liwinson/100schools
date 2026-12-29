import assert from 'node:assert/strict'
import {readFileSync as read} from 'node:fs'
import {unzipSync} from 'fflate'
import {randomUUID} from 'node:crypto'
import WebSocket from 'ws'
import {once} from 'node:events'
const port=process.env.PORT||8796,base='http://127.0.0.1:'+port,admin=read('private/test-'+port,'utf8'),uid=randomUUID().slice(-8)
let count=0
async function call(path,key='',body=null,status=200,extra={}){
 const headers={...extra}
 if(key)headers.Authorization='Bearer '+key
 if(body&&!(body instanceof FormData)&&typeof body!=='string'){body=JSON.stringify(body);headers['Content-Type']='application/json'}
 if(typeof body==='string')headers['Content-Type']??='application/x-www-form-urlencoded'
 const r=await fetch(base+path,{method:body===null?'GET':'POST',body,headers,redirect:'manual',signal:AbortSignal.timeout(20000)})
 count++
 if(r.status!==status)throw Error(path+' expected '+status+', got '+r.status+' '+(await r.text()).slice(0,110))
 const mime=r.headers.get('Content-Type')||''
 if(mime.includes('json')&&!mime.includes('ndjson'))return await r.json()
 if(mime.startsWith('text/')||mime.includes('ndjson'))return await r.text()
 return new Uint8Array(await r.arrayBuffer())
}
const api=(p,...args)=>call('/api/v1/'+p,...args)
assert.match(await call('/menu'),/Longjing/)
assert.match(await call('/order','','tea=longjing'),/80 °C/)
const oldLink=await call('/?lang=lzh')
assert.match(oldLink,/html lang="en"/)
assert.doesNotMatch(oldLink,/hreflang|lang=lzh|文言/)
assert.equal(await call('/menu?lang=lzh'),await call('/menu'))
assert.deepEqual(await api('teas?lang=lzh'),await api('teas'))
const auto=(await api('meetings',admin)).meetings.filter(m=>m.id.startsWith('hours-'))
assert.equal(auto.length,2)
for(const slot of auto){assert.match(slot.id,/-2$/);assert.equal(new Date(slot.start).toISOString().slice(11,16),'22:30');assert.equal(slot.end-slot.start,1800000)}
assert.doesNotMatch(await call('/?plain=1'),/<script/)
assert.equal((await api('me',admin)).role,'admin')
await api('me','tea_invalid',null,401)
await call('/action','',{action:'login',code:admin},403,{Origin:'https://wrong.example'})
const make=(role)=>api('members',admin,{name:role+uid,role})
const a=await make('member'),b=await make('steward')
await api('members',a.secret,{name:'another',role:'member'},403)
await api('order',a.secret,{tea:'龍井'})
const m=await api('meetings',admin,{title:'Invitation '+uid,channel:'workshops',scope:'restricted',minutes:30,invites:[a.id,b.id]})
const mid=m.id,room='meetings/'+mid,p=(s,...args)=>api(room+'/'+s,...args)
await api(room,'',null,404)
assert.ok(!(await call('/')).includes(uid))
assert.equal((await api('meetings')).closedHall,true)
await api('meetings/hall/messages',admin,{text:'no'},409)
await api('meetings/patio/messages',a.secret,{text:'yes'})
await p('attendance',a.secret,{state:'present'})
const ws=new WebSocket(base.replace('http','ws')+'/m/'+mid+'/ws',{headers:{Authorization:'Bearer '+a.secret}})
await once(ws,'open')
let alert=once(ws,'message')
const first=await p('messages',a.secret,{text:'test! <script>window.x=1</script>'},200,{'Idempotency-Key':uid})
assert.equal(String((await alert)[0]),'change')
assert.ok((await p('messages',a.secret,{text:'again'},200,{'Idempotency-Key':uid})).duplicate)
assert.equal((await p('messages?after=0',admin)).messages[0].tea,'Longjing')
assert.ok(!(await call('/m/'+mid,a.secret)).includes('window.x=1</script>'))
await p('edit',b.secret,{id:1,text:'no'},403)
await p('edit',a.secret,{id:1,text:'Edited'})
await p('messages',b.secret,{reply:first.id,text:'Hi'})
console.log('public access, member roles, reservation, presence, websocket, retries, replies and edits passed')
const buf=Buffer.alloc(8000000,73)
const heic=read('media/test/fixture.heic')
function files(...items){
 const form=new FormData()
 for(const [name,data] of items)form.append('file',new Blob([data]),name)
 form.append('caption','Tea at dusk')
 return form
}
const upload=await p('messages',a.secret,files(['phone.heic',heic],['notes.txt',buf]))
const [photo,notes]=upload.files
assert.ok(Buffer.from(await call(notes.url,b.secret)).equals(buf))
assert.ok(Buffer.from(await call(photo.url,a.secret)).equals(heic))
await call(photo.url,'',null,404)
assert.equal((await call(notes.url,a.secret,null,206,{Range:'bytes=1000-1599'})).length,600)
await call(notes.url,a.secret,null,416,{Range:'bytes=8000000-'})
await p('messages',a.secret,files(['too.png',Buffer.alloc(8000001)]),413)
await p('messages',a.secret,files(...Array(6).fill(['tiny.txt','tea'])),413)
await p('present',a.secret,{fileId:photo.id})
assert.equal((await p('projector',b.secret)).projector.figure,1)
await p('present',a.secret,{fileId:''})
const full=await p('messages',a.secret,files(...['first.txt','second.txt','third.txt'].map(n=>[n,buf])))
assert.equal(full.files.length,3)
assert.ok(Buffer.from(await call(full.files[2].url,b.secret)).equals(buf))
await p('messages',a.secret,files(...['first.txt','second.txt','third.txt'].map(n=>[n,buf]),['extra.txt','x']),413)
console.log('24 MB multi-file post & refusal at 24 MB plus one byte passed')
console.log('HEIC original, 8MB, over-limit, byte ranges, gallery and projector passed')
await p('recap',b.secret,{body:'Draft.'})
assert.ok(!(await api('recaps')).recaps.some(x=>x.id===mid))
assert.equal((await p('recap',a.secret)).recap,null)
const rev=async()=> (await p('recap',admin)).recap.revision
const pub={publicTitle:'Review',revision:await rev()}
await p('publish',b.secret,pub,403)
await p('recap',b.secret,{body:'Second draft.'})
await p('publish',admin,pub,409)
await p('publish',admin,{...pub,revision:await rev()})
assert.ok((await api('recaps')).recaps.some(x=>x.id===mid&&x.body==='Second draft.'))
await p('unpublish',admin,{})
const jsonl=await p('export/jsonl',a.secret)
assert.equal(JSON.parse(jsonl.split('\n')[0]).history.length,1)
assert.ok((await p('export/md',a.secret)).includes('Edited'))
const zip=unzipSync(await p('export/zip',a.secret))
assert.ok(Buffer.from(zip[Object.keys(zip).find(k=>k.endsWith('notes.txt'))]).equals(buf))
console.log('recap review, public/withdraw, JSONL, Markdown and ZIP with originals passed')
alert=once(ws,'message')
await p('invite',admin,{invites:[b.id]})
assert.equal(String((await alert)[0]),'revoked')
await call(notes.url,a.secret,null,404)
await p('export/jsonl',a.secret,null,404)
await p('close',admin,{})
await p('messages',b.secret,{text:'Late'},403)
await call('/action',admin,{action:'revoke',id:b.id},200,{Accept:'application/json'})
await api('me',b.secret,null,401)
console.log('PASS',count,'requests, including immediate socket, file and key revocation')
process.exit(0)
