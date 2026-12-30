import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from 'three';
import {makeRoom} from '../academy/places.js';
import {hitProxy} from '../academy/render.js';
import {buildRoom} from '../scene.js';
import {indexRoom} from '../picking.js';

const scene = new T.Scene();
const {targets} = buildRoom(T, scene);
targets.push(...makeRoom('veranda').targets.map(hitProxy));
scene.updateMatrixWorld(true);
indexRoom(targets);
const {instance} = await WebAssembly.instantiate(await readFile(new URL('../site/world.wasm', import.meta.url)));
const {room_floor, room_next, room_eye} = instance.exports;
const start = room_next(0,0,0,0);
const decode = state => [(state & 2047)-640, ((state>>>11)&2047)-1024];
const ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0,-1,0));
ray.firstHitOnly = true;
function below(x,z) {
    ray.ray.origin.set(x/100,1.58,z/100);
    return ray.intersectObjects(targets,false)[0]?.object.userData;
}
for (let i=1; i<=16; i++) {
    const seat = room_next(start,3,i,0);
    assert.equal(below(...decode(seat)).seat, i, 'visual cushion under seat '+i);
    const rise = room_next(seat,5,0,0);
    assert.equal(room_eye(rise),158);
    assert.ok(below(...decode(rise)).floor,'floor at rise '+i);
}
let count=0;
function traverse(x,z,dx,dz,n) {
    let visitor = room_next(start,2,x,z);
    for(let k=0;k<=n;k++) {
        const here = [x+dx*k,z+dz*k];
        assert.equal(room_floor(...here),1,'blocked '+here);
        assert.deepEqual(decode(visitor),here,'cannot walk to '+here);
        assert.ok(below(...here).floor,'obstructed ray at '+here);
        visitor = room_next(visitor,1,dx,dz);
        count++;
    }
}
for (const z of [-490,-445,-390,-248,-180,-115,-45,-10,319,365,415]) traverse(-375,z,15,0,50);
for (const x of [-375,375]) traverse(x,-490,0,15,70);
traverse(0,772,0,-15,30);
traverse(480,-478,0,-15,27);
traverse(-585,-677,15,0,71);
assert.equal(room_floor(300,-539),0);
assert.equal(room_floor(-198,-797),0);
assert.equal(room_floor(0,154),0);
assert.equal(room_floor(0,-318),0);
for (const side of [-1,1]) {
    for (const z of [-170,182,489]) assert.equal(room_floor(side*541,z),0);
}
const cushion = targets.find(mesh=>mesh.userData.seat===7);
cushion.geometry.computeBoundingBox();
const clearance = cushion.geometry.boundingBox.min.z - (-2.679);
assert.ok(Math.abs(clearance-2.774)<.002);
console.log({seats:16,walkingAndRaySamples:count,frontClearance:clearance,
    meshes:targets.length,triangles:targets.reduce((n,m)=>n+(m.geometry.index?.count??m.geometry.attributes.position.count)/3,0)});

