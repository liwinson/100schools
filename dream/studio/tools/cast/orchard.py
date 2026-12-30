"""Portraits from the garden, the sideline and the reed shore."""
from atelier import *
from embroidery import *
from companions import cat_ear,canine_nose,whiskers
from feathers import plume,shawl
from scholars import fluff

def shut_eye(k,s,p,w,c=INKBROWN,up=1,depth=.03):
    with k.frame(p,w,(0,s*.336,0)):
        k.path([(s*x,y*up,z,r,r*.75) for x,y,z,r in [
            (-1.,-.081,-.052,0),(-.61,.254,.046,.131),(.01,.358,.088,.149),(.711,.243,.036,.109),(1.19,.017,-.134,0)]],c,INK,n=9,sub=3,tag='closed lid')

def lick(k,p,size,wink=False,fang=True):
    with k.frame(p,size):
        k.oval((0,0,.001),(.15,.117,.045),ramp(0x732031,0x401d23,0x331b21),INK,(.358,0,0),n=21,
               carve=lambda x,y,z,u,v:(x*(1+.41*y),y+.18*(x*x),z-.43*x*x),tag='laugh')
        k.oval((.008,-.069,.034),(.083,.052,.021),ramp(0xf35f71,0xfd8991),SATIN,(.48,.031,.1),n=18,tag='tongue')
        k.line([(.004,-.026,.06),(.008,-.042,.06),(.009,-.057,.059)],.0021,0xc84761,SATIN,5)
        if fang:
            for s in (-1,1):
                k.path([(s*.087,.13,.047,0),(s*.089,.083,.063,.023,.018),(s*.084,.041,.061,.017,.014),(s*.068,.015,.061,0)],ramp(0xd89c62,PARCH,0xfff8da),TILE,n=11,tag='fang')
                k.path([(s*.081,-.093,.019,0),(s*.095,-.062,.021,.012,.011),(s*.089,-.033,.021,0)],PARCH,TILE,n=10)

def heap_dog(k):
    light=0xffedc5;gold=0xdaa468;deep=0x432328;russet=0x975627;bistre=0x6b3c24
    k.bone('hips',(0,.239,-.082))
    k.oval((0,.536,0),(.276,.354,.239),ramp(deep,russet,bistre),FUR,(-.015,0,0),n=28,tag='saddle')
    k.oval((0,.51,.131),(.224,.29,.141),ramp(gold,light,light),FUR,n=23)
    for s,side in [(-1,'L'),(1,'R')]:
        k.bone('leg'+side,(s*.14,.285,-.021))
        x=s*.148
        k.path([(x,.428,-.054,0),(x,.303,.0,.116),(x*.93,.154,.007,.102),(x,.079,.047,.082),(x,.069,.086,0)],ramp(deep,bistre,gold,light),FUR,n=18,sub=3)
        toes(k,(x,.096,.076),.122,.095,.165,gold,light,angle=(0,.211*s,0))
        k.bone('fore'+side,(s*.226,.743,-.049),'hips')
        # One mended mechanical cuff. Lacquer, cog, stitch points and worn stops.
        with k.frame((s*.28,.531,.106),1.,(-.378,0,.131*s)):
            k.oval((0,.054,-.038),(.118,.214,.137),ramp(deep,russet,gold),FUR,n=19)
            if s<0:
                belt(k,-.075,.111,.126,.057,0x533037,0xc58140)
                pin(k,(s*.04,-.072,.112),.034,BRASS,'bolt')
                for j in range(3):
                    k.line([(-.113,-.108+j*.033,-.07),(-.124,-.103+j*.033,.024),(-.08,-.108+j*.033,.108)],.0043,0xfae4b7,STRAW,6)
            for j in range(6 if k.fine else 3):
                a=(j+.3)/6
                plume(k,(s*.039,.189,.029),(s*(.125+.057*sin(pi*a)),.083-.161*a,-.148+a*.231),.052,russet,
                      light if j%3==1 else gold,(s,.2,.25),(.037*s,.015,.021))
            toes(k,(s*.01,-.169,.033),.105,.119,.119,light,gold,angle=(.45,0,.035))
        k.pick('hips')
        for j in range(7 if k.fine else 4):
            x=.024*j; t=j/6
            plume(k,(s*x,.702,.162),(s*(.024+x*1.49),.401+.115*t,.287-.139*t),.049,gold,light,(0,.16,1),(.039*s,.051,.069))
    k.bone('tail',(.059,.316,-.209),'hips')
    k.path([(.03,.31,-.127,0),(.151,.305,-.253,.081),(.262,.443,-.345,.092),(.431,.56,-.39,.112),
            (.53,.631,-.421,.09),(.538,.76,-.36,0)],ramp(deep,bistre,russet,light,light),FUR,n=15,sub=4,tag='plume of tail')
    for j in range(5):
        x=.29+.051*j
        k.tuft([(x,.371+.032*j,-.368,0),(x+.127,.52+.027*j,-.364,.066,.04),
                (x+.16,.609+.027*j,-.368,.071,.039),(x+.135,.701+.014*j,-.35,0)],russet if j<2 else gold,light,n=9)
    k.pick('hips')
    k.oval((0,.737,.02),(.235,.189,.19),ramp(bistre,light),FUR,n=17)
    with k.frame((0,.763,.018),1,(-.036,0,-.094)):
        belt(k,0,.263,.24,.061,0x7f3d25,0xb97937)
        for i in range(-4,5):
            a=i*.283
            x,z=.274*sin(a),.247*cos(a)
            if i not in [-1,0,1]:
                k.oval((x,.013,z),(.008,.008,.008),0xffcb71,GOLD,n=9)
        block(k,(-.072,-.008,.237),(.061,.049,.023),BRASS,GOLD,(0,-.22,0),bevel=.361)
        block(k,(-.072,-.008,.252),(.045,.036,.023),0x733317,WOOD,(0,-.22,0),bevel=.372)
        for i in range(5):
            with k.frame((.082+.022*i,.012,.248-.014*i),1,(0,.286,0)):
                k.line([(-.012,-.037,.006),(.003,.024,.014)],.0035,0xffe6b7,SILK,n=6)
    k.bone('work',(-.019,.736,.291),'hips')
    key_wheel(k,(.027,.694,.276),.076)
    k.bone('head',(0,.871,.027),'hips')
    with k.frame((0,1.112,.055),1.029,(-.138,-.036,-.155)):
        def colour(u,v,p):
            x,y,z=p
            return mix(mix(light,bistre,smooth((abs(x)-.031+.083*cos(12*y))*34)),deep,smooth((.103-z)*17))
        k.oval((0,.002,-.033),(.286,.269,.252),colour,FUR,n=31,rows=23,tag='pied forehead')
        k.oval((0,-.128,.049),(.198,.166,.202),ramp(gold,light),FUR,n=20)
        lick(k,(0,-.112,.221),.974)
        for s,key in [(-1,'L'),(1,'R')]:
            k.bone('ear'+key,(s*.182,.19,-.085),'head')
            if s<0:
                cat_ear(k,s,(s*.199,.279,-.095),.168,bistre,light,.113,.383,0x9e5a48)
                k.tuft([(-.29,.282,-.07,0),(-.346,.385,-.09,.061,.043),(-.365,.527,-.115,.03,.016),(-.38,.588,-.14,0)],deep,0x683a27)
            else:
                k.path([(.131,.094,-.101,0),(.187,.264,-.098,.103,.055),(.265,.36,-.056,.094,.061),
                  (.356,.317,.017,.093,.064),(.401,.173,.057,.106,.063),(.456,.084,.082,.083,.043),(.472,.044,.081,0)],
                   ramp(bistre,gold,bistre,deep,0x6c3a23,deep),FUR,n=18,sub=4,tag='flop')
                for j in range(4):
                    k.tuft([(.318+.015*j,.254,.021,0),(.342+.037*j,.181,.073,.041,.034),
                        (.409+.033*j,.084,.094,.032,.027),(.459+.024*j,.041+.017*sin(j*4),.079,0)],deep,bistre,n=9)
            k.pick('head')
            if s<0:
                for j in range(4):
                    plume(k,(-.118,.188,-.064),(-.124-.026*j,.433-.021*j,-.087),.044,gold,light,(0,0,1),(-.029,.014,.054))
            k.oval((s*.119,.045,.138),(.12,.108,.079),light,FUR,(0,s*.512,-.14*s),n=18)
            shut_eye(k,s,(s*.126,.049,.215),.076)
            brow(k,s,(s*.099,.147,.168),.091,0x63301d,.376,.042,.013)
            k.oval((s*.073,-.014,.206),(.113,.074,.078),ramp(gold,light),FUR,(0,.195*s,.178*s),n=18,tag='smiling cheek')
            for j in range(9 if k.fine else 6):
                f=j/(8 if k.fine else 5)
                a=(s*(.133+.061*f),.167-.288*f,.053)
                b=(s*(.211+.186*sin(f*2.89)+.029*sin(25*f)),.131-.441*f+.065*sin(25*f),-.071-.039*cos(6*f))
                plume(k,a,b,.071,bistre if j in(1,3,7) else gold,deep if j in (1,3,7) else light,
                    (s*.31,.091,1),(.061*s,.032-.026*f,.063),True)
            for j in range(5 if k.fine else 3):
                x=.037+.028*j
                k.tuft([(s*x,.103,.119,0),(s*x,.201,.162,.046,.033),
                   (s*(x+.028),.275-.01*j,.064,.041,.029),(s*(x+.079),.318-.019*j,.01,0)],bistre if j%2 else gold,light,n=9)
            for j in range(5):
                plume(k,(.178*s,.126-.048*j,.014),((.383+.042*cos(j*2.16))*s,.13-.092*j,-.112),.049,
                     bistre if j%2 else gold,deep if j%2 else light,(s*.236,0,1),(.039*s,.066,.01))
            if k.fine:
                for i in range(3):
                    k.oval((s*(.117+.012*i),.001-.012*i,.284-.011*i),(.003,.003,.003),bistre,FUR,n=8)
        canine_nose(k,(0,.024,.291),.081)
        for j in range(6):
            a=j*.035-.08
            k.tuft([(a,.153,.087,0),(a-.042,.263,.078,.061,.041),
                    (a+.009,.33,.033,.046,.036),(a+.043,.399-.011*j,-.097,0)],
                  deep if j%3==0 else bistre,light if j%3==2 else gold,n=9)

def harbor_face(k,selkie):
    pearl=0xe6eafa if selkie else 0xfff6ea
    cloud=0xc0c9df if selkie else 0xebe3d9
    slate=0x737fa7 if selkie else 0x45648e
    lining=0x5a4b7b if selkie else 0x9f3254
    deep=0x292943 if selkie else 0x58182e
    def mask(u,v,p):
        x,y,z=p
        b=.131+.045*cos(3*u*tau)+.047*cos(5*u*tau)
        if selkie:return mix(slate,cloud,smooth((z-.006-y*.085)*3.51))
        return mix(pearl,lining,smooth((y+.118*abs(x)-.117+.015*sin(10*u*tau))*46.))
    k.oval((0,0,-.018),(.267,.238,.236),mask,FUR,n=33,rows=22,
           carve=lambda x,y,z,u,v:(x*(1-.08*y),y,z-.065*exp(-55*(abs(x)-.4)**2-y*y*26)*max(0,z)),tag='brow ridge')
    k.oval((0,-.127,.067),(.202,.129,.17),ramp(slate,cloud,pearl),FUR,n=24)
    for s in [-1,1]:
        k.oval((s*.157,-.061,.119),(.113,.096,.078),ramp(cloud,pearl,cloud),FUR,(0,.477*s,.017),n=16)
        k.oval((s*.074,-.059,.199),(.111,.081,.065),ramp(cloud,pearl,pearl),FUR,(0,.216*s,.037*s),n=18)
        for i in range(3):
            x=.096+.021*i
            k.oval((s*x,-.043-(i%2)*.02,.264-.013*i),(.0045,.0042,.0022),slate,FUR,(0,.23*s,0),n=8)
        whiskers(k,s,(s*.117,-.072,.244),.171 if selkie else .247,0xffecd4,5)
        if not selkie:
            k.oval((s*.126,.043,.141),(.094,.081,.057),ramp(pearl,lining,deep),FUR,(0,.419*s,.12*s),n=20)
            eye(k,s,(s*.123,.03,.181),.057,.059,0x9f3049,.583,.162,lash=3,ink=0x57172c)
            brow(k,s,(s*.136,.123,.139),.056,deep,.517,.027,.012)
            for i in range(4):
                x=.021+.028*i
                plume(k,(s*x,-.138,.121),(s*x*1.35,-.283+.007*i,.096),.041,cloud,pearl,(0,-.3,1),(.007*s,0,.049))
        else:
            k.path([(s*x,y,z,r)for x,y,z,r in [(.046,.045,.22,0),(.092,.014,.219,.006),(.141,.005,.189,.009),(.189,.026,.145,.008),(.223,.058,.096,0)]],
                   deep,INK,8,sub=3,tag='weighted eyelid')
            for i in range(3):
                x=.161+i*.01
                k.path([(s*x,.01+.007*i,.174-.01*i,0),(s*(x+.012),.015+.009*i,.174-.009*i,.0039),
                   (s*(x+.028),.042+.008*i,.158-.01*i,0)],deep,INK,6)
            brow(k,s,(s*.109,.096,.159),.074,deep,.492,.033,.007)
            if s==1:
                k.path([(.143,.01,.194,0),(.145,-.024,.209,.006),(.16,-.066,.208,.008),(.165,-.092,.201,.013),(.159,-.105,.194,0)],
                     ramp(0xd4ecf5,0x7ec6da,0x90aed3),TILE,12,sub=3,tag='single tear')
                k.oval((.159,-.089,.213),(.0039,.0058,.003),0xfff8ef,LIGHT,n=8)
        k.line([(0,-.077,.255),(.019*s,-.089,.251),(.047*s,-.103,.249),(.064*s,-.109,.24)],.0033,deep,INK,6)
    canine_nose(k,(0,-.032,.264),.052 if selkie else .049,False)
    k.line([(0,-.055,.26),(0,-.089,.259)],.0035,deep,INK,n=7)
    if selkie:
        # Heavy salt-wet waves pulled off the brow and caught under the ribbon.
        k.oval((0,.094,-.104),(.287,.244,.224),ramp(0x181729,0x333958,0x555979),FUR,n=24)
        for s in [-1,1]:
            for j in range(7 if k.fine else 4):
                t=j/(6 if k.fine else 3)
                path=[(s*.029,.281,-.111,0),(s*(.11+.072*t),.26-.039*t,.126-.276*t,.088,.056),
                    (s*(.254+.026*t),.156,.131-.27*t,.071,.049), (s*(.258+.055*sin(j*2.2)),.023,.131-.271*t,.047,.036),
                    (s*(.241+.09*t),-.101-.081*sin(j*2),.061-.312*t,.043,.031),
                    (s*(.187+.207*t),-.194-.108*t,-.059-.31*t,0)]
                k.path(path,ramp(0x424968,0x343859,0x4c567f,0x212342),FUR,n=11,sub=4,flute=.105,tag='wet braid')
        for j in range(5):
            x=-.172+.079*j
            k.tuft([(x+.176,.246,-.092,0),(x+.042,.266,.077,.081,.057),
                    (x-.076,.136,.17-.041*abs(x),.043,.026),(x-.107,.062,.189-.349*abs(x),.032,.022),
                    (x-.086,-.055+abs(x)*.716,.178-.291*abs(x),0)],0x2d3452,0x656b90,n=12)
        with k.frame((.281,.047,.011),1,(-.13,.53,-.238)):
            for i in [-1,1]:
                k.tuft([(0,.056,0,0),(.028*i,.023,.018,.043,.026),(.073*i,.088,.028,.067,.026),(.098*i,.145,.041,0)],0x693673,0xdb95c2,SILK,11)
                k.tuft([(0,.045,.021,0),(.036*i,-.058,.023,.031,.018),(.039*i,-.182,.056,.037,.019),(.066*i,-.281+.071*i,.034,0)],0x5c326d,0xb46baf,SILK,10)
            pin(k,(0,.04,.054),.033,0xe3a8a5,'jade')
    else:
        # Seven lobed gills, deliberately alternating cobalt, mulberry and porcelain.
        for i in range(-3,4):
            a=i*.638
            with k.frame((.156*sin(a),.188*cos(a),-.078),1,(.031,.106*i,-a)):
                def fin(u,t,p):
                    f=sin(tau*u)
                    return mix(mix(0x8b2949 if i%2 else 0x325590,pearl,smooth((t+f*.12-.45)*18)),
                         0x41669b if i%2 else 0x872745,smooth((t-.64-.152*abs(f))*26))
                def shape(u,v):
                    a=tau*u
                    t=sin(pi*v)**.529
                    x=.104*t*sin(a)*(.87+.37*sin(v*6-2.15))
                    return x,.307*v-.049*abs(sin(a))*t,.054*cos(a)*t+.042*sin(4.45*v)
                k.lathe(shape,fin,17,15,FUR,tag='wave fan')
                k.oval((0,.281,.006),(.013,.017,.013),0xffecd8,LIGHT,n=9)
                for s in [-1,1]:
                    k.tuft([(.022*s,.034,.012,0),(.055*s,.089,.064,.022,.016),
                            (.115*s,.15,.033,.019,.012),(.139*s,.114,.017,0)],lining,pearl,n=7)
def serein(k):
    robe(k,0x293351,0x495579,0xafb2cf,.887,2,hem=.087,waist=False,prop='chart',skin=0x9da8cd)
    k.oval((0,.966,0),(.138,.144,.135),0xa9b4cc,FUR,n=19)
    k.bone('work',(0,.656,.264),'hips')
    with k.frame((.002,.669,.365),1,(-.226,.013,-.046)):
        block(k,(0,0,0),(.173,.094,.014),0xf2dbbc,STRAW,bevel=.24)
        k.line([(-.137,.072,.015),(-.084,.041,.017),(0,-.019,.016),(.084,.039,.017),(.137,.072,.015)],.0027,0xa46842,STRAW)
        k.oval((0,-.009,.016),(.024,.023,.005),0xa62d2b,TILE,n=15)
    k.pick('hips')
    with k.frame((-.208,.791,.166),1,(0,-.628,.34)):
        k.path([(0,-.048,0,0),(0,-.012,0,.037),(.007,.066,0,.034),(0,.129,0,0)],ramp(0x5c5279,0xcf98ea,0xfaede0),GOLD,6)
        block(k,(0,-.006,.032),(.069,.041,.018),0x384861,SILK)
        k.line([(-.063,.027,.048),(.059,.027,.048)],.004,0x8a8bad,SILK)
    k.bone('head',(0,.924,.033),'hips')
    with k.frame((0,1.212,.071),.953,(.059,-.119,.042)):harbor_face(k,True)
def uncounted(k):
    with k.frame((0,0,0),.903):
        robe(k,0x802439,0x9a3151,0xc38a72,.88,5,hem=.12,waist=False,skin=0xe6e3d9)
        k.oval((0,.994,0),(.158,.159,.155),0xefe3da,FUR,n=20)
        k.bone('tail',(-.06,.296,-.176),'hips')
        k.path([(0,.494,-.187,0),(.112,.309,-.302,.102),(.275,.153,-.385,.081),
                (.44,.119,-.343,.047),(.559,.187,-.277,0)],ramp(0x72344d,0xc5c1bc,0xf6ebd5),FUR,n=15,sub=3)
        k.pick('hips')
        with k.frame((.16,.813,.201),1,(0,.172,-.213)):
            k.line([(-.043,.012,0),(0,.121,-.04),(.049,.028,0)],.009,0xddd1ca,SILK)
            block(k,(0,0,.022),(.064,.067,.022),0xf5e7d2,TILE,bevel=.39)
            for y in [-.019,.011]:
                k.line([(-.042,y+.011,.044),(-.011,y-.003,.046),(.023,y+.014,.047),(.048,y,.043)],.009,0x5281bd,TILE,n=7)
        k.bone('head',(0,.927,.019),'hips')
        with k.frame((0,1.233,.041),1.011,(-.11,.031,-.044)):harbor_face(k,False)

def barometz(k):
    light=0xf9e9c8;gold=0xe4c287;earth=0x70482f;nut=0x68412e
    seagreen=0x747944;lime=0xa6b05f
    # Ground the botanical lamb in a root with exported rootlets. The front hoof
    # casts a shadow across the fruit inspection cloth.
    with k.frame((0,0,0),1.025):
        robe(k,0x583224,0x966546,0xcda65f,1.056,1,hem=.217,waist=False,arm=False,footcolor=False)
        k.pick('root')
        k.profile([(.009,0,0),(.035,.223,.186),(.086,.188,.165),(.232,.118,.121),(.402,.107,.096),(.41,0,0)],
                  ramp(0x663820,0x937148,0x8e8b47),WOOD,17,4,tag='root crown')
        for i in range(11):
            a=tau*i/11
            with k.frame((0,0,0),1,(0,a,0)):
                d=.317+.029*sin(3*a)
                k.path([(0,.361,.048,0),(.063,.23,.096,.051),(.114,.124,.12,.032),(.111,.051,.175,.032),
                     (.076,.027,.25,.025),(.051,.015,d,.013),(-.027,.006,d+.06,0)],ramp(seagreen,nut,0xab7c46,0x623626),WOOD,9,3,flute=.088,tag='runner')
                if i%2==0:
                    leaf(k,(.043,.023,d),(.165,.067,d+.041),.048,seagreen,0xc49d56,axis=(0,1,0))
        k.pick('hips')
        k.oval((0,.959,.012),(.21,.185,.176),0xe2cd91,FUR,n=18)
        for i in range(13 if k.fine else 7):
            a=(i-6)*.269 if k.fine else (i-3)*.51
            with k.frame((.147*sin(a),.979,.153*cos(a)),1,(0,a,.0)):
                leaf(k,(0,.055,-.057),(.021*cos(i*3),-.142+.021*sin(i*2),.097),.063,[seagreen,lime,0x839347][i%3],0xd6cc6d)
        for s in [-1,1]:
            k.bone('fore'+('R' if s>0 else 'L'),(s*.216,.822,0),'hips')
            raised=s==1
            k.path([(s*.113,.949,-.029,0),(s*.281,.814,-.008,.117),(s*.326,.652,.091,.147),
              (s*.279,.567,.203,.128),(s*.219,.652 if raised else .556,.33,.087),(s*.205,.723 if raised else .541,.37,0)],
              ramp(nut,0x8c5b33,nut,seagreen,light),SILK,n=16,sub=3,flute=.06)
            if raised:
                k.path([(.242,.571,.274,0),(.212,.631,.332,.079),(.201,.791,.319,.067),(.179,.944,.236,.056),
                        (.175,.984,.216,0)],ramp(gold,light,0x7e5637),FUR,n=16,sub=3)
                for i in [-1,1]:
                    k.oval((.175+i*.02,.94,.213),(.032,.048,.054),nut,TILE,(.471,.1,.03),n=11)
            else:
                toes(k,(-.218,.555,.313),.089,.071,.075,light,nut,2,angle=(-.31,-.12,0))
            for i in range(6):
                x=.267+.066*sin(i*2)
                leaf(k,(x*s,.783,.071),((x+.082)*s,.555+.064*cos(i*1.32),.148+.086*sin(i*1.53)),.046,seagreen if i%2 else lime)
        k.bone('work',(-.052,.604,.31),'hips')
        with k.frame((-.097,.614,.328),1,(-.551,.18,.118)):
            block(k,(0,0,0),(.181,.123,.019),0xc6a16c,STRAW,bevel=.24)
            for i in range(7):
                x=.095*sin(i*2.827);y=.051*cos(1.34*i)
                k.oval((x,y,.027),(.026,.016,.013),stain(nut,1+.04*i),WOOD,(.176,0,i*.789),n=11)
                if i==2:
                    k.line([(x,y,.028),(x+.011,y+.019,.049),(x+.018,y+.083,.079)],.005,0x517331,SILK,7)
                    leaf(k,(x+.011,y+.069,.052),(x+.086,y+.112,.067),.025,lime)
        k.pick('hips')
        k.line([(-.307,.872,.106),(-.259,.758,.191),(-.201,.616,.258),(-.116,.557,.274)],.023,0xb18747,STRAW,10,4)
        pin(k,(-.22,.806,.223),.067,0xcd9143,'jade')
        k.bone('head',(0,.979,.011),'hips')
        with k.frame((0,1.248,.045),1.,(-.035,.076,-.087)):
            k.oval((0,0,0),(.273,.254,.242),ramp(gold,light,gold),FUR,n=25,tag='lamb')
            k.oval((0,-.076,.165),(.194,.156,.137),ramp(0xd9ac6a,light,light),FUR,n=22)
            for s in [-1,1]:
                # Radial tiers of leaves in place of fleece. Stalks point out from the head.
                for j in range(13 if k.fine else 8):
                    a=-.3+j*.394
                    x=.207*s*cos(a);y=.207*sin(a)
                    leaf(k,(x*.63,y*.68,-.052),(1.62*x,1.55*y,-.119-.048*cos(j*1.66)),
                         .086,lime if j%3 else seagreen,0xe1d288)
                for j in range(5):
                    leaf(k,(s*.188,.087-.017*j,.038),(s*(.243+.071*sin(j*3.9)),-.199-.023*j,.116-.046*j),
                          .06,[seagreen,0x859050,lime][j%3],0xc2bd77)
                with k.frame((s*.253,.021,.017),1.,(-.212,-s*.244,-s*1.993)):
                    k.oval((0,.096,.003),(.093,.167,.041),ramp(gold,light),FUR,n=20,carve=lambda x,y,z,u,v:(x*(1-.23*y),y,z+.531*x*x))
                    k.oval((0,.098,.036),(.071,.147,.012),ramp(0xb47652,0xefbea0),SATIN,n=15)
                eye(k,s,(s*.132,.038,.188),.045,.043,0xb27636,.557,.063,lash=2,ink=0x523824)
                brow(k,s,(s*.114,.11,.181),.039,0xab6a32,.49,.021,.01)
                # Tapered, grooved spiral horn.
                with k.frame((.259*s,.152,-.041),1,(.08,.478*s,0)):
                    def horn(i):
                        t=i/16
                        a=-1.83+t*5.983
                        r=.149-.112*t
                        return r*s*sin(a),r*cos(a),.109*t,.063*(1-t)**.56
                    k.path([horn(i) for i in range(17)],ramp(0x372028,0x73472c,0x924e26,0x512c21),WOOD,n=11,sub=2.5,flute=.064,tag='ram horn')
                    if k.fine:
                        for j in range(2,15):
                            x,y,z,r=horn(j)
                            k.ring((x,y,z),r,.0031,0xab7449,WOOD,(0,0,s*(1.83-j/16*5.983)+pi/2),n=12,verts=5)
                    sprig(k,(.014*s,.111,.039),.425,-s*.58)
                k.oval((s*.046,-.101,.248),(.083,.071,.069),ramp(gold,light),FUR,n=19)
                k.line([(0,-.133,.287),(s*.024,-.157,.286),(s*.069,-.151,.29)],.0037,0x673721,INK,7)
            k.oval((0,-.074,.309),(.046,.026,.021),0x74422b,TILE,n=16,carve=lambda x,y,z,u,v:(x*(1+.45*y),y,z))
            k.line([(0,-.089,.319),(0,-.14,.304)],.0046,0x65331c,INK,6)
            for j in range(-3,4):
                f=j*.061
                leaf(k,(f*.43,.233,.03),(f*1.29,.11+.038*sin(j*2.36),.236-.031*abs(j)),.062,
                     lime if j%2 else seagreen,0xf4d891)
            for j in range(-4,5):
                f=j*.048
                leaf(k,(f*.31,.194,-.042),(f*1.31,.334+.066*cos(j*3.94),.147-.018*abs(j)),.077,
                     lime if j%3 else 0x809936,0xcbd790)

def spanner(k,p,size,spin,metal=0xbfc5c3):
    with k.frame(p,size,(-.15,.119,spin)):
        k.path([(0,-.216,0,0),(0,-.136,0,.029,.012),(0,.094,0,.024,.015),(0,.166,0,.034,.015),(0,.201,0,0)],
               ramp(0x695664,metal,metal),GOLD,n=12,sub=2.8)
        k.ring((0,-.171,.001),.041,.014,metal,GOLD,(pi/2,0,0),n=13,verts=7)
        k.line([(-.021,.169,0),(0,.157,0),(.03,.166,0)],.019,metal,GOLD,n=9)
        for s in [-1,1]:
            k.path([(0,.122,0,0),(s*.05,.163,0,.03,.022),(s*.067,.206,0,.026,.019),
               (s*.057,.237,0,.019,.016),(s*.047,.247,0,0)],metal,GOLD,n=11,sub=2,tag='spanner jaw')
def loose_screw(k):
    red=0xb72619;blue=0x184456;trim=0xb2d5d7;pearl=0xffe9d4;dark=0x37223a
    with k.frame((0,0,0),.896):
        robe(k,blue,0x547687,0xd5b784,.938,4,hem=.221,prop='brush',skin=pearl)
        k.bone('work',(.184,.691,.36),'hips')
        spanner(k,(.191,.761,.36),1.07,-.354)
        pin(k,(-.162,.667,.368),.044,0xecad6e,'bolt')
        k.pick('hips')
        shawl(k,red,0xf34320,False,.009)
        k.oval((0,1.001,0),(.137,.156,.144),blue,FUR,n=16)
        k.bone('head',(0,.936,-.011),'hips')
        with k.frame((0,1.236,.067),1,(-.073,.029,.055)):
            k.oval((0,0,0),(.249,.234,.234),ramp(0x123244,0x1b586d,0x193648),FUR,n=26)
            k.oval((0,-.089,.106),(.247,.166,.151),ramp(0xe7cfb3,pearl,pearl),FUR,n=24)
            for s,side in [(-1,'L'),(1,'R')]:
                k.bone('ear'+side,(s*.211,.046,-.043),'head')
                with k.frame((s*.219,.087,-.027),1.,(.039,-.293*s,-s*.946)):
                    def outline(u,v):
                        a=tau*u
                        x,y,z=knots([(0,0,-.067),(.152,.155,-.052),(.137,.223,-.031),
                          (.067,.323,-.021),(.016,.406,-.013),(.057,.302,.028),(.098,.256,.041),(.122,.173,.02),(.038,.072,-.037),(0,0,.01)],v)
                        tear=.43 if s>0 else .29
                        r=1-tear*exp(-.5*((sin(a)+s*.88)/.08)**2)*exp(-.5*((v-.59)/.209)**2)
                        edge=.083*exp(-((v-.335)/.102)**2-((sin(a)-s*.59)/.167)**2)
                        return sin(a)*x*r,y-(edge if s>0 else .32*edge),(.046*cos(a)+z)*sin(v*pi)**.25
                    k.lathe(outline,lambda u,v,p:mix(blue,0xecab9d,smooth((v-.51)*17)),28,26,FUR,tag='split ear')
                    if k.fine:
                        for i in range(3):
                            k.line([(s*.049,.193,.065),(.097*s,.184+.022*i,.058)],.0049,0xb3bbc7,GOLD,6)
                k.pick('head')
                if s>0:
                    shut_eye(k,1,(.126,.039,.198),.075,dark)
                else:
                    eye(k,s,(s*.116,.043,.185),.056,.043,0x5d4d38,.521,.141,ink=dark)
                brow(k,s,(s*.119,.102,.17),.095,pearl,.42,-.034,.019)
                for i in range(5):
                    plume(k,(.09*s,.047-.054*i,.083),(s*(.269+.128*sin((i+1)*.766)),.128-.061*i,-.063),.067,
                          blue if not i else pearl,blue if i<2 else pearl,(0,.3,1),(.082*s,.02,.073))
                with k.frame((s*.206,-.086,.189),1,(0,s*.717,-.151*s)):
                    block(k,(0,0,0),(.037,.081,.01),red if s<0 else blue,GOLD,bevel=.412)
                    for j in [-1,1]:pin(k,(0,j*.051,.015),.013,0xd6bf9b,'bolt')
                k.path([(s*.021,.13,.11,0),(s*.103,.244,.044,.061,.038),(.136*s,.302,-.042,.035,.017),(.207*s,.326,-.184,0)],blue,FUR,n=9,sub=3)
                for i in range(3):
                    x=.018+i*.026
                    plume(k,(x*s,-.137,.151),(s*x*1.89,-.294+.026*i,.13-.032*i),.053,0xe2c9ac,pearl,(0,0,1))
            with k.frame((0,.182,.194),1,(-.223,.121,.06)):
                k.profile([(-.048,0,0),(-.047,.041,.041),(.043,.042,.042),(.051,0,0)],0x887d73,GOLD,n=13,sub=2)
                for y in [-.021,.004,.029]:k.ring((0,y,0),.041,.006,0xcebea8,GOLD,n=17,verts=5)
                block(k,(0,.074,0),(.079,.036,.07),0xc5b09f,GOLD,bevel=.496)
                k.line([(-.063,.113,0),(.067,.113,0)],.009,0x514550,INK,n=6)
                k.line([(-.044,.05,.067),(.044,.087,.067)],.007,0x655453,INK,n=7)
            k.oval((0,-.076,.247),(.128,.037,.027),0x482229,INK,(0,-.027,.196),n=19)
            for i in range(-3,4):
                x=.035*i
                block(k,(x,-.062+x*.252,.269-.015*abs(i)/3),(.016,.021,.009),pearl,TILE,(.161,x,.218),.44)
            for s in [-1,1]:
                k.path([(s*.111,-.034,.241,0),(s*.109,-.064,.273,.019),(s*.091,-.124,.269,0)],FLECK,TILE,n=10)
            canine_nose(k,(0,.004,.231),.039)
