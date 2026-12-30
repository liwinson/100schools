// Blood handles every swept rectangle, including the endpoints. These
// rectangles are derived from the actual furniture by the lighting exporter.
const cm=x=>Math.round(x*100),turn=Math.PI/2;
export const waypoint=p=>[p.x+1.26*Math.sin(p.turn*turn),p.z+1.26*Math.cos(p.turn*turn),(p.turn*3+6)%12];
export function footsteps(w,data,prior=null,low=false){
 const {seats,obstructions,width,depth,portals}=data;
 const margin=19;
 const blocks=obstructions.map(([x,z,a,b])=>[cm(x-a/2)-margin,cm(x+a/2)+margin,cm(z-b/2)-margin,cm(z+b/2)+margin]);
 const right=cm(width/2)-54,back=cm(depth/2)-54;
 const crossing=(x,z,a,b)=>Number.isSafeInteger(a)&&Number.isSafeInteger(b)&&Math.abs(a)<=right&&Math.abs(b)<=back&&
   !blocks.some(q=>w.campus_barrier(x,z,a,b,...q)!==0);
 const floor=(x,z)=>crossing(x,z,x,z);
 function near(x,z,dist=1.4){
   x=cm(x);z=cm(z);
   if(floor(x,z))return [x,z];
   for(let r=6;r<=dist*100;r+=6)for(let j=0;j<28;j++){
     const a=x+Math.round(r*Math.sin(j*Math.PI/14)),b=z+Math.round(r*Math.cos(j*Math.PI/14));
     if(floor(a,b))return [a,b];
   }
   throw Error('No clear landing in '+data.name);
 }
 const last=portals.find(p=>prior&&prior!=='out'&&p.to===prior);
 const [x0,z0,yaw]=last?waypoint(last):data.path;
 let [x,z]=near(x0,z0),seat=0,t=yaw;
 const rises=seats.map(p=>near(p.rx,p.rz));
 function clear(a,b){return seat?floor(a,b):crossing(x,z,a,b)}
 function snap(){
   const chair=seats[seat-1];
   return {x:x/100,z:z/100,seat,turn:t,low,eye:chair?.eye??(low?1.21:1.58),room:data.id};
 }
 function dispatch(op,a=0,b=0){
   if(op===4){t=(t+12+a)%12;return true;}
   if(op===6){low=!!a;return true;}
   if(op===0){[x,z]=near(...data.path);seat=0;t=data.path[2];return true;}
   if(op===3){
      const c=seats[a-1];if(!Number.isInteger(a)||!c)return false;
      x=cm(c.x);z=cm(c.z);seat=a;t=c.turn;return true;
   }
   if(op===5||op===2&&seat){if(!seat)return false;[x,z]=rises[seat-1];seat=0;return true;}
   if(seat)return false;
   if(op===1){
      if(Math.abs(a)>16||Math.abs(b)>16)return false;
      const u=x,v=z;
      if(a&&clear(x+a,z))x+=a;
      if(b&&clear(x,z+b))z+=b;
      return x!==u||z!==v;
   }
   if(op===2&&clear(a,b)){x=a;z=b;return true;}
   return false;
 }
 function threshold(dx,dz){
   if(seat)return;
   return portals.find(p=>{
      const u=Math.sin(p.turn*turn),v=Math.cos(p.turn*turn),a=x/100-p.x,b=z/100-p.z;
      return u*dx+v*dz<-.1&&Math.abs(a*v-b*u)<p.w*.46&&Math.abs(a*u+b*v)<.62;
   })?.to;
 }
 return {floor,crossing,clear,snap,dispatch,threshold,rises,near};
}
export function roomPlan(ctx,w,h,data,s,yaw){
 const k=Math.min(w/(data.width+1),h/(data.depth+1));
 ctx.translate(w/2,h/2);ctx.scale(k,k);
 ctx.strokeStyle='#71624c';ctx.lineWidth=.135;
 ctx.fillStyle='#e2d1ad';ctx.fillRect(-data.width/2,-data.depth/2,data.width,data.depth);
 ctx.strokeRect(-data.width/2,-data.depth/2,data.width,data.depth);
 ctx.fillStyle='#a5906b';for(const [x,z,a,b] of data.obstructions)ctx.fillRect(x-a/2,z-b/2,a,b);
 ctx.fillStyle='#244f42';for(const {x,z} of data.seats){ctx.beginPath();ctx.arc(x,z,.261,0,Math.PI*2);ctx.fill()}
 for(const p of data.portals){
   ctx.save();ctx.translate(p.x,p.z);ctx.rotate(-p.turn*turn);ctx.fillStyle='#3f9378';ctx.fillRect(-p.w/2,-.27,p.w,.48);ctx.restore();
 }
 ctx.translate(s.x,s.z);ctx.rotate(-s.turn*Math.PI/6-yaw);
 ctx.beginPath();ctx.moveTo(0,-.67);ctx.lineTo(.46,.49);ctx.lineTo(0,.29);ctx.lineTo(-.46,.49);ctx.closePath();
 ctx.fillStyle='#b33823';ctx.fill();ctx.lineWidth=.095;ctx.strokeStyle='#fff4d5';ctx.stroke();
}
