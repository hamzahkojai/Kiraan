from PIL import Image,ImageDraw,ImageFilter
import numpy as np,os
W='/home/claude/kapp/www/'; RS='/home/claude/kapp/android/app/src/main/res/'
H=Image.open('out/hero/penuh.png').convert('RGBA'); bb=H.getbbox(); H=H.crop(bb); print('hero',H.size)
def latar(n,terang=False):
    y,x=np.mgrid[0:n,0:n]/n; d=np.sqrt((x-.5)**2+((y-.42)*1.05)**2); k=np.clip(d/.78,0,1)[...,None]; a,b=((np.array([38,66,56]),np.array([9,16,14])) if not terang else (np.array([255,255,255]),np.array([222,232,226]))); g=a*(1-k)+b*k
    h=np.clip(1-np.sqrt((x-.5)**2+(y-.56)**2)/.42,0,1)[...,None]**2; g=g+h*(np.array([70,46,4]) if not terang else np.array([4,-6,-34])); return Image.fromarray(np.clip(g,0,255).astype('uint8'),'RGB').convert('RGBA')
def pasang(n,skala,bg=None,sud=None,dy=.0,bayang=True):
    N=n*4 if n<256 else n*2; b=bg(N) if bg else Image.new('RGBA',(N,N),(0,0,0,0)); s=N*skala/max(H.size); h=H.resize((round(H.width*s),round(H.height*s)),Image.LANCZOS); p=((N-h.width)//2,round((N-h.height)/2+N*dy))
    if bayang: sh=Image.new('RGBA',(N,N),(0,0,0,0)); sh.paste((0,0,0,150),(p[0],p[1]+round(N*.022)),h.split()[3]); b.alpha_composite(sh.filter(ImageFilter.GaussianBlur(N*.022)))
    b.alpha_composite(h,p)
    if sud: m=Image.new('L',(N,N),0); ImageDraw.Draw(m).rounded_rectangle((0,0,N-1,N-1),round(N*sud),fill=255); b.putalpha(m)
    return b.resize((n,n),Image.LANCZOS)
def s(i,f,**k): i.save(f,optimize=False,**k)
for n in (32,180,192,512): i=pasang(n,.86,latar,.235 if n!=180 else None); s(i if n!=180 else i.convert('RGB'),W+f'icon-{n}.png')
s(pasang(512,.64,latar).convert('RGB'),W+'icon-maskable-512.png'); s(pasang(168,.88,latar,.26),W+'logo-mark-dark.png'); s(pasang(168,.88,lambda n:latar(n,True),.26),W+'logo-mark.png')
for d,n in (('mdpi',108),('hdpi',162),('xhdpi',216),('xxhdpi',324),('xxxhdpi',432)):
    s(pasang(n,.545,dy=-.008),RS+f'mipmap-{d}/ic_launcher_foreground.png'); m=round(n*48/108); s(pasang(m,.84,latar,.235),RS+f'mipmap-{d}/ic_launcher.png'); s(pasang(m,.7,latar,.5),RS+f'mipmap-{d}/ic_launcher_round.png')
s(latar(432).convert('RGB'),RS+'drawable/ic_launcher_bg_img.png')
# pratonton: bagaimana launcher potong ikon
P=Image.new('RGB',(1180,420),(52,60,72)); a=latar(864); a.alpha_composite(pasang(864,.545,dy=-.008)); a=a.crop((144,144,720,720)); x=30
for n,sud in ((300,.5),(300,.24)): b=a.resize((n*2,n*2),Image.LANCZOS); m=Image.new('L',b.size,0); ImageDraw.Draw(m).rounded_rectangle((0,0,n*2-1,n*2-1),round(n*2*sud),fill=255); b.putalpha(m); b=b.resize((n,n),Image.LANCZOS); P.paste(b,(x,60),b); x+=n+30; c=b.resize((72,72),Image.LANCZOS)
for q,f in enumerate(('icon-192.png','logo-mark-dark.png','logo-mark.png')): b=Image.open(W+f).convert('RGBA').resize((110,110),Image.LANCZOS); P.paste(b,(x+q*150,60),b)
for q,n in enumerate((96,64,48,32)): b=Image.open(W+'icon-512.png').convert('RGBA').resize((n,n),Image.LANCZOS); P.paste(b,(x+q*110,230),b)
P.save('out/logo.png')
