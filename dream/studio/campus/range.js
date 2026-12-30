// Resolve shadows in the original, deterministic export order. Only then
// arrange a cell in draw order. Whole objects recede so a lantern won't
// start shedding individual facets. Shells and branches stay continuous.
const PAGE=3*768;
export class Corners{
  pages=[];length=0;counts=new Uint32Array(6);
  put(p,n,c,rank,naturalRock=false){
    const i=this.length%PAGE;
    if(i===0)this.pages.push({data:new Float32Array(PAGE*9),levels:new Uint8Array(PAGE/3),natural:new Uint8Array(PAGE/3)});
    const {data:a,levels,natural}=this.pages[this.pages.length-1];
    // Keep every vertex of a weathered face on the same shader branch.
    if(i%3===0){levels[i/3]=rank;natural[i/3]=naturalRock?1:0}
    let j=9*i;
    a[j++]=p.x;a[j++]=p.y;a[j++]=p.z;
    a[j++]=n.x;a[j++]=n.y;a[j++]=n.z;
    a[j++]=c.r;a[j++]=c.g;a[j]=c.b;
    this.counts[rank]++;this.length++;
  }
  offsets(){
    const sizes=this.counts.slice();for(let i=1;i<sizes.length;i++)sizes[i]+=sizes[i-1];
    return sizes;
  }
}
export function level(g,w,h,d){
 if(g.userData.distanceTier!==undefined)return g.userData.distanceTier;
 if(g.type==='TorusGeometry'||g.type==='CircleGeometry'){
    const r=g.parameters.radius;
    return r>.36?0:r>.16?2:4;
 }
 if(g.type==='SphereGeometry')return 0;
 if(g.type==='CylinderGeometry'||g.type==='IcosahedronGeometry') {
    w*=2;d*=2;if(g.type==='IcosahedronGeometry')h*=2;
 }else if(g.type!=='BoxGeometry')return 0;
 const big=Math.max(w,h,d),mid=w+h+d-big-Math.min(w,h,d);
 if(big>=2.36||mid>.602)return 0;
 if(big>1.25&&mid>.07||mid>.294)return 1;
 if(big>.73&&mid>.049||mid>.161)return 2;
 if(big>.451||mid>.095)return 3;
 if(big>.15||mid>.05)return 4;
 return 5;
}
export function visibility(scene){
 const chunks=[],leaves=[];
 for(const o of scene.children){
   if(o.userData.cull)chunks.push(o);
   if(o.userData.canopy)leaves.push(o);
 }
 const handles=chunks.concat(leaves);
 let lastX=Infinity,lastZ=Infinity,lastY=Infinity,scale=0;
 function limits(camera,quality=1){
    const {x,y,z}=camera;
    if(quality===scale&&Math.abs(lastX-x)+Math.abs(lastZ-z)+Math.abs(lastY-y)<.265)return;
    lastX=x;lastY=y;lastZ=z;scale=quality;
    for(const o of handles){
       const g=o.geometry,b=g.boundingBox;
       const u=Math.max(0,b.min.x-x,x-b.max.x),v=Math.max(0,b.min.z-z,z-b.max.z),w=Math.max(0,b.min.y-y,y-b.max.y);
       const d=Math.sqrt(u*u+v*v+w*w)/quality;
       if(o.userData.canopy){
          o.visible=d<(o.userData.tiny?42:126);
          continue;
       }
       const tier=d<9?5:d<16?4:d<24?3:d<35?2:d<52?1:0;
       g.setDrawRange(0,o.userData.sizes[tier]);
    }
 }
 return limits;
}
