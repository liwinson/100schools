import {asset} from './files.js';
import * as T from 'three';
// Individual sprays grow from modeled branch tips. A folded grid keeps the
// crown volumetric from below and when crossing it. One alpha-tested draw.
export function sprays(bunches,texture,farFog=false,tiles=2){
 if(!bunches.length)return;
 const xyz=[],uv=[],idx=[],rgb=[],v=new T.Vector3(),e=new T.Euler(),q=new T.Quaternion();
 for(const {pos,index,width:w,height:h,yaw,tilt,roll,mirror,shade=1} of bunches){
   const cellX=index%tiles,cellY=Math.floor(index/tiles);
   const origin=xyz.length/3;
   q.setFromEuler(e.set(tilt,yaw,roll,'YXZ'));
   for(let y=0;y<=2;y++)for(let x=0;x<=2;x++){
     const s=x*.5,t=y*.5;
     v.set((s-.5)*w,(.5-t)*h+(x===1?0:-.072*h),(.082*(1-Math.abs(x-1))+.138*Math.abs(y-1))*w).applyQuaternion(q);
     xyz.push(v.x+pos[0],v.y+pos[1],v.z+pos[2]);
     if(tiles===2)uv.push(.5*(cellX+.006+.986*(mirror?1-s:s)),.5*(cellY+.004+.982*t));
     else {
       const top=[.002,.332,.651][cellY],bottom=[.33,.65,.994][cellY];
       uv.push((cellX+.006+.987*(mirror?1-s:s))/tiles,top+(bottom-top)*t);
     }
     const value=shade*(1.13-.41*t)*(x===1?1:.948);
     rgb.push(value,value*.991,value*.976);
     if(x!==2&&y!==2){
        const a=origin+y*3+x;
        idx.push(a,a+3,a+1,a+1,a+3,a+4);
     }
   }
 }
 const g=new T.BufferGeometry();
 for(const [id,v,k] of [['position',xyz,3],['uv',uv,2],['color',rgb,3]])g.setAttribute(id,new T.Float32BufferAttribute(v,k));
 g.setIndex(idx);
 const m=new T.MeshBasicMaterial({map:texture,vertexColors:true,side:T.DoubleSide,alphaTest:.445,alphaToCoverage:true,toneMapped:false,fog:farFog});
 const r=new T.Mesh(g,m);r.name='Ginkgo, spring plum, pine and hanging vines';
 return r;
}
export function cluster(k,x,y,z,w,h,index,angle=0,pitch=0,roll=0,shade=1){
 k.decor.push({type:'spray',pos:k.here(x,y,z),width:w,height:h,index,yaw:k.yaw()+angle,tilt:pitch,roll,shade,mirror:k.rand()<.5})
}
let pending;
export function canopyTexture(){
 return pending??=new T.TextureLoader().loadAsync(asset('boughs.webp')).then(t=>{
   t.flipY=false;t.anisotropy=2;t.colorSpace=T.SRGBColorSpace;
   return t;
 }).catch(err=>{pending=null;throw err});
}
