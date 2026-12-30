"""contoh ikon app background terang: contoh.py <A|B|C|D,...> <res> <spp>"""
from lib import *
import sys
from shapely.geometry import LineString,Polygon
WARNA['emas']=('#ffb90f',.3,.2); WARNA['emasT']=('#ee7d00',.2,.3)
def bar(p,loc,s,teks=True,k=(.8,1.0,1.35)):
    """jongkong gemuk + tulisan GOLD di muka depan"""
    e=kosong((0,0,0),loc,p,s); j=jongkong(e); j.scale=k
    if teks: a=math.degrees(math.atan2(.22*.8*k[1],.62*k[2])); tulis('GOLD',.5,.03,'emasT',(0,-.472*k[1]-.005,0),(-a,0,0),e,b=.018)
def koin(r,t,p,loc=(0,0,0),rot=(0,0,0)):
    """syiling dengan 3 candle putih timbul"""
    e=kosong(rot,loc,p); syiling(r,t,e,lambang=False)
    for x,h,z,a,b in ((-.4,.34,-.14,.13,.13),(0,.5,.0,.15,.13),(.4,.42,.16,.13,.15)):
        kotak((r*.25,t*.42,r*h*1.4),'putih',(x*r,-t*.5,z*r),r=r*.08,p=e); kotak((r*.075,t*.34,r*(h*1.4+a+b+.12)),'putih',(x*r,-t*.5,z*r),r=r*.03,p=e)
def A():   # timbunan 3 jongkong
    p=kosong((16,0,-24))
    for x,z in ((-.98,-.42),(.98,-.42),(0,.43)): bar(p,(x,0,z),1.0)
def B(): koin(1.5,.55,kosong((8,0,-24)))   # syiling besar
def C():   # jongkong + anak panah naik
    p=kosong((12,0,-20)); bar(p,(0,0,-.95),1.35,k=(.92,1,1.1))
    g=LineString([(-1.2,.0),(-.42,.72),(.08,.28),(.86,1.12)]).buffer(.19,quad_segs=12).union(Polygon([(1.42,1.72),(.38,1.46),(1.16,.72)]).buffer(.05))
    bentuk(None,.42,'putih',(0,.1,0),b=.13,p=p,poli=g,bulat=.06)
def D():   # jongkong condong + syiling
    p=kosong((20,0,-26)); e=kosong((0,-14,0),(0,0,.1),p); bar(e,(0,0,0),1.45); koin(.68,.3,p,(.95,-1.1,-.72),(0,0,12))
if __name__=='__main__':
    import os; os.makedirs('out/contoh',exist_ok=True); res=int(sys.argv[2]); spp=int(sys.argv[3])
    for n in sys.argv[1].split(','): baru(res,spp); globals()[n](); muat(1.03); render(f'out/contoh/{n}.png')
