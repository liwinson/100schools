import * as T from 'three';
import {tableZ} from './layout.js';

const sources=['./studio-light.webp','./studio-table.webp','./studio-counter.webp','./studio-finishes.webp'];
const shared = `
uniform sampler2D studioLight,studioTable,studioCounter,studioFinishes;
varying vec2 bakedSite;
vec3 irradiance(){
 vec3 bake=exp2(texture2D(studioLight,bakedSite).rgb*2.807355)-1.;
 return vec3(.105,.118,.131)+1.18*bake/(1.+.19*bake);
}
vec3 roomReflection(vec3 p,vec3 r,float rough){
 vec3 safe=mix(vec3(.0001),r,greaterThan(abs(r),vec3(.0001)));
 vec3 hit=max((vec3(-6.60,.0,-5.75)-p)/safe,(vec3(6.60,3.65,6.25)-p)/safe);
 float t=clamp(min(hit.x,min(hit.y,hit.z)),0.,25.);
 vec3 point=p+r*t;
 vec3 a=normalize(point-vec3(0.,.97,1.54)), b=normalize(point-vec3(0.,1.36,-3.23));
 vec2 u=vec2(atan(a.x,-a.z)*.159155+.5,asin(clamp(a.y,-1.,1.))*.31831+.5);
 vec2 v=vec2(atan(b.x,-b.z)*.159155+.5,asin(clamp(b.y,-1.,1.))*.31831+.5);
 vec3 c=mix(textureLod(studioCounter,v,rough*6.).rgb,textureLod(studioTable,u,rough*6.).rgb,smoothstep(-2.7,.85,p.z));
 return exp2(c*3.169925)-1.;
}
vec3 detailedSurface(vec3 n,vec3 p,vec2 uv,vec3 packedFinish,float gain){
 vec3 q1=dFdx(p),q2=dFdy(p); vec2 u1=dFdx(uv),u2=dFdy(uv);
 vec3 s1=cross(q2,n),s2=cross(n,q1);
 vec3 tangent=s1*u1.x+s2*u2.x,bitangent=s1*u1.y+s2*u2.y;
 float d=max(dot(tangent,tangent),dot(bitangent,bitangent));
 return normalize(n+gain*(tangent*(2.*packedFinish.x-1.)+bitangent*(2.*packedFinish.y-1.))*inversesqrt(max(d,1e-12)));
}`;
function dress(material, uniforms) {
  const prior=material.onBeforeCompile;
  material.onBeforeCompile=function(shader,renderer){
    prior.call(this,shader,renderer);
    Object.assign(shader.uniforms,uniforms);
    shader.vertexShader='attribute vec2 studioUV; varying vec2 bakedSite;\n'+shader.vertexShader.replace(/void main\s*\(\s*\)\s*\{/,'void main(){ bakedSite=studioUV;');
    shader.fragmentShader=shared+shader.fragmentShader
      .replace('base*pavilionDiffuse(surface,N)*contact','base*irradiance()*contact')
      .replace('pavilionProbe(surface,reflect(-V,N),rough)','roomReflection(surface,reflect(-V,N),rough)')
      .replace('diffuseColor.rgb=pigment*pavilionDiffuse(vSite,N);',`
        vec2 addr=kind>9.5||abs(kind-8.)<.45?vec2(0.):abs(kind-7.)<.45?vec2(.5):vec2(.5,0.);
        vec2 coord=kind>9.5?vSite.xz*vec2(.88,.59):uv;
        if(kind>.5 && (kind<2.5||kind>6.5)){
          vec3 fin=pavilionSwatch(studioFinishes,addr,coord);
          N=detailedSurface(N,vSite,coord,fin,kind>9.5?.72:.55);
          rough=clamp(.40*rough+.60*fin.z,.16,.83);
        }
        diffuseColor.rgb=pigment*irradiance();`)
      .replace('pavilionProbe(vSite,reflect(-V,N),rough)','roomReflection(vSite,reflect(-V,N),rough)');
  };
  material.customProgramCacheKey=()=>material.type+'-tea-cycles-v1';
  material.needsUpdate=true;
}
async function loadUV(scene){
  const res=await fetch('./studio-uv.gz');
  if(!res.ok)throw new Error('Room lighting coordinates '+res.status);
  const response=await res.arrayBuffer();
  const marker=new Uint8Array(response,0,2);
  const bytes=marker[0]===31&&marker[1]===139?await new Response(new Blob([response]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():response;
  const len=new DataView(bytes).getUint32(0,true);
  const records=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,4,len)));
  const uv=new Uint16Array(bytes.slice(4+len));
  const prepared=[];
  for(const entry of records){
    const mesh=scene.getObjectByName(entry.name);
    const g=mesh?.geometry;
    if(!g||g.attributes.position.count!==entry.vertices||(g.index?.count??g.attributes.position.count)!==entry.corners)
      throw Error('Stale lighting topology at '+entry.name);
    // Split only actual UV seams. Shared original vertices still get GPU reuse.
    const lookup=new Map(), originals=[], coords=[], indices=new Uint32Array(entry.corners);
    for(let i=0;i<entry.corners;i++){
      const index=g.index?g.index.getX(i):i, at=entry.offset+i*2, u=uv[at],v=uv[at+1];
      const key=index*4294967296+u*65536+v;let id=lookup.get(key);
      if(id===undefined){id=originals.length;lookup.set(key,id);originals.push(index);coords.push(u,v);}
      indices[i]=id;
    }
    const geo=new T.BufferGeometry();
    for(const [key,attr] of Object.entries(g.attributes)){
      const data=new attr.array.constructor(originals.length*attr.itemSize);
      for(let i=0;i<originals.length;i++){const off=originals[i]*attr.itemSize;
        for(let j=0;j<attr.itemSize;j++)data[i*attr.itemSize+j]=attr.array[off+j];}
      geo.setAttribute(key,new T.BufferAttribute(data,attr.itemSize,attr.normalized));
    }
    geo.setIndex(new T.BufferAttribute(originals.length<=65535?Uint16Array.from(indices):indices,1));
    geo.setAttribute('studioUV',new T.Uint16BufferAttribute(coords,2,true));
    for(const g0 of g.groups)geo.addGroup(g0.start,g0.count,g0.materialIndex);
    prepared.push([mesh,geo]);
  }
  return prepared;
}
function envMap(renderer,tex){
  const c=document.createElement('canvas'), im=tex.image;
  c.width=im.naturalWidth||im.width;c.height=im.naturalHeight||im.height;
  const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0);
  const src=ctx.getImageData(0,0,c.width,c.height).data;
  const out=new Uint16Array(src.length), curve=Uint16Array.from({length:256},(_,n)=>T.DataUtils.toHalfFloat(Math.pow(9,n/255)-1));
  for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
    const srcI=4*((c.height-1-y)*c.width+(x+(c.width>>2))%c.width);
    const i=4*(y*c.width+x);
    out[i]=curve[src[srcI]];out[i+1]=curve[src[srcI+1]];out[i+2]=curve[src[srcI+2]];out[i+3]=15360;
  }
  const hdr=new T.DataTexture(out,c.width,c.height,T.RGBAFormat,T.HalfFloatType);
  hdr.mapping=T.EquirectangularReflectionMapping;hdr.minFilter=hdr.magFilter=T.LinearFilter;hdr.needsUpdate=true;
  const factory=new T.PMREMGenerator(renderer);const result=factory.fromEquirectangular(hdr);
  factory.dispose();hdr.dispose();return result;
}
export async function lightStudio(scene,renderer) {
  const loader=new T.TextureLoader();
  const [textures,prepared]=await Promise.all([Promise.all(sources.map(u=>loader.loadAsync(u))),loadUV(scene)]);
  const uniforms={};
  ['studioLight','studioTable','studioCounter','studioFinishes'].forEach((key,i)=>{
    const tex=textures[i];tex.colorSpace=T.NoColorSpace; tex.generateMipmaps=true;
    tex.minFilter=i===0?T.LinearFilter:T.LinearMipmapLinearFilter;tex.anisotropy=i===0||i===3?4:1;
    if(i===1||i===2)tex.wrapS=T.RepeatWrapping;
    if(i===3)tex.flipY=false;
    tex.needsUpdate=true;uniforms[key]={value:tex};
  });
  const seen=new Set();
  for(const [mesh,geo] of prepared){
    const old=mesh.geometry;mesh.geometry=geo;old.dispose();
    if(!seen.has(mesh.material)){dress(mesh.material,uniforms);seen.add(mesh.material);}
  }
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.87;
  const capture=envMap(renderer,textures[1]);scene.environment=capture.texture;scene.environmentIntensity=.95;
  scene.add(new T.HemisphereLight(0xc2e7ec,0x85644a,.78));
  const key=new T.SpotLight(0xffd499,32,13,.98,.48,2);
  key.position.set(-1.63,2.65,2.54);key.target.position.set(0,.4,tableZ);
  key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.00038;key.shadow.normalBias=.002;
  key.shadow.camera.near=.20;key.shadow.camera.far=8;
  scene.add(key,key.target);
  const rim=new T.DirectionalLight(0xc1dfeb,1.13);rim.position.set(5,4,0);scene.add(rim);
  const shadow=new T.Mesh(new T.PlaneGeometry(5.48,1.23),new T.ShadowMaterial({opacity:.31,depthWrite:false}));
  shadow.rotation.x=-Math.PI/2;shadow.position.set(0,.451,tableZ);shadow.receiveShadow=true;shadow.renderOrder=1;scene.add(shadow);
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
  return {receivers:prepared.length, setDetail(on){if(key.castShadow!==on){key.castShadow=on;shadow.visible=on;renderer.shadowMap.needsUpdate=true;}}};
}
