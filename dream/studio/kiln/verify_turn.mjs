
/* Read the emitted bytes and check topology by exact position (UVs can split).
 * The deterministic extreme suite exercises both meshes and all fluting counts. */
import {preset,turn,fields,forms,qualities,pack,recover,recipe,string} from './turn.mjs'
import {asCup,tableCheck,full,inside,cupSample} from './guest.mjs'
import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const root='build/wheel/'
mkdirSync(root,{recursive:true})
const art={}
let sets=0,examples=0,accepted=0,slices=0,high=0,low=1e6,minimum=Infinity
function check(obj,keep){
  const m=turn(obj)
  const paper=(art[obj.paint]??=read('build/paper/'+obj.paint+'.jpg'))
  const file=pack(m,paper)
  assert.deepEqual(recover(file),recipe(obj))
  const meta=new DataView(file.buffer)
  const count=meta.getUint32(12,true)
  const top=JSON.parse(new TextDecoder().decode(file.subarray(20,20+count)))
  assert.equal(top.meshes.length,1);assert.equal(top.meshes[0].primitives.length,1)
  function access(i){
    const a=top.accessors[i],v=top.bufferViews[a.bufferView]
    const Type=i===3?Uint16Array:Float32Array
    return new Type(file.buffer,28+count+v.byteOffset,v.byteLength/Type.BYTES_PER_ELEMENT)
  }
  const p=access(0),n=access(1),uv=access(2),tri=access(3)
  const unique=new Map(),rev=[],V=[]
  for(let i=0;i<p.length;i+=3){
    const k=p[i]+','+p[i+1]+','+p[i+2]
    assert(p[i+1]>=0&&p[i+1]<=m.r.height/1000+1e-6)
    if(!unique.has(k)){unique.set(k,unique.size);V.push([p[i],p[i+1],p[i+2],n[i],n[i+1],n[i+2]])}
    const v=unique.get(k)
    for(let z=0;z<3;z++)assert.equal(V[v][3+z],n[i+z])
    rev.push(v)
    assert(Number.isFinite(p[i]+p[i+1]+p[i+2]))
    assert(Math.abs(Math.hypot(n[i],n[i+1],n[i+2])-1)<.000003)
  }
  for(const v of uv)assert(v>=0&&v<=1)
  let volume=0
  const edges=new Map(),len=unique.size
  function add(a,b){
    const x=Math.min(a,b)*len+Math.max(a,b)
    let edge=edges.get(x)
    if(edge===undefined)edges.set(x,a<b?1:-1)
    else{
      assert(edge===(a<b?-1:1),'Boundary used twice in same direction or nonmanifold edge')
      edges.set(x,0)
    }
  }
  for(let i=0;i<tri.length;i+=3){
    const a=rev[tri[i]],b=rev[tri[i+1]],c=rev[tri[i+2]]
    const [x,y,z]=V[a],[u,v,w]=V[b],[t,r,s]=V[c]
    const nx=(v-y)*(s-z)-(w-z)*(r-y),ny=(w-z)*(t-x)-(u-x)*(s-z),nz=(u-x)*(r-y)-(v-y)*(t-x)
    const area=Math.hypot(nx,ny,nz)*500000
    assert(area>1.e-7,'Zero area');minimum=Math.min(minimum,area)
    volume+=(x*nx+y*ny+z*nz)/6
    add(a,b);add(b,c);add(c,a)
  }
  assert(volume>0)
  for(const value of edges.values())assert.equal(value,0)
  assert.equal(len-edges.size+tri.length/3,2)
  assert.equal(m.min[1],0)
  assert(Math.abs(m.max[1]*1000-obj.height)<.0001)
  if(!tableCheck(m)){
    accepted++
    assert.equal(asCup(obj).r.height,obj.height)
    for(let j=0;j<=100;j++){
      const mm=full(m,j/100)
      const v=inside(m,mm)
      assert(v.radius-v.gain>9)
      slices++
    }
  }
  sets++;low=Math.min(low,tri.length/3);high=Math.max(high,tri.length/3)
  if(keep){
    const dest=root+keep
    write(dest+'.glb',file);write(dest+'.json',string(obj));examples++
  }
}
for(const key of Object.keys(forms)){
  for(const quality of Object.keys(qualities)){
    const r={...preset(key),quality}
    check(r,key+'-'+quality)
  }
}
const sample=cupSample()
check(sample,'Visitor')
for(const h of [53,103])for(const d of [70,142])for(const foot of [32,86])for(const quality of Object.keys(qualities))for(const lobes of [0,6,8,10]){
  const r={...sample,height:h,rim:d,neck:d,shoulder:d,belly:d,foot,quality,lobes}
  check(r)
}
for(let bits=0;bits<64;bits++){
  for(const lobes of [0,6,8,10])for(const quality of Object.keys(qualities)){
    const r={...sample,quality,lobes}
    Object.entries(fields).forEach(([k,ends],i)=>r[k]=ends[(bits>>i)&1])
    check(r)
  }
}
const report={sets,examples,accepted,slices,minimumTriangleAreaMM2:minimum,low,high}
console.log(report);write(root+'topology.json',JSON.stringify(report,null,2)+'\n')
