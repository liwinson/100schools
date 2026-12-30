// Afternoon play on the sideline. Two gentle on-ground passes and one
// short lob. The exhibit ball still belongs to the public reading folio.
export const players=new Set(['mammothy','lionel','sunny']);
export function beat(t,at,duration){
 const u=Math.min(1,Math.max(0,(t-at)/duration));
 return Math.sin(u*Math.PI)**2;
}
// A visitor can interrupt a volley. Let the ball land, including the
// follow-through on the kick, before the players turn to the conversation.
export function advanceRally(clock,dt,listen){
 if(!listen)return (clock+dt)%11.7;
 if(clock>=.34&&clock<3.18)return Math.min(3.18,clock+dt);
 if(clock>=4.328&&clock<5.82)return Math.min(5.82,clock+dt);
 if(clock>=6.56&&clock<7.48)return Math.min(7.48,clock+dt);
 if(clock>=7.76&&clock<8.91)return Math.min(8.91,clock+dt);
 return clock;
}
function patchTex(T){
 const tile=document.createElement('canvas');tile.width=512;tile.height=256;
 const ctx=tile.getContext('2d'),d=ctx.createImageData(512,256);
 const tones=[[247,232,207],[190,49,49],[41,86,153]];
 for(let y=0;y<256;y++)for(let x=0;x<512;x++){
   const u=(x+.5)/512,v=(y+.5)/256;
   const a=u*2*Math.PI+Math.PI*1.56*v;
   const cs=Math.cos((v-.5)*Math.PI);
   const band=(a*6/Math.PI+Math.cos(2*Math.PI*v)*.316+72)%3;
   const color=tones[Math.floor(band)];
   const line=Math.min(band%1,1-band%1);
   const edge=(.86+.14*Math.min(1,line*9))*(1-.19*(line<.022));
   const top=1-.28*Math.abs(1-cs)*.48;
   for(let i=0;i<3;i++)d.data[(y*512+x)*4+i]=color[i]*edge*top;
   d.data[(y*512+x)*4+3]=255;
 }
 ctx.putImageData(d,0,0);
 const map=new T.CanvasTexture(tile);map.colorSpace=T.SRGBColorSpace;return map;
}
export function rally(T,scene,visitors,ground){
 const rows=new Map(visitors.map(v=>[v.row.id,v]));
 if(![...players].every(id=>rows.has(id)))return null;
 const sphere=new T.SphereGeometry(.124,20,16);
 const n=sphere.attributes.normal,paint=[];
 for(let i=0;i<n.count;i++){
  const s=.57+.38*Math.max(0,n.getY(i)*.84-n.getX(i)*.4+n.getZ(i)*.25);
  paint.push(s,s,s);
 }
 sphere.setAttribute('color',new T.Float32BufferAttribute(paint,3));
 const mesh=new T.Mesh(sphere,new T.MeshBasicMaterial({map:patchTex(T),toneMapped:false,vertexColors:true}));
 mesh.name='Afternoon Cup · practice ball';
 scene.add(mesh);
 function contact(id,s,f,y){
    const {x,z,heading:a}=rows.get(id);
    return [x+f*Math.sin(a)+s*Math.cos(a),z+f*Math.cos(a)-s*Math.sin(a),y];
 }
 // Contacts are player-local. All station headings share the roster's +Z convention.
 const trunk=contact('mammothy',-.071,.738,1.11),nearMum=contact('mammothy',-.085,1.015,.124),
       dad=contact('lionel',.211,.52,.124),duck=contact('sunny',.124,.286,.124);
 const strip=[
   [0,.84,trunk,trunk,0],
   [.84,1.295,trunk,nearMum,0],
   [1.295,1.58,nearMum,nearMum,.096],
   [1.58,3.18,nearMum,dad,.018],
   [3.18,4.71,dad,dad,0],
   [4.71,5.82,dad,duck,.128],
   [5.82,6.79,duck,duck,0],
   [6.79,7.48,duck,trunk,.635],
   [7.48,11.7,trunk,trunk,0]
 ];
 let clock=0;
 const tip=new T.Vector3();
 let t=0;
 function step(dt,freeze,reduce){
   if(!reduce)clock=advanceRally(clock,dt,freeze);
   t=reduce?.13:clock;
   return t;
 }
 function frame(viewer,reduce){
   const mother=rows.get('mammothy');
   const rig=mother.high?.root.visible?mother.high:mother.medium;
   if(!mother.anchor.visible||!rig){mesh.visible=false;return;}
   // Follow the articulated trunk, including gaze, for a clean catch and release.
   tip.set(-.071,1.106,.741).applyMatrix4(rig.points.get('trunk').palette);
   mother.anchor.localToWorld(tip);
   trunk[0]=tip.x;trunk[1]=tip.z;trunk[2]=tip.y-ground(tip.x,tip.z);
   const [a,b,q,r,h]=strip.find(s=>t>=s[0]&&t<s[1]);
   const f=(t-a)/(b-a);
   const ease=a===1.58||a===4.71?f*(1.71-.71*f):f;
   const x=q[0]+ease*(r[0]-q[0]),z=q[1]+ease*(r[1]-q[1]);
   const y=q[2]+(a===.84?f*f:f)*(r[2]-q[2])+h*4*f*(1-f);
   mesh.visible=Math.hypot(x-viewer.x,z-viewer.z)<30;
   const dist=Math.hypot(mesh.position.x-x,mesh.position.z-z);
   if(!reduce&&dist<.6){
     mesh.rotation.x+=(z-mesh.position.z)/.124;
     mesh.rotation.z-=(x-mesh.position.x)/.124;
   }
   mesh.position.set(x,ground(x,z)+y,z);
   return t;
 }
 return {mesh,frame,step};
}
