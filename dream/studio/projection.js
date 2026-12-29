// A single shared drawing for the hanging scroll, close-up and desktop preview.
// Markdown stays inert. No HTML, links, remote embeds, scripts or web fonts.
export function paginate(source, markdown, measure, limit=1240) {
  const rows=[];
  let code=false;
  const text=source.replace(/\r\n?/g,'\n').replace(/\t/g,'    ');
  for(let line of text.split('\n')){
    if(markdown&&/^\s*(?:~{3,}|\x60{3,})/.test(line)){code=!code;continue;}
    const heading=markdown&&!code&&/^#{1,6}\s/.test(line);
    if(markdown&&!code)line=line.replace(/^#{1,6}\s+/,'').replace(/^\s*[-*+]\s+/,'• ')
      .replace(/^>\s?/,'│ ').replace(/!?\[([^\]]{1,256})\]\([^)]+?\)/g,'$1')
      .replace(/\*\*([^*]+)\*\*/g,'$1');
    const style=heading?'heading':code?'code':'body';
    let row='';
    function emit(){rows.push({text:row.trimEnd(),style});row='';}
    for(const token of line.match(/\S+|\s+/gu)||[]){
      if(row&&(token.length>256||measure(row+token,style)>limit))emit();
      if(!row&&!code&&!token.trim())continue;
      if(token.length>64||measure(token,style)>limit){
        for(const c of token){
          if(row&&measure(row+c,style)>limit)emit();
          row+=c;
        }
      } else row+=token;
    }
    emit();
  }
  const pages=[];
  for(let i=0;i<rows.length;i+=10)pages.push(rows.slice(i,i+10));
  return pages.length?pages:[[]];
}
const font=style=>style==='heading'?'bold 52px Georgia,serif':style==='code'?'40px monospace':'46px system-ui,sans-serif';
const side=.169;
export function createGallery(model,sound) {
  const canvas=document.createElement('canvas');
  canvas.width=1728;canvas.height=1000;
  const ctx=canvas.getContext('2d',{alpha:false});
  const g={canvas,files:[],current:null,page:0,pages:[],image:null,notice:'',serial:0,reading:false};
  let room=null,stamp=null,showing=null,index,fetching,manual=false,failedRead=null;
  function clear(){
    index?.abort();fetching?.abort();g.image?.close();
    room=stamp=showing=failedRead=null;manual=false;
    Object.assign(g,{current:null,files:[],image:null,pages:[],page:0,notice:'',reading:false});
    paint();
  }
  function canTurn(){return g.pages.length>1||g.files.filter(f=>!f.mime.startsWith('audio/')).length>1;}
  function label(){
    if(g.notice)return g.notice;
    if(!g.current)return 'Waiting for a picture or document';
    return (g.pages.length?'Page '+(g.page+1)+' / '+g.pages.length+'  ·  ':'')+(g.current.caption||g.current.name);
  }
  function paint(){
    const bg=ctx.createLinearGradient(0,0,0,1000);
    bg.addColorStop(0,'#12201e');bg.addColorStop(.4,'#263d38');bg.addColorStop(1,'#132320');
    ctx.fillStyle=bg;ctx.fillRect(0,0,1728,1000);
    ctx.strokeStyle='#be975b';ctx.lineWidth=3;ctx.strokeRect(18,16,1692,968);
    ctx.lineWidth=1;ctx.strokeRect(26,24,1676,952);
    ctx.textAlign='center';ctx.textBaseline='middle';
    if(g.image){
      const scale=Math.min(1320/g.image.width,678/g.image.height);
      const w=g.image.width*scale,h=g.image.height*scale;
      ctx.drawImage(g.image,864-w/2,380-h/2,w,h);
    }else if(g.pages.length){
      ctx.fillStyle='#f3e9d4';ctx.fillRect(188,43,1352,678);
      ctx.textAlign='left';
      g.pages[g.page].forEach(({text,style},i)=>{
        ctx.fillStyle=style==='heading'?'#904122':'#172c2a';ctx.font=font(style);
        ctx.fillText(text,240,100+62*i,1240);
      });
    }else{
      ctx.font='144px Georgia,serif';ctx.fillStyle='#e6c794';ctx.fillText('百家',864,282);
      ctx.font='46px Georgia,serif';ctx.fillStyle='#f0e5cd';ctx.fillText(label(),864,462,1210);
    }
    ctx.textAlign='center';ctx.fillStyle='#efd5a6';
    if(g.current&&!g.notice){
      ctx.font='38px system-ui,sans-serif';const title=Array.from(label());if(title.length>62)title.splice(61,Infinity,'…');
      ctx.fillText(title.join(''),864,780,1450);
    }
    if(canTurn()){
      for(const d of [-1,1]){
        const x=864+d*756;
        ctx.lineWidth=4;ctx.strokeStyle='#edcc93';ctx.beginPath();ctx.arc(x,177,70,0,2*Math.PI);ctx.stroke();
        ctx.beginPath();ctx.moveTo(x-13*d,145);ctx.lineTo(x+16*d,177);ctx.lineTo(x-13*d,209);
        ctx.lineWidth=10;ctx.stroke();
      }
    }
    g.serial++;
  }
  const measure=(s,style)=>{ctx.font=font(style);return ctx.measureText(s).width;};
  async function select(f,chosen=true,atEnd=false){
    if(!f||!room)return;
    if(f.mime.startsWith('audio/')){sound.listen(f);return;}
    manual=chosen;fetching?.abort();const c=fetching=new AbortController();
    g.image?.close();Object.assign(g,{current:f,page:0,pages:[],image:null,notice:'Opening…',reading:true});
    paint();model.touch();
    try{
      const blob=await model.files(f.id,c.signal);
      if(c.signal.aborted)return;
      if(blob.type!==f.mime||blob.size!==f.size)throw Error();
      if(f.mime.startsWith('image/')){
        const image=await createImageBitmap(blob);
        if(c.signal.aborted){image.close();return;}
        g.image=image;
      }else{
        const text=await blob.slice(0,65536).text();
        if(c.signal.aborted)return;
        g.pages=paginate(text+(blob.size>65536?'\n… Preview ends at 64 KiB. Open Tea House for the full file.':''),f.mime==='text/markdown',measure);
        if(atEnd)g.page=g.pages.length-1;
      }
      g.notice='';
    }catch{
      if(c.signal.aborted)return;
      g.notice='Cannot preview this file. Try Files or open Tea House.';
    }
    g.reading=false;paint();model.touch();
  }
  function turn(d){
    if(!canTurn())return;
    manual=true;
    const page=g.page+d;
    if(page>=0&&page<g.pages.length){g.page=page;paint();model.touch();return;}
    const items=g.files.filter(f=>!f.mime.startsWith('audio/'));
    if(items.length===1){g.page=d<0?g.pages.length-1:0;paint();model.touch();return;}
    const i=items.findIndex(f=>f.id===g.current?.id);
    select(items[(i+d+items.length)%items.length],true,d<0);
  }
  async function sync(s){
    const active=s.open&&s.stage==='chat'&&s.readStamp!==null?s.room:null;
    if(active!==room){clear();room=active;}
    if(!room||failedRead===s.entries||stamp===s.readStamp&&showing===s.presented)return;
    stamp=s.readStamp;showing=s.presented;
    index?.abort();const c=index=new AbortController();
    try{
      const v=await model.files(null,c.signal);
      if(c.signal.aborted)return;
      g.files=v.files;
      const pictures=g.files.filter(f=>!f.mime.startsWith('audio/'));
      const posted=pictures.find(f=>f.id===showing);
      const selected=pictures.find(f=>f.id===g.current?.id);
      const target=manual&&selected?selected:(posted||pictures.at(-1));
      if(target&&(target.id!==g.current?.id||(!g.reading&&g.notice)))select(target,manual&&!!selected);
      else if(!target){
        fetching?.abort();g.image?.close();
        Object.assign(g,{image:null,pages:[],current:null,page:0,notice:'',reading:false});paint();
      }else paint();
      failedRead=null;
    }catch{
      if(c.signal.aborted)return;
      if(!g.current){g.notice='Files unavailable. Refresh to retry.';paint();}
      failedRead=s.entries;stamp=null;
    }
    model.touch();
  }
  paint();model.listen(sync);
  return Object.assign(g,{label,canTurn,turn,select});
}

// Outside the baked receivers. Keep the upper image clear of the counter.
export function hangingScroll(T,scene,model,g,reduceMotion){
  const tex=new T.CanvasTexture(g.canvas);tex.colorSpace=T.SRGBColorSpace;
  tex.anisotropy=2;
  const mesh=new T.Mesh(new T.PlaneGeometry(4.70,2.72),new T.MeshBasicMaterial({map:tex,toneMapped:false}));
  mesh.name='Meeting scroll · only this viewer';
  const roller=new T.Mesh(new T.CylinderGeometry(.045,.045,4.82,16),new T.MeshStandardMaterial({color:0x985732,roughness:.48}));
  roller.rotation.z=Math.PI/2;
  scene.add(mesh,roller);mesh.visible=roller.visible=false;
  let fraction=0,previous=null,stamp=-1;
  function frame(time){
    const open=!!(model.state.open&&model.state.stage==='chat'&&model.state.room);
    if(!open&&!fraction)return false;
    const dt=previous===null?16:Math.max(0,Math.min(64,time-previous));previous=time;
    const old=fraction;
    fraction=reduceMotion.matches?+open:Math.min(1,Math.max(0,old+(open?1:-1)*dt/590));
    if(fraction===old&&stamp===g.serial)return false;
    const progress=fraction*fraction*(3-2*fraction);
    const cloth=2.72*progress;
    mesh.visible=roller.visible=fraction>0;
    mesh.position.set(0,3.28-cloth/2,-4.965);mesh.scale.y=progress;
    roller.position.set(0,3.28-cloth,-4.952);
    tex.repeat.y=progress;tex.offset.y=1-progress;
    if(stamp!==g.serial){stamp=g.serial;tex.needsUpdate=true;}
    mesh.updateMatrixWorld();return true;
  }
  function activate(uv){
    if(fraction!==1||!g.canTurn()||!uv||uv.y<.57)return false;
    if(uv.x<side||uv.x>1-side){g.turn(uv.x<side?-1:1);return true;}
    return false;
  }
  return {mesh,frame,activate};
}
