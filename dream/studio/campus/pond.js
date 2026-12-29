// North bank of the school. All bank furniture is world-space, public scenery.
// The water mirrors a hand-painted-in-code skyline. No second scene render or camera.
function jadeSurface(T,kit){
  const w=640,h=144, pixels=new Uint8Array(w*h*4);
  function dab(x,y,c){const i=(x+y*w)*4;pixels[i]=c>>16;pixels[i+1]=(c>>8)&255;pixels[i+2]=c&255;pixels[i+3]=255;}
  for(let x=0;x<w;x++){
    const u=(x-320)/8, trees=23+11*Math.sin(u*.8)+7*Math.sin(u*1.6)+4*Math.sin(u*7)+3*Math.sin(u*23);
    for(let y=0;y<h;y++){
      const mist=58+9*Math.sin(.12*u)+17*Math.sin(.3*u)+4*Math.sin(.93*u);
      let color=y<4?0x466e60:y<trees?0x719a55:y<mist?0x81a9a2:y<85?0xffedbf:0x8fcfdb;
      if(((u-2)/5)**2+((y-35)/27)**2<1)color=0xe4b949;
      if(((u+14)/4)**2+((y-30)/23)**2<1)color=0xa4bc51;
      for(const zone of [[-24,5,33],[-5,4.4,29],[19,5,41]]){
        const d=Math.abs(u-zone[0]);
        if(d<zone[1]&&y<zone[2])color= Math.cos(3*u)<.1&&y>7&&y<zone[2]-4?0xffbd61:0x673f2f;
        if(y>=zone[2]-4&&y<zone[2]+13-d*2&&d<zone[1]+1)color=0x293a48;
      }
      dab(x,y,color);
    }
  }
  const sky=new T.DataTexture(pixels,w,h);
  sky.colorSpace=T.SRGBColorSpace; sky.magFilter=sky.minFilter=T.LinearFilter;sky.needsUpdate=true;
  const clock={value:0};
  const mat=new T.ShaderMaterial({
    uniforms:{skyline:{value:sky},clock},
    vertexShader:`
      varying vec3 pos;
      void main(){pos=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);}
    `,
    fragmentShader:`
      varying vec3 pos;
      uniform sampler2D skyline;
      uniform float clock;
      void main(){
        vec3 v=normalize(pos-cameraPosition);
        float x=pos.x,z=pos.z,t=clock;
        float wave=sin(z*10.+x*.84+sin(x*2.2+t)+t*.87)+.45*sin(z*22.-x*1.1-t*1.4)+.29*sin(z*41.+x*2.8+t);
        float reach=max(0.,(49.+z)/max(.12,-v.z));
        vec2 st=vec2(.5+(x+v.x*reach+.3*wave)/80.,-v.y*reach/18.+wave*.034);
        vec3 bank=texture2D(skyline,st).rgb;
        float north=smoothstep(.12,.65,-v.z)*(1.-smoothstep(.34,.5,abs(st.x-.5)));
        float shallow=1.-smoothstep(0.,1.85,min(min(z+49.,-32.-z),20.-abs(x)));
        vec3 col=mix(vec3(.012,.18,.174),vec3(.064,.34,.258),.48+.23*sin(z+x*.3)+.15*wave+shallow*.3);
        vec3 horizon=mix(vec3(.37,.58,.60),bank,north);
        col=mix(col,horizon,(1.-abs(v.y))*.50);
        float band=max(.0,1.-abs(v.x+.32)*2.);
        float cutoff=1.58-.28*band;
        float glints=smoothstep(cutoff,cutoff+.12,wave)/(1.+1.8*fwidth(wave));
        col+=mix(vec3(.16,.29,.25),vec3(.82,.63,.32),band)*glints;
        gl_FragColor=vec4(col,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  });
  for(const [x,z,width,depth] of [[0,-40.5,40,17],[-25,-38.5,10,5]]){
    const surface=new T.Mesh(new T.PlaneGeometry(width,depth).rotateX(-Math.PI/2),mat);
    surface.name='Jade water';surface.position.set(x,.015,z);kit.add(surface);
  }
  return ms=>{clock.value=ms*.001;};
}

export function buildPond(T,kit){
 const {pole,ball,box,geo,shadow,sign}=kit;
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
 function tri(positions,c){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.computeVertexNormals();geo(g,c);
 }
 function lantern(x,y,z,k=1){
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
       petals.push(...p,...v,...l,...l,...v,...q,...p,...l,...v,...v,...l,...q);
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
   const colors=[0x869176,0xb7baa8,0x8f9482,0xaba894,0xc8c2a8,0x767e76];
   for(let s=.22;s<length;s+=.54+rand()*.55){
     const t=rand()*.56-.28,px=x+u*s+v*t,pz=z+v*s-u*t, h=.19+.43*rand();
     ball(px,.02,pz,.4+Math.abs(u)*.29,h,.4+Math.abs(v)*.29,any(colors));
     if(rand()<.35)ball(px,h*.67,pz,.33,.165,.33,any([0x8aab4c,0x81964f,0x788d41]));
     if(rand()<.37){
       const b=[];
       for(let j=0;j<10;j++){
         const bx=px+rand()*.43-.215,bz=pz+rand()*.43-.215;
         const a=[bx-.029,0,bz],c=[bx+.029,0,bz],d=[bx+rand()*.39-.19,.39+rand()*.79,bz+rand()*.41-.2];
         b.push(...a,...c,...d,...a,...d,...c);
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
     ball(end[0],end[1],end[2],1.44*k,.78*k,1.4*k,colors[1]);
     ball(end[0],end[1]+.45*k,end[2],1.07*k,.61*k,1.13*k,colors[2]);
     for(let j=0;j<9;j++){
       const angle=a+.19*(j-4),span=k*(.8+rand()*.54),drop=k*(1.75+rand()*2),skew=k*(rand()-.5);
       const rib=[];
       let l,r;
       for(let m=0;m<=5;m++){
         const f=m*.2, radius=span*(1-(f-1)*(f-1))+.31*k;
         const px=end[0]+radius*cos(angle)+skew*f,pz=end[2]+radius*sin(angle);
         const y=end[1]+(.3+.5*sin(PI*f))*k-drop*f*f;
         const w=k*.12*(1.-f*f), lp=[px-w*sin(angle),y,pz+w*cos(angle)],rp=[px+w*sin(angle),y,pz-w*cos(angle)];
         if(m)rib.push(...l,...lp,...rp,...l,...rp,...r,...l,...rp,...lp,...l,...r,...rp);
         l=lp;r=rp;
       }
       tri(rib,any(colors));
     }
   }
 }
 for(const args of [[-11.9,-32.25,1.23],[13.7,-32.36,1.17],[-14.1,-47.53,1.26],[11,-48.19,1.08],[-17.59,-43.7,1.03]])willow(...args);
 // Small shoreline islets anchor the roots, with low azalea clusters on the two banks.
 for(const [x,z,k] of [[-14.1,-47.53,1.26],[11,-48.19,1.08],[-17.59,-43.7,1.03]]){
   ball(x,0,z,1.67*k,.46,1.81*k,0x777e66);
   for(let i=0;i<9;i++)ball(x+k*1.26*cos(i*turn/9),.12,z+k*1.2*sin(i*turn/9),rand()*.41+.41,.36+rand()*.5,.62,any([0xa6aa92,0x91a655,0xd3c5a4]));
 }
 for(const x of [-13.7,-10.5,10.2,12.6,4,-1.2,-8.6]){
   const z=Math.abs(x)>9?-32.23:-49.2;
   for(let i=-1;i<=1;i++){
     const u=x+i*.48,v=z+rand()*.55;
     ball(u,.32,v,.69,.52,.6,any([0x52794b,0x476438,0x608351]));
     for(let j=0;j<8;j++){
       const a=j*2.4,r=.19+.27*rand();
       ball(u+cos(a)*r,.64+.24*rand(),v+sin(a)*r,.145,.123,.143,any([0xffd5b9,0xd76665,0xf99990,0xf5bcb9]));
     }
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
     tri(coords,side>0?ink:0x495368);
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
 function house(x,z,w,d,label,open=false){
   box(x,.15,z,w,.30,d,0xa69882);
   if(!open){
     box(x,1.82,z,w-.44,3.23,d-.54,0xe6d1a3);
     for(let i=-2;i<=2;i++){
       const xx=x+i*w*.16;
       box(xx,1.89,z+d*.5-.235,w*.13,1.94,.10,wood);
       box(xx,1.89,z+d*.5-.173,w*.115,1.73,.05,0xffcf73);
       box(xx,1.88,z+d*.5-.14,w*.115,.071,.046,wood);
       box(xx,1.88,z+d*.5-.14,.063,1.73,.046,wood);
     }
   }
   for(const u of [-1,1]){
     for(const v of [-1,1])pole(x+u*(w/2-.22),1.84,z+v*(d/2-.10),.146,3.61,wood);
     lantern(x+u*(w/2-.73),2.73,z+d/2+.12,1.38);
   }
   box(x,3.51,z,w+.42,.30,d+.4,wood);
   roof(x,3.44,z,w+1.43,d+1.29,2.37);
   sign(x,3.19,z+d/2+.28,3.45,.71,0,label);
 }
 house(-24,-57.7,9,6.3,'Scriptorium');
 house(-5,-57.5,7.4,5.45,'Field Pavilion',true);
 house(19,-63,9.4,6.1,'Observatory');
 // Paper stars in the Scriptorium windows.
 for(const s of [-1,1]){
   const x=-24+s*2.88;
   const fan=[];
   for(let i=0;i<10;i++){
     const star=j=>[x+(j%2?.178:.474)*sin(j*PI/5),1.89+(j%2?.178:.474)*cos(j*PI/5),-54.47];
     fan.push(x,1.89,-54.47,...star(i+1),...star(i));
   }
   tri(fan,0xfffce1);
 }
 for(let i=0;i<3;i++){
   const ring=new T.TorusGeometry(1.65,.089,6,36);
   geo(ring.rotateY(i*PI/3).translate(19,7.19,-63),gold);
 }
 ball(19,7.19,-63,.54,.54,.54,0xe0a246);
 const moon=new T.TorusGeometry(2.4,.313,8,42);
 geo(moon.translate(19,1.69,-55),0xe4d8bb);
 for(const d of [-1,1]){
   box(19+4.6*d,1.07,-55,4.51,2.14,.51,0xe4d8bb);
   box(19+4.6*d,2.14,-55,4.58,.18,.71,ink);
   lantern(19+2.97*d,2.54,-55,1.5);
 }
 // Ginkgo on the Other Bank, with a long resting bench below.
 beam([2,0,-56],[1.37,3.82,-56.7],.45,bark,.28);
 for(let j=0;j<9;j++){
   const x=1.37+cos(j*2.4)*2.24,y=4.8+j*.36,z=-56.7+sin(j*2.4)*1.82;
   beam([1.37,3.73,-56.7],[x,y,z],.21,bark,.08);
   ball(x,y,z,2.41,1.72,2.37,any([0xecaf2e,0xf4c54b,0xe8b536]));
   ball(x,y+.79,z,1.86,1.22,1.71,0xf6d85b);
   // Split the ginkgo canopy into loose scalloped fans on its lit edge.
   for(let a=0;a<12;a++){
     const m=a*2.4+.6*j,dr=1.84+.46*cos(9*m);
     ball(x+dr*sin(m),y+.54+.77*sin(m*5),z+dr*cos(m),.75,.52,.64,[0xf6d45b,0xffdd7d,0xe9ae38][a%3]);
   }
 }
 box(2,.46,-54.3,3.62,.12,.53,oak);
 for(const d of [-1,1])box(2+1.36*d,.22,-54.3,.24,.45,.48,wood);
 for(let i=0;i<39;i++){
   const x=rand()*78-39, z=-63-rand()*6,h=4+rand()*5;
   pole(x,h*.34,z,.18,h*.65,bark,5);
   for(let l=0;l<3;l++){
     // Ragged pine sprays on several tiers. Seeded profiles avoid an even
     // line of perfect cones when seen looking over the water.
     const a=[],b=[],m=i*.79+l*2.52,rad=3.13-.59*l;
     const pt=(j,t,e)=>[x+sin(m+turn*j/13)*rad*t,h*(.18+.21*l+e),z+cos(m+turn*j/13)*rad*t];
     for(let j=0;j<13;j++){
       const peak=pt(j,.09,.58),left=pt(j,.79,.148),right=pt(j+1,.79,.148);
       const fan=pt(j+.5,1+.15*sin(j*13.6+m),.065+.055*cos(j*2+m));
       a.push(...left,...right,...peak,...left,...fan,...right);
       b.push(...pt(j+.18,.47,.31),...fan,...pt(j+.82,.47,.31));
     }
     tri(a,any([0x376951,0x35604d,0x518461,0x4c8056]));
     tri(b,l===2?0x698c67:0x43664f);
   }
 }
 return jadeSurface(T,kit);
}
