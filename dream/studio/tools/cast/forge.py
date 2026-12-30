"""Kiln tile, chased bronze, mechanical artists and seed planters."""
from atelier import *
from embroidery import *
from orchard import shut_eye,lick
from feathers import shawl
from insects import fringe

def strut(k,a,b,r,c,mat=TILE,squared=False):
    x,y,z=Vector(b)-Vector(a)
    def end(f,r):return (a[0]+x*f,a[1]+y*f,a[2]+z*f,r)
    k.path([(*a,0),end(.016,r*.85),end(.085,r),end(.916,r),end(.99,.854*r),(*b,0)],
           c,mat,n=8 if squared else 14,sub=1,tag='chamfered armature')

def rivets(k,locations,cream,r=.012):
    for i,p in enumerate(locations):
        k.oval(p,(r,r,r),ramp(stain(cream,.63),cream,mix(cream,FLECK,.22)),GOLD,n=8,power=.64,tag='rivet')

def gear_hand(k,p,s,c,bright,angle=(0,0,0),opening=.0,scale=1):
    with k.frame(p,scale,angle):
        block(k,(0,0,-.037),(.079,.083,.056),c,TILE,bevel=.54)
        for j in range(3 if k.fine else 2):
            y=(j-.96)*.047
            a=(s*.065,y,.006)
            b=(s*.027,y,.056)
            d=(-s*.038,y,.051+.051*opening)
            strut(k,a,b,.023,bright,squared=True)
            strut(k,b,d,.022,c,squared=True)
            k.oval(a,(.021,.023,.024),stain(bright,.86),GOLD,n=8)
        strut(k,(-s*.047,.065,-.054),(-s*.061,.058,.022),.035,bright)
        k.oval((-s*.052,.055,.018),(.043,.026,.033),c,TILE,n=11)
def metal_legs(k,ink,tint,trim,spread=.143,sole=0x3e252f,d=1,bronze=False):
    with k.frame((0,0,0),d):
        for s,ab in ((-1,'L'),(1,'R')):
            x=spread*s
            k.bone('leg'+ab,(x,.513,0))
            with k.frame((x,0,0),1,(0,s*.18,0)):
                plate=GOLD if bronze else TILE
                strut(k,(0,.251,-.028),(0,.519,-.013),.083,ink)
                block(k,(0,.447,.002),(.106,.127,.111),ramp(stain(ink,.68),tint,stain(tint,1.055)),plate,(.11,0,0),.567)
                k.oval((0,.296,.012),(.114,.102,.11),ink,TILE,n=17)
                k.oval((0,.309,.074),(.089,.081,.067),stain(trim,.85),plate,n=14,power=.66)
                k.profile([(.092,0,0),(.099,.112,.122),(.182,.121,.129),(.245,.114,.113),(.267,.086,.081),(.277,0,0)],
                          ramp(ink,tint,tint,stain(tint,1.2)),plate,n=19,power=.7)
                block(k,(0,.044,.056),(.132,.043,.187),sole,TILE,bevel=.55)
                block(k,(0,.105,.069),(.127,.082,.172),ink,plate,bevel=.54)
                for j in [-1,1]:
                    block(k,(.053*j,.097,.163),(.051,.063,.089),tint,plate,bevel=.534)
                if k.fine:
                    rivets(k,[(.095*s,.264,.083),(.079*s,.431,.109)],trim,.014)
                    k.line([(-.088,.197,.112),(0,.195,.129),(.088,.197,.112)],.0036,trim,GOLD,n=6)
    k.pick('hips')
def elbow(k,s,a,b,p,ink,tint,trim,scale=1,metal=False):
    k.bone('fore'+('R' if s>0 else 'L'),a,'hips')
    mat=GOLD if metal else TILE
    strut(k,a,b,.081*scale,ink)
    for x in [a,b]:k.oval(x,(.119*scale,.112*scale,.125*scale),ink,mat,n=15)
    strut(k,b,p,.068*scale,ink)
    m=tuple(a[i]*.87+b[i]*.13 for i in range(3))
    block(k,m,(.143*scale,.156*scale,.144*scale),ramp(ink,tint,mix(tint,FLECK,.078)),mat,(0,0,s*.117),.566)
    strut(k,tuple(b[i]*.92+p[i]*.08 for i in range(3)),tuple(b[i]*.152+p[i]*.848 for i in range(3)),.113*scale,tint,mat,True)
    with k.frame((b[0]+s*.091*scale,b[1],b[2]),scale,(0,s*1.47,0)):
        pin(k,(0,0,0),.053,trim,'bolt')
    if k.fine:
        rivets(k,[(m[0]+s*.072,m[1]+d*.062,m[2]+.134*scale) for d in [-1,1]],trim,.0125)
    gear_hand(k,p,s,tint,trim,(0,.177*s,0),scale=scale)

def plate_ear(k,s,color,lining,rim):
    # The angular opening and cupped inside follow the tournament silhouette.
    with k.frame((s*.305,.067,-.038),1,(.116,s*.478,-s*.362)):
        def die(u,v):
            x,y,z=knots([(0,0,-.083),(.132,.209,-.069),(.203,.288,-.006),(.221,.297,.042),
                         (.191,.251,.086),(.167,.197,.078),(.108,.135,.025),(0,0,.021)],v)
            t=u*tau
            return (x*sin(t)*(1-.266*max(0,cos(t))),y*cos(t),z)
        k.lathe(die,lambda u,v,p:mix(color,lining,S((v-.603)*11)),17,11,TILE,tag='enamel ear cup')
        k.path([(s*.009,-.081,.029,0),(s*.048,-.011,.054,.037),
               (s*.004,.109,.047,.029),(-s*.084,.141,.059,0)],rim,TILE,n=8,sub=3)
def tapir_head(k,detail=True):
    shade=0x291831;plum=0x51213c;rose=0xa81a54;pink=0xe63576;laser=0xff4e9a
    for s in (-1,1):
        k.bone('ear'+('R' if s==1 else 'L'),(s*.221,.118,-.061),'head')
        plate_ear(k,s,shade,rose,0x862553)
        k.pick('head')
    # Separate jaw, enamel cheek shields and stepped forehead.
    block(k,(0,.048,0),(.272,.199,.23),ramp(shade,plum,shade),TILE,bevel=.51)
    block(k,(0,.193,-.021),(.264,.092,.236),ramp(0x3c1d3a,0x572142,0x472441),TILE,(-.056,0,0),.435)
    block(k,(0,.153,.223),(.06,.126,.017),rose,TILE)
    for j in [-1,1]:block(k,(j*.035,.268,.029),(.013,.019,.213),pink,TILE)
    k.path([(0,-.198,-.142,0),(0,-.208,.025,.138,.078),(0,-.184,.159,.185,.089),
             (0,-.218,.31,.137,.052),(0,-.194,.382,0)],ramp(plum,rose,pink),TILE,n=13,sub=3,axis=(0,1,0),tag='hinged jaw')
    block(k,(0,-.129,.214),(.171,.096,.102),0x190f23,INK,bevel=.621)
    for j in range(-2,3):
        x=j*.05
        block(k,(x,-.181+.007*abs(j),.32-.005*abs(j)),(.0235,.032,.035),ramp(0x9e315c,0xff5396),TILE,
              (-.21,.174*j,-.07*j),bevel=.49)
    for s in [-1,1]:
        block(k,(s*.214,-.067,.132),(.089,.111,.128),ramp(plum,rose,0xe3356f),TILE,(.278,s*.261,s*.22),.375)
        with k.frame((s*.13,.068,.232),1,(0,.12*s,0)):
            k.oval((0,0,-.004),(.112,.11,.047),shade,TILE,n=17)
            k.ring((0,0,.029),.088,.016,0x762244,GOLD,(pi/2,0,0),n=21)
            k.oval((0,0,.024),(.082,.082,.036),ramp(0xff77b8,laser,0xc01066),LIGHT,n=17)
            k.oval((-.026,.022,.061),(.021,.025,.004),0xffe8dd,LIGHT,n=9)
        if detail:
            rivets(k,[(s*.205,.205,.2),(s*.29,-.046,.216)],0xff9a9f,.012)
            k.oval((s*.249,-.139,.063),(.068,.064,.066),rose,TILE,n=12)
            with k.frame((s*.302,-.148,.073),1,(0,s*1.59,0)):pin(k,(0,0,.0),.045,0xbb3463,'bolt')
    k.bone('trunk',(0,-.017,.206),'head')
    k.path([(0,.01,.089,0),(0,-.009,.21,.131),(0,-.034,.341,.113),(.048,-.098,.48,.091),
            (.184,-.077,.555,.076),(.258,-.024,.573,.068),(.274,.064,.544,.063),(.234,.116,.508,.065),(.213,.096,.48,0)],
            ramp(0x7b2142,0xbb2557,0xe22c6e,0x92234d,pink),TILE,n=16,sub=3,flute=.027,tag='prehensile trunk')
    for j in range(3):
        f=j/2
        k.path([(-.077+.02*f,-.044-.021*f,.326+.068*f,0),(-.044+.01*f,.038-.021*f,.328+.068*f,.014),
           (.0+.033*f,.074-.029*f,.329+.068*f,.013),(.057+.024*f,.045-.039*f,.326+.068*f,.014),
           (.10+.009*f,-.009-.037*f,.326+.068*f,0)],0x772746,TILE,n=7)
    k.oval((.262,.083,.581),(.03,.025,.011),0x681139,INK,n=12)
    k.pick('head')
def hammer(k):
    shadow=0x351933;plum=0x762045;rose=0xb9255c;peony=0xf34788;blue=0x194fbf
    k.bone('hips',(0,.476,0))
    metal_legs(k,shadow,rose,plum,.151,sole=0x25152a)
    k.profile([(.401,0,0),(.43,.218,.147),(.56,.285,.196),(.737,.317,.214),(.902,.262,.163),(.971,.211,.129),(.986,0,0)],
              ramp(plum,shadow,0x512244,shadow),TILE,n=23,power=.791)
    for j in range(3):
        k.line([(-.213,.682-j*.046,.139),(0,.634-j*.046,.213),(.223,.697-j*.046,.142)],.012,
                0x762244,TILE,n=7)
    belt(k,.506,.262,.187,.051,0x48253a,shadow,0,-.134)
    block(k,(.067,.498,.199),(.081,.063,.017),peony,TILE,(0,0,-.13))
    block(k,(.067,.496,.22),(.061,.036,.01),plum,TILE,(0,0,-.13))
    k.path([(-.25,.898,.069,0),(-.169,.848,.191,.056,.018),(.026,.641,.224,.061,.019),(.225,.483,.157,.065,.016),
            (.28,.457,.024,0)],ramp(0x71313b,0x9f583f,0x833537),SILK,n=12,sub=3)
    shawl(k,blue,0x659de1,brass=False,rise=-.029)
    k.tuft([(-.188,.948,-.08,0),(-.391,.826,-.189,.093,.041),(-.516,.924,-.301,.064,.025),(-.68,.859,-.281,0)],
            0x142879,0x3765e3,SILK,n=11)
    for s in [-1,1]:
        hand=(s*(.305+.079*s),.647+.141*s,.283+.012*s)
        elbow(k,s,(s*.279,.812,-.011),(s*.418,.578+.062*s,.06),hand,shadow,plum,rose)
        if s>0:
            with k.frame(hand,1,(-.07,.3,-.265)):
                brush(k,(0,0,0),1.21)
                k.tuft([(0,.192,0,0),(0,.231,0,.027),(-.003,.262,.002,.025),
                        (-.044,.323,.022,0)],peony,0xff80c2,TILE)
                k.oval((.017,-.119,.005),(.007,.031,.012),0xfc5a9e,TILE,n=8)
        else:
            with k.frame((-.184,.509,.302),1,(-.51,.407,.083)):
                k.oval((0,-.014,0),(.183,.141,.018),0xb67144,WOOD,n=20)
                for j,c in enumerate([peony,blue,0xffbd3a,0x5dc7a5]):
                    a=j*1.42+.35
                    k.oval((.118*sin(a),.081*cos(a)-.02,.021),(.037,.024,.009),c,TILE,n=12)
    k.pick('hips')
    with k.frame((0,.69,-.211),1,(.077,pi,.117)):
        block(k,(0,0,0),(.17,.112,.033),0x23172b,TILE)
        block(k,(0,.007,.03),(.148,.095,.012),plum,TILE)
        for j in range(5):
            block(k,((j-2)*.049,0,.042),(.011,.062,.008),shadow,TILE,(0,0,-.23),.61)
        rivets(k,[(s*.134,j*.073,.043) for s in [-1,1] for j in [-1,1]],rose,.008)
    k.bone('head',(0,.936,.014),'hips')
    with k.frame((0,1.175,.011),1,(.03,.092,.019)):tapir_head(k)

def gardener(k):
    cream=0xffe5ac;warm=0xdf995d;clay=0xf9d48f;olive=0x617a39;dark=0x294030;bud=0x8bbd3d
    k.bone('hips',(0,.321,0))
    metal_legs(k,olive,cream,olive,.155,sole=dark,d=.81)
    k.profile([(.303,0,0),(.325,.106,.117),(.366,.2,.141),(.447,.224,.182),
               (.717,.212,.176),(.767,.177,.135),(.821,.081,.069),(.822,0,0)],
              ramp(olive,clay,cream,cream,olive),TILE,n=24,sub=2)
    belt(k,.446,.227,.193,.045,olive,clay,-.007,.087)
    block(k,(-.052,.44,.193),(.064,.054,.019),warm,GOLD,(0,0,.087))
    pin(k,(-.052,.44,.212),.038,olive,'jade')
    for s in (-1,1):
        hand=(s*.112,.479,.296)
        elbow(k,s,(s*.24,.689,.004),(s*.318,.476,.104),hand,olive,cream,clay,.799)
    k.pick('hips')
    with k.frame((0,-.029,.002),.861):
        shawl(k,olive,0xc0c95d,False,-.018,True)
    # A still damp seedling, pot with actual outer lip, soil and fresh unfurled leaves.
    k.bone('work',(0,.475,.24),'hips')
    with k.frame((0,.488,.326),.865):
        k.profile([(-.106,0,0),(-.096,.074,.074),(.024,.106,.106),(.047,.113,.113),(.055,.084,.084),(.049,0,0)],
                 ramp(0x9e422c,0xc96a44,0xe79451,0xf5c17b),TILE,n=18)
        k.ring((0,.048,0),.108,.0125,0xf7b97b,TILE,n=21)
        k.oval((0,.049,0),(.101,.017,.101),0x5e3324,STRAW,n=13)
        k.ring((0,-.079,0),.081,.006,0xed9955,TILE,n=16)
        sprig(k,(0,.09,0),1.17,-.17,bud)
        if k.fine:
            for j in range(6):
                a=tau*j/6
                k.oval((.065*cos(a),.068,.064*sin(a)),(.011,.007,.013),0x946544,STRAW,n=8)
    k.pick('hips')
    with k.frame((0,.563,-.191),1,(.0,pi,.167)):
        strut(k,(0,0,-.026),(0,0,.076),.018,warm,GOLD)
        k.bone('spring',(0,0,.023),'hips')
        for d in (-1,1):
            k.ring((d*.045,.0,.086),(.045,.036),.01,0xf6b263,GOLD,(pi/2,0,0),n=17)
    k.bone('head',(0,.789,.01),'hips')
    with k.frame((0,1.032,.002),1,(.053,.132,-.047)):
        k.oval((0,0,0),(.301,.273,.273),ramp(0x987344,clay,olive,cream),TILE,n=26)
        k.oval((0,-.022,.043),(.281,.242,.255),ramp(warm,cream,0xffedc3,cream),TILE,n=30,
               carve=lambda x,y,z,u,v:(x*(1-.119*y),y,z),tag='faceplate')
        for s in [-1,1]:
            with k.frame((s*.26,.028,-.013),.96,(0,s*1.343,-.12*s)):
                k.oval((0,0,0),(.169,.168,.099),ramp(dark,olive,0x8dac54),TILE,n=17,power=.76)
                k.oval((0,.015,.072),(.135,.136,.036),cream,TILE,n=17)
                k.ring((0,.015,.1),.112,.006,warm,GOLD,(pi/2,0,0),n=20)
                for d in (-1,1):leaf(k,(.0,-.047,.115),(d*.067,.075-.023*d,.117),.032,0xed805b)
            shut_eye(k,s,(s*.133,-.013,.273),.076,0x3c2d25)
            k.oval((s*.173,-.055,.241),(.046,.023,.014),0xff9c78,SATIN,(0,.708*s,.141*s),n=12)
            k.path([(s*.123,.246,-.038,0),(s*.161,.191,.118,.034,.02),(s*.23,.077,.176,.016,.019),
                    (s*.248,.044,.122,0)],0xd6a56c,TILE,n=10)
            if k.fine:
                for j in [-1,1]:
                    x=.172+.01*j
                    k.line([(s*x,-.063,.26),(s*(x+.009),-.048,.25)],.0022,0xf16d5b,SATIN,n=6)
        lick(k,(0,-.09,.276),.52,fang=False)
        block(k,(0,.21,.117),(.075,.062,.044),olive,TILE,(-.278,0,.05),bevel=.52)
        k.oval((0,.255,.018),(.073,.036,.071),olive,TILE,n=16,power=.6)
        k.bone('sprout',(0,.261,.013),'head')
        sprig(k,(0,.304,.017),1.659,.044,bud)
    k.bone('friend',(.257,.751,.047),'hips')
    with k.frame((.358,.85,.113),.48,(-.211,-.589,.036)):
        k.oval((0,0,0),(.199,.204,.219),ramp(clay,cream,0xfff4c0),FUR,n=18)
        k.oval((0,.127,.089),(.178,.163,.159),ramp(cream,0xffe6b3),FUR,n=17)
        for s in (-1,1):
            k.oval((s*.174,-.025,.007),(.061,.104,.144),olive,FUR,(.358,0,0),n=14)
            shut_eye(k,s,(s*.086,.154,.225),.056,0x563727)
            k.oval((s*.082,-.184,.09),(.047,.034,.09),warm,SATIN,n=9)
        k.path([(0,.082,.191,0),(0,.091,.252,.063,.03),(0,.078,.354,0)],0xe38236,SATIN,n=9,axis=(0,1,0))
        sprig(k,(0,.29,-.028),1.,.453,bud)
        fringe(k,(0,0,-.081),(.01,.139,-.369),.091,olive,bud)

def neris(k):
    white=0xfff2d9;blue=0x154894;dark=0x352844;ivory=0xd7c4ae;red=0xb42d25;azure=0x38bfff
    k.bone('hips',(0,.467,-.03))
    metal_legs(k,0x454562,ivory,0x8799ba,.148,sole=dark)
    # A segmented counterweight, blue vertebral inserts and a short archivist's pencil.
    with k.frame((0,.768,-.192),1,(0,pi,0)):
        block(k,(0,0,0),(.241,.164,.059),0x982a28,SILK,bevel=.442)
        block(k,(0,.095,.046),(.242,.068,.024),red,SILK)
        block(k,(0,.079,.071),(.191,.017,.006),0xffeaca,SILK)
        for j in [-1,0,1]:
            k.line([(-.131,-.076+.027*j,.061),(-.078,-.06+.027*j,.067),(-.023,-.081+.027*j,.068),
                 (.049,-.064+.027*j,.067),(.125,-.088+.027*j,.062)],.0058,0xffd394,SILK,n=6)
        for s in (-1,1):
            block(k,(s*.171,.0,.066),(.017,.048,.017),0x6c333c,SILK)
            block(k,(s*.171,.0,.083),(.021,.02,.006),0xb69a79,GOLD)
            k.line([(s*.152,.101,.043),(s*.194,.207,-.161),(s*.187,.205,-.313),(s*.146,.109,-.433)],.032,red,SILK,n=9)
    k.bone('tail',(0,.503,-.137),'hips')
    k.path([(0,.571,-.07,0),(0,.462,-.184,.171,.156),(-.157,.294,-.412,.135),
         (-.324,.18,-.546,.089),(-.609,.133,-.493,.052),(-.764,.163,-.362,0)],
         ramp(dark,0x8f899a,ivory,0xf8dcc6),TILE,n=13,sub=3,axis=(0,1,0))
    for i,(x,y,z) in enumerate([(0,.538,-.258),(-.135,.412,-.392),(-.25,.306,-.515),(-.402,.234,-.561),(-.553,.179,-.511)]):
        u=1-i*.117
        block(k,(x,y,z),(.059*u,.072*u,.071*u),ivory,TILE,(-.33,0,-.404),.47)
        k.tuft([(x,y,z,0),(x,y+.072*u,z-.018,.044*u),
                (x-.058*u,y+.151*u,z-.049,0)],blue,azure,TILE)
    k.pick('hips')
    k.profile([(.362,0,0),(.419,.216,.163),(.559,.243,.197),(.838,.289,.193),(.901,.25,.179),(1.064,0,0)],
              ramp(blue,0x1f3561,0x1e487b,blue),SILK,n=23)
    for s in [-1,1]:
        hand=(s*(.216-.024*s),.653+.044*s,.296)
        elbow(k,s,(s*.273,.813,-.01),(s*.361,.61,.027),hand,dark,white,ivory,.94)
        if s>0:
            book(k,(s*.118,.66,.276),1.08,blue,False,(-.105,.081,-.12))
        else:
            brush(k,hand,.844,(.111,0,.313),True)
        k.pick('hips')
        with k.frame((s*.13,.763,.119),1,(.08,.236*s,-.094*s)):
            block(k,(0,0,0),(.111,.243,.121),ramp(0x851c20,red,0xe1482d),SILK,bevel=.64)
            for j in [0,1]:
                block(k,(0,-.021+.195*j,.104),(.11,.013,.019),0x701b28,SILK)
            if s<0:
                # A white open field with a blue wave crossing the shoulder patch.
                block(k,(0,.081,.114),(.057,.049,.007),white,SILK)
                for i in range(2):
                    k.line([(-.046,.085+.019*i,.123),(-.025,.064+.019*i,.124),(.021,.092+.019*i,.124),
                        (.046,.077+.019*i,.123)],.005,blue,SILK,n=5)
            else:
                block(k,(0,.091,.126),(.06,.011,.009),white,SILK)
                block(k,(0,.091,.127),(.012,.057,.009),white,SILK)
    belt(k,.531,.279,.22,.056,0x753532,0xb97c59,-.011,.007)
    block(k,(0,.532,.212),(.065,.041,.015),0x987f65,GOLD)
    k.path([(0,.876,-.03,0),(0,.943,-.014,.113),(0,1.146,.01,.127),(0,1.325,.007,0)],ivory,TILE,n=18,sub=3)
    for j in range(3):
        k.ring((0,.974+j*.069,-.008),.123,.026,white if j%2==0 else 0xb7a7a0,TILE,(-.145,.012,.051),n=20)
    k.bone('head',(0,1.126,.016),'hips')
    with k.frame((0,1.311,.053),1,(.031,.277,-.017)):
        block(k,(0,.012,-.036),(.243,.218,.264),ramp(0x846d6e,ivory,white),TILE,bevel=.707)
        block(k,(0,-.093,.199),(.21,.141,.343),ramp(0xa88985,ivory,white),TILE,(-.013,0,0),.515)
        block(k,(0,.001,.291),(.22,.101,.267),ramp(ivory,0xf8e8d7,white),TILE,(.014,0,0),.451)
        for s in [-1,1]:
            # Jaw line wraps around the muzzle, its enamel teeth lock in silhouette.
            line=[(s*.176,-.087,.551),(s*.213,-.084,.466),(s*.215,-.055,.417),
                  (s*.218,-.055,.368),(s*.22,-.084,.339),(s*.222,-.086,.299),
                  (s*.221,-.056,.26),(s*.214,-.057,.208),(s*.209,-.088,.178),(s*.15,-.107,.059)]
            k.line(line,.007,dark,INK,n=7,sub=1)
            k.line([(s*.171,-.087,.551),(s*.111,-.092,.554),(s*.079,-.072,.556),
                    (s*.031,-.074,.558),(0,-.094,.557)],.007,dark,INK,n=7,sub=1)
            k.oval((s*.103,.081,.543),(.014,.034,.009),dark,INK,(-.245,0,.157*s),n=9)
            with k.frame((s*.162,.13,.162),1,(0,s*.624,0)):
                k.oval((0,0,0),(.097,.096,.039),dark,TILE,n=16)
                k.oval((0,.009,.025),(.075,.071,.024),ramp(0x529eff,blue,dark),TILE,n=17)
                k.oval((0,.017,.048),(.034,.039,.01),azure,LIGHT,n=13)
                k.oval((-.011,.014,.056),(.014,.016,.004),0xeaffff,LIGHT,n=10)
                block(k,(0,.065,.035),(.125,.042,.049),white,TILE,(-.017,0,-s*.119),.516)
            with k.frame((s*.218,-.024,.008),1,(0,s*1.473,0)):
                block(k,(0,0,0),(.136,.121,.049),white,TILE,bevel=.63)
                pin(k,(.047,.015,.051),.051,ivory,'bolt')
                pin(k,(-.064,-.044,.051),.026,blue,'bolt')
            for j in range(4):
                y=.224-.068*j
                z=-.065-j*.07
                k.path([(s*.139,y-.066,z+.049,0),(s*.164,y,z,.054,.054),
                    (s*.177,y+.013,z-.083,.047,.046),(s*.146,y+.031,z-.19,0)],white,TILE,n=8)
                if j<=2:
                    k.tuft([(s*.131,y-.036,z+.011,0),(s*.152,y+.029,z-.05,.027),
                            (s*.14,y+.069,z-.147,0)],blue,azure,TILE,n=8)
        block(k,(0,.224,.014),(.079,.053,.103),blue,TILE,bevel=.39)
        for j in [-1,0,1]:
            block(k,(j*.028,.245,.112),(.008,.023,.009),azure,LIGHT)

def grain(k,p,r,slant):
    with k.frame(p,r,(0.15,0,slant)):
        k.line([(0,-.36,.0),(0,-.11,.0),(.01,.21,.0),(.03,.364,.003)],.0089,0xbd7227,STRAW,n=7)
        for j in range(7):
            y=.095+.035*j
            d=(.065-.009*j)*.79
            for s in [-1,1]:
                if not k.fine and j%2==1:continue
                k.tuft([(.01,y,.0,0),(.017+s*d*.5,y+.033,.006,.02,.018),(.024+s*d,y+.08,.004,0)],
                       0xa4561a,0xffdd70,STRAW,n=7)
                if k.fine:
                    k.line([(.016+s*d*.5,y+.035,.002),(.026+s*d,y+.145,.0)],.0025,
                        0xfdd680,STRAW,n=5,sub=1)
        leaf(k,(0,-.12,0),(.14,.171,-.02),.028,0xbc8126)
def yield_bull(k):
    ebony=0x482728; copper=0xa36538; gold=0xf7b456;ash=0x784126;bright=0xfec466;orange=0xff8520
    k.bone('hips',(0,.52,0))
    metal_legs(k,ebony,ash,copper,.172,sole=0x362128,d=1.183,bronze=True)
    k.profile([(.382,0,0),(.507,.194,.164),(.586,.256,.216),(.775,.302,.228),(.971,.389,.267),
         (1.126,.347,.257),(1.147,.221,.13),(1.157,0,0)],ramp(ebony,ash,ebony,copper,ash),GOLD,n=21,power=.761)
    for j in range(2):
        belt(k,.617+j*.121,.321+j*.031,.262+j*.019,.057,ash,copper,.017,.007)
    # Two chased bronze halves leave a narrow corn-coloured light between them.
    for s in [-1,1]:
        with k.frame((s*.183,.97,.114),1,(0,.139*s,0)):
            block(k,(0,0,0),(.169,.181,.154),ramp(stain(ash,.83),copper,0xad6b35),GOLD,bevel=.58)
            k.line([(-s*.136,.092,.114),(-s*.052,.095,.155),(.128*s,.143,.099)],.013,
                   0x754123,GOLD,n=8)
            rivets(k,[(x*s,y,z) for x,y,z in [(-.116,-.056,.137),(.094,.083,.133),(-.063,.142,.108)]],0xd0965a,.017)
        elbow(k,s,(s*.388,.965,-.021),(s*.502,.711,.073),(s*.345,.684+.056*s,.377),
             ebony,ash,copper,1.179,True)
        block(k,(s*.403,1.028,.006),(.204,.184,.198),ramp(0x543026,0x914a26,copper,0xbf7c3f),
             GOLD,(.083,0,-s*.281),.731)
        with k.frame((s*.416,1.019,.01),1,(0,0,-s*.274)):
            k.ring((0,-.077,0),(.202,.191),.014,0x663526,GOLD,n=24)
            for j in range(9 if k.fine else 5):
                a=tau*j/(9 if k.fine else 5)
                rivets(k,[(.201*sin(a),-.053,.194*cos(a))],0xde9655,.014)
        if s<0:
            with k.frame((-.324,.715,.364),1,(-.148,-.112,.174)):
                book(k,(-.016,-.03,.046),1.483,0x672e1d,False,(0,0,0))
                for j in (-1,1):
                    for d in (-1,1):
                        block(k,(j*.127,-.03+d*.166,.143),(.022,.024,.008),0xcc8b4a,GOLD)
                block(k,(0,-.03,.139),(.021,.186,.009),0x53261d,SILK)
                block(k,(0,-.041,.147),(.141,.023,.009),0x502518,SILK)
                pin(k,(0,-.033,.164),.042,BRASS,'star')
        else:
            for j in range(6 if k.fine else 4):
                a=(j-2.35)*.151
                grain(k,(.337+.017*j,.768+.048*cos(2*j),.378+.032*sin(5*j)),1.024+.244*sin(j),a-.143)
            for j in range(3):
                k.ring((.382,.775+j*.018,.378),(.074,.065),.009,0x8b411d,SILK,(.007,.1,-.175),n=20)
    k.pick('hips')
    k.path([(0,.574,.281,0),(0,.715,.297,.009),(0,.821,.278,.013),(0,1.,.289,.017),
         (0,1.097,.215,.011),(0,1.21,.081,0)],ramp(0xb54515,orange,0xffd275,orange),LIGHT,n=11,sub=4)
    for j in range(3):
        k.ring((0,1.132+j*.039,.007),.192-.006*j,.046,copper if j==1 else ash,GOLD,n=22)
    with k.frame((0,.945,-.248),1,(.0,pi,0)):
        block(k,(0,0,0),(.194,.152,.024),0x562c1b,GOLD,bevel=.469)
        block(k,(0,0,.018),(.181,.141,.014),0x7f3f23,GOLD,bevel=.59)
        # Engraved pair of rice stalks on a patinated backplate.
        for s in (-1,1):
            for j in range(4):
                y=.054*j-.097
                leaf(k,(.022*s,y,.033),(.122*s,y+.048,.036),.017,0xe1a453,None,GOLD)
            k.line([(s*.012,-.113,.032),(s*.022,.061,.035),(s*.049,.126,.031)],.0041,0xf9bc60,GOLD)
        rivets(k,[(s*.142,.101*j,.032) for s in (-1,1) for j in (-1,1)],gold,.012)
    k.bone('head',(0,1.17,.003),'hips')
    with k.frame((0,1.458,.021),1,(.068,-.126,-.022)):
        block(k,(0,.007,0),(.257,.255,.216),ramp(ash,copper,copper,0xb67134),GOLD,bevel=.868)
        block(k,(0,-.068,.157),(.208,.176,.171),ramp(0x71432a,0xb56f37,copper),GOLD,(.189,0,0),.627)
        block(k,(0,-.115,.315),(.197,.103,.118),ramp(ash,0xb66633,0xbd7c46),GOLD,(.118,0,0),.574)
        block(k,(0,-.214,.244),(.16,.046,.142),ramp(ebony,ash,copper),GOLD,bevel=.665)
        k.line([(-.139,-.196,.373),(0,-.206,.401),(.139,-.196,.373)],.006,ebony,INK,n=7)
        for s in [-1,1]:
            k.oval((s*.115,-.099,.426),(.046,.023,.011),0x301d1b,INK,(0,s*.339,-s*.421),n=11,power=.78)
            k.path([(s*.007,-.156,.431,0),(s*.112,-.178,.424,.004),(s*.183,-.135,.368,.007),
                    (s*.19,-.044,.262,.006),(s*.243,.02,.113,0)],0x603121,INK,n=6)
            with k.frame((s*.175,.054,.159),1,(0,s*.636,0)):
                eye(k,s,(0,0,.031),.058,.038,0xd88737,.12,.173,white=0xe8b271,pupil=.59)
                block(k,(s*.002,.06,.024),(.104,.047,.041),ramp(ash,copper,0xe19443),GOLD,(.353,0,.287*s),.66)
            k.line([(s*.027,.193,.145),(s*.097,.151,.177),(s*.161,.09,.179)],.0054,ebony,INK)
            k.tuft([(s*.133,.057,-.048,0),(s*.248,.032,-.092,.084,.057),
                    (s*.379,-.024,-.164,.053,.041),(s*.473,-.107,-.123,0)],copper,0xbc7843,GOLD,n=11)
            k.path([(s*.169,.121,-.042,0),(s*.235,.171,-.04,.109),
                    (s*.364,.149,-.067,.082),(s*.494,.218,-.043,.065),(s*.528,.31,-.021,.045),
                    (s*.522,.417,.046,.024),(s*.49,.454,.112,0)],
                   ramp(0x422527,0xa56129,0x6b3e2b,0xa36038,0xe7aa68),GOLD,n=14,sub=4,tag='horn')
            with k.frame((s*.255,.167,-.043),1,(0,0,s*1.54)):
                for j in [-1,1]:k.ring((0,j*.029,0),.101-j*.008,.014,0xc88247,GOLD,n=23)
            if k.fine:
                rivets(k,[(s*.105,.119,.196),(s*.184,-.054,.376),(s*.141,-.159,.409),
                    (s*.211,-.047,.19)],0xda914b,.011)
        k.tuft([(0,.258,-.026,0),(0,.229,.068,.067,.051),(0,.136,.182,.054,.031),
                (0,-.044,.315,0)],0x794126,0xc5853d,GOLD,n=9)

def abacus(k):
    jade=0x124047;shadow=0x362225;bronze=0x80552c;gold=0xd29746;ivory=0xf1dcb8
    robe(k,jade,0x25616a,trim=0xd9af6b,build=1.02,style=1,prop='case',arm=False,skin=gold)
    shawl(k,ivory,0xffedc8,False,rise=-.071)
    # The counting frame bridges the brow. Runners are rigged in independent groups.
    k.oval((0,.80,-.214),(.351,.538,.328),ramp(0x351d16,bronze,gold),GOLD,(-.28,0,0),n=23,power=.832)
    with k.frame((0,.80,-.214),1,(-.28,0,0)):
        # Elytra. Trace the super-ellipsoid on its own surface.
        def rear(a,b):
            x,y,z=sin(a)*cos(b),sin(b),-cos(a)*cos(b)
            return tuple(math.copysign(r*abs(v)**.832,v) for v,r in zip([x,y,z],[.355,.542,.333]))
        k.line([rear(0,i*.065) for i in range(-21,22)],.012,shadow,GOLD,n=9,sub=2)
        for s in [-1,1]:
            k.line([rear(s*.029,i*.11) for i in range(-11,13)],.0055,gold,GOLD,n=6)
            for n in range(4 if k.fine else 2):
                k.line([rear(s*(.11+n*.315+.101*cos(i*.15)),i*.135) for i in range(-9,10)],.0065,
                        0x693115,GOLD,n=7)
            for j in range(3):
                t=.489*j-.445
                k.line([rear(s*(i*.108),t+.145*sin(i*.212)) for i in range(14)],.012,
                        0x75431f,GOLD,n=6)
                if k.fine:rivets(k,[rear(s*a,t+.145*sin(a*2.)) for a in [.223,.65,.973,1.17]],gold,.014)
    for s in [-1,1]:
        k.bone('fore'+('R' if s>0 else 'L'),(s*.23,.78,-.051),'hips')
        a=(s*.237,.82,.011);b=(s*.339,.568,.136)
        c=(s*.242,.739,.229) if s==-1 else (s*.168,.596,.327)
        d=(s*.127,.933,.34) if s==-1 else (s*.155,.573,.393)
        for i,(f,t) in enumerate(zip([a,b,c],[b,c,d])):
            strut(k,f,t,.056-.02*i,bronze,GOLD,True)
            k.oval(f,(.075-.018*i,)*3,gold,GOLD,n=12)
        gear_hand(k,d,s,bronze,gold,scale=.742)
        if s==1:
            book(k,(.08,.558,.348),1.1,0x603a28,True,(-.829,-.053,-.021),ribbon=1)
        k.pick('hips')
    pin(k,(.176,.758,.218),.052,BRASS,'star')
    k.bone('head',(0,.912,-.021),'hips')
    with k.frame((0,1.155,.028),1,(.091,-.162,.034)):
        k.oval((0,.025,-.015),(.322,.291,.332),ramp(0x3e2721,0x9e6c31,0xc19243,0xe1bc67),GOLD,n=28)
        for s in (-1,1):
            with k.frame((s*.142,-.032,.269),1,(0,s*.258,0)):
                eye(k,s,(0,0,.016),.086,.056,0x7c5a21,.059,.159,white=ivory)
                k.path([(s*-.106,.011,.019,0),(-s*.083,.026,.058,.021),
                          (s*.051,.051,.066,.033),(s*.139,.086,.009,0)],
                     ramp(0x974f26,0xe2ba63,gold),GOLD,n=12,sub=4)
                if s<0:
                    k.ring((0,.012,.12),.124,.017,0xeac070,GOLD,(pi/2,0,0),n=30,verts=9)
                    k.oval((0,.011,.065),(.127,.129,.013),0xb47838,TILE,n=22)
                    k.oval((0,.008,.091),(.108,.11,.013),0x365867,TILE,n=24)
                    k.path([(-.087,.071,.121,0),(-.044,.092,.12,.016),(.011,.102,.12,0)],0xe7f8df,LIGHT,n=7)
                    for j in range(2):
                        k.path([(-.082+.041*j,-.052,.121,0),(-.033+.041*j,.016,.124,.008),
                               (.008+.041*j,.06,.12,0)],0x83afb5,TILE,n=8)
                    strut(k,(-.107,.067,.111),(-.15,.103,-.087),.018,bronze,GOLD)
            k.tuft([(s*.002,-.125,.229,0),(s*.041,-.146,.28,.026,.03),
                    (s*.107,-.107,.296,.021,.018),(s*.119,-.142,.304,0)],bronze,0xdfb459,GOLD,n=11)
            k.line([(0,-.197,.205),(s*.014,-.191,.228),(s*.043,-.203,.217)],.004,shadow,INK)
            # Both flanks have a moving reckoning rail, visible from the paths.
            with k.frame((s*.237,.138,-.037),1,(-.14,s*1.01,-s*.431)):
                block(k,(0,0,0),(.241,.158,.083),ramp(bronze,gold,0xf3cb73),GOLD,bevel=.483)
                for j in [-1,1]:
                    h=j*.064
                    block(k,(0,h,.073),(.201,.051,.016),shadow,TILE,bevel=.296)
                    strut(k,(-.205,h,.099),(.205,h,.099),.008,gold,GOLD)
                    for l in range(7):
                        if l==2:
                            k.bone('beads'+('R' if s>0 else 'L')+str(j),(-s*.027,h,.1),'head')
                        x=-.166+.044*l+(.067 if l>2 else 0)
                        k.oval((x,h,.107),(.016,.033,.033),gold if l==2 else 0xb7823f,GOLD,n=10,power=.83)
                        k.pick('head')
                if k.fine:
                    rivets(k,[(j*.205,.121*d,.058) for j in [-1,1] for d in [-1,1]],ivory,.011)
            k.bone('feeler'+('R' if s>0 else 'L'),(s*.091,.201,.16),'head')
            k.line([(s*.091,.197,.146),(s*.108,.28,.236),(s*.101,.391,.247),
                    (s*.163,.497,.238),(s*.203,.512,.212)],.012,0x70442c,GOLD,n=9)
            for j in range(2):
                k.oval((s*(.109+.045*j),.379+.112*j,.246),(.019,.019,.019),gold,GOLD,n=9)
            k.tuft([(s*.153,.48,.241,0),(s*.2,.52,.209,.036,.021),
                    (s*.293,.518,.192,.036,.018),(s*.388,.478,.163,0)],bronze,0xe7c66e,GOLD,n=11)
            k.pick('head')
