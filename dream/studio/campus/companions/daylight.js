import {asset} from '../../academy/files.js';
import {surfaceSampler} from '../ground-grid.js';
import {tiles,siteLight} from './sundial.js';

// One low, conforming mesh carrying the projected dressed figures. A far
// penumbra follows the bake's broad solar disc. Fade out the sharp component
// as someone turns to speak, leaving the softer light under their feet.
// Never tried as an input target. This is independent of the sky or menu.
export function afternoon(T,scene,visitors,ready){
 const surface=surfaceSampler(),positions=[],uv=[],idx=[],slots=[];
 const nx=12,nz=9;
 for(const v of visitors){
   const [i,left,near,w,d]=tiles[v.row.id],first=positions.length/3;
   for(let j=0;j<=nz;j++)for(let k=0;k<=nx;k++){
      const a=k/nx,b=j/nz,x=v.x+left+a*w,z=v.z+near+b*d;
      const y=surface(x,z);
      positions.push(x,y+.010,z);
      uv.push((i%7+a)/7,(Math.floor(i/7)+b)/7);
      const n=positions.length/3-1;
      if(k&&j)idx.push(n-nx-2,n-1,n-nx-1,n-1,n,n-nx-1);
   }
   slots.push({v,first,end:positions.length/3});
 }
 const g=new T.BufferGeometry();
 const weights=new T.BufferAttribute(new Uint8Array(2*positions.length/3),2,true);
 weights.setUsage(T.DynamicDrawUsage);
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setAttribute('strength',weights);g.setIndex(idx);
 const map=new T.TextureLoader().load(asset('long-shadows.webp'),ready,undefined,()=>console.warn('Afternoon shadows unavailable'));
 map.flipY=false;map.colorSpace=T.NoColorSpace;map.anisotropy=2;
 const mat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,
  uniforms:{atlas:{value:map}},
  vertexShader:`attribute vec2 strength;
    varying vec2 tex,ink;
    void main(){
      tex=uv;ink=strength;
      gl_Position=strength.x<.001?vec4(2.,2.,2.,1.):projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
  fragmentShader:`uniform sampler2D atlas;
    varying vec2 tex,ink;
    void main(){
      vec3 sun=texture2D(atlas,tex).rgb;
      float distant=mix(.242*sun.r,.141*sun.b,ink.y);
      float foot=.336*sun.g*(1.-.58*ink.y);
      gl_FragColor=vec4(.035,.023,.039,(distant+foot)*ink.x);
      #include <colorspace_fragment>
    }`
 });
 const shade=new T.Mesh(g,mat);shade.renderOrder=-2;shade.frustumCulled=false;
 shade.name='Evening silhouettes';scene.add(shade);
 return ()=>{
   let changed=false;
   for(const {v,first,end} of slots){
      const beams=siteLight[v.row.id];
      const light=beams?.length===9 ? .12+.88*(beams[0]+2*beams[3]+beams[6])/1020 : 1;
      const strength=v.anchor.visible&&(v.medium||v.high)?Math.round(light*Math.min(255,Math.max(0,(32-Math.sqrt(v.d2))*28))):0;
      const turn=Math.round(Math.min(1,Math.abs(Math.sin((v.heading-v.anchor.rotation.y)*.5))*2.45)*255);
      if(strength===weights.array[2*first]&&turn===weights.array[2*first+1])continue;
      for(let p=first;p<end;p++){
        weights.array[2*p]=strength;weights.array[2*p+1]=turn;
      }
      changed=true;
   }
   if(changed)weights.needsUpdate=true;
 };
}
