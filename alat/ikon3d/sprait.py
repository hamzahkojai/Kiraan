# potong lapisan render jadi aset animasi pembuka + isi templat HTML
from PIL import Image,ImageChops; import re,os
W='/home/claude/kapp/www/i3/'; F='out/hero/'; N=840
full=Image.open(F+'penuh.png').convert('RGBA'); full=full.resize((N,N),Image.LANCZOS); bb=full.getbbox(); m=14; X0,Y0,X1,Y1=bb[0]-m,bb[1]-m,bb[2]+m,bb[3]+m; S=max(X1-X0,Y1-Y0); cx=(X0+X1)/2; X0=round(cx-S/2); Y0=Y1-S
def pot(i,b): return i.crop(b)
g=pot(full,(X0,Y0,X0+S,Y0+S)); g.resize((760,760),Image.LANCZOS).save(W+'sp-penuh.webp',quality=88,method=6)
o=[]; kot={}
for n in ('merah','hijau','jongkong'):
    a=Image.open(F+n+'.png').convert('RGBA'); b=a.getbbox(); a.crop(b).save(W+f'sp-{n}.webp',quality=90,method=6); kot[n]=b
L=[Image.open(F+f'pusing{i:02d}.png').convert('RGBA') for i in range(16)]; b=None
for a in L: q=a.getbbox(); b=q if not b else (min(b[0],q[0]),min(b[1],q[1]),max(b[2],q[2]),max(b[3],q[3]))
w,h=b[2]-b[0],b[3]-b[1]; k=min(1,256/w); cw,ch=round(w*k),round(h*k); st=Image.new('RGBA',(cw*16,ch)); [st.paste(a.crop(b).resize((cw,ch),Image.LANCZOS),(i*cw,0)) for i,a in enumerate(L)]; st.save(W+'sp-pusing.webp',quality=90,method=6); kot['syiling']=b
gaya=lambda b:'left:%.2f%%;top:%.2f%%;width:%.2f%%;height:%.2f%%'%(100*(b[0]-X0)/S,100*(b[1]-Y0)/S,100*(b[2]-b[0])/S,100*(b[3]-b[1])/S)
j=kot['jongkong']; bay=(j[0]-20,j[3]-52,j[2]+70,j[3]+34)
H='    <div class="sp-bay" style="%s"></div>\n'%gaya(bay)+''.join('    <div class="sp-%s" style="%s;transform-origin:50%% %s"><img src="./i3/sp-%s.webp" alt=""></div>\n'%(n,gaya(kot[n]),'96%' if n!='jongkong' else '100%',n) for n in ('merah','hijau','jongkong'))+'    <div class="sp-syiling" style="%s"><div class="sp-sy"><div class="sp-st"><i></i></div></div></div>'%gaya(kot['syiling'])
T=[]
for n in ('t1','t2'):
    a=Image.open(F+n+'.png').convert('RGBA'); a=a.crop(a.getbbox()); a=a.resize((round(a.width*180/a.height),180),Image.LANCZOS); a.save(W+f'sp-{n}.webp',quality=90,method=6); T.append(round(a.width/3))
t=open('/home/claude/uji/splash.html',encoding='utf-8').read(); c=open('/home/claude/kapp/www/ikon3d.css').read(); sz=re.search(r'background-size:(\d+% \d+%)',c).group(0); sp=re.search(r'\.ki-spark\{--g:([^}]*)\}',c).group(1)
t=t.replace('@LAPIS@',H).replace('@T1@',str(T[0])).replace('@T2@',str(T[1])).replace('/*@SAIZ*/',sz).replace('@spark@',sp); open('/home/claude/uji/splash.siap.html','w',encoding='utf-8').write(t); print(kot,T,(cw*16,ch)); os.system('ls -la '+W)
