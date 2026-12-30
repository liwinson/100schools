import {publicGarden} from './together.js';
import {defaultPalette} from './guest-room.mjs';
import {wispCloud} from './wisps.js';
import {hearing} from './hearing.js';
import {score,pieces} from './score.js';

const $=id=>document.getElementById(id);
const el=(tag,text,cl='')=>{const o=document.createElement(tag);o.textContent=text;o.className=cl;return o};
function button(text,run,label=text){
 const o=el('button',text);o.type='button';o.onclick=run;o.setAttribute('aria-label',label);return o;
}
export const colours=['#70ead4','#ffd58b','#c5acff','#a7ceff','#fd887b','#e7ff95','#ff9dd6','#f5eecc','#8a8bff','#fdaa52','#ed5a72','#2f99ca'];
export function commonsChat({anchor,refresh,stop,isXR,available=true,focus,atlas,announce}){
 let storage,mode='solo',paused=false,hidden=false,prior=[],names='',revision=0,audio,player,cloak='';
 try{storage=window.localStorage}catch{}
 const list=$('public-list'),panel=$('public-window'),label=$('public-draft');
 const cloud=wispCloud();
 const garden=publicGarden({origin:location.origin,storage,getAnchor:anchor,onMove:()=>{refresh();},
    onAudio:(...args)=>audio.received(...args),onLine:line=>audio.ring(line),onChange:change});
 const s=garden.state;
 const colors=[$('hue-core'),$('hue-left'),$('hue-right')];
 const scorebook=score(render,storage,available||!!globalThis.DreamOffline);
 // Start only after browser activation. Do not join a room or enable the
 // microphone. A first press of the note is a mute, even on a touch screen.
 const starts=['pointerdown','pointerup','keydown','click'];
 function firstIntent(e){
   if(!e.isTrusted||e.isComposing||e.metaKey||e.ctrlKey||e.altKey)return;
   if(e.type==='pointerdown'&&e.pointerType!=='mouse')return;
   if(e.type==='keydown'&&['Shift','Alt','Control','Meta','Escape'].includes(e.key))return;
   if(e.button>0||e.target?.closest?.('#music-switch'))return;
   for(const type of starts)window.removeEventListener(type,firstIntent,true);
   scorebook.unlock();
 }
 for(const type of starts)window.addEventListener(type,firstIntent,true);
 player=scorebook.state;
 audio=hearing(garden,{duck:scorebook.duck,paused:()=>paused||hidden,anchor,update:render});
 const h=audio.state;
 function change(){
   if(mode!==s.mode){
     mode=s.mode;
     if(mode==='live')audio.sync();
     else {audio?.boundary();if(h.playing)audio.hush();label.value='';}
   }
   audio?.update();render();
 }
 function render(){
   revision++;refresh();
   if(!player||!audio)return;
   const live=s.mode==='live';
   const together=live&&!paused&&!hidden;
   const open=!!(s.open&&!paused&&!hidden&&!isXR());
   const waiting=s.mode==='joining'||s.mode==='offline';
   const off=h.mic==='off',broadcast=h.mic==='live';
   const title=live?'Guest '+s.self.name:waiting?'Connecting…':s.mode==='full'?'Campus full':s.mode==='limited'?'Please try later':'Visit together';
   const hint=live?'Everyone on campus can see this chat.':'Enter as a guest with a generated name. Your wisp shares your approximate location. Anyone can listen to nearby voices. Your mic starts off.';
   const showPanel=open&&available;
   $('public-toggle').hidden=!available;
   $('public-toggle').setAttribute('aria-expanded',String(showPanel));
   $('public-toggle').setAttribute('aria-label',live?'Campus chat, '+(s.people.size+1)+' visitors':'Public campus chat');
   $('public-name').textContent=title;
   $('public-context').textContent=live?'CAMPUS · '+(1+s.people.size)+' HERE':'PUBLIC CAMPUS';
   $('public-toggle-text').textContent=s.unread?'Chat · '+s.unread:live?'Chat · '+(s.people.size+1):'Chat';
   $('public-hint').textContent=hint;
   $('public-hint').hidden=live;
   panel.hidden=!showPanel;
   $('public-join').hidden=live||waiting;
   $('public-leave').hidden=!live&&!waiting;
   $('public-leave').textContent=live?'Leave public chat':'Cancel';
   $('public-send').hidden=list.hidden=$('social-actions').hidden=!live;
   $('public-note').textContent=s.note||h.note||(waiting?'Connecting to Dream…':'');
   $('public-note').hidden=!$('public-note').textContent;
   $('music-switch').hidden=!available&&!globalThis.DreamOffline;
   $('music-switch').setAttribute('aria-pressed',String(player.on));
   $('music-switch').title=(player.on?'Pause':'Play')+' music · '+pieces[player.piece];
   $('music-switch').setAttribute('aria-label',$('music-switch').title);
   $('score-volume').value=String(Math.round(player.mix*100));
   $('now-playing').textContent=player.note||pieces[player.piece]+(player.on?'':' · off');
   $('mic-shortcut').hidden=!together||!broadcast&&off;
   $('mic-shortcut').textContent=broadcast?(h.speaking?'● Speaking · mute':'● Mic on · mute'):'Cancel mic';
   $('public-mic').textContent=broadcast?'Mute mic':off?'Mic off · start':'Cancel mic';
   $('public-mic').setAttribute('aria-pressed',String(broadcast));
   $('public-ears').textContent=h.hear?'Voices on':'Voices off';
   $('public-ears').setAttribute('aria-pressed',String(h.hear));
   $('public-read').textContent=h.read?'Read aloud on':'Read aloud off';
   $('public-read').setAttribute('aria-pressed',String(h.read));
   $('public-bell').textContent=h.bell?'Chime on':'Chime off';
   $('public-bell').setAttribute('aria-pressed',String(h.bell));
   $('public-stop').hidden=!h.playing;
   $('public-speaker').textContent=together&&h.who?'Speaking · '+h.who:'';
   $('public-speaker').hidden=!together||!h.who;
   const talking=h.speaking?'voice':broadcast?'live':'';
   for(const key of ['public-toggle','guest-portrait']){
     const item=$(key);item.dataset.voice=talking;
     if(s.self?.flash>performance.now()&&!item.classList.contains('flash')){
       item.classList.add('flash');setTimeout(()=>item.classList.remove('flash'),2240);
     }
   }
   colors.forEach((o,i)=>{if(o.value!==s.colours[i])o.value=s.colours[i];document.documentElement.style.setProperty('--glow'+i,s.colours[i])});
   const seen=showPanel&&live?s.lines:[];
   if(prior.length!==seen.length||prior[0]!==seen[0]||prior.at(-1)!==seen.at(-1)||!list.childElementCount){
     const stick=list.scrollHeight-list.scrollTop-list.clientHeight<94||!prior.length||seen.at(-1)?.by===s.self?.id;
     list.replaceChildren();
     for(const record of seen){
       const li=el('li',''),t=el('div',''),name=el('strong',record.by===s.self?.id?'You':'Guest '+record.name);
       const dot=el('i','');dot.style.backgroundColor=record.tint;name.prepend(dot);
       const stamp=el('time',new Date(record.at).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}));
       t.append(name,stamp,button('Listen',()=>audio.speak(record,true),'Read this message aloud'));
       if(record.by!==s.self?.id)t.append(button('Mute',()=>garden.mute(record.by),'Mute guest '+record.name));
       const body=el('p',record.body);body.dir='auto';
       li.append(t,body);list.append(li);
     }
     if(!seen.length&&showPanel&&live)list.append(el('li','It’s quiet. Say hello to the campus.','waiting'));
     if(stick)list.scrollTop=list.scrollHeight;
     prior=[...seen];
   }
   const signature=showPanel&&live?[...s.people.values()].map(p=>p.id+':'+s.muted.has(p.id)+':'+!!p.mic).join(','):'';
   if(signature!==names){
     const all=$('public-guests');all.replaceChildren();
     for(const p of s.people.values()){
       const row=el('div','');
       row.append(el('span','Guest '+p.name+(p.mic?' · mic':'')),button(s.muted.has(p.id)?'Unmute':'Mute',()=>garden.mute(p.id)));
       all.append(row);
     }
     if(!showPanel)all.replaceChildren();
     names=signature;
   }
   $('public-roster').hidden=!signature;
 }
 function toggle(open=!s.open){
   if(!available||paused||hidden)return;
   if(open)stop();
   garden.show(open);
   if(!isXR()){if(open)(s.mode==='live'?label:$('public-join')).focus({preventScroll:true});else focus();}
 }
 function join(){if(paused||hidden||!available)return;audio.unlock();garden.join()}
 function leave(){audio.silence();garden.leave();toggle(false);}
 function pause(value,background=false){
   const was=paused||hidden;
   if(background)hidden=value;else paused=value;
   if((paused||hidden)===was)return;
   if(paused||hidden){
     audio.silence();garden.show(false);label.value='';
     garden.suspend(true);
   }else{
     if(s.mode==='paused')audio.unlock();
     garden.suspend(false);
   }
   scorebook.pause(paused||hidden);render();
 }
 $('quick-map').onclick=atlas;
 $('music-switch').onclick=()=>{scorebook.toggle();announce((player.on?'Playing · ':'Music off · ')+pieces[player.piece]);};
 $('score-volume').oninput=e=>scorebook.volume(e.target.valueAsNumber/100);
 $('public-toggle').onclick=()=>toggle();
 $('public-close').onclick=()=>toggle(false);
 $('public-join').onclick=join;
 $('public-leave').onclick=leave;
 $('public-mic').onclick=audio.mic;$('mic-shortcut').onclick=audio.off;
 $('public-ears').onclick=()=>audio.hear(!h.hear);
 $('public-read').onclick=()=>audio.read(!h.read);
 $('public-stop').onclick=()=>{audio.read(false);audio.hush()};
 $('public-bell').onclick=audio.bell;
 $('public-send').onsubmit=e=>{
    e.preventDefault();
    if(garden.say(label.value)){label.value='';label.focus({preventScroll:true})}
 };
 panel.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();toggle(false)}};
 for(const c of colors)c.oninput=()=>garden.style(colors.map(c=>c.value));
 $('wisp-reset').onclick=()=>garden.style(defaultPalette);
 const tab=$('wisp-style');
 $('guest-portrait').onclick=()=>{tab.open=!tab.open;if(tab.open)tab.scrollIntoView({block:'nearest'})};
 window.addEventListener('pagehide',()=>pause(true,true));
 window.addEventListener('pageshow',()=>pause(document.hidden,true));
 document.addEventListener('visibilitychange',()=>pause(document.hidden,true));
 setInterval(()=>audio.update(),160);
 render();
 return {garden,score:scorebook,audio,join,leave,toggle,pause,cloud,render,get revision(){return revision},
   travel(){const there=anchor()?.[0];
     if(cloak!==there){audio.boundary();cloak=there;}
     garden.anchor(true);
   },
   step(scene,pose,time,reduce){
     return cloud.update(scene,anchor()?.[0],pose,s,time,reduce);
   }};
}
