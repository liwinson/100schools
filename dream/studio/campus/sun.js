import {facadeShader} from './facade-finishes.js';
import {groundGrid} from './ground-grid.js';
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
// One small repeatable noise field for the hill, separate from dressed
// stone. R is eroded relief, G the broken edges of inclusions, B/A grit.
function limestoneField(T){
 const n=256,rgba=new Uint8Array(4*n*n);
 let seed=193517;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const grid=Float32Array.from({length:n*n},random);
 function noise(x,y,step){
   const i=x&-step,j=y&-step,a=(i+step)&255,b=(j+step)&255;
   let u=(x-i)/step,v=(y-j)/step;
   u=u*u*(3-2*u);v=v*v*(3-2*v);
   return (1-v)*((1-u)*grid[i+n*j]+u*grid[a+n*j])+v*((1-u)*grid[i+n*b]+u*grid[a+n*b]);
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const i=4*(x+n*y);
   let relief=0,edge=0;
   for(let step=64,weight=.42;step>=2;step>>=1,weight*=.62){
     const q=noise(x,y,step);
     relief+=weight*(q-.5);
     edge+=weight*Math.abs(q-.5);
   }
   rgba[i]=Math.max(0,Math.min(255,127+relief*355));
   rgba[i+1]=Math.min(255,edge*618);
   rgba[i+2]=noise(x,y,2)*255;
   rgba[i+3]=random()*255;
 }
 const t=new T.DataTexture(rgba,n,n);
 t.wrapS=t.wrapT=T.RepeatWrapping;
 t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;
 t.needsUpdate=true;
 return t;
}
function architecture(T,t,facade){
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const karst=limestoneField(T);
 mat.onBeforeCompile=s=>{
   s.uniforms.matter={value:t};s.uniforms.karst={value:karst};s.uniforms.facadeMatter={value:facade};
   s.vertexShader='attribute vec3 timber;varying vec3 lineU;varying vec3 hillPoint;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlineU=timber;hillPoint=position;');
   s.fragmentShader='uniform sampler2D karst;varying vec3 lineU;varying vec3 hillPoint;\n'+sample+facadeShader+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     if(lineU.z>10.5){
       // Damp, irregular ribs of earth, pale grit and broken clods.
       vec2 q=hillPoint.xz;
       vec4 loam=texture2D(karst,vec2(q.x*1.32,q.y*.71));
       vec4 fleck=texture2D(karst,q*2.34+loam.rg*.066);
       float earthTone=.90+1.06*(loam.r-.5)+.69*(fleck.b-.5)+.56*(fleck.r-.5);
       float chips=smoothstep(.54,.73,fleck.g+.34*loam.b);
       diffuseColor.rgb*=4.*clamp(earthTone,.25,1.86)*mix(vec3(.97,.90,.84),vec3(1.83,1.66,1.43),chips);
     }else if(lineU.z>4.5){
       diffuseColor.rgb*=4.*craftFinish(lineU.xy,lineU.z,hillPoint);
     }else if(lineU.z>3.5){
       // Two oblique projections in world metres keep the bedding continuous
       // over crests, across facets and through the smaller broken stones.
       vec3 p=hillPoint;
       vec2 along=vec2(p.x*.78+p.z*.59,p.y-p.x*.18+p.z*.08);
       vec2 across=vec2(p.z*.77-p.x*.48,p.y*.77+p.z*.37+p.x*.49);
       vec4 bank=texture2D(karst,along*.227);
       vec4 stain=texture2D(karst,across*.348);
       float warp=.39*(bank.r-.5)+.17*(stain.r-.5);
       vec4 seam=texture2D(karst,vec2(along.x*.202+across.x*.064,along.y+warp));
       vec4 grit=texture2D(karst,across*1.59+along*.59);
       float beds=.62*seam.r+.38*bank.r;
       float fissure=1.-smoothstep(.032,.144,abs(beds-.466)+.082*seam.g);
       float calcite=(1.-smoothstep(.014,.061,abs(beds-.543)))*smoothstep(.32,.64,stain.r);
       float chips=.42*(grit.b-.5)+.27*(grit.a-.5)+.22*(seam.b-.5);
       float wash=clamp(.595+.65*beds+.31*(stain.r-.5)-.39*fissure+.48*calcite+chips,.265,1.74);
       float ledge=clamp(lineU.x,0.,1.);
       float moss=smoothstep(.618,.756,.54*bank.r+.33*stain.r+.13*grit.r+.19*ledge);
       vec3 mineral=mix(vec3(.73,.831,.924),vec3(1.21,1.079,.928),smoothstep(.21,.76,stain.r));
       vec3 lichen=mix(vec3(.37,.54,.258),vec3(1.133,1.266,.554),grit.g);
       diffuseColor.rgb*=4.*wash*mix(mineral,lichen,moss*.88);
     }else{
       vec2 base=vec2(.0,.5);
       if(lineU.z>1.5)base=vec2(.5,lineU.z>2.5?.0:.5);
       vec3 pat=detail(base,lineU.xy);
       float cedar=dot(pat,vec3(.68,.35,.22));
       float stone=dot(pat,vec3(.39,.39,.22));
       float value=lineU.z<.5?.86+cedar*.27:lineU.z<1.5?.26+1.26*cedar:lineU.z<2.5?.105+2.69*stone:.17+1.39*stone;
       diffuseColor.rgb*=value*4.;
     }
   `);
 };
 mat.customProgramCacheKey=()=>'valley-crafted-surfaces';
 return mat;
}
function ground(T,tex,mask,atlas,light,setts){
 const mat=new T.MeshBasicMaterial({map:tex});
 mat.onBeforeCompile=s=>{
   s.uniforms.matter={value:atlas};s.uniforms.paths={value:mask};s.uniforms.setts={value:setts};s.uniforms.sun={value:light};
   s.fragmentShader=sample+'uniform sampler2D setts;uniform sampler2D paths;uniform sampler2D sun;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   vec2 uv=vMapUv;
   vec3 field=diffuseColor.rgb;
   vec2 loc=vec2(uv.x*128.-64.,54.-uv.y*128.);
   float chalk=smoothstep(.62,.795,field.r)*float(abs(loc.x)<4.69&&abs(loc.y)<9.19);
   float zone=texture2D(paths,uv).r;
   vec3 grass=detail(vec2(.0),loc*.56);
   // The paving atlas is periodic. Warp its whole metre grid gently and
   // continuously so neighbouring courses can meander without UV seams.
   vec2 q=loc+vec2(.114*sin(.77*loc.y+.41*loc.x),.133*sin(.68*loc.x-.33*loc.y));
   vec3 rocks=texture2D(setts,q/3.24).rgb;
   vec3 meadow=field*mix(vec3(.29),vec3(.81),grass.g)+pow(grass,vec3(2.))*vec3(.415,.456,.291);
   vec3 stone=field*.056+rocks*rocks*vec3(1.052,1.029,.987);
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
 const {X,Z}=groundGrid();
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
 const loader=new T.TextureLoader();
 const [light,setts]=await Promise.all([opts.bake||opts.draft?null:loader.loadAsync(asset('ridge-light.webp')),loader.loadAsync(asset('petal-path.webp'))]);
 setts.colorSpace=T.NoColorSpace;setts.flipY=false;setts.wrapS=setts.wrapT=T.RepeatWrapping;
 setts.anisotropy=4;setts.needsUpdate=true;
 const mesh=add(new T.Mesh(cloth(T),ground(T,tex,mask,grain,light,setts)));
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
export async function finishChunks(T,add,chunks,grain,opts,lights,facade){
 const material=architecture(T,grain,facade);
 let vertices=0;
 for(const c of chunks.values())vertices+=c.length;
 const source=opts.bake?{instances:new Float32Array(vertices*6),lights:new Float32Array(lights)}:null;
 const data=opts.draft||source?null:await shadowMap(vertices);
 let u=0;
 for(const [key,c]of chunks){
   const sizes=c.offsets(),starts=Uint32Array.from([0,...sizes]);
   const g=new T.BufferGeometry(),xyz=new Float32Array(c.length*3),pat=new Float32Array(xyz.length),rgb=new Uint16Array(xyz.length);
   let todo=c.length;
   for(const {data:block,levels,finish} of c.pages){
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
     const material=finish[Math.floor(p/3)],naturalFace=material===4;
     const tier=material|| (timber?1:slate?2:rock?3:0);
     const X=Math.abs(nx),Y=Math.abs(ny),Z=Math.abs(nz),flat=Y>Math.max(X,Z);
     const horiz=X>Z?z:x;
     const f=material>=5?1:timber?.664:slate?.493:1/3;
     pat[i]=naturalFace?ny:(flat?(slate?horiz:x):horiz)*f;
     pat[i+1]=(flat?(slate?(X>Z?x:z):z):y)*f;
     pat[i+2]=tier;
     const facing=Math.max(0,-nx*.772+ny*.393+nz*.499);
     const occ=data?data[2*u]/255:.87;
     const m=data?data[2*u+1]:15;
     const sun=(m&15)/15*facing,fire=(m>>4)/15;
     const bounce=(.248+.454*occ)*(.909+.166*ny);
     const gleam=glow?.683:warm?.266:0;
     rgb[i]=Math.min(65535,.5+16384*r*(bounce+.90*sun+gleam+1.72*fire));
     rgb[i+1]=Math.min(65535,.5+16384*v*(bounce*1.047+.64*sun+gleam+.81*fire));
     rgb[i+2]=Math.min(65535,.5+16384*b*(bounce*1.221+.344*sun+.7*gleam+.33*fire));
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
