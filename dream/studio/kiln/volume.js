// A stitched volume on the embroidered runner. The cover is drawn once
// in the room. Opening it is the only way its chapters are fetched.
import * as T from 'three';
import {tableZ} from '../layout.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

function cloth(){
  const c=document.createElement('canvas');c.width=768;c.height=960;
  const g=c.getContext('2d');
  let seed=137;
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  const gold='#eec68a',jade='#82b29a';
  const path=(s,color,w=0)=>{
    const p=new Path2D(s);
    if(w){g.lineWidth=w;g.strokeStyle=color;g.stroke(p)}
    else{g.fillStyle=color;g.fill(p)}
  };
  function disk(x,y,r,fill){g.fillStyle=fill;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
  const b=g.createLinearGradient(0,0,690,930);b.addColorStop(0,'#2a5b56');b.addColorStop(.47,'#12484a');b.addColorStop(1,'#102c37');
  g.fillStyle=b;g.fillRect(0,0,768,960);
  for(let i=0;i<960;i+=3){
    g.fillStyle='rgba(255,230,190,'+rnd()*.08+')';g.fillRect(0,i,768,1.3);
    g.fillStyle='rgba(0,8,25,'+rnd()*.17+')';g.fillRect(i,0,1.5,960);
  }
  for(const [o,t]of [[26,6],[36,1.4],[58,2.5]]){
    g.strokeStyle=gold;g.lineWidth=t;g.strokeRect(o,o,768-2*o,960-2*o);
  }
  for(const x of [0,768])for(const y of [0,960]){
    g.save();g.translate(x,y);g.scale(x?-1:1,y?-1:1);
    path('M145 58H58V143H86V112H112V84H86V112H58M144 58V85H170V58',gold,4);g.restore();
  }
  g.save();g.beginPath();g.arc(372,465,284,0,Math.PI*2);g.clip();
  const sky=g.createLinearGradient(0,162,0,726);
  sky.addColorStop(0,'#ebad66');sky.addColorStop(.55,'#f7cf94');sky.addColorStop(1,'#446e70');
  g.fillStyle=sky;g.fillRect(60,179,627,584);disk(433,289,67,'#fff1bd');
  for(let k=0;k<4;k++){
    let y=292+k*66;
    g.beginPath();g.moveTo(0,900);
    for(let i=0;i<710;i+=5)g.lineTo(i,y+47*Math.sin(.016*i-k)+18*Math.cos(i*.034)+76*Math.sin(.008*i+k)+rnd()*9);
    g.lineTo(710,900);g.fillStyle=['#d19d6c','#ac8a64','#658077','#2d5755'][k];g.fill();
  }
  g.fillStyle='#376769';g.fillRect(0,526,768,245);
  for(let i=0;i<300;i++){
    const x=rnd()*714,y=524+rnd()*221;g.fillStyle=rnd()>.74?gold:jade;
    g.globalAlpha=rnd()*.65;g.fillRect(x,y,5+rnd()*37,rnd()*2.6);
  }
  g.globalAlpha=1;
  for(let k=0;k<3;k++){
    g.save();g.translate(119,336+54*k);g.scale(.85+.14*k,.85+.14*k);
    path('M20 26 L144 26 L144 84 H20Z','#203f40');
    for(let j=0;j<6;j++)g.fillStyle='#fec375',g.fillRect(32+j*17,34,9,24);
    path('M-16 0 Q39 26 81 -20 Q124 24 178 0 Q149 39 85 25 Q15 39 -16 0','#142d37');
    path('M-14 0 Q41 22 81 -20 Q122 22 178 0',gold,2.9);g.restore();
  }
  path('M125 570 Q346 389 623 545 L624 564 Q344 427 125 596Z','#172f31');
  path('M125 570 Q346 389 623 545M131 552 Q345 369 624 525','#ffe29e',5);
  for(let i=0;i<=18;i++){
    const t=i/18,u=1-t;const x=125*u*u+692*u*t+623*t*t,y=570*u*u+778*u*t+545*t*t;
    path('M'+x+' '+(y+3)+'v-29','#ffe29e',4);
  }
  path('M401 474l8-42 12 42Z','#142a2c');disk(409,433,7,'#142a2c');
  path('M414 441L408 407','#241d22',4);
  path('M365 427Q408 389 449 410L413 424Z','#b93021');
  for(const [x,y,z]of [[308,263,1],[383,224,.64],[364,281,.58]]){
    g.save();g.translate(x,y);g.scale(z,z);
    path('M-34 -14Q-9 -10 0 1Q11 -17 45 -15Q9 -9 4 11L18 23L-7 12Z','#193836');g.restore();
  }
  g.restore();g.strokeStyle=gold;g.lineWidth=8;g.beginPath();g.arc(372,465,286,0,2*Math.PI);g.stroke();
  g.lineWidth=2;g.beginPath();g.arc(372,465,298,0,2*Math.PI);g.stroke();
  for(let j=0;j<3;j++)for(let i=0;i<8;i++){
    g.save();g.translate(180+i*55,809+j*17);path('M-29 0q28-22 58 0',gold,2.6);g.restore();
  }
  g.fillStyle='#ad3926';g.fillRect(527,624,69,69);g.strokeStyle='#ffe7b8';g.lineWidth=3;g.strokeRect(535,632,53,53);
  path('M540 666l14-21 12 13 8-9 8 16M541 675h40M550 681h21','#ffe7b8',3);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t;
}

export function bindVolume(scene,makeHit){
  const group=new T.Group();
  // The woven runner is occupied by the tea boat. Leave its scoop clear.
  group.position.set(-.119,.4376,tableZ+.394);group.rotation.y=-.085;group.name='A cup for the crossing';
  scene.add(group);
  const pieces=[];
  function slab(x,y,z,w,h,d,c,r=.001){
    const geometry=new RoundedBoxGeometry(w,h,d,2,r);geometry.translate(x,y,z);
    const shade=new T.Color(c),colors=[];
    for(let j=0;j<geometry.attributes.position.count;j++)colors.push(...shade.toArray());
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    pieces.push(geometry);
  }
  slab(0,.002,0,.219,.004,.272,0x153337);
  slab(0,.013,0,.212,.019,.266,0xffdfad);
  for(let i=0;i<5;i++)slab(.001,.007+i*.0034,0,.212,.00065,.2668,i===2?0x8d5739:0xbb9760,.0002);
  slab(0,.024,0,.219,.004,.272,0x123539);
  slab(.102,.0135,0,.016,.0265,.272,0x123b3b,.0033);
  for(const z of [-.113,-.052,.052,.113]){
    slab(.098,.0266,z,.027,.002,.0028,0xffde9c);
    slab(.110,.0135,z,.0026,.027,.0028,0xffde9c);
  }
  slab(-.047,.013,.148,.018,.001,.056,0xa42d22);
  slab(-.047,.0136,.171,.02,.0015,.003,0xf5b261);
  slab(-.047,.013,.18,.013,.005,.014,0x62bb9b,.002);
  const binding=new T.Mesh(mergeGeometries(pieces),new T.MeshStandardMaterial({vertexColors:true,roughness:.68}));
  pieces.forEach(g=>g.dispose());binding.castShadow=binding.receiveShadow=true;
  const surface=new T.Mesh(new T.PlaneGeometry(.214,.268),new T.MeshStandardMaterial({map:cloth(),roughness:.48,emissive:0x0b0902}));
  surface.rotation.x=-Math.PI/2;surface.position.set(-.001,.0262,0);
  group.add(binding,surface);group.updateMatrixWorld(true);
  makeHit(group.position.x,.452,group.position.z,.24,.035,.29,group.rotation.y,{kiln:true});
}
