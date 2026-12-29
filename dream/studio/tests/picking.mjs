import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildRoom} from '../scene.js';
import {indexRoom} from '../picking.js';

const scene=new THREE.Scene();
const {targets}=buildRoom(THREE,scene);
scene.updateMatrixWorld(true);
const rays=[];
for(const [x,y,z] of [[0,1.58,7.72],[-.46,.99,2.64],[-5.11,.99,4.94],[2,1.21,-2.18]]){
    for(let i=0;i<96;i++){
        const yaw=i*Math.PI/48, pitch=0.72*Math.sin(3*yaw+.13);
        const direction=new THREE.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));
        rays.push(new THREE.Raycaster(new THREE.Vector3(x,y,z),direction,.02,17));
    }
}
function measure(){
    const picks=[],times=[];
    for(const ray of rays){
        ray.firstHitOnly=true;
        const begin=performance.now(), h=ray.intersectObjects(targets,false)[0];
        times.push(performance.now()-begin);
        picks.push(h?{name:h.object.name,distance:h.distance}:null);
    }
    times.sort((a,b)=>a-b);
    return {picks,median:times[Math.floor(times.length*.5)],p95:times[Math.floor(times.length*.95)]};
}
const direct=measure();
indexRoom(targets);
const indexed=measure();
for(let i=0;i<rays.length;i++){
    assert.equal(direct.picks[i]?.name,indexed.picks[i]?.name,'nearest mesh at ray '+i);
    if(direct.picks[i])assert.ok(Math.abs(direct.picks[i].distance-indexed.picks[i].distance)<1e-5,'distance at ray '+i);
}
console.log(JSON.stringify({rays:rays.length,indexedMeshes:targets.filter(m=>m.geometry.boundsTree).length,
    directMedianMs:direct.median,directP95Ms:direct.p95,indexedMedianMs:indexed.median,indexedP95Ms:indexed.p95}));
