import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export function createTeaPour(T, scene) {
  const jade=0x86ad9a, lipGlaze=0xc7cfb8, clay=0x695746;
  const base=.925, z=-2.98, potX=-.085, cupX=.158;
  const coat=new T.ShaderMaterial({
    vertexColors:true,
    vertexShader:`varying vec3 paint,axis,eye,key;void main(){
      vec4 p=modelViewMatrix*vec4(position,1.);paint=color;axis=normalMatrix*normal;eye=-p.xyz;
      key=mat3(viewMatrix)*normalize(vec3(-.6,.85,.4));gl_Position=projectionMatrix*p;}`,
    fragmentShader:`varying vec3 paint,axis,eye,key;void main(){
      vec3 N=normalize(axis),V=normalize(eye),L=normalize(key);
      float direct=max(dot(N,L),0.), h=max(dot(N,normalize(V+L)),0.);
      vec3 c=paint*(.61+.49*direct)+vec3(1.,.92,.76)*(.11*pow(h,13.)+.42*pow(h,73.))*direct;
      c+=vec3(.57,.69,.66)*.075*pow(1.-max(dot(N,V),0.),3.);gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  });
  function paint(parts,g,hex) {
    if(g.index){const flat=g.toNonIndexed();g.dispose();g=flat;}
    for(const k of Object.keys(g.attributes)) if(k!=='position'&&k!=='normal') g.deleteAttribute(k);
    const p=g.attributes.position,col=new T.Color(hex),rgb=new Float32Array(p.count*3);
    for(let i=0;i<p.count;i++) {
      const wash=1+.018*Math.sin(71*p.getY(i)+23*p.getX(i))+.014*Math.cos(47*p.getZ(i)-51*p.getY(i));
      rgb.set([col.r*wash,col.g*wash,col.b*wash],3*i);
    }
    g.setAttribute('color',new T.BufferAttribute(rgb,3));parts.push(g);
  }
  function turn(parts,profile,hex) {
    paint(parts,new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),40),hex);
  }
  function tube(parts,pts,radius) {
    const path=new T.CatmullRomCurve3(pts.map(([x,y])=>new T.Vector3(x,y,0)));
    const vertices=[],indices=[],sections=20,sides=12;
    for(let i=0;i<=sections;i++) {
      const u=i/sections, c=path.getPoint(u), t=path.getTangent(u), r=radius(u);
      for(let j=0;j<sides;j++) {
        const a=j*2*Math.PI/sides, f=r*Math.cos(a);
        vertices.push(c.x-t.y*f,c.y+t.x*f,r*Math.sin(a));
        if(i<sections){const p=i*sides+j,q=i*sides+(j+1)%sides;indices.push(p,q,p+sides,p+sides,q,q+sides);}
      }
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    g.setIndex(indices);g.computeVertexNormals();paint(parts,g,jade);
    return path;
  }
  function finish(parts,name) {
    const g=mergeGeometries(parts,false);parts.forEach(p=>p.dispose());
    const m=new T.Mesh(g,coat);m.name=name;scene.add(m);return m;
  }
  const p=[],c=[],tea=[], lip=new T.Vector3(.182,.139,0);
  turn(p,[[0,0],[.037,0],[.042,.003],[.041,.013]],clay);
  turn(p,[[.039,.008],[.051,.014],[.065,.028],[.076,.047],[.080,.071],[.077,.090],[.069,.108],[.054,.123],[.046,.128],[.048,.133],[.047,.137],[.043,.137]],jade);
  turn(p,[[.042,.134],[.050,.136],[.052,.138],[.050,.142],[.034,.148],[.015,.150],[.008,.154],[.008,.157],[.012,.159],[.012,.164],[.008,.168],[0,.168]],lipGlaze);
  tube(p,[[-.055,.107],[-.090,.126],[-.129,.113],[-.143,.082],[-.131,.053],[-.091,.049],[-.065,.058]],u=>.007+.004*(2*u-1)**2);
  const spout=tube(p,[[.057,.059],[.091,.063],[.118,.084],[.138,.112],[.160,.133],[lip.x,lip.y]],u=>.026-.015*u+.002*u**9);
  const t=spout.getTangent(1),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),t);
  paint(p,new T.CircleGeometry(.010,16).applyQuaternion(q).translate(lip.x-.002*t.x,lip.y-.002*t.y,0),0x383d31);
  paint(p,new T.TorusGeometry(.0114,.0015,6,20).applyQuaternion(q).translate(lip.x,lip.y,0),lipGlaze);
  const pot=finish(p,'Pour tea · celadon ewer');pot.position.set(potX,base,z);
  turn(c,[[.001,.0003],[.044,.0003],[.054,.003],[.058,.006],[.057,.009],[.050,.009],[.033,.005],[0,.005]],jade);
  turn(c,[[.0002,.005],[.019,.005],[.021,.007],[.022,.011],[.027,.018],[.032,.030],[.036,.045],[.039,.058],[.0385,.061],[.036,.061],[.035,.056],[.032,.044],[.028,.031],[.024,.021],[.017,.014],[0,.013]],lipGlaze);
  turn(c,[[.0363,.046],[.0370,.049]],jade);
  const cup=finish(c,'Pour tea · receiving cup');cup.position.set(cupX,base,z);
  turn(tea,[[.95,-.0006],[1,0],[.976,.0006],[.88,0],[0,0]],0xa46d29);
  const liquid=finish(tea,'Amber infusion');
  function level(f) {
    const h=.021+.029*f, radius=h<.031?.024+(h-.021)*.4:.028+(h-.031)*.292;
    liquid.position.set(cupX,base+h,z);liquid.scale.set(radius-.0004,1,radius-.0004);
  }
  level(0);
  const steps=10,sides=6,face=[],rgb=[],g=new T.BufferGeometry(),amber=new T.Color(0xcb9d59);
  const size=(steps+1)*sides*3;
  const v=new T.BufferAttribute(new Float32Array(size),3).setUsage(T.DynamicDrawUsage);
  const n=new T.BufferAttribute(new Float32Array(size),3).setUsage(T.DynamicDrawUsage);
  for(let i=0;i<=steps;i++) for(let j=0;j<sides;j++) {
    rgb.push(amber.r,amber.g,amber.b);if(i<steps){const a=i*sides+j,b=i*sides+(j+1)%sides;face.push(a,b,a+sides,a+sides,b,b+sides);}
  }
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setAttribute('position',v);g.setAttribute('normal',n);g.setIndex(face);
  const flow=new T.Mesh(g,coat);flow.name='Falling tea';flow.visible=false;flow.frustumCulled=false;scene.add(flow);
  pot.userData.pourTea=cup.userData.pourTea=true;
  const from=new T.Vector3();
  function stream(lo,hi) {
    pot.updateMatrix();from.copy(lip).applyMatrix4(pot.matrix);
    const dx=cupX-.005-from.x,dy=liquid.position.y-from.y;
    for(let i=0;i<=steps;i++) {
      const u=lo+(hi-lo)*i/steps,slope=dy*(.26+1.48*u),len=Math.hypot(dx,slope);
      const radius=.0018*(1-.32*u)*Math.min(1,(hi-lo)*8);
      for(let j=0;j<sides;j++){
        const a=2*Math.PI*j/sides,nx=-slope*Math.cos(a)/len,ny=dx*Math.cos(a)/len,nz=Math.sin(a);
        n.setXYZ(i*sides+j,nx,ny,nz);
        v.setXYZ(i*sides+j,from.x+dx*u+radius*nx,from.y+dy*(.26*u+.74*u*u)+radius*ny,from.z+radius*nz);
      }
    }
    v.needsUpdate=n.needsUpdate=true;flow.visible=true;
  }
  const smooth=x=>{const s=Math.max(0,Math.min(1,x));return s*s*(3-2*s)};
  let active=false,start=null;
  function pour(instant=false) {
    if(active)return false;
    if(instant){level(1);return true;}
    active=true;start=null;level(0);return true;
  }
  function frame(time){
    if(!active)return false;
    if(start===null)start=time;
    const t=(time-start)*.001, tilt=smooth(t/.70)*(1-smooth((t-2.38)/.65));
    pot.rotation.z=-.36*tilt;pot.position.y=base+.044*tilt;
    level(smooth((t-.77)/1.58));const hi=smooth((t-.63)/.15),lo=smooth((t-2.22)/.16);
    flow.visible=false;if(hi>lo+.001)stream(lo,hi);
    if(t>=3.03){active=false;pot.rotation.z=0;pot.position.y=base;}
    return true;
  }
  return {targets:[pot,cup],pour,frame};
}
