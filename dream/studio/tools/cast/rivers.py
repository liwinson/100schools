"""Clay, reeds and the water travellers. Metre units."""
from atelier import *
from embroidery import *
from scholars import web
from feathers import plume,shawl
from orchard import shut_eye

def rocker(k,s,x,y,z,scale,trim,body,open=False):
    # Suspended pans. Both are tied to one beam control.
    with k.frame((x*s,y,z),scale):
        k.ring((0,0,0),.025,.006,trim,GOLD,(pi/2,0,0),n=13)
        for i in range(3):
            a=tau*i/3
            dx,dz=sin(a)*.119,cos(a)*.119
            k.line([(0,-.019,0),(dx,-.224,dz)],.0038,trim,GOLD,n=6)
        k.profile([(-.281,0,0),(-.27,.06,.06),(-.24,.113,.113),(-.218,.127,.127),
            (-.219,.117,.117),(-.241,.082,.082),(-.261,0,0)],ramp(0x766080,body,0xe6c8b9,body),TILE,n=22,sub=2,tag='porcelain pan')
        k.ring((0,-.217,0),.123,.004,trim,GOLD,n=23,verts=6)
        if open:
            k.profile([(-.272,0,0),(-.252,.029,.029),(-.248,.041,.041),(-.211,.052,.052),
                (-.205,.049,.049),(-.243,0,0)],ramp(0x63998a,0x94c3aa,0xe4dfbd),TILE,n=20,sub=2)
def empty_weight(k):
    snow=0xfff3e0;ink=0x362438;salt=0xc8acbb;shell=0xc4a6cd;rose=0x77527c
    # A ceramic annulus with a real throat all the way through.
    k.bone('hips',(0,.24,-.043))
    with k.frame((0,.733,-.018),1,(pi/2,0,0)):
        def clay(u,v):
            a=tau*u;b=tau*v
            r=.198+.074*cos(a)
            x,y,z=r*sin(b),.151*sin(a),r*cos(b)
            return(x*.95,y,z*.997)
        k.lathe(clay,lambda u,v,p:mix(snow,rose,.57*smooth((-cos(u*tau)-.02)*2.)),38,26,TILE,True,tag='through the clay')
        for s in [-1,1]:
            k.ring((0,s*.111,0),.144,.007,rose,GOLD,n=37,verts=7)
            k.ring((0,s*.146,0),.194,.008,0xf8dac2,GOLD,n=36,verts=7)
    k.profile([(.17,0,0),(.191,.132,.12),(.304,.209,.153),(.392,.166,.129),(.533,.131,.075),(.551,0,0)],
            ramp(salt,snow,snow,0xaa8bb2),TILE,n=25,tag='porcelain skirt')
    k.profile([(.871,0,0),(.929,.146,.115),(1.024,.094,.092),(1.12,.102,.093),(1.20,0,0)],ramp(shell,snow,salt,snow),TILE,n=28,tag='bottle neck')
    for y in [.429,1.036]:
        k.ring((0,y,0),(.153,.115) if y<.5 else .098,.009,0xaf8f8e,GOLD,n=26)
    for s,tag in [(-1,'L'),(1,'R')]:
        k.bone('leg'+tag,(s*.093,.296,0))
        k.oval((s*.112,.203,.007),(.083,.153,.086),ramp(shell,snow,snow),TILE,n=18)
        k.oval((s*.125,.064,.069),(.106,.064,.151),ramp(rose,salt,snow),TILE,n=17,power=.742)
        k.bone('fore'+tag,(s*.222,.891,-.006),'hips')
        k.oval((s*.226,.864,-.02),(.078,.085,.072),ramp(shell,snow,salt),TILE,n=19)
        k.path([(s*.249,.856,-.056,0),(s*.296,.716,-.002,.063,.074),(s*.318,.554,.087,.082,.047),
            (s*.258,.428,.221,.048,.033),(s*.143,.416,.253,0)],ramp(rose,shell,snow,shell,snow),TILE,n=16,sub=3,tag='flipper')
        k.oval((s*.178,.415,.237),(.079,.053,.062),ramp(salt,snow),TILE,n=14)
        pin(k,(s*.27,.856,.035),.024,0xbd926a,'bolt')
    k.bone('balance',(0,.425,.261),'hips')
    k.path([(-.57,.485,.257,0),(-.489,.462,.261,.017),(-.08,.438,.261,.013),(.081,.438,.261,.013),(.509,.462,.261,.017),(.57,.485,.257,0)],0xb49386,GOLD,n=11,sub=3)
    k.oval((0,.438,.262),(.023,.023,.023),0xb9856a,GOLD,n=11)
    for s in [-1,1]:rocker(k,s,.486,.461,.261,.899,0xe0c496,shell,s==-1)
    k.bone('head',(0,1.079,.019),'hips')
    with k.frame((0,1.292,.044),1.,(.081,.051,-.231)):
        k.oval((0,0,0),(.298,.237,.247),ramp(0xc4a8b8,0xfff3e5,0xe7dedf),TILE,n=36,rows=26,carve=lambda x,y,z,u,v:(x*(1-.081*y),y+.124*z*z,z),tag='nearly blank porcelain')
        for s in [-1,1]:
            for j in range(4):
                x=.212+.019*j
                a=j*.48-.73
                plume(k,(s*.188,-.051*a,-.091),(s*(.423-.023*j),-.104-.204*a,-.169),.072,rose,shell,(0,0,1),(.014*s,.044-.063*j,-.017))
            k.oval((s*.148,.027,.218),(.023,.032,.016),0x251927,EYE,(0,.514*s,0),n=16,tag='pin eye')
            k.oval((s*.148-.006,.036,.231),(.005,.006,.004),0xffebc8,LIGHT,n=8)
        k.line([(-.024,-.057,.23),(-.002,-.045,.235),(.017,-.057,.23)],.0048,ink,INK,7)

def traveler_head(k,reed):
    base,tone,shadow,petal=(0x97bc81,0xd6e1b2,0x41604a,0xf6a689) if reed else (0xe88068,0xffc59f,0xb84c43,0xffc191)
    def fish(u,v,p):
        x,y,z=p
        wash=smooth((z-.073+.067*cos(u*4*tau)-y*.43)*8)
        return mix(base,tone,wash)
    k.oval((0,0,-.028),(.264,.234,.249),fish,FUR if reed else SATIN,n=33,rows=23,tag='broad face')
    k.oval((0,-.119,.079),(.214,.141,.189),ramp(shadow,tone,tone),SATIN,n=21)
    for s in [-1,1]:
        k.oval((s*.164,-.062,.099),(.116,.102,.109),ramp(base,tone,base),FUR if reed else SATIN,n=19)
        web(k,s,(s*.211,.012,-.013),.828 if reed else .977,0xd8796c if reed else 0xbc413f,petal,.376)
        if reed:
            shut_eye(k,s,(s*.128,.021,.184),.074,0x372225)
            k.oval((s*.199,-.044,.191),(.036,.018,.009),0xf79978,FUR,(0,s*.632,.14*s),n=13)
            for j in range(3):
                x=.13+.039*j
                plume(k,(s*.094,.026,.059),(s*(.315+.053*cos(j*3)),.222-.063*j,-.211),.069,shadow,base,(s*.36,.338,.949),(.07*s,.013,.024))
        else:
            eye(k,s,(s*.135,.021,.177),.059,.046,0x692833,.583,-.145,ink=0x632530,lash=2)
            brow(k,s,(s*.118,.096,.171),.086,0xb55043,.5,.047,.016)
            k.path([(s*.141,-.181,.19,0),(s*.143,-.148,.235,.025),
                    (s*.135,-.121,.256,.021),(s*.119,-.086,.265,0)],ramp(0xdfb989,0xfffad6),TILE,n=12)
        for i in range(4):
            x=.199+.017*i;z=.147-.024*i
            k.oval((s*x,.066+.033*sin(2*i),z),(.012+.009*sin(i*3)**2,.013,.009),shadow,FUR if reed else SATIN,(0,s*1.04,.37),n=10)
    if reed:
        k.oval((0,-.112,.226),(.138,.081,.049),ramp(0xe65e57,0x71322f,0x532224),INK,(.25,-.03,0),n=20,
               carve=lambda x,y,z,u,v:(x*(.938+.19*y),y+.69*x*x,z-.761*x*x))
        k.oval((0,-.141,.268),(.071,.028,.013),0xee8a73,SATIN,(.357,0,0),n=14)
        k.path([(-.152,-.052,.183,0),(-.085,-.041,.229,.02,.022),(0,-.024,.243,.024,.029),
                (.086,-.039,.234,.022,.021),(.155,-.064,.184,0)],ramp(0xbc8547,0xefc77f,0xd5a157),TILE,n=13,sub=3,axis=(0,0,1),tag='kappa bill')
        with k.frame((-.046,.229,-.06),1.,(.123,.139,.124)):
            def pad(x,y,z,u,v):
                a=tau*u
                f=1.-.45*exp(-((a-.773)*6.1)**2)+.04*sin(7.*a+.21)
                return x*f,y+.331*sin(6*a)*(.7+.3*z),z*f
            k.oval((0,0,0),(.281,.062,.251),ramp(0x366335,0x618e3e,0x9eb056),FUR,n=33,rows=14,carve=pad,tag='lily pad')
            for j in range(10):
                a=tau*j/10
                k.path([(0,.061,0,0),(.134*sin(a),.045+.015*sin(6*a),.109*cos(a),.0023),
                   (.232*sin(a),.023,.205*cos(a),0)],0xb4bc5a,SILK,n=5)
            flower(k,(.121,.097,.147),.081,6,0xed8088,(-.7,.032,.164))
            leaf(k,(.113,.058,.146),(-.057,.118,.086),.036,0x457e43)
            for i in [0,1]:
                k.oval((-.096-.051*i,.055,.079-.064*i),(.013,.012,.013),0xc7ead3,TILE,n=10)
    else:
        # Mottled snout with downturned mouth, tiny fangs and nested plates.
        def nose(u,v,p):
            x,y,z=p
            return mix(tone,base,.609+.286*cos(x*69+v*4.6))
        k.oval((0,-.066,.199),(.191,.086,.111),nose,SATIN,n=25,carve=lambda x,y,z,u,v:(x,y-.226*x*x,z))
        for s in [-1,1]:
            k.oval((s*.073,-.043,.301),(.027,.011,.006),0x9a463e,INK,(0,s*.441,-s*.49),n=12)
            k.line([(0,-.103,.302),(s*.055,-.106,.291),(s*.124,-.141,.258),(.161*s,-.14,.215)],.0048,0x7a2f36,INK,8)
            for i in range(3):
                x=.041*i+.028
                k.oval((s*x,-.008+.013*cos(i*4.),.269-.011*i),(.016,.012,.014),shadow,SATIN,(0,s*.36,.231),n=10)
        for j in [-2,-1,0,1,2]:
            x=j*.059
            k.tuft([(x*.67,.057,.031,0),(x,.191,.154,.064,.06),
              (x-.078,.286-.011*abs(j),.036,.047,.027),(x-.115,.294-.01*abs(j),-.059,0)],0xb74342,petal,FUR,10)
            k.oval((x,.151,.138),(.013,.018,.011),shadow,FUR,n=9)
def basket(k):
    with k.frame((0,.605,.352),1,(-.165,0,-.098)):
        k.profile([(-.113,0,0),(-.108,.135,.081),(-.093,.164,.101),(.057,.194,.121),(.084,.187,.116),
             (.067,.172,.099),(-.091,.148,.081),(-.093,0,0)],ramp(0x885027,0xb77940,0x9f5528),STRAW,n=29,sub=2)
        for j in range(11 if k.fine else 5):
            f=j/(10 if k.fine else 4)
            k.ring((0,-.093+.168*f,0),(.169+.028*f,.104+.018*f),.006,0xf8b562 if j%2==0 else 0xb16c2b,STRAW,
                   n=27,verts=6,shear=lambda x,y,z,a:(x*(1+.019*cos(9*a+j*pi)),y,z*(1+.031*cos(9*a+j*pi))))
        if k.fine:
            for i in range(20):
                a=tau*i/20;s,c=sin(a),cos(a)
                k.line([(.156*s,-.112,.104*c),(.188*s,-.031,.117*c),(.202*s,.075,.124*c)],.0046,0xd29a4d,STRAW,n=6)
        k.path([(.137,.034,0,0),(.161,.099,0,.013),(.102,.205,0,.012),(0,.243,0,.012),(-.109,.201,0,.013),(-.161,.086,0,.013),(-.14,.026,0,0)],0xe7a94f,STRAW,n=10,sub=3)
        for j in range(6):
            x=(j%3-1)*.097;z=-.045 if j<3 else .042
            k.profile([(.01,0,0,z,x),(.032,.036,.036,z,x),(.082,.056,.056,z,x),(.087,.05,.05,z,x),(.062,.016,.016,z,x),(.046,0,0,z,x)],
                  ramp(0x7b9585,0xfcf0ca,0xc8aca0),TILE,14,1)
            k.oval((x,.081,z),(.043,.009,.043),PARCH,STRAW,n=12)
        k.tuft([(.15,.091,0,0),(.14,.108,.101,.038,.009),(.109,.022,.133,.044,.013),(.067,-.048,.141,0)],0x943246,0xffecbf,CHECK)
def mo_equal(k):
    with k.frame((0,0,0),.971):
        robe(k,0x871e30,0xda5955,0xf5ab81,1.153,5,hem=.128,prop='case',skin=0xffb593,sleeve=0xd47562)
        k.oval((0,.917,0),(.202,.171,.185),0xfa9a79,SATIN,n=19)
        k.bone('work',(0,.59,.32),'hips')
        basket(k)
        k.bone('head',(0,.965,.021),'hips')
        with k.frame((0,1.207,.031),1.127,(.059,.031,-.041)):traveler_head(k,False)
def reed(k):
    with k.frame((0,0,0),.847):
        robe(k,0x69412e,0xcc6657,0xe99766,1.01,2,hem=.131,skin=0x97b47b,waist=False)
        k.oval((0,.932,0),(.192,.19,.165),0x96ad6e,FUR,n=18)
        k.bone('work',(.203,.56,.135),'hips')
        pouch(k,(.169,.524,.161),.957,0x8c4d27,(-.222,.361,-.196))
        pin(k,(.047,.734,.209),.049,BRASS,'wave')
        k.bone('head',(0,.966,.007),'hips')
        with k.frame((0,1.218,.042),1.19,(-.148,-.03,.16)):traveler_head(k,True)

def sea_snout(k,body,highlight,marks,angle=.031,read=False):
    # Smooth maxilla, cheekbones, nostril ridge and a concave mouth line.
    k.oval((0,.011,-.038),(.247,.197,.232),ramp(body,highlight,body),SATIN,n=29,rows=20)
    k.oval((0,-.099,.115),(.207,.118,.232),ramp(body,highlight,body),SATIN,n=26,rows=16,
       carve=lambda x,y,z,u,v:(x*(1-.147*z),y+.273*x*x,z),tag='soft jaw')
    def colour(u,v,p):
        x,y,z=p
        f=.34+.31*sin(27*x-.15*y)*sin(24*z+19*y)
        return mix(body,marks,smooth((y-.043)*18)*smooth((f-.261)*5.2))
    k.oval((0,-.025,.126),(.216,.118,.242),colour,SATIN,n=34,rows=17,
          carve=lambda x,y,z,u,v:(x*(1-.094*z),y+.02*z*z+.113*x*x,z),tag='nose')
    for s in [-1,1]:
        k.oval((s*.053,.014,.355),(.012,.024,.011),stain(marks,.631),INK,(.239,s*.262,s*.382),n=11,tag='nostril')
        k.path([(s*x,y,z,r)for x,y,z,r in [(0,-.075,.356,0),(.072,-.073,.342,.0036),
            (.127,-.061,.302,.004),(.169,-.047,.256,.004),(.196,-.016,.18,.004),(.195,-.026,.148,0)]],
            0x472832,INK,n=7,sub=4,tag='cheek line')
        k.oval((s*.159,.054,.108),(.074,.066,.064),ramp(body,marks,marks),SATIN,(0,s*.456,-.12*s),n=19)
        if not read:
            eye(k,s,(s*.177,.06,.168),.052,.031,0xce9145,.684,.245,lash=1,ink=0x2f1844 if k.id=="tin" else 0x05383b)
            k.path([(s*x,y,z,r)for x,y,z,r in [(.091,.081,.187,0),(.144,.091,.184,.018),(.207,.123,.132,.02),(.249,.146,.047,0)]],marks,SATIN,n=10,sub=3)
        else:
            k.line([(s*.117,.068,.19),(s*.165,.045,.184),(s*.195,.044,.165),(s*.229,.061,.141)],.0062,0x242326,INK,n=8)
            k.oval((s*.163,.081,.151),(.063,.026,.029),body,SATIN,(0,.76*s,.179*s),n=14)

def ilyr(k):
    dark=0x0a5150;green=0x2a8b7d;gold=0xe08934;pearl=0xffe2a3
    robe(k,0x155b59,0x1b433b,pearl,1.02,7,hem=.101,skin=0xf7ce89)
    k.path([(-.19,.192,.107,0),(-.211,.358,.109,.045,.019),(-.136,.549,.19,.05,.024),(.024,.727,.214,.043,.021),
       (.193,.906,.135,.053,.025),(.185,.967,-.103,.052,.019),(-.106,.687,-.219,.048,.019),(-.223,.388,-.132,0)],
          ramp(0x864529,gold,0xffb658,0x994920),SILK,n=11,sub=5)
    with k.frame((.074,.788,.225),1,(-.267,.192,-.61)):
        block(k,(0,0,0),(.049,.058,.013),BRASS,GOLD)
        block(k,(0,0,.009),(.033,.044,.008),0x824729,WOOD)
        k.line([(0,.008,.018),(.049,.007,.018)],.008,BRASS,GOLD)
    k.path([(0,.891,0,0),(0,.935,.021,.147),(.016,1.085,-.019,.123,.135),
            (0,1.215,.029,.121,.12),(0,1.319,.076,0)],ramp(dark,pearl,0xf2c16e),SATIN,n=25,sub=4,tag='neck')
    k.bone('head',(0,1.119,.019),'hips')
    with k.frame((0,1.294,.045),1.,(-.082,-.305,.11)):
        sea_snout(k,0xf9d092,0xffecb6,dark)
        for s in [-1,1]:
            for j in range(4):
                a=(s*.113,.125-.057*j,-.014)
                m=(s*(.25+.041*cos(j*.76)),.231-.088*j,-.254-.015*j)
                end=(s*(.313+.081*sin(j)),.351-.227*j,-.47+.061*j)
                def fin(u,v,p):
                    return mix(green if j==0 else 0xf3842b,pearl,smooth((v+.547*abs(sin(u*tau))-.716)*8))
                k.path([(*a,0),(.195*s,.172-.052*j,-.117,.094,.059),(*m,.109,.042),
                       (s*.333,.205-.113*j,-.325,.061,.024),(*end,0)],fin,TILE,n=11,sub=4,axis=(s,.276,0),tag='sun fin')
                k.path([(*a,0),(s*.247,.188-.076*j,-.123,.015),(s*.308,.259-.109*j,-.281,.012),
                         (*end,0)],pearl,SATIN,9,3)
            for j in range(4):
                k.oval((s*(.221+.006*j),.031-.02*j,.06-.029*j),(.016,.019-.001*j,.021),dark,SATIN,(0,.152,.249),n=10)
            for j in range(3):
                x=.064+.037*j
                k.path([(s*x,.097,.063,0),(s*(x+.034),.199+.018*j,-.083,.068,.049),(s*(x+.095),.23-.011*j,-.243,.052,.027),
                        (s*(x+.144),.149-.047*j,-.39,.029,.017),
                        (s*(x+.192),.121-.06*j,-.491,0)],ramp(dark,green,dark,0x17a296),TILE,10,3,tag='swept filaments')
        for i in [-1,0,1]:
            k.tuft([(.043*i,.116,.066,0),(.083*i,.223,-.044,.034,.024),
                   (.102*i,.381,-.24,.018,.017),(.13*i,.34,-.496,0)],0xf49439,0xffeab5,TILE,n=10)

def sutra(k):
    cream=0xf8e4b4;dark=0x1e2823;accent=0x426c42;sage=0x8fb86e
    robe(k,0x192526,0x35815a,0x648c63,1.014,6,hem=.071,prop='book',skin=0xf6dbad)
    k.path([(0,.771,-.027,0),(0,.951,-.029,.199,.149),(0,1.09,-.058,.131,.12),
        (0,1.33,-.071,.115,.123),(0,1.451,.011,.156,.156),(0,1.526,.021,0)],
        lambda u,v,p:mix(accent,cream,smooth((cos(tau*u)-.224)*4.59)),SATIN,n=25,sub=4,tag='hooded neck')
    for j in range(5):
        y=.984+.071*j
        k.path([(-.109,y+.024,-.026,0),(-.077,y,.047,.005),(0,y-.017,.082,.006),(.076,y,.047,.005),(.109,y+.024,-.026,0)],0xcfac76,SATIN,7,3)
    k.bone('work',(0,.652,.263),'hips')
    book(k,(0,.656,.343),.854,0x33644c,True,(-.733,.009,-.01))
    k.pick('hips')
    block(k,(.173,.838,.234),(.054,.076,.009),0xffebbd,STRAW,(.103,.1,-.217),bevel=.342)
    for s in [-1,1]:
        leaf(k,(.169,.803,.245),(.168+s*.032,.846+.013*s,.246),.012,0x39904e,None)
    k.line([(.173,.796,.248),(.163,.857,.249),(.176,.897,.248)],.0027,0x35663a,INK)
    k.bone('head',(0,1.241,-.037),'hips')
    with k.frame((0,1.425,.06),1.056,(.046,.032,.012)):
        # The mantle pattern follows the body of the fin, not world coordinates.
        def cape(x,y,z,u,v):
            return (x*(1+.11*y),y,z+.88*x*x)
        def skin(u,v,p):
            x,y,z=p
            ff=(.35+sin(24*y+2.5*cos(9*x))+.37*cos(41*x))
            return mix(mix(dark,accent,smooth((ff-.041)*9)),cream,smooth((y+.78*abs(x)-.169)*22))
        k.oval((0,-.026,-.197),(.415,.349,.082),skin,SATIN,n=37,rows=25,carve=cape,tag='naga hood')
        for j in range(-4,5):
            a=j*.296; x=.392*sin(a);y=.32*cos(a)-.032
            with k.frame((x,y,-.155+.041*abs(sin(a))),1,(0,.184*a,-a)):
                k.path([(0,-.039,.04,0),(0,.019,.014,.054,.039),
                      (.008,.082,.017,.033,.021),(.041,.137,.008,0)],ramp(dark,dark,cream,0xfffae3),TILE,n=12,sub=3,tag='crown spine')
        sea_snout(k,cream,0xffecca,0x65915d,read=True)
        for s in [-1,1]:
            for j in [0,1]:
                k.oval((s*(.113+.024*j),.145-.031*j,.061+.018*j),(.021,.017,.018),accent,SATIN,(0,s*.4,0),n=11)
def tin(k):
    ivory=0xf0e5dd;plum=0x4b246f;red=0x8745ad;lime=0xb5cd29
    with k.frame((0,0,0),.979):
        robe(k,0xaca9b4,0xeee6df,0x644282,.962,3,hem=.166,prop='pan',skin=0xf4e5d8,sleeve=0xdfdbe1)
        with k.frame((-.204,.753,.174),1,(-.039,-.32,.139)):
            k.profile([(-.107,0,0),(-.08,.033,.033),(.044,.031,.031),(.065,.026,.026),(.065,0,0)],0x6e96a0,TILE,12)
            k.ring((0,.072,0),.031,.005,ivory,TILE,n=14)
            block(k,(0,-.058,.029),(.065,.053,.016),0xf2eddf,SILK)
            k.oval((0,-.055,.049),(.023,.028,.012),plum,TILE,n=9)
        k.path([(0,.807,0,0),(0,.929,0,.152,.156),(-.021,1.112,-.039,.12,.111),
               (0,1.256,.04,.144,.126),(.01,1.311,.058,0)],ramp(ivory,plum,ivory),SATIN,n=20,sub=3)
        k.bone('head',(0,1.022,0),'hips')
        with k.frame((0,1.241,.053),1.,(-.049,.134,.064)):
            sea_snout(k,ivory,0xffffff,lime)
            for s in [-1,1]:
                for j in range(5):
                    x=.052+.035*j;y=.217-.051*j
                    k.path([(.11*s,.083,-.025,0),(x*s,y,-.136,.092,.071),((x+.012)*s,y+.076,-.25,.085,.044),((x+.067)*s,y+.115,-.329,.061,.041),
                        ((x+.127)*s,y+.071,-.466,0)],ramp(ivory,lime,plum,ivory,plum,plum),SATIN,11,sub=4,tag='striped spine')
                k.path([(s*.092,.073,.189,0),(s*.121,.072,.19,.01),(s*.166,.083,.194,.012),
                       (s*.205,.111,.154,.012),(s*.264,.18,.047,0)],plum,INK,8,sub=2,tag='dark lid')
                for j in range(4):
                    x=.078+.027*j
                    k.path([(s*x,-.045,.33-.014*j,0),(s*x,-.072,.338-.021*j,.012),
                          (s*(x-.009),-.12+.004*j,.324-.018*j,0)],ramp(0xc8b69d,0xf7ebdb),TILE,n=10)
        k.bone('work',(.291,.839,.342),'hips')
        with k.frame((.293,1.079,.382),1.,(-.128,.175,-.084)):
            k.line([(-.032,-.332,.004),(0,-.116,0)],.023,plum,GOLD,n=11)
            k.ring((0,0,0),.136,.019,plum,GOLD,(pi/2,0,0),n=34,verts=9)
            k.ring((0,0,0),.117,.004,0x94d5d5,TILE,(pi/2,0,0),n=27,verts=6)
            k.path([(.02,.11,.01,0),(.056,.088,.01,.005),(.085,.057,.012,.009),(.096,.017,.016,0)],0xe2f6ea,LIGHT,n=7)
