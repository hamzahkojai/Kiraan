from lib import *
import sys,time
A=lambda rx=12,rz=-22,ry=0: kosong((rx,ry,rz))
def garis(p,xs,z,y,mat,h=.09,d=.05): kotak((xs[1]-xs[0],d,h),mat,((xs[0]+xs[1])/2,y,z),r=.04,p=p)
def home():
    p=A(10,-28); kotak((1.5,1.2,1.1),'krim',(0,0,-.45),r=.12,p=p); bentuk([(-1.12,.0),(0,.98),(1.12,.0)],1.5,'merah',(0,0,.05),b=.13,p=p,bulat=.16); kotak((.42,.14,.7),'emas',(0,-.6,-.62),r=.06,p=p); kotak((.24,.3,.55),'krim',(.58,.2,.75),r=.06,p=p); bola(.05,'merahT',(.12,-.7,-.62),p=p)
def target():
    p=A(6,-30)
    for r,m,y in ((1.05,'merah',0),(.8,'krim',-.1),(.55,'merah',-.18),(.3,'krim',-.26),(.13,'merah',-.32)): silinder(r,.3,m,(0,y,0),b=.07,p=p)
    q=kosong((0,0,0),(0,-.45,0),p); e=kosong((24,-38,-14),p=q); tiub([(0,.1,0),(0,-1.5,0)],.05,'emas',p=e,halus=False)
    for a in (0,120,240): kotak((.34,.42,.05),'hijau',(.17*math.cos(R(a)),-1.45,.17*math.sin(R(a))),(0,-a,0),r=.02,p=e)
def jurnal():
    p=A(12,-26); kotak((1.5,.42,1.95),'hijau',r=.12,p=p); kotak((1.4,.3,1.82),'krim',(.09,0,0),r=.05,p=p); kotak((1.5,.1,1.95),'hijau',(0,-.2,0),r=.05,p=p); kotak((.28,.46,1.98),'hijauT',(-.64,0,0),r=.1,p=p); kotak((.75,.08,.34),'emas',(.16,-.25,.42),r=.03,p=p); kotak((.16,.06,.75),'merah',(.42,-.05,-1.1),r=.03,p=p)
def cari(plus=False):
    p=A(8,-18); g=kosong((0,0,0),(-.18,0,.2),p); gelang(.72,.15,'emas',p=g); silinder(.68,.1,'kaca',b=.04,p=g); e=kosong((0,-45,0),(-.18,0,.2),p); silinder(.13,.34,'perak',(0,0,-1.0),(0,0,0),b=.04,p=e); silinder(.2,.85,'hijau' if not plus else 'merah',(0,0,-1.5),(0,0,0),b=.12,p=e)
    if plus: kotak((.62,.16,.17),'hijau',(0,-.1,0),r=.07,p=g); kotak((.17,.16,.62),'hijau',(0,-.1,0),r=.07,p=g)
def zoom(): cari(True)
def gear(mat='perak'):
    p=A(10,-28); P=[]
    for i in range(8):
        c=i*45
        for a,r in ((-14,.8),(-9,1.08),(9,1.08),(14,.8)): P.append((r*math.cos(R(c+a)),r*math.sin(R(c+a))))
    L=[(.36*math.cos(R(a)),.36*math.sin(R(a))) for a in range(0,360,8)][::-1]; bentuk(P,.52,mat,b=.1,p=p,lubang=[L],bulat=.07); gelang(.44,.1,'emas',(0,-.24,0),p=p); gelang(.44,.1,'emas',(0,.24,0),p=p)
def pin(k='krim',k2='kelabu'):
    p=kosong((22,38,-16)); silinder(.62,.22,k,(0,0,.92),(0,0,0),b=.1,p=p); silinder(.42,.7,k,(0,0,.5),(0,0,0),b=.08,p=p,r2=.34); silinder(.72,.22,k,(0,0,.08),(0,0,0),b=.1,p=p); silinder(.075,.95,'perak',(0,0,-.42),(0,0,0),b=.01,p=p,r2=.07); silinder(.0,.22,'perak',(0,0,-.99),(0,0,0),b=.005,p=p,r2=.072)
def pinf(): pin('merah','merahT')
def image():
    p=A(8,-22); kotak((2.0,.24,1.6),'krim',r=.14,p=p); kotak((1.7,.08,1.3),'langit',(0,-.12,0),r=.05,p=p); bola(.21,'emas',(.42,-.2,.3),(1,.5,1),p); bentuk([(-.85,-.65),(-.85,-.3),(-.32,.22),(.25,-.4),(.25,-.65)],.12,'hijau',(0,-.2,0),b=.04,p=p,bulat=.08); bentuk([(-.1,-.65),(.42,-.08),(.85,-.45),(.85,-.65)],.12,'hijauT',(0,-.25,0),b=.04,p=p,bulat=.08)
def images():
    p=A(8,-22); kotak((1.7,.16,1.35),'emas',(.2,.35,.28),(0,8,0),r=.12,p=p); q=kosong((0,-3,0),(-.12,-.05,-.14),p,.9); kotak((2.0,.24,1.6),'krim',r=.14,p=q); kotak((1.7,.08,1.3),'langit',(0,-.12,0),r=.05,p=q); bola(.21,'emas',(.42,-.2,.3),(1,.5,1),q); bentuk([(-.85,-.65),(-.85,-.3),(-.32,.22),(.25,-.4),(.25,-.65)],.12,'hijau',(0,-.2,0),b=.04,p=q,bulat=.08); bentuk([(-.1,-.65),(.42,-.08),(.85,-.45),(.85,-.65)],.12,'hijauT',(0,-.25,0),b=.04,p=q,bulat=.08)
def camera():
    p=A(10,-26); kotak((2.0,.72,1.3),'krim',(0,0,-.1),r=.2,p=p); kotak((2.02,.74,.34),'merah',(0,0,-.32),r=.06,p=p); kotak((.72,.55,.34),'krim',(0,0,.62),r=.1,p=p); silinder(.55,.36,'emas',(0,-.45,-.1),b=.08,p=p); silinder(.42,.4,'gelap',(0,-.5,-.1),b=.05,p=p); bola(.33,'biru',(0,-.62,-.1),(1,.4,1),p); bola(.08,'putih',(-.12,-.77,.04),(1,.4,1),p); silinder(.14,.16,'merah',(-.68,0,.6),(0,0,0),b=.05,p=p); bola(.09,'kuning',(.74,-.36,.32),(1,.5,1),p)
def bintangE(mat='emas',lub=False):
    p=A(10,-24); P=bintang(5,1.1,.56); bentuk(P,.5,mat,b=.17,p=p,bulat=.16,lubang=[[(x*.46,y*.46) for x,y in P][::-1]] if lub else None)
def star(): bintangE('perak')
def starf(): bintangE('emas')
def cal():
    p=A(10,-24); kotak((1.9,.42,1.8),'krim',(0,0,-.08),r=.16,p=p); kotak((1.92,.46,.55),'merah',(0,0,.64),r=.16,p=p)
    for x in (-.55,0,.55): gelang(.17,.055,'perak',(x,-.02,.94),(0,90,0),p)
    for i in range(3):
        for j in range(4): kotak((.27,.1,.25),'emas' if (i,j)==(1,2) else 'navy' if (i*4+j)%5 else 'hijau',(-.6+j*.4,-.22,.12-i*.36),r=.05,p=p)
def folder(buka=False):
    p=A(14,-24); bentuk([(-1.05,-.75),(-1.05,.78),(-.98,.86),(-.3,.86),(-.1,.62),(1.05,.62),(1.05,-.75)],.16,'emasT',(0,.24,0),b=.05,p=p,bulat=.1); kotak((1.75,.08,1.2),'krim',(.02,.06,.06),(0,-3,0),r=.05,p=p); kotak((1.7,.08,1.15),'putih',(-.02,-.06,.0),(0,2,0),r=.05,p=p); q=kosong((22 if buka else 9,0,0),(0,-.16,-.75),p); bentuk([(-1.08,0),(-1.08,1.12),(1.08,1.12),(1.08,0)],.2,'emas',b=.08,p=q,bulat=.13)
def folderO(): folder(True)
def bell(m='emas'):
    p=kosong((8,14,-20)); prof=[(0,1.0),(.2,.99),(.42,.86),(.55,.55),(.62,.1),(.72,-.25),(.98,-.52),(1.0,-.64),(.9,-.7),(0,-.7)]
    me=bpy.data.meshes.new('b'); n=72; V=[];F=[]
    for i in range(n):
        for r,z in prof: V.append((r*math.cos(2*math.pi*i/n),r*math.sin(2*math.pi*i/n),z))
    K=len(prof)
    for i in range(n):
        for j in range(K-1): a=i*K+j; b=((i+1)%n)*K+j; F.append((a,a+1,b+1,b))
    me.from_pydata(V,[],F); o=bpy.data.objects.new('b',me); mm=o.modifiers.new('w','WELD'); mm.merge_threshold=.001; ss=o.modifiers.new('s','SUBSURF'); ss.levels=ss.render_levels=2; licin(o); reg(o,m,p=p,loc=(0,0,0),rot=(0,0,0)); gelang(.16,.06,m,(0,0,1.1),(90,0,0),p); bola(.24,'emasT' if m=='emas' else 'kelabu',(0,0,-.78),p=p)
def mute():
    bell('kelabu'); tiub([(-.95,-1.4,.95),(.95,-1.4,-.95)],.13,'merah',halus=False)
def pensel(p,loc,rot,s=1):
    e=kosong(rot,loc,p,s); silinder(.2,1.5,'emas',(0,0,.1),(0,0,0),b=.03,p=e,v=6); silinder(.21,.18,'perak',(0,0,.92),(0,0,0),b=.03,p=e); silinder(.2,.26,'merah',(0,0,1.12),(0,0,0),b=.08,p=e); silinder(.03,.42,'krim',(0,0,-.85),(0,0,0),b=.005,p=e,r2=.195); silinder(.005,.13,'gelap',(0,0,-1.03),(0,0,0),b=.002,p=e,r2=.066)
def note():
    p=A(10,-22); kotak((1.6,.24,1.95),'krim',(-.12,0,0),r=.13,p=p); kotak((1.62,.27,.34),'hijau',(-.12,0,.82),r=.1,p=p)
    for i in range(4): garis(p,(-.68,.42 if i<3 else .0),.38-i*.32,-.13,'kelabu')
    pensel(p,(.62,-.42,-.18),(0,34,0),.92)
def pencil(): p=A(8,-16); pensel(p,(0,0,0),(0,42,0),1.15)
def news():
    p=A(10,-24); kotak((.5,.24,1.6),'kelabu',(.85,.08,-.12),r=.1,p=p); kotak((1.75,.26,1.95),'krim',(-.1,0,0),r=.1,p=p); garis(p,(-.75,.55),.68,-.14,'gelap',.2); kotak((.62,.08,.55),'merah',(-.45,-.14,.14),r=.05,p=p)
    for i in range(2): garis(p,(.02,.55),.28-i*.28,-.14,'kelabu')
    for i in range(3): garis(p,(-.75,.55 if i<2 else .1),-.34-i*.23,-.14,'kelabu')
def clip():
    p=A(10,-22); kotak((1.65,.24,2.0),'emas',r=.16,p=p); kotak((1.35,.1,1.66),'krim',(0,-.14,-.08),r=.06,p=p); kotak((.78,.3,.3),'perak',(0,-.12,.88),r=.1,p=p); gelang(.15,.06,'perak',(0,-.12,1.06),p=p)
    for i in range(3): bola(.09,'hijau',(-.44,-.22,.4-i*.42),(1,.5,1),p); garis(p,(-.2,.5),.4-i*.42,-.2,'kelabu')
def calc():
    p=A(12,-26); kotak((1.55,.4,2.05),'krim',r=.18,p=p); kotak((1.2,.1,.5),'hijau',(0,-.2,.6),r=.07,p=p)
    for i in range(3):
        for j in range(3): kotak((.3,.14,.27),'emas' if j==2 else 'navy',(-.42+j*.42,-.22,.1-i*.38),r=.07,p=p)
def jamM(p,rim='emas',r=1.0):
    silinder(r,.38,rim,b=.12,p=p); silinder(r*.8,.42,'krim',b=.05,p=p)
    for a in (0,90,180,270): kotak((.07,.06,.16),'kelabu',(r*.64*math.sin(R(a)),-.21,r*.64*math.cos(R(a))),(0,a,0),r=.02,p=p)
    kotak((.11,.08,.52),'gelap',(0,-.25,.2),r=.04,p=p); kotak((.1,.08,.42),'merah',(.17,-.28,.0),(0,90,0),r=.04,p=p); bola(.1,'gelap',(0,-.26,0),(1,.6,1),p)
def history(): jamM(A(8,-24))
def alarm():
    p=A(8,-20); jamM(p,'merah',.88)
    for s in (-1,1): e=kosong((0,s*36,0),p=p); bola(.34,'emas',(0,0,1.0),(1,1,.62),e); silinder(.09,.4,'emas',(s*0,0,-1.0),(0,0,0),b=.05,p=e)
def globe():
    p=A(16,-20); bola(.95,'biru',p=p)
    for a,b,s in ((-.5,.45,.42),(.2,.62,.3),(.38,-.1,.44),(-.3,-.45,.36),(.62,.3,.22),(-.75,-.05,.25)):
        z=math.sqrt(max(.01,.9-a*a-b*b)); bola(s,'hijau',(a*.82,-z*.72,b*.82),(1,.75,.8),p)
def cloud():
    p=A(8,-18)
    for x,z,r in ((-.72,-.2,.5),(0,.18,.72),(.72,-.12,.55),(-.3,-.34,.42),(.3,-.36,.44)): bola(r,'putih',(x,0,z),(1,.85,1),p)
    panah('hijau',.95,.26,.68,.42,.24,(0,-.86,-.1),p=p,b=.07)
def phone():
    p=A(10,-28); kotak((1.15,.24,2.1),'navy',r=.2,p=p); kotak((.98,.1,1.88),'langit',(0,-.1,0),r=.12,p=p)
    for x,h,z,m in ((-.28,.5,-.25,'merah'),(.0,.62,-.02,'hijau'),(.28,.75,.28,'hijau')): kotak((.17,.12,h),m,(x,-.18,z),r=.05,p=p); kotak((.05,.08,h+.32),m,(x,-.17,z),r=.02,p=p)
def trash():
    p=A(14,-24); silinder(.62,1.45,'merah',(0,0,-.3),(0,0,0),b=.1,p=p,r2=.78); silinder(.9,.2,'merah',(0,0,.55),(0,0,0),b=.08,p=p); kotak((.5,.22,.2),'merahT',(0,0,.73),r=.07,p=p)
    for a in (-38,0,38): e=kosong((0,0,a),p=p); kotak((.12,.1,.95),'krim',(0,-.72,-.32),(-6,0,0),r=.045,p=e)
def baki(m,atas):
    p=A(10,-20); q=[(-1.0,-.95),(1.0,-.95),(1.0,-.2),(.66,-.2),(.66,-.6),(-.66,-.6),(-.66,-.2),(-1.0,-.2)]; bentuk(q,.42,'krim',b=.09,p=p,bulat=.1); panah(m,1.45,.42,1.05,.68,.4,(0,-.02,.33),(0,0 if atas else 180,0),p)
def save(): baki('hijau',False)
def upload(): baki('emas',True)
def chart():
    p=A(10,-24); candle(.75,.44,'merah',(.26,.26),(-.68,0,-.28),p); candle(.9,.44,'hijau',(.28,.28),(0,0,.0),p); candle(1.05,.44,'hijau',(.28,.28),(.68,0,.34),p)
def emas(): p=kosong((24,0,-34)); jongkong(p,(0,.42,-.5),s=.86); jongkong(p,(0,-.62,-.5),s=.86); jongkong(p,(0,-.1,.06),s=.86)
def coin(): syiling(1.0,.34,A(8,-28))
def coffee():
    p=A(16,-22); silinder(.62,1.1,'krim',(0,0,-.1),(0,0,0),b=.12,p=p,r2=.8); silinder(.66,.1,'coklat',(0,0,.43),(0,0,0),b=.02,p=p); gelang(.34,.11,'krim',(.86,0,-.02),(90,0,0),p); silinder(1.05,.14,'emas',(0,0,-.72),(0,0,0),b=.06,p=p)
def bolt(): bentuk([(.18,1.15),(-.72,-.12),(-.08,-.12),(-.28,-1.15),(.74,.26),(.1,.26),(.52,1.15)],.46,'kuning',b=.13,p=A(8,-24),bulat=.1)
def fire():
    p=A(8,-20); f=lambda s,dx=0,dz=0:[(dx+s*x,dz+s*z) for x,z in ((0,-1.0),(-.55,-.88),(-.86,-.4),(-.74,.12),(-.44,.42),(-.36,.12),(-.12,.6),(.1,1.2),(.42,.72),(.78,.22),(.88,-.36),(.56,-.86))]
    bentuk(f(1),.5,'jingga',b=.13,p=p,bulat=.09); bentuk(f(.56,.04,-.38),.3,'kuning',(0,-.24,0),b=.08,p=p,bulat=.07)
def spark():
    p=A(6,-16)
    for x,z,s in ((-.22,-.12,.95),(.74,.68,.42),(.68,-.72,.32)): bentuk([(x+(s*1.12 if i%2==0 else s*.36)*math.sin(R(i*45)),z+(s*1.12 if i%2==0 else s*.36)*math.cos(R(i*45))) for i in range(8)],.36*s+.08,'emas',b=.075*s,p=p,bulat=.02*s)
def filter_():
    p=A(16,-18); silinder(.16,1.0,'emas',(0,0,.12),(0,0,0),b=.03,p=p,r2=.98); silinder(1.02,.2,'emas',(0,0,.66),(0,0,0),b=.08,p=p); silinder(.86,.1,'emasT',(0,0,.74),(0,0,0),b=.02,p=p); silinder(.2,.75,'perak',(0,0,-.68),(0,0,0),b=.05,p=p)
def disk():
    p=A(10,-24); bentuk([(-.95,-.95),(-.95,.95),(.6,.95),(.95,.6),(.95,-.95)],.34,'hijau',b=.09,p=p,bulat=.1); kotak((1.0,.1,.58),'perak',(-.1,-.17,.62),r=.05,p=p); kotak((.22,.1,.4),'hijauT',(.18,-.22,.62),r=.03,p=p); kotak((1.35,.1,.85),'krim',(0,-.17,-.42),r=.06,p=p)
    for i in range(2): garis(p,(-.45,.45),-.28-i*.28,-.23,'kelabu')
def deck():
    p=A(8,-18)
    for i,(a,m) in enumerate(((22,'merah'),(4,'emas'),(-14,'krim'))): e=kosong((0,a,0),(0,.3-i*.24,-.9),p); kotak((1.15,.14,1.65),m,(0,0,.9),r=.14,p=e)
    for x,h,z,m in ((-.22,.42,.72,'merah'),(.02,.5,.92,'hijau'),(.26,.58,1.12,'hijau')): kotak((.15,.1,h),m,(x,-.1,z),r=.04,p=e)
def stack():
    p=kosong((28,0,-45))
    for z,m in ((-.55,'emas'),(0,'krim'),(.55,'hijau')): kotak((1.6,1.6,.3),m,(0,0,z),r=.13,p=p)
def warn():
    p=A(8,-22); bentuk([(0,1.05),(-1.15,-.88),(1.15,-.88)],.42,'kuning',b=.13,p=p,bulat=.3); kotak((.22,.16,.68),'gelap',(0,-.24,.08),r=.08,p=p); bola(.14,'gelap',(0,-.24,-.52),(1,.7,1),p)
def semakan(p,y,s=1,m='putih'): bentuk([(-.55*s,.02*s),(-.36*s,.22*s),(-.12*s,-.03*s),(.38*s,.47*s),(.58*s,.27*s),(-.12*s,-.45*s)],.3,m,(0,y,0),b=.07,p=p,bulat=.07)
def silang(p,y,s,m,d=.3):
    from shapely.geometry import box; from shapely.affinity import rotate as ro; q=box(-.75*s,-.18*s,.75*s,.18*s); bentuk(None,d,m,(0,y,0),b=.1*s,p=p,bulat=.12*s,poli=ro(q,45).union(ro(q,-45)))
def ok(): p=A(8,-24); silinder(1.0,.4,'hijau',b=.13,p=p); semakan(p,-.24)
def err(): p=A(8,-24); silinder(1.0,.4,'merah',b=.13,p=p); silang(p,-.22,.72,'putih',.24)
def check(): semakan(A(8,-22),0,1.8,'hijau')
def x(): silang(A(8,-22),0,1.3,'merah',.42)
def xk(): silang(A(8,-22),0,1.3,'krim',.42)
def dawn():
    p=A(6,-16); bola(.62,'emas',(0,0,.02),(1,.8,1),p)
    for a in range(0,181,36): e=kosong((0,-a,0),(0,0,.02),p); kotak((.36,.2,.17),'jingga',(1.0,0,0),r=.08,p=e)
    kotak((2.3,.75,.3),'hijau',(0,0,-.55),r=.13,p=p); kotak((1.5,.6,.24),'hijauT',(0,0,-.88),r=.1,p=p)
def tap():
    p=kosong((8,-12,-14)); kotak((1.05,.62,.95),'krim',(.12,0,-.35),r=.26,p=p); tiub([(-.22,-.05,-.1),(-.22,-.05,.98)],.21,'krim',p=p,halus=False)
    for x,z in ((.18,.28),(.5,.18)): tiub([(x,-.12,-.1),(x,-.12,z)],.19,'krim',p=p,halus=False)
    tiub([(-.3,-.1,-.55),(-.66,-.16,-.1)],.18,'krim',p=p); kotak((.98,.66,.36),'emas',(.12,0,-.95),r=.12,p=p); gelang(.42,.07,'hijau',(-.22,-.05,.98),p=p)
def tall(): panah2('emas',2.2,.42,1.1,.7,.4,p=A(8,-24))
def horiz(): panah2('emas',2.2,.42,1.1,.7,.4,rot=(0,90,0),p=A(12,-14))
def sort(): p=A(8,-22); panah('hijau',1.9,.36,.95,.62,.36,(-.52,0,.05),p=p); panah('merah',1.9,.36,.95,.62,.36,(.52,0,-.05),(0,180,0),p)
def regang():
    p=A(12,-20)
    for a in (0,90,180,270): e=kosong((0,a,0),p=p); panah('emas',.86,.3,.8,.52,.34,(0,0,.68),p=e,b=.08)
    bola(.2,'krim',p=p)
def full():
    p=A(10,-22)
    for a in (0,90,180,270): e=kosong((0,a,0),p=p); bentuk([(.28,1.0),(1.0,1.0),(1.0,.28),(.7,.28),(.7,.7),(.28,.7)],.34,'emas',b=.08,p=e,bulat=.09)
def chev(a,m='krim'): bentuk([(-1.0,-.32),(0,.62),(1.0,-.32),(.72,-.62),(0,.06),(-.72,-.62)],.4,m,(0,0,0),(0,a,0),b=.11,p=A(10,-14),bulat=.12)
def up(): chev(0)
def down(): chev(180)
def right(): chev(90)
def left(): chev(-90)
def undo(): lengkung(-60,215,.72,.17,'emas',A(8,-18))
def redo(): p=A(8,-18); lengkung(240,-35,.72,.17,'emas',p)
def back(): p=A(8,-18); tiub([(-.55,0,.35),(.35,0,.35),(.82,0,-.1),(.35,0,-.62),(-.3,0,-.62)],.17,'emas',p=p); bentuk([(-1.1,.35),(-.45,.92),(-.45,-.22)],.36,'emas',b=.08,p=p,bulat=.1)
def sync(): p=A(8,-18); lengkung(20,165,.78,.16,'hijau',p); lengkung(200,345,.78,.16,'emas',p)
def rot(): p=A(8,-20); kotak((.95,.24,1.35),'krim',(0,0,0),(0,28,0),r=.13,p=p); lengkung(75,-10,1.12,.11,'emas',p,k=1.1); lengkung(255,170,1.12,.11,'emas',p,k=1.1)
def book():
    p=kosong((38,0,-14))
    for s in (-1,1):
        e=kosong((0,s*13,0),p=p); kotak((1.12,.16,1.55) if 0 else (1.12,1.55,.14),'hijau',(s*.58,0,-.12),r=.06,p=e); kotak((1.04,1.42,.24),'krim',(s*.55,0,.03),r=.1,p=e)
        for i in range(3): kotak((.62,.09,.05),'kelabu' if (s<0 or i) else 'emas',(s*.58,.38-i*.34,.16),r=.02,p=e)
    kotak((.16,1.0,.05),'merah',(.22,-.42,.2),r=.02,p=p)
def pinch(): tap()
def poster(): image()
def gift():
    p=A(14,-28); kotak((1.5,1.3,1.1),'hijau',(0,0,-.38),r=.12,p=p); kotak((1.7,1.5,.38),'hijau',(0,0,.3),r=.1,p=p); kotak((.34,1.36,1.14),'emas',(0,0,-.38),r=.05,p=p); kotak((.36,1.56,.42),'emas',(0,0,.3),r=.05,p=p)
    for s in (-1,1): e=kosong((0,s*38,0),(0,0,.5),p); gelang(.28,.1,'emas',(0,0,.34),(90,0,0),e)
def lain(): gear()
NAMA=['home','target','jurnal','cari','zoom','gear','pin','pinf','image','images','camera','star','starf','cal','folder','folderO','bell','mute','note','pencil','news','clip','calc','history','alarm','globe','cloud','phone','trash','save','upload','chart','emas','coin','coffee','bolt','fire','spark','filter_','disk','deck','stack','warn','ok','err','check','x','xk','dawn','tap','tall','horiz','sort','regang','full','up','down','right','left','undo','redo','back','sync','rot','book','gift']
if __name__=='__main__':
    res=int(sys.argv[1]); spp=int(sys.argv[2]); L=sys.argv[3].split(',') if len(sys.argv)>3 else NAMA; d=sys.argv[4] if len(sys.argv)>4 else 'out/i'; os.makedirs(d,exist_ok=True); t=time.time()
    for n in L:
        try: baru(res,spp); globals()[n](); muat(1.05); render(f'{d}/{n}.png'); print('OK',n,round(time.time()-t),flush=True)
        except Exception as e: print('RALAT',n,repr(e)[:200],flush=True)
