import {compress,expand,rms} from './voice-codec.js';
import {audible,RATE,SAMPLES} from './near.mjs';

export function hearing(garden,env){
 const state={mic:'off',hear:true,read:false,bell:true,speaking:false,playing:null,note:'',level:0,who:''};
 const playing=new Map();
 let context,limiter,worklet,source,capture,stream,request=0,speech,chatLine,quench=0,tail=0,bellAt=-1000;
 const now=()=>performance.now();
 const show=()=>env.update();
 const live=()=>garden.state.mode==='live'&&!env.paused();
 function audio(){
    if(!context){
      const AC=window.AudioContext||window.webkitAudioContext;
      if(!AC)return;
      context=new AC({latencyHint:'interactive'});
      limiter=context.createDynamicsCompressor();
      limiter.threshold.value=-12;limiter.ratio.value=6;limiter.connect(context.destination);
    }
    if(context.state!=='running')context.resume().catch(()=>{});
    return context;
 }
 function hush(){
   speech=undefined;chatLine=undefined;
   if(state.playing){state.playing=null;try{speechSynthesis.cancel()}catch{}}
   env.duck(false);show();
 }
 function available(){
   if(!('speechSynthesis' in window)||!window.SpeechSynthesisUtterance)return [];
   try{return speechSynthesis.getVoices().filter(v=>v.localService)}catch{return []}
 }
 function speak(line,manual=false){
   if(!live()||!line||!garden.state.lines.includes(line)||garden.state.muted.has(line.by))return;
   const voices=available();
   if(!voices.length){
     state.note='No on-device reader available. Public text and the chime still work.';
     state.read=false;show();return;
   }
   if(!manual&&(!state.read||state.mic!=='off'))return;
   if(!manual&&speech){chatLine=line;return;}
   if(state.mic!=='off')off();
   hush();
   const lang=/[\u3400-\u9fff]/u.test(line.body)?'zh':(navigator.language||'en').split('-')[0];
   const voice=voices.find(v=>v.lang.toLowerCase().startsWith(lang))||voices.find(v=>v.default)||voices[0];
   const u=new SpeechSynthesisUtterance(line.body);speech=u;state.playing=line.id;
   u.lang=voice.lang;u.voice=voice;u.rate=1.015;u.volume=.86;
   const done=()=>{
     if(speech!==u)return;
     speech=undefined;state.playing=null;env.duck(false);
     const next=chatLine;chatLine=undefined;
     show();if(next)queueMicrotask(()=>speak(next));
   };
   u.onend=done;u.onerror=done;
   env.duck(true);
   try{speechSynthesis.speak(u)}catch{done()}
   show();
 }
 function read(value){
   state.read=!!value;
   if(!value){hush();return;}
   if(!available().length){
     state.read=false;state.note='Your browser has no on-device reading voice available. Try again after enabling one.';
   }else state.note='';
   show();
 }
 function chime(){
   if(!state.bell||!live()||now()-bellAt<600||state.mic!=='off')return;
   const a=audio();if(!a||a.state!=='running')return;
   bellAt=now();
   // One short ceramic tap as a message alert.
   const t=a.currentTime;
   for(const [f,level] of [[816,.042],[1242,.009],[1910,.005]]){
     const o=a.createOscillator(),vol=a.createGain();
     vol.gain.setValueAtTime(.0001,t);vol.gain.linearRampToValueAtTime(level,t+.006);
     vol.gain.exponentialRampToValueAtTime(.0001,t+.371);
     o.frequency.value=f;o.connect(vol);vol.connect(limiter);o.start(t);o.stop(t+.38);
   }
 }
 function ring(line){
   if(!live()||garden.state.self?.id===line.by)return;
   chime();
   queueMicrotask(()=>speak(line));
 }
 function sync(){
   garden.ears(live()&&state.hear,live()&&state.mic==='live');
 }
 function silenced(id){
   const p=playing.get(id);if(!p)return;
   for(const voice of p.nodes)try{voice.stop()}catch{}
   p.gain.disconnect();playing.delete(id);
 }
 function disconnect(){for(const id of Array.from(playing.keys()))silenced(id);}
 function off(){
   ++request;
   if(capture){capture.port.onmessage=null;capture.port.close();capture.disconnect();capture=undefined;}
   if(stream){for(const t of stream.getTracks()){t.onended=null;t.stop()}stream=undefined;}
   source?.disconnect();source=undefined;
   const wasLive=state.mic==='live';
   state.mic='off';state.level=0;tail=0;state.speaking=false;state.who='';
   if(wasLive)sync();env.duck(false);show();
 }
 function silence(){
   disconnect();off();hush();
   if(context?.state==='running')context.suspend().catch(()=>{});
 }
 async function mic(){
   if(state.mic!=='off'){off();return}
   if(!live())return;
   const mine=++request,place=env.anchor()?.[0];
   state.mic='pending';state.note='';hush();show();
   const valid=()=>mine===request&&live()&&place===env.anchor()?.[0];
   try{
     const a=audio();
     if(!a?.audioWorklet||!navigator.mediaDevices?.getUserMedia)throw Error('Unsupported');
     worklet??=a.audioWorklet.addModule('./garden-ear.js').then(()=>true).catch(()=>{worklet=null;return false});
     // Start permission in the original user gesture, including in immersive mode.
     const input=navigator.mediaDevices.getUserMedia({video:false,audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
     let acquired;
     try{acquired=await input;if(!await worklet)throw Error('Audio engine unavailable');}catch(e){for(const t of acquired?.getTracks()||[])t.stop();throw e}
     if(!valid()){for(const t of acquired.getTracks())t.stop();if(mine===request)off();return;}
     stream=acquired;const track=stream.getAudioTracks()[0];
     if(!track||track.readyState!=='live'||a.state!=='running')throw Error('Unavailable');
     source=a.createMediaStreamSource(stream);
     capture=new AudioWorkletNode(a,'garden-ear',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1]});
     track.onended=()=>{if(mine===request)off()};
     const zero=a.createGain();zero.gain.value=0;
     source.connect(capture).connect(zero).connect(a.destination);
     state.mic='live';sync();show();
     let last=0;
     capture.port.onmessage=e=>{
       if(!valid()){if(mine===request)off();return;}
       const ms=now(),data=e.data;
       if(ms-last<32||data?.length!==SAMPLES)return;
       last=ms;
       const level=rms(data),before=state.speaking;
       state.level=Math.min(1,level*8.7);state.speaking=level>.009;
       if(state.speaking)tail=ms+238;
       if(tail>ms)garden.transmit(compress(data));
       if(before!==state.speaking)show();
     };
   }catch(e){
     if(request!==mine)return;
     state.note=e?.name==='NotAllowedError'?'Mic permission declined. Text chat still works.':
      'Mic unavailable here. Check this browser’s mic permission or use public text.';
     off();
   }
 }
 function hear(value){
    state.hear=!!value;if(state.hear)audio();else disconnect();sync();show();
 }
 function received(remote,bytes,vol){
   if(!state.hear||!live()||!vol)return;
   const a=context;if(!a||a.state!=='running')return;
   let p=playing.get(remote.id);
   if(!p){
     const gain=a.createGain();gain.gain.value=0;gain.connect(limiter);
     playing.set(remote.id,p={next:0,gain,nodes:new Set()});
   }
   const t=a.currentTime;
   if(p.next>t+.32||p.nodes.size>=6)return;
   const data=expand(bytes),level=rms(data);
   if(level>.008){
     const ms=now();remote.level=Math.min(1,level*9.47);remote.speaking=ms+275;
     if(quench<ms||state.who!==remote.name){
       state.who=remote.name;env.duck(true);show();
     }
     quench=ms+423;
   }
   const b=a.createBuffer(1,SAMPLES,RATE);b.copyToChannel(data,0);
   const ch=a.createBufferSource();ch.buffer=b;ch.connect(p.gain);
   p.gain.gain.setTargetAtTime(vol*.88,t,.024);
   const start=p.next>=t+.007?p.next:t+.088;
   ch.onended=()=>{p.nodes.delete(ch);ch.disconnect()};
   p.nodes.add(ch);ch.start(start);p.next=start+b.duration;
 }
 function update(){
   if(chatLine&&!garden.state.lines.includes(chatLine))chatLine=undefined;
   if(state.playing&&!garden.state.lines.some(l=>l.id===state.playing))hush();
   if(state.mic!=='off'&&!live())off();
   if(state.who&&quench<now()){state.who='';env.duck(false);show();}
   for(const [id,p] of playing){
     const peer=garden.state.people.get(id);
     if(!live()||!peer?.mic||garden.state.muted.has(id)||!audible(env.anchor(),peer.pos))silenced(id);
   }
 }
 function boundary(){disconnect();if(state.mic!=='off')off();}
 return {state,unlock:audio,off,mic,received,hear,read,speak,hush,ring,sync,silence,update,boundary,
  bell(){state.bell=!state.bell;show();if(state.bell)chime();}};
}
