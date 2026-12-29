export const client=String.raw`(function enhance(){
 'use strict'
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
   note.textContent='Private sign-in. Enter your matching passcode. This browser remembers your link for 90 days, even after sign-out. Use a personal device.'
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
  const invite=row=>one('h3',row).textContent+'\n'+one('.pair span',row).textContent+'\n'+one('.pair strong',row).textContent+'\n'+'Full passcode for curl or plain text'+' · '+one('code',row).textContent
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
    try{await navigator.clipboard.writeText(invite(row));say('One invitation copied.')}
    catch{say('Select and copy this invitation manually.')}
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
 const root=document.documentElement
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
  if(root.classList.contains('chat-full')){
   openPanel(a)
   return
  }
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
  link.href=el.href;link.textContent='Download original'
  focusImage.alt=image.alt
  focusImage.src=el.dataset.image
  dialog.showModal()
  try{await focusImage.decode()}catch{
   if(seq!==view)return
   if(el.hasAttribute('data-heic')){
    try{
     link.textContent='Preparing preview…'
     const {preview}=await import('/preview.js')
     const result=await fetch(el.href)
     if(!result.ok)throw Error()
     const blob=await result.blob()
     const thumb=await preview(new File([blob],'image.heic',{type:blob.type||'image/heic'}))
     if(seq!==view)return
     if(!(thumb instanceof Blob))throw Error()
     temporary=URL.createObjectURL(thumb)
     focusImage.src=temporary;await focusImage.decode()
     link.textContent='Download original'
     return
    }catch{}
   }
   if(seq===view)link.textContent='No preview here. Download original.'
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
 jump.textContent='New ↓'
 jump.addEventListener('click',()=>{
  if(older){location.assign(one('#bottom').previousElementSibling.href);return}
  follow=true;bottom();jump.hidden=true
 })
 one('.refresh').prepend(jump)
 stream.addEventListener('scroll',()=>{if(nearBottom()&&!older)jump.hidden=true},{passive:true})
 // Keep the live table and all form controls mounted in both views.
 const layout=table.closest('.layout'),screenButton=one('#fullscreen'),viewport=window.visualViewport
 const wide=window.matchMedia('(min-width:896px)')
 let pageY=0,nativeScreen=false,panel
 for(const side of all('.rail,.shelf',layout)){
  const button=document.createElement('button')
  button.type='button'
  button.textContent=side.getAttribute('aria-label')
  button.setAttribute('aria-haspopup','dialog')
  button.setAttribute('aria-expanded','false')
  button.onclick=()=>openPanel(button,side)
  if(side.matches('.rail'))one('.quicktools').prepend(button)
  else one('.quicktools').append(button)
 }
 function openPanel(link,section=document.getElementById(link.dataset.open)){
  if(panel)return
  const place=document.createComment('shelf'),wasOpen=section.open
  const drawer=document.createElement('dialog'),close=document.createElement('button')
  panel=drawer
  drawer.className='drawer shelf'
  drawer.setAttribute('aria-label',link.textContent)
  close.type='button';close.className='tiny';close.textContent='Close'
  close.onclick=()=>drawer.close()
  section.replaceWith(place)
  if(section.matches('details'))section.open=true
  link.setAttribute('aria-expanded','true')
  drawer.append(close,section)
  document.body.append(drawer)
  drawer.onclose=()=>{
   if(section.matches('details'))section.open=wasOpen
   link.setAttribute('aria-expanded','false')
   place.replaceWith(section)
   drawer.remove()
   panel=null
   if(wide.matches&&root.classList.contains('chat-full'))screenButton.focus({preventScroll:true})
  }
  drawer.showModal()
 }
 wide.addEventListener?.('change',()=>{
  if(wide.matches&&panel?.open&&!dialog.open)panel.close()
 })
 dialog.addEventListener('close',()=>{if(wide.matches&&panel?.open)panel.close()})
 function fitScreen(){
  if(!root.classList.contains('chat-full')||!viewport||viewport.scale!==1)return
  layout.style.setProperty('--view-top',viewport.offsetTop+'px')
  layout.style.setProperty('--view-height',viewport.height+'px')
 }
 function changeView(expand){
  if(root.classList.contains('chat-full')===expand)return
  // Width changes rewrap the history. Anchor to a message, not a pixel in the list.
  const top=()=>stream.getBoundingClientRect().top
  const edge=top()
  const anchor=!follow&&Array.from(stream.children).find(el=>el.getBoundingClientRect().bottom>edge)
  const offset=anchor&&edge-anchor.getBoundingClientRect().top
  if(expand)pageY=window.scrollY
  else if(panel?.open)panel.close()
  root.classList.toggle('chat-full',expand)
  screenButton.textContent=expand?'Exit full screen':'Full screen'
  if(expand)fitScreen()
  else{
   layout.style.removeProperty('--view-top')
   layout.style.removeProperty('--view-height')
   window.scrollTo(0,pageY)
  }
  if(follow)bottom()
  else if(anchor){
   const box=anchor.getBoundingClientRect()
   stream.scrollTop+=box.top-top()+Math.min(offset,box.height-1)
  }
  screenButton.focus({preventScroll:true})
 }
 async function leaveScreen(){
  if(document.fullscreenElement===root){
   try{await document.exitFullscreen()}catch{}
  }
  changeView(false)
 }
 screenButton.hidden=false
 screenButton.onclick=async()=>{
  if(root.classList.contains('chat-full'))return leaveScreen()
  changeView(true)
  // Keep the photo dialog, shelf and status notifications in the fullscreen tree.
  if(document.fullscreenEnabled){
   try{await root.requestFullscreen()}catch{} // The in-page view also works on iPhone.
  }
 }
 document.addEventListener('fullscreenchange',()=>{
  if(document.fullscreenElement===root){
   nativeScreen=true
   if(!root.classList.contains('chat-full'))leaveScreen()
  }else if(nativeScreen&&!document.fullscreenElement){
   nativeScreen=false
   changeView(false)
  }
 })
 document.addEventListener('keydown',ev=>{
  if(ev.key==='Escape'&&!ev.isComposing&&!ev.defaultPrevented&&root.classList.contains('chat-full')&&!one('dialog[open]')&&(!document.fullscreenElement||document.fullscreenElement===root)){
   ev.preventDefault()
   leaveScreen()
  }
 })
 viewport?.addEventListener('resize',fitScreen)
 viewport?.addEventListener('scroll',fitScreen)
 if(window.ResizeObserver)new ResizeObserver(()=>{if(follow)bottom()}).observe(stream)
 let ping,attempt=0,busy=false,again=false,revoked=false
 // A host's native close/extend submission already navigates to the updated table.
 let hosting=false
 one('#hosting')?.addEventListener('submit',()=>{
  hosting=true
  setTimeout(()=>{hosting=false},10000)
 })
 async function sync(){
  if(hosting)return
  if(busy){again=true;return}
  busy=true
  try{
   const r=await fetch(location.pathname+location.search,{cache:'no-store',headers:{Accept:'text/html'}})
   if(revoked)return
   if([401,403,404].includes(r.status)){exit();return}
   if(!r.ok)throw Error('refresh')
   const doc=new DOMParser().parseFromString(await r.text(),'text/html')
   if(revoked||hosting)return
   const fresh=one('#table',doc)
   if(!fresh||fresh.dataset.id!==id||fresh.dataset.user!==table.dataset.user||Boolean(one('#sign-in',doc))!==Boolean(one('#sign-in'))){exit();return}
   setEnd(Number(fresh.dataset.end))
   if(fresh.dataset.phase!==table.dataset.phase||!!one('.compose',doc)!==!!composer){
    if(!field?.value&&!files?.files.length&&!one('#recap textarea')?.value){location.reload();return}
    table.dataset.phase=fresh.dataset.phase
    say('Meeting status changed. Refresh when your draft is safe.')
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
  }catch{say('Could not refresh. Use the circular arrow to retry.')}
  finally{busy=false;if(again&&!revoked){again=false;later()}}
 }
 function later(){clearTimeout(ping);ping=setTimeout(sync,260)}
 let socket,reconnect,stopped=false
 function exit(){
  revoked=true;stopped=true
  socket?.close()
  document.body.replaceChildren()
  location.replace('/')
 }
 function connect(){
  if(!('WebSocket' in window)||stopped||revoked||!navigator.onLine||socket?.readyState<2||table.dataset.phase==='closed')return
  const protocol=location.protocol==='https:'?'wss:':'ws:'
  if(!attempt)online.textContent='Connecting…'
  const ws=socket=new WebSocket(protocol+'//'+location.host+'/m/'+encodeURIComponent(id)+'/ws')
  ws.onopen=()=>{
   online.textContent='Connected'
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
   online.textContent='Reconnecting'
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
   online.textContent='Checking periodically'
   later()
  }
 }
 setInterval(checkConnection,20000)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!stopped&&!revoked&&table.dataset.phase!=='closed'){connect();later()}})
 if(!composer)return
 field.addEventListener('keydown',ev=>{if((ev.ctrlKey||ev.metaKey)&&ev.key==='Enter'&&!ev.isComposing){ev.preventDefault();composer.requestSubmit()}})
 const status=one('#upload-info'),send=one('button[type=submit]',composer)
 function error(fs){
  if(fs.length>5)return 'Choose at most five files.'
  if(fs.some(x=>x.size>8000000))return 'Each file must fit within 8 MB.'
  if(fs.reduce((n,x)=>n+x.size,0)>24000000)return 'Choose at most 24 MB in total.'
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
  status.textContent='Sending…'
  xhr.upload.onprogress=event=>{if(event.lengthComputable&&files.files.length)status.textContent='Sending '+Math.floor(100*event.loaded/event.total)+'%'}
  xhr.onloadend=()=>{
   send.disabled=false;field.readOnly=false;files.disabled=false
   let data
   try{data=JSON.parse(xhr.responseText)}catch{}
   if(xhr.status>=200&&xhr.status<300&&data?.ok){
    composer.reset();chooseReply('');one('#attach').open=false;status.textContent=''
    if(older){location.assign(one('#bottom').previousElementSibling.href);return}
    follow=true;bottom();sync()
   }else status.textContent=data?.error||'Delivery uncertain. Check the conversation before retrying.'
  }
  xhr.send(payload)
 })
})();`
