/* Offline helpers. No fetch except decoded local data-URIs and glTF blobs. */
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
export {T}
export const $=s=>document.getElementById(s)
export const TAU=Math.PI*2, lerp=(a,b,t)=>a+(b-a)*t, clamp=(n,l,h)=>Math.max(l,Math.min(n,h))
export const smooth=t=>(t=clamp(t,0,1),t*t*(3-2*t))
export const approach=(x,y,dt,k=8)=>lerp(x,y,1-Math.exp(-k*dt))
export const local=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
export const data=JSON.parse($('data').textContent)
export const readGLB=value=>new GLTFLoader().parseAsync(local(value).buffer,'')
export function closed(root){
  const box=new T.Box3().setFromObject(root,true)
  return {box,size:box.getSize(new T.Vector3()),center:box.getCenter(new T.Vector3())}
}
export function createView(canvas,grade='warm'){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',alpha:true,preserveDrawingBuffer:__TEST__})
  renderer.setClearColor(0x000000,0)
  renderer.setPixelRatio(1)
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=.97
  renderer.outputColorSpace=T.SRGBColorSpace
  const camera=new T.PerspectiveCamera(29,1,.002,30)
  const scene=new T.Scene()
  const room=new RoomEnvironment()
  const box=new T.PlaneGeometry(1,1)
  function panel(x,y,z,w,h,c,strength){
    const m=new T.MeshBasicMaterial({color:c,side:T.DoubleSide})
    m.color.multiplyScalar(strength)
    const p=new T.Mesh(box,m)
    p.position.set(x,y,z);p.lookAt(0,0,0);p.scale.set(w,h,1)
    room.add(p)
  }
  panel(2.3,1.2,2.1,.24,4.,0xffddb5,4.)
  panel(-3.,1.,.7,.44,5.,0xffddae,3.7)
  panel(.2,2.,-3.,4,.6,0xc7e7ff,2.8)
  const pm=new T.PMREMGenerator(renderer)
  const env=pm.fromScene(room,.022)
  scene.environment=env.texture
  pm.dispose();room.dispose()
  const light=(color,intensity,x,y,z)=>{
    const o=new T.DirectionalLight(color,intensity)
    o.position.set(x,y,z);scene.add(o)
    return o
  }
  const key=light(0xffdfb1,1.5,-3,4.5,3)
  const fill=light(0xc9e5ff,.53,3,2,1)
  const rim=light(0xffc778,2.6,.2,3,-4)
  const skylight=new T.HemisphereLight(0xfff7e6,0x8e6450,.4);scene.add(skylight)
  function gradeLight(mode){
    const row={
      warm:[.68,.9,0xffe6c5,1.34,0xb9d4f3,.49,0xffce8a,2.25,.32],
      paper:[.71,.9,0xfffaf1,1.03,0xa6c6de,.49,0xffe1be,1.8,.5],
      rain:[.42,.94,0xc4e1ff,1.31,0x8dbaef,.29,0xffbc6b,2.28,.36],
      ferry:[.275,1.04,0xffdcaf,.55,0x8cc4fc,.22,0xffc785,2.15,.23],
      day:[.58,.86,0xffefd7,.92,0xbce1ed,.38,0xffd59d,1.34,.43]
    }[mode]
    scene.environmentIntensity=row[0];renderer.toneMappingExposure=row[1]
    key.color.set(row[2]);key.intensity=row[3];fill.color.set(row[4]);fill.intensity=row[5]
    rim.color.set(row[6]);rim.intensity=row[7];skylight.intensity=row[8]
  }
  gradeLight(grade)
  function fit(w=canvas.clientWidth,h=canvas.clientHeight,px=Math.min(2.1,window.devicePixelRatio),maxPixels=2460000){
    const factor=Math.min(px,Math.sqrt(maxPixels/Math.max(1,w*h)))
    renderer.setSize(Math.max(1,Math.round(w*factor)),Math.max(1,Math.round(h*factor)),false)
    camera.aspect=w/h;camera.updateProjectionMatrix()
  }
  // A context can die between requestAnimationFrame and the asynchronous
  // webglcontextlost event. A material's first GPU compile must not run here.
  function render(){
    if(renderer.getContext().isContextLost())return false
    renderer.render(scene,camera)
    return true
  }
  return {scene,camera,renderer,env,fit,render,gradeLight}
}
export function texture(w,h,paint){
  const c=document.createElement('canvas');c.width=w;c.height=h
  paint(c.getContext('2d'),w,h)
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace
  t.anisotropy=4;return t
}
export function oval(color='#080704',opacity=.68,hard=.39){
  const map=texture(192,192,(p,w,h)=>{
    const g=p.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2)
    g.addColorStop(0,'white');g.addColorStop(hard,'#ffffffcc');g.addColorStop((hard+1)/2,'#ffffff46');g.addColorStop(1,'#ffffff00')
    p.fillStyle=g;p.fillRect(0,0,w,h)
  })
  const mesh=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color,map,transparent:true,depthWrite:false,opacity,toneMapped:false}))
  mesh.rotation.x=-Math.PI/2;return mesh
}
export function orbit(camera,center,width,height,angle,elevation,zoom=1,margin=1.13){
  const math=Math.tan(camera.fov*Math.PI/360)
  const r=Math.max(height,width/camera.aspect)*.5/math
  const distance=(r*margin+Math.min(width,height)*.185)/zoom
  camera.position.set(center.x+distance*Math.cos(elevation)*Math.sin(angle),
                     center.y+distance*Math.sin(elevation),
                     center.z+distance*Math.cos(elevation)*Math.cos(angle))
  camera.lookAt(center);camera.updateMatrixWorld()
}
export function drag(el,handler){
  const contacts=new Map();let sep=0
  const release=e=>{
    if(!contacts.has(e.pointerId))return
    const item=contacts.get(e.pointerId)
    contacts.delete(e.pointerId)
    if(contacts.size===0){
      el.classList.remove('grabbing')
      if(e.type==='pointerup'&&item.d<6)handler.tap?.(e)
      handler.end?.(e)
    }
    if(contacts.size<2)sep=0
  }
  el.onpointerdown=e=>{
    if(e.button>0||contacts.size>1)return
    el.setPointerCapture(e.pointerId)
    el.classList.add('grabbing')
    contacts.set(e.pointerId,{x:e.clientX,y:e.clientY,d:0})
    if(contacts.size===1)handler.start?.(e)
    else for(const i of contacts.values())i.d+=10
  }
  el.onpointermove=e=>{
    const i=contacts.get(e.pointerId);if(!i)return
    const dx=e.clientX-i.x,dy=e.clientY-i.y
    i.d+=Math.hypot(dx,dy);i.x=e.clientX;i.y=e.clientY
    if(contacts.size===2){
      let [a,b]=contacts.values(),s=Math.hypot(a.x-b.x,a.y-b.y)
      if(sep&&s>0)handler.zoom?.(s/sep)
      sep=s
    }else if(i.d>3)handler.move(dx,dy,e)
  }
  el.onpointerup=el.onpointercancel=el.onlostpointercapture=release
  el.addEventListener('wheel',e=>{e.preventDefault();handler.zoom?.(Math.exp(-clamp(e.deltaY,-120,120)*.0017))},{passive:false})
  window.addEventListener('blur',()=>{if(contacts.size)handler.end?.({type:'blur'});contacts.clear();sep=0;el.classList.remove('grabbing')})
}
export function setIcon(id,pressed){$(id).setAttribute('aria-pressed',String(pressed))}
export function dialogBasics(){
  // Set only by anthology.py, never by a query string or external message.
  if(window.kilnBook){
    const old=document.querySelector('.nav .brand'),back=document.createElement('button')
    back.id='toCover';back.className='brand'
    back.setAttribute('aria-label','Back to all chapters')
    back.title='Back to all chapters'
    back.innerHTML='<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 5l-7 7 7 7"/></svg><span class="word">Dream</span><span class="smallcap">All chapters</span>'
    old.replaceWith(back)
    back.onclick=()=>window.kilnBook.home()
  }
  for(const node of document.querySelectorAll('[data-open]')) node.addEventListener('click',()=>{
    const d=$(node.dataset.open);d.showModal();d.scrollTop=0
  })
  for(const node of document.querySelectorAll('[data-close]')) node.addEventListener('click',()=>node.closest('dialog').close())
  for(const d of document.querySelectorAll('dialog')) d.addEventListener('click',e=>{
    if(e.target!==d)return
    const b=d.getBoundingClientRect()
    if(e.clientX<b.x||e.clientX>b.right||e.clientY<b.y||e.clientY>b.bottom)d.close()
  })
  const fs=$('full')
  if(fs){
    fs.hidden=!document.fullscreenEnabled
    fs.onclick=async()=>{try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen();else await document.exitFullscreen()}catch{fs.hidden=true}}
    document.addEventListener('fullscreenchange',()=>fs.setAttribute('aria-label',document.fullscreenElement?'Leave full screen':'Enter full screen'))
  }
}
export function zoomKey(zoom,delta,lo=.71,hi=2.15){return clamp(zoom*delta,lo,hi)}
