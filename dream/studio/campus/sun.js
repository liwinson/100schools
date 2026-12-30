import {asset} from '../academy/files.js';
import {height} from './topography.js';
// Materials batched into one shader. Original cedar, turf, flagstones and
// tile occupy quarters. Fold coordinates before sampling to conceal seams,
// deriving the footprint from the original, smooth interpolant.
const sample=`uniform sampler2D matter;
 vec3 detail(vec2 at,vec2 uv){
   vec2 st=abs(fract(uv*.5)*2.-1.);
   return textureGrad(matter,at+.0024+.4952*st,dFdx(uv)*.4952,dFdy(uv)*.4952).rgb;
 }`;
function architecture(T,t){
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 mat.onBeforeCompile=s=>{
   s.uniforms.matter={value:t};
   s.vertexShader='attribute vec3 timber;varying vec3 lineU;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlineU=timber;');
   s.fragmentShader='varying vec3 lineU;\n'+sample+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec2 base=vec2(.0,.5);
     if(lineU.z>1.5)base=vec2(.5,lineU.z>2.5?.0:.5);
     vec3 pat=detail(base,lineU.xy);
     float cedar=dot(pat,vec3(.68,.35,.22));
     float stone=dot(pat,vec3(.39,.39,.22));
     float value=lineU.z<.5?.86+cedar*.27:lineU.z<1.5?.26+1.26*cedar:lineU.z<2.5?.105+2.69*stone:.17+1.39*stone;
     if(lineU.z>3.5){
       // Wind-cut bedding replaces the regular joints of dressed paving.
       float ripple=sin(lineU.x*3.4+lineU.y*1.2)*.28+sin(lineU.x*1.9)*.17;
       float bed=.5+.5*sin(lineU.y*14.-lineU.x*2.3+ripple);
       value=.66+.12*bed+.17*cedar;
     }
     diffuseColor.rgb*=value*4.;
   `);
 };
 mat.customProgramCacheKey=()=>'valley-crag';
 return mat;
}
function ground(T,tex,mask,atlas,light){
 const mat=new T.MeshBasicMaterial({map:tex});
 mat.onBeforeCompile=s=>{
   s.uniforms.matter={value:atlas};s.uniforms.paths={value:mask};s.uniforms.sun={value:light};
   s.fragmentShader=sample+'uniform sampler2D paths;uniform sampler2D sun;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   vec2 uv=vMapUv;
   vec3 field=diffuseColor.rgb;
   vec2 loc=vec2(uv.x*128.-64.,54.-uv.y*128.);
   float chalk=smoothstep(.62,.795,field.r)*float(abs(loc.x)<4.69&&abs(loc.y)<9.19);
   float zone=texture2D(paths,uv).r;
   vec3 grass=detail(vec2(.0),loc*.56);
   vec3 rocks=detail(vec2(.5,0.),loc*vec2(.310,.333));
   vec3 meadow=field*mix(vec3(.29),vec3(.81),grass.g)+pow(grass,vec3(2.))*vec3(.415,.456,.291);
   vec3 stone=field*.134+pow(rocks,vec3(2.04))*vec3(1.154,1.031,.931);
   vec3 col=mix(meadow,stone,smoothstep(.37,.62,zone));
   col=mix(col,field,max(chalk,1.-smoothstep(.011,.27,abs(zone-.467))));
   diffuseColor.rgb=col*${light?'(texture2D(sun,uv).rgb*2.)':'1.0'};
   `);
 };
 mat.customProgramCacheKey=()=>'valley-floor'+!!light;
 return mat;
}
// Sparse triangle grid over the flat court. Two samples per metre on the
// hillside. The same grid drives the offline sun solver and ray picking.
function cloth(T){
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
 const vv=[],uv=[],ii=[];
 for(let j=0;j<Z.length;j++)for(let i=0;i<X.length;i++){
   const a=X[i],b=Z[j],lo=vv.length/3,far=lo+X.length;
   vv.push(a,height(a,b),b);
   uv.push((a+64)/128,1-(b+74)/128);
   // Omit the submerged rectangle. The walking grid still rejects water.
   if(i&&j&&!(X[i-1]>=-20&&a<=20&&Z[j-1]>=-49&&b<=-32)){const b=lo-1,c=lo-X.length,d=c-1;ii.push(d,b,c,c,b,lo)}
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(vv,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ii);
 g.userData.width=X.length;
 return g;
}
export async function finishTerrain(T,add,land,paths,grain,opts){
 const tex=new T.CanvasTexture(land);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 const mask=new T.CanvasTexture(paths);
 const light=opts.bake||opts.draft?null:await new T.TextureLoader().loadAsync(asset('ridge-light.webp'));
 const mesh=add(new T.Mesh(cloth(T),ground(T,tex,mask,grain,light)));
 mesh.userData.floor=true;mesh.name='Walking paths · accessible terraces';return mesh;
}
async function shadowMap(n){
 const file=await fetch(asset('ridge-shade.bin'));
 if(!file.ok)throw Error('Missing sunlight');
 const c=new Uint8Array(await file.arrayBuffer());
 const bytes=new Response(new Blob([c]).stream().pipeThrough(new DecompressionStream('gzip')));
 const a=new Uint8Array(await bytes.arrayBuffer());
 if(a.length!==n*2)throw Error('Exterior light map mismatch');
 return a;
}
export async function finishChunks(T,add,chunks,grain,opts,lights){
 const material=architecture(T,grain);
 let vertices=0;
 for(const c of chunks.values())vertices+=c.length;
 const source=opts.bake?{instances:new Float32Array(vertices*6),lights:new Float32Array(lights)}:null;
 const data=opts.draft||source?null:await shadowMap(vertices);
 let u=0;
 for(const [key,c]of chunks){
   const sizes=c.offsets(),starts=Uint32Array.from([0,...sizes]);
   const g=new T.BufferGeometry(),xyz=new Float32Array(c.length*3),pat=new Float32Array(xyz.length),rgb=new Uint16Array(xyz.length);
   let todo=c.length;
   for(const {data:block,levels} of c.pages){
    const count=Math.min(todo,block.length/9);todo-=count;
    for(let p=0;p<count;p++,u++){
     const i=3*starts[levels[Math.floor(p/3)]]++,a=9*p;
     const x=xyz[i]=block[a],y=xyz[i+1]=block[a+1],z=xyz[i+2]=block[a+2];
     const nx=block[a+3],ny=block[a+4],nz=block[a+5],r=block[a+6],v=block[a+7],b=block[a+8];
     if(source){
       const buf=source.instances,o=6*u;
       buf[o]=x;buf[o+1]=y;buf[o+2]=z;buf[o+3]=nx;buf[o+4]=ny;buf[o+5]=nz;
     }
     const warm=r>.82&&v>.406&&b<.428;
     const glow=r>.806&&v>.539&&b<.352;
     const plant=(v>r*1.01&&v>b*1.06)||(r>v*1.23&&b>v*.81&&r>.54);
     const timber=r>v*1.38&&r>b*1.96&&!warm;
     const slate=b>=r&&b>=v*.95&&v<.25&&ny>.29;
     const rock=!plant&&!warm&&!timber&&!slate&&v<.591&&Math.min(r,v,b)>.09;
     const naturalFace=rock&&(x>39&&z<-64||x>54&&z<-51);
     const tier=naturalFace?4:timber?1:slate?2:rock?3:0;
     const X=Math.abs(nx),Y=Math.abs(ny),Z=Math.abs(nz),flat=Y>Math.max(X,Z);
     const horiz=X>Z?z:x;
     const f=timber?.664:slate?.493:1/3;
     pat[i]=(flat?(slate?horiz:x):horiz)*f;
     pat[i+1]=(flat?(slate?(X>Z?x:z):z):y)*f;
     pat[i+2]=tier;
     const facing=Math.max(0,-nx*.51+ny*.752+nz*.412);
     const occ=data?data[2*u]/255:.87;
     const m=data?data[2*u+1]:15;
     const sun=(m&15)/15*facing,fire=(m>>4)/15;
     const bounce=(.195+.497*occ)*(.867+.224*ny);
     const gleam=glow?.683:warm?.266:0;
     rgb[i]=Math.min(65535,.5+16384*r*(bounce+.966*sun+gleam+1.72*fire));
     rgb[i+1]=Math.min(65535,.5+16384*v*(bounce*1.076+.838*sun+gleam+.81*fire));
     rgb[i+2]=Math.min(65535,.5+16384*b*(bounce*1.321+.637*sun+.7*gleam+.33*fire));
    }
   }
   if(todo||sizes[5]!==c.length||sizes.some(n=>n%3))throw Error('Exterior cell misaligned');
   c.pages.length=0;
   g.setAttribute('position',new T.BufferAttribute(xyz,3));
   g.setAttribute('color',new T.BufferAttribute(rgb,3,true));
   g.setAttribute('timber',new T.BufferAttribute(pat,3));
   g.computeBoundingSphere();g.computeBoundingBox();
   chunks.delete(key);const mesh=add(new T.Mesh(g,material));mesh.name='School · '+key;
   mesh.userData.cull=true;mesh.userData.sizes=sizes;
 }
 return {triangles:vertices/3,source};
}
