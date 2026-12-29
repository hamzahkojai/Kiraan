from lib import *
import sys,math,os
def susun(yaw=-24):
    """susunan ikon app: candle merah & hijau di belakang, jongkong GOLD, syiling depan"""
    p=kosong((13,0,yaw)); W=.66; T={}
    T['merah']=candle(1.02,W,'merah',(.24,0),(-.84,.56,.04),p); T['hijau']=candle(1.78,W,'hijau',(.3,0),(-.04,.56,.46),p)
    j=jongkong(p,(-.08,-.12,-.76),(0,0,0),1.24); T['jongkong']=j
    a=math.degrees(math.atan2(.22*.8,.62)); tulis('GOLD',.43,.02,'emasT',(-.46,-.12-(.56+.0)*1.24+.115,-.76-.0),(-a,0,0),p).parent=p
    c=syiling(.66,.25,p,(1.12,-.9,-.5),(0,0,12)); T['syiling']=c; return p,T
def anak(o): 
    L=[o]; 
    for c in o.children: L+=anak(c)
    return L
def kam(): s=bpy.context.scene; s.camera.location=(.1,-12.5,.28); s.camera.data.lens=118
if __name__=='__main__':
    os.makedirs('out/hero',exist_ok=True); m=sys.argv[1]
    if m=='penuh': baru(1024,96,persp=118); susun(); kam(); render('out/hero/penuh.png')
    if m=='lapis':   # setiap bahagian berasingan, kamera sama, untuk animasi pembuka
        for n in (sys.argv[2].split(',') if len(sys.argv)>2 else ('merah','hijau','jongkong','syiling')):
            baru(840,56,persp=118); p,T=susun(); kam(); simpan=set(x.name for x in anak(T[n]))
            for o in bpy.context.scene.objects:
                if o.type in ('MESH','CURVE','FONT'):
                    if o.name not in simpan and not (n=='jongkong' and o.type=='FONT'): o.hide_render=True
            render(f'out/hero/{n}.png')
    if m=='pusing':
        for i in range(16):
            baru(840,32,persp=118); p,T=susun(); kam(); c=T['syiling']; simpan=set(x.name for x in anak(c)); c.rotation_euler[2]+=R(-i*180/16)
            for o in bpy.context.scene.objects:
                if o.type in ('MESH','CURVE','FONT') and o.name not in simpan: o.hide_render=True
            s=bpy.context.scene; s.render.use_border=True; s.render.use_crop_to_border=False; s.render.border_min_x,s.render.border_max_x,s.render.border_min_y,s.render.border_max_y=.42,.98,.0,.5; render(f'out/hero/pusing{i:02d}.png')
    if m=='tajuk':
        for n,t,mm in (('t1','KIRAAN','krim'),('t2','GOLD','emas')):
            baru(100,72); s=bpy.context.scene; s.render.resolution_x=1200; s.render.resolution_y=330; p=kosong((7,0,-7)); tulis(t,1.0,.12,mm,p=p,b=.034,jarak=1.1,kurus=.03); muat(1.0); w=s.camera.data.ortho_scale; s.camera.data.ortho_scale=w*1.05; render(f'out/hero/{n}.png')
