// Metres above the lower court. This function is also the camera and hand
// origin in XR. Actual paths rise with the land, with shelves cut at doors.
// The lake, inlet and through routes along the water share one contour.
const fade=(v,a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)};
const shelf=(v,a,b,f)=>fade(v,a-f,a)*(1-fade(v,b,b+f));
export function height(x,z){
 const n=-z,gate=fade(n,12,38),west=-x;
 const ridge=8.48*fade(west,30,46)*gate*(.486+.514*fade(n,39,54));
 const hill=4.18*fade(n,18,44)*fade(x,21,31);
 const moon=fade(x,4,13)*(1-fade(x,23,31))*(1.69*fade(n,49.34,54.5)+2.87*fade(n,55.5,59.85));
 const north=2.96*fade(n,61.2,69.6)*(1-fade(x,6,14));
 const outer=1.47*fade(Math.abs(x),38,53)*(1-fade(n,5,29));
 const fringe=fade(Math.abs(x),50,63)*(2.92+.93*Math.sin(n*.37)*Math.cos(x*.27));
 const rim=fade(n,66.8,77)*(6.45+1.9*Math.cos(x*.16));
 let level=ridge+Math.max(hill,moon)+north+outer+fringe+rim;
 const pad=(a,b,w,d,h,f=2.4)=>{
    if(Math.abs(x-a)<w+f&&Math.abs(n-b)<d+f)level+=(h-level)*shelf(x,a-w,a+w,f)*shelf(n,b-d,b+d,f);
 };
 if(x<-34){
    pad(-48,57.85,3.74,3.62,8.48);
    pad(-41,39.3,1.97,1.98,3.08);
    pad(-45,-17.4,2.85,2.87,.68);
 }else if(x>6){
    pad(19,63,5.19,3.59,4.56);
    pad(19,55,7,.49,1.69,1.12);
    pad(10.5,59.3,1.52,1.29,3.22);
    pad(35,49.1,4.59,3.75,4.18);
    pad(32,32,3.6,3.27,2.32);
    pad(44,34,3.6,3.27,2.78);
    pad(46,48,3.76,3.27,4.18);
    pad(43.55,17.85,3.61,3.19,.19);
 }
 return level;
}
