"""ikon app semua saiz: syiling emas atas oren. Jalankan dulu: contoh.py B 768 48"""
from PIL import Image,ImageDraw,ImageFilter
from contoh_susun import latar
import os
A=os.path.abspath(os.path.join(os.path.dirname(__file__),'../..')); W=A+'/www/'; RS=A+'/android/app/src/main/res/'
H=Image.open('out/contoh/B.png').convert('RGBA'); H=H.crop(H.getbbox())
def pasang(n,sk,bg=True,sud=None):
    N=n*4 if n<256 else n*2; b=latar(N,'oren') if bg else Image.new('RGBA',(N,N)); s=N*sk/max(H.size); h=H.resize((round(H.width*s),round(H.height*s)),Image.LANCZOS); p=((N-h.width)//2,(N-h.height)//2)
    sh=Image.new('RGBA',(N,N)); sh.paste((110,10,20,120),(p[0],p[1]+round(N*sk*.035)),h.split()[3]); b.alpha_composite(sh.filter(ImageFilter.GaussianBlur(N*sk*.035))); b.alpha_composite(h,p)
    if sud: m=Image.new('L',(N,N)); ImageDraw.Draw(m).rounded_rectangle((0,0,N-1,N-1),round(N*sud),fill=255); b.putalpha(m)
    return b.resize((n,n),Image.LANCZOS)
for n in (32,192,512): pasang(n,.76,sud=.235).save(W+f'icon-{n}.png')
pasang(180,.76).convert('RGB').save(W+'icon-180.png'); pasang(512,.6).convert('RGB').save(W+'icon-maskable-512.png')
for d,n in (('mdpi',108),('hdpi',162),('xhdpi',216),('xxhdpi',324),('xxxhdpi',432)):
    m=round(n*48/108); D=RS+f'mipmap-{d}/'; pasang(n,.5,bg=False).save(D+'ic_launcher_foreground.png'); pasang(m,.76,sud=.235).save(D+'ic_launcher.png'); pasang(m,.72,sud=.5).save(D+'ic_launcher_round.png')
latar(432,'oren').convert('RGB').save(RS+'drawable/ic_launcher_bg_img.png')
# pratonton dari fail sebenar: potongan launcher bulat / petak bulat, dan saiz kecil
a=Image.open(RS+'drawable/ic_launcher_bg_img.png').convert('RGBA'); a.alpha_composite(Image.open(RS+'mipmap-xxxhdpi/ic_launcher_foreground.png')); a=a.crop((72,72,360,360)); P=Image.new('RGB',(1060,360),(52,60,72)); x=30
for n,sud in ((288,.5),(288,.24),(96,.5),(96,.24),(48,.5)):
    m=Image.new('L',(1152,1152)); ImageDraw.Draw(m).rounded_rectangle((0,0,1151,1151),round(1152*sud),fill=255); b=a.copy(); b.putalpha(m.resize(a.size,Image.LANCZOS)); b=b.resize((n,n),Image.LANCZOS); P.paste(b,(x,36),b); x+=n+30
P.save('out/syiling.png')
