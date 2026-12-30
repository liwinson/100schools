// Static, signed-off Blender exports. No characters, questions or guest data
// are loaded from a meeting or a third party. All vertex streams are private
// to the WebGL scene. All lengths and indices are checked before allocating.
import {surface} from './linen.js';

const MAX=32;
export function unpack(T,bytes){
 const file=new DataView(bytes), utf8=new TextDecoder();
 let off=0;
 function read(n){if(n<0||off+n>bytes.byteLength)throw Error('Short costume stream');const a=off;off+=n;return a;}
 const u32=()=>file.getUint32(read(4),true);
 if(u32()!==0x32304344)throw Error('Unknown sculpture format');
 const count=u32();if(count<1||count>46)throw Error('Invalid company length');
 const result=[];
 for(let k=0;k<count;k++){
   const m=u32();if(m>8192)throw Error('Invalid costume header');
   const info=JSON.parse(utf8.decode(new Uint8Array(bytes,read(m),m)));
   const {points:n,tris:t,name,joints}=info;
   if(info.v!==2||!Number.isInteger(n)||n<=0||n>65535||!Number.isInteger(t)||t<1||t>150000||
      !Array.isArray(joints)||!joints.length||joints.length>MAX||!/^[a-z0-9-]{1,38}$/.test(name))throw Error('Invalid costume');
   for(let j=0;j<joints.length;j++){
     const [label,parent,...at]=joints[j];
     if(typeof label!=='string'||!Number.isInteger(parent)||parent>=j||parent<(j===0?-1:0)||at.length!==3||!at.every(Number.isFinite))throw Error('Invalid pose');
   }
   // The format is planar, variable-length and deliberately byte packed.
   // DataView reads make no assumption about alignment or host endianness.
   const xyz=new Float32Array(n*3),normal=new Int16Array(n*3),paint=new Uint8Array(n*3),
     finish=new Uint8Array(2*n),tex=new Int16Array(3*n),tri=new Uint16Array(t*3);
   let acc=0;for(let i=0;i<3;i++)for(let j=0;j<n;j++){
     acc=(acc+file.getInt16(read(2),true))<<16>>16;
     xyz[j*3+i]=acc*.0001;
   }
   const no=read(n*2),col=read(n*3),ma=read(n*2),uv=read(n*4);
   for(let j=0;j<n;j++){
     let x=file.getInt8(no+j)/127,y=file.getInt8(no+n+j)/127;
     const z=1-Math.abs(x)-Math.abs(y),q=Math.max(0,-z);
     x+=x<0?q:-q;y+=y<0?q:-q;
     const inv=32767/Math.sqrt(x*x+y*y+z*z);
     normal[3*j]=Math.round(x*inv);normal[3*j+1]=Math.round(y*inv);normal[3*j+2]=Math.round(z*inv);
     paint[3*j]=file.getUint8(col+j);paint[3*j+1]=file.getUint8(col+n+j);paint[3*j+2]=file.getUint8(col+2*n+j);
     const joint=file.getUint8(ma+j);
     if(joint>=joints.length)throw Error('Unknown control');
     finish[2*j]=joint;finish[2*j+1]=file.getUint8(ma+n+j);
     const theta=file.getUint16(uv+2*j,true)*Math.PI*2/65535;
     tex[3*j]=Math.round(32767*Math.sin(theta));
     tex[3*j+1]=Math.round(file.getUint16(uv+2*(n+j),true)*32767/65535);
     tex[3*j+2]=Math.round(32767*Math.cos(theta));
   }
   acc=0;
   for(let j=0;j<t*3;j++){
     acc=(acc+file.getInt16(read(2),true))&65535;
     if(acc>=n)throw Error('Vertex index out of range');
     tri[j]=acc;
   }
   const geometry=new T.BufferGeometry();
   for(const [key,a,size,normalized] of [['position',xyz,3,false],['normal',normal,3,true],['pigment',paint,3,true],['labels',finish,2,false],['weave',tex,3,true]])
     geometry.setAttribute(key,new T.BufferAttribute(a,size,normalized));
   geometry.setIndex(new T.BufferAttribute(tri,1));
   geometry.computeBoundingSphere();geometry.boundingSphere.radius+=.37;
   result.push({info,geometry});
 }
 if(off!==bytes.byteLength)throw Error('Trailing costume bytes');
 return result;
}
export async function loadModels(T,src){
 const res=await fetch(src);
 if(!res.ok)throw Error('Unavailable costume ('+res.status+')');
 const bin=await res.arrayBuffer();
 if(bin.byteLength>4500000)throw Error('Oversized company');
 // The stream is a transferred object, independent of HTTP content encoding.
 if(new DataView(bin).getUint8(0)!==31)return unpack(T,bin);
 const plain=await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 return unpack(T,plain);
}

const vertexShader=`
attribute vec3 pigment,weave;
attribute vec2 labels;
uniform mat4 poses[32];
uniform mat3 climate;
uniform float stature;
varying vec3 sunlight;
uniform float indoors;
varying vec3 shadeNormal,localPoint,veins,viewDir,baseColor,sun;
flat varying float glaze;
varying float elevation;
void main() {
 mat4 pose=poses[int(labels.x+.5)];
 vec4 point=modelViewMatrix*pose*vec4(position,1.);
 viewDir=-point.xyz;
 vec3 bindNormal=mat3(pose)*normal;
 shadeNormal=normalMatrix*bindNormal;
 elevation=normalize(mat3(modelMatrix)*bindNormal).y;
 float h=clamp(position.y/stature,0.,1.);
 sunlight=mix(mix(climate[0],climate[1],smoothstep(.12,.54,h)),climate[2],smoothstep(.54,.87,h));
 localPoint=position;
 veins=weave;baseColor=pigment;glaze=labels.y;
 sun=mat3(viewMatrix)*normalize(mix(vec3(-.772,.393,.499),vec3(-.53,.70,.48),indoors));
 gl_Position=projectionMatrix*point;
}`;
// In WebGL 2 the framework translates "varying" and preserves flat qualifiers.
const fragmentShader=`
varying vec3 sunlight;
varying vec3 shadeNormal,localPoint,veins,viewDir,baseColor,sun;
flat varying float glaze;
varying float elevation;
uniform float indoors;
${surface}
void main(){
 vec3 lit=paintSurface(baseColor,shadeNormal,viewDir,sun,localPoint,veins,glaze,elevation);
 // Cool sky fill in shade, direct peach light and the reach of lanterns.
 vec3 air=mix(vec3(.872,.909,.979),vec3(1.024,1.,.953),sunlight.x);
 air*=.948+.064*sunlight.y;
 air+=vec3(.077,.039,.009)*sunlight.z;
 lit*=mix(air,vec3(.99,.94,.89),indoors);
 gl_FragColor=sRGBTransferEOTF(vec4(lit,1.));
 #include <colorspace_fragment>
}`;
export function dress(T,{geometry,info},inside=false,light=null,metres=1){
 const climate=new T.Matrix3().fromArray(light?light.map(x=>x/255):[1,1,0,1,1,0,1,1,0]);
 const palette=Array.from({length:MAX},()=>new T.Matrix4());
 const material=new T.ShaderMaterial({
   vertexShader,fragmentShader,toneMapped:false,
   uniforms:{poses:{value:palette},indoors:{value:inside?1:0},climate:{value:climate},stature:{value:metres}}
 });
 const root=new T.Mesh(geometry,material);
 root.name='resident:'+info.name;
 const points=new Map(),joints=info.joints.map(([label,parent,x,y,z],i)=>{
    const at=new T.Vector3(x,y,z);
    const ctrl={label,parent,at,turn:new T.Euler(0,0,0,'YXZ'),move:new T.Vector3(),scale:new T.Vector3(1,1,1),
        palette:palette[i],bind:new T.Matrix4().makeTranslation(-x,-y,-z)};
    points.set(label,ctrl);return ctrl;
 });
 const q=new T.Quaternion(),p=new T.Vector3();
 function pose(){
   for(const b of joints){
     p.copy(b.at).add(b.move);
     b.palette.compose(p,q.setFromEuler(b.turn),b.scale).multiply(b.bind);
     if(b.parent!==-1)b.palette.premultiply(palette[b.parent]);
   }
 }
 return {root,info,joints,points,pose,dispose(){geometry.dispose();material.dispose();}};
}
