"""Thread, vellum, chitin. Eight limbs on the spiders, including the hands.
Landscape, colour and gesture are sculpted from the school's public portraits.
"""
from atelier import *
from embroidery import *
from orchard import shut_eye, lick

def fringe(k,a,b,w,c,t,turn=(0.,0.,0.),n=9):
    # A small, bent guard tuft with its own dark root.
    m=tuple(.565*x+.435*y+z for x,y,z in zip(a,b,turn))
    l=tuple(.145*x+.855*y+.54*z for x,y,z in zip(a,b,turn))
    k.tuft([(*a,0),(*m,w,.54*w),(*l,.43*w,.22*w),(*b,0)],c,t,n=n)

def zig(k,s,a,b,c,ink,glove,striped=False,extra=False):
    # Horizontal coxa, braided first joint, then the long, slightly bowed tibia.
    f=lambda pt:(s*pt[0],pt[1],pt[2])
    a,b,c=f(a),f(b),f(c)
    k.path([(*a,0),(*a,.036),(*b,.052),(*b,0)],ramp(ink,glove,ink),FUR,10,2)
    def along(x,y,d):
        return tuple(t+(u-t)*d for t,u in zip(x,y))
    d=along(a,b,.515)
    k.tuft([(*a,0),(*d,.087,.073),(*b,.06,.054),(*translate(b,(.023*s,.077,-.025)),0)],ink,glove,n=9)
    if k.fine:
        for j in range(2):
            e=along(a,b,.54+.23*j)
            fringe(k,translate(e,(0,.041,0)),translate(e,(s*.107,.121,-.037)),.042,ink,glove)
    foot=abs(c[1])<.001
    bend=(s*.037,.014,.015)
    curve=lambda t: translate(along(b,c,t),scaled(bend,sin(pi*t)))
    k.path([(*b,0),(*curve(.046),.071),(*curve(.29),.077),(*curve(.62),.051),(*curve(.92),.034),(*c,0)],
            ramp(ink,glove if extra else ink,ink),FUR,n=11,sub=3,flute=.025,tag='foreleg')
    if striped:
        for x0,x1,u0,u1 in ((.086,.41,.079,.078),(.64,.85,.057,.045)):
            k.path([(*curve(x0-.04),0),(*curve(x0),u0),(*curve(.55*x0+.45*x1),u0+.004),
                    (*curve(x1),u1),(*curve(x1+.026),0)],ramp(glove,mix(glove,FLECK,.25),glove),FUR,n=11,sub=2,flute=.03)
    if foot:k.oval(translate(c,(0,.03,0)),(.058,.031,.057),ink,FUR,n=11)
    else:
        k.oval(c,(.057,.055,.059),ink,FUR,n=12)
        for j in range(2 if k.fine else 1):
            k.oval(translate(c,(-s*.035,(j-.5)*.041,.021)),(.04,.022,.037),glove,FUR,n=10)

def threadbody(k,dark,light,red,weaving=False):
    k.bone('hips',(0,.315,-.111))
    # The abdomen shows the dye pattern even from the back of the animal.
    def shell(u,v,p):
        z=p[2]
        f=S(2.6*(cos(5*pi*z+2.7*p[1]+.411*cos(tau*u))+.011))
        return mix(dark,light,.06+f*.94)
    k.oval((0,.542,-.24),(.362,.413,.438),shell,FUR,(-.37,0,0),n=32,rows=26,tag='silk abdomen')
    k.oval((0,.493,.069),(.275,.314,.252),ramp(dark,dark,light),FUR,n=22,tag='thorax')
    for s in (-1,1):
        for j in range(3 if weaving else 2):
            a=(.128,.522,-.355+.235*j)
            b=(.502+.062*j,.731-.063*j,-.557+.414*j)
            c=(.674+.031*j,0,-.531+.463*j)
            zig(k,s,a,b,c,dark,light,weaving,True)
        if not weaving:
            zig(k,s,(.135,.569,.016),(.549,.874,.032),(.441,.525,.332),dark,light,False,True)
        # Scarf runs around the throat and over the shoulders.
        k.path([(s*-.197,.494,.197,0),(s*-.044,.475,.277,.07),
                (s*.245,.63,.204,.082),(s*.266,.686,-.11,.071),(s*.11,.656,-.303,0)],
                ramp(stain(red,.52),red,stain(red,1.25)),SILK,12,3,tag='crossed scarf')
    k.path([(-.201,.559,.184,0),(-.13,.493,.31,.068),(.024,.432,.314,.071),(.215,.402,.249,.074),
            (.37,.26,.219,.061),(.393,.214,.186,0)],ramp(stain(red,.5),red,stain(red,1.24)),SILK,n=12,sub=3)
    k.bone('work',(0,.487,.328),'hips')
    if not weaving:
        for s in (-1,1):zig(k,s,(.132,.55,.056),(.352,.413,.301),(.193,.368,.463),dark,light)
        book(k,(0,.401,.458),1.12,dark,True,(-.695,.00,.018),ribbon=1)
        # Ink blot beside the folded strip.
        if k.fine:
            with k.frame((0,.401,.458),1.12,(-.695,0,.018)):
                with k.frame((0,0,0),1,(0,-.332,0)):
                    for x,y,r in [(-.081,.046,.029),(-.077,.066,.015),(-.119,.086,.006),(-.062,.023,.011)]:
                        k.oval((x,y,.054),(r,r*.811,.0031),0x643557,INK,n=10)
    else:
        # A moving shuttle carries the whole catenary, anchored to the pair of fingers.
        k.bone('shuttle',(0,.411,.382),'work')
        for s in (-1,1):zig(k,s,(.161,.554,.109),(.505,.585,.293),(.426,.471+s*.147,.444),dark,light,True)
        for j in range(3):
            k.line([(x*.38,.464+.147*x-.291*(1-x*x)+.047*j,.472+.107*(1.-x*x)-j*.021)
                    for x in [i/5. for i in range(-5,6)]],.0066 if j==0 else .0043,FLECK,SILK,n=7,sub=2,tag='unbroken thread')
        with k.frame((.399,.529,.488),.85,(.04,.051,-.252)):
            k.oval((0,0,0),(.051,.132,.051),TEAK,WOOD,n=13,power=.48)
            for s in (-1,1):k.oval((0,s*.106,0),(.082,.021,.082),0xa44628,WOOD,n=13,power=.58)
            k.oval((0,0,0),(.065,.094,.065),PARCH,STRAW,n=16,power=.32)
            for j in range(-4,5,1 if k.fine else 3):
                k.ring((0,j*.016,0),.061,.007,FLECK,SILK,n=14,verts=5)
    k.bone('head',(0,.662,.078),'hips')
    k.oval((0,.853,.162),(.365,.308,.292),ramp(stain(light,.66),light,light,mix(dark,light,.31)),FUR,n=28,
            carve=lambda x,y,z,u,v:(x*(1-.08*y),y,z),tag='fuzzy cephalothorax')
    for s in (-1,1):
        for j in range(9 if k.fine else 6):
            a=(j-.65)/(8 if k.fine else 5)*2.48+.216
            x,y=cos(a)*.28,sin(a)*.28
            fringe(k,(s*y,.847+x,.215),(s*(y*1.245+.103),.795+x*1.147,.145),.062,
                   mix(dark,light,.68),light,(.025*s,.026,.044))
        for j in range(4):
            x=s*(.064+j*.051)
            fringe(k,(x,.709+j*.013,.345),(1.25*x,.558+j*.031,.322),.055,
                   mix(dark,light,.70),light,(s*.012,.0,.049))
def archivists(k):
    purple=0x512a69; lilac=0xe2b9ee
    threadbody(k,purple,lilac,0x674298)
    for s in [-1,1]:
        eye(k,s,(.124*s,.83,.43),.058,.054,purple,.236,.143,lash=1)
        eye(k,s,(.104*s,.975,.418),.05,.048,purple,.244,-.34)
        eye(k,s,(.247*s,.9,.375),.036,.038,purple,.567,.16)
        brow(k,s,(s*.111,1.025,.371),.095,0xac80bd,angle=.33,raiseby=-.025,h=.019)
        fringe(k,(.1*s,.766,.394),(.156*s,.596,.414),.058,0xc691c9,lilac,(-s*.045,.01,.044))
    spectacle(k,.09,.123,.823,.484,0x441c56)
    k.line([(-.033,.753,.442),(0,.772,.447),(.035,.75,.442)],.0055,purple,INK,n=7)
    # A curved leather strap clasps the actual bound book used as a cap.
    with k.frame((0,1.146,.117),1,(-.115,.08,-.05)):
        block(k,(0,0,0),(.298,.076,.251),PARCH,STRAW,bevel=.58)
        for s in (-1,1):
            block(k,(0,s*.069,0),(.317,.015,.264),ramp(0x45205d,0x712c84),SILK,bevel=.437)
        block(k,(-.29,0,0),(.034,.091,.261),0x50266e,SILK,bevel=.58)
        block(k,(.044,.087,0),(.05,.008,.269),0xaf71ce,SILK)
        block(k,(.044,.004,.264),(.05,.098,.011),0xaf71ce,SILK)
        block(k,(.044,-.088,0),(.05,.014,.265),0xaf71ce,SILK)
        k.ring((.045,.013,.28),(.045,.035),.006,0xe8bd77,GOLD,(pi/2,0,0),n=18)
        for j in range(5 if k.fine else 2):
            k.line([(-.237,.017*(j-2),.247),(-.11,.015*(j-2),.253),(-.057,.015*(j-2),.25)],.0018,0xc99192,STRAW,n=5)
def weaver(k):
    black=0x311d28;cream=0xffdeb1
    threadbody(k,black,cream,0xc92720,True)
    for s in (-1,1):
        shut_eye(k,s,(.146*s,.891,.436),.078,black)
        k.oval((s*.225,.823,.392),(.049,.026,.017),0xf28e6b,SATIN,(0,.55*s,0),n=10)
        for x,y,z in [(0.058,1.047,.384),(.148,1.033,.367)]:
            k.oval((s*x,y,z),(.026,.029,.013),black,EYE,(0,s*.26,0),n=10)
        fringe(k,(.115*s,.784,.393),(.084*s,.625,.511),.054,0xffc88c,cream,(.021*s,.006,.037))
    lick(k,(0,.788,.452),.646,fang=False)
    for j in range(6):
        a=j*tau/6
        fringe(k,(.17*sin(a),1.038,.193+.151*cos(a)),(.24*sin(a)+.052,1.153+.042*cos(2*a),.131+.216*cos(a)),.064,
               0xe3a56f,cream,(0,.034,0))

def hermit(k):
    brown=0x382627; night=0x1d1820;husk=0xb67122;rim=0xffda99
    robe(k,0x6e4528,0xe5c797,trim=0x9b5d25,build=.88,style=2,waist=False,
         top=1.028,prop='case',skin=0x3a2624,sleeve=0x61402e)
    # Six external limbs frame the voluminous cowl. The other pair clasp the codex.
    for s in (-1,1):
        for j in range(3):
            a=.157*j
            bend=s*(.205+.124*j);top=1.86-.119*j; z=-.272+a
            k.path([(s*.087,.63,-.098,0),(s*.178,.937,-.177,.073),
                    (s*.319,1.338,z-.124,.051),(bend,top,z,.04),
                    (s*(.516+.146*j),1.436-.066*j,z+.017,.043),
                    (s*(.578+.108*j),1.228-.133*j,z+.011,.034),(s*(.486+.111*j),.613-.126*j,z+.082,0)],
                   ramp(night,brown,night,night,night),FUR,n=11,sub=3,flute=.04,tag='sentinel leg')
            elbow=(s*(.516+.146*j),1.436-.066*j,z+.017)
            k.tuft([(bend*.953,top-.129,z-.059,0),(bend,top,z,.063,.058),
                    (s*((.205+.124*j)*.72+.28*(.516+.146*j)),top-.086,z,.054,.049),
                    (s*(.502+.146*j),elbow[1]+.047,z+.012,0)],0xe4b070,rim,n=11)
    if k.fine:
        for s in (-1,1):
            # Knotted cream cords and looped braid follow the fall of the cowl.
            for i in range(2):
                k.line([(s*(.063+.012*i),.27,.243),(s*(.081+.012*i),.452,.201),
                        (s*(.115+.012*i),.536,.165),(s*(.145+.012*i),.623,.149)],.0047,
                        rim if i==0 else 0xb87841,SILK,n=6)
            for j in range(3):
                x=s*(.141+.025*j)
                k.tuft([(x,.14,.201,0),(x+s*.005,.187,.212,.012,.01),
                        (x+s*.009,.223,.184,0)],husk,rim,SILK,n=7)
    k.bone('work',(0,.58,.211),'hips')
    book(k,(.021,.717,.335),1.331,0x362434,False,(-.24,-.05,-.164),ribbon=None,stamp='tied')
    k.bone('head',(0,1.038,.011),'hips')
    k.oval((0,1.255,-.031),(.333,.391,.288),ramp(0x473020,husk,0x92531e),SILK,n=17,
        carve=lambda x,y,z,u,v:(x*(1.-.23*y),y+.068*y**3,z))
    k.oval((0,1.249,.064),(.274,.26,.228),ramp(brown,night,night,brown),FUR,n=23,tag='masked face')
    for s in (-1,1):
        # Recessed face framed by two seams and a stiff folded hood.
        k.path([(s*.028,.875,.168,0),(s*.186,.991,.195,.056,.042),
                (s*.297,1.217,.132,.06,.099),(s*.248,1.421,.129,.098,.111),
                (s*.141,1.517,.163,.103,.129),(0,1.68,.028,0)],ramp(0x7e421c,husk,0xd49221,husk),SILK,n=13,sub=3)
        for j in range(2):
            k.path([(s*.076,.967,.215,0),(s*.259,1.154,.211,.013),
                    (s*(.266+.028*j),1.358,.257,.019),(s*(.20+.027*j),1.491+.018*j,.261,.016),
                    (s*.085,1.576+.028*j,.25,.014),(0,1.671+.01*j,.173,0)],
                    rim if j==0 else 0x59301a,SILK,n=7,sub=3)
        k.path([(s*.038,1.243,.304,0),(s*.075,1.256,.299,.015,.012),
                (s*.133,1.278,.27,.017,.012),(s*.163,1.31,.245,0)],ramp(0xffdab0,0xffdaad,0xfff6cb),LIGHT,n=10,sub=4)
        for x,y,r in [(0.,1.418,.027),(.092,1.389,.019)]:
            if x==0 and s<0:continue
            k.tuft([(s*x,y-.045,.251,0),(s*x,y-.012,.266,r,.013),
                    (s*x,y+.054,.234,0)],0xd19f58,rim,TILE,n=9)
        for j in range(4):
            x0=.134+.028*j;y0=1.085+.036*j
            fringe(k,(s*x0,y0+.037,.208),(s*(.119+.056*j),y0-.086,.323-.022*j),.06,
                   0xb58b6b,rim,(s*.035,.0,.038))
        fringe(k,(s*.079,1.173,.204),(s*.019,.946,.263),.087,brown,night,(s*.057,.012,.067))
        k.tuft([(s*.038,.921,.153,0),(s*.142,1.016,.29,.057,.043),(s*.31,1.167,.134,.036,.038),
                (s*.366,1.196,.04,0)],husk,rim,SILK)
    k.line([(-.038,1.159,.282),(0,1.175,.293),(.038,1.159,.282)],.006,0x926854,SATIN)

def ragged_wing(k,s,rose,amber,plum):
    # Hand-drawn scallops. Each notch has thickness and silhouette at every LOD.
    with k.frame((s*.128,.766,-.161),1,(.199,s*.353,0)):
        outline=[(.022,.172),(.269,.412),(.533,.561),(.729,.612),(.858,.656),
                 (.817,.561),(.858,.439),(.788,.467),(.732,.414),(.817,.357),
                 (.791,.255),(.722,.247),(.777,.114),(.633,.184),(.547,.107),
                 (.441,.122),(.597,.04),(.689,-.156),(.552,-.105),(.577,-.271),
                 (.531,-.303),(.48,-.236),(.458,-.414),(.401,-.38),(.356,-.497),
                 (.283,-.431),(.221,-.498),(.094,-.316),(.03,-.133)]
        # Two fans joined by a softly rounded border. Concave notches are
        # triangulated in Blender instead of extending new feathers through the gaps.
        from mathutils.geometry import tessellate_polygon
        flat=[Vector((x,y,0.)) for x,y in outline]
        tris=tessellate_polygon([flat])
        marks={(round(p.x,4),round(p.y,4)):i for i,p in enumerate(flat)}
        m=len(flat);start=len(k.p)
        for side in [-1,1]:
            for i,(x,y) in enumerate(outline):
                z=.019*side
                k.p.append(world(k.pos((s*x,y,z))))
                k.dye.append(rgb(mix(amber,0xffeb91,.54*x+.115*y)))
                k.uv.append((x,y+.481))
                k.mat.append((k.active,SILK))
        for f in tris:
            tri=[q if isinstance(q,int) else marks[(round(q.x,4),round(q.y,4))] for q in f]
            for offset in [start,start+m]:k.index.append(tuple(offset+j for j in tri))
        for i in range(m):
            a=start+i;b=start+(i+1)%m
            k.index.extend([(a,b,a+m),(a+m,b,b+m)])
        k.names.append(('worn silk wing',start,len(k.p)))
        if k.fine:
            for j,((x,y),(x1,y1)) in enumerate(zip(outline,outline[1:]+outline[:1])):
                k.line([(s*x,y,0),(s*x1,y1,0)],.0202,0xf09935 if j%5 else 0xe95b40,SILK,n=6,sub=1)
        for side in (-1,1):
            if k.fine:
                for j in range(15):
                    d=j/14
                    k.oval((s*(.251+.508*d),.375+.2*d+.019*sin(5*d),side*.019),(.009+.003*cos(j),.008,.0026),0xfff6bb,LIGHT,n=7)
                for j in range(6):
                    k.oval((s*(.273+j*.028),-.257+.02*sin(j),side*.019),(.008,.021,.004),0xbd384f,SILK,(0,0,-s*.47),n=9)
            for x,y,w,h,c in [(.554,.382,.094,.079,rose),(.586,.391,.048,.045,plum),
                    (.422,-.091,.065,.087,rose),(.684,.52,.028,.031,plum),(.426,.279,.024,.021,plum)]:
                k.oval((s*x,y,side*.018),(w,h,.009),c,SILK,(0,0,-.474*s),n=13,tag='eyemark')
            for i,idx in enumerate([3,11,15,20,24]):
                x,y=outline[idx]
                k.path([(0,0,side*.018,0),(s*.251,y*.31,side*.022,.015,.005),
                        (s*x*.76,y*.69,side*.022,.007,.004),(s*x,y,side*.019,0)],0xc45158,SILK,n=6,sub=3)
def moth(k):
    rose=0xe9719a;warm=0xffb5b1;plum=0x651e54;dark=0x3c1634;amber=0xffc32b
    k.bone('hips',(0,.235,0))
    k.oval((0,.474,-.076),(.297,.405,.269),ramp(dark,plum,rose,plum),FUR,n=25,tag='silk moth abdomen')
    for s,side in [(-1,'L'),(1,'R')]:
        k.bone('wing'+side,(s*.116,.873,-.115),'hips')
        ragged_wing(k,s,rose,amber,plum)
        k.bone('foot'+side,(s*.134,.3,.019))
        k.path([(s*.138,.307,.026,0),(s*.16,.205,0,.059),
               (s*.187,.088,.039,.067),(s*.209,.052,.131,.036),(s*.218,.035,.17,0)],plum,FUR,n=13,sub=4)
        k.oval((s*.19,.051,.102),(.083,.051,.131),dark,FUR,n=14)
        k.bone('fore'+side,(s*.171,.661,.033),'hips')
        k.path([(s*.13,.661,.104,0),(s*.305,.517,.115,.092),(s*.312,.496,.192,.087),
                (-s*.103,.405+.026*s,.246,.068),(-s*.166,.45+.036*s,.263,0)],ramp(rose,plum,dark,rose),FUR,n=13,sub=4)
        for j in range(3):
            k.oval((-s*(.146+.016*j),.415+.048*s+.029*j,.25),(.038,.019,.04),warm,FUR,(0,0,s*.43),n=10)
        for j in range(6 if k.fine else 4):
            a=(j+.5)/ (6 if k.fine else 4)
            fringe(k,(s*(.164+.091*a),.659-.174*a,.051),(s*(.311+.118*a),.511-.282*a,.122),.063,plum,rose,(s*.034,.011,.025))
    k.pick('hips')
    for j in range(16 if k.fine else 10):
        a=tau*j/(16 if k.fine else 10);f=cos(a);x=sin(a)
        fringe(k,(.166*x,.783,.136*f),(.356*x,.581-.091*f,.315*f),.114,plum,rose,(.053*x,.033,.054*f))
    k.line([(-.215,.785,.191),(-.096,.687,.32),(.113,.569,.33),(.223,.661,.261)],.009,0x633145,SILK,n=7)
    with k.frame((.097,.502,.337),1,(.147,.102,.26)):
        block(k,(0,0,0),(.104,.069,.009),0xb26b63,GOLD)
        block(k,(0,0,.008),(.089,.052,.004),0xf9b5ad,TILE)
        k.line([(.054,.059,.013),(.008,.018,.014),(.018,-.017,.013),(-.01,-.069,.013)],.004,plum,INK,n=6,sub=1)
        for s in [-1,1]:k.ring((s*.058,.066,.0),.018,.005,BRASS,GOLD,(0,pi/2,0),n=13)
    k.bone('head',(0,.781,.016),'hips')
    k.oval((0,.939,.066),(.304,.242,.251),ramp(0xab4264,0xfc91af,rose,plum),FUR,n=26)
    for s,side in [(-1,'L'),(1,'R')]:
        eye(k,s,(s*.128,.948,.292),.077,.044,amber,.322,.148,pupil=.42,white=0xffdc6a,ink=dark)
        for j in range(6 if k.fine else 4):
            a=j/(5 if k.fine else 3)
            fringe(k,(s*.171,.846+.219*a,.116),(s*(.249+.16*sin(pi*a)),.671+.481*a,.154),
                   .067,plum if j%3==0 else rose,rose if j%3==0 else warm,(s*.064,.013,.018))
        for j in range(3):
            fringe(k,(s*.04,.81+.035*j,.208),(s*(.054+j*.066),.686+.019*j,.273),
                   .052,rose,warm,(s*.028,.023,.033))
        brow(k,s,(s*.139,.987,.293),.127,dark,angle=.391,raiseby=-.033,h=.021)
        fringe(k,(s*.009,.993,.269),(s*.265,1.081,.191),.047,rose,warm,(-s*.047,.038,.008))
        k.bone('feeler'+side,(s*.096,1.123,.023),'head')
        branch=([(.084,1.083),(.139,1.249),(.283,1.367),(.466,1.354),(.609,1.219)] if s<0
                 else [(.084,1.07),(.178,1.221),(.229,1.29),(.218,1.394),(.33,1.473),(.427,1.478)])
        k.line([(s*x,y,.033) for x,y in branch],.0126,plum,FUR,n=9,sub=2 if s<0 else 1)
        for j in range(7 if s<0 else 3):
            a=j/8
            x=(.23+.319*a) if s<0 else .321+.118*a
            y=(1.354+.024*sin(pi*a)-.032*a) if s<0 else 1.47
            fringe(k,(s*x,y,.035),(s*(x+.093),y-.084-.039*a,.049),.035,plum,rose,(s*.043,.009,.009))
        k.pick('head')
    for j in range(3):
        x=(j-1)*.049
        fringe(k,(x,1.075,.159),(x+.082,1.264-.054*(j%2),.117),.049,rose,warm,(-.043,.0,.0))
    k.line([(-.042,.862,.307),(0,.884,.319),(.041,.861,.307)],.0062,dark,INK)
