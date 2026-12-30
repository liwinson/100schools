import {asset} from '../academy/files.js';
// Recessed rice-paper screens. Sixteen PUBLIC empty-room renders only.
// Lattice strips and handles are actual geometry sitting in front.
// View direction offsets the painted inner layer across the clear center.
export const roomFaces=['tea','library','commons','lab','registrar','arrival','sorting','script','fog','commune','stars','shed','lecture','dining','ink','gallery'];
export async function paperScreens(T,add,faces,facade){
 if(!faces.length)return;
 const image=await new T.TextureLoader().loadAsync(asset('invitation.webp'));
 image.flipY=false;image.colorSpace=T.SRGBColorSpace;image.anisotropy=4;image.needsUpdate=true;
 const points=[],uv=[],layer=[],paper=[];
 for(const {corners,slot,offset,sn,cs,span} of faces){
    const metres=Math.hypot(corners[1][0]-corners[0][0],corners[1][2]-corners[0][2]);
    const height=corners[3][1]-corners[0][1];
    for(const j of [0,1,2,0,2,3]){
      points.push(...corners[j]);uv.push((j===0||j===3?-.5:.5)*span,j<=1?1:0);
      layer.push(slot,offset,cs,-sn);
      paper.push(j===0||j===3?0:metres,j<=1?0:height);
    }
 }
 const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(points,3));
 geom.setAttribute('laidUV',new T.Float32BufferAttribute(paper,2));
 geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.setAttribute('inkPanel',new T.Float32BufferAttribute(layer,4));
 const mat=new T.MeshBasicMaterial({map:image});
 mat.onBeforeCompile=s=>{
    s.uniforms.facadeMatter={value:facade};
   s.vertexShader='attribute vec2 laidUV;varying vec2 sheetMetres;attribute vec4 inkPanel;varying vec4 frame;varying vec3 ray;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     frame=inkPanel;ray=position-cameraPosition;sheetMetres=laidUV;
    `);
    s.fragmentShader='uniform sampler2D facadeMatter;varying vec2 sheetMetres;varying vec4 frame; varying vec3 ray;\n'+s.fragmentShader.replace('#include <map_fragment>',`
     vec2 t=vMapUv;
     vec2 shift=vec2(dot(frame.zw,ray.xz),-ray.y)/max(2.14,length(ray));
     vec2 uv0=vec2(.5+frame.y,.214)+t*vec2(1.,.591)+shift*vec2(.093,.121);
     vec2 cell=vec2(mod(frame.x,4.),floor(frame.x*.25));
     vec3 col=texture2D(map,(cell+clamp(uv0,.012,.988))*.25).rgb;
     float border=pow(abs(2.*t.y-1.),3.)+.56*pow(min(1.,abs(t.x*4.31)),5.);
     float sheen=pow(max(0.,1.-abs(shift.x+.43))*.73,3.);
     vec2 scale=sheetMetres*1.52;
     vec2 fibreUV=vec2(.5)+(.003+fract(scale)*.994)*.5;
     vec3 fibre=textureGrad(facadeMatter,fibreUV,dFdx(scale)*.497,dFdy(scale)*.497).rgb;
     vec3 amber=vec3(1.,.601,.249);
     col=col*vec3(1.67,1.21,.866)+vec3(.089,.032,.01);
     col=mix(col,amber,.075+min(.515,.297*border)+.046*fibre.r);
     col*=.72+.55*fibre.r+dot(fibre.gb-.5,vec2(-.36,.49));
     col+=vec3(.26,.36,.35)*sheen;
     diffuseColor.rgb=col;
    `);
 };
 mat.customProgramCacheKey=()=>'lit-mulberry-screen';
 const mesh=add(new T.Mesh(geom,mat));mesh.name='Lamplight behind the lattice';
}
