import {cluster} from './leaves.js';
// Human-scale objects, including a thread-bound style of book, bamboo paper,
// repaired folding screens and low seating. All model origins rest on the surface.
import {MAT as M,ink,smoke,walnut,cedar,amber,oak,gold,bronze,red,tea,jade,lapis,rice,cream,clay,rock,PI,TAU,half} from './joinery.js';
const sides=[-1,1],dyes=[0x6f2c18,0x345172,0x3a6d64,0x3a3834,0xa04929,0x914333,0x79614a,0x313849,0xc3975c,0x4a6752],china=[0x25635e,0x558d98,0xf4dbb6,0x88a596,0x26415e,0xcc9868];
export function furnishings(k,c){
 const {b,at,plane,orb,cyl,lathe,ring,beam,block,seat,hit,exhibit,art,tag,light,weight,pick,rand}=k;
 const {leaf,curve,plume,lantern}=c;
 function chest(x,z,w,h=.78,d=.59,count=4,solid=true){
   if(solid)block(x,z,w,d,h);
   b(x,h*.50,z,w-.06,h-.10,d-.05,walnut);
   for(const y of [.112,h-.057])b(x,y,z,w,.082,d,smoke);
   b(x,h-.013,z,w+.05,.026,d+.06,amber);
   for(let i=0;i<count;i++){
     const u=x+((i+.5)/count-.5)*(w-.17),v=z+d*.5;
     b(u,h*.51,v,(w-.19)/count-.036,h-.28,.058,cedar);
     b(u,h*.5,v+.03,(w-.25)/count-.11,h-.351,.028,walnut);
     b(u,h*.53,v+.061,.099,.114,.027,bronze,M.brass,0,PI/4);
     ring(u,h*.49,v+.098,.047,.009,gold,M.brass,0,0,TAU,12);
   }
   for(const t of sides)b(x+t*(w/2-.128),.107,z,.12,.214,d-.19,smoke)
 }
 function volume(x,y,z,w=.37,d=.26,h=.055,col=lapis,angle=0){
   at(x,y,z,angle,()=>{
     b(0,h/2,0,w-.025,h-.008,d-.02,0xe6c38e,M.paper);
     for(const v of [.003,h-.003])b(0,v,0,w,.006,d,col,M.cloth);
     b(-w*.49,h/2,0,.014,h,d-.002,col,M.cloth);
     b(.22*w,h+.0015,0,.25*w,.003,.66*d,rice,M.paper);
     for(let i=0;i<4;i++)b(-w*.421,h+.002,(i-1.5)*d*.21,.032,.004,.005,cream,M.paper);
   })
 }
 function stack(x,y,z,n=4,w=.33){
   for(let i=0;i<n;i++)volume(x,y+.053*i,z,w,w*.74,.053,pick(dyes),rand()*.24-.12)
 }
 function open(x,y,z,angle=0,w=.55,key=null){
   at(x,y,z,angle,()=>{
     for(const t of sides){
       at(t*w*.246,.034,0,0,()=>{
         b(0,-.018,0,w*.521,.031,w*.672,0x243456,M.cloth);
         b(0,.006,0,w*.478,.029,w*.59,0xf6e1af,M.paper);
         b(-t*w*.21,.023,0,.004,.002,w*.554,clay);
         for(let j=0;j<7;j++){
           const len=w*(j===0?.19:.35+rand()*.14);
           b(t*(j-3)*w*.049,.0225,(len-w*.455)*.5,.007,.002,len,ink,M.plain);
         }
         b(t*w*.17,.023,.179*w,.039,.003,.039,red,M.lacquer);
       },t*.125);
     }
     b(0,.036,.175*w,.022,.008,w*.55,red,M.silk);
     if(key)exhibit(0,.06,0,w,.105,w*.72,key);
   })
 }
 function scroll(x,y,z,l=.52,turn=0){
   at(x,y+.054,z,turn,()=>{
      cyl(0,0,0,.05,l,0xf1d8a8,M.paper,12,0,half);
      cyl(0,0,0,.018,l+.106,walnut,M.wood,10,0,half);
      for(const t of sides)cyl(t*.15*l,0,0,.053,.029,t>0?clay:bronze,M.lacquer,10,0,half);
   });
 }
 function shelves(x,z,w,h=3.5,rows=6,mode='books',base=.64){
   at(x,0,z,0,()=>{
     const count=Math.max(1,Math.round(w/1.4)),d=.47;
     block(0,0,w,d,h);
     b(0,h/2,-d*.48,w,h,.084,ink);
     if(base>=.5)chest(0,0,w,base,d+.09,count*2,false);
     const rise=(h-base-.153)/rows;
     for(let i=0;i<=count;i++){
       const xx=(i/count-.5)*(w-.086);
       b(xx,h*.51,0,.091,h*.98,d+.074,walnut);
       b(xx,h*.56,d*.5+.043,.02,h*.811,.014,bronze,M.brass)
     }
     for(const [q,v,p] of [[.091,.089,tea],[.028,.039,gold],[0,.105,walnut]])b(0,h-q,0,w+.16-.72*q,v,d+.16,p,p===gold?M.brass:M.wood);
     for(let j=0;j<=rows;j++){
       const y=base+j*rise;
       b(0,y,0,w,.048,d,cedar);b(0,y-.013,d*.5,.97*w,.018,.025,oak);
       if(j===rows)break;
       weight(.58,()=>{
         for(let i=0;i<count;i++){
           const u=(w-.086)/count,xx=(i+.5-count/2)*u,Y=y+.024;
           if((i+j)%5===0&&rows>2){
             for(let l=0;l<3;l++){
               const X=xx+(l-1)*u*.27;
               if(l===1&&(j%2||mode==='game'))vase(X,Y,.02,.65*rise,pick(china),false);
               else for(let q=0;q<3;q++){
                 b(X,Y+.033+q*.07,0,u*.228,.066,.29,pick(dyes),M.cloth);
                 b(X,Y+.033+q*.07,.146,u*.184,.029,.004,rice,M.paper);
               }
             }continue;
           }
           if(mode==='game'||mode==='drawers'){
             const cases=mode==='game'?2:3;
             for(let l=0;l<cases;l++){
               const X=xx+(l-(cases-1)/2)*u*(.91/cases);
               const shade=mode==='game'?pick(dyes):amber;
               b(X,Y+rise*.41,.024,u*.86/cases,rise*.75,.34,shade,M.wood);
               b(X,Y+rise*.40,.203,.173,.07,.014,cream,M.paper);
               b(X,Y+rise*.22,.214,.049,.037,.049,gold,M.brass)
             }continue;
           }
           const num=Math.max(3,Math.round(u*7+rand()*3)),space=(u-.151)/num;
           let col=pick(dyes),hei=.67+rand()*.15;
           for(let l=0;l<num;l++){
             if(rand()<.28){col=pick(dyes);hei=.67+rand()*.16}
             const ht=rise*(hei+rand()*.034),X=xx+(l-(num-1)*.5)*space;
             b(X,Y+ht*.5,.026+rand()*.038,space*.958,ht,.269,col,M.giltBook);
           }
         }
       });
     }
   })
 }
 function vase(x,y,z,h=.46,col=jade,plant=true){
   const r=h*.33;
   lathe(x,y,z,[0,0,r*.74,0,r*.75,.069*h,r*.67,.11*h,r*.98,.42*h,r,.56*h,r*.85,h*.68,r*.42,h*.80,r*.395,h*.94,r*.56,h*.98,r*.58,h,r*.4,h,r*.3,h*.9,0,.88*h],col,M.celadon,16);
   for(const t of [.097,.965])ring(x,y+t*h,z,(t>.8?.53:.72)*r,.01,gold,M.brass,half,0,TAU,16);
   if(plant)at(x,y+h*.93,z,rand(),()=>{
     weight(.55,()=>{
       for(let j=0;j<5;j++){
         const tilt=(j-2)*.45;
         const u=Math.sin(tilt)*h*.88,v=Math.cos(tilt)*h*(.78+rand()*.54),p=h*(rand()-.5)*.9;
         beam([0,0,0],[u,v,p],.014,0x425133);
         for(let i=0;i<3;i++){
           const t=i%2?-1:1,f=.31+i*.19;
           orb(u*f+t*.064,v*f+.034,p*f,.037,h*.29,.023,pick([0x497045,0x70975c,0x456a55]),M.plain,7,rand()-.45,-tilt-t*.86);
         }
         const shade=j%2?0xffca95:0xe78571;
         for(let i=0;i<5;i++)orb(u+Math.sin(1.257*i)*.039,v+Math.cos(1.257*i)*.039,p,.043,.035,.036,shade,M.cloth,6,0,i*.61);
         orb(u,v,p+.029,.023,.023,.026,gold,M.brass,6);
       }
     })
   })
 }
 function cup(x,y,z,r=.068,col=0xcee1d4,filled=true){
   lathe(x,y,z,[0,0,.55*r,0,r*.56,r*.12,.88*r,r*.38,r,.94*r,r,1.03*r,.88*r,1.04*r,r*.74,r*.39,0,.3*r],col,M.celadon,16);
   ring(x,y+.978*r,z,r,.003,bronze,M.brass,half,0,TAU,16);
   if(filled)cyl(x,y+.827*r,z,r*.828,.006,0x7f3511,M.lacquer,14)
 }
 function brush(x,y,z){
   cyl(x,y+.089,z,.076,.178,walnut,M.wood,12);
   for(const v of [.013,.167])cyl(x,y+v,z,.079,.015,gold,M.brass,12);
   for(let j=-2;j<3;j++){
     at(x+j*.02,y+.17,z+rand()*.04-.02,0,()=>{
       const h=.16+.09*rand();
       cyl(0,h*.5,0,.009,h,j%2?amber:ink,M.wood,6);
       cyl(0,h,0,.014,.039,gold,M.brass,6);
       orb(0,h+.048,0,.015,.047,.015,ink,M.cloth,6);
     },-.19*j)
   }
 }
 function desk(x,z,w=2,d=1,h=.74,solid=true,col=walnut){
   const y=h-.076;
   if(solid)block(x,z,w,d,h);
   b(x,y,z,w-.09,.132,d-.045,smoke);
   b(x,h-.027,z,w,.054,d,col);
   for(const i of sides){
     b(x,y-.003,z+i*(d/2-.009),w-.052,.014,.044,gold,M.brass);
     b(x,y-.096,z+i*(d/2-.127),w-.173,.095,.06,col);
     for(const j of sides){
       const X=x+(w*.5-.12)*j,Z=z+(d*.5-.12)*i;
       b(X,y*.49,Z,.106,y,.106,col);
       for(const v of [.074,y-.184])b(X,v,Z,.117,.035,.117,bronze,M.brass);
       b(X-j*.076,y-.169,Z,.153,.157,.071,trimColor(),M.lacquer,0,PI/4)
     }
   }
   for(const j of sides)b(x+j*(w*.5-.12),.136,z,.064,.066,d-.14,smoke)
 }
 function trimColor(){return k.trim||tea}
 function mat(x,y,z,w=.65,d=.63,col=tea,style=M.indigo){
    const h=.119;
    // Rounded stuffed edge and gold piping sit above the lacquer seat.
    b(x,y+.047,z,w,.09,d,col,M.cloth);
    b(x,y+.066,z,w+.01,.012,d+.01,bronze,M.brass);
    b(x,y+.103,z,w-.026,.048,d-.026,col,style);
    b(x,y+.128,z,w-.068,.009,d-.069,col,style);
 }
 function chair(x,z,turn=0,title='Reading chair',back=true,exit=.88,cloth=M.indigo){
   at(x,0,z,turn,()=>{
     block(0,0,.576,.536,.47,false);
     for(const t of sides)for(const u of sides)b(t*.219,.191,u*.201,.058,.372,.059,walnut);
     b(0,.369,0,.556,.068,.531,walnut);
     mat(0,.38,0,.53,.502,trimColor(),cloth);
     if(back){
       for(const t of sides)b(t*.22,.717,.225,.044,.64,.068,cedar);
       b(0,.936,.254,.58,.118,.075,smoke);b(0,.953,.213,.48,.017,.016,bronze,M.brass);
       b(0,.728,.223,.252,.369,.039,trimColor(),M.lacquer);
       b(0,.71,.248,.116,.116,.02,gold,M.brass,0,PI/4);
     }
     seat(0,0,0,1.19,title,0,exit,back?.92:.44,.58,.56);
   })
 }
 function stool(x,z,turn=0,title='Round stool',exit=.77){
   at(x,0,z,turn,()=>{
     block(0,0,.458,.458,.5,false);
     for(const i of sides)for(const j of sides)b(i*.13,.204,j*.13,.053,.407,.053,walnut);
     cyl(0,.377,0,.239,.08,smoke,M.wood,12);cyl(0,.418,0,.218,.045,trimColor(),M.cloth,12);
     seat(0,0,0,1.173,title,0,exit,.47,.5,.5);
   })
 }
 function rug(x,z,w,d,c=red){
   b(x,.009,z,w,.014,d,c,M.wool);
   for(const t of sides)for(const [q,l,col] of [[.06,.04,bronze],[.13,.012,rice],[.184,.025,bronze]]){
     b(x,.017,z+t*(d/2-q),w-q*2,.002,l,col,M.cloth);
     b(x+t*(w/2-q),.017,z,l,.002,d-q*2,col,M.cloth)
   }
 }
 function tree(x,y,z,r=1,h=2.6,flowers=0xca76bd){
   at(x,y,z,0,()=>{
     weight(.6,()=>{
      cyl(0,.06,0,r,.12,rock,M.stone,18);
      cyl(0,.154,0,r*.92,.09,0x405344,M.plain,18);
      ring(0,.181,0,r*.94,.055,bronze,M.brass,half);
      for(let j=0;j<5;j++){
        const a=j*2.4;
        curve([0,.86,0],[.02,.41,.14],[.48*r*Math.sin(a),.17,.55*r*Math.cos(a)],[.86*r*Math.sin(a),.154,.86*r*Math.cos(a)],.19,smoke,M.wood,5,.12)
      }
      curve([0,.19,0],[-.48,h*.37,.13],[.57,h*.56,-.21],[-.18,h*.91,.08],r*.37,walnut,M.wood,12,.28);
      for(let j=0;j<9;j++){
        const a=2.4*j;
        const x=(1.33+.51*rand())*r*Math.sin(a),y=h*(.71+.31*rand()),z=(1.22+.63*rand())*r*Math.cos(a);
        curve([0,h*.41,0],[.63*x,h*.84,.33*z],[.65*x,y-.42,z],[x,y,z],.14*r,walnut,M.wood,6,.21);
        const type=flowers===0xf0c584?1:flowers===jade?0:2;
        const span=(1.22+.356*rand())*r;
        for(let i=0;i<3;i++){
          const theta=a+PI*i/3;
          cluster(k,x,y+.1,z,span,span*.85,i===1&&j%3===1?0:type,theta,rand()*.81+.27,rand()*.61-.29,.87+rand()*.19);
        }
        if(j%2===1||type===2)cluster(k,x+.18*r,y-.39*r,z,.863*r,1.061*r,3,a+.84,.22,.07,.88);
        for(let l=0;l<5;l++){
          const dx=x+.51*Math.sin(5.218*l)*r,dz=z+.536*Math.cos(5.218*l)*r;
          beam([x,y-.07,z],[dx,y+.14,dz],.039*r,walnut);
          for(let n=0;n<2;n++)leaf(dx+.068*n,y+.12+rand()*.092,dz,.18,.041,l%2?0x587441:0x809659,.61+n*1.58,a);
        }
      }
     })
   });block(x,z,2*r,2*r,h*.56)
 }
 return {chest,volume,stack,open,scroll,shelves,vase,cup,brush,desk,mat,chair,stool,rug,tree}
}
