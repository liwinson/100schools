import {MAT as M,ink,walnut,smoke,oak,amber,tea,red,cream,gold,bronze,jade,rice,PI,half} from './joinery.js';

// The gallery shares Tea's world coordinates and picking space. Its own
// light map lets us preserve the approved measured UVs on the original set.
export function passage(k,c,f){
 const {at,b,beam,tag,light,plane,hit,ring,cyl}=k;
 k.path=[4.81,-6.76,3];
 k.strength=1.11;
 const s=[-1,1],north=-9.22;
 b(0,-.084,-7.49,13.28,.161,3.49,0x956246,M.floor);
 hit(0,-.036,-7.49,13.21,.068,3.49,{floor:true});
 b(0,3.329,-7.49,13.28,.166,3.55,amber);
 for(const z of [-9.1,-7.45,-5.8]){
   b(0,3.174,z,13.4,.166,.22,smoke);
   b(0,3.075,z,13.4,.044,.238,oak);
 }
 for(const x of [-6.5,-4.36,-2.22,-.08,2.06,3.71,5.91,6.52])b(x,3.22,-7.49,.121,.179,3.52,walnut);
 for(const x of [3.91,5.76]){
   b(x,1.577,-5.45,.151,3.154,.68,walnut);
   for(const y of [.146,2.583])b(x,y,-5.45,.172,.041,.719,gold,M.brass);
   b(x,2.763,-5.44,.387,.154,.687,oak);
   for(const dir of s)b(x,2.602,-5.4+dir*.259,.057,.43,.091,bronze,M.brass);
   c.curve([x,2.07,-5.147],[x,2.34,-5.147],[x+(4.82-x)*.51,2.8,-5.147],[4.82,2.82,-5.147],.091,walnut);
 }
 b(4.835,2.99,-5.448,1.93,.41,.625,smoke);
 tag(4.83,2.91,-5.107,1.13,.309,'聽瀾廊','','#18403c');
 b(4.831,.009,-5.6,1.76,.019,.4,oak);
 for(const sign of s){
    at(sign*6.62,0,-7.485,-sign*half,()=>{
      b(0,1.627,-.089,3.58,3.38,.181,0xf3d9b1,M.plaster);
      b(0,.306,0,3.5,.62,.141,smoke);
      c.picture(0,1.679,.1,1.526,1.384,sign===-1?15:4,'window');
      hit(0,1.53,-.08,3.57,3.17,.14,{wall:true});
    });
 }
 b(6.186,1.62,-5.873,.705,3.29,.089,smoke);
 at(-1.357,0,-5.922,PI,()=>{
   b(0,1.62,0,10.51,3.24,.113,0xebd3b3,M.plaster);
   hit(0,1.57,-.026,10.51,3.32,.152,{wall:true});
   for(const y of [.168,.64,2.864,3.05])b(0,y,.083,10.54,.103,.119,walnut);
   for(let i=-2;i<=2;i++){
     b(i*2.09-1.042,1.62,.083,.13,3.24,.248,smoke);
     c.picture(i*2.09,1.677,.117,1.476,1.217,[2,14,17,5,11][i+2],['gardener','window','society','sky','quiet'][i+2]);
   }
   tag(-6.185,2.863,.07,1.24,.31,'茶室','','#402923');
 });
 for(const x of [-5.29,-2.69,-.09,2.51]){
   at(x,0,north,0,()=>{
     plane(0,1.655,-.157,2.675,2.68,0xffffff,M.garden);
     c.lattice(0,2.638,2.374,1.677,true);
     for(const y of [.442,2.92])b(0,y,.021,2.69,.157,.206,walnut);
     b(0,.201,.031,2.668,.408,.187,smoke);
     b(0,.197,.119,2.309,.217,.088,oak);
     b(0,3.069,.019,2.69,.365,.194,tea,M.lacquer);
     b(-1.3,1.6,.021,.153,3.231,.211,walnut);
     light(0,1.669,.272,1.137,1.08,[.69,.87,1]);
     hit(0,1.539,-.08,2.6,3.267,.131,{wall:true});
   });
 }
 at(4.806,0,north,0,()=>{
   c.door(0,1.843,'terrace','Pond patio','',2.923);
   k.targets.at(-1).tag={destination:17};
   b(1.472,1.641,-.01,1,3.27,.183,walnut);
   b(0,3.147,0,2.424,.281,.154,smoke);
 });
 for(const x of [-5.09,-2.28,.12,2.67,4.87])c.lantern(x,2.384,-7.03,.211,true,.69);
 for(const x of [-1.98,-.18]){
   b(x,.097,-7.97,.85,.192,.948,walnut);
   b(x,.19,-7.97,.877,.037,.955,bronze,M.brass);
   f.mat(x,.198,-7.97,.887,.872,tea);
   b(x,.522,-7.552,.862,.487,.133,tea,M.indigo,0,0,-.105);
   hit(x,.388,-7.97,.91,.795,.996,{seat:x<-1?15:16});
 }
 f.desk(-1.08,-7.987,.818,.565,.423,false);
 for(const t of s)f.cup(-1.08+t*.179,.446,-7.936,.068,0x80b9b0);
 f.scroll(-1.127,.477,-8.146,.47,.147);
 f.chest(-5.638,-8.579,1.223,.562,.518,2);
 f.vase(-5.74,.58,-8.55,.675,tea,true);
 f.chest(3.013,-8.641,.854,.625,.55,2);
 f.vase(3.107,.655,-8.594,.388,0x93c1ad,true);
 f.cup(2.772,.672,-8.567);
 b(-1.377,.003,-6.814,9.888,.012,.913,tea,M.indigo);
 for(const t of s)b(-1.377,.011,-6.814+t*.396,9.888,.009,.022,gold,M.brass);
 light(4.83,2.054,-5.677,.75,.79);
}
