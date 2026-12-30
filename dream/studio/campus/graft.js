// Curved supports and finials. Each branch is tapered in several directions
// around a single spine, quite different in silhouette from a straight brace.
export function carving(T,k){
 const vec=v=>new T.Vector3(...v);
 function arch(points,radius,hue,sides=5){
   const g=[],v=[],n=new T.Vector3(),back=new T.Vector3(),across=new T.Vector3();
   const p=points.map(vec),last=p.length-1;
   for(let i=0;i<=last;i++){
     n.copy(p[Math.min(last,i+1)]).sub(p[Math.max(0,i-1)]).normalize();
     if(!i)back.set(0,0,1);
     if(Math.abs(n.dot(back))>.981)back.set(1,0,0);
     across.crossVectors(back,n).normalize();back.crossVectors(n,across).normalize();
     const r=radius[i]??radius.at(-1);
     for(let j=0;j<sides;j++){
       const a=j*2*Math.PI/sides;
       v.push(p[i].clone().addScaledVector(across,r*Math.cos(a)).addScaledVector(back,r*Math.sin(a)).toArray());
     }
     if(!i)continue;
     for(let j=0;j<sides;j++){
       const a=(i-1)*sides+j,b=(i-1)*sides+((j+1)%sides);
       g.push(...v[a],...v[b],...v[b+sides],...v[a],...v[b+sides],...v[a+sides]);
     }
   }
   const buf=new T.BufferGeometry();
   buf.setAttribute('position',new T.Float32BufferAttribute(g,3));buf.computeVertexNormals();
   const bore=Math.max(...radius);
   buf.userData.distanceTier=bore<.014?5:bore<.032?4:bore<.053?3:bore<.107?2:bore<.192?1:0;
   k.geo(buf,hue);
 }
 function bough(at,x,y,z,r){
    const u=.273*r,h=1.41*r;
    for(const side of [-1,1]){
      const p=(j,k,d=0)=>at(x+side*j*h,y+k*h,z+d*u);
      arch([p(.05,-1.13),p(.094,-.823,.07),p(.22,-.617,.21),p(.421,-.453,.18),p(.798,-.297,.08),p(.968,-.129)],
          [u*.42,u*.529,u*.435,u*.377,u*.203,u*.097],0x673422,6);
      arch([p(.057,-1.03,.423),p(.113,-.796,.516),p(.245,-.59,.58),p(.427,-.45,.543),p(.793,-.294,.31)],
          [u*.076,u*.098,u*.105,u*.091,u*.029],0xdca15a,4);
      arch([p(.179,-.696),p(.246,-.497),p(.443,-.294),p(.443,-.142)],
          [u*.248,u*.338,u*.258,u*.166],0x346c5f,5);
      arch([p(.424,-.45,.11),p(.554,-.40,.33),p(.66,-.468,.48),p(.739,-.455,.51),p(.749,-.38,.52),p(.69,-.376,.53)],
          [u*.096,u*.116,u*.136,u*.111,u*.071,u*.023],0xc68942,4);
    }
 }
 function endcap(at,x,y,z,d,r=1){
   const f=(u,v,t)=>at(x+d*u*r,y+v*r,z+t*r);
   arch([f(-.488,.01,0),f(-.175,.141,0),f(.06,.282,0),f(.16,.493,0),f(.11,.685,0)],
     [.083*r,.124*r,.108*r,.073*r,.006],0x385450,6);
   arch([f(-.494,.052,.078),f(-.168,.159,.102),f(.057,.299,.097),f(.175,.488,.067),f(.113,.696,0)],
     [.019*r,.029*r,.033*r,.023*r,.005],0xeeba60,5);
   arch([f(-.236,.111,0),f(-.259,.332,0),f(-.149,.481,0),f(-.195,.582,0)],
     [.046*r,.069*r,.046*r,.002],0xb67640);
 }
 return {arch,bough,endcap};
}
