import * as T from 'three';
export function createEaves(scene){
  const count=144,positions=new Float32Array(count*6);
  let seed=83317;const next=()=>{seed=(seed*1664525+1013904223)>>>0; return seed/4294967296;};
  const drops=Array.from({length:count},(_,i)=>({x:(i%2?1:-1)*(6.86+next()*2.7),z:-7+next()*14,y:next()*4,v:2.5+next()*1.5}));
  const geo=new T.BufferGeometry(), buffer=new T.BufferAttribute(positions,3);
  buffer.setUsage(T.DynamicDrawUsage);geo.setAttribute('position',buffer);
  const rain=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xb2d3dc,transparent:true,opacity:.20,depthWrite:false}));
  rain.name='Rain beyond the eaves';rain.frustumCulled=false;scene.add(rain);let previous=-1e3;
  return function(time,on){
    if(rain.visible!==on){rain.visible=on;previous=-1e3;if(!on)return true;}
    if(!on||time-previous<50)return false;
    previous=time;
    for(let i=0;i<count;i++){const p=drops[i],y=4-((p.y+time*.001*p.v)%4);
      positions.set([p.x+.03*y,y,p.z,p.x+.03*y+.006,y+.18,p.z+.01],i*6);}
    buffer.needsUpdate=true;return true;
  };
}
