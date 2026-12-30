import {rooms,makeRoom} from '../academy/places.js';
import {lines} from '../academy/seal-lines.js';
import {words,inscriptions} from '../academy/tablets.js';
import {footsteps,waypoint} from '../academy/motion.js';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const w=(await WebAssembly.instantiate(await readFile('site/campus.wasm'))).instance.exports;
for(const name of Object.values(inscriptions))assert(Object.hasOwn(lines,name),'Missing typeset sign '+name);
let count=0,doors=0,bad=0,total=0;
for(const id of Object.keys(rooms)){
 const data=makeRoom(id);
 for(const label of data.labels)assert(Object.hasOwn(lines,words(label.text)),id+' '+label.text);
 if(id==='veranda')continue;
 let move;
 try{move=footsteps(w,data)}catch(e){console.log('FAIL',id,e.message);bad++;continue}
 const step=9,width=301;
 const idx=(x,z)=>(Math.round(z/step)+150)*width+Math.round(x/step)+150;
 const seen=new Uint8Array(width**2),walked=new Uint8Array(width**2);
 const base=move.snap(),todo=[[Math.round(base.x*100/step)*step,Math.round(base.z*100/step)*step]];
 let at=0;
 while(at<todo.length){
   const [x,z]=todo[at++];
   if(seen[idx(x,z)])continue;
   seen[idx(x,z)]=1;
   if(!move.floor(x,z))continue;
   total++;walked[idx(x,z)]=1;
   for(const [a,b] of [[x-step,z],[x+step,z],[x,z-step],[x,z+step]])if(!seen[idx(a,b)])todo.push([a,b]);
 }
 function check(x,z,name){
   for(let a=-9;a<=9;a+=3)for(let b=-9;b<=9;b+=3){
      const X=Math.round((x+a)/step)*step,Z=Math.round((z+b)/step)*step;
      if(walked[idx(X,Z)]&&move.crossing(X,Z,x,z))return;
   }
   console.log(id,name,'not connected at',x,z);bad++;
 }
 for(const p of data.portals){
   const [x,z]=move.near(...waypoint(p));check(x,z,p.to);doors++;
   const d=rooms[p.to];
   if(p.to!=='out')assert(d&&makeRoom(p.to).portals.find(q=>q.to===id),'missing backlink '+id+'/'+p.to);
   const v=footsteps(w,data,p.to);
   const t=p.turn*Math.PI/2,dx=Math.round(-6*Math.sin(t)),dz=Math.round(-6*Math.cos(t));
   v.dispatch(2,x,z);
   let reached=false;
   for(let n=0;n<27;n++){v.dispatch(1,dx,dz);if(v.threshold(dx,dz)===p.to){reached=true;break;}}
   if(!reached){console.log(id,'threshold',p.to,'blocked',v.snap());bad++;}
 }
 for(const [i,chair] of data.seats.entries()){
   assert(move.dispatch(3,i+1));assert.equal(move.snap().seat,i+1);count++;
   assert(!move.dispatch(1,1,1));assert(move.dispatch(5));assert(!move.snap().seat);
   const [x,z]=move.rises[i];check(x,z,'chair '+(i+1));
   if(Math.hypot(x/100-chair.x,z/100-chair.z)>1.76){console.log(id,'long rise',i+1,x,z);bad++}
 }
}
console.log('Interior movement •',count,'seats',doors,'doors',total,'9 cm cells',bad,'problems');assert(!bad);
