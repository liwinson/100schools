// Dream Campus · late spring. Map unit = metre, north is up, +Z south.
// One static sRGB canvas. No lighting information or access state lives here.
import {climbPoints} from './moon-climb.js';
export function earth(){
  let seed=0xa32cc861;
  function random(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  const jitter=n=>(random()-.5)*n;
  const size=2048,scale=16,X=x=>(x+64)*scale,Y=z=>(z+74)*scale;
  function canvas(n){
    const c=document.createElement('canvas');c.width=c.height=n;return c;
  }
  const field=canvas(size);
  const p=field.getContext('2d',{alpha:false});
  const choose=list=>list[(random()*list.length)|0];
  // Several scales of broken pigment. Large transparent washes cross the
  // smaller repeated grain, so a single golf-green tile never defines a lawn.
  function clouds(dest,n,opacity,brown=false){
    const c=canvas(n),g=c.getContext('2d');
    const im=g.createImageData(n,n);
    for(let i=0;i<im.data.length;i+=4){
      const k=jitter(2),gold=k>0;
      im.data[i]=gold?249:brown?92:29;
      im.data[i+1]=gold?203:brown?68:101;
      im.data[i+2]=gold?98:brown?56:87;
      im.data[i+3]=Math.abs(k)*opacity;
    }
    g.putImageData(im,0,0);
    dest.drawImage(c,0,0,dest.canvas.width,dest.canvas.height);
  }
  function grain(){
    const c=canvas(384),g=c.getContext('2d',{alpha:false});
    const im=g.createImageData(c.width,c.height);
    for(let i=0;i<im.data.length;i+=4){
      const noise=jitter(42)+jitter(19),olive=jitter(13);
      im.data[i]=140+noise+olive;
      im.data[i+1]=168+noise*.88;
      im.data[i+2]=83+noise*.73-olive;
      im.data[i+3]=255;
    }
    g.putImageData(im,0,0);
    // Groups of two and three short marks suggest tufts of meadow grass.
    for(let i=0;i<1400;i++){
      const x=random()*c.width,y=random()*c.height;
      g.fillStyle=i%3?'#516d434c':'#e9dc788a';
      g.fillRect(x,y,1.3,1.6);g.fillRect(x+1.7,y+jitter(2),1.4,.91);
    }
    return p.createPattern(c,'repeat');
  }
  function paving(){
    const c=canvas(192),g=c.getContext('2d',{alpha:false});
    const stone=['#d5bf9d','#e8d8b7','#dfcdb1','#d3c1a8','#dcc7a5','#e7d1ac','#d3c6ae','#d7b893','#c6b59e','#e2cfb3'];
    g.fillStyle='#9c886f';g.fillRect(0,0,192,192);
    for(let y=0;y<192;y+=8){
      // Finite coursed bond with no continuous vertical seam at a tile edge.
      const n=11+Math.floor(random()*4),off=random()*18;
      const joints=Array.from({length:n},(_,i)=>i*192/n+off+jitter(6));joints.push(192+joints[0]);
      for(let i=0;i<n;i++){
        const a=joints[i]+.23,b=joints[i+1]-.23;
        const color=choose(stone),f=.36+random()*.69,lift=jitter(.62);
        for(const u of a<0?[0,192]:b>192?[0,-192]:[0]){
          const x=a+u,z=b+u;
          g.beginPath();g.moveTo(x+f,y+.29);g.lineTo(z-f,y+.33);g.lineTo(z,y+1.55);
          g.lineTo(z+lift,y+6.75);g.lineTo(z-.98,y+7.69);g.lineTo(x+.59,y+7.59);
          g.lineTo(x+lift,y+6.82);g.lineTo(x,y+1.1);g.closePath();
          g.fillStyle=color;g.fill();
          g.fillStyle='#fff9d982';g.fillRect(x+1.23,y+.37,z-x-2,.81);
          g.fillStyle='#966a462e';g.fillRect(x+.64,y+6.50,z-x-1.58,1);
          g.fillStyle='#a68a652a';g.fillRect(x+2.3,y+2.3,random()*4,1.1);
          g.fillStyle='#fff2d160';g.fillRect(z-3.7,y+4.8,1.07,1.13);
        }
      }
    }
    return p.createPattern(c,'repeat');
  }
  p.fillStyle=grain();p.fillRect(0,0,size,size);
  const wash=canvas(416),watercolor=wash.getContext('2d');
  clouds(watercolor,18,145);clouds(watercolor,46,97);clouds(watercolor,133,58);clouds(watercolor,354,56);
  p.drawImage(wash,0,0,size,size);
  const gardens=canvas(160),gc=gardens.getContext('2d');
  gc.fillStyle='#49613c33';gc.fillRect(0,0,160,160);
  for(let i=0;i<380;i++){
    gc.fillStyle=choose(['#fcdc7370','#49683760','#2e60405e','#749946a0']);
    gc.fillRect(random()*160,random()*160,random()*4+1,random()*4+1);
  }
  p.fillStyle=p.createPattern(gardens,'repeat');p.fillRect(X(-39),Y(12),23*scale,18*scale);
  // A light, sunlit lawn, only one marked regulation-ratio court.
  p.fillStyle='#dfcf5e32';p.fillRect(X(-5.12),Y(-9.57),10.24*scale,19.14*scale);
  for(let i=0;i<12;i++){
    p.fillStyle=i%2?'#96b94544':'#e4d95947';p.fillRect(X(-4.5),Y(i*1.5-9),9*scale,1.5*scale);
  }
  p.beginPath();p.rect(X(-4.5),Y(-9),9*scale,18*scale);
  for(const z of [-3,0,3]){p.moveTo(X(-4.5),Y(z));p.lineTo(X(4.5),Y(z));}
  p.lineWidth=3;p.strokeStyle='#726f417f';p.stroke();
  p.lineWidth=1.84;p.strokeStyle='#fff3c5';p.stroke();
  // The raised patio and covered bridge have their own boards. Paths meet
  // the ends and never substitute a stone causeway through the inlet.
  const bank=new Path2D();
  const outline=[[-20,-49],[20,-49],[20,-32],[-20,-32],[-20,-36],[-30,-36],[-30,-41],[-20,-41]];
  outline.forEach(([x,z],i)=>i?bank.lineTo(X(x),Y(z)):bank.moveTo(X(x),Y(z)));bank.closePath();
  p.lineJoin='round';p.lineCap='round';
  for(const [w,col] of [[45,'#a88f4d42'],[27,'#efe09964'],[13,'#b49763'],[6,'#77784f']]){
    p.strokeStyle=col;p.lineWidth=w;p.stroke(bank);
  }
  p.fillStyle='#527e76';p.fill(bank);
  const walks=new Map();
  function lane(width,...points){
    const path=walks.get(width*scale)||new Path2D();
    for(let j=0;j<points.length;j+=2){
      if(j)path.lineTo(X(points[j]),Y(points[j+1]));
      else path.moveTo(X(points[j]),Y(points[j+1]));
    }
    walks.set(width*scale,path);
  }
  // 20.25 × 24 m inside the ring. 9 × 18 m of it is marked for play.
  lane(2.5,-11.375,13.25,-11.375,-13.25,11.375,-13.25,11.375,13.25,-11.375,13.25);
  lane(3.4,0,39,0,13.25);
  lane(3.4,-16,0,-11.375,0); lane(3.4,11.375,0,16,0);
  lane(4.65,0,-12.24,0,-14.02);
  for(const n of [-1,1]){
    lane(3.0,n*8.42,-13.25,n*8.42,-14.30,n*8.42,-28.02,n*5.32,-29);
    lane(2.62,n*7.82,23.5,n*7.82,25.91,0,25.91);
  }
  lane(2.45,-12,36.54,-8,36.54,-4.13,34.12,0,34.12);
  lane(2.1,0,31.67,7.15,31.67);
  lane(2.5,11.375,13.25,12.34,13.94,14.96,16.01,17,21,22.04,21);
  lane(2.24,5.48,23.5,5.48,25.91,10.16,25.91,10.16,23.5);
  lane(2.17,7.82,25.91,13.88,25.91,17,21);
  lane(2.65,-13.66,0,-13.66,12.29,-11.375,13.25);
  lane(3,-13.66,11.35,-17.24,12.29,-27,12.29,-27,29.32);
  lane(3,-37.72,21,-14.28,21,-14.28,11.35);
  lane(2.34,-14.28,21,-14.28,25.91,-7.82,25.91);
  // The west bank meets the garden from the outside of the Library.
  lane(2.44,-27,12.29,-32.38,12.29,-32.38,-24.36,-24,-24.36,-24,-36);
  lane(2.64,-8.42,-16.03,-12.48,-16.03,-17.61,-21.63,-24,-24.36);
  lane(2.6,8.42,-14.53,13.96,-14.53,18.65,-16.98,22.72,-24.16,22.72,-44.89,21.87,-51.95,12,-52,0,-52,-24,-52,-24,-41);
  lane(2.54,8.42,-28.11,16.57,-28.11,22.72,-30.48);
  lane(2.54,-8.42,-28.11,-16.57,-28.11,-24,-30.48);
  lane(2.35,-19.53,21,-19.53,24.95);
  lane(2.32,-37.67,21,-40.08,21,-45,19.64,-45,17.4);
  lane(2.1,-44.85,19.76,-46.3,15.2,-43.6,9,-38.3,6,-32.38,3);
  lane(2.06,-32.38,-14.4,-37.15,-18.46,-40.6,-26.73,-37.82,-32.42,-41.17,-37.83,-41.02,-39.3);
  lane(2.26,-24,-52,-30.88,-52,-33.07,-49.52,-37,-48.45,-42,-43.25,-43.49,-40.5,-43.48,-37.32,-41.17,-37.83);
  lane(1.81,-37,-48.45,-40.1,-50.32,-43.52,-51.22,-48,-53.21,-48,-55.2);
  lane(2.61,-24,-52,-24,-54.55);
  lane(2.37,-5,-52,-5,-54.775); lane(1.96,2,-51.67,2,-54.32);
  lane(1.70,...climbPoints.flat());lane(2.38,19,-58.5,19,-59.95);lane(2.22,19,-58.46,14.62,-57,11.32,-57.68,10.5,-59.3);
  lane(2.13,22.72,-33.36,26.16,-37.29,31.65,-39.15,35,-42,35,-46);
  lane(2.03,22.09,-51.16,27.27,-51.54,28.06,-44.31,35,-42,46.06,-42,48.26,-39.21,50.25,-31.19,47.35,-24.51,41.84,-22.28,36.14,-18.31,26.65,-15.68,18.65,-16.98);
  lane(1.8,33.04,-38.5,37.73,-35.38,38.06,-29.31,32,-27.39);
  // Union all widths before each edge pass, avoiding stripes at junctions.
  const stone=paving();
  p.lineJoin='round';p.lineCap='butt';
  for(const [extra,ink] of [[14,'#99875748'],[8,'#cab7788a'],[2,'#987955'],[0,'#d7b780'],[-3,'#ffeece'],[-6,'#ac8357'],[-8,stone]]){
    p.strokeStyle=ink;
    for(const [width,path] of walks){
      p.lineWidth=width+extra;p.stroke(path);
    }
  }
  // Circular stone measuring pad on the walk between the Quad and the Lab.
  const cx=X(17),cy=Y(21);
  function ring(radius,color,width){
    p.beginPath();p.arc(cx,cy,radius*scale,0,2*Math.PI);
    p.lineWidth=width;p.strokeStyle=color;p.stroke();
  }
  p.beginPath();p.arc(cx,cy,3.93*scale,0,2*Math.PI);p.fillStyle=stone;p.fill();
  ring(3.89,'#837257',3);ring(3.69,'#486f69',4);ring(3.46,'#fff1c2',2);
  for(const radius of [.7,1.66,2.67])ring(radius,'#906c4f',1.4);
  for(let j=0;j<24;j++){
    const a=Math.PI*j/12,x=scale*Math.cos(a),z=scale*Math.sin(a),k=j%3?3.12:.7;
    p.beginPath();p.moveTo(cx+x*k,cy+z*k);p.lineTo(cx+x*3.41,cy+z*3.41);
    p.lineWidth=j%3?1.4:2;p.strokeStyle=j%3?'#967650':'#5d7169';p.stroke();
  }
  // A final faint mineral stain on the pavers.
  clouds(p,129,27,true);
  // Wind-scattered petals collect near the borders, leaving play lines clear.
  for(const [x,z,r] of [[-6,9,2],[6.6,-9,2],[-7,-13,3],[7,-12.9,2.8],
    [9,5.6,2.1],[-10,3.2,3.5],[-9,-5,2.75],[-12.4,17,3],[-32,11,3.7],[-17,13,3.2],
    [11,-27,3.2],[-12,-28.5,3.5],[-23,-33,2.75],[16,-51.22,2.73],[1,-51.68,3.3],
    [4.4,26,2],[-5,27,2],[-8,34,2.6],[4,31.7,2.45],[-19.2,21,2.77],[-29,20.6,3.81],[-32,24,2.75]]){
    for(let j=0;j<76;j++){
      const u=x+jitter(r)+jitter(r),v=z+jitter(r)+jitter(r);
      if(Math.abs(u)<4.7&&Math.abs(v)<9.2)continue;
      p.fillStyle=choose(['#ffedddb0','#ffb391eb','#fff7c6ed','#fa9488bd','#edccc6c9']);
      const a=X(u),b=Y(v),s=.93+random()*1.94;
      p.beginPath();p.moveTo(a-s*.68,b);p.lineTo(a,b-s*.4);
      p.lineTo(a+s*.62,b+jitter(1.1));p.lineTo(a-.13,b+s*.55);p.closePath();p.fill();
    }
  }
  // Independent high-frequency material weight. Keep court chalk and the
  // measured meridian in the base layer when enriching turf and flagstones.
  const pavingMask=canvas(size),g=pavingMask.getContext('2d');
  g.fillStyle='#000';g.fillRect(0,0,size,size);g.lineJoin='round';g.lineCap='butt';
  g.strokeStyle='#fff';
  for(const [width,path]of walks){g.lineWidth=width-8;g.stroke(path)}
  g.beginPath();g.arc(cx,cy,3.91*scale,0,Math.PI*2);
  g.fillStyle='#777';g.fill();
  return {field,pavingMask};
}
