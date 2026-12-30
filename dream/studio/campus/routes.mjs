// Run from dream/studio with node campus/routes.mjs after the Blood build.
// These are outdoor collision/arrival tests only. No login, mocked door
// permissions, network requests or inference about the interior route.
import assert from 'node:assert/strict';
import {climbPoints, climbLength} from './moon-climb.js';
import {height} from './topography.js';
import {readFile} from 'node:fs/promises';

const bytes = await readFile(new URL('../site/campus.wasm',import.meta.url));
const {instance} = await WebAssembly.instantiate(bytes,{});
const {campus_floor:floor,campus_segment:segment,campus_seat:seat,
       campus_stop:stop,campus_abi:abi} = instance.exports;
assert.equal(abi(0),2,'campus ABI');
function pose(bits){
  assert.notEqual(bits,-1,'expected valid stop');
  // Yaw 8..11 sets the signed i32 high bit.
  return [(bits&16383)-6400,((bits>>>14)&16383)-8192,bits>>>28];
}
const stops=[
  [0,3500,0],[0,2170,0],[0,1820,1],[700,1050,1],[-860,0,3],[860,0,9],
  [0,-1060,0],[-835,-1600,0],[835,-1600,0],[0,-2800,0],[-2700,2100,3],
  [-2400,-3200,0],[0,-5200,6],[-700,3500,3],[1580,2100,9],[40,2000,3],
  [0,-1290,6],[400,-2740,0],[700,3200,0],[-1500,2100,3],
  [-260,-3040,0],[260,-3040,0],[-3000,1870,6],[700,3050,6],[-990,300,9],[990,300,3],
  [-1460,0,9],[1460,0,3],[2060,2100,3],[-782,2485,6],[548,2485,6],[1016,2485,6],[-1953,2162,0],
  [-2400,-5310,6],[-500,-5333,6],[1900,-5850,6],[3500,-4440,6],[-4800,-5370,6],[200,-5230,0],
  [-4100,-3730,0],[1900,-5120,0],[1120,-5750,7],[-4500,1930,0],[200,-5430,6],[-4100,-3930,7],
  [1050,-5930,7],[-4500,1740,6]
];
const rises=[[-260,-2900,0],[260,-2900,0],[-3000,2010,6],[700,3180,6],[-870,300,9],[870,300,3],[200,-5290,6],[-4060,-3790,7],[1090,-5790,7],[-4500,1880,6]];
for(const [id,p] of stops.entries()){
  const [x,z]=p,standing=id<20||id>=26&&id<=42;
  assert.deepEqual(pose(stop(id)),p,'anchor '+id);
  assert.equal(floor(x,z),+standing,'walkable stop or blocked furniture '+id);
  if(standing){
    assert.equal(seat(id,0),-1);
    assert.equal(seat(id,1),-1);
    assert.equal(segment(x,z,x,z),1);
  }else{
    const q=rises[id<26?id-20:id-37];
    assert.deepEqual(pose(seat(id,0)),p,'settle '+id);
    assert.deepEqual(pose(seat(id,1)),q,'rise '+id);
    assert.equal(floor(q[0],q[1]),1,'legal rise '+id);
    assert.equal(segment(q[0],q[1],x,z),0,'approach cannot teleport into bench '+id);
  }
}
for(const bad of [-1,47,2147483647,-2147483648]){
  assert.equal(stop(bad),-1);assert.equal(seat(bad,0),-1);assert.equal(seat(bad,1),-1);
}
function both(a,b,expected,why){
  for(const [[x,z],[u,v]] of [[a,b],[b,a]]){
    assert.equal(segment(x,z,u,v),expected,why+' ('+[x,z]+') → ('+[u,v]+')');
  }
}
// Legal endpoints on opposite sides of a blocked object must not connect.
for(const [name,a,b] of [
  ['hall',[0,-1350],[0,-2850]],['court',[-700,0],[700,0]],
  ['inlet',[-2750,-3400],[-2750,-4300]],['lake edge',[2200,-4000],[1700,-5050]],
  ['garden bed',[-2700,1500],[-4000,1500]],['bench',[880,300],[1130,300]],
  ['Library north column',[-1150,-373],[-1340,-373]],
  ['Library south column',[-1150,373],[-1340,373]],
  ['Signpost',[-160,1580],[-160,1050]],['gate pier',[500,3200],[500,2620]],
  ['Atrium wing',[570,2450],[570,1550]],['max reach',[-4000,0],[-4000,1701]]
]){
  assert.equal(floor(...a),1,name+' start');assert.equal(floor(...b),1,name+' end');
  both(a,b,0,name);
}
both([-4000,0],[-4000,1700],1,'17 m axis endpoint');
for(const p of [[0,0],[0,-2000],[0,-4000],[-241,-4000],[-2600,-3800],
    [-2300,0],[2600,0],[2900,2100],[800,2050],[-1200,3500],[-5601,0],[5601,0],[0,3891],[0,-6901]]){
  assert.equal(floor(...p),0,'protected footprint '+p);
}
const measured={},visited=new Set();
function path(label,...waypoints){
  const route=waypoints.map(p=>{
    if(typeof p!=='number')return p;
    visited.add(p);
    return pose(stop(p)).slice(0,2);
  });
  let cm=0;
  for(let i=1;i<route.length;i++){
    const [x,z]=route[i-1],[u,v]=route[i];
    const dx=u-x,dz=v-z,n=Math.max(Math.abs(dx),Math.abs(dz));
    assert(n>0&&n<=1700,label+' bad leg '+i);
    both([x,z],[u,v],1,label+' leg '+i);
    cm+=Math.hypot(dx,dz);
    // Independent 1 cm checks catch obstructions between teleport samples.
    for(let j=0;j<=n;j++){
      const a=x+Math.round(dx*j/n),b=z+Math.round(dz*j/n);
      if(floor(a,b)!==1)assert.fail(label+' blocked at cm '+[a,b]);
    }
  }
  measured[label]=+(cm/100).toFixed(2);
}
path('bus to gate to Atrium and Signpost',13,0,[0,2900],1,2,[0,1280]);
path('Latecomer seat and Atrium reception',rises[3],18,[0,3200],1,15);
for(const side of [-1,1]){
  const x=side*700,west=side<0,s=west?'west':'east',cross=west?4:5;
  path(s+' court perimeter',2,[0,1050],west?[x,1050]:3,[x,0],[x,-1060],6);
  path(s+' court seats',[x,0],[x,300],rises[west?4:5]);
  path(west?'Library east door':'Teaching Hall west door',[x,0],cross,[side*1540,0]);
  // No hall call or walkable interior. Both bypasses remain outdoor-only.
  path('closed-hall bypass '+s,6,16,[side*835,-1150],west?7:8,[side*835,-2800],9);
  path(s+' patio seat',9,[side*260,-2800],rises[west?0:1]);
}
path('Tea House south approach',6,16,[0,-1350]);
path('north exit to patio',[400,-2650],17,[400,-2800],9);
path('Library to garden',4,[-1139,0],[-1139,1100],[-1500,1100],19,10,rises[2]);
path('garden east to west',19,10,[-3980,2100]);
path('garden north to south',[-2700,1150],10,[-2700,3070]);
path('garden to bridge',10,[-2700,1150],[-3250,1150],[-3250,0],[-3250,-1600],[-3250,-3200],11);
path('Two Star Bridge and north bank',11,[-2400,-3850],[-2400,-5200],[-1200,-5200],12);
path('patio to bridge',9,[-835,-2800],[-835,-2920],[-2190,-2920],11);
path('patio around east shore',9,[835,-2800],[835,-2920],[2200,-2920],[2200,-4200],[2200,-5200],[1100,-5200],12);
path('Teaching Hall to lab',5,[1460,0],[1460,1300],[1460,2100],14,[1580,2020],[1820,2020],[2120,2100]);
path('scriptorium',11,[-2400,-4260],33);
path('ginkgo and Field Pavilion',12,38,rises[6],34);
path('potting and wisteria seats',10,32,10,[-3800,2100],42,rises[9]);
path('offices',1,[0,2550],29,[0,2550],30,31);
path('North bank to the Moon Gate',12,[1100,-5200],40);
const climbCm = climbPoints.map(point => point.map(value => Math.round(value*100)));
path('Winding Observatory climb',40,...climbCm.slice(1,-1),35);
path('Moon terrace from Observatory steps',35,41,rises[8]);
path('Observatory sill from steps',35,[1900,-5945]);
both(climbCm[0],climbCm.at(-1),0,'retaining wall across abandoned straight ramp');
assert(climbLength>=69.35 && climbLength<=76.65,'distance within five percent of ten original ascents');
for(let i=1;i<climbPoints.length;i++){
  const a=climbPoints[i-1], b=climbPoints[i], dx=b[0]-a[0], dz=b[1]-a[1];
  const length=Math.hypot(dx,dz), samples=Math.ceil(length/.11);
  for(const offset of [-.64,0,.64]){
    for(let j=0;j<=samples;j++){
      const x=a[0]+dx*j/samples-dz*offset/length, z=a[1]+dz*j/samples+dx*offset/length;
      assert.equal(floor(Math.round(x*100),Math.round(z*100)),1,'climb clearance at '+[x,z]);
    }
  }
  assert(Math.abs(height(...b)-height(...a))/length<.085,'steep climb at '+a);
}
// Retain the full 3.4 m paved approach and the original cross path.
for(const offset of [-170,-80,0,80,170])both([-1110,offset],[-1540,offset],1,'Library porch width');
path('Library steps',4,26);path('Commons steps',5,27);path('lab entrance',14,[1570,2020],[1820,2020],28);
path('Commune',40,[2700,-5080],[2810,-4450],[3500,-4210],36);
path('Mist trail',33,[-3160,-5100],[-3700,-4860],[-4180,-4315],[-4350,-4050],[-4350,-3700],39,rises[7],[-4350,-3700],[-4350,-4050],[-4175,-4350],[-4010,-5020],37);
assert.equal(visited.size,37,'every standing anchor on an outdoor route');
console.log(JSON.stringify({wasmBytes:bytes.byteLength,standing:visited.size,seats:rises.length,metres:measured},null,2));
