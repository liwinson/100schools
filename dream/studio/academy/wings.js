import {MAT as M,ink,smoke,walnut,cedar,amber,oak,gold,bronze,red,tea,jade,lapis,rice,cream,PI,TAU,half} from './joinery.js';
import {bookcase} from './monographs.js';
import {cluster} from './leaves.js';

const both=[-1,1];
// The pages here are impressions pulled from a block. Seen from the aisle,
// the bindings on the line suggest the path of a little flock in flight.
function print(k,x,y,z,a,j){
 const {b,orb,at}=k;
 at(x,y,z,a,()=>{
   b(0,0,0,.549,.789,.009,0xffe9ad,M.paper);
   b(0,.406,.003,.093,.137,.041,cedar);
   b(0,.389,.026,.036,.041,.013,bronze,M.brass);
   for(const t of both)b(t*.237,0,.009,.005,.707,.004,red);
   const col=j%2?0x35565e:0x873721;
   for(let n=0;n<3;n++)for(const t of both)b(-.143+.131*n+.039*t,.087+.113*Math.cos(j+n),.014,.089,.013,.009,col,M.lacquer,0,-.43*t+.27*Math.sin(j*1.37+n*2));
   orb(.048,.212,.013,.074,.074,.006,red,M.lacquer);
   for(let r=0;r<7;r++)b(.181-.056*r,-.227+.018*(r%3),.009,.013,.154-.029*(r%3),.004,col);
   b(-.165,-.288,.021,.057,.057,.011,red,M.lacquer);
 },.027*Math.sin(j*3.33));
}
export function press(k,c,f){
 const {b,cyl,tag,hit,at,light,beam,exhibit}=k;
 const {walls,wall,star,lantern,column,moon}=c;
 const {shelves,scroll,open,chair,stool,desk,vase,brush,stack,cup,rug}=f;
 k.sun=[-.56,.67,.457,1.83,1.21,.795];
 walls({2:[[0,2.421,'script','Scriptorium']]},[3,1],{floor:M.slate,dado:.81,floorColor:0xab8b71,plaster:0xffdaa8});
 wall(0,()=>{
   moon(.05,2.299,.317,1.631);
   for(const t of both){
     shelves(t*3.834,.603,2.999,3.377,5,'drawers');
     bookcase(k,t*3.834,.603,2.999,3.377,t<0?'drafts':'experiments',t<0?'Drafts':'Experiments');
     column(1.955*t,.581,4.27,.152,1.58);
     lantern(2.25*t,2.687,1.24,.328,true,1.64);
   }
   desk(0,1.393,2.81,1.15,.814,true);
   // Slatted drying rack and old rubbing brush.
   for(let n=0;n<8;n++)b(0,.838+n*.069,1.173,1.566,.032,.571,n%2?walnut:amber);
   for(const t of both)b(t*.687,1.103,1.21,.069,.584,.671,ink);
   b(0,1.344,1.214,1.214,.046,.517,rice,M.paper);
   for(let i=-2;i<=2;i++)b(i*.19,1.372,1.218,.119,.012,.409,lapis,M.lacquer);
   scroll(-.332,.814,1.762,.76,.18);brush(1.037,.814,1.304);vase(-1.125,.832,1.292,.612);
   tag(0,.569,2.001,1.61,.309,'API','','#365250',0,{folio:'api'});
   exhibit(0,1.047,1.657,1.66,.658,.711,'api');
 });
 for(const t of both){
   wall(2,()=>{
     shelves(3.689*t,.585,3.161,3.18,5);
     bookcase(k,3.689*t,.585,3.161,3.18,t<0?'history':'archives',t<0?'Annals':'Text archive');
   });
   // A print table each for setting type and taking a first impression.
   at(t*2.695,0,.425,t*half,()=>{
     desk(0,0,3.999,1.334,.836,true,0x9c5634);
     for(const n of both){
       stool(n*1.093,1.17,0,'Printmaker’s bench');
       open(1.071*n,.837,.373,.082*n,.542,t<0?'drafts':'experiments');
       brush(n*1.793,.839,-.219);stack(n*1.664,.839,.319,3,.332);
       b(n*.993,.864,-.275,1.191,.051,.533,smoke);
       for(let i=0;i<9;i++)for(let j=0;j<3;j++){
         const x=.479+i*.129,z=-.426+j*.147;
         b(x*n,.926,z,.113,.094,.131,(i+j)%3?amber:cedar);
         b(x*n,.975,z,.068,.006,.094,(i+2*j)%3?ink:0xb2331e);
       }
     }
     // A hefty handled baren beside the tray.
     cyl(0,.868,.328,.175,.058,ink,M.stone,24);
     cyl(0,.927,.328,.158,.071,red,M.lacquer,24);
     b(0,.998,.328,.232,.091,.073,bronze,M.brass);
     lantern(.003,2.86,-.076,.333,true,1.757);
   });
   wall(t<0?3:1,()=>{
     beam([-3.92,3.128,.461],[3.92,3.128,.461],.017,bronze,M.brass);
     for(let i=-4;i<=4;i++)print(k,i*.83,2.706,.463,.09*Math.sin(i),i+4);
     cluster(k,-2.145,3.45,.58,2.497,1.411,3,.139,.184,.231,.945);
     cluster(k,2.61,3.51,.58,1.807,1.312,3,.071,.298,-.215,.934);
   });
 }
 rug(0,.57,1.873,5.484,0x803a28);lantern(0,3.576,1.175,.427,true,2.54);
}
export function lexicon(k,c,f){
 const {at,b,cyl,tag,exhibit,block,beam,ring}=k;
 const {walls,wall,lantern,star,moon,column,picture}=c;
 const {desk,scroll,shelves,vase,cup,stack,brush,open,chair,tree,rug}=f;
 k.sun=[.89,.51,.2,1.52,1.28,.836];
 walls({2:[[0,2.361,'script','Scriptorium']]},[0,3],{floor:M.floor,dado:.688,floorColor:0xb87d54,plaster:0xe5d5ab});
 wall(0,()=>{
    // Two suspended open circles, one larger than the other. Their
    // intersection is the small area of agreement between two readings.
    for(const t of both){
      ring(.716*t,2.344,.461,1.307+.149*t,.079,tea,M.lacquer,0,0,TAU,44);
      ring(.716*t,2.344,.55,1.242+.149*t,.016,gold,M.brass,0,0,TAU,44);
      for(const n of both)beam([.716*t+.48*n,3.551+.14*t,.472],[.716*t+.48*n,4.28,.472],.021,bronze,M.brass);
      if(t>0)star(.039,2.395,.671,1.543);
      column(2.682*t,.707,4.287,.168,1.86);
      lantern(2.227*t,2.653,1.153,.313,true,1.433,0xffc97a);
      tree(4.061*t,0,1.354,.59,2.453,t===1?0xf5bd86:0x9cba90);
    }
    desk(0,1.281,3.764,1.179,.767);
    for(const t of both){
       chair(.938*t,2.441,0,'Translation desk');
       open(t*.919,.77,1.481,.164*t,.657,t===1?'glossary':'translation');
       brush(t*1.641,.768,.997);stack(t*1.187,.768,.865,3,.277);cup(t*.299,.773,1.561);
    }
    tag(0,.615,1.891,1.89,.301,'Translation','','#233639',0,{folio:'translation'});
    lantern(0,1.053,1.121,.195,false,.941);
 });
 wall(1,()=>{
    for(const t of both){
      shelves(2.759*t,.584,4.132,3.612,6,t<0?'drawers':'books');
      bookcase(k,2.759*t,.584,4.132,3.612,t<0?'notes':'quad',t<0?'Guidance':'Fables');
      cluster(k,2.811*t,3.857,.855,2.63,1.389,3,.08,.241,t*.107,.85);
    }
 });
 wall(3,()=>{
   desk(0,1.076,4.571,1.12,.857,true,walnut);
   for(const t of both){
     chair(1.19*t,2.146,0,'Window desk');scroll(1.79*t,.862,.848,.555);
     open(t*1.203,.861,1.209,.078*t,.667,t<0?'quiz':'glossary');
     cup(t*.693,.859,1.067);lantern(t*1.381,2.702,1.164,.312,true,1.577);
   }
   vase(0,.861,.852,.777,0x719999);brush(.328,.863,1.387);
 });
 for(const t of both){
   wall(2,()=>{
     picture(t*3.592,2.341,.272,2.174,1.997,t<0?12:14,t<0?'council':'query');
     f.chest(t*3.598,.817,2.809);stack(t*3.382,.786,.883,3);
     tag(t*3.592,.509,1.188,1.437,.283,t<0?'Quiz shelf':'Glossary','','#47342c',0,{folio:t<0?'quiz':'glossary'});
   });
   lantern(2.034*t,3.343,.73,.409,true,2.018);
 }
 // Portable study table. Two editions of one essay lie face to face.
 rug(.978,1.023,3.344,4.567,0x234257);
 at(1.128,0,.526,half,()=>{
    desk(0,0,3.147,1.165,.767,true,0xa1664b);
    for(const t of both)at(0,0,0,t===1?0:PI,()=>{
       chair(.627,1.037,0,'Collation table');
       open(.628,.769,.301,-.154,.589,t<0?'trust':'openi');
       stack(-1.231,.771,.211,5,.309);brush(-.635,.769,.284);
    });
    lantern(0,1.061,0,.204,false,1.389);
 });
}
