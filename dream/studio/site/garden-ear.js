// AudioWorklet, loaded only after a user taps the microphone. Downmix/low-pass
// in the capture thread. Never feed the visitor's microphone back to them.
class GardenEar extends AudioWorkletProcessor{
 constructor(){
   super();this.a=new Float32Array(1280);this.i=0;
   this.phase=0;this.sum=0;this.energy=0;
   this.s1=0;this.s2=0;this.s3=0;
   this.lp=1-Math.exp(-2*Math.PI*6900/sampleRate);
 }
 process(input){
   const ch=input[0]?.[0];if(!ch)return true;
   for(let n=0;n<ch.length;n++){
     this.s1+=this.lp*(ch[n]-this.s1);this.s2+=this.lp*(this.s1-this.s2);
     this.s3+=this.lp*(this.s2-this.s3);
     this.phase+=16000;
     if(this.phase<sampleRate)continue;
     this.phase-=sampleRate;this.a[this.i++]=this.s3;
     if(this.i===1280){
       this.port.postMessage(this.a,[this.a.buffer]);
       this.i=0;this.a=new Float32Array(1280);
     }
   }
   return true;
 }
}
registerProcessor('garden-ear',GardenEar);
