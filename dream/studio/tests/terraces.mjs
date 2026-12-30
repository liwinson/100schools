// Trace the actual three.js picking arrays from the public side of each door.
// The marker is a picture. The first target on the ray must own its action.
import * as T from 'three';
import {campusView} from '../campus/place.js';
import {entrances,groups,approaching} from '../campus/portals.js';
import {height} from '../campus/topography.js';
import {makeWalk} from '../campus/walk.js';
import {rooms,makeRoom} from '../academy/places.js';
import {hitProxy} from '../academy/render.js';
import {latches} from '../academy/threshold.js';
import {links} from '../academy/map.js';
import {guestZones} from '../social/guest-room.mjs';
const ray=new T.Raycaster();
const {sin,cos,PI}=Math;
export async function review(){
 const failures=[];
 const check=(v,msg)=>{if(!v)failures.push(msg)};
 const hit=(where,p,targets)=>{
    ray.set(where,p.clone().sub(where).normalize());
    return ray.intersectObjects(targets,false)[0]?.object.userData||{};
 };
 const world=(await WebAssembly.instantiate(await(await fetch('campus.wasm')).arrayBuffer())).instance.exports;
 const walk=makeWalk(world),campus=await campusView(T);
 const marks=campus.scene.children.filter(m=>m.name==='Open threshold');
 const targets=campus.targets;
 let roomCount=0,interior=0,exterior=0,above=0;
 check(marks.length===Object.keys(entrances).length,'Exterior threshold count');
 for(const [id,[x,z,n,w,returnTo]] of Object.entries(entrances)){
   check(walk.jump(returnTo),id+' return');
   const center=new T.Vector3(x,height(x,z)+1.775,z);
   const mark=marks.find(m=>m.position.distanceTo(center)<.64);
   if(!mark){failures.push(id+' missing door');continue}
   const a=n*PI/2,dx=sin(a),dz=cos(a);
   for(const d of [1.36,2.82,5.13]){
     const eye=new T.Vector3(x+dx*d,height(x+dx*d,z+dz*d)+1.58,z+dz*d);
     if(!world.campus_floor(Math.round(eye.x*100),Math.round(eye.z*100)))continue;
     const h=hit(eye,mark.position,targets);
     check(h.portal===id,id+' latch at '+d+'m '+JSON.stringify(h));
     exterior++;
   }
   const plaque=targets.find(o=>o.userData.portal===id&&o.geometry.parameters.height<1);
   const eye=new T.Vector3(x+dx*3.76,height(x+dx*3.76,z+dz*3.76)+1.21,z+dz*3.76);
   check(plaque&&hit(eye,plaque.position,targets).portal===id,id+' plaque');above++;
   const d=id==='shed'?2.4:.535;
   const near={x:x+d*dx,z:z+d*dz,seat:0};
   check(approaching(near,-dx,-dz)===id,id+' approach');
   check(!approaching(near,dx,dz),id+' exit');
 }
 for(const id of Object.keys(rooms)){
   const room=makeRoom(id),portals=room.portals,all=room.targets.map(hitProxy);
   const marks=latches(new T.Group(),room);roomCount++;
   for(const [i,p] of portals.entries()){
     const pos=marks[i].position,a=p.turn*PI/2;
     const eye=new T.Vector3(p.x+1.37*sin(a),1.58,p.z+1.37*cos(a));
     const target=hit(eye,pos,all);
     const good=h=>p.to==='terrace'?h.destination===17:h.to===p.to;
     check(good(target),id+' → '+p.to+' latch '+JSON.stringify(target));
     check(good(hit(eye,new T.Vector3(p.x,2.486,p.z),all)),id+' → '+p.to+' plaque');
     interior++;
   }
   room.geometry.dispose();
 }
 check(interior===33,'Interior count '+interior);
 check(exterior>=14*2,'Exterior angles '+exterior);
 check(above===14,'Exterior plaque count '+above);
 check(guestZones.slice().sort().join()===['tea','grounds',...Object.keys(rooms).filter(x=>x!=='veranda')].sort().join(),'Public room separation');
 for(const [,items] of groups)check(items.length<=10,'Folio grid overflow');
 for(const id of [...links.map(t=>t[0]),...groups.flatMap(t=>t[1])]){
    check(typeof id==='number'?walk.jump(id):guestZones.includes(id),'Travel list '+id);
 }
 check(!links.some(([n])=>['sealed','cellar','home'].includes(n)),'Private room link');
 return {exterior,above,interior,roomCount,failures};
}
