import {group,openCards,paired} from './seats.mjs'
import {DurableObject} from 'cloudflare:workers'
import {Problem,check,id,secret,sha,clean,line,positive,json,cookies,setCookie,baseTeas,officeHoursSlot,initialChannels,TZ,hasRole,now,asFile,mimes,ext,fileTitle,isSafe,indexName,within,queryCookie,header,harden} from './common.mjs'
import {setup} from './schema.mjs'
import {render} from '../ui/index.mjs'
import {exportMeeting} from '../media/index.mjs'
import compiled from './tea.wasm'
const policy=new WebAssembly.Instance(compiled,{}).exports
policy.__wasm_call_ctors?.()
const states=['upcoming','live','grace','closed'], scopes=['public','members','restricted']
const house='tea.hundredschools.org'
const seconds=(t,at)=>within(Math.ceil((t-at)/1000),-2147483647,2147483647)
const phase=(m,at=now())=>m.closed?'closed':m.end?states[policy.tea_phase(seconds(m.start,at),seconds(m.end,at),0)]:'open'
const localDay=at=>Math.floor((at-TZ)/86400000)*86400000+TZ
const owner=(m,u)=>u&&u.id===m.owner?1:0
const manage=(m,u)=>!!policy.tea_manage(hasRole(u),owner(m,u))
const canRecap=(m,u,publish=0)=>!!policy.tea_recap(hasRole(u),owner(m,u),publish)
const html=(body,status=200)=>header(status,'text/html; charset=utf-8',body)
const redirect=path=>new Response(null,{status:303,headers:{Location:path}})
// Member IDs, login names and past messages stay stable when someone changes a handle.
const memberFields="id,COALESCE((SELECT v FROM meta WHERE k='handle:'||members.id),name) AS name,role,active,tea"
const publicMember=u=>({id:u.id,name:u.name,role:u.role,active:!!u.active,tea:u.tea,...(u.character?{character:true}:{})})
const objIds=k=>/^[-a-z0-9]{1,72}$/.test(String(k||''))
const safeBack=(s='')=>/^\/(?:(?:m\/[a-z0-9-]+|recaps|manage)\/?)?$/.test(s)?s:'/'
const humanError=(e)=>e instanceof Problem?e:new Problem(500,'The Tea House could not finish that request. Please try again.')
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k)
async function fields(request){
 const mime=request.headers.get('Content-Type')||''
 let length=Number(request.headers.get('Content-Length'))
 if(request.body&&!request.headers.has('Content-Length')){
  const chunks=[],reader=request.body.getReader()
  while(true){
   const {done,value}=await reader.read()
   if(done)break
   length+=value.byteLength
   if(length>(mime.startsWith('application/json')?128000:24600000)){await reader.cancel();throw new Problem(413,'Request too large.')}
   chunks.push(value)
  }
  request=new Request(request.url,{method:'POST',headers:request.headers,body:new Blob(chunks)})
 }
 check(length<=24600000,413,'Attachments exceed the 24 MB total.')
 if(mime.startsWith('application/json')){
  check(length<128000,413,'Please shorten the message.')
  const v=await request.json().catch(()=>null);check(v&&typeof v==='object'&&!Array.isArray(v))
  return {fields:v,uploads:[]}
 }
 if(!mime&&length===0)return {fields:{},uploads:[]}
 check(/^(multipart\/form-data|application\/x-www-form-urlencoded)/i.test(mime),415,'Use JSON or a form.')
 const form=await request.formData().catch(()=>null);check(form,400,'The upload was interrupted.')
 const f=Object.create(null),uploads=[]
 for(const [k,v] of form){
  if(typeof v!=='string'){if(k==='file'&&(v.name||v.size))uploads.push(v);continue}
  if(k==='invites'||k==='invites[]'){(f.invites??=[]).push(v);continue}
  f[k]=v
 }
 return {fields:f,uploads}
}
export class TeaFiles extends DurableObject{
 constructor(ctx,env){
  super(ctx,env)
  this.sql=ctx.storage.sql
  this.sql.exec("CREATE TABLE IF NOT EXISTS objects (id TEXT PRIMARY KEY,bytes BLOB NOT NULL,staged INTEGER)")
 }
 put(key,bytes){
  check(bytes instanceof ArrayBuffer&&bytes.byteLength>0&&bytes.byteLength<=8000000)
  this.sql.exec("INSERT INTO objects VALUES(?,?,?)",key,bytes,Date.now())
 }
 get(key){return this.sql.exec("SELECT bytes FROM objects WHERE id=?",key).toArray()[0]?.bytes||null}
 discard(key){this.sql.exec("DELETE FROM objects WHERE id=?",key)}
}
export class TeaHouse extends DurableObject {
 constructor(ctx,env){
  super(ctx,env)
  this.db=ctx.storage.sql
  this.tx=fn=>ctx.storage.transactionSync(fn)
  this.tx(()=>{
   setup(this.db)
   if(!this.one('SELECT * FROM meta WHERE k=?','schema')){
    for(const c of initialChannels)this.exec('INSERT INTO channels(id,name,zh) VALUES(?,?,?)',...c)
    for(const t of baseTeas)this.exec('INSERT INTO teas VALUES(?,?,?,?,?)',...t)
    this.exec("INSERT INTO meetings(id,title,zh,channel,scope,owner,start,end) VALUES('patio','The Patio','庭外茶座','general','public','patron',0,0),('hall','The Long Table','長桌','general','members','patron',0,0)")
    this.exec("INSERT INTO meta VALUES ('schema','1'),('allocated','0')")
   }
  })
  this.day=0
 }
 exec(sql,...args){return this.db.exec(sql,...args)}
 list(sql,...args){return this.exec(sql,...args).toArray()}
 one(sql,...args){return this.list(sql,...args)[0]}
 member(id){return this.one("SELECT "+memberFields+" FROM members WHERE id=? AND active=1",id)}
 // Materialize exactly one meeting per time slot, even with simultaneous arrivals.
 schedule(){
  const d=localDay(now())
  if(this.day===d)return
  this.tx(()=>{
   for(let n=0;n<=1;n++){
     const t=d+n*86400000+policy.tea_slot(officeHoursSlot)*60000
     this.exec("INSERT OR IGNORE INTO meetings(id,title,zh,channel,scope,owner,start,end) VALUES(?,?,?,?,?,?,?,?)",
       'hours-'+new Date(t-TZ).toISOString().slice(0,10)+'-'+(officeHoursSlot+1),'Office hours','Office hours','office-hours','members','patron',t,t+1800000)
    }
   this.exec("DELETE FROM limits WHERE until<?",now())
   this.exec("DELETE FROM sessions WHERE expires<?",now())
  })
  this.day=d
 }
 limit(k,max,span){
  const t=now()
  const r=this.one("SELECT count,until FROM limits WHERE k=?",k)
  if(!r||r.until<=t)this.exec('INSERT OR REPLACE INTO limits VALUES(?,?,1)',k,t+span)
  else{
   check(r.count<max,429,'Please pause a moment before trying again.')
   this.exec('UPDATE limits SET count=count+1 WHERE k=?',k)
  }
 }
 user(digest,api){
  if(!digest)return null
  if(api)return this.one("SELECT "+memberFields+" FROM members WHERE digest=? AND active=1",digest)
  const row=this.one('SELECT uid FROM sessions WHERE digest=? AND expires>?',digest,now())
  return row?this.member(row.uid):null
 }
 async login(f,ip,savedSeat){
  this.limit('entry:'+ip,15,60000)
  const typed=line(f.code,160)
  const pairing=f.seat||savedSeat
  const code=typed.endsWith('!')&&paired(pairing)?typed+pairing:typed
  check(code.length>=8,401,'Please check your invitation code.')
  const [digest,newCode,session]=[await sha(code),secret(),secret()]
  const [newDigest,sd,csrf]=await Promise.all([sha(newCode),sha(session),sha('form:'+session)])
  const expires=now()+30*86400000
  const first=this.user(digest,true)
  const packet=first?.id==='patron'?this.one("SELECT v FROM meta WHERE k='welcome'")?.v:null
  const opened=packet?await openCards(code,packet):[]
  const verified=await Promise.all(opened.map(async x=>({...x,digest:await sha(x.code)})))
  return this.tx(()=>{
   let issued=''
   if(!this.one("SELECT id FROM members WHERE id='patron'")&&this.env.FIRST_DIGEST&&digest===this.env.FIRST_DIGEST){
    this.exec("INSERT INTO members(id,name,norm,role,digest,created) VALUES('patron','☃️ The Patron','☃️ the patron','admin',?,?)",newDigest,now())
    issued=newCode
   }
   const u=this.user(issued?newDigest:digest,true)
   check(u,401,'That code is invalid or expired.')
   this.exec('INSERT INTO sessions VALUES(?,?,?)',sd,u.id,expires)
   this.exec('DELETE FROM sessions WHERE digest IN (SELECT digest FROM sessions WHERE uid=? ORDER BY expires DESC LIMIT -1 OFFSET 12)',u.id)
   let cards=[]
   if(u.id==='patron'&&packet&&this.one("SELECT v FROM meta WHERE k='welcome'")?.v===packet){
    cards=verified.filter(c=>this.one('SELECT 1 FROM members WHERE id=? AND digest=? AND active=1',c.id,c.digest)).map(({name,code})=>({name,code}))
    this.exec("DELETE FROM meta WHERE k='welcome'")
   }
   return {u,issued,session,csrf,cards,seat:paired(f.seat)&&typed.endsWith('!')?f.seat:null}
  })
 }
 teas(){
  return this.list('SELECT * FROM teas ORDER BY rowid').map(t=>{
   const n=baseTeas.findIndex(a=>a[0]===t.id)
   return {id:t.id,name:t.name,zh:t.zh,story:t.story,seconds:policy.tea_order(n),celsius:policy.tea_temperature(n)}
  })
 }
 canSee(m,u,invited){
  if(!m)return false
  const invite=invited??(u&&m.scope==='restricted'&&this.one('SELECT uid FROM guests WHERE mid=? AND uid=?',m.id,u.id))
  return !!policy.tea_access(scopes.indexOf(m.scope),invite?1:0,hasRole(u),u&&u.id===m.owner?1:0)
 }
 hallClosed(){
  const t=now()
  return !!this.one("SELECT 1 FROM meetings WHERE scope='restricted' AND closed=0 AND start<=? AND end>? LIMIT 1",t,t-300000)
 }
 meeting(k,u){
  const m=this.one("SELECT * FROM meetings WHERE id=?",k)
  check(this.canSee(m,u),404,'This table is not available.')
  return m
 }
 describe(m,u){
  const {id,title,zh,channel,scope,owner,start,end}=m
  const invites=scope==='restricted'&&manage(m,u)?this.list('SELECT uid FROM guests WHERE mid=?',id).map(r=>r.uid):[]
  return {id,title,zh,channel,scope,owner,start,end,phase:phase(m),invites,canManage:manage(m,u)}
 }
 channels(u){
  return this.list("SELECT * FROM channels ORDER BY rowid").filter(c=>!c.archived||hasRole(u)===3).map(c=>({...c,archived:!!c.archived}))
 }
 meetings(u,older=0){
  const inv=new Set(u?this.list("SELECT mid FROM guests WHERE uid=?",u.id).map(g=>g.mid):[])
  const items=this.list(u?'SELECT * FROM meetings WHERE start<? ORDER BY start DESC,id LIMIT 400':"SELECT * FROM meetings WHERE scope='public' AND start<? ORDER BY start DESC,id LIMIT 400",older||9e15)
  if(!older)for(const k of ['hall','patio'])if(!items.find(m=>m.id===k))items.push(this.one('SELECT * FROM meetings WHERE id=?',k))
  return items.filter(m=>this.canSee(m,u,inv.has(m.id))).map(m=>this.describe(m,u))
 }
 recaps(){
  return this.list("SELECT r.mid id,r.publicTitle title,r.body,COALESCE(h.v,r.author) AS author,r.pubAt at FROM recaps r LEFT JOIN members u ON u.name=r.author LEFT JOIN meta h ON h.k='handle:'||u.id WHERE r.published=1 ORDER BY r.pubAt DESC LIMIT 200")
 }
 log(m,{before=0,after=0,all=false,limit=60,forward=false}={}){
  const last=before||2147483647
  // Resolve current display handles by member ID. Leave the original message records intact.
  const rows=this.list("SELECT t.id,t.user,COALESCE(h.v,t.name) AS name,t.tea,t.text,t.at,t.edited,t.reply FROM messages t LEFT JOIN meta h ON h.k='handle:'||t.user WHERE t.mid=? AND t.id>? AND t.id<? ORDER BY t.id "+(forward?'ASC':'DESC')+' LIMIT ?',m.id,after,last,all?10001:limit)
  if(!forward)rows.reverse()
  const byId=new Map(rows.map(r=>{r.files=[];return [r.id,r]}))
  if(rows.length)for(const f of this.list("SELECT * FROM files WHERE mid=? AND msg BETWEEN ? AND ? ORDER BY msg,rowid",m.id,rows[0].id,rows.at(-1).id))byId.get(f.msg)?.files.push(asFile(f))
  return rows
 }
 detail(m,u,all=false,before=0){
  const messages=this.log(m,{all,before})
  const files=this.list("SELECT * FROM files WHERE mid=? ORDER BY msg,rowid",m.id).map(asFile)
  const attendance=this.list("SELECT a.id,COALESCE(h.v,m.name) AS name,a.state,a.at FROM attendance a JOIN members m ON m.id=a.id LEFT JOIN meta h ON h.k='handle:'||a.id WHERE a.mid=? ORDER BY a.at",m.id)
  const recap=this.one('SELECT body,published,at FROM recaps WHERE mid=?',m.id)
  return {meeting:this.describe(m,u),messages,files,attendance,projector:files.find(f=>f.id===m.present)||null,
   recap:recap&&(recap.published||canRecap(m,u))?{body:recap.body,revision:recap.at,published:!!recap.published}:null,before:messages[0]?.id>1?messages[0].id:null,more:!!before}
 }
 state(path,q,u,csrf,cupId,notice='',key=''){
  const plain=q.get('plain')==='1'
  const page=path==='/manage'?'manage':path==='/recaps'?'recaps':path.startsWith('/m/')?'meeting':'home'
  const meeting=page==='meeting'?path.slice(3):'patio'
  const m=this.meeting(meeting,u),teas=this.teas()
  const members=u?this.list("SELECT "+memberFields+", EXISTS(SELECT 1 FROM meta WHERE k='character:'||members.id AND v='1') AS character FROM members ORDER BY created").filter(t=>t.active||hasRole(u)===3).map(publicMember):[]
  return {page,plain,user:u?publicMember(u):null,notice,secret:key,csrf,channels:this.channels(u),meetings:this.meetings(u),members,
    ...this.detail(m,u,false,q.get('before')?positive(q.get('before')):0),reply:q.get('reply')?positive(q.get('reply')):null,
    openRecap:page==='recaps'?q.get('recap'):null,recaps:this.recaps(),closedHall:this.hallClosed(),teas,cup:teas.find(t=>u?t.name===u.tea:t.id===cupId)||null}
 }
 socket(req,m,u,digest,api){
  check(req.headers.get('Upgrade')?.toLowerCase()==='websocket',426,'Please use WebSocket.')
  check(this.ctx.getWebSockets().length<120,429,'Full house. Please try again later.')
  const pair=new WebSocketPair()
  this.ctx.acceptWebSocket(pair[1],[m.id])
  pair[1].serializeAttachment({mid:m.id,uid:u?.id||'',digest,api})
  return new Response(null,{status:101,webSocket:pair[0]})
 }
 webSocketMessage(ws,msg){if(msg==='ping')ws.send('pong');else ws.close(1008,'Use HTTP to speak')}
 webSocketClose(ws,code){try{ws.close(code===1000?1000:1001)}catch{}}
 notify(mid){
  for(const ws of this.ctx.getWebSockets(mid)){
   try{
    const a=ws.deserializeAttachment(),u=this.user(a.digest,a.api)
    const m=this.one('SELECT * FROM meetings WHERE id=?',a.mid)
    if((a.uid&&!u)||!this.canSee(m,u)){ws.send('revoked');ws.close(1008,'Access ended')}
    else ws.send('change')
   }catch{try{ws.close(1011)}catch{}}
  }
 }
 filesFor(mid){return this.env.FILES.getByName(mid)}
 checkPost(m,u){
  const p=phase(m)
  check(policy.tea_can_post(hasRole(u),this.canSee(m,u)?1:0,p==='open'?1:states.indexOf(p)),403,'This meeting is not accepting messages.')
  check(m.id!=='hall'||!this.hallClosed(),409,'The hall is reserved. Please use the patio.')
  check(!this.one('SELECT archived FROM channels WHERE id=?',m.channel)?.archived,409,'This channel is archived.')
 }
 async post(m,u,f,uploads,digest,api,nonce){
  this.checkPost(m,u)
  const text=clean(f.text,14000),caption=line(f.caption,800),reply=f.reply?positive(f.reply):null
  check(text||uploads.length,400,'Please write something or attach a file.')
  check(uploads.length<=5,413,'At most five files per post.')
  if(reply)check(this.one('SELECT 1 FROM messages WHERE mid=? AND id=?',m.id,reply),400,'Reply target not found.')
  if(nonce){
   const prev=this.one('SELECT id FROM messages WHERE mid=? AND user=? AND nonce=?',m.id,u.id,nonce)
   if(prev)return {id:prev.id,duplicate:true}
  }
  check(m.idx<10000,409,'Please open a new meeting after 10,000 messages.')
  let total=0
  const staged=uploads.map((file,i)=>{
   total+=file.size
   check(file.size>0&&file.size<=8000000&&total<=24000000&&policy.tea_upload(file.size,i+1,total),413,'Use 8 MB per file and 24 MB per post, with no empty files.')
   const name=fileTitle(file.name),mime=mimes[ext(name)]
   check(name&&typeof mime==='string'&&has(mimes,ext(name)),415,'Unsupported file type. Try PNG, JPEG, GIF, HEIC, PDF, TXT, MD, HTML, ZIP or MP4.')
   return {file,id:id(),name,mime,caption,size:file.size,mid:m.id}
  })
  const used=()=>+this.one("SELECT v FROM meta WHERE k='allocated'").v
  const room=mm=>check(policy.tea_budget(Math.ceil(mm.bytes/1000),Math.ceil(used()/1000),Math.ceil(total/1000)),507,'The attachment budget is full. Please export a copy and contact the Patron.')
  room(m)
  const store=this.filesFor(m.id)
  try{
   for(const a of staged){
    const bytes=await a.file.arrayBuffer()
    await store.put(a.id,bytes)
    delete a.file
   }
   const result=this.tx(()=>{
    const author=this.user(digest,api)
    check(author&&author.id===u.id,401)
    const fresh=this.meeting(m.id,author)
    this.checkPost(fresh,author)
    if(nonce)check(!this.one('SELECT id FROM messages WHERE mid=? AND user=? AND nonce=?',m.id,u.id,nonce),409,'Already delivered.')
    room(fresh)
    check(fresh.idx<10000,409,'This table is full.')
    const num=fresh.idx+1
    this.exec('INSERT INTO messages VALUES(?,?,?,?,?,?,?,NULL,?,?)',m.id,num,u.id,u.name,author.tea,text,now(),reply,nonce||null)
    let fig=fresh.fig
    for(const a of staged){
     a.figure=a.mime.startsWith('image/')?++fig:null
     this.exec('INSERT INTO files VALUES(?,?,?,?,?,?,?,?)',a.id,m.id,num,a.name,a.mime,a.size,a.caption,a.figure)
    }
    this.exec("UPDATE meetings SET idx=?,fig=?,bytes=bytes+? WHERE id=?",num,fig,total,m.id)
    if(total)this.exec("UPDATE meta SET v=? WHERE k='allocated'",String(used()+total))
    return {id:num,files:staged.map(asFile)}
   })
   try{this.notify(m.id)}catch{}
   return result
  }catch(e){
   for(const a of staged)try{await store.discard(a.id)}catch{}
   throw e
  }
 }
 replaceGuests(mid,guests){
  check(Array.isArray(guests)&&guests.length<=100)
  this.exec('DELETE FROM guests WHERE mid=?',mid)
  for(const uid of new Set(guests)){
   check(typeof uid==='string'&&this.member(uid),400,'Unknown guest.')
   this.exec('INSERT INTO guests VALUES(?,?)',mid,uid)
  }
 }
 async change(action,f,uploads,u,digest,api,nonce){
  if(action==='tea'){
   const key=clean(f.tea,80)
   const t=this.teas().find(t=>t.id===key||indexName(t.name)===indexName(key)||t.zh===key)
   check(!key||t,404,'Tea not found. See /api/v1/teas.')
   if(u)this.exec('UPDATE members SET tea=? WHERE id=?',t?.name||'',u.id)
   return {tea:t||null,cup:t?.id||'',message:t?'A cup of '+t.name+' for '+(u?.name||'our guest')+'.':'Cup returned.'}
  }
  check(u,401,'Please sign in first.')
  const admin=hasRole(u)===3
  this.limit('post:'+u.id,90,60000)
  if(action==='seatGroup'){
   check(admin&&api&&u.id==='patron',403)
   const empty=()=>check(!this.one("SELECT 1 FROM members WHERE id!='patron' LIMIT 1"),409,'Seats already issued.')
   empty()
   const batch=await group(f)
   this.tx(()=>{
    check(this.user(digest,true)?.id==='patron',401)
    empty()
    for(const seat of batch.seats){
     this.exec('INSERT INTO members(id,name,norm,role,digest,created) VALUES(?,?,?,?,?,?)',seat.id,seat.name,indexName(seat.name),seat.role,seat.digest,now())
    }
    this.exec("INSERT INTO meta(k,v) VALUES('welcome',?)",batch.packet)
    this.exec("UPDATE members SET digest=? WHERE id='patron'",batch.digest)
    this.exec("DELETE FROM sessions WHERE uid='patron'")
   })
   try{this.notify()}catch{}
   return {welcome:batch.welcome,count:batch.seats.length}
  }
  if(['member','rotate','revoke','channel','rename','archive','addtea'].includes(action)){
   check(admin,403,'For the Patron only.')
   if(action==='addtea'||action==='channel'||action==='rename'){
    const name=line(f.name,65),zh=line(f.zh,65)||name
    check(name)
    const ident=id()
    if(action==='addtea'){
     check(!this.teas().find(t=>indexName(t.name)===indexName(name)),409,'This tea is already here.')
     this.exec('INSERT INTO teas VALUES(?,?,?,?,?)',ident,name,zh,clean(f.story,500),clean(f.storyZh,500))
    }else if(action==='channel')this.exec('INSERT INTO channels(id,name,zh) VALUES(?,?,?)',ident,name,zh)
    else{check(objIds(f.id));this.exec('UPDATE channels SET name=?,zh=COALESCE(?,zh) WHERE id=?',name,f.zh===undefined?null:zh,f.id)}
    return {id:action==='rename'?f.id:ident}
   }
   if(action==='archive'){
    check(objIds(f.id)&&!['general','office-hours'].includes(f.id),400,'This is a permanent channel.')
    this.exec('UPDATE channels SET archived=1-archived WHERE id=?',f.id)
    return {}
   }
   const issued=secret(),hash=await sha(issued)
   check(this.user(digest,api)?.id===u.id,401)
   if(action==='member'){
    const name=line(f.name,60),ident=id()
    check(name&&['member','steward'].includes(f.role),400,'Choose a name and a role.')
    check(!this.one("SELECT id FROM members WHERE norm=?",indexName(name)),409,'This name already has a seat.')
    this.exec('INSERT INTO members(id,name,norm,role,digest,created) VALUES(?,?,?,?,?,?)',ident,name,indexName(name),f.role,hash,now())
    return {id:ident,secret:issued}
   }
   const target=this.one('SELECT id FROM members WHERE id=?',line(f.id,64))
   check(target,404)
   check(target.id!==u.id||action==='rotate',403,'The Patron cannot be revoked.')
   this.tx(()=>{
    this.exec('UPDATE members SET active=?,digest=? WHERE id=?',action==='rotate'?1:0,action==='rotate'?hash:null,target.id)
    if(target.id==='patron')this.exec("DELETE FROM meta WHERE k='welcome'")
    if(target.id!==u.id||api)this.exec('DELETE FROM sessions WHERE uid=?',target.id)
    else this.exec('DELETE FROM sessions WHERE uid=? AND digest!=?',target.id,digest)
   })
   this.notify()
   return action==='rotate'?{secret:issued}:{}
  }
  if(action==='start'){
   const title=line(f.title,100),minutes=positive(f.minutes||30),channel=line(f.channel,64)
   check(title&&policy.tea_duration(minutes)&&scopes.includes(f.scope),400,'Choose a title, audience, and 1 to 1440 minutes.')
   check(this.one('SELECT id FROM channels WHERE id=? AND archived=0',channel),400,'Choose an open channel.')
   const at=now()
   const start=!f.start?at:typeof f.start==='number'?f.start:Date.parse(f.start+(/(Z|[+-]\d\d:\d\d)$/.test(f.start)?'':'-07:00'))
   check(Number.isSafeInteger(start)&&start>at-300000&&start<=at+90*86400000,400,'Choose a time in the next 90 days.')
   const mid=id()
   this.tx(()=>{
    this.exec('INSERT INTO meetings(id,title,zh,channel,scope,owner,start,end) VALUES(?,?,?,?,?,?,?,?)',mid,title,line(f.zh,100)||title,channel,f.scope,u.id,start,start+minutes*60000)
    if(f.scope==='restricted')this.replaceGuests(mid,f.invites||[])
   })
   this.notify()
   return {id:mid,url:'/m/'+mid}
  }
  const m=this.meeting(line(f.meeting,75),u),mid=m.id
  if(action==='message')return this.post(m,u,f,uploads,digest,api,nonce)
  if(action==='attendance'){
   check(['present','observing','left'].includes(f.state)&&phase(m)!=='closed')
   check(m.id!=='hall'||!this.hallClosed(),409,'The hall is reserved.')
   this.exec('INSERT OR REPLACE INTO attendance VALUES(?,?,?,?)',mid,u.id,f.state,now())
  }else if(action==='edit'){
   this.checkPost(m,u)
   const item=this.one('SELECT * FROM messages WHERE mid=? AND id=?',mid,positive(f.id))
   check(item&&item.user===u.id,403,'You can edit your own posts.')
   const text=clean(f.text,14000)
   check(text)
   if(item.text!==text)this.tx(()=>{
    this.exec('INSERT INTO edits VALUES(?,?,?,?)',mid,item.id,item.text,item.edited||item.at)
    this.exec('UPDATE messages SET text=?,edited=? WHERE mid=? AND id=?',text,now(),mid,item.id)
   })
  }else if(action==='present'){
   this.checkPost(m,u)
   const k=line(f.fileId,70)
   check(!k||this.one('SELECT id FROM files WHERE mid=? AND id=?',mid,k),404,'File not found in this meeting.')
   this.exec('UPDATE meetings SET present=? WHERE id=?',k||null,mid)
  }else if(action==='recap'){
   check(canRecap(m,u),403)
   check(!this.one('SELECT published FROM recaps WHERE mid=? AND published=1',mid),409,'Unpublish the recap before editing it.')
   const body=clean(f.body,12000)
   check(body,400,'Write a recap first.')
   const revision=Math.max(now(),1+(this.one('SELECT at FROM recaps WHERE mid=?',mid)?.at||0))
   this.exec('INSERT OR REPLACE INTO recaps(mid,body,author,at) VALUES(?,?,?,?)',mid,body,u.name,revision)
  }else if(action==='publish'||action==='unpublish'){
   check(canRecap(m,u,1),403)
   check(this.one('SELECT mid FROM recaps WHERE mid=?',mid),404,'No recap yet.')
   const pub=action==='publish'
   const title=pub?line(f.publicTitle,100):null
   check(!pub||title,400,'Choose a title for public readers.')
   if(pub)check(this.one('SELECT 1 FROM recaps WHERE mid=? AND at=? AND published=0',mid,Number(f.revision)||0),409,'Please reload and review the latest draft before publishing.')
   this.exec('UPDATE recaps SET published=?,pubAt=?,publicTitle=? WHERE mid=?',+pub,pub?now():null,title,mid)
  }else{
   check(manage(m,u),403,'Only the host or the Patron can do that.')
   check(m.end,400,'Permanent tables stay open.')
   if(action==='extend'){
    const n=positive(f.minutes)
    check(policy.tea_duration(n)&&phase(m)!=='closed'&&m.end+n*60000<=m.start+48*3600000)
    this.exec('UPDATE meetings SET end=end+? WHERE id=?',n*60000,mid)
   }else if(action==='close')this.exec('UPDATE meetings SET closed=1,present=NULL WHERE id=?',mid)
   else if(action==='invite'&&m.scope==='restricted')this.tx(()=>this.replaceGuests(mid,f.invites||[]))
   else throw new Problem(400,'Unknown action.')
  }
  this.notify(['close','extend','invite','publish','unpublish'].includes(action)?undefined:mid)
  return {}
 }
 async apiRead(req,p,q,u){
  if(p==='/api/v1/teas'||p==='/api/v1/menu')return json({teas:this.teas(),order:'POST /api/v1/tea'})
  if(p==='/api/v1/me'){check(u,401);return json(publicMember(u))}
  if(p==='/api/v1/members'){check(u,401);return json({members:this.list("SELECT "+memberFields+" FROM members WHERE active=1 AND NOT EXISTS(SELECT 1 FROM meta WHERE k='character:'||members.id AND v='1')").map(publicMember)})}
  if(p==='/api/v1/recaps')return json({recaps:this.recaps()})
  if(p==='/api/v1/channels')return json({channels:this.channels(u)})
  if(p==='/api/v1/meetings')return json({meetings:this.meetings(u,Number(q.get('before'))||0),closedHall:this.hallClosed()})
  const route=p.match(/^\/api\/v1\/meetings\/([a-z0-9-]+)(?:\/(messages|files|export|archive-data|attendance|projector|recap)(?:\/([a-z0-9-]+))?)?$/)
  check(route,404,'No such path.')
  const [,mid,action,k]=route,m=this.meeting(mid,u)
  if(!action)return json(this.detail(m,u))
  if(action==='messages'){
   const after=q.get('after')?Number(q.get('after')):0,before=q.get('before')?positive(q.get('before')):0
   check(Number.isSafeInteger(after)&&after>=0)
   const messages=this.log(m,{after,before,forward:q.has('after'),limit:within(positive(q.get('limit')||60),1,150)})
   return json({meeting:mid,messages,next:messages.at(-1)?.id||after,latest:m.idx,projector:m.present||null})
  }
  if(action==='files'&&k){
   const f=this.one('SELECT * FROM files WHERE mid=? AND id=?',mid,k)
   check(f,404)
   const data=req.method==='HEAD'?null:await this.filesFor(mid).get(k)
   check(data||req.method==='HEAD',404,'File unavailable.')
   const headers=new Headers({'Content-Type':isSafe(f.mime)?f.mime:'application/octet-stream',
    'Content-Disposition':(isSafe(f.mime)&&!q.has('download')?'inline':'attachment')+"; filename*=UTF-8''"+encodeURIComponent(f.name).replace(/['()*]/g,x=>'%'+x.charCodeAt(0).toString(16)),
    'Content-Security-Policy':"default-src 'none'; sandbox",'Content-Length':String(f.size),'Accept-Ranges':'bytes'})
   const range=req.headers.get('Range')
   if(range&&data){
    const a=/^bytes=(\d*)-(\d*)$/.exec(range)
    const start=a?.[1]?Number(a[1]):Math.max(0,f.size-Number(a?.[2]||0))
    const end=a?.[1]&&a[2]?Math.min(f.size-1,Number(a[2])):f.size-1
    if(!a||start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+f.size}})
    headers.set('Content-Range','bytes '+start+'-'+end+'/'+f.size);headers.set('Content-Length',String(end-start+1))
    return new Response(data.slice(start,end+1),{headers,status:206})
   }
   return new Response(data,{headers})
  }
  if(action==='files')return json({files:this.list('SELECT * FROM files WHERE mid=? ORDER BY msg,rowid',mid).map(asFile)})
  if(['attendance','projector','recap'].includes(action))return json({[action]:this.detail(m,u)[action]})
  check(u,401,'Sign in to export a meeting.')
  this.limit('export:'+u.id,10,60000)
  const data=this.detail(m,u,true)
  data.edits=this.list('SELECT id,text,at FROM edits WHERE mid=? ORDER BY id,at',mid)
  if(action==='archive-data')return json(data)
  return await exportMeeting(data,k,key=>this.filesFor(mid).get(key))
 }
 page(path,q,u,csrf,cup,notice='',issued='',status=200,cards=[]){
  const view=this.state(path,q,u,csrf,cup,notice,issued)
  if(u?.id==='patron'&&path==='/manage')view.cards=cards
  const page=render(view).replace('</head>','<link rel="icon" href="/favicon.svg"></head>')
  return html(view.plain?page:page.replace('</head>','<script defer src="/zip-client.js"></script></head>'),status)
 }
 async fetch(req){
  const url=new URL(req.url),path=url.pathname.replace(/\/+$/,'')||'/',q=url.searchParams
  const api=path.startsWith('/api/'),bearer=!!req.headers.get('Authorization')
  const wantsJSON=api||req.headers.get('Accept')?.includes('application/json')
  let f={},u=null,csrf='',cup=cookies(req)['__Host-cup']||''
  try{
   const post=req.method==='POST'
   check(post||req.method==='GET'||req.method==='HEAD',405,'Method not allowed.')
   if(post||req.headers.get('Upgrade')){
    const origin=req.headers.get("Origin")
    check(!origin||origin===url.origin,403,'Wrong origin.')
    check(req.headers.get('Sec-Fetch-Site')!=='cross-site',403,'Wrong origin.')
   }
   const token=queryCookie(req)
   const [digest,formKey,ip]=await Promise.all([token?sha(token):'',token?sha('form:'+token):'',post?sha('limit:'+req.headers.get('CF-Connecting-IP')):''])
   csrf=formKey
   this.schedule()
   u=this.user(digest,bearer)
   if(bearer&&!u)throw new Problem(401,'Invalid or revoked Tea House key.')
   if(!post){
    if(path==='/menu'){
     const menu=this.teas().map(t=>t.id.padEnd(14)+t.name+'\n  '+t.story+(t.celsius?' '+t.celsius+' °C':'')+(t.seconds?' · '+t.seconds+' s':'')).join('\n\n')
     return harden(header(200,'text/plain; charset=utf-8','THE TEA HOUSE\n\n'+menu+'\n\ncurl -d tea=longjing https://tea.hundredschools.org/order\n'))
    }
    if(api)return harden(await this.apiRead(req,path,q,u))
    const ws=path.match(/^\/m\/([a-z0-9-]+)\/ws$/)
    if(ws)return this.socket(req,this.meeting(ws[1],u),u,digest,bearer)
    check(['/','/manage','/recaps'].includes(path)||/^\/m\/[a-z0-9-]+$/.test(path),404,'Page not found.')
    return harden(this.page(path,q,u,csrf,cup))
   }
   check(path==='/action'||path==='/order'||api,404,'No such path.')
   this.limit('in:'+ip,200,60000)
   const payload=await fields(req);f=payload.fields
   u=this.user(digest,bearer)
   let action=path==='/order'?'tea':line(f.action,40)
   if(api){
    const routes={'/api/v1/tea':'tea','/api/v1/order':'tea','/api/v1/meetings':'start','/api/v1/members':'member','/api/v1/channels':'channel','/api/v1/teas':'addtea'}
    const match=path.match(/^\/api\/v1\/meetings\/([a-z0-9-]+)\/(messages|attendance|present|extend|close|invite|recap|publish|unpublish|edit)$/)
    if(match){f.meeting=match[1];action=match[2]==='messages'?'message':match[2]}
    else{check(has(routes,path),404,'No such action.');action=routes[path]}
   }
   if(!bearer){
    if(u)check(f.csrf===csrf||req.headers.get('X-Tea-CSRF')===csrf,403,'Please reload this page to refresh your session.')
    else check(action==='login'||action==='tea',401,'Please sign in.')
   }
   let out={},cookie=null,pairCookie=null
   if(action==='login'){
    const logged=await this.login(f,ip,cookies(req)['__Host-seat'])
    u=logged.u;csrf=logged.csrf
    cookie=setCookie('__Host-tea',logged.session)
    out={secret:logged.issued||undefined}
    if(logged.cards.length)out.cards=logged.cards
    if(logged.seat)pairCookie=setCookie('__Host-seat',logged.seat,90*86400)
    if(cup&&this.teas().find(t=>t.id===cup)&&!u.tea){const t=await this.change('tea',{tea:cup},[],u);u.tea=t.tea.name}
   }else if(action==='logout'){
    this.exec('DELETE FROM sessions WHERE digest=?',digest)
    cookie=setCookie('__Host-tea','',0);this.notify();u=null;csrf=''
   }else{
    if(payload.uploads.length)check(action==='message',400,'Only messages accept attachments.')
    if(!u&&action==='tea')this.limit('guest:'+ip,40,60000)
    out=await this.change(action,f,payload.uploads,u,digest,bearer,line(req.headers.get('Idempotency-Key')||f.nonce,96))
    if(has(out,'cup'))cookie=setCookie('__Host-cup',out.cup,out.cup?2592000:0)
   }
   const query=new URLSearchParams()
   if(String(f.plain)==='1')query.set('plain','1')
   const back=out.url||((action==='logout'||action==='login')?'/':safeBack(f.back))
   let res
   if(path==='/order'){
    const t=out.tea
    const deco=t?'    (  (  )\n    _)_(_(____\n   |          |)\n    \\________/\n\n':''
    const info=t?[t.story,[t.celsius?t.celsius+' °C':'',t.seconds?t.seconds+' s':''].filter(Boolean).join(' · ')].filter(Boolean).join('\n')+'\n':''
    res=header(200,'text/plain; charset=utf-8',deco+out.message+'\n'+info)
   }
   else if(wantsJSON)res=json({ok:true,...out})
   else if(out.secret||out.cards)res=this.page('/manage',query,u,csrf,cup,'',out.secret||'',200,out.cards)
   else res=redirect(back+(query.size?'?'+query:'')+(action==='message'?'#bottom':''))
   if(cookie)res.headers.append('Set-Cookie',cookie)
   if(pairCookie)res.headers.append('Set-Cookie',pairCookie)
   if(action==='logout')res.headers.append('Set-Cookie',setCookie('__Host-cup','',0))
   return harden(res)
  }catch(exc){
   const err=humanError(exc)
   if(this.env.LOCAL&&!exc.status)console.error(String(exc),exc.stack)
   if(path==='/order')return harden(header(err.status,'text/plain; charset=utf-8',err.message+'\n'))
   if(wantsJSON)return harden(json({error:err.message},err.status))
   if(req.method==='POST'&&path==='/action'){
    try{
     const query=new URLSearchParams({plain:f?.plain==='1'?'1':'0'})
     return harden(this.page(safeBack(f?.back),query,u,csrf,cup,err.message,'',err.status))
    }catch{}
   }
   return harden(html('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/style.css"><title>Tea House</title><main><h1>Tea House · '+err.status+'</h1><p>'+err.message.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</p><a href="/">Return to the patio</a></main></html>',err.status))
  }
 }
}
