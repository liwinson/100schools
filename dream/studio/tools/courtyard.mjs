// Export the static geometry using the same Three revision and cell order
// as the playable build. No user, chat, visitor, or camera data.
import * as T from 'three';
import {campusView} from '../campus/place.js';
try{
 const {source:{instances,lights,rows,floor},metrics}=await campusView(T,{bake:true});
 const info=new Uint32Array([instances.length/6,lights.length/4,rows,floor.length/3/rows]);
 if(floor.length!==info[2]*info[3]*3||instances.length%18)throw Error('Truncated terrain');
 const request=await fetch('/geometry',{method:'POST',body:new Blob([info,instances,lights,floor])});
 if(!request.ok)throw Error('Export '+request.status);
 document.body.textContent=JSON.stringify(metrics);
 document.body.dataset.state='done';
}catch(e){document.body.textContent=String(e.stack||e);document.body.dataset.state='error'}
