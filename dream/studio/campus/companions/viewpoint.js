import {height} from '../topography.js';
import {seating} from '../portals.js';
import {names} from '../walk.js';

// This is a dry run of existing public moves, not a second navigation system.
// Never set the player's position directly or cross a private threshold.
export function viewpoint(T,world,person,targets,low){
  if(person.space==='tea')return {stop:6};
  const figure=targets.find(o=>o.userData.companion===person.id);
  const stops=[];
  const [x,z]=person.position;
  for(let n=0;n<names.length;n++){
    if(seating(n))continue;
    const code=world.campus_stop(n);
    if(code===-1)continue;
    const a=(code&16383)-6400,b=((code>>>14)&16383)-8192;
    stops.push({stop:n,a,b,d:Math.hypot(a/100-x,b/100-z)});
  }
  stops.sort((p,q)=>p.d-q.d);
  if(figure){
    const dst=figure.getWorldPosition(new T.Vector3()),eye=new T.Vector3(),dir=new T.Vector3();
    const ray=new T.Raycaster();ray.firstHitOnly=true;
    for(const r of [2.68,3.52,1.92,4.21]){
      for(const step of [0,1,-1,2,-2,3,-3,4,-4,5,-5,6,7,-7,-6,8]){
        const theta=(person.heading??0)+step*Math.PI/8;
        const a=Math.round((x+Math.sin(theta)*r)*100);
        const b=Math.round((z+Math.cos(theta)*r)*100);
        if(!world.campus_floor(a,b))continue;
        // Avoid landing inside a different character.
        if(targets.some(t=>t.userData.companion&&Math.hypot(a/100-t.position.x,b/100-t.position.z)<.88))continue;
        const stop=stops.find(s=>world.campus_segment(s.a,s.b,a,b)===1);
        if(!stop)continue;
        eye.set(a/100,height(a/100,b/100)+(low?1.21:1.58),b/100);
        ray.set(eye,dir.copy(dst).sub(eye).normalize());
        if(ray.intersectObjects(targets,false)[0]?.object!==figure)continue;
        const yaw=Math.atan2(-dir.x,-dir.z);
        return {stop:stop.stop,a,b,yaw,pitch:Math.asin(dir.y)};
      }
    }
  }
  // A landmark and written directions are still useful if no unblocked view
  // exists from a single, straight public move. Never tunnel to a character.
  return {stop:stops[0].stop};
}
