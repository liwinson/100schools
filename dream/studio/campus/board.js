import {penFont,tablet} from '../academy/tablets.js';
// A carved wayfinding panel by the gate. All lettering belongs to this
// miniature. The full, interactive illustrated map is a separate asset.
export function atriumBoard(T,k){
 const page=document.createElement('canvas');page.width=1560;page.height=788;
 const g=page.getContext('2d');g.scale(1.5,1.5);
 const paper=g.createLinearGradient(0,0,120,480);
 paper.addColorStop(0,'#b89462');paper.addColorStop(.284,'#fae6b8');paper.addColorStop(.75,'#f4deb1');paper.addColorStop(1,'#c0985e');
 g.fillStyle=paper;g.fillRect(0,0,1040,530);
 const ink='#493b28',brick='#a74427',moss='#516552',reed='#8b8f54',water='#638c89';
 function brush(d,c=ink,w=1.8,f=null){const p=new Path2D(d);if(f){g.fillStyle=f;g.fill(p)}g.strokeStyle=c;g.lineWidth=w;g.stroke(p)}
 for(let i=0;i<9;i++){
   const x=i*126,y=47+Math.sin(i*10)*23;
   g.save();g.translate(x,y);g.scale(1.58,.8+Math.sin(i*3.5)*.3);g.globalAlpha=.35;
   brush('M-92 114 L-51 93 -35 67 -23 56 -12 28 -3 14 0 0 18 34 34 86 91 101',moss,1,moss);
   for(let v=1;v<13;v++){
    g.beginPath();g.strokeStyle=ink;g.moveTo(v*.8,2.2*v+10);g.lineTo(v*1.3,78+v*1.1);g.stroke();
   }
   g.restore();
 }
 brush('M143 215L143 165 236 165 236 111 691 111 691 172 817 172 817 360 757 373 540 373 540 473 468 473 468 373 145 373Z',reed,8);
 brush('M162 227L503 225 505 475M707 229L505 227 M505 220 L505 166 M76 374 L390 376 M610 377L935 377 M227 252L230 121 710 122 719 253',moss,2.3);
 brush('M279 135 Q374 82 464 115 T662 109 Q750 147 636 171 T462 167 Q365 186 279 135Z',water,2,'#94afa0');
 for(let j=0;j<16;j++)brush('M'+(349+j*17)+' '+(121+Math.sin(3*j)*14)+' q6 -3 11 0 t11 0',water,1.8);
 g.textBaseline='middle';g.textAlign='center';g.font=penFont(19);
 function pavilion(x,y,name,size=1){
   g.save();g.translate(x,y);g.scale(size,size);
   brush('M-35 -5 L-33 20 L32 20 L33 -5Z',brick,3,'#d7904c');
   brush('M-48 -14 Q-31 -9 -15 -29 L15 -29 Q31 -9 48 -14 Q39 -4 35 -3 Q0 -8 -35 -3 Z',ink,2,moss);
   for(let i=-3;i<=3;i++)brush('M'+(i*9)+' -3v23',ink,2);
   brush('M-35 20h70M-39 23h78',ink,2);
   g.fillStyle=ink;g.fillText(Array.from(name).reverse().join(''),0,40);g.restore()
 }
 g.save();g.fillStyle=ink;g.fillText('池',467,127);g.fillText('庭',503,271);g.restore();
 for(const a of [[99,105,'棲雲廬',.87],[227,89,'校書閣',.87],[349,80,'觀物亭',.83],[507,187,'聽雨茶館',1.09],[686,81,'觀象臺',1.02],[817,128,'諸子里'],[244,244,'藏書閣',1.26],[739,244,'傳習堂',1.26],[845,377,'格物院',1.21],[501,350,'迎賓堂'],[501,439,'山門',.91],[130,357,'百卉園']])pavilion(...a);
 for(const [x,y]of [[48,240],[376,195],[100,271],[336,337],[663,344],[728,401],[854,277],[579,435],[378,410],[893,176],[588,75],[231,406]]){
  for(let i=0;i<5;i++){
   g.save();g.translate(x+Math.sin(i*2.9)*41,y+i*6);g.scale(.88,.78);
   brush('M0 20Q-6 -3 0 -20',ink,3);
   brush('M-19 1L-9 -9 -15 -8 -3 -19 -7 -16 0 -28 12 -15 5 -17 18 -8 10 -8 22 2Z',moss,1,i%3?moss:reed);g.restore();
  }
 }
 tablet(g,944,48,59,241,'百家輿圖');
 g.fillStyle=brick;g.fillRect(960,315,31,32);g.font=penFont(27);g.fillStyle='#ffdf96';g.fillText('印',975,332);
 g.save();g.translate(962,432);g.lineJoin='round';g.strokeStyle=moss;g.lineWidth=4;
 brush('M-29 -26L-9 -32 9 -23 29 -29 29 23 9 29 -9 21 -29 27Z M-9 -32L-9 21 M9 -23L9 29',moss,3.8);
 g.restore();
 for(let i=0;i<30000;i++){g.fillStyle=i%2?'#5b30120a':'#ffeab813';g.fillRect((i*53.317)%1040,Math.sin(i*2547.81)*263+263,Math.abs(Math.sin(i)) *6+.2,.83)}
 for(const d of [5,12]){g.strokeStyle=ink;g.lineWidth=d===5?4:1;g.strokeRect(d,d,1040-d*2,525-d*2)}
 const map=new T.CanvasTexture(page);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const board=k.add(new T.Mesh(new T.PlaneGeometry(4.27,2.153),new T.MeshBasicMaterial({map})));
 board.rotation.y=Math.PI/2;board.position.set(-2.99,1.65,20);return board;
}
