import * as T from 'three';
// A shared moon latch. The open doorway and inward arrow mean "enter" even
// in monochrome. Only usable public thresholds receive this mark.
export function paintLatch(p){
 p.clearRect(0,0,256,256);
 p.save();p.translate(128,128);p.lineJoin='round';p.lineCap='round';
 const circle=r=>{p.beginPath();p.arc(0,0,r,0,2*Math.PI)};
 const rim=p.createRadialGradient(0,-18,1,0,0,127);
 rim.addColorStop(0,'#206954');rim.addColorStop(.72,'#124939');rim.addColorStop(.84,'#112920');rim.addColorStop(1,'#462b18');
 circle(121);p.fillStyle=rim;p.fill();
 p.strokeStyle='#c48d45';p.lineWidth=9;p.stroke();
 circle(108);p.lineWidth=2.5;p.strokeStyle='#f7d78c';p.stroke();
 p.shadowColor='#53ffc9';p.shadowBlur=16;p.strokeStyle='#affecc';p.lineWidth=11;
 p.beginPath();p.moveTo(-17,-35);p.lineTo(-17,-61);p.lineTo(53,-61);p.lineTo(53,60);p.lineTo(-17,60);p.lineTo(-17,38);p.stroke();
 p.beginPath();p.moveTo(53,-61);p.lineTo(25,-44);p.lineTo(25,67);p.lineTo(53,60);p.closePath();p.fillStyle='#82d6a8';p.fill();
 p.strokeStyle='#fff6ce';p.lineWidth=13;p.beginPath();p.moveTo(-75,0);p.lineTo(3,0);p.moveTo(-26,-26);p.lineTo(3,0);p.lineTo(-26,26);p.stroke();
 p.restore();
}
let latchMap;
export function latchArt(){
 if(!latchMap){
   const c=document.createElement('canvas');c.width=c.height=256;paintLatch(c.getContext('2d'));
   latchMap=new T.CanvasTexture(c);latchMap.colorSpace=T.SRGBColorSpace;latchMap.anisotropy=4;
 }
 return latchMap;
}
const latchMat=()=>new T.MeshBasicMaterial({map:latchArt(),alphaTest:.45,toneMapped:false});
export function latchAt(parent,x,y,z,yaw,size=.321){
 const mark=new T.Mesh(new T.PlaneGeometry(size,size),latchMat());
 mark.name='Open threshold';mark.rotation.y=yaw;mark.position.set(x,y,z);
 parent.add(mark);return mark;
}
export function latches(parent,data){
 return data.portals.map(p=>latchAt(parent,p.x+.291*Math.sin(p.turn*Math.PI/2),1.778,p.z+.291*Math.cos(p.turn*Math.PI/2),p.turn*Math.PI/2,.346));
}
