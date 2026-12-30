// The virtual stage. Costumes stream independently of the campus geometry,
// its sun solver, the public shelf catalogue, and live conversation services.
import {asset} from '../../academy/files.js';
import {loadModels,dress} from './costume.js';
import {act} from './acting.js';
import {rally,players,beat} from './rally.js';
import {afternoon} from './daylight.js';
import {wardrobe} from './wardrobe.js';
import {siteLight} from './sundial.js';

function shadePool(T,scene,capacity){
 const g=new T.PlaneGeometry(2,2);g.rotateX(-Math.PI/2);
 const m=new T.ShaderMaterial({
   transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-1,
   vertexShader:`varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 v;void main(){
     float a=dot(v,v);
     gl_FragColor=vec4(.078,.034,.018,(.26*exp(-a*3.)+.31*exp(-a*12.))*(1.-smoothstep(.40,.98,a)));
     #include <colorspace_fragment>
   }`});
 const pool=new T.InstancedMesh(g,m,capacity),dummy=new T.Object3D();
 pool.frustumCulled=false;pool.renderOrder=-1;pool.name='Footfall';
 scene.add(pool);
 let count=0;
 return {
  begin(){count=0},
  oval(x,y,z,rx,rz){
    dummy.position.set(x,y+.0075,z);dummy.scale.set(rx,1,rz);dummy.updateMatrix();
    pool.setMatrixAt(count++,dummy.matrix);
  },
  end(){pool.count=count;pool.instanceMatrix.needsUpdate=true;}
 };
}
function bound(r,lo,hi){return Math.max(lo,Math.min(hi,r));}
function angle(a,b){return Math.atan2(Math.sin(b-a),Math.cos(b-a));}
const loaded=new Set();
function mark(){
  if(typeof document!=='undefined'&&document.body)document.body.dataset.residents=[...loaded].join(' ');
}
export function makeCompanions(T,scene,cast,hit,ground){
 const visitors=[],byId=new Map(),inside=!!cast[0]&&cast[0].space==='tea';
 // The house-only offline edition has an embedded proprietor's outfit.
 const getURL=v=>v.row.id==='old-null'?globalThis.DreamProprietor||asset(v.file):asset(v.file);
 const redraw=()=>scene.dispatchEvent({type:'artready',asset:'residents'});
 for(const [i,row] of cast.entries()){
    const {id,position:[x,z],heading}=row;
    const specs=wardrobe[id];
    if(!specs)throw Error('Unstaged resident '+id);
    // Sill, river stones and sloping turf rise slightly above the walk mesh.
    const y=ground(x,z)+(id==='isaac'?.405:id==='reed'?.027:id==='neris'?.005:0),h=specs.h;
    const anchor=new T.Group();
    anchor.position.set(x,y,z);anchor.rotation.y=heading??0;anchor.name='companion:'+id;
    scene.add(anchor);
    const w=bound(specs.w*.82,.45,.99), pick=inside?
         hit(x,y+1.32,z,.52,.52,.44,heading,{companion:id}):
         hit(x,y+h*.57,z,w,h*.89,Math.min(.67,w),heading,{companion:id});
    const v={row,x,z,y,heading:heading??0,pick,anchor,medium:null,high:null,file:specs.src,
              phase:i*1.729,focus:0,answer:0,topic:-1,gaze:0,r:bound(specs.w*.691,.24,.72),
              last:-1,lastNear:-1,stamp:-1e5,d2:Infinity,retry:0,nextTry:0,busy:false};
    visitors.push(v);byId.set(id,v);
 }
 const shadowsAtDusk=inside?null:afternoon(T,scene,visitors,redraw);
 const game=inside?null:rally(T,scene,visitors,ground),shadows=shadePool(T,scene,cast.length+1);
 let focus=null,last=null,timer=0,brewing=-30,busy=0;
 const incomplete=new Set();
 function attention(id){focus=byId.get(id)||null;if(focus){focus.stamp=timer;focus.topic=-1;}}
 function respond(id,topic){
    const v=byId.get(id);
    if(v&&v===focus){v.stamp=timer;v.topic=topic;redraw();}
 }
 function serve(){if(inside)brewing=timer;}
 function mount(v,info,hq){
    if(info.info.name!==v.row.id)throw Error('Mismatched costume');
    const target=hq?'high':'medium';
    if(v[target])return;
    const rig=dress(T,info,inside,siteLight[v.row.id],wardrobe[v.row.id].h);
    rig.root.visible=false;
    v.anchor.add(rig.root);v[target]=rig;v.last=-1;
    if(hq){loaded.add(v.row.id);mark();}
 }
 function outfit(v){
   busy++;v.busy=true;
   return loadModels(T,getURL(v)).then(models=>{
     if(models.length!==1)throw Error('Unexpected cast count');
     mount(v,models[0],true);
   }).catch(err=>{
      v.retry++;v.nextTry=performance.now()+Math.min(30000,2500*v.retry);
      console.warn('High detail unavailable for '+v.row.id+': '+err.message);
   }).finally(()=>{busy--;v.busy=false;redraw();});
 }
 // Independent walk-distance bundles allow a single failed fetch to degrade
 // only that group. The next approach still requests the full-detail sculpture.
 if(!inside){
   for(const pack of new Set(cast.map(p=>wardrobe[p.id].walk).filter(Boolean))){
     loadModels(T,asset(pack)).then(items=>{
       for(const info of items){
         const v=byId.get(info.info.name);
         if(v)mount(v,info,false);
       }
     }).catch(err=>{
       incomplete.add(pack);
       console.warn('Costume pack unavailable: '+err.message);
     }).finally(redraw);
   }
 }
 const queue=[];
 function frame(ms,eye,reduced=false,detail=1){
    if(!eye)return;
    const dt=last==null?0:bound((ms-last)*.001,0,.083);
    last=ms;
    if(!reduced)timer+=dt;
    const round=game?.step(dt,players.has(focus?.row.id),reduced)||0;
    const rate=reduced?1:1-Math.exp(-6.8*dt);
    const radius=inside?30:detail<.8?4.65:6.4;
    let count=0;
    queue.length=0;shadows.begin();
    for (const v of visitors){
       const {anchor,row,x,z}=v;
       const dx=eye.x-x,dz=eye.z-z;
       const r=v.d2=dx*dx+dz*dz;
       const live=(r<46*46||inside)&&(!inside||r>.28*.28);
       anchor.visible=live;
       // A finder ray may start at a candidate viewpoint, far from the current eye.
       // The ray itself already applies the distance limit in wireCompanionHits.
       if(v.pick)v.pick.userData.companionUnavailable=inside&&!live;
       if(v.high)count++;
       if(!live)continue;
       const near=v===focus||r<(radius+(v.high?.root.visible? .65:0))**2;
       if(near||(!v.medium&&r<93&&incomplete.has(wardrobe[row.id].walk))){
          v.lastNear=ms;
          if(!v.high&&!v.busy&&v.nextTry<=performance.now())queue.push(v);
       }
       const rig=near&&v.high||v.medium||v.high;
       if(!rig)continue;
       if(v.high)v.high.root.visible=rig===v.high;
       if(v.medium)v.medium.root.visible=rig===v.medium;
       if(r<23*23&&!inside)shadows.oval(x,v.y,z,Math.max(.38,v.r),Math.max(.31,.79*v.r));
       const target=v===focus?1:0;
       v.focus=reduced?target:v.focus+(target-v.focus)*rate;
       const face=Math.atan2(dx,dz), off=angle(v.heading,face);
       // The tail, bowl and source of the pour share the counter's fixed frame.
       const zoom=(inside||players.has(row.id))?0:1.;
       const aim=v.heading+off*v.focus*zoom;
       anchor.rotation.y+=angle(anchor.rotation.y,aim)*rate;
       v.gaze=angle(anchor.rotation.y,face);
       v.answer=v===focus?beat(timer,v.stamp,v.row.id==='isaac'&&v.topic===0?1.85:.925):0;
       if(reduced||v.last<0||ms-v.last>(near?0:r<16*16?74:r<26*26?195:643)){
         act(rig,v,timer,round,reduced,beat(timer,brewing,2.34));v.last=ms;
       }
    }
    queue.sort((a,b)=>a===focus?-1:b===focus?1:a.d2-b.d2);
    for(const v of queue){if(busy>=3)break;outfit(v);}
    if(count>9&&!inside){
      const release=visitors.filter(v=>v.high&&v.medium&&v!==focus&&(!v.high.root.visible||!v.anchor.visible));
      release.sort((a,b)=>a.lastNear-b.lastNear);
      for(const v of release){
         if(count<=9)break;
         v.anchor.remove(v.high.root);v.high.dispose();v.high=null;loaded.delete(v.row.id);count--;
      }
      mark();
    }
    game?.frame(eye,reduced);
    if(game?.mesh.visible){
      const p=game.mesh.position;
      shadows.oval(p.x,ground(p.x,p.z),p.z,.185,.14);
    }
    shadows.end();shadowsAtDusk?.();
 }
 return {roster:cast,update:frame,attention,serve,respond};
}
