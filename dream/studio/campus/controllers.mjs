// Synthetic WebXR contract. No runtime or hardware performance claim.
import * as T from 'three';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {setupXR} from '../xr.js';
import {makeWalk} from './walk.js';
const {instance}=await WebAssembly.instantiate(await readFile('site/campus.wasm'));
const grounds=makeWalk(instance.exports);
const scene=new T.Scene(),rig=new T.Group(),camera=new T.PerspectiveCamera();
const hand={targetRayMode:'tracked-pointer',targetRaySpace:{},gripSpace:{}};
const session=new EventTarget(),space=new EventTarget(),button=new EventTarget();
Object.assign(session,{inputSources:[hand],visibilityState:'visible',requestReferenceSpace:async()=>space,end:async()=>session.dispatchEvent(new Event('end'))});
Object.defineProperty(globalThis,'navigator',{value:{xr:{isSessionSupported:async()=>true,requestSession:async()=>session}},configurable:true});
globalThis.window={isSecureContext:true};
const xr={setFramebufferScaleFactor(){},setReferenceSpaceType(){},setSession:async()=>{},getBaseLayer:()=>null,getReferenceSpace:()=>space,getFoveation:()=>.4};
const transform={position:new T.Vector3(0,1.6,0),orientation:new T.Quaternion()};
const frame={session,getViewerPose:()=>({views:[],transform}),getPose:()=>({transform})};
const event=type=>session.dispatchEvent(Object.assign(new Event(type),{inputSource:hand,frame}));
const mesh=new T.Mesh(new T.BoxGeometry(.66,.66,.1),new T.MeshBasicMaterial());
function target(tag){
 const a=grounds.snap();
 mesh.userData=tag;mesh.position.set(a.x,a.eye,a.z-1.5);mesh.updateMatrixWorld();
}
let outdoors=true,used=[],pointers=[];
const reader=await setupXR({THREE:T,scene,rig,camera,renderer:{xr},button,targets:[],
    pickTargets:()=>outdoors?[mesh]:[],pointersTo:(...m)=>pointers.push(...m),
    useTag(tag){if(tag.portal){used.push(tag.portal);outdoors=false;return true;}if(tag.destination!=null)return grounds.jump(tag.destination);return false;},
    snapshot:()=>outdoors?grounds.snap():{x:0,z:5.43,turn:0,seat:0,eye:1.58},dispatch:(...args)=>grounds.dispatch(...args)});
button.dispatchEvent(new Event('click'));await new Promise(r=>setImmediate(r));
assert.equal(pointers.length,4);
target({destination:9});reader.frame(30,frame);event('select');assert.equal(grounds.snap().z,-28);
target({seat:20});reader.frame(50,frame);event('select');assert.equal(grounds.snap().seat,20);
reader.frame(70,frame);event('squeeze');assert.equal(grounds.snap().seat,0);
assert.equal(grounds.snap().z,-29);
target({portal:'rear'});reader.frame(80,frame);event('select');reader.frame(90,frame);event('select');
assert.deepEqual(used,['rear']);assert.equal(rig.position.z,5.43);
await reader.end();
console.log('PASS simulated trigger, landing, seated squeeze, target switch and head anchor');
