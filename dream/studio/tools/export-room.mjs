import * as THREE from 'three';
import {mkdir, writeFile} from 'node:fs/promises';
import {buildRoom} from '../scene.js';

const folder='build/raw';
await mkdir(folder,{recursive:true});
const room=new THREE.Scene();
buildRoom(THREE,room,{movableService:true});
room.updateMatrixWorld(true);
const entries=[];
async function arrayFile(name, array) {
  await writeFile(folder+'/'+name,Buffer.from(array.buffer,array.byteOffset,array.byteLength));
}
for (const mesh of room.children) {
  if (!mesh.isMesh || mesh.material.transparent || /lakeshore|^Jade lake|shore, rocks/i.test(mesh.name)) continue;
  const geo=mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
  const {position,color,craft}=geo.attributes;
  const index=geo.index?Uint32Array.from(geo.index.array):Uint32Array.from({length:position.count},(_,i)=>i);
  const id=entries.length;
  const rgb=color?new Float32Array(color.array):new Float32Array(position.count*3).fill(.5);
  const kinds=new Uint8Array(index.length/3);
  if(craft) for(let t=0;t<kinds.length;t++) kinds[t]=Math.round(craft.getZ(index[3*t]));
  await Promise.all([arrayFile(id+'.xyz',new Float32Array(position.array)),arrayFile(id+'.rgb',rgb),
    arrayFile(id+'.idx',index),arrayFile(id+'.kind',kinds)]);
  entries.push({id,name:mesh.name,vertices:position.count,corners:index.length,receiver:!!craft||!!geo.attributes.sheen||!!mesh.userData.floor});
}
await writeFile(folder+'/rooms.json',JSON.stringify(entries));
console.log(entries.length+' baked meshes, '+entries.reduce((n,m)=>n+m.corners/3,0)+' triangles.');