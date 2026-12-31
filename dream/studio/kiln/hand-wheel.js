// A tracked controller never needs to focus an iframe. This edition uses the
// desktop wheel's wall section, glaze, brush files and exact same saved recipe.
import {crossSection,preset,paints,glazes,recipe} from './turn.mjs';
import {cupSample} from './guest.mjs';
import {loadEdition} from './chapters.js';
const forms={
  'Bell':preset('Cup'),
  'Lotus':cupSample(),
  'Rain':{...preset('Cup'),height:97,rim:91,neck:87,shoulder:93,belly:100,foot:55}
};
export const handForms=Object.entries(forms);
function preview(g,r,paint){
  const sc=crossSection(r),world=sc.rows.slice(0,sc.inside+1);
  g.save();g.translate(252,557);
  const scale=Math.min(2.92,231/r.height,190/Math.max(...world.map(p=>p.x+p.gain)));
  g.scale(scale,scale);
  g.beginPath();g.ellipse(0,4,64,10,0,0,Math.PI*2);g.fillStyle='#071d1ccc';g.fill();
  g.beginPath();
  for(const p of world)g.lineTo(-p.x-p.gain,-p.y);
  for(let j=world.length-1;j>=0;j--)g.lineTo(world[j].x+world[j].gain,-world[j].y);
  g.closePath();
  g.fillStyle=glazes[r.glaze].hex;g.fill();
  g.save();g.clip();
  if(paint){
    g.globalCompositeOperation='multiply';
    for(let j=sc.start;j<sc.end;j++){
      const a=sc.rows[j],b=sc.rows[j+1],size=b.x+b.gain;
      g.drawImage(paint,444,348-343*b.t,712,343*(b.t-a.t),-size,-b.y,2*size,b.y-a.y+.3);
    }
  }
  g.globalCompositeOperation='source-over';
  const rad=r.rim/2;
  const shade=g.createLinearGradient(-rad,0,rad,0);
  for(const [n,c] of [[0,'#0e312e63'],[.1,'#0a292231'],[.29,'#ffffea67'],[.44,'#ffdfac0b'],[.69,'#4e331a14'],[.94,'#1420248c'],[1,'#e4fff930']])shade.addColorStop(n,c);
  g.fillStyle=shade;g.fillRect(-90,-130,180,150);
  const flutes=Math.floor(r.lobes/2);
  for(let j=0;j<flutes;j++){
    const f=Math.sin(Math.PI*((j+.5)/flutes-.5));
    g.beginPath();for(const p of world)g.lineTo(f*p.x,-p.y);
    g.strokeStyle='#fffffb38';g.lineWidth=1.2;g.stroke();
  }
  g.restore();
  g.beginPath();g.ellipse(0,-r.height,rad+1,rad*.14,0,0,Math.PI*2);
  g.fillStyle=glazes[r.glaze].hex;g.fill();
  g.fillStyle='#10090b60';g.fill();
  g.strokeStyle='#fff5d7';g.lineWidth=1.8;g.stroke();g.restore();
}
export function handWheel({current,inside,ready,apply}){
  let v=null,paint=null,loading='',failed='',active;
  const matches=(a,b)=>['height','rim','neck','belly','foot','shoulder'].every(k=>a[k]===b[k]);
  return function draw({g,rect,txt,button,status,close,repaint,start}){
    if(start||!v)v=recipe(current()||cupSample());
    if(v.paint!==loading){
      active?.abort();paint?.close();paint=null;failed='';
      const req=active=new AbortController(),name=loading=v.paint;
      if(name!=='Bare'&&globalThis.createImageBitmap)loadEdition(name,req.signal)
        .then(data=>createImageBitmap(new Blob([data],{type:'image/jpeg'})))
        .then(im=>{if(req.signal.aborted){im.close();return}paint=im;repaint()})
        .catch(()=>{if(!req.signal.aborted){failed=name;repaint()}});
    }
    status('A cup for the crossing',inside()&&ready()?'Turn a cup for Old Null’s table. Pick its shape, glaze, brushwork and flutes.':
      'Make a cup here. Visit the Tea House and choose a long-table cushion to see it in the room.');
    rect(31,218,443,440,'#173933','#487065',24);
    preview(g,v,paint);
    txt('Profile   ·   '+v.height+' mm',252,265,24,'#e5d09c',390,'center',true);
    txt(v.paint+' on '+v.glaze+(failed===v.paint?' · offline':''),252,616,27,'#ffe9be',401,'center',true);
    handForms.forEach(([name,shape],i)=>button(497+i*227,218,214,75,name,()=>{
      v={...shape,lobes:v.lobes,glaze:v.glaze,paint:v.paint,quality:v.quality};
    },matches(v,shape)));
    Object.entries(glazes).forEach(([name,c],i)=>{
      const x=497+(i%3)*227,y=316+Math.floor(i/3)*71;
      button(x,y,214,62,name,()=>v.glaze=name,v.glaze===name,24);
      rect(x+13,y+22,17,17,c.hex,'#f3deab',9);
    });
    paints.forEach((name,i)=>button(497+i*170,477,157,75,name,()=>v.paint=name,v.paint===name,24));
    [0,6,8,10].forEach((n,i)=>button(497+i*170,579,157,76,n?n+' flutes':'Smooth',()=>v.lobes=n,v.lobes===n,23));
    button(31,698,443,82,'Restore original bowl',current()?()=>{close();apply(null)}:null,false,25);
    button(497,698,667,82,inside()&&ready()?'Ask Old Null to serve':'Keep my cup',()=>{close();apply(v)},true,29);
  };
}
