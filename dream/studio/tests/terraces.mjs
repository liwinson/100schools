// Trace the actual three.js picking arrays from the public side of each door.
// The marker is a picture. The first target on the ray must own its action.
import * as T from 'three';
import {campusView} from '../campus/place.js';
import {entrances,groups,approaching} from '../campus/portals.js';
import {closestClimb} from '../campus/moon-climb.js';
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
 let roomCount=0,interior=0,exterior=0,above=0,blocked=0;
 check(marks.length===Object.keys(entrances).length,'Exterior threshold count');
 for(const [id,[x,z,n,w,returnTo]] of Object.entries(entrances)){
   check(walk.jump(returnTo),id+' return');
   const center=new T.Vector3(x,height(x,z)+1.775,z);
   const mark=marks.find(m=>m.position.distanceTo(center)<.64);
   if(!mark){failures.push(id+' missing door');continue}
   const a=n*PI/2,dx=sin(a),dz=cos(a);
   const plaque=targets.find(o=>o.userData.portal===id&&o.geometry.parameters.height<1);
   // The upper approach follows the ledge from the east. Keep the
   // original horizontal ranges. From the old straight approach the
   // same gestures must hit the retaining wall, even at standing height.
   function eyeAt(d,rise,target){
     const point=(u,v)=>new T.Vector3(u,height(u,v)+rise,v);
     const straight=point(x+dx*d,z+dz*d);
     if(id!=='stars'||d===1.36)return straight;
     const foot=(p)=>[Math.round(p.x*100),Math.round(p.z*100)];
     check(world.campus_floor(...foot(straight)),id+' lower floor at '+d);
     if(target){
       const h=hit(straight,target,targets);
       check(h.wall===true&&!h.portal,id+' lower wall at '+d+'m '+JSON.stringify(h));
       blocked++;
     }
     // Surveyed public return leg, within 5 cm of the marked centreline.
     const ledgeZ=-58.62;
     const upper=point(x+Math.sqrt(d*d-(ledgeZ-z)**2),ledgeZ);
     check(closestClimb(upper.x,upper.z).distance<.05,id+' off trail at '+d);
     check(walk.clear(...foot(upper)),id+' unreachable from steps at '+d);
     return upper;
   }
   for(const d of [1.36,2.82,5.13]){
     const eye=eyeAt(d,1.58,mark.position);
     if(!world.campus_floor(Math.round(eye.x*100),Math.round(eye.z*100))){
       check(id!=='stars',id+' illegal latch position at '+d);continue;
     }
     const h=hit(eye,mark.position,targets);
     check(h.portal===id,id+' latch at '+d+'m '+JSON.stringify(h));
     exterior++;
   }
   const eye=eyeAt(3.76,1.21,plaque?.position);
   const sign=plaque&&hit(eye,plaque.position,targets);
   check(sign?.portal===id&&(id!=='stars'||sign===plaque.userData),id+' plaque');above++;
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
 check(blocked===3,'Summit wall checks '+blocked);
 check(above===14,'Exterior plaque count '+above);
 check(guestZones.slice().sort().join()===['tea','grounds',...Object.keys(rooms).filter(x=>x!=='veranda')].sort().join(),'Public room separation');
 for(const [,items] of groups)check(items.length<=10,'Folio grid overflow');
 for(const id of [...links.map(t=>t[0]),...groups.flatMap(t=>t[1])]){
    if(id==='rally'){
      for(const [a,b] of [[1020,115],[1113,-32],[1253,-242]])
        check(walk.jump(5)&&walk.dispatch(2,a,b),'Court sideline '+a);
    }else check(typeof id==='number'?walk.jump(id):guestZones.includes(id),'Travel list '+id);
 }
 check(!links.some(([n])=>['sealed','cellar','home'].includes(n)),'Private room link');
 return {exterior,above,blocked,interior,roomCount,failures};
}
