export function buildGardenLantern({box,oval,cyl,stick}) {
  function bank(cx,cz,size,facing) {
    const pos=(x,y,z)=>[cx+x*size,-.365+y*size,cz+z*size];
    const block=(x,y,z,w,h,d,c)=>box(...pos(x,y,z),w*size,h*size,d*size,c);
    const lens=(x,y,z,w,h,d,c,ay=0,az=0)=>oval(...pos(x,y,z),w*size*.5,h*size*.5,d*size*.5,c,0,ay,az);
    const drum=(x,y,z,r,h,c,t,k)=>cyl(...pos(x,y,z),r*size,h*size,c,t,0,0,k);
    const bar=(a,b,w,c,d=w)=>stick(pos(...a),pos(...b),w*size,c,d*size);
    lens(-.05,.025,0,1.48,.30,.93,0x626f64,.22);
    lens(.38*facing,.025,.33,.76,.22,.48,0x8b9482,-.37);
    lens(-.42*facing,.081,-.19,.65,.22,.41,0x788765,.51);
    drum(0,.20,0,.39,.19,0x8b9482,.84,8);
    drum(0,.33,0,.27,.09,0x626f64,.76,8);
    drum(0,.64,0,.19,.56,0x8b9482,.85,8);
    drum(0,.99,0,.21,.16,0x8b9482,1.48,8);
    block(0,1.115,0,.61,.09,.61,0x626f64);
    block(0,1.17,0,.55,.055,.55,0x8b9482);
    block(0,1.45,0,.44,.50,.44,0xe8bd78);
    for(const sx of [-1,1]) for(const sz of [-1,1]) block(sx*.235,1.45,sz*.235,.056,.54,.056,0x64503c);
    block(0,1.70,0,.56,.085,.56,0x64503c);
    block(0,1.25,0,.53,.035,.53,0x64503c);
    const face=facing*.226, fret=[[face,1.31,0],[face,1.46,-.125],[face,1.61,0],[face,1.46,.125]];
    for(let i=0;i<4;i++) bar(fret[i],fret[(i+1)%4],.019,0x64503c);
    drum(0,1.77,0,.48,.085,0x353f3c,.91,8);
    drum(0,1.91,0,.445,.21,0x445751,.24,8);
    for(const sx of [-1,1]) for(const sz of [-1,1]) {
      const knee=[sx*.285,1.815,sz*.285], tip=[sx*.405,1.91,sz*.405];
      bar([sx*.07,2.017,sz*.07],knee,.036,0x596e63);bar(knee,tip,.043,0x445751);
      bar(tip,[sx*.436,1.971,sz*.436],.034,0x353f3c);
    }
    drum(0,2.04,0,.10,.07,0x353f3c,.71,8);
    lens(0,2.115,0,.115,.14,.115,0x97704a);
    for(const [x,z,h,lean] of [[-.40,.29,.70,-.14],[-.52,.34,.57,.06],[-.59,.20,.84,-.10],[-.37,.42,.51,.12]]) {
      const X=x*facing, dx=lean*facing;
      bar([X,.01,z],[X+dx,h,z+.045],.016,0x687f59);
      lens(X+dx,h+.045,z+.045,.050,.155,.050,0x72543a,0,-dx*.55);
      bar([X,.02,z],[X-dx-.052*facing,h*.53,z+.095],.036,0x8e996a,.017);
    }
    for(const [x,z,w,a] of [[.53,-.37,.27,.55],[.77,-.22,.20,-.32],[.88,-.52,.28,.83],[.54,-.66,.17,-.72]]) lens(x*facing,.022,z,w,.027,w*.8,0x679074,a);
    lens(.77*facing,.066,-.22,.087,.084,.075,0xcda79c,.24);
  }
  bank(-8.7,0,1,1);bank(9,3,.77,-1);
}
