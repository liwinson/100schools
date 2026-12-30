// Quest Browser exposes a keyboard for a focused DOM field within immersive VR.
// Start with an empty edit buffer each time. The OS can replace its entire value.
export function questInput(model,session,doc=document,name='Meeting message'){
  let field;
  function release(){
    const f=field;field=null;
    if(f){f.oninput=f.onblur=f.onkeydown=null;f.value='';f.remove();}
  }
  function open(){
    if(!session()?.isSystemKeyboardSupported||!model.state.open)return false;
    release();
    const s=model.state,stage=s.stage,room=s.room,base=s.draft;
    const password=stage==='connect';
    const f=field=doc.createElement('input');
    f.type=password?'password':'text';f.autocomplete='off';
    if(password){f.autocapitalize='none';f.spellcheck=false;}
    f.setAttribute('aria-label',password?'Tea House passcode':name);
    f.style.cssText='position:fixed;top:1px;left:1px;width:180px;height:32px;opacity:0;pointer-events:none;font-size:18px';
    doc.body.appendChild(f);
    const copy=()=>{
      if(field!==f||!s.open||s.stage!==stage||s.room!==room)return;
      const space=!password&&base&&f.value&&!/\s$/u.test(base)&&!/^[\s.,!?;:，。！？]/u.test(f.value)?' ':'';
      model.setDraft(base+space+f.value);
    };
    f.oninput=copy;
    f.onblur=()=>{copy();release();};
    f.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();f.blur();}};
    try{f.focus({preventScroll:true});if(doc.activeElement===f)return true;}catch{}
    release();return false;
  }
  let lastStage,lastRoom;
  model.listen(s=>{
    if(!s.open||lastStage!==s.stage||lastRoom!==s.room)release();
    lastStage=s.stage;lastRoom=s.room;
  });
  return {open,release,supported:()=>!!session()?.isSystemKeyboardSupported};
}

const rate=16000,seconds=120;
export function monoWave(samples){
  const count=Math.min(samples.length,seconds*rate);
  if(!count)throw Error('Empty clip');
  const d=new DataView(new ArrayBuffer(44+2*count));
  function tag(offset,text){for(let i=0;i<text.length;i++)d.setUint8(offset+i,text.charCodeAt(i));}
  tag(0,'RIFF');d.setUint32(4,36+2*count,true);tag(8,'WAVEfmt ');
  d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);
  d.setUint32(24,rate,true);d.setUint32(28,2*rate,true);d.setUint16(32,2,true);d.setUint16(34,16,true);
  tag(36,'data');d.setUint32(40,2*count,true);
  for(let i=0;i<count;i++)d.setInt16(44+2*i,Math.round(32767*Math.max(-1,Math.min(1,samples[i]))),true);
  return new Blob([d.buffer],{type:'audio/wav'});
}
export function voiceNotes(model){
  const v={phase:'idle',elapsed:0,playing:'',clip:null};
  let session=0,stream,rec,timer,nonce,play,uri,loading,scope=null;
  function notify(message){if(message)model.state.status=message;model.touch();}
  function silence(){
    loading?.abort();loading=null;
    if(play){play.onended=play.onerror=null;play.pause();play.removeAttribute('src');play.load();play=null;}
    if(uri)URL.revokeObjectURL(uri);
    uri=null;v.playing='';
  }
  function endTracks(){
    clearInterval(timer);
    if(rec){rec.onstop=rec.onerror=rec.ondataavailable=null;if(rec.state!=='inactive')rec.stop();rec=null;}
    stream?.getTracks().forEach(t=>t.stop());stream=null;
  }
  function reset(){
    session++;silence();endTracks();nonce=null;
    Object.assign(v,{phase:'idle',elapsed:0,clip:null});
  }
  function cancel(){reset();notify('Voice note discarded.');}
  function stop(){
    if(v.phase!=='recording')return;
    clearInterval(timer);v.phase='encoding';
    if(rec?.state==='recording')rec.stop();
    stream?.getTracks().forEach(t=>t.stop());notify();
  }
  async function record(){
    if(v.phase!=='idle'||!model.state.member||!scope||model.state.busy)return;
    if(!navigator.mediaDevices?.getUserMedia||!globalThis.MediaRecorder||!globalThis.OfflineAudioContext){
      notify('Recording unavailable. Use the microphone on your Quest keyboard.');return;
    }
    reset();
    const turn=session;
    v.phase='asking';notify();
    try{
      const mic=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true}});
      if(turn!==session){mic.getTracks().forEach(t=>t.stop());return;}
      stream=mic;
      const pieces=[],r=rec=new MediaRecorder(mic);
      r.ondataavailable=e=>{if(turn===session&&e.data.size)pieces.push(e.data);};
      r.onerror=()=>{if(turn===session){reset();notify('Recording failed. Try the keyboard microphone.');}};
      r.onstop=async()=>{
        if(turn!==session)return;
        endTracks();v.phase='encoding';notify();
        try{
          // Decode the browser's native container locally. Tea House uses extensions
          // for MIME, so a WebM recording must really be converted, not renamed.
          const raw=await new Blob(pieces).arrayBuffer();
          const ctx=new OfflineAudioContext(1,1,rate);
          const audio=await ctx.decodeAudioData(raw);
          if(turn!==session)return;
          v.clip=monoWave(audio.getChannelData(0));nonce=crypto.randomUUID();
          v.elapsed=Math.ceil((v.clip.size-44)/(rate*2));v.phase='ready';notify('Listen first or send your voice note.');
        }catch{if(turn===session){reset();notify('No usable sound. Try recording again.');}}
      };
      r.start();const start=performance.now();
      timer=setInterval(()=>{
        v.elapsed=Math.min(seconds,Math.floor((performance.now()-start)/1000));
        if(v.elapsed>=seconds)stop();else notify();
      },1000);
      v.phase='recording';notify('Recording · stops at 2:00');
    }catch{if(turn===session){reset();notify('Check microphone access for Dream or use the keyboard mic.');}}
  }
  async function listen(file){
    if(!scope||!['ready','idle'].includes(v.phase))return;
    const name=file?.id||'preview',again=v.playing===name;
    silence();
    if(again){notify();return;}
    const c=loading=new AbortController();v.playing=name;notify();
    try{
      const blob=file?await model.files(file.id,c.signal):v.clip;
      if(c.signal.aborted)return;
      uri=URL.createObjectURL(blob);
      const audio=play=new Audio(uri);
      audio.onended=()=>{if(play===audio){silence();notify();}};
      audio.onerror=()=>{if(play===audio){silence();notify('Cannot play that recording here.');}};
      await audio.play();
    }catch{if(!c.signal.aborted){silence();notify('Could not play the voice note.');}}
  }
  async function send(){
    if(v.phase!=='ready'||model.state.busy)return;
    const turn=session;silence();v.phase='sending';notify('Sending voice note…');
    await model.postVoice(v.clip,nonce,()=>{if(turn===session)reset();});
    if(turn===session){v.phase='ready';notify();}
  }
  model.listen(s=>{
    const active=s.open&&s.stage==='chat'?s.room:null;
    if(scope!==active){reset();scope=active;}
  });
  function suspend(){
    if(v.phase==='recording')stop();
    if(v.phase==='asking')cancel();
    if(v.playing){silence();notify();}
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();});
  return Object.assign(v,{record,stop,listen,send,cancel,suspend,label(){
    return ({asking:'Allow microphone access…',recording:'Recording · '+v.elapsed+' s / 120 s',
      encoding:'Preparing audio…',ready:'Voice note · '+v.elapsed+' s',sending:'Sending…'})[v.phase]||'';
  }});
}
