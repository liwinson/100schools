export {review} from './terraces.mjs';
// Runs in Chromium with two synthetic tracked pointers. No headset or
// public network. Ray transforms, desktop room model, canvas and menu are real.
import * as T from 'three';
import {handWheel} from '../kiln/hand-wheel.js';
import {asCup} from '../kiln/guest.mjs';
import {horizon} from '../campus/clouds.js';
import {setupXR} from '../xr.js';
import {readingDesk} from '../library/reader.js';
import {campusFolio,foldLines} from '../academy/palm.js';
import {commonsChat} from '../social/window.js';
import {cast} from '../campus/cast.js';
import {conversation,wireCompanionHits} from '../campus/companions/conversation.js';


const assert=(ok,what)=>{if(!ok)throw Error(what)};
const later=()=>new Promise(r=>setTimeout(r,15));
export async function setup(){
 const scene=new T.Scene(),rig=new T.Group(),camera=new T.PerspectiveCamera();
 const space=new EventTarget(),session=new EventTarget(),button=document.createElement('button');
 button.textContent='Enter VR';scene.add(rig);rig.add(camera);
 const inputs=['left','right'].map(handedness=>({handedness,targetRayMode:'tracked-pointer',targetRaySpace:{},
    gamepad:{mapping:'xr-standard',axes:[0,0,0,0],buttons:Array.from({length:6},()=>({pressed:false}))}}));
 Object.assign(session,{inputSources:inputs,visibilityState:'visible',isSystemKeyboardSupported:true,
   requestReferenceSpace:async()=>space,end:async()=>session.dispatchEvent(new Event('end'))});
 Object.defineProperty(navigator,'xr',{value:{isSessionSupported:async()=>true,requestSession:async()=>session}});
 const renderer={xr:{setFramebufferScaleFactor(){},setReferenceSpaceType(){},setSession:async()=>{},
    getReferenceSpace:()=>space,getBaseLayer:()=>null,getFoveation:()=>.5}};
 const nearWall=new T.Mesh(new T.BoxGeometry(18,10,.1));nearWall.userData={pourTea:true};
 nearWall.position.set(2,1.6,2.25);scene.add(nearWall);scene.updateMatrixWorld(true);
 let calls=[],sent=[],trip,location={x:2,z:2.5,turn:0,eye:1.61,seat:3,room:'library'},palm;
 const atlas=document.getElementById('illustration');
 const social=commonsChat({anchor:()=>['library',2,1.61,2.5],isXR:()=>true,refresh(){},focus(){},stop(){},atlas(){},announce(){}});
 const guest=social.garden.state;
 // Browser UI test only. The independent worker suite exercises real sockets.
 social.join=()=>{guest.mode='live';guest.self={id:'s',name:'Fern 123'};social.render()};
 social.garden.say=t=>{sent.push(t);return true};
 let headset=true;
 const desk=readingDesk({inVR:()=>headset,notify:open=>{if(headset&&open)palm.open('reading')},stop(){},focus(){}});
 const chat={state:{open:false},toggle(){this.state.open=!this.state.open;social.pause(this.state.open)},close(){this.state.open=false;social.pause(false)}};
 const directory=cast.slice().sort((a,b)=>a.name.localeCompare(b.name,'en')),found=[];
 let handmade=null;
 const pottery={paint:handWheel({current:()=>handmade,inside:()=>true,ready:()=>true,
   apply:v=>{handmade=v&&asCup(v).r}})};
 palm=campusFolio(T,{desk,social,kiln:()=>pottery,visit:id=>trip=id,atlas,session:()=>session,meeting:()=>chat.toggle(),
   directory,findCompanion:person=>found.push(person.id)});
 scene.add(palm.mesh,palm.icon);
 const canvas=palm.mesh.material.map.image,g=canvas.getContext('2d');
 const draw=g.fillText.bind(g);
 let labels=[];
 g.fillText=(t,x,y)=>{if(t==='Map'&&y<100)labels=[];labels.push({t,x,y});draw(t,x,y)};
 const xrChat={mesh:new T.Mesh(),hide(){},update(){this.mesh.visible=chat.state.open}};
 const worldTargets=[nearWall];let talk;
 const host=await setupXR({THREE:T,scene,rig,camera,renderer,button,chat,xrChat,palm,
   targets:worldTargets,useTag:t=>!!(t.companion&&talk?.begin(t.companion)),snapshot:()=>({...location}),dispatch:(op,n)=>calls.push(op===4?'turn:'+n:'room'),pourTea:()=>calls.push('pour')});
 button.click();await later();assert(button.textContent==='Exit VR','XR session');
 const origin=new T.Vector3(.35,1.61,-.12),head=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),.35);
 const controller=new T.Quaternion(),frame={session,getViewerPose:()=>({transform:{position:origin,orientation:head}}),
      getPose:()=>({transform:{position:origin,orientation:controller}})};
 let time=0;
 const tick=()=>host.frame(time+=310,frame);
 const press=(i=0,j=4)=>{const button=inputs[i].gamepad.buttons[j];button.pressed=true;tick();button.pressed=false;tick()};
 const select=()=>session.dispatchEvent(Object.assign(new Event('select'),{frame,inputSource:inputs[0]}));
 const aim=(x,y)=>{
    const hit=new T.Vector3((x/1200-.5)*1.24,(.5-y/820)*1.24*820/1200,0);
    const target=rig.worldToLocal(palm.mesh.localToWorld(hit));
    controller.setFromUnitVectors(new T.Vector3(0,0,-1),target.sub(origin).normalize());
    tick();select();tick();
 };
 function tap(label){
   const b=labels.findLast(a=>a.t===label);
   if(!b)throw Error(label+' missing in '+labels.slice(-22).map(l=>l.t).join(','));
   aim(b.x,b.y);
 }
 const picture=()=>canvas.toDataURL('image/jpeg',.95);
 const words='山河天地'.repeat(140);
 assert(foldLines([words],line=>line.length,8).join('')===words,'unbroken text');
 tick();press();
 for(let i=0;i<300&&!atlas.querySelector('img').naturalWidth;i++)await later();
 await atlas.querySelector('img').decode();await later();tick();
 assert(palm.mesh.visible&&!chat.state.open,'left X');
 const pictures={map:picture()};
 // A plate rendered early with depthWrite=false was cut out by the sky at
 // order 650 wherever there was no roof. Compare the actual canvas pixels.
 const gl=new T.WebGLRenderer({preserveDrawingBuffer:true,antialias:false});
 gl.setSize(600,410,false);
 const testScene=new T.Scene(),eye=new T.PerspectiveCamera(60,600/410,.025,300);
 const sheet=palm.mesh.clone();sheet.position.set(0,0,-.82);sheet.quaternion.identity();
 testScene.add(sheet);
 const read=()=>{
   gl.render(testScene,eye);
   const t=gl.getContext(),pixels=new Uint8Array(600*410*4);
   t.readPixels(0,0,600,410,t.RGBA,t.UNSIGNED_BYTE,pixels);
   return pixels;
 };
 const baseline=read();
 await horizon(T,testScene);
 const wisp=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({
   color:0xe7a366,transparent:true,opacity:.61,depthWrite:false
 }));
 wisp.renderOrder=8;wisp.position.z=-1.2;testScene.add(wisp);
 const final=read();
 let matched=0,changed=0,spread=0;
 for(let y=0;y<410;y++)for(let x=0;x<600;x++){
   const i=4*(y*600+x);
   if(x<36||x>=564||y<26||y>=384){
     if(final[i]!==baseline[i])changed++;continue;
   }
   spread=Math.max(spread,final[i]);
   assert(final[i]===baseline[i]&&final[i+1]===baseline[i+1]&&final[i+2]===baseline[i+2],
      'Map or tab occluded at '+x+','+y+' before '+baseline.slice(i,i+3)+' after '+final.slice(i,i+3));matched++;
 }
 assert(spread>155&&matched>180000&&changed>2000,'Incomplete sky control');
 assert(scene.children.some(o=>o.isLine&&o.visible&&o.renderOrder>sheet.renderOrder&&
    o.material.transparent&&!o.material.depthTest),'Hand ray below the map');
 pictures.sky=gl.domElement.toDataURL('image/jpeg',.95);
 gl.dispose();
 const start=palm.mesh.position.clone();origin.x+=.15;tick();
 assert(palm.mesh.position.distanceTo(start)===0,'stationary surface');
 session.dispatchEvent(Object.assign(new Event('squeeze'),{inputSource:inputs[0]}));
 inputs[0].gamepad.axes[2]=.92;tick();inputs[0].gamepad.axes[2]=0;tick();
 aim(10,207);assert(!calls.length,'trigger passed to furniture');
 tap('Make a cup');tap('Rain');tap('Celadon');tap('Bare');tap('8 flutes');
 pictures.wheel=picture();
 tap('Ask Old Null to serve');
 assert(!palm.visible&&handmade?.glaze==='Celadon'&&handmade.paint==='Bare'&&handmade.height===97&&handmade.lobes===8,'XR recipe');
 assert(!calls.length&&!chat.state.open,'Cup trigger escaped into the room');
 press();tap('Make a cup');tap('Restore original bowl');assert(!handmade&&!palm.visible,'XR restore');
 press();tick();
 // Enter from each map surface. In list mode the last area row used to
 // overlap Characters and intercept its centre hit as a seating request.
 tap('Characters');
 assert(labels.some(l=>l.t==='Find a character'),'Illustrated character entry');
 tap('‹ Map');tap('All destinations');pictures.list=picture();
 tap('Characters');
 assert(labels.some(l=>l.t==='Find a character'),'Characters shadowed by Take a seat');
 const pages=Math.ceil(directory.length/8);
 for(let i=0;i<pages;i++){
   if(i)tap('Next ›');
   const expected=directory.slice(i*8,i*8+8).map(p=>p.name);
   const actual=labels.filter(l=>[249,367,485,603].includes(l.y)).map(l=>l.t);
   assert(actual.join('|')===expected.join('|'),'Wrong character page '+(i+1)+': '+actual);
   if(!i)pictures.characters=picture();
 }
 tap('Yield');
 assert(!palm.visible&&found.join()==='yield'&&!trip,'Tail entry must select only Yield');
 press();tap('Characters');
 const nullPage=Math.floor(directory.findIndex(p=>p.id==='old-null')/8);
 for(let i=pages-1;i>nullPage;i--)tap('‹ Prev');
 tap('Old Null');
 assert(!palm.visible&&found.join()==='yield,old-null'&&!trip&&!calls.length&&!sent.length,
   'A directory visit may only request a viewpoint');
 press();tap('Library'); // Room button in list.
 assert(trip==='library'&&!palm.visible,'direct travel');
 press();tap('Watch the rally');
 assert(trip==='rally'&&!palm.visible&&!document.getElementById('campus-talk').open,'Watch without starting dialogue');
 press();aim(420,52);pictures.racks=picture();tap('Edited essays');
 for(let i=0;i<200&&desk.state.busy;i++)await later();
 tick();assert(desk.state.data?.id==='essays','shared shelf');
 pictures.index=picture();aim(250,237);assert(desk.canRead(),'readability');
 tap('Read book');for(let i=0;i<200&&desk.state.busy;i++)await later();tick();
 pictures.read=picture();tap('Next ›');assert(labels.some(l=>l.t==='page twelve'),'continuous paging');
 tap('‹ Book');tap('‹ Shelf');assert(!desk.state.text&&!desk.state.detail,'return to original shelf');
 // Same sectioned edition for Quest and desktop. Its 22,497 short paragraphs
 // exercise the paragraph budget rather than the separate character budget.
 await desk.shelf('archives');tick();aim(250,405);
 assert(desk.canRead()&&desk.state.detail===desk.state.data.list[2],'Archive selection');
 tap('Read book');for(let i=0;i<200&&desk.state.busy;i++)await later();tick();
 assert(desk.state.text?.lines.length===80&&labels.some(l=>l.t==='Line 1'),'Bounded first section');
 tap('Section ›');assert(labels.some(l=>l.t==='Line 81'),'Jump ahead one section');
 tap('‹ Prev');assert(labels.some(l=>l.t==='Line 80'),'Back across a section boundary');
 tap('Next ›');assert(labels.some(l=>l.t==='Line 81'),'Forward across a section boundary');
 tap('First page');assert(labels.some(l=>l.t==='Line 1'),'First page of whole archive');
 tap('‹ Book');tap('‹ Shelf');assert(!desk.state.text&&!desk.state.detail,'Leave archive');
 desk.show('bench');tick();tap('Read recaps');
 for(let i=0;i<200&&desk.state.busy;i++)await later();tick();
 assert(labels.some(l=>l.t==='A pair of tea cups.'),'Published journal in folio');
 tap('‹ Book');assert(!desk.state.text&&desk.state.detail.key==='bench','Return to bench');
 desk.show('sine');tick();assert(desk.state.trial?.value===90,'experiment');
 tap('+');assert(desk.state.trial.value===105,'measurement');pictures.trial=picture();
 tap('Chat');assert(guest.mode==='solo'&&!desk.state.open,'public confirmation');pictures.consent=picture();
 tap('Join as a guest');assert(guest.mode==='live','guest');
 tap('My wisp');aim(505,251);aim(1100,521);pictures.colours=picture();
 assert(guest.colours[1]==='#2f99ca'&&guest.colours[0]==='#70ead4','individual colour');
 tap('‹ Chat');tap('Write');tap('q');tap('i');tap('System keyboard');
 const field=document.querySelector('input[aria-label="Public campus message"]');assert(field,'native hook');
 field.value='tea';field.dispatchEvent(new Event('input'));field.blur();tick();pictures.write=picture();
 assert(!sent.length,'explicit send required');tap('Send to campus');
 assert(sent.length===1&&sent[0]==='qi tea','one public send');
 guest.lines.push({by:'guest',id:5,at:Date.now(),tint:'#fff',name:'Pine 3',body:'Public example'});
 social.render();tick();pictures.chat=picture();tap('Public example');assert(labels.some(l=>l.t==='Listen'),'open guest message');
 guest.lines=[];social.render();labels=[];tick();assert(!labels.some(l=>l.t==='Public example'),'expired selection');
 tap('Sound');pictures.sound=picture();
 press(1,5);assert(!palm.visible&&!chat.state.open&&button.textContent==='Exit VR','B closes first');
 social.audio.state.mic='live';tick();assert(palm.icon.visible,'mic visible');
 press();assert(!palm.icon.visible&&social.audio.state.mic==='off','quick mute');
 press();press(1);assert(chat.state.open&&!palm.visible&&!guest.open,'members terminal exclusive');
 press(0,5);assert(!chat.state.open&&!palm.visible,'Y closes');
 assert(!calls.length,'no room movement from either panel');
 // Run the same dialogue controller that the real pointer and Enter use,
 // against a tracked ray. An opaque wall gets first refusal, even on a trigger.
 const aimActor=()=>{
   controller.copy(head);tick();tick();
 };
 const actorProbe=new T.Mesh(new T.BoxGeometry(.44,.45,.44));
 actorProbe.position.set(2,1.61,1.12);
 actorProbe.userData={companion:'isaac'};
 actorProbe.updateMatrixWorld();
 const gaze=[],served=[],gestures=[];
 const encounters={roster:cast,attention(id){gaze.push(id)},respond(id,i){gestures.push(id+':'+i)}};
 worldTargets.push(actorProbe);
 wireCompanionHits(encounters,[actorProbe]);
 talk=conversation(T,{companions:()=>encounters,targets:()=>worldTargets,camera,palm,
   stop(){},focus(){},immersive:()=>true,active:()=>true,redraw(){},
   read:id=>desk.show(id),serve:()=>served.push('cup'),kiln:()=>palm.open('kiln')});
 nearWall.userData={wall:true};
 aimActor();select();tick();
 assert(!palm.visible&&!gaze.length,'Talk bypassed a nearer wall');
 nearWall.position.z=-2;nearWall.updateMatrixWorld();
 actorProbe.userData.companionUnavailable=true;
 aimActor();select();tick();
 assert(!palm.visible&&!gaze.length,'Hidden actor captured a ray');
 actorProbe.userData.companionUnavailable=false;
 const cat=cast.find(p=>p.id==='isaac');
 aimActor();
 assert(palm.icon.visible,'Tracked Talk hint');
 labels=[];select();tick();
 assert(palm.visible&&gaze.at(-1)===cat.id&&labels.some(l=>l.t===cat.name),'Quest talk');
 pictures.encounter=picture();
 const ask=person=>{
   const count=gestures.length;
   assert(person.topics.length===2&&person.topics[0].reply!==person.topics[1].reply,'Distinct answers');
   for(const [i,topic] of person.topics.entries()){
     const b=labels.findLast(l=>l.t===topic.label);
     assert(b,'Missing reply control '+person.id+' '+i);
     labels=[];aim(b.x,b.y);
     // A late social repaint can draw the same folio twice in one tick.
     const start=labels.findLastIndex(l=>l.t===person.name&&l.y===66);
     const words=labels.slice(start+1).filter(l=>l.y>=189&&l.y<509).map(l=>l.t).join('');
     assert(start>=0&&words.replace(/\s/g,'')===topic.reply.replace(/\s/g,''),'Wrong line '+person.id+' '+i);
     assert(gestures.length===count+i+1&&gestures.at(-1)===person.id+':'+i,'Wrong gesture');
   }
 };
 ask(cat);
 tap('Read the story');
 assert(gaze.at(-1)===null&&desk.state.detail?.key==='isaac','Pet folio');
 press(1,5);
 const scholar=cast.find(p=>p.id==='tutor-qiao');
 actorProbe.userData={companion:scholar.id,talkName:scholar.name};
 aimActor();labels=[];select();tick();ask(scholar);tap('Goodbye');
 assert(!palm.visible&&gaze.at(-1)===null&&!served.length&&!calls.length,'Goodbye leaked');
 const owner=cast.find(p=>p.id==='old-null');
 actorProbe.userData={companion:owner.id,talkName:owner.name};
 aimActor();labels=[];select();tick();ask(owner);
 assert(!served.length&&sent.length===1&&!guest.open&&!chat.state.open,'Unexpected serving or message');
 press(1,5);
 assert(gaze.at(-1)===null&&!palm.visible&&!served.length,'B must end only the encounter');
 aimActor();select();tick();tap('Make a cup');
 assert(palm.visible&&labels.findLast(l=>l.t==='A cup for the crossing')&&!served.length,'Owner to wheel');
 press(1,5);
 aimActor();select();tick();
 // Keep a stick held while closing via an action. A turn is allowed only
 // after a neutral frame and a new, deliberate deflection.
 const axes=inputs[0].gamepad.axes;
 axes[2]=.92;tick();
 tap('Pour a cup');tick();
 assert(!palm.visible&&served.length===1&&gaze.at(-1)===null&&sent.length===1&&!calls.length,'Opt-in serving');
 actorProbe.visible=false;nearWall.userData={pourTea:true};
 aimActor();select();tick();
 assert(calls.length===1&&calls[0]==='pour','Manual ewer after conversation');
 axes[2]=0;tick();axes[2]=.92;tick();tick();axes[2]=0;tick();
 assert(calls.join()==='pour,turn:-1'&&served.length===1,'Input not rearmed cleanly');
 location={x:2,z:2.5,turn:0,eye:5.54,seat:3,room:'stars'};tick();
 assert(Math.abs(rig.localToWorld(origin.clone()).y-5.54)<1e-5,'room change at same coordinates');
 press();session.visibilityState='hidden';session.dispatchEvent(new Event('visibilitychange'));
 assert(!palm.visible&&!palm.icon.visible,'disarmed on hide');session.visibilityState='visible';tick();
 press(1,5);assert(button.textContent==='Enter VR','exit');
 headset=false;
 await desk.shelf('archives');desk.detail(desk.state.data.list[2]);await desk.read();
 const book=document.querySelector('#book-window');
 const paragraphs=()=>book.querySelectorAll('article.book-plain p');
 assert(paragraphs().length===80&&paragraphs()[0].textContent==='Line 1','Desktop section budget');
 const jump=book.querySelector('select[aria-label="Archive section"]');
 jump.selectedIndex=jump.options.length-1;jump.dispatchEvent(new Event('change'));
 assert(paragraphs()[paragraphs().length-1].textContent==='Line 22497','Last line of archive');
 assert(book.querySelector('[aria-label="Next section"]').disabled,'End boundary');
 book.querySelector('[aria-label="Previous section"]').click();
 assert(paragraphs().length===80&&paragraphs()[79].textContent==='Line 22480','Previous section');
 book.querySelector('[aria-label="Next section"]').click();
 assert(paragraphs()[0].textContent==='Line 22481','Next section');
 desk.back();assert(!desk.state.text&&desk.state.detail===desk.state.data.list[2],'Desktop book return');
 desk.close();assert(!book.open,'Desk closed');
 await desk.shelf('essays');desk.detail(desk.state.data.list[0]);
 const clickNamed=t=>{const node=[...book.querySelectorAll('button')].find(b=>b.textContent===t);assert(node,'Missing '+t);node.click()};
 clickNamed('Read here');
 assert(book.querySelector('iframe.source-frame')&&desk.state.frame,'Illustrated edition');
 clickNamed('Plain text');
 for(let i=0;i<200&&desk.state.busy;i++)await later();
 assert(paragraphs()[0]?.textContent==='A public reading.'&&!desk.state.frame,'Safe reading route from a blocked frame');
 desk.close();
 desk.show('bench');clickNamed('Published recaps');
 for(let i=0;i<200&&desk.state.busy;i++)await later();
 assert(paragraphs()[0]?.textContent==='Public journal fixture','Public journal on desktop');
 desk.close();
 return pictures;
}
