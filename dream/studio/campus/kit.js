// World-space architecture, vegetation and furniture share batches. The surface
// pass bakes the sun into a ground atlas once, with no live shadow camera per eye.
import {earth} from './earth.js';
export function courtyardKit(T,scene) {
  const chunks=new Map(), shapes=new Map(), shadows=[],signs=[];
  const pos=new T.Vector3(),scale=new T.Vector3(),quat=new T.Quaternion(),euler=new T.Euler();
  const m=new T.Matrix4(),n=new T.Matrix3(),pt=new T.Vector3(),norm=new T.Vector3(),tone=new T.Color();
  const cube=new T.BoxGeometry(),orb=new T.IcosahedronGeometry(1,0);
  function batch(g,c,x=0,y=0,z=0,w=1,h=1,d=1,yaw=0,tilt=0){
    const a=g.attributes.position,b=g.attributes.normal,k=g.index;
    tone.set(c);
    m.compose(pos.set(x,y,z),quat.setFromEuler(euler.set(0,yaw,tilt,'YXZ')),scale.set(w,h,d));
    n.getNormalMatrix(m);
    let group;
    for(let i=0;i<(k?k.count:a.count);i++){
      const j=k?k.getX(i):i;
      pt.fromBufferAttribute(a,j).applyMatrix4(m);
      if(!(i%3)){
        const id=Math.floor(pt.x/20)*256+Math.floor(pt.z/20);
        if(!chunks.has(id))chunks.set(id,{xyz:[],rgb:[]});group=chunks.get(id);
      }
      group.xyz.push(pt.x,pt.y,pt.z);
      if(b)norm.fromBufferAttribute(b,j).applyNormalMatrix(n);else norm.set(0,1,0);
      const sun=Math.max(0,-norm.x*.51+norm.y*.752+norm.z*.412);
      const bounce=.52+.19*norm.y;
      const ao=.72+.28*Math.min(1,Math.max(0,pt.y)*1.7);
      const warm=tone.r>.85&&tone.g>.45&&tone.b<.42 ? .23:0;
      group.rgb.push(tone.r*ao*(bounce+.80*sun+warm),tone.g*ao*(bounce+.70*sun+warm),tone.b*ao*(bounce*1.14+.50*sun+warm));
    }
  }
  function box(x,y,z,w,h,d,c,yaw=0,tilt=0){batch(cube,c,x,y,z,w,h,d,yaw,tilt);}
  function pole(x,y,z,r,h,c,sides=8){
    if(!shapes.has(sides))shapes.set(sides,new T.CylinderGeometry(1,1,1,sides));
    batch(shapes.get(sides),c,x,y,z,r,h,r);
  }
  function ball(x,y,z,u,v,w,c){batch(orb,c,x,y,z,u,v,w);}
  function shadow(x,z,u,v,alpha=.33){shadows.push([x,z,u,v,alpha]);}
  function sign(...args){signs.push(args);}
  function add(o){scene.add(o);return o;}
  function finish(){
    const land=earth(),ctx=land.getContext('2d');
    const shade=document.createElement('canvas');shade.width=shade.height=2048;
    const s=shade.getContext('2d');s.fillStyle='#1e343c';
    const surface=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
    // A little grain softens laminations and timber. No extra normal-map fetch.
    surface.onBeforeCompile=shader=>{
      shader.vertexShader='varying vec3 wood;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwood=position;');
      shader.fragmentShader='varying vec3 wood;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
       vec3 cell=floor(wood*98.);
       float grain=fract(52.982*fract(dot(cell,vec3(.06711056,.00583715,.03476))));
       float striation=sin(48.*wood.y+2.*sin(wood.x+wood.z*1.4)+grain);
       diffuseColor.rgb*=.946+.095*grain+.031*striation;`);
    };
    let triangles=0;
    for(const {xyz,rgb} of chunks.values()){
      triangles+=xyz.length/9;
      // Rasterize in batches; harmonize winding to avoid subtracting overlap.
      for(let i=0;i<xyz.length;i+=9){
        const a=(xyz[i]+64+.68*xyz[i+1])*16,b=(xyz[i+2]+74-.55*xyz[i+1])*16,
          c=(xyz[i+3]+64+.68*xyz[i+4])*16,d=(xyz[i+5]+74-.55*xyz[i+4])*16,
          e=(xyz[i+6]+64+.68*xyz[i+7])*16,f=(xyz[i+8]+74-.55*xyz[i+7])*16;
        if(!(i%900))s.beginPath();
        s.moveTo(a,b);
        if((c-a)*(f-b)>(e-a)*(d-b)){s.lineTo(c,d);s.lineTo(e,f);}else{s.lineTo(e,f);s.lineTo(c,d);}
        s.closePath();if((i+9)%900===0||i+9===xyz.length)s.fill();
      }
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
      g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
      g.computeBoundingSphere();add(new T.Mesh(g,surface));
    }
    ctx.save();ctx.globalAlpha=.40;ctx.filter='blur(1.5px)';ctx.drawImage(shade,0,0);ctx.restore();
    for(const [x,z,u,v,a] of shadows){
      ctx.save();ctx.translate((x+64)*16,(z+74)*16);ctx.scale(u*16,v*16);
      const gr=ctx.createRadialGradient(0,0,0,0,0,1);gr.addColorStop(0,'#221616');gr.addColorStop(1,'rgba(37,31,21,0)');
      ctx.fillStyle=gr;ctx.globalAlpha=Math.min(1,a);ctx.fillRect(-1,-1,2,2);ctx.restore();
    }
    const tex=new T.CanvasTexture(land);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
    const plane=add(new T.Mesh(new T.PlaneGeometry(128,128).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:tex})));
    plane.position.z=-10;plane.userData.floor=true;
    const labels=document.createElement('canvas');labels.width=2048;labels.height=Math.ceil(signs.length/4)*144;
    const t=labels.getContext('2d'),xyz=[],uv=[];
    signs.forEach(([x,y,z,w,h,yaw,title,sub],i)=>{
      let u=(i%4)*512,v=Math.floor(i/4)*144;
      t.fillStyle='#203b37';t.fillRect(u,v,512,144);
      t.strokeStyle='#d4a261';t.lineWidth=3;t.strokeRect(u+6,v+5,500,134);
      t.textAlign='center';t.textBaseline='middle';t.fillStyle='#ffe6b0';
      const size=Math.max(48,Math.min(102,Math.round(1100/(title.length+1))));
      t.font='bold '+size+'px Georgia,serif';t.fillText(title,u+256,v+(sub?50:70),474);
      if(sub){t.font='600 31px sans-serif';t.fillStyle='#fff1cf';t.fillText(sub,u+256,v+108,468);}
      for(const [i,j] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
        xyz.push(x+Math.cos(yaw)*(i-.5)*w+Math.sin(yaw)*.009,y+(j-.5)*h,z-Math.sin(yaw)*(i-.5)*w+Math.cos(yaw)*.009);
        uv.push((u+2+i*508)/2048,1-(v+2+(1-j)*140)/labels.height);
      }
    });
    const sheet=new T.CanvasTexture(labels);sheet.colorSpace=T.SRGBColorSpace;sheet.anisotropy=4;
    const panels=new T.BufferGeometry();panels.setAttribute('position',new T.Float32BufferAttribute(xyz,3));panels.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    add(new T.Mesh(panels,new T.MeshBasicMaterial({map:sheet})));
    const metrics={triangles,batches:chunks.size,labels:signs.length};chunks.clear();
    scene.updateMatrixWorld(true);
    return {plane,metrics};
  }
  return {box,pole,ball,shadow,sign,geo:batch,add,finish};
}
