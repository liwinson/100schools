// Spatial chat stays where the visitor opened it. Selecting controls never moves the rig.
export function createXRChat(THREE, scene, model, tools = {}) {
  const {input, gallery, voice} = tools;
  const width = 1024, height = 720;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { alpha: false });
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = texture.magFilter = THREE.LinearFilter;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.02, 1.02 * height / width),
    new THREE.MeshBasicMaterial({ map: texture, fog:false, transparent: true, toneMapped: false, depthTest: false, depthWrite: false })
  );
  mesh.name = 'Tea House meeting terminal';
  mesh.userData.xrChat = true;
  mesh.renderOrder = 10000;
  mesh.visible = false;
  scene.add(mesh);

  const ink = '#f9f0d8', muted = '#c2ccbb', gold = '#d7b882';
  const paper = '#172824', card = '#233c34', key = '#344b40', rim = '#62776a';
  const position = new THREE.Vector3();
  const direction = new THREE.Vector3();
  const lastDirection = new THREE.Vector3(0, 0, -1);
  let hits = [], cachedRows = [], revision = -1, dirty = true;
  let stage = '', roomId = '', page = 0, endLine = null;
  let filePage = 0, browse = '', aside = false, relocated = false;
  const facing = new THREE.Vector3(), origin = new THREE.Vector3();
  function reposition(){
    direction.copy(facing);
    if(aside){
      // Shift away from the bearing of the tea medallion, from either end of the table.
      const side=facing.x*(-4.965-origin.z)+facing.z*origin.x;
      direction.applyAxisAngle(new THREE.Vector3(0,1,0),side<0?-Math.PI*.28:Math.PI*.28);
    }
    position.copy(origin).addScaledVector(direction,1.04);position.y -= .055;
    mesh.position.copy(scene.worldToLocal(position));mesh.lookAt(origin);mesh.updateMatrixWorld();
    relocated = aside;
  }
  let keyboardOpen = false, shift = false, symbols = false;

  function fill(x, y, w, h, color, border) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
    if (border) {
      ctx.strokeStyle = border; ctx.lineWidth = 1.5;
      ctx.strokeRect(x + .75, y + .75, w - 1.5, h - 1.5);
    }
  }
  const font = (size, bold = false) => (bold ? '600 ' : '400 ') + size + 'px system-ui, sans-serif';
  function print(value, x, y, size = 23, color = ink, bold = false) {
    ctx.font = font(size, bold); ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = color; ctx.fillText(value, x, y);
  }
  function fit(value, room, fromEnd = false) {
    const s = String(value || '');
    if (ctx.measureText(s).width <= room) return s;
    const chars = Array.from(s);
    const prefix = n => fromEnd ? '…' + chars.slice(chars.length - n).join('') : chars.slice(0, n).join('') + '…';
    let left = 0, right = chars.length;
    while (left < right) {
      const mid = Math.ceil((left + right) / 2);
      if (ctx.measureText(prefix(mid)).width <= room) left = mid;
      else right = mid - 1;
    }
    return prefix(left);
  }
  function button(x, y, w, h, label, act, selected = false, disabled = false) {
    fill(x, y, w, h, selected ? '#b8cca6' : key, rim);
    ctx.font = font(22, true);
    const name = fit(label, w - 14);
    print(name, x + (w - ctx.measureText(name).width) / 2, y + h / 2, 22, disabled ? '#91a193' : selected ? paper : ink, true);
    if (!disabled) hits.push({ x, y, w, h, act });
  }
  function wrap(value, available) {
    ctx.font = font(22);
    const result = [];
    for (const para of String(value || '').split(/\r?\n/)) {
      let line = '';
      for (const word of para.match(/\s+|\S+/gu) || []) {
        if (!line && !word.trim()) continue;
        if (line && ctx.measureText(line + word).width > available) {
          result.push(line.trimEnd()); line = '';
        }
        if (!line && !word.trim()) continue;
        if (ctx.measureText(word).width <= available) line += word;
        else for (const char of word) {
          if (line && ctx.measureText(line + char).width > available) {
            result.push(line); line = '';
          }
          line += char;
        }
      }
      result.push(line.trimEnd());
    }
    return result;
  }
  function keyboard(s) {
    const symbolRows = ['!@#$%^&*()', '-_=+[]{}\\|', ";:'\",.<>/?", '~' + String.fromCharCode(96)];
    const rows = symbols ? symbolRows : ['1234567890', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
    rows.forEach((row, j) => {
      const chars = Array.from(shift && !symbols ? row.toUpperCase() : row);
      const left = (width - chars.length * 98 + 8) / 2;
      chars.forEach((c, i) => button(left + i * 98, 391 + j * 53, 90, 46, c,
        () => model.setDraft(model.state.draft + c), false, s.busy));
    });
    button(24, 609, 142, 53, 'Shift', () => { shift = !shift; dirty = true; }, shift, symbols || s.busy);
    button(174, 609, 138, 53, symbols ? 'ABC' : '#+=', () => { symbols = !symbols; dirty = true; }, symbols, s.busy);
    button(320, 609, 317, 53, 'Space', () => model.setDraft(model.state.draft + ' '), false, s.busy);
    button(645, 609, 165, 53, 'Delete', () => model.setDraft(Array.from(model.state.draft).slice(0, -1).join('')), false, s.busy);
    button(818, 609, 182, 53, 'Hide keys', () => { keyboardOpen = false; dirty = true; });
  }

  function header(s) {
    fill(0, 0, width, height, paper);
    fill(0, 0, width, 5, gold);
    const heading = s.stage === 'connect' ? 'Connect to Tea House' : s.stage === 'rooms' ? 'Tea House meetings' : s.room?.title || 'Meeting';
    ctx.font = font(30, true);
    print(fit(heading, s.stage === 'chat' ? 430 : 512), 24, 43, 30, ink, true);
    button(875, 17, 125, 51, 'Close', () => model.close());
    if (s.stage === 'connect') button(730, 17, 130, 51, 'Back', () => model.back());
    if (s.stage === 'rooms') {
      button(519, 17, 169, 51, 'Refresh', () => model.refresh(), false, s.busy);
      button(701, 17, 160, 51, s.member ? 'Disconnect' : 'Connect',
        () => s.member ? model.disconnect() : model.beginConnect(), !s.member);
    }
    if (s.stage === 'chat') {
      button(475, 17, 128, 51, 'Meetings', () => model.back());
      button(612, 17, 123, 51, 'Refresh', () => model.refresh(), false, s.busy);
      button(744, 17, 117, 51, s.member ? 'Leave' : 'Connect',
        () => s.member ? model.leave() : model.beginConnect(), !s.member, s.busy);
    }
    // Render only fixed, nonsensitive error descriptions during credential entry.
    const status = s.stage === 'connect' ?
      (s.busy ? 'Connecting…' : s.status ? 'Connection unsuccessful. Check the passcode or try again.' : '') :
      s.status;
    ctx.font = font(19); print(fit(status, 970), 25, 91, 19, muted);
  }
  function rooms(s) {
    const pages = Math.max(1, Math.ceil(s.rooms.length / 7));
    page = Math.min(page, pages - 1);
    if (!s.rooms.length) print(s.busy ? 'Loading meetings…' : 'No meetings available.', 29, 151, 24, muted);
    s.rooms.slice(page * 7, page * 7 + 7).forEach((r, i) => {
      const y = 115 + i * 67;
      fill(24, y, 976, 57, card, rim);
      ctx.font = font(25, true);
      print(fit(r.title || 'Untitled meeting', 750), 43, y + 29, 25, ink, true);
      print(s.member ? 'Join table  ›' : 'Read  ›', 857, y + 29, 21, gold, true);
      if (!s.busy) hits.push({ x: 24, y, w: 976, h: 57, act: () => model.selectRoom(r.id) });
    });
    button(24, 631, 175, 55, 'Previous', () => { page--; dirty = true; }, false, page === 0);
    print('Page ' + (page + 1) + ' of ' + pages, 426, 659, 22, muted);
    button(825, 631, 175, 55, 'Next', () => { page++; dirty = true; }, false, page >= pages - 1);
  }
  function history(s, fieldY) {
    const h = fieldY - 126;
    fill(24, 110, 798, h, card);
    const capacity = Math.max(1, Math.floor((h - 16) / 29));
    cachedRows = s.entries.map((entry, i) => {
      const p = cachedRows[i];
      if (p && p.id === entry.id && p.author === entry.author && p.text === entry.text) return p;
      return { ...entry, lines: wrap((entry.author || 'Guest') + '   ' + entry.text, 756) };
    });
    const lines = cachedRows.flatMap(r => r.lines);
    const end = endLine === null ? lines.length : Math.min(lines.length, Math.max(capacity, endLine));
    const start = Math.max(0, end - capacity);
    if (!lines.length) print(s.busy ? 'Loading messages…' : 'No messages yet.', 42, 139, 23, muted);
    lines.slice(start, end).forEach((l, i) => print(l, 42, 132 + i * 29, 22));
    button(836, 115, 164, 50, 'Older', () => { endLine = Math.max(capacity, end - capacity); dirty = true; }, false, start === 0);
    button(836, 176, 164, 50, 'Newer', () => {
      const n = end + capacity; endLine = n >= lines.length ? null : n; dirty = true;
    }, false, end >= lines.length);
  }
  function filePanel(){
    const files = gallery.files.slice().reverse();
    const last = Math.max(0,Math.ceil(files.length/6)-1);
    filePage=Math.min(last,filePage);
    if(browse==='zoom'){
      ctx.drawImage(gallery.canvas,58,108,908,526);
      if(gallery.canTurn()){
        hits.push({x:58,y:108,w:154,h:224,act:()=>gallery.turn(-1)},
          {x:812,y:108,w:154,h:224,act:()=>gallery.turn(1)});
      }
      button(24,644,252,56,'‹ Previous',()=>gallery.turn(-1),false,!gallery.canTurn());
      button(290,644,202,56,'Files',()=>{browse='files';dirty=true;});
      button(506,644,215,56,'Chat',()=>{browse='';dirty=true;});
      button(735,644,265,56,'Next ›',()=>gallery.turn(1),false,!gallery.canTurn());
      return;
    }
    print('Pick a file for your wall. Audio plays here.',28,139,23,gold);
    files.slice(filePage*6,filePage*6+6).forEach((f,i)=>{
      const audio=f.mime.startsWith('audio/'), y=173+65*i;
      const current=audio?voice.playing===f.id:f.id===gallery.current?.id;
      fill(24,y,976,57,current?key:card,rim);
      ctx.font=font(23);print(fit(f.name,735),44,y+29);
      print(audio?(current?'Stop':'Play'):'Project  ›',836,y+29,22,gold,true);
      hits.push({x:24,y,w:976,h:57,act:()=>{
        gallery.select(f);
        if(!audio){browse='';keyboardOpen=false;}
        dirty=true;
      }});
    });
    if(!files.length)print('No supported files sent yet.',28,210,24,muted);
    if(last){
      button(24,570,240,53,'‹ Newer files',()=>{filePage--;dirty=true;},false,!filePage);
      print((filePage+1)+' / '+(last+1),472,597);
      button(758,570,242,53,'Older files ›',()=>{filePage++;dirty=true;},false,filePage===last);
    }
    button(24,640,474,58,'Back to chat',()=>{browse='';dirty=true;});
    button(510,640,490,58,'Close-up',()=>{browse='zoom';dirty=true;},false,!gallery.current);
  }
  function voicePanel(s){
    const active=voice.phase==='recording',ready=voice.phase==='ready';
    print(voice.label(),30,587,26,active?'#ffac8b':gold,true);
    if(active)button(24,625,630,66,'Stop recording',voice.stop,true);
    if(ready){
      button(24,625,299,66,voice.playing?'Stop playback':'Listen',()=>voice.listen());
      button(333,625,321,66,'Send voice note',voice.send,true,s.busy);
    }
    if(voice.phase!=='sending')button(669,625,331,66,'Discard',voice.cancel);
  }
  function draw(s) {
    hits = []; header(s);
    if (s.stage === 'rooms') { rooms(s); return; }
    if (s.stage !== 'chat' && s.stage !== 'connect') return;
    if (s.stage==='chat' && browse && gallery){filePanel();return;}
    const recording = voice && voice.phase!=='idle';
    const fieldY = keyboardOpen ? 321 : 630;
    if (s.stage === 'chat') {
      history(s, recording ? 548 : fieldY);
      if(recording){voicePanel(s);return;}
      if(gallery){
        button(836,237,164,54,'Files  '+gallery.files.length,()=>{browse='files';filePage=0;keyboardOpen=false;dirty=true;},true);
        if(!keyboardOpen){
          button(836,308,164,54,aside?'Center chat':'Move aside',()=>{aside=!aside;dirty=true;});
          if(s.member&&voice)button(836,395,164,64,'Voice note',voice.record,false,s.busy);
          if(s.member&&input?.supported())button(836,472,164,54,'ABC keys',()=>{keyboardOpen=true;dirty=true;});
          if(voice?.playing)button(836,548,164,54,'Stop audio',()=>voice.listen({id:voice.playing}));
        }
      }
      if (!s.member) {
        print('Reading as a guest. Connect to join and reply.', 27, 655, 22, muted);
        return;
      }
    } else {
      print('Your full individual API passcode goes through Dream to Tea House', 27, 145, 23);
      print('and stays in memory for this visit.', 27, 181, 23);
      print('Select the passcode field to type.', 27, 231, 21, muted);
      if(input?.supported()&&!keyboardOpen)button(24,285,310,58,'Use controller keys',()=>{keyboardOpen=true;dirty=true;});
    }
    const password = s.stage === 'connect', value = s.draft;
    const shown = password ? (value ? '•'.repeat(Math.min(Array.from(value).length, 28)) : 'Individual API passcode') : (value || (input?.supported()?'Tap for Quest keyboard · use its mic to dictate':'Write a message…'));
    fill(24, fieldY, 777, 54, card, rim);
    ctx.font = font(24); print(fit(shown, 741, true), 41, fieldY + 27, 24, value ? ink : muted);
    if (!s.busy) hits.push({ x: 24, y: fieldY, w: 777, h: 54, act: () => { keyboardOpen = !input?.open(); dirty = true; } });
    button(813, fieldY, 187, 54, password ? 'Connect' : 'Send',
      () => password ? model.connect(model.state.draft) : model.send(), true, s.busy || !value.trim());
    if (keyboardOpen) keyboard(s);
  }

  function hide() {
    input?.release();
    if (model.state.open) model.close();
    if (mesh.visible) {
      mesh.visible = false; hits = []; cachedRows = [];
      fill(0, 0, width, height, paper); texture.needsUpdate = true;
    }
    stage = ''; roomId = ''; revision = -1; dirty = true;
  }
  function update(viewerPos, viewerForward) {
    const s = model.state;
    if (!s.open) { if (mesh.visible) hide(); return; }
    if (!mesh.visible) {
      if (!viewerPos || !viewerForward) return;
      direction.copy(viewerForward); direction.y = 0;
      if (direction.lengthSq() > 1e-5) lastDirection.copy(direction.normalize());
      scene.updateWorldMatrix(true, false);
      origin.copy(viewerPos);facing.copy(lastDirection);aside=false;reposition();
      mesh.visible = true; dirty = true;
    }
    const nextId = s.room?.id || '';
    if (stage !== s.stage || roomId !== nextId) {
      stage = s.stage; roomId = nextId; keyboardOpen = stage === 'connect' && !input?.supported();
      aside=false;browse='';
      shift = symbols = false; endLine = null; page = 0; cachedRows = []; dirty = true;
    }
    if(aside!==relocated)reposition();
    if (dirty || s.revision !== revision) {
      draw(s); texture.needsUpdate = true; revision = s.revision; dirty = false;
    }
  }
  function activate(uv) {
    if (!mesh.visible || !model.state.open || !uv) return false;
    update(null, null);
    const x = uv.x * width, y = (1 - uv.y) * height;
    const h = hits.find(r => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
    if (!h) return false;
    h.act();
    update(null, null);
    return true;
  }
  return { mesh, update, activate, hide };
}
