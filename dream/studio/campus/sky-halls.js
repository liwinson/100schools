// The two great halls rise above the small working porches. All the
// upper work uses the original footprint, ray targets and courtyard cells.
// "at" faces the Quadrangle. Corners are expressed in metres from the door.
export function highGalleries(T,kit,f,width,depth,height,yaw,library,arch,quad){
 const {at,block,pole,dot}=f,pi=Math.PI,co=Math.cos,si=Math.sin;
 const tea=0x75432c,night=0x251d22,wood=0x482917,red=0xa33d25,bronze=0xd49445,
       gold=0xf3c06c,glaze=0x37655e,ink=0x304551,jade = 0x48857a,paper=0xffe7aa;
 const pair=[-1,1];
 const circle=(x,y,z,r,s,color,n=32)=>{
   const torus=new T.TorusGeometry(r,s,5,n);
   kit.geo(torus,color,...at(x,y,z),1,1,1,yaw);
 };
 // Set a second, high lintel upon the two uprights by the public doorway.
 // The crown appears to grow from the lower eave when seen from the lawn.
 const spring=4.12;
 const apex=height-.49;
 for(const side of pair){
   const x=side*3.73;
   pole(x,(apex+spring)*.5,.165,.205,apex-spring+.22,red,10);
   for(const y of [spring+.34,apex-.44]){
     pole(x,y,.165,.264,.159,glaze,10);
     pole(x,y+.117,.165,.239,.066,gold,10);
     block(x,y+.209,.16,.67,.134,.51,wood);
   }
   const p=(u,h,z=.379)=>at(x-side*u,apex-h,z);
   arch([p(0,apex-spring-.114),p(.08,2.488),p(.264,1.633),p(.685,.998),p(1.29,.58),p(2.24,.25),p(3.77,.12)],
     [.164,.18,.148,.131,.124,.108,.092],glaze,6);
   arch([p(.038,2.508,.575),p(.254,1.557,.538),p(.68,.974,.506),p(1.29,.552,.496),p(2.17,.241,.475),p(3.73,.142,.477)],
     [.015,.028,.034,.04,.046,.029],gold,4);
   // Cloud scrolls and a seedpod just inside each capital.
   arch([p(.712,.956),p(.89,.482),p(.61,.259),p(.359,.351),p(.323,.587),p(.476,.654)],
     [.098,.069,.08,.079,.046,.025],bronze,5);
   dot(x-side*.48,apex-.62,.433,.091,gold);
   // A pair of silk lanterns give a scale cue against the taller columns.
   const u=side*(width*.5-3.545);
   const top=height-.24;
   arch([at(u,top-.683,.006),at(u,top-.427,.641),at(u,top-.183,1.16)],[.109,.071,.054],wood,6);
   pole(u,top-1.09,1.14,.021,1.84,bronze,6);
   f.lantern(u,top-2.289,1.14,1.425);
   for(let i=0;i<2;i++){
      const ox=u+side*(.329+i*.272),length=.497+i*.357;
      block(ox,top-length*.5,1.22,.148,length,.036,glaze);
      block(ox,top-length,1.22,.164,.066,.051,bronze);
   }
   // Folded two-tone silk drops catch light along their raised spine.
   const X=side*(library?2.32:2.67),Y=height-.57;
   const length=library?2.678:2.367;
   block(X,Y+.007,.291,1.023,.139,.616,tea);
   const fold=(d,t,z=.0)=>at(X+.361*d+side*.052*si(t*4),Y-length*t+.161*Math.abs(d)*t,
                              .621-.067*Math.abs(d)+.144*si(4.1*t)*si(pi*t)+z);
   for(const [l,r,tone] of [[-1,-.894,gold],[-.894,0,library?glaze:0x9b4626],[0,.894,library?jade:red],[.894,1,gold]]){
     for(let i=0;i<7;i++){
       const a=i/7,b=(i+1)/7;
       quad(tone,fold(l,a),fold(l,b),fold(r,b),fold(r,a));
     }
   }
   for(const t of [.127,.174,.881,.924]){
      for(const i of pair)quad(bronze,fold(i,t,.013),fold(i,t+.018,.013),fold(0,t+.018,.013),fold(0,t,.013));
   }
   for(const sign of pair){
     const v=library?.394:.48;
     arch([fold(0,v-.148,.037),fold(.51*sign,v-.006,.044),fold(0,v+.153,.033)],[.026],paper,4);
     arch([fold(0,v-.033,.05),fold(.181*sign,v+.011,.05),fold(0,v+.061,.05)],[.038],gold,4);
   }
   arch([fold(0,1),at(X-.04*side,Y-length-.267,.612)],[.026,.044],gold,5);
   // Long carved bracket sets beneath the lower cornice.
   for(let j=0;j<4;j++){
      const ox=side*(1.22+j*(width*.5-1.63)/3);
      const rise=.047*Math.pow(j,2);
      const y=height+rise;
      for(let k=0;k<3;k++){
        block(ox,y-.78+.201*k,.355+.278*k,.51+k*.226,.157,.522+k*.184,k===1?glaze:wood);
        block(ox,y-.691+.201*k,.383+.278*k,.255,.078,.643+k*.21,bronze);
      }
   }
 }
 // The Library's moon counterbalances the warm bronze sun on the east.
 // Lattice arcs cast shadows onto the luminous paper rather than a flat crest.
 if(library){
   const cy=height-1.934,r=1.333,layer=.307;
   kit.geo(new T.CircleGeometry(r,54),0xffd685,...at(0,cy,layer),1,1,1,yaw);
   kit.glow(...at(.04,cy,layer+.669),1.29);
   for(const [radius,gauge,hue] of [[r+.065,.105,wood],[r,.051,gold],[r-.172,.041,glaze]])
     circle(0,cy,layer+.048,radius,gauge,hue,48);
   for(const i of pair){
      // Ripples below the moon, two brush-stroke wings and a trailing tail.
      const p=(x,y,z=.433)=>at(x*i,cy+y,z);
      arch([p(0,-.473),p(.356,-.486),p(.551,-.348),p(.741,-.399),p(1.06,-.149)],
        [.025,.042,.039,.05,.008],glaze,4);
      arch([p(.003,.116),p(.237,.378),p(.53,.405),p(.827,.585),p(.996,.864)],
        [.107,.156,.128,.084,.005],ink,6);
      arch([p(.068,.11),p(.276,.258),p(.558,.28),p(.754,.371)],
        [.036,.099,.06,.001],bronze,4);
      arch([p(0,.04),p(.137,-.148),p(.194,-.319)],[.064,.031,.006],ink,4);
   }
   arch([at(0,cy+.044,.484),at(-.088,cy+.261,.479),at(.076,cy+.541,.477),at(.252,cy+.487,.456)],
       [.067,.046,.046,.003],ink);
   dot(.096,cy+.519,.509,.062,red);
 }
 // A small open upper reading loft is seen in silhouette beyond the ridge.
 // The teaching hall has a long lantern clerestory in place of the tall loft.
 const roof=height+4.08+(library?2.81:3.29);
 const mid=f.child(0,-depth*.5,0);
 if(library){
   mid.block(0,roof-.938,0,5.018,1.691,3.436,ink);
   for(const side of pair){
     mid.block(0,roof-.492,1.711*side,5.041,.116,.169,bronze);
     for(let i=-3;i<=3;i++)mid.block(i*.731,roof-1.038,1.721*side,.129,1.137,.091,wood);
   }
   mid.block(0,roof-.13,0,5.315,.499,3.73,wood);
   mid.block(0,roof+.153,0,5.425,.156,3.84,bronze);
   mid.block(0,roof+.282,0,5.26,.136,3.761,ink);
   for(const i of pair)for(const j of [-1,0,1]){
      mid.pole(j*2.159,roof+1.475,i*1.431,.183,2.786,red,8);
      mid.block(j*2.159,roof+2.507,i*1.431,.972,.224,.916,glaze);
      mid.block(j*2.159,roof+2.289,i*1.431,.631,.179,.728,bronze);
      mid.block(j*2.159,roof+.914,i*1.431,.315,.091,.512,bronze);
      if(j!==0)mid.lantern(j*1.108,roof+1.66,i*1.426,1.26);
   }
   for(const i of pair){
      mid.block(0,roof+.862,i*1.431,4.86,.105,.22,tea);
      for(let j=-4;j<=4;j++)mid.block(j*.519,roof+.601,i*1.431,.086,.522,.132,tea);
   }
   mid.canopy(0,0,roof+2.813,7.279,6.397,1.786,ink);
   for(const [y,r,h,c] of [[4.756,.435,.432,night],[5.09,.286,.44,bronze],[5.285,.36,.106,glaze],[5.594,.158,.686,gold]])
     mid.pole(0,roof+y,0,r,h,c,10);
   mid.dot(0,roof+5.866,0,.271,bronze);
 }else{
   for(const i of pair){
      const cx=i*5.843;
      mid.block(cx,roof-.75,0,3.15,2.631,2.263,wood);
      for(const j of pair){
         mid.block(cx,roof+.094,j*1.148,2.936,.843,.114,paper);
         for(let a=-3;a<=3;a++)mid.block(cx+.437*a,roof+.073,j*1.22,.075,.889,.112,tea);
      }
      mid.canopy(cx,0,roof+.64,4.989,3.761,1.172,glaze,false);
   }
 }
}

// The Library's outer bay crosses the paved approach. It shares the two
// jambs at the wall, but the outer pillars are at x=-12.48, z=±3.73.
// Keep their actual footings, control rays and the swept Blood hull in sync.
export const readingBay=Object.freeze({run:3.52,post:3.73,beam:4.615,diameter:.694});
export function readingPorch(T,kit,f,arch){
 const {block,pole,at}=f;
 const {run,post,beam,diameter}=readingBay;
 const red=0xa33d25,blue=0x34605b,lacquer=0x543d31,ink=0x251d22,
       gilt=0xd49445,brass=0xf3c06c,jade=0x48857a,slate=0x596976;
 // A single swept roof. The leading edge is out past the pillars.
 f.canopy(0,1.49,4.855,9.97,6.106,1.263,0x35414d);
 block(0,beam-.058,run,8.93,.331,.494,red);
 block(0,beam+.118,run,9.39,.077,.744,gilt);
 block(0,beam-.239,run,8.726,.093,.428,ink);
 block(0,beam-.031,run+.262,7.66,.176,.082,blue);
 block(0,beam-.014,run+.311,6.899,.051,.033,gilt);
 // Exposed mortises on the outer face, and receding rafters to read
 // from below. Leave a high central bay for a small square coffer.
 for(let i=-6;i<=6;i++){
   const x=i*.657;
   const end=.141*Math.pow(Math.abs(i)/6,3);
   block(x,beam+.032+end,4.071,.145,.157,.651,lacquer);
   block(x,beam+.014+end,4.385,.236,.131,.116,blue);
   block(x,beam+.018+end,4.45,.105,.063,.032,brass);
   if(Math.abs(i)>1)block(x,beam+.092,1.957,.115,.139,3.618,lacquer);
 }
 for(const s of [-1,1]){
   const u=s*post;
   f.column(u,run,beam,true,diameter);
   for(const [y,r,h,c] of [[.033,.475,.066,slate],[.238,.428,.068,blue],
                           [.403,.387,.122,ink],[.467,.385,.033,gilt],
                           [3.032,.357,.052,blue],[3.096,.358,.037,gilt],
                           [3.172,.357,.041,blue],[3.824,.38,.202,lacquer]]){
      pole(u,y,run,r,h,c,12);
   }
   block(u,beam-.251,1.986,.277,.258,3.947,red);
   block(u-s*.15,beam-.251,1.986,.051,.064,3.947,gilt);
   // The return braces turn towards the door, unlike the court-facing elbows.
   const curve=(a,b,c=0)=>at(u+s*c,beam-b,run-a);
   arch([curve(0,1.76),curve(.126,1.417),curve(.431,.958),curve(.91,.663),curve(1.672,.538),curve(2.69,.505)],
        [.166,.164,.149,.126,.113,.012],lacquer,6);
   arch([curve(.194,1.479,-.111),curve(.526,.97,-.112),curve(1.08,.735,-.089),curve(1.79,.561,-.071)],
        [.038,.047,.036,.008],gilt,4);
   // A suspended silk spindle and a vermilion tassel inside each corner.
   const a=s*2.583;
   pole(a,4.17,3.084,.024,.481,gilt);
   f.lantern(a,3.354,3.084,1.22);
   for(const t of [-1,1]){
     const v=a+.144*t;
     block(v,2.597,3.085,.042,.467,.045,red);
     block(v,2.846,3.085,.064,.061,.056,brass);
   }
   for(const [x,y,h,d,c] of [[u,3.927,.139,.779,blue],[u,4.114,.151,.985,jade],
       [u,4.28,.136,1.196,blue],[u,4.386,.068,1.33,gilt]]){
       block(x,y,run+.078,d,h,d*.878,c);
   }
   for(const x of [1.066,2.054,2.94])block(x*s,4.578,1.982,.139,.174,3.262,ink);
   block(s*1.312,4.625,2.457,.166,.187,2.351,red);
   block(0,4.663,2.457+s*1.123,2.713,.175,.14,blue);
 }
 // An octagonal, receding well of lacquer, teal, and gilt above the path.
 const v=2.452;
 block(0,4.839,v,6.64,.055,3.687,0x684839);
 for(const [i,r,c] of [[0,1.01,blue],[1,.874,gilt],[2,.691,ink],[3,.589,jade],[4,.419,brass]]){
    const y=4.545+.059*i;
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4;
      block(r*Math.sin(a),y,v+r*Math.cos(a),r*.831,.117,.152,c,a);
    }
 }
 pole(0,4.804,v,.394,.052,ink,12);
 for(let j=0;j<8;j++){
   const a=j*Math.PI/4;
   block(.199*Math.sin(a),4.76,v+.199*Math.cos(a),.073,.051,.258,gilt,a);
 }
 pole(0,4.738,v,.102,.093,brass,12);
 kit.glow(...at(0,4.44,v),.895);
}
