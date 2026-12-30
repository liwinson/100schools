import { riverMoonInlay } from './river-moon.js'
import { buildRainPavilion, pavilionPalette } from './rain-pavilion.js'
import {cabinetAccents} from './cabinet-accents.js'
import {hangLacquer} from './lacquer.js'
import {buildGardenLantern} from './garden-lantern.js'
import {buildTeaBoat} from './tea-boat.js'
import {buildGarden} from './garden.js'
import {diningMaterials} from './surfaces.js'
import {makeTeaware} from './teaware.js'
import {placeAtlas} from './reading-atlas.js'
import {hall, tableZ, cushionRows, nookX, nookZ, smallTables} from './layout.js'
// Metres, +Z out to the patio. Only Blood decides whether a target is legal.
// Static modelling primitives go into indexed batches with baked vertex light.
// The renderer has no shadow-map, postprocessing, font or network dependency.
export function buildRoom(T, scene, {movableService=false,pondGallery=true}={}) {
  const targets = [], pi = Math.PI
  let seed = 1929
  const rand = () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const pick = a => a[Math.floor(rand()*a.length)]
  const timber=0x705445, beam=0x614438, edge=0x3c2f2a, red=0x865343
  const panel=0x87634b, honey=0xb38c66, brass=0xc19761, gold=0xe7c895
  const rice=0xf6d898, jade=0x307674, blue=0x315474, clay=0xc55231
  const blues=[0x2d5862,0x32465e,0x63877d], paper=0xe4d9be
  const V = (x,y,z) => new T.Vector3(x,y,z)
  const cube = new T.BoxGeometry(), ball = new T.SphereGeometry(1,12,8)
  const oct = new T.OctahedronGeometry(1), pebble = new T.SphereGeometry(1,8,5)
  const pipes=new Map(), rings=new Map()
  const batch = () => ({v:[], c:[], i:[], normals:[], craft:[]})
  const frame=batch(), detail=batch(), exterior=batch()
  let group=frame
  const dress = diningMaterials(T,scene)
  const lit = dress(new T.MeshBasicMaterial({vertexColors:true, toneMapped:false}))
  const gardenColor = new T.MeshBasicMaterial({vertexColors:true, toneMapped:false})
  const woods = new Set([timber,beam,panel,edge,honey,red,pavilionPalette.walnut,pavilionPalette.smoked])
  const bamboo = new Set([0xaf894f,0xbe985c,0xb89155,0xc09a63,0xb18b53,0x68432e,0xb99360,0x735139]);
  const textiles = new Set([...blues,0xb6ae88,0xd3c9a6,0xc8ba91,blue,0x1f4050,0x394755,0xd59c57,0x643738])
  const metals = new Set([brass,gold,pavilionPalette.bronze,pavilionPalette.brass,pavilionPalette.gold]);
  const stone = new Set([...pavilionPalette.gray,pavilionPalette.plaster]);
  for(const silk of [pavilionPalette.silk,0x99a8a2])textiles.add(silk);
  let upholstery = 0
  function add(g, material, name, tag={}) {
    const mesh = new T.Mesh(g,material)
    mesh.name = name
    Object.assign(mesh.userData,tag)
    scene.add(mesh)
    targets.push(mesh)
    return mesh
  }
  function flush(b,name,tag) {
    const g = new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(b.v,3))
    g.setAttribute('color',new T.Float32BufferAttribute(b.c,3))
    g.setIndex(b.i)
    if(b===exterior) return add(g,gardenColor,name,tag)
    g.setAttribute('normal',new T.Float32BufferAttribute(b.normals,3))
    g.setAttribute('craft',new T.Float32BufferAttribute(b.craft,3))
    return add(g,lit,name,tag)
  }
  const sun = V(-.72,.86,.44).normalize()
  const p=V(), n=V(), q=new T.Quaternion(), M=new T.Matrix4(), N=new T.Matrix3()
  const tint=new T.Color(), ang=new T.Euler()
  function put(geo,x,y,z,w,h,d,c,ax=0,ay=0,az=0,light=1) {
    if (ax?.isQuaternion) q.copy(ax)
    else q.setFromEuler(ang.set(ax,ay,az))
    M.compose(p.set(x,y,z),q,n.set(w,h,d))
    N.getNormalMatrix(M)
    const {position,normal}=geo.attributes, offset=group.v.length/3
    tint.setHex(c)
    const wood=woods.has(c)||(geo===cube&&bamboo.has(c))
    const mineral=stone.has(c), metal=metals.has(c)
    const cloth=textiles.has(c) || (c===paper && geo===cube)
    const phase=x*.73+y*.41+z*.29
    const lantern=c===0xffb447
    for (let j=0;j<position.count;j++) {
      p.fromBufferAttribute(position,j).applyMatrix4(M)
      n.fromBufferAttribute(normal,j).applyMatrix3(N).normalize()
      group.v.push(p.x,p.y,p.z)
      if(group!==exterior) {
        group.normals.push(n.x,n.y,n.z)
        const lx=position.getX(j), ly=position.getY(j), lz=position.getZ(j)
        let kind=0, u=0, v=0
        if(upholstery) {
          kind=upholstery
          u=.5+.489*lx
          v=.5+.489*lz
        } else if(wood || cloth || lantern || mineral || metal) {
          // Follow the longest edge on each face so the grain follows the timber.
          const nx=Math.abs(normal.getX(j)),ny=Math.abs(normal.getY(j)),nz=Math.abs(normal.getZ(j))
          let [along,across,length,width]=ny>=nx && ny>=nz ? [lx,lz,w,d]
            : nx>=nz ? [lz,ly,d,h] : [lx,ly,w,h]
          if(length<width) [along,across,length,width]=[across,along,width,length]
          kind=wood ? (width>.7 && geo===cube ? 2:1) : lantern ? 6 : metal ? 7 : mineral ? 8 : 3
          u=along*length/(wood?1.75:mineral?1.12:metal?.45:.32)+phase
          v=across*width/(wood?.52:mineral?.88:metal?.45:.32)+phase*.367
        }
        group.craft.push(u,v,kind)
      }
      // Ambient warmth from the lanterns, daylight from the pond and patio.
      const side=.72+.22*n.y+.12*n.z
      const key=Math.max(0,sun.dot(n))*.40
      const shade=p.y<.4 ? .70+Math.max(0,p.y)*.75 : 1
      const a=light*(side+key)*shade
      const warm=light*(.53+.38*n.z+.10*n.y)
      if (group===exterior) {
        const f=1+Math.min(0,n.y)*.21
        group.c.push(tint.r*f,tint.g*f,tint.b*f)
      } else {
        group.c.push(tint.r*(a+.22*warm),tint.g*(a+.045*warm),tint.b*(a*.88+.065*key))
      }
    }
    if (geo.index) for (const i of geo.index.array) group.i.push(i+offset)
    else for (let i=0;i<position.count;i++) group.i.push(i+offset)
  }
  const box=(...v)=>put(cube,...v), oval=(...v)=>put(ball,...v)
  function cyl(x,y,z,r,h,c,ratio=1,ax=0,az=0,k=12,f=1) {
    const key=k+':'+ratio
    if (!pipes.has(key)) pipes.set(key,new T.CylinderGeometry(ratio,1,1,k))
    put(pipes.get(key),x,y,z,r,h,r,c,ax,0,az,f)
  }
  function ring(x,y,z,r,c,sz=.035,ax=pi/2,az=0) {
    if (!rings.has(sz)) rings.set(sz,new T.TorusGeometry(1,sz,4,24))
    put(rings.get(sz),x,y,z,r,r,r,c,ax,0,az)
  }
  function stick(a,b,width,c,depth=width) {
    const u=V(...a), v=V(...b), mid=u.clone().lerp(v,.5), len=u.distanceTo(v)
    const rot=new T.Quaternion().setFromUnitVectors(V(0,1,0),v.sub(u).normalize())
    put(cube,mid.x,mid.y,mid.z,width,len,depth,c,rot)
  }
  const pavilion=buildRainPavilion(T,{box,cyl,stick,put});
  // Indoor slate consumes a neutral contact map; the exposed deck keeps its board color.
  // Soft contacts are painted once in plan, independent of headset pose.
  const shadows=[]
  function shadow(x,z,w,d,amount=.52,blur=.19) { shadows.push([x,z,w/2,d/2,amount,blur]) }
  function floor() {
    const span=2*hall.halfWidth, length=hall.deckEnd-hall.back
    const w=Math.round(span*64),h=length*64, data=new Uint8Array(w*h*4)
    const smooth=t=>Math.max(0,Math.min(1,t))
    const grain=Array.from({length:2048},()=>rand())
    for(let j=0;j<h;j++) {
      const z=hall.deckEnd-(j+.5)/64
      const contacts=shadows.filter(s=>Math.abs(z-s[1])<s[3]+s[5])
      for(let i=0;i<w;i++) {
        const x=(i+.5)*span/w-hall.halfWidth, outdoors=z>hall.door
        const row=outdoors?Math.floor((z-hall.door)*4):Math.floor((x+hall.halfWidth)*4)
        const along=outdoors?x+hall.halfWidth:z-hall.back
        const across=outdoors?j:i
        const board=Math.floor((along+row*1.321)/3.58)
        const seam=(across%16===0?.65:across%16===1?1.08:1)*((along+row*1.321)%3.58<.019?.70:1)
        const k=across+18*Math.sin(along*1.33+row)*.09
        const streak=grain[Math.floor(k*3+128)%2048]
        let value=outdoors?seam*(.87+.12*grain[(row*17+board)%2048]+streak*.088+(rand()-.5)*.05):1
        const lateral=x+hall.halfWidth, gap=(z-.35*x+12)%2.4
        const daylight=outdoors?.29:.42*smooth(1-lateral/9)*smooth((z+3.5)/1.4)*smooth((hall.door-.20-z)/.4)*smooth((Math.abs(gap-1.2)-.13)*7)
        value*=outdoors?.86+daylight:.97
        for(const [cx,cz,rx,rz,opacity,r] of contacts){
          const dx=Math.max(0,Math.abs(x-cx)-rx), dz=Math.max(0,Math.abs(z-cz)-rz)
          if(dx<r) value*=1-opacity*smooth(1-(dx*dx+dz*dz)/(r*r))**2
        }
        const o=(j*w+i)*4
        data[o]=Math.min(255,value*(outdoors?161:252))
        data[o+1]=Math.min(255,outdoors?value*108+daylight*21:value*252)
        data[o+2]=Math.min(255,outdoors?value*81+daylight*9:value*252)
        data[o+3]=255
      }
    }
    const map=new T.DataTexture(data,w,h)
    map.colorSpace=T.SRGBColorSpace
    map.generateMipmaps=true
    map.minFilter=T.LinearMipMapLinearFilter
    map.magFilter=T.LinearFilter
    map.anisotropy=4
    map.needsUpdate=true
    const mat=dress(new T.MeshBasicMaterial({map,toneMapped:false}))
    for (const [z0,z1,width,name] of [[hall.back,hall.door,span,'Flagstone hall floor'],[hall.door,hall.deckEnd,9.6,'Patio deck']]) {
      const g=new T.PlaneGeometry(width,z1-z0).rotateX(-pi/2).translate(0,0,(z1+z0)/2)
      const {uv,position}=g.attributes
      const craft=[]
      for(let k=0;k<position.count;k++) {
        const x=position.getX(k), z=position.getZ(k)
        uv.setXY(k,(x+hall.halfWidth)/span,(hall.deckEnd-z)/length)
        craft.push(z*.65,x*1.8,z0===hall.back?10:9)
      }
      g.setAttribute('craft',new T.Float32BufferAttribute(craft,3))
      add(g,mat,name,{floor:true})
    }
  }

  buildGarden(T,scene,add,exterior)
  group=exterior;buildGardenLantern({box,oval,cyl,stick});group=frame

  // Five equal window bays on each side. Window light in surfaces.js uses the same spacing.
  const sides=[-1,1]
  const {halfWidth,door,back,deckEnd}=hall
  const center=(back+door)/2, length=door-back, bay=length/5
  const doorHalf=2, wing=(halfWidth+doorHalf)/2, wingWidth=halfWidth-doorHalf
  // The joined campus opens two east bays. Its isolated one-room download
  // retains its original full cabinet. Both preserve the light-map topology.
  box(pondGallery?-1.4:0,1.73,back-.075,pondGallery?10.6:13.4,3.46,.17,pavilionPalette.plaster)
  box(0,4.63,center,.25,.28,length+1.65,edge)
  for(const s of sides) {
    box(s*3.66,3.99,center,7.59,.14,length+1.66,timber,0,0,-s*.195)
    for(let i=1;i<=6;i++) box(s*i*1.1,4.56-i*.216,center,.115,.16,length+1.32,beam)
    box(s*6.96,3.2,center,.23,.27,length+1.6,edge)
    box(s*6.62,.31,center,.15,.62,length+.1,timber)
    box(s*6.62,2.99,center,.15,1.105,length+.1,pavilionPalette.plaster)
    for(const y of [.08,.55,2.5,2.89,3.16]) box(s*6.56,y,center,.235,.095,length+.1,beam)
    for(let i=0;i<5;i++) {
      const z=back+(i+.5)*bay
      for(let m=-3;m<=3;m++) box(s*halfWidth,1.5,z+m*bay/8,.048,1.92,.042,timber)
      for(const y of [.82,2.12,2.34]) box(s*6.594,y,z,.052,.046,bay,timber)
      for(let m=-2;m<=2;m++) box(s*6.55,2.23,z+m*bay/8,.036,.174,.174,red,pi/4)
    }
    box(s*wing,1.68,door,wingWidth+.05,3.39,.14,pavilionPalette.plaster)
    for(const y of [.12,.52,2.3,2.55,3.04]) box(s*wing,y,door,wingWidth+.04,.147,.24,timber)
    for(let i=0;i<7;i++) box(s*(2.46+i*.59),1.41,door,.06,2.05,.175,panel)
    box(s*doorHalf,1.62,door,.21,3.24,.3,red)
    for(const y of [.16,2.69,2.84]) box(s*doorHalf,y,door,.24,.058,.34,brass)
    box(s*2.03,2.75,door+.04,.48,.115,.41,beam)
    box(s*2.03,2.88,door+.04,.70,.12,.44,timber)
    shadow(s*wing,door,wingWidth,.12,.68,.4)
    box(s*4.76,.49,door+1.78,.08,.09,3.51,timber)
    for(const z of [door+.22,door+1.75,deckEnd-.08]) box(s*4.76,.27,z,.12,.61,.12,beam)
    box(s*6.56,1.75,center,.16,.055,length,timber)
    shadow(s*6.58,center,.04,length,.52,.64)
  }
  const rail=deckEnd-.073
  for(let j=-4;j<=4;j++){
    const x=j*1.19
    box(x,.287,rail,.129,.574,.129,red)
    box(x,.58,rail,.175,.056,.18,beam)
    box(x,.617,rail,.105,.023,.105,brass)
    if(j<4) {
      for(const y of [.15,.49]) box(x+.595,y,rail,1.2,.074,.091,timber)
      box(x+.595,.315,rail,.213,.213,.044,panel,0,0,pi/4)
      box(x+.595,.315,rail-.032,.116,.116,.023,brass,0,0,pi/4)
    }
  }
  for(let i=0;i<=5;i++){
    const z=back+i*bay
    pavilion.roofBay(z)
    for(const s of sides){
      box(s*6.53,1.56,z,.207,3.21,.234,red)
      box(s*6.50,2.94,z,.67,.16,.36,panel)
      box(s*6.50,2.78,z,.48,.16,.29,timber)
      // Recurring stepped, interlocking bracket arms below each crossbeam.
      for(const end of [-1,1]) {
        const xx=s*6.28;
        box(xx,2.855,z+end*.13,.47,.085,.12,beam);
        box(s*6.12,2.921,z+end*.20,.36,.078,.10,honey);
        stick([s*6.31,2.72,z+end*.065],[s*5.91,2.965,z+end*.065],.080,panel,.075);
        cyl(s*6.19,2.88,z+end*.202,.026,.015,brass,1,pi/2,0,10);
      }
      box(s*6.51,.16,z,.25,.34,.27,edge)
      box(s*6.55,.35,z,.235,.05,.25,brass)
    }
  }
  pavilion.vaultAndSilk(back,door,bay)
  for(const z of [back-.03,door+.03]) {
    for(let i=0;i<12;i++) box(0,3.256+i*.109,z,13.1-i*1.13,.115,.114,i%2?timber:beam)
  }
  const service=makeTeaware(T,add)
  const accents=cabinetAccents(T,scene);
  function cup(x,y,z,c,r=.058) {service.cup(x,y,z,c,r);accents.contact(x+.008,y+.001,z+.006,r*1.85,r*1.75,.60);}
  function pot(x,y,z,c) {service.pot(x,y,z,c);accents.contact(x+.014,y+.001,z+.009,.215,.184,.63);}

  // The cabinet is shallow enough to leave room for someone behind the counter.
  const wares = [jade,0x528981,0x476169,0xe8c18d,0x9c5132,0x49303e,0x985337,0x76948b]
  box(pondGallery?-1.03:0,1.59,-5.705,pondGallery?9.88:11.94,3.2,.12,edge)
  box(pondGallery?-1.01:0,.31,-5.47,pondGallery?9.83:11.85,.6,.43,timber)
  for(let i=-6;i<=6;i++) {
    const x=i*.96
    box(x,pondGallery&&i===5?-8:1.56,-5.45,.079,3.1,.5,beam)
    box(x,pondGallery&&i===5?-8:.34,-5.20,.026,.39,.019,brass)
    if (i===6) continue
    box(x+.48,pondGallery&&i>=4?-8:.32,-5.22,.85,.42,.07,panel)
    box(x+.48,pondGallery&&i>=4?-8:.32,-5.175,.74,.32,.027,timber)
    cyl(x+.48,pondGallery&&i>=4?-8:.402,-5.139,.034,.064,brass,1,pi/2)
  }
  for(let j=0;j<=4;j++) {
    const y=.63+.59*j
    box(pondGallery?-1.01:0,y,-5.44,pondGallery?9.83:11.85,.07,.5,panel)
    box(pondGallery?-1.01:0,y-.006,-5.187,pondGallery?9.82:11.84,.027,.02,brass)
    if (j===4) continue
    for (let i=-6;i<6;i++){
      if (i===-1||i===0||((j===1||j===2) && [-4,-3,2,3].includes(i))) continue
      const count=rand()>.36?2:1
      const c=pick(wares)
      for(let h=0;h<count;h++) {
        const x=.96*i+.96*(h+.5)/count,z=-5.44,r=Math.min(.18,.28/count)+rand()*.014
        const k=.20+rand()*.128, yy=pondGallery&&i>=4?-8:y+.04, glaze=rand()>.65?pick(wares):c
        if(i===2 && j===1 && h===0) continue // this caddy is on the counter
        const variant=(i+6)*17+j*5+h
        service.jar(x, yy, z, r, k, glaze, variant)
        accents.contact(x,yy-.004,z,r*1.28,r*1.22,.48)
        if(variant%4!==1) {
          const label=variant%5===0?0xbb7155:0xd5c8a1, front=z+r*1.028
          box(x,yy+.51*k,front,.066,k*.4,.006,label,0,0,(variant%3-1)*.045)
          accents.label(x,yy+.51*k,front+.008,.033,k*.20,variant%8)
        }
      }
    }
  }
  hangLacquer(T,scene,add,box,cyl)
  // A hand-built 茶 emblem on a circular lacquer panel.
  pavilion.moonGate()
  riverMoonInlay(T,scene,add)
  cyl(0,1.79,-5.158,1.154,.095,pavilionPalette.smoked,1,pi/2,0,72)
  cyl(0,1.888,-5.09,.832,.09,0x1c5050,1,pi/2,0,48)
  ring(0,1.888,-5.033,.808,brass,.021,0)
  ring(0,1.888,-5.03,.741,gold,.009,0)
  const brush=(x1,y1,x2,y2,w)=>stick([x1,1.88+y1,-5.01],[x2,1.88+y2,-5.01],w,gold,.025)
  brush(-.47,.37,.47,.395,.066)
  brush(-.227,.514,-.17,.23,.068)
  brush(.232,.54,.164,.23,.068)
  brush(.035,.29,-.22,.03,.075)
  brush(-.2,.04,-.53,-.115,.066)
  brush(-.01,.226,.235,.026,.083)
  brush(.225,.032,.522,-.086,.081)
  brush(-.29,-.102,.311,-.096,.054)
  brush(.002,.014,.002,-.525,.079)
  brush(.011,-.5,-.127,-.466,.046)
  brush(-.13,-.205,-.38,-.414,.072)
  brush(.143,-.217,.37,-.407,.073)
  shadow(pondGallery?-1.02:0,-5.44,pondGallery?9.8:12,.42,.69,.4)

  for (const side of sides) {
    box(side*6.16,1.63,-5.66,.49,3.07,.12,panel)
    box(side*6.16,1.63,-5.59,.39,2.92,.035,beam)
    for(const y of [.52,1.63,2.74]) box(side*6.16,y,-5.56,.142,.142,.028,brass,0,0,pi/4)
  }
  group=detail
  const lamp=pavilion.octagonLamp
  for (const s of sides) {
    lamp(s*4.47,2.64,-3.54,.37,3.80)
    lamp(s*5.47,2.40,1.82,.28,3.52)
    lamp(s*1.59,2.62,door-.02,.237,3)
    lamp(s*1.58,2.51,tableZ,.33,4.02)
    box(s*2.83,2.72,-5.05,.21,.31,.15,edge)
    cyl(s*2.83,2.71,-4.962,.069,.024,beam,1,pi/2)
  }
  // Counter panels, corner splines and the walnut top.
  box(0,.44,-3.18,5.93,.84,.82,timber)
  box(0,.089,-3.18,6.04,.119,.88,edge)
  box(0,.87,-3.18,6.06,.105,.94,honey)
  box(0,.78,-3.18,6.01,.076,.89,beam)
  pavilion.counterFront()
  shadow(0,-3.18,6,.85,.70,.42)
  function books(x,y,z) {
    for(let i=0;i<3;i++) {
      const a=.16*(i-1)
      box(x,y+.025,z,.343,.05,.239,rice,0,a)
      box(x,y+.052,z,.352,.011,.25,pick([jade,blue,clay]),0,a)
      y+=.061
    }
  }
  function branch(x,y,z) {
    const profile=[[.093,0],[.099,.013],[.091,.026],[.128,.050],[.166,.115],[.167,.193],[.150,.241],[.110,.276],[.067,.318],[.064,.384],[.075,.405],[.077,.425],[.064,.429],[.057,.417],[.055,.392]];
    const vase=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),32);
    put(vase,x,y,z,1,1,1,0x477970);
    for(const [height,r] of [[.022,.095],[.383,.065],[.414,.076]])ring(x,y+height,z,r,brass,.019);
    const shoots=[[-.49,.94,-.04],[.37,.86,.06],[-.16,1.21,-.012],[.095,1.09,.03]];
    for(const [dx,h,dz] of shoots){
      let last=[x,y+.37,z];
      for(let j=1;j<=5;j++) {
        const t=j/5;
        const tip=[x+dx*t*t+.035*Math.sin(t*5),y+.37+(h-.37)*t,z+dz*t+.04*Math.sin(t*6+dx)];
        stick(last,tip,.020-.010*t,0x5d4938);
        if(j>=2) {
          const side=(j%2?1:-1), bx=tip[0]+side*(.057+.034*rand()), by=tip[1]+.040+.036*rand(), bz=tip[2]+.024;
          stick(tip,[bx,by,bz],.008,0x76563c);
          for(let petal=0;petal<5;petal++) {
            const a=petal*pi*2/5+dx;
            put(pebble,bx+.022*Math.cos(a),by+.022*Math.sin(a),bz+.006,.021,.016,.010,
              pick([0xe7b8a0,0xeccbbc,0xc99187,0xe7bbad]),0,.15,a);
          }
          oval(bx,by,bz+.014,.010,.010,.006,0xb79751);
          put(oct,tip[0]+side*.026,tip[1]+.025,tip[2],.022,.041,.010,0x6b8054,.18,.11,side*.48);
          put(pebble,bx+side*.035,by+.018,bz,.012,.016,.012,0xae7470);
        }
        last=tip;
      }
    }
  }
  branch(2.38,.926,-3.08)
  for(const x of [-2.25,-1.96,-1.67,-1.38]) cup(x,.924,-3.025,rice,.069)
  pot(-1.81,.924,-3.40,blue)
  pot(-.48,.924,-3.09,0x40323a)
  books(1.44,.924,-3.25)
  service.jar(.49,.925,-3.22,.12,.207,0x963c23,12,true)
  cyl(.78,.939,-3.235,.092,.031,0x947352,1,0,0,14)
  stick([.46,1.104,-3.22],[.64,1.18,-3.1],.018,0xc3a36a,.012)
  put(pebble,.465,1.106,-3.225,.048,.017,.03,0xba955a,0,-.6,.23)
  // A low table with recessed aprons and carved feet.
  function table(x,z,w,d,y) {
    box(x,y-.04,z,w,.08,d,panel)
    box(x,y-.009,z,w+.004,.026,d+.004,honey)
    box(x,y-.092,z,w-.099,.031,d-.1,brass)
    box(x,y-.135,z,w-.14,.079,d-.14,timber)
    for (const s of sides) for(const t of sides) {
      const a=x+s*(w/2-.142),b=z+t*(d/2-.13)
      box(a,y*.47,b,.103,y*.93,.103,beam)
      box(a,.042,b,.147,.068,.137,timber)
    }
    shadow(x,z,w-.22,d-.1,.51,.36)
  }
  table(0,tableZ,5.48,1.23,.433)
  service.runner(0,.446,tableZ,5.51,.352)
  buildTeaBoat({box,oval,cyl,stick,ring})
  for (const s of sides) {
    for(let i=0;i<9;i++) box(s*2.76,.403,tableZ-.14+i*.035,.009,.099,.021,i%2?brass:jade)
    cyl(s*.92,.461,tableZ,.252,.028,beam)
    cyl(s*.92,.477,tableZ,.219,.012,panel)
    if(!movableService)pot(s*.92,.483,tableZ,s<0?0x476570:clay)
    for(let i=0;i<6;i++){
      const x=i*.92-2.3
      box(x,.442,tableZ+s*.416,.38,.011,.24,0x643738)
      if(!movableService)cup(x,.448,tableZ+s*.414,rice,.065)
    }
  }
  // Sleeping ginger cat on the right reading mat.
  function cat(x,y,z) {
    const coat=0xef893b, cream=0xffdc98
    oval(x,y+.122,z,.295,.153,.203,coat)
    oval(x-.169,y+.178,z-.072,.141,.127,.134,coat)
    for(const s of sides) {
      cyl(x-.17+s*.082,y+.297,z-.073,.056,.112,coat,0,0,s*-.18,4)
      box(x-.17+s*.053,y+.182,z-.199,.046,.012,.01,edge,0,-s*.28,s*.16)
      oval(x-.171+s*.03,y+.137,z-.185,.038,.029,.031,cream)
    }
    oval(x-.167,y+.162,z-.211,.013,.011,.012,beam)
    oval(x+.075,y+.07,z-.146,.202,.07,.09,cream)
    for(let i=0;i<3;i++) oval(x+.012+i*.081,y+.257-i*.012,z,.024,.021,.078,clay)
  }
  for(const s of sides){
    for(const {x:distance,z} of smallTables) {
      const x=s*distance
      table(x,z,1.57,.82,.35)
      for(const a of sides) for(const b of sides) {
        const px=x+a*.379,pz=z+b*.758
        put(pebble,px,.074,pz,.344,.091,.282,pick(blues))
        shadow(px,pz,.44,.38,.46,.19)
      }
      cup(x+.46,.355,z,rice)
      cup(x-.462,.355,z,rice)
      if(s<0 && z===smallTables[1].z) placeAtlas(T,add,x,.36,z)
      else if(z>0) pot(x,.355,z,red)
      else books(x,.355,z)
    }
    const x=s*nookX
    box(x,.091,nookZ,1.893,.18,1.443,0x394755)
    box(x,.184,nookZ,1.91,.026,1.452,brass)
    box(x,.212,nookZ,1.905,.049,1.45,blue)
    box(x,.477,nookZ+.58,1.91,.55,.26,0x1f4050,-.19)
    for(const b of sides) box(x+b*.43,.512,nookZ+.375,.579,.47,.185,b<0?red:honey,-.238,0,s*.09)
    box(x+s*.719,.316,nookZ-.14,.42,.13,.849,0xd59c57)
    for(let j=0;j<3;j++) box(x+s*.719,.382,nookZ-.51+.048*j,.42,.009,.016,red)
    books(x+s*.602,.391,nookZ-.238)
    if(s===1) cat(x+.388,.24,nookZ+.208)
    shadow(x,nookZ-.035,1.99,1.42,.52,.22)
  }
  flush(frame,'Timber frame and tea cabinet')
  service.finish()
  accents.finish()
  flush(detail,'Furniture, lanterns and pottery')
  flush(exterior,'Flowering shore, rocks and lily pads')
  // The selectable cushions keep separate identities, including their piping.
  const fabric=new T.SphereGeometry(1,24,10)
  const v=fabric.getAttribute('position')
  const round=t=>Math.sign(t)*Math.sqrt(Math.abs(t))
  for(let i=0;i<v.count;i++) v.setXYZ(i,round(v.getX(i)),round(v.getY(i)),round(v.getZ(i)))
  fabric.computeVertexNormals()
  for(let id=1;id<=14;id++){
    group=batch()
    const nook=id>12
    const x=nook?(id===13?-1:1)*(nookX-.30):((id-1)%6)*.92-2.3
    const z=nook?nookZ+.05:cushionRows[id<7?0:1]
    const y=nook?.321:.107, c=nook?jade:id%2?0x39888b:0xbf472d
    upholstery=(nook || id%2)?4:5
    put(fabric,x,y,z,.371,.101,.343,c)
    upholstery=0
    put(fabric,x,y-.008,z,.373,.017,.345,0xa89776)
    cyl(x,y+.098,z,.018,.009,0x94826c)
    for(const a of sides) for(const b of sides) cyl(x+a*.205,y+.094,z+b*.193,.012,.012,gold,1,0,0,6)
    if (!nook) shadow(x,z,.644,.514,.61,.24)
    flush(group,'Cushion '+id,{seat:id})
  }
  floor()
  return {targets}
}

