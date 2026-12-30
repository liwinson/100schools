// Export the static geometry using the same Three revision and cell order
// as the playable build. No user, chat, visitor, or camera data.
import * as T from 'three';
import {campusView} from '../campus/place.js';
import {cast} from '../campus/cast.js';
import {height} from '../campus/topography.js';
import {wardrobe} from '../campus/companions/wardrobe.js';
// UVs use the upper-left origin of the source canvases. Neither foliage
// texture flips in the renderer. Send two single-channel fields once.
function foliage(sprigs){
 const atlases=[...new Set(sprigs.map(mesh=>mesh.material.map))];
 if(atlases.length!==2)throw Error('Missing canopy or herbarium');
 const n=sprigs.reduce((n,m)=>n+m.geometry.index.count,0);
 const pts=new Float32Array(n*6);let j=0;
 for(const mesh of sprigs){
    const {attributes:{position,uv},index}=mesh.geometry;
    const tile=atlases.indexOf(mesh.material.map);
    for(let k=0;k<index.count;k++){
       const q=index.getX(k);
       pts[j++]=position.getX(q);pts[j++]=position.getY(q);pts[j++]=position.getZ(q);
       pts[j++]=uv.getX(q);pts[j++]=uv.getY(q);pts[j++]=tile;
    }
 }
 if(!n||n%3||j!==pts.length)throw Error('Missing folded canopy');
 const data=[new Uint32Array([0x53484144,n]),pts];
 for(const tex of atlases){
    if(tex.flipY)throw Error('Canopy orientation differs');
    const canvas=document.createElement('canvas'),size=1024;
    canvas.width=canvas.height=size;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    ctx.drawImage(tex.image,0,0,size,size);
    const raw=ctx.getImageData(0,0,size,size).data,plane=new Uint8Array(size*size);
    let count=0;
    for(let i=0;i<plane.length;i++){
      const alpha=plane[i]=raw[4*i+3];
      if(alpha>113)count++;
    }
    if(!count||count>=plane.length)throw Error('Missing transparent atlas margins');
    data.push(plane);
 }
 return data;
}
try{
 const {source:{instances,lights,rows,floor,sprigs},metrics}=await campusView(T,{bake:true});
 const info=new Uint32Array([instances.length/6,lights.length/4,rows,floor.length/3/rows]);
 if(floor.length!==info[2]*info[3]*3||instances.length%18)throw Error('Truncated terrain');
 // Match the anchor offset in models.js. The counter has its own light.
 const probes=[];
 for(const {id,position:[x,z]} of cast){
    if(id==='old-null')continue;
    const y=height(x,z)+(id==='isaac'?.405:id==='reed'?.027:id==='neris'?.005:0);
    for(const at of [.12,.54,.87])probes.push(x,y+wardrobe[id].h*at,z);
 }
 if(!probes.every(Number.isFinite))throw Error('Invalid resident anchor');
 const request=await fetch('/geometry',{method:'POST',body:new Blob([info,instances,lights,floor,...foliage(sprigs),
    new Uint32Array([probes.length/3]),new Float32Array(probes)])});
 if(!request.ok)throw Error('Export '+request.status);
 document.body.textContent=JSON.stringify({...metrics,leafShadowTriangles:sprigs.reduce((n,m)=>n+m.geometry.index.count/3,0)});
 document.body.dataset.state='done';
}catch(e){document.body.textContent=String(e.stack||e);document.body.dataset.state='error'}
