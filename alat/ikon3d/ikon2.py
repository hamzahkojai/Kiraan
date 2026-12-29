from ikon import *
def moon():
    from shapely.geometry import Point
    p=A(8,-24); bentuk(None,.5,'kuning',b=.16,p=p,bulat=.12,poli=Point(0,0).buffer(1.0,quad_segs=48).difference(Point(.5,.34).buffer(.82,quad_segs=48)))
    bentuk([(.62+(.26 if i%2==0 else .09)*math.sin(R(i*45)),.42+(.26 if i%2==0 else .09)*math.cos(R(i*45))) for i in range(8)],.16,'krim',b=.02,p=p)
def sun():
    p=A(8,-20); bola(.58,'emas',(0,0,0),(1,.85,1),p)
    for a in range(0,360,45): e=kosong((0,a,0),p=p); kotak((.36,.22,.2),'jingga',(.98,0,0),r=.09,p=e)
def fd(bahagian):
    p=A(10,0); B=[bentuk([(-1.05,-.75),(-1.05,.78),(-.98,.86),(-.3,.86),(-.1,.62),(1.05,.62),(1.05,-.75)],.18,'emasT',(0,.24,0),b=.05,p=p,bulat=.1)]
    q=kosong((6,0,0),(0,-.16,-.75),p); F=[bentuk([(-1.08,0),(-1.08,1.0),(1.08,1.0),(1.08,0)],.24,'emas',b=.09,p=q,bulat=.13)]; muat(1.02)
    for o in (F if bahagian=='B' else B): o.hide_render=True
if __name__=='__main__':
    d='out/f'
    for n,f in (('moon',moon),('sun',sun)): baru(288,56); f(); muat(1.05); render(f'{d}/{n}.png')
    for b in 'BF': baru(288,56); fd(b); render(f'{d}/fd{b}.png')
    # syiling berpusing: 16 bingkai untuk 180 darjah (dua-dua muka sama)
    for i in range(16): baru(160,40); syiling(1.0,.34,A(8,-28+i*180/16)); s=bpy.context.scene; s.camera.location.x=0; s.camera.location.z=0; s.camera.data.ortho_scale=2.12; render(f'{d}/spin{i:02d}.png')
