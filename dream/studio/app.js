import {rooms} from './academy/places.js';
import {entrances,approaching,groups,seating} from './campus/portals.js';
import {footsteps,roomPlan} from './academy/motion.js';
import {bindMap,atlasImage,titleOf,smallTitle} from './academy/map.js';
import {readingDesk} from './library/reader.js';
import {hasKiln} from './kiln/chapters.js';
import {inRoom} from './kiln/in-room.js';
import {campusFolio} from './academy/palm.js';
import {commonsChat} from './social/window.js';
import {makeTeaware} from './teaware.js';
import {drawRoom} from './academy/render.js';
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
import {cast} from './campus/cast.js';
import {makeCompanions} from './campus/companions/models.js';
import {conversation,wireCompanionHits} from './campus/companions/conversation.js';
import {viewpoint} from './campus/companions/viewpoint.js';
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
let teaService, studio, kiln, lighting, desktopHold, fineEffects=true;
const reduceMotion=window.matchMedia("(prefers-reduced-motion: reduce)");
function pourTea(){
  const offered=kiln?.pour();
  if(teaService?.pour(reduceMotion.matches)||offered){
    dirty=true;announce(offered?"Old Null refills your cup.":"Serving tea at the counter.");
  }
}
let world, state, renderer, xrHost, targets = [];
let dragYaw = 0, pitch = -0.10, lastTime = 0, activeDrag;
let remainderX = 0, remainderZ = 0;
const embeddedCampus=get('campus-bytes');
const params=new URLSearchParams(location.search);
const campusEnabled=!!embeddedCampus||location.protocol!=='file:';
let wing,desk,palm,social,outside=false,yard,grounds,overhead,doorRequest,meetingPanel,lastOutside=0;
let proprietor,talk,lastPourPose=0;
const zone=()=>wing?.data.id||(outside?'grounds':'tea');
const anchor=()=>{if(!world)return;const v=snapshot();return [zone(),v.x,v.eye,v.z];};
function soundArea(s){
   if(wing)return wing.data.id;
   if(!outside)return s.z<-5.67?'veranda':'tea';
   const {x,z}=s;
   if(x<-34&&z<-30)return 'atlas';
   if(x>8&&x<26&&z<-55.21)return 'terrace';
   if(x>27&&z<-27)return 'commune';
   if(x>=12&&z<-29)return 'moon';
   if(z<-49)return 'bank';
   if(x<-21&&z<-32)return 'bridge';
   if(z<-22)return 'pond';
   if(x<-13&&z>=11&&z<31)return 'garden';
   if(x>12&&z>=13&&z<29)return 'yard';
   if(z>30&&x<-5)return 'bus';
   if(z>26)return 'gate';
   if(z>=13)return 'atrium';
   return 'quad';
}
function openMap(){
  stopWalking();releaseGrip(false);
  if(renderer?.xr.isPresenting){palm?.open('map');return}
  const panel=get('illustration');
  if(!panel.open)panel.showModal();panel.scrollTop=0;
  atlasImage(panel).catch(()=>announce('Map illustration unavailable. The destination list below still works.'));
}
function focusView(){if(!renderer?.xr.isPresenting&&!chat.state.open&&!document.querySelector('dialog[open]'))view.focus({preventScroll:true})}
const viewer=new THREE.Vector3(),xrPointers=[];
function currentTargets(){return wing?.targets||(outside?yard.targets:targets);}
function currentScene(){return wing?.scene||(outside?yard.scene:scene);}
function locate(x,z){return wing?wing.move.clear(x,z):outside?grounds.clear(x,z):world.room_floor(x,z)===1;}
const descriptions={
 library:'Select a bookcase, a book or a chair. Look for a paper star at the Mapmaker’s Window.',
 foyer:'Walk to a door or tap its jade marker. The lanterns lead to five rooms.',
 lab:'Browse the experiment ledger or try a demonstration at the bench.',
 script:'Explore a manuscript, the printing room or the translation desk.',
 press:'Watch for the changing flight of birds on the drying prints. Open a case to read.',
 lexicon:'Two suspended rings meet here. Compare a glossary and a translation at the desk.',
 stars:'Look through the telescope or follow the stars on the wall.',
 commune:'You’re in the public lounge. Your neighbours’ homes are private.',
 fog:'Sit by a window and look down the valley.',
 commons:'Take a seat. See what is on the game shelf.'
};
const bookRooms={library:'main',script:'script',lab:'experiments',lexicon:'notes',press:'drafts',gallery:'quad',lecture:'essays',
 ink:'textbooks',fold:'textbooks',commune:'portraits',axioms:'main',stars:'main',foyer:'main'};
function redrawDoors(){
 const nav=get('annex-nav');
 nav.replaceChildren();nav.hidden=!wing;
 if(!wing)return;
 const item=(icon,title,fn)=>{
   const b=document.createElement('button'),i=document.createElement('b'),text=document.createElement('span');
   b.className='stop';b.type='button';i.lang='zh-Hant';i.textContent=icon;text.textContent=title;b.append(i,text);b.onclick=fn;nav.append(b)
 };
 for(const p of wing.data.portals){
   item(p.to==='out'?'出':smallTitle(p.to),p.to==='out'?'Exit · '+p.name:titleOf(p.to),()=>go(p.to));
 }
 const rack=bookRooms[zone()];
 if(rack)item('書','Browse shelves',()=>desk.shelf(rack));
}
function changeSpace(out,next=null){
    talk?.close();
    const old=wing;
    stopWalking();releaseGrip(false);if(chat.state.open)chat.close();if(desk?.state.open)desk.close();
    outside=out;wing=next;
    dragYaw=0;pitch=-.088;
    camera.far=out?206:70;camera.updateProjectionMatrix();
    currentScene().add(rig,meetingPanel,...xrPointers);
    if(old&&old!==wing)old.dispose();
    const hallHere=!out&&!wing;
    document.body.dataset.campus=out?'out':wing?'wing':'in';
    document.body.dataset.room=zone();
    const label=(q,t)=>{document.querySelector(q).textContent=t;};
    label('.edition',out?'THE HUNDRED SCHOOLS':wing?'DREAM CAMPUS':'RAIN PAVILION');
    const h=document.querySelector('h1'),em=document.createElement('em');em.lang='zh-Hant';
    h.textContent=out?'The Red Chamber':wing?wing.data.name:'Tea House';em.textContent=out?'紅樓':wing?wing.data.han:'茶館';h.append(em);
    label('.intro',out?'Choose a path at the Signpost. Look for a jade door with an arrow to enter.':wing?descriptions[zone()]||'Choose a seat or open a book. The jade marks lead to other rooms.':'The Quadrangle is south. Follow the east aisle behind the shelves to the pond.');
    label('.plan small',out?'Campus · north up':wing?'Room · entry below':'Hall · north up');
    label('.foot span:last-child',embeddedCampus?'Offline preview':'Dream');
    get('campus-nav').hidden=!out;get('campus-exits').hidden=!hallHere;
    get('room-nav').hidden=!hallHere;seatChoice.parentElement.hidden=out;
    get('pour-tea').hidden=get('reset-service').hidden=!hallHere;
    redrawDoors();
    if(!out){
      get('seat-label').textContent=wing?'Choose a seat':'Choose a cushion';
      seatChoice.length=1;
      for(let i=1;i<=(wing?wing.data.seats.length:16);i++)seatChoice.add(new Option(wing?i+' · '+seatName(i):seatName(i),String(i)));
      seatChoice.parentElement.hidden=seatChoice.length<2;
    }
    view.setAttribute('aria-label',out?'Campus. Select a path, jade arrow or character. Enter talks to a nearby character.':wing?wing.data.name+'. Select a seat, display or jade door.':'Tea House. Tap cushions to sit or a doorway plaque to go outside.');
    refresh();resize();social?.travel();focusView();
    kiln?.room(hallHere?snapshot():null);
}
function cancelCrossing(){
 doorRequest?.abort();doorRequest=null;get('door-light').hidden=true;
}
function travel(id){
    talk?.close();
    if(!grounds||!grounds.jump(id))return;
    cancelCrossing();
    stopWalking();
    if(!outside)changeSpace(true);
    dragYaw=0;pitch=seating(id)?-.12:id===15?0:id===6?.161:id===2?.157:id===3?.131:(id===4||id===5)?.282:[0,1,14].includes(id)?.054:-.055;
    refresh();social?.garden.anchor(true);focusView();
    announce(names[id]+(seating(id)?' · seated.':id===6?' · Tap the door to enter.':''));
}
// The sightline runs between the east benches. On a narrow display step
// back before composing the group. Never move someone who has already
// started watching, even if the window is resized or they enter XR.
function watchRally(){
  if(!grounds)return;
  const span=renderer.xr.isPresenting?1:camera.aspect*Math.tan(camera.fov*Math.PI/360);
  const [a,b,yaw,down]=span>=.65?[1020,115,2.1785,-.158]:
                       span>=.455?[1113,-32,2.283,-.114]:[1253,-242,2.3645,-.077];
  travel(5);
  if(!grounds.dispatch(2,a,b))return;
  const turn=Math.round(yaw/(Math.PI/6));
  grounds.dispatch(4,turn-grounds.snap().turn);
  dragYaw=yaw-turn*Math.PI/6;
  pitch=grounds.snap().low?-.045:down;
  refresh();social?.garden.anchor(true);
  announce('Afternoon Cup · Watch Sunny and his parents play.');
}
async function go(id){
 if(id==='rally')return watchRally();
 if(typeof id==='number')return travel(id);
 if(id==='out')return travel(entrances[zone()]?.[4]??3);
 if(id==='terrace')return travel(17);
 if(id==='tea'||id==='rear'){
   if(!outside||Math.abs(grounds.snap().z+(id==='tea'?14:26))>6)travel(id==='tea'?6:17);
   return enterHall(id==='rear');
 }
 if(!Object.hasOwn(rooms,id)||id==='veranda'||!grounds)return;
 cancelCrossing();
 const ctl=doorRequest=new AbortController(),prior=zone(),low=snapshot().low;
 stopWalking();releaseGrip(false);
 const notice=get('door-light');notice.textContent='Entering '+titleOf(id)+'…';notice.hidden=false;
 announce(notice.textContent);
 let dest;
 try{
   dest=await drawRoom(id);
   if(ctl.signal.aborted||chat.state.open){dest.dispose();return}
   dest.move=footsteps(grounds.w,dest.data,prior,low);
   changeSpace(false,dest);announce(dest.data.name+' · Tap a door, seat or exhibit.');
 }catch(e){
    if(dest&&dest!==wing)dest.dispose();
    if(!ctl.signal.aborted){announce('Could not load '+titleOf(id)+'. Try the door again.');console.error('Room load',id,e.message)}
 }finally{if(doorRequest===ctl){notice.hidden=true;doorRequest=null}}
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
    state=world.room_next(state,2,rear?480:0,rear?-806:543);
    if(rear)for(let i=0;i<6;i++)state=world.room_next(state,4,1,0);
    if(grounds.snap().low)state=world.room_next(state,6,1,0);
    changeSpace(false);
    announce(rear?'The Quadrangle is straight ahead.':'Walk through the right end of the shelves to the pond gallery.');
}
const directory=cast.slice().sort((a,b)=>a.name.localeCompare(b.name,'en'));
function findCompanion(person){
  if(!grounds||!person)return;
  const viewAt=viewpoint(THREE,grounds.w,person,yard.targets,grounds.snap().low);
  travel(viewAt.stop);
  const {a,b,yaw}=viewAt;
  if(a!=null&&grounds.dispatch(2,a,b)){
    const steps=Math.round(yaw/(Math.PI/6));
    grounds.dispatch(4,steps-grounds.snap().turn);
    dragYaw=yaw-steps*Math.PI/6;
    pitch=viewAt.pitch;
    refresh();social?.garden.anchor(true);
  }
  const guide=person.space==='tea'?'Use the Tea House door to check access.':
    a==null?'Look for this landmark.':'Tap the character or press Enter when prompted.';
  announce(person.name+' · '+person.landmark+'. '+guide);
}
function useTag(tag){
    if(tag.kiln&&kiln){kiln.open();return true}
    if(tag.destination!=null){travel(tag.destination);return true;}
    if(tag.map){openMap();return true}
    if(tag.shelf){desk.shelf(tag.shelf);return true}
    if(tag.folio){desk.show(tag.folio);return true}
    if(tag.companion)return !!talk?.begin(tag.companion);
    if(!tag.portal&&!tag.to)return false;
    go(tag.to||tag.portal);return true;
}
// The traditional Tea House edition has no travel folio. It still gets the
// identical local greeting and reply surface, without adding rooms or services.
function startConversations(){
  const blank=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:THREE.DoubleSide});
  function teaHit(x,y,z,w,h,d,yaw,data){
    const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),blank);
    o.position.set(x,y,z);o.rotation.y=yaw;o.userData=data;o.updateMatrixWorld();
    targets.push(o);return o;
  }
  proprietor=makeCompanions(THREE,scene,cast.filter(p=>p.space==='tea'),teaHit,()=>0);
  proprietor.indoor=true;
  wireCompanionHits(proprietor,targets);
  if(hasKiln&&grounds&&!embeddedCampus){
    kiln=inRoom({
      scene,studio,renderer,targets,viewport,announce,hit:teaHit,reduce:reduceMotion,redraw:()=>dirty=true,
      xr:()=>renderer.xr.isPresenting,openPalm:()=>palm.open('kiln'),focus:focusView,
      canOpen:()=>!doorRequest&&!overhead&&!chat.state.open&&!desk?.state.open,
      pause:value=>{
        if(value){
          stopWalking();releaseGrip(false);talk?.close();
          controls.hidden=true;get('settings').setAttribute('aria-expanded','false');
        }
        social.pause(value||chat.state.open);dirty=true;
      },
      serve:()=>{
        proprietor.serve();dirty=true;
        const s=snapshot();
        if(s.seat&&s.seat<=12&&!renderer.xr.isPresenting){dragYaw=0;pitch=-.655;refresh()}
      }
    });
    const activity=document.createElement('optgroup');activity.label='Play at your own pace';
    activity.append(new Option('A cup for the crossing · Make a cup','kiln'));
    get('places').firstElementChild.after(activity);
  }
  if(!palm){
    palm=campusFolio(THREE,{social,session:()=>renderer.xr.getSession(),offline:true,talkOnly:true});
    scene.add(palm.mesh,palm.icon);
  }
  talk=conversation(THREE,{
    camera,palm,companions:()=>outside?yard.companions:proprietor,targets:currentTargets,
    immersive:()=>renderer.xr.isPresenting,
    active:()=>!wing&&!overhead&&!doorRequest&&!chat.state.open&&!desk?.state.open&&!kiln?.visible,
    kiln:kiln?kiln.open:null,
    stop:()=>{stopWalking();releaseGrip(false)},focus:focusView,read:id=>desk?.show(id),redraw:()=>dirty=true,
    serve:()=>{if(!wing&&!outside){proprietor.serve();pourTea()}}
  });
  talk.suggest();
}
async function startCampus(xrChat){
    const bytes=embeddedCampus?Uint8Array.from(atob(embeddedCampus.textContent.trim()),c=>c.charCodeAt(0)):await (await fetch(typeof __CAMPUS_WASM__==='string'?__CAMPUS_WASM__:'./campus.wasm')).arrayBuffer();
    const {instance}=await WebAssembly.instantiate(bytes,{});
    grounds=makeWalk(instance.exports);
    yard=await campusView(THREE);meetingPanel=xrChat.mesh;
    yard.scene.addEventListener('artready',()=>{dirty=true;talk?.suggest();});
    document.body.dataset.campusGeometry=JSON.stringify(yard.metrics);
    document.title='The Red Chamber · Hundred Schools';
    const rear=await drawRoom('veranda');
    scene.add(...rear.scene.children.slice());targets.push(...rear.targets);
    doorMarkers(THREE,scene,targets);
    desk=readingDesk({inVR:()=>!!renderer?.xr.isPresenting,stop:()=>{stopWalking();releaseGrip(false)},
       focus:focusView,notify:visible=>{dirty=true;if(visible&&renderer?.xr.isPresenting)palm?.open('reading')}});
    const atlas=get('illustration');bindMap(atlas,go,id=>desk.shelf(id),focusView);
    palm=campusFolio(THREE,{desk,social,atlas,visit:go,directory,findCompanion,session:()=>renderer.xr.getSession(),kiln:()=>kiln,offline:!!embeddedCampus,meeting:()=>chat.toggle()});
    xrPointers.push(palm.mesh,palm.icon);
    const seen=new Set();
    for(const [name,ids] of groups){
       const group=document.createElement('optgroup');group.label=name;
       for(const id of ids){
          if(seen.has(id))continue;
          seen.add(id);group.append(new Option(titleOf(id),String(id)));
       }
       get('places').append(group);
    }
    const castList=document.createElement('optgroup');castList.label='Find a character';
    for(const p of directory)castList.append(new Option(p.name+' · '+p.landmark,'companion:'+p.id));
    get('places').append(castList);
    get('places').onchange=e=>{
      const v=e.target.value;e.target.value='';
      if(v==='kiln'){kiln?.open();return}
      if(v.startsWith('companion:'))findCompanion(directory.find(p=>p.id===v.slice(10)));
      else if(v!=='')go(/^\d+$/.test(v)?Number(v):v);
    };
    get('go-tea').onclick=()=>{travel(6);enterHall();};
    get('go-pond').onclick=()=>travel(20);
    get('back-campus').onclick=()=>travel(16);get('back-pond').onclick=()=>travel(17);
    get('atlas').onclick=openMap;
    if(embeddedCampus){get('meeting-toggle').hidden=true;get('meeting-window').hidden=true;}
    if(params.has('survey')&&!embeddedCampus&&location.hostname==='127.0.0.1'){
      overhead=new THREE.OrthographicCamera(-74,74,58,-58,.1,200);
      overhead.position.set(0,98,-13);overhead.up.set(0,0,-1);overhead.lookAt(0,0,-13);yard.scene.fog=null;
    }
    changeSpace(true);
}
const chat=createChatModel(get('campus-bytes')?{online:false}:{});
const voice=voiceNotes(chat);
const gallery=createGallery(chat,voice),input=questInput(chat,()=>renderer?.xr.getSession());
const syncMeeting=bindMeetingWindow(chat,()=>!!renderer?.xr.isPresenting,{gallery,voice});
chat.listen(s=>{social?.pause(s.open);if(s.open){talk?.close();stopWalking();releaseGrip(false);cancelCrossing();palm?.close();}dirty=true;});
window.addEventListener("pagehide",()=>{chat.close();chat.disconnect();});
const scene = new THREE.Scene();
const loadedArt = new Set();
scene.addEventListener("artready",event=>{
    if(event.asset==='residents'){dirty=true;talk?.suggest();return;}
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
    if(wing)return wing.move.snap();
    if(outside)return grounds.snap();
    return {x: ((state & 2047) - 640) / 100, z: (((state >>> 11) & 2047) - 1024) / 100,
        seat: ((state >>> 22) & 15)===15&&(state&2047)===622?16:(state >>> 22) & 15, turn: (state >>> 26) & 15, low: (state >>> 30) === 1, eye: world.room_eye(state) / 100};
}
function seatName(seat) {
    if(wing)return wing.data.seats[seat-1]?.title||'Reading seat';
    if(seat>=15)return seat===15?"Pond gallery · west cushion":"Pond gallery · east cushion";
    if (seat >= 13) return seat === 13 ? "West reading mat" : "East reading mat";
    return "Long Table · cushion " + seat;
}
for (let seat = 1; seat <= (campusEnabled?16:14); seat++) seatChoice.add(new Option(seatName(seat), String(seat)));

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
    if(wing)return roomPlan(context,w,h,wing.data,s,dragYaw);
    const {door,halfWidth,deckEnd}=hall,back=campusEnabled?hall.north:hall.back;
    const scale = Math.min(w/(halfWidth*2+1),h/(deckEnd-back+1));
    context.translate(w/2,(.5-back)*scale); context.scale(scale,scale);
    context.lineWidth = .12; context.strokeStyle = "#808473";
    context.strokeRect(-halfWidth,back,halfWidth*2,door-back);
    context.strokeRect(-4.8,door,9.6,deckEnd-door);
    context.fillStyle = "#eeeadd"; context.fillRect(-1.8,door-.16,3.6,.32);
    context.fillStyle = "#aaa48e";
    if(campusEnabled){
    context.fillRect(-6.57,hall.back,10.528,.676);context.fillRect(5.731,hall.back,.87,.676);
    context.fillRect(-2.5,-8.46,1.04,.954);context.fillRect(-.7,-8.46,1.04,.954);
    context.fillStyle = "#eeeadd";context.fillRect(3.91,back-.16,1.81,.32);context.fillStyle="#aaa48e";
    }else context.fillRect(-6.57,hall.back,13.14,.676);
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
    if(!outside&&!wing)kiln?.seat(s);
    document.body.dataset.pose = JSON.stringify(s);
    social?.score.place(soundArea(s));
    const name = outside?grounds.title():s.seat ? seatName(s.seat) :wing ? wing.data.name : s.z >= hall.door ? "Patio entrance" : s.z< -5.68 ? "Pond gallery" : "Main hall";
    get("location").textContent = name; get("rise").hidden = !s.seat; get("low").checked = s.low;
    seatChoice.value = s.seat ? String(s.seat) : "";
    const place = s.seat > 12 ? "reading" : s.seat ? "table" : s.z >= hall.door ? "patio" : "";
    document.querySelectorAll("#room-nav .stop").forEach(b => {
        b.classList.toggle("current",b.dataset.place === place);
        b.setAttribute("aria-pressed", String(b.dataset.place === place));
    });
    if (!renderer?.xr.isPresenting) {
        rig.position.set(s.x, 0, s.z); rig.rotation.set(0,s.turn*Math.PI/6+dragYaw,0);
        camera.position.set(0,s.eye,0); camera.rotation.set(pitch,0,0,"YXZ");
    }
    drawPlan(s);
    talk?.suggest();
}
function dispatch(op,a=0,b=0) {
    if (!world || ![op,a,b].every(i=>Number.isInteger(i) && i>=-2147483648 && i<=2147483647)) return false;
    if(wing){
       if(doorRequest&&op!==4)return false;
       const moved=wing.move.dispatch(op,a,b);
       if(op!==1)remainderX=remainderZ=0;
       if(moved&&(op===3||op===0)){dragYaw=0;pitch=op===3?-.146:-.085}
       if(moved)refresh();
       const to=op===1&&wing.move.threshold(a,b);if(to)go(to);
       return moved;
    }
    if(outside){
      if(op===3){travel(a);return true;}
      if(doorRequest&&op!==4)return false;
      const moved=grounds.dispatch(op,a,b);
      if(moved)refresh();
      const entry=op===1&&approaching(snapshot(),a,b);if(entry)go(entry);
      return moved;
    }
    const next = world.room_next(state,op,a,b);
    if (next < 0 || (!campusEnabled&&((next>>>11)&2047)-1024 < -494)) return false;
    const changed = next !== state;
    state = next;
    if(grounds&&op===1){
      const {x,z,seat}=snapshot();
      if(!seat && b>0 && Math.abs(x)<1.55 && z>=7.45){travel(16);return true;}
      if(!seat && b<0 && Math.abs(x-4.8)<.84 && z<=-8.73){travel(17);return true;}
    }
    if(changed&&(op===0||op===2||op===3||op===4||op===5))releaseGrip(false);
    if (op !== 1) { remainderX=0; remainderZ=0; }
    if (op === 0 || op === 3) {dragYaw=0; pitch=op===3 ? a>=15?.133:-.14 : -.10;}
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
    talk?.suggest();
}
// Keep the toolbar and browser dialogs in the same fullscreen element as the canvas.
{
    const button=get("focus-room"), note=get("focus-note"), root=document.documentElement;
    const enter=root.requestFullscreen || root.webkitRequestFullscreen;
    const leave=document.exitFullscreen || document.webkitExitFullscreen;
    const current=()=>document.fullscreenElement || document.webkitFullscreenElement;
    const supported=()=>enter && leave && (document.fullscreenEnabled ?? document.webkitFullscreenEnabled ?? true);
    let mode="window", pending=false, changes=0, timer;
    function notify(message) {
        clearTimeout(timer);
        note.textContent=message;
        note.style.padding="5px 12px";
        timer=setTimeout(()=>{note.textContent="";note.style.padding="0";},3200);
    }
    function reflect(next) {
        const active=next!=="window";
        const theater=next==="theater" || (!active && !supported());
        const label=theater?"Theater mode":"Fullscreen";
        button.setAttribute("aria-label",label);
        button.title=(active?"Exit ":"Enter ")+label.toLowerCase()+(active?" (Esc)":"");
        button.setAttribute("aria-pressed",String(active));
        get("focus-out").setAttribute("display",active?"none":"inline");
        get("focus-in").setAttribute("display",active?"inline":"none");
        document.body.classList.toggle("room-full",active);
        if(next===mode)return;
        ++changes;
        mode=next;
        resize();
        notify(next==="theater"?"Fullscreen unavailable. Theater mode is on. Press Esc to exit.":
            active?"Fullscreen on. Press Esc to exit.":"Window view restored.");
    }
    function syncScreen() {
        if(current()===root)reflect("fullscreen");
        else if(mode==="fullscreen")reflect("window");
    }
    document.addEventListener("fullscreenchange",syncScreen);
    document.addEventListener("webkitfullscreenchange",syncScreen);
    button.onclick=async()=>{
        if(pending || renderer?.xr.isPresenting)return;
        if(mode==="theater")return reflect("window");
        const exiting=current()===root;
        if(!exiting && !supported())return reflect("theater");
        const before=changes;
        pending=true;
        try {
            if(exiting)await leave.call(document);
            else await enter.call(root);
            syncScreen();
            if(!exiting && !current() && before===changes)reflect("theater");
        } catch {
            if(exiting && current()===root)notify("Use your browser’s fullscreen control or Esc to exit.");
            else if(!exiting && !current() && before===changes)reflect("theater");
            else syncScreen();
        } finally {pending=false;}
    };
    // Native Escape belongs to the browser. In the fallback, dialogs get first refusal.
    document.addEventListener("keydown",event=>{
        if(mode==="theater" && event.key==="Escape" && !event.defaultPrevented &&
           !event.repeat && !event.isComposing && !renderer?.xr.isPresenting && !document.querySelector("dialog[open]")){
            reflect("window");
        }
    });
    reflect(current()===root?"fullscreen":"window");
}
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
document.querySelectorAll("#room-nav .stop").forEach(b=>b.onclick=()=>{
    if(b.dataset.place==="patio") visit(0); else visit(3,b.dataset.place==="table"?3:13);
});
view.addEventListener("keydown",event=>{
    const {code,repeat}=event;
    if(code==="Escape" || event.metaKey || event.altKey || event.ctrlKey || event.isComposing){
        stopWalking();releaseGrip(false);
        return;
    }
    if(document.hidden || document.activeElement!==view || renderer?.xr.isPresenting) return;
    if(code==="Enter"&&!repeat&&talk?.nearby()){event.preventDefault();return;}
    if(code==="KeyK"&&kiln){event.preventDefault();if(!repeat)kiln.open();return;}
    if(code==="KeyL"){event.preventDefault();if(!repeat)desk?.shelf(bookRooms[zone()]||'main');return;}
    if(code==="KeyT"||code==="KeyM"){event.preventDefault();if(!repeat){if(code==='KeyM')openMap();else social?.toggle()}return;}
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
// A touch pointerup precedes the browser's compatibility mouse events.
// Open a modal only on the final click so a tap cannot press or defocus it.
let touchTap=null;
view.onpointerdown=e=>{
    touchTap=null;
    if(!world || !renderer || renderer.xr.isPresenting || e.button!==0 || !e.isPrimary) return;
    view.focus({preventScroll:true}); view.setPointerCapture(e.pointerId);
    if(!outside&&!wing&&studio&&!chat.state.open){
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
view.onpointerup=e=>{
    if(!e.isPrimary)return;
    if(desktopHold){releaseGrip();return;}
    const tap=activeDrag&&!activeDrag.moved;
    activeDrag=null;
    if(!tap)return;
    if(e.pointerType==='touch')touchTap={clientX:e.clientX,clientY:e.clientY,at:e.timeStamp};
    else pointAt(e);
};
view.addEventListener('click',e=>{
    const p=touchTap;touchTap=null;
    if(p&&e.timeStamp-p.at<750&&e.detail&&world&&renderer&&!renderer.xr.isPresenting)pointAt(p);
});
view.onpointercancel=()=>{touchTap=null;activeDrag=null;releaseGrip(false)};
view.addEventListener('lostpointercapture',()=>{if(desktopHold)releaseGrip(false);});
function visibleError(message) {
    opening.fail();
    get("viewport-error").hidden=false; get("viewport-error").textContent=message; announce(message);
}
async function start() {
    const inline=document.getElementById("world-bytes");
    const bytes=inline ? Uint8Array.from(atob(inline.textContent.trim()),c=>c.charCodeAt(0)) : await (await fetch(typeof __ROOM_WASM__==='string'?__ROOM_WASM__:'./world.wasm')).arrayBuffer();
    const {instance}=await WebAssembly.instantiate(bytes,{});
    world=instance.exports;
    if(world.room_abi(0)!==2)throw new Error("This room needs version 2 of its world module.");
    state=world.room_next(0,0,0,0);opening.mark("world"); refresh();
    try {renderer=new THREE.WebGLRenderer({canvas:view,antialias:true,powerPreference:"high-performance"});}
    catch {document.body.dataset.ready="text"; refresh(); new ResizeObserver(()=>drawPlan(snapshot())).observe(get("plan")); visibleError("3D graphics are unavailable here. The seat selector and floor plan still work.");return;}
    ({targets}=buildRoom(THREE,scene,{movableService:true,pondGallery:campusEnabled}));
    teaService=createTeaPour(THREE,scene);
    opening.mark("geometry");
    const xrChat=createXRChat(THREE,scene,chat,{gallery,voice,input});
    targets.push(...teaService.targets);
    const work=await Promise.allSettled([lightStudio(scene,renderer),createStudioService(scene,renderer)]);
    if(work[0].status==='fulfilled')lighting=work[0].value;
    if(work[1].status==='fulfilled'){studio=work[1].value;targets.push(...studio.targets);get('reset-service').disabled=false;get('reset-service').onclick=()=>{releaseGrip(false);studio.reset();kiln?.sync();dirty=true;announce('The tea service is back in place.');};}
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
        if(renderer.xr.isPresenting||outside||wing)return;
        refresh();
        if(show){camera.lookAt(0,2.19,-4.965);camera.updateMatrixWorld();dirty=true;}
      },
      tap(e){
        if(outside||wing)return;
        const box=view.getBoundingClientRect();
        if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)return;
        handRay(e);scroll.activate(pointerRay.intersectObject(scroll.mesh,false)[0]?.uv);
      }
    });
    indexRoom(targets);
    social=commonsChat({anchor,refresh:()=>dirty=true,stop:stopWalking,isXR:()=>!!renderer?.xr.isPresenting,
       available:!embeddedCampus&&campusEnabled,focus:()=>view.focus({preventScroll:true}),atlas:openMap,announce});
    if(campusEnabled)await startCampus(xrChat);
    startConversations();
    pointerRay.firstHitOnly=true;
    resize(); new ResizeObserver(resize).observe(viewport);
    renderer.xr.addEventListener("sessionstart",()=>{
      kiln?.leave();talk?.close();talk?.suggest();
      stopWalking();chat.close();syncMeeting();social.audio.off();social.toggle(false);
      if(desk?.state.open)desk.close();
      const map=get('illustration');if(map?.open)map.close();
    });
    renderer.xr.addEventListener("sessionend",()=>{stopWalking();chat.close();palm?.suspend();syncMeeting();social.render();refresh();resize();});
    const steam=kettleSteam(THREE,scene);
    const eaves=createEaves(scene);
    const butterfly=createDreamButterfly(THREE,scene);
    get("pour-tea").disabled=false;
    get("pour-tea").onclick=pourTea;
    let lastSteamFrame=-1000;
    const timing=setupTiming(renderer,get("quality"),()=>xrHost?.detail?.());
    renderer.setAnimationLoop((time,frame)=>{
        if(kiln?.visible&&!renderer.xr.isPresenting)return;
        if(renderer.xr.isPresenting) xrHost?.frame(time,frame); else walk(time);
        if(outside){
          if(!reduceMotion.matches&&!document.hidden&&time-lastOutside>=(fineEffects?33:83)){dirty=true;lastOutside=time;}
        }else if(!wing){
        if(proprietor&&!reduceMotion.matches&&!document.hidden&&rig.position.z<3.25&&time-lastPourPose>41){dirty=true;lastPourPose=time;}
        if(!document.hidden){
          const moved=studio?.frame(time);
          if(kiln?.frame(time,moved)||moved)dirty=true;
        }
        if(scroll.frame(time))dirty=true;
        if(teaService.frame(time)) dirty=true;
        const mist=fineEffects && !reduceMotion.matches && get("quality").value!=="0.85" && !document.hidden;
        if(eaves(time,mist))dirty=true;
        if(butterfly.frame(time,mist && Math.abs(rig.position.z-tableZ)<5 && Math.abs(rig.position.x)<5))dirty=true;
        const closeToKettle=rig.position.z<4.5 && Math.abs(rig.position.x)<3.25;
        if(mist && closeToKettle && time-lastSteamFrame>=1000/20){lastSteamFrame=time;dirty=true;}
        steam(time,mist);
        }
        if(grounds && social?.step(currentScene(),snapshot(),time,reduceMotion.matches))dirty=true;
        if(renderer.xr.isPresenting || dirty || timing.active()){
            if(outside)yard.frame(time,camera.getWorldPosition(viewer),reduceMotion.matches,overhead?15:fineEffects?(renderer.xr.isPresenting?.92:1):.65);
            else if(!wing)proprietor?.update(time,camera.getWorldPosition(viewer),reduceMotion.matches);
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
    xrHost=await setupXR({THREE,renderer,camera,rig,scene,targets,snapshot,dispatch,button:get("vr"),announce,chat:embeddedCampus?null:chat,xrChat:embeddedCampus?null:xrChat,palm,scroll,voice,pourTea,service:studio,
        pickTargets:currentTargets,useTag,activeService:()=>!outside&&!wing,pointersTo:(...items)=>{xrPointers.push(...items);currentScene().add(...items);},qualityDetail:on=>{fineEffects=on&&get("quality").value!=="0.85";lighting?.setDetail(fineEffects);},
        floorOK:locate,tier:()=>get("quality").value==="0.85"?"comfort":get("quality").value==="2"?"detail":"balanced"});
}
start().catch(error=>visibleError("Room setup needs attention. "+error.message));
