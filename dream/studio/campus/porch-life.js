// Work left out for the day. All pieces join the ordinary baked courtyard
// cells. They never register hits, doors, lights or independent draw calls.
// Local +z faces the visitor. A group shares its support's elevation and LOD.
export function porchLife(T,k,at,kind){
  const [u,,v]=at(0,0,0), [dx,,dz]=at(0,0,1), yaw=Math.atan2(dx-u,dz-v);
  const base=k.at(u,v),pi=Math.PI, sides=[-1,1];
  const walnut=0x552c22, cedar=0x9e512b, reed=0xe8ad58, brass=0xf2bf57,
    paper=0xffedbc, warm=0xdfbb83, red=0xb33d24, indigo=0x253953, ink=0x211c28,
    celadon=0x8bc3aa, jade=0x206664, pewter=0x778d99, linen=0xf5d9a1;
  function put(g,c,x,y,z,w=1,h=1,d=1,a=0,t=0){
    const [i,j,l]=at(x,y,z);
    g.userData.distanceTier=3;
    k.geo(g,c,i,j+base-k.at(i,l),l,w,h,d,yaw+a,t);
  }
  const cube=new T.BoxGeometry(), round=new T.CylinderGeometry(1,1,1,8);
  const b=(x,y,z,w,h,d,c,t=0,a=0)=>put(cube,c,x,y,z,w,h,d,a,t);
  const rod=(x,y,z,r,h,c,t=0)=>put(round,c,x,y,z,r,h,r,0,t);
  const taper=(x,y,z,R,r,h,c,t=0)=>put(new T.CylinderGeometry(R,r,h,10),c,x,y,z,1,1,1,0,t);
  const ring=(x,y,z,r,w,c,arc=2*pi)=>put(new T.TorusGeometry(r,w,4,arc===2*pi?14:10,arc),c,x,y,z);
  const bead=(x,y,z,w,h,d,c)=>put(new T.IcosahedronGeometry(1,0),c,x,y,z,w,h,d);
  const Y=.828, Z=.207;
  function ledge(width,tone=cedar){
    b(0,Y-.042,.16,width,.084,.36,tone);
    b(0,Y-.067,.343,width-.035,.023,.013,reed);
    for(const d of sides)b(d*(width*.5-.106),Y-.154,.119,.069,.145,.248,walnut);
  }
  function cup(x,y,z,c){
    taper(x,y+.076,z,.091,.057,.152,c);
    rod(x,y+.158,z,.095,.018,paper);
    rod(x,y+.168,z,.075,.006,0x7c321c);
  }
  function bound(x,y,z,w,h,d,c){
    b(x,y+h*.5,z,w-.01,h-.01,d-.012,linen);
    for(const t of [0,h-.012])b(x,y+t+.006,z,w,.013,d,c);
    b(x-w*.5+.012,y+h*.5,z,.03,h,d,c);
  }
  function ribbon(x,y,z,w,h,c){
    b(x,y+.009,z-.102,w,.018,.22,c);
    b(x,y-h*.5,z,w,h+.01,.024,c);
    for(const t of [.031,.066])b(x,y-h+t,z+.013,w,.015,.006,linen);
  }
  function stamp(x,y,z){
    b(x,y+.026,z,.147,.052,.132,red);
    b(x,y+.101,z,.116,.1,.113,brass);
    bead(x,y+.177,z,.068,.063,.057,jade);
  }
  function parcel(x,y,z,w,h,d,c){
    b(x,y+h*.5,z,w,h,d,c);
    b(x,y+h*.5,z,.033,h+.009,d+.012,walnut);
    b(x,y+h*.5,z,w+.009,h+.012,.033,walnut);
    for(const t of sides)b(x+t*.043,y+h+.023,z,.115,.022,.037,red,.34*t);
  }
  function hook(y){
    b(0,y,.107,.105,.062,.241,walnut);
    b(0,y+.037,.216,.058,.097,.046,brass);
  }
  function hat(y,r){
    hook(y+.82*r);
    put(new T.CylinderGeometry(.12*r,r,.38*r,14).rotateX(pi/2),reed,0,y,.164);
    ring(0,y,.112,r,.019,walnut);
    ring(0,y,.167,.57*r,.023,red);
    for(const d of sides)b(d*.059,y-r-.088,.132,.018,.29,.019,walnut,-d*.28);
  }
  function satchel(x,y,z,w,c){
    b(x,y+.152,z,w,.304,.204,c);
    b(x,y+.246,z+.105,w+.012,.149,.028,walnut);
    ring(x,y+.3,z,w*.228,.021,cedar,pi);
    for(const d of sides){
      b(x+d*w*.32,y+.158,z+.118,.043,.31,.026,reed);
      b(x+d*w*.32,y+.168,z+.135,.065,.062,.014,brass);
    }
  }
  switch(kind){
    case 'library': { // Returns, a bookmark reaching over the edge.
      ledge(1.205,walnut);
      bound(-.232,Y,Z,.525,.113,.259,red);
      bound(-.273,Y+.113,Z,.431,.091,.228,jade);
      ribbon(-.159,Y+.204,.346,.049,.358,red);
      for(let i=0;i<3;i++){
        const h=[.44,.376,.41][i],x=.112+.113*i;
        b(x,Y+h/2,Z,.104,h,.225,[indigo,cedar,jade][i]);
        b(x,Y+h*.763,Z+.116,.072,.102,.009,paper);
        b(x,Y+.043,Z+.116,.104,.024,.01,brass);
      }
      b(.475,Y+.185,Z,.079,.379,.225,red,-.125);
      break;
    }
    case 'commons': { // Chalk, an eraser and a folding slate.
      ledge(1.166,jade);
      b(-.066,Y+.281,.133,.91,.562,.065,cedar);
      b(-.066,Y+.281,.169,.827,.484,.018,0x27393c);
      for(const t of sides)b(-.066+t*.294,Y+.567,.13,.086,.027,.061,brass);
      b(-.263,Y+.039,.264,.221,.078,.127,indigo);
      b(-.263,Y+.086,.264,.218,.025,.119,reed);
      for(const t of [0,1,2])b(.107+t*.077,Y+.015,.229+t*.033,.136,.028,.029,t===2?reed:paper,0,.37);
      break;
    }
    case 'tea': {
      ledge(1.128,red);
      taper(-.147,Y+.112,Z,.135,.105,.22,0x983d22);
      taper(-.147,Y+.248,Z,.079,.133,.062,cedar);
      rod(-.147,Y+.284,Z,.094,.023,brass);
      bead(-.147,Y+.314,Z,.044,.041,.042,walnut);
      ring(-.309,Y+.135,Z,.096,.023,walnut);
      taper(.032,Y+.173,Z,.034,.061,.207,cedar,-.866);
      cup(.314,Y,.231,celadon);
      break;
    }
    case 'lab': { // Sand timer in a brass cage between the old reagent tables.
      ledge(.84,indigo);
      for(const d of sides){
        rod(-.168,Y+.318+d*.292,Z,.131,.05,walnut);
        rod(-.168+d*.118,Y+.318,Z,.012,.54,brass);
        taper(-.168,Y+.318+d*.129,Z,d>0 ? .096:.011,d>0 ? .011:.096,.258,celadon);
      }
      taper(-.168,Y+.117,Z,.049,.101,.134,reed);
      for(const [i,r]of [.061,.048,.038].entries()){
        rod(.065+i*.115,Y+r,Z,r,2*r,brass);
        rod(.065+i*.115,Y+2*r+.017,Z,r*.56,.04,walnut);
      }
      break;
    }
    case 'script': { // Inkstone, resting brush, three handles well clear of the moon grille.
      ledge(1.078,walnut);
      b(.194,Y+.034,.239,.405,.068,.177,ink);
      b(.194,Y+.071,.243,.317,.009,.129,0x39404a);
      b(.077,Y+.09,.242,.482,.029,.024,reed,0,-.268);
      rod(-.359,Y+.146,Z,.106,.292,jade);
      rod(-.359,Y+.283,Z,.116,.041,brass);
      for(const d of [-1,0,1]){
        const h=.4-.075*d;
        b(-.359+d*.073,Y+.241+h*.5,Z,.026,h,.028,reed,-.294*d);
        b(-.359+d*(.072+.148*h),Y+.241+h*.961,Z,.036,.095,.036,ink,-.294*d);
      }
      break;
    }
    case 'fog': { // A knotted field flask on its peg.
      hook(1.69);
      ring(0,1.565,.146,.103,.018,walnut);
      bead(0,1.096,.194,.19,.221,.155,0xcb652b);
      bead(0,1.345,.194,.119,.151,.113,reed);
      rod(0,1.471,.194,.06,.088,walnut);
      rod(0,1.248,.194,.11,.057,red);
      break;
    }
    case 'commune': {
      ledge(1.172);
      for(let j=0;j<3;j++){
        b(-.209,Y+.076+j*.129,Z,.501,.127,.267,j===1?red:walnut);
        b(-.209,Y+.019+j*.129,.343,.489,.017,.009,brass);
      }
      b(-.209,Y+.422,Z,.524,.043,.281,red);
      b(-.209,Y+.462,Z,.143,.051,.041,brass);
      cup(.263,Y,Z,indigo);
      for(const t of sides)b(.334+t*.022,Y+.193,Z,.017,.318,.017,reed,-.31+t*.078);
      break;
    }
    case 'stars': { // A small sighting circle and its logbook.
      ledge(1.423,indigo);
      b(.17,Y+.046,Z,.583,.092,.245,walnut);
      b(.17,Y+.303,.142,.066,.464,.062,cedar);
      ring(.17,Y+.437,.207,.325,.03,brass);
      for(let i=0;i<12;i++){
        const a=i*pi/6;
        b(.17-.317*Math.sin(a),Y+.437+.317*Math.cos(a),.237,.02,i%3 ? .066:.117,.017,walnut,a);
      }
      b(.17,Y+.437,.263,.875,.045,.057,brass,.623);
      for(const d of sides)b(.17+.333*d,Y+.437+.239*d,.262,.046,.151,.057,cedar,.623);
      bead(.17,Y+.437,.291,.052,.052,.043,red);
      bound(-.477,Y,Z,.349,.101,.217,red);
      ribbon(-.532,Y+.101,.318,.034,.182,reed);
      break;
    }
    case 'press': { // A tiny bookbinder's press, twin screws and a wrapped folio.
      ledge(1.083,walnut);
      b(0,Y+.035,Z,.952,.07,.253,cedar);
      bound(.022,Y+.07,Z,.543,.109,.239,indigo);
      b(0,Y+.219,Z,.956,.08,.264,cedar);
      for(const d of sides){
        rod(d*.377,Y+.257,Z,.032,.457,ink);
        rod(d*.377,Y+.306,Z,.061,.085,brass);
        rod(d*.377,Y+.428,Z,.023,.246,red,pi*.5);
      }
      break;
    }
    case 'proofs': {
      b(0,1.801,.135,1.516,.064,.076,cedar);
      for(const d of sides)b(d*.652,1.777,.071,.083,.104,.15,walnut);
      for(const [i,h] of [.51,.79,.637].entries()){
        const x=(i-1)*.415;
        b(x,1.82-h*.5,.19,.384,h,.022,i===1?paper:warm,.04*(i-1));
        b(x,1.792,.181,.061,.158,.081,red,.057*(i-1));
      }
      break;
    }
    case 'rule': { // Woodworker's square and a plumb line.
      hook(1.867);
      b(0,1.856,.15,.948,.072,.066,cedar);
      b(-.422,1.46,.15,.081,.79,.055,reed);
      b(-.038,1.482,.15,1.082,.069,.046,cedar,.753);
      b(0,1.423,.202,.012,.841,.012,walnut);
      taper(0,.957,.202,.076,.005,.151,brass);
      for(let i=0;i<8;i++)b(-.428,1.177+i*.081,.179,i%2 ? .03:.057,.013,.011,walnut);
      break;
    }
    case 'kitchen':
    case 'pond': {
      const pond=kind==='pond';
      ledge(pond?1.104:1.38,pond?jade:walnut);
      ribbon(pond ? .236:-.392,Y,.343,pond ? .29:.334,pond ? .33:.384,pond?indigo:red);
      if(pond){
        cup(-.353,Y,Z,paper);
        cup(-.109,Y,.239,celadon);
        b(.185,Y+.028,Z,.461,.036,.026,reed,0,-.243);
      }else{
        for(let i=0;i<3;i++)taper(.174,Y+.087+i*.073,Z,.144,.091,.161,i===1?jade:paper);
        b(.463,Y+.183,Z,.039,.414,.055,cedar,-.374);
        bead(.377,Y+.065,Z,.111,.071,.104,red);
      }
      break;
    }
    case 'leaf': { // Woven drying screen with the last scattered leaves.
      hook(1.766);
      const g=new T.CylinderGeometry(.389,.389,.063,14).rotateX(pi/2);
      put(g,0xbe8750,0,1.395,.134);
      ring(0,1.395,.173,.398,.036,cedar);
      for(let i=-3;i<=3;i++){
        const span=2*Math.sqrt(.385**2-(i*.094)**2);
        b(i*.094,1.395,.168,.011,span,.01,reed);
        b(0,1.395+i*.094,.173,span,.012,.011,reed);
      }
      for(const [x,y,a] of [[-.139,.066,.434],[.077,.138,-.77],[.166,-.065,.45],[-.06,-.121,-.71]]){
        b(x,1.395+y,.19,.139,.046,.025,jade,a);
      }
      break;
    }
    case 'charts': { // Survey rolls in a copper-hooped case.
      ledge(.878,walnut);
      taper(-.132,Y+.176,Z,.126,.107,.352,red);
      rod(-.132,Y+.348,Z,.136,.04,brass);
      for(const d of sides){
        rod(-.133+d*.081,Y+.418,Z,.053,.55+d*.13,paper,-d*.122);
        rod(-.133+d*.093,Y+.518,Z,.058,.043,cedar,-d*.122);
      }
      bound(.214,Y,.207,.284,.124,.199,jade);
      break;
    }
    case 'ladle': {
      hook(1.772);
      ring(0,1.707,.158,.065,.013,reed);
      b(.042,1.387,.159,.038,.539,.048,reed,.147);
      b(.081,1.165,.159,.053,.05,.061,red,.147);
      put(new T.CylinderGeometry(.124,.095,.12,10).rotateX(pi/2),cedar,.096,1.048,.166);
      put(new T.CylinderGeometry(.098,.097,.008,10).rotateX(pi/2),walnut,.096,1.048,.228);
      break;
    }
    case 'scope': { // A collapsed brass viewing tube resting on its yoke.
      ledge(1.267,walnut);
      for(const d of sides)b(.247*d,Y+.117,Z,.081,.234,.126,red);
      rod(0,Y+.295,Z,.104,.793,cedar,pi/2);
      rod(-.458,Y+.295,Z,.067,.214,brass,pi/2);
      rod(-.559,Y+.295,Z,.083,.04,ink,pi/2);
      rod(.389,Y+.295,Z,.121,.094,brass,pi/2);
      rod(.438,Y+.295,Z,.092,.012,indigo,pi/2);
      break;
    }
    case 'registry':
      ledge(1.047);
      bound(-.158,Y,Z,.516,.152,.256,indigo);
      ribbon(-.238,Y+.151,.352,.058,.304,red);
      stamp(.31,Y,Z);
      break;
    case 'post':
      ledge(.975,walnut);
      parcel(-.148,Y,.209,.509,.201,.248,warm);
      parcel(-.164,Y+.205,.222,.366,.138,.201,paper);
      b(.263,Y+.146,.162,.175,.287,.16,red);
      for(let i=0;i<3;i++)b(.263,Y+.306,.124+.048*i,.149,.166+i*.061,.027,i===1?warm:paper,i*.041);
      break;
    case 'wick': {
      // A short wall rack within reach of the lanterns. Keep the wick
      // shears on their own brass peg above the spool of twisted cotton.
      const y=1.266;
      b(0,y+.21,.032,.62,.554,.065,walnut);
      b(0,y+.47,.065,.677,.047,.112,cedar);
      b(0,y-.036,.165,.694,.073,.352,cedar);
      for(const d of sides)b(.254*d,y-.112,.101,.039,.171,.125,walnut,d*.13);
      b(0,y-.026,.344,.655,.012,.008,reed);
      // A plugged celadon oil flask with a fine foot and a flared lip.
      const x=-.143;
      rod(x,y+.02,Z,.096,.04,jade);
      bead(x,y+.147,Z,.142,.156,.126,celadon);
      taper(x,y+.27,Z,.045,.112,.102,celadon);
      rod(x,y+.34,Z,.044,.057,jade);
      rod(x,y+.37,Z,.063,.027,celadon);
      rod(x,y+.403,Z,.037,.046,reed);
      rod(.155,y+.083,Z,.065,.135,paper);
      for(const j of [0,1])rod(.155,y+.011+j*.141,Z,.083,.022,red);
      b(.095,y+.069,Z+.032,.096,.014,.013,warm,-.68);
      b(.121,y+.421,.091,.16,.024,.077,brass);
      for(const d of sides){
        ring(.121+d*.054,y+.396,.118,.044,.012,brass);
        b(.121+d*.005,y+.283,.116+d*.011,.023,.172,.018,pewter,-d*.395);
      }
      bead(.121,y+.284,.138,.019,.019,.014,brass);
      break;
    }
    case 'cuttings': {
      // A split-bamboo picking basket on the pergola post, clear of the seat.
      const z=.162;
      hook(1.349);
      ring(0,1.152,z,.203,.017,reed,pi);
      taper(0,1.036,z,.198,.13,.251,cedar);
      for(const i of [0,1,2]){
        const r=.146+i*.026;
        taper(0,.947+i*.095,z,r+.006,r,.024,reed);
      }
      rod(0,1.166,z,.194,.012,walnut);
      for(const d of sides){
        b(d*.191,1.131,z,.037,.103,.045,red);
        b(-.03+d*.087,1.214,z+.064,.015,.225,.018,jade,-d*.69);
      }
      // One cut raceme lies over the lip. The stem and leaves face the path.
      b(.093,1.223,z+.097,.19,.024,.041,jade,.278);
      b(.186,1.184,z+.154,.12,.016,.023,jade,-.69,-.61);
      for(const d of sides)b(.109+d*.088,1.253,z+.08,.137,.045,.05,d<0?0x73904d:jade,d*.43);
      for(let j=0;j<5;j++){
        const r=.059-.008*j;
        bead(.208+.018*Math.sin(j*4),1.173-j*.055,z+.187,r,r*1.16,r,j%2?0x9258aa:0xd2a3e9);
      }
      break;
    }
    case 'portal-knot': {
      // Silk through pierced jade. Both gateposts carry the same local work.
      const y=1.938;
      b(0,y+.221,.044,.058,.057,.103,brass);
      b(0,y+.151,.096,.027,.172,.028,red);
      ring(0,y,.094,.116,.037,jade);
      ring(0,y,.123,.116,.011,celadon);
      for(const d of sides){
        b(d*.046,y-.159,.098,.027,.153,.025,red,d*.63);
        b(d*.046,y-.269,.098,.027,.153,.025,red,-d*.63);
      }
      b(0,y-.215,.094,.181,.018,.018,red);
      bead(0,y-.215,.112,.038,.042,.036,brass);
      b(0,y-.371,.093,.034,.17,.036,red);
      for(const j of [-1,0,1])
        b(.022*j,y-.54+.017*j,.094,.023,.251,.028,j===0?0xda5936:red,.073*j);
      b(0,y-.42,.098,.076,.056,.043,brass);
      break;
    }
    case 'gate':hat(1.286,.317);break;
    case 'bus':
      satchel(-1.585,.539,-.702,.558,0x197279);
      ribbon(-1.111,.539,-.374,.284,.359,red);
      break;
    case 'field':
      b(.694,.837,-.236,.451,.047,.531,indigo,0,-.15);
      b(.694,.866,-.236,.403,.016,.485,paper,0,-.15);
      for(const s of sides){
        b(.688+s*.067,.886,-.245,.136,.012,.074,jade,0,s*.76);
        b(.706+s*.074,.886,-.336,.12,.012,.05,0x9e6031,0,s*.88);
      }
      b(.698,.899,-.25,.011,.009,.312,walnut,0,-.098);
      rod(-.656,.937,-.245,.099,.249,red);
      for(let i=0;i<3;i++)b(-.724+i*.066,1.138-i*.043,-.228,.021,.389,.022,i===0?ink:reed,.32-i*.283);
      break;
    case 'gallery':
      ribbon(-1.188,.81,1.543,.46,.436,jade);
      ribbon(-.753,.81,1.549,.216,.344,reed);
      b(-1.19,.638,1.34,.46,.356,.025,jade);
      b(-.75,.708,1.333,.216,.219,.023,reed);
      break;
    case 'dawn':
      satchel(-.884,.452,-.053,.505,red);
      break;
    case 'garden':
      b(.789,.483,.043,.567,.064,.357,walnut,0,.105);
      cup(.724,.515,.085,paper);
      bead(.956,.586,.063,.076,.088,.076,0xdd7027);
      break;
    case 'shed': { // North face of the slatted tool wall. A fork and a trowel.
      b(0,1.723,.085,1.716,.106,.184,walnut);
      for(const d of sides){
        const x=d*.416;
        b(x,1.696,.191,.075,.077,.176,brass);
        ring(x,1.637,.206,.082,.014,walnut);
        rod(x,1.349,.206,.032,.446,reed);
        rod(x,1.148,.206,.045,.106,red);
        if(d<0){
          b(x,1.079,.206,.311,.083,.044,pewter);
          for(const i of [-1,0,1])b(x+i*.132,.917,.211,.029,.32,.047,pewter);
        }else{
          b(x,.998,.213,.185,.248,.045,pewter);
          b(x,.882,.213,.131,.131,.046,pewter,pi*.25);
        }
      }
      break;
    }
    case 'wreath':ring(0,1.472,.166,.224,.051,jade);hook(1.69);
      for(const d of sides)bead(d*.093,1.27,.214,.066,.07,.047,d<0?red:reed);
      break;
    case 'apron':hook(1.663);ring(0,1.541,.136,.121,.014,walnut);
      b(0,1.293,.149,.281,.318,.039,indigo);
      b(0,.936,.149,.516,.476,.041,indigo);
      b(.106,.955,.178,.201,.151,.029,celadon);
      b(0,1.132,.171,.567,.076,.029,reed);
      break;
    case 'straw':hat(1.521,.248);break;
    case 'broom':hook(1.72);
      b(.019,1.194,.175,.044,1.172,.039,cedar,.056);
      taper(.058,.498,.174,.054,.189,.326,reed,.056);
      rod(.05,.613,.175,.086,.048,red);
      break;
  }
}
