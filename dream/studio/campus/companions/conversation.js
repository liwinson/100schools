// Local choices only. No message composer, session, storage or network client.
// The pointer, keyboard and tracked-controller paths share this exact state.
export function dialogue(person,finish,read,serve,respond,kiln){
  let answer=-1,done=false;
  const hasStory=person.id==='biscuit'||person.id==='isaac';
  function close(){
    if(done)return false;
    done=true;
    finish();
    return true;
  }
  return {
    person,close,
    get text(){return person.topics[answer]?.reply??person.opening},
    get selected(){return answer},
    choose(i){
      if(done||!Number.isInteger(i)||!person.topics[i])return;
      answer=i;respond?.(i);
    },
    kiln:person.id==='old-null'&&person.space==='tea'&&kiln?()=>{if(close())kiln()}:null,
    serve:person.id==='old-null'&&person.space==='tea'&&serve?()=>{if(close())serve()}:null,
    story:hasStory?()=>{if(close())read(person.id)}:null
  };
}

// The suggestion is a convenience, never a through-wall shortcut. A direct
// tap needs no prompt and still uses the nearest ordinary world hit.
export function wireCompanionHits(group,targets){
  const names=new Map(group.roster.map(p=>[p.id,p.name]));
  for(const o of targets){
    const id=o.userData.companion;
    if(!names.has(id))continue;
    o.userData.talkName=names.get(id);
    const cast=o.raycast;
    // Three's raycaster also visits invisible meshes. A culled visitor or a
    // hidden proprietor should never steal the floor, produce a cue or block a tray.
    o.raycast=function(ray,hits){
      const p=ray.ray.origin;
      if(this.visible&&!this.userData.companionUnavailable&&
        Math.hypot(p.x-this.position.x,p.z-this.position.z)<46)cast.call(this,ray,hits);
    };
  }
}

export function conversation(T,{companions,targets,camera,palm,stop,focus,read,serve,kiln,immersive,active,redraw}){
  const el=id=>document.getElementById(id);
  const prompt=el('talk-near'),panel=el('campus-talk'),options=el('talk-choices');
  const name=el('talk-name'),word=el('talk-words'),bio=el('talk-role');
  const story=el('talk-story'),pour=el('talk-pour'),bye=el('talk-leave');
  let group,people,figures;
  let make;
  if(kiln){
    make=document.createElement('button');make.type='button';make.hidden=true;
    make.id='talk-kiln';make.textContent='Make a cup with Old Null';pour.after(make);
  }
  function selectSpace(){
    const next=companions();
    if(next===group)return;
    group=next;
    people=new Map(group.roster.map(p=>[p.id,p]));
    figures=targets().filter(o=>people.has(o.userData.companion));
  }
  const ray=new T.Raycaster(),eye=new T.Vector3(),screen=new T.Vector3(),point=new T.Vector3();
  ray.firstHitOnly=true;
  let current=null,near=null;
  function suggest(){
    let best=Infinity,pick=null;
    if(!current&&!immersive()&&active()){
      selectSpace();camera.getWorldPosition(eye);
      for(const mesh of figures){
        if(!mesh.visible||mesh.userData.companionUnavailable)continue;
        mesh.getWorldPosition(point);
        const range=point.distanceTo(eye);
        if(range>(group.indoor?7.65:4.8)||range<.01)continue;
        screen.copy(point).project(camera);
        if(Math.abs(screen.x)>.95||Math.abs(screen.y)>.94||Math.abs(screen.z)>1)continue;
        const score=.1*range+Math.hypot(screen.x,screen.y)*6;
        if(score>=best)continue;
        ray.set(eye,point.sub(eye).normalize());
        const hit=ray.intersectObjects(targets(),false)[0];
        if(hit?.object.userData.companion===mesh.userData.companion){
          pick=people.get(mesh.userData.companion);best=score;
        }
      }
    }
    if(near!==pick){
      near=pick;prompt.hidden=!near;
      prompt.textContent=near?'Talk to '+near.name:'';
    }
    return near;
  }
  function present(turn){
    const {person}=turn;
    name.textContent=person.name;
    bio.textContent=[person.occupation,'Scripted character scene'].filter(Boolean).join('  ·  ');
    word.textContent=turn.text;
    options.replaceChildren();
    for(const [i,{label}]of person.topics.entries()){
      const b=document.createElement('button');
      b.type='button';b.textContent=label;b.setAttribute('aria-pressed','false');
      b.onclick=()=>{
        if(current!==turn)return;
        turn.choose(i);
        for(const other of options.children)other.setAttribute('aria-pressed',String(b===other));
        word.textContent=turn.text;panel.scrollTop=0;
      };
      options.append(b);
    }
    story.hidden=!turn.story;story.onclick=turn.story;
    if(make){make.hidden=!turn.kiln;make.onclick=turn.kiln}
    pour.hidden=!turn.serve;pour.onclick=turn.serve;
    const actor=figures.find(o=>o.userData.companion===person.id);
    panel.dataset.flank=actor&&actor.getWorldPosition(screen).project(camera).x>.12?'left':'right';
    panel.showModal();name.focus({preventScroll:true});panel.scrollTop=0;
  }
  function begin(id){
    if(!active()||current||palm.visible)return false;
    selectSpace();
    const person=people.get(id), guide=group;
    if(!person||!figures.some(o=>o.visible&&!o.userData.companionUnavailable&&o.userData.companion===id))return false;
    const vr=immersive();
    stop();
    current=dialogue(person,()=>{
      current=null;
      if(vr&&palm.visible)palm.close();
      if(panel.open)panel.close();
      guide.attention(null,camera.getWorldPosition(eye));
      redraw();suggest();
      if(!vr)focus();
    },read,serve,i=>guide.respond?.(id,i),kiln);
    guide.attention(id,camera.getWorldPosition(eye));
    redraw();suggest();
    if(vr)palm.talk(current);
    else present(current);
    return true;
  }
  function close(){
    if(!current)return;
    if(palm.visible)palm.close();
    else current.close();
  }
  function nearby(){
    const person=suggest();
    return !!person&&begin(person.id);
  }
  panel.addEventListener('cancel',e=>{e.preventDefault();close()});
  panel.addEventListener('close',()=>{if(!panel.open&&current&&!immersive())close()});
  bye.onclick=close;prompt.onclick=nearby;
  return {begin,nearby,close,suggest};
}
