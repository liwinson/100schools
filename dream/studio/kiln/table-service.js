// The original Rapier service owns motion and grip. Only one RiverBowl
// instance changes its appearance. Restoring it does not reset any other pot.
import * as T from 'three';
import {tableZ} from '../layout.js';
import {asCup,full} from './guest.mjs';
import {imprint} from './postmark.mjs';
import {loadEdition} from './chapters.js';

function porcelain(m,texture){
  const g=new T.BufferGeometry();
  for(const k of ['position','normal','uv'])g.setAttribute(k,new T.BufferAttribute(m[k],k==='uv'?2:3));
  g.setIndex(new T.BufferAttribute(m.index,1));
  const material=new T.MeshStandardMaterial({map:texture,roughness:m.pal.rough,metalness:0});
  material.color.fromArray(m.pal.base);
  const cup=new T.Mesh(g,material);
  cup.name='A cup for the crossing · '+m.r.paint+' · '+m.r.glaze;
  cup.castShadow=cup.receiveShadow=true;
  // Intersect the true inner wall with the tea plane, including the diagonal
  // of each triangle. The lip can be fluted and need not be circular.
  const n=m.segments,rank=new Uint16Array(m.rows.length*n);
  m.weld.forEach((k,i)=>rank[k]=i);
  const tea=new T.BufferGeometry(),count=2*n;
  const v=new T.BufferAttribute(new Float32Array(3*(count+1)),3);
  const norm=new T.BufferAttribute(new Float32Array(3*(count+1)),3);
  const faces=[];
  for(let i=0;i<=count;i++){
    norm.setXYZ(i,0,1,0);
    if(i<count)faces.push(0,i+1,(i+1)%count+1);
  }
  tea.setAttribute('position',v);tea.setAttribute('normal',norm);tea.setIndex(faces);
  const water=new T.Mesh(tea,new T.MeshStandardMaterial({color:0x692609,roughness:.18,emissive:0x461b03,envMapIntensity:.35,side:T.DoubleSide}));
  water.name='Amber tea';water.frustumCulled=false;cup.add(water);
  let previous=-1;
  function level(f){
    if(f===previous)return;
    const y=full(m,f),p=m.position;
    let i=m.inside;
    while(m.rows[i+1].y>y)i++;
    const t=(m.rows[i].y-y)/(m.rows[i].y-m.rows[i+1].y);
    v.setXYZ(0,0,y*.001,0);
    for(let j=0;j<count;j++){
      const a=rank[i*n+(Math.ceil(j/2)%n)]*3,b=rank[(i+1)*n+Math.floor(j/2)]*3;
      v.setXYZ(j+1,(p[a]+(p[b]-p[a])*t)*1.0012,y*.001,(p[a+2]+(p[b+2]-p[a+2])*t)*1.0012);
    }
    v.needsUpdate=true;previous=f;
  }
  level(1);
  return {cup,water,level,dispose(){g.dispose();material.dispose();tea.dispose();water.material.dispose();texture.dispose()}};
}

async function wrap(paint,signal,renderer){
  const data=await loadEdition(paint,signal);
  const url=URL.createObjectURL(new Blob([data],{type:'image/jpeg'}));
  try{
    const tex=await new T.TextureLoader().loadAsync(url);
    tex.flipY=false;tex.colorSpace=T.SRGBColorSpace;
    tex.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),8);
    return tex;
  }finally{URL.revokeObjectURL(url)}
}

export function tableService({scene,studio,targets,renderer,redraw,reduce}){
  const dishes=(studio?.targets||[]).filter(o=>o.name.startsWith('RiverBowl · ')&&o.isInstancedMesh&&o.userData.art);
  const cups=dishes[0]?.userData.art||[];
  const saved=dishes.map(()=>new T.Matrix4());
  const park=new T.Matrix4().makeTranslation(0,-800,0),check=new T.Matrix4();
  let place=-1,clay=null,live='',pending=null,started=null,inside=false;
  function nearest(s){
    if(!s?.seat||s.seat>12)return 8; // the third cushion on the south side
    return cups.reduce((best,c,i)=>{
      const distance=a=>Math.hypot(a.origin.x-s.x,a.origin.z-s.z);
      return distance(c)<distance(cups[best])?i:best;
    },0);
  }
  function restore(){
    if(place<0)return;
    for(let j=0;j<dishes.length;j++){
      const d=dishes[j];d.getMatrixAt(place,check);
      if(check.equals(park)){d.setMatrixAt(place,saved[j]);d.instanceMatrix.needsUpdate=true}
    }
    place=-1;
    renderer.shadowMap.needsUpdate=true;
  }
  function sync(){
    if(!clay||place<0)return;
    const art=cups[place],o=clay.cup;
    if(art){
      for(let j=0;j<dishes.length;j++){
        const d=dishes[j];d.getMatrixAt(place,check);
        if(!check.equals(park)){
          saved[j].copy(check);
          d.setMatrixAt(place,park);d.instanceMatrix.needsUpdate=true;
        }
      }
      o.position.copy(art.body.translation());o.quaternion.copy(art.body.rotation());
      // Do not show tea glued to an inverted cup.
      clay.water.visible=1-2*(o.quaternion.x**2+o.quaternion.z**2)>.925;
    }else{
      o.position.set(-.46,.46,tableZ+.414);
    }
    o.updateMatrixWorld(true);
  }
  function move(s){
    if(!clay)return;
    const dest=nearest(s);
    if(place!==dest){restore();place=dest;sync();redraw()}
  }
  function unmount(){
    restore();
    if(!clay)return;
    const i=targets.indexOf(clay.cup);
    if(i>=0)targets.splice(i,1);
    scene.remove(clay.cup);clay.dispose();clay=null;live='';started=null;
    redraw();
  }
  function seat(s){if(inside&&clay&&s?.seat>=1&&s.seat<=12)move(s)}
  function pour(){
    if(!clay)return;
    started=reduce.matches?null:performance.now();clay.level(started===null?1:0);redraw();
  }
  function frame(t,active){
    if(!clay)return false;
    if(active)sync();
    if(started==null)return false;
    const v=reduce.matches?1:T.MathUtils.clamp((t-started)/1400,0,1);
    clay.level(v*v*(3-2*v));
    if(v===1)started=null;
    return true;
  }
  let lastSeat=null;
  async function set(value,s,fill=false){
    if(!dishes.length||cups.length!==12)return;
    lastSeat=s;inside=!!s;
    if(pending){pending.abort();pending=null}
    if(!value){unmount();return}
    if(!s)return;
    const m=asCup(value),key=imprint(m.r);
    if(live===key){move(s);if(fill)pour();return}
    const request=pending=new AbortController();
    try{
      const texture=await wrap(m.r.paint,request.signal,renderer);
      if(request.signal.aborted){texture.dispose();return}
      const next=porcelain(m,texture);
      unmount();clay=next;live=key;
      const cup=next.cup;
      if(cups.length){
        cup.userData.art=cups;
        cup.raycast=function(ray,list){
          const start=list.length;
          T.Mesh.prototype.raycast.call(this,ray,list);
          for(let j=start;j<list.length;j++)list[j].instanceId=place;
        };
        targets.push(cup);
      }
      scene.add(cup);move(lastSeat);if(fill)pour();
    }catch(e){if(!request.signal.aborted)throw e}
    finally{if(request===pending)pending=null}
  }
  return {set,sync,frame,pour,available:dishes.length>0&&cups.length===12,seat(s){lastSeat=s;seat(s)},get place(){return place},get ready(){return !!clay}};
}
