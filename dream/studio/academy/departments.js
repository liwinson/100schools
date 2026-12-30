import {MAT as M,ink,smoke,walnut,cedar,amber,oak,gold,bronze,red,tea,jade,lapis,rice,cream,clay,rock,PI,TAU,half} from './joinery.js';
import {bookcase} from './monographs.js';
import {cluster} from './leaves.js';
const sides=[-1,1];
function tabletShelf(k,x,y,z,w,text,key){
 k.b(x,y,z,w+.068,.338,.054,smoke);
 k.tag(x,y,z+.034,w,.291,text,'','#332728',0,{folio:key});
}
function caseGlass(k,x,y,z,w,h,colour){
 k.lathe(x,y,z,[0,.002,w,.003,1.04*w,.12*h,w,.33*h,.438*w,.67*h,.398*w,h,.537*w,1.03*h,.516*w,1.09*h,.348*w,h,.341*w,h*.84,0,h*.77],colour,M.mirror,16);
 k.cyl(x,y+.103*h,z,w*1.035,.029,bronze,M.brass,12);
 k.cyl(x,y+h*1.109,z,w*.32,h*.145,oak,M.wood,9);
}
function balance(k,x,y,z,scale=1){
 const {b,cyl,at,beam,ring,orb}=k;
 at(x,y,z,0,()=>{
   const a=scale;
   cyl(0,.031*a,0,.139*a,.062*a,bronze,M.brass,12);
   cyl(0,.361*a,0,.023*a,.66*a,gold,M.brass,9);
   orb(0,.707*a,0,.055*a,.055*a,.055*a,jade,M.jade);
   b(0,.589*a,0,.79*a,.023*a,.044*a,gold,M.brass);
   for(const u of sides){
     for(let i=0;i<3;i++){
       const q=i*2*PI/3;
       beam([.349*u*a,.577*a,0],[(.349*u+.148*Math.cos(q))*a,.212*a,.148*Math.sin(q)*a],.008*a,gold,M.brass);
     }
     cyl(.349*u*a,.211*a,0,.158*a,.033*a,bronze,M.brass,12,0,0,1.145);
     b(.349*u*a,.244*a,0,.142*a,.036*a,.143*a,u<0?rice:tea,u<0?M.paper:M.jade);
   }
 });
}
function lens(k,x,y,z,angle=0){
 const {b,at,orb,cyl,beam,ring,exhibit}=k;
 at(x,y,z,angle,()=>{
   b(0,.043,0,.384,.078,.549,ink,M.lacquer);
   cyl(0,.091,0,.164,.047,bronze,M.brass,12);
   cyl(0,.436,-.204,.057,.691,gold,M.brass,9);
   b(0,.364,.005,.411,.036,.327,smoke,M.lacquer);
   b(0,.392,.034,.174,.018,.212,0x77b6b7,M.jade);
   for(const t of sides)cyl(t*.112,.511,-.173,.062,.127,bronze,M.brass,14,0,half);
   b(0,.679,-.091,.112,.084,.301,ink,M.lacquer);
   cyl(0,.753,.037,.071,.423,bronze,M.brass,14,.485);
   cyl(0,.976,.157,.074,.111,ink,M.lacquer,14,.485);
   cyl(0,.495,-.013,.046,.094,gold,M.brass,10,-.293);
   orb(0,.292,.041,.082,.051,.082,0x54c8c6,M.jade,8);
   exhibit(0,.487,0,.51,1.027,.62,'lens');
 });
}
function terminal(k,x,y,z,col){
 const {at,b,beam,orb,exhibit,ring}=k;
 at(x,y,z,0,()=>{
   b(0,.031,0,.551,.062,.281,ink,M.lacquer);
   b(0,.219,0,.106,.417,.096,smoke,M.lacquer);
   b(0,.493,0,.963,.611,.066,0x292331,M.lacquer);
   b(0,.504,.036,.896,.527,.012,0x061d29,M.lacquer);
   for(let i=0;i<7;i++){
     b(-.328+.104*i,.502,.045,.005,.459,.012,0x326360,M.celadon);
     b(0,.316+.066*i,.045,.848,.004,.012,0x326360,M.celadon);
   }
   const atP=u=>[.007+.394*u,.506+.191*Math.sin(u*6.28),.065];
   for(let n=-24;n<24;n++)beam(atP(n/24),atP((n+1)/24),.012,col,M.lamp);
   b(0,.027,.425,.631,.046,.194,ink,M.lacquer);
   for(let i=0;i<4;i++)for(let j=0;j<13;j++)b((j-6)*.046,.056,.362+.043*i,.041,.017,.037,j===12?jade:rock,M.plaster);
   exhibit(0,.497,.018,.991,.741,.191,'sine');
 });
}
export function lab(k,c,f){
 const {at,light,b,plane,cyl,ring,tag,exhibit,orb,beam,block}=k;
 const {walls,wall,column,lantern,picture,moon,star}=c;
 const {desk,shelves,chest,chair,stool,rug,scroll,open,vase,cup,stack,brush}=f;
 k.sun=[.93,.372,-.105,1.85,1.399,.836];k.sky=[.47,.69,.867];k.ambient=[.407,.424,.382];
 walls({2:[[0,2.647,'out','Measuring Yard']]},[1,3],{dado:1.145,frost:true,floorColor:0x818780,plaster:0xd5d5ba,roof:0x987153});
 wall(0,()=>{
   moon(0,2.64,.354,1.748,true);
   for(const t of sides){
     shelves(t*4.61,.571,4.23,3.32,5,'drawers');
     if(t<0)tabletShelf(k,t*4.611,2.302,.963,1.223,'Samples','lens');
     else bookcase(k,t*4.611,.571,4.23,3.32,'experiments','Experiments');
     star(t*.526,3.246,.716,1.373);
     lantern(t*1.976,2.781,1.044,.292,true,1.471,0x88efdb);
   }
 });
 // The Night Reader's tray. A felt liner, scales, little needles, a cup left by the unfinished plan.
 rug(0,-4.792,4.65,2.809,0x2a4e52);
 desk(0,-4.61,3.37,1.221,.831,true,0x734032);
 b(-.639,.878,-4.61,1.527,.082,.821,ink,M.lacquer);
 b(-.639,.925,-4.61,1.454,.017,.759,0x24383c,M.indigo);
 balance(k,-.716,.941,-4.682,1.127);cup(.377,.838,-4.324,.117);scroll(.819,.838,-4.974,.717,.04);open(1.027,.838,-4.484,.057,.62,'oracle');
 for(let n=0;n<5;n++)b(-1.18+.098*n,.961,-4.384,.018,.019,.176,gold,M.brass,.29);
 exhibit(-.642,1.342,-4.61,1.544,.862,.88,'oracle');tabletShelf(k,0,.664,-3.972,1.8,'Instruments','oracle');
 for(const t of sides){
    for(const z of [-3.192,3.684])column(5.421*t,z,4.96,.152,1.55);
    at(t*3.446,0,-.265,0,()=>{
       for(const n of sides){
         desk(0,n*1.983,3.169,1.247,.839,true,tea);
         b(0,.864,n*1.983,3.146,.046,1.23,0x96947f,M.stone);
         lantern(0,3.112,n*1.983,.341,true,2.191,n<0?0x88efdb:0xffc681);
         for(const i of sides)stool(i*.831,n*1.983+1.063,0,t<0?'Observation bench':'Mathematics bench',.716);
       }
       if(t<0){
         for(const n of sides){
           lens(k,.862*n,.891,-1.91,n*.141);open(.842*n,.892,2.187,n*.078,.54,'lens');
           for(let q=0;q<3;q++)caseGlass(k,n*(.458+.411*q),.889,1.654+.111*(q%2),.114,.306+.124*q,[0x4f999f,0xab7145,0xb0bc9c][q]);
         }
         scroll(0,.887,-1.923,.62);vase(0,.887,2.274,.424,0x356468);
       }else{
         for(const u of sides)terminal(k,.756*u,.89,-2.093,u<0?0x64dfca:0xebaf59);
         const points=[];
         for(let j=0;j<12;j++){
           const theta=j*TAU/6;
           const p=[Math.cos(theta)*1.025,1.039+.562*Math.floor(j/6),1.99+Math.sin(theta)*.311];
           points.push(p);orb(...p,.056,.056,.056,j%2?jade:gold,M.brass,9);
         }
         points.forEach((p,j)=>{
           beam(p,points[6*Math.floor(j/6)+(j+1)%6],.021,bronze,M.brass);
           if(j<6){beam(p,points[j+6],.022,lapis,M.lacquer);beam(p,points[6+(j+1)%6],.011,rice,M.cloth)}
         });
         exhibit(0,1.274,2.018,2.187,.806,.931,'prism');
       }
    });
    wall(2,()=>{
       picture(4.38*t,2.572,.288,3.723,1.93,t<0?4:5,t<0?'glove':'knock');
       chest(t*4.371,.812,4.09,.827,.891,6);
       if(t<0){
          b(-4.27,.857,.829,1.291,.064,.653,rock,M.stone);b(-4.27,.888,.829,1.166,.033,.531,0x2c5358,M.mirror);
          for(const j of sides){
             cyl(-4.296+.41*j,1.028,.525,.03,.411,gold,M.brass);
             cyl(-4.296+.41*j,1.224,.661,.029,.277,gold,M.brass,9,half);
          }
          for(let i=0;i<3;i++)caseGlass(k,-2.986+i*.177,.835,.892,.082,.346,jade);
       }else{brush(3.145,.831,.765);stack(4.168,.833,.721,5);vase(5.815,.842,.724,.66)}
    });
 }
 lantern(0,3.868,.521,.476,true,2.815);lantern(0,3.468,-4.191,.379,true,1.716);
}
function sealed(k,x,z,label){
 k.b(x,1.344,z,1.843,2.702,.115,smoke);k.b(x,1.341,z+.069,1.714,2.548,.105,0x342127);
 for(const t of sides)k.b(x+.746*t,1.34,z+.144,.045,2.387,.023,bronze,M.brass);
 k.b(x,1.332,z+.162,1.764,.099,.057,smoke);k.b(x,1.337,z+.207,.171,.249,.073,bronze,M.brass);
 k.tag(x,2.034,z+.169,1.382,.378,label,'','#392321',0,{folio:'closed'});
 k.exhibit(x,1.32,z+.184,1.854,2.621,.151,'closed');
}
export function scriptorium(k,c,f){
 const {b,cyl,at,ring,tag,exhibit,block,beam,orb,plane}=k;
 const {walls,wall,column,lantern,star,moon,picture}=c;
 const {desk,chair,vase,cup,stack,scroll,open,brush,rug,shelves,chest}=f;
 k.sun=[-.923,.47,-.22,1.426,1.151,.908];
 walls({2:[[0,2.612,'out','Two Star Bridge']],1:[[-3.873,2.257,'axioms','Broom Closet']],3:[[-2.99,2.229,'press','Block printing'],[2.99,2.229,'lexicon','Letters']]},[3],{floor:M.floor,floorColor:0x9d7350,dado:.921});
 wall(0,()=>{
   moon(0,2.389,.31,1.644);
   for(const t of sides){shelves(t*4.628,.636,4.587,3.793,6,t<0?'drawers':'books');if(t<0){tabletShelf(k,t*4.613,3.044,1.01,1.55,'Glossary','glossary');exhibit(t*4.613,1.811,1.003,4.523,3.543,.18,'glossary')}else bookcase(k,t*4.613,.636,4.587,3.793,'archives','Text archive')}
   // A torn silk panel repaired along a gilded fault, displayed before the view.
   for(let i=0;i<6;i++){
     const x=-.47+.032*Math.sin(i*1.37);
     b(x,2.765-i*.219,.607,.364,.224,.012,0xf1dfb4,M.paper,0,.03*Math.cos(i));
     b(x+.199,2.751-i*.219,.639,.039,.234,.011,gold,M.brass,0,Math.sin(i*2.3)*.168);
   }
   star(.511,3.245,.554,1.292);
   desk(0,1.264,3.974,1.052,.762);
   for(const t of sides){
     chair(t*.994,2.403,0,'Mending Window');open(.937*t,.768,1.419,-.122*t,.604,'mending');
     brush(1.674*t,.76,1.106);lantern(t*1.869,2.451,1.244,.324,true,1.589);
   }
   tabletShelf(k,0,.57,1.808,1.522,'Mending Window','mending');scroll(0,.768,1.29,.883);
 });
 for(const t of sides){
    at(t*3.09,0,.466,t*half,()=>{
       desk(0,0,4.078,1.583,.811,true,0x975739);
       for(const n of sides)at(0,0,0,n>0?0:PI,()=>{
          for(const j of sides){
            chair(.939*j,1.209,0,'Editing table');
            open(.921*j,.813,.466,-.067*j,.61,j>0?'changes':'archives');cup(.473*j,.816,.555);
            stack(1.627*j,.817,.348,3+(n>0));brush(.147*j,.816,.266);scroll(.912*j,.812,.128,.684,.045);
          }
       });
       lantern(0,3.036,0,.41,true,2.037);
    });
    wall(2,()=>{
       sealed(k,t*5.784,.325,t<0?'Root Cellar':'Sealed Reading Room');
       c.picture(t*3.146,2.206,.296,1.963,1.963,t===1?15:14,t===1?'archives':'query');
       chest(t*3.246,.733,2.381);vase(t*3.942,.788,.798,.519,0x8aa9a4);stack(t*2.724,.786,.697);
    });
    column(t*5.614,-3.142,4.938,.168,1.878);
 }
 wall(1,()=>{
   shelves(3.334,.576,4.428,3.254,5,'drawers');
   bookcase(k,3.334,.576,4.428,3.254,'history','Annals');
   // Industrial Fridge. Its paper labels and magnetic seals are visible, nothing inside is fetched.
   b(-.536,1.29,.91,1.962,2.58,1.173,0x757e79,M.celadon);
   for(const t of sides){
     b(-.536+.47*t,1.403,1.571,.91,2.118,.16,0x8d9b95,M.celadon);
     b(-.536+t*.114,1.509,1.701,.054,.889,.078,bronze,M.brass);
     for(let j=0;j<3;j++){
        const x=-.536+t*(.37+.167*(j%2)),y=1.767-j*.479;
        b(x,y,1.663,.32,.301,.016,cream,M.paper,0,.086*t);
        orb(x,y+.117,1.696,.035,.035,.027,red,M.lacquer);
     }
   }
   for(let i=0;i<5;i++)b(-.536,.123+.043*i,1.562,1.82,.019,.06,ink);
   tag(-.536,2.197,1.698,1.242,.273,'Industrial fridge','', '#2a3a33',0,{folio:'fridge'});
   exhibit(-.536,1.338,1.683,1.827,2.512,.196,'fridge');block(-.536,.921,2.001,1.617,2.59);
 });
 wall(3,()=>{
   shelves(0,.579,2.342,1.817,3);
   bookcase(k,0,.579,2.342,1.817,'drafts','Drafts');
   vase(.938,1.83,.627,.486);stack(-.788,1.824,.516);
   treeShelf();
   function treeShelf(){for(let i=0;i<4;i++)cluster(k,-3.564+i*2.113,3.751,.492,1.448,1.641,3,0,.222,.099,.71)}
 });
 rug(0,.534,2.113,7.954,tea);
 for(const z of [-2.91,2.49])lantern(0,3.581,z,.361,true,1.98);
}
export function axioms(k,c,f){
 const {b,cyl,at,tag,exhibit,beam,block,plane}=k;
 c.walls({2:[[0,2.012,'script','Scriptorium']]},[3],{floor:M.floor,plaster:0xd8ba8b,floorColor:0x8d6542,frost:true});
 c.wall(0,()=>{
   for(let i=0;i<4;i++){
     const x=(i-1.5)*1.344;
     b(x,1.99,.314,1.012,2.093,.073,i%2?tea:red,M.lacquer);
     b(x,1.99,.361,.805,1.916,.014,rice,M.paper);
     for(const t of sides)cyl(x,1.993+t*1.031,.385,.04,1.129,bronze,M.brass,12,0,half);
     const n=['察其所感','明言非證','辨其所由','言必有據'][i];
     for(let h=0;h<4;h++)tag(x,2.564-h*.386,.387,.365,.37,n[h],'','#322725',0,{folio:'axiom'+i});
     exhibit(x,1.924,.378,1.067,2.138,.118,'axiom'+i);
   }
   f.chest(0,.793,5.817,.712,.86,7);
   for(const t of sides){f.stack(t*2.29,.729,.782);f.vase(t*1.429,.727,.715,.499,jade)}
   f.open(0,.722,.924,0,.6,'axioms');
 });
 c.wall(1,()=>{
   for(let i=-2;i<=2;i++){
     const x=i*.658;
     beam([x,.475,.679],[x+.24,2.789,.289],.061,cedar);
     cyl(x,.414,.71,.284,.724,0xcf9f63,M.cloth,14,0,0,.25);
     for(const v of [.584,.667])cyl(x,v,.715,.134,.026,red,M.cloth,12);
   }
   block(0,.554,3.331,.918,2.47);tabletShelf(k,0,2.85,.495,1.484,'Axioms','axioms');
 });
 f.desk(-1.174,.363,1.811,.917,.462);
 f.open(-1.314,.466,.393,-.06,.614,'axioms');f.cup(-.699,.467,.43);
 f.mat(-1.214,0,1.335,.922,.689,tea,M.indigo);k.seat(-1.214,1.335,0,.973,'On the mat',-1.214,2.164,.126,.939,.696);
 k.block(-1.214,1.335,.914,.641,.124,false);
 for(const t of sides)c.lantern(t*1.846,2.608,-1.06,.258,true,1.473);
 c.lantern(0,2.754,.952,.319,true,1.198);
}

function bambooTag(k,x,y,z,n,reach,key){
 const {b,ring,orb,exhibit,at}=k;
 at(x,y,z,n*.064,()=>{
   b(0,.24+reach*.5,0,.013,reach,.016,red,M.silk);
   b(0,0,0,.241,.499,.031,n%3===0?0xc17538:0xd8ac72);
   b(0,.008,.021,.213,.428,.018,0xeed8ad,M.paper);
   ring(0,.191,.04,.032,.006,bronze,M.brass,0,0,TAU,10);
   b(-.053,-.136,.034,.072,.076,.009,red,M.lacquer);
   for(let i=0;i<4;i++){
     const len=.184+k.rand()*.091;
     b(-.071+.043*i,.13-len/2,.034,.01,len,.006,ink,M.plain)
   }
   exhibit(0,0,0,.277,.568,.103,key);
 },.13*Math.sin(n*2.13));
}
export function arrival(k,c,f){
 // The doorway in this waiting room is the only public way into the register.
 const {b,ring,at,cyl,tag,block,seat,light}=k;
 c.walls({0:[[0,2.653,'registrar','Registrar']],2:[[0,2.637,'out','Atrium']]},[1,3],{plaster:0xf0d0ad,dado:1.044});
 f.rug(0,0,2.34,7.585,red);
 for(const t of sides){
   c.wall(t<0?3:1,()=>{
      f.desk(0,.967,5.553,.868,.378,true,cedar);
      for(const x of [-2.066,-1.034,0,1.034,2.066]){
         f.mat(x,.385,.96,.863,.718,tea,x===0?M.silk:M.indigo);
         seat(x,.962,6,1.122,'Waiting bench',x,2.078,.49,.891,.762);
      }
      b(0,3.228,.844,6.185,.081,.093,cedar);
      for(let j=0;j<13;j++){
        const e=.104+Math.abs(Math.cos(j*1.78))*.512;
        bambooTag(k,(j-6)*.423,2.993-e,.876,j-6,e,'waiting');
      }
      for(const u of sides)c.lantern(2.811*u,2.114,1.643,.255,true,1.502);
   });
   c.wall(0,()=>{f.tree(t*3.286,0,1.322,.639,2.47,t>0?jade:0xeac296);});
   c.wall(2,()=>{c.picture(3.14*t,2.22,.297,1.827,1.827,t>0?14:16,t>0?'query':'gardener');f.chest(3.146*t,.681,2.08,.689,.676);f.open(t*3.13,.696,.738,.017,.561,'waiting');f.cup(t*2.374,.704,.797)});
   c.column(t*1.951,-3.929,4.59,.157,1.397);
 }
 c.lantern(0,3.512,0,.453,true,2.218);
}
export function registrar(k,c,f){
 const {b,at,ring,tag,light,exhibit}=k;
 c.walls({1:[[1.93,2.352,'arrival','Waiting Room']],2:[[0,2.617,'out','Atrium']]},[1,3],{floor:M.floor,floorColor:0x916341,dado:1.211});
 c.wall(0,()=>{
    for(const t of sides)f.shelves(t*3.121,.611,2.816,3.442,5,'drawers');
    k.plane(0,2.205,.329,3.019,1.897,cream,M.inlay);
    for(const t of sides)k.cyl(0,2.206+t*.969,.361,.044,3.187,bronze,M.brass,10,0,half);
    f.chest(0,.781,3.081,.939,.738,4);f.vase(1.024,.948,.709,.665,jade);f.stack(-.879,.952,.719,5);
 });
 f.rug(0,-.877,6.42,4.232,red);
 f.desk(0,-1.484,5.811,1.387,.846,true,cedar);
 for(const t of sides){
    f.chair(1.332*t,-.164,0,'Visitor’s stool',false,.879);
    f.chair(1.332*t,-2.833,PI,'Registry desk',true,.755);
    f.open(1.37*t,.849,-1.203,.077,.61,'register');
    f.brush(2.036*t,.855,-1.176);f.scroll(1.21*t,.859,-1.916,.728,.033);
    f.stack(2.496*t,.849,-1.561,6,.411);
    f.cup(.748*t,.847,-1.216,.092);
    c.lantern(t*1.941,2.742,-1.834,.316,true,1.973);
    c.wall(2,()=>{f.shelves(t*3.199,.551,2.349,2.413,4);f.vase(t*3.078,2.429,.531,.34)});
 }
 b(0,.883,-1.444,.71,.063,.538,ink);
 for(const t of sides){
    b(.139*t,.955,-1.426,.199,.116,.197,red,M.lacquer);
    k.orb(.139*t,1.071,-1.426,.069,.093,.064,gold,M.brass);
 }
 tabletShelf(k,0,.699,-.756,1.153,'Registration','register');
 c.lantern(0,3.068,2.482,.343,true,1.643);
}
export function sorting(k,c,f){
 const {b,at,ring,tag,block,exhibit}=k;
 c.walls({2:[[0,2.67,'out','Atrium']]},[1,3],{floorColor:0x938974,plaster:0xe1dec5,frost:true});
 c.wall(0,()=>{
    f.shelves(0,.611,9.058,3.447,6,'drawers');
    for(const j of [-1,0,1])tabletShelf(k,j*2.919,2.985,.993,1.589,['Essays','Questions','Textbooks'][j+1],['essays','waiting','textbooks'][j+1]);
 });
 // A drum of four lacquered sorting trays, a bundle for each question.
 k.cyl(0,.361,0,.616,.704,walnut,M.wood,12);
 k.cyl(0,.724,0,1.291,.154,amber,M.wood,24);block(0,0,2.415,2.415,.785);
 k.ring(0,.803,0,1.185,.017,gold,M.brass,half);
 for(let i=0;i<4;i++)at(0,0,0,half*i,()=>{
    b(0,.844,.776,.83,.089,.61,i%2?tea:red,M.lacquer);
    for(let j=0;j<6;j++)b(0,.895+.01*j,.749,.654,.009,.449,rice,M.paper,.02*j);
    k.cyl(0,.963,.788,.061,.025,red,M.lacquer);
    exhibit(0,.966,.802,.817,.21,.634,['waiting','essays','register','textbooks'][i]);
 });
 for(const t of sides){
   c.wall(1+(t===1?2:0),()=>{
      f.desk(0,.991,5.73,.983,.797);
      for(let j=-1;j<=1;j++){
        const x=1.784*j;
        f.chair(x,1.941,0,'Sorting desk');f.open(x,.799,1.072,-.09,.662,'sort');f.brush(x+.517,.799,.773);f.cup(x-.527,.799,1.113);
        f.stack(x-.509,.806,.769,3,.281);
      }
      c.lantern(0,2.588,1.203,.291,true,1.746);
   });
   c.wall(2,()=>{f.chest(3.231*t,.728,2.41);c.picture(3.245*t,2.212,.341,1.873,1.873,t<0?15:14,t<0?'archives':'query');f.scroll(3.231*t,.795,.759,.718)});
   c.lantern(t*2.057,2.662,-2.979,.294,true,1.477);
 }
 c.lantern(0,3.005,0,.397,true,2.005,0x88efdb);f.vase(0,.812,0,.479);
}
