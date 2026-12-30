// Face, plumage and regalia details shared across the original school cast.
import {pigment} from './sculpt.js';
export const midnight=0x251f28, ivory=0xf3dfb4, brass=0xc69241;
export function point(ctx,node,stations,color,sides=10) {
  ctx.sweep(node,stations,color,sides);
}
export function leaf(c,node,root,tip,width,color,bend=.04) {
  const [x,y,z]=root, [a,b,d]=tip;
  point(c,node,[[x,y,z,.004,.002],[(x*2+a)/3,(y*2+b)/3+bend,(z*2+d)/3,width*.73,width*.19],
    [(x+a*2)/3,(y+b*2)/3+bend,(z+d*2)/3,width,width*.21],[a,b,d,.001,.001]],color,12);
}
export function eyes(c,head,x,y,z,r,iris,opts={}) {
  const {egg,sweep}=c;
  for(const sign of [-1,1]) {
    if(opts.onlySide&&opts.onlySide!==sign)continue;
    const dx=sign*x,rot=[0,sign*.30,-sign*.10];
    egg(head,[dx,y,z],[r*1.18,r*.9,r*.62],opts.rim??0x49333a,rot,18);
    egg(head,[dx,y+.004,z+r*.24],[r*.94,r*.72,r*.54],opts.white??0xf9e5c2,rot,18);
    egg(head,[dx+sign*.004,y,z+r*.69],[r*.66,r*.68,r*.23],iris,rot,16);
    egg(head,[dx+sign*.004,y+.001,z+r*.85],[r*(opts.slit?.17:.35),r*.52,r*.12],0x181b22,rot,14);
    if(c.detail>.6){
      egg(head,[dx-r*.14,y+r*.26,z+r*.97],[r*.13,r*.13,r*.045],0xfff4db,rot,10);
      sweep(head,[[dx-sign*r,y,z+r*.23,r*.075],[dx-sign*r*.3,y+r*.73,z+r*.47,r*.095],
        [dx+sign*r*.46,y+r*.72,z+r*.39,r*.096],[dx+sign*r*1.02,y+r*.2,z+.004,r*.015]],opts.rim??midnight,8);
    }
  }
}
export function whiskers(c,head,x,y,z,size,color) {
  if(c.detail<.62)return;
  for(const side of [-1,1]) for(let j=0;j<4;j++) {
    const dy=(j-1.5)*.012*size;
    c.sweep(head,[[side*x,y+dy,z,.0035*size],[side*(x+.09*size),y+dy*1.8+.013*size,z+.018*size,.0024*size],
      [side*(x+.19*size),y+dy*2.6-.017*size,z+.032*size,.0005*size]],color,6,6);
  }
}
export function binding(c,node,pts,color,width=.009) {
  c.sweep(node,pts.map(p=>[...p,width]),color,8);
}
export function disc(c,node,x,y,z,w,h,paint,turn=0) {
  c.egg(node,[x,y,z],[w,h,h*.24],paint,[0,turn,0],18);
}
export function cloth(c,body,palette,dimensions,kind='mantle'){
  const [w,h,d,y]=dimensions,{coat,edge,thread}=palette;
  c.shell(body,14,38,(t,a)=>{
    const cap=t===0||t===1?0:1,drop=(1-t), wave=Math.cos(a*10+.18);
    const taper=.63+drop*.37,hem=.033*Math.cos(a*3)*drop**3;
    return [cap*w*taper*(1+.026*wave)*Math.sin(a),y+h*t+hem,cap*d*taper*Math.cos(a)*(1+.048*wave)];
  },(p,t,a)=>pigment(c.T,t>.86||t<.08?edge:coat,t>.86||t<.08?thread:edge,.12+.14*Math.cos(a*10)**2));
  if(c.detail>.62){
    for(let k=0;k<7;k++){
      const a=(k-3)*.19;
      const x=w*Math.sin(a),z=d*Math.cos(a);
      binding(c,body,[[x*.94,y+.06,z*.95],[x*.95+.018,y+.085,z*.96],[x*.96,y+.11,z*.95]],thread,.004);
    }
  }
}
export function painted(c,base,light,rule) {
  return (p,t,a)=>pigment(c.T,base,light,rule(p,t,a));
}
