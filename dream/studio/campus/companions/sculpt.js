// Small, indexed sculpting surfaces. Each articulated part is a single indexed
// mesh even when it contains individual feathers, embroidered seams or whiskers.
const tau = Math.PI * 2;
const clamp = x => Math.max(0, Math.min(1, x));
export function pigment(T, a, b, mix) {
  return new T.Color(a).lerp(new T.Color(b), clamp(mix));
}
export function workshop(T, detail, material) {
  const root = new T.Group(), bones = {}, parts = new Map(), colors = new Map();
  function bone(name, parent=root, x=0, y=0, z=0) {
    const node = new T.Group(); node.position.set(x,y,z);
    parent.add(node); bones[name] = node; return node;
  }
  function sink(node) {
    if (!parts.has(node)) parts.set(node,{p:[],c:[],i:[]});
    return parts.get(node);
  }
  function vertex(dst, xyz, color) {
    let c=color;
    if(!c?.isColor) {
      if(!colors.has(color)) colors.set(color,new T.Color(color));
      c=colors.get(color);
    }
    dst.p.push(...xyz); dst.c.push(c.r,c.g,c.b);
    return dst.p.length/3-1;
  }
  // Watertight periodic parametric surface with one vertex per pole.
  function shell(node, rows, sides, evaluate, paint) {
    const dst=sink(node), rings=[];
    const levels=Math.max(4,Math.ceil(rows*detail)), count=Math.max(6,Math.ceil(sides*detail));
    for(let j=0;j<=levels;j++) {
      const row=[], t=j/levels, cap=j===0 || j===levels;
      for(let i=0;i<(cap?1:count);i++) {
        const a=tau*i/count, pt=evaluate(t,a);
        row.push(vertex(dst,pt,typeof paint==='function'?paint(pt,t,a):paint));
      }
      rings.push(row);
    }
    for(let j=0;j<levels;j++) for(let i=0;i<count;i++) {
      const k=(i+1)%count, a=rings[j], b=rings[j+1];
      if(a.length===1) dst.i.push(a[0],b[k],b[i]);
      else if(b.length===1) dst.i.push(a[i],a[k],b[0]);
      else dst.i.push(a[i],a[k],b[i],a[k],b[k],b[i]);
    }
  }
  function egg(node,at,r,paint,rot=[0,0,0],res=16) {
    const q=new T.Quaternion().setFromEuler(new T.Euler(...rot)), v=new T.Vector3();
    shell(node,res*.68,res,(t,a)=>{
      const lat=Math.PI*(t-.5), c=Math.cos(lat);
      v.set(r[0]*c*Math.sin(a),r[1]*Math.sin(lat),r[2]*c*Math.cos(a)).applyQuaternion(q);
      return [v.x+at[0],v.y+at[1],v.z+at[2]];
    },paint);
  }
  // Parallel-transported tapered elliptical sweeps, for anatomy as well as tools.
  // Each station carries x,y,z followed by width and thickness in local metres.
  function sweep(node, stations, paint, segments=14, steps=0, initial=[1,0,0]) {
    const curve=new T.CatmullRomCurve3(stations.map(s=>new T.Vector3(...s.slice(0,3))),false,'centripetal');
    const rows=Math.max(5,Math.ceil((steps||stations.length*2)*detail)), centers=[], axes=[];
    let last=new T.Vector3(...initial);
    for(let j=0;j<=rows;j++) {
      const u=j/rows,tangent=curve.getTangent(u).normalize();
      let x=last.clone().addScaledVector(tangent,-last.dot(tangent));
      if(x.lengthSq()<.001) {
        x.set(0,0,1); if(Math.abs(x.dot(tangent))>.95)x.set(0,1,0);
        x.addScaledVector(tangent,-x.dot(tangent));
      }
      x.normalize(); const z=x.clone().cross(tangent).normalize();
      last=x; axes.push([x,z]);centers.push(curve.getPoint(u));
    }
    shell(node,rows/detail,segments,(t,a)=>{
      const j=Math.min(rows,Math.round(t*rows)), f=t*(stations.length-1), i=Math.min(stations.length-2,Math.floor(f)), k=f-i;
      const s=stations[i],n=stations[i+1],cap=(j===0||j===rows)?0:1;
      const rx=(s[3]*(1-k)+n[3]*k)*cap,rz=((s[4]??s[3])*(1-k)+(n[4]??n[3])*k)*cap;
      const v=centers[j].clone().addScaledVector(axes[j][0],Math.sin(a)*rx).addScaledVector(axes[j][1],Math.cos(a)*rz);
      return [v.x,v.y,v.z];
    },paint);
  }
  function finish(){
    for(const [node,s] of parts) {
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(s.p,3));
      g.setAttribute('color',new T.Float32BufferAttribute(s.c,3));g.setIndex(s.i);g.computeVertexNormals();g.computeBoundingSphere();
      node.add(new T.Mesh(g,material));
    }
    return {root,bones};
  }
  return {root,bone,bones,egg,sweep,shell,finish,T,detail};
}
export function costumeMaterial(T) {
  // Campus shadows are baked into its scenery. The performers keep a stable
  // diffuse key in world space when they turn, with cool fill under the chin.
  const m = new T.MeshBasicMaterial({vertexColors:true,side:T.FrontSide});
  m.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 costumeNormal;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\ncostumeNormal=normalize(mat3(viewMatrix)*mat3(modelMatrix)*normal);');
    shader.fragmentShader='varying vec3 costumeNormal;\n'+shader.fragmentShader.replace('#include <color_fragment>',
      '#include <color_fragment>\nvec3 n=normalize(costumeNormal);vec3 key=normalize(mat3(viewMatrix)*vec3(-0.42,0.79,0.44));float sunlight=smoothstep(-0.61,0.89,dot(n,key));diffuseColor.rgb*=mix(vec3(0.45,0.53,0.60),vec3(1.17,1.10,0.99),sunlight);');
  };
  m.customProgramCacheKey=()=> 'school-costume-v1';return m;
}
