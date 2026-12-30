// Independent differential PCM blocks. No codec install or decoder state across
// packet boundaries. The first sample and step size are always in the header.
import {SAMPLES,FRAME} from './near.mjs';
const steps=[7,8,9,10,11,12,13,14,16,17,19,21,23,25,28,31,34,37,41,45,50,55,60,66,73,
 80,88,97,107,118,130,143,157,173,190,209,230,253,279,307,337,371,408,449,494,544,
 598,658,724,796,876,963,1060,1166,1282,1411,1552,1707,1878,2066,2272,2499,2749,
 3024,3327,3660,4026,4428,4871,5358,5894,6484,7132,7845,8630,9493,10442,11487,
 12635,13899,15289,16818,18500,20350,22385,24623,27086,29794,32767];
const indexChange=[-1,-1,-1,-1,2,4,6,8];
const sample=n=>Math.min(32767,Math.max(-32768,Math.round(n*32767)));
export function rms(samples){
 let t=0;for(let i=0;i<samples.length;i++)t+=samples[i]*samples[i];
 return Math.sqrt(t/samples.length);
}
function processBlock(writing,bytes,wave){
 const view=new DataView(bytes.buffer,bytes.byteOffset,FRAME);
 let value=writing?sample(wave[0]):view.getInt16(0,true),i0=writing?34:Math.min(88,bytes[2]);
 if(writing){view.setInt16(0,value,true);bytes[2]=i0;}
 else wave[0]=value/32768;
 for(let i=1;i<SAMPLES;i++){
   let delta=sample(wave[i])-value,sign=delta<0?8:0,step=steps[i0];
   const offset=4+((i-1)>>1),shift=((i-1)&1)<<2;
   const code=writing?(sign|Math.min(7,Math.floor(Math.abs(delta)*4/step))):((bytes[offset]>>shift)&15);
   const d=step>>3,amp=d+((code&4)?step:0)+((code&2)?step>>1:0)+((code&1)?step>>2:0);
   value=Math.max(-32768,Math.min(32767,value+(code&8?-amp:amp)));
   i0=Math.max(0,Math.min(88,i0+indexChange[code&7]));
   if(writing)bytes[offset]|=code<<shift;
   else wave[i]=value/32768;
 }
}
export function compress(samples){
 if(samples.length!==SAMPLES)throw Error('Invalid sample count');
 const bytes=new Uint8Array(FRAME);processBlock(true,bytes,samples);return bytes;
}
export function expand(bytes){
 if(bytes.byteLength!==FRAME)throw Error('Invalid packet size');
 const wave=new Float32Array(SAMPLES);
 processBlock(false,bytes,wave);return wave;
}
