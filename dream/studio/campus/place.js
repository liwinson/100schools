import {buildHalls} from './halls.js';
import {buildPond} from './pond.js';
import {buildGardens} from './gardens.js';
import {courtyardKit} from './kit.js';

function horizon(T,scene){
  const c=document.createElement('canvas');c.width=4096;c.height=1024;
  const pen=c.getContext('2d'),sky=pen.createLinearGradient(0,0,0,760);
  for(const [p,v] of [[0,'#518bb3'],[.56,'#8cc9d9'],[.86,'#e4edda'],[1,'#ffe5ad']])sky.addColorStop(p,v);
  pen.fillStyle=sky;pen.fillRect(0,0,4096,1024);
  let seed=56;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<70;i++){
    const x=rand()*4096,y=320+rand()*340,t=rand()*90+40;
    pen.fillStyle='rgba(255,253,226,.13)';pen.beginPath();
    for(let j=0;j<13;j++){
      const X=x+rand()*t*2,Y=y+rand()*11,r=t*rand()*.38;pen.moveTo(X+r,Y);pen.ellipse(X,Y,r,r*.47,0,0,7);
    }
    pen.fill();
  }
  const light=pen.createRadialGradient(405,512,17,405,512,254);light.addColorStop(0,'#fff8d6');light.addColorStop(1,'rgba(255,236,184,0)');pen.fillStyle=light;pen.fillRect(0,0,4096,1024);
  for(const [i,tint] of ['#a1bcc1','#719da2','#548080','#426854','#36533d'].entries()){
    const layer=pen.createLinearGradient(0,526+i*51,0,812+i*21);
    layer.addColorStop(0,tint);layer.addColorStop(1,i<3?'#e3ebce':tint);
    pen.beginPath();pen.moveTo(0,1024);
    for(let x=0;x<=4096;x++){
      const a=x/4096*2*Math.PI;
      const y=598+i*47-(44-6*i)*Math.sin(a*(7+i)+2*i)-23*Math.sin(15*a-i*2)-11*Math.cos(a*41)-7*Math.sin(a*93+i)-rand()*(i>2?15:4);
      pen.lineTo(x,y);
    }
    pen.lineTo(4096,1024);pen.fillStyle=layer;pen.fill();
  }
  const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;
  const dome=new T.Mesh(new T.SphereGeometry(140,64,32).scale(-1,.50,1),new T.MeshBasicMaterial({map:texture,depthWrite:false,fog:false}));
  texture.repeat.y=1.65;texture.offset.y=-.62;
  texture.wrapT=T.ClampToEdgeWrapping;
  dome.renderOrder=-10;scene.add(dome);scene.background=new T.Color(0xb7d4ce);scene.fog=new T.FogExp2(0xd1e1d7,.011);
  return dome;
}
function bench(k,x,z,yaw){
  const at=(u,v)=>[x+u*Math.cos(yaw)+v*Math.sin(yaw),z-u*Math.sin(yaw)+v*Math.cos(yaw)];
  const plank=(u,y,v,w,h,d,c)=>{const [a,b]=at(u,v);k.box(a,y,b,w,h,d,c,yaw);};
  for(const side of [-1,1]){
    plank(.98*side,.21,0,.19,.42,.49,0x543d31);plank(.98*side,.51,-.29,.12,1,.11,0x764327);
    plank(0,.406,side*.15,2.65,.092,.28,0xbc7542);
    plank(.98*side,.91,-.29,.154,.04,.144,0xf8be65);
  }
  plank(0,.797,-.29,2.58,.186,.06,0x985734);k.shadow(x,z,1.54,1.27,.43);
}
function light(k,x,z,h=1.12){
  k.pole(x,.08,z,.22,.16,0x8e7c64);
  k.pole(x,h/2,z,.084,h,0x82492e);k.pole(x,h,z,.22,.10,0x4c3429);
  k.pole(x,h+.22,z,.169,.36,0xffdb77);k.pole(x,h+.43,z,.23,.079,0x303e41);
  k.pole(x,h+.50,z,.14,.08,0x526670);k.ball(x,h+.59,z,.05,.10,.05,0xe7ad50);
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
export async function campusView(T){
  const scene=new T.Scene(),dome=horizon(T,scene),kit=courtyardKit(T,scene),targets=[];
  const roots=buildHalls(T,kit),water=buildPond(T,kit);
  buildGardens(T,kit);games(T,kit);
  const blank=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:T.DoubleSide});
  function hit(x,y,z,w,h,d,yaw,userData){
    const o=new T.Mesh(new T.BoxGeometry(w,h,d),blank);
    o.position.set(x,y,z);o.rotation.y=yaw;o.userData=userData;o.updateMatrixWorld();targets.push(o);
  }
  const ink=0x543024,gold=0xf8be58;
  const poleX=-1.6,post=12.8;
  kit.pole(poleX,1.69,post,.107,3.38,ink,10);
  kit.pole(poleX,.119,post,.35,.238,0xb59260);
  kit.shadow(poleX,post,.75,.54,.64);
  for(const [j,dir,name,id] of [[0,1,'Tea House  ↑',6],[1,-1,'‹  Library',4],[2,1,'Commons  ›',5],[3,-1,'‹  Garden',10],[4,1,'Pond patio  ›',9]]){
    const y=2.88-j*.39,x=poleX+dir*.69;
    kit.box(x,y,post+.09,1.76,.352,.105,j%2?ink:0x9e5129);
    kit.sign(x,y,post+.15,1.69,.313,0,name);
    kit.sign(x,y,post+.01,1.69,.313,Math.PI,name.replace(/[‹›↑]/g,''));
    kit.ball(x+.89*dir,y,post+.094,.085,.12,.066,gold);
    hit(x,y,post+.11,1.8,.38,.23,0,{destination:id});
  }
  kit.ball(poleX,3.52,post,.23,.28,.23,gold);
  for(const y of [3.27,3.77])kit.pole(poleX,y,post,.17,.066,ink);
  const flecks=[];
  for(let i=0;i<22;i++)flecks.push(Math.cos(i*2.4)*(.45+i*.035),Math.sin(i*1.45)*1.2,Math.sin(i*2.4)*.69);
  const sparks=kit.add(new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(flecks,3)),new T.PointsMaterial({size:.043,color:0xffdb87})));
  sparks.position.set(poleX,2.72,post);
  // Nearest-hit blockers prevent remote selection through a solid façade.
  for(const [x,z,w,d,h] of [[0,-20,13.2,12,4.24],[-23,0,14,20,7.5],[26,0,20,24,8],[29,21,14,12,4.6],
    [-7.82,20,9.36,7,4.25],[7.82,20,9.36,7,4.25],[-9.27,29,11.46,.46,2],[9.27,29,11.46,.46,2]]){
    hit(x,h/2,z,w,h,d,0,{wall:true});
  }
  for(const root of roots){
    hit(...root.front,root.kind==='tea'||root.kind==='lab'?2.66:3.48,2.83,.5,root.yaw,{portal:root.kind});
    if(root.rear)hit(...root.rear,2.7,2.8,.5,Math.PI,{portal:'rear'});
  }
  for(const [i,x,z,w,d] of [[20,-2.6,-30.4,1.2,1.1],[21,2.6,-30.4,1.2,1.1],[22,-30,18.7,2.36,.89],[23,7,30.5,2.72,.82],[24,-9.9,3,.78,2.64],[25,9.9,3,.78,2.64]])hit(x,.47,z,w,.87,d,0,{seat:i});
  // Reassemble the approved illustration without transcoding. Each half fits
  // independently through the release transport; the offline PNG stays whole.
  let art='./campus-v7.png';
  if(location.protocol!=='file:'){
    const parts=await Promise.all(['a','b'].map(async id=>{
      const reply=await fetch('./campus-map-e48e7349-'+id+'.bin');
      if(!reply.ok)throw Error('Campus illustration unavailable.');
      return reply.arrayBuffer();
    }));
    art=URL.createObjectURL(new Blob(parts,{type:'image/png'}));
  }
  const map=await new T.TextureLoader().loadAsync(art);
  document.querySelector('#illustration img').src=map.image.src;
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const board=kit.add(new T.Mesh(new T.PlaneGeometry(3.9,3.9*897/1753),new T.MeshBasicMaterial({map})));
  board.rotation.y=Math.PI/2;board.position.set(-2.82,1.65,20);board.userData.destination=15;targets.push(board);
  const {plane,metrics}=kit.finish();targets.push(plane);
  const paper=document.createElement('canvas');paper.width=768;paper.height=196;
  const ctx=paper.getContext('2d');
  ctx.fillStyle='#69311f';ctx.fillRect(0,0,768,196);
  ctx.fillStyle='#fff1c9';ctx.textAlign='center';ctx.font='bold 54px Georgia,serif';ctx.fillText('Hall unavailable',384,78);
  ctx.font='39px sans-serif';ctx.fillText('←  Outside paths to the pond  →',384,147);
  const notice=new T.CanvasTexture(paper);notice.colorSpace=T.SRGBColorSpace;
  const barriers=[0,1].map(i=>{
    const door=kit.add(new T.Mesh(new T.PlaneGeometry(2.52,.643),new T.MeshBasicMaterial({map:notice})));
    door.position.set(i?4:0,1.68,i?-26.31:-13.69);door.rotation.y=i?Math.PI:0;door.visible=false;return door;
  });
  function closure(value){for(const d of barriers)d.visible=value;}
  return {scene,targets,roots,metrics,closure,frame(ms,cam,reduced){
    dome.position.set(cam.x,cam.y,cam.z);
    water(reduced?0:ms);sparks.rotation.y=reduced?0:ms*.00045;
  }};
}
