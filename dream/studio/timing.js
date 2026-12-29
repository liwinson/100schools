// Browser animation callback intervals. Use headset compositor and GPU tooling
// for stale frames, application GPU time and native CPU measurements.
class Intervals {
    constructor() {
        this.bins = new Uint32Array(1001);
        this.count = 0; this.sum = 0; this.max = 0;
    }
    add(ms) {
        this.bins[Math.min(1000, Math.max(0, Math.round(ms*4)))]++;
        this.count++; this.sum += ms; this.max = Math.max(this.max,ms);
    }
    percentile(p) {
        const target = Math.ceil(this.count*p);
        let total = 0;
        for (let i=0;i<this.bins.length;i++) {
            total += this.bins[i];
            if(total >= target) return i===1000 ? ">=250" : i/4;
        }
    }
    result() {
        if (!this.count) return {intervals:0};
        return {intervals:this.count,meanMs:+(this.sum/this.count).toFixed(2),
            p95Ms:this.percentile(.95),p99Ms:this.percentile(.99),maxMs:+this.max.toFixed(2)};
    }
}
export function setupTiming(renderer, quality, adaptive=()=>null) {
    const capture = document.getElementById("capture");
    const report = document.getElementById("timing-report");
    const readout = document.getElementById("timing-status");
    let current=null, url;
    function begin(mode) {
        if(current) finish();
        const session=renderer.xr.getSession();
        current={mode,start:performance.now(),startUTC:new Date().toISOString(),previous:null,
            all:new Intervals(),windows:[],calls:0,triangles:0,rate: session?.frameRate ?? null,
            rates:session?.supportedFrameRates?Array.from(session.supportedFrameRates):[],
            layerWidth:null,layerHeight:null,tier:quality.value,interruptions:0};
        capture.textContent="Finish recording"; readout.textContent="Recording "+mode+" frame intervals.";
        report.hidden=true;
    }
    function interrupt() {
        if(current){current.previous=null;current.interruptions++;}
    }
    function frame(time) {
        if(!current) return;
        if(document.hidden || renderer.xr.getSession()?.visibilityState==="hidden"){current.previous=null;return;}
        if(current.previous!==null && time>current.previous){
            const elapsed=time-current.previous;
            const minute=Math.floor(Math.max(0,time-current.start)/60000);
            (current.windows[minute]??=new Intervals()).add(elapsed);current.all.add(elapsed);
        }
        current.previous=time;
        const layer=renderer.xr.getBaseLayer();
        if(layer){current.layerWidth=layer.framebufferWidth??layer.textureWidth??null;current.layerHeight=layer.framebufferHeight??layer.textureHeight??null;}
        current.rate=renderer.xr.getSession()?.frameRate??current.rate;
        current.calls=Math.max(current.calls,renderer.info.render.calls);
        current.triangles=Math.max(current.triangles,renderer.info.render.triangles);
    }
    function finish(){
        if(!current)return;
        const s=current, result={mode:s.mode,startedUTC:s.startUTC,durationSeconds:+((performance.now()-s.start)/1000).toFixed(1),
            userAgent:navigator.userAgent,qualityAtStart:s.tier,qualityAtEnd:quality.value,
            supportedFrameRates:s.rates,lastReportedHz:s.rate,layerSize:[s.layerWidth,s.layerHeight],
            adaptiveRendering:adaptive()??null,callbackIntervals:s.all.result(),byMinute:s.windows.map(w=>w?.result()??null),
            visibilityChanges:s.interruptions,maxDrawCalls:s.calls,maxRenderedTriangles:s.triangles};
        if(url)URL.revokeObjectURL(url);
        url=URL.createObjectURL(new Blob([JSON.stringify(result,null,2)],{type:"application/json"}));
        report.href=url;report.hidden=false;capture.textContent="Record frame intervals";
        readout.textContent=s.all.count ? "p95 "+result.callbackIntervals.p95Ms+" ms across "+s.all.count+" intervals." : "No frame intervals captured.";
        current=null;
    }
    capture.disabled=false;
    capture.onclick=()=>current?finish():begin(renderer.xr.isPresenting?"immersive-vr":"desktop");
    renderer.xr.addEventListener("sessionstart",()=>begin("immersive-vr"));
    renderer.xr.addEventListener("sessionend",finish);
    document.addEventListener("visibilitychange",interrupt);
    return {frame,active:()=>current!==null};
}
