import {dress} from './regalia.js';
import {eyes,leaf,disc,binding,ivory,brass,midnight,painted} from './details.js';
export function bird(c,p) {
 const {egg,sweep}=c,body=c.bone('body'), head=c.bone('head',body,0,p.form==='duck'?.60:1.13,.215);
 const duck=p.form==='duck',phoenix=p.form==='phoenix', ash=p.id==='ash-watcher', fork=p.id==='fork-bird';
 const fur=painted(c,p.base,p.light,(_,t,a)=>.12+.43*(1-t)+.12*Math.cos(a*2));
 sweep(body,[[0,.51,-.35,.011],[0,.49,-.23,.113,.114],[0,.48,-.055,.176,.161],[0,.505,.08,.176,.173],[0,.52,.196,.1,.12],[0,.533,.237,.03]],fur,34);
 if(!duck)sweep(body,[[0,.54,.152,.106],[0,.67,.201,.097],[0,.80,.156,.079],[0,.96,.109,.06],[0,1.079,.146,.068],[0,1.18,.215,.073]],p.light,25,20);
 egg(head,[0,.049,.037],[duck?.153:.109,duck?.153:.127,duck?.135:.118],fur,[0,0,0],29);
 sweep(head,[[0,duck?.020:.030,.117,duck?.063:.043,.036],[0,.012,.171,duck?.080:.042,.030],
   [0,.008,duck?.224:.25,duck?.069:.025,.022],[0,.008,duck?.259:.38,duck?.043:.001,.009]],duck?0xe6a23b:p.dark,21);
 if(duck)binding(c,head,[[-.059,.002,.21],[0,-.001,.252],[.059,.002,.21]],0x8f5b29,.004);
 eyes(c,head,duck?.086:.068,.066,duck?.135:.102,duck?.029:.024,p.eyes,{rim:p.dark,onlySide:p.id==='biyi'?(p.member===0?-1:1):0});
 for(const s of [-1,1]){
   if(p.id!=='biyi'||s===(p.member===0?-1:1)){
   const wing=c.bone(s<0?'wingL':'wingR',body,s*.126,.551,.043);
   egg(wing,[s*.017,.009,-.047],[.074,.102,.19],p.base,[.09,s*.1,s*.17],25);
   for(let j=0;j<(duck?6:10);j++){
     const q=j/(duck?5:9),col=j%3===0?p.accent:j%3===1?p.base:p.dark;
     leaf(c,wing,[s*.051,.070-.10*q,.065-.10*q],[s*(.083+.029*Math.sin(q*3)),.002-.084*q,-.236-.126*q],
       duck?.030:.044,ash&&s===-1?0x57494a:col,.015);
   }
   }
   const leg=c.bone(s<0?'foreL':'foreR',body,s*.09,.382,.035);
   sweep(leg,[[0,.032,.005,.029],[0,-.086,-.020,.023],[0,-.183,.00,.016],[0,-.273,.03,.016],[0,-.329,.054,.023]],duck?0xeab14b:p.dark,13);
   for(let j=-1;j<=1;j++){
     const x=j*.044;
     sweep(leg,[[0,-.324,.043,.019],[x*.54,-.347,.106,.015],[x,-.349,.162-Math.abs(j)*.024,.004]],duck?0xe6a03c:brass,10);
   }
   if(duck)egg(leg,[0,-.342,.096],[.053,.014,.065],0xe6a03c,[0,s*.1,0],17);
 }
 const tail=c.bone('tail',body,0,.51,-.25);
 for(let i=-3;i<=3;i++){
   const f=i/3,len=phoenix?.54:duck?.13:fork?.35:.24;
   leaf(c,tail,[f*.035,.046,.026],[f*(phoenix?.21:.12),phoenix?.19+.11*Math.cos(f*2):.08+(fork?.14*Math.abs(f):0),-len*(1-.15*Math.abs(f))],
   .039,phoenix&&i%2?p.accent:i%2?p.light:p.base,.035);
 }
 if(duck){
   egg(head,[0,.169,.00],[.207,.023,.184],0xe8bc52,[.05,.1,-.09],38);
   egg(head,[0,.209,-.005],[.112,.067,.103],0xf4cd65,[.05,.1,-.09],32);
   binding(c,head,[[-.108,.193,.019],[-.069,.185,.088],[.005,.18,.101],[.078,.178,.061],[.104,.176,.011]],0xa98a44,.008);
   c.shell(body,13,34,(t,a)=>{const r=(t===0||t===1)?0:.111+.013*Math.cos(t*2);
     return [Math.sin(a)*r,.60+.065*t-.041*Math.cos(a),.162+Math.cos(a)*r];},
   (_,t,a)=>Math.cos(a*12)*Math.cos(t*10)>0?0x7c9d66:0xe1e8bf);
 } else{
   for(let i=-2;i<=2;i++)leaf(c,head,[i*.018,.148,-.015],[i*.045,.24+.016*Math.cos(i),-.088],.021,i%2?p.accent:p.light,.012);
   if(ash||phoenix){
     binding(c,body,[[-.103,.654,.164],[0,.612,.283],[.108,.657,.178]],p.accent,.018);
     leaf(c,body,[-.092,.646,.18],[-.178,.455,.149],.052,p.accent);
   }
 }
 dress(c,p,body,head);
 return c.finish();
}
