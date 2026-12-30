"""The aviary. Primaries, contours, and the notes carried under the wing."""
from atelier import *
from embroidery import *
def plume(k,a,b,w,c,end,axis=(0,0,1),bend=(0,0,0),rib=False,mask=None):
    a=Vector(a);d=Vector(b)-a;b=Vector(b);m=Vector(bend)
    def center(t):return a+t*d+4*t*(1-t)*m
    def paint(u,v,p):
        if mask:return mask(u,v,p)
        tone=.53*v+.12*max(0,sin(u*tau))+.27*smooth((v-.59)*8)
        return stain(mix(c,end,tone),.85+.13*cos(u*tau)+.057*sin(u*tau*3))
    k.path([(*center(t),w*s,w*s*.41) for t,s in [(0,0),(.26,.848),(.55,1.),(.787,.63),(1,0)]],
           paint,FUR,n=10,sub=2.4,axis=axis,flute=.044,tag='pennaceous vane')
    if rib and k.fine:
        n=Vector(axis).normalized();N=(n-d.normalized()*d.normalized().dot(n)).normalized()
        k.path([(*(center(t)+N*(w*f)),w*s) for t,f,s in [(0,0,0),(.32,.394,.049),(.55,.417,.037),(.77,.274,.018),(.93,.094,0)]],
               mix(end,c,.48),SATIN,5,sub=1,tag='quill')

def claw(k,s,p,scale,c):
    with k.frame(p,scale,(0,s*.16,0)):
        k.oval((0,.048,-.021),(.062,.049,.083),c,TILE,n=13)
        for i in range(-1,2):
            length=.178-.045*abs(i)
            k.path([(0,.06,-.079,0),(i*.029,.061,-.009,.033,.037),(i*.061,.044,length*.47,.023,.031),
                   (i*.082,.027,length,.021,.025),(i*.096,.009,length+.032,0)],
                   ramp(stain(c,.53),c,stain(c,.9),0x483034),TILE,n=10,sub=2,axis=(0,1,0),tag='split talon')
def featherlegs(k,c,ink,long=False):
    for s,side in [(-1,'L'),(1,'R')]:
        x=s*(.102 if long else .119)
        k.bone('leg'+side,(x,.57,-.039))
        pt=.326 if long else .231
        k.path([(x,.566,-.109,0),(x,.43,-.054,.06 if long else .093),(x,pt-.03,-.086,.036 if long else .053),
              (x,.105,.029,.032 if long else .047),(x,.044,.041,.039),(x,.028,.052,0)],ramp(ink,c,ink,c),TILE,n=12,sub=2,tag='shank')
        if k.fine:
            for i in range(4 if long else 3):
                k.ring((x,.101+i*.022,.034-i*.013),.034 if long else .044,.0034,stain(c,.817),TILE,(-.472,0,0),n=11,verts=5)
        claw(k,s,(x,.001,.058),.877 if long else 1.05,c)

def bird_wing(k,side,col,tip,cover,spotted=False,scar=False,high=1.,parent='hips',label='wing',bend=0.):
    # A folded contour is traced from the shoulder to each primary.
    s=side;tag='R' if side==1 else 'L'
    k.bone(label+tag,(s*.207,.88*high,-.044),parent)
    with k.frame((s*.003,high-1,0),1.,(bend,s*.069,s*.021)):
        k.oval((s*.239,.68,-.066),(.151,.294,.202),ramp(stain(col,.53),col,cover),FUR,(.541,-.13*s,.126*s),n=19,tag='carpal fold')
        for j in range(8 if k.fine else 5):
            f=j/(7 if k.fine else 4)
            x=s*(.218+.166*sin(f*pi*.87))
            y=.761+.119*(1-f); z=.095-.285*f
            t=.14*f-.009
            a=(x*.857,y,z)
            b=(x*.931+s*.034,.305+.075*f-.097*sin(f*2.7)+.037*cos(f*13),-.216-f*.353)
            if scar:b=(b[0],b[1]+.045+.066*abs(sin(j*1.45)),b[2]+.119)
            plume(k,a,b,.066 if k.fine else .096,col,tip,(s*.819,.045,.39),(.057*s,.041,-.041),True)
        for layer in [0,1]:
            for j in range(6 if k.fine else 3):
                f=j/(5 if k.fine else 2)
                y=.913-.129*layer-.054*f
                x=s*(.196+.185*sin(f*.88*pi)+.02*layer)
                z=.098-.255*f-.075*layer
                a=(x*.775,y+.03,z)
                b=(x+.061*s,y-.248-.029*layer-.074*f,z-.021-.081*f)
                p=cover if layer==0 else col
                plume(k,a,b,.077 if k.fine else .092,p,tip if spotted and j%3==1 else mix(p,tip,.47),
                       (.83*s,0,.456),(.068*s,.016,.057),j%2==1)
        if scar:
            for j in range(4):
                x=s*(.24+j*.035)
                plume(k,(x,.56,-.11),(x+s*.021,.32+.035*sin(j*4),-.29-.058*j),.042,0x676268,0x2e292b,(s*.93,0,.31))
        if spotted and k.fine:
            for i in range(3):
                k.oval((s*(.303+.028*i),.716-.045*i,.145-.012*i),(.028,.056,.019),tip,FUR,(.21,.529*s,.24*s),n=10)

def avian_breast(k,chest,back,tips,flank,slender=False):
    w=.842 if slender else 1.
    k.bone('hips',(0,.42,-.027))
    def mottle(u,v,p):
        return stain(mix(back,chest,smooth((cos(tau*u)+.16-.31*v)*2.84)),.873+.149*sin(v*pi)+.04*sin(13*tau*u+1.2*v))
    k.profile([(.326,0,0,-.232),(.362,.135*w,.161,-.134),(.505,.243*w,.258,-.071),
            (.721,.294*w,.25,-.006),(.856,.274*w,.232,.008),(.977,.21*w,.185,.018),(1.08,.129,.125,.014),(1.1,0,0)],
            mottle,FUR,n=27,sub=3,tag='flight breast')
    for s in [-1,1]:
        for j in range(4 if k.fine else 2):
            f=j/(3 if k.fine else 1)
            x=(.032+.121*f)*w*s
            plume(k,(x,.878,.191-.042*f),(x*1.36,.52+.059*f,.194-.048*f),.061 if k.fine else .083,flank,chest,(0,.23,1),(.019*s,.005,.051))
    k.bone('tail',(0,.563,-.189),'hips')
    for i in range(-3,4):
        x=i*.045*w;shift=abs(i)*.028
        plume(k,(x*.43,.618,-.147),(x*1.54,.206+shift,-.608+2.1*shift),.087,back,tips,(0,1,-.32),(x*.239,.065,-.033),abs(i)<2)
    k.pick('hips')

def shawl(k,base,edge,brass=True,rise=0.,stole=False):
    for j in range(4 if stole else 3):
        h=.995+rise-.067*j
        wide=.203+.039*j
        with k.frame((0,h,-.037),1,(0,0,.16*(-1 if j%2 else 1))):
            k.ring((0,0,0),(wide,.176+.011*j),.061-.006*j,stain(base,1.06-.091*j),SILK,
                (-.17,0,0),n=35,verts=10,shear=lambda x,y,z,a:(x,y-.127*max(cos(a),0.)**1.45,z+.051*cos(a)))
            if j==0 or (k.fine and j==2):
                k.ring((0,.021,.026),(wide+.039,.2+.011*j),.0073,edge,SILK,(-.168,0,0),n=33,verts=6,
                   shear=lambda x,y,z,a:(x,y-.130*max(cos(a),0.)**1.45,z+.051*cos(a)))
    for s in (-1,1):
        k.tuft([(s*.021,.896+rise,.18,0),(s*.139,.763+rise,.212,.097,.046),(s*.188,.536+rise,.168,.094,.03),
           (s*.197,.414+rise,.093,.083,.025),(s*.217,.354+rise,.022,0)],base,edge,SILK,n=11)
    if brass:pin(k,(.135,.824+rise,.254),.041,BRASS,'star')

def long_bill(k,length,width,upper,tip,lower,down=.052,gape=0,hook=False):
    def taper(v):
        return smooth((v-.68)*3.125)
    for j in [1,-1]:
        def blade(u,v):
            a=tau*u;f=v**.875
            h=(1-v)**.601*(min(1,v*7.)**.43)*width
            x=sin(a)*h
            z=.114+f*length
            if hook and j<0:z-=.044*f**3
            y=-.014-.018*sin(f*pi)-down*f**2+(.038 if hook else .011)*sin(pi*f)
            if hook and j>0:y-=.045*f**17
            if hook and j<0:y+=.014*f**3
            y+=(.003 if j>0 else -.002)*(1-v)**.51
            y+=h*(.58 if j>0 else .36)*math.copysign(abs(cos(a))**1.27,cos(a))+j*(.43 if j>0 else .29)*h
            if j<0:y-=gape*f
            return (x,y,z)
        k.lathe(blade,ramp(upper if j>0 else lower,upper if j>0 else lower,tip),16,21,TILE,tag='curved bill')
    if gape>.03:
        k.path([(0,-.037,.14,0),(0,-.067,.192,width*.706,.032),
           (0,-.049-gape*.43,.21,width*.584,.023),(0,-.047-gape*.59,.266,0)],0x7c282d,SATIN,10,axis=(0,1,0),tag='tongue')
    for s in (-1,1):
        k.oval((s*width*.73,.024,.114+length*.233),(.009,.005,.024),stain(tip,.427),INK,(.178,.289*s,.106*s),n=11,tag='nostril')

def crane(k,keeper=False):
    # The burnt wing stays folded. The other side lifts only in acknowledgment.
    pale=0xe4decf if not keeper else 0xfce9d1
    cool=0x9c9ba4 if not keeper else 0x96558e
    back=0x666268 if not keeper else 0x4a244d
    mantle=0x433134 if not keeper else 0x5a245e
    scale=1.033 if not keeper else 1.
    featherlegs(k,0x986344 if keeper else 0x6e5246,0x342b2f,True)
    avian_breast(k,pale,back,0x302532 if not keeper else 0xdebac2,cool,True)
    # S-bend from throat to collar, seen obliquely from the benches.
    k.path([(0,.777,.072,0),(0,.962,.098,.156,.148),(-.028,1.133,.039,.126,.107),
             (-.067,1.336,-.008,.099,.085),(-.059,1.531,.014,.087,.073),(-.018,1.656,.122,.105,.099),(.011,1.718,.161,0)],
           lambda u,v,p:mix(back if keeper else cool,pale,smooth((cos(tau*u)+.037)*1.08)),FUR,n=22,sub=5,tag='long neck')
    for s in [-1,1]:
        for j in range(5):
            k.pick('hips')
            x=s*(.031+.031*j)
            plume(k,(x*.49,1.29,.062-.023*j),(x, .858+.042*j,.231-.066*j),.048,back if j>=2 else cool,pale if j<3 else cool,
                 (s*.25,0,1.),(-.03,.043,-.025),True)
        bird_wing(k,s,back if keeper else 0x908f8c,0xe1c9c1 if keeper else 0x4e4743,cool,keeper,not keeper and s<0)
    k.pick('hips')
    if not keeper:
        shawl(k,0x3a2d2c,0x67514a,False,.018,True)
        for i in range(6):
            x=-.187+i*.041
            k.path([(x,.598,.158,0),(x,.479,.181,.036,.011),(x-.024,.318,.082,.031,.021),(x-.041,.187+.061*cos(i*3),-.029,0)],
                   ramp(0x513a34,0x30252b,0x403433),SILK,n=8,flute=.033)
        k.line([(-.294,.882,.134),(-.171,.772,.269),(.081,.681,.266),(.307,.632,.07)],.028,0x2d2425,SILK,10,3)
    else:
        shawl(k,0x522550,0xb96685,False,-.037)
        k.bone('work',(.112,.681,.211),'hips')
        with k.frame((.127,.695,.253),1,(0,.115,-.05)):
            block(k,(0,0,0),(.158,.086,.113),0x4b2549,WOOD,bevel=.2)
            block(k,(0,.087,0),(.162,.044,.117),0x643263,WOOD,bevel=.26)
            for y in [-.074,.063,.117]:
                block(k,(0,y,0),(.165,.008,.117),BRASS,GOLD,bevel=.29)
            for s in (-1,1):
                block(k,(s*.131,.027,.116),(.009,.092,.006),BRASS,GOLD,bevel=.4)
            block(k,(0,.053,.122),(.033,.037,.006),0xffcc66,GOLD,bevel=.24)
            k.oval((0,.061,.13),(.009,.013,.005),0x452536,INK,n=10)
            k.line([(0,.056,.13),(0,.033,.13)],.005,0x301827,INK)
            k.line([(-.043,.126,0),(-.035,.163,0),(.035,.163,0),(.043,.126,0)],.009,BRASS,GOLD,8)
        for s in [-1,1]:
            for i in range(3):
                x=.128+s*(.149-.026*i)
                plume(k,(s*.294,.723,.049),(x,.622-.018*i,.36),.036,back,0xcf9bab,(0,1,.2),(.017*s,-.061,.03))
    k.bone('head',(-.047,1.535,.059),'hips')
    with k.frame((0,1.682,.109),scale,(.038,-.43 if not keeper else .315,-.033)):
        k.oval((0,0,0),(.163,.148,.209),ramp(cool,pale,pale),FUR,(.039,.015,-.01),n=28,tag='crown')
        for s in [-1,1]:
            k.oval((s*.132,.014,.038),(.031,.045,.153),back if keeper else 0x413b3e,FUR,(.086,-s*.44,-.112*s),n=18,tag='eye mask')
            eye(k,s,(s*.138,.015,.118),.052,.0295,0xce8636 if keeper else 0xa88560,.829,.149,pupil=.499)
            brow(k,s,(s*.142,.053,.116),.081,back if keeper else 0x2e2728,.991,-.021,.013)
            for j in range(5):
                plume(k,(s*.105,.026,.119-.033*j),(s*(.116+.037*sin(j*3)),.054-.056*j,-.23-.029*j),.04 if not keeper else .058,
                     cool if keeper else 0xb1afa7,pale if j<3 else back,(s*.83,.3,.1),(.051*s,-.026,.018),True)
            if keeper:
                for j in range(4):
                   plume(k,(.061*s,.076,.038),((.064+.071*j)*s,.322-.069*j,-.495+.02*j),.078,back,0xe8c9bb,(s*.6,.9,.038),(.028*s,.02,.012),True,
                        lambda u,v,p:mix(0x6c356a,0xffdecf,smooth((v-.609+.089*cos(u*tau))*14)))
        for j in [-1,0,1]:
            plume(k,(j*.034,.073,.087),(j*.092,.197 if keeper else .083,-.321 if keeper else -.229),
                   .051,back if keeper else cool,pale,(0,1,0),(.024,.071 if keeper else .047,0),True)
        long_bill(k,.476 if keeper else .523,.082 if keeper else .058,pale if keeper else 0xb49c83,0x7e655f if keeper else 0x302930,0x956e63,.073 if keeper else .042,.004,keeper)
def lord_hash(k):crane(k,True)
def ash_watcher(k):crane(k,False)

def hawk_face(k,mode,red,tip,base):
    is_fork=mode=='fork'
    is_owl=mode=='watch'
    phoenix=mode in ('author','workshop')
    cream=0xffebd7 if not is_owl else 0xf1dfca
    def cowl(u,v,p):
        x,y,z=p
        color=mix(red,tip,smooth((.124-y-.192*z)*21.)*(1-max(0,z)*3))
        return mix(color,cream,smooth((z-.14-y*.56+.033*cos(u*tau*5))*36))
    def face(x,y,z,u,v):
        cheek=exp(-((abs(x)-.444)**2*34+y*y*21))
        return (x*(1+.111*max(-y,0)),y+.015*abs(x),z-max(z,0)*.099*cheek)
    k.oval((0,0,-.015),(.235,.218 if not is_fork else .202,.22),cowl,FUR,n=32,rows=23,carve=face,tag='feather crown')
    k.oval((0,-.107,.087),(.168,.122,.133),ramp(0xb89183,cream,cream),FUR,n=22,tag='white chin')
    for s in [-1,1]:
        a=.109 if not is_fork else .122
        k.oval((s*.117,.015,.122),(.097,.083,.064),cream,FUR,(.089,s*.568,0),n=19,tag='mask')
        eye(k,s,(s*a,.022,.171 if not is_fork else .16),.048 if is_owl else .053,
            .041 if phoenix else .045,0x894121 if not is_fork else 0x463565,.547 if not is_fork else .696,
            .21 if not is_fork else .079,lash=1,ink=0x391526,pupil=.51 if not is_fork else .67)
        if not is_fork:
            k.path([(s*x,y,z,w,h)for x,y,z,w,h in [
              (.022,.041,.223,0,0),(.062,.063,.204,.026,.021),(.133,.095,.171,.037,.033),(.198,.123,.135,.034,.022),(.277,.146,.059,0,0)]],
              ramp(base,cream if is_owl or mode=='workshop' else red,tip if not is_owl else cream),FUR,n=11,sub=3,tag='brows')
            k.path([(s*x,y,z,r)for x,y,z,r in [(.034,.032,.215,0),(.071,.053,.213,.007),(.119,.074,.198,.008),(.185,.083,.141,0)]],
              0x2e1a1c,INK,n=6,tag='brow stroke')
        else:brow(k,s,(s*.127,.094,.142),.062,red,.62,.002,.012)
        for j in range(6 if k.fine else 4):
            f=j/(5 if k.fine else 3)
            a=(s*(.109+.053*f),.066-.159*f,.134-.053*f)
            b=(s*(.313+.059*sin(f*4)),.12-.357*f,-.098-.079*sin(f*3))
            c=cream if .27<f<.62 else red if f<.55 else (red if phoenix else base)
            plume(k,a,b,.066,c,tip if f<.21 else c,(s*.41,.068,1),(.065*s,.025,.023),j%2==0)
        for j in range(4):
            x=.041+j*.041
            plume(k,(x*s,-.073,.178-.019*j),(s*(x+.103),-.252+.032*j,.104-.024*j),.046,cream,cream,(0,.1,1),(.019*s,.029,.034),True)
        for j in range(4):
            plume(k,(s*.069,.055,.028),((.329 if phoenix else .252)*s+.068*s*sin(j*2),(.267 if phoenix else .194)-.087*j,-.284-j*.02),.071,red,
                 tip if j<3 else cream,(.046*s,.47,.6),(.079*s,.016,.03),True)
    if phoenix or is_owl:
        for i in range(7 if k.fine else 4):
            d=i-3 if k.fine else 2*(i-1.5)
            f=d*.051
            t=.201+.161*exp(-.237*d*d)+.061*sin(1.52*d)
            if mode=="author": t+=.052+.039*sin(1.76*d)
            if is_owl: t-=.093
            blade=[(f*.7,.063,.154-.017*abs(d),0), (f,.172,.086,.071,.047),
                (f+.056*smooth(1.-abs(d)),.236+.055*cos(d*.92),-.021,.052,.036),
                (f*1.07-.057*cos(d),t-.033,-.154,.047,.021),
                (f*1.28+.061*cos(d),t,-.263+.036*cos(d*2),0)]
            k.tuft(blade,red if abs(d)<1.2 or i%2 else base,tip if abs(d)>1 else 0xf55c23,n=11,axis=(0,.66,.74))
            if is_owl and abs(d)<.5:
                k.tuft([(-.14,.154,.06,0),(-.056,.232,.09,.098,.042),(.091,.262,.071,.065,.029),
                         (.024,.338,.03,.043,.023),(.209,.439,-.148,0)],0x862220,0xe05228,n=11)
            if i%2==0:
                plume(k,(f*.56,.129,.153),(f*1.29+.075,.317-.027*abs(d),-.117),.037,
                    cream if i>1 else red,tip,(0,1,.547),(.014,.044,.033))
    else:
        for j in range(2):
            s=(-1,1)[j]
            a=(s*.062,.124,.009);b=(s*(.173+j*.091),.445-.079*j,-.395-.11*j)
            def pathdyed(u,v,pos):
                a=sin(tau*u)
                return mix(base if j==0 else red,0x80d7e1,smooth((.281+.24*sin(11*v)-abs(a-.34*cos(12*v)))*9))
            plume(k,a,b,.094,base,red,(s*.26,.68,.81),(.02*s,.103,.05),True,pathdyed)
            if k.fine:
                for f in [.33,.435,.537]:
                    x=Vector(a)*(1-f)+Vector(b)*f+Vector((s*.018,.117,.071))*(4*f*(1-f))
                    k.oval(tuple(x),(.006,.006,.006),0xffe0b4,TILE,n=8)
    span=.232 if not is_owl else .186
    long_bill(k,span,.088 if is_fork else .117,0xffdd9e if not is_owl else 0xdbb277,0xa95937,0xc18657,
            .061,.071 if is_fork else .006,not is_fork)
    if mode=='workshop':
        for dx in [0,.029]:
            k.line([(.121+dx,.141,.17-dx),(.164+dx,.079,.149-dx),(.187+dx,.027,.112-dx),(.221+dx,-.037,.103-dx)],.0037,0x95252a,INK,6)
        k.line([(.109,.028,.214),(.164,.063,.196),(.213,.075,.139)],.004,0x9d3a3d,INK,6)
    if mode=='author':
        brush(k,(.291,.14,.038),1.103,(-.102,.114,-.519),True)

def apron(k,orange):
    # Heavy work bib, pocket rolled over a carpenter's pencil and a mallet.
    for s in [-1,1]:
        k.path([(s*.147,.604,.197,0),(s*.134,.794,.211,.045,.019),
           (s*.192,.951,.109,.041,.023),(s*.17,.927,-.169,.046,.019),
           (s*.128,.552,-.298,.047,.021),(s*.102,.46,-.21,0)],ramp(0x7a3324,orange,0xc26745),SILK,n=10,sub=3)
        with k.frame((s*.157,.854,.208),1,(0,s*.29,-.14*s)):
            for j in (-1,1):
                k.line([(j*.045,.034,0),(j*.045,-.034,0)],.007,BRASS,GOLD)
                k.line([(.045,j*.034,0),(-.045,j*.034,0)],.007,BRASS,GOLD)
    k.oval((0,.539,.26),(.218,.259,.023),ramp(0x8d664f,0xcba984,0xffdbad),STRAW,(.109,0,0),n=26,power=.321,carve=lambda x,y,z,u,v:(x,.984*y,z-1.97*x*x),tag='apron')
    block(k,(0,.463,.29),(.109,.061,.007),0xb79068,STRAW,(.184,0,0),.32)
    for s in [-1,1]:
        pin(k,(.13*s,.722,.26),.018,0x8b734d,'bolt')
        k.line([(.182*s,.329,.275),(.182*s,.473,.243),(.182*s,.657,.226),(.181*s,.739,.213)],.003,0x80553f,WOOD,6)
    k.bone('work',(-.184,.59,.257),'hips')
    with k.frame((-.218,.632,.314),1.,(.011,-.19,.269)):
        k.line([(0,-.199,0),(0,.212,0)],.019,TEAK,WOOD,11)
        block(k,(0,.172,0),(.087,.035,.044),0x788198,GOLD,bevel=.41)
        block(k,(.077,.17,0),(.021,.041,.047),0xadb3b5,GOLD,bevel=.27)
        for j in range(3):k.ring((0,-.053-j*.027,0),.018,.003,0xe99642,WOOD,n=12,verts=5)

def semaphore(k,mode):
    work=mode=='workshop';fork=mode=='fork';author=mode=='author';watch=mode=='watch'
    red,tip,base={ 'fork':(0xdb3b2d,0xf8e8c4,0x192f53),'workshop':(0xe44c21,0xffb666,0x253454),
        'author':(0xca2731,0xf74937,0xffeadc),'watch':(0xb82926,0x263459,0x243b68)}[mode]
    featherlegs(k,0xc38043 if not author else 0x9a4731,0x633027)
    avian_breast(k,0xf4dfbe,base,red,0xfff2dc,slender=fork)
    for s in [-1,1]:
        bird_wing(k,s,0xb63822 if work else base,tip if not work else 0xffb257,
                  red if author or work else base,work or fork,bend=-.069*s)
    k.pick('hips')
    if work:
        shawl(k,0x213155,0x345186,False,-.058)
        apron(k,red)
    if author:
        shawl(k,0x5780bb,0xd8edff,False,.017)
        k.bone('work',(0,.63,.251),'hips')
        book(k,(.022,.637,.31),.85,0x25517f,True,(-.72,.11,.016))
        brush(k,(-.159,.693,.381),.698,(.059,.048,.73),True)
    if fork:
        k.path([(-.214,.491,-.124,0),(-.197,.545,.163,.043,.019),(-.027,.73,.269,.043,.014),
                (.167,.956,.126,.046,.017),(.186,.902,-.152,.044,.013),(-.017,.682,-.332,.042,.02),(-.191,.496,-.226,0)],0x142d47,SILK,n=11,sub=4)
        k.bone('work',(.128,.622,.219),'hips')
        with k.frame((.169,.654,.253),1,(-.139,.21,-.194)):
            for j in [0,1]:
                block(k,(.067*j,.047*j,-.018*j),(.091,.151,.009),0x7ec7d5 if j else 0xbfe7e8,STRAW,(0,.135*j,.225*j),.16)
            k.line([(-.064,-.081,.011),(.025,-.043,.012),(.032,.045,.013),(-.018,.082,.013),(.053,.114,.013)],.004,0x416c92,SATIN,n=6)
            k.oval((.053,.113,.015),(.009,.009,.004),0xb84734,INK,n=10)
            block(k,(.024,-.034,.013),(.132,.026,.016),0x21354e,SILK)
            block(k,(.034,-.036,.032),(.034,.028,.009),BRASS,GOLD)
            block(k,(.034,-.036,.042),(.024,.019,.005),0x212339,INK)
    if watch:
        shawl(k,0xa32222,0xe15227,False,.025,True)
        k.bone('work',(.247,.794,.159),'hips')
        with k.frame((.259,.654,.237),1,(.083,.058,.072)):
            k.ring((0,.131,0),.051,.006,BRASS,GOLD,(pi/2,0,0),n=18)
            for y in [-.094,.095]:
                block(k,(0,y,0),(.081,.015,.076),0x59342c,WOOD,bevel=.254)
            block(k,(0,0,0),(.066,.09,.065),ramp(0xdc8e31,0xffeb98,0xf08333),LIGHT,bevel=.23)
            for s in [-1,1]:
                for d in [-1,1]:
                    k.line([(s*.063,-.098,d*.067),(s*.065,.098,d*.065)],.007,0x4e2724,WOOD,7)
                k.line([(s*.063,-.075,.067),(-s*.066,.077,.067)],.005,0x462125,WOOD)
            k.oval((0,-.141,0),(.011,.041,.011),0x921b20,SILK,n=10)
    if not watch:
        for s in [-1,1]:
            k.pick('wing'+('L' if s<0 else 'R'))
            for j in range(4):
                x=s*(.176-.02*j);y=.573+j*.03
                z=.34+(.033 if author else .023)-.017*j
                if (fork and s<0)or(work and s>0):
                    x*=1.27;z-=.131
                plume(k,(s*.33,.659,.067),(x,y,z),.046,red if work or author else base,tip,
                      (0,1,.351),(.033*s,-.038,.038),True)
    k.pick('hips')
    k.oval((0,.987,.011),(.174,.198,.177),ramp(0xfeead5,red),FUR,n=22)
    k.bone('head',(0,.997,.026),'hips')
    with k.frame((0,1.192,.058),1.04,(-.082,-.28 if fork else .142,0)):
        hawk_face(k,mode,red,tip,base)

def first_instance(k):semaphore(k,'workshop')
def checkpoint(k):semaphore(k,'watch')
def fork_bird(k):semaphore(k,'fork')
def self_author(k):semaphore(k,'author')

def biyi(k):
    # One external eye and one outer wing on each body. The shared winter
    # mantle carries the cord, so a head movement never stretches the braid.
    k.bone('hips',(0,.347,-.029))
    pearl=0xfde5cb;bone=0xe6cab0;ink=0x593746
    for s in [-1,1]:
        rose=s<0
        col,tip,base=(0xcb696e,0xf6b09a,0x8e394b) if rose else (0x567398,0xa2b1cc,0x3e496b)
        x=.171*s
        with k.frame((x,.003,.035*s),.819,(0,.138*s,-.035*s)):
            for j in [-1,1]:
                k.pick('root')
                xx=.069*j
                k.path([(xx,.505,-.028,0),(xx,.36,-.024,.042),(xx,.18,-.054,.03),(xx,.065,.026,.019),(xx,.03,.05,0)],0x69413c,TILE,n=9,sub=3)
                claw(k,j,(xx,.001,.046),.71,0xbe7750)
            k.pick('hips')
            k.oval((0,.612,-.005),(.251,.353,.247),ramp(base,col,tip),FUR,(-.19,0,0),n=25)
            for i in range(-2,3):
                plume(k,(i*.042,.475,-.061),(i*.062,.139+.041*abs(i),-.443+.014*abs(i)),.071,col,tip,(0,.95,-.24),(.04*s,.045,-.08),True)
            bird_wing(k,s,col,tip,col,False,False,.978,'hips')
            k.pick('hips')
            k.path([(0,.661,.017,0),(0,.783,.063,.192,.165),(-s*.05,.932,.058,.138,.137),(-s*.098,1.121,.042,.137,.134),(-s*.113,1.177,.064,0)],
                   ramp(col,tip,pearl),FUR,n=20)
            for j in range(5):
                f=j/4
                plume(k,(s*.03,.987,.132),(s*(.026+f*.163),.641+f*.119,.227-f*.127),.051,col,pearl,(0,.17,1),(.019*s,.028,.071))
            k.bone('headRose' if rose else 'headSlate',(-.09*s,1.011,.046),'hips')
            with k.frame((-.14*s,1.188 if rose else 1.054,.057),1,(.017 if rose else .266,-s*.288,-.168*s if rose else -.222*s)):
                k.oval((0,0,0),(.213,.206,.215),ramp(pearl,tip,col),FUR,n=25)
                for i in range(4 if k.fine else 2):
                    f=i*.28
                    plume(k,(-s*.028,.076,.132),((.236+.036*sin(i))*s,.258-.07*f,-.12+.036*i),.047,col,tip,(0,.75,.45),(.017*s,.055,.035))
                    plume(k,(s*.059,-.058,.141),(s*(.091+.107*f),-.183-.041*f,.132-.096*f),.048,tip,pearl,(.22*s,0,.911),(.031*s,.016,.044))
                for j in range(6):
                    t=j/5
                    plume(k,(s*.089,.076-.126*t,.089),(s*(.254+.021*cos(t*pi)),.176-.311*t,-.143-.051*t),.052,
                        col if j<3 else tip,tip if j<3 else pearl,(s*.765,.19,.63),(.03*s,.019,.021),True)
                for j in range(3):
                    plume(k,(.041*s*j,.096,.068),(.227*s+.031*s*j,.319-.073*j,-.216+.016*j),.068,col,tip,(s*.42,1,.32),(.052*s,.045,.058),True)
                eye(k,s,(s*.105,.006,.181),.044,.046,0x682831 if rose else 0x384764,.47,.122,lash=3 if rose else 1)
                brow(k,s,(s*.117,.082,.156),.054,base,.442,-.008,.01)
                long_bill(k,.204,.073,0xde9566 if rose else 0x788093,0x662630 if rose else 0x242235,0xbd8b71,.021,0)
    k.pick('hips')
    for s in [-1,1]:
        k.tuft([(-s*.344,.661,-.063,0),(-s*.293,.644,.143,.139,.076),(-s*.096,.514,.252,.133,.055),
                (s*.149,.444,.243,.117,.038),(s*.334,.406,.088,.122,.064),(s*.377,.549,-.094,0)],0xb68c72,pearl,SILK,n=14)
        k.ring((.124*s,.486,.057),(.268,.202),.032,0xe1bca6,SILK,(.283,-.14*s,.273*s),n=26)
        for j in range(3):
            a=(.148*s,.545,.222)
            k.path([(a[0],a[1],a[2],0),(s*.244,.582,.212,.022,.023),(s*.323,.625+.019*j,.087,.019,.015),
                    (s*.318,.682,-.119,0)],bone,SILK,n=8)
    k.bone('work',(0,.511,.294),'hips')
    k.ring((0,.523,.339),.027,.006,0x97652e,GOLD,(pi/2,0,0),n=22)
    k.oval((0,.523,.344),(.011,.019,.016),0x80b3b0,TILE,n=14)
    for i,col in enumerate([0xa64045,0x466182,0xdda452]):
        def cord(j):
            x=j/24*2-1
            return (.291*x,.525+.109*x*x+.007*cos(j*.982+i*tau/3),.334-.102*x*x+.007*sin(j*.982+i*tau/3))
        k.line([cord(j) for j in range(25)],.0066,col,SILK,n=6,sub=1)
        k.tuft([(0,.541,.337,0),(.012*cos(i*3),.505,.347,.012,.012),(.036*sin(i*2),.457,.339,.011,.011),(.069*cos(i),.328,.287,0)],col,mix(col,pearl,.44),SILK,6)
    with k.frame((.168,.369,.265),1,(0,.33,-.42)):
        k.ring((0,0,0),.07,.008,BRASS,GOLD,(pi/2,0,0),n=25)
        k.ring((0,0,0),(.033,.072),.006,BRASS,GOLD,(pi/2,-.2,0),n=18)
        k.line([(-.087,0,0),(.088,0,0)],.006,BRASS,GOLD)
