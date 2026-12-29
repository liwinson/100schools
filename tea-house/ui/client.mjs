export const client=String.raw`(function enhance(){
 'use strict'
 const zh=document.documentElement.lang==='lzh',l=(a,b)=>zh?b:a
 const one=(q,root=document)=>root.querySelector(q)
 const all=(q,root=document)=>Array.from(root.querySelectorAll(q))
 const table=one('#table'),id=table?.dataset.id,stream=one('#stream')
 const toast=one('.toast')
 let timer
 function say(t){
  if(!toast)return
  toast.textContent=t;toast.hidden=false
  clearTimeout(timer);timer=setTimeout(()=>toast.hidden=true,6500)
 }
 function seatLink(){
  const pairing=/^#seat=([A-Za-z0-9_-]{22})$/.exec(location.hash)?.[1]
  const login=one('form.login')
  if(!pairing||!login)return
  let hidden=one('input[name=seat]',login)
  if(!hidden){
   hidden=document.createElement('input')
   hidden.type='hidden';hidden.name='seat';login.append(hidden)
   const note=document.createElement('p')
   note.textContent=l('Private sign-in. Enter your matching passcode. This browser remembers your link for 90 days, even after sign-out. Use a personal device.','私邀已至，請輸其符。此器雖辭館，猶記其址九十日，宜自用。')
   login.before(note)
  }
  hidden.value=pairing
  one('input[type=password]',login).focus({preventScroll:true})
  login.scrollIntoView({block:'center'})
 }
 window.addEventListener('hashchange',seatLink)
 seatLink()
 const sheet=one('#welcome-cards')
 if(sheet){
  const invite=row=>one('h3',row).textContent+'\n'+one('.pair span',row).textContent+'\n'+one('.pair strong',row).textContent+'\n'+l('Full passcode for curl or plain text','全符')+' · '+one('code',row).textContent
  const rows=all('article.invite',sheet)
  const save=one('#save-seats')
  save.hidden=false
  save.onclick=()=>{
   const url=URL.createObjectURL(new Blob([rows.map(invite).join('\n\n')+'\n'],{type:'text/plain;charset=utf-8'}))
   const a=document.createElement('a')
   a.href=url;a.download='Tea-House-private-invitations.txt';document.body.append(a);a.click();a.remove()
   setTimeout(()=>URL.revokeObjectURL(url),60000)
  }
  for(const row of rows){
   const button=one('.copy-invite',row)
   if(navigator.clipboard?.writeText)button.hidden=false
   button.onclick=async()=>{
    try{await navigator.clipboard.writeText(invite(row));say(l('One invitation copied.','已鈔一書。'))}
    catch{say(l('Select and copy this invitation manually.','請自鈔之。'))}
   }
  }
  window.addEventListener('pagehide',()=>sheet.remove())
  window.addEventListener('pageshow',ev=>{if(ev.persisted)location.replace('/manage')})
 }
 const cat=one('#cat-button')
 if(cat){
  cat.hidden=false
  cat.addEventListener('click',()=>{
   const show=one('.scene').classList.toggle('awake')
   cat.setAttribute('aria-pressed',String(show))
   one('#purr').hidden=!show
  })
 }
 function reveal(hash,move){
  const target=document.getElementById(hash.slice(1))
  if(!target)return
  if(target.matches('details'))target.open=true
  if(move){
   target.scrollIntoView({block:'nearest'})
   if(target.matches('details'))one('summary',target)?.focus({preventScroll:true})
  }
 }
 for(const a of all('[data-open]'))a.addEventListener('click',ev=>{
  ev.preventDefault()
  const hash=a.getAttribute('href')
  history.replaceState(null,'',hash);reveal(hash,true)
 })
 if(location.hash)reveal(location.hash,false)
 window.addEventListener('hashchange',()=>reveal(location.hash,false))
 if(!table)return
 const dialog=one('#photo')
 const focusImage=one('img',dialog)
 function failedImage(el){
  if(el.matches('[data-heic] img'))el.parentNode.classList.add('unavailable')
 }
 document.addEventListener('error',ev=>{if(ev.target.matches)failedImage(ev.target)},true)
 for(const im of all('[data-heic] img'))if(im.complete&&!im.naturalWidth)failedImage(im)
 let temporary,view=0
 function release(){
  if(temporary){URL.revokeObjectURL(temporary);temporary=null}
 }
 dialog.addEventListener('close',()=>{view++;release();focusImage.removeAttribute('src')})
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()})
 async function photo(el){
  const seq=++view
  release()
  const link=one('a',dialog),image=one('img',el)
  link.href=el.href;link.textContent=l('Download original','取原檔')
  focusImage.alt=image.alt
  focusImage.src=el.dataset.image
  dialog.showModal()
  try{await focusImage.decode()}catch{
   if(seq!==view)return
   if(el.hasAttribute('data-heic')){
    try{
     link.textContent=l('Preparing preview…','備覽中……')
     const {preview}=await import('/preview.js')
     const result=await fetch(el.href)
     if(!result.ok)throw Error()
     const blob=await result.blob()
     const thumb=await preview(new File([blob],'image.heic',{type:blob.type||'image/heic'}))
     if(seq!==view)return
     if(!(thumb instanceof Blob))throw Error()
     temporary=URL.createObjectURL(thumb)
     focusImage.src=temporary;await focusImage.decode()
     link.textContent=l('Download original','取原檔')
     return
    }catch{}
   }
   if(seq===view)link.textContent=l('No preview here. Download original.','未能預覽，請取原檔。')
  }
 }
 const composer=one('.compose'),field=one('#write')
 let files=one('input[name=file]',composer||document)
 let reply=one('input[name=reply]')
 function chooseReply(n){
  if(!reply)return
  reply.value=n
  one('.replybar').hidden=!n
  one('#to').textContent=n
  if(n)field.focus()
 }
 one('#clear-reply')?.addEventListener('click',ev=>{ev.preventDefault();chooseReply('')})
 document.addEventListener('click',ev=>{
  const a=ev.target.closest('a')
  if(!a||ev.button||ev.ctrlKey||ev.shiftKey||ev.metaKey||ev.altKey)return
  if(a.matches('[data-reply]')&&composer){
   ev.preventDefault()
   chooseReply(a.dataset.reply)
  }else if(a.classList.contains('thumb')&&dialog.showModal){
   ev.preventDefault()
   photo(a)
  }
 })
 let older=document.body.dataset.older==='1'
 const bottom=()=>{stream.scrollTop=stream.scrollHeight}
 const nearBottom=()=>stream.scrollTop+stream.clientHeight>=stream.scrollHeight-95
 let follow=!older&&!location.hash.startsWith('#msg-')
 if(follow)bottom()
 stream.addEventListener('scroll',()=>{follow=!older&&nearBottom()},{passive:true})
 stream.addEventListener('load',ev=>{if(follow&&ev.target.tagName==='IMG')bottom()},true)
 const online=one('#online')
 const jump=document.createElement('button')
 jump.type='button';jump.className='tiny';jump.hidden=true
 jump.textContent=l('New ↓','新言 ↓')
 jump.addEventListener('click',()=>{
  if(older){location.assign(one('#bottom').previousElementSibling.href);return}
  follow=true;bottom();jump.hidden=true
 })
 one('.refresh').prepend(jump)
 stream.addEventListener('scroll',()=>{if(nearBottom()&&!older)jump.hidden=true},{passive:true})
 let ping,attempt=0,busy=false,again=false,revoked=false
 async function sync(){
  if(busy){again=true;return}
  busy=true
  try{
   const r=await fetch(location.pathname+location.search,{cache:'no-store',headers:{Accept:'text/html'}})
   if(revoked)return
   if([401,403,404].includes(r.status)){exit();return}
   if(!r.ok)throw Error('refresh')
   const doc=new DOMParser().parseFromString(await r.text(),'text/html')
   if(revoked)return
   const fresh=one('#table',doc)
   if(!fresh||fresh.dataset.id!==id||fresh.dataset.user!==table.dataset.user||Boolean(one('#sign-in',doc))!==Boolean(one('#sign-in'))){exit();return}
   setEnd(Number(fresh.dataset.end))
   if(fresh.dataset.phase!==table.dataset.phase||!!one('.compose',doc)!==!!composer){
    if(!field?.value&&!files?.files.length&&!one('#recap textarea')?.value){location.reload();return}
    table.dataset.phase=fresh.dataset.phase
    say(l('Meeting status changed. Refresh when your draft is safe.','席況有變，請存稿後重覽。'))
   }
   function patch(selector){
    const from=one(selector,doc),to=one(selector)
    if(from&&to&&from.innerHTML!==to.innerHTML)to.replaceChildren(...Array.from(from.childNodes))
   }
   for(const sel of ['#hall-notice','.rail .directory','.mobile-rail .directory','#phase','#projector','#gallery-list','#file-count','#people','#table .tablehead small'])patch(sel)
   const edit=one('.message details[open]')
   if(older||edit){jump.hidden=false;return}
   const orig=stream.scrollTop,keep=follow
   const was=one('.message:last-of-type',stream)?.dataset.id
   patch('#stream')
   const last=one('.message:last-of-type',stream)?.dataset.id
   if(keep){bottom();jump.hidden=true}
   else{stream.scrollTop=orig;if(was!==last)jump.hidden=false}
  }catch{say(l('Could not refresh. Use the circular arrow to retry.','未能重覽，請按圓矢再試。'))}
  finally{busy=false;if(again&&!revoked){again=false;later()}}
 }
 function later(){clearTimeout(ping);ping=setTimeout(sync,260)}
 let socket,reconnect,stopped=false
 function exit(){
  revoked=true;stopped=true
  socket?.close()
  document.body.replaceChildren()
  location.replace('/?lang='+(zh?'lzh':'en'))
 }
 function connect(){
  if(!('WebSocket' in window)||stopped||revoked||!navigator.onLine||socket?.readyState<2||table.dataset.phase==='closed')return
  const protocol=location.protocol==='https:'?'wss:':'ws:'
  if(!attempt)online.textContent=l('Connecting…','接通中…')
  const ws=socket=new WebSocket(protocol+'//'+location.host+'/m/'+encodeURIComponent(id)+'/ws')
  ws.onopen=()=>{
   online.textContent=l('Connected','相通')
   if(attempt>0||performance.now()>3500)later()
   attempt=0
  }
  ws.onmessage=ev=>{
   if(ev.data==='revoked')exit()
   if(ev.data==='change')later()
  }
  ws.onclose=ev=>{
   if(stopped||revoked)return
   if(ev.code===1008||ev.code===4003){exit();return}
   online.textContent=l('Reconnecting','復接')
   attempt++
   clearTimeout(reconnect)
   reconnect=setTimeout(connect,Math.min(65000,1500*2**Math.min(6,attempt))+Math.random()*500)
  }
 }
 connect()
 window.addEventListener('online',()=>{connect();later()})
 window.addEventListener('pagehide',()=>{stopped=true;clearTimeout(reconnect);socket?.close()})
 window.addEventListener('pageshow',ev=>{if(ev.persisted)location.reload()})
 let phaseTimer
 function setEnd(end){
  clearTimeout(phaseTimer)
  if(Number.isFinite(end)&&end>Date.now()&&end-Date.now()<2147480000)phaseTimer=setTimeout(sync,end-Date.now()+900)
 }
 setEnd(Number(table.dataset.end))
 const checkConnection=()=>{
  if(stopped||revoked||document.hidden||!navigator.onLine||table.dataset.phase==='closed')return
  if(socket?.readyState!==1){
   online.textContent=l('Checking periodically','時時重覽')
   later()
  }
 }
 setInterval(checkConnection,20000)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!stopped&&!revoked&&table.dataset.phase!=='closed'){connect();later()}})
 if(!composer)return
 field.addEventListener('keydown',ev=>{if((ev.ctrlKey||ev.metaKey)&&ev.key==='Enter'&&!ev.isComposing){ev.preventDefault();composer.requestSubmit()}})
 const status=one('#upload-info'),send=one('button[type=submit]',composer)
 function error(fs){
  if(fs.length>5)return l('Choose at most five files.','檔案以五為限。')
  if(fs.some(x=>x.size>8000000))return l('Each file must fit within 8 MB.','每檔以八 MB 為限。')
  if(fs.reduce((n,x)=>n+x.size,0)>24000000)return l('Choose at most 24 MB in total.','共以二十四 MB 為限。')
  return ''
 }
 function inform(){status.textContent=error([...files.files])||[...files.files].map(f=>f.name).join(' · ')}
 function dropped(list){
  if(!list?.length||!window.DataTransfer)return false
  const every=[...files.files,...list]
  const msg=error(every)
  if(msg){say(msg);return false}
  try{
   const dt=new DataTransfer()
   for(const f of every)dt.items.add(f)
   files.files=dt.files;one('#attach').open=true;inform();return true
  }catch{return false}
 }
 composer.addEventListener('paste',ev=>{if(dropped(ev.clipboardData?.files))ev.preventDefault()})
 table.addEventListener('dragover',ev=>{if(ev.dataTransfer?.types.includes('Files')){ev.preventDefault();composer.classList.add('drop')}})
 table.addEventListener('dragleave',()=>composer.classList.remove('drop'))
 table.addEventListener('drop',ev=>{
  composer.classList.remove('drop')
  if(ev.dataTransfer.files.length){ev.preventDefault();dropped(ev.dataTransfer.files)}
 })
 files.addEventListener('change',inform)
 composer.addEventListener('submit',ev=>{
  if(!window.XMLHttpRequest)return
  ev.preventDefault()
  if(send.disabled)return
  if(!field.value.trim()&&!files.files.length){field.focus();return}
  const problem=error([...files.files])
  if(problem){say(problem);return}
  const payload=new FormData(composer)
  const xhr=new XMLHttpRequest()
  xhr.open('POST','/action')
  xhr.setRequestHeader('Accept','application/json')
  send.disabled=true
  field.readOnly=true;files.disabled=true
  status.textContent=l('Sending…','傳中……')
  xhr.upload.onprogress=event=>{if(event.lengthComputable&&files.files.length)status.textContent=l('Sending ','傳中 ')+Math.floor(100*event.loaded/event.total)+'%'}
  xhr.onloadend=()=>{
   send.disabled=false;field.readOnly=false;files.disabled=false
   let data
   try{data=JSON.parse(xhr.responseText)}catch{}
   if(xhr.status>=200&&xhr.status<300&&data?.ok){
    composer.reset();chooseReply('');one('#attach').open=false;status.textContent=''
    if(older){location.assign(one('#bottom').previousElementSibling.href);return}
    follow=true;bottom();sync()
   }else status.textContent=data?.error||l('Delivery uncertain. Check the conversation before retrying.','傳否未明，請先查閱。')
  }
  xhr.send(payload)
 })
})();`
