// Garden of four seasons. All foliage and flower strokes are modeled in 3D.
// Anchors in metres, +Z toward the gate. Fixed seed keeps the composition stable.
import {porchLife} from './porch-life.js';
import {understory} from './understory.js';
export function buildGardens(T,kit){
  const {edging,bush,bloom}=understory(T,kit);
  const {box,pole,ball,shadow}=kit;
  const tau=Math.PI*2, sn=Math.sin, cs=Math.cos;
  let seed=81941;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const pick=palette=>palette[Math.floor(rand()*palette.length)];
  const vec=(x,y,z)=>new T.Vector3(x,y,z);
  const grain=[0x513425,0x72472e,0x734d36,0x875238];
  const greens=[0x486637,0x6c863f,0x88a347,0xb2bd60,0xc9c45d];
  const jade=[0x264a3e,0x365f47,0x467849,0x76a35d,0xa3ba66];
  const plum=[0x8f4850,0xb15a68,0xd77a89,0xf2a1ac,0xffd5ca];
  const pear=[0x667d48,0x97ad68,0xb2c779,0xe0dc9b,0xffefd0];
  const gold=[0x89612d,0xb08227,0xe7a026,0xffc23c,0xffdc6d];
  const scarlet=[0x7b392a,0xa14623,0xd36325,0xee8032,0xf7a640];
  const rocks=[0x8b8062,0xa69572,0x756b56,0x666349];
  const petals=[0xffd169,0xff8051,0xffb5a4,0xffebc7,0xeb797c,0xe17354,0xffb862];
  function branch(a,b,r,R,tone=0x513628,sides=5){
    const v=b.clone().sub(a);
    const geo=new T.CylinderGeometry(R,r,v.length(),sides,1,true).toNonIndexed();
    geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(vec(0,1,0),v.normalize()));
    geo.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);
    geo.userData.distanceTier=r<.066?3:r<.113?2:r<.151?1:0;
    kit.geo(geo,tone);
  }
  // The folded strokes below are grouped by pigment before static batching.
  const swatches=new Map();
  function facet(a,b,c,color){
    if(!swatches.has(color))swatches.set(color,[]);
    const q=swatches.get(color);
    q.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z);
    // The outdoor pigment is already double-sided.
  }
  function leaf(a,b,width,color){
    const mid=a.clone().lerp(b,.5);
    mid.y+=width*.55;
    const side=vec(a.z-b.z,0,b.x-a.x).normalize().multiplyScalar(width);
    facet(a,mid.clone().add(side),b,color);facet(a,b,mid.sub(side),color);
  }
  function rosette(x,y,z,r,palette,n=6){
    for(let i=0;i<n;i++){
      const a=tau*(i+.4*rand())/n, u=r*(.45+rand()*.55);
      leaf(vec(x,y,z),vec(x+u*sn(a),y+(r-u*.72)*(.8+rand()),z+u*cs(a)),r*(.1+rand()*.16),pick(palette));
    }
  }
  function blossom(x,y,z,r,color){
    const a=rand()*tau, u=vec(cs(a),0,-sn(a)), v=vec(.7*sn(a),.72,.7*cs(a)), c=vec(x,y,z);
    // Tipped toward the edge of the bed, with a recessed golden heart.
    for(let i=0;i<5;i++){
      const t=i*tau/5;
      const edge=j=>c.clone().addScaledVector(u,cs(j)*r).addScaledVector(v,sn(j)*r);
      facet(c,edge(t-.58),edge(t+.58),color);
    }
    const dot=c.clone().addScaledVector(vec(sn(a),-.98,cs(a)),.03*r);
    facet(dot.clone().addScaledVector(u,.35*r),dot.clone().addScaledVector(u,-.35*r),dot.clone().addScaledVector(v,.4*r),0xffd052);
  }
  function flowers(x,y,z,r,colors,n=5,cell=4){
    bush(x,y,z,r,r*1.086,pick(jade.slice(0,3)),cell);
    for(let i=0;i<n;i++){
      const a=i*2.4,u=.14+.8*Math.sqrt((i+1)/n);
      const X=x+u*r*sn(a),Z=z+u*.8*r*cs(a);
      rosette(X,y+.24*r,Z,.46*r,greens,3);
      blossom(X,y+r*(1.1-.48*u*u+.14*rand()),Z,.22*r,pick(colors));
    }
  }
  function tree(x,z,S,palette,fruit=false,bed=true){
    const tilt=rand()*tau,axis=vec(sn(tilt),0,cs(tilt));
    const base=vec(x,0,z), mid=vec(x,1.14*S,z).addScaledVector(axis,.12*S);
    const fork=vec(x,2.07*S,z).addScaledVector(axis,-.12*S);
    branch(base,mid,.275*S,.17*S,grain[0],8);
    branch(mid,fork,.194*S,.135*S,grain[1],7);
    for(let i=0;i<4;i++){
      const t=i*1.57+tilt;
      branch(vec(x,.42*S,z),vec(x+.53*S*sn(t),.01,z+.53*S*cs(t)),.158*S,.046*S,grain[1]);
    }
    for(let i=0;i<7;i++){
      const t=i*2.4+tilt, u=vec(sn(t),0,cs(t)), side=vec(-cs(t),0,sn(t));
      const top=i===6;
      const ray=top ? .23:1.12+.46*rand(), rise=top?4.72:3.14+i*.159+.33*rand();
      const bend=fork.clone().addScaledVector(u,ray*S*.63);
      bend.y=S*(2.27+i*.16);
      const tip=vec(fork.x,rise*S,fork.z).addScaledVector(u,ray*S);
      branch(i<2?mid.clone().lerp(fork,.74):fork,bend,.124*S,.084*S,grain[1]);
      branch(bend,tip,.09*S,.038*S,grain[2]);
      const twig=tip.clone().addScaledVector(side,.54*S);twig.y-=.38*S;
      branch(bend,twig,.05*S,.021*S,pick(grain),4);
      const R=S*(.89+.35*rand());
      const {x:X,y:Y,z:Z}=tip;
      const cell=palette===plum||palette===pear?2:palette===scarlet||palette===gold?1:0;
      for(let j=0;j<4;j++)kit.spray(X+.261*sn(t),Y+.16*R,Z+.27*cs(t),R*2.644,R*(j===0?2.28:2.42),cell,t+j*1.558,-.564+j*.423,.226*sn(t)-.169*j,1.163+(i>4?.341:0));
      kit.spray(twig.x,twig.y+.14*S,twig.z,1.71*R,1.44*R,cell,t+.738,.19,-.18,1.24);
      for(let j=0;j<8;j++){
        const a=j*2.4+tilt,h=-.58+rand()*1.34;
        const d=Math.sqrt(1-h*h),w=R*(.12+rand()*.24);
        const center=vec(X+sn(a)*R*d,Y+h*R,Z+cs(a)*R*d);
        const hue=h<-.28?palette[1]:pick(palette.slice(2));
        leaf(center.clone().addScaledVector(u,-w),center.clone().add(vec(w*sn(a),w*(rand()-.48),w*cs(a))),w*.66,hue);
        if(j%2===0)facet(center,center.clone().add(vec(-w*.56,w*.64,-w*.15)),center.clone().add(vec(w*.57,w*.71,w*.47)),palette[4]);
      }
      // Break up the silhouette with sunlit leaf tips and low blossom sprays.
      for(let n=0;n<4;n++){
        const a=n*2.4+tilt,h=.49*sn(i*.62+n*3.8),r=R*(.93+.08*cs(n*5.3));
        const p=vec(X+sn(a)*r,Y+h*R,Z+cs(a)*r);
        const base=p.clone().add(vec(-sn(a)*.22,.044,-cs(a)*.22));
        leaf(base,p.clone().add(vec(.17*sn(a),-.08+.115*cs(a),.17*cs(a))),.092,palette[h>0?4:2]);
        if((palette===plum||palette===pear)&&n%3===0)blossom(p.x,p.y,p.z,.085*S,palette[4]);
      }
      if(fruit){
        for(const k of [-.44,.2])ball(X+k*R,Y-.83*R,Z+.31*R,.117,.115,.117,pick([0xec7528,0xf0a831,0xc65321]));
      }else if(palette===plum||palette===pear){
        for(let k=0;k<3;k++){
          const d=tilt+k*tau/3;
          blossom(X+R*.91*sn(d),Y+R*(rand()-.53),Z+R*.91*cs(d),.1*S,pick([0xffedce,0xffdbc6,0xf59691]));
        }
      }
    }
    shadow(x+.32*S,z-.42*S,2.7*S,2.23*S,.24);shadow(x,z,.84*S,.7*S,.54);
    if(bed){
      for(let i=0;i<5;i++){
        const a=i*tau/5;
        edging(x+.56*sn(a),.11,z+.56*cs(a),.31,.21+rand()*.16,.29,pick(rocks));
      }
      for(let i=0;i<3;i++){
        const a=i*2.09;
        // Ferns in the shaded roots, lighter daisies or camellia on the edge.
        const cell=i===0?9:i===1?6:palette===plum?4:7;
        flowers(x+.54*sn(a),.15,z+.54*cs(a),.38,petals,3,cell);
      }
    }
  }
  // A restrained island at each corner keeps the axial routes open.
  for(const sign of [-1,1]){
    for(const [x,z,s,p] of [[12.4,8.2,.91,plum],[12.4,-8.2,1.07,pear],[11.6,-17,1.14,plum],
      [11.6,-24,1.03,jade],[10,14.1,.86,gold],[14,26,.97,plum],[19,-28,1.28,greens],[19,16,1.07,scarlet]]){
      tree(sign*x,z,s*(.94+.1*rand()),p);
    }
  }
  // Distant woodland, three overlapping heights across the edge of the valley.
  function border(x,z){
    const s=2.7+rand()*3.4, p=pick([greens,jade,jade,greens,pear]);
    pole(x,s*.35,z,.22,s*.7,grain[1],5);
    kit.spray(x,s*.74,z,s*1.46,s*1.44,11,Math.atan2(-x,-13-z)-1.132,-.35,.03,.8);
    kit.spray(x-.6,s*.965,z+.5,s*1.66,s*1.875,11,Math.atan2(-x,-13-z),-.134,-.18,1.167);
    kit.spray(x+.32,s*1.17,z-.41,s*1.777,s*1.584,11,Math.atan2(-x,-13-z)+1.07,.106,.23,1.289);
    kit.spray(x+.3,s*.21,z,s*1.36,s*.89,11,Math.atan2(-x,-13-z),-.21,0,.831);
    kit.spray(x,s,z,s*1.76,s*1.63,11,Math.atan2(-x,-13-z),-.2,rand()*.42-.2,1.34);
  }
  for(let z=-69;z<41;z+=3.45){border(-59,z);border(59,z+rand());}
  for(let x=-59;x<60;x+=3.63){border(x,42);border(x,-71);}

  // Four cultivated rooms, separated by the accessible path cross.
  // Planter rims are inset, so no pickable or solid prop narrows the paths.
  function frame(x,z,w,d,tone=0x985734){
    box(x,.075,z,w,.15,d,0x75543a);
    for(const i of [-1,1]){
      box(x+i*(w/2-.052),.115,z,.105,.23,d,tone);
      box(x,.115,z+i*(d/2-.052),w,.23,.105,tone);
    }
    shadow(x,z,w*.67,d*.69,.21);
  }
  // Pear and mandarin court with a shady wisteria bench.
  tree(-36.3,15.35,1.04,greens,true,false);
  tree(-33.1,16.9,.86,jade,true,false);
  tree(-30.9,14.15,1.03,pear,false,false);
  for(let i=0;i<9;i++){
    flowers(-37.45+.68*i,.01,18.23+.18*cs(i),.45,pick([[0xef7190,0xffa6b1],[0xfbe499,0xffe5d1]]),4,6);
  }
  for(const x of [-30.88,-29.12]){
    for(const z of [17.14,18.74])pole(x,1.28,z,.058,2.56,0x75472e);
    box(x,2.51,17.95,.12,.16,2.1,0x683e23);
  }
  for(let i=0;i<6;i++){
    const z=16.98+i*.38;
    box(-30,2.63,z,2.17,.08,.095,0xaf7941);
    for(let k=0;k<3;k++){
      const x=-30.76+.73*k+.12*sn(i+k);
      // Overlapping drifts above the beams, with racemes under the trellis.
      const tint=pick(greens.slice(1,4)),a=i*1.612+k*2.38;
      const n=2+Math.floor(rand()*3);
      kit.spray(x,2.683,z,1.136,.946,3,a,-1.29,.153*sn(a),.791+.146*greens.indexOf(tint));
      // The last beam carries a sign, so train its lowest blooms inwards.
      const trail=z-(i===5 ? .302 : .12);
      kit.spray(x,2.578-.038*n,trail,.725,.313+.155*n,3,i===5 ? .103*cs(a) : a*.69,-.114,.101*sn(a),.915);
      facet(vec(x-.016,2.745,z),vec(x+.016,2.745,z),vec(x,2.625-.108*n,trail),grain[1]);
      for(let j=0;j<n;j++)bloom(x+.025*cs(i+j),2.53-.108*j,trail,.113-j*.018,
        pick([0x8759a9,0xad8bd4,0xd4b2e6]),true);
    }
  }
  for(let i=0;i<4;i++)box(-30,.382,18.492+i*.133,1.62,.076,.12,i%2?0xab6534:0xb97640);
  for(let j=0;j<3;j++)box(-30,.57+j*.14,18.44,1.62,.095,.062,0x96502e);
  for(const x of [-30.65,-29.35]){
    box(x,.45,18.425,.087,.90,.086,grain[0]);
    box(x,.182,18.88,.08,.365,.08,grain[1]);
  }
  // Train the curtain along the outer beam. The board hangs on a pair of
  // projecting arms ahead of the folded blossoms, above the seated view.
  for(let i=-2;i<=2;i++)kit.spray(-30+i*.458,2.293+.158*cs(i),18.896-.057*Math.abs(i),
      1.33,1.433,3,i*.178,-.091,i*.061,1.31);
  for(const d of [-1,1]){
    const x=-30+d*.516;
    box(x,2.565,19.104,.084,.09,.641,grain[1]);
    pole(x,2.493,19.317,.017,.145,0xb17a39);
  }
  shadow(-30,18.6,1.45,.82,.41);
  box(-30,2.27,19.317,1.343,.409,.076,grain[0]);
  kit.sign(-30,2.27,19.356,1.27,.35,0,'Wisteria seat');
  porchLife(T,kit,(x,y,z)=>[-29.12+x,y,18.796+z],'cuttings');
  // Peonies, banks of iris-like flowers and low evergreen groundcover.
  tree(-23.47,15.12,1.03,plum,false,false);
  for(let j=0;j<4;j++){
    const color=[[0xff8e7a,0xdd5577],[0xc6a6d9,0x9371c0],[0xffdb7b,0xfff2c9],[0xf58783,0xffc1a2]][j];
    for(let i=0;i<8;i++){
      const x=-24.28+i*.92, z=13.76+j*1.31+.23*sn(.85*i+j);
      if(Math.hypot(x+19,z-16)<1||Math.hypot(x+23.47,z-15.12)<.68)continue;
      const r=.51+rand()*.29;
      flowers(x,.02,z,r,color,5,[4,5,6,4][j]);shadow(x,z,r*1.65,r*1.18,.33);
    }
  }
  function label(x,z,yaw,text){
    pole(x,.31,z,.04,.62,0x674528);
    kit.sign(x,.736,z,1.10,.3,yaw,text);
  }
  label(-21.2,18.73,0,'Peonies');
  // Two banks and a damp, slightly wandering irrigation channel. No shared
  // random sequence here. Dressing one bed should not move a distant tree.
  function furrows(x,row){
    const soil=[0x603f2b,0x835a3d,0x9a6b44,0x865839];
    const straw=[0xd6a456,0xe3c983,0xb38b44,0xbf8c48];
    const cut=(u,z)=>.159+.054*(.5-.5*cs(u*Math.PI/.36))+
        .005*sn(8.7*z+row+u*3.7)+.003*cs(4.7*z-6*u);
    const point=(u,n)=>{
      const z=23.37+5.26*n/16;
      const a=u*.18+(4-Math.abs(u))*.008*sn(z*4+row+u);
      return vec(x+a,cut(a,z),z);
    };
    for(let n=0;n<16;n++){
      for(let u=-4;u<4;u++){
        const a=point(u,n),b=point(u,n+1),c=point(u+1,n),f=point(u+1,n+1);
        const tone=soil[Math.floor(Math.abs(u+.5))];
        facet(a,b,c,tone);facet(c,b,f,tone);
      }
      // Pieces of rice straw, not flat lines buried under the soil.
      for(const side of [-1,1])for(let j=0;j<4;j++){
        const a=n*2.33+j*4.73+row*.9+side;
        const u=side*((j<2 ? .178:.541)+.042*cs(a));
        const z=23.562+.324*n+.071*sn(a);
        const du=.096*cs(a),dz=.162*sn(a);
        const l=vec(x+u-du/2,cut(u-du/2,z-dz/2)+.011,z-dz/2);
        const r=vec(x+u+du/2,cut(u+du/2,z+dz/2)+.015,z+dz/2);
        const edge=vec(-dz,0,du).normalize().multiplyScalar(.009+.003*cs(3*a));
        const tint=straw[(n+j+row)%4];
        facet(l.clone().sub(edge),l.clone().add(edge),r.clone().add(edge),tint);
        facet(l.clone().sub(edge),r.clone().add(edge),r.clone().addScaledVector(edge,-.38),tint);
      }
    }
    for(const d of [-1,1]){
      const u=x+d*.722;
      for(const z of [23.385,26,28.615]){
        box(u,.14,z,.094,.28,.112,grain[1]);
        box(u,.285,z,.108,.019,.128,0xaf7941);
      }
      box(x,.225,26+d*2.69,1.633,.034,.091,0xbc7542);
      box(x,.091,26+d*2.732,1.623,.012,.012,0x543d31);
      for(const z of [23.267,28.733]){
        const pin=vec(x+d*.667,.165,z);
        branch(pin,pin.clone().add(vec(0,0,z<26?-.012:.012)),.021,.012,0xa67939,8);
      }
    }
  }
  // A bean leaf turns at the shoulders and folds around its centre vein.
  function beanLeaf(base,length,angle,rise,color){
    const along=vec(sn(angle),0,cs(angle)),across=vec(-cs(angle),0,sn(angle));
    const tip=base.clone().addScaledVector(along,length);tip.y+=rise;
    const j=base.clone().lerp(tip,.285),k=base.clone().lerp(tip,.637);
    j.y+=.099;k.y+=.078+.043*sn(angle);
    for(const side of [-1,1]){
      const l=j.clone().addScaledVector(across,.114*side),r=k.clone().addScaledVector(across,.086*side);
      l.y-=.042+.038*side*cs(angle);r.y-=.057-.043*side*sn(angle);
      const face=(a,b,c)=>side===1?facet(a,b,c,color):facet(a,c,b,color);
      face(base,l,j);face(j,l,k);face(l,r,k);face(k,r,tip);
    }
  }
  // Bamboo A-frames and climbing beans. Basil, brassicas and tea hedges.
  for(let i=0;i<4;i++){
    const x=-36.77+i*2.14;
    frame(x,26,1.64,5.46);furrows(x,i);
    const crop=[jade,greens,jade,greens][i];
    for(let n=0;n<8;n++){
      const z=23.75+n*.64;
      for(const d of [-1,1]){
        const px=x+d*.35+(i===1||i===2 ? .047*sn(n*2.41+i+d):0);
        if(i===0){
          const top=vec(x,1.7,z);
          branch(vec(x+.59*d,.15,z),top,.031,.027,0xbca25c,4);
          const turn=n*2.47+d;
          for(let k=0;k<3;k++){
            const a=turn+1.76*k,y=.497+.39*k+.063*sn(a);
            const start=vec(x+d*.59*(1.7-y)/1.55,y,z);
            beanLeaf(start,.286+.032*cs(a),d*(.723+.63*sn(a)),.121+.105*cs(a),pick(crop));
            beanLeaf(start,.251+.044*sn(a),d*(2.321+.64*cs(a)),-.046+.081*sn(a),pick(crop));
          }
          // Turn the lower foliage across the supports and tuck a smaller
          // flowering shoot behind the upper pair of leaves.
          kit.spray(x+.502*d,.407,z,.485,.561,8,d*1.5+.66*sn(turn),-.285,.145*cs(turn),.893);
          kit.spray(x+.245*d,1.064+.094*sn(turn),z,.473,.655,7,d*.968+.52*cs(turn),-.217,.186*sn(turn),1.061);
          if(n%2===0){
            const pod=vec(px+.066*d,.66,z+.047);
            branch(vec(x+.343*d,.798,z),pod,.018,.049,0xd4512c);
            branch(pod,vec(px+.047*d,.507,z+.074),.049,.006,0xaf3926);
          }
        }else if(i===3){
          // Tea is plucked from the top. Keep the pale new shoots just
          // above a dense, clipped layer of mature glossy leaves.
          bush(px,.15,z,.44,.75,pick(jade.slice(0,2)),7);
          const tone=pick(greens.slice(0,3));
          kit.spray(px+.137*d,.736,z+.057*sn(n),.446,.473,7,d*1.46+.16*cs(n),
            -.704,.218*sn(n+d),1.04+.117*greens.indexOf(tone));
          rosette(px,.84,z,.28,jade,4);
        }else{
          const size=(i===1 ? .42:.33)*(.987+.119*cs(3*n+2*d+i));
          const crown=z+.073*sn(2.12*n+1.45*d);
          rosette(px,.204,crown,size,crop,7);
          if(i===2&&n%2===(d>0?0:1)){
            // A few red turnips show their shoulders above the mulch.
            const bulb=new T.SphereGeometry(1,9,5);
            bulb.userData.distanceTier=4;
            kit.geo(bulb,0xa43a3e,px+d*.071,.228,crown-.052,.083,.074,.083);
            branch(vec(px+d*.071,.265,crown-.052),vec(px,.339,crown),.021,.013,0x7c923f,5);
          }
          if(i===1)bush(px,.201,crown,.235+.044*sn(2.11*n+d),.346+.066*cs(n+d),0x80a358,8);
          else {
            kit.spray(px,.267,z,.523,.352,8,n*2.12+d,-.44,.113*d,1.008);
            kit.spray(px+.053*d,.318,z,.417,.31,8,n*2.12+d+1.56,-.227,.16*cs(n),.887);
            blossom(px,.43,z,.101,0xd4bfd9);
          }
        }
      }
    }
    if(!i)box(x,1.69,26,.083,.08,5.32,0xc0965e);
  }
  label(-36.8,23.22,Math.PI,'Climbers');label(-30.37,23.22,Math.PI,'Tea bushes');
  // A working potting shelter: slatted tool wall, clay pots and stacked bamboo.
  const tile=0x405257;
  frame(-23.47,26,2.54,5.3,0x9e8567);
  for(let k=0;k<6;k++)for(let i=0;i<3;i++){
    const x=-24.27+i*.81,z=23.98+k*.81;
    flowers(x,.15,z,.39,pick([[0xffd156,0xffedbb],[0xc18bc5,0xffad96]]),3,8);
  }
  label(-23.4,23.22,Math.PI,'Herbs');
  for(const x of [-21.3,-17.76]){
    for(const z of [25.05,28.45]){
      pole(x,1.26,z,.081,2.52,grain[1]);
      pole(x,.16,z,.14,.32,0x8c8571);
    }
    box(x,2.53,26.75,.18,.16,3.87,grain[0]);
  }
  for(const d of [-1,1]){
    const slant=-.33*d;
    box(-19.53+d*1.075,2.88,26.75,2.31,.12,4.05,tile,0,slant);
    for(let j=0;j<14;j++)box(-19.53+d*1.075,2.976,24.78+j*.304,2.30,.08,.058,0x56676b,0,slant);
    box(-19.53+d*2.14,2.565,26.75,.124,.16,4.18,grain[2]);
  }
  box(-19.53,3.325,26.75,.21,.24,4.26,0x354851);
  box(-19.53,2.43,25.05,3.7,.14,.18,grain[2]);
  kit.sign(-19.53,2.37,24.91,1.89,.48,Math.PI,'Potting shed');
  for(let i=0;i<19;i++)box(-21.23+.186*i,1.095,28.49,.167,2.19,.095,i%2?0x94603c:0x8c5735);
  porchLife(T,kit,(x,y,z)=>[-19.675-x,y,28.4425-z],'shed');
  box(-19.8,.81,26.75,2.68,.115,.82,0xb2743f);
  for(const x of [-21,-18.62])for(const z of [26.45,27.05])box(x,.4,z,.1,.8,.09,grain[1]);
  for(let i=0;i<6;i++){
    const x=-20.86+.41*i,z=26.67+.08*sn(i);
    pole(x,.982,z,.145,.225,0xb65234);pole(x,1.08,z,.169,.065,0xd47b52);
    pole(x,1.115,z,.137,.014,0x573f27);
    if(i%2)rosette(x,1.12,z,.262,greens,6);
  }
  for(let i=0;i<5;i++){
    const x=-18.06+.11*i;
    branch(vec(x,.01,27.45),vec(x-.43,1.4+.15*i,28.34),.035,.031,0xb18757);
  }
  for(const [color,q] of swatches){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(q,3));
    g.setAttribute('uv',new T.BufferAttribute(new Float32Array(q.length/3*2),2));
    g.computeVertexNormals();
    g.userData.distanceTier=3;kit.geo(g,color);
  }
}
