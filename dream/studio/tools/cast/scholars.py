"""The Founder, the readers and river folk. Construction around eyes and brow."""
from atelier import *
from embroidery import *
from companions import whiskers,cat_face,cat_ear,canine_nose
from court import lion_face

def branch_antlers(k,s,x,y,z,m,ink,kind=0):
    # Separated tips and short tines should survive a silhouette reduction.
    with k.frame((s*x,y,z),m,(0,s*-.07,0)):
        k.path([(s*x,y,z,h) for x,y,z,h in [
          (-.024,-.049,.028,0),(.015,.02,0,.041),(.096,.13,-.074,.032),
          (.109,.209,-.097,.025),(.076,.266,-.119,.017),(.042,.312,-.112,0)]],
          ramp(stain(ink,.6),ink,stain(ink,1.28)),GOLD if kind==2 else SATIN,13,3,flute=.037,tag='branching antler')
        for i,items in enumerate([[(.056,.071,-.04,0),(.099,.122,-.08,.027),(.162,.139,-.112,.024),(.205,.179,-.105,.019),(.197,.232,-.087,0)],
                                  [(.077,.107,-.064,0),(.103,.145,-.102,.019),(.07,.185,-.191,.014),(.084,.211,-.242,0)]]):
            k.path([(s*a,b,c,r) for a,b,c,r in items],ramp(ink,ink,mix(ink,0xefe1ca,.38)),SATIN,10,3,tag='tine')
        if kind==1:k.ring((s*.016,.027,-.006),.042,.008,BRASS,GOLD,(0,0,-s*.57),n=14)
def fluff(k,p,w,h,n,dark,light,side=1,pitch=.0):
    with k.frame(p,1,(pitch,0,0)):
        for j in range(n):
            t=(j+.5)/n
            x=side*sin(t*1.66-.37)*w
            y=h*(1-t)
            k.tuft([(x*.28,y*.88,-.049,0),(x*.74,y+.024,.003,.05,.028),
                    (x+.029*side,y-.015,.02,.048,.022),(x+.097*side,y-.078+.031*sin(j*5),-.015,0)],stain(dark,.93+.05*cos(j)),light,n=9)
def scholar_head(k,theme,base,high,shadow,detail,iris):
    founder=theme=='master-protocol'
    reader=theme=='query'
    horse=theme=='flux'
    river=theme=='tutor-qiao'
    shell=theme=='nobody-home'
    black=0x352032 if not river else 0x182737
    long=river or horse or shell
    muzzle=.214 if long else .114
    width=.219 if long else .24
    def profile(x,y,z,u,t):
        return x*(1-.075*y),y,z*(1+.13*exp(-44*x*x)-.075*exp(-(abs(x)-.49)**2*38-y*y*15.))
    k.oval((0,.01,0),(width,.235,.207),ramp(shadow,base,mix(base,high,.54),base),FUR,n=32,rows=25,carve=profile,tag='temple')
    if founder or reader or horse or river:
        for s in (-1,1):
            # Recessed ears, long triangular points and a folded cream rim.
            a=1.15 if horse else 1.007 if founder else .835
            with k.frame((.198*s,.104,-.043),1.,(-.19,-s*.21,-s*a)):
                cat_ear(k,s,(0,.012,0),.103 if not horse else .124,base,high,.16,.038,0x965556 if not reader else 0xa94756)
        if not horse and not river:
            for s in (-1,1):branch_antlers(k,s,.114,.171,-.083,.957 if founder else .82,shadow,0 if founder else 1)
    if reader:
        k.path([(0,.081,.098,0),(0,.164,.118,.053),(0,.271,.112,.036),(0,.353,.128,.019),(0,.394,.147,0)],
               ramp(0x8c8267,0xfff6d9,0xfcf3e3),TILE,13,3,tag='pearl horn')
        for i in range(4):k.ring((0,.188+.045*i,.115+.003*i),.047-.008*i,.0035,0xc3b694,SATIN,n=15,angle=(.098,0,.084))
    # Painted silhouette. Side ruffs are opposite strokes to hanging back locks.
    if not shell and not river:
        k.oval((0,.049,-.116),(.247,.232,.19),shadow,FUR,n=22)
    for s in (-1,1):
        if not horse:
            fluff(k,(s*.148,-.087,.055),.091,.13,5,base,high,s)
            fluff(k,(s*.099,.094,-.09),.135,.143,4,detail if reader else base,high,s,.05)
        if river:
            for j in range(6):
                x=.182-.036*j;y=.152+.041*sin(j*.7)
                k.tuft([(s*x*.64,y*.65,-.02,0),(s*x,y,-.101,.086,.04),(s*(x+.074),y+.05,-.216,.059,.034),
                 (s*(x+.186),y+.069+.067*cos(2*j),-.457-.024*j,0)],detail if j%2==1 else 0xe8d1c5,0xfffcf0 if j%2==0 else 0xe56546,n=10)
            k.path([(s*x,y,z,r) for x,y,z,r in [(.096,.121,-.019,0),(.139,.213,-.056,.032),(.21,.299,-.132,.031),
                    (.183,.366,-.227,.023),(.156,.346,-.296,.017),(.195,.311,-.359,.012),(.27,.353,-.432,0)]],
                   ramp(0x232134,0x354268,0x202033),SATIN,n=13,sub=4)
        if shell:
            for j in range(3):
                k.path([(s*x,y,z,r) for x,y,z,r in [(.124,.101,-.083,0),(.163,.122+.031*j,-.12,.044),(.18,.213+.029*j,-.177,.028),(.141,.245+.052*j,-.267,.019),(.082,.201+.078*j,-.277,0)]],
                    ramp(0x756886,0xe7d7e4,0xffead8),TILE,n=10,sub=3)
        for j in range(9 if k.fine else 5):
            t=j/(8 if k.fine else 4)
            x=.194-.104*t;y=.14-.138*t
            l=.23+.073*sin(j*7+s)
            if horse:l+=.153
            k.tuft([(s*x*.7,y,-.073,0),(s*(x+.039),y+.066,-.188,.064,.055),
                    (s*(x+.037+s*.064*sin(j)),y-.033,-l,.06,.048),
                    (s*(x+.106),y-.145,-l-.047,.051,.042),
                    (s*(x+.175),y-.27+.06*sin(j*2),-l-.186,0)],(shadow if j%2 else detail) if not horse else 0x2f605e,base if j%2 else high,n=9)
    for j in range(9 if k.fine else 6):
        t=j/(8 if k.fine else 5)
        a=(t-.5)*.332
        b=1 if j>=4 else -1
        y=.193-.086*abs(a)/.166
        if reader and abs(a)<.044:continue
        k.tuft([(a*.48,.202,-.053,0),(a*.71+.019,.258-.05*abs(a),.043,.062,.047),
              (a-.013*b,.209+.037*cos(j*4),.145,.057,.037),(a+.059*b,y+.008,.164,.039,.024),
              (a+.057*b,y-.058+.027*sin(j*2),.147,0)],detail if j%3==0 else base,high,n=10)
    # Distinct bridge lengths, lips and nostrils.
    muzzle_y=-.073 if not long else -.066
    muzzle_z=.17 if not long else .247
    k.oval((0,-.061,.113),(.156,.136,.147),ramp(base,high,base),FUR,n=24,
           carve=lambda x,y,z,u,v:(x*(1-.201*y),y,z),tag='nasal bridge')
    k.oval((0,muzzle_y-.05,muzzle_z-.006),(.144 if long else .154,.073,muzzle*.974),ramp(stain(base,.76),high),FUR,n=24,tag='lower lip')
    # The fine lip is embedded on the lower boundary of the muzzle.
    def upper(x,y,z,u,v):
        return x*(1-.19*y),y+.125*z+.076*abs(x),z
    k.oval((0,muzzle_y+.006,muzzle_z+.016),(.151 if long else .169,.089,muzzle),ramp(mix(base,high,.52),high,base),FUR,n=28,rows=18,carve=upper,power=.79 if horse else .98,tag='soft muzzle')
    for s in (-1,1):
        # Upper smile line and nostrils positioned on the actual curved surface.
        z=muzzle_z+muzzle
        a=.076 if not long else .081
        k.oval((s*a,-.049,z-.001 if not horse else z+.005),(.017,.008,.006),stain(detail,.6),INK,(.13,s*.51,s*.57),n=12)
        def lip(u):
            a=sin(u*1.23)
            y=-.106-.007*sin(u*3.1)+.024*u**3
            x=a*(.154 if long else .171)
            yy=(y+.067)/.089
            yy-=.125*cos(u*1.23)+.076*a
            xx=x/((.151 if long else .169)*(1-.19*yy))
            d=(max(.00001,1-abs(xx)**(2/.79)-abs(yy)**(2/.79))**(.79*.5) if horse else max(.0001,1-xx*xx-yy*yy)**.483)
            return (s*x,y,muzzle_z+.016+muzzle*d+.0021,.0033 if u<1 else .0001)
        k.path([lip(i/10) for i in range(11)],stain(detail,.46),INK,7,sub=1.22,tag='smile')
        if river or shell:whiskers(k,s,(s*.103,-.063,z-.035),.34,0xffeed2,3)
        if river:
            k.path([(s*.076,-.024,.394,0),(s*.122,-.038,.447,.015),(s*.181,-.091,.515,.011),(s*.213,-.261,.567,.007),
               (s*.26,-.379,.538,.004),(s*.314,-.406,.449,0)],PARCH,FUR,n=8,sub=3,tag='river moustache')
        if not shell:
            eye(k,s,(s*.11,.029,.166 if not long else .161),.050 if not river else .044,.046 if not river else .027,
                iris,.40,.095 if not founder else .051,lash=2 if founder or reader else 0,ink=black)
            brow(k,s,(s*.117,.091,.136 if not long else .134),.067,detail if reader else shadow,.404,-.029 if reader or river else .015,.013)
        else:
            k.path([(s*.053,.016,.187,0),(s*.093,.02,.184,.005),(s*.142,.035,.151,.008),(s*.183,.052,.118,0)],0x534452,INK,8,3,tag='restful eye')
        if reader:
            for j in range(2):
                k.tuft([(s*.132,.071,.103,0),(s*.187,.073+.053*j,.115,.027,.019),(s*.255,.086+.073*j,.062,0)],detail,0x98283d,FUR,n=8)
    if reader:spectacle(k,.076,.123,.033,.259,0x772439)

def founder(k):
    robe(k,0x223686,0x18204d,0xe5be83,1.016,3,prop=None,skin=0xe5e1ea)
    k.bone('work',(-.176,.877,.167),'hips')
    keys(k,(-.166,.821,.211),1.17)
    k.pick('hips');pin(k,(0,.693,.231),.038,0xacb4c8,'bolt')
    k.pick('hips');k.oval((0,.99,-.039),(.145,.156,.145),0xaaa0b8,FUR,n=20)
    k.bone('head',(0,.932,0),'hips')
    with k.frame((0,1.202,.021),1.072,(-.049,-.041,0)):
        scholar_head(k,k.id,0xc7c2d5,0xfff3e4,0x2b2746,0xb3acca,0x75574d)
def query(k):
    with k.frame((0,0,0),.9):
        robe(k,0x76203a,0xf8e2c2,0xa05542,.923,2,prop='book',skin=0xe5e5c4)
        k.bone('work',(0,.581,.283),'hips')
        book(k,(0,.692,.338),1.029,0x872339,True,(-.377,-.022,.046),1,'?')
        k.pick('hips');k.oval((0,.993,-.021),(.157,.17,.14),0x65aa8c,FUR,n=18)
        k.bone('head',(0,.905,.032),'hips')
        with k.frame((0,1.2,.041),1.024,(.061,.047,0)):
            scholar_head(k,k.id,0x67b89b,0xffefda,0x7f2c40,0x87223d,0x81313c)
def tutor(k):
    robe(k,0x253555,0xa13729,PARCH,.97,1,prop='brush',skin=0xd6e4db)
    k.bone('work',(0,.563,.29),'hips')
    block(k,(.018,.663,.363),(.212,.145,.017),0x75523e,WOOD,(-.59,0,0),.26)
    block(k,(.018,.679,.382),(.194,.133,.014),0xf4e4ce,STRAW,(-.59,0,0),.28)
    k.ring((.009,.815,.303),(.04,.034),.006,0xb8a494,GOLD,(pi/2,0,0),n=18)
    k.pick('foreR');brush(k,(.171,.807,.363),.737,(.55,.84,-1.72))
    k.pick('hips')
    k.path([(0,.76,-.014,0),(0,.887,-.071,.147,.131),(0,1.057,-.062,.13,.132),(0,1.191,.019,.137,.132),(0,1.276,.091,0)],ramp(0x374058,0xfff0df,0xb4adad),FUR,n=23,sub=3,tag='long river neck')
    for s in [-1,1]:
        for j in range(3):
            k.tuft([(s*.095,1.138,-.031,0),(s*.116,1.101-.046*j,-.05,.049,.037),
                (s*.159,1.055-.034*j,-.125,.042,.021),(s*.19,.997-.037*j,-.195,0)],0x8b2025,0xf77548,n=9)
    k.bone('head',(0,1.04,.04),'hips')
    with k.frame((0,1.24,.067),.932,(-.111,.26,-.029)):
        scholar_head(k,k.id,0xdbd9d8,0xfff5e5,0x32436b,0xbb4937,0x70362c)
def flux(k):
    robe(k,0x713823,0xa45132,0xeba74a,.87,3,hem=.235,prop='chart',skin=0x83b68e)
    k.bone('work',(0,.674,.276),'hips')
    with k.frame((0,.66,.341),1.,(-.52,0,.072)):
        block(k,(0,0,0),(.202,.137,.013),0xf6d59d,STRAW,bevel=.192)
        k.line([(-.165,-.043,.016),(-.073,.035,.032),(.01,.012,.03),(.054,-.047,.026),(.147,.085,.018)],.007,0x649985,SATIN,7,4)
        for x,y in [(-.147,-.013),(.104,.04)]:pin(k,(x,y,.019),.015,0x8e3724,'bolt')
    k.bone('tail',(0,.442,-.218),'hips')
    for i in range(8):
        a=.066*sin(i*4.2)
        k.tuft([(a,.592,-.107,0),(a-.053,.40,-.276,.054,.044),(a-.121,.246,-.45,.05,.038),(a-.32,.172+.111*cos(i*3.),-.487+.09*sin(i),0)],0x284649,0x95cfac,n=9)
    k.pick('hips');k.oval((0,1.022,-.029),(.145,.189,.135),0x69a287,FUR,n=20)
    k.bone('head',(0,.962,.021),'hips')
    with k.frame((0,1.23,.032),.968,(-.079,-.23,.02)):
        scholar_head(k,k.id,0x86bfa2,0xd8efd1,0x214739,0x44715e,0x405246)
        with k.frame((0,.214,-.047),1.,(-.102,0,-.097)):
            k.profile([(.01,0,0),(-.015,.282,.246),(.01,.415,.393),(.034,.411,.389),(.034,.23,.226),(.079,.237,.231),(.181,.213,.196),(.208,.162,.153),(.217,0,0)],
                ramp(0x4f271c,0x963e29,0x713425,0x632d24),SILK,36,sub=2,carve=lambda x,y,z,u,v:(x,y+.063*abs(x)*cos(2*pi*u+.26),z),tag='ferry cap')
            belt(k,.086,.238,.225,.028,0x375348,0xcca567)
            block(k,(0,.115,.231),(.058,.024,.009),PARCH,TILE,bevel=.28)
            block(k,(-.012,.145,.219),(.032,.021,.015),BRASS,GOLD)
            for i in [-1,0,1]:block(k,(.032*i,.116,.243),(.008,.008,.004),TEAK,INK)

def nobody_home(k):
    blue=0x686587;silver=0xcebbd4;pearl=0xffedf1
    robe(k,0x626988,0xb4c2d6,0xffebd9,.94,1,waist=False,prop=None,skin=0xd2d1dc)
    k.path([(0,.781,-.102,0),(0,.915,-.081,.165,.131),(0,1.087,-.019,.133,.14),(0,1.293,.094,.116,.113),(0,1.355,.132,0)],
          ramp(blue,pearl,0xe3d5e9),SATIN,n=21,sub=3)
    # The bivalve mantle opens clear of the jaw, with one pearly ridge per ray.
    for s in [-1,1]:
        for j in range(10 if k.fine else 6):
            a=j/9 if k.fine else j/5
            x=.139+.366*sin(pi*a*.64);y=1.307-.349*a**1.7;z=-.361+.482*a**1.8
            k.path([(s*.125,.715,-.058,0),(s*x*.72,.86,z*.42,.116,.032),
                (s*x*.92,.942+(y-.87)*.598,z*.87,.106,.04),(s*x,y-.036,z,.071,.038),
                (s*x*.956,y,z-.009,0)],ramp(blue,0xa481af,0xd9bdd9,0xfff0d9),TILE,n=11,sub=2.5,
                axis=(s*.58,.28,.81),tag='nacre rib')
        pin(k,(s*.197,.773,.177),.049,0xe9dccc,'jade')
    k.bone('head',(0,1.053,.034),'hips')
    with k.frame((0,1.305,.071),.891,(-.127,.322,.05)):
        scholar_head(k,k.id,0xbeaec9,pearl,blue,0x827189,0x40385d)
        for s in (-1,1):
            for i in range(4):
                web(k,s,(s*.143,.089,-.032),.75,0xaea0c8,0xffe5ec,.329) if i==0 else None
def web(k,s,p,size,inner,trim,yaw=.46):
    with k.frame(p,size,(-.127,s*yaw,.12*s)):
        vertices=[(.19,.128,-.03),(.247,.012,-.047),(.218,-.13,-.041),(.13,-.219,-.046)]
        tips=[(s*x,y,z) for x,y,z in vertices]
        for j,(x,y,z) in enumerate(tips):
            if j:
                a=Vector(tips[j-1]);b=Vector(tips[j])
                m=.354*(a+b)
                path=[(0,0,0,0),(*(m*.57),.046,.021),(*m,.072,.026),(*(m*1.1),.048,.019),(*(m*1.2),0)]
                k.tuft(path,stain(inner,.75),inner,SILK,9)
            k.path([(0,-.021,-.033,0),(s*.067,y*.42,.006,.015),(x*.61,y*.69,.013,.012),(x,y,z,0)],trim,TILE,n=8,sub=3,tag='fin ray')
def aster(k):
    plum=0xc02157;blue=0x253774;cream=0xffedd1
    with k.frame((0,0,0),.939):
        robe(k,0x22357c,0xb62864,0xffde92,.818,1,hem=.168,skin=cream)
        k.bone('tail',(0,.429,-.15),'hips')
        for i in range(9):
            a=(i-4)*.421
            sx=sin(a);sy=cos(a)
            r=.915+.127*(i%2);hi=blue if i%2 else plum
            z=-.517-.327*max(0,sy)
            path=[(0,.461,-.122,0),(sx*.352,.518+.12*sy,-.331,.145,.139),
                  (sx*.621,.61+.507*sy,-.531,.209,.174),
                  (sx*.826+.04*sy,.746+.632*sy,-.621,.188,.141),
                  (sx*r,.819+.713*sy,z,.127,.112),
                  (sx*(r+.096)-sy*.024,.848+.854*sy,z-.073,.086,.051),
                  (sx*(r+.147)+sy*.086,.858+.924*sy,z+.018,0)]
            def coat(u,v,p):
                tip=smooth((v-.692+.047*cos(4*u*tau))*24)
                return mix(mix(0xd7ab99,cream,.41+.483*sin(v*pi)),hi,tip)
            k.path(path,coat,FUR,15,4,flute=.047,tag='tail '+str(i+1))
            for j in range(2 if k.fine else 0):
                x,y,a0=path[3][:3]
                shift=(.119-.231*j)
                k.tuft([(x,y,a0+.034,0),(x+shift*sy,y-shift*sx,a0+.106,.062,.053),
                        (x+.139*sx+shift*sy*1.45,y+.145*sy-shift*sx*1.45,a0+.148,0)],0xf3c1a6,cream,n=9)
        k.pick('hips')
        k.oval((0,.95,-.009),(.164,.205,.139),ramp(0xe2bda1,cream),FUR,n=15)
        k.bone('head',(0,.914,.006),'hips')
        with k.frame((0,1.19,.091),1.15,(-.092,-.053,0)):
            k.oval((0,0,0),(.219,.214,.203),ramp(cream,0xfbe4ba,cream),FUR,n=26,rows=19)
            for s in [-1,1]:
                cat_ear(k,s,(s*.158,.162,-.061),.126,blue,cream,.22,.382,plum)
                for j in range(6 if k.fine else 4):
                    y=.047-.032*j
                    k.tuft([(s*.064,y,.037,0),(s*.167,y,.061,.047,.037),(s*.221,y+.027,.078,.042,.022),(s*(.32-.012*j),y+.059,.076,0)],0xdb9a87 if j!=1 else plum,cream if j!=1 else plum)
                k.path([(s*x,y,z,r) for x,y,z,r in [(.036,.016,.20,0),(.073,.056,.199,.009),(.127,.056,.181,.01),(.172,.031,.149,.006),(.216,.046,.099,0)]],blue,INK,n=9,sub=3)
                k.tuft([(s*.027,.204,.081,0),(s*.089,.151,.136,.037,.024),(s*.153,.093,.127,.024,.016),(s*.199,.082,.107,0)],plum,0xff376c)
            k.oval((0,-.091,.168),(.106,.108,.102),0x631137,INK,n=19)
            k.oval((0,-.122,.233),(.068,.058,.041),0xf0386d,SATIN,n=17)
            for s in (-1,1):
                k.oval((s*.062,-.039,.174),(.092,.046,.102),ramp(0xffdfac,cream),FUR,n=17)
                k.path([(s*.068,-.026,.232,0),(s*.056,-.067,.244,.019),(s*.05,-.10,.254,0)],0xfffbe0,TILE,n=9)
            canine_nose(k,(0,-.013,.256),.05)
        k.pick('hips');pin(k,(.141,.806,.194),.063,0xfaad3f,'star')
def quiet(k):
    with k.frame((0,0,0),.859):
        robe(k,0x57612d,0x74803c,0xc7b36b,.955,2,hem=.056,waist=False,arm=False,skin=0xf7bea7)
        k.oval((0,.993,.008),(.174,.202,.143),0xe59390,FUR,n=18)
        k.bone('head',(0,.964,.034),'hips')
        with k.frame((0,1.206,.041),1.34,(-.113,.04,.155)):
            cat_face(k,True)
            sprig(k,(-.04,.156,-.012),.914,.1)
            leaf(k,(-.045,.174,.009),(-.167,.163,.081),.039,0x757e2b)
        k.pick('hips')
        k.bone('foreL',(-.196,.829,-.016),'hips')
        k.path([(-.161,.874,-.084,0),(-.307,.743,-.013,.119),(-.298,.542,.181,.126),(-.245,.66,.23,.079),(-.213,.866,.201,.065),(-.219,1.1,.147,0)],
               ramp(0x546033,0x6d763f,0xea9c91,0xfbc7a3),FUR,n=20,sub=3)
        toes(k,(-.216,1.028,.159),.088,.09,.071,0xefab92,0xffceb6,angle=(-.89,0,0))
        k.bone('foreR',(.18,.802,-.019),'hips')
        k.path([(.143,.879,.011,0),(.278,.793,.005,.11),(.311,.609,.103,.105),(.194,.555,.21,.092),(.14,.585,.276,0)],ramp(0x57612d,0x7d8d3f),SILK,16)
        book(k,(.153,.679,.206),.978,0x33241e,False,(-.22,.16,-.172),stamp='garden')
        toes(k,(.151,.566,.268),.104,.069,.058,0xe79c83,0xffd6bf)
        # Rosy tail with three lighter bands.
        k.bone('tail',(0,.231,-.194),'hips')
        k.path([(0,.342,-.09,0),(-.116,.229,-.219,.067),(-.43,.23,-.323,.067),(-.564,.369,-.319,.064),(-.535,.471,-.303,.053),(-.459,.499,-.281,0)],lambda u,v,p:mix(0xd37f7b,0xf9c4a7,.5+.4*cos(v*24)),FUR,n=13,sub=7)
def passenger(k):
    with k.frame((0,0,0),1.05):
        robe(k,0x172949,0x264997,0xbdd4ef,1.36,0,hem=.071,skin=0xd7d9e8)
        k.oval((0,.981,.006),(.205,.207,.175),0xe2e1da,FUR,n=20)
        k.bone('head',(0,.95,-.014),'hips')
        with k.frame((0,1.237,.057),.874,(.093,.028,.006)):
            lion_face(k,True)
        k.pick('hips')
        with k.frame((.258,.836,.207),1,(0,.1,-.37)):
            block(k,(0,0,0),(.078,.068,.022),0xd9e8f1,TILE,bevel=.57)
            for s in (-1,1):
                k.tuft([(s*.03,.009,.004,0),(s*.06,.049,.014,.02,.009),(s*.069,.107,.017,0)],0x93b0da,0xfff8e9,SATIN)
                k.oval((s*.032,0,.022),(.024,.011,.005),0x192939,INK,(0,.06,-.362*s),n=10)
