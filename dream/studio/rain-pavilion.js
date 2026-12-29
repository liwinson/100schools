// Architectural joinery in metres. All pieces join the room's existing static batches.
const pi=Math.PI
export const pavilionPalette={
  gray:[0x88938e,0x909b93,0x737f7d,0x9ea39a,0x89908b,0x7c8988],
  plaster:0xbfc4b4, walnut:0x55423b, smoked:0x42322e, silk:0x456b68,
  ink:0x32565d, brass:0xb38a4d, gold:0xd7b77a, bronze:0x86694b
}

// A swept, bevelled band with closed ends. Centre and width vary along its length.
// The profile is real geometry so the stone joints and carved cambers read from either eye.
function bandXY(T,points,halfDepth,bevel){
  const vertices=[],indices=[];
  for(let i=0;i<points.length;i++){
    const [x,y,r]=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
    const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy)||1;
    const nx=-dy/length,ny=dx/length,k=Math.min(bevel,r*.44,halfDepth*.48);
    const profile=[[-r+k,halfDepth],[r-k,halfDepth],[r,halfDepth-k],[r,-halfDepth+k],
      [r-k,-halfDepth],[-r+k,-halfDepth],[-r,-halfDepth+k],[-r,halfDepth-k]];
    for(const [offset,z] of profile) vertices.push(x+nx*offset,y+ny*offset,z);
    if(i) for(let j=0;j<8;j++){
      const next=(j+1)%8,k0=(i-1)*8,k1=i*8;
      indices.push(k0+j,k1+j,k1+next,k0+j,k1+next,k0+next);
    }
  }
  const end=(points.length-1)*8;
  for(let j=1;j<7;j++)indices.push(0,j,j+1,end,end+j+1,end+j);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setIndex(indices);geometry.computeVertexNormals();return geometry;
}
function arcPoints(cx,cy,r,t0,t1,width,n){
  return Array.from({length:n+1},(_,j)=>{const a=t0+(t1-t0)*j/n;return [cx+r*Math.cos(a),cy+r*Math.sin(a),width];});
}
export function buildRainPavilion(T,parts){
  const {box,cyl,stick,put}=parts;
  const C=pavilionPalette;
  function band(points,z,depth,bevel,color){
    put(bandXY(T,points,depth,bevel),0,0,z,1,1,1,color);
  }
  function roofBay(z){
    for(const s of [-1,1]){
      const length=6.56, curve=x=>4.46-.122*x-.0117*x*x;
      const rib=(off,w)=>Array.from({length:17},(_,j)=>{
        const x=j*length/16;return [s*x,curve(x)+off,w+(j/16)**3*w*.72];
      });
      band(rib(-.08,.113),z,.145,.026,C.smoked);
      band(rib(-.185,.018),z+.145,.018,.006,C.bronze);
      const brace=Array.from({length:14},(_,j)=>{
        const t=j/13,x=3.14+3.39*t;
        return [s*x,3.81-.849*t+.097*Math.sin(t*pi*1.8),.046+.047*t*t];
      });
      band(brace,z,.078,.014,C.walnut);
      for(const [x,sz] of [[3.95,.053],[4.79,.068],[5.58,.080]]){
        const top=curve(x)-.16, bottom=3.80-(x-3.14)*.849/3.39;
        if(top>bottom) box(s*x,(top+bottom)*.5,z,sz,top-bottom,.12,C.bronze);
      }
      // Short pierced-scroll silhouette, held clear of the glass openings.
      const scroll=arcPoints(s*6.04,3.095,.192,s>0?.24*pi:-.76*pi,s>0?1.80*pi:.80*pi,.025,15);
      band(scroll,z+.115,.038,.009,C.bronze);
    }
  }
  function fabric(x0,x1,z0,z1,mode,side){
    const frame=[],indices=[],nx=8,nz=14;
    for(let j=0;j<=nz;j++) for(let i=0;i<=nx;i++){
      const u=i/nx,v=j/nz,x=x0+(x1-x0)*u,z=z0+(z1-z0)*v;
      if(mode==='vault'){
        const drop=Math.sin(v*pi)*(.09+.20*Math.sin(u*pi));
        frame.push(x,4.46-.156*Math.abs(x)-.009*x*x-.080-drop+.018*Math.cos(10*pi*u)*Math.sin(v*pi),z);
      }else{
        const hem=3.21-.29*Math.sin(v*pi)**.7, depth=.037*Math.sin(v*18*pi)*Math.sin(u*pi*.65);
        frame.push(x0+side*depth,3.37+(hem-3.37)*u,z);
      }
      if(i&&j){
        const b=j*(nx+1)+i,quad=[b-nx-2,b-nx-1,b,b-nx-2,b,b-1];
        if(mode==='vault'||side>0) indices.push(...quad);
        else indices.push(quad[0],quad[2],quad[1],quad[3],quad[5],quad[4]);
      }
    }
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(frame,3));geometry.setIndex(indices);
    geometry.computeVertexNormals();
    put(geometry,0,0,0,1,1,1,mode==='vault'?0x99a8a2:C.silk);
  }
  function vaultAndSilk(back,door,bay){
    for(let j=0;j<5;j++)for(const s of [-1,1]){
      const z0=back+j*bay+.16,z1=back+(j+1)*bay-.16;
      // The textile coffers sit inside each timber bay, visibly sagging toward its middle.
      const a=s*1.1,b=s*3.55;
      fabric(Math.min(a,b),Math.max(a,b),z0,z1,'vault',s);
      fabric(s*6.36,s*6.36,z0,z1,'hem',s);
      for(let j=0;j<8;j++){
        const at=t=>[s*6.355,3.21-.29*Math.sin(pi*t)**.7,z0+(z1-z0)*t];
        stick(at(j/8),at((j+1)/8),.017,C.gold);
      }
    }
    for(const s of [-1,1])for(const x of [1.07,3.59]){
      const h=4.46-.156*x-.009*x*x-.07;
      box(s*x,h,(back+door)/2,.073,.11,door-back+.24,C.walnut);
    }
  }
  function moonGate(){
    const y=1.79,z=-5.27, radius=1.32;
    for(let i=0;i<32;i++){
      const a=2*pi*i/32,b=2*pi*(i+1)/32,p=arcPoints(0,y,radius,a+.003,b-.003,.146,4);
      band(p,z,.148,.032,C.gray[(i*7+Math.floor(i/4))%C.gray.length]);
    }
    band(arcPoints(0,y,1.155,0,2*pi,.026,72),z+.144,.028,.010,C.gold);
    band(arcPoints(0,y,1.490,0,2*pi,.024,72),z+.112,.035,.011,C.bronze);
    // Keystone at the crown and dressed foot blocks below the spring line.
    band(arcPoints(0,y,1.326,pi*.465,pi*.535,.176,7),z+.035,.183,.037,C.gray[3]);
    for(const s of [-1,1]){
      box(s*.84,.265,z,.49,.145,.35,C.gray[2]);
      box(s*.84,.345,z,.396,.073,.32,C.gray[3]);
    }
  }
  function octagonLamp(x,y,z,r,top){
    const h=r*1.37, ry=r*1.09, upper=y+h*.58, lower=y-h*.58;
    if(top>upper+.10)cyl(x,(top+upper+.10)*.5,z,.016,top-upper-.10,C.bronze,1,0,0,8);
    // A glowing octagonal paper chamber, with shallow pyramidal roof and eight ribs.
    cyl(x,y,z,ry,h,0xffb447,1,0,0,8);
    cyl(x,upper-.025,z,ry*1.17,.057,C.smoked,1,0,0,8);
    cyl(x,upper+.007,z,ry*1.22,.025,C.bronze,1,0,0,8);
    cyl(x,upper+.060,z,ry*1.25,.094,C.walnut,.59,0,0,8);
    cyl(x,upper+.109,z,ry*.65,.016,C.gold,1,0,0,8);
    cyl(x,upper+.127,z,ry*.23,.036,C.bronze,1,0,0,8);
    cyl(x,lower+.032,z,ry*1.13,.045,C.gold,1,0,0,8);
    cyl(x,lower-.018,z,ry*.74,.060,C.smoked,1.52,0,0,8);
    for(let i=0;i<8;i++){
      const a=2*pi*i/8,b=a+pi/4;
      const pos=(angle,height,rad=ry)=>[x+rad*Math.sin(angle),height,z+rad*Math.cos(angle)];
      const radial=ry*1.012;
      stick(pos(a,y-h*.50,radial),pos(a,y+h*.50,radial),.024,C.smoked);
      for(const dy of [-.39,.38])stick(pos(a,y+dy*h,radial),pos(b,y+dy*h,radial),.014,C.bronze);
      const mid=pos((a+b)*.5,y-h*.20,ry*.932);
      stick(pos(a,y-h*.34,radial),mid,.012,C.walnut);
      stick(mid,pos(b,y-h*.34,radial),.012,C.walnut);
    }
    cyl(x,lower-.079,z,.030,.065,C.bronze,.72,0,0,8);
    for(const s of [-1,1]){
      stick([x,lower-.081,z],[x+s*.057,lower-.147,z],.011,C.gold);
      cyl(x+s*.057,lower-.186,z,.025,.088,0x8d4536,.83,0,0,8);
      cyl(x+s*.057,lower-.143,z,.024,.017,C.gold,1,0,0,8);
    }
  }
  function counterFront(){
    // A continuous three-layer brass landscape marquetry spans the entire counter.
    const base=-2.735;
    box(0,.435,base,5.78,.522,.045,C.ink);
    for(const s of [-1,1]){
      box(0,.435+s*.262,base+.022,5.83,.029,.040,C.bronze);
      box(s*2.905,.435,base+.022,.033,.54,.040,C.bronze);
    }
    const relief=(x,layer)=>.312+layer*.085+.045*Math.cos(1.5*x+layer*1.79)+
      .030*Math.sin(3.2*x+layer)+.014*Math.cos(5.05*x+.6);
    for(let layer=0;layer<3;layer++){
      const points=Array.from({length:57},(_,j)=>{const x=-2.86+5.72*j/56;
        return [x,relief(x,layer),layer===1?.012:.008];});
      band(points,base+.026+layer*.004,.009,.004,layer===1?C.gold:C.bronze);
    }
    // Centre sealing motif engraved like a round bronze cabinet pull.
    band(arcPoints(0,.523,.102,0,2*pi,.015,24),base+.045,.014,.005,C.gold);
    for(const s of [-1,1])box(s*2.94,.51,-2.719,.078,.67,.083,C.walnut);
  }
  return {roofBay,vaultAndSilk,moonGate,octagonLamp,counterFront};
}
