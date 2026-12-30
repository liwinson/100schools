import {dress} from './regalia.js';
import {eyes,whiskers,leaf,disc,binding,painted,ivory,midnight,brass} from './details.js';
export function waterForm(c,p) {
 const {egg,sweep}=c,body=c.bone('body'),serp=['ouroboros','naga','hydra','wyrm','eastern-dragon','couatl','amphisbaena','makara'].includes(p.form),
   water=['axolotl','envoy','kappa'].includes(p.form),croc=p.form==='croc',turtle=p.form==='kappa';
 const coils=p.form==='hydra'?3:1;
 const shade=painted(c,p.base,p.light,(_,t,a)=>.16+.57*(.5+.5*Math.cos(a*2-.4))*.56+.085*Math.sin(t*46)**2);
 if(serp){
   if(p.form==='ouroboros'){
     // The head comes back to the lifted, narrowing tail in an open circle.
     sweep(body,[[-.095,.95,.152,.012],[-.205,.797,.13,.047],[-.37,.53,.112,.081],
       [-.35,.235,.052,.12],[-.204,.136,-.02,.134],[.091,.133,-.01,.135],[.303,.295,.004,.115],
       [.336,.535,.006,.102],[.243,.755,.033,.079],[.093,.912,.083,.077],[.02,.938,.105,.063]],painted(c,p.base,p.dark,(_,t)=>.78*Math.max(0,Math.cos(t*Math.PI*10))**1.5),30,40);
   }else{
     sweep(body,[[-.49,.17,.35,.004],[-.377,.107,.19,.052],[-.228,.11,.102,.093],[.033,.13,.19,.118],
       [.32,.145,.133,.142],[.394,.171,-.111,.146],[.177,.182,-.259,.141],[-.101,.193,-.22,.143],
       [-.181,.26,-.033,.151],[-.063,.382,.086,.13],[.013,.463,.099,.113]],shade,30,38);
   }
 }else{
   sweep(body,[[0,.32,-.48,.008],[0,.35,-.32,.084,.094],[0,.38,-.171,.191,.152],[0,.40,.075,.218,.181],
      [0,.445,.212,.134,.134],[0,.47,.31,.071,.08]],shade,33,24);
   const tail=c.bone('tail',body,0,.357,-.256);
   sweep(tail,[[0,.0,.07,.125,.116],[.022,-.018,-.10,.112,.083],[.076,-.05,-.31,.071,.054],
     [.175,-.073,-.453,.039,.025],[.213,-.022,-.583,.002]],shade,22);
   for(const s of [-1,1])for(const fore of [false,true]){
     const limb=c.bone((fore?'fore':'hind')+(s<0?'L':'R'),body,s*.13,.35,fore?.14:-.17);
     sweep(limb,[[0,.025,0,.079],[s*.119,-.054,fore?-.046:.055,.062],[s*.15,-.111,.00,.045],
       [s*.169,-.206,.059,.034],[s*.14,-.268,.09,.019]],shade,17);
     for(const j of [-1,0,1])sweep(limb,[[s*.14,-.268,.09,.016],[s*.14+j*.028,-.274,.121,.012],
       [s*.14+j*.057,-.276,.169-Math.abs(j)*.013,.003]],p.light,9);
   }
 }
 for(let i=0;i<coils;i++){
   const off=(i-(coils-1)/2)*.237,y=serp?(p.form==='ouroboros'?.94:.95-Math.abs(off)*.38):.53,z=serp?.157:.27;
   if(serp&&p.form!=='ouroboros')sweep(body,[[0,.369,.073,.122],[off*.43,.548,.055,.101],[off*.9,.698,-.013,.082],
     [off*1.18,y-.103,.028,.076],[off,y,.161,.065]],shade,22,21);
   const head=c.bone(i?'head'+i:'head',body,off,y,z);
   const hw=water?.154:.14, muzzle=croc?.314:p.form==='basilisk'?.252:water?.125:.203;
   sweep(head,[[0,.000,-.119,.012],[0,.049,-.049,hw*.92,.109],[0,.052,.031,hw,.108],
     [0,.037,.108,hw*.89,.079],[0,.010,muzzle*.81,hw*.65,.051],[0,.018,muzzle,hw*.35,.033 ]],p.form==='amphisbaena'?((pt)=>pt[0]<0?0x574855:0xb86457):shade,32);
   binding(c,head,[[-hw*.79,.006,.099],[-hw*.54,-.008,muzzle*.83],[0,-.011,muzzle+.004],[hw*.54,-.008,muzzle*.83],[hw*.79,.006,.099]],p.dark,.004);
   eyes(c,head,hw*.67,.084,water?.085:.083,.030,p.eyes,{slit:!water,rim:p.dark});
   for(const s of [-1,1]){
     if(p.form==='axolotl'||p.form==='envoy'){
       for(let j=0;j<3;j++){
         const dx=.205+j*.026,dy=.193-j*.068;
         sweep(head,[[s*.122,.059,-.045,.022],[s*.16,.09-j*.033,-.067,.020],[s*dx,dy,-.083,.003]],p.accent,12);
         for(let l=1;l<4;l++){
           const t=l/4, x=.126+(dx-.126)*t, yy=.064+(dy-.064)*t;
           leaf(c,head,[s*x,yy,-.065],[s*(x+.033),yy+.033,-.077],.011,p.accent,.006);
           leaf(c,head,[s*x,yy,-.065],[s*(x-.017),yy+.041,-.087],.011,p.light,.002);
         }
       }
     }
     if(['eastern-dragon','wyrm','couatl','basilisk','naga','makara'].includes(p.form)){
       leaf(c,head,[s*.106,.114,-.020],[s*.174,.248,-.09],.043,p.accent);
       if(p.form==='eastern-dragon'||p.form==='makara')sweep(head,[[s*.076,.021,.168,.007],[s*.158,.058,.225,.006],
         [s*.225,.017,.257,.004],[s*.271,-.081,.289,.001]],brass,9);
     }
   }
   if(turtle)egg(head,[0,.14,-.018],[.093,.018,.093],0x77aaa3,[0,0,0],20);
   if(p.form==='couatl'||p.form==='eastern-dragon')for(let j=-2;j<=2;j++)
     leaf(c,head,[j*.025,.12,-.045],[j*.062,.249,-.129],.024,j%2?p.accent:p.light);
 }
 if(p.form==='naga')for(const side of [-1,1]){egg(c.bones.head,[side*.121,-.064,-.050],[.114,.201,.054],p.light,[0,side*.18,side*.26],25);}
 if(croc||p.form==='basilisk'||turtle){
   for(let j=0;j<10;j++)for(const s of [-1,1]){
     const z=-.364+j*.057,rr=.032+.025*Math.sin(j*.32);
     egg(body,[s*.079,.502+.062*Math.sin(j*.32),z],[rr,.035,.059],p.dark,[.18,s*.16,0],14);
   }
 }
 dress(c,p,body,c.bones.head);
 return c.finish();
}
