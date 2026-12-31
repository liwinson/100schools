import {T,$,TAU,data,readGLB,createView,drag,dialogBasics,clamp,approach,orbit,setIcon,oval,zoomKey} from './common.mjs'

// Angles on the actual GLB. A complete turn restores both the picture and the seam.
const step=['bridge','moon','ferry','windows']
const scenes=[
  ['On the bridge','One red umbrella crosses the river. The ferryman turns up his lamp.'],
  ['The borrowed moon','Three swallows keep the moon company. Eight more fly inside the lamp.'],
  ['Last crossing','The oar lifts. For one breath, two moons float on the water.'],
  ['The long way home','A light in the pines. Someone has kept a bowl of tea warm.']]
const angle=u=>-TAU*(u-.5),wrap=x=>x-TAU*Math.round(x/TAU)
const ports=[...document.querySelectorAll('.port')]
const canvas=$('stage3')
const painting=[.511,.688,.889,.295]
let marks=[.511,.688,.889,.361],view,root,handles={},silk,halo,lamp
let yaw=angle(marks[0]),target=yaw,tilt=.115,vGoal=tilt,zGoal=1,zoom=1
let dock=-1,shut=false,fold=0,running=false,spin=0,hot=true,warm=1
let quiet=matchMedia('(prefers-reduced-motion:reduce)').matches
let moving=false,frame=0,stopped=false,last=0,swing=0,impulse=0
const center=new T.Vector3(0,.196,0)
const state=document.documentElement.dataset
function wake(){
  if(!frame&&!stopped&&view&&root&&!document.hidden&&!document.querySelector('dialog[open]'))frame=requestAnimationFrame(paint)
}
function select(i){
  if(dock===i)return
  dock=i;state.view=step[i]
  $('marker').textContent=$('counter').textContent='0'+(i+1)
  ;[$('verse').textContent,$('line').textContent]=scenes[i]
  ports.forEach((btn,n)=>btn.setAttribute('aria-pressed',String(i===n)))
  if(stopped)$('still').src=data.stops[i]
}
function near(x){
  return marks.map((u,i)=>[i,Math.abs(wrap(x-angle(u)))]).sort((a,b)=>a[1]-b[1])[0][0]
}
function play(b){
  running=b;setIcon('spin',b)
  const label=b?'Pause turn':'Play a turn'
  $('spin').title=label;$('spin').setAttribute('aria-label',label)
  $('spin').querySelector('path').setAttribute('d',b?'M8 5v14m8-14v14':'M8 5l11 7-11 7Z')
  if(b)target=yaw
  wake()
}
function jump(i){
  play(false);select(i)
  target=yaw+wrap(angle(marks[i])-yaw)
  vGoal=.095;zGoal=1;impulse=.53*Math.sign(target-yaw)
  wake()
}
function brighten(b){
  hot=b;setIcon('light',b);state.lit=String(b)
  $('light').querySelector('span').textContent=b?'Put out light':'Light lantern';wake()
}
function lower(b){
  shut=b;setIcon('fold',b);state.fold=String(b)
  $('fold').querySelector('span').textContent=b?'Raise handle':'Fold handle'
  impulse=b?.75:-.75;wake()
}
function reduce(b){
  quiet=b;setIcon('quiet',b)
  $('quiet').textContent=b?'Allow motion':'Reduce motion'
  if(b)play(false);wake()
}
function fallback(){
  if(stopped)return
  stopped=true
  frame&&cancelAnimationFrame(frame)
  canvas.hidden=true;$('flat').hidden=false
  $('still').src=data.stops[dock]
  for(const id of ['fold','light','quiet','zoom','aura'])$(id).hidden=true
  $('instruction').textContent='Still views · 3D unavailable'
  document.querySelector('.story .buttons').textContent='Still views · Choose a scene below'
  state.ready='still'
}
function paint(now){
  frame=0
  if(stopped||document.hidden||view.renderer.getContext().isContextLost()||document.querySelector('dialog[open]'))return
  if(!moving&&last&&now-last<30){wake();return}
  const dt=last?clamp((now-last)/1000,.002,.08):1/30;last=now
  if(running){yaw-=.32*dt;target=yaw;select(near(yaw))}
  const chase=(a,b,k=10)=>quiet||Math.abs(a-b)<.00025?b:approach(a,b,dt,k)
  if(!moving)yaw=chase(yaw,target,7.8)
  tilt=chase(tilt,vGoal)
  zoom=chase(zoom,zGoal)
  warm=chase(warm,+hot,6.4);fold=chase(fold,+shut,6.3)
  if(quiet){impulse=swing=0}
  else{
    impulse+=(-55*swing-5*impulse)*dt
    swing=clamp(swing+impulse*dt,-.152,.152)
    if(Math.abs(swing)+Math.abs(impulse)<.0003)swing=impulse=0
    spin+=dt*warm*.237
  }
  root.rotation.y=yaw
  handles.bail.rotation.x=(8+64*fold)*Math.PI/180
  handles.tasselL.rotation.x=swing
  handles.tasselR.rotation.x=-.91*swing
  handles.flight.rotation.y=spin
  silk.emissiveIntensity=warm*.96
  halo.emissiveIntensity=warm*1.37
  lamp.intensity=.0044*warm
  $('aura').style.opacity=String(warm)
  center.y=.197-.04*fold-.036*(zoom-1)
  const reserved=$('instruction').offsetWidth>0?.045:0
  center.y-=reserved*.53
  orbit(view.camera,center,.297,.427-.065*fold,0,tilt,zoom,1.04+reserved*1.36)
  view.render()
  state.ready='webgl'
  if(running||moving||(!quiet&&hot)||yaw!==target||tilt!==vGoal||zoom!==zGoal||fold!==+shut||warm!==+hot||swing!==0)wake()
  else last=0
}
const vset=x=>vGoal=clamp(x,-.72,1.24)
function resize(){if(!stopped&&view){view.fit();wake()}}
function magnify(ratio){zGoal=zoomKey(zGoal,ratio,.73,2.55);wake()}
function reset(){jump(0);brighten(true);lower(false);vGoal=.115}
function mapTap(i){$('handscroll').close();jump(i)}
dialogBasics()
for(const d of document.querySelectorAll('dialog'))d.addEventListener('close',()=>{last=0;wake()})
document.addEventListener('visibilitychange',()=>{last=0;wake()})
$('art').src=data.paint
$('art').onclick=e=>{
  const {x,width}=$('art').getBoundingClientRect()
  const u=(e.clientX-x)/width
  const i=painting.map((m,i)=>[i,Math.abs(m-u)]).sort((a,b)=>a[1]-b[1])[0][0]
  mapTap(i)
}
ports.forEach((btn,i)=>{
  btn.onclick=()=>jump(i)
  const option=document.createElement('button')
  option.className='subbtn';option.textContent=btn.textContent
  option.onclick=()=>mapTap(i)
  $('choose').appendChild(option)
})
$('spin').onclick=()=>play(!running)
$('more').onclick=()=>magnify(1.19)
$('less').onclick=()=>magnify(1/1.19)
$('reset').onclick=reset
$('light').onclick=()=>brighten(!hot)
$('fold').onclick=()=>lower(!shut)
$('quiet').onclick=()=>reduce(!quiet)
drag(canvas,{
  start(){play(false);moving=true;target=yaw;vGoal=tilt},
  move(dx,dy){
    const unit=4.6/Math.max(210,Math.min(canvas.clientHeight,canvas.clientWidth))
    target=yaw+=dx*unit
    vset(tilt+dy*unit*.58)
    tilt=vGoal;select(near(target))
    impulse=clamp(impulse+.036*dx,-.9,.9);wake()
  },end(){moving=false;wake()},zoom:magnify
})
window.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||document.querySelector('dialog[open]'))return
  const k=e.key.toLowerCase()
  if(/^[1-4]$/.test(k)){jump(Number(k)-1);return}
  if(stopped)return
  switch(k){
    case 'l':if(!e.repeat)brighten(!hot);break
    case 'h':if(!e.repeat)lower(!shut);break
    case 'r':reset();break
    case '+':case '=':magnify(1.15);break
    case '-':magnify(1/1.15);break
    case 'arrowup':vset(vGoal+.124);break
    case 'arrowdown':vset(vGoal-.124);break
    case 'arrowright':case 'arrowleft':
      play(false);target+=(k==='arrowright'?1:-1)*.22;select(near(target));break
    default:return
  }
  e.preventDefault();wake()
})
async function open(){
  select(0);reduce(quiet);brighten(true);lower(false);impulse=0
  try{
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()})
    view=createView(canvas,'ferry')
    root=(await readGLB(data.model)).scene.children[0]
    view.scene.add(root)
    root.traverse(o=>{
      if(o.userData.part)handles[o.userData.part]=o
      if(o.material?.name==='Silk')silk=o.material
      if(o.material?.name==='Halo')halo=o.material
      if(o.material?.map)o.material.map.anisotropy=Math.min(8,view.renderer.capabilities.getMaxAnisotropy())
    })
    marks=step.map(k=>root.userData.stops[k])
    lamp=new T.PointLight(0xffa453,.005,.24,2)
    lamp.position.set(0,.268,0);view.scene.add(lamp)
    const pad=oval('#030c12',.81,.4);pad.position.y=-.001;pad.scale.set(.31,.31,1)
    view.scene.add(pad)
    $('instruction').textContent='Drag to turn & tilt'
    new ResizeObserver(resize).observe($('stage'))
    resize()
    if(__TEST__)window.probe=()=>({yaw,target,spin,fold,warm,tilt,zoom,dock,running,quiet,triangles:view.renderer.info.render.triangles,calls:view.renderer.info.render.calls,parts:Object.keys(handles),frame})
  }catch(error){console.warn('Still plates in use.',error);fallback()}
}
open()
