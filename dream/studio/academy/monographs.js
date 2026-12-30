import {bronze,gold,rice,MAT as M} from './joinery.js';
// The whole case is a target. A little pale open book on the ledge is
// recognisably different from the illuminated walk-through door symbol.
export function bookcase(k,x,z,w,h,shelf,heading=''){
 const y=Math.min(h-.33,2.258),v=z+.355;
 k.hit(x,h*.51,v,w-.036,h*.948,.133,{shelf});
 if(heading)k.tag(x,y,v+.098,Math.min(w*.777,1.629),.307,heading,'','#173c39',0,{shelf});
 k.at(x,1.232,v+.023,0,()=>{
   k.b(0,0,0,.496,.334,.036,0x194542,M.lacquer);
   for(const t of [-1,1]){
     k.b(t*.094,.01,.033,.163,.186,.023,gold,M.brass,0,t*.114);
     k.b(t*.091,.024,.049,.148,.164,.019,rice,M.paper,0,t*.114);
     for(let i=0;i<3;i++)k.b(t*.09,.063-i*.043,.062,.079,.01,.007,bronze,M.brass,0,t*.114);
   }
   k.b(0,-.066,.077,.014,.121,.012,0xc76436,M.lacquer);
 });
}
