// Exterior kit, north is -Z. The local +Z face always contains the entry.
// Nothing in a foyer grants access to a meeting, an account or a document.
import {carving} from './graft.js';
export function buildHalls(T, kit) {
  const {arch,bough,endcap}=carving(T,kit);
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
      pole(x,y+.793,z,.017,1.41,umber,5);
      kit.glow(...at(x,y,z),scale*1.12);
      kit.geo(new T.SphereGeometry(1,12,8),flame,...at(x,y,z),r,1.36*r,r,theta);
      for(let v=-4;v<=4;v++){
        const a=v*Math.PI/4.5;
        const pt=(u,d)=>at(x+r*d*Math.sin(a),y+u*r,z+r*d*Math.cos(a));
        arch([pt(-1.12,.61),pt(-.62,.934),pt(0,1.018),pt(.62,.934),pt(1.12,.61)],[.0084*scale],0xd7802f,3);
      }
      for(const sign of sides){
        pole(x,y+sign*r*1.18,z,.83*r,.28*r,copper,8);
        pole(x,y+sign*r*1.40,z,.61*r,.18*r,umber,8);
      }
      pole(x,y-2.04*r,z,.105*r,1.05*r,seal,5);
      dot(x,y-1.82*r,z,.055*scale,brass);
      for(const i of [-1,1])pole(x+i*r*.119,y-2.33*r,z,r*.038,r*.87,0xc95128,4);
    }
    function column(x,z,height,red=false,diam=.29){
      if((red&&diam>.26)||diam>.38)bough(at,x,height,z,Math.min(1.228,diam*2.78));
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
    function window(x,z,w,h=2.23,y=1.85,glass=silk,inside=null){
      plane(x,y,z,w+.1,h+.16,umber);
      plane(x,y,z+.007,w-.08,h-.065,glass);
      if(inside){
        const l=x-w*.5+.044,r=x+w*.5-.044,b=y-h*.5+.041,t=y+h*.5-.041;
        const imageWidth=({library:19,commons:23,tea:14,lab:13,arrival:5,sorting:5,registrar:10,script:9,dining:21,gallery:18,lecture:21})[inside]||9;
        kit.glass([at(l,b,z+.009),at(r,b,z+.009),at(r,t,z+.009),at(l,t,z+.009)],inside,Math.max(-.346,Math.min(.346,.859*x/imageWidth)),s,c,Math.min(.366,.983*w/imageWidth));
      }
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
      const lift=Math.min(1.126,.076*w,.143*d);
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
            quad(shade,p(t,l),p(o,l),p(o,r),p(t,r));
          }
          for(const [top,bot,color] of [[0,-.108,cap],[-.108,-.156,copper],[-.156,-.267,beam]]){
            quad(color,p(1,l,top),p(1,r,top),p(1,r,bot),p(1,l,bot));
          }
        }
        for(let i=0;i<tileCount;i++){
          const l=i/tileCount,r=(i+(i===0 ? .36 : .105))/tileCount;
          for(let j=0;j<N;j++){
            const t=j/N,o=(j+1)/N;
            quad(i===0?tile:0x596976,p(t,l,.044),p(o,l,.044),p(o,r,.04),p(t,r,.04));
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
        if(rich){
           endcap(at,x+k*n,y+h+.255,z,n,.92);
           for(const u of sides){
             endcap(at,x+a*n,y+lift+.024,z+b*u,n,Math.min(1.12,.083*w));
             pole(x+(a-.19)*n,y+lift-.358,z+(b-.165)*u,.024,.31,copper,5);
             pole(x+(a-.19)*n,y+lift-.563,z+(b-.165)*u,.082,.131,0x847436,6);
             dot(x+(a-.19)*n,y+lift-.657,z+(b-.165)*u,.033,brass);
           }
        }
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
        else f.window(x,.041,pitch-.42,2.05,1.85,glass,kind);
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
          g.window(px,.022,width/n-.4,1.43,h+2.70,ivory,kind==='library'?'library':j%2?'gallery':'lecture');
        }
      }
      f.canopy(0,0,h+4.08,W+2.4,D+2.5,kind==='commons'?3.29:2.81,top);
      for(const n of sides){
        const px=n*3.72;
        front.block(px,1.84,.143,.42,3.68,.31,seal);
        front.block(px,3.63,.204,.76,.19,.35,copper);
        bough(front.at,px,4.033,.317,.906);
      }
    }
    const nameWidth=kind==='tea'?2.8:kind==='lab'?2.73:double?3.18:2.61;
    front.plaque(0,3.535,.752,nameWidth,.561,title,sub);
    for(const s of sides){
      front.block(s*nameWidth*.31,3.857,.581,.13,.51,.511,umber);
      const ends=double?Math.max(2,Math.ceil(w/6)):1;
      for(let i=1;i<=ends;i++){
        const t=2.69+i*(a-3.27)/ends;
        front.lantern(s*t,2.94,.428,.81);
      }
      if(a>4.48)for(let i=0;i<3;i++){
        const u=front.at((a-.169-i*.777)*s,h-.69+.264*Math.sin(i*2.7),.934+.229*i);
        kit.spray(...u,2.26-i*.17,2.58-i*.51,3,yaw+.26*s*i,-.12,.132*s,1.14);
      }
    }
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
      if(n<0){
        elevation(office,9.36,H,0,'registrar');office.plaque(0,3.381,.32,2.67,.502,'Registrar');
      }else{
        for(const t of sides){
          const bay=office.child(t*2.34,0,0);
          elevation(bay,4.68,H,0,t<0?'arrival':'sorting');bay.plaque(0,3.381,.32,2.57,.502,t<0?'Waiting Room':'Sorting Office');
        }
      }
      elevation(f.child(x,-3.5,PI),9.36,H);
      elevation(f.child(12.5*n,0,n*east),7,H);
      const inner=f.child(3.14*n,0,-n*east);
      inner.block(0,1.62,.032,4.96,2.53,.086,tea);
      inner.block(0,1.64,.078,4.65,2.32,.038,ivory);
      if(n>0){
        for(const r of [-1,1]){
          inner.block(1.702*r,1.61,.126,.536,1.55,.063,0x684839);
          for(const v of [-1,0,1])inner.block(1.697*r+.120*v,1.61,.168,.086,1.39,.031,v===0?0x995538:0xc08f61);
        }
        inner.label(0,1.64,.106,2.29,.57,'山靜日長');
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
      g.plaque(0,3.744,.24,2.36,.531,'Atrium',dir>0?'QUADRANGLE':'FRONT GATE');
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
    f.plaque(0,3.786,.341,2.78,.556,'The Hundred Schools');
    f.child(0,0,PI).plaque(0,3.80,.341,2.46,.532,'Front Gate');
    for(const n of sides)f.lantern(n*2.72,2.83,.24);
    kit.shadow(0,29,5.5,1.6,.22);
  }
  {
    const b=frame(-12,35);
    for(const x of [-2.8,2.8])for(const z of [-1.26,1.26])b.column(x,z,2.84,false,.2);
    b.block(0,1.37,-1.25,5.55,2.74,.16,ivory);
    b.block(0,2.7,1.28,5.96,.24,.24,tea);
    b.window(-1.51,-1.15,2.21,1.35,1.64);
    b.window(1.51,-1.15,2.21,1.35,1.64);
    b.block(0,.48,-.68,4.67,.118,.58,cedar);
    for(const x of [-1.94,0,1.94])b.block(x,.22,-.68,.19,.44,.43,umber);
    b.canopy(0,0,2.90,6.53,3.58,.96,0x34505a,false);
    // A city bus pole is the one contemporary piece. Reflective metal, blue
    // enamel and a standard white front-view pictogram stand out at the gate.
    const u=-8.455,v=36.87;
    kit.pole(u,1.622,v,.057,3.244,0xc7cfd0,16);
    kit.pole(u,.117,v,.154,.234,0x516270,12);
    kit.pole(u,1.399,v,.063,.18,0x237adb,16);
    kit.pole(u,3.252,v,.062,.035,0x435568,16);
    const canvas=document.createElement('canvas');canvas.width=384;canvas.height=480;
    const ctx=canvas.getContext('2d');
    function plate(x,y,w,h,r,col){
      ctx.fillStyle=col;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();
    }
    const paint='#074a94',white='#fcfdf4';
    plate(3,3,378,474,27,white);plate(13,13,358,454,22,paint);
    plate(91,71,202,183,32,white);plate(115,227,34,55,13,white);plate(235,227,34,55,13,white);
    plate(107,109,170,83,10,paint);plate(188,105,8,90,0,white);plate(151,85,82,11,5,paint);
    for(const x of [126,258])plate(x-12,207,24,24,12,paint);
    plate(23,305,338,149,17,white);ctx.fillStyle=paint;ctx.font='700 85px "Noto Sans CJK TC",DreamInk,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('巴士站',192,380,315);
    const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
    for(const dir of [1,-1]){
      const marker=kit.add(new T.Mesh(new T.PlaneGeometry(.813,1.016),new T.MeshBasicMaterial({map:tex,toneMapped:false,alphaTest:.46})));
      marker.rotation.y=(dir===1?0:PI)+1.002;
      marker.position.set(u+.064*dir*Math.sin(1.002),2.68,v+.064*dir*Math.cos(1.002));
    }
    kit.shadow(-12,35,3.38,1.97,.23);kit.shadow(u,v,.301,.371,.58);
  }
  // Flush each foundation separately so a wing cannot bend over the
  // contour. The same craft and threshold detail reaches the outer hills.
  function flush(){
    for(const [color,vertices] of batches){
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geometry.computeVertexNormals();
      kit.geo(geometry,color);
    }
    batches.clear();
  }
  kit.pad(0,0,flush);
  for(const [x,z,w,d,h,name,key] of [
    [-24,-57.7,9,6.3,4.03,'Scriptorium','script'],
    [-48,-57.85,6.71,5.3,4.19,'Fog Hut','fog'],
    [35,-49,8.2,6,4.17,'The common room','commune'],
    [19,-63,9.4,6.1,4.31,'Observatory','stars']
  ])kit.pad(x,z,()=>{
    main(x,z,0,w,d,h,name,'',key);
    const f=frame(x,z+d/2);
    if(key==='stars'){
      f.canopy(0,-3.04,h+2.067,5.34,4.88,1.46,0x315461,false);
      f.pole(0,h+2.788,-3.04,.55,1.34,copper);
    }else if(key==='script'){
      for(const i of sides)f.roundWindow(i*3.205,1.84,.22,.896);
    }else if(key==='fog'){
      for(const i of sides)kit.spray(...f.at(3.07*i,3.69,.47),2.65,2.11,3,.35*i,-.09,.103*i,.97);
    }
    flush();
  });
  // The Field Pavilion is open under the eaves. Its reading area is a
  // separate visitable interior, as indicated by the same moon latch.
  kit.pad(-5,-57.5,()=>{
    const f=frame(-5,-57.5);
    for(const j of sides)for(const i of sides){
       f.column(3.33*i,2.542*j,3.837,true,.316);
       f.lantern(2.477*i,2.826,2.499*j,.886);
    }
    for(const n of sides){
       f.block(0,3.71,2.5*n,6.86,.253,.24,tea);
       f.block(n*3.33,3.71,0,.222,.253,5.25,tea);
       f.block(n*3.33,.665,0,.117,.178,5.12,seal);
       for(let i=-6;i<=6;i++)f.pole(n*3.33,.359,.351*i,.055,.677,umber,4);
       f.block(n*1.908,.516,-1.715,2.277,.139,.52,cedar);
       for(const a of sides)f.block(n*1.908+a*.726,.243,-1.715,.165,.521,.4,tea);
    }
    f.pole(0,.74,-.23,1.279,.147,cedar,12);f.pole(0,.358,-.23,.28,.719,tea,10);
    f.block(0,.868,-.282,.773,.118,.486,ivory);
    f.block(0,.956,-.282,.773,.069,.486,0x364854);
    f.canopy(0,0,3.97,9.18,7.46,1.983,0x305953);
    f.canopy(0,0,5.544,4.84,3.99,1.542);
    f.plaque(0,3.274,2.793,2.71,.546,'Field Pavilion');
    flush();
  });
  // A quiet village. A painted gate or a trellis never grants access to
  // an occupier's address, permissions, private status or interior.
  for(const [j,[x,z,angle]]of [[32,-32,PI],[44,-34,0],[46,-48,0],[43.55,-17.85,PI]].entries()){
   kit.pad(x,z,()=>{
    const f=frame(x,z,angle), a=j<3?3.115:3.075;
    const tint=[0xdab58b,0xd8d3ae,0xddd3bd,0xc3ae8b][j],paint=[0x4e6060,0x304551,0x576766,0x3d5262][j];
    f.block(0,1.703,0,a*2,3.406,5.4,tint);f.block(0,.116,0,a*2+.117,.232,5.537,ash);
    f.block(.611,1.29,2.775,1.55,2.58,.167,umber);
    for(let i=-4;i<=4;i++)f.block(.611+.142*i,1.218,2.879,.134,2.38,.055,i%2?0x673c2a:0x855238);
    for(const y of [.371,2.052])f.block(.611,y,2.91,1.37,.111,.074,0x3d3d32);
    f.dot(.178,1.288,2.96,.077,brass);f.window(-1.717,2.747,1.409,1.838,1.699);
    f.plaque(.61,2.932,2.791,1.54,.421,j===3?'守舍':'幽居');
    f.lantern(1.931,2.536,3.07,.87);
    f.canopy(0,0,3.481,2*a+1.57,6.937,1.974,paint,false);
    f.child(0,-2.757,PI).roundWindow(0,1.771,0,.92);
    for(const dx of sides){
       const g=f.child(dx*a,0,dx*east);
       for(const dz of sides){
          f.column(dx*a,2.681*dz,3.347,false,.203);
          g.window(dz*1.17,.041,1.88,1.78,1.721);
       }
    }
    flush();kit.shadow(x,z,4.28,3.77,.5);
   })
  }
  return roots;
}
