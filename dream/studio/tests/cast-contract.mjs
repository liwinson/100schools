// Exercise the actual costume streams and articulated poses under Node.
// No DOM, visitor sessions, CDN, renderer or communication services.
import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from 'three';
import {wardrobe} from '../campus/companions/wardrobe.js';
import {tiles} from '../campus/companions/sundial.js';
import {surfaceSampler} from '../campus/ground-grid.js';
import {unpack,dress} from '../campus/companions/costume.js';
import {act} from '../campus/companions/acting.js';
import {dialogue} from '../campus/companions/conversation.js';
import {cast} from '../campus/cast.js';
import {advanceRally} from '../campus/companions/rally.js';

for(const hz of [30,72,90]){
 for(const [start,end] of [[.16,.16],[.67,3.18],[1.44,3.18],[3.43,3.43],[4.52,5.82],[5.15,5.82],[6.78,7.48],[7.24,7.48],[8.05,8.91],[11.3,11.3]]){
   let time=start;
   for(let i=0;i<4*hz;i++)time=advanceRally(time,1/hz,true);
   assert.equal(time,end);
   assert(advanceRally(time,1/hz,false)>time);
 }
}
console.log("PASS Rally completes an interrupted pass or hop at 30, 72 and 90 Hz.");

const report=JSON.parse(readFileSync('build/cast-register.json'));
assert.deepEqual(report.styles,wardrobe);
assert.equal(cast.length,46);
assert.deepEqual(Object.keys(wardrobe),cast.map(a=>a.id));
assert.equal(cast.filter(a=>a.space==='tea').length,1);
const walk=new Map();
function stream(file){
 const b=gunzipSync(readFileSync('site/'+file));
 return unpack(T,b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));
}
const packs=Object.keys(report.bundles);
assert.equal(packs.length,5);
for(const name of packs)for(const item of stream(name)){
 const id=item.info.name;
 assert.equal(wardrobe[id].walk,name);
 assert(!walk.has(id));walk.set(id,item);
}
assert(!walk.has('old-null'));
assert.equal(walk.size,45);
const actions=new Set(),costs=[];
for(const [i,person] of cast.entries()){
 const id=person.id, spec=wardrobe[id];
 assert(Number.isFinite(person.heading));
 assert(person.position.length===2&&person.position.every(Number.isFinite));
 assert(spec.h>0.36&&spec.h<3&&spec.w>.24&&spec.w<3.75,id);
 const near=stream(spec.src);assert.equal(near.length,1);
 const releases=near.concat(walk.has(id)?[walk.get(id)]:[]);
 for(const [lod,s] of releases.entries()){
    const {geometry,info}=s;
    assert.equal(info.name,id);
    const totals=report.costs[id][lod?'walk':'close'];
    assert.equal(totals.triangles,geometry.index.count/3);
    assert.equal(totals.vertices,geometry.attributes.position.count);
    const {normal,position}=geometry.attributes;
    assert.equal(normal.count,position.count);
    const d=new T.Vector3();
    for(let j=0;j<normal.count;j++){
      const len=d.fromBufferAttribute(normal,j).length();
      assert(Math.abs(len-1)<.001,id+' normal '+j);
    }
    geometry.computeBoundingBox();
    assert(Math.abs(info.max[1]-geometry.boundingBox.max.y)<.0002);
    if(lod)assert(info.tris<releases[0].info.tris*.54,id+' walk detail');
    const rig=dress(T,s,person.space==='tea');
    assert.equal(rig.points.size,info.joints.length);
    const v={row:person,focus:0,phase:i*1.729,gaze:.32,answer:0,topic:-1};
    const serialize=()=>rig.joints.map(b=>b.palette.toArray().map(c=>Math.round(c*1e6))).flat();
    act(rig,v,0,.13,true,0);const still=serialize();
    act(rig,v,10,.13,true,0);assert.deepEqual(serialize(),still);
    for(let j=0;j<=120;j++){
      v.focus=j>80?1:0;v.answer=j>87?.5:0;v.topic=j<89?0:1;
      act(rig,v,j/10,j/10%11.7,false,v.answer);
      for(const b of rig.joints)assert(b.palette.elements.every(Number.isFinite),id+' '+b.label);
      assert(rig.root.material.uniforms.poses.value.length===32);
    }
    assert.notDeepEqual(serialize(),still,id+' never moves');
    rig.dispose();
 }
 costs.push({id,triangles:near[0].info.tris,bytes:report.costs[id].bytes});
 actions.add(person.action);
 let closes=0,react=[];
 const turn=dialogue(person,()=>closes++,()=>assert.fail(),()=>assert.fail(),n=>react.push(n));
 assert.equal(turn.text,person.opening);
 assert.equal(person.topics.length,2);assert(person.urls.length>0);
 turn.choose(-1);turn.choose(2);assert.equal(turn.selected,-1);
 for(const i of [0,1]){turn.choose(i);assert.equal(turn.text,person.topics[i].reply);}
 turn.close();turn.close();turn.choose(0);
 assert.equal(closes,1);assert.deepEqual(react,[0,1]);
}
console.log('PASS',cast.length,'near poses,',walk.size,'walk poses,',actions.size,'actions,',cast.length*2,'authored choices.');
const earth=surfaceSampler();
const allTiles=new Set();
for(const {id,position:[x,z]} of cast){
 if(id==='old-null'){assert(!tiles[id]);continue;}
 const [t,l,m,w,d]=tiles[id];
 assert(Number.isInteger(t)&&t>=0&&t<45&&!allTiles.has(t));allTiles.add(t);
 for(const a of [0,.5,1])for(const b of [0,.5,1])assert(Number.isFinite(earth(x+l+w*a,z+m+d*b)));
}
assert.equal(allTiles.size,45);
console.log('PASS',allTiles.size,'silhouettes contained within sampled ground');
console.log('Largest costume',costs.sort((a,b)=>b.triangles-a.triangles)[0]);
console.log('Walk packs',report.walkBytes,'bytes. Independent close-ups',report.closeBytes,'bytes total.');
