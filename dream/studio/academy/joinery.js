// School construction kit. A single description produces the draw geometry,
// ray-tracing inputs, legal floor, tactile targets and accessible index.
// Local axes face the entrance (+z). Distances are in metres.
import * as T from 'three';
export const ink=0x382428,smoke=0x4b3430,walnut=0x784535,cedar=0x995639,
  amber=0xbc7444,oak=0xbe8b58,gold=0xeab357,bronze=0xbb873d,red=0x993524,tea=0x275351,
  jade=0x3c8273,lapis=0x26425d,rice=0xffebc4,cream=0xfff8df,clay=0xaf5434,rock=0xb3a289;
export const PI=Math.PI,TAU=2*Math.PI,half=PI*.5;
export const MAT={plain:0,wood:1,plaster:2,brass:3,lamp:4,stone:5,slate:6,floor:7,
 paper:8,jade:9,silk:10,indigo:11,lacquer:12,giltBook:13,cloth:14,shoji:15,
 print:16,garden:17,celadon:18,mirror:19,star:20,wool:21,night:22,poster:23,inlay:24};
const {wood,brass,plain}=MAT;
const tmp=new T.Matrix4(),quat=new T.Quaternion(),rot=new T.Euler(),origin=new T.Vector3(),
 scale=new T.Vector3(),v=new T.Vector3(),n=new T.Vector3(),nm=new T.Matrix3(),matrix=new T.Matrix4();
const tint=new T.Color();
const cube=new T.BoxGeometry(1,1,1);
const cache=new Map();
function geom(key,make){if(!cache.has(key))cache.set(key,make());return cache.get(key)}
function sizes(w,h,d,i){return i<2?[d,h]:i<4?[w,d]:[w,h]}
const ratio=(a,b)=>Math.max(1,Math.min(460,Math.round(Math.round(a*b*1e6)/1e6)));
// Deterministic shelf packing, same algorithm in the browser and offline.
// A guard pixel on each side avoids cross-island bleed with bilinear filtering.
function pack(charts,coords,scale){
 const width=2048;
 const list=charts.map(([start,end,a,b,density])=>({start,end,
  w:ratio(a,scale*density)+2,h:ratio(b,scale*density)+2})).sort((a,b)=>b.h-a.h||b.w-a.w);
 let x=0,y=0,line=0;
 for(const c of list){
   if(x+c.w>width){x=0;y+=line;line=0}
   c.x=x;c.y=y;line=Math.max(line,c.h);x+=c.w;
 }
 const height=Math.ceil((y+line)/8)*8;
 if(height>2048)return null;
 const tile=[];
 for(const {start,end,w,h,x,y} of list){
   for(let i=start;i<end;i++){
     coords[2*i]=(x+1+coords[2*i]*(w-2))/width;
     coords[2*i+1]=(y+1+coords[2*i+1]*(h-2))/height;
   }
   tile.push(x,y,w,h)
 }
 return {width,height,tile};
}
export function joinery(id,width,depth,height,density=32){
 let seed=Array.from(id).reduce((s,c)=>(s*37+c.charCodeAt(0))>>>0,5477);
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),pick=a=>a[Math.floor(rand()*a.length)];
 const world=new T.Matrix4(),points=[],normals=[],pigment=[],finish=[],coords=[],dims=[],tri=[],charts=[];
 const obstructions=[],seats=[],targets=[],labels=[],portals=[],lights=[],items=[],decor=[],plates=[];
 let paintArea=1;
 const place={id,width,depth,height,rand,pick,obstructions,seats,targets,labels,portals,lights,items,decor,plates, 
   sky:[.45,.59,.76],sun:[-.81,.55,-.25,1.55,1.10,.61],ambient:[.43,.35,.29],
   path:[0,depth/2-1.2,0],density};
 function here(x,y,z){return new T.Vector3(x,y,z).applyMatrix4(world).toArray()}
 const yaw=()=>Math.atan2(world.elements[8],world.elements[0]);
 function at(x,y,z,a,fn,rz=0,rx=0){
   const saved=world.clone();
   world.multiply(tmp.makeRotationFromEuler(rot.set(rx,a,rz,'YXZ')).setPosition(x,y,z));fn();
   world.copy(saved);
 }
 function weight(f,fn){const prev=paintArea;paintArea=f;fn();paintArea=prev}
 function put(g,x,y,z,w,h,d,c,m=wood,ay=0,az=0,ax=0,sz,custom){
   if(!isFinite(w+h+d+x+y+z+ay+az+ax)||w<=0||h<=0||d<=0)throw Error('Invalid shape in '+id+' '+[x,y,z,w,h,d].join());
   if(custom)matrix.multiplyMatrices(world,custom);
   else matrix.multiplyMatrices(world,tmp.compose(origin.set(x,y,z),quat.setFromEuler(rot.set(ax,ay,az,'YXZ')),scale.set(w,h,d)));
   nm.getNormalMatrix(matrix);tint.set(c);
   const {position:p,normal:nn,uv}=g.attributes,base=points.length/3;
   const u=(base*0.61803398875)%1,vv=(base*.27182818284)%1;
   for(let i=0;i<p.count;i++){
     const face=sz||sizes(w,h,d,Math.floor(i/4));
     v.fromBufferAttribute(p,i).applyMatrix4(matrix);
     n.fromBufferAttribute(nn,i).applyNormalMatrix(nm);
     points.push(v.x,v.y,v.z);normals.push(n.x,n.y,n.z);pigment.push(tint.r,tint.g,tint.b);
     const s=uv.getX(i),t=uv.getY(i);
     coords.push(s,t);finish.push(s,t,m);
     dims.push(face[0],face[1],u,vv);
     if(sz?i===0:i%4===0)charts.push([base+i,base+i+(sz?p.count:4),...face,paintArea]);
   }
   const idx=g.index;for(let i=0;i<(idx?idx.count:p.count);i++)tri.push(base+(idx?idx.getX(i):i));
 }
 const b=(x,y,z,w,h,d,c,m=wood,ay=0,az=0,ax=0)=>put(cube,x,y,z,w,h,d,c,m,ay,az,ax);
 function plane(x,y,z,w,h,c,m,ay=0,ax=0,az=0){
   put(geom('rect',()=>new T.PlaneGeometry(1,1)),x,y,z,w,h,1,c,m,ay,az,ax,[w,h]);
 }
 function orb(x,y,z,w,h,d,c,m=plain,steps=10,ay=0,az=0,ax=0){
   const g=geom('s'+steps,()=>new T.SphereGeometry(1,steps,Math.max(5,steps>>1)));
   put(g,x,y,z,w,h,d,c,m,ay,az,ax,[PI*(w+d),PI*h]);
 }
 function lathe(x,y,z,profile,c,m=wood,steps=12,ax=0,az=0,ay=0){
   const key=steps+':'+profile.join('/');
   const g=geom(key,()=>{
     const v=[];for(let i=0;i<profile.length;i+=2)v.push(new T.Vector2(profile[i],profile[i+1]));
     return new T.LatheGeometry(v,steps);
   });
   let u=0,h=0;
   for(let i=0;i<profile.length;i+=2){
     u=Math.max(u,profile[i]);
     if(i)h+=Math.hypot(profile[i]-profile[i-2],profile[i+1]-profile[i-1])
   }
   put(g,x,y,z,1,1,1,c,m,ay,az,ax,[TAU*u,h]);
 }
 function cyl(x,y,z,r,h,c,m=wood,steps=12,ax=0,az=0,ratio=1){
   const g=geom('c'+steps+':'+ratio,()=>new T.CylinderGeometry(ratio,1,1,steps,1,true));
   put(g,x,y,z,r,h,r,c,m,0,az,ax,[TAU*r,h]);
   const cap=geom('p'+steps,()=>new T.CircleGeometry(1,steps));
   at(x,y,z,0,()=>{
     put(cap,0,h*.5,0,r*ratio,r*ratio,1,c,m,0,0,-half,[r*2*ratio,r*2*ratio]);
     put(cap,0,-h*.5,0,r,r,1,c,m,0,0,half,[r*2,r*2]);
   },az,ax);
 }
 function ring(x,y,z,r,thick,c=gold,m=brass,ax=0,ay=0,arc=TAU,steps=28){
   const g=geom('r'+[r,thick,arc,steps].join('/'),()=>new T.TorusGeometry(r,thick,6,steps,arc));
   put(g,x,y,z,1,1,1,c,m,ay,0,ax,[r*arc,TAU*thick]);
 }
 function beam(a,d,w,c,m=wood,depth=w){
   const diff=new T.Vector3(d[0]-a[0],d[1]-a[1],d[2]-a[2]);
   const h=diff.length();if(h<.0001)return;
   const mx=new T.Matrix4().compose(origin.set((d[0]+a[0])/2,(d[1]+a[1])/2,(d[2]+a[2])/2),quat.setFromUnitVectors(n.set(0,1,0),diff.normalize()),scale.set(w,h,depth));
   put(cube,0,0,0,w,h,depth,c,m,0,0,0,null,mx)
 }
 function hit(x,y,z,w,h,d,tag,a=0){targets.push({pos:here(x,y,z),size:[w,h,d],yaw:yaw()+a,tag})}
 function block(x,z,w,d,h=1,cast=true){
    const [a,,u]=here(x,0,z),t=yaw(),cs=Math.abs(Math.cos(t)),sn=Math.abs(Math.sin(t));
    obstructions.push([a,u,w*cs+d*sn,d*cs+w*sn]);
    if(cast)hit(x,h*.5,z,w,h,d,{wall:true});
 }
 function seat(x,z,turn=0,eye=1.18,title='Take a seat',riseX=x,riseZ=z+.74,y=.44,w=.63,d=.61){
    const [a,,u]=here(x,0,z),[rx,,rz]=here(riseX,0,riseZ),sid=seats.length+1;
    seats.push({x:a,z:u,turn:(Math.round(yaw()*6/PI)+12+turn)%12,eye,title,rx,rz});
    hit(x,y*.5+.065,z,w,y+.15,d,{seat:sid});return sid;
 }
 function tag(x,y,z,w,h,text,small='',color='#173834',turn=0,action=null){
   labels.push({pos:here(x,y,z),w,h,text,small,color,yaw:yaw()+turn});
   if(action)hit(x,y,z,w,h,.051,action,turn);
 }
 function exhibit(x,y,z,w,h,d,key){
   hit(x,y,z,w,h,d,{folio:key});
   if(!items.includes(key))items.push(key);
 }
 function light(x,y,z,power,r=.24,rgb=[1,.59,.28]){
   lights.push([...here(x,y,z),...rgb.map(k=>k*power),r]);
 }
 function art(x,y,z,w,h,index,turn=0,ax=0){
   // Same artwork coordinates go through the light bake as other receivers.
   const before=dims.length;
   plane(x,y,z,w,h,0xffffff,MAT.print,turn,ax);
   for(let i=before;i<dims.length;i+=4)dims[i+2]=index;
 }
 function done(){
   let layout;
   while(!(layout=pack(charts,coords,place.density))){place.density*=.93;if(place.density<4)throw Error('Room exceeds lighting budget')}
   const geo=new T.BufferGeometry();
   for(const [key,arr,k] of [['position',points,3],['normal',normals,3],['color',pigment,3],['stamp',finish,3],['extent',dims,4],['bake',coords,2]])geo.setAttribute(key,new T.Float32BufferAttribute(arr,k));
   geo.setIndex(tri);geo.computeBoundingSphere();
   place.geometry=geo;place.atlas=layout;
   place.triangles=tri.length/3;
   // Detach the builder closures. Only typed arrays and navigation data survive.
   return Object.fromEntries(Object.entries(place).filter(([,v])=>typeof v!=='function'))
 }
 Object.assign(place,{b,at,weight,plane,orb,cyl,ring,beam,lathe,hit,block,seat,tag,light,art,exhibit,here,yaw,done});return place;
}
