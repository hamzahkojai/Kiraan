"""Ikon 3D skrin Replay: warna lembut bergradien (indigo, lavender, putih, jingga ke pink), tepi bulat, matte.
    pip install bpy shapely pillow   (Python 3.13)
    python alat/ikon3d/ikon.py [nama,...]      render ke /tmp/ikon-replay dan jadikan alat/tambah/ikon-replay.webp
lib.py datang dari branch android-app (alat/ikon3d)."""
import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import lib
from lib import *
OUT='/tmp/ikon-replay'; n_=[0]
# gradien atas ke bawah
G=dict(ungu=('#a9a2ff','#5b4be0'),unguT=('#6f62ee','#3c2fb4'),lav=('#d9d5ff','#9d94fb'),putih=('#ffffff','#dcdcfb'),api=('#ffb04a','#ff4f9a'),jingga=('#ffc25c','#ff7a3d'),pink=('#ff8fb4','#f5428d'),biru=('#7cc8ff','#2f6bff'),hijau=('#7df0c0','#16b383'),gelap=('#5a50c8','#33288f'),perak=('#ffffff','#b9bbe6'))
def W(nama,z0=-1,z1=1,alpha=1):
    """bahan gradien ikut ketinggian dunia z1 (atas) ke z0 (bawah)"""
    n_[0]+=1; k=f'g{n_[0]}'; a,b=G[nama]; m=bpy.data.materials.new(k); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; p=n['Principled BSDF']
    g=n.new('ShaderNodeNewGeometry'); s=n.new('ShaderNodeSeparateXYZ'); r=n.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value=z0; r.inputs['From Max'].default_value=z1; c=n.new('ShaderNodeValToRGB'); c.color_ramp.interpolation='EASE'
    c.color_ramp.elements[0].color=hexc(b); c.color_ramp.elements[1].color=hexc(a); l.new(g.outputs['Position'],s.inputs[0]); l.new(s.outputs['Z'],r.inputs['Value']); l.new(r.outputs[0],c.inputs[0]); l.new(c.outputs[0],p.inputs['Base Color'])
    l.new(c.outputs[0],p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value=.16      # warna kekal cerah dalam bayang
    p.inputs['Roughness'].default_value=.42; p.inputs['Coat Weight'].default_value=.25; p.inputs['Coat Roughness'].default_value=.3; p.inputs['Subsurface Weight'].default_value=.1; p.inputs['Subsurface Radius'].default_value=(.2,.14,.2); p.inputs['Alpha'].default_value=alpha
    lib._m[k]=m; WARNA[k]=None; return k
def plat(w,h,d,mat,loc=(0,0,0),r=.3,b=.07,p=None,rot=(0,0,0)):
    """plat bertepi bulat menghadap depan"""
    from shapely.geometry import box
    k=r; return bentuk(None,d,mat,loc,rot,b,p,poli=box(-w/2+k,-h/2+k,w/2-k,h/2-k).buffer(k,quad_segs=24))
def A(rx=7,rz=-16,ry=0): return kosong((rx,ry,rz))
def kiraan():
    p=A(); plat(1.62,2.05,.5,W('ungu'),r=.42,b=.13,p=p); plat(1.2,.5,.14,W('putih',.3,.9),(0,-.28,.56),r=.16,b=.05,p=p)
    for i in range(2):
        for j in range(3): plat(.32,.36,.18,W('api',-.85,.1) if j==2 else W('putih',-.9,.1),(-.44+j*.44,-.29,-.1-i*.5),r=.13,b=.06,p=p)
def order():
    p=A(); plat(1.6,1.95,.3,W('putih'),(0,.1,.05),r=.36,b=.09,p=p); plat(.8,.34,.34,W('unguT',.7,1.15),(0,0,.95),r=.15,b=.08,p=p)
    for i,w in enumerate((.95,.6)): plat(w,.16,.1,W('lav',-.2,.7),((w-.95)/2,-.1,.48-i*.32),r=.07,b=.03,p=p)
    plat(1.12,1.12,.34,W('api',-1.05,.1),(.42,-.34,-.5),r=.5,b=.12,p=p); plat(.6,.17,.14,W('putih',-.8,0),(.42,-.55,-.5),r=.08,b=.05,p=p); plat(.17,.6,.14,W('putih',-.8,0),(.42,-.55,-.5),r=.08,b=.05,p=p)
def posisi():
    p=A(); plat(1.7,.9,.16,W('putih',0,.9),(.0,.22,.5),r=.2,b=.06,p=p,rot=(0,-5,0)); plat(1.66,.8,.16,W('api',-.1,.8),(.05,.04,.32),r=.2,b=.06,p=p,rot=(0,3,0))
    plat(2.05,1.4,.46,W('ungu',-.95,.55),(0,-.16,-.25),r=.4,b=.14,p=p); plat(.82,.56,.24,W('lav',-.6,.1),(.72,-.44,-.22),r=.26,b=.09,p=p); bola(.12,W('api',-.4,0),(.6,-.6,-.22),(1,.6,1),p)
def stats():
    p=A(8,-20)
    for x,h,m in ((-.72,1.05,'biru'),(0,1.55,'ungu'),(.72,2.1,'api')): plat(.56,h,.52,W(m,-1.05,-1.05+h),(x,0,-1.05+h/2),r=.24,b=.13,p=p)
def log():
    p=A(); plat(1.72,2.05,.36,W('ungu'),(.1,.14,0),r=.36,b=.1,p=p); plat(1.6,1.9,.26,W('putih'),(-.06,-.14,0),r=.3,b=.08,p=p)
    for i,m in enumerate(('api','biru','hijau')):
        z=.52-i*.52; bola(.155,W(m,z-.16,z+.16),(-.5,-.32,z),(1,.6,1),p); plat(.74 if i<2 else .5,.17,.12,W('lav',z-.2,z+.2),(.14 if i<2 else .02,-.3,z),r=.08,b=.04,p=p)
def lagi():
    p=A(8,-18)
    for x,z,m in ((-.54,.54,'ungu'),(.54,.54,'api'),(-.54,-.54,'biru'),(.54,-.54,'lav')): plat(.92,.92,.5,W(m,z-.5,z+.5),(x,0,z),r=.34,b=.14,p=p)
def potong():
    p=A(8,-12)
    for s in (-1,1):
        e=kosong((0,s*24,0),(0,-.1*s,.05),p); bentuk([(-.15,-.1),(.15,-.1),(.13,.75),(s*.02,1.3),(-.13,.75)],.16,W('perak',0,1.2),b=.05,p=e,bulat=.05)
        plat(.25,.6,.24,W('api',-1,.1),(0,0,-.25),r=.11,b=.08,p=e); o=gelang(.34,.13,W('api',-1.2,-.1),(0,0,-.85),p=e)
    bola(.13,W('ungu',-.1,.2),(0,-.3,.05),(1,.6,1),p)
def garis():
    p=A(6,-10); e=kosong((0,40,0),(.0,0,.0),p,1.12)
    plat(.56,1.3,.5,W('api',-.8,.8),(0,0,.05),r=.1,b=.09,p=e); plat(.58,.2,.52,W('perak',.3,1),(0,0,.76),r=.05,b=.04,p=e); plat(.56,.36,.5,W('ungu',.4,1.1),(0,0,.98),r=.17,b=.12,p=e)
    silinder(.05,.5,W('putih',-1.1,-.3),(0,0,-.8),(0,0,0),b=.02,p=e,r2=.27); silinder(.01,.17,W('gelap',-1.2,-.6),(0,0,-1.03),(0,0,0),b=.005,p=e,r2=.1)
def tarikh():
    p=A(); plat(1.95,1.85,.42,W('putih'),(0,0,-.1),r=.42,b=.12,p=p); plat(1.97,.66,.46,W('ungu',.3,.95),(0,-.02,.56),r=.3,b=.13,p=p)
    for x in (-.45,.45): plat(.2,.46,.24,W('lav',.6,1.2),(x,-.1,.92),r=.09,b=.06,p=p)
    plat(.8,.74,.22,W('api',-.85,.0),(.34,-.26,-.45),r=.28,b=.09,p=p)
    for x,z in ((-.52,-.26),(-.52,-.68)): plat(.34,.26,.12,W('lav',z-.3,z+.3),(x,-.22,z),r=.11,b=.04,p=p)
NAMA=['kiraan','order','posisi','stats','log','lagi','potong','garis','tarikh']
if __name__=='__main__':
    from PIL import Image
    os.makedirs(OUT,exist_ok=True)
    for n in (sys.argv[1].split(',') if len(sys.argv)>1 else NAMA):
        s=baru(384,128); lib._m.clear(); s.render.threads=os.cpu_count(); s.view_settings.exposure=.05; globals()[n](); muat(1.04); render(f'{OUT}/{n}.png')
    K=144; T=4; S=Image.new('RGBA',(K*len(NAMA),K))
    for i,n in enumerate(NAMA): S.paste(Image.open(f'{OUT}/{n}.png').convert('RGBA').resize((K-2*T,)*2,Image.LANCZOS),(i*K+T,T))
    f=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','tambah','ikon-replay.webp'); S.save(f,quality=92,method=6,alpha_quality=100); print(os.path.getsize(f)//1024,'KB')
