// One independently decodable 80 ms voice block. Only the server stamps a
// speaker and a time. Position reports are for staging, never authorization.
export const RATE=16000,SAMPLES=1280,FRAME=4+SAMPLES/2,HEADER=44;
export const audible=(a,b)=>{
 if(!a||!b||a[0]!==b[0])return 0;
 const d=Math.hypot(a[1]-b[1],a[2]-b[2],a[3]-b[3]);
 if(a[0]!=='grounds')return Math.min(1,.43+2/Math.max(1,d));
 const u=Math.min(1,Math.max(0,(d-1)/2.75));
 return 1-u*u*(3-2*u);
};
