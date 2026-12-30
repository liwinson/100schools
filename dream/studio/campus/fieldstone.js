// Decorative outcrops outside the Observatory's already modelled cut beds.
// Use the old centres, transforms and *inscribed* radii to keep the new
// contours inside the old convex stones, including on steep approaches.
export function fieldstone(T,geo,kind,x,y,z,w,h,d,color,yaw=0,lean=0){
  const {sin,cos,PI}=Math;
  const hill=kind==='hill',bank=kind==='bank';
  const phase=4.7*sin(9.72*x+13.43*z);
  const seam=.19+.102*sin(phase*1.71);
  // A tilted joint with a recessed lip on the large beds. The waterline
  // wears the same family of stone into a low, round-shouldered ledge.
  const rings=hill ? [[-.49,.755],[seam-.135,.932],[seam,.736],
                       [seam+.105,.912],[.724,.547]] :
              bank ? [[-.317,.715],[.264,.79],[.584,.543]] :
                     [[-.263,.754],[.413,.642]];
  // Original unit hull inradii are 0.93417 and 0.79465 respectively.
  const n=hill?8:6,limit=hill ? .933 : .793;
  const p=[0,-limit,0],idx=[];
  const dip=.12*sin(1.163*phase),slant=.116*cos(phase+.38);
  for(let j=0;j<rings.length;j++){
    const [t,r]=rings[j];
    for(let i=0;i<n;i++){
      const a=phase+2*PI*i/n+.117*sin(i*2.51+phase);
      // Align breaks across the joint and vary the rake of the exposed top.
      const cut=.953+.092*cos(3*a+phase)+.05*sin(i*1.17+j*.69);
      const u=cos(a)*r*cut+t*slant,v=sin(a)*r*cut+.062*t;
      const b=t+u*dip+v*slant+.038*sin(2*a-phase+.31*j);
      const m=Math.min(1,limit/Math.hypot(u,b,v));
      p.push(u*m,b*m,v*m);
      const k=1+j*n+i,next=1+j*n+(i+1)%n;
      if(!j)idx.push(0,k,next);
      else idx.push(k-n,k,next-n,next-n,k,next);
    }
  }
  const top=p.length/3;
  p.push(slant,limit-.037,-.077*sin(phase));
  for(let i=0;i<n;i++)idx.push(top-n+i,top,top-n+(i+1)%n);
  // Weight the normals in metres, before yaw/lean. Smooth the long sides
  // but retain a break in the light beneath the overhanging seam.
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setIndex(idx);
  g.scale(w,h,d);
  g.computeVertexNormals();
  const faces=g.toNonIndexed(),normal=faces.attributes.normal;
  faces.deleteAttribute('normal');
  faces.computeVertexNormals();
  const flat=faces.attributes.normal,v=new T.Vector3(),u=new T.Vector3();
  for(let i=0;i<flat.count;i++){
    v.fromBufferAttribute(flat,i);
    u.fromBufferAttribute(normal,i);
    // Bottom cap (3n) and two full bands (6n each) precede the lip.
    const ledge=hill&&i>=n*15&&i<n*21;
    v.lerp(u,ledge||v.dot(u)<0 ? .25 : .69).normalize();
    flat.setXYZ(i,v.x,v.y,v.z);
  }
  faces.userData.naturalRock=true;
  // Only the smallest fragments at the foot of large outcrops can recede.
  const long=Math.max(w,h,d),middle=w+h+d-long-Math.min(w,h,d);
  faces.userData.distanceTier=long<1.18&&middle<=.301?1:0;
  geo(faces,color,x,y,z,1,1,1,yaw,lean);
}
