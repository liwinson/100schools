"""Many voices, one encounter. Independent gaze and props for each speaker."""
from atelier import *
from embroidery import *
from orchard import shut_eye,lick
from feathers import shawl,plume
from insects import fringe
from scholars import web

RICE=0xffe1bc
IRON=0x311f29
RUSSET=0xb34228
SPRUCE=0x41583e

def kettle_head(k,paint=RICE,tip=RICE,attitude=0,iris=0xab6b2f,cap=None):
    """Volumetric snout and asymmetric expression. Attitude 2 switches sides."""
    def pigment(u,v,p):
        x,y,z=p
        return paint(u,v,p) if callable(paint) else mix(paint,tip,min(1.,max(0.,.26-1.67*y+.6*z)))
    k.oval((0,.021,-.054),(.261,.242,.252),pigment,SATIN,n=32,rows=22,
           carve=lambda x,y,z,u,v:(x*(1.-.17*y),y,z),tag='brow and temples')
    k.oval((0,-.081,.112),(.235,.114,.199),ramp(stain(tip,.69),tip,tip),SATIN,n=26,rows=15,
           carve=lambda x,y,z,u,v:(x*(1-.21*z),y+.247*x*x,z),tag='tapered lower face')
    k.oval((0,-.009,.114),(.218,.122,.207),pigment,SATIN,n=35,rows=17,
           carve=lambda x,y,z,u,v:(x*(1-.203*z),y+.165*x*x-.22*z,z),tag='eyebridge')
    if attitude==0:
        k.oval((0,-.105,.31),(.054,.042,.011),0x52222a,INK,(.197,0,0),n=14,
          carve=lambda x,y,z,u,v:(x,y-.36*x*x,z))
        k.oval((0,-.125,.322),(.031,.011,.004),0xe88279,SATIN,n=11)
    for s in [-1,1]:
        mode=(-2 if s==1 else 2) if attitude==2 else attitude
        k.oval((s*.051,.004,.312),(.009,.016,.007),stain(IRON,1.23),INK,
                (0,s*.334,s*.44),n=9,tag='nostril')
        if attitude!=0:
            up=.088 if mode>0 else -.067
            k.path([(0,-.078,.316,0),(s*.074,-.076+.14*up,.301,.0048),
                    (s*.121,-.072+.47*up,.271,.005),(s*.159,-.055+.83*up,.221,.0044),
                    (s*.177,-.057+up,.195,0)],0x482427,INK,n=7,sub=4)
        if mode==1:
            shut_eye(k,s,(s*.161,.103,.141),.059,0x462123)
        elif mode==-3:
            shut_eye(k,s,(s*.161,.104,.139),.062,0x522530,up=-1)
        else:
            slouch=mode==0
            eye(k,s,(s*.154,.104,.144),.071,.033 if slouch else .042,iris,.47,-.26 if slouch else (.351 if mode<0 else -.149),
               lash=int(mode>0),ink=0x331d27,pupil=.57)
            brow(k,s,(s*.16,.146,.116),.097,cap if cap else stain(IRON,1.17),angle=.566,
                 raiseby=.074 if slouch else -.052 if mode<0 else .023,h=.022 if not slouch else .017)
        if k.fine:
            for j in range(3):
                a=.881+.097*j;psi=.247-.156*(j%2)
                x=sin(a)*cos(psi);z=cos(a)*cos(psi)
                pos=(s*.218*x*(1-.203*z),-.009+.122*(sin(psi)+.165*x*x-.22*z),.114+.207*z)
                k.oval(pos,(.007,.007,.007),stain(tip,.67),SATIN,n=8)

def slip(k,p,s,check=True):
    with k.frame(p,1,(-.128,.055,.194*s)):
        block(k,(0,0,0),(.072,.123,.005),ramp(0xd3af7e,0xffecb9,0xfff2d8),STRAW,bevel=.18)
        if check:
            k.line([(-.043,.057,.006),(-.017,.033,.007),(.043,.091,.007)],.009,RUSSET,INK,sub=1)
        else:
            k.oval((.039,.084,.006),(.017,.017,.005),RUSSET,INK,n=11,power=.44)
        for j in range(3):
            k.line([(-.049,.005-j*.023,.007),(.049-.021*j,.005-j*.023,.007)],.0015,0xb79567,INK,n=6)

def one_one(k):
    straw=0xffdbad; umber=0x7f3727;cream=0xffe5c6
    robe(k,0x64552e,0x883631,trim=0xd09759,build=1.14,style=2,top=.959,waist=True,skin=cream,prop='ballot')
    # Three long stems emerge from one unbroken breast, each with a different expression.
    for s in (-1,1,0):
        a=s*.387
        k.pick('hips')
        k.path([(s*.091,.764,-.044,0),(s*.096,.94,-.041,.154),
                (s*.221,1.075,-.031,.123),(s*.345,1.22,.016,.101),
                (a,1.307 if s else 1.459,.04,.127),
                (a,1.411 if s else 1.548,.047,0)],ramp(SPRUCE,0xb49c6d,cream,straw,SPRUCE),FUR,n=18,sub=3,tag='neck')
        if s:
            for j in range(5 if k.fine else 3):
                y=.996+j*.062;x=s*(.186+.05*j)
                fringe(k,(x,y,.019),(x+.096*s,y-.019,.054),.045,SPRUCE,straw,(s*.01,.036,.065))
        label='headL' if s<0 else 'headR' if s>0 else 'head'
        k.bone(label,(a,1.229 if s else 1.319,.04),'hips')
        with k.frame((s*.418,1.373 if s else 1.467,.043 if s else .151),
                     .896 if s else 1,(.021-.073*s,.575*s,-.117*s)):
            kettle_head(k,straw,cream,s,iris=0x68412c,cap=0x754132)
            for side in (-1,1):
                for j in range(4):
                    y=.107-.066*j
                    fringe(k,(side*.195,y,-.009),(side*(.275+.026*cos(j)),y-.076,-.06),
                           .064,SPRUCE if j%2==1 else 0xa18c5d,straw,(side*.035,.035,.0))
                if s==-1:
                    k.path([(side*.12,-.028,.262,0),(side*.119,-.057,.281,.022),
                            (side*.114,-.133,.281,0)],PARCH,TILE,n=10)
            for i in range(-2,3):
                x=.088*i; h=.452-.07*abs(i)
                plume(k,(x,.143-.019*abs(i),-.015),(x*1.18+.063,h,-.137),.061,
                   umber,0xeb8350 if i%2==0 else RUSSET,bend=(-.046,.035,.037),rib=True)
    k.pick('hips')
    shawl(k,0x93352a,0xe17951,False,rise=-.071)
    block(k,(0,.713,.229),(.072,.048,.014),BRASS,GOLD,bevel=.41)
    block(k,(0,.713,.246),(.042,.024,.009),0x71462c,SILK)
    k.pick('foreR')
    slip(k,(.189,.71,.329),-1)
    k.pick('foreL')
    roll(k,(-.205,.636,.313),.91,(0,.257,.28),cord=RUSSET)

def single_vote(k):
    def sides(u,v,pos):
        x,y,z=pos
        shade=0xce3524 if x<0 else 0x201923
        tri=sin(41*y-13*abs(x)+6*z+.55*sin(22*z)+.39*sin(21*abs(x)))
        ed=S(38*(abs(x)-.005+.004*sin(24*y-5*z)))
        return mix(0xffe4c1,shade,smooth((tri+.51)*3)*ed)
    robe(k,0x29212b,0xf5d9b6,trim=0x9b7144,build=.999,style=1,top=.983,skin=RICE,prop='ballot')
    k.profile([(.834,0,0),(.979,.151,.141), (1.223,.134,.119,-.027),(1.316,.186,.146,.023),
               (1.45,.197,.17,.023),(1.46,0,0)],sides,SATIN,n=32,sub=7)
    k.bone('head',(0,1.211,.032),'hips')
    with k.frame((0,1.414,.04),1.289,(.032,-.04,.01)):
        kettle_head(k,sides,RICE,2,iris=0x9b4319)
        for s in [-1,1]:
            x=s*.103
            k.tuft([(x*.597,.17,.038,0),(x,.224,.048,.061,.054),(x*1.32,.238,.013,.04,.034),
                (x*1.614,.284,-.03,0)],RUSSET if s<0 else IRON,0xe98457 if s<0 else 0x463238,SATIN)
            k.line([(s*.003,.254,.039),(s*.005,.207,.11),(s*.002,.125,.169)],.004,
                   RUSSET if s<0 else IRON,INK,n=6)
    for s in [-1,1]:
        k.pick('foreL' if s<0 else 'foreR')
        # The stripes meet at one paper ballot.
        for j in range(3):
            k.oval((s*(.145+.009*j),.617+.03*j,.351),(.049,.014,.025),RUSSET if s<0 else IRON,
                   SATIN,(0,.31*s,-.112*s),n=10)
        k.line([(s*.103,.666,.35),(s*.072,.684,.369),(s*.042,.68,.358)],.021,
               RUSSET if s<0 else IRON,SATIN,n=9)
    k.bone('work',(0,.646,.299),'hips')
    slip(k,(0,.702,.357),1,False)
    k.bone('tail',(0,.388,-.095),'hips')
    k.path([(0,.365,-.093,0),(-.113,.261,-.312,.104),(-.321,.118,-.417,.083),
            (-.558,.093,-.364,.063),(-.607,.143,-.235,.034),(-.597,.216,-.204,0)],
            lambda u,v,p:mix(RICE,RUSSET,smooth(3*sin(v*tau*6))),SATIN,n=15,sub=6,tag='striped tail')

def error_gardener(k):
    deep=0x291737; violet=0x9554b0;lilac=0xd596e6;lime=0xe5fa42
    k.bone('hips',(0,.274,.016))
    def feathers(u,v,p):return mix(violet,deep,smooth(1.94*(sin(v*tau*6+cos(u*tau)*3)+.3)))
    # A feather-maned sceptic. One eye open, the other squeezed shut under the failed forecast.
    k.path([(-.673,.271,-.469,0),(-.497,.146,-.23,.128),(-.263,.157,.273,.122),
        (.213,.152,.274,.141),(.389,.202,-.031,.132),(.076,.288,-.214,.146),
        (-.188,.473,-.078,.171),(-.043,.696,.018,.139),(.149,.908,.023,.136),
        (.184,1.112,-.018,.144),(.067,1.327,.037,.117),(.109,1.457,.022,0)],feathers,FUR,n=25,sub=8)
    for i in range(14 if k.fine else 9):
        t=i/(13 if k.fine else 8)
        y=.351+.923*t;x=-.154*cos(t*pi*1.24)
        for s in [-1,1]:
            if not k.fine and s>0:continue
            f=.117+.058*cos(i*.601)
            a=(x+.048*s,y,.01)
            b=(x+s*(.183+f),y-.139,-.087)
            plume(k,a,b,.066,lime if i%3==1 else deep if i%2 else violet,lime if i%3==1 else lilac if i%3==0 else deep,bend=(.016*s,.079,.062),rib=True)
    for j in range(14 if k.fine else 8):
        t=j/(13 if k.fine else 7)
        x=-.154*cos(t*pi*1.24);y=.403+.814*t
        plume(k,(x-.026,y,.047),(x+.124,y-.177,.115),.056,
              violet,lime if j%4==0 else lilac,bend=(.017,.019,.082))
    k.bone('tail',(-.421,.143,-.169),'hips')
    for i in range(5):
        plume(k,(-.501,.208,-.219),(-.633+.086*i,.461-.023*i,-.391-.071*i),.073,
            deep,lime if i==2 else violet,bend=(-.043,.017,.016))
    k.bone('head',(.069,1.238,.03),'hips')
    with k.frame((.047,1.383,.048),1,(.002,-.162,-.226)):
        k.oval((0,.023,-.053),(.221,.212,.229),ramp(violet,lilac,violet,deep),FUR,n=23)
        k.oval((0,-.035,.086),(.189,.142,.176),ramp(violet,lilac),FUR,n=23)
        eye(k,-1,(-.103,.046,.19),.061,.082,0x7c4274,.385,.117,lash=2)
        shut_eye(k,1,(.114,.032,.201),.085,deep,1)
        k.oval((0,-.079,.254),(.034,.029,.009),deep,INK,(.33,0,0),n=11)
        for s in [-1,1]:
            k.oval((s*.046,-.015,.257),(.008,.005,.004),deep,INK,n=8)
            for i in range(9 if k.fine else 6):
                t=i*pi/(8 if k.fine else 5)*.879+.012
                length=.403+.116*cos(i*7)+.021*s
                plume(k,(s*.13*sin(t),.129*cos(t),-.019),(s*length*sin(t)+.048,length*cos(t),-.124),
                      .071,lime if i%3==0 else deep if i%2==0 else violet,lime if i%3==0 else lilac if i%3==1 else deep,bend=(.104*s,.072,.041),rib=True)
            for j in range(3):
                x=.139+.035*j
                fringe(k,(s*x,.1-.049*j,.019),(s*(x+.084),.123-.141*j,.105),.055,violet,lilac,(s*.009,.027,.038))
        flower(k,(.246,.143,.109),.056,5,lime,(.002,.382,.24))
        for x,y in [(.231,-.006),(.278,.055)]:
            for d in [-1,1]:
                k.line([(x-.019,y-.017*d,.136),(x+.019,y+.017*d,.136)],.006,lime,TILE,n=6)
    k.bone('work',(.039,.696,.111),'hips')
    book(k,(.087,.68,.202),1.183,deep,False,(-.296,.284,-.144),stamp='X')
    k.path([(-.105,.642,-.007,0),(-.234,.605,.114,.06),(-.149,.615,.254,.044),
            (.021,.599,.279,.041),(.059,.615,.272,0)],ramp(deep,violet,lilac),FUR,n=11,sub=3)
    for j in range(3):
        k.oval((.046,.594+j*.018,.279),(.031,.011,.015),lilac,FUR,n=10)
    brush(k,(-.151,.691,.234),.771,(.033,-.093,.522))

def descendants(k):
    green=0x427356; rush=0xb94c28; straw=0xffe7be;dawn=0xe8b47e
    def jade_silk(u,v,p):
        a=.481*sin(v*tau*8+cos(tau*u)*5)+.211*cos(v*tau*2)
        return mix(straw,rush if sin(v*tau*4.01)<-.248 else green,smooth((a+.13)*4.6))
    def crest(s,x,y,z,scale,color,orang):
        for j in range(5 if k.fine else 3):
            a=j/5+.03
            plume(k,(x,y+.182*a*scale,z),(x+scale*s*(.22+.13*cos(1.+j)),y+.33*(a-.274)*scale,z-.301*scale),
                  .064*scale,color if j%2==1 else orang,straw,bend=(s*.049*scale,.038*scale,.061*scale),rib=True)
    k.bone('hips',(0,.389,-.091))
    # Three separate coils; a folded page and a sprout pass from generation to generation.
    k.path([(-.718,.296,.024,0),(-.506,.142,.191,.11),(-.016,.167,.288,.15),(.396,.177,.089,.171),
            (.334,.203,-.224,.161),(-.141,.301,-.388,.201),(-.371,.479,-.28,.163),(-.194,.646,-.334,.186),
            (.282,.855,-.321,.172),(.393,1.179,-.247,.161),(.334,1.523,-.163,.142),(.068,1.638,-.126,.161),
            (-.187,1.589,-.036,.158),(-.237,1.518,.058,0)],jade_silk,FUR,19,7,tag='outer coil')
    for j in range(8):
        a=j/7
        plume(k,(.276+.111*sin(a*pi),.81+.807*a,-.261),
              (.626+.131*cos(a*pi*3),.837+.87*a,-.349),.09,green if j%3!=2 else rush,straw,
              bend=(.054,.063,.036),rib=True)
    k.bone('headElder',(-.018,1.603,-.124),'hips')
    with k.frame((-.191,1.624,-.106),1.062,(.111,-.598,.031)):
        kettle_head(k,straw,RICE,-3,cap=green)
        for s in [-1,1]:
            crest(s,s*.146,-.035,-.021,1.13,green,rush)
            k.path([(s*.092,.169,-.05,0),(s*.134,.216,-.094,.063),
                    (s*.173,.306,-.168,.046),(s*.13,.383,-.23,0)],ramp(green,0x8e8b54,straw),TILE,n=11,sub=3)
            k.path([(s*.061,-.051,.291,0),(s*.16,-.097,.336,.009),
                    (s*.198,-.283,.324,.007),(s*.171,-.362,.302,.006),(s*.247,-.444,.314,0)],dawn,SILK,n=7,sub=4)
    k.pick('hips')
    k.path([(.344,.307,.155,0),(.042,.321,-.113,.119),(-.217,.283,.011,.126),(-.431,.436,.177,.141),
            (-.291,.649,.313,.153),(-.318,.889,.152,.131),(-.186,1.015,.098,.12),(-.094,1.071,.122,0)],
           jade_silk,FUR,n=18,sub=6,tag='mother coil')
    k.bone('head',(-.213,.961,.091),'hips')
    with k.frame((-.139,1.071,.151),.944,(-.049,.355,.055)):
        kettle_head(k,straw,RICE,3,iris=0x427253)
        for s in [-1,1]:crest(s,s*.165,-.011,-.05,1.,rush,green)
        k.bone('sprout',(0,.231,-.041),'head')
        sprig(k,(.056,.248,.114),1.068,-.464,0x73b135)
    k.pick('hips')
    k.path([(-.101,.377,.184,0),(.156,.384,.331,.123),(.365,.506,.211,.112),(.288,.667,.158,.114),
            (.108,.655,.192,.091),(.098,.687,.267,0)],jade_silk,FUR,n=18,sub=6,tag='youngest coil')
    k.bone('headYoung',(.206,.59,.166),'hips')
    with k.frame((.097,.694,.262),.711,(.083,-.41,.167)):
        kettle_head(k,straw,RICE,-3)
        for s in [-1,1]:crest(s,s*.156,-.011,-.05,.943,green,rush)
        fringe(k,(0,.16,.083),(.129,.32,-.038),.047,rush,dawn)
    k.bone('work',(-.384,.467,.277),'hips')
    roll(k,(-.394,.512,.452),1.151,(.07,.196,1.205),paper=RICE,cord=green)
    for s in [-1,1]:
        k.path([(-.342,.447,.217,0),(-.421+.11*s,.449-.029*s,.375,.042),
            (-.414+.107*s,.495-.028*s,.486,.031),(-.408+.09*s,.54-.026*s,.508,0)],straw,FUR,n=10)

def chamber(k,p,d,c,yaw,label):
    """A simple dark formal gown with a folded collar and two sleeves."""
    with k.frame(p,d,(0,yaw,0)):
        slate=0x262639;compass=0x863357;rose=0xc72b62
        hips=label+'hips' if label!='clerk' else 'hips'
        k.bone(hips,(0,.246,0))
        k.profile([(.064,0,0),(.074,.302,.246),(.103,.309,.25),(.237,.251,.194),(.532,.214,.182),
                   (.64,.218,.172),(.696,.181,.135),(.734,.117,.124),(.744,0,0)],
                  ramp(0x1f1829,compass,slate,slate,0x423249,slate),SILK,n=18,sub=2,tag='council garment')
        k.oval((0,.704,.0),(.142,.19,.127),c,SATIN,n=13)
        k.ring((0,.104,0),(.306,.249),.0059,0xc39057,SILK,n=22)
        k.ring((0,.139,0),(.303,.242),.0095,0xc0446a,SILK,n=22)
        if k.fine:
            for j in range(5):
                a=j*1.2566
                A=(.254*sin(a),.209,.209*cos(a));B=(.246*sin(a+.07),.291,.19*cos(a+.07))
                leaf(k,A,B,.024,0xc0686b,None,axis=(sin(a),0,cos(a)))
        for s in (-1,1):
            k.oval((s*.107,.064,.069),(.1,.064,.176),slate,TILE,n=11,power=.613)
            k.path([(s*.107,.687,0,0),(s*.205,.588,-.02,.096),
                    (s*.261,.466,.076,.086),(s*.157,.42,.181,.068),(s*.16,.402,.211,0)],
                   ramp(slate,0x373143,slate,compass),SILK,n=11,sub=2)
            k.oval((s*.137,.417,.204),(.062,.051,.044),c,SATIN,n=10)
            k.path([(s*.043,.633,-.036,0),(s*.191,.677,.037,.058),
                   (s*.118,.565,.153,.077),(-s*.025,.488,.188,.039),
                   (-s*.133,.399,.089,0)],ramp(compass,0xb13061,compass),SILK,n=10,sub=2)
        if k.fine:pin(k,(.056,.538,.225),.033,BRASS,'star')
        else:k.oval((.048,.508,.196),(.029,.029,.014),BRASS,GOLD,n=8)
        if label=='clerk':
            book(k,(0,.422,.239),.819,0x80305f,True,(-.787,.04,.036))
        k.bone('head'+label if label!='clerk' else 'head',(0,.722,.0),hips)
        with k.frame((0,.872,.021),1):
            if label=='crest':
                k.oval((0,0,0),(.214,.203,.224),ramp(0x8a365c,0xf7c993,c),FUR,n=18)
                for s in (-1,1):
                    shut_eye(k,s,(s*.119,.032,.181),.063,0x40283a)
                    for j in range(4):
                        plume(k,(s*.09,.029+.027*j,-.011),(s*(.377-.034*j),.081+.088*j,-.103),
                            .056,c,0xd73066 if j%2 else 0xefd89b,bend=(s*.021,.052,.019))
                    for j in range(2):
                        fringe(k,(s*.124,-.056,.048),(s*(.187+.045*j),-.211+.08*j,.124),
                               .073,c,0xffebc4)
                k.path([(0,.01,.154,0),(0,-.062,.209,.079,.041),(0,-.077,.344,0)],0xfab55e,
                      TILE,n=11,axis=(0,1,0))
            elif label=='snail':
                k.oval((0,-.022,.007),(.233,.195,.208),ramp(0x836392,c,0xc7afc6),SATIN,n=19)
                k.oval((0,.026,-.139),(.235,.223,.212),0xc04b82,TILE,n=22)
                for s in [-1,1]:
                    shut_eye(k,s,(s*.112,.011,.194),.061)
                    k.line([(s*.091,.086,.087),(s*.162,.176,.128),
                            (s*.215,.251,.127)],.017,c,SATIN,n=8)
                    k.oval((s*.215,.251,.127),(.034,)*3,0xf2b2e2,TILE,n=10)
                    pts=[]
                    for j in range(27):
                        a=j*.393;r=.011+j*.007
                        pts.append((s*(.23-.086*r*r),.018+r*cos(a),-.137+r*sin(a)))
                    k.line(pts,.016,0xe2cfca,SILK,n=6,sub=2)
                k.line([(-.066,-.057,.199),(0,-.081,.209),(.066,-.057,.199)],.007,IRON,INK)
            elif label=='clerk':
                block(k,(0,.026,.0),(.236,.183,.206),ramp(0x355163,c,0x88cdd3),TILE,bevel=.407)
                block(k,(0,.034,.196),(.211,.042,.019),0x211429,TILE,bevel=.274)
                k.line([(-.078,-.093,.202),(0,-.089,.209),(.078,-.093,.202)],.006,0x233f55,TILE)
                for s in [-1,1]:
                    k.oval((s*.097,.034,.218),(.023,.021,.009),0xffc6d8,LIGHT,n=10)
                    block(k,(s*.236,.021,-.039),(.036,.104,.116),0x344854,TILE)
                    k.oval((s*.279,.018,-.043),(.013,.076,.082),0x80b5bd,GOLD,n=11)
                    if k.fine:k.oval((s*.177,-.093,.199),(.016,.016,.016),0x944a55,GOLD,n=7)
            elif label=='fin':
                with k.frame((0,.0,.0),.816):
                    kettle_head(k,c,0xabdcdf,3,iris=0x815a98)
                    for s in [-1,1]:
                        web(k,s,(s*.17,.063,-.04),.99,0xbb346f,0x50c5ce,.41)
                        for i in range(2):
                            fringe(k,(s*.113,.114,.014),(s*(.141+.067*i),.383-.067*i,-.226),
                               .057,0x304869,0xa6e0de)
            elif label=='bubble':
                k.oval((0,0,0),(.234,.217,.234),ramp(0x2e839a,c,0x9deaea),TILE,n=23)
                k.line([(-.026,-.084,.214),(0,-.075,.223),(.036,-.091,.214)],.006,0x2f5979,INK)
                for s in [-1,1]:
                    k.oval((s*.081,.02,.219),(.023,.036,.017),0x233544,EYE,n=12)
                    k.oval((s*.077,.037,.231),(.007,.009,.004),0xfffaee,LIGHT,n=8)
                    for j in range(3):
                        k.path([(s*.163,-.014-.026*j,.113,0),
                            (s*.234,.037-j*.039,.057,.029,.018),(s*.31,.103-j*.081,.01,0)],
                           ramp(0x397981,0x78dae3),TILE,n=8)
                for j in [0,1]:
                    k.oval((-.113-.032*j,.111-.026*j,.179),(.016,.03-j*.011,.01),0xccfcf2,LIGHT,
                          (0,-.31,.337),n=9)
            elif label=='elephant':
                k.oval((0,.007,.012),(.212,.228,.202),ramp(0x523749,c,0xb7afbc),FUR,n=20)
                for s in (-1,1):
                    k.oval((s*.213,.019,-.002),(.117,.159,.073),c,SATIN,(.038,s*.095,-.411*s),n=17)
                    k.oval((s*.248,.027,.043),(.071,.119,.035),0xc27e94,SATIN,(0,0,-.311*s),n=12)
                    eye(k,s,(s*.094,.032,.188),.048,.024,0x6e4d34,.3,-.141)
                k.path([(0,.056,.111,0),(0,.013,.17,.071),(0,-.101,.24,.057),
                     (-.044,-.196,.258,.046),(-.126,-.251,.244,.035),(-.161,-.203,.254,0)],
                     ramp(c,0xb7a7b9,c),FUR,n=11,sub=4,tag='trunk')
def council(k):
    # Stagger the six speakers, so nobody stands inside a neighbour.
    for p,d,c,a,name in [((-.617,0,-.267),1.23,0x5fa8b5,.47,'fin'),
                  ((.034,0,-.437),1.143,0xaf99b1,-.003,'snail'),
                  ((.686,0,-.261),1.177,0xf1cbb5,-.414,'crest'),
                  ((-.515,0,.34),.794,0x827284,.313,'elephant'),
                  ((.034,0,.356),.818,0x6797a7,-.03,'clerk'),
                  ((.577,0,.36),.72,0x6ac7dc,-.528,'bubble')]:
        chamber(k,p,d,c,a,name)
