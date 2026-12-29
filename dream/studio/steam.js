// Two small eye-facing wisps share one draw. Use the view matrix for each XR eye.
export function kettleSteam(T,scene) {
  const positions=[],uv=[],indices=[];
  for(const [x,y,z] of [[-.48,1.17,-3.09],[-.92,.733,1.54]]) {
    const i=positions.length/3;
    for(let j=0;j<4;j++) positions.push(x,y,z);
    uv.push(0,0,1,0,1,1,0,1);indices.push(i,i+1,i+2,i,i+2,i+3);
  }
  const g=new T.BufferGeometry();g.setIndex(indices);
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const clock={value:0};
  const m=new T.ShaderMaterial({uniforms:{clock},transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    vertexShader:`varying vec2 v;void main(){v=uv;vec4 p=modelViewMatrix*vec4(position,1.);p.x+=(uv.x-.5)*.25;p.y+=uv.y*.37;gl_Position=projectionMatrix*p;}`,
    fragmentShader:`uniform float clock;varying vec2 v;void main(){
      float h=v.y, phase=h*9.-clock*1.27;
      float center=.49+.095*sin(phase)*h+.09*sin(5.*h-clock*.78)*h;
      float width=.022+.16*h;float dx=(v.x-center)/width;
      float whorl=.42+.58*pow(.5+.5*sin(phase+dx*1.5),2.);
      float density=.21*exp(-dx*dx)*whorl*smoothstep(0.,.14,h)*(1.-smoothstep(.40,.97,h));
      gl_FragColor=vec4(.92,.90,.82,density);
      #include <colorspace_fragment>
    }`});
  const mesh=new T.Mesh(g,m);mesh.name='Kettle steam';mesh.frustumCulled=false;scene.add(mesh);
  return (time,enabled)=>{mesh.visible=enabled;clock.value=time/1000;};
}
