// One draw for all contact shadows and one atlas for the caddy labels.
export function cabinetAccents(T,scene) {
  const labels=[], contacts=[];
  function label(x,y,z,w,h,index) {labels.push({x,y,z,w,h,index});}
  function contact(x,y,z,w,d,opacity=.46) {contacts.push({x,y,z,w,d,opacity});}
  function finish() {
    const positions=[], uv=[], strength=[], indices=[];
    const vertex=(x,y,z,u,v,a)=>{positions.push(x,y,z);uv.push(u,v);strength.push(a)};
    for(const {x,y,z,w,d,opacity} of contacts) {
      const k=positions.length/3;
      for(const [dx,dz] of [[-1,1],[1,1],[1,-1],[-1,-1]]) vertex(x+dx*w,y,z+dz*d,(dx+1)/2,(1-dz)/2,opacity);
      indices.push(k,k+1,k+2,k,k+2,k+3);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setAttribute('strength',new T.Float32BufferAttribute(strength,1));g.setIndex(indices);
    const shadow=new T.ShaderMaterial({transparent:true,depthWrite:false,
      vertexShader:'attribute float strength; varying vec2 coord; varying float a;void main(){coord=uv;a=strength;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec2 coord;varying float a;void main(){vec2 q=2.*coord-1.;float f=max(0.,1.-dot(q,q));gl_FragColor=vec4(.09,.055,.035,a*f*f);}'});
    const mesh=new T.Mesh(g,shadow);mesh.name='Baked vessel contact shadows';mesh.renderOrder=1;scene.add(mesh);
    positions.length=uv.length=indices.length=0;
    for(const {x,y,z,w,h,index} of labels) {
      const k=positions.length/3, u=index%4/4, v=1-Math.floor(index/4)/2;
      positions.push(x-w,y-h,z,x+w,y-h,z,x+w,y+h,z,x-w,y+h,z);
      uv.push(u,v-.5,u+.25,v-.5,u+.25,v,u,v);
      indices.push(k,k+1,k+2,k,k+2,k+3);
    }
    const signs=new T.BufferGeometry();signs.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    signs.setAttribute('uv',new T.Float32BufferAttribute(uv,2));signs.setIndex(indices);
    const m=new T.MeshBasicMaterial({color:0xc3ae87}), signMesh=new T.Mesh(signs,m);signMesh.name='Tea merchant’s paper caddy labels';scene.add(signMesh);
    if(typeof document!=='undefined') new T.TextureLoader().load('./caddy-labels.webp',map=>{map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;m.map=map;m.color.setHex(0xeee4cf);m.needsUpdate=true;scene.dispatchEvent({type:'artready',asset:'labels'});});
  }
  return {contact,label,finish};
}
