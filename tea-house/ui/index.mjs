import {hall} from './hall.mjs'
export {css} from './style.mjs'
export {client} from './client.mjs'

const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])
const uri=v=>encodeURIComponent(v)
const arr=v=>Array.isArray(v)?v:[]
const url=v=>/^\/(?![\/\\])/.test(v)||/^https:\/\/tea\.hundredschools\.org\//.test(v)?esc(v):'#'
const mark='<svg class="mark" width="40" height="40" viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" aria-hidden="true"><path d="M5 21Q19 26 35 21C34 39 6 39 5 21ZM35 23Q45 18 38 27L33 29M13 37Q20 39 28 37"/><path class="curl" d="M12 18C4 11 23 13 17 5M22 18C15 13 34 11 27 5"/></svg>'
const outbound='<svg class="outbound" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 13 13 3M4 3h9v9"/></svg>'
const paths={send:'M3 3l18 9-18 9 3-9zM6 12h15',clip:'M19 12l-8 8C3 26-2 16 5 10l7-7c6-5 12 2 7 7l-8 8a2.5 2.5 0 0 1-4-3L16 6',reply:'M10 5l-7 6 7 6v-4c6 0 9 1 11 6 0-8-4-10-11-10z',lock:'M5 11h14v10H5zM8 11V8a4 4 0 0 1 8 0v3',arr:'M4 12h16m-7-7 7 7-7 7',gallery:'M3 4h18v16H3zM3 17l6-6 5 5 3-3 4 4M17 8h.01',reset:'M3 6v6h6M3 12a9 9 0 1 1 2 6',people:'M12 9a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM2 21c0-9 13-9 13 0M16 5c6 0 6 8 0 8M17 16q5 0 5 5',clock:'M12 6v6l4 2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z',book:'M12 21Q8 17 2 19V5q6-2 10 2 4-4 10-2v14q-6-2-10 2V7',down:'M12 2v13m-6-6 6 6 6-6M4 16v5h16v-5'}
const icon=k=>'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
const hid=(k,v)=>'<input type="hidden" name="'+k+'" value="'+esc(v)+'">'
const button=(title,cls='')=>'<button type="submit" class="'+cls+'">'+title+'</button>'
const size=n=>n>999999?(n/1e6).toFixed(2)+' MB':Math.ceil(n/1000)+' KB'
const bodyText=v=>String(v||'').split(/(https?:\/\/[^\s<>"']+)/igu).map((x,i)=>i%2?'<a href="'+esc(x)+'" rel="noreferrer nofollow noopener" target="_blank">'+esc(x)+'</a>':esc(x)).join('')
const recapText=body=>String(body).split('\n\n').map(block=>
 /^## [^\n]{1,95}$/.test(block)?'<h3>'+esc(block.slice(3))+'</h3>':'<p>'+bodyText(block)+'</p>'
).join('')
const time=(v,compact=false)=>{if(v==null||!Number.isFinite(+v))return '';const x=new Date(+v).toISOString(),t=new Date(+v-25200000).toISOString();return '<time datetime="'+x+'" title="'+x+'">'+(compact?'':t.slice(0,10)+' · ')+t.slice(11,16)+'</time>'}
const field=(l,h)=>'<label class="field">'+l+h+'</label>'
const textinput=(name,options='')=>'<input name="'+name+'" '+options+'>'
const details=(title,body,id='',open=false)=>'<details '+(id?'id="'+id+'"':'')+(open?' open':'')+'><summary>'+title+'</summary>'+body+'</details>'
const opt=(id,label,selected=false)=>'<option value="'+esc(id)+'"'+(selected?' selected':'')+'>'+esc(label)+'</option>'
export function render(s){
 const e=esc,u=s.user,isAdmin=u?.role==='admin',editor=isAdmin||u?.role==='steward'
 const m=s.meeting, members=arr(s.members),rooms=arr(s.meetings),channels=arr(s.channels),files=arr(s.files),lines=arr(s.messages)
 const meet=id=>'/m/'+uri(id), back=s.page==='home'?'/':s.page==='manage'?'/manage':s.page==='recaps'?'/recaps':m?meet(m.id):'/'
 const q=(p,more='',plain=s.plain)=>{
  const params=[plain?'plain=1':'',more].filter(Boolean).join('&amp;')
  return params?p+'?'+params:p
 }
 const href=(p,label,cls='',fragment='')=>'<a class="'+cls+'" href="'+q(p)+fragment+'">'+label+'</a>'
 const roomName=a=>e(a.title||a.name),id=m?.id||''
 const form=(act,content,cls='',extra='')=>'<form method="post" action="/action" class="'+cls+'" data-action="'+act+'" '+extra+'>'+hid('action',act)+hid('csrf',s.csrf)+hid('plain',s.plain?'1':'0')+hid('meeting',id)+hid('back',back)+content+'</form>'
 const tiny=(act,label,data='',cls='tiny')=>form(act,data+button(label,cls),'inline')
 const phase=r=>({live:'Live',open:'Open',upcoming:'Scheduled',grace:'Closing',closed:'Ended'})[r.phase]||''
 const scope=r=>({public:'Public',members:'Members',restricted:'By invitation'})[r.scope]||''
 const login=u?'':form('login',field('Your passcode','<input type="password" name="code" required autocomplete="current-password" maxlength="512" placeholder="'+'Enter passcode'+'">')+button('Sign in','primary'),'login')
 const school='<a class="school-home" href="https://hundredschools.org/" aria-label="The Hundred Schools home" title="The Hundred Schools home"><span class="seal" aria-hidden="true" translate="no">百</span></a>'
 const logo='<div class="brand-links">'+school+'<a class="brand" href="'+q('/')+'" aria-label="The Tea House">'+mark+'<span class="wordmark">The Tea House</span></a></div>'
 const plain='<a href="'+q(back,'',!s.plain)+'">'+(s.plain?'Illustrated':'Plain text')+'</a>'
 const auth=u?'<span class="who">'+e(u.name)+'</span>'+tiny('logout','Sign out'):'<a class="signin" href="#sign-in">'+'Sign in'+'</a>'
 const top='<a class="skip" href="#main">'+'Skip to content'+'</a><header class="mast"><div class="wrap mastin">'+logo+'<nav aria-label="'+'Tea House'+'">'+href('/','Tables',m&&s.page!=='recaps'&&s.page!=='manage'?'current':'')+href('/recaps','Recaps',s.page==='recaps'?'current':'')+(u?href('/manage','Host',s.page==='manage'?'current':''):'')+'</nav><div class="tools">'+auth+'</div></div></header>'
 const note=s.notice||s.secret?'<div class="notice" role="status">'+e(s.notice)+(s.secret?'<p>'+'Copy and store this passcode privately. It is shown only once.'+'</p><code class="secret">'+e(s.secret)+'</code>':'')+'</div>':''
 const cards=isAdmin&&arr(s.cards).length?'<section class="panel" id="welcome-cards"><h1>'+'Private invitations'+'</h1><p>'+'Save this list before leaving. It appears once. Each guest needs their own private link and password. Send only their invitation.'+'</p><button hidden type="button" id="save-seats" class="primary">'+'Save invitation list'+'</button>'+arr(s.cards).map(({name,code})=>{
  const split=code.lastIndexOf('!')+1
  const url='https://tea.hundredschools.org/#seat='+code.slice(split)
  return '<article class="invite"><h3>'+e(name)+'</h3><div class="pair"><span>'+e(url)+'</span><br><strong>'+e(code.slice(0,split))+'</strong></div><button type="button" hidden class="tiny copy-invite">'+'Copy this invitation'+'</button>'+details('Full passcode for curl or plain text','<code class="secret">'+e(code)+'</code>')+'</article>'
 }).join('')+'</section>':''
 const moon='Look behind the counter'
 const scene=s.plain?'':'<div class="scene"><figure>'+hall+'</figure><button type="button" hidden aria-label="'+moon+'" title="'+moon+'" aria-pressed="false" id="cat-button"></button><div id="purr" role="status" hidden>'+'A sleepy visitor. Shh…'+'</div></div>'
 const sign='<div id="hall-notice">'+(s.closedHall?'<div class="sign">'+icon('lock')+'Private meeting in progress. The patio is open.'+'</div>':'')+'</div>'
 const welcome=s.page==='home'?'<section class="welcome"><div class="intro"><a href="https://hundredschools.org/" class="kicker">'+'The Hundred Schools'+' '+outbound+'</a><h1>'+'Tea is ready.'+'</h1><p>'+'Pour a cup and sit wherever you like.'+'</p>'+sign+'<div class="row"><a href="#cupboard" class="primary button" data-open="cupboard">'+mark+'<span id="intro-cup">'+(s.cup?roomName(s.cup):'Choose tea')+'</span></a><a href="#table" class="link">'+'Take a seat'+' '+icon('arr')+'</a></div></div>'+scene+'</section>':sign
 const nick=tea=>roomName(arr(s.teas).find(a=>a.name===tea||a.id===tea)||{name:tea})
 const cupboard='<aside class="cup" aria-label="'+'Tea'+'">'+details(mark+(s.cup?roomName(s.cup):'Tea cupboard'),'<div class="tea-in"><p>'+'Help yourself. Your choice will appear beside your next message.'+'</p>'+arr(s.teas).map(a=>form('tea',hid('tea',a.id)+'<div><strong>'+roomName(a)+'</strong><small>'+e(a.story)+'</small>'+(a.celsius&&a.seconds?'<small>'+e(a.celsius)+' °C · '+e(a.seconds)+' sec'+'</small>':'')+'</div>'+button(s.cup?.id===a.id?'Refill':'Pour','tiny'),'pour')).join('')+(s.cup?tiny('tea','Return cup',hid('tea','')):'')+'</div>','cupboard')+'</aside>'
 function invites(ids=[]){
  return '<fieldset><legend>'+'Invite members'+'</legend>'+members.filter(a=>a.active&&!a.character&&a.id!==u.id).map(a=>'<label class="check"><input type="checkbox" name="invites" value="'+e(a.id)+'" '+(ids.includes(a.id)?'checked':'')+'>'+e(a.name)+'</label>').join('')+'</fieldset>'
 }
 const access=arr(s.attendance),canHost=m&&u&&m.canManage
 const directory=()=>{
  let groups=channels.map(a=>[roomName(a),rooms.filter(r=>r.channel===a.id)]);groups.push(['Other tables',rooms.filter(r=>!channels.some(a=>a.id===r.channel))])
  const item=r=>href(meet(r.id),'<span>'+(r.scope==='restricted'?icon('lock'):'')+roomName(r)+'</span><small>'+(r.phase==='live'||r.phase==='open'?'<i></i>':'')+(r.id==='hall'&&s.closedHall?'Reserved':phase(r))+(r.start&&r.phase!=='open'?' · '+time(r.start):'')+'</small>',id===r.id?'room active':'room')
  const past=rooms.filter(x=>x.phase==='closed')
  return '<div class="directory"><h2>'+'Tables'+'</h2>'+groups.map(([name,list])=>{const live=list.filter(r=>r.phase!=='closed');return live.length?'<div class="group"><h3>'+name+'</h3>'+live.map(item).join('')+'</div>':''}).join('')+(past.length?details(icon('clock')+'Past meetings',past.map(item).join(''),'past',m?.phase==='closed'):'')+(u?href('/manage','＋ Start a meeting','add'):'')+'</div>'
 }
 const fileTitle=f=>(f.figure!=null?'Fig. '+e(f.figure)+' · ':'')+e(f.name)
 function file(f,project=false){
  const raw=url(f.url),img=/^image\/(jpeg|png|gif|webp|avif|heic|heif)$/i.test(f.mime),heic=/hei[cf]/i.test(f.mime)||/\.hei[cf]$/i.test(f.name),pic=f.preview?url(f.preview):raw
  const desc=e(f.caption||f.name),preview=s.plain?'':(img||f.preview)?'<a class="thumb" href="'+raw+'" data-image="'+pic+'" '+(heic?'data-heic':'')+' target="_blank" rel="noopener"><img loading="lazy" decoding="async" src="'+pic+'" alt="'+desc+'">'+(heic?'<span>'+'View HEIC photo'+'</span>':'')+'</a>':project&&/^video\/(?:mp4|webm|ogg)$/.test(f.mime)?'<video controls playsinline preload="metadata" src="'+raw+'"></video>':project&&/^audio\//.test(f.mime)?'<audio controls preload="metadata" src="'+raw+'"></audio>':''
  const controls=canPost&&!project?tiny('present','Present',hid('fileId',f.id)):''
  return '<figure class="file">'+preview+'<figcaption><a href="'+raw+'" download>'+icon('down')+fileTitle(f)+'</a><span>'+size(f.size)+'</span>'+controls+'</figcaption>'+(f.caption?'<small>'+e(f.caption)+'</small>':'')+'</figure>'
 }
 const reserved=id==='hall'&&s.closedHall,archived=m&&channels.some(a=>a.id===m.channel&&a.archived)
 const canPost=u&&m&&!reserved&&!archived&&['live','open','grace'].includes(m.phase)
 const fileList=files.map(f=>file(f)).join('')
 const line=x=>{
  const reply=x.reply?lines.find(y=>y.id===x.reply):null
  const dest=x.reply?(reply?'#msg-'+Number(x.reply):q(meet(id),'before='+(Number(x.reply)+1))+'#msg-'+Number(x.reply)):''
  const ref=x.reply?'<a class="quoted" href="'+dest+'">'+icon('reply')+'#'+e(x.reply)+(reply?' · '+e(reply.name)+' '+e(String(reply.text||reply.files?.[0]?.name||'').slice(0,95)):'')+'</a>':''
  const edit=canPost&&x.user===u.id?details('Edit',form('edit',hid('id',x.id)+field('Message','<textarea required name="text" rows="3">'+e(x.text)+'</textarea>')+button('Save','tiny')),'edit-'+Number(x.id)):''
  const ans=canPost?'<a class="reply" href="'+q(meet(id),'reply='+Number(x.id))+'#write" data-reply="'+Number(x.id)+'">'+icon('reply')+'Reply'+'</a>':''
  return '<article id="msg-'+Number(x.id)+'" class="message" data-id="'+Number(x.id)+'"><header><strong>'+e(x.name)+'</strong>'+(x.tea?'<span class="blend">'+nick(x.tea)+'</span>':'')+'<a href="#msg-'+Number(x.id)+'" class="stamp">#'+Number(x.id)+' · '+time(x.at,true)+'</a>'+(x.edited?'<small>'+'edited'+'</small>':'')+'</header>'+ref+(x.text?'<div class="text" dir="auto">'+bodyText(x.text)+'</div>':'')+arr(x.files).map(v=>file(v)).join('')+((ans||edit)?'<footer>'+ans+edit+'</footer>':'')+'</article>'
 }
 function transcript(){
  let previous=''
  const posts=lines.map(x=>{const t=new Date(+x.at-25200000).toISOString().slice(0,10),prefix=t===previous?'':'<div class="day">'+t+'</div>';previous=t;return prefix+line(x)}).join('')
  const older=s.before?'<a class="older" href="'+q(meet(id),'before='+Number(s.before))+'">'+'Earlier messages'+'</a>':''
  return '<div class="stream" id="stream" tabindex="0" aria-label="'+'Conversation'+'">'+older+(posts||'<div class="quiet">'+mark+'<h3>'+'A quiet table'+'</h3><p>'+(!u?'Sign in to begin the conversation.':canPost?'The first words are yours.':'No messages here.')+'</p></div>')+(s.more?href(meet(id),'Back to latest','older','#write'):'')+'<span id="bottom"></span><span id="end"></span></div>'
 }
 function compose(){
  if(!u)return '<div id="sign-in"><p>'+'Members can write here.'+'</p>'+login+'</div>'
  if(!canPost)return '<div class="paused">'+(reserved?'The hall is reserved. Please visit the patio.':archived?'This channel is archived.':m.phase==='upcoming'?'This meeting has yet to begin.':'The meeting has ended.')+'</div>'
  return form('message','<div class="replybar" '+(s.reply?'':'hidden')+'><span>'+'Reply to'+' #<b id="to">'+e(s.reply||'')+'</b></span><a href="'+q(meet(id))+'#write" class="bare" id="clear-reply">'+'Cancel'+'</a></div>'+hid('reply',s.reply||'')+'<textarea name="text" id="write" maxlength="14000" rows="2" aria-label="'+'Message'+'" placeholder="'+(m.scope==='public'?'Write a public message…':'Write to this table…')+'"></textarea><div class="postrow">'+details(icon('clip')+'Attach','<div class="attach"><input type="file" name="file" multiple aria-label="'+'Files'+'"><small>'+'Up to 5 files · 8 MB each · 24 MB total'+'</small>'+field('Caption or image description',textinput('caption','maxlength="800"'))+'</div>','attach')+button('Send'+' '+icon('send'),'primary')+'</div><div id="upload-info" role="status"></div>','compose','enctype="multipart/form-data"')
 }
 function management(){
  const ms=canHost&&m.phase!=='open'&&m.phase!=='closed'?details('Hosting',form('extend',field('Minutes',textinput('minutes','type="number" min="1" value="15"'))+button('Extend','tiny'))+details('End meeting',tiny('close','Confirm end'))+(m.scope==='restricted'?form('invite',invites(m.invites)+button('Update invitations','tiny')):''),'hosting'):''
  const writing=u&&(editor||m.canManage)
  const rec=writing||s.recap?.published?details(icon('book')+'Meeting recap',(s.recap?'<div class="text recap-text">'+recapText(s.recap.body)+'</div>':'')+(writing&&!s.recap?.published?form('recap',field('Private draft','<textarea name="body" rows="6" required>'+e(s.recap?.body)+'</textarea>')+button('Save draft','tiny')):'')+(isAdmin&&s.recap?(s.recap.published?tiny('unpublish','Withdraw'):details('Publish publicly','<p>'+'Check the draft for private details before publishing.'+'</p>'+form('publish',hid('revision',s.recap.revision)+field('Public title',textinput('publicTitle','required maxlength="100" value="'+e(m.scope==='public'?m.title:'')+'"'))+button('Publish recap','tiny')))):'') ,'recap'):''
  const dl=u?details(icon('down')+'Export','<div class="downloads">'+['zip','md','jsonl'].map(t=>'<a download href="/api/v1/meetings/'+uri(id)+'/export/'+t+'">'+t.toUpperCase()+' '+icon('down')+'</a>').join('')+'</div>','downloads'):''
  return ms+rec+dl
 }
 const people=()=>'<div id="people">'+(!access.length?'<p>'+'No one has checked in yet.'+'</p>':'')+access.map(a=>'<div class="person"><span>'+e(a.name)+'</span><small>'+({present:'Here',observing:'Observing',left:'Left'})[a.state]+'</small></div>').join('')+'</div>'
 const att=u&&canPost?form('attendance','<div class="actions">'+[['present','Join'],['observing','Observe'],['left','Sign off']].map(([k,x])=>'<button name="state" value="'+k+'" class="tiny">'+x+'</button>').join('')+'</div>'):''
 const projector=m?'<div id="projector">'+(s.projector?'<section><h3>'+'On the screen'+'</h3>'+file(s.projector,true)+(canPost?tiny('present','Hide screen',hid('fileId','')):'')+'</section>':'')+'</div>':''
 const room=m?'<section class="table" id="table" data-user="'+e(u?.id)+'" data-id="'+e(id)+'" data-phase="'+e(m.phase)+'" data-end="'+Number(m.phase==='upcoming'?m.start:m.phase==='live'?m.end:m.phase==='grace'?+m.end+300000:0)+'"><header class="tablehead"><div><p class="kicker">'+scope(m)+' · <span id="phase">'+phase(m)+'</span></p><h2>'+roomName(m)+'</h2><small>'+(m.start&&m.phase!=='open'?time(m.start)+' – '+time(m.end,true)+' · ':'')+'Fort St. John'+' (UTC−7)</small></div><div class="refresh"><span id="online" role="status"></span><a href="'+q(back)+'#end" aria-label="'+'Refresh'+'">'+(s.plain?'Refresh':icon('reset'))+'</a><button type="button" id="fullscreen" class="tiny" aria-controls="table" hidden>Full screen</button></div></header>'+projector+'<div class="quicktools"><a href="#roster" data-open="roster">'+icon('people')+'Guests'+'</a><a href="#gallery" data-open="gallery">'+icon('gallery')+'Gallery'+'</a><a href="#cupboard" data-open="cupboard">'+'<span id="small-cup">'+(s.cup?roomName(s.cup):'Tea')+'</span></a></div>'+transcript()+compose()+'</section>':''
 const sidebar='<aside class="shelf" aria-label="Meeting details">'+cupboard+(m?details(icon('people')+'At the table',people()+att,'roster',true)+details(icon('gallery')+'Gallery & files'+' <span id="file-count">'+files.length+'</span>','<div id="gallery-list">'+(fileList||'<p>'+'No files here yet.'+'</p>')+'</div>','gallery')+management():'')+'</aside>'
 const artist=s.page==='home'?'':'<div class="keyline"></div>'
 function manage(){
  if(!u)return '<section id="sign-in" class="panel">'+login+'</section>'
  const names=()=>field('Name',textinput('name','required maxlength="80"'))
  const host=form('start',field('Meeting title',textinput('title','required maxlength="100"'))+field('Channel','<select name="channel">'+channels.filter(a=>!a.archived).map(a=>opt(a.id,a.name)).join('')+'</select>')+field('Who may read this meeting?','<select name="scope">'+opt('members','All members')+opt('restricted','Invited members only')+opt('public','Everyone, including visitors')+'</select>')+details('Guests for an invitation-only meeting',invites(),'invite-list')+field('Start time · Fort St. John (UTC−7)',textinput('start','type="datetime-local"')+'<small>'+'Leave blank to start now.'+'</small>')+field('Duration in minutes',textinput('minutes','type="number" value="30" min="1" max="1440" required'))+button('Set the table','primary'),'stack')
  const newMember=details('Create a passcode',form('member',field('Display name',textinput('name','required maxlength="60"'))+field('Role','<select name="role">'+opt('member','Member')+opt('steward','Steward')+'</select>')+button('Create passcode','primary'),'stack'),'create-member')
  const roster=details('Members ('+members.length+')','<div class="roster">'+members.map(a=>'<div class="adminitem"><strong>'+e(a.name)+'</strong> <small>'+(a.character?'Tea House character':e(a.role))+(a.active?'':' · '+'Inactive')+'</small>'+(a.id!==u.id?(a.active?details('Revoke access',tiny('revoke','Confirm revocation',hid('id',a.id))):'')+details('Replace passcode',tiny('rotate','Issue replacement',hid('id',a.id))):'')+'</div>').join('')+'</div>','members')
  const membersUI=isAdmin?newMember+roster:''
  const channelsUI=isAdmin?details('Channels',form('channel',names()+button('Add channel','primary'),'stack')+channels.map(a=>'<div class="adminitem"><strong>'+roomName(a)+'</strong>'+(a.archived?'<small>'+'Archived'+'</small>'+tiny('archive','Restore',hid('id',a.id)):details('Rename',form('rename',hid('id',a.id)+field('Name',textinput('name','required value="'+e(a.name)+'"'))+button('Save','tiny')))+(['general','office-hours'].includes(a.id)?'':details('Archive',tiny('archive','Confirm archive',hid('id',a.id)))))+'</div>').join(''),'channels'):''
  const addTea=isAdmin?details('Add a tea',form('addtea',names()+field('Origin and tasting notes','<textarea name="story" maxlength="500" rows="3"></textarea>')+button('Stock the cupboard','primary'),'stack'),'addtea'):''
  return '<div class="manage"><section class="panel"><h1>'+'Host a meeting'+'</h1>'+host+'</section><aside class="panel">'+cupboard+membersUI+channelsUI+addTea+directory()+'</aside></div>'
 }
 function journal(){
  const entries=arr(s.recaps).map(r=>{
   const target='recap-'+r.id
   const link=q('/recaps','recap='+uri(r.id))+'#'+e(target)
   const heading='<h2><small>'+time(r.at)+' · '+e(r.author)+'</small>'+e(r.title)+'</h2>'
   const text='<div class="text recap-text">'+recapText(r.body)+'</div><a class="link" href="'+link+'">Link to this recap</a>'
   return details(heading,text,target,r.id===s.openRecap)
  }).join('')
  return '<section class="journal"><p class="kicker">From the long table</p><h1>Meeting recaps</h1>'+(!u?details('Member sign in',login,'sign-in'):'')+'<div class="recap-list">'+(entries||'<div class="panel quiet">'+mark+'<h2>An open journal</h2><p>Published recaps will be collected here.</p></div>')+'</div></section>'
 }
 const tables='<div class="layout"><aside class="rail" aria-label="Browse tables">'+directory()+'</aside><details class="mobile-rail"><summary>'+'Browse tables'+'</summary>'+directory().replace('id="past"','id="past-mobile"')+'</details>'+(room||'<div class="panel" id="sign-in">'+login+(!login?'Choose a table to join.':'')+'</div>')+sidebar+'</div>'
 const bottom='<footer class="base"><a href="https://hundredschools.org/">'+'The Hundred Schools'+' '+outbound+'</a>'+plain+'<a href="/participation.md">'+'Participation guide · curl'+'</a><a href="#top">'+'Back to top'+' ↑</a></footer>'
 const title=(s.page==='recaps'?'Meeting recaps':s.page==='manage'?'Host':m?roomName(m):'Welcome')+' · '+'The Tea House'
 return '<!doctype html><html lang="en" id="top" class="'+(s.plain?'plain':'illustrated')+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#101a20"><meta name="robots" content="noindex,nofollow"><title>'+title+'</title><link rel="stylesheet" href="/style.css?v=7">'+(s.plain?'':'<script defer src="/app.js?v=7"></script>')+'</head><body data-older="'+(s.more?'1':'0')+'">'+top+'<main id="main" class="wrap">'+note+cards+welcome+artist+(s.page==='manage'?manage():s.page==='recaps'?journal():tables)+'</main><div class="wrap">'+bottom+'</div>'+(s.plain?'':'<dialog id="photo"><form method="dialog"><button aria-label="'+'Close'+'">×</button></form><img alt=""><a download>'+'Original'+'</a></dialog><div hidden class="toast" role="status"></div>')+'</body></html>'
}

