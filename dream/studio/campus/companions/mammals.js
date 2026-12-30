import {dress} from './regalia.js';
import {eyes,whiskers,leaf,binding,painted,disc,midnight,ivory,brass} from './details.js';
import {pigment} from './sculpt.js';
function horn(c,node,sign,x,y,z,height,paint,antler=false){
  const points=[[sign*x,y,z,.059],[sign*(x+.049),y+height*.42,z-.064,.043],
    [sign*(x+.088),y+height*.68,z-.123,.028],[sign*(x+.094),y+height,z-.043,.002]];
  c.sweep(node,points,paint,14);
  if(antler)c.sweep(node,[points[1],[sign*(x+.131),y+height*.64,z+.009,.026],[sign*(x+.159),y+height*.83,z+.036,.001]],paint,11);
}
function tail(c,body,shape,base,end){
  const count=shape==='fox'?9:1,tailRoot=c.bone('tail',body,0,.67,-.34);
  for(let j=0;j<count;j++){
    const s=count===1?0:(j-4)/4, plume=shape==='fox'||shape==='lion'||shape==='snow-lion'||shape==='sphinx';
    const arch=shape==='cat'?.31:plume?.57:.24;
    c.sweep(tailRoot,[[0,0,0,.067],[s*.23,.07,-.21,.064],[s*.43,arch*.42,-.39,.07],
      [s*.58,arch*.8+.08*Math.cos(s*2),-.45+.11*s*s,plume?.105:.056],[s*.69,arch+.11*(1-s*s),-.32,plume?.079:.04],
      [s*.70,arch+.15*(1-s*s),-.24,.004]],painted(c,base,end,(_,t)=>Math.max(0,(t-.68)*3)),16);
  }
}
export function mammal(c,p){
 const {egg,sweep}=c, body=c.bone('body'), h=c.bone('head',body,0,.92,.265),v=p.form;
 const elephant=v==='mammoth', horse=['kelpie','qilin','kirin'].includes(v),stock=v==='bull'||v==='lamb'||elephant,
   dog=['hound','jackal'].includes(v),low=['cat','otter','sphinx','selkie','tapir'].includes(v),feline=['lion','snow-lion','sphinx','cat','fox'].includes(v);
 const fur=p.base,light=p.light,dark=p.dark,accent=p.accent;
 const tabby=v==='cat',mechanical=['jackal','bull','tapir'].includes(v);
 const bodyPaint=painted(c,fur,light,(pt,t,a)=>Math.min(.92,.12+.38*Math.max(0,-Math.cos(a))+.38*(1-t)**2+
   (tabby?.23*(.5+.5*Math.cos(pt[2]*40+Math.cos(a)*2))**5:0)));
 const rad=elephant?.35:stock?.31:horse?.21:low?.19:.246;
 sweep(body,[[0,.65,-.51,.032,.05],[0,.67,-.40,rad*.91,.218],[0,.70,-.21,rad*1.01,elephant?.34:.262],
   [0,.71,.045,rad,.282],[0,.71,.245,rad*.76,.223],[0,.81,.33,rad*.48,.16]],bodyPaint,38,25);
 sweep(body,[[0,.65,.20,rad*.78,.18],[0,.78,.25,rad*.80,.186],[0,.88,.265,rad*.63,.15],[0,1.00,.29,rad*.47,.12]],light,26);
 const hw=elephant?.264:dog?.198:stock?.192:horse?.139:low?.146:.168,long=horse?.277:v==='tapir'?.242:v==='fox'||v==='jackal'?.246:dog?.202:.158;
 sweep(h,[[0,.038,-.13,.03,.035],[0,.078,-.074,hw*.88,.15],[0,.095,.013,hw,.16],
   [0,.076,.098,hw*.9,.126],[0,.022,long*.77,hw*.72,.088],[0,.018,long,hw*.42,.05]],fur,36,22);
 for(const side of [-1,1]){
   // Floppy earlobes on the Saint Bernard, tiny rounded pinnae on the mammoth,
   // a satin lining inside a folded leaf-like pinna everywhere else.
   const ex=side*hw*.79;
   if(elephant||v==='hound'||v==='otter'||v==='lion'||v==='snow-lion'||v==='selkie'||v==='lamb'){
     const floppy=dog||elephant||v==='lamb',col=v==='hound'&&side<0?0x79462c:fur;
     egg(h,[ex+side*.023,floppy?.048:.163,-.047],[floppy?.082:.057,floppy?.117:.064,.046],col,[0,side*.32,side*(floppy?.28:.16)],20);
     egg(h,[ex+side*.04,floppy?.055:.169,-.010],[.043,floppy?.076:.036,.011],elephant?dark:0xa56c65,[0,side*.35,side*.18],14);
   } else {
     const tip=horse?.248:.234;
     leaf(c,h,[ex*.78,.145,-.037],[ex*1.25,tip+.045,-.042],.061,fur);
     leaf(c,h,[ex*.90,.159,-.007],[ex*1.22,tip+.020,-.020],.034,0xb47c75,.012);
   }
   if(elephant){
     // Tusks turn up from the sockets; their warm cementum fades to ivory.
     sweep(h,[[side*.157,-.059,.131,.046],[side*.198,-.133,.212,.037],[side*.213,-.146,.31,.026],
       [side*.197,-.091,.385,.013],[side*.170,-.037,.407,.002]],painted(c,0xb68b63,ivory,(_,t)=>t),15);
   }
   if(v==='lion')sweep(h,[[side*.09,-.005,.141,.024],[side*.095,-.076,.164,.018],[side*.09,-.129,.171,.002]],ivory,12);
   if(horse||v==='bull'||v==='lamb')horn(c,h,side,hw*.64,.19,-.029,v==='bull'?.195:.244,v==='lamb'?0x887752:brass,v!=='bull'&&v!=='lamb');
 }
 if(elephant){
   sweep(h,[[0,.033,.113,.116,.093],[0,-.072,.174,.099,.081],[.015,-.22,.198,.075,.062],
      [.033,-.347,.211,.057,.047],[.064,-.45,.253,.041,.034],[.111,-.468,.304,.035,.030],[.145,-.425,.329,.028,.025]],bodyPaint,22,29);
 }else{
   egg(h,[0,-.031,long*.82],[hw*.58,.056,.084],light,[.035,0,0],20);
   for(const side of [-1,1])egg(h,[side*hw*.32,.015,long*.85],[hw*.39,.044,.054],light,[.03,side*.20,side*.05],18);
   egg(h,[0,.033,long+.008],[hw*.42,.034,.039],mechanical?0x5c4b43:midnight,[.12,0,0],20);
   binding(c,h,[[0,.017,long+.038],[0,-.012,long+.035],[-hw*.27,-.021,long+.004]],midnight,.0036);
   if(feline||v==='otter')whiskers(c,h,hw*.44,.001,long*.98,1,ivory);
 }
 eyes(c,h,hw*.64,.113,horse?.105:elephant?.116:.124,elephant?.038:low?.031:.036,p.eyes,{slit:tabby||v==='fox',rim:dark});
 // Long coats are laid in overlapping directionally combed locks.
 if(elephant||v==='lion'||v==='snow-lion'||v==='lamb'||v==='hound'||horse){
   for(let i=0;i<(c.detail>.6?23:10);i++){
     const a=(i+1)*2.39996,x=hw*Math.sin(a)*.92,z=.008+.085*Math.cos(a),y=.16+.035*Math.cos(i*5);
     if(elephant&&Math.cos(a)>.15)leaf(c,h,[x,y,z+.11],[x*.91,y-.080-.029*(i%3),z+.124],.034,i%4?fur:dark,.003);
     else leaf(c,h,[x,y,z],[x*1.31,y-.145-.018*(i%3),z-.033],.039,i%4?fur:light,.008);
   }
 }
 const lw=elephant?.107:stock?.074:horse?.046:low?.049:.064;
 for(const side of [-1,1])for(const front of [0,1]){
    const x=side*rad*.67,z=front?.189:-.303,leg=c.bone((front?'fore':'hind')+(side<0?'L':'R'),body,x,.57,z),
      knee=front?.035:-.105,heel=front?.024:-.006;
    sweep(leg,[[0,.051,0,.76*lw],[0,-.048,0,lw*1.10],[0,-.161,knee,lw*.87],
      [0,-.305,knee*.42,lw*(elephant?.83:.63)],[0,-.457,heel,lw*(elephant?.78:.55)],[0,-.505,heel,lw*.71]],bodyPaint,20);
    egg(leg,[0,-.505,heel+.030],[lw*(elephant?1.04:.92),.055,elephant?.115:horse?.073:.094],horse||v==='bull'?dark:light,[.07,0,0],18);
    if(!horse&&c.detail>.6)for(const toe of [-1,0,1])egg(leg,[toe*lw*.44,-.518,heel+.084],[lw*.22,.021,.029],elephant?ivory:fur,[0,toe*.11,0],12);
 }
 if(!elephant)tail(c,body,v,fur,light);
 if(v==='quilin'||v==='qilin'||v==='kirin'||mechanical){
   for(let i=0;i<7;i++)for(const side of [-1,1]){
     const z=-.39+i*.087,x=side*rad*.91;
     egg(body,[x,.74,z],[.021,.102,.082],i%2?dark:accent,[.06,side*.16,.19],15);
     disc(c,body,x+side*.019,.78,z,.015,.015,brass,side*1.32);
   }
 }
 if(v==='sphinx'||v==='hound'||v==='tapir'||v==='snow-lion'){
   egg(body,[0,.851,.264],[rad*.66,.043,.146],accent,[.06,0,0],26);
   disc(c,body,0,.783,.411,.034,.043,brass);
 }
 if(v==='lamb')for(let i=0;i<18;i++){
   const a=i*2.399,x=Math.sin(a)*.21,z=-.35+.035*i;
   leaf(c,body,[x,.878,z],[x*1.48,1.00+Math.cos(a)*.055,z-.065],.052,i%2?0x627e41:0x95a35f);
 }
 if(elephant)for(let i=0;i<7;i++){
   const a=i*2*Math.PI/7;egg(h,[.22+.037*Math.sin(a),.129+.039*Math.cos(a),.013],[.025,.033,.011],
     i%2?0xef9bb1:0xd77198,[0,.2,.43-i*.91],14);
   if(i===0)disc(c,h,.22,.129,.026,.016,.016,0xeeb369);
 }
 dress(c,p,body,h);
 return c.finish();
}
