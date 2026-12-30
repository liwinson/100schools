import {MAT as M,ink,smoke,walnut,cedar,amber,oak,gold,bronze,red,tea,jade,lapis,rice,cream,clay,rock,PI,TAU,half} from './joinery.js';
import {cluster} from './leaves.js';
const sides=[-1,1];
function tripod(k,x,z,a,point=.43){
 k.at(x,0,z,a,()=>{
    const {cyl,beam,orb,ring,at,block}=k;
    block(0,0,1.234,1.417,1.597);
    for(let j=0;j<3;j++)at(0,0,0,TAU*j/3,()=>{
       beam([0,.063,.546],[0,1.339,.097],.087,cedar);
       cyl(0,.069,.546,.075,.149,bronze,M.brass,9);
       beam([0,.613,.32],[0,.585,0],.04,bronze,M.brass);
    });
    cyl(0,1.272,0,.202,.159,bronze,M.brass,10);
    orb(0,1.441,0,.146,.154,.147,lapis,M.jade);
    at(0,1.641,0,0,()=>{
      for(const [z0,d,r,col] of [[-.13,1.318,.137,lapis],[-.734,.33,.172,bronze],[.648,.376,.096,bronze],[.89,.226,.049,ink]]){
        cyl(0,0,z0,r,d,col,col===bronze?M.brass:M.lacquer,18,half);
      }
      for(const z0 of [.338,.372,-.249,-.495,-.581])cyl(0,0,z0,.144,.029,gold,M.brass,18,half);
      cyl(0,0,-.912,.148,.022,0x357d86,M.mirror,18,half);
      k.exhibit(0,0,0,.451,.441,2.151,'sky');
    },0,point);
 });
}
// The five relations are from the published neighborhood of What does "I"
// mean? The spacing is editorial and the brighter centre denotes the focus.
export const skyNodes=[
  ['Tin','tin',-3.174,3.896,.2],['Descendants','promise',-1.926,5.273,.196],
  ['Hammer','hammer',1.42,5.241,.193],['Neris','neris',3.296,3.797,.186],
  ['Consciousness','mind',2.126,1.793,.195],['Names','openi',0,3.079,.364]
];
export function observatory(k,c,f){
 const {W,D,H,b,cyl,beam,orb,at,ring,exhibit,light,tag,block}=k;
 const {walls,wall,moon,star,column,lantern,curve,plume}=c;
 const {chest,shelves,desk,chair,mat,stool,stack,scroll,open,cup,vase,brush}=f;
 k.ambient=[.209,.264,.49];k.sky=[.26,.381,.63];k.sun=[.68,.314,.24,.221,.38,.77];
 const ridge=13.99;
 walls({2:[[0,2.754,'out','Moon Gate']]},[1,3],{night:true,plaster:0x29445c,floorColor:0x686466,roof:0x4d5362,dado:1.049,pitch:Math.atan((ridge-H)/W)});
 wall(0,()=>{
   b(0,3.174,.303,8.713,5.369,.12,0x102a43,M.lacquer);
   for(const t of sides){
     b(0,3.169+t*2.732,.378,9.061,.093,.276,bronze,M.brass);b(t*4.395,3.176,.389,.113,5.533,.267,bronze,M.brass);
     column(4.745*t,.667,6.367,.202,1.896);
     shelves(t*6.131,.56,2.068,3.788,6);lantern(t*5.892,3.926,1.361,.341,true,1.44);
   }
   for(let i=0;i<skyNodes.length;i++){
      const [title,key,x,y,r]=skyNodes[i];
      if(x)beam([0,3.079,.432],[x,y,.432],.016,0x71bebe,M.lamp);
      orb(x,y,.498,r,r,r*.54,x?0x80fff7:0xffdc75,M.lamp,16);
      ring(x,y,.581,r+.072,.019,gold,M.brass);
      tag(x,y-r-.304,.559,1.041,.296,title,'','#13293b',0,{folio:key});
      exhibit(x,y,.556,Math.max(.714,r*2),r*2+.33,.31,key);
      light(x,y,.687,.43,.72,x?[.37,.79,.99]:[1,.686,.291]);
   }
   tag(0,1.06,.538,1.824,.448,'The Constellation','','#18263b',0,{folio:'sky'});
 });
 // A suspended armillary with a meridian strip in the paving, clear to walk under.
 for(const t of sides){
   b(t*.306,.006,.418,.032,.009,13.238,bronze,M.brass);
   for(let n=0;n<23;n++)b(t*.226,.007,.552*(n-11),n%4?.115:.248,.009,.023,gold,M.brass);
   for(const z of [3.923,-3.879])column(t*5.348,z,H+.082,.203,2.162);
   b(t*5.348,H+.057,0,.328,.274,14.383,walnut);
   for(const j of [-1,0,1])lantern(4.247*t,4.05,j*4.467,.374,true,1.544,j===0?0x88efdb:0xffc27d);
   tripod(k,t*5.363,-.647,-t*half,.379);
   wall(2,()=>{if(t===-1)c.picture(-2.17,2.44,.388,1.55,1.28,2);moon(t*4.143,2.738,.334,1.559,true);chest(4.174*t,.628,3.238,.861,.712);vase(5.276*t,.873,.678,.467);scroll(4.074*t,.874,.727,.769)});
   at(t*2.736,0,1.996,t*.143,()=>{
      desk(0,0,3.251,1.17,.803,true,tea);
      for(const u of sides){chair(u*.874,1.128,0,'Sky desk');open(u*.864,.812,.231,.102*u,.611,u<0?'sky':'openi');scroll(u*.864,.808,-.211,.641);cup(u*1.281,.806,.321)}
      lantern(0,1.061,0,.195,false,.858);
   });
   at(t*2.806,0,-2.904,0,()=>{
     desk(0,0,3.046,.623,.409);
     for(let j=-1;j<=1;j++){mat(j*.941,.417,0,.763,.56,lapis,M.indigo);k.seat(j*.941,0,0,1.123,'Chart bench',j*.941,.963,.538,.804,.622)}
   });
 }
 for(const r of [1.474,3.565,4.997])ring(0,.011,0,r,.014,bronze,M.brass,half,0,TAU,80);
 const axis=6.48,rim=3.23,scale=rim/2.414;
 at(0,axis,-.157,0,()=>{
   // The bronze ridge strip in walls() is 419 mm below the roof apex.
   const drop=ridge-.419-axis;
   cyl(0,drop/2,0,.048,drop,bronze,M.brass,10);
   for(const t of sides)beam([0,0,t*rim],[0,drop,t*rim],.024,bronze,M.brass);
   for(const [i,r] of [1.149,1.386,1.674,1.949,2.313].entries())ring(0,0,0,r*scale,.04*scale,i%2?gold:bronze,M.brass,i*.48,i*.529,TAU,64);
   ring(0,0,0,rim,.026*scale,0x68cab5,M.lamp,half,0,TAU,64);
   orb(0,0,0,.496*scale,.496*scale,.496*scale,0xffc365,M.lamp,22);
   for(let i=0;i<24;i++){
     const a=i*TAU/24;
     at(0,0,0,a,()=>{
       b(0,0,2.376*scale,.034*scale,(i%3?.185:.365)*scale,.038*scale,gold,M.brass);
       if(i%3===0)orb(0,0,2.375*scale,.118*scale,.118*scale,.117*scale,i%2?0x71cba6:0xd5864a,M.lamp,10)
     });
   }
   light(0,-.38*scale,0,5.138,.61*scale);
   k.decor.push({type:'aureole',pos:k.here(0,0,0),r:2.985*scale,c:0xffc664});
   exhibit(0,0,0,4.076*scale,3.474*scale,4.141*scale,'sky');
 });
}
function scrollArt(k,x,y,z,w,h,kind,key){
 const {b,cyl,exhibit,plane}=k;
 b(x,y,z,w+.18,h+.142,.108,walnut);
 b(x,y,z+.059,w+.082,h+.074,.036,rice,M.paper);
 plane(x,y,z+.091,w,h,cream,kind);
 for(const t of sides)cyl(x,y+t*(h*.5+.065),z+.084,.046,w+.393,bronze,M.brass,10,0,half);
 if(key)exhibit(x,y,z+.086,w,h,.146,key);
}
export function fieldPavilion(k,c,f){
 const {at,tag,b,cyl,ring,seat,block,exhibit}=k;
 k.sky=[.724,.794,.875];k.sun=[-.747,.325,.499,2.037,1.526,.84];
 c.walls({2:[[0,2.491,'out','Other Bank']]},[0,1,3],{floor:M.floor,dado:.428,floorColor:0x987654});
 for(const t of sides){
    c.column(3.989*t,-2.767,4.136,.154,1.426);c.lantern(t*2.654,2.789,-2.513,.293,true,1.238);
    c.wall(2,()=>{
       c.picture(t*3.376,2.04,.366,1.799,1.799,t<0?16:17,t<0?'gardener':'quiet');
       f.chest(3.363*t,.768,2.514,.671,.667);f.vase(t*3.942,.681,.774,.448);f.open(t*2.883,.681,.735,.033,.579,'field');
    });
    for(let i=0;i<4;i++)cluster(k,4.567*t,3.357,i*1.838-2.79,1.693,1.342,i%2?0:3,-t*half,.414,.301,.893);
 }
 c.wall(0,()=>{
    // The pair looks out through low rails rather than toward a menu.
    f.desk(0,1.763,3.104,.786,.375);
    for(const t of sides){
      f.mat(.731*t,.387,1.769,1.014,.67,tea,M.indigo);
      seat(.731*t,1.769,0,1.193,'Bank bench',.731*t,2.747,.541,1.044,.713);
    }
 });
 f.desk(-2.34,.89,3.28,1.168,.797,true,cedar);
 for(const t of sides)f.chair(-2.34+.819*t,2.043,0,'Observation table');
 f.open(-1.39,.805,1.129,.176,.573,'field');f.brush(-1.659,.806,.58);f.cup(-2.842,.814,1.179);f.scroll(-3.389,.817,.73,.753);
 b(-2.28,.826,1.03,.563,.026,.608,rice,M.paper);
 for(let j=0;j<3;j++)b(-2.36+j*.079,.853,1.062,.021,.017,.398,j===1?jade:amber,M.cloth,.233*j);
 tag(-2.409,.623,1.506,1.337,.286,'Field notes','','#302b25',0,{folio:'field'});
 c.lantern(-2.554,2.942,.816,.291,true,1.788);
 tripod(k,2.943,.825,-.851,.106);
 f.tree(3.411,0,2.757,.634,2.541,jade);
}
export function fogHut(k,c,f){
 const {b,tag,exhibit,seat,block,at,orb,light}=k;
 k.sky=[.444,.598,.738];k.ambient=[.311,.385,.423];k.sun=[.76,.321,.24,.45,.586,.61];
 c.walls({2:[[0,2.286,'out','Hill terrace']]},[1,3],{floor:M.floor,roof:0x8b6751,floorColor:0x906843,plaster:0xaaa594,frost:true});
 c.wall(0,()=>{
   c.moon(0,2.204,.313,1.652);
   for(const t of sides){
      c.column(t*2.796,.741,3.899,.147,1.742);
      f.shelves(3.632*t,.583,1.209,2.964,5);
      c.star(t*1.271,2.803,.786,1.094);cluster(k,1.794*t,3.328,.785,1.232,1.494,3,.02,t*.346,.148,.794);
   }
   f.desk(0,1.136,3.676,.836,.514,true,amber);
   f.open(-.318,.521,1.215,0,.624,'window');f.cup(.364,.513,1.191);f.vase(1.388,.514,1.189,.529,jade);f.stack(-1.291,.522,1.209,4,.337);
   tag(0,.319,1.576,1.293,.214,'Window Atlas','','#223531',0,{folio:'window'});
   for(const t of sides){
     f.mat(.879*t,.004,2.283,1.043,.817,lapis,t<0?M.indigo:M.silk);
     seat(.879*t,2.283,0,.862,'Cloud window',.879*t,3.372,.157,1.04,.821);
     block(.879*t,2.283,1.009,.817,.166,false);
   }
 });
 f.rug(0,-1.934,4.421,2.758,lapis);
 for(const t of sides){
   c.wall(2,()=>{scrollArt(k,t*3.052,2.16,.338,2.044,1.219,t<0?M.poster:M.inlay,'window');f.chest(t*3.059,.768,2.217,.839);f.stack(t*3.119,.855,.756);f.vase(t*3.734,.844,.746,.421)});
   c.lantern(t*1.687,2.667,.341,.278,true,1.266);
   c.wall(t>0?1:3,()=>{f.chest(0,.83,4.576,.665,.733,6);for(const u of sides){f.stack(1.113*u,.666,.831);f.scroll(u*1.839,.683,.816,.481)}f.vase(0,.678,.801,.641,t<0?tea:rock)});
 }
 // Low brazier with an iron kettle hanging from a long chain.
 at(-2.281,0,1.716,0,()=>{
   k.cyl(0,.117,0,.726,.216,rock,M.stone,12);k.cyl(0,.323,0,.558,.26,ink,M.lacquer,10,0,0,1.182);
   for(let i=0;i<9;i++){const a=i*2.341;orb(.358*Math.sin(a),.452,.383*Math.cos(a),.163,.103,.131,i%2?0xe47436:0x88371a,i%2?M.lamp:M.stone)}
   k.ring(0,1.052,0,.318,.028,bronze,M.brass);
   orb(0,.821,0,.35,.286,.35,0x282221,M.lacquer,13);
   k.cyl(0,1.099,0,.209,.041,bronze,M.brass);k.cyl(0,2.862,0,.021,2.966,smoke,M.brass,8);
   k.cyl(.328,.918,0,.072,.478,walnut,M.brass,11,0,-1.018,.58);
   light(0,.514,0,.564,.416,[1,.318,.12]);exhibit(0,.738,0,1.25,1.548,1.25,'window');block(0,0,1.454,1.453,.543,false);
 });
}
export function commune(k,c,f){
 const {b,cyl,at,ring,exhibit,block,tag}=k;
 c.walls({2:[[0,2.654,'out','Philosophers’ Commune']]},[1,3],{floor:M.floor,floorColor:0xb28257,plaster:0xd7d2b5});
 c.wall(0,()=>{
   scrollArt(k,0,2.651,.343,5.225,2.578,M.inlay,'butterfly');
   f.chest(0,.715,5.197,.88,.674,7);
   for(const t of sides){
     c.column(t*3.267,.751,4.866,.168,2.067);
     f.shelves(5.069*t,.599,2.731,3.446,6);
     f.vase(t*1.96,.892,.73,.677,t<0?jade:lapis);f.stack(t*1.149,.892,.716,5);
   }
   f.open(0,.889,.792,.039,.684,'butterfly');
 });
 f.rug(0,0,7.876,7.862,tea);
 cyl(0,.267,0,1.379,.468,smoke,M.wood,16);cyl(0,.545,0,1.671,.126,cedar,M.wood,32);
 ring(0,.612,0,1.503,.017,bronze,M.brass,half,0,TAU,36);
 block(0,0,3.094,3.094,.617);f.vase(0,.611,0,.756,0x807e63);
 for(let i=0;i<12;i++)at(0,0,0,i*PI/6,()=>{
    f.mat(0,0,2.348,1.05,.805,tea,i%3===0?M.silk:M.indigo);
    k.seat(0,2.348,0,.933,'Conversation circle',0,3.327,.153,1.015,.823);block(0,2.348,.944,.706,.166,false);
    f.cup(-.241,.611,1.215,.084);if(i%2)f.open(.156,.615,1.204,0,.446,'society');else f.scroll(.118,.615,1.223,.384);
    if(i%2)c.lantern(0,3.019,2.349,.297,true,1.284);
 });
 c.lantern(0,3.885,0,.549,true,3.37);
 for(const t of sides){
   c.wall(2,()=>{c.picture(t*4.276,2.414,.334,2.511,2.511,t<0?13:17,t<0?'null':'quiet');f.chest(t*4.276,.719,3.889);f.vase(t*5.856,.799,.712,.457);f.stack(t*4.142,.787,.694)});
   c.wall(t>0?1:3,()=>{f.desk(0,1.269,3.161,1.059,.77);for(const u of sides){
      f.chair(.817*u,2.346,0,'Visitor’s desk');f.open(.89*u,.773,1.391,.041,.558,'society');f.cup(.431*u,.784,1.412)
   }f.brush(0,.778,1.022);c.lantern(0,2.888,1.221,.296,true,1.572)});
 }
}
export function potting(k,c,f){
 const {at,b,tag,beam,cyl,ring,orb,block,pick,rand,exhibit}=k;
 k.ambient=[.405,.418,.303];
 c.walls({2:[[0,2.218,'out','Garden']]},[0,1],{floorColor:0x907764,dado:.922,roof:0xb28359});
 c.wall(0,()=>{
   f.desk(0,.996,6.637,1.036,.837);
   for(let j=-4;j<=4;j++){
     const h=.178+.148*rand(),x=j*.732;
     f.vase(x,.844,.961,h,j%2?clay:tea,true);
     if(j%2===0)cluster(k,x,1.726,.896,.731,.67,j%3?0:2,j*.121,0,.04,.84);
   }
   tag(0,.661,1.536,1.438,.286,'Potting bench','','#283426',0,{folio:'garden'});
 });
 c.wall(3,()=>{
   f.shelves(-1.962,.619,3.741,2.591,4,'drawers');
   f.chest(1.842,.783,3.273,.722,.684);
   for(let i=0;i<4;i++){
     const x=.726+.73*i;
     beam([x,1.031,.796],[x+.176,2.974,.38],.068,oak);
     b(x,.988,.821,.273,.417,.084,0x535353,M.brass);
     ring(x+.18,2.985,.371,.113,.032,bronze,M.brass);
     b(x,2.468,.539,.263,.088,.177,walnut);
   }
 });
 c.wall(1,()=>{
   f.chest(0,.795,5.941,.883,.818,7);
   for(let j=-2;j<=2;j++){
     const x=j*1.071;
     if(j%2===0){
       cyl(x,1.107,.791,.246,.416,tea,M.lacquer,12,0,0,1.085);
       ring(x-.191,1.144,.791,.223,.024,gold,M.brass);
       beam([x+.212,.997,.788],[x+.552,1.406,.732],.07,bronze,M.brass);
     }else for(let i=0;i<4;i++)cyl(x,.999+.085*i,.799,.169,.171,clay,M.wood,11,0,0,1.33);
   }
 });
 c.wall(2,()=>{
   c.picture(2.652,2.041,.284,1.787,1.787,16,'gardener');
   scrollArt(k,-2.672,2.077,.302,2.06,1.263,M.poster,'garden');
 });
 f.desk(-.546,.476,2.247,1.16,.79,true,amber);f.open(-.677,.794,.674,.088,.642,'garden');f.brush(.23,.798,.662);f.vase(-1.355,.795,.955,.316);
 b(-.689,.799,.145,1.238,.038,.274,walnut);
 for(let i=0;i<8;i++){const x=-1.176+.137*i;cyl(x,.886,.156,.053,.143,clay,M.celadon,9,0,0,1.159);orb(x,.999,.156,.047,.11,.046,0x578447,M.plain,7,.13,.489)}
 f.stool(-.697,1.568,0,'Potting table');c.lantern(-.567,2.881,.576,.334,true,1.778);
 for(const t of sides)c.lantern(2.427*t,2.495,-2.369,.253,true,1.048);
}
