import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createTeaDynamics} from '../tea-dynamics.js';
import {createXRQuality} from '../studio-quality.js';
import {tableZ} from '../layout.js';

test('bowls settle on their saucers, grips preserve offsets and release into the same world',async()=>{
 const sim=await createTeaDynamics(()=>import('../site/studio-rapier.js'));
 try{
  const origin=new T.Vector3(-.46,.68,tableZ+.414),cup=sim.add('cup',origin);
  const at=k=>sim.frame(k*1000/90);
  for(let k=0;k<135;k++)at(k);
  assert(Math.abs(cup.body.translation().y-.458)<.009,'saucer contact');
  const pt=new T.Vector3().copy(cup.body.translation()).add(new T.Vector3(.04,.05,.01)), rot=new T.Quaternion();
  assert(sim.begin('left',cup,pt,rot,1500));assert.equal(sim.begin('right',cup,pt,rot,1500),false);
  for(let k=136;k<=160;k++){pt.y+=.004;sim.move('left',pt,rot,k*1000/90);at(k);}
  assert(cup.body.translation().y>.515);
  assert(sim.end('left',true,160*1000/90));assert.equal(sim.holding('left'),false);
  for(let k=161;k<300;k++)at(k);
  assert(Math.abs(cup.body.translation().y-.458)<.009);
  const upper=sim.add('cup',new T.Vector3(-.46,.62,tableZ+.414));
  for(let k=300;k<600;k++)at(k);
  const separation=upper.body.translation().y-cup.body.translation().y;
  assert(separation>.015&&separation<.047,'two hollow cups nest above the saucer');
  assert(Math.abs(upper.body.rotation().w)>.98);
  sim.resetAll();assert(Math.abs(cup.body.translation().y-origin.y)<.0001);
 }finally{sim.dispose();}
});
test('adaptive tiers reduce cost after sustained misses and recover with hysteresis',()=>{
 const xr={setFoveation(v){this.v=v;},getFoveation(){return this.v;}}, seen=[];
 const q=createXRQuality(xr,'detail',v=>seen.push(v));
 const view={recommendedViewportScale:1,requestViewportScale(v){this.scale=v;}};
 let time=1;for(let i=0;i<340;i++)q.frame(time+=22.2,{views:[view]},{frameRate:90});
 assert.equal(q.state.level,3);assert(view.scale<.8);assert(seen.includes(false));
 for(let i=0;i<2100;i++)q.frame(time+=11.11,{views:[view]},{frameRate:90});
 assert.equal(q.state.level,0);assert.equal(view.scale,1);
 q.frame(time+=260,{views:[{}]},{frameRate:72});assert.equal(q.state.adaptiveViewport,false);
});
