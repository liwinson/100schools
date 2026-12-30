import {em,across,lines} from './seal-lines.js';
import {asset} from './files.js';
// The archive and the travel sheet retain English names. In-world marks
// are concise inscriptions, read from the right or vertically downwards.
export const inscriptions={
  'The Hundred Schools':'百家書院','Front Gate':'山門','Atrium':'迎賓堂','The Quadrangle':'四方庭','Quadrangle':'四方庭',
  'Latecomer’s Bench':'待歸榻','Latecomer’s bench':'待歸榻','A knock at the lab':'叩門','The Night Reader':'夜讀人','Bus Stop':'巴士站','Gate':'山門',
  'Library':'藏書閣','Library walk':'藏書閣','Teaching & Commons':'傳習堂','Teaching & Commons Hall':'傳習堂','Great Hall':'傳習堂',
  'Tea House':'聽雨茶館','Pond patio':'臨池臺','Pond entrance':'通池','Garden':'百卉園','Mixed garden':'百卉園','Garden entrance':'入芳園',
  'Commons':'膳堂','Dining Hall':'膳堂','Dining Hall & Commons':'會食堂','The common table':'同席共食','Classroom I':'問學齋',
  'Classroom II':'折玉齋','Lecture Hall':'會講堂','Gallery':'丹青廊','Gallery • Lectures':'丹青廊','Science Laboratory':'格物院',
  'Laboratory':'格物院','Measuring Yard':'度量庭','Registrar':'掌籍署','Sorting Office':'分曹署','Waiting Room':'待問軒',
  'Scriptorium':'校書閣','Two Star Bridge':'雙星橋','Field Pavilion':'觀物亭','Other Bank':'彼岸','Ginkgo':'銀杏',
  'Fog Hut':'棲雲廬','Window Atlas':'雲窗圖誌','Observatory':'觀象臺','Moon Gate':'月洞門','Philosophers’ Commune':'諸子里','Commune':'諸子里',
  'Guest house':'清談館','Private':'請止步','Residence':'幽居','Broom Closet':'藏帚齋','Wisteria seat':'紫藤架','Potting shed':'蒔花舍','Garden shed':'蒔花舍',
  'Tea bushes':'茗圃','Peonies':'牡丹','Herbs':'藥畦','Climbers':'藤蔓','Vegetables':'菜圃','Orchard':'果林','Compost':'歸土',
  'Hall unavailable':'今日有約','Bypass':'循廊至池','Bridge':'雙星橋','Take shelter':'避雨','Stele':'一葉知秋',
  'Essays':'文集','Textbooks':'講義','Quadrangle stories':'庭聞','Guidance':'程式','Annals':'沿革志','Main works':'總目',
  'Letters':'譯館','Block printing':'刊書坊','Fables':'寓言','Portraits':'列傳','Quiz shelf':'問答','Source notes':'箋注','Translation':'譯例','Revision':'改稿','API':'問學法','Mapmaker’s Window':'繪輿窗','Essay index':'問津','Course index':'循序','Lectures and pictures':'觀藝','Meals and games':'會友',
  'How far around the lid?':'圓周幾何','A fold across a square':'折紙成形','The visiting lecturer':'客自遠方來',
  'The Oracle':'夜讀','A careful hand':'慎微','The door':'叩門','On the court':'逐球','A field trip':'出遊','In the margin':'眉批',
  'A change of lecturer':'易席','Council':'群議','Lionel':'獅叟','Ash-Watcher':'守灰者','Aster':'紫菀','Moth':'燈蛾','Heap-Dog':'積犬',
  'Old Null':'無翁','Game shelf':'弈具','After supper':'飯後閒書','Geometry':'方圓','Models':'觀微','Computation':'推步','Optics':'觀象',
  'Instruments':'衡言驗實','Washing':'盥洗','Samples':'標本','Lab notes':'格物札記','Mending Window':'補闕窗','Text archive':'典藏',
  'Proofs and changes':'校勘','Drafts':'草稿','Glossary':'釋名','Experiments':'驗記','Idea chest':'藏思','Industrial fridge':'冰鑑',
  'Sealed Reading Room':'緘卷室','Root Cellar':'地藏','Keep closed':'止步','Questions':'存疑','Axioms':'四則','Field notes':'察物',
  'Observation':'所見','Inference':'所推','Registration':'掌籍','Assignments':'分曹','Sorting':'分曹','Conversations':'清談','Cuttings':'插枝',
  'Potting bench':'蒔花','Compass':'辨方','Gnomon':'候影','Tea garden':'茗圃','Courtyard':'庭','The Constellation':'星圖',
  'Names':'名實','Tin':'錫','Hammer':'錘','Descendants':'後人','Neris':'辭章','Consciousness':'知覺','Display':'陳設',
  'Visitor shelf':'贈客','The garden':'百卉園','Steps to hill':'登高','The common room':'清談館','Hill terrace':'望遠臺','Village':'諸子里',
  'Water garden':'曲水','Moon path':'步月','Spade':'耕讀','Lacquer desk':'案牘','Gates':'山門','Gate court':'門庭',
  'Plum in winter':'寒梅圖','The timber bridge':'木橋圖',
  'Sky room':'觀象臺','Lecture':'會講堂','Archive door':'典藏','Public tea':'清茗','Studio':'折玉齋','Chalk board':'問學齋',
};
const known=/^[\u3400-\u9fff]+$/u;
export function words(title){
 const key=title.replace(/[‹›↑]/g,'').trim();
 if(known.test(key))return key;
 const s=inscriptions[key];
 if(!s)throw new Error('Unknown inscription '+JSON.stringify(key));
 return s;
}
let ready,page,inkwell;
export async function loadScript(){
 if(typeof document==='undefined')return;
 if(!ready)ready=(async()=>{
   try{
     const sheet=new Image();sheet.src=asset('seal-inscriptions.webp');
     await sheet.decode();
     if(sheet.naturalWidth!==em*across||sheet.naturalHeight%em)throw Error('Sign image out of date');
     const c=document.createElement('canvas');c.width=em;c.height=em;
     inkwell=c.getContext('2d');page=sheet;document.body.dataset.lettering='seal';
   }catch{
     document.body.dataset.lettering='ink';
     if(!globalThis.FontFace)return;
     try{
       const f=await new FontFace('DreamInk','url("'+asset('dream-ink.woff2')+'")',{style:'normal',weight:'400'}).load();
       document.fonts.add(f);
     }catch{} // Keep doors operational even when local fonts are blocked.
   }
 })();
 return ready;
}
// One small reusable stamp. No glyph geometry or extra WebGL draws.
// The source image keeps complete inscriptions in their reading order.
function impress(ctx,text,index,size,x,y,ink){
 if(!page||lines[text]===undefined)return false;
 const at=lines[text]+index,g=inkwell;
 g.globalCompositeOperation='copy';
 g.drawImage(page,(at%across)*em,Math.floor(at/across)*em,em,em,0,0,em,em);
 g.globalCompositeOperation='source-in';
 if(Array.isArray(ink)){
   const tint=g.createLinearGradient(0,0,0,em);
   tint.addColorStop(0,ink[0]);tint.addColorStop(.55,ink[1]);tint.addColorStop(1,ink[2]);
   g.fillStyle=tint;
 }else g.fillStyle=ink;
 g.fillRect(0,0,em,em);
 ctx.drawImage(g.canvas,x-size*.5,y-size*.5,size,size);
 return true;
}
export function legend(g,text,x,y,size,colour,rtl=true){
 g.save();g.textAlign='center';g.textBaseline='middle';g.font=penFont(size);g.fillStyle=colour;
 for(let i=0;i<text.length;i++){
   const u=x+(i-(text.length-1)/2)*size*(rtl?-1:1);
   if(!impress(g,text,i,size,u,y,colour))g.fillText(text[i],u,y);
 }
 g.restore();
}
export const penFont=(size)=>size+'px DreamInk, "Kaiti TC", KaiTi, "Noto Serif CJK TC", serif';
function seed(n){return Math.sin(n*3442.145+4.7)*.5+.5}
function corners(ctx,w,h){
 const u=Math.min(h*.149,w*.098);
 for(const i of [0,1])for(const j of [0,1]){
   ctx.save();ctx.translate(i?w:0,j?h:0);ctx.scale(i?-1:1,j?-1:1);
   ctx.lineWidth=Math.max(.8,u*.072);ctx.strokeStyle='#ab7845';
   ctx.beginPath();ctx.moveTo(w*.5,u*.455);ctx.lineTo(2*u,u*.455);ctx.lineTo(2*u,1.077*u);
   ctx.lineTo(u,1.077*u);ctx.lineTo(u,2*u);ctx.lineTo(u*.446,2*u);ctx.lineTo(u*.446,h*.5);ctx.stroke();
   ctx.fillStyle='#c69353';ctx.translate(u*.71,u*.71);ctx.rotate(Math.PI/4);ctx.fillRect(-.193*u,-.193*u,.386*u,.386*u);
   ctx.restore();
 }
}
function cloud(p,x,y,w,h,direction){
 p.save();p.translate(x,y);p.scale(direction*w,h);p.beginPath();
 p.moveTo(.02,.1);p.bezierCurveTo(.52,.02,.43,-.365,.65,-.293);
 p.bezierCurveTo(1.08,-.12,.74,.281,.57,.134);p.bezierCurveTo(.52,.004,.689,-.073,.68,.045);
 p.bezierCurveTo(.787,-.056,.642,-.216,.531,-.125);p.bezierCurveTo(.334,.112,.235,.081,.02,.1);
 p.fillStyle='#ad7941';p.fill();p.restore();
}
// A dark slab of lacquer with a restrained brass return, incised strokes
// and a square vermilion seal. No English subtitle or navigation arrows.
export function tablet(p,x,y,w,h,title,colour='#1e302d',kind=''){
 const text=words(title),n=text.length,vertical=h>w*1.049;
 const roll=vertical||kind==='slip',black=kind==='chalk';
 p.save();p.translate(x,y);p.beginPath();p.rect(0,0,w,h);p.clip();
 if(vertical)p.transform(0,1,-1,0,w,0);
 const l=vertical?h:w,d=vertical?w:h;
 const edge=Math.max(.91,d*.026);
 if(!black){
   const body=p.createLinearGradient(0,0,0,d);
   body.addColorStop(0,'#3e2521');body.addColorStop(.068,roll?'#a88358':'#160f0d');
   body.addColorStop(.19,roll?'#e1c488':colour);body.addColorStop(.772,roll?'#f1d799':colour);
   body.addColorStop(.934,roll?'#b5885b':'#231615');body.addColorStop(1,'#583523');
   p.fillStyle=body;p.fillRect(0,0,l,d);
   // Fine grain with irregular spacing rather than a perfectly flat decal.
   for(let j=0;j<111;j++){
     const h0=seed(j+21)*d,u=l*.56*seed(j+1);
     p.fillStyle=j%3?'rgba(17,8,4,.072)':'rgba(255,193,120,.051)';
     p.fillRect(u-l*.171,h0,l*seed(72+j),edge*.287);
   }
   p.strokeStyle='#986542';p.lineWidth=edge;p.strokeRect(edge*.71,edge*.71,l-edge*1.42,d-edge*1.42);
   corners(p,l,d);
 }else{p.fillStyle=colour;p.fillRect(0,0,l,d)}
 const s=Math.min((roll?.713:.687)*d,l/(n*1.162+.98)),gap=Math.min(s*1.388,(l-.8*s)/n),free=l-n*gap;
 if(free>d*1.4&&!black&&!vertical){
   const size=Math.min(free*.36,d*.83);
   cloud(p,l-free*.5,d*.5,size,d*.649,1);cloud(p,free*.5,d*.5,size,d*.649,-1);
 }
 p.textBaseline='middle';p.textAlign='center';
 p.font=penFont(s);
 for(let i=0;i<n;i++){
   p.save();
   const offset=(i-(n-1)/2)*gap;
   p.translate(l*.5+offset*(vertical?1:-1)+(vertical?-.103:.093)*s,d*.507);
   if(vertical)p.rotate(-Math.PI/2);
   p.rotate(.018*(seed(36*i)-.5));
   const raised=black?'#f4e9cd':roll?['#37241a','#1b231c','#633f2a']:['#fff1be','#f3ca87','#d8944f'];
   if(impress(p,text,i,s*1.047,0,s*.043,roll?'rgba(245,225,191,.49)':'#090c0c')){
     impress(p,text,i,s*1.047,0,s*.01,raised);p.restore();continue;
   }
   const ink=p.createLinearGradient(0,-s*.48,0,s*.48);
   ink.addColorStop(0,roll?'#37241a':'#ffedb6');ink.addColorStop(.55,roll?'#1b231c':'#f0c37c');ink.addColorStop(1,roll?'#633f2a':'#c98d46');
   const glyph=text[i];p.lineJoin='round';
   p.fillStyle=roll?'rgba(245,225,191,.49)':'#090c0c';p.lineWidth=s*.039;p.strokeStyle=p.fillStyle;
   p.strokeText(glyph,0,s*.047);p.fillText(glyph,0,s*.047);
   p.fillStyle=black?'#f4e9cd':ink;p.lineWidth=s*.022;p.strokeStyle=p.fillStyle;
   p.strokeText(glyph,0,s*.016);p.fillText(glyph,0,s*.016);p.restore();
 }
 if(!black){
   const r=s*.147;p.save();
   p.translate(l*.5+(vertical?1:-1)*(gap*(n-1)*.5+s*.669),d*.661);
   if(vertical)p.rotate(-Math.PI/2);
   p.fillStyle='#a32e1e';p.fillRect(-r,-r,r*2,r*2);p.strokeStyle='#efa66e';p.lineWidth=.9;p.strokeRect(-r*.842,-r*.842,r*1.684,r*1.684);
   legend(p,'百',0,0,r*1.58,'#ffcb90');p.restore();
 }
 p.restore();
}
