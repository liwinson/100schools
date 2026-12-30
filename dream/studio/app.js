import {makeTeaware} from './teaware.js';
import {lightStudio} from './studio-light.js';
import {createStudioService} from './studio-service.js';
import {createEaves} from './studio-weather.js';
import {createDreamButterfly} from "./dream-butterfly.js";
import {installOpening} from "./boot-pavilion.js";
import {hall, tableZ, cushionRows, nookX, nookZ, smallTables} from "./layout.js";
import * as THREE from "three";
import {indexRoom} from "./picking.js";
import {setupTiming} from "./timing.js";
import {buildRoom} from "./scene.js";
import {createTeaPour} from "./tea-pour.js";
import {kettleSteam} from "./steam.js";
import {questInput,voiceNotes} from './meeting-input.js';
import {createGallery,hangingScroll} from './projection.js';
import {createChatModel} from "./chat-model.js";
import {bindMeetingWindow} from "./chat-desktop.js";
import {createXRChat} from "./immersive-chat.js";
import {campusView} from './campus/place.js';
import {names,makeWalk,drawCampusPlan,doorMarkers} from './campus/walk.js';
import {setupXR} from "./xr.js";

const get = id => document.getElementById(id);
const view = get("view");
const viewport = get("viewport");
const opening=installOpening(viewport);
THREE.DefaultLoadingManager.onError=()=>opening.fail();
const status = get("status");
const controls = get("settings-panel");
const seatChoice = get("seat-choice");
const movementKeys = new Set(["KeyW","KeyA","KeyS","KeyD","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"]);
const keys = new Set();
const firstRepeatWait = 1100, repeatWait = 300;
let walkDeadline = 0;
const announce = message => { status.textContent = message; };
let dirty = true;
let teaService, studio, lighting, desktopHold, fineEffects=true;
const reduceMotion=window.matchMedia("(prefers-reduced-motion: reduce)");
function pourTea(){if(teaService?.pour(reduceMotion.matches)){dirty=true;announce("Serving tea at the counter.");}}
let world, state, renderer, xrHost, targets = [];
let dragYaw = 0, pitch = -0.10, lastTime = 0, activeDrag;
let remainderX = 0, remainderZ = 0;
const embeddedCampus=get('campus-bytes');
const params=new URLSearchParams(location.search);
const campusEnabled=!!embeddedCampus||location.protocol!=='file:';
let outside=false,yard,grounds,overhead,doorRequest,meetingPanel,lastOutside=0;
const viewer=new THREE.Vector3(),xrPointers=[];
function currentTargets(){return outside?yard.targets:targets;}
function currentScene(){return outside?yard.scene:scene;}
function locate(x,z){return outside?grounds.clear(x,z):world.room_floor(x,z)===1;}
function changeSpace(out){
    outside=out;stopWalking();releaseGrip(false);chat.close();
    dragYaw=0;pitch=-.088;
    camera.far=out?190:70;camera.updateProjectionMatrix();
    currentScene().add(rig,meetingPanel,...xrPointers);
    document.body.dataset.campus=out?'out':'in';
    const label=(q,t)=>{document.querySelector(q).textContent=t;};
    label('.edition',out?'THE SOUTH WALK':'RAIN PAVILION');
    document.querySelector('h1').innerHTML=out?'Dream Campus <em lang="zh">百家學苑</em>':'Tea House <em lang="zh">茶館</em>';
    label('.intro',out?'Walk beneath the gate. Beyond the Atrium, choose a path at the Signpost.':'The Quadrangle is south. Take the east aisle north to the pond.');
    label('.plan small',out?'Campus · north up':'Hall · north up');
    label('.foot span:last-child',embeddedCampus?'Offline preview':'Dream');
    get('campus-nav').hidden=!out;get('campus-exits').hidden=out;
    get('room-nav').hidden=seatChoice.parentElement.hidden=out;
    get('pour-tea').hidden=get('reset-service').hidden=out;
    view.setAttribute('aria-label',out?'Campus. Drag to look, tap a path to move or choose a destination.':'Tea House. Tap cushions to sit or a doorway plaque to go outside.');
    refresh();resize();
}
function travel(id){
    if(!grounds||!grounds.jump(id))return;
    doorRequest?.abort();doorRequest=null;
    stopWalking();dragYaw=0;pitch=id>=20?-.12:id===15?0:id===6?.222:[0,1,2,4,5,14].includes(id)?.054:-.055;
    if(!outside)changeSpace(true);else refresh();
    announce(names[id]+(id>=20?' · seated.':id===6?' · Tap the door to enter.':''));
}
async function enterHall(rear=false){
    if(!outside||doorRequest)return;
    stopWalking();
    // The downloadable build is a detached model without a meeting client.
    // A connected campus checks the current reservation. Guest access
    // to the empty 3D hall never grants access to the Long Table channel.
    if(!embeddedCampus){
      const ctl=new AbortController();doorRequest=ctl;
      const timeout=setTimeout(()=>ctl.abort(),8000);let open=false;
      announce('Checking Tea House access…');
      try{open=await chat.hallOpen(ctl.signal);}catch{}finally{clearTimeout(timeout);}
      if(doorRequest!==ctl)return;
      doorRequest=null;
      if(!open||ctl.signal.aborted||chat.state.open){
        yard.closure(true);dirty=true;
        announce('Hall unavailable. Both outside paths lead to the public pond patio.');return;
      }
    }
    yard.closure(false);
    state=world.room_next(0,0,0,0);
    state=world.room_next(state,2,rear?400:0,rear?-408:543);
    if(rear)for(let i=0;i<6;i++)state=world.room_next(state,4,1,0);
    if(grounds.snap().low)state=world.room_next(state,6,1,0);
    changeSpace(false);
    announce(rear?'The Quadrangle is straight ahead.':'Follow the right aisle to the Pond patio plaque.');
}
function useTag(tag){
    if(tag.destination!=null){travel(tag.destination);return true;}
    if(!tag.portal)return false;
    if(tag.portal==='tea'||tag.portal==='rear')enterHall(tag.portal==='rear');
    else announce('This walk reaches the entrance. This interior is still to come.');
    return true;
}
async function startCampus(xrChat){
    const bytes=embeddedCampus?Uint8Array.from(atob(embeddedCampus.textContent.trim()),c=>c.charCodeAt(0)):await (await fetch('./campus.wasm')).arrayBuffer();
    const {instance}=await WebAssembly.instantiate(bytes,{});
    grounds=makeWalk(instance.exports);
    yard=await campusView(THREE);meetingPanel=xrChat.mesh;
    document.body.dataset.campusGeometry=JSON.stringify(yard.metrics);
    document.title='Dream Campus · Hundred Schools';
    doorMarkers(THREE,scene,targets);
    for(const i of [0,1,2,3,4,5,6,7,8,9,20,21,10,22,11,12,13,14,15,18,23,24,25]){
      const subtitle=i===24?' · west':i===25?' · east':i===23?' · sit':'';
      get('places').add(new Option(names[i]+subtitle,String(i)));
    }
    get('places').onchange=e=>{if(e.target.value!=='')travel(+e.target.value);e.target.value='';};
    get('go-tea').onclick=()=>{travel(6);enterHall();};
    get('go-pond').onclick=()=>travel(20);
    get('back-campus').onclick=()=>travel(16);get('back-pond').onclick=()=>travel(17);
    get('atlas').onclick=()=>{stopWalking();get('illustration').showModal();};
    if(embeddedCampus){get('meeting-toggle').hidden=true;get('meeting-window').hidden=true;}
    if(params.has('survey')&&!embeddedCampus&&location.hostname==='127.0.0.1'){
      overhead=new THREE.OrthographicCamera(-74,74,51,-51,.1,200);
      overhead.position.set(0,98,-7);overhead.up.set(0,0,-1);overhead.lookAt(0,0,-7);yard.scene.fog=null;
    }
    changeSpace(true);
}
const chat=createChatModel(get('campus-bytes')?{online:false}:{});
const voice=voiceNotes(chat);
const gallery=createGallery(chat,voice),input=questInput(chat,()=>renderer?.xr.getSession());
const syncMeeting=bindMeetingWindow(chat,()=>!!renderer?.xr.isPresenting,{gallery,voice});
chat.listen(s=>{if(s.open){stopWalking();releaseGrip(false);}dirty=true;});
window.addEventListener("pagehide",()=>{chat.close();chat.disconnect();});
const scene = new THREE.Scene();
const loadedArt = new Set();
scene.addEventListener("artready",event=>{
    loadedArt.add(event.asset);opening.mark(event.asset);
    if (loadedArt.has("garden") && loadedArt.has("wood") && loadedArt.has("lacquer") && loadedArt.has("labels") && loadedArt.has("rainMaterials") && loadedArt.has("studio")) document.body.dataset.artReady="yes";
    dirty = true;
});
const camera = new THREE.PerspectiveCamera(68, 1, 0.04, 70);
const rig = new THREE.Group();
rig.add(camera);
scene.add(rig);
const pointerRay = new THREE.Raycaster();

function snapshot() {
    if(outside)return grounds.snap();
    return {x: ((state & 2047) - 640) / 100, z: (((state >>> 11) & 2047) - 512) / 100,
        seat: (state >>> 22) & 15, turn: (state >>> 26) & 15, low: (state >>> 30) === 1, eye: world.room_eye(state) / 100};
}
function seatName(seat) {
    if (seat >= 13) return seat === 13 ? "West reading mat" : "East reading mat";
    return "Long Table · cushion " + seat;
}
for (let seat = 1; seat <= 14; seat++) seatChoice.add(new Option(seatName(seat), String(seat)));

function drawPlan(s) {
    const plan = get("plan");
    const context = plan.getContext("2d");
    if (!context) return;
    const w = plan.clientWidth, h = plan.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (plan.width !== Math.round(w * dpr) || plan.height !== Math.round(h * dpr)) {
        plan.width = Math.round(w * dpr); plan.height = Math.round(h * dpr);
    }
    context.setTransform(dpr,0,0,dpr,0,0); context.clearRect(0,0,w,h);
    if(outside)return drawCampusPlan(context,w,h,s,dragYaw);
    const {back,door,halfWidth,deckEnd}=hall;
    const scale = Math.min(w/(halfWidth*2+1),h/(deckEnd-back+1));
    context.translate(w/2,(.5-back)*scale); context.scale(scale,scale);
    context.lineWidth = .12; context.strokeStyle = "#808473";
    context.strokeRect(-halfWidth,back,halfWidth*2,door-back);
    context.strokeRect(-4.8,door,9.6,deckEnd-door);
    context.fillStyle = "#eeeadd"; context.fillRect(-1.8,door-.16,3.6,.32);
    context.fillStyle = "#aaa48e";
    context.fillRect(-5.94,back,11.88,.64);
    context.fillRect(-3.03,-3.65,6.06,.94);
    context.fillRect(-2.74,tableZ-.615,5.48,1.23);
    for (const side of [-1,1]) {
        context.fillRect(side*nookX-.955,nookZ-.725,1.91,1.45);
        for (const {x,z} of smallTables) context.fillRect(side*x-.785,z-.41,1.57,.82);
    }
    context.fillStyle = "#697665";
    for(let i=0;i<6;i++) for(const z of cushionRows) context.fillRect(-2.60+i*.92,z-.28,.6,.56);
    context.translate(s.x,s.z); context.rotate(-s.turn*Math.PI/6-dragYaw);
    context.beginPath(); context.moveTo(0,-.7); context.lineTo(.45,.5); context.lineTo(0,.32); context.lineTo(-.45,.5); context.closePath();
    context.fillStyle="#b54929"; context.fill();
}
function refresh() {
    dirty = true;
    const s = snapshot();
    document.body.dataset.pose = JSON.stringify(s);
    const name = outside?grounds.title():s.seat ? seatName(s.seat) : s.z >= hall.door ? "Patio entrance" : "Main hall";
    get("location").textContent = name; get("rise").hidden = !s.seat; get("low").checked = s.low;
    seatChoice.value = s.seat ? String(s.seat) : "";
    const place = s.seat > 12 ? "reading" : s.seat ? "table" : s.z >= hall.door ? "patio" : "";
    document.querySelectorAll(".stop").forEach(b => {
        b.classList.toggle("current",b.dataset.place === place);
        b.setAttribute("aria-pressed", String(b.dataset.place === place));
    });
    if (!renderer?.xr.isPresenting) {
        rig.position.set(s.x, 0, s.z); rig.rotation.set(0,s.turn*Math.PI/6+dragYaw,0);
        camera.position.set(0,s.eye,0); camera.rotation.set(pitch,0,0,"YXZ");
    }
    drawPlan(s);
}
function dispatch(op,a=0,b=0) {
    if (!world || ![op,a,b].every(i=>Number.isInteger(i) && i>=-2147483648 && i<=2147483647)) return false;
    if(outside){
      if(op===3){travel(a);return true;}
      if(doorRequest&&op!==4){doorRequest.abort();doorRequest=null;}
      const moved=grounds.dispatch(op,a,b);
      if(moved)refresh();
      const {x,z,seat}=snapshot();
      if(!seat && op===1){
        if(b<0 && Math.abs(x)<1.25 && z>-14 && z<=-13.47)enterHall(false);
        if(b>0 && Math.abs(x-4)<1.18 && z<-26 && z>=-26.54)enterHall(true);
      }
      return moved;
    }
    const next = world.room_next(state,op,a,b);
    if (next < 0) return false;
    const changed = next !== state;
    state = next;
    if(grounds&&op===1){
      const {x,z,seat}=snapshot();
      if(!seat && b>0 && Math.abs(x)<1.55 && z>=7.45){travel(16);return true;}
      if(!seat && b<0 && Math.abs(x-4)<.88 && z<=-4.64){travel(17);return true;}
    }
    if(changed&&(op===0||op===2||op===3||op===4||op===5))releaseGrip(false);
    if (op !== 1) { remainderX=0; remainderZ=0; }
    if (op === 0 || op === 3) {dragYaw=0; pitch=op===3 ? -.14 : -.10;}
    if (changed || op===0 || op===3) refresh();
    return changed;
}
function visit(op,a=0,b=0) {
    stopWalking();
    dispatch(op,a,b);
    if(world) announce(get("location").textContent + (snapshot().seat ? " · seated." : " · standing."));
}
function moveLocal(side, forward, metres) {
    if (!world) return;
    const yaw = snapshot().turn*Math.PI/6 + dragYaw;
    remainderX += 100*metres*(side*Math.cos(yaw)-forward*Math.sin(yaw));
    remainderZ += 100*metres*(-side*Math.sin(yaw)-forward*Math.cos(yaw));
    const x = Math.trunc(remainderX), z = Math.trunc(remainderZ);
    remainderX -= x; remainderZ -= z;
    if (x || z) dispatch(1,x,z);
}
function stopWalking() {
    keys.clear();
    walkDeadline=0;
    remainderX=remainderZ=0;
}
function walk(time) {
    const dt = Math.min(.075,Math.max(0,(time-lastTime)/1000)); lastTime=time;
    if(!keys.size) return;
    if(performance.now()>=walkDeadline || document.activeElement!==view || document.hidden){
        stopWalking();
        return;
    }
    const active = (...codes)=>codes.some(k=>keys.has(k))?1:0;
    const forward=active("KeyW","ArrowUp")-active("KeyS","ArrowDown");
    const side=active("KeyD","ArrowRight")-active("KeyA","ArrowLeft");
    const length=Math.hypot(side,forward);
    if(length) moveLocal(side/length,forward/length,dt*1.45);
}
function resize() {
    dirty = true;
    if(renderer && !renderer.xr.isPresenting) {
        renderer.setPixelRatio(Math.min(Number(get("quality").value), devicePixelRatio || 1));
        renderer.setSize(viewport.clientWidth, viewport.clientHeight, false);
        camera.aspect=viewport.clientWidth/viewport.clientHeight;
        camera.updateProjectionMatrix();
    }
    if(world) drawPlan(snapshot());
}
get("focus-room").onclick=async()=>{
    const expand=!document.body.classList.contains("room-full");
    document.body.classList.toggle("room-full",expand);
    get("focus-room").textContent=expand?"Restore view":"Expand";
    get("focus-room").setAttribute("aria-pressed",String(expand));
    try {
        if(expand&&document.fullscreenEnabled)await document.documentElement.requestFullscreen();
        else if(!expand&&document.fullscreenElement)await document.exitFullscreen();
    } catch {} // The CSS view also works when a browser denies native fullscreen.
    resize();
};
document.addEventListener("fullscreenchange",()=>{
    if(!document.fullscreenElement){
        document.body.classList.remove("room-full");
        get("focus-room").textContent="Expand";get("focus-room").setAttribute("aria-pressed","false");
    }
    resize();
});
get("settings").onclick=()=>{
    controls.hidden=!controls.hidden; get("settings").setAttribute("aria-expanded",String(!controls.hidden));
};
get("low").onchange=e=>dispatch(6,e.target.checked?1:0);
get("quality").onchange=()=>{fineEffects=get("quality").value!=="0.85";lighting?.setDetail(fineEffects);resize();};
get("left").onclick=()=>dispatch(4,1);
get("right").onclick=()=>dispatch(4,-1);
get("forward").onclick=()=>moveLocal(0,1,.15);
get("rise").onclick=()=>visit(5);
seatChoice.onchange=()=>{if(seatChoice.value) visit(3,Number(seatChoice.value));};
document.querySelectorAll(".stop").forEach(b=>b.onclick=()=>{
    if(b.dataset.place==="patio") visit(0); else visit(3,b.dataset.place==="table"?3:13);
});
view.addEventListener("keydown",event=>{
    const {code,repeat}=event;
    if(code==="Escape" || event.metaKey || event.altKey || event.ctrlKey || event.isComposing){
        stopWalking();releaseGrip(false);
        return;
    }
    if(document.hidden || document.activeElement!==view || renderer?.xr.isPresenting) return;
    if(code==="KeyC"){event.preventDefault();if(!repeat&&!embeddedCampus)chat.toggle();return;}
    if(code==="KeyQ" || code==="KeyE"){
        event.preventDefault();
        if(!repeat) dispatch(4,code==="KeyQ"?1:-1);
        return;
    }
    if(!movementKeys.has(code)) return;
    event.preventDefault();
    if(repeat && !keys.has(code)) return;
    const first=!repeat&&keys.size===0;
    keys.add(code);
    walkDeadline=performance.now()+(repeat?repeatWait:firstRepeatWait);
    // A quick tap can fall entirely between two expensive frames. Apply a
    // single two-centimetre step on first contact only. Repeat events still
    // need a held key, and only animation frames drive sustained movement.
    if(first){
        const side=code==="KeyD"||code==="ArrowRight"?1:code==="KeyA"||code==="ArrowLeft"?-1:0;
        const forward=code==="KeyW"||code==="ArrowUp"?1:code==="KeyS"||code==="ArrowDown"?-1:0;
        moveLocal(side,forward,.02);
    }
});
window.addEventListener("keyup",event=>{
    if(!keys.delete(event.code)) return;
    if(keys.size) walkDeadline=performance.now()+firstRepeatWait;
    else stopWalking();
},true);
view.addEventListener("blur",stopWalking);
view.addEventListener("contextmenu",stopWalking);
window.addEventListener("blur",stopWalking);
window.addEventListener("pagehide",stopWalking);
document.addEventListener("visibilitychange",stopWalking);
const desktopKey='desktop';
function releaseGrip(toss=true){document.body.dataset.hand="free";studio?.end(desktopKey,toss);if(!toss)studio?.releaseAll();desktopHold=null;activeDrag=null;}
window.addEventListener('blur',()=>releaseGrip(false));document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseGrip(false);});
function handRay(e){
  const rect=view.getBoundingClientRect();
  pointerRay.setFromCamera({x:2*(e.clientX-rect.left)/rect.width-1,y:1-2*(e.clientY-rect.top)/rect.height},camera);
  return pointerRay.ray;
}
function desktopMove(e){
  if(!desktopHold)return;
  desktopHold.x=e.clientX;desktopHold.y=e.clientY;
  const ray=handRay(e),point=ray.at(desktopHold.depth,new THREE.Vector3());
  point.y+=desktopHold.lift;
  const orientation=camera.getWorldQuaternion(new THREE.Quaternion());
  if(e.shiftKey)orientation.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),Math.max(-1.65,Math.min(1.65,(e.clientX-desktopHold.originX)*.012))));
  studio.move(desktopKey,point,orientation,performance.now());dirty=true;
}
view.addEventListener('wheel',e=>{if(!desktopHold)return;e.preventDefault();
  desktopHold.lift=Math.min(.80,Math.max(-.12,desktopHold.lift-Math.sign(e.deltaY)*.04));desktopMove(e);},{passive:false});
function pointAt(e) {
    const rect=view.getBoundingClientRect();
    pointerRay.setFromCamera({x:2*(e.clientX-rect.left)/rect.width-1,y:1-2*(e.clientY-rect.top)/rect.height},camera);
    const hit=pointerRay.intersectObjects(currentTargets(),false)[0];
    if (!hit || useTag(hit.object.userData)) return;
    const id=hit.object.userData.seat ?? hit.object.userData.seats?.[hit.instanceId];
    if(hit.object.userData.pourTea) pourTea();
    else if(id) visit(3,id);
    else if(hit.object.userData.floor){
        const x=Math.round(hit.point.x*100), z=Math.round(hit.point.z*100);
        if(locate(x,z)) visit(2,x,z); else announce("Choose a clear patch of floor.");
    }
}
view.onpointerdown=e=>{
    if(!world || !renderer || e.button!==0 || !e.isPrimary) return;
    view.focus({preventScroll:true}); view.setPointerCapture(e.pointerId);
    if(!outside&&studio&&!chat.state.open){
      const ray=handRay(e),hit=pointerRay.intersectObjects(targets,false)[0];
      if(hit && hit.distance<3.5 && studio.begin(desktopKey,hit,hit.point,camera.getWorldQuaternion(new THREE.Quaternion()),performance.now())){
        document.body.dataset.hand='holding';
        desktopHold={depth:hit.distance,lift:0,originX:e.clientX,x:e.clientX,y:e.clientY}; dirty=true;return;
      }
    }
    activeDrag={x:e.clientX,y:e.clientY,yaw:dragYaw,pitch,moved:false};
};
view.onpointermove=e=>{
    if(e.isPrimary&&desktopHold){desktopMove(e);return;}
    if(!e.isPrimary || !activeDrag) return;
    const dx=e.clientX-activeDrag.x,dy=e.clientY-activeDrag.y;
    if(Math.abs(dx)+Math.abs(dy)>5) activeDrag.moved=true;
    if(activeDrag.moved){
        dragYaw=activeDrag.yaw-dx*.005; pitch=Math.max(-1.25,Math.min(1.25,activeDrag.pitch-dy*.005));refresh();
    }
};
view.onpointerup=e=>{if(desktopHold&&e.isPrimary){releaseGrip();return;}if(e.isPrimary && activeDrag && !activeDrag.moved)pointAt(e); if(e.isPrimary)activeDrag=null;};
view.onpointercancel=()=>releaseGrip(false);
view.addEventListener('lostpointercapture',()=>{if(desktopHold)releaseGrip(false);});
function visibleError(message) {
    opening.fail();
    get("viewport-error").hidden=false; get("viewport-error").textContent=message; announce(message);
}
async function start() {
    const inline=document.getElementById("world-bytes");
    const bytes=inline ? Uint8Array.from(atob(inline.textContent.trim()),c=>c.charCodeAt(0)) : await (await fetch("./world.wasm")).arrayBuffer();
    const {instance}=await WebAssembly.instantiate(bytes,{});
    world=instance.exports;
    if(world.room_abi(0)!==1)throw new Error("This room needs version 1 of its world module.");
    state=world.room_next(0,0,0,0);opening.mark("world"); refresh();
    try {renderer=new THREE.WebGLRenderer({canvas:view,antialias:true,powerPreference:"high-performance"});}
    catch {document.body.dataset.ready="text"; refresh(); new ResizeObserver(()=>drawPlan(snapshot())).observe(get("plan")); visibleError("3D graphics are unavailable here. The seat selector and floor plan still work.");return;}
    ({targets}=buildRoom(THREE,scene,{movableService:true}));
    teaService=createTeaPour(THREE,scene);
    opening.mark("geometry");
    const xrChat=createXRChat(THREE,scene,chat,{gallery,voice,input});
    targets.push(...teaService.targets);
    const work=await Promise.allSettled([lightStudio(scene,renderer),createStudioService(scene,renderer)]);
    if(work[0].status==='fulfilled')lighting=work[0].value;
    if(work[1].status==='fulfilled'){studio=work[1].value;targets.push(...studio.targets);get('reset-service').disabled=false;get('reset-service').onclick=()=>{releaseGrip(false);studio.reset();dirty=true;announce('The tea service is back in place.');};}
    if(!studio){
      const legacy=makeTeaware(THREE,(geo,mat,name)=>{const mesh=new THREE.Mesh(geo,mat);mesh.name=name+' • fallback';scene.add(mesh);targets.push(mesh);return mesh;});
      for(const sign of [-1,1]){
        legacy.pot(sign*.92,.483,tableZ,sign<0?0x476570:0x915631);
        for(let i=0;i<6;i++)legacy.cup(i*.92-2.30,.448,tableZ+sign*.414,0xebdec4,.065);
      }
      legacy.finish();
    }
    for(const r of work)if(r.status==='rejected')console.warn('Studio asset unavailable',r.reason?.message);
    document.body.dataset.studio=lighting&&studio?'ready':'partial';
    document.body.dataset.bakedReceivers=String(lighting?.receivers||0);
    scene.dispatchEvent({type:'artready',asset:'studio'});
    fineEffects=get('quality').value!=='0.85';lighting?.setDetail(fineEffects);
    const scroll=hangingScroll(THREE,scene,chat,gallery,reduceMotion);
    syncMeeting({
      aim(show){
        if(renderer.xr.isPresenting||outside)return;
        refresh();
        if(show){camera.lookAt(0,2.19,-4.965);camera.updateMatrixWorld();dirty=true;}
      },
      tap(e){
        if(outside)return;
        const box=view.getBoundingClientRect();
        if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)return;
        handRay(e);scroll.activate(pointerRay.intersectObject(scroll.mesh,false)[0]?.uv);
      }
    });
    indexRoom(targets);
    if(campusEnabled)await startCampus(xrChat);
    pointerRay.firstHitOnly=true;
    resize(); new ResizeObserver(resize).observe(viewport);
    renderer.xr.addEventListener("sessionstart",()=>{stopWalking();chat.close();syncMeeting();});
    renderer.xr.addEventListener("sessionend",()=>{stopWalking();chat.close();syncMeeting();refresh();resize();});
    const steam=kettleSteam(THREE,scene);
    const eaves=createEaves(scene);
    const butterfly=createDreamButterfly(THREE,scene);
    get("pour-tea").disabled=false;
    get("pour-tea").onclick=pourTea;
    let lastSteamFrame=-1000;
    const timing=setupTiming(renderer,get("quality"),()=>xrHost?.detail?.());
    renderer.setAnimationLoop((time,frame)=>{
        if(renderer.xr.isPresenting) xrHost?.frame(time,frame); else walk(time);
        if(outside){
          if(!reduceMotion.matches&&!document.hidden&&time-lastOutside>=(fineEffects?33:83)){dirty=true;lastOutside=time;}
        }else{
        if(!document.hidden&&studio?.frame(time))dirty=true;
        if(scroll.frame(time))dirty=true;
        if(teaService.frame(time)) dirty=true;
        const mist=fineEffects && !reduceMotion.matches && get("quality").value!=="0.85" && !document.hidden;
        if(eaves(time,mist))dirty=true;
        if(butterfly.frame(time,mist && Math.abs(rig.position.z-tableZ)<5 && Math.abs(rig.position.x)<5))dirty=true;
        const closeToKettle=rig.position.z<4.5 && Math.abs(rig.position.x)<3.25;
        if(mist && closeToKettle && time-lastSteamFrame>=1000/20){lastSteamFrame=time;dirty=true;}
        steam(time,mist);
        }
        if(renderer.xr.isPresenting || dirty || timing.active()){
            if(outside)yard.frame(time,camera.getWorldPosition(viewer),reduceMotion.matches);
            renderer.render(currentScene(),outside&&overhead&&!renderer.xr.isPresenting?overhead:camera);
            if(grounds&&!renderer.xr.isPresenting){
                const {calls,triangles}=renderer.info.render;
                document.body.dataset.submitted=JSON.stringify({calls,triangles,pose:snapshot()});
            }
            if(document.body.dataset.artReady==="yes")opening.finish();
            dirty=false;
            timing.frame(time);
        }
    });
    document.body.dataset.ready="yes"; announce(outside?'Drag to look. Tap a path or choose a landmark.':'Tap a cushion to sit. Drag to look around.');
    xrHost=await setupXR({THREE,renderer,camera,rig,scene,targets,snapshot,dispatch,button:get("vr"),announce,chat:embeddedCampus?null:chat,xrChat:embeddedCampus?null:xrChat,scroll,voice,pourTea,service:studio,
        pickTargets:currentTargets,useTag,activeService:()=>!outside,pointersTo:(...items)=>{xrPointers.push(...items);currentScene().add(...items);},qualityDetail:on=>{fineEffects=on&&get("quality").value!=="0.85";lighting?.setDetail(fineEffects);},
        floorOK:locate,tier:()=>get("quality").value==="0.85"?"comfort":get("quality").value==="2"?"detail":"balanced"});
}
start().catch(error=>visibleError("Room setup needs attention. "+error.message));
