// Public landscape only. Photograph the empty campus from both banks, the
// library, teaching lawn, western slopes and hills. These are window backdrops,
// never cameras into a running session. 4 × 3, top left origin, no DOM overlays.
import * as T from 'three';
import {campusView} from '../campus/place.js';
import {height} from '../campus/topography.js';
const views=[
 [0,-27.6,0,.005,2.24],              // 0, gallery looking out
 [-24.94,20.17,84,.074,1.98],         // 1, mixed garden
 [-23.52,-28.69,0,.077,2.42],         // 2, path over the water
 [3.88,-51.66,-171,-.036,2.22],        // 3, from the other shore
 [-12.26,4.46,-50,.108,1.91],        // 4, tea and eastern lawn from the west
 [12.13,3.42,79,.13,2.31],           // 5, library across the court
 [-46.245,-52.24,-128,-.129,3.32],       // 6, high rock
 [11.77,-59.85,196,-.027,1.9],       // 7, moon pass
 [1.64,-50.35,-25,.204,2.17],        // 8, old ginkgo
 [12.02,12.92,209,.113,2.252],        // 9, gables and entry
 [-39.4,-34.02,176,-.038,1.84],      // 10, west grove
 [31.37,-41.29,-36,.126,2.65]        // 11, village
];
try{
 const yard=await campusView(T);
 const w=768,h=480,r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
 r.setSize(w,h,false);
 const quilt=document.createElement('canvas');
 quilt.width=4*w;quilt.height=3*h;
 const p=quilt.getContext('2d',{alpha:false});
 const cam=new T.PerspectiveCamera(72,w/h,.039,211);
 for(const [i,[x,z,yaw,pitch,eye]] of views.entries()){
   cam.position.set(x,height(x,z)+eye,z);
   cam.rotation.set(pitch,yaw*Math.PI/180,0,'YXZ');
   cam.updateMatrixWorld();
   yard.frame(0,cam.position,true,40);
   r.render(yard.scene,cam);
   p.drawImage(r.domElement,(i%4)*w,Math.floor(i/4)*h);
 }
 const webp=await new Promise(done=>quilt.toBlob(done,'image/webp',.905));
 if(!webp||webp.type!=='image/webp')throw Error('Missing WebP');
 const sent=await fetch('/views',{method:'POST',body:webp});
 if(!sent.ok)throw Error('Unable to write views');
 document.body.textContent=views.length+' views • '+webp.size+' bytes';
 document.body.dataset.state='done';r.dispose();
}catch(e){document.body.textContent=String(e.stack||e);document.body.dataset.state='error'}
