import {T,$,TAU,data,readGLB,createView,drag,dialogBasics,clamp,approach,orbit,oval,zoomKey} from './common.mjs'
const doc=document.documentElement,canvas=$('view'),pair=$('pairs')
const rows=data.editions,study=rows.length===8,nf=new Intl.NumberFormat('en-US')
const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches
const by=(s,ctx=document)=>[...ctx.querySelectorAll(s)]
const guides=[
 ['Take away five draws','Traveller and Relay have exactly the same triangles. Look at the light on the lid.',2,3,'Paint',0],
 ['How much survives?','Compare the reference and the smallest file in plain clay. Turn through the spouts.',0,3,'Clay',3],
 ['Find the mark','Under the pot, find a little sun, two peaks and a river. One version leaves the border off.',1,3,'Paint',1],
 ...(study?[
 ['Find the missing foot','The front looks convincing. From below, the red patch shows how far the rays go through the open foot.',6,7,'Depth',1],
 ['Separate the lid','One generator fused the lid to the pot. We could recover a working lid from the other.',5,7,'Paint',0],
 ['Start with one photograph','Both makers saw a single front view. Turn them together to see what they imagined at the back.',4,6,'Paint',0]
 ]:[])]
const mid=new T.Vector3(.016,.118,0)
const stops=[[0,9],[0,-30],[0,43],[76,14]]
const swatch=new T.MeshStandardMaterial({color:0xf9e4ba,side:T.DoubleSide,roughness:.53})
const lines=new T.MeshBasicMaterial({color:0xe4d9a9,wireframe:true})
let style='Paint',angle=0,zoom=1,yaw=0,elevation=9*Math.PI/180,wantLift=0,hoist=0,freeze=false
let view,tick=0,lastTime=0,busy=0,ready=false,failed=false,stamp=0
const stopsUI=by('#poses button'), stylesUI=by('#styles button')
$('count').textContent=study?'eight editions':'four editions'
$('vendors').hidden=!study
const cache=new Map()
function entry(i,tag){
 const fragment=$('plate').content.cloneNode(true)
 const get=k=>fragment.querySelector(k)
 const pane=get('.sample'), select=get('select')
 get('.tag').textContent=tag
 select.id='choice'+tag
 select.setAttribute('aria-label','Edition '+tag)
 const options=rows.map(row=>new Option(row.label))
 options.forEach(o=>select.add(o));select.selectedIndex=i
 const f={i,select,space:get('.space'),note:get('.note'),stats:get('.stats'),img:get('img'),role:get('.role'),pane}
 pair.append(fragment)
 select.onchange=()=>{f.i=select.selectedIndex;load()}
 return f
}
const panes=[entry(study?6:1,'A'),entry(study?7:3,'B')]
function info(){
 const map=style==='Depth'
 for(const a of panes){
    const x=rows[a.i]
    const plot=map?data.plots[x.label][angle]:x
    a.role.textContent=x.role
    a.select.selectedIndex=a.i
    a.note.textContent=x.note
    a.img.hidden=!map
    if(map){
      a.img.src=plot.src
      a.img.alt=x.label+' absolute difference from the master, '+plot.elevation+'° elevation'
    }
    const stats=[
       [nf.format(x.triangles),'Triangles'],[x.calls,'Draws'],
       [(x.bytes/1000).toFixed(0)+' kB','Model'],
       [(x.mips/1048576).toFixed(1)+' MiB','Texture'],
       [(plot.iou*100).toFixed(2)+'%',map?'Overlap':'Avg. overlap'],
       [plot.depth95.toFixed(1)+' mm',map?'Depth p95':'Avg. p95']]
    a.stats.replaceChildren(...stats.map(([v,k])=>{
       const n=document.createElement('div'),s=document.createElement('span')
       n.textContent=v;s.textContent=k;n.append(s);return n
    }))
 }
 const working=panes.filter(p=>rows[p.i].lift)
 $('lift').disabled=!working.length
 $('lift').setAttribute('aria-pressed',String(Boolean(wantLift)))
 $('lift').textContent=working.length?(wantLift?'Seat':'Lift')+' lid'+(working.length>1?'s':''):'Fixed lids'
 const label=working.length===1?'Only '+(working[0]===panes[0]?'A':'B')+' has a working lid.':'Try the underside.'
 const msg=failed?'3D is unavailable. Compare measured depth plates.':
   map?'Nearest surface against the master at '+(stops[angle][1]>0?'+':'')+stops[angle][1]+'°. Choose an angle below.':
   busy?'Opening the models…':('Drag either pot to move both. '+label)
 $('hint').textContent=msg
 $('legend').hidden=!map
 document.body.classList.toggle('depth',map)
 canvas.hidden=map
 for(const a of stopsUI)a.setAttribute('aria-pressed',String(+a.dataset.angle===angle))
 for(const a of stylesUI){a.disabled=failed&&a.dataset.style!=='Depth';a.setAttribute('aria-pressed',String(a.dataset.style===style))}
}
function shape(a){
 a.thing?.traverse(o=>{
   if(!o.isMesh)return
   o.material={Clay:swatch,Wire:lines,Paint:o.initial}[style]||o.initial
 })
}
function showMode(x){
 style=x
 if(style==='Depth'){
    if(angle<0||angle===3)angle=0
    wantLift=0;hoist=0
 }
 for(const a of panes)shape(a)
 info()
 if(style!=='Depth'&&panes.some(p=>p.loaded!==p.i))return load()
 if(style==='Depth')pose(angle)
 else wake()
}
function pose(i){
 angle=i
 const stop=stops[i];yaw=stop[0]*Math.PI/180;elevation=stop[1]*Math.PI/180;zoom=1
 info();wake()
}
function reset(){wantLift=0;pose(0)}
function newLid(){if($('lift').disabled||style==='Depth')return;wantLift=1-wantLift;info();wake()}
function wake(){
 if(view&&!failed&&!tick&&style!=='Depth'&&!busy&&panes.every(a=>a.thing)&&!document.hidden)tick=requestAnimationFrame(paint)
}
function paint(t){
 tick=0
 if(busy||style==='Depth'||failed||!view||view.renderer.getContext().isContextLost())return
 hoist=quiet?wantLift:approach(hoist,wantLift,clamp((t-lastTime)/1000,.008,.05),10)
 lastTime=t
 if(Math.abs(hoist-wantLift)<.001)hoist=wantLift
 const renderer=view.renderer,cam=view.camera,rect=canvas.getBoundingClientRect()
 view.fit()
 const size=renderer.getDrawingBufferSize(new T.Vector2())
 const px=size.x/rect.width,py=size.y/rect.height
 renderer.setScissorTest(false)
 renderer.setViewport(0,0,size.x,size.y)
 renderer.autoClear=false
 renderer.clear()
 renderer.setScissorTest(true)
 renderer.info.autoReset=false
 for(const p of panes)p.thing.visible=false
 for(const p of panes){
   const b=p.space.getBoundingClientRect(),w=Math.round(b.width*px),h=Math.round(b.height*py)
   if(h<1||w<1)continue
   const x=Math.round((b.left-rect.left)*px),y=Math.round((rect.bottom-b.bottom)*py)
   renderer.setViewport(x,y,w,h);renderer.setScissor(x,y,w,h)
   cam.aspect=w/h;cam.updateProjectionMatrix()
   mid.y=.119+.028*hoist
   orbit(cam,mid,.459,.30+.039*hoist,yaw,elevation,zoom,1.131)
   p.thing.visible=true
   if(p.lid)p.lid.position.y=.061*hoist
   renderer.info.reset()
   view.render()
   p.counts={tri:renderer.info.render.triangles,calls:renderer.info.render.calls}
   p.thing.visible=false
 }
 renderer.setScissorTest(false)
 stamp++
 if(wantLift!==hoist)wake()
}
async function art(i){
 if(!cache.has(i)){
    const row=rows[i]
    const create=async()=>{
      const glb=await readGLB(row.model)
      const root=glb.scene.children[0]
      if(row.rotation){
         const r=row.rotation
         const m=new T.Matrix4().set(r[0][0],r[1][0],r[2][0],0,r[0][1],r[1][1],r[2][1],0,r[0][2],r[1][2],r[2][2],0,0,0,0,1)
         root.quaternion.setFromRotationMatrix(m)
         root.scale.setScalar(row.scale)
         root.position.fromArray(row.sourceOffset).applyMatrix4(m).multiplyScalar(-row.scale)
      }else{
         root.position.set(0,0,0);root.quaternion.identity()
      }
      root.updateMatrixWorld(true)
      return root
    }
    cache.set(i,create())
 }
 return (await cache.get(i)).clone(true)
}
function fallback(e){
 if(!failed)console.warn('3D unavailable, opening plotted views',e?.message||'')
 failed=true;busy=0;ready=true
 showMode('Depth');doc.dataset.ready='still'
}
let serial=0
async function load(){
 if(failed||style==='Depth'){info();return}
 const ticket=++serial
 busy=ticket
 if(!panes.some(p=>rows[p.i].lift))wantLift=hoist=0
 info()
 try{
    const ids=panes.map(p=>p.i)
    const items=await Promise.all(ids.map(art))
    if(ticket!==serial||failed)return
    for(const [i,p] of panes.entries()){
       if(p.thing)view.scene.remove(p.thing)
       p.thing=items[i];p.lid=null;p.loaded=ids[i]
       p.thing.traverse(o=>{
         if(o.isMesh)o.initial=o.material
         if(o.userData.part==='lid')p.lid=o
       })
       if(Boolean(p.lid)!==rows[ids[i]].lift)throw Error('Lid layout changed')
       shape(p);view.scene.add(p.thing)
    }
    busy=0;info();wake();ready=true;doc.dataset.ready='webgl'
 }catch(e){if(ticket===serial)fallback(e)}
}
for(const a of stylesUI)a.onclick=()=>showMode(a.dataset.style)
for(const a of stopsUI)a.onclick=()=>pose(+a.dataset.angle)
for(const [title,desc,a,b,mode,i] of guides){
 const btn=document.createElement('button'),t=document.createElement('b'),s=document.createElement('span')
 t.textContent=title;s.textContent=desc;btn.append(t,s)
 btn.onclick=()=>{
    $('sets').close();wantLift=hoist=0;panes[0].i=a;panes[1].i=b
    showMode(failed?'Depth':mode)
    pose(failed&&i===3?0:i)
    if(!failed&&title==='Separate the lid')newLid()
 }
 $('guides').append(btn)
}
$('lift').onclick=newLid
$('reset').onclick=reset
function scale(f){zoom=zoomKey(zoom,f,.73,3.1);wake()}
$('minus').onclick=()=>scale(.84);$('plus').onclick=()=>scale(1/.84)
function turn(x,y){
 yaw+=x;elevation=clamp(elevation+y,-1.5,1.5);angle=-1
 for(const a of stopsUI)a.setAttribute('aria-pressed','false')
 wake()
}
drag(canvas,{move:(dx,dy)=>turn(-dx*.009,dy*.009),zoom:scale})
document.addEventListener('keydown',e=>{
 if(e.metaKey||e.altKey||e.ctrlKey||e.target.tagName==='SELECT'||document.querySelector('dialog[open]'))return
 if(style==='Depth')return
 const actions={ArrowLeft:()=>turn(-.21,0),ArrowRight:()=>turn(.21,0),ArrowUp:()=>turn(0,.16),ArrowDown:()=>turn(0,-.16),
       '+':()=>scale(1.2),'=':()=>scale(1.2),'-':()=>scale(1/1.2),r:reset,l:newLid}
 const act=actions[e.key.toLowerCase()]||actions[e.key]
 if(act){e.preventDefault();act()}
})
dialogBasics();info()
canvas.addEventListener('webglcontextlost',fallback)
window.addEventListener('resize',wake)
new ResizeObserver(wake).observe(pair)
document.fonts.ready.then(wake)
document.addEventListener('visibilitychange',wake)
if(__TEST__)window.probe=()=>({ready,failed,stamp,busy,style,angle,zoom,yaw,elevation,hoist,
 choices:panes.map(p=>[p.i,p.loaded,p.lid?.position.y||0,p.counts?.tri,p.counts?.calls])})
try{view=createView(canvas,'day');load()}catch(e){fallback(e)}
