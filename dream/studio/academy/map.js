import {asset} from './files.js';
import {groups} from '../campus/portals.js';
import {paintLatch} from './threshold.js';
import {names} from '../campus/walk.js';
import {rooms} from './places.js';
export const titleOf=key=>typeof key==='number'?names[key]:key==='tea'?'Tea House':key==='rally'?'Watch the rally':rooms[key]?.[0]||key;
export const smallTitle=key=>typeof key==='number'?'':key==='tea'?'茶館':rooms[key]?.[1]||'';
// Coordinates are percentages of the illustrated v7 document, only for the
// transparent button overlay. The original bitmap is shown without edits.
export const links=[
 ['fog',9,11,9,8],['axioms',12.5,30,3.7,4.6],['script',26,18,10,9],['pavilion',11,24,10,8],['stars',71,12,13,10],
 [40,57,19,5,10],['commune',71,26,15,7],[11,21,29,10,7],[9,46,28,13,6],
 ['library',13,44,16,16],['tea',46,38,15,9],['foyer',79,45,20,11],[3,46,54,21,12],
 [10,14,70,12,11],['shed',22,66,5,8],['lab',87,82,13,11],[14,70,80,8,11],
 [1,47,81,9,9],[2,47,69,5,10],[0,47,94,10,8],[13,16,94,9,8],[23,67,94,12,8],
 ['registrar',35,82,10,9],['arrival',54,82,5,8],['sorting',60,82,5,8],[12,36,25,5,7]
];
function destination(to,go){
 const b=document.createElement('button');b.type='button';
 b.dataset.place=String(to);b.textContent=titleOf(to);
 if(typeof to==='string')b.classList.add('threshold');
 b.onclick=()=>go(to);return b;
}
export function bindMap(panel,visit,books,finish){
 const go=id=>{panel.close();visit(id)};
 paintLatch(panel.querySelector('canvas').getContext('2d'));
 panel.querySelector('#open-shelf').onclick=()=>{panel.close();books('main')};
 panel.addEventListener('close',()=>{if(!document.querySelector('dialog[open]'))finish()});
 const frame=panel.querySelector('.map-frame'),list=panel.querySelector('#atlas-links');
 for(const [to,x,y,w,h] of links){
    const b=destination(to,go);b.title=titleOf(to);
    b.setAttribute('aria-label',b.title);b.textContent='';b.tabIndex=-1;
    Object.assign(b.style,{left:x-w/2+'%',top:y-h/2+'%',width:w+'%',height:h+'%'});frame.append(b);
 }
 for(const [heading,ids] of groups){
   const section=document.createElement('section'),h=document.createElement('h3');h.textContent=heading;section.append(h);
   for(const id of ids)section.append(destination(id,go));list.append(section);
 }
}

// Keep the full v7 sheet byte-for-byte. Loading it only when requested
// leaves more of the initial download for the courtyard.
let illustration;
export function atlasImage(panel){
 if(!illustration)illustration=(async()=>{
   let art=asset('campus-v7.png');
   if(!globalThis.DreamOffline&&location.protocol!=='file:'){
     const parts=await Promise.all(['a','b'].map(async id=>{
       const reply=await fetch('./campus-map-e48e7349-'+id+'.bin');
       if(!reply.ok)throw Error('Campus illustration unavailable.');
       return reply.arrayBuffer();
     }));
     art=URL.createObjectURL(new Blob(parts,{type:'image/png'}));
   }
   const image=panel.querySelector('img');
   image.src=art;await image.decode();return image;
 })().catch(e=>{illustration=null;throw e});
 return illustration;
}
