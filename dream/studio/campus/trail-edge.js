import {surfaceSampler} from './ground-grid.js';
import {climbPoints} from './moon-climb.js';

// The lamps live inside the existing protected spine. Keep the bronze visible
// between the two at the turn. The northern post stands on the flatter elbow.
const lamps=[[30.9,-57.04],[37.54,-57.05],[43.4,-56.89],
             [47.23,-56.84],[46.90,-58.25],[41.6,-58.17],[35,-58.11]];
export function trailEdge(k){
 const surface=surfaceSampler(),{pole,ball,box,shadow,spray}=k;
 for(const [x,z] of lamps){
   const base=k.at(x,z);
   const ground=Array.from({length:16},(_,i)=>{
     const a=i*Math.PI/8;
     return surface(x+.18*Math.cos(a),z+.18*Math.sin(a))-base;
   });
   const foot=Math.min(...ground)-.085,cap=Math.max(...ground)+.026;
   pole(x,(cap+foot)/2,z,.172,cap-foot,0x786b58);
   pole(x,cap+.026,z,.181,.058,0xb6a083);
   const h=cap+.69;
   pole(x,cap+.37,z,.058,.65,0x82492e);
   pole(x,cap+.073,z,.089,.048,0x5a3930);
   pole(x,h,z,.165,.073,0x4c3429);
   pole(x,h+.174,z,.125,.28,0xffdd8e);
   k.pad(x,z,()=>{
     for(const d of [-1,1])for(const e of [-1,1])
       pole(x+d*.089,h+.174,z+e*.089,.011,.28,0x59382b,5);
   });
   pole(x,h+.336,z,.174,.054,0x303e41);
   pole(x,h+.387,z,.104,.055,0x526670);
   ball(x,h+.459,z,.042,.066,.042,0xe7ad50);
   k.glow(x,h+.17,z,.55);
   shadow(x,z,.395,.342,.57);
 }

 // Sample by arc length so a change in corner tessellation cannot crowd a bend.
 const arc=[0];
 for(let i=1;i<climbPoints.length;i++){
   const [x,z]=climbPoints[i],p=climbPoints[i-1];
   arc.push(arc[i-1]+Math.hypot(x-p[0],z-p[1]));
 }
 function point(s){
   const i=arc.findIndex(v=>v>=s),a=climbPoints[i-1],b=climbPoints[i];
   const t=(s-arc[i-1])/(arc[i]-arc[i-1]);
   return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 }
 function edge(s,offset){
   const [x,z]=point(s),a=point(s-.23),b=point(s+.23);
   const dx=b[0]-a[0],dz=b[1]-a[1],r=offset/Math.hypot(dx,dz);
   return [x-r*dz,z+r*dx];
 }
 // Short runs of cut edging follow the outer shoulder. Each cap
 // is pitched along the grade and stays almost flush with the tread.
 let seed=37207;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const stones=[0x998c74,0xa99a81,0x9f9279,0x918670];
 for(const [from,to] of [[24.8,30.1],[34.2,46.1],[58.6,64.3]]){
   for(let s=from;s<to-.24;){
     const end=Math.min(to,s+.39+random()*.37);
     const [x,z]=edge(s,.781),[u,v]=edge(end,.781);
     const a=(x+u)/2,b=(z+v)/2,d=Math.hypot(x-u,z-v);
     const y=surface(x,z),h=surface(u,v);
     const thick=.133;
     box(a,(y+h-thick)/2+.032-k.at(a,b),b,Math.hypot(d,h-y)-.009,
         thick,.143,stones[Math.floor(random()*stones.length)],Math.atan2(z-v,u-x),Math.atan2(h-y,d));
     s=end;
   }
 }

 // Meadows in the sun, fern and tea in the shade. Leave breaks between clumps.
 for(const [s,offset,size,cell] of [
   [20,-1.33,.44,9],[23.3,1.49,.48,6],[26.3,1.32,.39,6],[27.6,-1.42,.52,9],
   [29.4,1.46,.58,7],[32.1,-1.27,.41,6],[35,1.50,.54,6],[37.2,-1.49,.43,9],
   [39.5,1.25,.34,6],[40.9,-1.38,.39,7],[42.1,1.49,.63,7],[44.5,1.38,.42,6],
   [47.2,-1.43,.51,9],[49.8,1.54,.43,5],[52.3,-1.4,.42,6],[56.1,1.51,.54,9],
   [58.2,-1.33,.35,6],[60.3,1.41,.46,9],[61.5,-1.33,.32,6],[63.7,1.24,.36,7]
 ]){
   const count=3+Math.floor(random()*3);
   for(let i=0;i<count;i++){
     const t=i-(count-1)/2,r=size*(.69+.36*random());
     const [x,z]=edge(s+t*size*.75,offset+(random()-.5)*.29);
     const ground=surface(x,z),yaw=random()*Math.PI;
     if(lamps.some(([a,b])=>Math.hypot(x-a,z-b)<.29))continue;
     for(const turn of [yaw,yaw+1.48]){
       // The folded leaf card roots forward of its centre. Face that toe uphill.
       const dx=.275*r*Math.sin(turn),dz=.275*r*Math.cos(turn);
       const front=surface(x+dx,z+dz),back=surface(x-dx,z-dz);
       const y=Math.min(ground,Math.max(front,back))-k.at(x,z);
       spray(x,y+.31*r,z,r,.95*r,cell,front>back?turn:turn+Math.PI,-.12,.17*(random()-.5),.79+.19*random());
     }
     shadow(x,z,.57*r,.48*r,.37);
   }
 }
}
