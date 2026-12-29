import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {tableZ} from './layout.js';
import {createTeaDynamics} from './tea-dynamics.js';

export async function createStudioService(scene,renderer){
  const [file,dyn]=await Promise.all([new GLTFLoader().loadAsync('./tea-service.glb'),createTeaDynamics()]);
  const meshes=[],batches=[],pots=[],cups=[];
  for(const side of [-1,1]){
    pots.push(dyn.add('pot',new T.Vector3(side*.92,.484,tableZ),side===-1?-.48:2.64));
    for(let i=0;i<6;i++)cups.push(dyn.add('cup',new T.Vector3(i*.92-2.3,.460,tableZ+side*.414),side===1?2.6:.50));
  }
  const fixed=(position,yaw)=>({static:true,position,rotation:new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),yaw)});
  const saucers=cups.map(c=>fixed(new T.Vector3(c.origin.x,.448,c.origin.z),0));
  const treats=[fixed(new T.Vector3(.14,.436,tableZ+.312),.45),fixed(new T.Vector3(-1.79,.450,tableZ+.04),-1.16)];
  const unit=new T.Vector3(1,1,1),p=new T.Vector3(),rot=new T.Quaternion(),matrix=new T.Matrix4(),dummy=new T.Matrix4();
  file.scene.updateMatrixWorld(true);
  for(const [name,items] of [['RiverEwer',pots],['RiverBowl',cups],['RiverSaucer',saucers],['TeaOfferings',treats]]){
    const root=file.scene.getObjectByName(name);
    if(!root)throw Error('Missing authored service '+name);
    const inv=root.matrixWorld.clone().invert();
    root.traverse(o=>{
      if(!o.isMesh)return;
      const local=inv.clone().multiply(o.matrixWorld), inst=new T.InstancedMesh(o.geometry,o.material,items.length);
      inst.name=name+' · '+o.material.name;inst.castShadow=true;inst.receiveShadow=true;inst.frustumCulled=false;
      inst.instanceMatrix.setUsage(T.DynamicDrawUsage);if(!items[0].static)inst.userData.art=items;
      batches.push({inst,local,items});meshes.push(inst);scene.add(inst);
    });
  }
  const drawer=new T.Group();drawer.name='Tea scoop drawer';
  drawer.position.set(1.8,.665,-2.711);
  const walnut=new T.MeshStandardMaterial({color:0x42291f,roughness:.35,metalness:.045});
  const bronze=new T.MeshStandardMaterial({color:0xb18450,roughness:.29,metalness:.76});
  function part(geo,mat,x,y,z){const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.userData.drawer=true;drawer.add(o);meshes.push(o);return o;}
  part(new T.BoxGeometry(.62,.107,.038),walnut,0,0,0);
  part(new T.BoxGeometry(.58,.016,.31),walnut,0,-.04,-.155);
  for(const side of [-1,1])part(new T.BoxGeometry(.022,.08,.31),walnut,side*.279,-.006,-.155);
  part(new T.BoxGeometry(.555,.06,.017),walnut,0,0,-.30);
  part(new T.TorusGeometry(.035,.006,10,36),bronze,0,.002,.035);
  const spoon=part(new T.SphereGeometry(.032,20,10),bronze,-.093,-.011,-.16);
  spoon.scale.set(1,.23,1.33);part(new T.BoxGeometry(.14,.008,.015),bronze,-.009,-.01,-.16);scene.add(drawer);
  const grip=new Map();let slide=0;
  const stream=new T.Mesh(new T.CylinderGeometry(.0027,.0035,1,8),new T.MeshStandardMaterial({color:0x804519,roughness:.11,metalness:.11}));
  stream.name='Oolong from the tilted spout';stream.visible=false;scene.add(stream);
  function sync(){
    for(const b of batches){for(let i=0;i<b.items.length;i++){
      const item=b.items[i];if(item.static){p.copy(item.position);rot.copy(item.rotation);}else dyn.position(item,p,rot);
      matrix.compose(p,rot,unit);dummy.multiplyMatrices(matrix,b.local);b.inst.setMatrixAt(i,dummy);}
      b.inst.instanceMatrix.needsUpdate=true;b.inst.computeBoundingSphere();}
    stream.visible=false;
    for(const a of pots){
      if(!a.owner)continue;
      dyn.position(a,p,rot);
      const tip=new T.Vector3(.267,.207,0).applyQuaternion(rot).add(p);
      const slope=new T.Vector3(1,0,0).applyQuaternion(rot).y;
      if(slope>-.30)continue;
      let bottom=Math.max(.454,tip.y-.35);
      for(const bowl of cups){const at=bowl.body.translation();if(Math.hypot(tip.x-at.x,tip.z-at.z)<.058 && at.y+.065<tip.y)bottom=Math.max(bottom,at.y+.065);}
      if(tip.y-bottom>.012){stream.visible=true;stream.position.set(tip.x,(tip.y+bottom)/2,tip.z);stream.scale.y=tip.y-bottom;break;}
    }
    renderer.shadowMap.needsUpdate=true;
  }
  function begin(key,hit,point,orientation,time){
    if(!hit||grip.has(key))return false;
    if(hit.object.userData.drawer){
      if([...grip.values()].some(h=>h.drawer))return false;
      grip.set(key,{drawer:true,start:point.z,slide});return true;
    }
    const art=hit.object.userData.art?.[hit.instanceId];
    if(!dyn.begin(key,art,point,orientation,time))return false;
    grip.set(key,{art});return true;
  }
  function move(key,point,orientation,time){
    const h=grip.get(key);if(!h)return false;
    if(h.drawer){slide=Math.max(0,Math.min(.29,h.slide+point.z-h.start));drawer.position.z=-2.711+slide;drawer.updateMatrixWorld(true);return true;}
    return dyn.move(key,point,orientation,time);
  }
  function end(key,toss=true,time=performance.now()){if(!grip.delete(key))return false;dyn.end(key,toss,time);return true;}
  sync();
  return {targets:meshes,begin,move,end,holding:key=>grip.has(key),
    releaseAll(){for(const key of [...grip.keys()])end(key,false);},reset(){dyn.resetAll();slide=0;drawer.position.z=-2.711;sync();},
    frame(time){const active=dyn.frame(time);if(active)sync();return active||grip.size>0;}};
}
