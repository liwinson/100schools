// Horizontal arrangement is deliberately a constrained interaction. A convex
// envelope of every real group is swept to the pointer. The saucer and tray
// travel with what they support. The pieces never tumble or pass through a peer.
import R from '@dimforge/rapier3d-compat/rapier.es.js'
import {T,clamp} from './common.mjs'
const bases={Reeds:'Lotus',Plum:'Weave'}
export function carrier(id){return bases[id]||id}
function hull(pts){
  pts.sort((a,b)=>a[0]-b[0]||a[1]-b[1])
  const line=()=>{
    const chain=[]
    for(const p of pts){
      while(chain.length>=2){
        const a=chain.at(-2),b=chain.at(-1)
        if((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])>1.e-10)break
        chain.pop()
      }
      chain.push(p)
    }
    chain.pop();pts.reverse();return chain
  }
  return [...line(),...line()]
}
// A grazing shape cast may exhaust its numerical tolerance. Compute a
// conservative cap independently from the *translated* separating axes of the
// two fixed-orientation footprints. Store the axes once. No per-drag hull build.
function limits(a,b){
  const axes=[]
  for(const list of [a,b]){
    for(let j=0;j<list.length;j++){
      const [x1,z1]=list[j],[x2,z2]=list[(j+1)%list.length]
      const r=Math.hypot(z2-z1,x1-x2)
      if(r<1.e-10)continue
      const x=(z2-z1)/r,z=(x1-x2)/r
      let l=Infinity,h=-Infinity,u=Infinity,v=-Infinity
      for(const p of a){const t=p[0]*x+p[1]*z;l=Math.min(t,l);h=Math.max(t,h)}
      for(const p of b){const t=p[0]*x+p[1]*z;u=Math.min(t,u);v=Math.max(t,v)}
      axes.push([x,z,u-h,v-l])
    }
  }
  return axes
}
function safeFraction(g,n,dx,dz,padding=.00245){
  let enter=-Infinity,leave=Infinity
  const x=g.x-n.x,z=g.z-n.z
  for(const [a,b,lo,hi] of g.limits.get(n)){
    const v=a*dx+b*dz,off=a*x+b*z
    const low=lo-off-padding,high=hi-off+padding
    if(Math.abs(v)<1.e-12){if(low>0||high<0)return 1;continue}
    const one=low/v,two=high/v
    enter=Math.max(enter,Math.min(one,two))
    leave=Math.min(leave,Math.max(one,two))
    if(leave<enter||enter>1||leave<0)return 1
  }
  return clamp(enter,0,1)
}
let init
export async function layout(objects){
  await(init??=R.init())
  const space=new R.World({x:0,y:0,z:0})
  const rows={},off={x:0,y:0,z:0},pos=new T.Vector3()
  for(const [name,node] of Object.entries(objects)){
    const id=carrier(name)
    const g=rows[id]??={nodes:[],points:[],x:0,z:0}
    g.nodes.push(node)
    node.updateWorldMatrix(true,true)
    node.traverse(child=>{
      if(!child.isMesh)return
      const p=child.geometry.attributes.position
      for(let i=0;i<p.count;i++){
        pos.fromBufferAttribute(p,i).applyMatrix4(child.matrixWorld)
        g.points.push([pos.x,pos.z])
      }
    })
  }
  // Rapier works in centimetres in this tiny 2.5D world. The viewer uses metres.
  const all=Object.values(rows)
  for(const g of all){
    const poly=hull(g.points)
    g.poly=poly;g.limits=new Map()
    delete g.points
    const h=R.ColliderDesc.convexHull(new Float32Array(poly.flatMap(([x,z])=>[100*x,-1,100*z,100*x,1,100*z])))
    if(!h)throw Error('Failed to construct swept envelope')
    g.body=space.createCollider(h)
    g.loX=-.707-Math.min(...poly.map(p=>p[0]))
    g.hiX=.707-Math.max(...poly.map(p=>p[0]))
    g.loZ=-.443-Math.min(...poly.map(p=>p[1]))
    g.hiZ=.443-Math.max(...poly.map(p=>p[1]))
  }
  for(const g of all)for(const n of all)if(n!==g)g.limits.set(n,limits(g.poly,n.poly))
  let guards=0
  function shift(g,x,z){
    g.x=x;g.z=z;g.body.setTranslation({x:x*100,y:0,z:z*100})
  }
  function sweep(g,dx,dz){
    const dist=Math.hypot(dx,dz)
    if(dist<.00001)return false
    let time=1
    for(const n of all){
      if(n===g)continue
      // Compare against the independent projection cap below.
      const hit=g.body.castCollider({x:dx*100,y:0,z:dz*100},n.body,off,.24,1,true)
      const cap=safeFraction(g,n,dx,dz)
      if(cap<1&&(!hit||hit.time_of_impact>cap+.001))guards++
      if(cap<1)time=Math.min(time,Math.max(0,cap-.0002/dist))
      if(hit)time=Math.min(time,Math.max(0,hit.time_of_impact-.00035/dist))
    }
    if(time>0)shift(g,g.x+dx*time,g.z+dz*time)
    return time<1
  }
  function move(id,x,z){
    const g=rows[carrier(id)]
    x=clamp(x,g.loX,g.hiX);z=clamp(z,g.loZ,g.hiZ)
    const old=[g.x,g.z]
    if(sweep(g,x-g.x,z-g.z)){
      // Keep the free part of a diagonal drag after a contact.
      if(Math.abs(z-g.z)>Math.abs(x-g.x)){sweep(g,0,z-g.z);sweep(g,x-g.x,0)}
      else{sweep(g,x-g.x,0);sweep(g,0,z-g.z)}
    }
    if(Math.hypot(x-g.x,z-g.z)>.001)boundary++
    return Math.hypot(old[0]-g.x,old[1]-g.z)
  }
  function locate(id){
    const g=rows[carrier(id)]
    return [g.x,g.z]
  }
  function reset(){for(const g of all)shift(g,0,0)}
  let boundary=0
  function probe(){
    const overlaps=[],edges=[]
    for(const [name,g] of Object.entries(rows)){
      if(g.x<g.loX-1e-5||g.x>g.hiX+1e-5||g.z<g.loZ-1e-5||g.z>g.hiZ+1e-5)edges.push(name)
      for(const [other,n] of Object.entries(rows)){
        if(other<=name)continue
        const hit=g.body.contactCollider(n.body,.22)
        if((hit&&hit.distance<.19)||safeFraction(g,n,0,0,.00198)===0)
          overlaps.push([name,other,hit?.distance])
      }
    }
    return {overlaps,edges,boundary,guards,points:Object.fromEntries(Object.keys(rows).map(k=>[k,locate(k)]))}
  }
  return {reset,locate,move,probe,free:()=>space.free()}
}
