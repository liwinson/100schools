// The Quest folio is a world-locked panel. It uses the same shelf records,
// trial descriptions and public guest session as the ordinary web page.
// The members' terminal and its system-keyboard buffer stay separate.
import {groups} from '../campus/portals.js';
import {titleOf,atlasImage,links} from './map.js';
import {racks} from '../library/catalog.mjs';
import {pieces} from '../social/score.js';
import {colours} from '../social/window.js';
import {defaultPalette} from '../social/guest-room.mjs';
import {questInput} from '../meeting-input.js';

const width=1200,height=820;
const cream='#f3e5c8',gold='#f8c880',quiet='#b1cdc2',sea='#87ecda',ink='#173a34';
const clamp=(v,min,max)=>Math.max(min,Math.min(v,max));
const tone=(colour)=>colour==='#2f99ca'||colour==='#8a8bff'?cream:ink;

// Wrap once per opened edition or archive section. Chunk extremely long unbroken words (URLs,
// formulae, text without spaces) before measuring. Preserve all code points.
export function foldLines(value,measure,limit){
 const out=[];
 for(const p of value){
   let line='';
   for(let word of p.match(/\S+\s*|\s+/gu)||[]){
      if(line&&measure(line+word.slice(0,160))>limit){out.push(line.trimEnd());line=''}
      if(word.length>160||measure(word)>limit){
        const a=Array.from(word);
        for(let k=0;k<a.length;){
          let lo=1,hi=Math.min(160,a.length-k);
          while(lo<hi){
            const i=Math.ceil((lo+hi)/2);
            if(measure(a.slice(k,k+i).join(''))<=limit)lo=i;else hi=i-1;
          }
          line=a.slice(k,k+lo).join('');k+=lo;
          if(k<a.length){out.push(line.trimEnd());line=''}
        }
      }else line+=word;
   }
   if(line.trim())out.push(line.trimEnd());
   out.push('');
 }
 if(out.at(-1)==='')out.pop();
 return out;
}
function paper(T,w,h,metres,name){
 const page=document.createElement('canvas');page.width=w;page.height=h;
 const ctx=page.getContext('2d',{alpha:false});
 const tex=new T.CanvasTexture(page);
 tex.generateMipmaps=false;tex.minFilter=tex.magFilter=T.LinearFilter;
 tex.colorSpace=T.SRGBColorSpace;
 const mesh=new T.Mesh(new T.PlaneGeometry(metres,metres*h/w),
    new T.MeshBasicMaterial({map:tex,fog:false,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));
 mesh.name=name;mesh.visible=false;mesh.frustumCulled=false;// Composite after sky, cloud banks, wisps and petals, without writing scene depth.
 mesh.renderOrder=10000;
 return {mesh,tex,ctx};
}
export function campusFolio(T,{desk,social,visit,atlas,session,offline=false,meeting,talkOnly=false,directory=[],findCompanion,kiln}){
 const {mesh,tex,ctx:g}=paper(T,width,height,1.24,'Campus folio');
 const icon=paper(T,370,72,.327,'Guest microphone');
 const garden=social.garden,s=garden.state,a=social.audio,h=a.state,score=social.score,m=score.state;
 const model={state:{stage:'public',open:false,draft:''},listen(){},setDraft(v){
    this.state.draft=Array.from(v).slice(0,320).join('');dirty=true;
 }};
 const keyboard=questInput(model,session,document,'Public campus message');
 const forward=new T.Vector3(),axis=new T.Vector3(),right=new T.Vector3();
 let mode='',dirty=true,center=true,oldRev=-1,showIcon='',mapArt,failed=false,roster=0,part=0,leaf=0,group=0,mapSheet=true;
 let current,edition,lines,thread,chatIndex=0,sheet=0,editCaps=false,digits=false,slot=0,warn='';
 let actions=[];
 let moment=null,cue='',newWheel=false;
 function close(){
   if(!mode)return;
   const done=moment;
   moment=null;cue='';
   if(!done){
     keyboard.release();model.state.draft='';model.state.open=false;
     if(s.open)social.toggle(false);
     if(desk.state.open)desk.close();
   }
   mode='';thread=null;edition=lines=current=null;warn='';actions=[];center=true;mesh.visible=false;
   g.fillStyle=ink;g.fillRect(0,0,width,height);tex.needsUpdate=true;
   done?.close();
 }
 function open(next='map'){
    if(talkOnly)return;
    if(moment)close();
    const prior=mode;
    if(!mode){center=true;chatIndex=0;}
    if(next!=='write')keyboard.release();
    if(next!=='reading'&&desk.state.open)desk.close();
    mode=next;newWheel=mode==='kiln';
    model.state.open=mode==='write';
    if(offline&&['chat','write','roster','wisp','line'].includes(next))mode='sound';
    const chat=['chat','write','roster','line','wisp'].includes(mode);
    if(!offline&&chat!==s.open)social.toggle(chat);
    if(!chat||mode==='chat')thread=null;
    if(mode!=='reading'){edition=lines=null;leaf=part=0}
    if(mode==='reading'&&desk.state.data&&desk.state.data!==current){current=desk.state.data;leaf=0}
    if(mode==='map'&&!mapArt){
      atlasImage(atlas).then(b=>{mapArt=b;dirty=true}).catch(()=>{failed=true;mapSheet=false;dirty=true});
    }
    if(mode==='chat'&&prior!=='line')chatIndex=0;
    if(mode==='line'&&prior!=='line')sheet=0;
    if(mode==='roster')roster=0;
    warn='';dirty=true;
 }
 const font=(n,b=false,book=false)=>(b?'600 ':'400 ')+n+'px '+(book?'Georgia, serif':'system-ui,sans-serif');
 function rect(x,y,w,d,t,border,r=12){
   g.beginPath();if(r&&g.roundRect)g.roundRect(x,y,w,d,r);else g.rect(x,y,w,d);
   g.fillStyle=t;g.fill();
   if(border){g.strokeStyle=border;g.lineWidth=2;g.stroke()}
 }
 function txt(title,x,y,n=28,c=cream,w=1130,align='left',b=false,book=false,tail=false){
   const style=font(n,b,book);g.font=style;g.textAlign=align;g.textBaseline='middle';
   let label=String(title||'');
   if(g.measureText(label).width>w){
     const chars=Array.from(label);let lo=0,hi=chars.length;
     const slice=length=>tail?'…'+chars.slice(chars.length-length).join(''):chars.slice(0,length).join('')+'…';
     while(lo<hi){let k=Math.ceil((lo+hi)/2);if(g.measureText(slice(k)).width>w)lo=k;else hi=k-1;}
     label=slice(lo);
   }
   g.fillStyle=c;g.fillText(label,x,y);
 }
 function measure(text,w,n=29,book=false){
   g.font=font(n,false,book);
   return foldLines(Array.isArray(text)?text:[text],line=>g.measureText(line).width,w);
 }
 function zone(x,y,w,d,run){if(run)actions.push({x,y,w,d,run})}
 function button(x,y,w,d,label,run,accent=false,n=27){
   const on=!!run;
   rect(x,y,w,d,!on?'#142f2c':accent?sea:'#1a413b',on?accent?'#def7df':'#46756b':null);
   txt(label,x+w/2,y+d/2,n,!on?'#6d877d':accent?ink:cream,w-22,'center',true);
   zone(x,y,w,d,run);
 }
 function status(title,note){
   txt(title,33,132,34,cream,1120,'left',true,true);
   if(note)txt(note,33,178,25,quiet);
 }
 function pager(a,b,prev,next,label){
   button(647,716,153,73,'‹ Prev',a?prev:null);
   txt(label,895,754,25,gold,174,'center',true);
   button(989,716,179,73,'Next ›',b?next:null);
 }
 function tour(id){close();visit(id)}
 let peoplePage=0;
 function characters(){
   status('Find a character','Visit a nearby public stop. Point at a character and press the trigger to talk.');
   const pages=Math.ceil(directory.length/8);
   directory.slice(peoplePage*8,peoplePage*8+8).forEach((p,i)=>{
     const x=30+(i%2)*573,y=217+Math.floor(i/2)*118;
     rect(x,y,560,105,'#1a413b','#46756b');
     txt(p.name,x+18,y+32,28,cream,524,'left',true);
     txt(p.landmark,x+18,y+75,24,quiet,524);
     zone(x,y,560,105,()=>{close();findCompanion(p)});
   });
   button(30,716,234,73,'‹ Map',()=>open('map'));
   pager(peoplePage>0,peoplePage+1<pages,()=>peoplePage--,()=>peoplePage++,(peoplePage+1)+' / '+pages);
 }
 function map(){
   if(mapSheet&&mapArt){
     const factor=Math.min(1134/mapArt.naturalWidth,604/mapArt.naturalHeight);
     const w=mapArt.naturalWidth*factor,d=mapArt.naturalHeight*factor;
     const u=(width-w)/2,v=405-d/2;
     g.drawImage(mapArt,u,v,w,d);
     for(const [id,x,y,b,c] of links)zone(u+(x-b*.5)*w/100,v+(y-c*.5)*d/100,b*w/100,c*d/100,()=>tour(id));
     button(27,720,325,68,'All destinations',()=>{mapSheet=false},true);
     if(directory.length)button(828,720,337,68,'Characters',()=>{mode='characters'});
     if(kiln?.())button(369,720,442,68,'Make a cup',()=>open('kiln'));
     else txt('Tap a building to visit.',380,754,27,quiet,435);
     return;
   }
   const [,ids]=groups[group];
   status('Travel by destination',failed?'Illustration unavailable. Choose any destination.':'Select an area on the left, then a destination on the right.');
   for(const [i,[name]] of groups.entries())button(28,211+i*71,365,62,name,()=>{group=i},group===i,25);
   ids.forEach((id,i)=>button(419+i%2*380,211+Math.floor(i/2)*96,367,84,titleOf(id),()=>tour(id),false,26));
   if(directory.length)button(28,716,365,73,'Characters',()=>{mode='characters'});
   button(420,716,367,73,'Illustrated map',mapArt?()=>{mapSheet=true}:null);
   if(!offline)button(799,716,367,73,'Member meetings · A',()=>{close();meeting?.()});
 }
 function shelves(){
   status('The School Library','Public editions · The same book can be found at several desks.');
   Object.entries(racks).forEach(([id,[name]],i)=>{
     button(30+i%2*581,212+Math.floor(i/2)*97,556,82,name,()=>desk.shelf(id),false,30);
   });
   button(611,697,556,82,'Go to the Library',()=>tour('library'),true,29);
 }
 function reading(){
   const {detail:t,data:d,busy,text,trial}=desk.state;
   if(!text)edition=lines=null; // release the prior volume when returning to its card
   if(busy){status(t?.name||'Opening the shelf…','Fetching a public edition. You can close this window.');return}
   if(t&&text){
     if(edition!==text){
       edition=text;lines=measure(text.lines,1060,31,true);
       part=text.fromEnd?Infinity:0; // clamp to the prior section’s last page
     }
     const n=11,count=Math.max(1,Math.ceil(lines.length/n));
     part=clamp(part,0,count-1);
     const section=text.section||0,more=section+1<(text.parts?.length||0);
     txt(t.name,40,138,32,gold,text.parts?530:1110,'left',true,true);
     if(text.parts){
       button(584,104,201,63,'‹ Section',section?()=>desk.turnSection(section-1):null);
       txt((section+1)+' / '+text.parts.length,876,136,25,gold,169,'center',true);
       button(967,104,201,63,'Section ›',more?()=>desk.turnSection(section+1):null);
     }
     rect(31,178,1138,509,cream);
     for(let i=0;i<n;i++)txt(lines[part*n+i],65,213+i*44,31,ink,1070,'left',false,true);
     button(30,716,247,73,'‹ Book',()=>desk.back());
     button(293,716,264,73,'First page',section?()=>desk.turnSection(0):part?()=>{part=0}:null);
     pager(part||section,part+1<count||more,
       ()=>{if(part)part--;else desk.turnSection(section-1,true)},
       ()=>{if(part+1<count)part++;else desk.turnSection(section+1)},part+1+' / '+count);
     return;
   }
   if(t){
     const body=measure(t.about,1065,32,true);
     status(t.name,d?.title||'From the School');
     rect(30,211,1140,trial?262:470,cream);
     const n=trial?5:9;
     for(let i=0;i<n;i++)txt(body[i],66,253+46*i,32,ink,1070,'left',false,true);
     if(trial){
       button(32,500,141,79,'−',trial.value>trial.min?()=>desk.offset(-1):null);
       txt(trial.label+'  '+trial.value,598,541,31,gold,804,'center');
       button(1027,500,141,79,'+',trial.value<trial.max?()=>desk.offset(1):null);
       txt(trial.measure(trial.value),39,626,29,cream);
     }
     button(31,716,249,73,d?'‹ Shelf':'‹ Library',d?desk.back:()=>open('shelves'));
     if(t.branch)button(298,716,252,73,'Browse',()=>desk.shelf(t.branch),true);
     if(desk.canRead())button(567,716,277,73,t.key==='bench'?'Read recaps':t.edition?'Read 文言':'Read book',()=>desk.read(),true);
     if(desk.canRead(true))button(857,716,312,73,'Read in English',()=>desk.read(true),true);
     if(t.url&&!desk.canRead()&&!trial)txt('Full edition in browser',855,752,26,quiet,556,'center');
     return;
   }
   if(!d){shelves();return}
   status(d.title,(d.snapshot?'Saved index  ·  ':'')+(d.pages>1?'History '+d.page+' / '+d.pages+'  ·  ':'')+d.list.length+' here');
   const turns=Math.max(1,Math.ceil(d.list.length/6));
   leaf=clamp(leaf,0,turns-1);
   for(const [i,item] of d.list.slice(leaf*6,leaf*6+6).entries()){
      const y=210+i*81;
      rect(31,y,1137,72,'#19403a','#365c52');
      txt(item.name,53,y+36,29,cream,1035,'left',true);
      txt('›',1124,y+36,38,sea,48,'center');
      zone(31,y,1137,72,()=>desk.detail(item));
   }
   if(!d.list.length)txt(d.error?'The shelf is temporarily unavailable.':'No textbook editions published yet.',34,302,29,gold);
   if(d.pages>1){
      button(30,716,257,73,'Newer records',d.page>1?()=>desk.shelf(d.id,d.page-1):null);
      button(303,716,266,73,'Older records',d.page<d.pages?()=>desk.shelf(d.id,d.page+1):null);
   }else button(30,716,266,73,'‹ All shelves',()=>open('shelves'));
   pager(leaf,leaf+1<turns,()=>leaf--,()=>leaf++,leaf+1+' / '+turns);
 }

 function message(){
   const t=s.lines.find(x=>x.id===thread);
   if(!t){open('chat');chat();return}
   const mine=t.by===s.self.id;
   status(mine?'Your message':'Guest '+t.name,new Date(t.at).toLocaleTimeString()+'   ·   PUBLIC CAMPUS');
   const words=measure(t.body,1070,33),pages=Math.max(1,Math.ceil(words.length/9));
   rect(30,211,1140,464,'#184139');
   for(let i=0;i<9;i++)txt(words[sheet*9+i],64,250+i*48,33,cream,1083);
   button(30,716,180,73,'‹ Chat',()=>open('chat'));
   button(221,716,195,73,h.playing===t.id?'Stop':'Listen',()=>h.playing===t.id?a.hush():a.speak(t,true));
   if(!mine)button(427,716,173,73,'Mute',()=>garden.mute(t.by));
   if(pages>1)pager(sheet,sheet+1<pages,()=>sheet--,()=>sheet++,sheet+1+' / '+pages);
 }
 function friends(){
   const all=[...s.people.values()],pages=Math.max(1,Math.ceil(all.length/6));
   roster=clamp(roster,0,pages-1);
   status('Your wisp · '+s.self.name,'Everyone has a guest name. Mute stops both their voice and their messages.');
   if(!all.length)txt('No other guests yet.',38,293,31,quiet);
   for(const [i,v] of all.slice(roster*6,roster*6+6).entries()){
     const y=217+i*78;
     rect(35,y+12,41,41,v.colours?.[0]||cream);
     txt('Guest '+v.name+(v.mic?'  ·  mic on':''),98,y+32,29,cream,791);
     button(905,y,261,64,s.muted.has(v.id)?'Unmute':'Mute',()=>garden.mute(v.id));
   }
   button(28,716,218,73,'‹ Chat',()=>open('chat'));
   button(258,716,336,73,'Leave public chat',()=>{social.leave();close()});
   pager(roster,roster+1<pages,()=>roster--,()=>roster++,roster+1+' / '+pages);
 }
 function style(){
   status('Dress your wisp','Choose a part, then a colour. These three colours are saved on this device.');
   ['Main light','First accent','Second accent'].forEach((label,i)=>{
     const x=31+i*385;
     rect(x,220,362,89,s.colours[i],slot===i?'#ffffff':null);
     const colour=s.colours[i];
     const luma=[1,3,5].reduce((a,j,k)=>a+[.299,.587,.114][k]*parseInt(colour.slice(j,j+2),16),0);
     txt((slot===i?'◆  ':'')+label,x+181,265,29,luma>130?ink:cream,345,'center',true);
     zone(x,220,362,89,()=>slot=i);
   });
   colours.forEach((colour,i)=>{
     const x=32+i%6*193,y=349+Math.floor(i/6)*141;
     rect(x,y,165,117,colour);
     if(s.colours[slot]===colour)txt('✓',x+83,y+58,53,tone(colour),111,'center',true);
     zone(x,y,165,117,()=>garden.style(s.colours.map((c,k)=>k===slot?colour:c)));
   });
   button(30,716,290,73,'‹ Chat',()=>open('chat'));
   button(815,716,348,73,'Default colours',()=>garden.style(defaultPalette.slice()));
 }
 function write(){
   const edit=model.state;
   function type(t){keyboard.release();model.setDraft(edit.draft+t);if(!digits&&/\w/.test(t))editCaps=false}
   const layout=digits?['1234567890','-/:;()$&@','?!.,+=#']:['qwertyuiop','asdfghjkl','zxcvbnm'];
   const typed=measure(edit.draft,1086,29);
   txt(warn||'Public campus  ·  '+Array.from(edit.draft).length+' / 320',32,127,25,gold);
   rect(30,156,1140,118,cream);
   const rows=typed.slice(-3);
   if(!rows.length)txt('Type below or use the system keyboard.',53,213,29,'#715f47');
   rows.forEach((row,i)=>txt((i===0&&typed.length>3?'… ':'')+row,53,181+i*36,29,ink,1088));
   layout.forEach((row,i)=>{
     const x=(width-row.length*113)/2;
     Array.from(editCaps?row.toUpperCase():row).forEach((key,j)=>{
        button(x+j*113,297+i*93,99,82,key,()=>type(key),false,34);
     });
   });
   button(27,579,163,82,digits?'ABC':'123',()=>digits=!digits);
   button(202,579,142,82,'Shift',()=>editCaps=!editCaps,editCaps);
   button(357,579,394,82,'Space',()=>type(' '));
   button(764,579,201,82,'Delete',()=>{keyboard.release();model.setDraft(Array.from(edit.draft).slice(0,-1).join(''))});
   button(977,579,190,82,'Clear',()=>{keyboard.release();model.setDraft('')});
   button(30,713,202,74,'‹ Chat',()=>open('chat'));
   if(keyboard.supported())button(246,713,414,74,'System keyboard',()=>{
     a.off();if(!keyboard.open())warn='Use the keys below on this device.';
   });
   button(835,713,332,74,'Send to campus',edit.draft.trim()?()=>{
      keyboard.release();
      if(garden.say(edit.draft)){edit.draft='';open('chat')}
      else warn='Unable to send. Check your connection.';
   }:null,true);
 }
 function micButton(x,y,w,d){
   button(x,y,w,d,h.mic==='pending'?'Cancel mic':h.mic==='live'?(h.speaking?'Speaking · mute':'Mic on · mute'):'Start mic',a.mic,h.mic!=='off');
 }
 function chat(){
   if(s.mode!=='live'){
     const pending=s.mode==='joining'||s.mode==='offline';
     status('Visit together',s.note||(pending?'Connecting to the campus…':'PUBLIC CAMPUS   ·   Separate from Tea House meetings'));
     const lines=[
       'Join with a generated guest name and a visible wisp.',
       'Other guests see your approximate position.',
       'Text goes to the whole campus. The last 120 messages',
       'stay for up to one hour and can disappear sooner.',
       'Your mic starts off. If you turn it on, everyone in the',
       'room or within 3.75 metres outdoors can hear you.'
     ];
     lines.forEach((v,i)=>txt(v,41,267+i*61,32,i<2?cream:quiet));
     button(31,715,419,74,pending?'Cancel':'Join as a guest',pending?()=>{social.leave();close()}:social.join,!pending);
     button(784,715,383,74,'Wisp colours',()=>open('wisp'));
     return;
   }
   const pages=Math.max(1,Math.ceil(s.lines.length/4));
   chatIndex=clamp(chatIndex,0,pages-1);
   txt('Guest '+s.self.name+'   ·   Public chat',33,130,31,gold,682,'left',true);
   txt(h.note||s.note||h.who&&'Speaking · '+h.who||'Campus-wide text · last hour, up to 120 · tap a message to read or mute',33,176,24,quiet,1126);
   button(743,107,197,51,(1+s.people.size)+' here',()=>open('roster'),false,24);
   button(954,107,214,51,'My wisp',()=>open('wisp'),false,24);
   const end=s.lines.length-4*chatIndex;
   s.lines.slice(Math.max(end-4,0),end).forEach((t,i)=>{
      const y=207+i*89;
      rect(28,y,1140,80,'#183832','#2e514b');
      txt(t.by===s.self.id?'You':t.name,48,y+40,25,t.tint,224,'left',true);
      txt(t.body,289,y+40,27,cream,843);
      zone(28,y,1140,80,()=>{thread=t.id;open('line')});
   });
   if(end===0)txt('It’s quiet. Say hello to the campus.',43,328,33,cream);
   button(30,574,186,73,'‹ Older',chatIndex+1<pages?()=>chatIndex++:null);
   button(228,574,186,73,'Newer ›',chatIndex?()=>chatIndex--:null);
   button(431,574,293,73,'Write',()=>open('write'),true);
   micButton(745,574,422,73);
   button(30,707,316,76,h.read?'Read aloud on':'Read aloud off',()=>a.read(!h.read),h.read);
   button(362,707,358,76,h.hear?'Nearby voices on':'Nearby voices off',()=>a.hear(!h.hear),h.hear);
   button(743,707,424,76,'Leave public chat',()=>{social.leave();close()});
 }
 function sound(){
   status('Listen to the campus',m.note||'Music starts on first interaction. Your pause is remembered on this device.');
   txt('♪   '+pieces[m.piece],36,246,39,gold,1126,'left',true,true);
   button(30,310,315,80,m.on?'Pause music':'Play music',score.toggle,true);
   const volume=n=>{score.volume(Math.round((m.mix+n)*100)/100);social.render()};
   button(490,310,154,80,'−',m.mix?()=>volume(-.1):null);
   txt(Math.round(100*m.mix)+'%',823,351,36,cream,292,'center');
   button(1007,310,162,80,'+',m.mix<1?()=>volume(.1):null);
   if(offline)return;
   txt('Public campus',36,449,30,gold,1120,'left',true);
   if(!s.self){button(30,505,519,89,'Open guest chat',()=>open('chat'));return}
   txt(h.note||'Your mic stays on after closing the panel. Changing rooms or joining a meeting mutes it.',35,492,24,quiet);
   micButton(30,540,324,78);
   button(372,540,357,78,h.hear?'Voices on':'Voices off',()=>a.hear(!h.hear),h.hear);
   button(746,540,418,78,h.read?'Read aloud on':'Read aloud off',()=>a.read(!h.read),h.read);
   button(30,655,324,78,h.bell?'Chime on':'Chime off',a.bell,h.bell);
   button(372,655,357,78,'Stop reading',h.playing?()=>{a.read(false);a.hush()}:null);
 }
 function talk(turn){
   if(mode)return;
   moment=turn;mode='talk';dirty=true;center=true;
 }
 function pointing(label){cue=label||''}
 function character(){
   const {person,text,selected,choose,story,serve}=moment;
   txt(person.name,42,66,44,cream,832,'left',true,true);
   txt([person.occupation,'Scripted character scene'].filter(Boolean).join('  ·  '),43,124,25,gold,1110);
   button(909,30,245,78,'Goodbye',close);
   let size=37,body=measure(text,1094,size,true);
   while(size>27&&body.length>7)body=measure(text,1094,--size,true);
   body.forEach((line,i)=>txt(line,46,189+i*45,size,cream,1106,'left',false,true));
   person.topics.forEach(({label},i)=>{
     const two=person.topics.length>2;
     button(two?35+i%2*572:35,509+94*(two?Math.floor(i/2):i),two?555:1128,78,
       label,()=>choose(i),selected===i,two?24:29);
   });
   if(serve)button(35,716,435,72,'Pour a cup',serve,true);
   if(moment.kiln)button(487,716,389,72,'Make a cup',moment.kiln);
   if(story)button(35,716,435,72,'Read the story',story);
   txt('B or Y to leave',1151,754,25,quiet,470,'right');
 }
 function paint(){
   actions=[];oldRev=social.revision;dirty=false;
   rect(0,0,width,height,'#0d2622',null,0);
   rect(6,6,width-12,height-12,'#102b27','#d1a86e',20);
   if(moment){character();tex.needsUpdate=true;return}
   if(['write','line','roster'].includes(mode)&&!s.self){model.setDraft('');open('chat')}
   const tabs=[['map','Map'],['shelves','Library'],['chat','Chat'+(s.unread?' · '+s.unread:'')],['sound','Sound']];
   const shown=mode==='reading'?'shelves':['line','write','wisp','roster'].includes(mode)?'chat':mode;
   tabs.forEach(([id,label],i)=>button(26+i*262,24,248,66,label,offline&&id==='chat'?null:()=>open(id),shown===id));
   button(1078,24,93,66,'×',close,false,40);
   if(mode==='map')map();
   else if(mode==='kiln'&&kiln?.()){
      kiln().paint({g,rect,txt,button,status,close,start:newWheel,repaint:()=>{dirty=true}});
      newWheel=false;
   }
   else if(mode==='characters')characters();
   else if(mode==='shelves')shelves();
   else if(mode==='reading')reading();
   else if(mode==='sound')sound();
   else if(mode==='line')message();
   else if(mode==='roster')friends();
   else if(mode==='write')write();
   else if(mode==='wisp')style();
   else chat();
   tex.needsUpdate=true;
 }
 function update(origin,facing){
   // Keep the folio anchored where the visitor opened it. Only the small
   // microphone light tracks the viewer, below the reading surface.
   const hot=h.mic!=='off'&&!offline;
   icon.mesh.visible=hot||(!mode&&!!cue);
   if(icon.mesh.visible){
     const title=hot?(h.mic==='pending'?'Mic requested':h.speaking?'Speaking':'Microphone on'):cue;
     const key=title+hot+!!mode;
     if(showIcon!==key){
       const c=icon.ctx;c.fillStyle=(!hot||h.speaking)?'#025847':'#63311f';c.fillRect(0,0,370,72);
       c.fillStyle=cream;c.textBaseline='middle';c.font=font(22,true);c.textAlign='center';
       c.fillText(hot?'● '+title+' · X to mute':'Talk to '+title,185,36,348);
       icon.tex.needsUpdate=true;showIcon=key;
     }
     right.set(-facing.z,0,facing.x);
     if(right.lengthSq()<.01)right.set(1,0,0);right.normalize();
     axis.crossVectors(right,facing).normalize();
     icon.mesh.position.copy(origin).addScaledVector(facing,.965).addScaledVector(axis,mode?-.48:-.355);
     icon.mesh.lookAt(origin);icon.mesh.updateMatrixWorld(true);
   }
   if(!mode)return;
   if(center){
      forward.set(facing.x,clamp(facing.y,-.24,.2),facing.z);
      if(Math.hypot(forward.x,forward.z)<.07)forward.set(0,0,-1);
      forward.normalize();
      mesh.position.copy(origin).addScaledVector(forward,1.13);mesh.position.y-=.055;
      mesh.lookAt(origin);mesh.updateMatrixWorld(true);center=false;
   }
   mesh.visible=true;
   if(dirty||oldRev!==social.revision)paint();
 }
 function activate(uv){
   if(!uv||!mode||!mesh.visible)return;
   const x=width*uv.x,y=height*(1-uv.y);
   const target=actions.find(p=>x>=p.x&&x<=p.x+p.w&&y>=p.y&&y<=p.y+p.d);
   if(!target)return;
   dirty=true;target.run();
   if(mode)paint();
 }
 function toggle(){
   if(h.mic!=='off'){a.off();icon.mesh.visible=false;dirty=true;return}
   if(mode)close();else open('map');
 }
 function suspend(){a.silence();cue='';icon.mesh.visible=false;close()}
 return {mesh,icon:icon.mesh,open,close,talk,pointing,talkOnly,get visible(){return !!mode},toggle,update,activate,suspend,reset(){center=true}};
}
