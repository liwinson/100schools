// Bake just the upper hemisphere seen from the *empty* middle of the lake.
// Four 90-degree lenses, each cropped at the horizon, ordered N E S W.
// This never asks for presence, a camera, or meeting/service data.
import * as T from 'three';
import {campusView} from '../campus/place.js';
try{
 const yard=await campusView(T,{reflectionBake:true});
 const side=832,r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
 r.setSize(side,side/2,false);
 const strip=document.createElement("canvas");
 strip.width=4*side;strip.height=side/2;
 const p=strip.getContext('2d',{alpha:false});
 const cam=new T.PerspectiveCamera(90,1,.037,211);
 cam.setViewOffset(side,side,0,0,side,side/2);
 cam.position.set(0,.326,-40.5);
 yard.frame(0,cam.position,true,64);
 for(const o of yard.scene.children)if(o.name==='Jade water'||o.name==='Koi')o.visible=false;
 for(let j=0;j<4;j++){
   cam.rotation.set(0,-j*Math.PI*.5,0);
   cam.updateMatrixWorld();
   r.render(yard.scene,cam);
   p.drawImage(r.domElement,j*side,0);
 }
 const webp=await new Promise(done=>strip.toBlob(done,'image/webp',.93));
 if(!webp||webp.type!=='image/webp')throw Error('Missing WebP');
 const sent=await fetch('/strip',{method:'POST',body:webp});
 if(!sent.ok)throw Error('Unable to write empty lake reflection');
 document.body.textContent='Baked shore • '+webp.size+' bytes';
 document.body.dataset.state='done';r.dispose();
}catch(e){document.body.textContent=String(e.stack||e);document.body.dataset.state='error'}
