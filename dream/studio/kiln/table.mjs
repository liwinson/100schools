import {T,$,TAU,clamp,lerp,smooth,approach,data,readGLB,closed,createView,drag,dialogBasics,orbit,setIcon,oval,zoomKey} from './common.mjs'
import {board,contacts,illumination,serve,shower,effects} from './craft.mjs'
import {setting} from './visitor.mjs'
import {carrier,layout} from './arrange.mjs'

const entries=Object.keys(data.catalogue),art=data.catalogue,can=$('work')
const state=document.documentElement.dataset,vec=T.Vector3
const names={whole:'Old Null’s|table',arrange:'Set the|table',pour:'Tea for|two',home:'The last|guest'}
const lines={whole:'The last ferry is late. There’s time for tea, and a guest is hidden in the porcelain.',
  arrange:'Slide a piece across the lacquer. The cup rides on its saucer and the little pot keeps its tray.',
  pour:'Watch where the thread of water meets the tea. Try the second pot for a different pour.',
  home:'Nine shadows fall across the table. There are only eight pieces. “You made it,” says Old Null.'}
const sub={whole:'By the river',arrange:'On the lacquer',pour:'At the long table',home:'After the crossing'}
const tips={whole:'Pick a piece or drag to turn',arrange:'Drag a piece to move it',pour:'Drag for a different view',piece:'Drag to turn & tilt',home:'Drag to look around'}
const VIEWS={Tide:[.46,.272,.225],Crane:[.305,.315,.11],Reeds:[.15,.12,.43],Lotus:[.237,.136,.56],Rain:[.222,.166,.49],Moon:[.275,.314,.078],Weave:[.487,.27,.52],Plum:[.34,.202,.259]}
const book=window.kilnBook
const sound=effects(),wrap=a=>a-TAU*Math.round(a/TAU),tasks=book?.tasks||[false,false,false]
const nearest=(v,now)=>now+wrap(v-now)
let tableCup,view,layer,focus,pads,sizeShadow,tea,rain,shapes,deck,lit=false,mist,flight,bail,bulb
let which='whole',item='',light='day',pot='Tide',chosen='Reeds',reduced=matchMedia('(prefers-reduced-motion:reduce)').matches,flat=false
let yaw=0,elev=.48,zoom=1,yawGoal=yaw,elGoal=elev,zoomGoal=zoom,spinning=false,dragging=false,picked=null,form={},span={}
let lift=0,mark=false,top=false,reverse=false,cupFull=1,water=0,stay=0,stream=1,latest=null,savedLight,homeTime=0
let lidGoal=0,tiltGoal=0,sipGoal=1,animator=0,last=0,paused=false,finishKey=null,ringFired=false
const ray=new T.Raycaster(),plane=new T.Plane(new vec(0,1,0),0)
function schedule(){
  if(!animator&&view&&tea&&form.Moon&&!flat&&!document.hidden&&!paused&&!document.querySelector('dialog[open]'))animator=requestAnimationFrame(paint)
}
function fx(k,rate=1,volume=1){if(!flat)sound.play(k,rate,volume)}
function lightAt(k){
  light=state.light=k;view?.gradeLight(k)
  if(view){
    const [sun,sky,back]=view.scene.children.filter(n=>n.isDirectionalLight)
    if(k==='ferry'){
      view.scene.environmentIntensity=.099
      sun.intensity=.25;sun.color.set(0xc9def7)
      back.intensity=1.05;back.color.set(0xa8bfdc)
      sky.intensity=.15
    }else if(k==='day'){
      view.scene.environmentIntensity=.47
      sun.intensity=1.205
    }
    const factor={day:.27,warm:.32,rain:.16,ferry:.029}[k]
    if(deck)deck.children[0].material[0].envMapIntensity=factor
  }
  for(const n of ['day','warm','rain','ferry'])setIcon(n,n===k)
  schedule()
}
function toggleSpin(b){
  spinning=b;setIcon('play',b)
  $('play').title=b?'Stop turning':'Slow turn'
  $('play').setAttribute('aria-label',$('play').title)
  $('play').innerHTML=b?'<svg><path d="M8 5v14m8-14v14"/></svg>':'<svg><use href="#icon-play"/></svg>'
  schedule()
}
function action(id,text,icon){
  $(id).hidden=!text
  if(text)$(id).innerHTML=(icon?' <svg><use href="#'+(['back','play','rain'].includes(icon)?'icon-':'')+icon+'"/></svg>':'')+'<span>'+text+'</span>'
}
function info(id,title,icon){
  $(id).setAttribute('aria-label',title);$(id).title=title
  if(icon)$(id).querySelector('use').setAttribute('href','#'+(['back','play','rain'].includes(icon)?'icon-':'')+icon)
}
function number(i){return String(i).padStart(2,'0')}
// The visitor can pour before solving the flask. Offer the next beat only
// after the painted back has really come into view and the pour has finished.
function readyForLamp(){
  return tasks[0]&&tasks[1]&&!tasks[2]&&(
    (which==='piece'&&item==='Moon'&&reverse&&!mark)||(which==='pour'&&stream>=1))
}
function message(){
  const k=which==='piece'?item:which
  let title=names[k]||art[k].name
  const [head,tail]=title.split('|')
  $('title').innerHTML=head+'<br><em>'+tail+'</em>'
  $('label').textContent=sub[k]||art[k].type
  const i=entries.indexOf(item)
  $('pieceNo').textContent=which==='piece'?number(i+1)+' / 08':which==='home'?'09':''
  $('size').textContent=which==='piece'?art[item].size:which==='home'?'One more place':''
  document.querySelector('.stamp').hidden=!['home','piece'].includes(which)
  $('back').hidden=which==='whole'
  if(which==='arrange'){
    $('poem').textContent=lines.arrange
    action('main','Done','back');action('side','Reset layout','undo');action('third')
  }else if(which==='whole'){
    $('poem').textContent=tasks[2]?'Rain, tea and the last light on the river. There’s always room for another guest at this table.':lines.whole
    action('main',flat?'See the flask':'Pour tea',flat?'search':'cup')
    action('side',!flat&&shapes?'Arrange':'','hand')
    action('third')
  }else if(which==='home'){
    $('poem').textContent=lit?lines.home:'Across the dark water, the ferryman waits for a sign.'
    action('main',flat?'Tell it again':lit?'Extinguish':'Light lantern',flat?'undo':'flame')
    action('side',flat?'':'Go closer','search')
    action('third',book?'Turn lamp':'')
  }else if(which==='pour'){
    $('poem').textContent=stream>=1?'Tea is ready. The other pot has a different weight and reach.':lines.pour
    action('main',stream>=1?'Pour again':'Finish pour','cup')
    action('side',pot==='Tide'?'Try clay pot':'Try celadon','undo')
    action('third')
  }else{
    const piece=art[k],hasLid=['Tide','Crane','Plum'].includes(item)
    let title=piece.action
    if(hasLid&&lidGoal)title='Set lid down'
    if(item==='Moon'&&reverse)title='See the boat'
    if(top)title='Side view'
    if(item==='Reeds'&&sipGoal===0)title='Refill cup'
    if(item==='Rain'&&stay>1.8)title='Another drop'
    if(mark)title='Turn upright'
    $('poem').textContent=mark?'Two peaks and a rising sun. The same hand has left a mark under all eight pieces.':
      item==='Moon'&&reverse?(tasks[2]?'There’s the red umbrella again. The traveller found the light you left burning.':
      tasks[1]?'A red umbrella on the bridge. The tea is ready. All the traveller needs is a light.':
      flat?'There, on the bridge. A traveller with a red umbrella. Will you save a cup?':
      'There, on the bridge. A traveller with a red umbrella. Will you put on the kettle?'):
      item==='Reeds'&&sipGoal===0&&tableCup?.recipe()?'A cup with your seal on it. There will be tea here whenever you return.':
      item==='Reeds'&&sipGoal===0?'Look inside for the second blue line. A good cup leaves room for one more sip.':piece.line
    if(flat){
      const alt=data.lift[item]||item==='Moon'
      action('main',alt?title:'See detail',alt?(hasLid?'lift':'undo'):'search')
      action('side',item==='Tide'?'Maker’s mark':'','seal')
      action('third')
    }else{
      action('main',title,mark?'undo':hasLid?'lift':item==='Reeds'?'cup':item==='Rain'?'rain':'undo')
      const canPour=['Tide','Plum','Reeds'].includes(item)||(item==='Moon'&&reverse)
      action('side',canPour?'Pour tea':'See seal',canPour?'cup':'seal')
      action('third',canPour&&!mark?'See seal':'')
      if(mark)action('side')
    }
  }
  if(readyForLamp()){
    action('main','Light the way home','flame')
    if(which==='piece'){
      action('side','See the boat','undo')
      action('third')
    }else{
      $('poem').textContent='The tea is poured. A red umbrella waits on the far bank.'
      action('third','Pour again')
    }
  }
  $('detail').hidden=which!=='piece'||(item==='Reeds'&&!!tableCup?.recipe())
  $('hint').textContent=flat?'Still views · 3D unavailable':tips[which]
  $('play').hidden=which==='arrange'||reduced
  for(const n of ['minus','plus'])$(n).hidden=which==='arrange'
  info('reset',which==='arrange'?'Reset layout':'Reset view')
  if(which==='arrange')$('zoom').hidden=true
  else $('zoom').hidden=flat
  if(flat){
    const img=which==='whole'?data.poster:which==='home'?data.ferry:which==='piece'?(mark?data.sole:(reverse?data.reverse:lidGoal?data.lift[item]:art[item].image)):data.poster
    $('still').src=img;$('still').alt=title.replace('|',' ')
  }
  [...$('pieces').children].forEach(b=>b.setAttribute('aria-pressed',String(which==='arrange'?carrier(b.dataset.key)===carrier(chosen):which==='piece'&&b.dataset.key===item)))
  updateStory()
}
function updateStory(){
  state.found=tasks.map(Number).join('')
  Array.from($('progress').children).forEach((e,i)=>e.classList.toggle('done',tasks[i]))
  for(const i of [1,2,3]){
    $('step'+i).classList.toggle('done',tasks[i-1])
    $('step'+i).disabled=!tasks.slice(0,i-1).every(Boolean)
  }
  $('step2').innerHTML=flat?'<span>02</span>Save a cup for the traveller':'<span>02</span>Pour a cup for the traveller'
  $('clueText').textContent=tasks[2]?'The last guest':readyForLamp()?'The story so far':tasks[0]?(tasks[1]?'Light the way home':'A cup for the traveller'):'Find the last guest'
  $('reward').hidden=!tasks[2]
  $('reward').textContent=tasks[2]?'Old Null passes you the lamp. Inside, the swallows are flying home.':''
}
function find(i){if(!tasks[i]){tasks[i]=true;updateStory()}}
function select(whichNext,k='',update=true){
  sound.off()
  if(which==='home'&&whichNext!=='home'&&savedLight)lightAt(savedLight)
  if(whichNext==='home'&&which!=='home')savedLight=light
  if(flat&&['arrange','pour'].includes(whichNext))whichNext='whole'
  if(whichNext==='arrange'&&!shapes)return
  which=state.mode=whichNext;item=state.key=which==='piece'?k:''
  if(which==='pour')pot=k||pot
  if(which==='home'){lightAt('ferry');find(2);homeTime=0;lit=true}
  yaw=yawGoal=0
  let a={whole:.48,home:.365,pour:.28,arrange:1.38,piece:0}[which]
  if(item)a=VIEWS[item][2]
  elev=elGoal=a;zoom=zoomGoal=1;lift=lidGoal=0
  mark=top=reverse=dragging=false
  picked=null;cupFull=sipGoal=1;water=0;stay=0;stream=1;latest=null;ringFired=false
  last=0;finishKey=null;toggleSpin(false)
  if(update)message()
  schedule()
}
function reset(){
  if(which==='arrange'){shapes.reset();schedule();return}
  select(which,item)
}
function openDetail(){
  if(!item)return
  let image=art[item].macro||data.reverse
  $('detailLabel').textContent=(art[item].name.replace('|',' '))+' · Studio detail'
  $('detailLine').textContent=art[item].detail
  $('detailPicture').src=image
  $('detailPicture').alt=art[item].detail
  $('mark').hidden=flat&&item!=='Tide'
  if(!$('detailDialog').open)$('detailDialog').showModal()
}
function under(){
  if(!item)return
  toggleSpin(false)
  mark=true;lidGoal=0;elGoal=-1.553;yawGoal=nearest(0,yaw);zoomGoal=item==='Weave'?1.48:1.17
  top=reverse=false
  message();schedule()
}
function beginPour(k=pot){
  if(flat){find(1);select('piece','Reeds');return}
  select('pour',k,false);stream=reduced?1:0
  if(reduced)find(1)
  message();schedule()
}
function pouringDone(){
  stream=1;find(1);sound.off();message();schedule()
}
function turnMark(f){
  reverse=f;mark=false
  elGoal=.018;zoomGoal=1.035;yawGoal=nearest(reverse?Math.PI:0,yaw)
  if(reverse&&flat)find(0)
  message();schedule()
}
function mainAction(){
  if(readyForLamp()){select('home');return}
  if(which==='whole'){flat?select('piece','Moon'):beginPour('Tide');return}
  if(which==='arrange'){select('whole');return}
  if(which==='home'){
    if(flat){tasks.fill(false);select('whole');return}
    lit=!lit;message();schedule();return
  }
  if(which==='pour'){stream<1?pouringDone():beginPour();return}
  toggleSpin(false)
  if(mark){reset();return}
  if(item==='Moon'){turnMark(!reverse);return}
  if(flat&&!data.lift[item]){openDetail();return}
  if(['Tide','Crane','Plum'].includes(item)){
    lidGoal=lidGoal?0:1
    elGoal=lidGoal?.33:VIEWS[item][2];zoomGoal=1
    if(lidGoal||reduced)fx('lid',item==='Crane'?.74:item==='Plum'?.91:1.1,.45)
    finishKey=lidGoal||reduced?null:'lid'
  }else if(item==='Reeds'){
    sipGoal=1-sipGoal;elGoal=sipGoal===1?.41:.975;zoomGoal=1.1
    fx('drop',.88,.41)
  }else if(item==='Rain'){
    water=1;stay=reduced?2.3:0;elGoal=.849;zoomGoal=1.08
    ringFired=reduced;if(reduced)fx('drop',1,.62)
  }else{
    top=!top;elGoal=top?1.56:VIEWS[item][2]
    yawGoal=nearest(0,yaw);zoomGoal=1
  }
  message();schedule()
}
function secondary(){
  if(readyForLamp()&&which==='piece'){toggleSpin(false);turnMark(false);return}
  if(which==='whole'){select('arrange');return}
  if(which==='arrange'){reset();return}
  if(which==='pour'){beginPour(pot==='Tide'?'Plum':'Tide');return}
  if(which==='home'){zoomGoal=zoomGoal>1.2?1:1.62;schedule();return}
  if(flat){under();return}
  if(item==='Plum'||item==='Tide')beginPour(item)
  else if(item==='Reeds'|| (item==='Moon'&&reverse))beginPour()
  else under()
}
function choose(k){
  if(which==='arrange'){
    chosen=k;message();schedule()
    $('hint').textContent=art[chosen].nav+' · Drag or use arrows'
    return
  }
  select('piece',k)
}
function reduce(b){
  reduced=b
  setIcon('quiet',b);$('quiet').textContent=b?'Allow motion':'Reduce motion'
  if(b){
    toggleSpin(false)
    if(stream<1)pouringDone()
    if(water){stay=2.3;ringFired=true}
  }
  message();schedule()
}

function resetScene(k){
  const a=form[k];a.visible=true
  a.position.set(0,0,0);a.quaternion.identity()
  for(const n of a.children)if(n.userData.part==='lid')n.position.y=0
  return a
}
function centerAt(x,y,z,w,h,margin=1.13){
  orbit(view.camera,new vec(x,y,z),w,h,yaw,elev,zoom,margin)
}
function place(x,z,k=''){
  const a=resetScene(k)
  const y=a.userData.origin[1]
  a.position.set(x,y,z)
  a.rotation.y=a.userData.yaw
  pads.at(k,x,z,y+.00085,1,a.userData.yaw)
}
function table(){
  const after=which==='home'
  deck.visible=true
  tea.level(1)
  const q=shapes?.locate(chosen)||[0,0]
  for(const [k,a] of Object.entries(form)){
    const p=a.userData.origin
    const [dx,dz]=after||!shapes?[0,0]:shapes.locate(k)
    place(p[0]+dx,p[2]+dz,k)
  }
  if(which==='arrange'){
    const [x,,z]=form[chosen].userData.origin
    focus.visible=true
    focus.position.set(x+q[0],.00073,z+q[1])
    const s=carrier(chosen)==='Weave'?[.64,.372]:carrier(chosen)==='Tide'?[.59,.405]:[.347,.347]
    focus.scale.set(s[0],s[1],1)
    centerAt(0,0,0,1.54,1.051,1.07)
  }else{
    if(after){
      // Fix the composition for the visitor. The user's layout stays intact.
      place(-.107,-.188,'Moon')
      place(.011,.229,'Weave');place(.011,.229,'Plum')
      place(.459,-.12,'Crane');place(.465,.206,'Rain')
      place(-.475,-.10,'Tide')
      place(-.408,.215,'Reeds');place(-.408,.215,'Lotus')
      layer.visible=true
      layer.position.set(.162,0,-.147)
      pads.at('Ferry',.162,-.147)
      flight.rotation.y=homeTime*.176
      const g=lit?1:0
      mist.emissiveIntensity=.96*g
      bulb.emissiveIntensity=1.3*g
      const lamp=view.scene.getObjectByName('lamp')
      lamp.visible=!!g
      lamp.position.set(.160,.158,-.122)
      lamp.intensity=.218+.008*Math.sin(homeTime*4.7)
      lamp.color.set(0xffbe7a)
    }
    const f=Math.abs(Math.sin(yaw))
    let width=1.542*Math.abs(Math.cos(yaw))+.99*f
    const depth=.98*Math.abs(Math.cos(yaw))+1.50*f
    const h=.14+Math.sin(elev)*depth+.22*Math.cos(elev)+(after?.11:0)
    centerAt(0,after?.142:.09,.023,width,h,1.124)
  }
  sizeShadow(.98)
}
function artPiece(){
  const v=VIEWS[item],node=resetScene(item)
  const b=span[item],extra=(node.userData.lid||0)*.001*lift
  const lid=node.children.find(x=>x.userData.part==='lid')
  if(lid)lid.position.y=extra
  let target=b.center.y+extra*.5
  if(item==='Reeds')tea.level(cupFull)
  const floor=Math.min(1,Math.max(0,Math.sin(elev)*5.4))
  if(elev>0)pads.at(item,0,0,-.0002,floor)
  if(item==='Rain'&&water)rain.show(stay/2.3)
  const cos=Math.abs(Math.cos(yaw)),sin=Math.abs(Math.sin(yaw))
  const dia=b.size.x*cos+b.size.z*sin
  const projected=b.size.z*cos+b.size.x*sin
  const h=Math.max(v[1]+extra,Math.cos(elev)*(b.size.y+extra)+Math.abs(Math.sin(elev))*projected*.90)
  const w=Math.max(v[0]*.87,Math.min(dia,v[0]*1.10))
  if(mark&&elev<-.7)target=0
  centerAt(b.center.x,target,b.center.z,w,h,1.13)
  if(item==='Moon'){
    const backside=Math.abs(Math.abs(wrap(yaw))-Math.PI)
    if(backside<.39&&!mark&&Math.abs(elev)<.62){
      const newlyFound=!tasks[0]
      find(0)
      if(!reverse||newlyFound){reverse=true;message()}
    }
    if(reverse&&backside>2.5&&!mark&&Math.abs(wrap(yawGoal))<.53){reverse=false;message()}
  }
  sizeShadow(.43)
}
function pair(){
  for(const n of [pot,'Reeds','Lotus'])resetScene(n)
  latest=tea.show(pot,stream)
  pads.at(pot,...latest.pot,-.001,latest.shadow)
  pads.at('Reeds',latest.cup,.03,.0123)
  pads.at('Lotus',latest.cup,.03,-.001)
  const s=Math.abs(Math.sin(yaw))
  const height=lerp(.389,.341,+(pot==='Plum'))+s*.16
  centerAt(pot==='Tide'?-.065:-.039,lerp(.129,.205,1-latest.shadow),.01,pot==='Tide'?.773:.66,height,1.073)
  sizeShadow(.57)
}
function paint(now){
  animator=0
  if(flat||paused||document.hidden||view?.renderer.getContext().isContextLost()||document.querySelector('dialog[open]'))return
  const delta=last?(now-last)/1000:0
  const dt=last?clamp(delta,.0005,.1):.016
  if(!dragging&&last&&dt<.030){schedule();return}
  last=now
  if(spinning)yawGoal=yaw+=dt*.28
  let keep=false
  function chase(n,m,k=10){
    if(reduced||Math.abs(n-m)<.00013)return m
    keep=true;return approach(n,m,dt,k)
  }
  yaw=chase(yaw,yawGoal,7.6);elev=chase(elev,elGoal,8.6);zoom=chase(zoom,zoomGoal)
  lift=chase(lift,lidGoal,6.2);cupFull=chase(cupFull,sipGoal,5.)
  if(finishKey&&lift<.015){fx(finishKey,1,.5);finishKey=null}
  if(water&&stay<2.3){
    stay+=Math.max(0,delta)
    if(stay>=.77&&!ringFired){fx('drop',1,.62);ringFired=true}
    if(stay>=2.3)message()
    keep=true
  }
  if(which==='pour'&&stream<1){
    // Advance by real active time. Do not jump if a dialog or tab was hidden.
    const old=stream
    stream=clamp(stream+Math.max(0,delta)/7.36,0,1)
    // The last bead starts at .78 and takes .033 of a pour to land.
    if(old<.813&&stream>=.813&&stream<.93)fx('tea',1,.68)
    if(stream>=1){find(1);message()}
    keep=true
  }
  if(which==='home'&&lit&&!reduced){homeTime+=dt;keep=true}
  for(const n of Object.values(form))n.visible=false
  layer.visible=deck.visible=focus.visible=view.scene.getObjectByName('lamp').visible=false
  pads.hide();tea.off();rain.off()
  if(which==='piece')artPiece()
  else if(which==='pour')pair()
  else table()
  view.render()
  state.ready='webgl';state.steady=String(!keep)
  if(keep||spinning)schedule()
  else last=0
}
function aim(e){
  const b=can.getBoundingClientRect()
  ray.setFromCamera({x:(e.clientX-b.x)/b.width*2-1,y:1-2*(e.clientY-b.y)/b.height},view.camera)
}
function hit(e){
  if(!view||!form.Tide||flat)return null
  aim(e)
  const intersections=ray.intersectObjects(Object.values(form).filter(n=>n.visible),true)
  let obj=intersections[0]?.object
  while(obj&&!obj.userData.id)obj=obj.parent
  return obj?.userData.id
}
function pos(e){
  aim(e);return ray.ray.intersectPlane(plane,new vec())
}
function turn(dx,dy){
  if(flat||which==='arrange')return
  if(mark){
    mark=false;message()
  }
  toggleSpin(false)
  yawGoal-=dx
  elGoal=clamp(elGoal+dy,which==='piece'?-1.554:.063,1.557)
  if(dragging){yaw=yawGoal;elev=elGoal}
  schedule()
}
function magnify(r){
  if(which==='arrange'||flat)return
  zoomGoal=zoomKey(zoomGoal,r,.69,which==='piece'?2.62:2.06);schedule()
}
function shiftBy(dx,dz){
  if(!shapes)return
  const [x,z]=shapes.locate(chosen)
  shapes.move(chosen,x+dx,z+dz);schedule()
}
function rotateStart(e){
  if(flat)return
  dragging=true
  if(which==='arrange'){
    const k=hit(e)
    if(!k){picked=null;return}
    choose(k)
    const q=pos(e)
    if(q)picked={p:q,old:shapes.locate(k)}
    return
  }
  toggleSpin(false);yawGoal=yaw;elGoal=elev
}
function rotateMove(x,y,e){
  if(which==='arrange'){
    const q=pos(e)
    if(q&&picked)shapes.move(chosen,picked.old[0]+q.x-picked.p.x,picked.old[1]+q.z-picked.p.z)
    schedule();return
  }
  turn(x*TAU/Math.max(440,can.clientWidth),y*3.6/Math.max(300,can.clientHeight))
}
function release(){dragging=false;picked=null;schedule()}
function tap(e){
  if(which==='whole'){const k=hit(e);if(k)choose(k)}
  else if(which==='piece')mainAction()
}
function fallback(){
  if(flat)return
  flat=true;state.ready='still'
  if(animator)cancelAnimationFrame(animator)
  sound.off();tableCup?.clear();$('bring').hidden=true
  $('bringDialog').close()
  can.hidden=true;$('flat').hidden=false
  for(const k of ['lights','zoom','audio','quiet'])$(k).hidden=true
  $('about').textContent='3D is unavailable here. The eight studio prints, reverse of the flask and the traveller’s story still work. Use a current browser with WebGL 2 to move pieces and pour.'
  select('whole')
}
function controls(){
  dialogBasics()
  if(book){
    $('goWheel').hidden=false
    $('goWheel').onclick=()=>book.go('Wheel')
  }
  for(const k of entries){
    const b=document.createElement('button')
    b.className='slot';b.dataset.key=k;b.id='slot'+k
    b.innerHTML='<img alt="" src="'+art[k].thumb+'"><span>'+art[k].nav+'</span>'
    b.setAttribute('aria-label',art[k].type+', '+art[k].name.replace('|',' '))
    b.addEventListener('click',()=>choose(k))
    $('pieces').appendChild(b)
  }
  for(const id of ['day','warm','rain','ferry'])$(id).onclick=()=>lightAt(id)
  for(const d of document.querySelectorAll('dialog')){
    d.addEventListener('toggle',()=>{if(d.open){sound.off();last=0}})
    d.addEventListener('close',()=>{last=0;schedule()})
    d.addEventListener('cancel',()=>{last=0})
    d.addEventListener('keydown',e=>{if(d.id==='room'&&e.key==='ArrowRight')$('next').click()
      if(d.id==='room'&&e.key==='ArrowLeft')$('prev').click()})
  }
  $('step1').onclick=()=>{$('tale').close();select('piece','Moon')}
  $('step2').onclick=()=>{$('tale').close();beginPour()}
  $('step3').onclick=()=>{$('tale').close();select('home')}
  $('back').onclick=()=>select('whole')
  $('main').onclick=mainAction;$('side').onclick=secondary;$('third').onclick=()=>{
    if(which==='home'&&book)book.go('Ferry')
    else if(which==='pour')beginPour()
    else under()
  }
  $('detail').onclick=openDetail
  $('mark').onclick=()=>{$('detailDialog').close();under()}
  $('audio').onclick=()=>{
    const enabled=sound.mute();setIcon('audio',enabled)
    info('audio',enabled?'Mute effects':'Enable effects',enabled?'bell':'muted')
    if(enabled)fx('lid',1.3,.35)
  }
  $('quiet').onclick=()=>reduce(!reduced)
  $('play').onclick=()=>toggleSpin(!spinning)
  $('minus').onclick=()=>magnify(1/1.22);$('plus').onclick=()=>magnify(1.22)
  $('reset').onclick=reset
  if(data.tea)comparison()
  drag(can,{start:rotateStart,move:rotateMove,tap,end:release,zoom:magnify})
  can.addEventListener('pointermove',e=>{
    if(!dragging&&!flat)can.classList.toggle('over',which==='whole'&&!!hit(e))
  })
  for(const event of ['pointerdown','keydown']){
    document.addEventListener(event,()=>{if(!flat)sound.enable()},{capture:true})
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)sound.off();last=0;schedule()})
  document.addEventListener('keydown',e=>{
    if(document.querySelector('dialog[open]')||e.ctrlKey||e.metaKey||e.altKey)return
    const k=e.key.toLowerCase()
    if(k==='escape'||k==='0'){select('whole');return}
    if(/^[1-8]$/.test(k)){choose(entries[+k-1]);return}
    if(flat)return
    if(['arrowleft','arrowright','arrowdown','arrowup'].includes(k)){
      const dx=(k==='arrowleft'?-1:k==='arrowright'?1:0),dy=k==='arrowup'?-1:k==='arrowdown'?1:0
      if(which==='arrange')shiftBy(dx*.033,dy*.033);else turn(dx*.216,-dy*.128)
    }else if(k==='-'||k==='_')magnify(1/1.2)
    else if(k==='+'||k==='=')magnify(1.2)
    else if(k==='r')reset()
    else if(k===' '&&document.activeElement===can&&!e.repeat)mainAction()
    else return
    e.preventDefault()
  })
}
function comparison(){
  $('live').hidden=false
  let stop=2,release=1
  const labels=['Doorway','Cushion five','Tea service','Across the table']
  function show(){
    const [calls,faces,bytes]=data.roomStats[release]
    $('where').textContent=labels[stop]
    $('seatImage').src=data.tea[stop][release]
    const caption=release?'With Kiln':'Original'
    $('seatLabel').textContent=caption+' · '+labels[stop]
    $('seatImage').alt=caption+' from the '+labels[stop].toLowerCase()+' view'
    $('budget').textContent='Service alone · '+calls+' draws · '+faces.toLocaleString('en-US')+' submitted triangles · '+bytes.toLocaleString('en-US')+' bytes. Archived tour, identical camera controls.'
    setIcon('before',release===0);setIcon('after',release===1)
  }
  $('live').addEventListener('click',show)
  $('prev').onclick=()=>{stop=(stop+3)%4;show()}
  $('next').onclick=()=>{stop=(stop+1)%4;show()}
  $('before').onclick=()=>{release=0;show()}
  $('after').onclick=()=>{release=1;show()}
}
async function open(){
  controls();lightAt('day');reduce(reduced)
  try{
    can.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()})
    view=createView(can,'day');sizeShadow=illumination(view)
    pads=contacts(view)
    const [a,b,scenery]=await Promise.all([readGLB(data.model),readGLB(data.lamp),board(view)])
    deck=scenery
    lightAt(light)
    form=Object.fromEntries(a.scene.children.map(n=>[n.userData.id,n]))
    for(const k of entries){
      const o=form[k]
      const temp=o.clone();temp.position.set(0,0,0);temp.rotation.set(0,0,0)
      span[k]=closed(temp)
    }
    view.scene.add(a.scene,b.scene)
    layer=b.scene.children[0]
    layer.rotation.y=-.011*TAU
    const lamp=new T.PointLight(0xffa453,.125,1.32,2);lamp.name='lamp'
    view.scene.add(lamp)
    view.scene.traverse(n=>{
      if(n.isMesh&&n!==focus){
        if(n.material?.name==='Tea'){
          // Control the bright reflection at grazing angles in the small studio.
          const m=n.material
          m.envMap=view.env.texture;m.envMapIntensity=.072;m.roughness=.227
          m.clearcoat=.18;m.color.setRGB(1.33,1.14,.84)
          m.emissive.setRGB(.055,.012,.001)
        }
        if(n.material?.map)n.material.map.anisotropy=Math.min(8,view.renderer.capabilities.getMaxAnisotropy())
        if(!n.material?.transparent){n.castShadow=true;n.receiveShadow=true}
      }
    })
    layer.traverse(n=>{
      if(n.userData.part==='flight')flight=n
      if(n.userData.part==='bail')bail=n
      if(n.material?.name==='Silk')mist=n.material
      if(n.material?.name==='Halo')bulb=n.material
    })
    bail.rotation.x=.14
    focus=oval('#f6cb77',.89,.31)
    focus.material.blending=T.AdditiveBlending
    view.scene.add(focus)
    rain=shower(view);tea=serve(view,form)
    try{shapes=await layout(form)}catch(error){console.error('Arrangement failed',error?.message)}
    if(!flat){
      tableCup=setting(view,form.Reeds,art,span,tea,()=>{
        if(book)book.cup=tableCup.recipe()
        select('piece','Reeds')
      })
      if(book?.cup){
        await tableCup.seat(book.cup)
        if(!flat&&tableCup.recipe()&&book.start!=='seat')select('whole')
      }
    }
    const fit=()=>{if(view&&!flat){view.fit();schedule()}}
    new ResizeObserver(fit).observe($('surface'))
    fit();message();schedule()
    if(__TEST__){
      window.probe=()=>{
        const anchors={}
        for(let [k,n] of Object.entries(form))if(n.visible){
          const p=span[k].center.clone().applyMatrix4(n.matrixWorld).project(view.camera)
          anchors[k]=[(1+p.x)*.5,(1-p.y)*.5]
        }
        return {which,item,guest:tableCup?.recipe(),pot,yaw,elev,zoom,light,lift,reverse,mark,stay,stream,cupFull,spinning,lit,tasks,chosen,
          physics:shapes?.probe(),sound:sound.probe(),frame:latest,anchors,
          calls:view.renderer.info.render.calls,triangles:view.renderer.info.render.triangles,played:state.found}
      }
      window.kilnTest={
        setTime(t){
          if(which!=='pour')return
          paused=true
          if(animator)cancelAnimationFrame(animator)
          animator=0
          stream=t;last=0;paused=false;message();paint(performance.now());paused=true
          if(animator)cancelAnimationFrame(animator)
          animator=0
        },
        continue(){paused=false;last=0;schedule()},
        release(){view.renderer.forceContextLoss()},
        stress(steps){
          let seed=12
          const random=()=>((seed=1664525*seed+1013904223>>>0)/4294967296)-.5
          for(let j=0;j<steps;j++){
            const k=entries[Math.floor((random()+.5)*8)]
            shapes.move(k,random()*1.5,random())
            const q=shapes.probe()
            if(q.edges.length||q.overlaps.length)return {step:j,problem:q}
          }
          shapes.reset();schedule()
          return {steps,summary:shapes.probe()}
        }
      }
    }
  }catch(error){if(__TEST__)console.warn(error?.stack||error);fallback()}
}
open()
