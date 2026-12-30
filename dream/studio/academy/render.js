import {asset} from './files.js';
import * as T from 'three';
import {sprays,canopyTexture} from './leaves.js';
import {tablet,loadScript} from './tablets.js';
import {latches} from './threshold.js';
import {makeRoom} from './places.js';
const assets=new Map();
function common(name){
 if(!assets.has(name))assets.set(name,loadImage(name).catch(e=>{assets.delete(name);throw e}));
 return assets.get(name);
}
async function loadImage(name,baked=false){
 const tex=await new T.TextureLoader().loadAsync(asset(name+'.webp'));
 tex.flipY=false;
 tex.name=name;
 if(baked){tex.generateMipmaps=false;tex.minFilter=T.LinearFilter}
 else tex.anisotropy=4;
 return tex;
}
// Light maps contain indirect diffuse, broad sun and paper-lantern bounce.
// The view-dependent layer adds relief, wax sheen and reflected window light.
const vertexShader=`
attribute vec3 stamp, color;
attribute vec4 extent;
attribute vec2 bake;
varying vec3 vP,vN,vC,vU;
varying vec4 vD;
varying vec2 vLight;
void main(){
 vec4 p=modelMatrix*vec4(position,1.);
 vP=p.xyz;vN=mat3(modelMatrix)*normal;vC=color;vU=stamp;vD=extent;vLight=bake;
 gl_Position=projectionMatrix*viewMatrix*p;
}`;
const fragmentShader=`
uniform sampler2D materials,linen,weather,displayArt,indirect,carving,relief,windowArt,ginkgo,windowSet;
uniform vec2 artGrid;
uniform vec3 vistas;
uniform vec3 nightTone;
uniform float strength;
varying vec3 vP,vN,vC,vU;
varying vec4 vD;
varying vec2 vLight;
float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
vec3 chip(sampler2D tex,vec2 block,vec2 uv){
 vec2 d=uv*.492;
 return textureGrad(tex,block+.004+fract(uv)*.492,dFdx(d),dFdy(d)).rgb;
}
vec3 skies(vec3 d){
 vec2 coord=vec2(.5+atan(d.x,-d.z)*.15915494,.636-clamp(d.y,-.545,.77)*.68);
 return texture2D(weather,vec2(.006+.988*coord.x,coord.y)).rgb;
}
float lineAA(float value,float r){float p=max(fwidth(value),.00015);return 1.-smoothstep(r-p*.53,r+p*.53,abs(value));}
// The panorama is still used for polished surfaces and oblique cut edges.
// Keep both eyes looking through the same sill, with a little depth beyond.
vec3 outlook(float n,vec2 q){
 vec2 base=vec2(mod(n,4.),floor(n/4.));
 vec2 inset=clamp(q,vec2(.009,.014),vec2(.991,.986));
 return texture2D(windowSet,(base+inset)/vec2(4.,3.)).rgb;
}
vec3 garden(vec3 ray,bool night){
 vec3 far=skies(ray);
 if(vN.z>.85 && vP.z<0.){
   if(vistas.x<0.){
     if(vP.y>5.5){
       far=outlook(4.,vec2(.245+.115*vP.x+.068*ray.x,.179-.102*(vP.y-7.52)-.038*ray.y));
     }else{
       // The Mapmaker's Window is the painter's own imaginary valley.
       vec2 q=vec2(.433+.091*vP.x+.128*ray.x,.579-.155*(vP.y-2.)-.166*ray.y);
       far=texture2D(windowArt,clamp(q,vec2(.001),vec2(.999))).rgb;
     }
   }else{
     vec2 q=vistas.x==0.?
       vec2(.5+.049*vP.x+.129*ray.x,.536-.124*(vP.y-1.6)-.099*ray.y):
       vec2(.5+.048*vP.x+.136*ray.x,.553-.117*(vP.y-2.12)-.133*ray.y);
     far=outlook(vistas.x,q);
   }
 }else if(abs(vN.x)>.75){
   vec2 q=vec2(.508+sign(vN.x)*(.039*vP.z+.139*ray.z),.566-.111*(vP.y-1.98)-.099*ray.y);
   float side=vN.x>0.?vistas.z:vistas.y;
   far=side<0.?texture2D(weather,clamp(q,vec2(.001),vec2(.999))).rgb:outlook(side,q);
 }else if(vN.z<-.85 && vP.z>0.){
   far=outlook(vistas.x,vec2(.5-.039*vP.x-.139*ray.x,.564-.112*(vP.y-2.12)-.117*ray.y));
 }
 vec3 colour=(.047+pow(far,vec3(1.96))*1.53)*vec3(1.01,.982,.957);
 if(night)colour=colour*vec3(.21,.36,.62);
 return colour;
}
void main(){
 vec3 N=normalize(vN),V=normalize(cameraPosition-vP);
 vec2 uv=vU.xy,st=uv*vD.xy;
 vec2 dv=min(uv,1.-uv)*vD.xy;
 vec2 woodUv=vD.y>vD.x?st.yx:st;
 float k=floor(vU.z+.5);
 vec3 surface=vC;
 float polish=.03,bevel=.0063,bump=.0,met=.0;
 vec3 illumination=exp2(3.169925*texture2D(indirect,vLight).rgb)-1.;
 vec3 emit=vec3(0.);
 if(k==1.||k==12.||k==7.){
   vec2 q=woodUv/vec2(1.92,.81)+vD.zw;
   float plank=1.;
   if(k==7.){
     vec2 floorUv=vP.xz/vec2(.237,2.8);
     float shift=hash(vec2(floor(floorUv.x),2.32));
     floorUv.y+=shift;
     vec2 board=floor(floorUv);
     float h=hash(board);
     q=(vP.zx*vec2(.39,1.02)+vec2(shift,h));
     vec2 dist=min(fract(floorUv),1.-fract(floorUv))*vec2(.237,2.8);
     float cut=min(dist.x,dist.y);vec2 pixel=fwidth(floorUv)*vec2(.237,2.8)+.0001;
     vec2 edge=(1.-smoothstep(vec2(-.45),vec2(.45),(dist-.0022)/pixel))*min(vec2(1.),.0056/pixel);
     plank=(.912+.188*h)*(1.-max(edge.x,edge.y)*.76);
     dv=dist;
   }
   vec3 sampleWood=chip(materials,vec2(.5,0.),q);
   surface*=mix(vec3(1.),clamp(pow((sampleWood+.041)/vec3(.375,.25,.188),vec3(1.48)),vec3(.18),vec3(1.88)),k==12.?.58:1.)*plank;
   polish=k==12.?.67:k==7.?.303:.39;
   bump=sampleWood.g*.00062;
   if(N.y<-.6&&vP.y>2.98)surface=mix(surface,vec3(.19,.128,.089),.33)*.775;
   if(k==7.)bump+=chip(relief,vec2(.5),q).r*.00022;
 }else if(k==5.||k==6.){
   vec2 tile=k==6.?vP.xz:st;
   float joint=1.;
   if(k==6.){
     vec2 uv0=tile/vec2(1.06,.58);
     uv0.x+=.5*mod(floor(uv0.y),2.);
     tile+=vec2(hash(floor(uv0)),hash(floor(uv0)+13.));
     dv=min(fract(uv0),1.-fract(uv0))*vec2(1.06,.58);
     joint=1.-.87*lineAA(min(dv.x,dv.y),.0029);
   }
   vec3 slate=chip(materials,vec2(0.),tile*.681+vD.zw);
   surface*=clamp(pow(slate*vec3(3.91,3.62,3.35),vec3(1.042)),vec3(.385),vec3(1.67))*joint;
   polish=.214;bump=slate.r*.0018;
 }else if(k==3.){
   vec3 brass=chip(materials,vec2(.5),st*1.09+vD.zw);
   surface*=clamp(brass*vec3(1.73,2.22,3.88),vec3(.4),vec3(1.34));
   surface=mix(surface,vec3(.047,.14,.125),smoothstep(.021,.112,brass.g-brass.r)*.69);
   polish=1.212;met=.77;bevel=.006;bump=.00078*brass.g;
 }else if(k==9.||k==18.||k==19.){
   vec3 glaze=chip(materials,vec2(0.,.5),st*1.25+vD.zw);
   surface*=glaze*vec3(1.71,1.46,1.575);
   polish=k==19.?1.37:.909;bevel=.0;met=k==19.?.84:.22;
 }else if(k==13.){
   vec3 cloth=chip(linen,vec2(.5,0.),st*2.417+vD.zw);
   surface*=cloth*1.76;
   if(vD.y>.131){
     float band=lineAA(uv.y-.133,.011)+lineAA(uv.y-.883,.01)+lineAA(uv.y-.84,.005);
     float edge=max(abs(uv.x-.5)*.72,abs(uv.y-.662)*1.17);
     vec3 stamp=mix(vec3(.84,.64,.39),vec3(.15,.051,.021),lineAA(uv.x-.49,.065)*step(.51,uv.y)*step(uv.y,.806));
     surface=mix(surface,stamp,1.-smoothstep(.193,.205,edge));
     surface=mix(surface,vec3(.82,.396,.114),min(1.,band)); 
   }
   polish=.075;bevel=.0027;
 }else if(k==10.||k==11.||k==21.){
   vec2 p=st/(k==21.?1.147:.674)+vD.zw;
   vec2 origin=vec2(k==10.?.5:0.,.5);
   vec3 stitch=chip(linen,origin,p);
   surface=(k==21.?surface*1.42+vec3(.11,.09,.081):vec3(.96)) *pow(stitch,vec3(k==21.?1.024:1.97));
   bump=.00043*stitch.g;bevel=.012;polish=.073;
 }else if(k==16.||k==23.||k==24.){
   vec2 cell=vec2(mod(floor(vD.z+.5),artGrid.x),floor((vD.z+.5)/artGrid.x));
   vec3 art=k==16.?texture2D(displayArt,(cell+vec2(uv.x,1.-uv.y)*.992+.004)/artGrid).rgb:texture2D(carving,vec2(uv.x,1.-uv.y)).rgb;
   if(k==24.)art=texture2D(ginkgo,vec2(uv.x,1.-uv.y)).rgb;
   surface=pow(art,vec3(2.13));illumination=illumination*.437+.578;
   polish=.094;bevel=.0;
 }else if(k==17.||k==22.){
   emit=garden(-V,k==22.);
   polish=.0;bevel=.0;surface=vec3(.0);
 }else if(k==4.||k==15.||k==20.){
   float fibre=chip(linen,vec2(.5,0.),st*1.92).r;
   float t=1.-max(.0,dot(V,N));
   emit=vC*(k==15.?.926:k==20.?1.49:1.107+.293*t)*(.725+fibre*.47);
   surface*=.082;polish=.0;bevel=.0;
 }else if(k!=0.){
   surface*=chip(linen,vec2(.5,0.),st*(k==2.?.556:2.214)+vD.zw)*1.81;
   polish=k==8.?.092:.047;bevel=.0019;
 }else{bevel=.0;}
 float nearest=min(dv.x,dv.y);
 float seam=bevel>.0?1.-smoothstep(0.,bevel,nearest):0.;
 surface*=1.-.32*seam;
 vec3 pu=dFdx(vP),pv=dFdy(vP),vu=cross(pv,N),vv=cross(N,pu);
 float det=dot(pu,vu);
 float reliefH=bump-.00085*seam;
 vec3 perturbed=N;
 if(abs(det)>.0000001)perturbed=normalize(N-(dFdx(reliefH)*vu+dFdy(reliefH)*vv)/det);
 vec3 r=reflect(-V,perturbed);
 vec3 studio=skies(r);
 float rim=pow(max(0.,1.-max(0.,dot(perturbed,V))),3.);
 float gloss=pow(max(.0,dot(r,normalize(vec3(.42,.93,-.23)))),21.);
 float win=smoothstep(.56,.95,abs(r.x))*(1.-smoothstep(.15,.63,abs(r.y-.04)));
 vec3 specular=(studio*studio*(.089+.433*rim+.231*win)+gloss*vec3(.151,.102,.053)+vec3(.035)*seam);
 specular*=polish*mix(vec3(1.),surface+.095,met)*min(vec3(1.03),illumination+.175);
 illumination=pow(max(vec3(.01),illumination),vec3(1.15))*vec3(.955,1.001,1.068);
 vec3 rgb=(max(vec3(.011),illumination)*surface*strength+specular)*nightTone+emit;
 // A soft shoulder preserves illuminated paper and metal highlights.
 vec3 over=max(vec3(.0),rgb-.72);
 gl_FragColor=vec4(min(rgb,vec3(.72))+over/(1.+over*3.65),1.);
 #include <colorspace_fragment>
}`;

function meshForLabels(labels){
 if(!labels.length)return;
 const c=document.createElement('canvas');
 c.width=2048;c.height=Math.max(128,Math.ceil(labels.length/4)*128);
 const ctx=c.getContext('2d');
 const geo=new T.BufferGeometry(),points=[],indices=[],uv=[];
 for(let i=0;i<labels.length;i++){
    const {pos,w,h,text,small,color,yaw}=labels[i];
    const col=i%4,row=Math.floor(i/4),x=512*col,y=128*row;
    const rw=Math.min(510,Math.max(34,Math.floor(124*w/h)));
    const rh=Math.min(124,Math.max(42,Math.floor(rw*h/w)));
    const chalk=['How far around the lid?','A fold across a square'].includes(text);
    tablet(ctx,x+1,y+1,rw,rh,text,color,chalk?'chalk':'');
    const n=points.length/3;
    for(const [u,v] of [[0,0],[1,0],[0,1],[1,1]]){
      points.push(pos[0]+(u-.5)*w*Math.cos(yaw),pos[1]+(.5-v)*h,pos[2]-(u-.5)*w*Math.sin(yaw));
      uv.push((x+2+(rw-2)*u)/c.width,(y+2+(rh-2)*v)/c.height);
    }
    indices.push(n,n+2,n+1,n+1,n+2,n+3);
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);
 const tex=new T.CanvasTexture(c);tex.flipY=false;tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 return new T.Mesh(geo,new T.MeshBasicMaterial({map:tex,toneMapped:false}));
}
let aura;
export function glowMap(){
 if(aura)return aura;
 const c=document.createElement('canvas');c.width=c.height=128;
 const q=c.getContext('2d'),g=q.createRadialGradient(64,64,0,64,64,64);
 for (const [x,a] of [[0,1],[.17,.82],[.38,.38],[.61,.13],[.82,.034],[1,0]])g.addColorStop(x,'rgba(255,255,255,'+a+')');
 q.fillStyle=g;q.fillRect(0,0,128,128);
 return aura=new T.CanvasTexture(c);
}
function halos(decor){
 if(!decor.length)return;
 const g=new T.BufferGeometry(),p=[],st=[],c=[],sizes=[],idx=[];
 for(const {pos,r,c:col} of decor){
   const n=p.length/3;
   for(const [s,t] of [[0,0],[1,0],[0,1],[1,1]]){
     p.push(...pos);st.push(s,t);c.push(...new T.Color(col).toArray());sizes.push(r);
   }
   idx.push(n,n+1,n+2,n+1,n+3,n+2);
 }
 for(const [key,v,n] of [['position',p,3],['uv',st,2],['color',c,3],['size',sizes,1]])g.setAttribute(key,new T.Float32BufferAttribute(v,n));
 g.setIndex(idx);
 return new T.Mesh(g,new T.ShaderMaterial({uniforms:{aura:{value:glowMap()}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,
   vertexShader:`attribute vec3 color;attribute float size;varying vec3 hue;varying vec2 st;
     void main(){vec4 p=modelViewMatrix*vec4(position,1.);p.xy+=(uv-.5)*size;p.z+=.27*size;
       gl_Position=projectionMatrix*p;hue=color;st=uv;}`,
   fragmentShader:`uniform sampler2D aura;varying vec3 hue;varying vec2 st;void main(){
     gl_FragColor=vec4(hue,texture2D(aura,st).a*.161);
     #include <colorspace_fragment>
   }`}));
}
const hitGeometry=new T.BoxGeometry(),hitMaterial=new T.MeshBasicMaterial({visible:false,side:T.DoubleSide});
export function hitProxy(t){
 const m=new T.Mesh(hitGeometry,hitMaterial);
 m.position.fromArray(t.pos);m.rotation.y=t.yaw;m.scale.fromArray(t.size);m.userData={...t.tag};m.updateMatrixWorld(true);
 return m;
}
// Back, right, left. The Survey photographs are static public art.
const views={
 veranda:[0,2,0],library:[-1,4,1],foyer:[5,9,4],ink:[4,5,9],
 fold:[4,0,5],lecture:[4,9,8],commons:[5,5,4],gallery:[4,0,11],
 lab:[7,9,5],script:[2,8,6],axioms:[8,2,10],press:[6,2,10],lexicon:[8,6,3],
 arrival:[9,4,1],registrar:[4,5,1],sorting:[9,9,4],
 stars:[7,11,3],pavilion:[8,7,3],fog:[6,2,-1],commune:[11,7,8],shed:[10,1,9]
};
export async function drawRoom(id,room=null){
 const images=Promise.all([common('rain-materials'),common('textiles-and-walnut-23f333e17a74'),common('rain-lake'),common(id==='gallery'?'paintings-v837':'school-album'),loadImage('lantern-'+id,true),common('lotus-lacquer'),common('studio-finishes'),common('garden-study'),common('ginkgo-inlay'),canopyTexture(),loadScript(),common('views')]);
 const data=room||makeRoom(id);
 const tex=await images;
 if(data.atlas.width!==tex[4].image.width||data.atlas.height!==tex[4].image.height){
   tex[4].dispose();throw new Error('Light map mismatch. Refresh to load the current room.');
 }
 delete data.atlas.tile;
 const uniforms=Object.fromEntries(['materials','linen','weather','displayArt','indirect','carving','relief','windowArt','ginkgo'].map((v,i)=>[v,{value:tex[i]}]));
 Object.assign(uniforms,{artGrid:{value:id==='gallery'?new T.Vector2(4,5):new T.Vector2(3,3)},windowSet:{value:tex[11]},vistas:{value:new T.Vector3(...views[id])},strength:{value:data.strength??1.27},nightTone:{value:new T.Color(1,1,1)}});
 const surface=new T.Mesh(data.geometry,new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,toneMapped:false}));
 surface.name=id+' • receiver';const scene=new T.Scene();scene.name=data.name;
 scene.background=new T.Color(0x819091);
 const labels=meshForLabels(data.labels),soft=halos(data.decor.filter(e=>e.type==='aureole')),leaves=sprays(data.decor.filter(e=>e.type==='spray'),tex[9]);
 if(leaves)scene.add(leaves);
 scene.add(surface);if(labels)scene.add(labels);if(soft)scene.add(soft);
 const targets=data.targets.map(hitProxy),entries=latches(scene,data);
 function dispose(){
   for(const m of [surface,labels,soft,leaves,...entries])if(m){m.geometry.dispose();m.material.dispose();}
   labels?.material.map.dispose();tex[4].dispose();
   scene.clear();targets.length=0;
 }
 return {scene,targets,data,dispose,surface};
}
