import {height} from './topography.js';

// The same vertices drive the sun bake, picking mesh and trail foundations.
export function groundGrid(){
 const x=new Set([-64,64,-30,-20,0,4,16,20,21,38]),z=new Set([-74,54,-61,-49,-40,-36,-19,0,8,24,39]);
 for(let j=-64;j<=64;j++){
   if(j<=-30||j>=4)x.add(j);
   if(j>=-51&&j<-34||j>=8&&j<=14)x.add(j+.5);
   if(j-10< -6||j%4===0)z.add(j-10);
   if(j-10<-49&&j-10>=-63)z.add(j-9.5);
 }
 // The switchback folds back above itself beside the gate. Resolve both shelves
 // in the same picking mesh used for the baked ground and controller rays.
 for(let a=18;a<=30;a+=.25)x.add(a);
 for(let b=-60;b<=-55;b+=.125)z.add(b);
 // Keep the broad eastern hairpin smooth under the mesh as well as the camera.
 for(let a=47;a<=51;a+=.5)x.add(a);
 for(let b=-62;b<=-52;b+=.25)z.add(b);
 const X=Array.from(x).filter(a=>a<=64).sort((a,b)=>a-b);
 const Z=Array.from(z).sort((a,b)=>a-b);
 return {X,Z};
}

// Interpolate the rendered triangles along the diagonal used in sun.js.
// Sample the height at the real mesh corners, especially beside a steep cut.
export function surfaceSampler(){
 const {X,Z}=groundGrid();
 const cache=new Map();
 function corner(i,j){
   const key=j*X.length+i;
   if(!cache.has(key))cache.set(key,height(X[i],Z[j]));
   return cache.get(key);
 }
 return (x,z)=>{
   const i=X.findIndex(v=>v>x)-1,j=Z.findIndex(v=>v>z)-1;
   if(i<0||j<0)throw Error('Trail sample outside terrain');
   const u=(x-X[i])/(X[i+1]-X[i]),v=(z-Z[j])/(Z[j+1]-Z[j]);
   const a=corner(i+1,j),b=corner(i,j+1);
   return u+v<=1 ? (1-u-v)*corner(i,j)+u*a+v*b :
                    (u+v-1)*corner(i+1,j+1)+(1-v)*a+(1-u)*b;
 };
}
