import {asset} from '../academy/files.js';
// A view-dependent reflection from empty, sunlit scenery. Project the
// reflected ray onto the enclosing shore at water level and sample one
// of its four pre-rendered faces, avoiding a mirror pass for each VR eye.
import {underwater} from './fish.js';
import {understory} from './understory.js';
import {fieldstone} from './fieldstone.js';
function jadeSurface(T,kit,baking){
 const clock={value:0};
 if(baking)return {ready:Promise.resolve(),frame(){}};
 underwater(T,kit,clock);
 const skyline={value:null};
 const ready=new T.TextureLoader().loadAsync(asset('shore.webp')).then(t=>{
    t.colorSpace=T.SRGBColorSpace;t.flipY=false;t.needsUpdate=true;skyline.value=t;
 });
 const mat=new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms:{skyline,clock},
   vertexShader:`
     varying vec3 pos;
     void main(){pos=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);}
   `,
   fragmentShader:`
     varying vec3 pos;uniform sampler2D skyline;
     uniform float clock;
     vec3 mirror(vec3 ray,vec2 ripple,float distanceScale){
        vec2 bb=vec2(20.01,8.51),p=clamp(pos.xz-vec2(0.,-40.5),-.997*bb,.997*bb);
        vec2 halfLine=(bb-p*sign(ray.xz))/max(abs(ray.xz),.0002);
        float toBank=min(halfLine.x,halfLine.y);
        vec2 h=p+toBank*ray.xz;
        bool side=abs(h.x)>abs(h.y);
        float den=max(abs(h.x),abs(h.y));
        vec2 film=vec2(side?sign(h.x)*h.y:-sign(h.y)*h.x,-ray.y*toBank-.29)/max(.01,den);
        float face=side?(h.x>0.?1.:3.):(h.y>0.?2.:.0);
        film+=ripple;
        vec2 uv=vec2(.5+.5*film.x,1.-film.y);
        vec3 sky=textureLod(skyline,(vec2(face,0.)+clamp(uv,.006,.994))*vec2(.25,1.),.775+distanceScale*1.41).rgb;
        return mix(sky,vec3(.321,.514,.769),smoothstep(.84,1.67,film.y));
     }
     void main(){
        vec3 delta=pos-cameraPosition;
        float range=length(delta);
        vec3 v=delta/max(.0001,range);
        float x=pos.x,z=pos.z,t=clock;
        float dist=smoothstep(5.,26.,range);
        float wind=sin(x*1.27+z*.37+t*.41);
        float roll=sin(z*7.88+x*.94+wind+t*.735);
        float crests=sin(z*18.7-x*1.1-t*1.4)+.46*sin(z*43.+x*2.81+t);
        float wave=roll+.412*crests;
        vec2 offset=vec2(.008*wind+.012*crests,.019*roll+.025*crests)*(.772+dist*.73);
        vec3 shore=mirror(v,offset,dist);
        float shallow=1.-smoothstep(0.,2.76,min(min(z+49.,-32.-z),20.-abs(x)));
        vec3 base=mix(vec3(.012,.154,.197),vec3(.051,.393,.279),.391+.16*sin(z+x*.367)+.11*wave+shallow*.46);
        float F=pow(clamp(1.-abs(v.y),.0,1.),2.);
        vec3 col=mix(base,shore*vec3(.855,1.085,1.191),.207+.473*F);
        float band=max(.0,1.-abs(v.x+.32)*2.);
        float cutoff=1.477-.263*band;
        float glints=smoothstep(cutoff,cutoff+.107,wave)/(1.+2.28*fwidth(wave));
        col+=mix(vec3(.12,.21,.196),vec3(.84,.66,.349),band)*glints;
        gl_FragColor=vec4(col,.552+.411*F);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
     }
   `
 });
 for(const [x,z,width,depth] of [[0,-40.5,40,17],[-25,-38.5,10,5]]){
    const surface=new T.Mesh(new T.PlaneGeometry(width,depth).rotateX(-Math.PI/2),mat);
    surface.name='Jade water';surface.position.set(x,.016,z);kit.add(surface);
 }
 return {ready,frame(ms){clock.value=ms*.001}};
}
export function buildPond(T,kit,baking=false){
 const {pole,ball,box,geo,shadow,sign}=kit;
 const {bush,bloom,moss}=understory(T,kit);
 const {sin,cos,PI}=Math,turn=PI*2;
 let seed=71039;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const any=arr=>arr[Math.floor(rand()*arr.length)];
 const wood=0x844329,bark=0x624433,oak=0xb17141,gold=0xe1ad53,reed=0x7c993e,ink=0x373d48,rim=0x262c36;
 const beam=(a,b,r,c,r2=r)=>{
   const v=new T.Vector3(...b).sub(new T.Vector3(...a));
   const g=new T.CylinderGeometry(r2,r,v.length(),5,1,true);
   g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()));
   geo(g.translate(...a.map((f,i)=>(f+b[i])*.5)),c);
 };
 function tri(positions,c,tier=2){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.computeVertexNormals();g.userData.distanceTier=tier;geo(g,c);
 }
 function lantern(x,y,z,k=1){
   kit.glow(x,y,z,.96*k);
   pole(x,y,z,.195*k,.38*k,0xffc262,8);
   for(const dy of [-.21,.21])pole(x,y+dy*k,z,.16*k,.06*k,bark);
   pole(x,y-.34*k,z,.035*k,.2*k,0xb73c24,5);
   for(let n=0;n<4;n++)pole(x+sin(n*PI/2)*k*.19,y,z+cos(n*PI/2)*k*.19,.011*k,.39*k,wood,4);
 }
 // Pier. The central line and both side paths remain clear, including behind both seats.
 box(0,.009,-29,18,.016,6,0x553727);
 for(let i=0;i<26;i++){
   const z=-26-(i+.5)*6/26;
   const split=-4+rand()*8;
   for(const [l,r] of [[-9,split],[split,9]])box((l+r)/2,.019,z,r-l-.017,.016,.222,any([0xb4784b,0xbc8556,0xc08961,0xb57e55,0xc59564]));
 }
 for(let i=-4;i<=4;i++){
   const x=2.18*i;
   box(x,.33,-31.9,.14,.65,.14,wood);
   box(x,.63,-31.9,.185,.06,.185,oak);
   if(i===-4||i===4)lantern(x,.885,-31.9,.82);
   else ball(x,.703,-31.9,.087,.082,.087,gold);
 }
 for(const y of [.17,.47])box(0,y,-31.9,17.46,.083,.084,wood);
 for(const d of [-1,1]){
   const x=d*2.6,z=-30.4,s=d*3.58;
   shadow(x,z,.95,.66,.43);shadow(s,z,.65,.6,.4);
   for(const u of [-1,1])for(const w of [-1,1])box(x+u*.34,.15,z+w*.24,.09,.29,.09,bark);
   box(x,.26,z,.92,.097,.72,wood);
   box(x,.319,z,.86,.032,.66,0xe6b56b);
   box(x,.375,z,.86,.09,.66,d<0?0x456963:0xa05338);
   for(const side of [-1,1])box(x+side*.336,.422,z,.018,.006,.659,0xe4b675);
   pole(s,.20,z,.15,.39,wood);pole(s,.074,z,.31,.082,wood,10);
   pole(s,.41,z,.46,.095,wood,14);pole(s,.461,z,.43,.02,0xc18b57,14);
   pole(s,.48,z,.3,.028,0x743825,12);
   const glaze=0xafdbc6;
   ball(s,.57,z,.135,.10,.135,glaze);pole(s,.658,z,.075,.017,glaze);ball(s,.677,z,.027,.017,.027,gold);
   beam([s,.555,z],[s-d*.20,.627,z],.057,glaze,.029);
   const hoop=new T.TorusGeometry(.063,.013,4,12);geo(hoop.translate(s+d*.127,.579,z),glaze);
   for(const w of [-1,1]){
     pole(s-.10*d,.535,z+w*.178,.054,.08,0xe8debb);
     pole(s-.10*d,.577,z+w*.178,.047,.005,0x874423);
   }
 }
 // Pointed cutouts and compact blossom clusters provide scale at the edge.
 function lotus(x,z,r,bloom){
   const leaves=[],spin=rand()*turn;
   for(let i=0;i<10;i++){
     const a=i*.554+spin,b=a+.554;
     leaves.push(x,.064,z,x+cos(b)*r,.079,z+sin(b)*r,x+cos(a)*r,.079,z+sin(a)*r);
   }
   tri(leaves,any([0x659444,0x86aa4d,0x7a9a46,0x629759,0x548462]));
   if(bloom){
     const petals=[];
     for(let j=0;j<10;j++){
       const a=j*turn/10, b=a+PI*.5;
       const ux=.05*cos(b),uz=.05*sin(b),p=[x,.09,z],q=[x+.14*cos(a),.195,z+.14*sin(a)];
       const l=[x+.079*cos(a)-ux,.175,z+.079*sin(a)-uz],v=[l[0]+ux*2,.175,l[2]+uz*2];
       petals.push(...p,...v,...l,...l,...v,...q);
     }
     tri(petals,any([0xffccbe,0xffafb6,0xffeee0]));ball(x,.168,z,.064,.055,.064,0xfac758);
   }
 }
 for(const [x,z] of [[-7,-34],[4.3,-34.1],[10,-35],[9,-43],[-3,-43],[-12,-38],[-12,-46],[15,-39],[-18,-39],[1,-47],[-1,-35.8],[-21.4,-38.5]]){
   for(let i=0;i<9;i++){
     const a=turn*.382*i,r=Math.sqrt(i)*.5;
     lotus(x+cos(a)*r,z+sin(a)*r,.125+rand()*.16,i===0||i===4);
   }
 }
 // Broken granite lip, wet reed blades and a soft grassy inner rim.
 function bank(x,z,u,v,length){
   const colors=[0x879081,0xa5a99a,0x898b83,0xa69e89,0xb5ae99,0x707973];
   for(let s=.22;s<length;s+=.54+rand()*.55){
     const t=rand()*.56-.28,px=x+u*s+v*t,pz=z+v*s-u*t, h=.19+.43*rand();
     fieldstone(T,geo,'bank',px,.02,pz,.4+Math.abs(u)*.29,h,.4+Math.abs(v)*.29,any(colors));
     if(rand()<.35)moss(px,h*.67,pz,any([0x8aab4c,0x81964f,0x788d41]));
     if(rand()<.37){
       const b=[];
       for(let j=0;j<10;j++){
         const bx=px+rand()*.43-.215,bz=pz+rand()*.43-.215;
         const a=[bx-.029,0,bz],c=[bx+.029,0,bz],d=[bx+rand()*.39-.19,.39+rand()*.79,bz+rand()*.41-.2];
         b.push(...a,...c,...d);
       }
       tri(b,any([0x9dba5b,0x678642,reed]));
     }
   }
 }
 bank(-20,-49,1,0,40);bank(20,-49,0,1,17);bank(-20,-49,0,1,8);bank(-20,-36,0,1,4);
 for(const d of [-1,1])bank(d*9.1,-32,d,0,10.9);
 for(const z of [-41,-36]){bank(-30,z,1,0,4.3);bank(-22.28,z,1,0,2.28);}
 bank(-30,-41,0,1,5);

 // Bent willows. Paint the falling sprays as tapered paired ribbons.
 function willow(x,z,k){
   shadow(x,z,2.7*k,1.73*k,.42);
   const b=[x+.39*k,1.35*k,z],c=[x-.11*k,2.72*k,z];
   beam([x,0,z],b,.36*k,bark,.238*k);beam(b,c,.247*k,bark,.194*k);
   const colors=[0x708b45,0x89ac4e,0xadc954,0xcbdb6b];
   for(let i=0;i<6;i++){
     const a=i*turn/6, t=(i%2===0?1.66:1.24)*k;
     const end=[x+t*cos(a),k*(3.55+.43*rand()),z+t*sin(a)];
     beam(c,end,.145*k,bark,.053*k);
     kit.spray(...end,2.66*k,2.82*k,10,-.3-a,.698,.112,1.083);
     kit.spray(...end,3.16*k,2.88*k,11,1.57-a,-.67,.117,1.31);
     for(const dx of [-1,1])kit.spray(end[0]+.94*k*cos(a),end[1]-.772*k,end[2]+.94*k*sin(a),
       2.807*k,3.75*k,10,1.57-a+.51*dx,-.21,.08*dx,1.183);
     kit.spray(end[0],end[1]+.45*k,end[2],2.93*k,2.334*k,11,.12-a,-1.221,.071,1.323);
     for(let j=0;j<4;j++){
       const angle=a+.19*(j-4),span=k*(.8+rand()*.54),drop=k*(1.75+rand()*2),skew=k*(rand()-.5);
       const rib=[];
       let l,r;
       for(let m=0;m<=5;m++){
         const f=m*.2, radius=span*(1-(f-1)*(f-1))+.31*k;
         const px=end[0]+radius*cos(angle)+skew*f,pz=end[2]+radius*sin(angle);
         const y=end[1]+(.3+.5*sin(PI*f))*k-drop*f*f;
         const w=k*.12*(1.-f*f), lp=[px-w*sin(angle),y,pz+w*cos(angle)],rp=[px+w*sin(angle),y,pz-w*cos(angle)];
         if(m)rib.push(...l,...lp,...rp,...l,...rp,...r);
         l=lp;r=rp;
       }
       tri(rib,any(colors));
     }
   }
 }
 for(const args of [[-11.9,-32.25,1.23],[13.7,-32.36,1.17],[-14.1,-47.53,1.26],[11,-48.19,1.08],[-17.59,-43.7,1.03]])willow(...args);
 // Small shoreline islets anchor the roots, with low azalea clusters on the two banks.
 for(const [x,z,k] of [[-14.1,-47.53,1.26],[11,-48.19,1.08],[-17.59,-43.7,1.03]]){
   fieldstone(T,geo,'bank',x,0,z,1.67*k,.46,1.81*k,0x777e66);
   for(let i=0;i<9;i++)fieldstone(T,geo,'bank',x+k*1.26*cos(i*turn/9),.12,z+k*1.2*sin(i*turn/9),
        rand()*.41+.41,.36+rand()*.5,.62,any([0xa6aa92,0x848b6e,0xb2a58f]));
 }
 for(const x of [-13.7,-10.5,10.2,12.6,4,-1.2,-8.6]){
   const z=Math.abs(x)>9?-32.23:-49.2;
   for(let i=-1;i<=1;i++){
     const u=x+i*.48,v=z+rand()*.55;
     bush(u,0,v,.689,.872,any([0x52794b,0x476438,0x608351]),4);
     const stems=[];
     for(let j=0;j<8;j++){
       const a=j*2.4,r=.19+.27*rand();
       const bx=u+cos(a)*r,bz=v+sin(a)*r,by=.64+.24*rand();
       // The bloom is supported even when looking across the folded leaves.
       // Two crossing, tapering blades per stem use the blossom's fade range.
       const x0=u+.35*r*cos(a),z0=v+.35*r*sin(a);
       stems.push(x0-.017,.305,z0,x0+.017,.305,z0,bx,by,bz,
                  x0,.305,z0-.017,x0,.305,z0+.017,bx,by,bz);
       bloom(bx,by,bz,.137,any([0xffd5b9,0xd76665,0xf99990,0xf5bcb9]));
     }
     tri(stems,0x527042,3);
   }
 }
 // Curved gable eaves for the bridge and clustered far-bank silhouettes.
 function roof(x,y,z,w,d,rise){
   const ridgeY=y+rise;
   for(const side of [-1,1]){
     const coords=[];
     const pt=(i,j)=>[x+side*w*.5*i,y+rise*((1.-i)**2+.20*Math.pow(Math.abs(j),6)*i*i)+i*i*.125,z+j*d*.5];
     for(let j=-4;j<4;j++){
       for(let i=0;i<4;i++){
         const a=pt(i/4,j/4),b=pt(i/4,(j+1)/4),c=pt((i+1)/4,(j+1)/4),e=pt((i+1)/4,j/4);
         coords.push(...a,...b,...c,...a,...c,...e,...a,...c,...b,...a,...e,...c);
         if(j===-4||j===3)beam(j===-4?a:b,j===-4?e:c,.075,gold);
       }
       beam(pt(1,j/4),pt(1,(j+1)/4),.13,wood);
     }
     tri(coords,side>0?ink:0x495368,0);
     for(let i=-9;i<=9;i++)for(let j=0;j<4;j++)beam(pt(j/4,i/9),pt((j+1)/4,i/9),.039,rim);
     ball(x,ridgeY+.08,z+side*d*.49,.19,.28,.19,gold);
   }
   box(x,ridgeY,z,.26,.25,d+.24,rim);
 }
 // Two Star Bridge, three bays under cover with open rails along both sides.
 box(-24,.021,-38.5,3,.032,9,0x75432b);
 for(let j=0;j<33;j++)box(-24,.047,-34-(j+.5)*9/33,2.99,.021,.263,any([0xb68151,0xc4915b,0xa46945]));
 for(const d of [-1,1]){
   const x=-24+d*1.4;
   for(const h of [.22,.77])box(x,h,-38.5,.14,.12,8.97,wood);
   for(let j=0;j<25;j++)box(x,.49,-34.08-j*.37,.067,.55,.066,oak);
   for(let j=0;j<=4;j++){
     const z=-34.22-2.14*j;
     pole(x,1.49,z,.113,2.94,wood,10);pole(x,.138,z,.192,.22,0x89826f);
     for(const h of [.86,2.67])pole(x,h,z,.144,.077,gold);
     if(d===1)box(-24,2.86,z,3.05,.17,.18,bark);
     if(j===0||j===4)lantern(x-d*.36,2.51,z,.92);
   }
   box(x,2.98,-38.50,.19,.25,9.45,bark);
 }
 roof(-24,2.98,-38.5,4.05,9.8,1.05);
 sign(-24,3.14,-33.57,2.19,.54,0,'Two Star Bridge');
 sign(-24,3.14,-43.43,2.19,.54,PI,'Two Star Bridge');
 // The Scriptorium, Pavilion and Observatory use the main architectural kit.
 // Ginkgo on the Other Bank, with a long resting bench below.
 beam([2,0,-56],[1.37,3.82,-56.7],.45,bark,.28);
 for(let j=0;j<9;j++){
   const x=1.37+cos(j*2.4)*2.24,y=4.8+j*.36,z=-56.7+sin(j*2.4)*1.82;
   beam([1.37,3.73,-56.7],[x,y,z],.21,bark,.08);
   kit.spray(x,y+.52,z,5.77,4.27,12,1.57-j*2.4,-.63,.11,1.42);
   kit.spray(x,y+.77,z,4.54,3.99,12,j*2.42,.27,-.2,1.29);
   kit.spray(x,y+.69,z,4.84,4.68,12,.13+j*1.322,1.12,-.27,1.24);
   // Split the ginkgo canopy into loose scalloped fans on its lit edge.
   for(let a=0;a<5;a++){
     const m=a*2.4+.6*j,dr=1.51+.32*cos(9*m);
     kit.spray(x+dr*sin(m),y+.54+.77*sin(m*5),z+dr*cos(m),2.51,2.644,12,m,-.322,.23*sin(m),1.032);
   }
 }
 box(2,.46,-54.3,3.62,.12,.53,oak);
 for(const d of [-1,1])box(2+1.36*d,.22,-54.3,.24,.45,.48,wood);
 return jadeSurface(T,kit,baking);
}
