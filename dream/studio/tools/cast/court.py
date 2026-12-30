"""Afternoon cup. Original sculptures from the School portraits and tournament."""
from atelier import *
from embroidery import *

def lion_face(k,snow=False):
    """The muzzle and cheek slope are modelled, not drawn on a sphere."""
    base=0xf3a335 if not snow else 0xfff3da
    pale=0xffc451 if not snow else 0xfffaee
    auburn=0xbb5123 if not snow else 0x3c5892
    fur=0xe67223 if not snow else 0x94b4d6
    tip=0xffac35 if not snow else 0xfffef7
    shade=0x993e1d if not snow else 0x334575
    def face(x,y,z,u,t):
        # Upper forehead, recessed eyes, and a lifted planar bridge.
        cheek=exp(-((y+.23)**2*10))
        if z>.01:z+=(.17*exp(-(x*5)**2)-.093*exp(-((abs(x)-.416)*7.5)**2))*exp(-((y-.05)*4)**2)
        return x*(1.+.098*cheek),y,z
    k.oval((0,.018,-.017),(.298,.307,.288),ramp(auburn,base,base,fur),FUR,n=34,rows=24,carve=face,tag='cheek plane')
    for s in (-1,1):
        roundear(k,s,(s*.252,.247,.107),.100,base,mix(shade,0xf6b891,.32),.48,.22)
    # At the rear of the mane long underlocks sweep toward the shoulders.
    k.oval((0,-.022,-.124),(.376,.375,.255),ramp(shade,auburn,fur),FUR,n=25,tag='mane root')
    for layer in range(3):
        count=[20,18,16][layer] if k.fine else [11,8,8][layer]
        for i in range(count):
            a=(i+[.5,.11,.68][layer])*tau/count
            sx,cy=sin(a),cos(a)
            if cy>.58 and layer==2:continue
            z=[-.175,-.042,.061][layer]+.021*cos(3.9*a)
            b=1+.082*sin(a*9.43+layer)+.044*cos(a*12)
            length=(.493-layer*.040)*b;side=1 if sx>0 else -1
            wide=[.089,.077,.060][layer]*(1 if k.fine else 1.36)
            ux=sx*.89;uy=cy*.968
            dark=mix(shade,auburn,(i*17%11)*.076)
            light=mix(fur,tip,(.12+.11*(i%5)) if cy>-.5 else .16)
            k.tuft([(ux*.173,uy*.141,z-.044,0),
                (ux*.28,uy*.239,z+.018,wide*.94,wide*.69),
                (ux*.36,uy*.311-.019,z+.035,wide,wide*.55),
                (ux*length*.91+.03*side*cy,uy*length*.875-.044,z+.029,wide*.53,wide*.32),
                (ux*length+.056*side*cy,uy*length-.069,z+.011,0)],dark,light,n=10)
    for s in (-1,1):
        # Separate swept temple tufts leave the eyes readable even from the side.
        for j in range(5 if k.fine else 3):
            y=.174-.075*j
            k.tuft([(s*.153,y+.037,.108,0),(s*.221,y+.021,.129,.059,.045),(s*.313,y-.011,.107,.067,.044),(s*(.417-.013*j),y-.071,.074,0)],stain(auburn,.94+.05*j),mix(tip,fur,.16*j),n=10)
        # Wrinkled brows, inked waterline, warm catches.
        eye(k,s,(s*.125,.054,.231),.044,.045 if not snow else .045,0x824424 if not snow else 0x4a76ae,.39,.018,lash=0,ink=0x59261b if not snow else 0x273246,pupil=.605)
        brow(k,s,(s*.139,.128,.207),.081,shade,.48,.036 if not snow else -.032,.014)
        for j in range(3):
            k.oval((s*(.206+.022*j),-.021-.018*(j%2),.195-j*.023),(.009,.007,.004),mix(auburn,base,.57),FUR,(0,s*.68,0),n=8)
    # Several locks cross the centre hairline, with asymmetry in the silhouette.
    for j in range(9 if k.fine else 6):
        a=(j-4)*.05
        y=.261-.67*abs(a)
        x=.225 if j>5 else -.01
        k.tuft([(a*.43,.202,.083,0),(a*.8,.298,.077,.064,.046),(a*1.33+.078,.331+.034*sin(3*j),.074,.053,.035),
                (a*1.59+.098,.444-abs(a)*.79+.048*sin(7*j),.029,0)],auburn,mix(tip,fur,.33*abs(j-4)/4),n=9)
    for a,b in [(-.044,-.179),(-.074,-.271),(.057,.203),(.021,.113),(.004,-.06)]:
        k.tuft([(a,.332,.049,0),(a,.289,.137,.065,.039),(b*.68,.218,.19,.045,.031),(b,.163+.027*cos(28*b),.211,0)],fur,tip,n=10)
    k.oval((0,-.172,.215),(.172,.106,.136),ramp(fur,base,pale),FUR,n=20,tag='chin')
    k.oval((0,-.132,.256),(.190,.093,.124),0x5f281f if not snow else 0x412637,SATIN,n=21,tag='mouth')
    k.oval((0,-.196,.318),(.082,.038,.057),0xdc7967,SATIN,n=15,tag='tongue')
    for s in (-1,1):
        k.path([(s*x,y,z,w,d) for x,y,z,w,d in [
             (.136,-.113,.293,0,0),(.141,-.152,.324,.045,.038),(.151,-.233,.334,.038,.032),
             (.163,-.302,.351,.023,.020),(.179,-.351,.376,0,0)]],ramp(0x9e7252,0xffdfab,0xfff5d9,0xfff8de),TILE,n=14,sub=3,tag='sabre tooth')
    k.oval((0,-.044,.227),(.162,.147,.154),ramp(base,pale,base),FUR,n=20)
    for s in (-1,1):
        k.oval((s*.089,-.093,.29),(.142,.112,.121),ramp(mix(auburn,pale,.43),pale,mix(pale,FLECK,.29)),FUR,(0,0,-s*.07),n=24,tag='whisker pillow')
        for j in range(4 if k.fine else 0):
            x=.101+.03*(j%2)+.018*(j//2);y=-.105-.021*(j//2)
            k.oval((x*s,y,.4087-(x-.095)**2*2.8-(y+.09)**2*3.1),(.005,.005,.004),mix(TEAK,pale,.46),FUR,n=7)
        if snow:
            for i in range(3):
                k.path([(s*.139,-.117-i*.02,.346,0),(s*.197,-.117-i*.02,.393,.003),(s*.334,-.092-i*.056,.416,.002),(s*.468,-.057-i*.086,.376,0)],PARCH,SILK,n=6)
    k.oval((0,-.031,.382),(.135,.086,.074),ramp(0x3a191c,0x572619,0x8a4630) if not snow else ramp(0x221a36,0x393651,0x585e72),SATIN,(-.06,0,0),n=27,rows=17,
        carve=lambda x,y,z,u,v:(x*(1+.46*y),y*.83,z),tag='broad triangular nose')
    for s in (-1,1):
        k.oval((s*.074,-.045,.44),(.021,.012,.008),0x33151b if not snow else 0x201924,INK,(.04,.34*s,.49*s),n=10,tag='nostril')
    k.path([(-.088,.005,.433,0),(-.05,.014,.434,.005),(.03,.016,.435,.004),(.062,.011,.434,0)],0xde9762 if not snow else 0x9eaab9,SATIN,n=7)
    # Short central seam at the smile.
    k.line([(0,-.08,.402),(0,-.135,.375),(0,-.168,.351)],.004,0x743b28 if not snow else 0x644857,INK)

def lionel(k):
    c=0xe78929;h=0xffb943;b=0xbe5c22
    k.bone('hips',(0,.26,-.04))
    k.profile([(.258,0,0,-.035),(.32,.21,.187,-.031),(.448,.294,.253,-.036),(.678,.274,.248,-.038),
               (.833,.321,.254,.005),(.962,.34,.236,.028),(1.095,.264,.20,.037),(1.179,0,0,.084)],
              radial(b,c),FUR,30,3,tag='haunch and chest')
    k.oval((0,.717,.142),(.211,.301,.099),ramp(c,h,0xe89128),FUR,n=22,tag='chest')
    # Tucked gorget beneath the jaw, fragmented into descending points.
    for j in range(-4,5):
        x=.045*j;h0=.08*abs(j)/4
        k.tuft([(x,.983+h0,.056,0),(x,.942+h0,.19,.058,.043),(x*.84,.859+h0,.212,.049,.035),(x*.77,.786+h0,.221,0)],0x8b4224,0xc16b31)
    k.bone('tail',(0,.421,-.19),'hips')
    k.path([(0,.364,-.17,0),(-.045,.42,-.26,.037),(-.26,.343,-.389,.038),(-.491,.372,-.346,.028),
            (-.641,.547,-.282,.024),(-.68,.667,-.239,0)],ramp(b,c,h),FUR,n=11,sub=3,tag='tail')
    for j in range(5):
        x=.044*cos(tau*j/5);z=.04*sin(tau*j/5)
        k.tuft([(-.64,.538,-.292,0),(-.681+x*.35,.606,-.244+z*.31,.039,.04),(-.714+x,.689,-.23+z,.037,.023),(-.7+x*1.5,.757+.045*sin(j),-.22+z*1.4,0)],0x943b1b,0xe77a28)
    for s,key in ((-1,'L'),(1,'R')):
        x=s*.181
        k.bone('leg'+key,(x,.397,-.031))
        k.path([(x*.7,.54,-.05,0),(x,.423,-.042,.148,.158),(x*1.14,.283,.032,.121,.122),(x*1.17,.119,.046,.098,.111),(x*1.16,.07,.063,0)],
               ramp(b,c,c,b),FUR,n=17,sub=3,tag='hind leg')
        toes(k,(x*1.16,.105,.128),.149,.105,.196,c,0xffc858,angle=(0,.13*s,0))
        k.bone('fore'+key,(s*.236,.94,.034),'hips')
        k.path([(s*.14,1.032,.015,0),(s*.276,.929,.074,.152,.146),(s*.293,.79,.187,.139,.13),
                (s*.201,.71,.323,.117,.124),(s*.135,.737,.403,.081,.1),(s*.061,.76,.473,0)],
                ramp(b,c,h,c),FUR,n=18,sub=3,tag='receiving arm')
        k.oval((s*.084,.749,.435),(.094,.155,.119),ramp(0xe0862d,0xffc358,0xfcae46),FUR,(.06,s*.16,-s*.13),n=18,tag='joined paw')
        for j in range(3):
            k.oval((s*(.067+.004*(j%2)),.669+j*.082,.532-.017*abs(j-1)),(.064,.050,.042),0xffc65b,SATIN,n=13)
    k.bone('head',(0,1.034,.045),'hips')
    with k.frame((0,1.298,.105),1.,(-.058,0,0)):
        lion_face(k)

def mammothy(k):
    c=0xd99186;mid=0xe5a59a;light=0xffc9aa;dark=0x9b5e5e;ivory=0xffecbf
    k.bone('hips',(0,.29,-.048))
    # Broad centre of gravity and one continuous curved belly.
    k.profile([(.176,0,0,-.037),(.263,.292,.256,-.03),(.45,.41,.326,.007),(.699,.493,.416,.022),(.867,.482,.419,.017),
              (1.098,.41,.326,-.01),(1.25,.339,.276,.009),(1.425,.209,.203,.025),(1.49,0,0,.043)],
              radial(0xb77471,0xe3a498),FUR,n=34,sub=3,tag='woolly belly')
    for s,key in ((-1,'L'),(1,'R')):
        x=s*.234
        k.bone('leg'+key,(x,.451,-.046))
        k.path([(x*.9,.623,.023,0),(x,.434,.014,.193,.204),(x,.274,.01,.173,.185),(x,.142,.042,.18,.19),(x,.051,.064,0)],
               ramp(c,dark,c,c),FUR,n=21,sub=3,tag='hind leg')
        toes(k,(x,.12,.104),.182,.12,.249,c,ivory,angle=(0,.14*s,0))
        k.bone('fore'+key,(s*.326,1.116,.052),'hips')
        k.path([(s*.246,1.254,-.018,0),(s*.372,1.075,.071,.153,.153),(s*.431,.952,.186,.168,.159),(s*.357,.873,.323,.147,.149),
                (s*.263,.841,.429,.119,.119),(s*.225,.821,.457,0)],
               ramp(dark,c,mid,c),FUR,n=22,sub=3,tag='foreleg')
        toes(k,(s*.274,.851,.399),.142,.142,.172,mid,ivory,angle=(.34,-.57*s,-.26*s))
        for j in range(5 if k.fine else 2):
            x=s*(.271+j*.029)
            k.tuft([(x,1.054,.247,0),(x+s*.015,.994,.347,.033,.021),(x+s*.024,.979,.385-.009*j,.027,.019),(x-s*.014,.947+.019*sin(j*2),.441-.019*j,0)],c,light)
    k.bone('tail',(0,.646,-.347),'hips')
    k.path([(-.021,.765,-.226,0),(-.08,.696,-.371,.033),(-.215,.556,-.442,.026),(-.289,.378,-.388,.04),(-.245,.263,-.352,0)],ramp(dark,c,dark),FUR,n=11)
    k.bone('head',(0,1.184,.041),'hips')
    with k.frame((0,1.479,.081)):
        k.oval((0,.004,0),(.394,.374,.325),ramp(0xb8756d,mid,c,mid),FUR,n=35,rows=26,
              carve=lambda x,y,z,u,v:(x*(1-.13*y),y,z-.095*exp(-((abs(x)-.4)**2*55+y*y*31))*max(0,z)),tag='domed brow')
        for s,key in ((-1,'L'),(1,'R')):
            k.bone('ear'+key,(s*.252,.059,.006),'head')
            roundear(k,s,(s*.409,.041,-.016),.222,mid,0xb96568,.32,.10)
            with k.frame((s*.407,.041,-.016),1,(0,-s*.32,0)):
                for j in range(7 if k.fine else 4):
                    a=s*(.11+j*.326)
                    x=sin(a);y=cos(a)
                    k.tuft([(x*.139,y*.133,.018,0),(x*.195,y*.203,.026,.048,.023),(x*.211,y*.217,.025,.029,.017),(x*.239,y*.228-.042,.019,0)],c,light)
            k.pick('head')
            # Fluffy temples and low cheek swirls.
            k.oval((s*.239,-.103,.15),(.184,.149,.148),ramp(dark,c,mid),FUR,n=20,tag='cheeks')
            for j in range(6 if k.fine else 3):
                x=.216+j*.033
                k.tuft([(s*x,-.032,.196,0),(s*(x+.015),-.071,.241,.044,.027),(s*(x+.056),-.123,.232,.032,.023),(s*(x+.079),-.18-.034*sin(j*3),.168,0)],c,light)
            eye(k,s,(s*.153,.041,.272),.048,.068,0x773e2b,.342,.014,lash=4,ink=0x63342c)
            brow(k,s,(s*.15,.145,.26),.073,0x905056,.38,.018,.011)
            # Two curved tusks, taper and enamel change continuously.
            k.path([(s*x,y,z,r,r*.94) for x,y,z,r in [(.127,-.111,.177,0),(.174,-.106,.26,.073),(.204,-.165,.326,.066),(.263,-.229,.357,.06),
                    (.352,-.229,.382,.049),(.408,-.162,.393,.037),(.413,-.098,.393,.022),(.394,-.062,.396,0)]],
                    ramp(0xb98667,0xffdea9,ivory,0xfff8d8),TILE,n=16,sub=3,tag='upturned tusk')
        # Fringe with fine play of light, asymmetric flower on the left.
        for j in range(11 if k.fine else 7):
            a=(j-5)*.055
            if not k.fine:a=(j-3)*.082
            dx=.085*sin(j*4.02)
            k.tuft([(a*.46,.285,-.051,0),(a*.63+.04*sin(j),.39-.11*abs(a),.134,.088,.054),(a*.97+.023,.29-.19*abs(a),.239-.17*abs(a),.068,.048),
                (a*1.18+.039*sin(j*4.02),.217-.24*abs(a),.27-.22*abs(a),.046,.032),
                (a*1.27+dx*.68,.158+.058*sin(j*2.26)-abs(a)*.22,.291-.263*abs(a),0)],0xcb8278,light,n=11)
        for j in range(-2,3):
            k.tuft([(.03*j,.295,-.06,0),(.06*j,.351,-.023,.054,.045),(.09*j+.068,.408-.009*j*j,.035,.044,.023),(.112*j+.115,.407-.018*j*j,.032,0)],c,light)
        flower(k,(.333,.188,.256),.103,6,0xf35175,(-.13,.43,.11))
        # Trunk is supported from the centre plane. The barrel tip curls forward.
        k.oval((0,-.061,.265),(.148,.157,.095),ramp(c,mid,c),FUR,n=22)
    k.bone('trunk',(0,1.432,.333),'head')
    k.path([(0,1.569,.305,0),(0,1.483,.367,.126,.099),(0,1.333,.444,.121,.097),
           (-.018,1.143,.53,.093,.084),(-.032,.972,.58,.077,.073),(-.061,.883,.624,.072,.069),(-.083,.898,.694,.067,.065),(-.076,.953,.708,.066,.067),(-.07,.989,.711,0)],
           ramp(0xf0afa1,mid,mid,c,mid),FUR,n=21,sub=3,tag='trunk')
    k.oval((-.072,.977,.712),(.056,.016,.054),0xc17d73,FUR,(.14,0,.042),n=15)
    for s in (-1,1):
        k.oval((-.071+s*.022,.991,.715),(.011,.005,.018),0x7d474a,INK,n=12)
    if k.fine:
        for i in range(6):
            y=1.417-.072*i
            z=.51+.033*i-.00087*i*i
            x=-.008*i
            k.path([(x-.052,y+.011,z-.024,0),(x-.021,y+.002,z-.003,.0034),(x+.023,y,z-.005,.0034),(x+.057,y+.016,z-.026,0)],0xc67971,FUR,n=6)

def sunny(k):
    p=0xfff3dd;cream=0xfff7e8;warm=0xe7c097
    orange=0xfb8824;yellow=0xffca36
    k.bone('hips',(0,.215,.003))
    k.oval((0,.309,-.045),(.179,.197,.203),ramp(warm,p,cream),FUR,(-.23,0,0),n=27,
           carve=lambda x,y,z,u,v:(x*(1-.21*y),y,z*(1-.13*y)),tag='down')
    for j in range(5):
        k.tuft([((j-2)*.026,.28,-.168,0),((j-2)*.03,.315,-.23,.04,.03),((j-2)*.032,.366,-.27,.035,.021),((j-2)*.041,.413+.02*sin(j),-.344+.013*j,0)],warm,cream,axis=(0,1,0))
    for s,key in ((-1,'L'),(1,'R')):
        k.bone('leg'+key,(s*.077,.198,.006))
        x=s*.085
        k.path([(x,.24,0,0),(x,.181,-.008,.029),(x*1.17,.097,.009,.025),(x*1.21,.047,.022,.031),(x*1.34,.023,.037,0)],ramp(0xba491e,orange,0xffa326),SATIN,n=12,tag='duck leg')
        # One connected webbed fan with two notches and a separate rounded edge on each toe.
        with k.frame((x*1.23,.028,.042),1,(0,s*.162,0)):
            def foot(x,y,z,u,v):
                return x*(.93+.39*z),y,z-.37*exp(-145*(abs(x)-.441)**2)*max(z,0)
            k.oval((0,0,.024),(.072,.028,.109),ramp(0xd9671c,orange,0xffb036),SATIN,carve=foot,n=34,rows=10,tag='webbing')
            for j in [-1,0,1]:
                k.path([(0,.031,.003,0),(j*.032,.022,.061,.011,.007),(j*.058,.017,.099-.017*abs(j),.009,.006),(j*.063,.01,.124-.024*abs(j),0)],0xffaa32,SATIN,n=7,axis=(0,1,0))
        k.bone('wing'+key,(s*.145,.406,0),'hips')
        k.path([(s*.081,.408,.004,0),(s*.157,.409,.012,.065,.075),(s*.24,.407,.004,.066,.064),(s*.323,.43,-.026,.043,.05),(s*.36,.431,-.044,0)],ramp(0xccab84,p,cream),FUR,n=16,sub=3,tag='wing arm')
        for j in range(7):
            x=.211+j*.029
            k.tuft([(s*(x-.074),.438-.009*sin(j),.006,0),(s*x,.396+.004*j,.026,.038,.035),
                    (s*(x+.038),.349+.009*j,.024,.033,.019),(s*(x+.048+j*.003),.295+.017*j+.00034*j*j,.022,0)],mix(warm,p,.21*j),cream,n=10)
        for j in range(4):
            x=.203+.033*j
            k.tuft([(s*(x-.03),.459,.014,0),(s*x,.411,.049,.031,.022),(s*(x+.026),.362+.013*j,.061,0)],mix(warm,p,.34),cream,n=9)
    # A bias-cut, checked kerchief. Two short ends extend behind.
    k.pick('hips')
    k.ring((0,.459,.017),(.166,.159),.034,0x6c9131,CHECK,(-.067,0,0),n=29,verts=10,tag='gingham')
    k.path([(-.019,.289,.154,0),(-.012,.343,.177,.058,.013),(0,.408,.176,.117,.028),(.003,.459,.143,.128,.024),(0,.49,.076,0)],0x638731,CHECK,n=20,sub=3,tag='folded kerchief')
    for s in (-1,1):
        k.tuft([(0,.455,-.137,0),(s*.045,.452,-.18,.04,.031),(s*.094,.478,-.231,.035,.029),(s*.143,.512,-.268,0)],0x537535,0x91aa3f,CHECK,n=11)
    k.bone('head',(0,.465,.016),'hips')
    with k.frame((0,.615,.047)):
        k.oval((0,0,0),(.221,.209,.21),ramp(0xefcea7,cream,cream,p),FUR,n=29,rows=20,
               carve=lambda x,y,z,u,v:(x*(1-.089*y),y,z+.041*max(z,0)*exp(-((y+.31)*5)**2)),tag='duckling')
        for s in (-1,1):
            eye(k,s,(s*.097,.001,.182),.026,.036,0x7a411d,yaw=.44,white=0x99512a,ink=0x4b2b20,pupil=.794)
            k.oval((s*.143,-.041,.149),(.042,.018,.007),ramp(0xf6cfaa,0xf8b894,0xffe8c0),FUR,(0,s*.749,0),n=14,tag='blush')
            for j in range(4):
                x=.11+.021*j
                k.tuft([(s*x,-.103,.036,0),(s*(x+.017),-.126,.09,.027,.018),(s*(x+.029),-.145+.014*j,.082,0)],0xf7d8ae,cream,n=7)
        k.oval((0,-.087,.225),(.085,.046,.061),0x763126,SATIN,(.225,0,0),n=18,tag='open grin')
        k.oval((0,-.097,.255),(.061,.022,.047),0xff9081,SATIN,(.225,0,0),n=14)
        k.oval((0,-.126,.248),(.073,.022,.069),ramp(0xe66114,orange,0xff9525),SATIN,(.086,0,0),n=20,
               carve=lambda x,y,z,u,v:(x,y+1.76*x*x,z),tag='lower bill')
        k.oval((0,-.044,.231),(.106,.033,.107),ramp(0xdf620c,orange,0xffb939),SATIN,(.14,0,0),n=25,rows=17,
               carve=lambda x,y,z,u,v:(x*(1+.13*z),y*(1-.4*max(0,z))+.50*x*x-.32*max(0,z),z),tag='upper bill')
        for s in (-1,1):
            k.oval((s*.026,-.020,.258),(.007,.004,.009),0xae4f13,INK,(.28,0,0),n=8)
            k.path([(s*.151,.133,.101,0),(s*.202,.053,.068,.006),(s*.19,-.088,.088,.006),(s*.09,-.181,.10,.005),(0,-.218,.132,0)],0xae6d25,STRAW,n=7)
        # Woven domed straw, undulating cloth brim and a separate saffron grosgrain band.
        with k.frame((.017,.122,-.026),1,(-.129,.065,-.108)):
            def brim(x,y,z,u,t): return x,y-.081*sin(t*pi)+.038*cos(2*tau*u-.32)*sin(t*pi)**1.6+.018*x+.043*z,z
            k.profile([(.014,0,0),(.01,.206,.21),(.015,.303,.29),(.027,.348,.331),(.04,.337,.329),(.055,.278,.269),(.056,.203,.201),(.055,0,0)],
                 ramp(0xd88e22,0xf8ae24,0xffdc4f,0xf7b531),STRAW,44,3,brim,tag='waved brim')
            k.profile([(-.03,0,0),(-.029,.18,.18),(.054,.197,.196),(.129,.16,.159),(.172,.102,.101),(.189,0,0)],
                 ramp(0xe08b1f,yellow,0xffde59),STRAW,31,3,tag='woven crown')
            k.profile([(.003,0,0),(.005,.2,.201),(.053,.198,.198),(.054,0,0)],0xe9981b,SILK,30,2,tag='hatband')
            if k.fine:
                for j in range(5):
                    y=.068+.019*j
                    r=.199*sqrt(1-((y-.019)/.171)**2)
                    k.ring((0,y,0),r,.0024,0xffdf63,STRAW,n=32,verts=5)
