import {hangingAt} from './album.js';
// Components are built in a local front-facing frame. Wall normals point
// toward the room. The same frame is used for the thresholds and ray targets.
import {MAT as M,ink,smoke,walnut,cedar,amber,oak,gold,bronze,red,tea,jade,lapis,rice,cream,clay,rock,PI,TAU,half} from './joinery.js';
const s=[-1,1];
export function workshop(k){
 const {b,at,plane,orb,cyl,lathe,ring,beam,block,seat,hit,exhibit,art,tag,light,weight,pick,rand}=k;
 let paintingOrdinal=0;
 const W=k.width/2,D=k.depth/2,H=k.height;
 const trim=k.trim||tea,rust=k.rust||cedar;
 // Tapered half arches suggested by a split willow bough. The branching
 // struts actually land on the beam, cradling each painted bracket.
 function curve(a,c,d,e,w,col,m=M.wood,steps=9,tip=.55){
   let prev=a;
   for(let i=1;i<=steps;i++){
     const t=i/steps,u=1-t;
     const next=a.map((v,j)=>u*u*u*v+3*u*u*t*c[j]+3*u*t*t*d[j]+t*t*t*e[j]);
     const q=w*(1+(tip-1)*t);
     beam(prev,next.map((v,j)=>v+(v-prev[j])*.026),q,col,m,q*.88);prev=next;
   }
 }
 function leaf(x,y,z,h,w,col,tilt=0,yaw=0,rx=0,mode=M.lacquer){
   at(x,y,z,yaw,()=>{
      const v=[0,-h*.38,w*.63,-h*.26,w,-h*.06,w*.75,h*.11,w*.41,h*.265,0,h*.62];
      at(0,0,0,0,()=>lathe(0,0,0,v,col,mode,6),0,0);
   },tilt,rx);
 }
 function plume(x,y,z,a,color=jade,scale=1){
   at(x,y,z,a,()=>{
     for(let i=-2;i<=2;i++){
       const t=i*.48;
       const h=(.29-.043*Math.abs(i))*scale;
       const u=Math.sin(t)*h*.4,v=Math.cos(t)*h*.4;
       orb(u,v,0,.051*scale,h*.56,.018*scale,color,M.lacquer,8,0,-t);
       beam([0,0,.016],[u*1.8,v*1.8,.016],.008*scale,gold,M.brass);
     }
     orb(0,0,.014,.043*scale,.05*scale,.042*scale,gold,M.brass);
   })
 }
 function column(x,z,h=H,r=.17,span=1.5,guard=true){
  at(x,0,z,0,()=>{
    if(guard)block(0,0,r*2.36,r*2.36,h);
    cyl(0,h*.5,0,r,h,rust,M.wood,12);
    lathe(0,0,0,[0,.01,r*1.62,.01,r*1.62,.11,r*1.43,.16,r*1.24,.23,r*1.32,.3,r*1.18,.33,0,.33],rock,M.stone,12);
    for(const [y,rad,d,c,m] of [[.365,1.16,.10,smoke,1],[.445,1.1,.026,bronze,3],[.68,1.035,.015,gold,3],[h-.95,1.08,.03,gold,3],[h-.65,1.14,.14,trim,12],[h-.75,1.21,.04,gold,3],[h-.46,1.34,.15,smoke,1]]){
      cyl(0,y,0,r*rad,d,c,m,12)
    }
    for(const side of s){
     for(const a of [0,half]){
      at(0,0,0,a,()=>{
        const u=span*side;
        curve([0,h-1.85,0],[u*.21,h-.58,0],[u*.48,h-.28,0],[u,h-.16,0],r*.96,rust,M.wood,9,.66);
        curve([0,h-1.51,.015],[u*.42,h-.39,.015],[u*.41,h-.96,.015],[u*.79,h-.23,.015],r*.38,trim,M.lacquer,8,.42);
        curve([0,h-1.81,r*.43],[u*.21,h-.54,r*.43],[u*.48,h-.27,r*.37],[u,h-.13,r*.32],.021,gold,M.brass,9,.64);
        for(let j=0;j<3;j++)b(side*(.17+.113*j),h-.56+j*.14,0,.38+j*.14,.119,.285,j===1?trim:smoke);
        plume(0,h-1.12,r+.012,0,trim,.96);
      });
     }
    }
  })
 }
 function lantern(x,y,z,r=.28,pendant=true,power=1.18,c=0xffc170){
   at(x,y,z,0,()=>{
     const h=r*1.64;
     if(pendant&&H-y-h*.57>0)b(0,(H-y+h*.56)*.5,0,.024,H-y-h*.56,.024,bronze,M.brass);
     lathe(0,0,0,[0,-.5*h,.68*r,-.5*h,.95*r,-.32*h,r,.035*h,.935*r,.35*h,.65*r,.5*h,0,.5*h],c,M.lamp,12);
     for(const t of s){
       cyl(0,h*t*.515,0,.81*r,.086,smoke,M.wood,8);
       cyl(0,h*t*.585,0,.79*r,.021,gold,M.brass,8);
       ring(0,h*t*.327,0,.941*r,.012,bronze,M.brass,half,0,TAU,12);
     }
     // The ribs track the facet profile so they don't disappear into the paper.
     for(let i=0;i<6;i++)at(0,0,0,i*PI/3,()=>{
       const d=r+.008,up=[[0,-h*.5,d*.69],[0,-h*.32,d*.96],[0,h*.035,d],[0,h*.35,d*.945],[0,h*.5,.68*d]];
       for(let j=1;j<up.length;j++)beam(up[j-1],up[j],Math.min(.026,r*.098),smoke);
     });
     if(pendant){
       cyl(0,-h*.71,0,.037,h*.25,bronze,M.brass,7);
       orb(0,-h*.82,0,.042,.067,.042,jade,M.jade);
       cyl(0,-h*.997,0,.039,h*.26,red,M.cloth,8,0,0,.5);
     }
     if(power)light(0,-r*.19,0,power,.86*r,c===0x88efdb?[.33,.84,.9]:[1,.55,.21]);
     k.decor.push({type:'aureole',pos:k.here(0,0,0),r:r*3.92,c});
   })
 }
 function door(u,w,key,name,caption,high=2.91){
   const h=high;
   b(u,h*.5,-.028,w,h,.08,ink);
   for(const t of s){
     b(u+t*w*.25,h*.5,.04,w*.485,h,.086,trim,M.lacquer);
     for(const x of [0,.43*t])b(u+x*w,h*.5,.108,.067,h,.053,walnut);
     for(const a of [.12,.77,2.34,h-.1])b(u+t*w*.25,a,.119,w*.466,.065,.065,oak);
     for(let j=0;j<4;j++)b(u+t*w*(j+1)/10,h*.493,.123,.026,1.57,.032,bronze,M.brass);
     ring(u+w*t*.079,1.15,.20,.102,.016,gold,M.brass,0,0,TAU,16);
     cyl(u+w*t*.079,1.26,.175,.052,.096,bronze,M.brass,8,half);
     b(u+t*(w/2+.073),h/2+.06,.074,.165,h+.12,.284,smoke);
     for(const v of [.17,h-.25])b(u+t*(w/2+.073),v,.08,.185,.039,.308,gold,M.brass);
     curve([u+t*w*.465,h-.73,.22],[u+t*w*.41,h-.36,.22],[u+t*w*.35,h-.45,.22],[u+t*w*.12,h-.12,.22],.082,amber);
   }
   b(u,h+.073,.12,w+.73,.18,.355,walnut);
   b(u,h+.16,.125,w+.79,.03,.383,gold,M.brass);
   const plaque=Math.min(1.51,w*.557);
   b(u,h-.393,.195,plaque+.08,.391,.097,walnut);
   b(u,h-.392,.248,plaque+.04,.359,.027,bronze,M.brass);
   tag(u,h-.393,.269,plaque,.344,name,caption,'#1e312f');
   hit(u,h*.5,.166,w+.22,h+.36,.387,{to:key});
   const [px,,pz]=k.here(u,0,0);
   k.portals.push({to:key,name,x:px,z:pz,w,turn:(Math.round(k.yaw()/half)+4)%4});
 }
 // Back, east, entrance, west. The local X coordinate runs along the wall.
 function wall(side,fn){
   const a=[0,-half,PI,half][side];
   at([0,W,0,-W][side],0,[-D,0,D,0][side],a,()=>fn(side%2?D:W))
 }
 function lattice(x,w,h,y,slim=false){
   const count=Math.max(3,Math.round(w/.32));
   for(let j=1;j<count;j++)b(x-w/2+j*w/count,y,.026,slim?.022:.035,h,.057,rust);
   for(const t of s){
     b(x,y+t*(h/2-.24),.05,w,.045,.067,rust);
     for(let j=0;j<count;j+=2){
       const u=x-w/2+(j+.52)*w/count;
       b(u,y+t*(h/2-.12),.041,.142,.142,.042,trim,M.lacquer,0,PI/4);
       b(u,y+t*(h/2-.12),.066,.073,.073,.025,bronze,M.brass,0,PI/4);
     }
   }
 }
 function walls(doors={},windows=[1,3],opt={}){
   const dado=opt.dado||.59,plaster=opt.plaster||0xeed7b7;
   const floor=opt.floor||M.slate;
   plane(0,.001,0,W*2+.02,D*2+.02,opt.floorColor||0xa48a6d,floor,0,-half);
   hit(0,-.025,0,W*2,.048,D*2,{floor:true});
   for(let i=0;i<4;i++)wall(i,r=>{
     const gl=windows.includes(i);
     const h=Math.max(1.8,Math.min(H-1.15,3.12)),y=dado+h*.5;
     const count=Math.max(2,Math.round(2*r/2.56)),span=2*r/count;
     if(!gl)b(0,H/2,-.119,2*r,H,.205,plaster,M.plaster);
     else{
       b(0,(H+dado+h)/2,-.092,r*2,Math.max(.09,H-dado-h),.22,plaster,M.plaster);
       for(let j=0;j<count;j++){
         const x=-r+(j+.5)*span;
         const open=!opt.frost||j%2;
         if(open){
           plane(x,y,-.09,span+.01,h+.12,0xffffff,opt.night?M.night:M.garden);
         }else plane(x,y,-.09,span+.01,h+.12,0xe6d8ae,M.shoji);
         lattice(x,span,h,y);
         if(j%2===0)light(x,2.05,.29,opt.night?.56:1.66,1.05,opt.night?[.38,.49,1]:[.64,.85,1.11]);
       }
       b(0,dado+h,.067,2*r,.16,.24,walnut);
     }
     b(0,dado*.5,0,r*2,dado,.18,walnut);
     for(let j=0;j<=count;j++){
       const x=-r+j*span;
       b(x,H*.5,.096,.151,H,.22,smoke);
       b(x,dado*.5,.156,.214,dado,.168,ink);
       if(j<count)b(x+span*.5,dado*.48,.097,span-.25,dado*.60,.07,amber);
       b(x,dado+.04,.144,.187,.039,.227,gold,M.brass);
     }
     for(const [v,h0,d,col] of [[.09,.16,.31,smoke],[dado,.122,.321,rust],[H-.56,.21,.28,trim],[H-.37,.083,.33,bronze],[H-.15,.21,.39,walnut]])b(0,v,.043,r*2,h0,d,col);
     for(const a of doors[i]||[])at(0,0,.224,0,()=>door(...a));
     hit(0,H*.5,-.162,2*r,H,.31,{wall:true});
   })
   const pitch=opt.pitch??.185;
   const roofLength=W/Math.cos(pitch),ch=H+Math.tan(pitch)*W;
   for(const t of s){
     b(t*W*.5,(H+ch)*.5,0,roofLength+.06,.15,D*2+.26,opt.roof||0xbf9162,M.wood,0,-pitch*t);
     for(let j=1;j<=5;j++)b(t*W*j*.177,ch-j*.177*(ch-H)-.11,0,.135,.132,2*D+.15,smoke);
     for(let j=0;j<10;j++){
       const span=2*W*(1-(j+.3)/10);
       b(0,H+(ch-H)*(j+.5)*.1,D*t,span,(ch-H)*.1+.023,.16,walnut);
     }
   }
   const bays=Math.max(3,Math.round(D*.68));
   for(let i=0;i<=bays;i++){
     const z=(2*i/bays-1)*(D-.172);
     for(const t of s){
       b(W*.5*t,(H+ch)*.5-.245,z,roofLength,.204,.223,smoke,M.wood,0,-pitch*t);
       b(W*.5*t,(H+ch)*.5-.356,z,roofLength-.11,.019,.147,trim,M.lacquer,0,-pitch*t);
       b(W*.5*t,(H+ch)*.5-.367,z,roofLength-.12,.009,.035,bronze,M.brass,0,-pitch*t);
       const r=W-.21;
       curve([t*r,H-1.38,z],[t*(r-.34),H-.24,z],[t*(r-1.12),H-.69,z],[t*(r-1.96),H-.18,z],.17,rust);
       for(let j=0;j<3;j++)b(t*(r-.13*j),H-.67+.137*j,z,.4+.19*j,.137,.31,j===1?trim:smoke);
     }
   }
   b(0,ch-.15,0,.41,.51,2*D,smoke);
   b(0,ch-.419,0,.16,.038,2*D,bronze,M.brass);
 }
 function moon(x,y,z,r,night=false){
   at(x,y,z,0,()=>{
     // A round garden opening made from real glass segments behind the rim.
     cyl(0,0,0,r,.054,0xffffff,night?M.night:M.garden,80,half);
     ring(0,0,.05,r,.121,smoke,M.wood,0,0,TAU,60);
     ring(0,0,.149,r-.055,.026,gold,M.brass,0,0,TAU,60);
     ring(0,0,.107,r+.13,.027,trim,M.lacquer,0,0,TAU,60);
     for(const t of s){
       for(const pos of [.64,.78,.88]) b(t*pos*r,0,.102,.043,r*Math.sqrt(1-pos*pos)*2,.057,rust);
       for(const pos of [.34,.47]) b(t*.738*r,pos*r,.099,r*.224,.048,.061,rust);
       b(0,t*.66*r,.11,1.53*r,.047,.06,smoke);
       curve([t*.88*r,-r*.45,.11],[t*.54*r,-r*.28,.11],[t*.26*r,-r*.92,.11],[0,-.98*r,.11],.056,trim);
       plume(t*.65*r,-.53*r,.166,0,jade,r*.59);
     }
     light(0,0,.38,night?.66:1.7,.85,night?[.37,.55,1]:[.4,.84,1.14]);
   })
 }
 function picture(x,y,z,w,h,id,folio){
  at(x,y,z,0,()=>{
    b(0,0,0,w+.26,h+.26,.088,smoke);
    b(0,0,.051,w+.17,h+.17,.03,0xf5dab0,M.paper);
    const work=hangingAt(k.id,paintingOrdinal++,id);
    art(0,0,.074,w,h,work.slot);
    for(const t of s){
      b(0,t*(h/2+.097),.065,w+.24,.026,.04,gold,M.brass);
      b(t*(w/2+.097),0,.065,.026,h+.19,.04,bronze,M.brass);
      for(const k of s)b(k*(w/2+.101),t*(h/2+.097),.091,.077,.077,.024,gold,M.brass,0,PI/4);
    }
    if(work.folio||folio)exhibit(0,0,.095,w,h,.082,work.folio||folio);
  })
 }
 function star(x,y,z,r=1,c=0xffe6a9){
    b(x,y+.44*r,z,.008,1.01*r,.008,gold,M.brass);
    for(let i=0;i<5;i++){
      const a=i*TAU/5;
      b(x+Math.sin(a)*.076*r,y+Math.cos(a)*.076*r,z,.122*r,.122*r,.047*r,c,M.lamp,0,-a+PI/4);
      beam([x,y,z+.022],[x+.17*r*Math.sin(a),y+.17*r*Math.cos(a),z+.022],.0073,bronze,M.brass);
    }
    orb(x,y,z+.034,.026*r,.026*r,.01,gold,M.brass);
 }
 return {walls,column,leaf,plume,moon,wall,door,lattice,picture,curve,lantern,star};
}
