import {trailEdge} from './trail-edge.js';
import {porchLife} from './porch-life.js';
import {climbHeight,climbLength} from './moon-climb.js';
import {carving} from './graft.js';
const dark=0x482917,plum=0x6c281d,beam=0x914028,glaze=0x273f4e,teal=0x315b57,gold=0xe2a654,light=0xffda82,brass=0xb17a39,marble=0xdfd0af,stone=0xa79471;
const side=[-1,1],tau=Math.PI*2,half=tau*.25;
const sin=Math.sin,cos=Math.cos;
// Tilted beds of grey limestone. The tall joint faces and broken toes use
// the same local envelope. Plant placement keeps its independent random stream.
function limestone(T,geo,x,y,z,w,h,d,seed){
 const xyz=[],indices=[];
 const dip=.106+.047*sin(seed),skew=.134*cos(seed*3.7);
 const main=[[0,1],[.29,.96],[.39,.81],[.425,.94],[.615,.84],
             [.65,.73],[.681,.816],[.856,.695],[.942,.467]];
 const toe=[[0,1],[.42,.912],[.54,.69],[.6,.855],[.89,.586]];
 function slab(u,v,rx,rz,rise,rings,sides,s){
   const start=xyz.length/3;
   const lean=.27*sin(2.77*s),crest=.115*cos(s*1.8);
   const sweep=.064*sin(s*.71);
   for(let j=0;j<rings.length;j++){
     const [t,r]=rings[j],f=t+sweep*sin(t*3.14159);
     for(let i=0;i<sides;i++){
       // Keep fractures lined up through the ledges. Shift the bedding
       // slightly at each vertical joint, breaking up the horizontal lips.
       const a=tau*i/sides+s*.269+.094*sin(7*i+s);
       const notch=.88+.091*sin(5*i+s)+.058*cos(2*a-s);
       const q=r*notch*(1+.053*cos(s+2.2*i+.83*j));
       const dx=q*cos(a),dz=q*sin(a);
       const b=u+rx*(dx+lean*f),c=v+rz*(dz+crest*f);
       const seam=.048*sin(2*a+s)+.043*cos(5*a-s+.19*j);
       xyz.push(w*b,h*rise*(f+dip*dx+skew*dz+seam),d*c);
       if(j===0)continue;
       const p=start+(j-1)*sides+i,k=start+(j-1)*sides+(i+1)%sides;
       indices.push(p,p+sides,k,k,p+sides,k+sides);
     }
   }
   const peak=xyz.length/3,last=peak-sides;
   xyz.push(w*(u+rx*lean),h*rise,d*(v+rz*crest));
   for(let i=0;i<sides;i++)indices.push(last+i,peak,last+(i+1)%sides);
 }
 const hand=sin(seed*2.4)>0?1:-1;
 slab(-.104*hand,-.08,.806,.836,.962,main,11,seed);
 slab(.551*hand,.048,.436,.758,.562+.217*sin(seed),toe,8,seed+2.94);
 slab(-.28*hand,.544,.554,.425,.384+.14*cos(4*seed),toe,7,seed+5.47);
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 g.setIndex(indices);
 const faces=g.toNonIndexed();
 faces.computeVertexNormals();
 faces.userData.naturalRock=true;
 const stone=[0x80786c,0x756f64,0x8c8575,0x727375,0x837e72];
 geo(faces,stone[Math.floor(Math.abs(seed*9))%stone.length],x,y,z);
}
export function panorama(T,k,bench,lamp){
 const {arch,bough,endcap}=carving(T,k),{pole,ball,box,pad,geo,sign,spray,shadow}=k;
 let seed=101127;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function torus(x,y,z,R,r,color,a=0,pitch=0,n=36){
   geo(new T.TorusGeometry(R,r,6,n).rotateX(pitch).rotateY(a),color,x,y,z);
 }
 // The casting on the roof follows the real armillary in the study below.
 pad(19,-63,()=>{
    // Keep the familiar doorway and both roof courses below the sky lantern.
    const base=10.64,r=2.86,axis=base+r;
    const drum=(y,radius,h,tone)=>pole(19,y,-63,radius,h,tone,8);
    drum(7.21,1.46,1.72,glaze);
    drum(7.92,1.64,.21,brass);
    drum(8.09,1.80,.17,teal);
    drum(8.20,1.84,.08,gold);
    drum(9.22,.68,2.04,light);
    for(let i=0;i<8;i++){
       const a=i*tau/8,x=19+1.36*sin(a),z=-63+1.36*cos(a);
       pole(x,9.18,z,.162,2.40,plum,8);
       pole(x,8.34,z,.236,.21,brass,8);
       box(x,9.95,z,.59,.24,.55,teal,a);
       box(x,10.08,z,.83,.12,.79,gold,a);
    }
    drum(10.19,2.03,.19,glaze);
    drum(10.31,2.07,.065,gold);
    drum(10.48,.88,.32,brass);
    for(const [a,b,sz]of [[.06,0,1],[0,half,1.015],[1.42,.09,1.092],[.43,-.56,.95]]){
       torus(19,axis,-63,r*sz,.101,gold,a,b,46);
    }
    for(let i=0;i<24;i++){
       const a=tau*i/24,rr=r*1.015;
       ball(19+rr*sin(a),axis,-63+rr*cos(a),.088,.19,.088,i%3?brass:light);
    }
    pole(19,axis,-63,.056,2*r+.96,glaze,8);
    ball(19,axis,-63,.64,.64,.64,light);
    ball(19,axis+r+.38,-63,.20,.34,.20,gold);
 });
 pad(19,-55,()=>{
    torus(19,1.356,-55,2.156,.264,marble,0,0,48);
    torus(19,1.356,-54.762,2.133,.069,glaze,0,0,48);
    torus(19,1.356,-55.238,2.133,.069,glaze,0,0,48);
    for(const t of side){
      box(19+t*4.39,1.219,-55,4.694,2.601,.356,marble);
      box(19+t*4.39,2.55,-55,4.751,.11,.482,brass);
      box(19+t*4.48,2.673,-55,4.861,.18,.66,glaze);
      box(19+t*4.39,.145,-55,4.85,.343,.61,stone);
      for(const x of [2.55,6.58]){
         box(19+t*x,1.4,-55,.277,2.853,.51,glaze);
         box(19+t*x,2.838,-55,.432,.18,.692,gold);
      }
      for(let j=0;j<7;j++){
        const a=19+t*(3.073+j*.53);
        box(a,1.57,-54.797,.399,1.167,.049,teal);
        box(a,1.57,-54.773,.303,1.098,.059,0xe5d591);
        for(const n of side)box(a,1.57,-54.717,.054,1.1,.039,plum,0,n*.246);
      }
      for(let i=0;i<6;i++)spray(19+t*(2.972+i*.664),2.859+.21*cos(i),-54.72,1.81,1.88,2,i*.467,-.399,.081*sin(i),1.2);
      for(let i=0;i<3;i++)spray(19+t*(3.125+i*1.33),2.69,-55.412,1.956,2.1,3,i*.629,-.234,.17*sin(i),1.23);
      lamp(k,19+t*2.771,-54.551,1.652); k.glow(19+t*2.77,1.87,-54.53);
    }
    for(const t of side){
       box(19,3.664,-55+t*.15,2.58,.568,.19,dark);
       sign(19,3.665,-55+t*.267,2.47,.492,t===1?0:Math.PI,t===1?'Moon Gate':'Moon path');
    }
    box(19,3.994,-55,2.963,.122,.698,glaze);
    for(const d of side)endcap((x,y,z)=>[x,y,z],19+1.425*d,4.04,-55,d,.728);
 });
 // The old four-metre ramp is now a retaining wall. Its west end meets
 // the gate jamb. The stones below the upper walk follow the actual grades.
 pad(19,-55,origin=>{
   const z=-57.5625,x0=17.89;
   const at=(x,y,d)=>[x,y-origin,d];
   box(...at(x0,2.53,-56.405),.28,4.24,2.36,stone);
   box(...at(x0,4.69,-56.405),.36,.18,2.40,marble);
   for(let i=0;i<12;i++){
     const x=x0+.51+i*1.02;
     const top=climbHeight(climbLength-Math.max(0,x-19));
     const foot=climbHeight(5.2+Math.max(0,x-19));
     const h=top-foot+.40;
     box(...at(x,foot+h*.5-.16,z),1.022,h,.25,0x585747);
     // Narrow recesses, cut stone faces and a continuous copper waist.
     for(let j=0;j<6;j++){
       const tone=[0x9d8c75,0x897b6c,0xab9d84,0x908573][(i*3+j)%4];
       box(...at(x,foot-.16+(j+.5)*h/6,z+.126),1.006,h/6-.014,.054,tone);
     }
     box(...at(x,top+.265,z),1.027,.12,.36,marble);
     box(...at(x,top+.36,z),1.029,.072,.34,teal);
     box(...at(x,top+.408,z),1.028,.032,.33,gold);
     if(i%2===0){
       const u=x-.45;
       box(...at(u,top+.58,z),.165,.75,.165,plum);
       ball(...at(u,top+.994,z),.114,.118,.114,gold);
       box(...at(u+1.02,top+.835,z),2.07,.096,.112,beam,0,-.053);
     }
   }
   // The Dipper climbs east. Small brass inlays lead the turn from the gate.
   const p=(x,y)=>at(x,y,z+.20);
   const stars=[[18.35,2.40],[18.67,2.02],[19.45,2.12],[19.62,2.59],
                [20.23,2.89],[20.86,3.01],[21.58,2.91]];
   const points=stars.map(([x,y])=>p(x,y));
   arch(points,[.023],brass,5);arch([points[0],points[3]],[.023],brass,5);
   for(const pt of points)ball(...pt,.083,.083,.046,light);
   for(const x of [19.59,19.93,20.27])
      arch([p(x,2.04),p(x+.144,1.899),p(x,1.76)],[.035],light,5);
   // Beyond the masonry the divider breaks into a planted stone spine.
   for(let i=0;i<10;i++){
      const x=30.7+1.732*i,r=i<5?.72:1.003;
      const base=2.02+i*.066,high=1.76+.67*cos(.93*i);
      // Absolute elevations on this shared pad. Lower the eastern ends
      // into their banks without raising the skyline in the bronze view.
      limestone(T,geo,...at(x,base-high,z),i===9?1.18:1.42,2*high,r,i*1.793+.73);
      spray(...at(x,base+high*.805,z),1.83,1.24,9,i*2.1,-.31,.14,1.11);
   }
 });
 trailEdge(k);
 // Two open-sided kiosks on small cuts in the slope.
 for(const [x,z,garden]of [[-41,-39.3,false],[-45,17.4,true]])pad(x,z,()=>{
    const at=(a,b,c)=>[x+a,b,z+c];
    bench(k,x,z,0);
    porchLife(T,k,at,garden?'garden':'dawn');
    for(const n of side)for(const j of side){
       const u=x+1.64*n,v=z+j*1.56;
       pole(u,1.659,v,.125,3.32,beam);pole(u,.14,v,.226,.28,stone);
       bough(at,n*1.64,3.24,j*1.56,.458);
       pole(u,2.875,v,.144,.106,brass);ball(u,3.34,v,.21,.183,.21,gold);
       endcap(at,2.118*n,3.461,2.118*j,n,.486);
       if(j>0)lamp(k,u+.21*n,v,1.841);
    }
    for(const n of side){
      box(x+1.64*n,3.21,z,.186,.185,3.46,plum);
      box(x,3.21,z+1.56*n,3.69,.185,.186,plum);
    }
    box(x,3.282,z,3.721,.114,3.647,beam);
    for(const [r,y,j]of [[3.172,3.34,1.676],[1.316,4.728,.941]]){
      geo(new T.ConeGeometry(r,j,4,1).rotateY(Math.PI*.25),glaze,x,y+j*.5,z);
      for(const n of side)for(const m of side)arch([at(0,y+j,0),at(r*.59*n,y+j*.181,r*.59*m),at(r*.719*n,y+.105,r*.719*m)],[.063,.073,.033],brass,5);
    }
    pole(x,5.653,z,.083,.626,teal);ball(x,5.914,z,.075,.15,.075,gold);
    sign(x,2.879,z+1.662,1.952,.434,0,garden?'葳蕤亭':'聽松亭');
    for(const n of side)for(let i=0;i<5;i++)spray(x+n*1.956,3.026+.197*sin(i),z-1.58+i*.72,1.974,1.953,garden?3:0,half*n+i*.389,-.177,0,1.14);
    shadow(x,z,2.84,2.64,.35);
 });
 pad(10.5,-59.3,()=>{
    bench(k,10.5,-59.3,Math.PI/6);
    sign(10.5,1.615,-59.935,1.936,.414,0,'Hill terrace');
    for(const d of side){
       box(10.5+d*.812,.825,-59.98,.09,1.716,.081,beam);
       lamp(k,10.5+d*1.468,-59.72,1.1);
    }
 });
 arboretum(T,k,arch,rnd,lamp);
}
function arboretum(T,k,arch,rnd,lamp){
 const {pole,ball,box,pad,geo,sign,spray,shadow}=k;
 // Low masses alternate with individual, modeled trees. A tree's branches
 // meet at common points even when its roots are on steep ground.
 const stones=[0x697666,0x706859,0xa59674,0x747459,0x9e9f8b];
 function fan(x,z,cell,r=.81,base=0,n=3){
    const a=tau*rnd();
    for(let j=0;j<n;j++){
       const u=a+j*2.209,size=r*(.849+.209*rnd());
       spray(x+.133*r*sin(u),base+size*.397,z+.133*r*cos(u),size,size*.981,cell,u,-.35+.609*rnd(),(rnd()-.5)*.465,.843+rnd()*.45);
    }
    shadow(x,z,.674*r,.547*r,.37);
 }
 function rock(x,z,w,h,bed=null){
    // Four draws for both types so neighbouring trees and sprays stay put.
    const a=rnd()*6,d=w*(.46+rnd()*.417);
    const tone=stones[Math.floor(5*rnd())],tilt=rnd()*.589-.295;
    if(bed){
       const [rx,rz,top]=bed;
       const buried=.38+.26*top;
       limestone(T,geo,x,-buried,z,rx,top+buried,rz,a);
    }else{
       geo(new T.IcosahedronGeometry(1,1),tone,x,h*.242-.191,z,w,h*.738,d,a,tilt);
       for(let j=0;j<3;j++){
          const m=tau*j/3+a;
          ball(x+.626*w*sin(m),.149*h-.07,z+.618*d*cos(m),w*.39,h*.319,d*.474,stones[j]);
       }
    }
    if(w<1.84)fan(x+.525*w,z-.19*d,9,Math.max(.617,w*.79));
    shadow(x,z,w*1.34,d*1.42,.46);
 }
 function tree(x,z,r=1,plant=0,lean=0,spread=1){
   pad(x,z,()=>{
      const bark=0x593525,a=tau*rnd();
      // Bend the whole branch system from the root, keeping leaf clusters
      // attached. Lean is measured in metres toward +Z at the crown.
      const point=(u,y,v)=>[x+r*(u*cos(a)-v*sin(a)),y*r,
        z+r*(u*sin(a)+v*cos(a))+lean*Math.max(0,Math.min(1,(y-.5)/2))];
      const p0=point(0,-.81,0),p1=point(.131,.74,.095),p2=point(-.21,1.78,-.034),p3=point(-.19,2.393,-.15),p4=point(.222,3.008,-.107);
      arch([p0,p1,p2,p3,p4],[.28*r,.205*r,.162*r,.135*r,.083*r],bark,7);
      for(let h=0;h<4;h++){
        const m=a+h*1.559;
        arch([p1,[x+r*.259*cos(m),.084*r,z+.259*r*sin(m)],[x+r*.768*cos(m),-.22*r,z+.788*r*sin(m)]],[.116*r,.14*r,.018*r],bark,4);
      }
      for(let i=0;i<7;i++){
        const phi=i*2.4,t=i===6?.046:(1.025+rnd()*.994)*spread;
        const tip=point(cos(phi)*t,2.49+i*.277+.378*rnd(),sin(phi)*t);
        const elbow=point(.577*cos(phi)*t,2.014+i*.276,.61*sin(phi)*t);
        arch([i<2?p2:i<4?p3:p4,elbow,tip],[.11*r,.081*r,.029*r],i%2?bark:0x674331);
        spray(tip[0],tip[1],tip[2],r*2.384*spread,r*2.315*spread,plant||11,a-phi,-1.08,.113,.855);
        for(let h=0;h<3;h++){
          const q=r*spread*(2.133+.344*rnd());
          spray(tip[0]+.216*r*cos(phi+h),tip[1]+q*.078,tip[2]+.216*r*sin(phi+h),q*1.205,q,plant===0&&h===0?11:plant,a+phi+h*2.177,-.575+h*.491,.171*sin(h+phi),1.047+i*.074);
        }
      }
      shadow(x,z,2.62*r,2.34*r,.3);shadow(x,z,.91*r,.91*r,.53);
   });
   fan(x-.327,z+.224,9,(lean ? .69 : 1.374)*r);
 }
 // The paved approaches, special seats and axis between the gates stay open.
 for(const [x,z,r,i]of [
     [-5.78,32.13,1.14,2],[12,32.3,1.36,0],[4.72,30.15,.877,2],[-12.73,30.18,.919,0],
     [15.51,31.3,1.28,2],[-18.12,31.64,1.529,0],[-23.75,34.28,2,0],[22.41,31.33,1.25,0],
     [-42.22,10.58,1.25,12],[-37.85,-7.4,2.966,0],[-45.74,-22.71,2.44,0],[-33.8,-23.99,1.241,2],
     [-34.96,-37.67,1.04,2],[-46.85,-35,1.565,0],[-47,-42.88,1.24,12],[-36.19,-45.21,1.58,0],
     [-44,-55.85,1.64,0],[-54,-55.5,1.85,2],[-29.91,-56.76,1.574,0],[-14.09,-55.8,1.352,2],
     [-11.24,-55.622,1.095,0],[6.84,-54.49,1.312,0],[27.44,-53.75,1.355,1],
     [30.127,-47.767,1.351,2],[39.97,-49.51,1.362,0],[33.05,-36.474,.992,2],
     [48.619,-37.65,1.357,12],[42.196,-38.94,1.076,2],[39.93,-27.28,1.147,0],
     [28,-26.45,1.737,0],[25.628,-37.469,1.034,2],[27.872,-12.85,1.053,2],[37.01,11.23,1.855,0],
     [37,22,1.47,2],[46,6,1.76,0],[9.85,-31.127,.938,2],[-9.85,-31.127,1.265,2],
     [-17,-30.346,1.173,0],[16.64,-30.3,1.211,0],[-9.61,-10.873,.97,2],[9.61,-10.873,1.056,0]
 ])tree(x,z,r,i);
 for(let j=0;j<42;j++){
   const z=-68+j*2.58,x=(j%2?1:-1)*(52.981+rnd()*3.222)+(j%2&&z<-51?3:0);
   const w=1.713+rnd()*2.64,h=1.685+rnd()*5.462;
   rock(x,z,w,h,j%2&&j<=9?[w*1.12,w*.71,h*.72]:null);
   if(j%5===0)tree(x,z,1.63+rnd(),0);
 }
 // The entire north ridge behind the Observatory belongs to this bed.
 for(let j=0;j<29;j++){
   const z=-67-rnd()*1.266,w=2.45+rnd()*1.378,h=3.5+rnd()*6.661;
   rock(-50.482+j*3.569,z,w,h,j>=14?[w*1.12,w*.69,h*.72]:null);
 }
 for(const [x,z,w,h,bed]of [
  [-34.8,-38.7,1.316,1.9],[-38.51,-40.7,2.249,2.88],[-44,-29.28,2.59,4.66],[-34.62,-16.35,1.492,2.038],
  [-49.574,-43.646,3.212,3.024],[-51.73,-47.52,2.956,4.823],[-41,-56.05,2.89,3.757],[-34.126,-54.48,2.18,3.46],
  [-14.11,-57.89,2.762,2.523],[-18.56,-58.576,1.64,2.799],[8.7,-58.07,1.167,2.93,[0.96,0.73,2.32]],[14.547,-53.448,1.466,2.123,[1.19,0.89,1.69]],
  [25.12,-54.551,.933,1.361,[0.79,0.62,1.16]],[26.82,-62.5,2.335,3.793,[1.81,1.38,2.58]],[28.38,-64.2,2.541,2.817,[1.94,1.48,2.46]],[26.16,-41.65,.791,1.466,[0.77,0.52,1.29]],
  [44.23,-44.346,1.377,1.243,[1.25,0.82,1.17]],[40,-30.364,1.24,2.442],[36,-26.785,1.593,1.341],[20.056,-24.798,.842,1.608],
  [37.55,18,1.332,1.751],[-36.477,30.9,1.04,1.306],[-44.02,22.028,1.239,1.659],[-6.061,29.917,.612,1.075]
 ])rock(x,z,w,h,bed);
 function border(x,z,a,b,n,i,r){
    for(let j=0;j<n;j++){
       let t=(j+rnd()*.357)/n;
       fan(x+(a-x)*t+rnd()*.327,z+(b-z)*t+rnd()*.327,i[j%i.length],r*(.686+rnd()*.563),0,j%2?3:2);
    }
 }
 // Alliums, daisies, hardy bamboo, peonies and short tea hedges.
 for(const d of side){
   border(3.834*d,29.671,13.874*d,29.815,13,[4,9,6,4,7],1.177);
   border(2.87*d,37.969,18.8*d,38.991,20,[6,4,7],.968);
   border(2.27*d,34.74,2.47*d,31.483,6,[6,4],.593);
   border(3.43*d,27.741,12.48*d,27.811,16,[4,9],.771);
   border(5.48*d,10.941,9.35*d,10.588,6,[6,4,6],.451);
   border(6.78*d,-14.83,6.872*d,-24.97,13,[4,9,7,5],.911);
   border(6.93*d,-30.995,17*d,-30.906,17,[4,6,9,5],.895);
   border(10.238*d,-18.25,10.18*d,-26.625,8,[6,9],.93);
   border(14.955*d,-10.756,14.91*d,-2.638,11,[4,6,9],.818);
   border(14.842*d,2.82,14.875*d,10.906,12,[7,9,4],.936);
   for(const z of [-5.856,5.832])fan(9.174*d,z,6,.791);
   for(const z of [-10.88,10.88])fan(9.115*d,z,4,1.027);
   for(const j of [-1,1])fan(14.271*d,1.74*j,4,.863);
 }
 for(const [x,z,a,b,n,i,r]of [
  [-38.251,18.491,-32.63,18.491,7,[6,5],.764],[-22.49,18.115,-18.329,16.912,6,[4,4,5],.88],
  [-37.475,26.441,-29.376,27.035,11,[7,8],.826],[-25.378,27.695,-22.729,27.468,6,[8],.723],
  [-42.509,22.577,-38.821,22.706,5,[4,9],1.727],[-47.451,15.856,-42.352,15.577,7,[5,7],1.491],
  [-39.821,-26.137,-43.435,-33.651,9,[6,9],1.141],[-38.76,-42.387,-34.428,-47.385,9,[5,6],1.023],
  [-45.75,-50.117,-50.39,-49.969,8,[6,9],.922],[-48.91,-54.788,-52.313,-54.79,5,[5,9],1.233],
  [-27.39,-53.764,-25.848,-53.485,4,[6,4],.924],[-21.236,-53.801,-19.773,-54.539,4,[6,5,9],1.22],
  [-2.631,-50.225,8.663,-50.25,14,[5,9,6,7],1.112],[8.51,-53.482,14.636,-53.971,7,[4,9],1.353],
  [22.016,-53.864,25.011,-53.713,4,[4,5,9],.832],[22.528,-51.717,25.192,-46.29,9,[6,9],1.436],
  [25.97,-35.418,26.46,-27.994,11,[4,9,5],1.512],[31.296,-45.37,32.835,-45.162,4,[6,4],.876],
  [37.452,-45.273,43.413,-44.985,7,[5,4,7],1.16],[30.742,-28.739,35.626,-28.758,6,[6,4,7],1.243],
  [49.277,-40.976,49.256,-34.21,9,[4,9],1.345],[35.449,-24.146,41.33,-24.254,8,[5,9],1.622],
  [21.307,16.132,21.232,19.231,5,[5,9],.971],[21.451,22.93,21.458,26.147,5,[4,7,6],.963]
 ])border(x,z,a,b,n,i,r);
 for(const [x,z]of [[-20.834,-44.619],[-26.45,-31.768],[-26.53,-44.487],[-20.89,-32.187],[-39.349,-36.963],[-38.619,-47.714],[-46.366,-52.836],[23.558,-39.676],[32.757,-42.698],[24.844,-50.595],[29.311,-36.183],[37.411,-41.074],[45.877,-40.879],[11.8,-51.05],[-8.522,-52.687],[9.769,-27],[5.194,-27.776],[2.496,32.679],[-2.499,32.677]]){
   lamp(k,x,z,.923);k.glow(x,1.197,z,.787);
 }
 // Append after the seeded plantings so the rest of the school does not change.
 // Sight through the outer lamps to the bronze axis at (19,18.06,-63).
 // The spine leans south and the high cedars north. The opposing crowns
 // frame a narrow glimpse here, then clear the roof on the upper traverse.
 // Root positions, the collision footprints and the seeded order stay fixed.
 for(const [x,z,size,type,lean,spread] of [
    [32.5,-57.68,1.80,0,.26,.46], [36.72,-57.51,1.38,1,.93,.74],
    [39.65,-57.65,1.75,0,1.67,.52], [43.9,-57.54,1.44,2,1.875,.52],
    [33.1,-62.96,2.57,0,-2.14,.57], [35.65,-63.27,2.36,0,-2.17,.65]
 ])tree(x,z,size,type,lean,spread);
}

// Familiar things on the walk. They lead only to publicly published tales.
// Each companion is a tiny polychrome timber sculpture, visible from all sides.
export function visitors(T,k,hit){
 const {pole,ball,box,geo,spray,shadow,sign}=k,{arch}=carving(T,k);
 const spheres=[new T.SphereGeometry(1,8,5),new T.SphereGeometry(1,13,9)];
 function form(x,y,z,w,h,d,col,lean=0,big=0,yaw=0){
    geo(spheres[big],col,x,y,z,w,h,d,yaw,lean);
 }
 const fur=0xfff1d7,cream=0xf8ddb1,ear=0x773518,whisker=0x37201e,orange=0xe58837,lily=0xffaaa1;
 {
   // Biscuit rests on his haunches with one heavy brown ear and a brass tag.
   const x=-2.88,z=-13.252;
   const f=(u,y,v,...a)=>form(x+u,y,z+v,...a);
   const v=(a,b,c)=>[x+a,b,z+c];
   shadow(x-.217,z,.991,.496,.75);
   arch([v(-.646,.255,0),v(-.99,.147,.011),v(-1.122,.105,.167),v(-1,.083,.354),v(-.76,.122,.431)],[.093,.124,.11,.083,.021],cream,7);
   f(-.33,.318,0,.69,.305,.322,cream,.088,1);
   f(-.448,.421,-.032,.512,.217,.31,0xad5629,0,1);
   f(-.787,.259,.105,.312,.231,.271,0xc57538,.052,1);
   f(-.57,.113,.327,.266,.109,.141,fur,-.07,1);
   f(.159,.484,.028,.369,.413,.332,fur,.21,1);
   f(.207,.581,.047,.329,.321,.342,cream,-.16,1);
   for(const d of side){
      f(.198+.125*d,.219,.176,.142,.231,.174,cream,.047*d,1);
      f(.276+.174*d,.116,.355,.152,.111,.229,fur,.083*d,1);
      for(let i=-1;i<=1;i++)f(.289+.168*d+i*.07,.075,.534,.044,.051,.051,cream);
   }
   f(.187,.717,.065,.351,.102,.331,0x143d3b,.121,1);
   f(.187,.677,.069,.361,.034,.331,brass,.107,1);
   f(.226,.627,.382,.066,.073,.015,gold,0,1);
   f(.233,.631,.399,.023,.024,.009,0xffe5a8);
   f(.229,.915,.104,.364,.349,.324,fur,-.108,1);
   for(const d of side){
      f(.237+.321*d,.894,.073,.114,.237,.198,d===-1?ear:cream,.276*d,1);
      f(.231+.31*d,1.047,.113,.112,.107,.139,d===-1?ear:cream,-.448*d,1);
      f(.224+.146*d,.984,.359,.107,.113,.061,d===-1?0xb97348:0xe1b47d,.216*d,1);
      f(.238+d*.134,.968,.413,.044,.043,.028,whisker,0,1);
      f(.22+d*.134,.978,.441,.009,.011,.008,fur);
   }
   f(.244,.837,.387,.168,.123,.137,0x533122,0,1);
   f(.249,.747,.465,.071,.074,.029,0xd87c71,.1,1);
   for(const d of side)f(.25+d*.102,.856,.424,.123,.115,.127,fur,.184*d,1);
   f(.25,.909,.517,.098,.059,.067,0x241c19,0,1);
   f(.227,.935,.563,.033,.016,.009,0x856456);
   hit(x-.244,.626,z+.1,1.923,1.254,.928,0,{folio:'biscuit'});
 }
 {
   // Isaac on an old tea box. The tail curls back around the corner.
   const x=2.724,z=-13.345;
   const f=(u,y,v,...a)=>form(x+u,y,z+v,...a);
   const v=(a,b,c)=>[x+a,b,z+c];
   shadow(x,z,.821,.612,.61);
   box(x,.18,z,1.016,.343,.536,beam);
   for(const u of [-.443,0,.443]){
      box(x+u,.183,z+.273,.036,.323,.035,dark);
      for(const y of [.071,.265])ball(x+u,y,z+.296,.018,.017,.014,brass);
   }
   for(const y of [.051,.304])box(x,y,z,1.041,.058,.579,dark);
   box(x,.369,z,1.063,.072,.601,0xc7703a);
   sign(x,.177,z+.299,.315,.147,0,'茶');
   arch([v(.238,.532,0),v(.406,.469,.033),v(.523,.405,.15),v(.573,.239,.203),v(.62,.193,.329),v(.734,.21,.314),v(.766,.296,.241)],[.034,.052,.046,.041,.038,.031,.016],orange,9);
   f(.115,.606,.015,.23,.219,.178,orange,.16,1);
   f(-.035,.684,.036,.177,.283,.146,orange,.265,1);
   f(-.102,.692,.116,.127,.228,.089,cream,.114,1);
   for(const d of side){
     f(-.065+.074*d,.558,.149,.051,.156,.058,orange,.16*d,1);
     f(-.078+.079*d,.446,.191,.065,.048,.082,fur,0,1);
     geo(new T.ConeGeometry(.103,.241,5),orange,x-.121+d*.13,1.084,z+.024,1,1,1,0,-.265*d);
     geo(new T.ConeGeometry(.057,.145,5),lily,x-.123+d*.143,1.116,z+.069,1,1,1,0,-.291*d);
   }
   f(-.115,.957,.045,.214,.171,.169,orange,.008,1);
   for(const d of side){
     f(-.123+d*.088,.986,.189,.044,.034,.024,0x5c4a26,.164*d);
     f(-.123+d*.087,.987,.206,.033,.026,.014,0xbacf61,.182*d);
     f(-.125+d*.085,.982,.219,.012,.027,.008,whisker,.13*d);
     f(-.121+d*.079,.993,.227,.006,.008,.004,fur);
     f(-.122+d*.052,.917,.178,.072,.05,.052,cream,0,1);
     for(const j of [-1,0,1])arch([v(-.124+d*.096,.931+.016*j,.212),v(-.127+d*.17,.93+.019*j,.249),v(-.132+d*.241,.92+.027*j,.265)],[.0028,.0013,.0006],fur,3);
   }
   f(-.12,.937,.233,.025,.018,.012,0x6a3122);
   for(const i of [-1,0,1]){
      f(-.115+i*.063,1.079,.146,.018,.061,.015,0x82401e,-.218*i,1);
      f(.175+i*.059,.701,.153,.016,.073,.012,0xba5526,.272,1);
   }
   hit(x+.04,.642,z,.991,1.285,.666,0,{folio:'isaac'});
 }
 // A bag, an abandoned cap, and the Latecomer's kettle.
 {
   const x=-9.835,z=-2.788;
   form(x,.653,z,.196,.219,.346,0x574185,-.149,1);
   box(x+.111,.662,z,.161,.207,.56,0x7658a9);
   for(const n of side)box(x+.203,.655,z+.175*n,.021,.22,.029,0x3b2c45);
   arch([[x,.82,z-.141],[x,.96,z-.099],[x,.977,z+.086],[x,.806,z+.139]],[.021],0x4b3555);
   form(x,.516,z+.548,.125,.105,.139,0x35465c,.02,1);form(x-.128,.477,z+.54,.109,.023,.088,0xa0472e);
   hit(x,.706,z+.167,.611,.587,1.377,0,{folio:'courtyard'});
   hit(1.87,.164,3.46,.413,.342,.413,0,{folio:'courtyard'});
 }
 {
    const x=6.241,z=30.499;
    form(x,.665,z,.194,.173,.158,0x51656b,0,1);
    for(const y of [.494,.786])pole(x,y,z,.117,.047,brass,12);
    arch([[x-.114,.754,z],[x-.132,.951,z],[x-.052,1.045,z],[x+.06,1.04,z],[x+.133,.944,z],[x+.111,.755,z]],[.018],dark);
    arch([[x+.102,.642,z],[x+.209,.632,z],[x+.242,.776,z],[x+.312,.793,z]],[.061,.043,.028,.036],0x53696a);
    pole(x+.619,.519,z,.071,.103,marble,12);
    for(const i of [0,1,2])box(7.514,.482+i*.052,z,.397,.049,.291,i===1?teal:cream,.178*i);
    hit(6.366,.775,z,.845,.531,.427,0,{folio:'bench'});
    hit(7.514,.592,z+.055,.513,.314,.42,0,{folio:'bench'});
 }
 hit(-8.455,2.68,36.87,.822,1.035,.22,1.002,{folio:'bus'});
 hit(2,1.827,-56,.654,3.581,.688,0,{folio:'ginkgo'});
 details(T,k,arch,form,hit);
}
function details(T,k,arch,form,hit){
 const {pole,ball,box,geo,spray,shadow,sign}=k;
 // Two star lanterns under the shelter. Alternating silk facets catch the
 // light from opposite directions. The western side is the reading walk.
 function star(x,y,z,a,r){
    const at=(u,v,w)=>[x+u*cos(a)+w*sin(a),y+v,z+w*cos(a)-u*sin(a)];
    function corner(i){return at(r*(i%2?.43:1)*sin(i*tau/10),r*(i%2?.43:1)*cos(i*tau/10),0)}
    for(const side of [-1,1]){
       const faces=[[],[]];
       for(let i=0;i<10;i++)faces[i%2].push(...at(0,0,.084*side),...corner(i+1),...corner(i));
       for(const [i,v] of faces.entries()){
          const g=new T.BufferGeometry();
          g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();geo(g,i?0xffef9b:0xec8b26);
       }
    }
    pole(x,y+.4,z,.013,.636,brass,4);
    k.glow(x,y,z,.431);hit(x,y,z,r*2.05,r*2.05,.18,a,{folio:'bridge'});
 }
 star(-25.063,2.267,-37.1,.39,.321);star(-22.94,2.219,-39.8,-.567,.31);
 // A parasol for the Library terrace and the Waiting Room's oil-paper tags.
 const deck=(x,z,angle,hue,link)=>{
   const place=(u,v,w)=>[x+u*cos(angle)+w*sin(angle),v,z+w*cos(angle)-u*sin(angle)];
   for(let i=-4;i<=4;i++)box(...place(i*.314,.009,0),.308,.029,3.43,i%2?0x97542e:0x824827,angle);
   for(const dx of side){
      box(...place(dx*1.387,.219,0),.15,.435,3.51,dark,angle);
      for(let j=-2;j<=2;j++)pole(...place(dx*1.382,.513,j*.794),.073,1.032,beam);
      box(...place(dx*1.387,.91,0),.124,.112,3.46,beam,angle);
   }
   pole(x,1.41,z,.047,2.81,brass,10);
   for(let j=0;j<12;j++){
      const a=j*tau/12,b=(j+1)*tau/12,pts=[];
      const p=(f,u)=>place(sin(u)*1.51*f,2.71+.503*(1-f)+.092*(1-f)*(1-f),cos(u)*1.51*f);
      for(const [s,t] of [[0,.39],[.39,.897],[.897,1]])pts.push(...p(s,a),...p(s,b),...p(t,b),...p(s,a),...p(t,b),...p(t,a));
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
      g.computeVertexNormals();geo(g,j%2?hue:0xf1cd96);
      arch([p(0,a),p(.484,a),p(1.025,a)],[.026,.022,.018],0x985b2a,4);
      if(j%2===0)arch([p(1,a),place(1.505*sin(a),2.534,1.505*cos(a))],[.012,.031],0xbd4326,4);
   }
   pole(x,3.36,z,.065,.263,brass);
   pole(x,.746,z,.684,.102,0xa3592d,22);pole(x,.356,z,.134,.762,plum,12);
   pole(x,.703,z,.695,.03,brass,22);
   for(const n of side){
     pole(...place(n*.763,.257,n*.409),.203,.482,plum);
     pole(...place(n*.763,.489,n*.409),.295,.086,teal,12);
   }
   for(let i=0;i<3;i++)box(...place(.333,.818+i*.053,.147),.346,.049,.22,i===1?0x885039:0x284a51,angle+i*.077);
   for(let i=0;i<2;i++)pole(...place(-.224,.864,-.271+i*.515),.061,.126,0x9ec6ad,12);
   hit(x,.726,z,1.746,1.321,1.742,angle,{folio:link});shadow(x,z,1.618,1.723,.47);
 };
 deck(-13.909,6.186,0,0xe69447,'mapmaker');
 // The Lecture Hall has a reading stand and a motif of five open fans.
 for(const n of side){
    const x=15.439,z=6.701*n;
    box(x,.461,z,.693,.896,3.798,dark);
    box(x,.901,z,.778,.099,3.89,beam);
    for(const j of [-1,0,1]){
      const y=z+j*1.183;
      box(x-.389,.401,y,.028,.512,1.006,teal);
      box(x-.406,.399,y,.012,.402,.92,0xc99861);
      for(let i=0;i<3;i++)box(x-.102,.988+i*.062,y,.303,.059,.458,[plum,teal,marble][i],i*.143);
      if(n>0){
        pole(x+.081,1.537,y,.046,1.34,plum);
        for(let i=-3;i<=3;i++){
           const a=i*.284;
           box(x+.077,1.687+.348*cos(a),y+.346*sin(a),.137,.7,.129,i%2?0xde8c3b:0xf2cc88,half,a);
        }
      }else {
        box(x+.116,1.583,y,.073,1.387,.96,dark);
        sign(x+.053,1.601,y,.854,.272,-half,['Lecture','Gallery','Dining Hall'][j+1]);
        for(const dx of side)box(x+.052,1.6+dx*.413,y,.035,.242,.751,0xdbc499);
      }
    }
    hit(x,1.17,z,.91,2.35,3.91,0,{shelf:n>0?'essays':'quad'});
 }
 // At the Laboratory, colored flasks sit on both sides of the door.
 for(const n of side){
    const x=21.388,z=21+n*3.976;
    box(x,.856,z,.729,.103,2.54,0x89522e);
    for(const d of side)for(const t of side)box(x+d*.249,.452,z+t*1.035,.094,.81,.117,plum);
    for(let j=-2;j<=2;j++){
       const x0=x+.066*sin(j),z0=z+.427*j,h=.156+.117*sin(j+.42)**2,colour=[0x237d72,0xba5338,0x8256a3,0x357497,0xcb9130][j+2];
       pole(x0,.948,z0,.132,.084,brass);
       form(x0,1.044,z0,.139,h,.139,colour,0,1);
       pole(x0,1.151+h*.544,z0,.061,h+.153,0x6cabaf,10);
       pole(x0,1.219+h,z0,.087,.043,gold,10);
    }
    hit(x,1,z,.911,1.414,2.594,0,{folio:n===1?'lens':'prism'});
 }
 hit(17,.29,21,2.252,.542,2.252,0,{folio:'yard'});
 // A second, quiet pair of notices indicate the closed stacks. No portal
 // tag, latch, live service or member data is attached to either notice.
 for(const n of side){
    const x=-24+n*3.92,z=-54.311;
    pole(x,.69,z,.051,1.358,beam);
    sign(x,1.223,z+.07,1.199,.32,0,n<0?'Sealed Reading Room':'Root Cellar');
    box(x,1.227,z,1.284,.393,.121,dark);
    hit(x,1.227,z,1.343,.448,.15,0,{folio:'closed'});
 }
 for(const n of side){
    const x=n*4.865,z=-13.358;
    pole(x,.233,z,.36,.466,teal,10);pole(x,.471,z,.424,.083,brass,10);
    for(let i=0;i<4;i++)spray(x,1.026,z,1.207,1.268,4,i*.921,-.269,.128*i,1.069);
    shadow(x,z,.57,.468,.56);
 }
 // Bamboo racks beside the arrival desk hold unresolved questions.
 for(let i=0;i<6;i++){
    const z=18.298+i*.69;
    pole(2.93,2.431,z,.012,.487,brass,4);
    box(2.933,2.131,z,.042,.482,.236,0xce9958);
    box(2.898,2.129,z,.016,.423,.197,marble);
    for(const t of [-1,0,1])box(2.88,2.179+t*.052,z,.018,.028,t===0?.09:.137,teal);
    ball(2.89,1.897,z,.028,.037,.029,plum);
 }
 hit(2.964,1.65,20,.267,2.28,4.22,0,{folio:'waiting'});
 // An address for the city marker only. The route board remains blank.
 const b=-11.131;
 box(b,.033,36.61,6.26,.058,2.726,stone);
 box(b,.062,37.827,6.31,.02,.164,0xf4d667);
 for(let i=0;i<9;i++)box(b+i*.731-2.93,.076,37.662,.342,.028,.048,glaze);
 for(const d of side){
    const x=d*4.376,z=29.485;
    box(x,1.097,z-.209,.483,1.39,.164,dark);
    box(x,1.097,z-.119,.391,1.314,.05,brass);
    for(let i=0;i<3;i++)box(x,1.423-i*.284,z-.081,.239,.178,.042,0x942a1a);
 }
 // Moonlight on the name of the little hill, and a lantern for the
 // enchanted direction post.
 const x=-1.75,z=14.55;
 pole(x,3.494,z,.186,.331,light,12);pole(x,3.297,z,.233,.074,brass,10);
 k.glow(x,3.393,z,1.337);
 for(const t of side){
   form(x+t*.127,3.975,z,.134,.073,.037,gold,t*.681,1);
   form(x+t*.073,3.89,z,.074,.069,.029,light,-.155*t,1);
 }
}


