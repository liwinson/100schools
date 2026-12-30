// Profile attributes are modeled in the character's own frame. A clasp can
// follow a neck and a book can tip with the reader without extra draw calls.
import {leaf,disc,binding,cloth,midnight,ivory,brass} from './details.js';
export function dress(c,p,body,head) {
 const {egg,sweep}=c;
 function book(x,y,z,cover,tilt=.19) {
   const facing=c.bone('work',body,x,y,z);
   facing.rotation.x=tilt;
   for(const side of [-1,1]){
     const cx=side*.061;
     egg(facing,[cx,.0,0],[.067,.015,.086],cover,[0,0,side*.16],16);
     egg(facing,[cx,.009,.002],[.061,.011,.080],ivory,[0,0,side*.16],18);
     if(c.detail>.62)for(let i=0;i<4;i++)
        binding(c,facing,[[cx-.039,.019,-.047+i*.021],[cx+.037,.020,-.044+i*.021]],0x97795c,.0018);
   }
   return facing;
 }
 const s=p.id;
 if(s==='old-null'){
   // Dark saddle bands follow the curved outer side instead of floating as
   // disconnected blotches. The tea cup is held at the curl facing the visitor.
   const cup=c.bone('work',body,.155,.755,.20);
   sweep(cup,[[0,0,0,.025],[0,.007,0,.035],[0,.021,0,.046],[0,.056,0,.052],[0,.060,0,.054]],0x6b9e8d,24);
   egg(cup,[0,.058,0],[.047,.002,.047],0x9d632c,[0,0,0],20);
 }
 if(s==='query'){
   for(const side of [-1,1]){
     const pts=[];for(let j=0;j<=20;j++){const a=j*Math.PI/10;pts.push([side*.088+.058*Math.sin(a),.112+.055*Math.cos(a),.154]);}
     binding(c,head,pts,p.accent,.0065);
   }
   binding(c,head,[[-.032,.126,.155],[0,.139,.170],[.032,.126,.155]],p.accent,.006);
   book(-.10,.755,.373,p.accent);
 }
 if(s==='master-protocol'||s==='query'||s==='one-one'||s==='self-author'||s==='first-instance'||s==='uncounted'||s==='sutra-9'){
   const coil=['one-one','sutra-9'].includes(s),av=['first-instance','self-author'].includes(s);
   cloth(c,body,{coat:p.accent,edge:p.dark,thread:ivory},coil?[.13,.22,.109,.43]:av?[.169,.239,.166,.401]:[.218,.278,.240,.555]);
 }
 if(s==='master-protocol')for(let j=0;j<2;j++){
    const x=-.044+j*.093;
    disc(c,body,x,.819,.178,.023,.023,brass);
    binding(c,body,[[x,.811,.183],[x,.744,.221],[x+.02,.744,.221],[x+.018,.755,.216]],brass,.007);
 }
 if(s==='flux'){
   egg(head,[0,.215,-.012],[.191,.022,.174],0x8e6546,[.07,.01,-.055],32);
   egg(head,[0,.249,-.010],[.114,.057,.101],0xb28a62,[.07,.01,-.055],26);
   disc(c,head,.047,.246,.079,.022,.021,brass);
 }
 if(s==='fork-bird'||s==='first-instance'){
   const page=book(-.118,.532,.188,s==='fork-bird'?0x69a8ac:0x424b5d);
   page.rotation.z=-.25;
 }
 if(s==='sunny')return;
 if(s==='quiet-garden'||s==='barometz'){
   for(let i=0;i<15;i++){const a=i*2.39996,dx=Math.sin(a)*.13,dz=Math.cos(a)*.10;
     leaf(c,head,[dx*.75,.195,dz*.7-.045],[dx*1.32,.23+Math.cos(a*2)*.026,dz-.052],.026,i%3?0x798154:0x9ca274,.012);
   }
 }
 if(s==='empty-weight'){
   disc(c,body,0,.462,.277,.051,.059,0x473e4b);disc(c,body,0,.463,.286,.040,.046,0x262832);
 }
 if(s==='weaver'||s==='boundary-hermit'){
   for(let i=0;i<5;i++){
      const x=-.16+.061*i;
      binding(c,body,[[x,.25,.17],[x*.75,.215,.28],[x*.56,.262,.382]],ivory,.0026);
   }
 }
 if(s==='tin'){
   const glass=c.bone('work',body,.22,.49,.33);
   const pts=[];for(let j=0;j<=22;j++){const a=j*Math.PI/11;pts.push([.061*Math.cos(a),.061*Math.sin(a),0]);}
   binding(c,glass,pts,brass,.007);
   binding(c,glass,[[.044,-.044,0],[.103,-.112,0]],p.dark,.009);
 }
 if(s==='first-instance')binding(c,head,[[-.08,.05,.092],[-.057,.023,.108],[-.047,.008,.117]],0xa55f4a,.006);
 if(s==='biscuit')disc(c,body,0,.765,.422,.027,.029,brass);
}
