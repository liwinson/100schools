// Small plantings use the courtyard's existing folded foliage sheets. A
// recessed shadow core gives depth between sprays, including from above.
// The local phase changes only this plant, never the seeded planting order.
export function understory(T,kit){
  const {sin,cos,PI}=Math;
  const phase=(x,z)=>6.28*sin(17.83*x+9.17*z);
  const {geo,spray}=kit;
  function surface(p,faces,tier){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setIndex(faces);
    g.computeVertexNormals();
    g.userData.distanceTier=tier;
    return g;
  }
  // Two offset shoulders with shared, smooth normals. Keep the footprint
  // smaller than the outer leaf tips so they define the visible silhouette.
  function crown(shift,tier){
    const p=[0,-1,0],faces=[];
    for(let j=0;j<2;j++)for(let i=0;i<6;i++){
      const a=(i+j*.38)*PI/3,r=.85+.084*sin(i*2.42+shift);
      p.push(r*cos(a)+j*.08,(j? .43:-.32)+.123*cos(a*2+shift),r*sin(a));
    }
    p.push(-.083,.94,.118);
    for(let i=0;i<6;i++){
      const a=i+1,b=1+(i+1)%6;
      faces.push(0,a,b,a,a+6,b,b,a+6,b+6,a+6,13,b+6);
    }
    return surface(p,faces,tier);
  }
  const shade=crown(.43,2),stone=crown(1.89,2);
  stone.userData.naturalRock=true;
  function edging(x,y,z,w,h,d,c){
    geo(stone,c,x,y,z,w,h,d,phase(x,z),.16*sin(x-z));
  }
  // Cells 4..9 are the existing peony, iris, daisy, tea, greens and fern.
  // The two rising fans meet a reclining one for looking down over a bed.
  function bush(x,y,z,r,h,tone,cell){
    const a=phase(x,z),t=sin(3.1*a),s=cos(.8*a);
    geo(shade,tone,x,y+h*.33,z,r*.69,h*.43,r*.62,a);
    for(let j=0;j<2;j++){
      const u=a+j*1.73;
      spray(x+.12*r*sin(u),y+.44*h,z+.12*r*cos(u),
        r*(1.81+.12*t),h*(1.023+.074*s),cell,u,-.27+.21*j,.175*sin(a+j),.91+.135*j);
    }
    spray(x-.08*r*cos(a),y+h*.616,z+.08*r*sin(a),
      1.62*r,1.42*r,cell,a+2.865,-1.174+.165*t,.156*s,1.085+.102*s);
  }
  // Five folded petals around a tucked heart, open to the sky or hanging
  // in a raceme. Both use the same ten triangles in the close detail tier.
  const rim=[0,-.23,0],petals=[];
  for(let j=0;j<10;j++){
    const a=PI*j/5,r=j%2 ? 1:.558;
    rim.push(r*cos(a),j%2 ? .54+.16*sin(j):.16,r*sin(a));
    petals.push(0,1+(j+1)%10,1+j);
  }
  const flower=surface(rim,petals,3);
  function bloom(x,y,z,r,color,pendant=false){
    const a=phase(x,z);
    geo(flower,color,x,y,z,r,.83*r,.94*r,a,(pendant?PI:0)+.39*sin(a));
  }
  // Tufts rooted through the damp, low moss instead of upright hedges.
  function moss(x,y,z,c){
    const a=phase(x,z);
    geo(shade,c,x,y,z,.31,.141,.269,a);
    spray(x,y+.05,z,.667,.551,6,a,-1.03,.2*sin(a),.793);
    spray(x,y+.09,z,.53,.362,9,a+1.305,-.555,.094,.908);
  }
  return {edging,bush,bloom,moss};
}
