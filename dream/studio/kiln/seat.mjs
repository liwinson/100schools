// Test the actual room engine. For the stand-alone zip, pass the directory that
// contains the original Dream layout, tea-dynamics and studio-service modules.
import * as T from 'three'
import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const src=resolve(process.argv[2]||'..')
const out='build/study'
const {tableZ}=await import(pathToFileURL(src+'/layout.js'))
const {createTeaDynamics}=await import(pathToFileURL(src+'/tea-dynamics.js'))
const host=fs.readFileSync(src+'/studio-service.js','utf8')
for(const text of ['.267,.207,0','side*.92,.484,tableZ','i*.92-2.3,.460,tableZ+side*.414','c.origin.x,.448,c.origin.z'])assert(host.includes(text),'Re-check the integration fixture in '+src)
let provenance=Object.fromEntries(['layout.js','tea-dynamics.js','studio-service.js'].map(k=>[k,createHash('sha256').update(fs.readFileSync(src+'/'+k)).digest('hex')]))
const engine=await createTeaDynamics(()=>import('@dimforge/rapier3d-compat/rapier.es.js'))
const articles=engine.articles
for(const side of [-1,1]){
  engine.add('pot',new T.Vector3(side*.92,.484,tableZ),side===-1?-.48:2.64)
  for(let i=0;i<6;i++)engine.add('cup',new T.Vector3(i*.92-2.3,.460,tableZ+side*.414),side===1?2.6:.50)
}
let i=0
function step(n=1){for(let j=0;j<n;j++)engine.frame((++i)*1000/90)}
const number=x=>Math.round(x*1e5)/100
function measure(){
  const rows=articles.map((a,i)=>{
    const p=new T.Vector3(),r=new T.Quaternion()
    engine.position(a,p,r)
    return {i,kind:a.kind,restYmm:number(p.y),dropMm:number(a.origin.y-p.y),
             driftMm:number(Math.hypot(a.origin.x-p.x,a.origin.z-p.z)),angle:r.normalize().angleTo(a.rotation),sleep:a.body.isSleeping()}
  })
  for(const kind of ['cup','pot']){
    let rs=rows.filter(e=>e.kind===kind)
    console.log(kind,'origin [mm]',rs.map(x=>x.restYmm),'drift',Math.max(...rs.map(x=>x.driftMm)),'max angle',Math.max(...rs.map(x=>x.angle)).toFixed(5))
  }
  return rows
}
step(540)
const rest=measure()
let held=0
for(const a of articles){
  const p=new T.Vector3(),q=new T.Quaternion()
  engine.position(a,p,q)
  const pt=p.clone(),orient=new T.Quaternion(),t=i*1000/90
  assert(engine.begin(2,a,pt,orient,t))
  assert.equal(engine.begin(3,a,pt,orient,t),false)
  let peak=0
  for(let j=1;j<=90;j++){
    let s=Math.sin(Math.PI*j/90)
    const arc=pt.clone().add(new T.Vector3(.038*s,.171*s,0))
    assert(engine.move(2,arc,orient,t+1000*j/90))
    step()
    peak=Math.max(peak,a.body.translation().y-p.y)
  }
  assert(peak>.17)
  engine.end(2,false)
  step(64)
  assert(!engine.holding(2))
  held++
}
step(520)
const returned=measure()
engine.resetAll()
step(540)
const reset=measure()
engine.dispose()
fs.mkdirSync(out,{recursive:true})
let report={provenance,held,rest,returned,reset}
fs.writeFileSync(out+'/seating.json',JSON.stringify(report,null,2)+'\n')
for(const set of [rest,returned,reset]){
  assert.equal(set.length,14)
  for(const a of set){
    assert(Math.abs(a.dropMm)<6&&a.driftMm<3&&a.angle<.04,JSON.stringify(a))
  }
}
console.log('PASS',held,'pickups, returns and reset')
