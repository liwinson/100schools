import {exteriorFinish} from './facade-finishes.js';
import {asset} from '../academy/files.js';
// Static geometry batched into visibility cells. Rigid groups sit on the
// same land as the walking controller. Sunlight is solved once at build time.
import {roomFaces,paperScreens} from './screens.js';
import {earth} from './earth.js';
import {tablet} from '../academy/tablets.js';
import {Corners,level} from './range.js';
import {height} from './topography.js';
import {sprays} from '../academy/leaves.js';
import {finishTerrain,finishChunks} from './sun.js';
export function courtyardKit(T,scene,grain,leaves) {
  const chunks=new Map(), shapes=new Map(), shadows=[],signs=[],boughs=[],lights=[],faces=[];
  const cultivars=new T.TextureLoader().loadAsync(asset('herbarium.webp'));
  const finishes=new T.TextureLoader().loadAsync(asset('facade-matter.webp'));
  let altitude=null;
  const at=(x,z)=>altitude??height(x,z);
  function pad(x,z,fn){
    const prior=altitude;altitude=height(x,z);
    try{return fn(altitude)}finally{altitude=prior}
  }
  function glow(x,y,z,h=1){lights.push(x,y+at(x,z),z,h)}
  function spray(x,y,z,w,h,index,yaw=0,tilt=-.17,roll=0,shade=1){
    boughs.push({index,pos:[x,y+at(x,z),z],width:w,height:h,yaw,tilt,roll,shade,mirror:(x*y+z)%1>0})
  }
  const pos=new T.Vector3(),scale=new T.Vector3(),quat=new T.Quaternion(),euler=new T.Euler();
  const m=new T.Matrix4(),n=new T.Matrix3(),pt=new T.Vector3(),norm=new T.Vector3(),tone=new T.Color();
  const cube=new T.BoxGeometry(),orb=new T.IcosahedronGeometry(1,0);
  function batch(g,c,x=0,y=0,z=0,w=1,h=1,d=1,yaw=0,tilt=0){
    const a=g.attributes.position,b=g.attributes.normal,k=g.index;
    tone.set(c);
    const base=altitude??(x!==0||z!==0?height(x,z):null);
    m.compose(pos.set(x,y,z),quat.setFromEuler(euler.set(0,yaw,tilt,'YXZ')),scale.set(w,h,d));
    n.getNormalMatrix(m);
    let group;const rank=level(g,w,h,d);
    const finish=g.userData.naturalRock?4:exteriorFinish(c,w,h,d);
    for(let i=0;i<(k?k.count:a.count);i++){
      const j=k?k.getX(i):i;
      pt.fromBufferAttribute(a,j).applyMatrix4(m);
      const up=base??height(pt.x,pt.z);
      pt.y+=up;
      if(!(i%3)){
        const id=Math.floor(pt.x/18)*256+Math.floor(pt.z/18);
        if(!chunks.has(id))chunks.set(id,new Corners());group=chunks.get(id);
      }
      if(b)norm.fromBufferAttribute(b,j).applyNormalMatrix(n);else norm.set(0,1,0);
      group.put(pt,norm,tone,rank,finish);
    }
  }
  function box(x,y,z,w,h,d,c,yaw=0,tilt=0){batch(cube,c,x,y,z,w,h,d,yaw,tilt);}
  function pole(x,y,z,r,h,c,sides=8){
    if(!shapes.has(sides))shapes.set(sides,new T.CylinderGeometry(1,1,1,sides));
    batch(shapes.get(sides),c,x,y,z,r,h,r);
  }
  function ball(x,y,z,u,v,w,c){batch(orb,c,x,y,z,u,v,w);}
  function shadow(x,z,u,v,alpha=.33){shadows.push([x,z,u,v,alpha]);}
  function sign(x,y,z,...args){signs.push([x,y+at(x,z),z,...args]);}
  function glass(corners,name,offset,sn,cs,span=.24){
    const slot=roomFaces.indexOf(name);if(slot<0)return;
    for(const v of corners)v[1]+=at(v[0],v[2]);
    faces.push({corners,slot,offset,sn,cs,span});
  }
  function add(o){scene.add(o);return o;}
  async function finish(opts){
    const facade=await finishes;
    facade.flipY=false;facade.colorSpace=T.NoColorSpace;facade.anisotropy=4;facade.needsUpdate=true;
    const screens=paperScreens(T,add,faces,facade);
    const herbarium=await cultivars;herbarium.flipY=false;herbarium.anisotropy=2;herbarium.colorSpace=T.SRGBColorSpace;herbarium.needsUpdate=true;
    const {field:land,pavingMask}=earth(),ctx=land.getContext('2d');
    const batches=chunks.size;
    grain.flipY=false;grain.anisotropy=2;grain.needsUpdate=true;
    const {triangles,source}=await finishChunks(T,add,chunks,grain,opts,lights,facade);
    for(const [x,z,u,v,a] of shadows){
      ctx.save();ctx.translate((x+64)*16,(z+74)*16);ctx.scale(u*16,v*16);
      const gr=ctx.createRadialGradient(0,0,0,0,0,1);gr.addColorStop(0,'#221616');gr.addColorStop(1,'rgba(37,31,21,0)');
      ctx.fillStyle=gr;ctx.globalAlpha=Math.min(1,a);ctx.fillRect(-1,-1,2,2);ctx.restore();
    }
    const plane=await finishTerrain(T,add,land,pavingMask,grain,opts);
    if(source){
      source.floor=plane.geometry.attributes.position.array;
      source.rows=plane.geometry.userData.width;
      // Capture the same folded leaf surfaces and alpha maps used by Three.
      // This array exists only in the offline bake. It is not a new runtime mesh.
      source.sprigs=[];
    }
    const bunches=new Map();
    for(const b of boughs){
      const id=Math.floor(b.pos[0]/32)*20+Math.floor(b.pos[2]/32)+(b.index>=4?200:0);
      if(!bunches.has(id))bunches.set(id,[]);
      bunches.get(id).push(b);
    }
    for(const [id,b]of bunches){
       const herb=id>99;
       if(herb)for(const t of b)t.index-=4;
       const mesh=add(sprays(b,herb?herbarium:leaves,true,herb?3:2));
       if(source)source.sprigs.push(mesh);
       mesh.geometry.computeBoundingBox();mesh.userData.canopy=true;mesh.userData.tiny=herb&&b.every(leaf=>leaf.height<2.1);
    }
    const labels=document.createElement('canvas');labels.width=2048;labels.height=Math.ceil(signs.length/4)*144;
    const t=labels.getContext('2d'),xyz=[],uv=[];
    signs.forEach(([x,y,z,w,h,yaw,title,sub],i)=>{
      let u=(i%4)*512,v=Math.floor(i/4)*144;
      tablet(t,u,v,512,144,title,'#1c2825');
      for(const [i,j] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
        xyz.push(x+Math.cos(yaw)*(i-.5)*w+Math.sin(yaw)*.009,y+(j-.5)*h,z-Math.sin(yaw)*(i-.5)*w+Math.cos(yaw)*.009);
        uv.push((u+2+i*508)/2048,1-(v+2+(1-j)*140)/labels.height);
      }
    });
    const sheet=new T.CanvasTexture(labels);sheet.colorSpace=T.SRGBColorSpace;sheet.anisotropy=4;
    const panels=new T.BufferGeometry();panels.setAttribute('position',new T.Float32BufferAttribute(xyz,3));panels.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    add(new T.Mesh(panels,new T.MeshBasicMaterial({map:sheet})));
    await screens;
    const metrics={triangles,batches,labels:signs.length,canopy:boughs.length,lanterns:lights.length/4};
    scene.updateMatrixWorld(true);
    return {plane,metrics,source};
  }
  return {box,pole,ball,shadow,sign,geo:batch,add,finish,pad,spray,glow,at,glass};
}
