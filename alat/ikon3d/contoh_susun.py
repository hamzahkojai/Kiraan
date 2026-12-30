from PIL import Image,ImageDraw,ImageFilter,ImageFont
import numpy as np,sys
hx=lambda h:np.array([int(h[i:i+2],16) for i in (1,3,5)],float)
LATAR=dict(pink=('#ff86c0','#f0267f'),oren=('#ff9a4d','#f4450f'),campur=('#ff4f9a','#ff8a1f'))
def latar(n,w):
    y,x=np.mgrid[0:n,0:n]/n; a,b=map(hx,LATAR[w])
    k=(x+y)/2 if w=='campur' else np.clip(np.hypot(x-.35,y-.25)/.95,0,1)
    k=k[...,None]; g=a*(1-k)+b*k; h=np.clip(1-np.hypot(x-.5,y-.5)/.5,0,1)[...,None]**2; g=g+(255-g)*h*.28
    return Image.fromarray(g.clip(0,255).astype('uint8')).convert('RGBA')
def ikon(f,w,n=1024,sk=.8,sud=.235):
    H=Image.open(f).convert('RGBA'); H=H.crop(H.getbbox()); s=n*sk/max(H.size); H=H.resize((round(H.width*s),round(H.height*s)),Image.LANCZOS); b=latar(n,w); p=((n-H.width)//2,(n-H.height)//2)
    sh=Image.new('RGBA',(n,n)); sh.paste((110,10,20,120),(p[0],p[1]+round(n*.03)),H.split()[3]); b.alpha_composite(sh.filter(ImageFilter.GaussianBlur(n*.028))); b.alpha_composite(H,p)
    m=Image.new('L',(n,n)); ImageDraw.Draw(m).rounded_rectangle((0,0,n-1,n-1),round(n*sud),fill=255); b.putalpha(m); return b
if __name__=='__main__':
    L=[a.split(':') for a in sys.argv[2:]]; c=2; P=Image.new('RGB',(1400,640*((len(L)+1)//2)+20),(246,247,250)); d=ImageDraw.Draw(P); F=ImageFont.truetype('/usr/share/fonts/opentype/inter/InterDisplay-Black.otf',54)
    for i,(n,w,sk) in enumerate(L):
        x,y=70+i%2*690,50+i//2*640; k=ikon(f'out/contoh/{n}.png',w,sk=float(sk)); a=k.resize((480,480),Image.LANCZOS); P.paste(a,(x,y),a); d.text((x+240,y+530),str(i+1),font=F,fill=(30,30,40),anchor='mm')
        for z,yy in ((96,20),(64,150),(44,250)): a=k.resize((z,z),Image.LANCZOS); P.paste(a,(x+505,y+yy),a)
    P.save(sys.argv[1])
