import * as T from 'three';
import {MAX_GUESTS} from './guest-room.mjs';

// A seed of light in a split ginkgo shell. Two elliptical brush marks wind
// independently about the nucleus. All guests share two instanced draws.
const vertex=`
uniform float seconds;
attribute vec3 mainHue,firstHue,secondHue;
attribute vec2 slot,shine;
varying vec2 voice;
varying vec3 base,a,b;
varying vec2 st,labelUV;
varying float tick,fade;
void main(){
  st=uv;voice=shine;
  tick=seconds+slot.x;
  base=mainHue;a=firstHue;b=secondHue;
  vec4 p=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
  float r=length(p.xyz);
  p.y+=.046*sin(2.07*tick);
  float approach=smoothstep(.31,.75,r);
  #ifdef NAME_PLATE
    p.y+=.44;
    p.xy+=position.xy*vec2(.968,.191);
    labelUV=(vec2(mod(slot.y,4.),floor(slot.y/4.))+vec2(uv.x,1.-uv.y))/vec2(4.,16.);
    fade=approach*(1.-smoothstep(5.8,9.8,r));
  #else
    p.xy+=position.xy*(1.22+.117*shine.y);
    fade=approach*(1.-smoothstep(30.,46.,r));
  #endif
  gl_Position=projectionMatrix*p;
}`;
const flame=`
varying vec2 voice;
varying vec3 base,a,b;
varying vec2 st;
varying float tick,fade;
mat2 turn(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
float snip(float radial,float width){return 1.-smoothstep(.0,width,abs(radial));}
float leaf(vec2 p,float side,float angle){
   p.x*=side;p=turn(angle)*p;
   p-=vec2(.205,.103);p.x+=.09*p.y;
   float ridge=.5+.5*cos(11.*atan(p.x,p.y));
   float r=length(p/vec2(.083,.183));
   return (snip(r-.792,.229)+.29*snip(r,.989))*(.36+.63*smoothstep(-.2,.084,p.y))*(.76+.24*ridge);
}
float curl(vec2 p,float phase){
  p=turn(phase)*p;
  float angle=atan(p.y,p.x)+3.141592;
  float d=length(p)-(.236+.031*angle+.026*sin(2.*angle));
  return pow(snip(d,.038),2.)*sin(angle*.5);
}
void main(){
  vec2 p=(st-.5)*2.;
  float t=tick*1.23;
  float h=length(p);
  float rip=length(p+.013*vec2(sin(t+p.y*9.),cos(t+p.x*12.)));
  float glow=exp(-3.65*h*h);
  float core=1.-smoothstep(.082,.209,rip);
  vec3 mainCol=base*.87+.08;
  vec3 rgb=mainCol*(.96*glow+core)+vec3(1.,.99,.88)*(1.-smoothstep(.043,.115,h));
  float loopA=leaf(p,1.,-.682+.192*sin(1.5*t))+curl(p,t*.76);
  float loopB=leaf(p,-1.,-.682+.192*sin(1.5*t))+curl(p,-t*.61+2.7);
  rgb+=1.67*loopA*(a+.027)+1.67*loopB*(b+.027);
  float motes=0.;
  for(int i=0;i<7;i++){
    float f=float(i);
    float angle=2.4*f+.73*t;
    vec2 dust=vec2(cos(angle)*(.379+.033*f),sin(angle)*.37+.224*sin(.8*t+f));
    float r=length(p-dust);
    float e=snip(r,.033)+snip(r,.131)*.27;
    rgb+=e*mix(a,b,step(.5,fract(.618*f)))*2.1;
    motes+=e;
  }
  float rim=snip(h-.532-.013*sin(t*2.),.035)*voice.x;
  float light=voice.y*exp(-3.41*h*h);
  float glint=snip(h-.545-.087*voice.y,.069)*voice.y;
  rgb+=rim*(a+.15)+(base+.155)*1.17*light+(b+.16)*glint;
  gl_FragColor=vec4(rgb,fade*min(1.,glow*.623+core+1.9*(loopA+loopB+motes)+.77*rim+.537*light+glint));
  #include <colorspace_fragment>
}`;
const plate=`uniform sampler2D letters;varying vec2 labelUV;varying float fade;
 void main(){vec4 glyph=texture2D(letters,labelUV);gl_FragColor=vec4(glyph.rgb,glyph.a*fade);
 #include <colorspace_fragment>
 }`;
export function wispCloud(){
 const col=['mainHue','firstHue','secondHue'],g=new T.PlaneGeometry(1,1);
 const c=document.createElement('canvas');c.width=1024;c.height=1024;
 const paint=c.getContext('2d');
 const letters=new T.CanvasTexture(c);letters.flipY=false;letters.colorSpace=T.SRGBColorSpace;
 const seconds={value:0};
 for(const n of [...col,'slot','shine']){
   const w=n==='slot'||n==='shine'?2:3;
   g.setAttribute(n,new T.InstancedBufferAttribute(new Float32Array(MAX_GUESTS*w),w));
 }
 const sprites=new T.Group();
 function layer(isText){
   const m=new T.InstancedMesh(g,new T.ShaderMaterial({
     transparent:true,depthTest:true,depthWrite:false,uniforms:{seconds,letters:{value:letters}},
     toneMapped:false,vertexShader:vertex,fragmentShader:isText?plate:flame,defines:isText?{NAME_PLATE:1}:{}
   }),MAX_GUESTS);
   m.count=0;m.frustumCulled=false;m.renderOrder=isText?8:7;
   sprites.add(m);return m;
 }
 const fire=layer(false),names=layer(true),mat=new T.Matrix4(),colour=new T.Color();
 const current=new Map(),goal=new T.Vector3();let old='',prevT=0;
 function update(scene,zone,pose,state,ms,reduce){
   if(sprites.parent!==scene)scene.add(sprites);
   seconds.value=reduce?0:ms*.001;
   let i=0,sig='',labels=[],active=false;
   const dt=Math.min(.56,(ms-prevT)*.001);prevT=ms;
   const ids=new Set();
   for(const user of state.people.values()){
     const p=user.pos;
     if(state.mode!=='live'||!p||p[0]!==zone||state.muted.has(user.id)||i>=MAX_GUESTS)continue;
     const phase=parseInt(user.id.slice(0,4),16)*.001;
     goal.set(p[1],p[2]-.184,p[3]);
     // On a shared arrival point, orbit the visitor instead of filling their view.
     if(Math.hypot(goal.x-pose.x,goal.z-pose.z)<.706){goal.x+=1.104*Math.sin(phase);goal.z+=1.104*Math.cos(phase);}
     let q=current.get(user.id);
     if(!q||q.distanceToSquared(goal)>12||reduce)q=goal.clone();
     else q.lerp(goal,1-Math.exp(-dt*8.921));
     current.set(user.id,q);ids.add(user.id);
     mat.makeTranslation(q.x,q.y,q.z);fire.setMatrixAt(i,mat);names.setMatrixAt(i,mat);
     sig+=user.id+user.colours.join('');
     for(let l=0;l<3;l++){
       colour.set(user.colours[l]);
       g.attributes[col[l]].setXYZ(i,colour.r,colour.g,colour.b);
     }
     g.attributes.slot.setXY(i,phase,i);
     const talk=user.mic&&user.speaking>ms;
     const pulse=Math.max((user.flash||0)-ms,0);
     const energy=Math.max(reduce?(pulse>0?.77:0):Math.min(1,pulse/420)*(.87+.083*Math.cos(.006*ms)),
       talk?(reduce?.95:.38+.76*Math.min(1,user.level||0)):0);
     active||=energy>0||g.attributes.shine.getY(i)>0;
     g.attributes.shine.setXY(i,user.mic?.79:0,energy);
     labels.push(user);i++;
   }
   for(const id of current.keys())if(!ids.has(id))current.delete(id);
   const changed=fire.count!==i||sig!==old;
   fire.count=names.count=i;sprites.visible=i>0;
   if(!i){old='';return changed}
   fire.instanceMatrix.needsUpdate=names.instanceMatrix.needsUpdate=true;
   if(sig!==old){
     paint.clearRect(0,0,c.width,c.height);
     paint.textAlign='center';paint.textBaseline='middle';paint.font='600 25px system-ui,sans-serif';
     labels.forEach(({name,colours},j)=>{
       const x=j%4*256,y=Math.floor(j/4)*64;
       paint.fillStyle='rgba(14,32,33,.88)';paint.beginPath();paint.roundRect(x+4,y+6,248,52,15);paint.fill();
       paint.fillStyle=colours[0];paint.beginPath();paint.arc(x+22,y+32,7,0,Math.PI*2);paint.fill();
       paint.fillStyle='#fff1d1';paint.fillText('Guest '+name,x+140,y+32,209);
     });
     letters.needsUpdate=true;
     for(const x of [...col,'slot'])g.attributes[x].needsUpdate=true;
   }
   g.attributes.shine.needsUpdate=true;
   old=sig;return !reduce||changed||active;
 }
 return {update,group:sprites};
}
