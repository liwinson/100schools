export function createXRQuality(xr,tier,update=()=>{}){
  const detail=tier==='detail',light=tier==='comfort',base=light?.62:detail?.15:.32;
  const maxScale=light?.82:detail?1.1:1;
  let level=0,started=0,previous=0,samples=0,slow=0,healthy=0,applied=null;
  const state={tier,bufferScale:maxScale,level:0,viewportScale:null,foveation:null,refreshHz:null,adaptiveViewport:false};
  function apply(views){
    const requested=Math.max(.65,1-level*.10);
    if(applied!==level)xr.setFoveation?.(Math.min(1,base+.15*level));state.foveation=xr.getFoveation?.()??null;
    let available=false;
    for(const v of views||[]){if(typeof v.requestViewportScale!=='function'||v.recommendedViewportScale===null)continue;
      try{v.requestViewportScale(requested);available=true;}catch{}}
    state.adaptiveViewport=available;state.viewportScale=available?requested:null;state.level=level;
    if(applied!==level){update(!light&&level<2);applied=level;}
  }
  function frame(time,pose,session){
    const hz=session.frameRate||90;state.refreshHz=hz;
    if(!previous||time-previous>250||time<=previous){previous=time;started=time;samples=slow=healthy=0;apply(pose.views);return;}
    const delta=time-previous;previous=time;samples++;if(delta>1.35*1000/hz)slow++;
    if(time-started>=2200){
      const bad=slow/samples;
      if(bad>.09&&level<3){level++;healthy=0;}
      else if(bad<.025){if(++healthy>=3&&level>0){level--;healthy=0;}}
      else healthy=0;
      started=time;samples=slow=0;
    }
    apply(pose.views);
  }
  return {state,maxScale,frame,reset(){previous=0;healthy=0;}};
}
