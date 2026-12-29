import * as T from 'three';
import {tableZ,smallTables,nookX,nookZ} from './layout.js';

let initializing;
export async function createTeaDynamics(loadEngine=()=>import('./studio-rapier.js')){
  const {default:RAPIER}=await loadEngine();
  await (initializing??=RAPIER.init());
  const world=new RAPIER.World({x:0,y:-9.81,z:0});
  const dt=1/90;world.timestep=dt;
  const articles=[], holds=new Map();
  function box(x,y,z,hx,hy,hz){world.createCollider(RAPIER.ColliderDesc.cuboid(hx,hy,hz).setTranslation(x,y,z).setFriction(.62));}
  box(0,-.061,1.2,6.65,.060,8.55);box(0,.395,tableZ,2.74,.040,.615);
  box(0,.879,-3.18,3.03,.043,.47);box(0,1.05,-5.55,6.58,1.05,.22);
  for(const sign of [-1,1]){
    box(sign*6.59,.34,.25,.06,.34,6.);
    world.createCollider(RAPIER.ColliderDesc.cylinder(.023,.219).setTranslation(sign*.92,.459,tableZ));
    for(let k=0;k<6;k++){
      const x=k*.92-2.30,z=tableZ+sign*.414;
      box(x,.442,tableZ+sign*.416,.19,.006,.12);
      world.createCollider(RAPIER.ColliderDesc.cylinder(.036,.104).setTranslation(x,.422,z).setFriction(.57));
    }
    for(const p of smallTables)box(sign*p.x,.326,p.z,.785,.029,.41);
    box(sign*nookX,.066,nookZ,.95,.062,.73);
  }
  box(0,.446,tableZ,2.75,.004,.17);
  function add(kind,position,yaw=0){
    const rotation=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),yaw);
    const body=world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(position.x,position.y,position.z)
      .setRotation(rotation).setCcdEnabled(true).setCanSleep(true).setLinearDamping(.16).setAngularDamping(.48));
    function collider(d,m){world.createCollider(d.setMass(m).setFriction(.69).setRestitution(.055),body);}
    if(kind==='pot'){
      collider(RAPIER.ColliderDesc.cylinder(.073,.137).setTranslation(0,.102,0),.46);
      collider(RAPIER.ColliderDesc.cylinder(.019,.077).setTranslation(0,.019,0),.13);
      collider(RAPIER.ColliderDesc.ball(.046).setTranslation(.145,.11,0),.03);
      collider(RAPIER.ColliderDesc.ball(.027).setTranslation(.208,.168,0),.012);
      collider(RAPIER.ColliderDesc.ball(.023).setTranslation(.253,.199,0),.008);
      collider(RAPIER.ColliderDesc.ball(.029).setTranslation(-.192,.127,0),.022);
    }else{
      collider(RAPIER.ColliderDesc.cylinder(.007,.031).setTranslation(0,.007,0),.051);
      for(let k=0;k<10;k++){const angle=k*2*Math.PI/10;
        const rot=new T.Quaternion().setFromEuler(new T.Euler(.39,angle,0,'YXZ'));
        collider(RAPIER.ColliderDesc.cuboid(.016,.034,.0042)
          .setTranslation(.050*Math.sin(angle),.043,.050*Math.cos(angle)).setRotation(rot),.006);}
    }
    const art={kind,body,origin:position.clone(),rotation,owner:null};
    articles.push(art);return art;
  }
  function reset(art){
    if(art.owner!==null)end(art.owner,false);
    art.body.setTranslation(art.origin,true);art.body.setRotation(art.rotation,true);
    art.body.setLinvel({x:0,y:0,z:0},true);art.body.setAngvel({x:0,y:0,z:0},true);
  }
  function begin(key,art,point,orientation,time){
    if(!art||art.owner!==null||holds.has(key))return false;
    const inverse=orientation.clone().invert();
    const offset=new T.Vector3().copy(art.body.translation()).sub(point).applyQuaternion(inverse);
    const twist=inverse.clone().multiply(new T.Quaternion().copy(art.body.rotation()));
    art.owner=key;
    holds.set(key,{art,offset,twist,previous:new T.Vector3().copy(art.body.translation()),lastRotation:new T.Quaternion().copy(art.body.rotation()),
      speed:new T.Vector3(),spin:new T.Vector3(),time});
    art.body.setBodyType(RAPIER.RigidBodyType.KinematicPositionBased,true);return true;
  }
  function move(key,point,orientation,time){
    const h=holds.get(key);if(!h)return false;
    const target=h.offset.clone().applyQuaternion(orientation).add(point);
    const rot=orientation.clone().multiply(h.twist).normalize();
    const sec=(time-h.time)/1000;
    if(sec>0 && sec<.12){
      h.speed.copy(target).sub(h.previous).multiplyScalar(1/sec).clampLength(0,2.5);
      const delta=rot.clone().multiply(h.lastRotation.clone().invert());if(delta.w<0)delta.set(-delta.x,-delta.y,-delta.z,-delta.w);
      const angle=2*Math.acos(Math.min(1,Math.max(-1,delta.w)));
      h.spin.set(delta.x,delta.y,delta.z).normalize().multiplyScalar(Math.min(8,angle/sec));
    }else{h.speed.set(0,0,0);h.spin.set(0,0,0);}
    h.art.body.setNextKinematicTranslation(target);h.art.body.setNextKinematicRotation(rot);
    h.previous.copy(target);h.lastRotation.copy(rot);h.time=time;return true;
  }
  function end(key,toss=true,time=performance.now()){
    const h=holds.get(key);if(!h)return false;
    h.art.body.setBodyType(RAPIER.RigidBodyType.Dynamic,true);
    const fresh=toss && time-h.time<=110;
    h.art.body.setLinvel(fresh?h.speed:{x:0,y:0,z:0},true);h.art.body.setAngvel(fresh?h.spin:{x:0,y:0,z:0},true);
    h.art.owner=null;holds.delete(key);return true;
  }
  let last=null,acc=0;
  function frame(time){
    const elapsed=last===null?dt:Math.max(0,Math.min(.055,(time-last)/1000));last=time;acc+=elapsed;
    let active=holds.size>0||articles.some(a=>!a.body.isSleeping());
    while(acc>=dt){world.step();acc-=dt;}
    for(const a of articles){const p=a.body.translation();if(p.y<-.5||Math.abs(p.x)>7||p.z>10.5||p.z< -6.5){reset(a);active=true;}}
    return active;
  }
  function position(a,target,rotation){target.copy(a.body.translation());rotation.copy(a.body.rotation());}
  return {add,begin,move,end,frame,position,articles,holding:key=>holds.has(key),
    releaseAll(){for(const key of [...holds.keys()])end(key,false);},resetAll(){for(const a of articles)reset(a);},dispose(){world.free();}};
}
