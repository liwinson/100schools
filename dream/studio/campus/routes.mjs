// Run from dream/studio with node campus/routes.mjs after the Blood build.
// These are outdoor collision/arrival tests only. No login, mocked door
// permissions, network requests or inference about the interior route.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const bytes = await readFile(new URL('../site/campus.wasm',import.meta.url));
const {instance} = await WebAssembly.instantiate(bytes,{});
const {campus_floor:floor,campus_segment:segment,campus_seat:seat,
       campus_stop:stop,campus_abi:abi} = instance.exports;
assert.equal(abi(0),1,'campus ABI');
function pose(bits){
  assert.notEqual(bits,-1,'expected valid stop');
  // Yaw 8..11 sets the signed i32 high bit.
  return [(bits&16383)-6400,((bits>>>14)&16383)-6400,bits>>>28];
}
const stops=[
  [0,3500,0],[0,2170,0],[0,1600,0],[700,1050,1],[-860,0,3],[860,0,9],
  [0,-1060,0],[-835,-1600,0],[835,-1600,0],[0,-2800,0],[-2700,2100,3],
  [-2400,-3200,0],[0,-5200,6],[-700,3500,3],[1580,2100,9],[40,2000,3],
  [0,-1290,6],[400,-2740,0],[700,3200,0],[-1500,2100,3],
  [-260,-3040,0],[260,-3040,0],[-3000,1870,6],[700,3050,6],[-990,300,9],[990,300,3]
];
const rises=[[-260,-2900,0],[260,-2900,0],[-3000,2010,6],[700,3180,6],[-870,300,9],[870,300,3]];
for(const [id,p] of stops.entries()){
  const [x,z]=p;
  assert.deepEqual(pose(stop(id)),p,'anchor '+id);
  assert.equal(floor(x,z),+(id<20),'walkable stop or blocked furniture '+id);
  if(id<20){
    assert.equal(seat(id,0),-1);
    assert.equal(seat(id,1),-1);
    assert.equal(segment(x,z,x,z),1);
  }else{
    const q=rises[id-20];
    assert.deepEqual(pose(seat(id,0)),p,'settle '+id);
    assert.deepEqual(pose(seat(id,1)),q,'rise '+id);
    assert.equal(floor(q[0],q[1]),1,'legal rise '+id);
    assert.equal(segment(q[0],q[1],x,z),0,'approach cannot teleport into bench '+id);
  }
}
for(const bad of [-1,26,2147483647,-2147483648]){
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
  ['Signpost',[-160,1500],[-160,1050]],['gate pier',[500,3200],[500,2620]],
  ['Atrium wing',[570,2450],[570,1550]],['max reach',[-4000,0],[-4000,1701]]
]){
  assert.equal(floor(...a),1,name+' start');assert.equal(floor(...b),1,name+' end');
  both(a,b,0,name);
}
both([-4000,0],[-4000,1700],1,'17 m axis endpoint');
for(const p of [[0,0],[0,-2000],[0,-4000],[-241,-4000],[-2600,-3800],
    [-2300,0],[2600,0],[2900,2100],[800,2050],[-1200,3500],[-4101,0],[4101,0],[0,3891],[0,-5351]]){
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
  path('closed-hall bypass '+s,6,16,[side*835,-1290],west?7:8,[side*835,-2800],9);
  path(s+' patio seat',9,[side*260,-2800],rises[west?0:1]);
}
path('Tea House south approach',6,16,[0,-1350]);
path('north exit to patio',[400,-2650],17,[400,-2800],9);
path('Library to garden',4,[-1500,0],[-1500,1100],19,10,rises[2]);
path('garden east to west',19,10,[-3980,2100]);
path('garden north to south',[-2700,1150],10,[-2700,3070]);
path('garden to bridge',10,[-2700,1150],[-3250,1150],[-3250,0],[-3250,-1600],[-3250,-3200],11);
path('Two Star Bridge and north bank',11,[-2400,-3850],[-2400,-5200],[-1200,-5200],12);
path('patio to bridge',9,[-835,-2800],[-835,-3040],[-2190,-3040],11);
path('patio around east shore',9,[835,-2800],[835,-3040],[2200,-3040],[2200,-4200],[2200,-5200],[1100,-5200],12);
path('Teaching Hall to lab',5,[1460,0],[1460,1300],[1460,2100],14,[2120,2100]);
assert.equal(visited.size,20,'every standing anchor on an outdoor route');
console.log(JSON.stringify({wasmBytes:bytes.byteLength,standing:visited.size,seats:rises.length,metres:measured},null,2));
