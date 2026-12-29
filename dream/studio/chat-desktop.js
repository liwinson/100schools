// Both the immersive panel and this dialog subscribe to the same visit.
export function bindMeetingWindow(model,isImmersive,{gallery,voice}){
  let oldFiles,shown=false,zoom=false,picking;
  const action=name=>dialog.querySelector('[data-action="'+name+'"]');
  const get=id=>document.getElementById(id);
  const dialog=get('meeting-window'),toggle=get('meeting-toggle');
  const code=get('meeting-code'),draft=get('message-draft');
  const transcript=get('message-list'),tables=get('table-list');
  let lastEntries=null,lastRooms=null,lastMember=null,stage=null;
  function wall(open,large=false){
    shown=open;zoom=large||document.body.dataset.ready==='text';
    if(shown)dialog.dataset.wall=zoom?'zoom':'wall';else delete dialog.dataset.wall;
    get('wall-strip').hidden=!shown;get('wall-preview').hidden=!zoom;
    action('zoom').textContent=zoom?'View wall':'Close-up';
    action('zoom').hidden=document.body.dataset.ready==='text';
    if(shown)action('chat').focus();
    else if(dialog.open)action('wall').focus();
    dialog.scrollTop=0;
    picking?.aim(shown&&!zoom);
  }
  get('wall-preview').append(gallery.canvas);
  gallery.canvas.addEventListener('click',e=>{
    const b=gallery.canvas.getBoundingClientRect();
    if(!shown||!zoom||e.clientY-b.top>.43*b.height)return;
    const x=(e.clientX-b.left)/b.width;
    if(x<.169||x>.831)gallery.turn(x<.169?-1:1);
  });
  const chooser=get('project-files');
  chooser.onchange=()=>{
    const file=gallery.files.find(f=>f.id===chooser.value);
    if(file)gallery.select(file);
    chooser.selectedIndex=0;
  };
  const commands={record:voice.record,finish:voice.stop,discard:voice.cancel,'send-clip':voice.send,
    listen:()=>voice.listen(),'stop-audio':()=>voice.listen({id:voice.playing}),
    wall:()=>wall(true),zoom:()=>wall(true,!zoom),chat:()=>wall(false),
    previous:()=>gallery.turn(-1),next:()=>gallery.turn(1),close:model.close,refresh:()=>model.refresh(),back:model.back,
    'connect-view':model.beginConnect,disconnect:model.disconnect,leave:model.leave};
  dialog.addEventListener('click',e=>{
    if(shown&&!zoom&&e.target===dialog)picking?.tap(e);
    const button=e.target.closest('button[data-action]');
    if(button)commands[button.dataset.action]?.();
  });
  dialog.addEventListener('cancel',e=>{e.preventDefault();if(shown)wall(false);else model.close();});
  dialog.addEventListener('keydown',e=>{
    if(!shown||!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();gallery.turn(e.key==='ArrowLeft'?-1:1);
  });
  toggle.onclick=model.toggle;
  get('meeting-connect').onsubmit=e=>{e.preventDefault();model.connect(code.value);};
  get('meeting-compose').onsubmit=e=>{e.preventDefault();model.send();};
  code.oninput=()=>model.setDraft(code.value);
  draft.oninput=()=>model.setDraft(draft.value);
  function paint(s){
    const visible=s.open&&!isImmersive();
    if(shown&&(!visible||s.stage!=='chat'))wall(false);
    toggle.setAttribute('aria-expanded',String(visible));
    if(!visible){
      if(dialog.open)dialog.close();
      code.value='';draft.value='';transcript.replaceChildren();tables.replaceChildren();
      if(oldFiles){oldFiles=null;chooser.replaceChildren();get('wall-name').textContent='';}
      lastEntries=lastRooms=lastMember=stage=null;
      return;
    }
    if(!dialog.open)dialog.showModal();
    const changed=s.stage!==stage;
    stage=s.stage;
    const rooms=stage==='rooms',connecting=stage==='connect',reading=stage==='chat';
    get('meeting-title').textContent=connecting?'Connect to Tea House':reading?s.room.title:'Meetings';
    get('meeting-identity').textContent=s.member?s.member.name:'Tea House · guest';
    get('meeting-rooms').hidden=!rooms;get('meeting-connect').hidden=!connecting;
    get('meeting-chat').hidden=!reading;
    get('meeting-status').textContent=s.status;
    const idle=voice.phase==='idle',ready=voice.phase==='ready';
    get('meeting-compose').hidden=!s.member||!idle;
    get('record-voice').hidden=!s.member||idle;
    get('voice-label').textContent=voice.label();
    action('finish').hidden=voice.phase!=='recording';
    action('discard').hidden=voice.phase==='sending';
    action('listen').hidden=action('send-clip').hidden=!ready;
    action('listen').textContent=voice.playing?'Stop playback':'Listen';
    action('send-clip').disabled=action('record').disabled=s.busy;
    action('stop-audio').hidden=!voice.playing||!idle;
    get('file-tray').hidden=!idle;
    get('wall-name').textContent=gallery.label();
    action('previous').disabled=action('next').disabled=!gallery.canTurn();
    if(oldFiles!==gallery.files){
      oldFiles=gallery.files;
      chooser.replaceChildren(new Option(oldFiles.length?'Files · '+oldFiles.length:'No files yet',''));
      for(const f of oldFiles.slice().reverse())chooser.add(new Option((f.mime.startsWith('audio/')?'Play · ':'Project · ')+f.name,f.id));
      chooser.disabled=!oldFiles.length;
    }
    for(const b of dialog.querySelectorAll('[data-action="connect-view"]'))b.hidden=!!s.member;
    dialog.querySelector('[data-action="disconnect"]').hidden=!s.member;
    dialog.querySelector('[data-action="leave"]').hidden=!s.member;
    if(code.value!==(connecting?s.draft:''))code.value=connecting?s.draft:'';
    if(draft.value!==(reading?s.draft:''))draft.value=reading?s.draft:'';
    get('meeting-connect').querySelector('button:not([type])').disabled=s.busy||!s.draft.trim();
    get('meeting-compose').querySelector('button').disabled=s.busy||!s.draft.trim();
    if(rooms && (s.rooms!==lastRooms||s.member!==lastMember||changed)){
      lastRooms=s.rooms;lastMember=s.member;tables.replaceChildren();
      for(const room of s.rooms){
        const row=document.createElement('div'),name=document.createElement('strong'),open=document.createElement('button');
        name.textContent=room.title;open.textContent=s.member?'Join':'Read';
        open.title=open.textContent+' '+room.title;open.type='button';open.onclick=()=>model.selectRoom(room.id);
        row.append(name,open);tables.append(row);
      }
      if(!s.rooms.length&&!s.busy)tables.textContent='No tables available.';
    }
    if(reading&&s.entries!==lastEntries){
      const nearEnd=transcript.scrollHeight-transcript.scrollTop-transcript.clientHeight<36;
      lastEntries=s.entries;transcript.replaceChildren();
      for(const entry of s.entries){
        const li=document.createElement('li'),by=document.createElement('strong'),message=document.createElement('span');
        by.textContent=entry.author;message.textContent=entry.text;li.append(by,message);transcript.append(li);
      }
      if(!s.entries.length)transcript.textContent='No recent messages.';
      if(changed||nearEnd)transcript.scrollTop=transcript.scrollHeight;
    }
    if(changed&&connecting)code.focus();
  }
  model.listen(paint);paint(model.state);
  return controls=>{if(controls)picking=controls;paint(model.state);};
}
