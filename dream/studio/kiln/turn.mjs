
/* Single implementation for an offline browser and Node. Only non-executable,
 * validated dimensions and enum keys are imported. All numbers below are in
 * millimetres until the final vertex write. One draw and one embedded wrap. */
import {isCard,readCard} from './postmark.mjs'
const PI=Math.PI,TAU=PI*2
export const version='dream.throw/1'
export const glazes={
  Porcelain:{base:[.985,.964,.896,1],rough:.21,hex:'#fdf3d8'},
  Celadon:{base:[.457,.759,.674,1],rough:.16,hex:'#9ed5c3'},
  Dawn:{base:[.95,.584,.41,1],rough:.28,hex:'#f6b99b'},
  Ochre:{base:[.838,.498,.149,1],rough:.26,hex:'#efb468'},
  Stone:{base:[.339,.526,.58,1],rough:.41,hex:'#86adb5'},
  Clay:{base:[.549,.174,.086,1],rough:.55,hex:'#b56b50'}
}
export const paints=['River','Wings','Plum','Bare']
export const qualities={Light:[40,10],Fine:[88,25]}
export const fields={
  height:[53,320],rim:[31,222],neck:[31,219],shoulder:[54,230],belly:[52,232],foot:[32,131]
}
export const forms={
  Moon:[198,59,51,170,202,93,'River','Porcelain',0],
  Plum:[245,65,54,150,112,83,'Plum','Celadon',0],
  Cup:[79,128,122,119,99,57,'Wings','Porcelain',6],
  Reed:[284,44,36,81,133,68,'Bare','Ochre',10],
  Vase:[217,93,64,137,85,56,'River','Stone',0],
  Bowl:[90,209,202,190,156,88,'Plum','Porcelain',8]
}
export function preset(form='Moon') {
  if(!Object.hasOwn(forms,form))throw Error('Unknown shape')
  const [height,rim,neck,shoulder,belly,foot,paint,glaze,lobes]=forms[form]
  return {version,height,rim,neck,shoulder,belly,foot,paint,glaze,lobes,quality:'Fine'}
}
export function recipe(obj) {
  if(obj?.version!==version)throw Error('Choose a recipe or a GLB saved by this wheel.')
  const out={version}
  for(const [key,[a,b]] of Object.entries(fields)){
    const n=obj[key]
    if(!Number.isInteger(n)||n<a||n>b) throw Error('Check '+key+' in the recipe. Use whole millimetres from '+a+' to '+b+'.')
    out[key]=n
  }
  for(const [k,allowed] of Object.entries({paint:paints,glaze:Object.keys(glazes),lobes:[0,6,8,10],quality:Object.keys(qualities)})){
    if(!allowed.includes(obj[k]))throw Error('Check '+k+' in the recipe.')
    out[k]=obj[k]
  }
  return out
}
export function recover(bytes) {
  if(isCard(bytes))return recipe(readCard(bytes))
  if(bytes.byteLength>1024*1024||bytes.byteLength<4)throw Error('Choose a wheel recipe or a wheel GLB smaller than 1 MB.')
  const d=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),get=i=>d.getUint32(i,true)
  const glb=get(0)===0x46546c67
  if(glb){
    if(bytes.length<24||get(4)!==2||get(8)!==bytes.length||get(16)!==0x4e4f534a||
        get(12)>32768||get(12)+20>bytes.length)throw Error('No readable recipe inside this file.')
    bytes=bytes.subarray(20,get(12)+20)
  }
  if(bytes.length>32768)throw Error('Use a recipe smaller than 32 KB.')
  let obj
  try{obj=JSON.parse(new TextDecoder().decode(bytes))}catch{throw Error('Cannot read this recipe. Check the file and try again.')}
  return recipe(glb?obj?.asset?.extras?.kiln:obj)
}
export function string(r){return JSON.stringify(recipe(r),null,2)+'\n'}

// Shape-preserving Hermite interpolation. A sign change means a horizontal
// radius tangent. A foot and rolled lip are always present, even at low detail.
function silhouette(r){
  const v=r.foot/2
  const p=[[0,v*1.045],[.338,r.belly/2],[.665,r.shoulder/2],[.882,r.neck/2],[1,r.rim/2]]
  const d=p.slice(1).map(([x,y],i)=>(y-p[i][1])/(x-p[i][0]))
  const m=d.map((n,i)=>i?(n*d[i-1]>0?2*n*d[i-1]/(n+d[i-1]):0):1.58*n)
  m.push(0)
  return t=>{
    let i=0
    while(i<3&&p[i+1][0]<t)i++
    const a=p[i],b=p[i+1],dx=b[0]-a[0],u=(t-a[0])/dx
    return a[1]+(b[1]-a[1])*u*u*(3-2*u)+dx*u*(1-u)*((1-u)*m[i]-u*m[i+1])
  }
}
export function crossSection(obj){
  const r=recipe(obj),[segments,steps]=qualities[r.quality]
  const foot=r.foot/2,H=r.height,R=r.rim/2
  const thick=2.65+.0067*H
  const rad=silhouette(r),lip=H-thick/2
  const rows=[]
  const put=(x,y,gain=0,t=0)=>rows.push({x,y,gain,t})
  put(0,2.7);put(foot-5,2.7);put(foot-4,2.23);put(foot-3.64,.52)
  put(foot-2.95,0);put(foot-.79,0);put(foot,.68);put(foot,3.52);put(foot+.006*foot,5.08)
  const start=rows.length
  const ts=[0,.338,.665,.882,1]
  // Explicit knot samples ensure the controlled diameters survive decimation.
  for(let i=1;i<steps;i++){
    const t=i/steps
    if(!ts.some(x=>Math.abs(x-t)<.34/steps))ts.push(t)
  }
  ts.sort((a,b)=>a-b)
  const gain=t=>r.lobes?(.5-.5*Math.cos(Math.min(1,t*2.78)*PI))*(.027+.016*t):0
  for(const t of ts)put(rad(t),7.15+(lip-7.15)*t,gain(t)*rad(t),t)
  const end=rows.length-1
  const arc=r.quality==='Light'?4:8
  for(let i=1;i<=arc;i++)put(R-thick*.5*(1-Math.cos(i*PI/arc)),lip+thick*.5*Math.sin(i*PI/arc),gain(1)*R,1)
  const inside=rows.length-1
  for(const t of ts.slice(0,-1).reverse())put(rad(t)-thick,7.15+(lip-7.15)*t,gain(t)*rad(t),t)
  put(rad(0)-thick-1,6.6)
  put((rad(0)-thick)*.71,6.5)
  put(0,6.5)
  return {r,segments,rows,start,end,inside,thick}
}
const quant=(x,k=1000000)=>Math.round(x*k)/k||0
export function turn(obj){
  const sc=crossSection(obj),{r,segments:N,rows,start,end}=sc
  const last=rows.length-1,P=[],U=[],V=[],I=[],weld=[],offsets=new Map()
  const pal=glazes[r.glaze]
  const at=(i,j)=>{
    const a=TAU*((j+N)%N/N-.5)
    const {x,y,gain}=rows[i]
    const rad=x+gain*Math.cos(a*r.lobes)
    return [rad*Math.sin(a),y,rad*Math.cos(a)]
  }
  const tangent=(a,b)=>{
    let v=a.map((x,u)=>x-b[u])
    const l=Math.sqrt(v[0]**2+v[1]**2+v[2]**2)||1
    return v.map(x=>x/l)
  }
  function normal(i,j){
    if(i===0)return [0,-1,0]
    if(i===last)return [0,1,0]
    const p=at(i,j),d=tangent(at(i,j+1),at(i,j-1))
    const v=tangent(tangent(at(i+1,j),p),tangent(at(i-1,j),p))
    return tangent([d[1]*v[2]-d[2]*v[1],d[2]*v[0]-d[0]*v[2],d[0]*v[1]-d[1]*v[0]],[0,0,0])
  }
  const min=[Infinity,Infinity,Infinity],max=min.map(x=>-x)
  // UV islands duplicate vertices at the paint edges. Every duplicate has
  // precisely the same position and normal. Poles are one vertex per fan.
  function vertex(i,j,part){
    const pole=!i||i===last
    if(pole)j=0
    const id=(part*rows.length+i)*(N+1)+j
    if(offsets.has(id))return offsets.get(id)
    const index=P.length/3
    const a=at(i,j),d=normal(i,j)
    let uv
    if(part===0){
      const k=77/(rows[1].x)
      uv=[(96+a[0]*k)/1600,(427-a[2]*k)/512]
    }else if(part===2){
      const t=rows[i].t
      uv=[j/N,(348-343*t)/512]
    }else{
      uv=[pole?.6:.34+j/N*.57,(385+100*i/last)/512]
    }
    for(let s=0;s<3;s++){
      const v=Math.fround(quant(a[s]*.001,10000000))
      min[s]=Math.min(v,min[s]);max[s]=Math.max(v,max[s])
      P.push(v);V.push(quant(d[s]));if(s<2)U.push(quant(uv[s]))
    }
    weld.push(i*N+j%N)
    offsets.set(id,index)
    return index
  }
  for(let i=0;i<last;i++){
    const part=i===0?0:i<start?1:i<end?2:3
    for(let j=0;j<N;j++){
      const a=vertex(i,j,part),b=vertex(i,j+1,part)
      const c=vertex(i+1,j,part),d=vertex(i+1,j+1,part)
      if(i)I.push(a,b,c)
      if(i<last-1)I.push(b,d,c)
    }
  }
  return {...sc,position:new Float32Array(P),normal:new Float32Array(V),uv:new Float32Array(U),
    index:new Uint16Array(I),min,max,weld,pal}
}
export function pack(mesh,bytes){
  if(!(bytes instanceof Uint8Array)||bytes[0]!==255||bytes[1]!==216)throw Error('Missing JPEG wrap')
  const {position,normal,uv,index,min,max,r,pal}=mesh,v=position.length/3
  if(new Uint8Array(new Uint32Array([1]).buffer)[0]!==1)throw Error('Please build on a little-endian host')
  const blocks=[position,normal,uv,index,bytes]
  const views=[]
  let size=0
  for(const [i,x]of blocks.entries()){
    const view={buffer:0,byteOffset:size,byteLength:x.byteLength}
    if(i<4)view.target=i===3?34963:34962
    views.push(view)
    size+=(x.byteLength+3)&~3
  }
  const header={asset:{version:'2.0',generator:'Dream • The potter’s wheel',extras:{kiln:recipe(r)}},
    scene:0,scenes:[{nodes:[0]}],nodes:[{name:'Wheel',mesh:0}],
    meshes:[{name:'Thrown vessel',primitives:[{attributes:{POSITION:0,NORMAL:1,TEXCOORD_0:2},indices:3,material:0}]}],
    materials:[{name:r.paint+' on '+r.glaze,pbrMetallicRoughness:{baseColorFactor:pal.base,
      baseColorTexture:{index:0},roughnessFactor:pal.rough,metallicFactor:0}}],
    images:[{name:r.paint,mimeType:'image/jpeg',bufferView:4}],textures:[{source:0,sampler:0}],
    samplers:[{magFilter:9729,minFilter:9987,wrapS:33071,wrapT:33071}],
    accessors:[{bufferView:0,componentType:5126,count:v,type:'VEC3',min,max},
      {bufferView:1,componentType:5126,count:v,type:'VEC3'},
      {bufferView:2,componentType:5126,count:v,type:'VEC2'},
      {bufferView:3,componentType:5123,count:index.length,type:'SCALAR'}],
    buffers:[{byteLength:size}],bufferViews:views}
  const json=new TextEncoder().encode(JSON.stringify(header)),padding=(json.length+3)&~3
  const out=new Uint8Array(28+padding+size),h=new DataView(out.buffer)
  const put=(i,x)=>h.setUint32(i,x,true)
  put(0,0x46546c67);put(4,2);put(8,out.length);put(12,padding);put(16,0x4e4f534a)
  out.fill(32,20,20+padding);out.set(json,20);put(20+padding,size);put(24+padding,0x004e4942)
  for(const [i,a]of blocks.entries())out.set(new Uint8Array(a.buffer,a.byteOffset,a.byteLength),28+padding+views[i].byteOffset)
  return out
}
