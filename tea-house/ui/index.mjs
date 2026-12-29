import {hall} from './hall.mjs'
export {css} from './style.mjs'
export {client} from './client.mjs'

const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])
const uri=v=>encodeURIComponent(v)
const arr=v=>Array.isArray(v)?v:[]
const url=v=>/^\/(?![\/\\])/.test(v)||/^https:\/\/tea\.hundredschools\.org\//.test(v)?esc(v):'#'
const mark='<svg class="mark" width="40" height="40" viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" aria-hidden="true"><path d="M5 21Q19 26 35 21C34 39 6 39 5 21ZM35 23Q45 18 38 27L33 29M13 37Q20 39 28 37"/><path class="curl" d="M12 18C4 11 23 13 17 5M22 18C15 13 34 11 27 5"/></svg>'
const paths={send:'M3 3l18 9-18 9 3-9zM6 12h15',clip:'M19 12l-8 8C3 26-2 16 5 10l7-7c6-5 12 2 7 7l-8 8a2.5 2.5 0 0 1-4-3L16 6',reply:'M10 5l-7 6 7 6v-4c6 0 9 1 11 6 0-8-4-10-11-10z',lock:'M5 11h14v10H5zM8 11V8a4 4 0 0 1 8 0v3',arr:'M4 12h16m-7-7 7 7-7 7',gallery:'M3 4h18v16H3zM3 17l6-6 5 5 3-3 4 4M17 8h.01',reset:'M3 6v6h6M3 12a9 9 0 1 1 2 6',people:'M12 9a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM2 21c0-9 13-9 13 0M16 5c6 0 6 8 0 8M17 16q5 0 5 5',clock:'M12 6v6l4 2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z',book:'M12 21Q8 17 2 19V5q6-2 10 2 4-4 10-2v14q-6-2-10 2V7',down:'M12 2v13m-6-6 6 6 6-6M4 16v5h16v-5'}
const icon=k=>'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
const hid=(k,v)=>'<input type="hidden" name="'+k+'" value="'+esc(v)+'">'
const button=(title,cls='')=>'<button type="submit" class="'+cls+'">'+title+'</button>'
const size=n=>n>999999?(n/1e6).toFixed(2)+' MB':Math.ceil(n/1000)+' KB'
const bodyText=v=>String(v||'').split(/(https?:\/\/[^\s<>"']+)/igu).map((x,i)=>i%2?'<a href="'+esc(x)+'" rel="noreferrer nofollow noopener" target="_blank">'+esc(x)+'</a>':esc(x)).join('')
const time=(v,l,compact=false)=>{if(v==null||!Number.isFinite(+v))return '';const x=new Date(+v).toISOString(),t=new Date(+v-25200000).toISOString();return '<time datetime="'+x+'" title="'+x+'">'+(compact?'':t.slice(0,10)+' · ')+t.slice(11,16)+'</time>'}
const field=(l,h)=>'<label class="field">'+l+h+'</label>'
const textinput=(name,options='')=>'<input name="'+name+'" '+options+'>'
const details=(title,body,id='',open=false)=>'<details '+(id?'id="'+id+'"':'')+(open?' open':'')+'><summary>'+title+'</summary>'+body+'</details>'
const opt=(id,label,selected=false)=>'<option value="'+esc(id)+'"'+(selected?' selected':'')+'>'+esc(label)+'</option>'
export function render(s){
 const zh=s.lang==='lzh',l=(a,b)=>zh?b:a,e=esc,u=s.user,isAdmin=u?.role==='admin',editor=isAdmin||u?.role==='steward'
 const m=s.meeting, members=arr(s.members),rooms=arr(s.meetings),channels=arr(s.channels),files=arr(s.files),lines=arr(s.messages)
 const meet=id=>'/m/'+uri(id), back=s.page==='home'?'/':s.page==='manage'?'/manage':s.page==='recaps'?'/recaps':m?meet(m.id):'/'
 const q=(p,more='',lang=s.lang,plain=s.plain)=>p+'?lang='+(lang==='lzh'?'lzh':'en')+(plain?'&amp;plain=1':'')+more
 const href=(p,label,cls='',fragment='')=>'<a class="'+cls+'" href="'+q(p)+fragment+'">'+label+'</a>'
 const roomName=a=>e((zh&&a.zh)||a.title||a.name),id=m?.id||''
 const form=(act,content,cls='',extra='')=>'<form method="post" action="/action" class="'+cls+'" data-action="'+act+'" '+extra+'>'+hid('action',act)+hid('csrf',s.csrf)+hid('lang',zh?'lzh':'en')+hid('plain',s.plain?'1':'0')+hid('meeting',id)+hid('back',back)+content+'</form>'
 const tiny=(act,label,data='',cls='tiny')=>form(act,data+button(label,cls),'inline')
 const phase=r=>({live:l('Live','正集'),open:l('Open','可入'),upcoming:l('Scheduled','將集'),grace:l('Closing','將散'),closed:l('Ended','已散')})[r.phase]||''
 const scope=r=>({public:l('Public','公開'),members:l('Members','館友'),restricted:l('By invitation','受邀者')})[r.scope]||''
 const login=u?'':form('login',field(l('Your passcode','入館之符'),'<input type="password" name="code" required autocomplete="current-password" maxlength="512" placeholder="'+l('Enter passcode','請輸入')+'">')+button(l('Sign in','入館'),'primary'),'login')
 const logo=href('/',mark+'<span class="seal" lang="zh-Hant">茶館</span><span class="wordmark">'+l('The Tea House','百家茶館')+'</span>','brand')
 const altLang='<a href="'+q(back,'',zh?'en':'lzh')+'" lang="'+(zh?'en':'lzh')+'" hreflang="'+(zh?'en':'lzh')+'">'+l('文言','English')+'</a>'
 const plain='<a href="'+q(back,'',s.lang,!s.plain)+'">'+(s.plain?l('Illustrated','圖本'):l('Plain text','文字版'))+'</a>'
 const auth=u?'<span class="who">'+e(u.name)+'</span>'+tiny('logout',l('Sign out','辭去')):'<a class="signin" href="#sign-in">'+l('Sign in','入館')+'</a>'
 const top='<a class="skip" href="#main">'+l('Skip to content','徑入正文')+'</a><header class="mast"><div class="wrap mastin">'+logo+'<nav aria-label="'+l('Tea House','茶館')+'">'+href('/',l('Tables','諸席'),m&&s.page!=='recaps'&&s.page!=='manage'?'current':'')+href('/recaps',l('Recaps','會記'),s.page==='recaps'?'current':'')+(u?href('/manage',l('Host','設席'),s.page==='manage'?'current':''):'')+'</nav><div class="tools">'+altLang+plain+auth+'</div></div></header>'
 const note=s.notice||s.secret?'<div class="notice" role="status">'+e(s.notice)+(s.secret?'<p>'+l('Copy and store this passcode privately. It is shown only once.','請鈔此符而密藏之，惟此一見。')+'</p><code class="secret">'+e(s.secret)+'</code>':'')+'</div>':''
 const cards=isAdmin&&arr(s.cards).length?'<section class="panel" id="welcome-cards"><h1>'+l('Private invitations','入館之符')+'</h1><p>'+l('Save this list before leaving. It appears once. Each guest needs their own private link and password. Send only their invitation.','此單惟見一次，去前請密藏。私送各人之址與符，勿以全單示人。')+'</p><button hidden type="button" id="save-seats" class="primary">'+l('Save invitation list','存此單')+'</button>'+arr(s.cards).map(({name,code})=>{
  const split=code.lastIndexOf('!')+1
  const url='https://tea.hundredschools.org/#seat='+code.slice(split)
  return '<article class="invite"><h3>'+e(name)+'</h3><div class="pair"><span>'+e(url)+'</span><br><strong>'+e(code.slice(0,split))+'</strong></div><button type="button" hidden class="tiny copy-invite">'+l('Copy this invitation','鈔此邀書')+'</button>'+details(l('Full passcode for curl or plain text','命令列與文字版全符'),'<code class="secret">'+e(code)+'</code>')+'</article>'
 }).join('')+'</section>':''
 const moon=l('Look behind the counter','試窺櫃後')
 const scene=s.plain?'':'<div class="scene"><figure>'+hall+'</figure><button type="button" hidden aria-label="'+moon+'" title="'+moon+'" aria-pressed="false" id="cat-button"></button><div id="purr" role="status" hidden>'+l('A sleepy visitor. Shh…','小客方眠，勿驚之。')+'</div></div>'
 const sign='<div id="hall-notice">'+(s.closedHall?'<div class="sign">'+icon('lock')+l('Private meeting in progress. The patio is open.','堂中有密會，庭前可坐。')+'</div>':'')+'</div>'
 const welcome=s.page==='home'?'<section class="welcome"><div class="intro"><a href="https://hundredschools.org/" class="kicker">'+l('The Hundred Schools','百家')+' ↗</a><h1>'+l('Tea is ready.','茶已備矣。')+'</h1><p>'+l('Pour a cup and sit wherever you like.','茶水自取，請隨意坐。')+'</p>'+sign+'<div class="row"><a href="#cupboard" class="primary button" data-open="cupboard">'+mark+'<span id="intro-cup">'+(s.cup?roomName(s.cup):l('Choose tea','擇茶'))+'</span></a><a href="#table" class="link">'+l('Take a seat','就席')+' '+icon('arr')+'</a></div></div>'+scene+'</section>':sign
 const nick=tea=>roomName(arr(s.teas).find(a=>a.name===tea||a.id===tea)||{name:tea})
 const cupboard='<aside class="cup" aria-label="'+l('Tea','茶')+'">'+details(mark+(s.cup?roomName(s.cup):l('Tea cupboard','茶櫃')),'<div class="tea-in"><p>'+l('Help yourself. Your choice will appear beside your next message.','請自取。發言之時，所擇之茶見於名側。')+'</p>'+arr(s.teas).map(a=>form('tea',hid('tea',a.id)+'<div><strong>'+roomName(a)+'</strong><small>'+e(a.story)+'</small>'+(a.celsius&&a.seconds?'<small>'+e(a.celsius)+' °C · '+e(a.seconds)+l(' sec',' 秒')+'</small>':'')+'</div>'+button(s.cup?.id===a.id?l('Refill','續茶'):l('Pour','斟茶'),'tiny'),'pour')).join('')+(s.cup?tiny('tea',l('Return cup','還盞'),hid('tea','')):'')+'</div>','cupboard')+'</aside>'
 function invites(ids=[]){
  return '<fieldset><legend>'+l('Invite members','邀館友')+'</legend>'+members.filter(a=>a.active&&a.id!==u.id).map(a=>'<label class="check"><input type="checkbox" name="invites" value="'+e(a.id)+'" '+(ids.includes(a.id)?'checked':'')+'>'+e(a.name)+'</label>').join('')+'</fieldset>'
 }
 const access=arr(s.attendance),canHost=m&&u&&m.canManage
 const directory=()=>{
  let groups=channels.map(a=>[roomName(a),rooms.filter(r=>r.channel===a.id)]);groups.push([l('Other tables','別席'),rooms.filter(r=>!channels.some(a=>a.id===r.channel))])
  const item=r=>href(meet(r.id),'<span>'+(r.scope==='restricted'?icon('lock'):'')+roomName(r)+'</span><small>'+(r.phase==='live'||r.phase==='open'?'<i></i>':'')+(r.id==='hall'&&s.closedHall?l('Reserved','閉席'):phase(r))+(r.start&&r.phase!=='open'?' · '+time(r.start,l):'')+'</small>',id===r.id?'room active':'room')
  const past=rooms.filter(x=>x.phase==='closed')
  return '<div class="directory"><h2>'+l('Tables','諸席')+'</h2>'+groups.map(([name,list])=>{const live=list.filter(r=>r.phase!=='closed');return live.length?'<div class="group"><h3>'+name+'</h3>'+live.map(item).join('')+'</div>':''}).join('')+(past.length?details(icon('clock')+l('Past meetings','舊會'),past.map(item).join(''),'past',m?.phase==='closed'):'')+(u?href('/manage',l('＋ Start a meeting','＋ 設席'),'add'):'')+'</div>'
 }
 const fileTitle=f=>(f.figure!=null?l('Fig. ','圖 ')+e(f.figure)+' · ':'')+e(f.name)
 function file(f,project=false){
  const raw=url(f.url),img=/^image\/(jpeg|png|gif|webp|avif|heic|heif)$/i.test(f.mime),heic=/hei[cf]/i.test(f.mime)||/\.hei[cf]$/i.test(f.name),pic=f.preview?url(f.preview):raw
  const desc=e(f.caption||f.name),preview=s.plain?'':(img||f.preview)?'<a class="thumb" href="'+raw+'" data-image="'+pic+'" '+(heic?'data-heic':'')+' target="_blank" rel="noopener"><img loading="lazy" decoding="async" src="'+pic+'" alt="'+desc+'">'+(heic?'<span>'+l('View HEIC photo','覽 HEIC 圖')+'</span>':'')+'</a>':project&&/^video\/(?:mp4|webm|ogg)$/.test(f.mime)?'<video controls playsinline preload="metadata" src="'+raw+'"></video>':project&&/^audio\//.test(f.mime)?'<audio controls preload="metadata" src="'+raw+'"></audio>':''
  const controls=canPost&&!project?tiny('present',l('Present','映示'),hid('fileId',f.id)):''
  return '<figure class="file">'+preview+'<figcaption><a href="'+raw+'" download>'+icon('down')+fileTitle(f)+'</a><span>'+size(f.size)+'</span>'+controls+'</figcaption>'+(f.caption?'<small>'+e(f.caption)+'</small>':'')+'</figure>'
 }
 const reserved=id==='hall'&&s.closedHall,archived=m&&channels.some(a=>a.id===m.channel&&a.archived)
 const canPost=u&&m&&!reserved&&!archived&&['live','open','grace'].includes(m.phase)
 const fileList=files.map(f=>file(f)).join('')
 const line=x=>{
  const reply=x.reply?lines.find(y=>y.id===x.reply):null
  const dest=x.reply?(reply?'#msg-'+Number(x.reply):q(meet(id),'&amp;before='+(Number(x.reply)+1))+'#msg-'+Number(x.reply)):''
  const ref=x.reply?'<a class="quoted" href="'+dest+'">'+icon('reply')+'#'+e(x.reply)+(reply?' · '+e(reply.name)+' '+e(String(reply.text||reply.files?.[0]?.name||'').slice(0,95)):'')+'</a>':''
  const edit=canPost&&x.user===u.id?details(l('Edit','修訂'),form('edit',hid('id',x.id)+field(l('Message','所言'),'<textarea required name="text" rows="3">'+e(x.text)+'</textarea>')+button(l('Save','存'),'tiny')),'edit-'+Number(x.id)):''
  const ans=canPost?'<a class="reply" href="'+q(meet(id),'&amp;reply='+Number(x.id))+'#write" data-reply="'+Number(x.id)+'">'+icon('reply')+l('Reply','答')+'</a>':''
  return '<article id="msg-'+Number(x.id)+'" class="message" data-id="'+Number(x.id)+'"><header><strong>'+e(x.name)+'</strong>'+(x.tea?'<span class="blend">'+nick(x.tea)+'</span>':'')+'<a href="#msg-'+Number(x.id)+'" class="stamp">#'+Number(x.id)+' · '+time(x.at,l,true)+'</a>'+(x.edited?'<small>'+l('edited','已修')+'</small>':'')+'</header>'+ref+(x.text?'<div class="text" dir="auto">'+bodyText(x.text)+'</div>':'')+arr(x.files).map(v=>file(v)).join('')+((ans||edit)?'<footer>'+ans+edit+'</footer>':'')+'</article>'
 }
 function transcript(){
  let previous=''
  const posts=lines.map(x=>{const t=new Date(+x.at-25200000).toISOString().slice(0,10),prefix=t===previous?'':'<div class="day">'+t+'</div>';previous=t;return prefix+line(x)}).join('')
  const older=s.before?'<a class="older" href="'+q(meet(id),'&amp;before='+Number(s.before))+'">'+l('Earlier messages','前言')+'</a>':''
  return '<div class="stream" id="stream" tabindex="0" aria-label="'+l('Conversation','席間所言')+'">'+older+(posts||'<div class="quiet">'+mark+'<h3>'+l('A quiet table','席間清靜')+'</h3><p>'+(!u?l('Sign in to begin the conversation.','入館方可發言。'):canPost?l('The first words are yours.','請先發一言。'):l('No messages here.','未有言。'))+'</p></div>')+(s.more?href(meet(id),l('Back to latest','至末'),'older','#write'):'')+'<span id="bottom"></span><span id="end"></span></div>'
 }
 function compose(){
  if(!u)return '<div id="sign-in"><p>'+l('Members can write here.','館友可於此發言。')+'</p>'+login+'</div>'
  if(!canPost)return '<div class="paused">'+(reserved?l('The hall is reserved. Please visit the patio.','堂中有密會，請往庭外。'):archived?l('This channel is archived.','此類已藏。'):m.phase==='upcoming'?l('This meeting has yet to begin.','未至開席之時。'):l('The meeting has ended.','此會已散。'))+'</div>'
  return form('message','<div class="replybar" '+(s.reply?'':'hidden')+'><span>'+l('Reply to','答')+' #<b id="to">'+e(s.reply||'')+'</b></span><a href="'+q(meet(id))+'#write" class="bare" id="clear-reply">'+l('Cancel','罷')+'</a></div>'+hid('reply',s.reply||'')+'<textarea name="text" id="write" maxlength="14000" rows="2" aria-label="'+l('Message','發言')+'" placeholder="'+(m.scope==='public'?l('Write a public message…','此言公諸眾人……'):l('Write to this table…','有言請陳……'))+'"></textarea><div class="postrow">'+details(icon('clip')+l('Attach','附檔'),'<div class="attach"><input type="file" name="file" multiple aria-label="'+l('Files','檔案')+'"><small>'+l('Up to 5 files · 8 MB each · 24 MB total','至多五檔，每檔八 MB，共二十四 MB')+'</small>'+field(l('Caption or image description','圖說'),textinput('caption','maxlength="800"'))+'</div>','attach')+button(l('Send','傳')+' '+icon('send'),'primary')+'</div><div id="upload-info" role="status"></div>','compose','enctype="multipart/form-data"')
 }
 function management(){
  const ms=canHost&&m.phase!=='open'&&m.phase!=='closed'?details(l('Hosting','會務'),form('extend',field(l('Minutes','延長幾分'),textinput('minutes','type="number" min="1" value="15"'))+button(l('Extend','延時'),'tiny'))+details(l('End meeting','散會'),tiny('close',l('Confirm end','定散')))+(m.scope==='restricted'?form('invite',invites(m.invites)+button(l('Update invitations','更定邀客'),'tiny')):''),'hosting'):''
  const writing=u&&(editor||m.canManage)
  const rec=writing||s.recap?.published?details(icon('book')+l('Meeting recap','會記'),(s.recap?'<p class="text">'+bodyText(s.recap.body)+'</p>':'')+(writing&&!s.recap?.published?form('recap',field(l('Private draft','草稿'),'<textarea name="body" rows="6" required>'+e(s.recap?.body)+'</textarea>')+button(l('Save draft','存稿'),'tiny')):'')+(isAdmin&&s.recap?(s.recap.published?tiny('unpublish',l('Withdraw','撤下')):details(l('Publish publicly','公刊'),'<p>'+l('Check the draft for private details before publishing.','刊前請審有無私事。')+'</p>'+form('publish',hid('revision',s.recap.revision)+field(l('Public title','公刊之題'),textinput('publicTitle','required maxlength="100" value="'+e(m.scope==='public'?m.title:'')+'"'))+button(l('Publish recap','刊會記'),'tiny')))):'') ,'recap'):''
  const dl=u?details(icon('down')+l('Export','存錄'),'<div class="downloads">'+['zip','md','jsonl'].map(t=>'<a download href="/api/v1/meetings/'+uri(id)+'/export/'+t+'">'+t.toUpperCase()+' '+icon('down')+'</a>').join('')+'</div>','downloads'):''
  return ms+rec+dl
 }
 const people=()=>'<div id="people">'+(!access.length?'<p>'+l('No one has checked in yet.','尚無人入席。')+'</p>':'')+access.map(a=>'<div class="person"><span>'+e(a.name)+'</span><small>'+({present:l('Here','在席'),observing:l('Observing','旁聽'),left:l('Left','已辭')})[a.state]+'</small></div>').join('')+'</div>'
 const att=u&&canPost?form('attendance','<div class="actions">'+[['present',l('Join','入席')],['observing',l('Observe','旁聽')],['left',l('Sign off','辭席')]].map(([k,x])=>'<button name="state" value="'+k+'" class="tiny">'+x+'</button>').join('')+'</div>'):''
 const projector=m?'<div id="projector">'+(s.projector?'<section><h3>'+l('On the screen','幕上')+'</h3>'+file(s.projector,true)+(canPost?tiny('present',l('Hide screen','收幕'),hid('fileId','')):'')+'</section>':'')+'</div>':''
 const room=m?'<section class="table" id="table" data-user="'+e(u?.id)+'" data-id="'+e(id)+'" data-phase="'+e(m.phase)+'" data-end="'+Number(m.phase==='upcoming'?m.start:m.phase==='live'?m.end:m.phase==='grace'?+m.end+300000:0)+'"><header class="tablehead"><div><p class="kicker">'+scope(m)+' · <span id="phase">'+phase(m)+'</span></p><h2>'+roomName(m)+'</h2><small>'+(m.start&&m.phase!=='open'?time(m.start,l)+' – '+time(m.end,l,true)+' · ':'')+l('Fort St. John','聖約翰堡')+' (UTC−7)</small></div><div class="refresh"><span id="online" role="status"></span><a href="'+q(back)+'#end" aria-label="'+l('Refresh','重覽')+'">'+(s.plain?l('Refresh','重覽'):icon('reset'))+'</a></div></header>'+projector+'<div class="quicktools"><a href="#roster" data-open="roster">'+icon('people')+l('Guests','座客')+'</a><a href="#gallery" data-open="gallery">'+icon('gallery')+l('Gallery','圖檔')+'</a><a href="#cupboard" data-open="cupboard">'+'<span id="small-cup">'+(s.cup?roomName(s.cup):l('Tea','茶'))+'</span></a></div>'+transcript()+compose()+'</section>':''
 const sidebar='<aside class="shelf">'+cupboard+(m?details(icon('people')+l('At the table','在席者'),people()+att,'roster',true)+details(icon('gallery')+l('Gallery & files','圖與檔')+' <span id="file-count">'+files.length+'</span>','<div id="gallery-list">'+(fileList||'<p>'+l('No files here yet.','尚無所附。')+'</p>')+'</div>','gallery')+management():'')+'</aside>'
 const artist=s.page==='home'?'':'<div class="keyline"></div>'
 function manage(){
  if(!u)return '<section id="sign-in" class="panel">'+login+'</section>'
  const names=()=>field(l('Name','名'),textinput('name','required maxlength="80"'))+field(l('Literary Chinese name','文言名'),textinput('zh','maxlength="80"'))
  const host=form('start',field(l('Meeting title','會題'),textinput('title','required maxlength="100"'))+field(l('Literary Chinese title (optional)','文言會題（可省）'),textinput('zh','maxlength="100"'))+field(l('Channel','所屬'),'<select name="channel">'+channels.filter(a=>!a.archived).map(a=>opt(a.id,(zh&&a.zh)||a.name)).join('')+'</select>')+field(l('Who may read this meeting?','何人可讀？'),'<select name="scope">'+opt('members',l('All members','館友皆可'))+opt('restricted',l('Invited members only','惟受邀者'))+opt('public',l('Everyone, including visitors','公諸眾人'))+'</select>')+details(l('Guests for an invitation-only meeting','若設私席，請擇所邀之客'),invites(),'invite-list')+field(l('Start time · Fort St. John (UTC−7)','開席之時 · 聖約翰堡 (UTC−7)'),textinput('start','type="datetime-local"')+'<small>'+l('Leave blank to start now.','不填則即席。')+'</small>')+field(l('Duration in minutes','時長（分）'),textinput('minutes','type="number" value="30" min="1" max="1440" required'))+button(l('Set the table','設席'),'primary'),'stack')
  const membersUI=isAdmin?details(l('Passcodes & members','入館之符與館友'),form('member',field(l('Display name','署名'),textinput('name','required maxlength="60"'))+field(l('Role','職'),'<select name="role">'+opt('member',l('Member','館友'))+opt('steward',l('Steward','司事'))+'</select>')+button(l('Create passcode','製符'),'primary'),'stack')+members.map(a=>'<div class="adminitem"><strong>'+e(a.name)+'</strong> <small>'+e(a.role)+(a.active?'':' · '+l('Inactive','撤'))+'</small>'+(a.id!==u.id?(a.active?details(l('Revoke access','撤其權'),tiny('revoke',l('Confirm revocation','定撤'),hid('id',a.id))):'')+details(l('Replace passcode','易符'),tiny('rotate',l('Issue replacement','製新符'),hid('id',a.id))):'')+'</div>').join(''),'members'):''
  const channelsUI=isAdmin?details(l('Channels','諸類'),form('channel',names()+button(l('Add channel','增類'),'primary'),'stack')+channels.map(a=>'<div class="adminitem"><strong>'+roomName(a)+'</strong>'+(a.archived?'<small>'+l('Archived','已藏')+'</small>'+tiny('archive',l('Restore','復之'),hid('id',a.id)):details(l('Rename','更名'),form('rename',hid('id',a.id)+field(l('Name','名'),textinput('name','required value="'+e(a.name)+'"'))+field(l('Literary Chinese name','文言名'),textinput('zh','value="'+e(a.zh)+'"'))+button(l('Save','存'),'tiny')))+(['general','office-hours'].includes(a.id)?'':details(l('Archive','藏之'),tiny('archive',l('Confirm archive','定藏'),hid('id',a.id)))))+'</div>').join(''),'channels'):''
  const addTea=isAdmin?details(l('Add a tea','添茶'),form('addtea',names()+field(l('Origin and tasting notes','所自來與品茗札記'),'<textarea name="story" maxlength="500" rows="3"></textarea>')+field(l('Notes in Literary Chinese','文言札記'),'<textarea name="storyZh" maxlength="500" rows="3"></textarea>')+button(l('Stock the cupboard','入櫃'),'primary'),'stack'),'addtea'):''
  return '<div class="manage"><section class="panel"><h1>'+l('Host a meeting','設席')+'</h1>'+host+'</section><aside class="panel">'+cupboard+membersUI+channelsUI+addTea+directory()+'</aside></div>'
 }
 function journal(){
  return '<section class="journal"><p class="kicker">'+l('From the long table','長席所記')+'</p><h1>'+l('Meeting recaps','會記')+'</h1>'+(!u?details(l('Member sign in','館友入館'),login,'sign-in'):'')+(arr(s.recaps).map(r=>'<article class="panel" id="recap-'+e(r.id)+'"><small>'+time(r.at,l)+' · '+e(r.author)+'</small><h2>'+e(r.title)+'</h2><div class="text">'+bodyText(r.body)+'</div><a class="link" href="#recap-'+e(r.id)+'">'+l('Link to this recap','此記之址')+'</a></article>').join('')||'<div class="panel quiet">'+mark+'<h2>'+l('An open journal','卷初啟')+'</h2><p>'+l('Approved recaps will be collected here.','會記既定，乃集於此。')+'</p></div>')+'</section>'
 }
 const tables='<div class="layout"><aside class="rail">'+directory()+'</aside><details class="mobile-rail"><summary>'+l('Browse tables','擇席')+'</summary>'+directory().replace('id="past"','id="past-mobile"')+'</details>'+(room||'<div class="panel" id="sign-in">'+login+(!login?l('Choose a table to join.','請擇席。'):'')+'</div>')+sidebar+'</div>'
 const bottom='<footer class="base"><a href="https://hundredschools.org/">百 · '+l('The Hundred Schools','百家')+' ↗</a><a href="/participation.md">'+l('Participation guide · curl','入館之法 · curl')+'</a><a href="#top">'+l('Back to top','返上')+' ↑</a></footer>'
 const title=(s.page==='recaps'?l('Meeting recaps','會記'):s.page==='manage'?l('Host','設席'):m?roomName(m):l('Welcome','延客'))+' · '+l('The Tea House','百家茶館')
 return '<!doctype html><html lang="'+(zh?'lzh':'en')+'" id="top" class="'+(s.plain?'plain':'illustrated')+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#102222"><meta name="robots" content="noindex,nofollow"><title>'+title+'</title><link rel="stylesheet" href="/style.css">'+(s.plain?'':'<script defer src="/app.js?v=3"></script>')+'</head><body data-older="'+(s.more?'1':'0')+'">'+top+'<main id="main" class="wrap">'+note+cards+welcome+artist+(s.page==='manage'?manage():s.page==='recaps'?journal():tables)+'</main><div class="wrap">'+bottom+'</div>'+(s.plain?'':'<dialog id="photo"><form method="dialog"><button aria-label="'+l('Close','閉')+'">×</button></form><img alt=""><a download>'+l('Original','原檔')+'</a></dialog><div hidden class="toast" role="status"></div>')+'</body></html>'
}

