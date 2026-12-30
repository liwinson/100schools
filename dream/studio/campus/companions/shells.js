import {dress} from './regalia.js';
import {eyes,leaf,disc,binding,brass,ivory,midnight,painted} from './details.js';
export function invertebrate(c,p){
 const {egg,sweep}=c,body=c.bone('body'),moth=p.form==='moth',beetle=p.form==='beetle',clam=p.form==='shell',bat=p.form==='bat';
 const insects=moth||beetle,head=c.bone('head',body,0,clam?.41:bat?.77:insects?.54:.37,.20);
 if(clam){
   for(const side of [-1,1]){
     const lid=c.bone(side<0?'wingL':'wingR',body,side*.034,.24,0);
     egg(lid,[side*.157,.157,-.007],[.103,.218,.29],painted(c,p.base,p.light,(_,t,a)=>.12+.65*(.5+.5*Math.cos(a*14+t*3))**4),[0,0,-side*.37],37);
     binding(c,lid,[[side*.131,.014,.013],[side*.245,.107,.198],[side*.263,.263,.215],[side*.141,.405,.098]],p.accent,.013);
   }
   sweep(head,[[0,-.099,-.091,.09],[0,.003,-.036,.112],[0,.074,.041,.094],[0,.057,.14,.073],[0,.031,.211,.041]],p.light,24);
   eyes(c,head,.061,.087,.122,.023,p.eyes);
 }else{
   const height=bat?.62:moth?.54:beetle?.4:.32, width=bat?.129:beetle?.222:moth?.067:.272;
   egg(body,[0,height,-.084],[width,moth?.168:bat?.192:.184,bat?.122:.282],painted(c,p.base,p.light,(_,t)=>.24+.32*t),[.02,0,0],32);
   egg(head,[0,.013,.008],[bat?.131:beetle?.10:moth?.087:.164,bat?.142:.122,.128],p.base,[0,0,0],26);
   eyes(c,head,bat?.071:moth?.054:beetle?.060:.087,.039,.112,moth?.036:.030,p.eyes);
   if(!insects&&!bat){
     for(const side of [-1,1])for(const j of [0,1])egg(head,[side*(.125-.042*j),.058+.033*j,.082],[.020,.022,.019],p.eyes,[0,0,0],13);
   }
   for(const s of [-1,1]){
     if(!bat)for(let i=0;i<(insects?3:4);i++){
       const z=.185-i*.103,reach=moth?.162:.352+(i===1?.076:0);
       sweep(body,[[s*width*.71,height-.034,z,.033],[s*reach*.68,height+.096,z+.021,.027],[s*reach*.95,height-.038,z+.088-.053*i,.021],
         [s*reach*1.19,.071,z+.137-.075*i,.015],[s*reach*1.26,.034,z+.18-.083*i,.003]],p.dark,12);
     }
     if(moth||bat){
       const wing=c.bone(s<0?'wingL':'wingR',body,s*.048,height+.062,-.01);
       const span=bat?.56:.46;
       for(let j=0;j<7;j++){
         const f=j/6,tip=[s*(span*(1-.43*f)),.198-.37*f,-.049-.22*f];
         leaf(c,wing,[.003,.002,.057-.093*f],tip,bat?.090:.117,j%2?p.base:p.accent,.039);
         binding(c,wing,[[0,.002,.043],[s*span*.45,.13-.17*f,-.045-.09*f],tip],p.dark,.006);
       }
       if(moth)for(let i=0;i<3;i++)egg(wing,[s*(.21+i*.058),.096-i*.043,-.054-.026*i],[.027,.038,.014],p.light,[.17,s*.17,-s*.25],13);
       if(bat){
        leaf(c,head,[s*.075,.107,-.012],[s*.152,.316,-.061],.066,p.base);
        leaf(c,head,[s*.082,.125,.011],[s*.143,.272,-.027],.037,p.accent,.008);
       }
     }
     if(insects)sweep(head,[[s*.052,.105,-.004,.009],[s*.081,.176,.018,.009],[s*.11,.225,.004,.008],[s*.137,.217,.042,.002]],p.accent,10);
     if(beetle){
       egg(body,[s*.105,.483,-.121],[.124,.146,.246],p.accent,[0,s*.085,s*.205],26);
       for(let j=0;j<6;j++)disc(c,body,s*.149,.542,-.255+j*.057,.014,.013,brass,s*.85);
     }
   }
 }
 if(p.id==='archivists'){
  for(const s of [-1,1]){
   const pts=[];for(let i=0;i<=20;i++){const a=i*Math.PI/10;pts.push([s*.089+.057*Math.cos(a),.039+.056*Math.sin(a),.153]);}
   binding(c,head,pts,brass,.006);
  }
  binding(c,head,[[-.032,.046,.153],[0,.054,.153],[.032,.046,.153]],brass,.005);
  for(const s of [-1,1]){
   egg(body,[s*.061,.346,.399],[.064,.012,.093],ivory,[.23,0,-s*.15],15);
   binding(c,body,[[s*.017,.35,.32],[s*.114,.372,.31],[s*.115,.338,.477],[s*.01,.315,.489]],0x623e64,.007);
  }
  egg(head,[0,.139,-.006],[.077,.017,.095],p.accent,[.03,.23,0],17);
 }
 if(p.id==='loose-screw'){
   egg(head,[0,.103,.109],[.029,.032,.021],brass,[0,0,.18],19);
   binding(c,head,[[-.016,.092,.128],[.014,.118,.128]],p.dark,.004);
 }
 dress(c,p,body,head);
 return c.finish();
}
export function machine(c,p) {
 const {egg,sweep}=c,body=c.bone('body'),head=c.bone('head',body,0,.98,0);
 sweep(body,[[0,.50,0,.10,.085],[0,.60,0,.136,.096],[0,.74,0,.176,.121],[0,.855,0,.191,.136],[0,.913,0,.147,.1]],p.base,32);
 egg(head,[0,.06,.013],[.147,.149,.124],p.light,[0,0,0],27);
 eyes(c,head,.063,.069,.111,.030,p.eyes,{rim:p.dark});
 for(const side of [-1,1]){
   const leg=c.bone(side<0?'hindL':'hindR',body,side*.09,.50,0);
   sweep(leg,[[0,.009,0,.058],[0,-.094,.015,.065],[0,-.203,.008,.059],[0,-.288,-.01,.052],[0,-.40,.014,.05]],p.dark,18);
   egg(leg,[0,-.425,.033],[.067,.045,.095],p.base,[0,0,0],15);
   const arm=c.bone(side<0?'foreL':'foreR',body,side*.159,.846,0);
   sweep(arm,[[0,0,0,.06],[side*.052,-.112,0,.057],[side*.057,-.195,-.017,.04],[side*.044,-.272,.021,.048],
      [side*.031,-.308,.036,.031]],p.base,19);
   for(let j=-1;j<=2;j++)sweep(arm,[[side*.029+j*.012,-.301,.032,.008],[side*.023+j*.014,-.338,.038,.007],[side*.018+j*.014,-.342,.053,.002]],p.light,8);
   disc(c,body,side*.115,.798,.091,.022,.021,brass);
 }
 binding(c,body,[[-.123,.873,.052],[0,.733,.131],[.124,.618,.074]],p.accent,.020);
 dress(c,p,body,head);
 return c.finish();
}
