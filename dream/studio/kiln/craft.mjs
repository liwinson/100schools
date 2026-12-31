// Shop scenery, contacts and small hand-animated effects. All GLBs stay in metres.
import {T,TAU,lerp,smooth,clamp,data,oval} from './common.mjs'
const V=T.Vector3
function mesh(g,m){return new T.Mesh(g,m)}
const colored=(c,rough=.5,metal=.02)=>new T.MeshStandardMaterial({color:c,roughness:rough,metalness:metal})
export async function board(view){
  const a=new T.Group()
  const loader=new T.TextureLoader()
  const [wood,edge]=await Promise.all([data.lacquer,data.edge].map(s=>loader.loadAsync(s)))
  for(const t of [wood,edge]){t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(view.renderer.capabilities.getMaxAnisotropy(),8)}
  edge.wrapS=edge.wrapT=T.RepeatWrapping;edge.repeat.set(.76,26)
  const m=colored('#ffffff',.43,.036)
  m.map=wood;m.envMap=view.env.texture;m.envMapIntensity=.22;m.roughness=.52;m.color.set(0xefceae)
  const rim=colored('#f7edd6',.32,.09);rim.map=edge
  const satin=colored('#b88b54',.29,.72),dark=colored('#48211c',.36)
  function form(y,w,h,r,depth,mat,b=.002){
    let x=w*.5-b,z=h*.5-b
    const p=new T.Shape()
    p.moveTo(-x+r,-z);p.lineTo(x-r,-z);p.quadraticCurveTo(x,-z,x,-z+r)
    p.lineTo(x,z-r);p.quadraticCurveTo(x,z,x-r,z)
    p.lineTo(-x+r,z);p.quadraticCurveTo(-x,z,-x,z-r)
    p.lineTo(-x,-z+r);p.quadraticCurveTo(-x,-z,-x+r,-z)
    const geo=new T.ExtrudeGeometry(p,{depth:depth-2*b,steps:1,curveSegments:5,
             bevelEnabled:true,bevelSegments:3,bevelThickness:b,bevelSize:b})
    if(mat===m){
      const uv=geo.attributes.uv
      for(let j=0;j<geo.groups[0].count;j++)uv.setXY(j,uv.getX(j)/w+.5,uv.getY(j)/h+.5)
    }
    const node=mesh(geo,mat===m?[m,rim]:mat)
    node.rotation.x=-Math.PI/2;node.position.y=y-depth+b
    node.receiveShadow=true;a.add(node)
  }
  form(0,1.5,.97,.034,.029,m,.005)
  form(-.028,1.49,.96,.029,.003,satin,.00085)
  form(-.031,1.484,.954,.029,.014,dark)
  form(-.045,1.453,.923,.025,.012,rim)
  const shade=oval('#071816',.81,.57);shade.scale.set(2.08,1.35,1);shade.position.y=-.064
  a.add(shade);view.scene.add(a)
  return a
}
export function contacts(view){
  const dots={},measures={Tide:[.315,.274],Moon:[.236,.125],Lotus:[.212,.216],Reeds:[.128,.128],
    Rain:[.222,.218],Plum:[.21,.21],Weave:[.61,.348],Crane:[.267,.25],Ferry:[.23,.23]}
  for(const [key,[x,z]] of Object.entries(measures)){
    const d=oval('#160b0a',key==='Weave'?.77:.64,.49)
    d.scale.set(x*1.22,z*1.2,1)
    const contact=oval('#100804',.69,.60)
    contact.scale.set(x*.61,z*.62,1)
    const g=new T.Group()
    g.add(contact,d);contact.position.y=.00016
    view.scene.add(g)
    dots[key]=g
  }
  return {hide(){Object.values(dots).forEach(d=>d.visible=false)},
    at(key,x,z,y=.00053,opacity=1,rot=0){
      const q=dots[key];q.visible=true;q.position.set(x,y,z);q.rotation.y=rot
      q.children[0].material.opacity=.74*opacity
      q.children[1].material.opacity=(key==='Weave'?.86:.72)*opacity
    }}
}
export function illumination(view){
  const key=view.scene.children.find(n=>n.isDirectionalLight)
  key.castShadow=true
  key.shadow.mapSize.set(1536,1536)
  key.shadow.normalBias=.00081;key.shadow.bias=-.00014
  key.shadow.intensity=.79;key.shadow.radius=2.4
  view.renderer.shadowMap.enabled=true
  view.renderer.shadowMap.type=T.PCFSoftShadowMap
  const c=key.shadow.camera
  return function(side=.93){
    if(c.right===side)return
    c.left=c.bottom=-side;c.right=c.top=side
    c.near=4.1;c.far=8.4;c.updateProjectionMatrix()
    key.shadow.normalBias=side*.0008+.00013
  }
}
function wavelet(color){
  const m=new T.MeshBasicMaterial({color,transparent:true,opacity:0,depthWrite:false,toneMapped:false})
  const ring=mesh(new T.TorusGeometry(1,.021,5,80),m)
  ring.rotation.x=Math.PI/2
  return ring
}
function tide(t,start,end){return smooth((t-start)/(end-start))}
// Reflect a paper window and tint the thin meniscus. The fan's outer
// vertices get 1, its centre 0. This column stays valid at any fill level,
// including at all the cut diagonals on the visitor's fluted cups.
// World xz tracks the window. The third component tracks the actual lip. No screen capture, camera target or extra draw.
export function teaLight(g,material){
  const p=g.getAttribute('position'),a=new T.BufferAttribute(new Float32Array(p.count*3),3)
  g.setAttribute('teaFan',a)
  function remap(){
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z)
      a.setXYZ(i,r>xMin?x/r:0,r>xMin?z/r:0,r>xMin?1:0)
    }
    a.needsUpdate=true
  }
  const xMin=.0001
  remap()
  const m=material.clone()
  m.envMapIntensity=.053;m.roughness=.165
  m.customProgramCacheKey=()=>'kiln-paper-window-v1'
  m.onBeforeCompile=s=>{
    s.vertexShader='attribute vec3 teaFan; varying vec3 vTea; varying vec3 vLeaf;\n'+s.vertexShader
      .replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec3 axis=normalize(modelMatrix[0].xyz)*teaFan.x+normalize(modelMatrix[2].xyz)*teaFan.y;
      vTea=vec3(axis.xz,teaFan.z);
      vLeaf=normalize(cameraPosition-(modelMatrix*vec4(position,1.)).xyz);
      `)
    s.fragmentShader='varying vec3 vTea; varying vec3 vLeaf;\n'+s.fragmentShader
      .replace('#include <opaque_fragment>',`
      // Honey around a darker well, a sliver of reflected sky at the wall.
      vec2 pc=vTea.xy;
      float rho=vTea.z;
      vec2 v=normalize(vLeaf).xz;
      float farBank=clamp(.55-dot(pc,v)*.58,.0,1.);
      float heel=smoothstep(.86,.997,rho);
      float gold=smoothstep(.26,.99,rho)*(.24+.76*farBank);
      float wisp=1.-smoothstep(.0,.033,abs(.966-rho));
      float glow=clamp(.48+dot(outgoingLight,vec3(.6,.9,.55)),.25,1.);
      vec3 brew=outgoingLight*vec3(.98,.87,.66)*mix(.39,1.22,gold);
      brew+=glow*vec3(.155,.048,.003)*gold;
      brew*=1.-.69*heel;
      float a=clamp(1.-abs(normalize(vLeaf).y),.0,1.);
      brew+=glow*vec3(.053,.076,.086)*farBank*(.10+1.3*a*a);
      vec2 q=vec2(.88*pc.x-.475*pc.y,.475*pc.x+.88*pc.y);
      q+=vec2(v.x*.86+v.y*.18,v.y*.51-v.x*.50);
      q.y+=.03*sin(q.x*8.+q.y*3.)+.006*cos(q.x*15.)+.075*heel;
      q.x+=.012*sin(17.*q.y+5.*q.x)-.09*heel;
      q.x=q.x+.13*q.y;
      vec2 pane=(q-vec2(-.175,-.134))/vec2(.67,.37);
      float softness=clamp(fwidth(rho)*1.1,.009,.16);
      float distanceToEdge=max(abs(pane.x),abs(pane.y));
      float lattice=(1.-smoothstep(.87,1.045+softness,distanceToEdge));
      float bar=abs(fract(pane.x*2.5+.5)-.5);
      lattice*=.18+.82*smoothstep(.018,.095+softness,bar);
      lattice*=.20+.80*smoothstep(.035,.086+softness,abs(pane.y-.12));
      float sky=lattice*(.45+.5*(1.-smoothstep(-.85,.63,pane.y)));
      float arc=wisp*pow(clamp(.55-dot(pc,vec2(.83,.53))*.58,.0,1.),6.);
      float glint=pow(max(0.,1.-abs(.91-rho)*9.),5.)*pow(max(.0,pc.x*.61+pc.y*.79),11.);
      brew+=glow*vec3(.99,.75,.43)*(arc*.49+glint*.36);
      brew+=glow*vec3(.54,.61,.63)*sky*(.17+.44*a*a);
      outgoingLight=brew;
      #include <opaque_fragment>
      `)
  }
  return {m,remap}
}
export function serve(view,root){
  const fluid=root.Reeds.children.find(n=>n.userData.part==='liquid')
  fluid.traverse(n=>{if(n.isMesh)n.material=teaLight(n.geometry,n.material).m})
  const straw=new T.Group()
  const tea=colored('#c16822',.13,.28)
  const N=42
  const p=new T.CatmullRomCurve3([new V(),new V(0,-.21,0)])
  const pipe=mesh(new T.TubeGeometry(p,N,.0034,10),tea)
  const rings=Array.from({length:3},()=>wavelet('#ffcc81'))
  straw.add(pipe,...rings)
  const bead=mesh(new T.SphereGeometry(.0027,12,9),tea)
  straw.add(bead)
  view.scene.add(straw);straw.visible=false
  const v=pipe.geometry.attributes.position,norm=pipe.geometry.attributes.normal
  let guest
  function setLevel(f){
    if(guest)return guest.level(f)

    const r=f<.1?lerp(43.8,46.41,f*10):f<.64?lerp(46.41,56.34,(f-.1)/.54):lerp(56.34,59.28,(f-.64)/.36)
    fluid.scale.set(r/59.28,1,r/59.28)
    fluid.position.y=lerp(-.035,0,f)
    return .076+fluid.position.y
  }
  return {off(){straw.visible=false},level:setLevel,use(next){guest=next},
    show(id,t){
      const slim=id==='Plum'
      const pot=root[id],cup=root.Reeds,base=root.Lotus
      const x=slim?.137:.168
      base.position.set(x,0,.03);cup.position.set(x,.012,.03)
      cup.rotation.y=-.12
      const hold=tide(t,0,.203)*(1-tide(t,.786,1))
      const tilt=hold*(.366+(slim?.33:.263)*tide(t,.097,.207)*(1-tide(t,.768,.855)))
      const lip=new V(...pot.userData.spout.map(k=>k*.001),0)
      pot.rotation.set(0,0,-tilt)
      const tip=lip.applyQuaternion(pot.quaternion)
      const parking=x-(slim?.319:.408)
      const mist=(slim?.207:.222)+.004*Math.sin(11*t)
      pot.position.set(lerp(parking,x-.042-tip.x,hold),hold*(mist-tip.y),.03-.068*(1-hold))
      if(hold>.99)pot.position.y+=.00115*Math.sin(55*t)
      tip.add(pot.position)
      const z=setLevel(tide(t,.221,.791))
      const fill=tide(t,.201,.228)*(1-tide(t,.75,.786))
      const hit=tide(t,.207,.236)
      straw.visible=t>.2&&t<.9
      pipe.visible=fill>.003
      const x2=x+.003*Math.sin(t*18),dz=z-tip.y-.002
      if(pipe.visible)for(let j=0;j<=N;j++){
        const f=j/N,u=hit*f,alpha=u*.81+u*u*.19,beta=u*.21+u*u*.79
        const xx=lerp(tip.x,x2,alpha)
        const yy=tip.y+beta*dz
        const dx=(x2-tip.x)*(.81+.38*u),dy=dz*(.21+1.58*u),l=Math.hypot(dx,dy)
        const r=(.00466-.0021*u+Math.sin(50*u-78*t)*.00018)*fill
        for(let k=0;k<=10;k++){
          const b=k*TAU/10,X=-dy*Math.cos(b)/l,Y=dx*Math.cos(b)/l,Z=Math.sin(b)
          v.setXYZ(j*11+k,xx+X*r,yy+Y*r,tip.z+Z*r)
          norm.setXYZ(j*11+k,X,Y,Z)
        }
      }
      v.needsUpdate=norm.needsUpdate=true
      pipe.frustumCulled=false;pipe.material.side=T.DoubleSide
      for(let j=0;j<3;j++){
        const u= ((t-.213)*4.6+j/3+1)%1
        const a=rings[j]
        a.scale.setScalar(.003+(guest ? .019 : .036)*u)
        a.position.set(x2,z+.0011,.03)
        a.material.opacity=.35*(1-u)*tide(t,.218,.26)*(1-tide(t,.79,.9))
      }
      const fall=(t-.78)/.033
      bead.visible=fall>0&&fall<1
      bead.position.set(x-.042+.041*fall,mist-(mist-z)*fall*fall,.03)
      return {pot:[pot.position.x,pot.position.z],shadow:1-hold*.91,cup:x,stream:pipe.visible,height:z,lip:tip.toArray()}
    }}
}
export function shower(view){
  const family=new T.Group()
  const water=new T.MeshPhysicalMaterial({color:'#b2d0ba',roughness:.078,transparent:true,opacity:.32,clearcoat:.75,metalness:.18,depthWrite:false})
  const drop=mesh(new T.SphereGeometry(.0041,18,15),colored('#a7dfed',.08,.36))
  const pool=mesh(new T.CircleGeometry(.0836,90),water)
  pool.rotation.x=-Math.PI*.5
  pool.position.y=.032
  pool.renderOrder=1
  const ripple=Array.from({length:4},()=>wavelet('#f9ffdc'))
  family.add(drop,pool,...ripple)
  view.scene.add(family)
  family.visible=false
  return {off(){family.visible=false},show(t){
    const f=tide(t,.02,.35)
    family.visible=true
    pool.material.opacity=.35*tide(t,.003,.226)
    drop.scale.y=1.32+.32*Math.sin(t*6)
    drop.visible=t<.35&&t>.017
    drop.position.set(.003,.126-.097*f*f,0)
    for(let j=0;j<4;j++){
      const s=clamp((t-.34-.06*j)/.51,0,1),a=ripple[j]
      a.position.set(.003,.0323+.00035*Math.sin(t*17+j),0)
      a.scale.setScalar(.003+.072*s)
      a.renderOrder=2
      a.material.opacity=s===0?0:.67*(1-s)
    }
  }}
}
export function effects(){
  let active=true,ctx=null,live=null,clips={}
  function enable(){
    if(!active||!window.AudioContext)return
    if(!ctx){
      ctx=new AudioContext()
      for(const [k,s] of Object.entries(data.sound)){
        const bytes=Uint8Array.from(atob(s.split(',')[1]),c=>c.charCodeAt(0))
        clips[k]=ctx.decodeAudioData(bytes.buffer).catch(()=>null)
      }
    }
    if(ctx.state==='suspended')ctx.resume().catch(()=>{})
  }
  function stop(){
    if(live){try{live.stop()}catch{}live=null}
  }
  let counter=0
  async function play(key,rate=1,volume=1){
    if(!ctx||!active)return
    const request=++counter
    const buf=await clips[key]
    if(!buf||request!==counter||!active||document.hidden)return
    stop()
    const voice=ctx.createBufferSource(),gain=ctx.createGain()
    voice.buffer=buf;voice.playbackRate.value=rate
    gain.gain.value=volume
    voice.connect(gain).connect(ctx.destination);voice.start()
    live=voice
  }
  return {enable,play,off(){counter++;stop()},mute(){active=!active;counter++;stop();enable();return active},
    probe(){return {active,playing:ctx?.state==='running',clips:Object.keys(clips)}}}
}
