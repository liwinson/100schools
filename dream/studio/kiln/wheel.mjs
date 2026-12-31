
import {T,$,data,local,createView,dialogBasics,drag,clamp,oval,approach,setIcon,orbit,zoomKey} from './common.mjs'
import {preset,forms,turn,crossSection,paints,glazes,qualities,fields,string,recipe,recover,pack} from './turn.mjs'

import {postOffice} from './postcard.mjs'
import {serviceRecipe,tableCheck} from './guest.mjs'
const C=$('pot'),A=$('chart'),SVG=A.namespaceURI,order=Object.keys(fields)
const paper=Object.fromEntries(paints.map(k=>[k,local(data.paper[k])]))
const uri=k=>'data:image/jpeg;base64,'+data.paper[k]
const textures={},images={},controls={},holders={},choices={},undo=[],redo=[]
const V=T.Vector3,state=document.documentElement.dataset
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const book=window.kilnBook
let r=book?.recipe?recipe(book.recipe):book?preset('Cup'):preset(),model,file,tagTimer,frame=0,last=0,view,clay,cut,plinth,shade,lines,emblem,ground
let orbitA=0,orbitY=.215,goalA=orbitA,goalY=orbitY,scale=1,goalScale=1
let run=false,section=false,base=false,wire=false,flat=false,grip=null,edit=null,selected=null
let chartScale=1,saveCount=0,fileTicket=0,loaded=0
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const number=(n,k)=>n.toLocaleString('en-US',{maximumFractionDigits:k})
const titles={Moon:'Moon jar',Plum:'Plum vase',Reed:'Carafe',Cup:'Tea cup',Vase:'Bud vase',Bowl:'Bowl'}
function hint(s){
  clearTimeout(tagTimer);$('tag').textContent=s
  if(s)tagTimer=setTimeout(()=>{$('tag').textContent=''},3200)
}
function note(s){
  $('problem').textContent=s;$('trouble').showModal()
}
function schedule(){
  if(!frame&&!document.hidden&&!document.querySelector('dialog[open]'))frame=requestAnimationFrame(frameDraw)
}
const node=(el,attrs,p)=>{
  const a=document.createElementNS(SVG,el)
  for(const k of Object.keys(attrs))a.setAttribute(k,attrs[k])
  p.append(a);return a
}
function push(a){
  if(!a||equal(a,r))return
  undo.push(a);if(undo.length>30)undo.shift();redo.splice(0);historyButtons()
}
function historyButtons(){$('undo').disabled=!undo.length;$('redo').disabled=!redo.length}
function travel(direction){
  endControl()
  const [src,dst]=direction?[redo,undo]:[undo,redo];if(!src.length)return
  dst.push(r);r=src.pop();historyButtons();redraw()
}
function choose(next){
  endControl()
  const a=r;r=recipe(next);push(a);redraw()
}
function change(thing,value){choose({...r,[thing]:value})}
function dimensions(m){
  const [x,y,z]=m.max
  return [2*Math.max(x,z),y]
}
function face(m,scale,x=160,y=233){
  const pts=m.rows.slice(0,m.end+1)
  const pt=(p,d)=>(x+d*p.x*scale)+','+(y-p.y*scale)
  return 'M'+pts.map(p=>pt(p,1)).join('L')+'L'+pts.reverse().map(p=>pt(p,-1)).join('L')+'Z'
}
function profile(){
  const {rows}=model
  chartScale=Math.min(1.124,202./r.height,120/Math.max(...rows.map(v=>v.x)))
  const s=chartScale
  $('fill').setAttribute('d',face(model,s))
  const path=[1,-1].map(d=>'M'+rows.map(v=>(160+s*v.x*d)+','+(233-s*v.y)).join('L')+'Z').join(' ')
  $('sectionOutline').setAttribute('d',path)
  for(const k of order){
    const x=k==='height'?160:160+s*r[k]/2
    const y=233-s*level(k)
    const g=holders[k]
    g.setAttribute('transform',`translate(${x} ${y})`)
    g.firstChild.setAttribute('x2',160-x)
    g.classList.toggle('on',selected===k)
  }
}
function level(k){
  const t={neck:.882,rim:1,shoulder:.665,belly:.338,foot:0}[k]
  return k==='height'?r.height:k==='foot'?2:7.15+(r.height-model.thick*.5-7.15)*t
}
function showControl(k){
  selected=k
  for(const name of order){
    controls[name].parentElement.classList.toggle('on',name===k)
    holders[name].classList.toggle('on',name===k)
  }
}
function chartPoint(e){
  return new DOMPoint(e.clientX,e.clientY).matrixTransform(A.getScreenCTM().inverse())
}
function pickPoint(e){
  if(grip||e.button>0)return
  const p=chartPoint(e)
  let dist=19,k=null
  for(const f of order){
    const dx=p.x-160-(f==='height'?0:r[f]*chartScale/2)
    const d=Math.hypot(dx,p.y-233+level(f)*chartScale)
    if(d<dist){k=f;dist=d}
  }
  if(!k)return
  endControl();showControl(k);edit=r
  grip={k,p,origin:r[k],id:e.pointerId,sourceScale:chartScale}
  A.setPointerCapture(e.pointerId);e.preventDefault()
}
function pull(e){
  if(!grip||grip.id!==e.pointerId)return
  const {k,p,origin}=grip,q=chartPoint(e)
  const n=k==='height'?(p.y-q.y):2*(q.x-p.x)
  const x=clamp(Math.round(origin+n/grip.sourceScale),...fields[k])
  if(x!==r[k]){r={...r,[k]:x};redraw()}
}
function endControl(){
  if(edit){push(edit);edit=null}
  if(grip){grip=null;profile()}
  showControl(null)
}
function switched(mode){
  document.body.dataset.focus=mode
  for(const k of ['Form','Art','Send'])setIcon('go'+k,mode===k)
}
function setup(){
  for(const mode of ['Form','Art','Send'])$('go'+mode).onclick=()=>switched(mode)
  switched('Form')
  for(const k of order){
    const [lo,hi]=fields[k]
    const label=document.createElement('label')
    label.htmlFor=k
    label.innerHTML=`<span>${k[0].toUpperCase()+k.slice(1)}</span><input id="${k}" type="range" min="${lo}" max="${hi}" step="1"><output aria-hidden="true" id="o-${k}" for="${k}"></output>`
    $('inputs').append(label)
    const el=controls[k]=$(k)
    el.oninput=()=>{
      if(!edit)edit=r
      showControl(k);r={...r,[k]:el.valueAsNumber};redraw()
    }
    el.onchange=el.onblur=endControl
    el.onfocus=()=>showControl(k)
    const h=holders[k]=node('g',{'data-dim':k},$('handles'))
    node('line',{class:'edge',x1:0,y1:0,y2:0},h)
    node('circle',{class:'handle',r:6.8},h)
  }
  A.onpointerdown=pickPoint;A.onpointermove=pull
  A.onpointerup=A.onpointercancel=A.onlostpointercapture=e=>{if(e.pointerId===grip?.id)endControl()}
  window.addEventListener('blur',endControl)
  function button(group,k,title,action,contents){
    const b=document.createElement('button');b.title=title;b.setAttribute('aria-label',title);b.onclick=action;b.id=group+'-'+k
    b.innerHTML=contents;$(group).append(b);return b
  }
  for(const k of Object.keys(forms)){
    const v=crossSection(preset(k)),s=Math.min(88/v.r.height,43/Math.max(...v.rows.map(p=>p.x)))
    const b=button('presets',k,titles[k],()=>{choose(preset(k));reset()},`<svg viewBox="0 0 100 104" aria-hidden="true"><path d="${face(v,s,50,97)}"/></svg><span></span>`)
    b.children[1].textContent=k==='Reed'?'Reed':k
  }
  for(const k of paints){
    const el=button('panels',k,k,()=>change('paint',k),'<span class="paint"></span><span>'+k+'</span>')
    el.firstChild.style.backgroundImage='url("'+uri(k)+'")'
  }
  for(const [k,g] of Object.entries(glazes)){
    const el=button('glazes',k,k,()=>change('glaze',k),'<span></span>')
    el.firstChild.style.backgroundColor=g.hex
  }
  for(const i of [0,6,8,10])button('lobes',i,i?i+' lobes':'Smooth',()=>change('lobes',i),String(i||'Off'))
  for(const k of Object.keys(qualities))button('quality',k,k,()=>change('quality',k),k)
  for(const [group,key]of Object.entries({panels:'paint',glazes:'glaze',lobes:'lobes',quality:'quality'})){
    choices[key]=[...$(group).children]
  }
  $('chance').onclick=()=>{
    const any=xs=>xs[Math.floor(Math.random()*xs.length)]
    const v=preset(any(Object.keys(forms)))
    for(const k of order)v[k]=clamp(Math.round(v[k]*(.81+.38*Math.random())),...fields[k])
    v.paint=any(paints);v.glaze=any(Object.keys(glazes));v.lobes=any([0,0,0,6,8,10])
    v.quality=r.quality
    choose(v);reset()
  }
  $('undo').onclick=()=>travel(false);$('redo').onclick=()=>travel(true)
  $('setting').onclick=()=>{
    if(tableCheck(model)){
      choose(serviceRecipe(r));reset()
      hint('A teacup in your colours. Undo to go back.')
    }else if(book&&!flat){
      book.cup=recipe(r);book.go('Kiln','seat')
    }else hint(book?'Pouring tea needs WebGL 2. You can still save your cup.':'Save either file. Open Kiln.html and choose My cup.')
  }
  $('glb').onclick=()=>save('glb');$('recipe').onclick=()=>save('json')
  postOffice(postView,next=>{choose(next);reset();hint('Recipe opened')})
  $('file').onchange=e=>{receive(e.target.files?.[0]);e.target.value=''}
  for(const ev of ['dragover','dragenter','dragleave','drop']){
    document.addEventListener(ev,e=>{
      if(!Array.from(e.dataTransfer?.types||[]).includes('Files')&&ev!=='dragleave')return
      e.preventDefault()
      $('paperHint').hidden=ev==='dragleave'||ev==='drop'
      if(ev==='drop')receive(e.dataTransfer?.files?.[0])
    })
  }
  $('run').onclick=()=>{if(base||section)reset();spinning(!run)}
  $('wire').onclick=()=>{wire=!wire;applyMode()}
  $('base').onclick=()=>{
    const b=!base;reset()
    if(b){base=true;goalY=-Math.PI*.495;goalScale=1;applyMode()}
  }
  $('section').onclick=()=>{
    const yes=!section;reset()
    if(yes){section=true;goalY=.065;goalA=0;applyMode()}
  }
  $('in').onclick=()=>zoom(1.26);$('out').onclick=()=>zoom(1/1.26);$('reset').onclick=reset
  drag(C,{move:rotate,zoom})
  window.addEventListener('keydown',e=>{
    if(e.altKey||document.querySelector('dialog[open]'))return
    if(e.ctrlKey||e.metaKey){
      if(e.key.toLowerCase()==='z'){e.preventDefault();travel(e.shiftKey)}
      return
    }
    if(e.target.tagName==='INPUT')return
    const f={ArrowLeft:()=>rotate(31,0),ArrowRight:()=>rotate(-31,0),ArrowUp:()=>rotate(0,24),ArrowDown:()=>rotate(0,-24),
             '+':()=>zoom(1.15),'=':()=>zoom(1.15),'-':()=>zoom(1/1.15),r:reset}[e.key]
    if(f&&!flat){e.preventDefault();f()}
  })
  window.addEventListener('resize',resize)
  new ResizeObserver(resize).observe($('stage'))
  document.addEventListener('visibilitychange',()=>{last=0;schedule()})
  for(const d of document.querySelectorAll('dialog'))d.addEventListener('close',schedule)
  dialogBasics();historyButtons()
  if(book){
    // Keep the invitation next to the vessel. It stays here on all three phone tabs.
    document.body.classList.add('bound')
    const slip=document.createElement('div'),hint=document.querySelector('.eyeline')
    slip.className='passage'
    hint.before(slip);slip.append(hint,$('setting'))
    $('setting').className='mainbtn'
    $('setting').querySelector('svg').outerHTML='<svg viewBox="0 0 26 25" aria-hidden="true"><path d="M3 9h20c-1 7-4 10-10 10S4 16 3 9ZM8 22h10M10 6c3-3-2-3 1-5M15 6c3-3-2-3 1-5"/></svg>'
    $('glb').className='subbtn'
    if(book.start==='gift')requestAnimationFrame(()=>$('open').click())
  }
}
function refreshForm(){
  profile()
  for(const k of order){
    const el=controls[k];el.value=r[k];$('o-'+k).textContent=r[k]
    el.style.setProperty('--p',((r[k]-el.min)/(el.max-el.min)*100)+'%')
    el.setAttribute('aria-valuetext',r[k]+' millimetres')
  }
  for(const [k,arr]of Object.entries(choices)){
    for(const b of arr)setIcon(b.id,b.id.split('-')[1]===String(r[k]))
  }
  for(const k of Object.keys(forms))setIcon('presets-'+k,equal(r,preset(k)))
  $('ribs').textContent=r.lobes?r.lobes+' lobes':'Smooth'
  $('motif').textContent=r.paint
  $('glazeName').textContent=r.glaze
  $('budget').textContent=number(model.index.length/3,0)+' triangles'
  const why=tableCheck(model)
  $('atTea').textContent=why?'Keep this palette for Old Null’s table.':book&&!flat?'Serve tea in your own cup.':book?'The table needs WebGL 2 for your cup.':'Save either file for Old Null’s table.'
  $('setting').lastChild.textContent=why?'Fit a cup':book&&!flat?'Take to tea':'Cup fits'
  $('setting').title=why||(book?'Bring this cup to Old Null’s table':'Bring this cup to Kiln.html')
  $('setting').dataset.fits=String(!why)
  if(book){
    $('setting').hidden=flat
    $('atTea').textContent=flat?'Take to tea needs WebGL 2.':why?'Fit a cup keeps your colours and changes the shape.':''
    $('atTea').parentElement.hidden=!$('atTea').textContent
  }
  $('weight').textContent=number(file.length/1000,0)+' kB  ·  1 draw  ·  '+r.height+' mm tall'
}
function save(ext){
  const isModel=ext==='glb'
  const a=document.createElement('a')
  const src=new Blob([isModel?file:string(r)],{type:isModel?'model/gltf-binary':'application/json'})
  a.href=URL.createObjectURL(src)
  a.download='Dream-'+r.paint+'-'+r.glaze+'-'+r.height+'mm.'+ext
  document.body.append(a);a.click();a.remove();saveCount++
  setTimeout(()=>URL.revokeObjectURL(a.href),60000)
  hint(isModel?'Your model includes the recipe.':'Recipe ready. Reopen it here any time.')
}
async function receive(f){
  if(!f)return
  const ticket=++fileTicket
  hint('')
  try{
    if(f.size>4194304)throw Error('Use a wheel postcard up to 4 MB or a model smaller than 1 MB.')
    const content=await f.arrayBuffer()
    if(ticket!==fileTicket)return
    const next=recover(new Uint8Array(content))
    choose(next);reset();loaded++;hint('Recipe opened')
  }catch(e){if(ticket===fileTicket)note(e.message)}
}
// Draw the glaze with the exact arrays supplied to GLB export. A depth-clipped
// preview can display the fired cross section. It is never added to the file.
function makeCut(){
  const arr=[]
  for(const side of [-1,1]){
    const pts=model.rows.map(p=>new T.Vector2(side*(p.x+p.gain*Math.cos(r.lobes*Math.PI/2))*.001,p.y*.001))
    const tri=T.ShapeUtils.triangulateShape(pts,[])
    for(const indices of tri)for(const j of indices)arr.push(pts[j].x,pts[j].y,0)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(arr,3))
  return g
}
function glazing(){
  if(!clay||flat)return
  const g=new T.BufferGeometry()
  for(const k of ['position','normal','uv'])g.setAttribute(k,new T.BufferAttribute(model[k],k==='uv'?2:3))
  g.setIndex(new T.BufferAttribute(model.index,1))
  clay.geometry.dispose();clay.geometry=g
  clay.material.color.fromArray(model.pal.base)
  clay.material.map=textures[r.paint]
  clay.material.roughness=model.pal.rough
  clay.material.needsUpdate=true
  cut.geometry.dispose();cut.geometry=makeCut()
  lines.geometry=g
  const [w,h]=dimensions(model)
  shade.scale.set(r.foot*.00181,r.foot*.00181,1);shade.position.y=.00013
  ground.scale.set(w*1.39,w*1.39,1);ground.position.y=-.00004
  plinth.visible=true
  const wheelSize=Math.max(w*1.167,r.height*.00058)
  plinth.scale.set(wheelSize,.64*wheelSize,wheelSize)
  applyMode()
}
function redraw(){
  // A later edit supersedes a file still being read. Clear an older success
  // message before a different form appears.
  fileTicket++;hint('')
  if(book)book.recipe=recipe(r)
  model=turn(r);file=pack(model,paper[r.paint]);refreshForm()
  if(!flat)glazing()
  schedule()
}
function flatDraw(){
  const c=$('plan'),d=c.getContext('2d')
  if(!d||!model)return
  const [w,h]=[c.width,c.height];d.clearRect(0,0,w,h)
  const [x,y]=dimensions(model),s=.82*Math.min(w/x,h/y)*.001,u=w/2,v=(h+r.height*s)*.49
  const rows=model.rows
  const body=new Path2D(face(model,s,u,v))
  d.save();d.clip(body);d.fillStyle=model.pal.hex;d.fillRect(0,0,w,h)
  const picture=images[r.paint]
  d.globalCompositeOperation='multiply'
  if(picture?.naturalWidth)for(let i=model.start;i<model.end;i++){
    const a=rows[i],b=rows[i+1],rr=(a.x+b.x)*.5*s
    const src=(348-343*b.t)*.75,t=(b.t-a.t)*343*.75
    d.drawImage(picture,picture.naturalWidth*.25,src,picture.naturalWidth*.5,t,u-rr-2,v-s*b.y,2*rr+4,s*(b.y-a.y)+1)
  }
  d.globalCompositeOperation='source-over'
  const g=d.createLinearGradient(u-.5*x*1000*s,v,u+.5*x*1000*s,v)
  for(const [a,b]of [[0,'#3c2517a6'],[.22,'#fff6dd55'],[.65,'#ebf6f200'],[1,'#21161599']])g.addColorStop(a,b)
  d.fillStyle=g;d.fillRect(0,0,w,h);d.restore()
  if(wire){d.strokeStyle='#10100f';d.stroke(body)}
}
function applyMode(){
  for(const [k,value]of Object.entries({base,section,wire,run}))setIcon(k,value)
  $('modeHint').textContent=flat?'':section?'Cross section':base?'Maker’s mark':wire?'Mesh':run?'Slow turn':''
  if(!view||flat)return
  lines.visible=wire
  cut.visible=section
  view.renderer.localClippingEnabled=section
  view.renderer.clippingPlanes=section?[new T.Plane(new V(0,0,-1),.000008)]:[]
  schedule()
}
function zoom(k){goalScale=zoomKey(goalScale,k,.65,3.45);schedule()}
function spinning(v){
  run=v
  $('run').firstChild.firstChild.setAttribute('href',run?'#pause':'#play')
  $('run').title=run?'Stop turning':'Turn the wheel'
  $('run').setAttribute('aria-label',$('run').title)
  applyMode()
}
function rotate(dx,dy){
  if(run)spinning(false)
  if(base){base=false;goalScale=scale;applyMode()}
  goalA-=dx*.0085;goalY=clamp(goalY+dy*.007,-1.557,1.557);schedule()
}
function reset(){
  section=base=wire=false;goalScale=1;goalY=.215
  const w=T.MathUtils.euclideanModulo(orbitA+Math.PI,Math.PI*2)-Math.PI
  orbitA=w;goalA=0;spinning(false);applyMode()
}
function resize(){
  if(!model)return
  const h=$('stage').clientHeight,w=$('stage').clientWidth
  if(w<1||h<1)return
  if(view&&!flat)view.fit(w,h)
  else{
    const c=$('plan');c.width=w*1.5;c.height=h*1.5
  }
  schedule()
}
function frameDraw(time){
  frame=0
  if(!model)return
  if(flat){flatDraw();return}
  if(!view||view.renderer.getContext().isContextLost())return
  const dt=Math.min(.055,(time-last)*.001);last=time
  let need=false
  function ease(x,y){
    if(Math.abs(x-y)<.00021||reduce)return y
    need=true;return approach(x,y,dt,12.5)
  }
  if(run)goalA=orbitA=orbitA+dt*.385
  orbitA=ease(orbitA,goalA);orbitY=ease(orbitY,goalY);scale=ease(scale,goalScale)
  const [w,h]=dimensions(model),sa=Math.abs(Math.sin(orbitY)),ca=Math.abs(Math.cos(orbitY))
  const height=Math.max(h*ca+w*sa*.88,w*.36)
  const under=orbitY<-.18||section||base
  plinth.visible=shade.visible=ground.visible=!under
  const y=base?0:h*.453
  const distance=base?Math.max(r.foot/1000,w*.735):w
  // The wheel stand stays on y=0 while the camera moves around it.
  orbit(view.camera,new V(0,y,0),base?distance:w*1.12,base?distance:height,orbitA,orbitY,base?scale*.85:scale,1.197)
  view.render()
  if(run||need)schedule()
}
function postView(){
  const print=document.createElement('canvas'),d=print.getContext('2d')
  print.width=print.height=1080
  if(view&&!flat&&!view.renderer.getContext().isContextLost()){
    // Compose at a repeatable lens independently of wire, cut, zoom or spin.
    const hidden=[cut,lines,plinth,shade,ground],visible=hidden.map(o=>o.visible)
    const planes=view.renderer.clippingPlanes
    try{
      hidden.forEach((o,i)=>o.visible=i>=2)
      view.renderer.clippingPlanes=[]
      view.fit(1080,1080,1)
      const [w,h]=dimensions(model),pitch=.185
      orbit(view.camera,new V(0,h*.465,0),w*1.22,h+w*.155,0,pitch,1,1.135)
      view.render();d.drawImage(C,0,0)
    }finally{
      hidden.forEach((o,i)=>o.visible=visible[i])
      view.renderer.clippingPlanes=planes
      resize()
      frameDraw(performance.now())
    }
  }else{
    const a=$('plan')
    const wire0=wire,orig=[a.width,a.height]
    try{a.width=a.height=1080;wire=false;flatDraw();d.drawImage(a,0,0)}
    finally{wire=wire0;[a.width,a.height]=orig;flatDraw()}
  }
  return {r,model,flat,view:print}
}
function stand(){
  const group=new T.Group()
  const mat=(color,roughness,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness})
  const wood=mat(0x482318,.58,.045),dark=mat(0x41261f,.36),gold=mat(0xb48644,.26,.68)
  for(const [radius,thick,y,m] of [[.49,.056,-.041,dark],[.5,.018,-.015,gold],[.502,.014,-.007,wood],[.486,.004,-.072,gold],[.435,.021,-.082,dark]]){
    const o=new T.Mesh(new T.CylinderGeometry(radius,radius,thick,120),m)
    o.position.y=y;group.add(o)
  }
  for(const radius of [.455,.447,.393,.29,.21]){
    const ring=new T.Mesh(new T.TorusGeometry(radius,.0018,5,144),gold)
    ring.rotation.x=-Math.PI/2;ring.position.y=-.00035;group.add(ring)
  }
  return group
}
function fallback(){
  if(flat)return
  flat=true;run=false;state.ready='still';refreshForm()
  C.hidden=true;$('plan').hidden=false;$('dragHint').textContent='Flat study · Both files still export'
  $('modeHint').textContent=''
  resize()
}
async function open(){
  setup();redraw()
  if(__TEST__)window.probe=()=>({r,run,section,wire,base,orbitA,orbitY,scale,saveCount,loaded,
    triangles:model.index.length/3,undo:undo.length,redo:redo.length,flat,draws:view?.renderer.info.render.calls})
  for(const k of paints){
    const img=images[k]=new Image();img.src=uri(k)
  }
  await Promise.all(Object.values(images).map(i=>i.decode()))
  try{
    C.addEventListener('webglcontextlost',fallback)
    view=createView(C,'day')
    for(const k of paints){
      const t=textures[k]=new T.Texture(images[k])
      t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
      t.wrapS=t.wrapT=T.ClampToEdgeWrapping;t.needsUpdate=true
    }
    const mat=new T.MeshStandardMaterial({color:0xffffff,metalness:0})
    clay=new T.Mesh(new T.BufferGeometry(),mat)
    lines=new T.Mesh(clay.geometry,new T.MeshBasicMaterial({wireframe:true,color:0x163637,opacity:.67,transparent:true,depthWrite:false}))
    cut=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({color:0xb56b42,side:T.DoubleSide}))
    plinth=stand();shade=oval('#170a09',.84,.43);ground=oval('#0d0b08',.31,.2)
    view.scene.add(plinth,clay,cut,lines,shade,ground)
    glazing();reset();resize();frameDraw(performance.now());state.ready='webgl'
  }catch(e){console.warn('Showing the flat profile.',e.message);fallback()}
}
open().catch(e=>note(e.message))
