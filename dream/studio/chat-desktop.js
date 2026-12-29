// Both the immersive panel and this dialog subscribe to the same visit.
export function bindMeetingWindow(model,isImmersive){
  const get=id=>document.getElementById(id);
  const dialog=get('meeting-window'),toggle=get('meeting-toggle');
  const code=get('meeting-code'),draft=get('message-draft');
  const transcript=get('message-list'),tables=get('table-list');
  let lastEntries=null,lastRooms=null,lastMember=null,stage=null;
  const commands={close:model.close,refresh:()=>model.refresh(),back:model.back,
    'connect-view':model.beginConnect,disconnect:model.disconnect,leave:model.leave};
  dialog.addEventListener('click',e=>{
    const button=e.target.closest('button[data-action]');
    if(button)commands[button.dataset.action]?.();
  });
  dialog.addEventListener('cancel',e=>{e.preventDefault();model.close();});
  toggle.onclick=model.toggle;
  get('meeting-connect').onsubmit=e=>{e.preventDefault();model.connect(code.value);};
  get('meeting-compose').onsubmit=e=>{e.preventDefault();model.send();};
  code.oninput=()=>model.setDraft(code.value);
  draft.oninput=()=>model.setDraft(draft.value);
  function paint(s){
    const visible=s.open&&!isImmersive();
    toggle.setAttribute('aria-expanded',String(visible));
    if(!visible){
      if(dialog.open)dialog.close();
      code.value='';draft.value='';transcript.replaceChildren();tables.replaceChildren();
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
    get('meeting-chat').hidden=!reading;get('meeting-compose').hidden=!s.member;
    get('meeting-status').textContent=s.status;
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
  return ()=>paint(model.state);
}
