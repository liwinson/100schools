import {climbHeight,climbLength,closestClimb} from './moon-climb.js';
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
    pad(19,55,7,.49,climbHeight(3.8),1.12);
    pad(10.5,59.3,1.52,1.29,3.22);
    pad(35,49.1,4.59,3.75,4.18);
    pad(32,32,3.6,3.27,2.32);
    pad(44,34,3.6,3.27,2.78);
    pad(46,48,3.76,3.27,4.18);
    pad(43.55,17.85,3.61,3.19,.19);
 }
 // Cut two shelves into the east hill. In the narrow throat the height
 // change is inside the stonework at z = -57.5625, between mesh rows.
 if(x>10.5&&x<54&&n>49.6&&n<65){
    const {distance,metres}=closestClimb(x,z);
    let grade=climbHeight(metres);
    // Inside a tight bend the closest projection can jump between legs.
    // Blend their grades there while preserving the centreline exactly.
    if(x>=19&&x<20.7&&n<56.48&&n>54.9){
       const turn=fade(x-19+n-56.48,-1.22,1.22);
       const station=(n-51.2)*(1-turn)+(5.2+x-19)*turn;
       grade+=(climbHeight(station)-grade)*fade(distance,.04,.37);
    }
    const spine=57.5625;
    const split=.0625+1.92*fade(x,27,39);
    const upper=fade(n,spine-split,spine+split);
    const lowerY=climbHeight(5.2+Math.max(0,x-19));
    const upperY=climbHeight(climbLength-Math.max(0,x-19));
    // Back the narrow cut with a continuous hill. Use the surveyed curve
    // in the tread itself, fading only beyond its two shoulders.
    const side=lowerY+(upperY-lowerY)*upper;
    const apron=fade(x,17.75,18)*fade(n,55.48,56.36)*(1-fade(n,60.75,62.7))*(1-fade(x,44,47));
    level+=(side-level)*apron;
    const width=.79+.63*fade(x,28,32);
    const flank=width+.114+1.23*fade(x,27,32);
    const weight=(1-fade(distance,width,flank))*(1-fade(x,40,43)*(1-fade(n,51,51.68)));
    level+=(grade-level)*weight;
    // Continue west along the high shelf to the Moon seat. The new walk
    // ends at the existing step, then rises 8 cm to the original sill.
    const terrace=3.154+1.326*Math.min(1,Math.max(0,(x-11.2)/7.8));
    const overWall=1-fade(x,17.75,18)*(1-fade(n,57.5,57.625));
    const westPath=fade(n,55.55,56.96)*(1-fade(n,58.5,60))*shelf(x,11.2,18.66,.34)*overWall;
    level+=(terrace-level)*westPath;
    const topEdge=58.5+.08*Math.min(1,Math.max(0,x-19))+.20*fade(x,19,21)+.18*fade(x,21,25);
    const sill=Math.min(1,Math.max(0,(n-topEdge)/(59.95-topEdge)));
    level+=(4.56-level)*sill*shelf(x,13.81,24.19,.75)*(1-fade(n,60,61.5));
 }
 return level;
}
