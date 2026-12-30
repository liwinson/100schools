import {joinery,MAT as M,ink,smoke,walnut,cedar,amber,oak,gold,bronze,red,tea,jade,lapis,rice,cream,clay,rock,PI,TAU,half} from './joinery.js';
import {cluster} from './leaves.js';
import {workshop} from './craft.js';
import {observatory,fieldPavilion,fogHut,commune,potting} from './retreats.js';
import {lab,scriptorium,axioms,arrival,registrar,sorting} from './departments.js';
import {furnishings} from './objects.js';

// Units are metres, public destinations only. Keep the map's east/west fronts.
// Each doorway remembers a reverse threshold in the adjacent public room.
import {press,lexicon} from './wings.js';
import {bookcase} from './monographs.js';
import {passage} from './passage.js';
export const rooms={
 veranda:['Pond gallery','聽瀾廊',13.2,3.47,3.3,tea,passage],
 library:['Library','藏書閣',16.8,15.6,11.35,tea,library],
 foyer:['Teaching & Commons Hall','傳習堂',16.8,14.8,5.45,0x245953,foyer],
 ink:['Classroom I','問學齋',11.2,10.6,3.87,0x2f6155,classroom],
 fold:['Classroom II','折玉齋',12.2,10.8,4.27,0x27466a,classroom],
 lecture:['Lecture Hall','會講堂',16.4,16.2,5.58,0x853838,lecture],
 gallery:['Gallery','丹青廊',14.6,12.8,4.86,0x694143,gallery],
 commons:['Dining Hall & Commons','會食堂',20.4,16,5.05,0x923a26,commons],
 lab:['Science Laboratory','格物院',14.5,13.2,4.89,0x175756,lab],
 press:['Printing Room','刊書坊',11.7,9.91,4.31,0x864733,press],
 lexicon:['Translation Room','譯館',11.21,10.84,4.28,0x235356,lexicon],
 script:['Scriptorium','校書閣',14.9,12.6,4.82,0x695045,scriptorium],
 axioms:['Broom Closet','藏帚齋',7.43,6.21,3.57,0x42645a,axioms],
 arrival:['Waiting Room','待問軒',9.75,9.68,4.378,0x684139,arrival],
 registrar:['Registrar','掌籍署',9.84,9.42,4.21,0x674134,registrar],
 sorting:['Sorting Office','分曹署',10.2,9.48,4.22,0x415650,sorting],
 stars:['Observatory','觀象臺',15.04,14.64,11.12,0x18364f,observatory],
 pavilion:['Field Pavilion','觀物亭',10.4,9.7,4.11,0x315a47,fieldPavilion],
 fog:['Fog Hut','棲雲廬',9.6,8.7,4.03,0x4a5158,fogHut],
 commune:['Philosophers’ Commune','諸子里',13.92,11.94,4.937,0x365052,commune],
 shed:['Potting shed','蒔花舍',8.58,8.91,3.747,0x496043,potting],
};
const both=[-1,1];
export function makeRoom(id){
 const [name,han,w,d,h,trim,design]=rooms[id];
 const k=joinery(id,w,d,h,34);
 Object.assign(k,{name,han,trim,W:w/2,D:d/2,H:h});
 const c=workshop(k),f=furnishings(k,c);
 design(k,c,f);
 return k.done();
}
function library(k,c,f){
 const {W,D,H,b,at,cyl,ring,orb,seat,tag,block,exhibit,light,art}=k;
 const {walls,wall,star,moon,column,curve,picture,lantern}=c;
 const {desk,mat,chair,shelves,stack,open,scroll,cup,vase,brush,rug,tree}=f;
 k.sun=[-.84,.53,-.32,1.75,1.28,.84];
 walls({2:[[0,2.76,'out','Quadrangle','EAST DOORS']]},[1,3],{floor:M.floor,floorColor:0xb48b64,plaster:0xf3dcc5,pitch:.315});
 rug(0,1,2.35,11.82,0x1b4345);
 // A circular reading alcove. An orange paper bead marks the mapmaker's star.
 wall(0,()=>{
    moon(0,2.81,.314,2.013);
    moon(0,7.52,.309,1.34);
    b(0,5.566,.674,6.32,.293,.338,walnut);
    b(0,5.438,.855,6.14,.028,.041,gold,M.brass);
    star(.57,3.59,.584,1.76);
    orb(.57,3.58,.665,.043,.043,.026,0xff7d26,M.lamp);
    for(const t of both){
      column(t*2.82,.674,H-.22,.186,2.13);
      shelves(5.465*t,.51,4.62,4.45,8);
      bookcase(k,5.465*t,.51,4.62,4.45,t<0?'essays':'textbooks');
      tag(t*5.465,3.89,.856,2.14,.373,t<0?'Essays':'Textbooks',t<0?'PUBLIC READING':'COURSE SHELF','#18393c',0,{folio:t<0?'essays':'textbooks'});
      lantern(2.255*t,3.22,1.23,.303,true,1.69);
      lantern(5.64*t,3.56,1.954,.294,true,1.24);
      at(1.34*t,0,1.37,0,()=>{
        mat(0,0,0,.99,.818,t>0?0x32565b:0x9e4825,M.silk);
        seat(0,0,t<0?9:3,.934,'Mapmaker’s Window',0,.98,.15,.99,.82);
        block(0,0,.92,.78,.15,false);
      });
    }
    b(0,H-.264,.673,6.65,.328,.364,smoke);b(0,H-.404,.887,6.4,.028,.034,gold,M.brass);
    desk(0,1.29,1.34,.814,.366,true,cedar);
    open(-.12,.366,1.39,-.135,.584,'mapmaker');cup(.408,.366,1.374);scroll(.061,.366,1.047,.515,.02);
    tag(0,.61,.56,2.47,.306,'Mapmaker’s Window','A PLACE FOR TWO','#234d45',0,{folio:'mapmaker'});
 });
 // Open shelving under the side windows. Lower galleries face the central aisle.
 for(const t of both){
    wall(t<0?3:1,()=>{
       // High paper lights share the spacing of the six windows below.
       const sill=6.10,head=H-1.02,h=head-sill,y=(head+sill)/2,bay=D/3;
       for(const level of [sill,head]){
         b(0,level,.162,2*D,.167,.208,walnut);
         b(0,level-.057,.273,2*D,.019,.026,bronze,M.brass);
       }
       for(let j=0;j<6;j++){
         const u=(j-2.5)*bay,w=bay-.33;
         at(u,y,.092,0,()=>{
           k.plane(0,0,0,w,h,0xffdfae,M.shoji);
           c.lattice(0,w,h,0,true);
           for(const n of both){
             b(n*(w/2+.052),0,.053,.108,h,.131,cedar);
             b(0,n*h/6,.059,w,.074,.078,walnut);
           }
           light(0,0,.418,1.37,1.14,[1,.754,.484]);
         });
       }
       for(const n of both){
         shelves(n*4.941,.527,4.61,2.37,4);
         const [heading,shelf]=(t<0?(n<0?['Guidance','notes']:['Quadrangle stories','quad']):(n<0?['Annals','history']:['Experiments','experiments']));
         bookcase(k,n*4.941,.527,4.61,2.37,shelf,heading);
         vase(n*3.18,2.389,.51,.612,0x88956d);
         stack(n*5.64,2.389,.55,4);
       }
       desk(0,1.01,3.19,.91,.77);
       for(const n of both){
         chair(n*.816,1.92,0,'Window desk');
         open(n*.81,.77,1.18,n*.1,.492,n<0?'trust':'openi');
         if(n<0)stack(n*1.342,.77,.941,4,.27);else brush(1.371,.77,.751);
         cup(n*.387,.77,1.145);
       }
       lantern(0,1.038,.876,.212,false,.77);
    });
    wall(2,()=>{
      shelves(t*5.967,.52,3.501,3.51,6);
      bookcase(k,t*5.967,.52,3.501,3.51,t<0?'main':'portraits',t<0?'Main works':'Portraits');
      picture(t*2.911,2.241,.29,1.73,1.73,t>0?15:18,t>0?'archives':'qiao');
      vase(t*2.84,.008,.795,.91,t>0?jade:0xd4c299);block(t*2.84,.773,.656,.667,1);
    });
    for(const z of [-4.15,4.53])column(5.29*t,z,H+.12,.163,1.873);
    b(5.29*t,H+.045,0,.285,.316,15.272,walnut);
    b(5.29*t,H-.117,0,.147,.031,15.24,bronze,M.brass);
    at(t*3.19,0,.302,t*half,()=>{
       desk(0,0,5.217,1.391,.766,true,0xa15d37);
       for(const side of both)at(0,0,0,side===1?0:PI,()=>{
          for(let i=-1;i<=1;i++){
            const x=i*1.588;
            chair(x,1.081,0,'Long reading table');
            if((i+side+t)%3)open(x,.766,.399,i*.065,.594,i===0?'textbooks':'essays');
            else {scroll(x,.766,.315,.64,.083);scroll(x-.053,.766,.485,.546,-.083)}
            cup(x-.472,.766,.35,.071,i?0x7b9b86:0xd1c29c);
            if(!i)brush(.394,.766,.237);else stack(x+.535,.766,.272,3+i,.301);
          }
       });
       for(const i of both){
          cyl(i*1.132,.802,0,.207,.058,ink,M.wood,8);
          lantern(i*1.132,1.052,0,.172,false,.91);
          lantern(i*1.823,3.342,0,.356,true,1.332);
       }
       vase(0,.769,0,.546,0x608f7d);
    });
 }
 // Two small consultation stands leave the entrance and the long axis open.
 for(const t of both)at(3.42*t,0,-4.294,0,()=>{
    desk(0,0,1.926,1.008,.784);stack(-.646,.784,.1,5);
    open(0,.784,0,.095,.613,t<0?'essays':'textbooks');brush(.415,.784,-.278);cup(.69,.784,.264);
    tag(0,.58,.52,1.35,.281,t<0?'Essay index':'Course index','OPEN TO READ','#402829',0,{folio:t<0?'essays':'textbooks'});
 });
 for(const t of both){
   wall(0,()=>{
     for(let i=0;i<4;i++)cluster(k,t*(3.09+1.266*i),4.6,.926,1.539,1.426,3,.084,t*.175,-t*.131,.813);
   });
 }
 for(const t of both)tree(6.406*t,0,5.234,.596,2.397,t>0?0xf0c584:0xce857e);
 b(0,H,4.92,10.86,.191,.23,walnut);
 for(const t of both)lantern(t*2.14,5.26,4.92,.425,true,2.698);
}

function foyer(k,c,f){
 const {W,D,H,b,at,cyl,ring,orb,seat,tag,block,exhibit,light,art,rand}=k;
 const {walls,wall,star,moon,column,curve,picture,lantern,leaf,plume}=c;
 const {desk,mat,chair,shelves,stack,open,scroll,cup,vase,brush,rug,tree,chest}=f;
 k.sky=[.64,.76,.84];
 k.sun=[-.4,.85,.1,1.11,.94,.72];
 walls({
   0:[[-4.82,2.595,'ink','Classroom I','SEMINAR'],[4.82,2.595,'fold','Classroom II','STUDIO']],
   1:[[-3.77,2.75,'lecture','Lecture Hall','GUEST TALKS'],[3.722,2.75,'gallery','Gallery','EXHIBITIONS']],
   2:[[0,3.27,'out','Quadrangle','WEST DOORS']],
   3:[[0,3.74,'commons','Dining Hall & Commons','SIX TABLES']]
 },[2,3],{floorColor:0x908476,dado:.78,roof:0xb9885f});
 wall(0,()=>{moon(0,2.85,.34,2.094);for(const t of both)lantern(t*2.65,2.65,.857,.359,true,1.9)});
 wall(1,()=>{picture(0,2.32,.31,3.38,1.94,1,'council');chest(0,.71,3.26);vase(-1.16,.789,.735,.586);open(0,.789,.743,-.12,.67,'council');stack(1.156,.789,.821)});
 for(const t of both){
   for(const u of both){
     column(t*4.4,u*3.64,H+.26,.21,2.23);
     at(t*4.4,0,u*3.64,0,()=>{
       lantern(t*1.414,3.13,0,.382,true,1.62);
       for(const j of both){
        curve([0,H-.32,0],[j*1.09,H+.734,0],[j*2.17,H+.812,0],[j*4,H+.517,0],.094,tea,M.lacquer,11);
       }
     });
   }
   b(t*4.4,H+.307,0,.362,.292,13.976,smoke);
   b(0,H+.167,t*3.64,15.86,.278,.342,walnut);
   b(0,H+.021,t*3.64,15.74,.029,.351,bronze,M.brass);
   for(let j=0;j<5;j++)cluster(k,t*(2.87+.745*j),5.08,-3.672,.921,1.207,3,.132*t,.38,.131*t,.881);
   wall(3,()=>{
      desk(t*4.78,.917,3.78,.785,.444);
      for(const v of [-1,0,1]){
        mat(t*4.78+v*1.12,.447,.929,.818,.626,tea,v===0?M.silk:M.indigo);
        seat(t*4.78+v*1.12,.929,6,1.176,'Hall bench',t*4.78+v*1.12,1.99,.58,.8,.677);
      }
   });
   wall(2,()=>{
      chest(t*5.066,.731,4.938,.719,.63,7);vase(t*6.802,.722,.739,.91,jade);
      stack(t*3.426,.72,.72,3);scroll(t*4.78,.718,.74);
      lantern(t*4.13,2.55,.96,.296,true,1.26);
      tag(t*5.398,1.581,.411,2.712,.523,t<0?'Lectures and pictures':'Meals and games',t<0?'EAST GALLERY':'WEST WALK','#214343',0,{folio:t<0?'lectures':'games'});
   });
 }
 // Recessed octagonal basin enclosing the living courtyard tree.
 at(0,0,-.593,0,()=>{
    cyl(0,.135,0,2.062,.268,rock,M.stone,8,0,0,.98);
    cyl(0,.25,0,1.94,.043,0x2a7877,M.mirror,48);
    for(let i=0;i<8;i++)at(0,0,0,i*PI/4+PI/8,()=>{
       b(0,.329,1.866,1.586,.179,.204,rock,M.stone);
       b(0,.397,1.869,1.567,.029,.214,gold,M.brass);
       b(0,.462,1.866,1.602,.101,.29,smoke);
       for(let l=0;l<3;l++){
         const x=(l-1)*.305,r=1.257+rand()*.27;
         cyl(x,.278,r,.118,.013,jade,M.jade,9);
         if(l===i%3)for(let j=0;j<5;j++){const a=j*TAU/5;orb(x+.064*Math.sin(a),.313,r+.064*Math.cos(a),.036,.051,.081,0xffaca9,M.silk,6,a,0,-.42);}
       }
       if(i%2===0)lantern(0,.735,1.87,.192,false,.877,0x88efdb);
    });
    tree(0,.26,0,1.105,4.49,0xdd8b99);
    block(0,0,3.98,3.98,.58);
    exhibit(0,1.37,0,1.889,1.91,1.89,'commons');
    for(let j=0;j<9;j++){
       const t=j*TAU/9;
       star(2.16*Math.cos(t),3.744+.29*Math.sin(t*3),2.16*Math.sin(t),.957);
    }
    light(0,5.456,0,7.22,2.3,[.49,.79,1]);
 });
 // The first sightline is the flowering tree. Directions live at the doors.
 for(const t of both){
   at(4.39*t,0,4.04,0,()=>{
     vase(0,0,0,.845,t>0?tea:jade);
     block(0,0,.56,.59,1.194);
   });
 }
 rug(0,4.079,3.192,5.49,0x244a42);
}
const foyerDoor=[0,2.57,'foyer','Great Hall','RETURN TO THE FOYER'];
function board(k,c,x,z,w,y,h,key,title,subtitle,pattern=0){
 const {b,tag,orb,ring,beam,block,exhibit}=k;
 b(x,y,z,w+.254,h+.244,.126,walnut);
 b(x,y,z+.07,w+.074,h+.074,.041,bronze,M.brass);
 b(x,y,z+.111,w,h,.06,pattern===2?0x223049:0x123631,M.plaster);
 b(x,y-h/2-.054,z+.147,w+.22,.069,.296,cedar);
 for(let i=0;i<4;i++)b(x-w/4+i*.226,y-h/2+.011,z+.201,.164,.046,.058,i===0?gold:cream,M.plaster,0,0,.075*i);
 tag(x,y+.244*h,z+.154,w*.76,h*.344,title,subtitle,pattern===2?'#212e42':'#163635',0,{folio:key});
 const line=(x1,y1,x2,y2,col=cream)=>beam([x+x1,y+y1,z+.154],[x+x2,y+y2,z+.154],.016,col,M.paper);
 if(pattern===0){
   for(let t=-1;t<=1;t++){
     const r=h*.156,q=t*w*.269;
     ring(x+q,y-h*.181,z+.162,r,.012,rice,M.paper,0,0,TAU,28);
     line(q-r,-h*.181,q+r,-h*.181,gold);
     line(q,-h*.181,q+r*Math.cos(t+1.1),-h*.181+r*Math.sin(t+1.1),jade);
     if(t!==1)line(q+r*1.285,-h*.181,q+w*.269-r*1.285,-h*.181);
   }
 }else{
   for(let t=-1;t<=1;t++){
     const q=t*w*.25,r=h*.145;
     for(const j of both){line(q+r*j,-h*.337,q,-.034,gold);line(q+j*r,-h*.34,q+r*j*.72,-h*.152)}
     line(q-r,-h*.337,q+r,-h*.337);
     line(q-r*.72,-h*.152,q+r*.72,-h*.152,0x8cdabc);
   }
 }
 exhibit(x,y,z+.155,w,h,.136,key);
}
function classroom(k,c,f){
 const {W,D,H,b,at,tag,orb,beam,cyl,ring,weight,light}=k;
 const {walls,wall,lantern,picture}=c;
 const {desk,stack,chair,open,scroll,brush,cup,vase,chest,shelves,tree}=f;
 const blue=k.id==='fold';
 walls({2:[foyerDoor]},[1,3],{floor:blue?M.floor:M.slate,floorColor:blue?0x977258:0x9d9483,frost:blue});
 wall(0,()=>{
   board(k,c,0,.348,5.14,2.075,1.913,blue?'fold':'circle',blue?'A fold across a square':'How far around the lid?',blue?'CLASSROOM II     •     PAPER STUDIO':'CLASSROOM I     •     CIRCLE AND THREAD',blue?1:0);
   for(const t of both){
     picture(t*4.159,2.147,.288,1.361,1.361,t<0?18:19,t<0?'qiao':'beetle');
     chest(4.141*t,.724,1.95,.819,.725);
     stack(4.57*t,.82,.769,4);
     vase(3.687*t,.822,.713,.578,t===1?jade:lapis);
   }
 });
 wall(2,()=>{for(const t of both){
    shelves(t*3.765,.523,2.776,2.087,3,blue?'drawers':'books');
    if(blue)k.plane(t*3.765,2.72,.291,2.64,1.133,cream,M.inlay);
 }});
 desk(0,-3.564,2.673,1.024,.81);open(.635,.812,-3.512,0,.56,blue?'fold':'circle');brush(1.102,.812,-3.774);
 if(!blue){
   for(const j of [0,1]){
      cyl(-.827+.626*j,.854,-3.493,.238-.051*j,.073,0x8eaa92,M.celadon,28);
      ring(-.827+.626*j,.901,-3.493,.234-.051*j,.015,0xffc444,M.silk,half);
   }
 }else{
   for(let j=0;j<3;j++){
      const x=-1.12+j*.435;
      for(const t of both)b(x+.103*t,.812+t*.031+j*.064,-3.484,.23,.018,.391,t<0?0x73bca4:0xfdd47a,M.paper,.02,t*-.26*j);
   }
 }
 for(const t of both){
   if(blue){
     at(t*2.789,0,.581,t*half,()=>{
        desk(0,0,4.75,1.47,.746,true,amber);
        for(const side of both)at(0,0,0,side<0?PI:0,()=>{
          for(let n=-1;n<=1;n++){
             const xx=n*1.474;
             chair(xx,1.148,0,'Paper studio • workbench');
             b(xx,.751,.392,.82,.008,.54,0x254236,M.cloth);
             b(xx+.112,.765,.378,.332,.008,.332,n===1?0xdb8864:0xc5b68a,M.paper,.124);
             b(xx-.113,.781,.39,.246,.007,.245,n===1?0x72b9ac:0xecc590,M.paper,PI/4);
             b(xx-.475,.773,.399,.021,.019,.362,red,M.lacquer,-.178);
             b(xx+.543,.769,.382,.074,.013,.528,oak);
             for(let j=0;j<16;j++)b(xx+.529,.776,.179+.027*j,j%5?.034:.053,.003,.003,ink,M.plain);
             k.exhibit(xx,.785,.346,.76,.125,.601,'fold');
          }
        });
        for(const i of both){
          lantern(i*1.451,3.048,0,.308,true,1.61);
          stack(i*1.266,.751,-.031,3,.279);
        }
        brush(0,.752,0);
     });
     // A hanging flight of pleated paper birds. One wing picks up the brass vein.
     for(let i=0;i<7;i++){
       const x=t*(1.157+.453*i),z=3.045-i*.801,y=2.831+.46*Math.sin(i*1.52);
       at(x,y,z,i*.757,()=>{
          b(0,(4.8-y)*.5,0,.009,4.8-y,.009,gold,M.brass);
          const col=i%3===0?0xe3ad4c:i%3===1?0x82b3ac:cream;
          for(const n of both){
             for(let j=0;j<3;j++)b(n*(.116+.025*j),.051,.067*(j-1),.305-.045*j,.016,.079,col,M.paper,-n*.29,n*.59);
             k.beam([0,0,0],[0,n*.184,n*.218],.05,col,M.paper,.028);
          }
          b(0,.191,.259,.041,.026,.135,gold,M.paper,0,0,.18);
          k.exhibit(0,.067,0,.523,.384,.485,'fold');
       });
     }
     continue;
   }
   for(const [j,z] of [-1.241,1.996].entries()){
     const x=(blue?2.653:2.291)*t;
     at(x,0,z,blue?.227*t:0,()=>{
       desk(0,0,blue?3.531:3.154,.938,.748,true,blue?0x9b583d:0xad7043);
       for(let i=-1;i<=1;i++){
         const xx=i*(blue?1.15:.99);
         chair(xx,.927,0,(blue?'Paper studio':'Seminar')+' • '+(j===0?'front':'back')+' table',true,.751,blue?M.indigo:M.silk);
         if((j+i+t)%2)open(xx,.751,.104,i*.042,.501,blue?'fold':'circle');else scroll(xx,.751,.039,.61,i*.115);
         if(blue){
           b(xx-.053,.754,-.264,.211,.006,.212,i===1?0xdb8860:0xc5b68a,M.paper,PI*.25);
           b(xx-.378,.762,.091,.014,.018,.366,red,M.lacquer,.154);
         }else cup(xx-.369,.749,.103);
       }
       brush(.436,.748,-.25);stack(-1.11,.75,-.245,2,.32);
       lantern(0,2.841,0,.316,true,1.58);
     });
   }
   lantern(2.196*t,2.785,-3.611,.289,true,1.695);
 }
}

function lecture(k,c,f){
 const {W,D,H,b,at,tag,exhibit,light,plane,block}=k;
 const {walls,wall,column,lantern,picture,curve,plume}=c;
 const {chair,chest,desk,rug,open,vase,tree,stack,scroll}=f;
 k.sun=[.806,.68,.058,1.1,.729,.47];k.ambient=[.374,.285,.253];
 walls({2:[foyerDoor],3:[[-5.473,2.452,'gallery','Gallery','PICTURE WALK']]},[1,3],{frost:true,dado:1.312,floor:M.floor,floorColor:0x986647});
 wall(0,()=>{
    // An unoccupied podium faces the audience. The first slide is a public illustration.
    picture(0,3.231,.324,5.62,3.241,2,'lectures');
    tag(0,1.023,.41,3.921,.657,'The visiting lecturer','PUBLIC STORY   •   OPEN PROGRAMME','#552b26',0,{folio:'lectures'});
    for(const t of both){
      b(t*3.415,2.742,.374,.54,4.32,.118,0x983721,M.silk);for(const u of both)b(t*3.415+u*.247,2.742,.431,.016,4.32,.015,gold,M.brass);
      plume(t*3.415,3.242,.454,0,gold,1.381);
      chest(t*5.78,1.031,2.96,.76,.76,5);
      vase(t*4.78,.767,.883,.78,t<0?tea:jade);stack(t*5.66,.76,1.091,4,.394);scroll(t*6.78,.76,1.141);
      picture(t*5.875,2.493,.277,2.388,2.388,t>0?18:9,t>0?'qiao':'ash');
    }
 });
 rug(0,2.331,2.467,10.697,red);rug(0,-5.853,8.39,3.44,red);
 for(const t of both){
    for(const z of [-4.381,1.442,5.421])column(t*5.882,z,H,.196,1.842);
    b(t*5.882,H-.064,0,.312,.269,16.2,smoke);
    for(let j=0;j<5;j++){
      const z=-2.62+j*1.83;
      b(t*3.331,.033,z-.294,3.974,.049,.143,tea,M.lacquer);
      for(let i=0;i<4;i++){
        const x=t*(1.713+i*1.08+.148*(j%2));
        chair(x,z,0,'Lecture • row '+(j+1),true,.818,(i+j)%3===0?M.indigo:M.silk);
      }
      lantern(t*3.29,3.656,z,.334,true,1.56);
    }
    lantern(t*3.29,3.714,-5.631,.416,true,1.96);
    wall(2,()=>{
      picture(t*4.453,2.523,.286,3.29,1.729,t<0?3:5,'oracle');
      tag(t*4.453,1.158,.42,2.24,.417,t<0?'The Night Reader':'A knock at the lab','VISIT THE GALLERY','#50312d',0,{to:'gallery'});
    });
 }
 b(.0,.548,-5.571,1.228,1.096,.763,cedar);block(0,-5.571,1.427,.861,1.152);
 b(0,.57,-5.181,.988,.854,.049,red,M.lacquer);
 c.plume(0,.484,-5.128,0,gold,1.593);
 b(0,1.116,-5.571,1.489,.096,.954,walnut);open(.139,1.176,-5.57,PI,.559,'lectures');f.cup(-.476,1.178,-5.611);
 // Speaker position is a useful bookmark without implying anybody is giving a talk.
 k.seat(0,-6.647,6,1.572,'At the lectern',1.458,-6.629,.606,.72,.63);
 for(const x of [-1.263,0,1.263])lantern(x,4.415,5.141,.398,true,1.849);
}
function gallery(k,c,f){
 const {b,at,tag,block,seat,light}=k;
 const {walls,wall,column,lantern,picture,star}=c;
 const {desk,mat,stack,open,scroll,vase,tree,rug}=f;
 k.ambient=[.407,.396,.371];k.sky=[.59,.634,.721];k.sun=[-.95,.23,.16,.76,.789,.83];
 walls({2:[foyerDoor],1:[[.0,2.649,'lecture','Lecture Hall','GUEST TALKS']]},[],{floorColor:0x9b9689,plaster:0xe7ddc9,dado:.437,roof:0x948069});
 function hanging(x,w,h,index,key,title,caption){
    picture(x,2.313,.324,w,h,index,key);
    tag(x,1.953-h*.5,.404,Math.min(w,2.34),.309,title,caption,'#4a3130',0,{folio:key});
    light(x,3.864,1.143,.688,.42,[1.22,.92,.63]);
 }
 wall(0,()=>{
   hanging(-4.583,3.72,1.879,3,'oracle','The Oracle','AFTER HOURS');
   hanging(0,4.026,2.136,4,'glove','A careful hand','THE NIGHT READER');
   hanging(4.583,3.72,1.879,5,'knock','The door','LABORATORY');
 });
 wall(3,()=>{
   hanging(-4.07,2.936,1.987,6,'sunny','On the court','THE QUADRANGLE');
   hanging(.0,3.686,2.11,0,'bakery','A field trip','THE INDUSTRIAL BAKERY');
   hanging(4.07,2.936,1.987,7,'rally','In the margin','THE VOLLEYBALL TOURNAMENT');
 });
 for(const t of both){
   wall(2,()=>hanging(t*4.238,3.353,2.325,t<0?2:1,t<0?'lectures':'council',t<0?'A change of lecturer':'Council','SCHOOL STORIES'));
   wall(1,()=>hanging(t*3.914,2.287,2.287,t<0?8:9,t<0?'lionel':'ash',t<0?'Lionel':'Ash-Watcher','PORTRAIT ROOM'));
   // Double-sided portrait screens and two low viewing benches.
   at(t*3.267,0,-.063,t*.252,()=>{
     b(0,1.523,0,2.693,3.029,.136,tea,M.lacquer);
     b(0,3.073,0,2.888,.093,.261,gold,M.brass);block(0,0,2.814,.666,3.171);
     for(const v of both){
       b(v*1.346,1.539,0,.112,3.069,.209,walnut);b(v*1.194,.097,0,.24,.188,.77,smoke);
       at(0,0,0,v===1?0:PI,()=>{
         const i=(v===1?0:2)+(t<0?0:1),key=['aster','moth','heap','null'][i];
         picture(0,1.758,.133,1.894,1.894,[10,12,11,13][i],key);
         tag(0,.461,.178,1.878,.322,['Aster','Moth','Heap-Dog','Old Null'][i],'PORTRAIT   •   '+(i+1),'#36252a',0,{folio:key});
         lantern(0,3.532,.814,.251,true,1.63);
       });
     }
   });
   for(const n of [-1,1]){
      desk(t*3.652,n*2.864,2.577,.69,.406,true);
      for(const j of both){
        const x=t*3.652+j*.576;
        mat(x,.405,n*2.864,.849,.603,tea,M.indigo);
        seat(x,n*2.864,n<0?0:6,1.143,'Gallery bench',x,n*3.866,.553,.958,.67);
      }
   }
   for(const n of [-1,1])lantern(t*5.581,3.316,n*3.926,.283,true,1.67);
 }
 desk(0,0,1.453,.866,.766);
 open(0,.77,.129,0,.67,'gallery');scroll(0,.77,-.262,.659);vase(-.552,.773,0,.459,jade);
 lantern(0,3.3,0,.396,true,2.148);
}
function commons(k,c,f){
 const {b,cyl,orb,at,tag,seat,ring,block,weight,exhibit,rand,pick,light}=k;
 const {walls,wall,lantern,column,plume,picture}=c;
 const {desk,stool,mat,shelves,chair,cup,open,stack,scroll,vase}=f;
 k.path=[-2.97,6.582,0];
 k.sun=[.952,.224,.081,1.91,1.061,.514];k.ambient=[.462,.369,.297];
 walls({2:[foyerDoor]},[1,3],{floorColor:0xa09076,roof:0xc6874f});
 function steamer(x,y,z,h=2){
   for(let i=0;i<h;i++){
     cyl(x,y+.093+.163*i,z,.316,.161,0xc28a49,M.wood,18);
     for(const u of both)cyl(x,y+.093+.163*i+.055*u,z,.322,.023,0x996134,M.wood,18);
   }
   cyl(x,y+.173*h,z,.279,.022,0x714133,M.wood,16);
   for(let j=0;j<7;j++){
     const u=x+(j?Math.sin(j*PI/3)*.19:0),v=z+(j?Math.cos(j*PI/3)*.19:0);
     orb(u,y+.058+.173*h,v,.086,.072,.086,0xffe5b7,M.celadon,7);
     cyl(u,y+.131+.173*h,v,.022,.022,0xe9ce96,M.paper,6);
   }
 }
 function goban(x,y,z){
   b(x,y+.05,z,1.062,.09,1.062,oak);
   for(let i=-6;i<=6;i++)for(let j=0;j<2;j++)b(x+i*.076*j,y+.096,z+i*.076*(1-j),j?.004:.936,.002,j?.936:.004,ink,M.plain);
   for(const t of both){
     cyl(x+t*.693,y+.073,z,.127,.139,walnut,M.wood,10);
     for(let i=0;i<14;i++){
       const u=x+(.076*t)*((i+5)%9-4),v=z+t*.076*(1+i%4);
       orb(u,y+.116,v,.037,.025,.037,t<0?0x1a2525:0xfff3ce,M.celadon,7);
     }
   }
   exhibit(x,y+.12,z,1.084,.19,1.073,'games');
 }
 // Six independent circles of eight. Each rise point lies on its own outer radius.
 for(const x of [-6.041,0,6.041])for(const z of [-2.356,3.266]){
    at(x,0,z,0,()=>{
       cyl(0,.063,0,.66,.122,walnut,M.wood,16,0,0,.88);
       cyl(0,.383,0,.37,.638,smoke,M.wood,12,0,0,.85);
       cyl(0,.687,0,1.223,.118,walnut,M.wood,36);
       cyl(0,.735,0,1.232,.019,bronze,M.brass,36);
       cyl(0,.755,0,1.247,.046,cedar,M.wood,36);
       ring(0,.779,0,1.162,.008,bronze,M.brass,half,0,TAU,38);
       block(0,0,2.374,2.374,.779);
       const game=x>1&&z>1,study=x<0&&z>1;
       for(let i=0;i<8;i++)at(0,0,0,TAU*i/8,()=>{
         stool(0,1.647,0,game?'The Go table':study?'Study circle':'Dining stool',.762);
         if(game)return;
         if(study){
           if(i%3===0)open(0,.779,.938,-.075,.464,'bakery');
           else if(i%2===0)stack(0,.78,.969,2,.268);else scroll(-.041,.782,.949,.421,.073);
           cup(.319,.781,.937,.061);
         }else weight(.58,()=>{
           b(0,.784,.956,.523,.007,.392,i%2?0x29433f:0x853924,M.cloth);
           cyl(0,.8,.928,.149,.027,0xe8d5aa,M.celadon,12);
           cyl(0,.837,.928,.091,.074,0x628985,M.celadon,10,0,0,1.334);
           cyl(0,.875,.928,.104,.009,i%2?0xd18138:0xe4dab0,M.plain,10);
           cup(-.191,.791,.854,.051);
           for(const t of both)b(.206+t*.013,.799,.97,.009,.009,.371,t>0?ink:oak,M.wood,.12);
         });
       });
       if(game)goban(0,.781,0);
       else if(study)vase(0,.779,0,.61);
       else {
         steamer(0,.779,0,1+(x===0));
         for(const t of both){
           cyl(.49*t,.798,0,.184,.036,0x92afa2,M.celadon,12);
           for(let i=0;i<6;i++)orb(.49*t+Math.sin(i*1.9)*.103,.869+rand()*.016,Math.cos(i*2.23)*.09,.064,.051,.054,pick([0xdf8f2d,0xb24922,0x527640]),M.celadon,6);
         }
       }
       lantern(0,3.271,0,.478,true,2.945);
    });
 }
 for(const t of both){
   column(t*3.027,.398,5.416,.192,2.536);
   wall(2,()=>{shelves(t*5.426,.549,5.945,2.764,4,'game');tag(t*5.426,2.41,.902,2.334,.384,t>0?'Game shelf':'After supper',t>0?'GO   •   13 × 13':'READING AT THE TABLE','#552b29',0,{folio:'games'})});
 }
 // Kitchen with open serving hatch and shelves of dishes behind.
 wall(0,()=>{
   for(const t of both){
      k.plane(t*7.286,3.806,.328,4.438,1.32,cream,M.inlay);
      shelves(t*7.282,.58,4.779,3.087,5,'drawers');
      for(const j of [-1,0,1]){
        const x=t*2.687+j*1.394;
        b(x,1.799,.35,1.376,3.465,.135,0xab997d,M.stone);
        b(x,.548,.916,1.29,1.046,.873,smoke);b(x,1.085,.91,1.348,.062,.878,rock,M.stone);
        if(j===0){
          steamer(x,1.115,.839,4);
          for(let i=0;i<4;i++)cyl(x+.465,1.137+.034*i,.831,.145,.036,cream,M.celadon,9);
        }else{
          b(x,2.62,.639,1.393,.101,.503,walnut);
          for(let i=0;i<3;i++){
            const a=x+(i-1)*.411;
            cyl(a,2.777,.703,.144,.22,j<0?jade:walnut,M.celadon,10);
            ring(a,2.158,.74,.144,.018,gold,M.brass);
            b(a,2.434,.74,.042,.28,.052,bronze,M.brass);
          }
          cyl(x,1.172,.981,.341,.121,ink,M.stone,14,0,0,1.27);cyl(x,1.246,.981,.308,.042,0x845027,M.jade,12);
        }
      }
   }
   block(0,1.515,10.32,2.904,1.127);
   b(0,.506,2.379,10.384,.999,.91,cedar);
   for(let i=-5;i<6;i++)b(.912*i,.54,2.862,.829,.679,.091,i%2?0x843522:0x69281c,M.lacquer);
   b(0,1.038,2.39,10.528,.117,1.003,walnut);b(0,.948,2.884,10.521,.034,.046,gold,M.brass);
   b(0,3.231,2.462,10.526,.261,.348,walnut);
   for(const t of both){
      column(t*5.122,2.462,4.796,.163,1.416,false);
      column(t*1.458,2.462,4.647,.14,1.176,false);
      for(const d of [2.163,3.513,4.597])lantern(d*t,2.745,2.592,.246,true,.954);
      steamer(t*2.785,1.112,2.43,3);
      steamer(t*3.611,1.112,2.37,2);
      for(let n=0;n<4;n++)cyl(t*4.499,1.161+.063*n,2.48,.206,.092,0xbecba7,M.celadon,10,0,0,1.27);
   }
   tag(0,3.358,2.716,3.768,.665,'The common table','食堂   •   DINING HALL','#652c28',0,{folio:'commons'});
   picture(0,2.134,.396,2.137,1.133,0,'bakery');
   for(let j=-1;j<2;j++){
      b(j*.463,1.135,2.517,.409,.062,.429,amber,M.wood);
      orb(j*.463,1.256,2.517,.193,.128,.153,0xd88b38,M.wood,12);
      for(let i=-1;i<2;i++)b(j*.463+i*.068,1.378,2.517,.021,.009,.121,rice,M.cloth,.446);
   }
   exhibit(0,1.31,2.517,1.38,.455,.758,'bakery');
 });
}
