"""The three hosts near the tea room. No portraits are used as textures."""
from atelier import *
from embroidery import *

def whiskers(k,s,p,length,c=0xf6e2bb,count=4):
    with k.frame(p):
        for j in range(count if k.fine else 2):
            a=j/(count-1)
            t=length*(.81+.17*cos(j*3.7))
            k.path([(s*.0,.0,.0,0),(s*t*.26,-t*.107*a,.037,.0022),
                    (s*t*.64,t*(.13-.38*a),.047-.018*a,.0018),
                    (s*t,t*(.22-.67*a),.037-.019*a,.0002)],c,SILK,5,3,tag='whisker')

def cat_ear(k,s,p,w,c,coat,facing=.26,slant=.25,rose=0xde8169):
    with k.frame(p,w,(.048,-s*facing,-s*slant)):
        def shape(u,v):
            a=tau*u
            r,z=knots([(0.,-.52),(.71,-.37),(.98,-.031),(1.,.116),(.79,.225),(.69,.105),(.48,-.117),(0,-.24)],v)
            x=r*sin(a);y=cos(a)*r
            return x*(1-.66*y),y*1.32+.38*y**5,z-.17*y
        def inner(u,v,p):
            return mix(stain(c,.83+.28*sin(pi*v)),stain(rose,1.12-.39*v),smooth((v-.59)*12))
        k.lathe(shape,inner,16,25,FUR,tag='ear leather')
        for i in range(6 if k.fine else 3):
            sign=(-1,1)[i%2]
            a=(-.59+.24*(i//2))
            k.tuft([(sign*.80,a,-.12,0),(sign*.682,a,.095,.205,.095),
                    (sign*.42,a+.27,.096,.123,.071),(sign*.116,a+.48+.22*sin(i),.085,0)],coat,0xffedcf,n=9)

def canine_nose(k,p,w,cat=False):
    cap=0xcc6863 if cat else 0x29232b
    light=0xffac8c if cat else 0x594248
    with k.frame(p,w):
        k.oval((0.,0.,0.),(1.,.695,.573),ramp(stain(cap,.65),cap,light),SATIN,n=24,rows=16,carve=lambda x,y,z,u,v:(x*(1+.494*y),y,z*(1-.167*y)),power=.822,tag='nose leather')
        for s in (-1,1):
            k.oval((s*.576,-.047,.436),(.233,.144,.091),0x6e312b if cat else 0x1d1319,INK,(0,s*.548,s*.432),n=11,tag='canine nostril')
            k.path([(s*.342,-.131,.54,0),(s*.55,-.024,.516,.044),(s*.62,.117,.436,.034),(s*.811,.157,.398,0)],mix(light,cap,.43),SATIN,n=7)
        k.path([(-.673,.413,.283,0),(-.358,.445,.374,.044),(.182,.423,.415,.029),(.639,.401,.319,0)],mix(light,FLECK,.24),SATIN,7)
def cat_face(k,rose=False):
    white=0xffefd4
    c=0xf0a254 if not rose else 0xf0b3a1
    under=0xe8ac75 if not rose else 0xe9ada5
    stripe=0xa84b28 if not rose else 0xca7169
    highlight=0xffce7d if not rose else 0xffe9d0
    def base(u,v,p):
        x,y,z=p
        coat=mix(c,highlight,.15+.46*max(0,cos(u*tau)))
        d=smooth((-y-.017+z*.012)*37)*max(0,.92-1.9*abs(x))
        cream=smooth((.036-abs(x)+.20*y)*41)*max(0,z/.16)*.54
        if z<0: d*=.45
        return mix(coat,white,S(cream+d))
    def planes(x,y,z,u,v):
        return x*(1-y*.12),y,z*(1+max(z,0)*(.094*exp(-(x*5)**2)-.097*exp(-(abs(x)-.37)**2*27-y*y*28)))
    k.oval((0,0,-.01),(.202,.164,.173),base,FUR,n=35,rows=24,carve=planes,tag='feline cheek plane')
    for s,suffix in ((-1,'L'),(1,'R')):
        parent=k.joints[k.active][0]
        k.bone('ear'+suffix,(s*.117,.086,-.012),parent)
        cat_ear(k,s,(s*.135,.129,-.012),.077,stain(c,.86),highlight,.32,.376,rose=0xdf8677)
        k.pick(parent)
        for i in range(4 if k.fine else 2):
            h=.022-i*.022
            k.tuft([(s*.086,h+.017,.067,0),(s*.145,h,.086,.034,.026),(s*.182,h-.009,.079,.018,.015),
                   (s*(.221-.011*i),h-.015-.009*i,.06,0)],c if i<2 else under,highlight if i==0 else white,n=8)
        eye(k,s,(s*.078,.015,.135),.0416,.0429,0x488274 if not rose else 0x764122,.458,.19,white=0xfadf98,ink=0x632b20,pupil=.512,lash=1 if rose else 0)
        brow(k,s,(s*.092,.072,.11),.049,stain(stripe,.88),.48,-.009,.006)
        for j in range(2):
            k.path([(s*.121,-.022*j-.002,.109,0),(s*.152,.006-.021*j,.103,.0087,.004),
                    (s*.179,.021-.024*j,.069,.008,.003),(s*.192,.047-.026*j,.026,0)],stripe,FUR,8,3)
    if not rose:
        for s in [-1,1]:
            k.path([(s*.018,.068,.154,0),(s*.034,.110,.119,.011,.006),(s*.046,.137,.076,.013,.007),(s*.052,.159,.013,.009,.005),(s*.047,.151,-.076,0)],stripe,FUR,n=8)
            k.path([(s*.071,.092,.111,0),(s*.081,.122,.078,.009,.005),(s*.077,.149,.028,.01,.005),(s*.096,.128,-.054,0)],mix(stripe,c,.18),FUR,8)
        k.path([(0,.049,.17,0),(0,.104,.132,.013,.005),(0,.143,.071,.017,.006),(0,.162,.003,.012,.006),(0,.149,-.107,0)],stripe,FUR,8,3)
    k.oval((0,-.065,.125),(.087,.049,.065),ramp(under,white),FUR,n=18)
    k.oval((0,-.073,.152),(.078,.014,.031),stain(0x854238,.77),INK,n=20)
    for s in (-1,1):
        k.oval((s*.042,-.043,.147),(.066,.048,.061),ramp(under,white,white),FUR,n=21)
        for i in range(3):
            k.oval((s*(.052+.013*(i%2)),-.051+.013*(i//2),.205-.0035*(i%2)),(.003,.003,.0019),0xae704e,FUR,n=6)
        whiskers(k,s,(s*.058,-.043,.198),.224,0xfff3c8)
        if k.fine:
            k.path([(s*.041,.063,.123,0),(s*.074,.08,.155,.0013),(s*.124,.144,.177,0)],0xffebbc,FUR,5)
    canine_nose(k,(0,-.019,.198),.026,True)
    k.line([(0,-.028,.202),(0,-.054,.19),(0,-.073,.183)],.0024,0x7b432b,INK,n=6)
    for s in [-1,1]:
        k.path([(0,-.052,.194,0),(s*.034,-.076,.188,.0039),(s*.067,-.079,.174,.0032),(s*.087,-.062,.159,0)],0x73382b,INK,6)

def isaac(k):
    ochre=0xf59d42;rust=0xaf5125;ivory=0xffecd0
    k.bone('hips',(0,.117,-.051))
    def tabby(u,t,p):
        x,y,z=p;a=tau*u
        split=smooth((cos(a)-.75-.067*sin(y*17.))*7)
        d=sin(y*79+1.67*cos(2*a)+1.2*sin(a+3*y))
        return mix(mix(ochre,rust,.66*smooth((d-.55)*3.2)),ivory,split)
    k.profile([(.01,0,0,-.11),(.05,.139,.166,-.107),(.127,.161,.177,-.099),(.225,.144,.15,-.076),
               (.318,.114,.112,-.024),(.423,.133,.131,.028),(.51,.096,.096,.049),(.549,0,0,.052)],tabby,FUR,33,4,tag='tabby flanks')
    for s in [-1,1]:
        k.oval((s*.119,.128,-.083),(.092,.124,.132),tabby,FUR,(-.25,s*.06,0),n=24,tag='haunch')
        k.oval((s*.134,.053,.015),(.079,.053,.108),ramp(0xe8bb8b,ivory,ochre),FUR,n=18)
        x=s*.059
        k.path([(s*.074,.411,.041,0),(s*.094,.348,.052,.054,.053),(s*.089,.262,.092,.051,.051),(x*1.15,.141,.137,.042,.049),(x,.081,.15,.041),(x,.035,.17,0)],
                   lambda u,v,p:mix(mix(0xf9af5e,0x9d441b,.8*smooth((sin(p[1]*118+sin(u*tau))-.48)*2)),ivory,smooth((.172-p[1])*21)),FUR,n=16,sub=8,tag='velvet stocking')
        toes(k,(x,.042,.171),.053,.041,.075,ivory,0xfff0cd)
        for j in range(3):
            k.tuft([(s*.01,.452,.063,0),(s*(.022+j*.018),.39,.144,.04,.021),(s*(.038+j*.017),.33,.15,.032,.019),(s*(.025+j*.014),.279-.025*cos(j*2),.141,0)],0xf3bd83,ivory)
    k.bone('tail',(0,.073,-.194),'hips')
    def bands(u,v,p):
        a=sin(v*8.8*tau)
        return mix(mix(ochre,rust,smooth((a+.21)*3)),ivory,smooth((v-.847)*19))
    k.path([(0,.061,-.099,0),(-.064,.074,-.223,.045),(-.22,.076,-.208,.045),(-.286,.079,-.091,.044),
            (-.292,.081,.068,.042),(-.255,.076,.182,.042),(-.173,.068,.274,.04),(-.05,.065,.291,.036),(.034,.092,.29,.033),(.072,.136,.263,0)],bands,FUR,15,7,tag='ringed curl')
    k.bone('head',(0,.437,.036),'hips')
    with k.frame((0,.542,.059),1,(-.148,.105,.077)):
        cat_face(k)
def biscuit(k):
    wheat=0xe3ba86;cloud=0xffefd5;cream=0xf9e1bb;chestnut=0x92451e;umber=0x482c26
    def blanket(u,v,p):
        x,y,z=p
        f=smooth((-z-.12+.043*sin(y*17)+x*.3)*41)*smooth((y-.08)*14)
        return mix(mix(wheat,cloud,.82),0x995629,f)
    k.bone('hips',(0,.187,-.128))
    k.profile([(.004,0,0,-.108),(.045,.191,.212,-.108),(.167,.223,.246,-.085),(.277,.216,.225,-.07),
               (.412,.206,.195,-.019),(.565,.195,.184,.006),(.706,.16,.154,.043),(.77,0,0,.059)],
               blanket,FUR,n=32,sub=3,tag='saddle')
    for s in [-1,1]:
        k.oval((s*.192,.19,-.14),(.128,.171,.197),blanket,FUR,(-.28,-s*.07,0),n=23,tag='tucked haunch')
        toes(k,(s*.194,.061,.045),.093,.061,.135,wheat,cream)
        k.path([(s*.105,.59,.05,0),(s*.166,.488,.055,.084,.091),(s*.151,.341,.078,.086,.084),(s*.119,.256,.144,.067,.077),(s*.099,.079,.178,.063,.067),(s*.094,.052,.219,0)],
               ramp(wheat,cream,cloud,wheat,cloud),FUR,n=17,sub=3,tag='front leg')
        toes(k,(s*.099,.065,.213),.089,.064,.131,cloud,0xfff4dc,angle=(0,.14*s,0))
        for j in range(5 if k.fine else 2):
            a=(j+.3)/5
            k.tuft([(s*.005,.55,.134,0),(s*.124*a,.452+.083*a,.184,.049,.031),
                    (s*.154*a,.381+.05*a,.218,.045,.023),(s*.179*a,.266+.144*a,.188,0)],wheat,cloud,n=8)
    k.bone('tail',(.072,.125,-.259),'hips')
    k.path([(.036,.121,-.19,0),(.135,.124,-.31,.055),(.344,.104,-.331,.062),(.492,.102,-.264,.071),(.547,.143,-.161,.058),(.524,.24,-.132,0)],
            ramp(chestnut,0x9b522d,0xc87740,cream,cloud),FUR,14,4,tag='dog tail')
    for i in range(5):
        x=.393+.026*i
        k.tuft([(x,.147,-.294+.014*i,0),(x+.021,.138,-.236+.015*i,.048,.041),
                (x+.055,.107,-.209+.016*i,.029,.017),(x+.062,.076,-.196+.017*i,0)],0xc57738,cloud,n=8)
    k.pick('hips')
    k.profile([(.513,0,0,.027),(.51,.203,.204,.033),(.597,.214,.209,.036),(.609,0,0,.036)],
              ramp(0x103f3b,0x2e7970,0x427e6a),SILK,n=30,sub=2,tag='teal collar')
    for y in (.532,.584):
        k.ring((0,y,.032),(.208,.207),.005,0xf7bc5c,SILK,n=26)
    k.bone('work',(0,.538,.243),'hips')
    k.ring((0,.517,.252),.024,.0058,BRASS,GOLD,(pi/2,0,0),n=18)
    k.oval((0,.466,.266),(.049,.052,.011),ramp(0x99592a,BRASS,FLECK),GOLD,n=21)
    k.ring((0,.466,.273),.042,.0042,PARCH,GOLD,(pi/2,0,0),n=20)
    for x,y,r in [(-.018,.474,.006),(.018,.474,.006),(0,.482,.007),(0,.457,.014)]:
        k.oval((x,y,.278),(r,r,.003),0x935123,INK,n=8)
    k.bone('head',(0,.586,.036),'hips')
    with k.frame((0,.762,.084),1.,(-.106,-.046,-.044)):
        def blaze(u,v,p):
            x,y,z=p
            a=abs(x+.014*y+.013)
            width=.032+.032*smooth(-y*15)+.013*cos(23*y)
            d=smooth((a-width)*43)*smooth((y+.136)*23)
            eyelid=exp(-((x-.106)**2+(y-.016)**2)*180)*smooth((z-.045)*17.)
            f=.46+.26*sin(4.3*u+28*v)+.24*(x<0)
            return mix(cloud,mix(mix(chestnut,0xcc7d38,f),umber,eyelid*.824),d)
        def sculpt(x,y,z,u,v):
            return x*(1-.088*y),y,z*(1+.12*exp(-((x*6)**2))-.056*exp(-((abs(x)-.396)*9)**2-19*y*y))
        k.oval((0,.017,0),(.249,.23,.223),blaze,FUR,n=43,rows=31,carve=sculpt,tag='white blaze')
        for s,key in ((-1,'L'),(1,'R')):
            cc=0xc98041 if s<0 else 0x583125;tip=0xe69948 if s<0 else 0x77412e
            k.bone('ear'+key,(s*.179,.133,-.011),'head')
            k.path([(s*.126,.135,.009,0),(s*.191,.163,-.012,.078,.051),(s*.258,.113,-.012,.097,.057),
                   (s*.291,.032,.008,.094,.056),(s*.301,-.049,.039,.078,.046),(s*.29,-.133,.067,.047,.031),(s*.259,-.163,.079,0)],
                    ramp(chestnut,cc,tip,cc,stain(cc,.72)),FUR,n=18,sub=3,axis=(0,0,1),tag='flop')
            for j in range(4 if k.fine else 2):
                x=.239+.028*j
                k.tuft([(s*x,.106,.016,0),(s*(x+.017),.032,.046,.037,.019),
                   (s*(x+.037),-.035,.056,.029,.018),(s*(x+.023),-.086-.029*sin(j),.079,0)],cc,tip,n=8)
            k.pick('head')
            for j in range(5 if k.fine else 3):
                x=.164+.008*j
                k.tuft([(s*.098,.016-.022*j,.029,0),(s*x,-.016-.024*j,.101,.041,.033),
                    (s*(x+.032),-.031-.024*j,.114,.036,.028),(s*(x+.056-.011*j),-.065-.027*j,.073,0)],mix(wheat,cc,.54 if j<2 else .13),mix(wheat,cream,.35),n=8)
            eye(k,s,(s*.101,.042,.197),.039,.045,0x91502e,.404,.041,white=0xfee2b3,ink=0x382022,pupil=.674)
            brow(k,s,(s*.102,.118,.166),.06,mix(wheat,cloud,.52),.47,.025,.012)
        k.oval((0,-.115,.149),(.134,.079,.122),ramp(wheat,cream),FUR,n=20)
        k.oval((0,-.082,.213),(.133,.081,.087),0x482027,INK,n=20)
        k.bone('tongue',(0,-.105,.251),'head')
        k.path([(0,-.071,.223,0),(0,-.107,.272,.059,.022),(0,-.152,.295,.064,.025),
               (0,-.194,.306,.048,.022),(0,-.211,.305,0)],ramp(0x943e41,0xe0756d,0xfe9685),SATIN,n=15,sub=3,tag='tongue')
        k.line([(0,-.105,.295),(0,-.149,.319),(0,-.182,.326)],.0019,0xb95151,INK,n=5)
        k.pick('head')
        k.oval((0,-.019,.21),(.105,.082,.077),ramp(wheat,cloud),FUR,n=22)
        for s in [-1,1]:
            k.oval((s*.066,-.046,.233),(.094,.075,.09),ramp(wheat,cloud,0xfff3de),FUR,n=23)
            for i in range(4 if k.fine else 1):
                k.oval((s*(.06+.021*(i%2)),-.064+.017*(i//2),.319),(.004,.004,.004),0x99724d,FUR,n=7)
            whiskers(k,s,(s*.084,-.064,.31),.129,0xe9c994,count=3)
        canine_nose(k,(0,.007,.302),.088)
        for j in range(-2,3):
            k.tuft([(j*.015,.199,0,0),(j*.032,.217,.034,.049,.039),(j*.036+.027,.25,.034,.036,.022),(j*.034+.058,.273-.01*j*j,.012,0)],0xc47a36,0xffce79)

def old_null(k):
    plum=0x9a5268;rose=0xca8191;dark=0x332232;coal=0x261f2b;tan=0xe2b582;ivory=0xf0cf9a
    def scale_band(u,v,p):
        # Alternating oxblood saddle and a dark, sand-edged band.
        a=v*12.57+.061*sin(tau*u*2.)+.009*cos(tau*6*u+v*53)
        t=a%1
        dim=.91+.083*cos(tau*u)+.036*cos(tau*(13*u+9*v))
        color=plum if t<.43 else tan if t<.55 or .856<t<.96 else dark
        return stain(color,dim)
    k.bone('hips',(0,.257,-.12))
    spine=[]
    for i in range(22):
        a=i/21*2.45*tau+.76
        r=.181+.009*cos(a)
        spine.append((sin(a)*r,.097+.557*i/21,cos(a)*r*.84-.104,.0 if i==0 else .124))
    spine.extend([(-.156,.765,-.197,.149),(-.189,.934,-.069,.14),(-.079,1.066,.058,.134),
              (.102,1.17,.042,.144),(.204,1.316,-.045,.146),(.178,1.486,-.123,.141),
              (.029,1.556,-.139,.135),(-.088,1.529,-.074,.125),(-.066,1.435,.033,.112),(-.034,1.364,.096,0)])
    k.path(spine,0x9a5268,11,n=28,sub=5,tag='loop and return')
    # Tail rests across the counter. The brace and tea paddle rise at the proprietor's nod.
    k.bone('work',(-.154,.907,-.038),'hips')
    k.path([(-.173,.812,-.102,0),(-.205,.923,-.061,.086),(-.196,1.054,.061,.073),(-.189,1.063,.236,.051),
            (-.136,1.008,.341,.041),(-.079,.985,.432,.032),(.015,.978,.476,.027),(.071,1.031,.485,.019),(.044,1.092,.485,.014),(-.015,1.105,.48,0)],
           lambda u,v,p:mix(0xbb6880,0x341f33,smooth((sin(v*32)-.01)*6)),SATIN,n=15,sub=6,tag='tail curl')
    k.path([(-.114,1.108,.448,0),(-.09,1.091,.46,.012),(.04,1.061,.465,.012),(.187,1.041,.471,.009),(.25,1.048,.473,.018),(.307,1.063,.475,0)],
          ramp(0x6a2e1e,0xac5723,0xe4a555),WOOD,n=12,sub=2.8,tag='bamboo tea scoop')
    # White celadon bowl with concentric lines and a tea-coloured inner well.
    k.pick('root')
    with k.frame((.251,.925,.409)):
        k.profile([(.003,0,0),(.006,.049,.049),(.03,.054,.054),(.064,.083,.083),(.104,.092,.092),(.108,.086,.086),(.084,.074,.074),(.026,0,0)],
            ramp(0x467269,0x91b3a4,0xe4e4bc,0xb9dfc4),TILE,n=29,sub=2,tag='celadon')
        k.ring((0,.018,0),.053,.0025,0x365841,SATIN,n=23,verts=5)
        k.ring((0,.101,0),.091,.003,0xf9ce7d,GOLD,n=27,verts=6)
        k.oval((0,.085,0),(.078,.002,.078),0x924b24,TILE,n=19)
    k.bone('head',(-.061,1.421,.035),'hips')
    with k.frame((-.029,1.383,.133),1,(.04,-.25,.038)):
        def face(x,y,z,u,v):
            x*=1.1-.26*z
            y+=-.20*z+.12*(x*x)
            return x,y,z
        def veil(u,v,p):
            x,y,z=p
            c=mix(stain(plum,.96+.13*sin(v*pi)),rose,smooth(z*3)*.59)
            f=smooth((-y-.018-.042*z-.042*x*x)*39.)
            muff=smooth((z-.078+abs(x)*.83)*63.)
            return mix(mix(c,mix(coal,0x4b2637,.68),smooth((-z+.07-abs(x)*.6)*45)),ivory,f*muff)
        k.oval((0,.004,.015),(.205,.142,.253),veil,SATIN,carve=face,n=42,rows=29,tag='loop serpent head')
        k.oval((0,-.057,.073),(.173,.074,.204),ramp(0xc7a06b,0xe8bc82,0xf4d593),SATIN,n=26,rows=18,carve=lambda x,y,z,u,v:(x*(1-.19*z),y-.22*z,z),tag='jaw')
        k.oval((0,-.028,.144),(.154,.071,.158),ramp(0xc48d62,0xf3cd93,plum),SATIN,n=26,rows=17,carve=lambda x,y,z,u,v:(x*(1-.24*z),y-.24*z,z),tag='tapered muzzle')
        for s in (-1,1):
            # Swept black eye mask, warm gold slit and raised heavy eyelid.
            k.path([(s*x,y,z,w,h) for x,y,z,w,h in [(.019,.011,.255,0,0),(.083,.02,.238,.021,.012),(.129,.027,.211,.031,.021),(.18,.039,.149,.021,.016),(.208,.055,.092,0,0)]],
                   0x312031,INK,n=11,sub=3,tag='swept liner')
            k.bone(('wink' if s<0 else 'bat')+'Null',(s*.128,.035,.211),'head')
            with k.frame((s*.128,.04,.209),1,(.048,s*.68,-s*.01)):
                k.oval((0,0,0),(.083,.037,.029),0x281928,INK,n=20,carve=lambda x,y,z,u,v:(x,y-.305+.42*x*x,z))
                k.oval((0,-.005,.009),(.066,.025,.024),ramp(0xe2aa4d,0xffdc6e,0xc88a37),EYE,n=19,
                       carve=lambda x,y,z,u,v:(x,y-.21+.34*x*x,z))
                k.oval((-s*.018,-.008,.032),(.0067,.018,.003),0x271a20,INK,n=12)
                k.oval((-s*.012,-.005,.036),(.004,.004,.002),FLECK,LIGHT,n=7)
                k.path([(-s*.084,-.009,.004,0),(-s*.048,.017,.025,.017,.013),(0,.023,.023,.023,.019),(s*.056,.021,.008,.024,.015),(s*.099,.028,-.033,0)],stain(plum,.97),SATIN,9,3,tag='lid')
                k.path([(-s*.085,-.009,.018,0),(-s*.042,.003,.034,.004),(s*.025,.005,.035,.005),(s*.069,.017,.017,.005),(s*.106,.041,-.01,0)],0x2a1526,INK,6)
            k.pick('head')
            k.oval((s*.059,-.028,.281),(.01,.006,.015),dark,INK,(.076,.37*s,.37*s),n=10)
            k.path([(0,-.081,.289,0),(s*.056,-.082,.267,.0035),(s*.114,-.075,.225,.004),
                    (s*.161,-.057,.143,.004),(s*.19,-.036,.094,0)],0x592734,INK,n=7,sub=3,tag='secret smile')
            k.path([(s*.146,.061,.176,0),(s*.184,.043,.128,.019,.012),(s*.213,.024,.048,.024,.014),(s*.233,-.012,-.044,.025,.008),(s*.207,-.027,-.098,0)],0xd9ab76,SATIN,n=10,sub=3,tag='sand stripe')
            for j in range(3):
                x=.129+.013*j
                k.oval((s*x,-.026,.186-.022*j),(.005,.004,.004),0xa25a45,INK,n=8)
