
/* Bring one local wheel recipe to the old table, with the saucer footprint and
 * the original return point intact. We never parse third-party mesh or shader
 * data. Both upload choices yield the same small, validated list of parameters. */
import {T,$,data,closed} from './common.mjs'
import {teaLight} from './craft.mjs'
import {readMark} from './postmark.mjs'
import {recover} from './turn.mjs'
import {asCup,cupSample,full} from './guest.mjs'

function teacup(m,map){
  const g=new T.BufferGeometry()
  for(const k of ['position','normal','uv'])g.setAttribute(k,new T.BufferAttribute(m[k],k==='uv'?2:3))
  g.setIndex(new T.BufferAttribute(m.index,1))
  const body=new T.Mesh(g,new T.MeshStandardMaterial({roughness:m.pal.rough,metalness:0,map}))
  body.material.color.fromArray(m.pal.base)
  body.castShadow=body.receiveShadow=true
  body.name='Guest cup'
  const N=m.segments,count=2*N
  const surface=new T.BufferGeometry(),v=new T.BufferAttribute(new Float32Array((count+1)*3),3)
  v.setUsage(T.DynamicDrawUsage)
  const normal=new T.BufferAttribute(new Float32Array((count+1)*3),3),faces=[]
  for(let j=0;j<=count;j++){
    normal.setXYZ(j,0,1,0)
    if(j<count)faces.push(0,1+j,1+(j+1)%count)
  }
  surface.setAttribute('position',v);surface.setAttribute('normal',normal)
  surface.setIndex(faces)
  const brew=new T.Mesh(surface,new T.MeshPhysicalMaterial({color:0x692808,roughness:.213,clearcoat:.14,
    emissive:0x3e1c02,envMapIntensity:.085,side:T.DoubleSide}))
  const finish=teaLight(surface,brew.material)
  brew.material.dispose();brew.material=finish.m
  brew.name='Guest tea';brew.frustumCulled=false;brew.receiveShadow=true
  // Connect each vertical ring edge and each diagonal that the current plane cuts.
  // This keeps the surface inside even a strongly fluted cup as the level falls.
  const ranks=new Int32Array(m.rows.length*N).fill(-1)
  for(let i=0;i<m.weld.length;i++)ranks[m.weld[i]]=i
  let previous=-1
  function level(f){
    const mm=full(m,f),y=mm*.001
    if(f===previous)return y+.012
    previous=f
    let i=m.inside
    while(m.rows[i+1].y>mm)i++
    const t=(m.rows[i].y-mm)/(m.rows[i].y-m.rows[i+1].y)
    const P=m.position
    v.setXYZ(0,0,y,0)
    for(let k=0;k<count;k++){
      const a=ranks[i*N+(Math.ceil(k/2)%N)]*3
      const b=ranks[(i+1)*N+Math.floor(k/2)]*3
      const x=P[a]+(P[b]-P[a])*t,z=P[a+2]+(P[b+2]-P[a+2])*t
      v.setXYZ(k+1,x*1.0012,y,z*1.0012)
    }
    finish.remap()
    v.needsUpdate=true
    return y+.012
  }
  level(1)
  return {pieces:[body,brew],m,level,dispose(){for(const a of [body,brew]){a.geometry.dispose();a.material.dispose()}map.dispose()}}
}

export function setting(view,node,entries,span,tea,done){
  const original={art:entries.Reeds,span:span.Reeds,pieces:[...node.children],slot:$('slotReeds').innerHTML}
  let current=null,generation=0
  function draw(m,art){
    entries.Reeds=art
    if(m){
      const base=node.clone()
      base.position.set(0,0,0);base.rotation.set(0,0,0)
      span.Reeds=closed(base)
      $('slotReeds').innerHTML='<svg class="myMark"><use href="#cup"/></svg><span>My cup</span>'
    }else{
      span.Reeds=original.span
      $('slotReeds').innerHTML=original.slot
    }
    $('slotReeds').setAttribute('aria-label',art.type+', '+art.name.replace('|',' '))
    $('bring').setAttribute('aria-pressed',String(!!m))
    $('removeCup').hidden=!m
    $('sitting').textContent=m?'On the saucer now · '+m.r.paint+' on '+m.r.glaze.toLowerCase()+', '+m.r.height+' mm tall.':'The original cup is on the saucer.'
    $('guestError').textContent=''
  }
  function swap(next){
    const old=current
    current=next
    node.clear()
    node.add(...(next?next.pieces:original.pieces))
    tea.use(next)
    if(next){
      const m=next.m
      draw(m,{nav:'My cup',name:'Your own|cup',type:m.r.paint+' on '+m.r.glaze.toLowerCase(),size:m.r.height+' mm tall',
        line:'“I kept you a saucer,” says Old Null. He turns the cup to see who made it.',action:'Take a sip'})
    }else draw(null,original.art)
    if(old)old.dispose()
  }
  async function accept(src,code){
    const ticket=++generation
    $('guestError').textContent=''
    try{
      if(src&&src.size>4194304)throw Error('Use a wheel postcard up to 4 MB or a model smaller than 1 MB.')
      const m=asCup(code!==undefined?readMark(code):src?recover(new Uint8Array(await src.arrayBuffer())):cupSample())
      const texture=await new T.TextureLoader().loadAsync('data:image/jpeg;base64,'+data.paper[m.r.paint])
      if(ticket!==generation){texture.dispose();return}
      texture.flipY=false;texture.colorSpace=T.SRGBColorSpace
      texture.anisotropy=Math.min(view.renderer.capabilities.getMaxAnisotropy(),8)
      texture.wrapS=texture.wrapT=T.ClampToEdgeWrapping;texture.needsUpdate=true
      swap(teacup(m,texture));$('bringDialog').close();done()
    }catch(e){if(ticket===generation)$('guestError').textContent=e.message||'Could not read the recipe.'}
  }
  $('bring').hidden=false
  $('codeCup').onsubmit=e=>{e.preventDefault();accept(null,$('teaMark').value)}
  $('chooseCup').onclick=()=>$('cupFile').click()
  $('cupFile').onchange=e=>{const f=e.target.files?.[0];e.target.value='';if(f)accept(f)}
  $('bringDialog').addEventListener('close',()=>{generation++;$('guestError').textContent=''})
  $('tryCup').onclick=()=>accept()
  $('removeCup').onclick=()=>{generation++;swap(null);$('bringDialog').close();done()}
  return {recipe:()=>current?.m.r||null,seat:raw=>accept(new Blob([JSON.stringify(raw)])),clear(){generation++;if(current)swap(null);$('bring').hidden=true}}
}
