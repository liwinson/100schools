// Exterior kit, north is -Z. The local +Z face always contains the entry.
// Nothing in a foyer grants access to a meeting, an account or a document.
export function buildHalls(T, kit) {
  const PI=Math.PI, east=PI/2, west=-east, sides=[-1,1];
  const ivory=0xf1d6a4, chalk=0xf6e5c6, ash=0x938572, step=0xb7ab91,
    night=0x251d22, umber=0x462725, tea=0x75432c, beam=0x904628, seal=0xa33d25,
    cedar=0xad6736, copper=0xd49445, brass=0xf3c06c, silk=0xffe7aa, flame=0xffcc55,
    jade=0x37655e, turquoise=0x48857a, roof=0x394653, tile=0x637382, cap=0x202d38;
  const batches=new Map();
  // Decorative faces are single outward-wound sheets, all in world space.
  function tri(color,a,b,c){
    if(!batches.has(color))batches.set(color,[]);
    const data=batches.get(color);
    data.push(...a,...b,...c);
  }
  function quad(color,a,b,c,d){tri(color,a,b,c);tri(color,a,c,d);}
  const roots=[];
  function frame(cx,cz,theta=0){
    const s=Math.sin(theta), c=Math.cos(theta);
    const at=(x,y,z)=>[cx+x*c+z*s,y,cz+z*c-x*s];
    const block=(x,y,z,w,h,d,color,yaw=0)=>kit.box(...at(x,y,z),w,h,d,color,theta+yaw);
    const pole=(x,y,z,r,h,color,sides=8)=>kit.pole(...at(x,y,z),r,h,color,sides);
    const dot=(x,y,z,r,color)=>kit.ball(...at(x,y,z),r,r,r,color);
    const label=(x,y,z,w,h,title,sub='')=>kit.sign(...at(x,y,z),w,h,theta,title,sub);
    const plane=(x,y,z,w,h,color)=>{
      const l=x-w/2,r=x+w/2,t=y+h/2,b=y-h/2;
      quad(color,at(l,b,z),at(r,b,z),at(r,t,z),at(l,t,z));
    };
    const child=(x,z,a)=>{const [u,,v]=at(x,0,z);return frame(u,v,theta+a);};
    function lantern(x,y,z,scale=1){
      const r=.24*scale;
      pole(x,y+r*2,z,.017,.95*scale,umber,5);
      pole(x,y,z,r,2.18*r,flame,8);
      for(const sign of sides){
        pole(x,y+sign*r*1.18,z,.83*r,.28*r,copper,8);
        pole(x,y+sign*r*1.40,z,.61*r,.18*r,umber,8);
      }
      pole(x,y-2.04*r,z,.105*r,1.05*r,seal,5);
      for(const i of [-1,0,1])plane(x+i*.68*r,y,z+r*.97,r*.053,2.04*r,0xffe598);
    }
    function column(x,z,height,red=false,diam=.29){
      pole(x,height*.5,z,diam/2,height,red?seal:beam,8);
      block(x,.12,z,diam+.14,.24,diam+.14,ash);
      block(x,.29,z,diam+.08,.10,diam+.08,step);
      pole(x,.393,z,.515*diam,.085,copper,8);
      block(x,height-.40,z,diam+.15,.22,diam+.15,jade);
      block(x,height-.244,z,diam+.47,.104,diam+.34,copper);
      block(x,height-.09,z,diam+.84,.18,diam+.58,tea);
    }
    function plaque(x,y,z,w,h,title,sub=''){
      block(x,y,z,w+.19,h+.18,.12,umber);
      block(x,y,z+.055,w+.095,h+.09,.055,copper);
      label(x,y,z+.089,w,h,title,sub);
    }
    function window(x,z,w,h=2.23,y=1.85,glass=silk){
      plane(x,y,z,w+.1,h+.16,umber);
      plane(x,y,z+.007,w-.08,h-.065,glass);
      for(const dx of sides){
        plane(x+dx*(w*.5-.06),y,z+.011,.036,h,copper);
        plane(x+dx*w*.24,y,z+.017,.05,h,tea);
        plane(x,y+dx*h*.283,z+.021,w,.055,tea);
        plane(x,y+dx*h*.40,z+.023,w,.029,cedar);
      }
      plane(x,y,z+.022,.082,h+.04,umber);
      if(w>1.45)for(let i=-3;i<=3;i+=2)plane(x+i*.121*w,y,z+.024,.031,h,beam);
      block(x,y-h*.5-.083,z,w+.24,.15,.2,tea);
      plane(x,y-h*.5-.058,z+.102,w+.15,.028,copper);
    }
    function roundWindow(x,y,z,r){
      const polar=(a,k,off=0)=>at(x+Math.cos(a)*r*k,y+Math.sin(a)*r*k,z+off);
      for(let i=0;i<28;i++){
        const a=i*PI/14,b=(i+1)*PI/14;
        tri(0xffde93,at(x,y,z),polar(a,1),polar(b,1));
        quad(umber,polar(a,1),polar(a,1.12),polar(b,1.12),polar(b,1));
        quad(copper,polar(a,1.03,.01),polar(a,1.06,.01),polar(b,1.06,.01),polar(b,1.03,.01));
      }
      for(let i=-2;i<=2;i++){
        const u=i*.337, span=2*r*Math.sqrt(1-u*u);
        plane(x+r*u,y,z+.015,.042,span,tea);
        plane(x,y+r*u,z+.018,span,.042,tea);
      }
      for(let i=0;i<10;i++){
        const a=PI*(i/5+.5),b=a+.2*PI;
        tri(i%2?ivory:brass,at(x,y,z+.032),polar(a,i%2 ? .18 : .44,.032),polar(b,i%2 ? .44 : .18,.032));
      }
    }
    // Ridge-to-eave patches curve in both axes. The ends climb in the last
    // few tile courses. Hip ridges, drip edge and ribbing follow the same patch.
    function canopy(x,z,y,w,d,h,shade=roof,rich=true){
      const a=w/2,b=d/2,k=Math.max(.14,a-b*.77);
      const lift=Math.min(.82,.055*w,.1*d);
      const half=[[k,0,a,b],[-k,0,-a,b],[-k,0,-a,-b],[k,0,a,-b]];
      for(let side=0;side<4;side++){
        const u=half[side],v=half[(side+1)%4],short=side%2;
        const tileCount=Math.ceil((short?d:w)/(rich ? .43 : .67)),N=rich?6:4;
        function p(t,s,dy=0){
          const mix=(j)=>u[j]*(1-s)+v[j]*s;
          const xx=mix(0)*(1-t)+mix(2)*t,zz=mix(1)*(1-t)+mix(3)*t;
          const yy=y+h*(1-t)*(1-.75*t)+lift*Math.pow(Math.abs(s*2-1),5)*t*t+.08*Math.pow(Math.abs(s*2-1),4)*(1-t);
          return at(x+xx,yy+dy,z+zz);
        }
        // Broad ceramic surface with alternating course tone and raised seams.
        const strips=rich?12:8;
        for(let i=0;i<strips;i++){
          const l=i/strips,r=(i+1)/strips;
          for(let j=0;j<N;j++){
            const t=j/N,o=(j+1)/N;
            quad(shade,p(t,l),p(t,r),p(o,r),p(o,l));
          }
          for(const [top,bot,color] of [[0,-.108,cap],[-.108,-.156,copper],[-.156,-.267,beam]]){
            quad(color,p(1,l,top),p(1,r,top),p(1,r,bot),p(1,l,bot));
          }
        }
        for(let i=0;i<tileCount;i++){
          const l=i/tileCount,r=(i+(i===0 ? .36 : .105))/tileCount;
          for(let j=0;j<N;j++){
            const t=j/N,o=(j+1)/N;
            quad(i===0?tile:0x596976,p(t,l,.044),p(t,r,.04),p(o,r,.04),p(o,l,.044));
          }
        }
        // Soffits only in the exposed overhang, with the same curvature.
        for(let i=0;i<strips;i++){
          const l=i/strips,r=(i+1)/strips;
          quad(umber,p(1,l,-.267),p(1,r,-.267),p(.56,r,-.267),p(.56,l,-.267));
        }
      }
      block(x,y+h+.086,z,k*2+.35,.22,.28,cap);
      block(x,y+h+.225,z,k*2+.37,.07,.18,copper);
      for(const n of sides){
        pole(x+k*n,y+h+.24,z,.115,.38,cap,6);
        pole(x+a*n,y+lift+.07,z+b,.075,.24,copper,6);
        pole(x+a*n,y+lift+.07,z-b,.075,.24,copper,6);
      }
    }
    function portal(x,z,w){
      const r=w/2;
      plane(x,1.54,z,w,.01+3.06,night);
      // Deep reveal, folded side leaves and two lacquer doors.
      plane(x,1.4,z+.004,w-.36,2.8,0x39262a);
      plane(x,1.24,z+.008,w-.63,2.48,0x5e392b);
      plane(x,1.27,z+.012,w-.83,2.54,0x302026);
      const leaf=r-.434;
      for(const n of sides){
        const u=x+n*leaf/2, width=leaf-.034;
        plane(u,1.416,z+.035,width,2.694,0x823e24);
        plane(u,1.436,z+.042,width-.088,2.532,0x452524);
        plane(u,1.445,z+.048,width-.115,2.48,0x9b4626);
        for(let j=0;j<6;j++)plane(u+(j-2.5)*(width-.13)/6,.66,z+.053,.006,.849,0x653625);
        for(const y of [.204,1.035,1.58,2.64])block(u,y,z+.07,width-.058,.068,.055,0x743720);
        for(const y of [.235,1.063,1.547,2.60])plane(u,y,z+.104,width-.09,.011,brass);
        for(const side of sides)plane(u+side*(width/2-.077),1.42,z+.082,.015,2.357,copper);
        const W=width-.207;
        plane(u,2.092,z+.061,W+.053,.942,0x3e2826);
        plane(u,2.094,z+.067,W,.892,0xffd685);
        for(let i=-2;i<=2;i++){
          plane(u+W*i/5,2.09,z+.077,.021,.906,tea);
          const a=u+W*i/5;
          for(const v of [-1,1]){
            const h=2.09+v*.277;
            quad(tea,at(a-W*.1,h,z+.079),at(a,h+.12,z+.079),at(a+W*.1,h,z+.079),at(a,h-.12,z+.079));
            quad(silk,at(a-W*.069,h,z+.085),at(a,h+.083,z+.085),at(a+W*.069,h,z+.085),at(a,h-.083,z+.085));
          }
        }
        for(const y of [1.82,2.36])plane(u,y,z+.089,W,.027,tea);
        plane(u,1.308,z+.066,width-.20,.352,0x68341f);
        for(let j=1;j<5;j++)for(const y of [.36,.92,2.695])dot(x+n*leaf*j/5,y,z+.088,.025,copper);
        const grip=x+n*.174;
        kit.geo(new T.CircleGeometry(.125,12),copper,...at(grip,1.347,z+.081),1,1,1,theta);
        kit.geo(new T.CircleGeometry(.093,12),tea,...at(grip,1.347,z+.088),1,1,1,theta);
        dot(grip,1.354,z+.106,.056,brass);
        kit.geo(new T.TorusGeometry(.09,.019,5,18),brass,...at(grip,1.273,z+.143),1,1,1,theta);
      }
      for(let j=0;j<3;j++)plane(x,.06+j*.061,z+.018,w-.32-j*.36,.055,j===0?0xb78451:tea);
      for(const n of sides){
        const sx=x+n*(r+.136);
        column(sx,z+.10,3.46,true,.30);
        const f=x+n*(r-.21);
        block(f,1.39,z+.081,.396,2.78,.135,beam);
        plane(f,1.75,z+.152,.29,1.64,ivory);
        for(let j=0;j<6;j++)plane(f,1.09+.265*j,z+.16,.302,.04,tea);
        plane(f,1.74,z+.164,.039,1.65,tea);
        plane(f,.49,z+.153,.275,.68,umber);
        plane(f,.49,z+.166,.206,.56,cedar);
        lantern(x+n*(r+.83),2.63,z+.5,.93);
      }
      block(x,2.90,z+.092,w+.23,.17,.24,tea);
      block(x,3.03,z+.094,w+.13,.055,.26,copper);
    }
    return {at,block,column,pole,dot,label,plane,plaque,child,window,roundWindow,portal,canopy,lantern};
  }
  function elevation(f,w,h,offset=null,kind='side'){
    const glass=kind==='lab'?0xcde0ca:0xf6d195;
    const grand=kind==='library'||kind==='commons';
    const door=grand?3.60:2.80;
    // Split the base course at the portal. No curb crosses a door.
    for(const [l,r] of offset===null?[[-w/2,w/2]]:[[-w/2,offset-door/2],[offset+door/2,w/2]]){
      f.block((l+r)/2,.26,0,r-l,.52,.07,ash);
      f.block((l+r)/2,.57,0,r-l,.092,.165,step);
    }
    f.block(0,h-.56,.062,w+.16,.38,.16,tea);
    f.block(0,h-.34,.086,w+.22,.112,.236,jade);
    f.block(0,h-.255,.092,w+.26,.046,.26,copper);
    f.block(0,h-.118,.092,w+.26,.208,.31,beam);
    f.block(0,3.12,.077,w,.17,.15,tea);
    f.plane(0,3.155,.165,w,.024,brass);
    const cut=door/2+.48;
    const intervals=offset===null?[[-w/2,w/2]]:[[-w/2,offset-cut],[offset+cut,w/2]];
    for(const [a,b] of intervals){
      const bays=Math.max(1,Math.round((b-a)/2.78));
      const pitch=(b-a)/bays;
      if(pitch<1.05)continue;
      for(let i=0;i<bays;i++){
        const x=a+pitch*(i+.5);
        if(i>0){
          if(kind==='side')f.block(x-pitch/2,h*.5,.079,.165,h,.19,beam);
          else f.column(x-pitch/2,.086,h-.22,false,.228);
        }
        if(kind==='library'&&(i===0&&a>0||i===bays-1&&a<0))
          f.roundWindow(x,1.85,.068,Math.min(1,pitch*.356));
        else f.window(x,.041,pitch-.42,2.05,1.85,glass);
        if(h>4.27)f.window(x,.056,pitch-.44,h-4.08,3.22+(h-4.08)/2,kind==='library'?ivory:glass);
      }
    }
    if(offset!==null)f.portal(offset,.045,door);
  }
  function main(x,z,yaw,w,d,h,title,sub,kind){
    const f=frame(x,z,yaw),a=w/2,b=d/2;
    const double=kind==='library'||kind==='commons';
    const top=kind==='library'?0x455266:kind==='commons'?0x3f515e:kind==='lab'?0x34605b:roof;
    f.block(0,h/2,0,w,h,d,kind==='lab'?chalk:ivory);
    for(const i of sides){
      const side=f.child(i*a,0,i*east);
      elevation(side,d,h);
      for(const j of sides)f.column(i*(a-.02),j*(b-.02),h-.18,true,.33);
    }
    const front=f.child(0,b,0),back=f.child(0,-b,PI);
    elevation(front,w,h,0,kind);
    elevation(back,w,h,kind==='tea'?-4:null);
    if(kind==='tea')back.plaque(-4,3.35,.27,3.02,.55,'Tea House','POND ENTRANCE');
    const over=double?1.49:1.18;
    f.canopy(0,0,h+.02,w+2*over,d+2*over,double?2.47:2.56,top);
    if(double){
      // A deep, single mass with a set-back upper storey.
      const W=w-4.22,D=d-4.24,H=2.49;
      f.block(0,h+2.03,0,W,2*2.03,D,ivory);
      for(let i=0;i<4;i++){
        const g=i===0?f.child(0,D/2,0):i===1?f.child(W/2,0,east):i===2?f.child(0,-D/2,PI):f.child(-W/2,0,west);
        const width=i%2?D:W, n=Math.round(width/2.8);
        g.block(0,h+3.88,.04,width+.2,.25,.26,tea);
        g.block(0,h+3.62,.04,width+.2,.24,.26,jade);
        for(let j=0;j<n;j++){
          const px=(j+.5-n*.5)*width/n;
          g.block(px-width/n*.5,h+2.77,.048,.21,H,.20,beam);
          g.window(px,.022,width/n-.4,1.43,h+2.70);
        }
      }
      f.canopy(0,0,h+4.08,W+2.4,D+2.5,kind==='commons'?3.29:2.81,top);
      for(const n of sides){
        const px=n*3.72;
        front.block(px,1.84,.143,.42,3.68,.31,seal);
        front.block(px,3.63,.204,.76,.19,.35,copper);
      }
    }
    const nameWidth=kind==='commons'?6.25:kind==='lab'?5.32:kind==='tea'?3.95:4.65;
    front.plaque(0,3.58,.789,nameWidth,.77,title,sub);
    if(double||kind==='lab'){
      const pediment=double?9.68:7.6;
      front.block(0,4.12,.4,pediment-.95,.18,1.23,beam);
      front.block(0,4.20,.41,pediment-.85,.064,1.28,copper);
      front.canopy(0,-.87,4.34,pediment,5.13,1.56,kind==='lab'?0x436760:0x35414d);
    }
    kit.shadow(x,z,a+1.3,b+1.4,.25);
    roots.push({kind,front:front.at(0,1.36,.05),yaw,...(kind==='tea'?{rear:back.at(-4,1.36,.05)}:{})});
  }
  main(-23,0,east,20,14,5.06,'Library','READING ROOM','library');
  main(26,0,west,24,20,5.34,'Teaching & Commons','GALLERY   ·   LECTURES   ·   DINING','commons');
  main(0,-20,0,13.2,12,4.24,'Tea House','LONG TABLE','tea');
  main(29,21,west,12,14,4.60,'Science Laboratory','MEASURING YARD','lab');

  // The Atrium is a colonnade. Both the reception offices and the map board
  // lie outside the six-metre clear axis. East and west jambs are at ±3.18.
  {
    const f=frame(0,20),H=4.25;
    for(const n of sides){
      const x=n*7.82;
      f.block(x,H/2,0,9.36,H,7,ivory);
      const office=f.child(x,3.5,0);
      elevation(office,9.36,H,0,'office');
      office.plaque(0,3.52,.32,4.3,.70,n<0?'Registrar':'Sorting Office');
      elevation(f.child(x,-3.5,PI),9.36,H);
      elevation(f.child(12.5*n,0,n*east),7,H);
      const inner=f.child(3.14*n,0,-n*east);
      inner.block(0,1.62,.032,4.96,2.53,.086,tea);
      inner.block(0,1.64,.078,4.65,2.32,.038,ivory);
      if(n>0){
        inner.label(0,1.64,.106,3.88,1.62,'The Quadrangle','LIBRARY   ·   TEA HOUSE   ·   COMMONS');
      }
      for(const dir of sides){
        f.column(n*3.39,dir*3.43,H-.1,true,.31);
        f.column(n*12.44,dir*3.43,H-.1,false,.31);
      }
      f.canopy(x,0,H,10.94,8.65,1.67,roof,false);
    }
    f.block(0,H-.09,0,6.31,.18,7.11,tea);
    for(let i=-3;i<=3;i++)f.block(0,H-.235,i,6.37,.16,.154,cedar);
    for(const dir of sides){
      const g=f.child(0,3.5*dir,dir>0?0:PI);
      g.block(0,3.87,0,7.4,.51,.3,beam);
      g.block(0,3.57,0,7.36,.104,.36,jade);
      g.plaque(0,3.72,.24,3.63,.83,'Atrium',dir>0?'QUADRANGLE':'FRONT GATE');
      for(const x of [-2.41,2.41])g.lantern(x,2.87,.10,.85);
    }
    f.canopy(0,0,H+.18,9.83,9.56,2.56);
    kit.shadow(0,20,12.4,5.29,.24);
  }
  {
    const f=frame(0,29),H=4.15;
    for(const n of sides){
      const x=9.27*n;
      f.block(x,.96,0,11.46,1.92,.46,chalk);
      f.block(x,.22,0,11.46,.44,.61,ash);
      f.block(x,1.96,0,11.46,.14,.72,tea);
      f.block(x,2.06,0,11.46,.12,.94,cap);
      f.column(3.54*n,0,H,true,.56);
      f.block(n*3.54,2.01,.31,.245,2.42,.062,umber);
      f.block(n*3.54,2.01,.36,.051,2.29,.032,copper);
      for(let i=0;i<3;i++){
        const u=(7.4+i*3.69)*n;
        f.block(u,1.07,0,.48,2.14,.71,step);
        f.block(u,2.14,0,.62,.13,.83,roof);
      }
    }
    f.block(0,3.79,0,8.82,.6,.51,tea);
    f.block(0,3.43,0,8.41,.13,.61,copper);
    f.block(0,4.11,0,9.48,.17,.84,jade);
    f.canopy(0,0,H+.14,10.25,3.65,1.72);
    f.plaque(0,3.78,.341,4.94,.93,'The Hundred Schools','FRONT GATE');
    f.child(0,0,PI).plaque(0,3.80,.341,3.9,.84,'Front Gate','BUS STOP');
    for(const n of sides)f.lantern(n*2.72,2.83,.24);
    kit.shadow(0,29,5.5,1.6,.22);
  }
  {
    const b=frame(-12,35);
    for(const x of [-2.8,2.8])for(const z of [-1.26,1.26])b.column(x,z,2.84,false,.2);
    b.block(0,1.37,-1.25,5.55,2.74,.16,ivory);
    b.block(0,2.7,1.28,5.96,.24,.24,tea);
    b.window(-1.51,-1.15,2.21,1.35,1.64);
    b.plaque(1.32,1.68,-1.10,1.92,1.08,'Field trips','DEPARTURES');
    b.block(0,.48,-.68,4.67,.118,.58,cedar);
    for(const x of [-1.94,0,1.94])b.block(x,.22,-.68,.19,.44,.43,umber);
    b.canopy(0,0,2.90,6.53,3.58,.96,0x34505a,false);
    b.plaque(0,2.61,1.48,2.92,.54,'Bus Stop');
    b.child(0,0,PI).plaque(0,2.13,1.41,3,.68,'Bus Stop');
    kit.shadow(-12,35,3.38,1.97,.23);
  }
  for(const [color,vertices] of batches){
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geometry.computeVertexNormals();
    kit.geo(geometry,color);
  }
  return roots;
}
