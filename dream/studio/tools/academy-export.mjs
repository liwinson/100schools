import {writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {makeRoom,rooms} from '../academy/places.js';
const path='build/academy/';
await mkdir(path,{recursive:true});
const args=process.argv.slice(2);
for(const id of args.length?args:Object.keys(rooms)){
 const room=makeRoom(id),g=room.geometry,attr=g.attributes;
 const {width:w,height:h,tile}=room.atlas;
 const bytes=x=>Buffer.from(x.buffer,x.byteOffset,x.byteLength);
 const file=Buffer.concat([new Uint32Array([w,h,attr.position.count,room.triangles,tile.length/4,room.lights.length]),
  new Float32Array([...room.sky,...room.sun,...room.ambient]),attr.position.array,attr.normal.array,attr.bake.array,
  new Uint32Array(g.index.array),attr.stamp.array,new Uint32Array(tile),new Float32Array(room.lights.flat())].map(bytes));
 const hash=createHash('sha256').update(file).digest('hex').slice(0,12);
 await writeFile(path+id+'.bin',file);
 const {obstructions,seats,targets,portals,items,width,depth,height,triangles,density,path:landing}=room;
 console.log(id,w,h,room.triangles,density.toFixed(2),hash);
 await writeFile(path+id+'.json',JSON.stringify({w,h,hash,width,depth,height,density,triangles,landing,obstructions,seats,targets,portals,items},null,2));
}
