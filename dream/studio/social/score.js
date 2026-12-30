import {asset} from '../academy/files.js';
// Only the current cue and its fading predecessor are resident.
// All 34 recordings are original to this campus.
export const pieces={
 gate:'Past the gate',atrium:'In the jade lantern',library:'Mapmaker’s Window',foyer:'The hundred lanterns',
 ink:'Counting strokes',fold:'Paper mirror',lecture:'A visiting lecturer',gallery:'The unfolding river',
 commons:'Six tables',tea:'Lingering steam',veranda:'Rain on porcelain',quad:'Between the schools',
 garden:'Pear blossom',pond:'Across the water',bridge:'Two threads of light',script:'Mending Window',press:'The folding press',lexicon:'Words through the moon gate',
 lab:'Lens and thread',fog:'Above the clouds',stars:'Sidereal',commune:'After dinner',pavilion:'A field notebook',
 arrival:'An open question',sorting:'Postmarks',yard:'The measuring circle',moon:'Beyond the Moon Gate',
 shed:'The potting wheel',axioms:'Under the stairs',atlas:'Mountain footpath',registrar:'First conversation',
 bus:'Dusk service',bank:'Old ginkgo',terrace:'Pines beneath the moon'
};
export function score(changed,storage,enabled=true){
 let ready=false,preferred=true;
 const preference='dream-music-v1';
 try{preferred=storage?.getItem(preference)!=='off'}catch{}
 const state={on:enabled&&preferred,mix:.48,duck:false,piece:'gate',paused:false,note:''};
 let active,fade,last,token=0;
 const cues=new Set();
 function clear(cue){
   if(!cue||!cues.has(cue))return;
   cue.audio.pause();cue.audio.removeAttribute('src');cue.audio.load();cues.delete(cue);
 }
 function goal(){return state.on&&!state.paused?state.mix*(state.duck?.20:.8):0}
 function transition(){
   if(fade)return;
   last=performance.now();
   function step(){
     const tick=performance.now(),dt=Math.min(.32,(tick-last)*.001);last=tick;
     let moving=false;
     for(const cue of cues){
       const dst=cue===active?goal():0;
       const diff=dst-cue.gain;
       cue.gain=Math.max(0,Math.min(1,cue.gain+Math.sign(diff)*Math.min(Math.abs(diff),dt*(state.duck?.91:.252))));
       cue.audio.volume=cue.gain;
       if(cue.gain===0&&cue!==active)clear(cue);
       else moving||=Math.abs(diff)>.002;
     }
     fade=moving?requestAnimationFrame(step):0;
   }
   fade=requestAnimationFrame(step);
 }
 function choose(){
   const id=++token;
   if(!ready||state.paused||!state.on){
     active=null;for(const cue of cues)clear(cue);return;
   }
   if(active?.key===state.piece&&!active.audio.paused){
     for(const cue of cues)if(cue!==active&&!cue.gain)clear(cue);
     transition();return;
   }
   for(const cue of cues)if(cue!==active)clear(cue);
   const audio=new Audio(asset('song-'+state.piece+'.mp3'));
   const next={audio,key:state.piece,gain:0};
   cues.add(next);audio.volume=0;audio.loop=true;
   const fail=()=>{
     clear(next);
     if(id!==token)return;
     state.on=false;state.note='Music unavailable. Tap the note to retry.';choose();changed();
   };
   audio.play().then(()=>{
     if(token!==id){clear(next);return;}
     active=next;state.note='';transition();changed();
   },fail);
 }
 function unlock(){
   if(ready||!enabled)return;
   ready=true;
   if(state.on)choose();
 }
 function toggle(){
   if(!enabled)return;
   ready=true;state.on=!state.on;
   try{storage?.setItem(preference,state.on?'on':'off')}catch{}
   state.note='';choose();changed();
 }
 function place(key){
   if(!(key in pieces)||state.piece===key)return;
   state.piece=key;changed();
   clearTimeout(state.delay);
   if(ready&&state.on)state.delay=setTimeout(choose,390);
 }
 function pause(value){if(state.paused===value)return;state.paused=value;choose();changed();}
 function duck(value){state.duck=value;transition()}
 function volume(v){state.mix=Math.min(1,Math.max(0,v));transition()}
 return {state,unlock,toggle,place,pause,duck,volume};
}
