import {asset} from '../academy/files.js';
import {tablet,loadScript} from '../academy/tablets.js';
import {readingBay} from './sky-halls.js';
import {buildHalls} from './halls.js';
import {buildPond} from './pond.js';
import {buildGardens} from './gardens.js';
import {courtyardKit} from './kit.js';

import {visibility} from './range.js';
import {horizon} from './clouds.js';
import {height} from './topography.js';
import {entrances} from './portals.js';
import {latchAt} from '../academy/threshold.js';
import {canopyTexture} from '../academy/leaves.js';
import {panorama,visitors} from './ridge.js';
import {atriumBoard} from './board.js';
import {cast} from './cast.js';
import {makeCompanions} from './companions/models.js';
import {wireCompanionHits} from './companions/conversation.js';
function bench(k,x,z,yaw){
  const at=(u,v)=>[x+u*Math.cos(yaw)+v*Math.sin(yaw),z-u*Math.sin(yaw)+v*Math.cos(yaw)];
  const plank=(u,y,v,w,h,d,c)=>{const [a,b]=at(u,v);k.box(a,y,b,w,h,d,c,yaw);};
  for(const side of [-1,1]){
    plank(.98*side,.21,0,.19,.42,.49,0x543d31);plank(.98*side,.51,-.29,.12,1,.11,0x764327);
    plank(0,.406,side*.15,2.65,.092,.28,0xbc7542);
    plank(.98*side,.91,-.29,.154,.04,.144,0xf8be65);
  }
  // A through-tenon under each seat, a fine split rim and paired ingot
  // braces. Only the existing seat target is interactive.
  plank(0,.797,-.29,2.58,.186,.06,0x985734);
  plank(0,.281,-.039,2.144,.088,.078,0x734d36);
  for(const side of [-1,1]){
    plank(0,.412,.295*side,2.658,.052,.023,0x8c5735);
    plank(0,.797+side*.077,-.29,2.586,.017,.072,0xc4915b);
    const [a,b]=at(side*.833,-.039);
    k.box(a,.29,b,.32,.039,.084,0x875238,yaw,-side*.434);
    plank(.98*side,.091,0,.233,.08,.501,0x3e2826);
    plank(.98*side,.344,.239,.195,.052,.068,0x684839);
    plank(.98*side,.964,-.29,.168,.039,.159,0x5e392b);
    plank(.98*side,.994,-.29,.129,.024,.124,0xb17a39);
    for(const face of [-1,1]){
      const [u,v]=at(1.165*side,-.29+.036*face);
      k.ball(u,.792,v,.027,.021,.027,0xd49445);
      const [q,r]=at(.061*side,-.29+.038*face);
      k.box(q,.803,r,.127,.019,.014,0xb17a39,yaw,side*.617);
    }
    for(const j of [-1,1])plank(side*1.19,.452,.155*j,.041,.004,.041,0x543d31);
  }
  k.shadow(x,z,1.54,1.27,.43);
}
function light(k,x,z,h=1.12){
  k.pole(x,.08,z,.22,.16,0x8e7c64);
  k.pole(x,h/2,z,.084,h,0x82492e);k.pole(x,h,z,.22,.10,0x4c3429);
  k.pole(x,h+.22,z,.169,.36,0xffdb77);k.pole(x,h+.43,z,.23,.079,0x303e41);
  k.pole(x,h+.50,z,.14,.08,0x526670);k.ball(x,h+.59,z,.05,.10,.05,0xe7ad50);
  for(let i=0;i<6;i++){
    const a=(i+.5)*Math.PI/3;
    k.box(x+.171*Math.sin(a),h+.218,z+.171*Math.cos(a),.023,.366,.022,0x543d31,a);
  }
  k.pole(x,h+.386,z,.187,.034,0xd49445);
  k.pole(x,h+.075,z,.189,.021,0xd49445);
  k.pole(x,.179,z,.151,.057,0x543d31);
  k.pole(x,h-.075,z,.127,.064,0xb17a39);
  k.shadow(x,z,.46,.38,.56);
}
function games(T,k){
  for(const side of [-1,1]){
    const x=side*4.94;
    k.pole(x,1.34,0,.073,2.68,0xae5a2c,12);
    k.pole(x,.13,0,.17,.26,0x755239);k.ball(x,2.72,0,.11,.14,.11,0xe8b44c);
    for(const y of [.3,1.42,2.42,2.6])k.pole(x,y,0,.085,.06,0xeec868);
    for(const z of [-3,3])bench(k,side*9.9,z,-side*Math.PI/2);
    for(const z of [-11.5,11.5])light(k,side*10.5,z);
    for(const z of [-13.32,-23.6])light(k,side*7.08,z,.8);
  }
  // True open mesh, with cream seam tape on top and bottom.
  for(let i=-28;i<=28;i++)k.box(i*.17,1.94,0,.012,.98,.012,0x384448);
  for(let i=0;i<=6;i++)k.box(0,1.45+.16*i,0,9.84,i===6?.066:i===0?.035:.012,.015,i===6?0xfff8c8:0x384448);
  k.shadow(1.87,3.46,.26,.19,.71);
  const c=document.createElement('canvas');c.width=512;c.height=256;
  const ctx=c.getContext('2d');
  for(let i=0;i<512;i++){
    ctx.fillStyle=['#fff7df','#3b5481','#e5ae47'][Math.floor(i/57)%3];
    ctx.fillRect(i,0,1,256);
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  const ball=k.add(new T.Mesh(new T.SphereGeometry(.124,20,16),new T.MeshBasicMaterial({map})));
  ball.position.set(1.87,.126,3.46);ball.rotation.z=.61;
  bench(k,7,30.5,0);light(k,8.56,30.49,1.33);
  k.sign(7,1.43,30.03,2.81,.49,0,'Latecomer’s Bench');
  k.box(7,.46,30.02,.09,1.83,.09,0x64432d);
  // A brass meridian and gnomon in the measuring yard.
  k.pole(17,.02,21,1.22,.04,0x9a7750,32);k.pole(17,.05,21,1.15,.025,0xe1d5b4,32);
  for(let j=0;j<24;j++){const a=j*Math.PI/12;k.box(17+Math.sin(a),.072,21+Math.cos(a),.025,.014,j%3===0?.23:.13,0x664426,a);}
  k.box(17,.36,21,.055,.87,.052,0xb37231,0,-.65);
}
export async function campusView(T,options={}){
  const scene=new T.Scene(),blank=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:T.DoubleSide});
  const [dome,leaves,grain]=await Promise.all([horizon(T,scene),canopyTexture(),new T.TextureLoader().loadAsync(asset('surfaces.webp')),loadScript()]);
  const kit=courtyardKit(T,scene,grain,leaves),targets=[];
  const roots=buildHalls(T,kit),water=buildPond(T,kit,options.reflectionBake||options.bake);
  buildGardens(T,kit);games(T,kit);panorama(T,kit,bench,light);visitors(T,kit,hit);
  function hit(x,y,z,w,h,d,yaw,userData){
    const o=new T.Mesh(new T.BoxGeometry(w,h,d),blank);
    o.position.set(x,y,z);o.rotation.y=yaw;o.userData=userData;o.updateMatrixWorld();targets.push(o);return o;
  }
  const ink=0x543024,gold=0xf8be58;
  const poleX=-1.75,post=14.55;
  kit.pole(poleX,1.69,post,.107,3.38,ink,10);
  kit.pole(poleX,.119,post,.35,.238,0xb59260);
  kit.shadow(poleX,post,.75,.54,.64);
  for(const [j,dir,name,id] of [[0,1,'Tea House  ↑',6],[1,-1,'‹  Library',4],[2,1,'Teaching & Commons',5],[3,-1,'‹  Garden',10],[4,1,'Pond patio  ›',9]]){
    const y=2.88-j*.39,x=poleX+dir*.69;
    kit.box(x,y,post+.09,1.76,.352,.105,j%2?ink:0x9e5129);
    kit.sign(x-.103*dir,y,post+.15,1.512,.313,0,name);
    kit.sign(x,y,post+.01,1.69,.313,Math.PI,name.replace(/[‹›↑]/g,''));
    kit.ball(x+.89*dir,y,post+.094,.085,.12,.066,gold);
    // Tapered ends in bronze point to each wing without relying on labels.
    for(const r of [-1,1]){
       if(id===6)kit.box(x+.769+r*.052,y+.041,post+.169,.153,.028,.027,gold,0,-r*.799);
       else kit.box(x+.77*dir,y+.046*r,post+.169,.143,.029,.027,gold,0,-dir*r*.736);
    }
    if(id===6)kit.box(x+.769,y-.029,post+.169,.028,.165,.027,gold);
    hit(x,y,post+.11,1.8,.38,.23,0,{destination:id});
  }
  kit.ball(poleX,3.52,post,.23,.28,.23,gold);
  for(const y of [3.27,3.77])kit.pole(poleX,y,post,.17,.066,ink);
  const flecks=[];
  for(let i=0;i<22;i++)flecks.push(Math.cos(i*2.4)*(.45+i*.035),Math.sin(i*1.45)*1.2,Math.sin(i*2.4)*.69);
  const sparks=kit.add(new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(flecks,3)),new T.PointsMaterial({size:.043,color:0xffdb87})));
  sparks.position.set(poleX,2.72,post);
  // Nearest-hit blockers prevent remote selection through a solid façade.
  for(const [x,z,w,d,h] of [[0,-20,13.2,12,4.24],[-23,0,14,20,9.16],[26,0,20,24,8.04],[29,21,14,12,4.6],
    [-7.82,20,9.36,7,4.25],[7.82,20,9.36,7,4.25],[-9.27,29,11.46,.46,2],[9.27,29,11.46,.46,2]]){
    hit(x,h/2,z,w,h,d,0,{wall:true});
  }
  // Query and the Archivists stand inside the outer Library supports.
  // Stop both a door click and a conversation ray at the nearer pier.
  for(const side of [-1,1]){
    const x=-16+readingBay.run,z=side*readingBay.post,d=readingBay.diameter;
    hit(x,readingBay.beam/2,z,d,readingBay.beam,d,0,{wall:true});
    hit(x,.218,z,.896,.436,.896,0,{wall:true});
  }
  // The retaining wall sits between the two levels of the eastern climb.
  // The controller ray must meet its masonry before it can select the summit door.
  hit(24.2,2.6,-57.5625,12.6,3.75,.275,0,{wall:true});
  const teaMarks=[];
  for(const [id,[x,z,turn,w]]of Object.entries(entrances)){
    const y=height(x,z),yaw=turn*Math.PI*.5,dx=Math.sin(yaw),dz=Math.cos(yaw);
    const wide=id==='foyer'||id==='library';
    const offset=id==='shed'?.18:.295;
    const latch=latchAt(scene,x+dx*offset,y+1.775,z+dz*offset,yaw,wide?.472:.403);
    if(id==='tea'||id==='rear')teaMarks.push(latch);
    hit(x+dx*.18,y+1.727,z+dz*.18,w,3.453,.565,yaw,{portal:id});
    // A smaller, separate hit slab follows the actual overdoor sign.
    const a=wide||id==='lab'||id==='tea'?.886:.445;
    hit(x+dx*a,y+(id==='shed'?2.37:3.502),z+dz*a,wide?3.38:2.64,id==='shed'?.5:.699,.211,yaw,{portal:id});
  }
  for(const [x,z,w,d,h]of [[-24,-57.7,9,6.3,4.6],[-5,-57.5,7.4,5.45,3.8],[19,-63,9.4,6.1,4.6],[-48,-57.85,6.71,5.3,4],[35,-49,8.2,6,4.4],[-19.53,26.75,3.45,3.6,2.66],[32,-32,6.25,5.4,4],[44,-34,6.25,5.4,4],[46,-48,6.25,5.4,4],[43.55,-17.85,6.15,5.4,4]]){
    hit(x,height(x,z)+h/2,z,w,h,d,0,{wall:true});
  }
  for(const [i,x,z,w,d] of [[20,-2.6,-30.4,1.2,1.1],[21,2.6,-30.4,1.2,1.1],[22,-30,18.7,2.36,.89],[23,7,30.5,2.72,.82],[24,-9.9,3,.78,2.64],[25,9.9,3,.78,2.64],[43,2,-54.3,3.5,.85],[44,-41,-39.3,2.7,1],[45,10.5,-59.3,2.7,1],[46,-45,17.4,2.7,1]])hit(x,height(x,z)+.47,z,w,.87,d,0,{seat:i});
  const board=atriumBoard(T,kit);
  board.userData.map=true;targets.push(board);
  const {plane,metrics,source}=await kit.finish(options);await water.ready;targets.push(plane);
  const paper=document.createElement('canvas');paper.width=768;paper.height=196;
  const ctx=paper.getContext('2d');
  tablet(ctx,0,0,768,196,'Hall unavailable','#4a2118');
  const notice=new T.CanvasTexture(paper);notice.colorSpace=T.SRGBColorSpace;
  const barriers=[0,1].map(i=>{
    const door=kit.add(new T.Mesh(new T.PlaneGeometry(2.52,.643),new T.MeshBasicMaterial({map:notice})));
    door.position.set(i?4:0,1.68,i?-26.31:-13.69);door.rotation.y=i?Math.PI:0;door.visible=false;return door;
  });
  function closure(value){for(const d of barriers)d.visible=value;for(const t of teaMarks)t.visible=!value;}
  const limit=visibility(scene);
  // Living figures are never part of the static bake or window captures.
  const companions=options.bake||options.reflectionBake?null:
    makeCompanions(T,scene,cast.filter(p=>!p.space||p.space==='campus'),hit,height);
  if(companions)wireCompanionHits(companions,targets);
  return {scene,targets,roots,metrics,source,closure,companions,frame(ms,cam,reduced,detail=1){
    companions?.update(ms,cam,reduced,detail);
    limit(cam,detail);
    dome.position.set(cam.x,cam.y,cam.z);
    water.frame(reduced?0:ms);sparks.rotation.y=reduced?0:ms*.00045;
  }};
}
