import math,re,os
from PIL import Image
W='/home/claude/kapp/www/'
P=dict(pin='pin',pinf='pinf',camera='camera',trash='trash',image='image',images='images',gear='gear',tap='tap',tall='tall',full='full',down='down',up='up',right='right',left='left',ok='ok',warn='warn',err='err',search='cari',zoom='zoom',save='save',upload='upload',x='xk',xm='x',check='check',star='star',starf='starf',stack='stack',sort='sort',horiz='horiz',disk='disk',target='target',undo='undo',pencil='pencil',history='history',globe='globe',sync='sync',filter='filter_',scan='camera',note='note',cal='cal',folder='folder',folderO='folderO',news='news',clip='clip',calc='calc',bell='bell',mute='mute',dawn='dawn',pinch='tap',cloud='cloud',phone='phone',redo='redo',alarm='alarm',chart='chart',coffee='coffee',fire='fire',bolt='bolt',spark='spark',back='back',regang='regang',book='book',deck='deck',rot='rot',poster='image',nHome='home',nHomeF='home',nPlan='target',nPlanF='target',nJur='jurnal',nJurF='jurnal',nM1='cari',nM1F='cari',nLain='gear',nLainF='gear',emas='emas',coin='coin',gift='gift',moon='moon',sun='sun')
S=sorted(set(P.values())); C=8; B=math.ceil(len(S)/C); K=144; TEPI=4
A=Image.new('RGBA',(C*K,B*K)); pos={}
for i,n in enumerate(S):
    a=Image.open(f'out/f/{n}.png').convert('RGBA').resize((K-2*TEPI,)*2,Image.LANCZOS); c,b=i%C,i//C; A.paste(a,(c*K+TEPI,b*K+TEPI)); pos[n]=f'{100*c/(C-1):.4g}% {100*b/(B-1):.4g}%'
os.makedirs(W+'i3',exist_ok=True); A.save(W+'i3/ikon.webp',quality=90,method=6,alpha_quality=95); print('atlas',A.size,len(S),os.path.getsize(W+'i3/ikon.webp')//1024,'KB')
sp=Image.new('RGBA',(16*72,72))
for i in range(16): sp.paste(Image.open(f'out/f/spin{i:02d}.png').convert('RGBA').resize((72,72),Image.LANCZOS),(i*72,0))
sp.save(W+'i3/pusing.webp',quality=88,method=6)
bb=None
for n in 'BF':
    a=Image.open(f'out/f/fd{n}.png').convert('RGBA'); b=a.getbbox(); bb=b if not bb else (min(bb[0],b[0]),min(bb[1],b[1]),max(bb[2],b[2]),max(bb[3],b[3]))
print('folder',bb,round((bb[2]-bb[0])/(bb[3]-bb[1]),3))
for n in 'BF': a=Image.open(f'out/f/fd{n}.png').convert('RGBA').crop(bb); a=a.resize((174,round(174*a.height/a.width)),Image.LANCZOS); a.save(W+f'i3/fd{n}.webp',quality=90,method=6)
t=open('ikon3d.tpl.css').read()
t=t.replace('/*@SAIZ*/',f'background-size:{C*100}% {B*100}%')
t=t.replace('/*@SENARAI*/','\n'.join('.ki-%s{--g:%s}'%(k,pos[v]) for k,v in P.items()))
t=re.sub(r'@(\w+)@',lambda m:pos[m.group(1)],t); open(W+'ikon3d.css','w').write(t); print('css',len(t))
