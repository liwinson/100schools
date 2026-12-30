import {workshop,costumeMaterial} from './sculpt.js';
import {designFor} from './designs.js';
import {mammal} from './mammals.js';
import {bird} from './birds.js';
import {waterForm} from './scales.js';
import {invertebrate,machine} from './shells.js';
const birds=new Set(['crane','duck','phoenix','thunderbird','fork']);
const water=new Set(['ouroboros','naga','hydra','wyrm','eastern-dragon','couatl','amphisbaena','makara','axolotl','envoy','kappa','croc','basilisk']);
const shells=new Set(['spider','moth','beetle','shell','bat']);
function sculpt(T,p,detail,material) {
 const c=workshop(T,detail,material);
 if(birds.has(p.form))return bird(c,p);
 if(water.has(p.form))return waterForm(c,p);
 if(shells.has(p.form))return invertebrate(c,p);
 if(p.form==='machine')return machine(c,p);
 return mammal(c,p);
}
function company(p){
 if(p.id==='alien-council')return [
   ['envoy',-.54,-.04,.65,0x7ebdb7,0xb56d9b],['shell',-.32,.21,.56,0xb58fa3,0x76b2ae],
   ['mammoth',-.10,-.075,.64,0x9b9394,0xbf7091],['machine',.13,.19,.60,0x82aaa8,0x5d7882],
   ['axolotl',.35,-.02,.68,0x7fbdb6,0xc37797],['crane',.55,.195,.59,0xe0dad0,0x91aebb]
 ];
 if(p.id==='biyi')return [['crane',-.16,.02,.77,0xb47e82,0xe4b2a1],['crane',.16,-.02,.79,0x7d91a1,0xa1b8bb]];
 if(p.id==='descendants')return [['wyrm',0,-.06,1,0xadc0ab,0xaf765e],['wyrm',.24,.12,.62,0xc6ba9e,0x7a9b85],['wyrm',-.16,.24,.41,0xdbbfab,0xad8d66]];
 return [[p.form,0,0,1,p.base,p.accent]];
}
export function character(T,id,detail=1,material=costumeMaterial(T)){
 const design=designFor(id), root=new T.Group(), rigs=[];
 const troupe=company(design);
 troupe.forEach(([form,x,z,s,base,accent],index)=>{
   const costume={...design,form,base,accent,member:index};
   const rig=sculpt(T,costume,detail,material);
   rig.root.position.set(x,0,z);
   rig.root.scale.setScalar(s);root.add(rig.root);rigs.push(rig);
 });
 root.scale.setScalar(design.size);root.name='companion:'+id;return {root,rigs,design};
}
const damp=(a,b,k)=>a+(b-a)*k;
function angle(a,b){return Math.atan2(Math.sin(b-a),Math.cos(b-a));}
function move(rig,t,near,focus,reduced,activity,id,headingDelta){
 const b=rig.bones,tempo=reduced?0:t, wave=Math.sin(tempo*1.54), fast=Math.sin(tempo*3.65);
 const idle=reduced?0:1-focus,bow=reduced?0:focus;
 const body=b.body;
 body.position.y=.008*wave*idle;
 if(b.head){
   const read=/read|record|write|weav|tend|pour|brew|tea|plant|mend|polish|sew|survey|draw/i.test(activity);
   b.head.rotation.y=idle*.16*Math.sin(tempo*.59)+focus*Math.max(-.58,Math.min(.58,headingDelta));
   b.head.rotation.x=idle*((read?.16:.03)+.055*Math.sin(tempo*1.09))-.028*bow;
   b.head.rotation.z=idle*.042*Math.sin(tempo*.75+.7);
   for(const name of ['head1','head2'])if(b[name])b[name].rotation.y=b.head.rotation.y+(reduced?0:.091*Math.sin(tempo*.72+name.length));
 }
 if(b.tail){b.tail.rotation.y=idle*(id==='biscuit'?.24:.098)*Math.sin(tempo*(id==='biscuit'?2.6:1.13));b.tail.rotation.x=.047*wave*idle;}
 if(b.work){b.work.rotation.z=(id==='old-null'?.21:.08)*wave*idle;}
 for(const s of [-1,1]){
  const suffix=s<0?'L':'R',wing=b['wing'+suffix],fore=b['fore'+suffix];
  if(wing)wing.rotation.z=s*idle*(id==='sunny'?(.14+.20*fast):(.034+.077*wave));
  if(fore)fore.rotation.x=idle*(id==='sunny'&&s===1?.32*Math.max(0,fast):.033*wave*s);
 }
 if(id==='mammothy')body.rotation.z=.015*idle*Math.sin(tempo*.8);
}
export function makeCompanions(T,scene,cast,hit,ground){
 const material=costumeMaterial(T),visitors=[];
 for(const [i,row] of cast.entries()){
   const p=designFor(row.id),[x,z]=row.position,room=row.space==='tea',y=ground(x,z)+(row.id==='isaac'?.405:0);
   const anchor=new T.Group();anchor.position.set(x,y,z);anchor.rotation.y=row.heading??0;scene.add(anchor);
   // Distance bands instantiate the fine sculpture only when a visitor approaches.
   const medium=character(T,row.id,.48,material);
   anchor.add(medium.root);anchor.updateWorldMatrix(true,true);
   const box=new T.Box3().setFromObject(medium.root),v=box.getSize(new T.Vector3());
   // setFromObject sees the parent transform; picking targets use world coordinates.
   const centre=box.getCenter(new T.Vector3());
   const pick=room?hit(x,y+1.32,z,.52,.52,.44,anchor.rotation.y,{companion:row.id}):
     hit(centre.x,centre.y,centre.z,Math.max(.48,v.x),Math.max(.52,v.y),Math.max(.49,v.z),0,{companion:row.id});
   visitors.push({row,p,anchor,medium,high:null,pick,phase:i*1.729,focus:0,originX:x,originZ:z,heading:row.heading??0});
 }
 let selected=null,last=0;
 function attention(id){selected=id;}
 function update(elapsed,eye,reduced=false){
    const dt=Math.max(0,Math.min(.083,(elapsed-last)/1000));last=elapsed;
    if(!eye)return;
    for(const v of visitors){
      const {anchor,row,medium}=v,dx=eye.x-anchor.position.x,dz=eye.z-anchor.position.z;
      const distance2=dx*dx+dz*dz,live=distance2<46*46,onsite=distance2>.26*.26||row.space!=='tea';
      anchor.visible=live&&onsite;
      if(v.pick)v.pick.userData.companionUnavailable=!onsite;
      if(!anchor.visible)continue;
      const nearRadius=v.high?.root.visible?6.7:5.9;
      const nearby=distance2<nearRadius*nearRadius;
      if(nearby&&!v.high){
        v.high=character(T,row.id,1,material);anchor.add(v.high.root);
      }
      medium.root.visible=!nearby;if(v.high)v.high.root.visible=nearby;
      const focus=row.id===selected?1:0;
      // The three players work the sideline, each within their own original
      // station. Moving a real picking target along with them keeps XR honest.
      if(row.id==='lionel'||row.id==='sunny'||row.id==='mammothy'){
        const pace=reduced||focus?0:Math.sin(elapsed*.00072+v.phase);
        const shift=(row.id==='sunny'?.30:row.id==='lionel'?.18:.07)*pace;
        const oldX=anchor.position.x,oldZ=anchor.position.z;
        anchor.position.x=damp(oldX,v.originX+Math.cos(v.heading)*shift,reduced?1:1-Math.exp(-dt*5));
        anchor.position.z=damp(oldZ,v.originZ-Math.sin(v.heading)*shift,reduced?1:1-Math.exp(-dt*5));
        anchor.position.y=ground(anchor.position.x,anchor.position.z);
        if(v.pick){v.pick.position.x+=anchor.position.x-oldX;v.pick.position.z+=anchor.position.z-oldZ;v.pick.updateMatrixWorld(true);}
      }
      v.focus=reduced?focus:damp(v.focus,focus,1-Math.exp(-dt*4.3));
      const desired=v.heading===undefined?0:v.heading, target=Math.atan2(dx,dz);
      const turn=row.space==='tea'?Math.max(-.40,Math.min(.40,angle(desired,target))):angle(desired,target);
      anchor.rotation.y+=angle(anchor.rotation.y,desired+turn*v.focus)*(reduced?1:1-Math.exp(-dt*4.2));
      const active=nearby?v.high:medium;
      if(distance2<20*20||!v.resting){
       for(const [i,r] of active.rigs.entries())move(r,elapsed*.001+v.phase+i*.48,nearby,v.focus,reduced,row.action||'',row.id,angle(anchor.rotation.y,target));
       v.resting=distance2>=20*20;
      }
    }
 }
 return {roster:cast,attention,update};
}
