/* ===== BUKU BEZA =====
   Gambar match dibuka sebagai buku (selak) atau susunan kad, dengan simpan satu / satu beza / semua / poster.
   Guna fungsi sedia ada dalam index.html: M, M_M1, H, dec, DRV, DRV_M1, loadDriveImg, _fetchBlob, kgNote, draw … */
(function(){
'use strict';
var D=document, R=D.documentElement, $id=function(i){return D.getElementById(i);};
var BULAN=['Jan','Feb','Mac','Apr','Mei','Jun','Jul','Ogos','Sep','Okt','Nov','Dis'], HARI=['Ahad','Isnin','Selasa','Rabu','Khamis','Jumaat','Sabtu'];
function kI(n){ return '<i class="ki ki-'+n+'" aria-hidden="true"></i>'; }
var IC={x:kI('x'),book:kI('book'),deck:kI('deck'),star:kI('star')+kI('starf'),save:kI('save'),over:kI('stack'),one:kI('image'),many:kI('images'),all:kI('folderO'),post:kI('poster'),rot:kI('rot')};
var S={src:'M15',k:null,i:0,mode:'buku',L:[],G:{},from:null,open:false,busy:false}, el=null, stage=null, cards={}, DIM=1, anim=!!R.classList.contains('anim');
try{ S.mode=localStorage.getItem('kg_bukumod')==='susun'?'susun':'buku'; }catch(e){}

// ---------- data ----------
function groups(src){ var A=src==='M1'?M_M1:M, g={}; A.forEach(function(m){ var k=m.bk.toFixed(1); (g[k]=g[k]||[]).push(m); }); return g; }
function curDate(){ return S.src==='M1'?CURDATE_M1:CURDATE; }
function todayImg(){
  if(S.src==='M15' && IMGURL) return {url:IMGURL};
  var map=S.src==='M1'?DRV_M1:DRV, id=map[curDate()]; return id?{fid:id}:null; }
function nice(d){ var p=d.split('-'); return (+p[2])+' '+BULAN[+p[1]-1]+' '+p[0]; }
function hari(d){ return HARI[new Date(d+'T00:00:00').getDay()]; }
function thumb(id,w){ return 'https://drive.google.com/thumbnail?id='+id+'&sz=w'+w; }
function bezaKini(){ if(S.src==='M1') return SB[CURDATE_M1]; return CURBZ!=null?CURBZ:SB[CURDATE]; }
// tarikh tanpa gambar Drive: lukis candle dari data dalam app
var hCache={};
function hCanvas(m,W,Hh){
  var o=dec(H[m.date]), c=D.createElement('canvas'); c.width=W; c.height=Hh; var x=c.getContext('2d');
  x.fillStyle='#05070d'; x.fillRect(0,0,W,Hh);
  var lo=Math.min.apply(0,o.map(function(v){return v[2];})), hi=Math.max.apply(0,o.map(function(v){return v[1];})), pad=Hh*.07, amp=(hi-lo)||1,
      Y=function(v){return pad+(1-(v-lo)/amp)*(Hh-2*pad);}, st=W/(o.length+2), bw=Math.max(2,st*.62);
  o.forEach(function(v,i){ var px=(i+1.5)*st, up=v[3]>=v[0]; x.strokeStyle=x.fillStyle=up?'#33d39a':'#ff6675'; x.lineWidth=Math.max(1,W/900);
    x.beginPath(); x.moveTo(px,Y(v[1])); x.lineTo(px,Y(v[2])); x.stroke(); var a=Y(Math.max(v[0],v[3])), b=Y(Math.min(v[0],v[3])); x.fillRect(px-bw/2,a,bw,Math.max(1.5,b-a)); });
  return c; }
function hUrl(m){ if(!hCache[m.date]) hCache[m.date]=hCanvas(m,1280,720).toDataURL('image/png'); return hCache[m.date]; }

// ---------- bina muka surat ----------
function pic(o,label,now){
  var b=D.createElement('div'); b.className='ph'+(now?' now':''); var im=new Image(); im.decoding='sync'; im.alt=label; b.appendChild(im);
  if(o.fid){ b.dataset.z=GBR.off()&&GBR.ada(o.fid)||thumb(o.fid,2200); loadDriveImg(im,o.fid,1600); } else { b.dataset.z=o.url; im.src=o.url; }
  b.dataset.cap=label; var l=D.createElement('span'); l.className='lb'; l.textContent=label; b.appendChild(l); return b; }
function page(i){
  var m=S.L[i], p=D.createElement('div'); p.className='pg'; p.dataset.i=i;
  var hd=D.createElement('div'); hd.className='hd'; hd.innerHTML='<div class="d">'+nice(m.date)+'<small>'+hari(m.date)+'</small></div><div class="n">'+(i+1)+' / '+S.L.length+'</div>'; p.appendChild(hd);
  var ps=D.createElement('div'); ps.className='pics'; var t=todayImg();
  if(t) ps.appendChild(pic(t,'Sekarang · '+nice(curDate()),true));
  if(m.img) ps.appendChild(pic({fid:m.img},nice(m.date))); else if(H[m.date]) ps.appendChild(pic({url:hUrl(m)},nice(m.date)));
  p.appendChild(ps);
  var fx=D.createElement('div'); fx.className='fx';
  fx.innerHTML='<div><span>Beza</span><b>'+m.beza+'</b></div><div><span>Selisih</span><b>'+m.sel+'</b></div>'+
    (m.dir?'<div><span>Arah hari tu</span><b class="'+(m.dir==='B'?'up':'dn')+'">'+(m.dir==='B'?'▲ Naik':'▼ Turun')+'</b></div>':'')+
    (m.sim!=null?'<div><span>Bentuk sama</span><b>'+m.sim+'%</b></div>':'');
  p.appendChild(fx); var sh=D.createElement('div'); sh.className='sh'; p.appendChild(sh); return p; }
function card(i){ if(i<0||i>=S.L.length) return null; return cards[i]||(cards[i]=page(i)); }
// simpan DOM sekitar muka semasa sahaja supaya memori ringan
function tidy(){ Object.keys(cards).forEach(function(k){ if(Math.abs(k-S.i)>4){ cards[k].remove(); delete cards[k]; } }); }

function lay(){   // letak semua kad pada kedudukan rehat
  tidy(); var n=S.mode==='susun'?3:1, keep={};
  for(var d=n;d>=0;d--){ var c=card(S.i+d); if(!c) continue; keep[S.i+d]=1; if(c.parentNode!==stage) stage.appendChild(c); c.style.transition='none'; c.style.zIndex=10-d; pose(c,d,0); }
  Array.prototype.forEach.call(stage.querySelectorAll('.pg'),function(c){ if(c.parentNode===stage&&!keep[c.dataset.i]) c.remove(); });
  card(S.i-1); card(S.i+2);   // panaskan gambar sebelah
  ui(); }
function pose(c,d,p){   // p = kemajuan leret 0..1 (kad bawah naik ke depan)
  var sh=c.lastChild;
  if(S.mode==='buku'){ c.style.transform='none'; c.style.visibility=''; sh.style.opacity=d>0?.62*DIM*(1-p):0; return; }
  var e=Math.max(0,d-p); c.style.transform='translate3d(0,'+(-e*13)+'px,0) scale('+(1-e*.055)+')'; c.style.visibility=e>2.95?'hidden':''; sh.style.opacity=Math.min(.6,e*.2)*DIM; }

// ---------- animasi asas ----------
function run(from,to,ms,ease,step,done){
  if(!anim||ms<=0){ step(to); done&&done(); return; }
  var t0=performance.now(); (function f(t){ var p=Math.min(1,Math.max(0,(t-t0)/ms)); step(from+(to-from)*ease(p)); if(p<1) requestAnimationFrame(f); else done&&done(); })(t0); }
var OUT=function(x){return 1-Math.pow(1-x,3);}, IO=function(x){return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;};
function buzz(){ try{ navigator.vibrate&&navigator.vibrate(8); }catch(e){} }

// ---------- SELAK: helaian dipotong jalur, setiap jalur berputar atas yang sebelumnya ----------
var NS=9;
function sheet(src){
  var W=stage.clientWidth, sw=W/NS, root=D.createElement('div'); root.className='fl'; root.style.width=W+'px'; var par=root, sg=[];
  for(var k=0;k<NS;k++){
    var g=D.createElement('div'); g.className='sg'; g.style.left=(k?sw:0)+'px'; g.style.width=sw+'px';
    var f=D.createElement('div'); f.className='f'; f.style.width=(sw+(k<NS-1?.7:0))+'px'; var cl=src.cloneNode(true); cl.style.cssText='width:'+W+'px;left:'+(-k*sw)+'px;transform:none;transition:none'; cl.lastChild.style.opacity=0; f.appendChild(cl);
    var s1=D.createElement('div'); s1.className='sh'; f.appendChild(s1);
    var b=D.createElement('div'); b.className='b'; b.style.width=(sw+(k<NS-1?.7:0))+'px'; if(k===NS-1){ b.classList.add('ed'); f.classList.add('ed'); }
    var s2=D.createElement('div'); s2.className='sh'; b.appendChild(s2); g.appendChild(f); g.appendChild(b); par.appendChild(g); par=g; sg.push([g,s1,s2]); }
  root.set=function(p){   // 0 = rata, 1 = dah diselak ke kiri
    var bend=74*Math.sin(Math.PI*p), a=-180*p+bend*.5, tot=0;
    for(var k=0;k<NS;k++){ var r=k?-bend/(NS-1):a; tot+=r; sg[k][0].style.transform='rotateY('+r.toFixed(2)+'deg)'; var s=Math.abs(Math.sin(tot*Math.PI/180));
      sg[k][1].style.opacity=(s*.5*DIM).toFixed(3); sg[k][2].style.opacity=((.12+(1-s)*.25)*DIM).toFixed(3); } };
  return root; }

// ---------- leret ----------
var g=null;
function begin(dir){   // dir 1 = seterusnya, -1 = sebelum
  var c=card(S.i), o=card(S.i+dir); if(!o) return null;
  if(S.mode==='buku'){
    var top=dir>0?c:o, under=dir>0?o:c, f=sheet(top); if(under.parentNode!==stage) stage.appendChild(under);
    under.style.zIndex=5; under.style.transform='none'; if(dir>0) c.style.visibility='hidden'; stage.appendChild(f); f.set(dir>0?0:1);
    var us=under.lastChild; return {dir:dir,set:function(p){ var q=dir>0?p:1-p; f.set(q); us.style.opacity=.62*DIM*(1-q); },end:function(){ c.style.visibility=''; f.remove(); }}; }
  if(dir>0) return {dir:dir,set:function(p,y){ c.style.transform='translate3d('+(-p*125)+'%,'+((y||0)*.35)+'px,0) rotate('+(-p*15)+'deg)'; for(var d=1;d<=3;d++){ var n=cards[S.i+d]; if(n) pose(n,d,p); } },end:function(){}};
  o.style.zIndex=15; if(o.parentNode!==stage) stage.appendChild(o); o.style.visibility=''; o.lastChild.style.opacity=0;
  return {dir:dir,set:function(p,y){ o.style.transform='translate3d('+(-(1-p)*125)+'%,'+((y||0)*.35)+'px,0) rotate('+(-(1-p)*15)+'deg)'; for(var d=0;d<=2;d++){ var n=cards[S.i+d]; if(n) pose(n,d+p,0); } },end:function(){}}; }
function finish(t,p,go,y){
  S.busy=true; var ms=(S.mode==='buku'?560:380)*Math.max(.35,go?1-p:p);
  run(p,go?1:0,ms,OUT,function(v){ t.set(v,(y||0)*(go?1:v/Math.max(p,.01))); },function(){ t.end(); if(go){ S.i+=t.dir; buzz(); } S.busy=false; lay(); }); }
function step(dir){ if(S.busy||!S.open) return; var t=begin(dir); if(!t){ nudge(dir); return; } S.busy=true;
  run(0,1,S.mode==='buku'?720:420,IO,function(v){ t.set(v); },function(){ t.end(); S.i+=dir; buzz(); S.busy=false; lay(); }); }
function nudge(dir){ var c=card(S.i); if(anim&&c.animate) c.animate([{transform:'translateX(0)'},{transform:'translateX('+(-dir*14)+'px)'},{transform:'translateX(0)'}],{duration:260,easing:'ease-out'}); }
function jump(i){ if(S.busy||i===S.i) return; if(Math.abs(i-S.i)===1){ step(i-S.i); return; }
  S.i=i; lay(); var c=card(i); if(anim&&c.animate) c.animate([{opacity:0,transform:'scale(.94)'},{opacity:1,transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.8,.2,1)'}); }
function bindStage(){
  stage.addEventListener('pointerdown',function(e){ if(S.busy||e.button||g) return; g={x:e.clientX,y:e.clientY,t:performance.now(),id:e.pointerId,tg:e.target,on:0,tr:null,p:0,lx:e.clientX,lt:performance.now(),v:0}; });
  stage.addEventListener('pointermove',function(e){ if(!g||e.pointerId!==g.id) return; var dx=e.clientX-g.x, dy=e.clientY-g.y;
    if(!g.on){ if(Math.abs(dx)<9) return; g.on=1; try{ stage.setPointerCapture(g.id); }catch(_){} g.tr=begin(dx<0?1:-1); if(!g.tr) g.on=2; g.x=e.clientX; dx=0; }
    var n=performance.now(); if(n-g.lt>8){ g.v=.6*(e.clientX-g.lx)/(n-g.lt)+.4*g.v; g.lx=e.clientX; g.lt=n; }
    if(g.tr){ g.p=Math.max(0,Math.min(1,-g.tr.dir*dx/(stage.clientWidth*(S.mode==='buku'?.95:.9)))); g.dy=dy; g.tr.set(g.p,dy); } });
  function up(e){ if(!g||e.pointerId!==g.id) return; var q=g; g=null;
    if(q.tr){ var sp=-q.tr.dir*q.v; finish(q.tr,q.p,e.type!=='pointercancel'&&(sp>.35||(q.p>.32&&sp>-.25)),q.dy); return; }
    if(q.on===2){ nudge(q.v<0?1:-1); return; }
    if(e.type==='pointerup'&&performance.now()-q.t<450){ var ph=q.tg.closest&&q.tg.closest('.ph'); if(q.tg.closest&&q.tg.closest('.err-badge')) return; if(ph) zoomOpen(ph); } }
  stage.addEventListener('pointerup',up); stage.addEventListener('pointercancel',up); }

// ---------- rangka skrin ----------
function build(){
  el=D.createElement('div'); el.id='bk'; el.setAttribute('role','dialog'); el.setAttribute('aria-label','Buku beza');
  el.innerHTML='<div class="top"><button type="button" class="ic" data-a="close" aria-label="Tutup">'+IC.x+'</button><div class="tt"><b></b><span></span></div>'+
    '<div class="seg"><button type="button" data-m="buku">'+IC.book+'<span>Buku</span></button><button type="button" data-m="susun">'+IC.deck+'<span>Susun</span></button></div></div>'+
    '<div class="tabsB"></div><div class="stage"></div><div class="strip"></div>'+
    '<div class="act"><button type="button" class="fav" data-a="fav" aria-label="Favorit">'+IC.star+'</button><button type="button" data-a="use">'+IC.over+'Banding</button><button type="button" class="pr" data-a="save">'+IC.save+'Simpan</button></div>'+
    '<div id="bkZ"><div class="im"><img alt=""></div><div class="cap"></div><div class="zb"><button type="button" class="ic" data-z="rot" aria-label="Pusing gambar">'+IC.rot+'</button><button type="button" class="ic" data-z="x" aria-label="Tutup zoom">'+IC.x+'</button></div></div>';
  D.body.appendChild(el); stage=el.querySelector('.stage'); bindStage(); bindZoom();
  el.addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b||b.disabled) return;
    if(b.dataset.m){ if(S.mode!==b.dataset.m&&!S.busy){ S.mode=b.dataset.m; try{ localStorage.setItem('kg_bukumod',S.mode); }catch(_){} lay(); fanOut(); } return; }
    if(b.dataset.k){ if(b.dataset.k!==S.k&&!S.busy) pick(b.dataset.k,0,true); return; }
    if(b.dataset.j){ jump(+b.dataset.j); return; }
    if(b.dataset.z==='x'){ zoomClose(); return; } if(b.dataset.z==='rot'){ Z.rot=!Z.rot; zoomFit(true); return; }
    switch(b.dataset.a){ case 'close': close(); break; case 'save': sheetShow(); break; case 'fav': fav(b); break;
      case 'use': var m=S.L[S.i]; close(); if(S.src==='M15'){ OPENBK=S.k; var kd=D.querySelector('#mgr .mc[data-d="'+m.date+'"]'); if(kd){ kgBuka($id('mgr'),kd.closest('.bkgrp'),true); kgPilih(kd); } setTimeout(function(){ draw(m); },60); setTimeout(function(){ var c=$id('cmp'); c&&c.scrollIntoView({behavior:'smooth',block:'start'}); },320); } break; } });
  D.addEventListener('keydown',function(e){ if(!S.open||Z.on) return; if(e.key==='ArrowRight') step(1); else if(e.key==='ArrowLeft') step(-1); });
  addEventListener('resize',function(){ if(S.open&&!S.busy) lay(); if(Z.on){ Z.rot=false; zoomFit(false); } }); }
function ui(){
  var m=S.L[S.i], up=S.L.filter(function(x){return x.dir==='B';}).length, dn=S.L.filter(function(x){return x.dir==='S';}).length;
  el.classList.toggle('susun',S.mode==='susun'); el.querySelector('.tt b').textContent='Beza '+S.k; el.querySelector('.tt span').textContent=S.L.length+' tarikh · '+up+' ▲ · '+dn+' ▼';
  el.querySelectorAll('.seg button').forEach(function(b){ b.classList.toggle('on',b.dataset.m===S.mode); });
  el.querySelectorAll('.tabsB button').forEach(function(b){ b.classList.toggle('on',b.dataset.k===S.k); });
  el.querySelector('[data-a=use]').style.display=S.src==='M15'?'':'none';
  var fv=el.querySelector('.fav'), is=false; try{ is=FAVUI.has(S.src,m); }catch(e){} fv.classList.toggle('on',is);
  var st=el.querySelector('.strip'), on=st.children[S.i]; Array.prototype.forEach.call(st.children,function(b,j){ b.classList.toggle('on',j===S.i); });
  if(on) st.scrollTo({left:on.offsetLeft-st.offsetLeft-st.clientWidth/2+33,top:on.offsetTop-st.offsetTop-st.clientHeight/2+on.offsetHeight/2,behavior:anim?'smooth':'auto'}); }
function pick(k,i,pop){
  S.k=k; S.L=S.G[k]; S.i=i||0; Object.keys(cards).forEach(function(x){ cards[x].remove(); }); cards={}; stage.innerHTML='';
  var st=el.querySelector('.strip'); st.innerHTML=''; S.L.forEach(function(m,j){ var b=D.createElement('button'); b.type='button'; b.dataset.j=j; b.setAttribute('aria-label',nice(m.date));
    if(m.img) b.dataset.bg=m.img; else b.className='txt'; b.innerHTML='<span>'+nice(m.date)+'</span>'; st.appendChild(b); });
  lazyBg(st); st.scrollLeft=0; lay(); if(pop) fanOut(); }
function lazyBg(st){ var set=function(b){ b.style.backgroundImage='url("'+thumb(b.dataset.bg,220)+'")'; delete b.dataset.bg; };
  if(!('IntersectionObserver' in window)){ st.querySelectorAll('[data-bg]').forEach(set); return; }
  var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ io.unobserve(e.target); if(e.target.dataset.bg) set(e.target); } }); },{root:st,rootMargin:'300px'});
  st.querySelectorAll('[data-bg]').forEach(function(b){ io.observe(b); }); }
var SPRING='cubic-bezier(.22,1.35,.36,1)';
function fanOut(){ if(!anim) return; [3,2,1,0].forEach(function(d){ var c=cards[S.i+d]; if(!c||c.parentNode!==stage||(S.mode==='buku'&&d>0)) return; var to=c.style.transform==='none'?'translate3d(0,0,0) scale(1)':c.style.transform;
  c.animate([{transform:'translate3d(0,60px,0) scale(.9)',opacity:d?0:.2},{transform:to,opacity:1}],{duration:420+d*70,easing:SPRING,fill:'backwards'}); }); }
function open(src,k,from,date){
  if(!el) build(); anim=R.classList.contains('anim'); DIM=R.classList.contains('soft')&&!R.classList.contains('dk')?.38:1; S.src=src; el.classList.toggle('solo',!todayImg()); S.G=groups(src); var ks=Object.keys(S.G).sort(); if(!ks.length) return; if(!S.G[k]) k=ks[0];
  var T=el.querySelector('.tabsB'); T.innerHTML=''; for(var b=0;b<10;b++){ var q=(b/10).toFixed(1), n=D.createElement('button'); n.type='button'; n.textContent=q; n.dataset.k=q; n.disabled=!S.G[q]; T.appendChild(n); }
  S.open=true; S.busy=false; el.classList.add('on'); D.body.style.overflow='hidden'; try{ pushModalHistory(); }catch(e){}
  var i=date?S.G[k].findIndex(function(m){return m.date===date;}):0; pick(k,Math.max(0,i),false);
  S.from=from&&from.getBoundingClientRect?from.getBoundingClientRect():null;
  if(anim){ el.animate([{opacity:0},{opacity:1}],{duration:180}); var r=S.from, s=stage.getBoundingClientRect();
    var a=r&&r.width?'translate3d('+((r.left+r.width/2)-(s.left+s.width/2))+'px,'+((r.top+r.height/2)-(s.top+s.height/2))+'px,0) scale('+Math.max(.12,r.width/s.width)+')':'translate3d(0,80px,0) scale(.85)';
    stage.animate([{transform:a},{transform:'none'}],{duration:460,easing:SPRING}); } buzz(); }
function close(){ if(!S.open) return; S.open=false; sheetHide(); zoomClose(); D.body.style.overflow='';
  var end=function(){ el.classList.remove('on'); stage.innerHTML=''; cards={}; };
  if(!anim){ end(); return; } var r=S.from, s=stage.getBoundingClientRect(); var b=r&&r.width&&r.top>-50&&r.top<innerHeight?'translate3d('+((r.left+r.width/2)-(s.left+s.width/2))+'px,'+((r.top+r.height/2)-(s.top+s.height/2))+'px,0) scale(.14)':'translate3d(0,70px,0) scale(.88)';
  stage.animate([{transform:'none'},{transform:b}],{duration:230,easing:'cubic-bezier(.5,0,.8,.4)'}); el.animate([{opacity:1},{opacity:0}],{duration:230,fill:'forwards'}).onfinish=function(){ this.cancel(); if(!S.open) end(); }; }
function fav(b){ var m=S.L[S.i], c=cards[S.i], ph=c&&c.querySelector('.ph:not(.now) img'); FAVUI.tap({src:S.src,m:m,star:b,from:ph,done:ui}); b.classList.add('on'); }

// ---------- zoom cubit ----------
var Z={on:false,x:0,y:0,s:1,rot:false,w:0,h:0};
function zoomOpen(ph){ var z=$id('bkZ'), im=z.querySelector('img'), now=ph.querySelector('img'); im.src=now.currentSrc||now.src; if(ph.dataset.z!==im.src){ var hi=new Image(); hi.onload=function(){ if(Z.on&&Z.k===ph.dataset.z) im.src=hi.src; }; hi.src=ph.dataset.z; }
  Z.k=ph.dataset.z; Z.on=true; Z.ar=(now.naturalWidth/now.naturalHeight)||16/9; Z.rot=false; z.querySelector('.cap').textContent=ph.dataset.cap; z.classList.add('on'); zoomFit(false); if(anim) z.animate([{opacity:0,transform:'scale(.92)'},{opacity:1,transform:'none'}],{duration:260,easing:SPRING}); }
function zoomClose(){ Z.on=false; var z=$id('bkZ'); z&&z.classList.remove('on'); }
function zoomFit(sm){ var W=innerWidth,Hh=innerHeight,a=Z.rot?Hh:W,b=Z.rot?W:Hh; Z.w=Math.min(a,b*Z.ar); Z.h=Z.w/Z.ar; Z.x=Z.y=0; Z.s=1; var i=el.querySelector('#bkZ .im'); i.style.width=Z.w+'px'; i.style.height=Z.h+'px'; zoomSet(sm); }
function zoomSet(sm){ var i=el.querySelector('#bkZ .im'), w=(Z.rot?Z.h:Z.w)*Z.s, h=(Z.rot?Z.w:Z.h)*Z.s, mx=Math.max(0,(w-innerWidth)/2), my=Math.max(0,(h-innerHeight)/2); Z.x=Math.max(-mx,Math.min(mx,Z.x)); Z.y=Math.max(-my,Math.min(my,Z.y));
  i.style.transition=sm&&anim?'transform .3s cubic-bezier(.2,.8,.2,1)':'none'; i.style.transform='translate(-50%,-50%) translate3d('+Z.x+'px,'+Z.y+'px,0) scale('+Z.s+')'+(Z.rot?' rotate(90deg)':''); }
function bindZoom(){ var z=$id('bkZ'), P=new Map(), b=null, last=0, moved=false;
  function base(){ var a=Array.from(P.values()); b=a.length>1?{d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)||1,cx:(a[0].x+a[1].x)/2,cy:(a[0].y+a[1].y)/2,x:Z.x,y:Z.y,s:Z.s}:a.length?{cx:a[0].x,cy:a[0].y,x:Z.x,y:Z.y,s:Z.s}:null; }
  z.addEventListener('pointerdown',function(e){ if(e.target.closest('button')) return; try{ z.setPointerCapture(e.pointerId); }catch(_){} if(!P.size) moved=false; P.set(e.pointerId,{x:e.clientX,y:e.clientY}); base(); });
  z.addEventListener('pointermove',function(e){ if(!P.has(e.pointerId)||!b) return; P.set(e.pointerId,{x:e.clientX,y:e.clientY}); var a=Array.from(P.values());
    if(a.length>1){ moved=true; var d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y), cx=(a[0].x+a[1].x)/2, cy=(a[0].y+a[1].y)/2, s=Math.max(1,Math.min(8,b.s*d/b.d)), k=s/b.s, ox=b.cx-innerWidth/2, oy=b.cy-innerHeight/2; Z.s=s; Z.x=(cx-innerWidth/2)-(ox-b.x)*k; Z.y=(cy-innerHeight/2)-(oy-b.y)*k; }
    else { if(Math.hypot(a[0].x-b.cx,a[0].y-b.cy)>8) moved=true; Z.x=b.x+a[0].x-b.cx; Z.y=b.y+a[0].y-b.cy; } zoomSet(false); });
  function up(e){ if(!P.delete(e.pointerId)) return; base(); if(P.size||moved||e.type!=='pointerup') return; var n=performance.now();
    if(n-last<320){ last=0; if(Z.s>1.05){ Z.s=1; Z.x=Z.y=0; } else { Z.s=2.6; Z.x=-(e.clientX-innerWidth/2)*1.6; Z.y=-(e.clientY-innerHeight/2)*1.6; } zoomSet(true); } else last=n; }
  z.addEventListener('pointerup',up); z.addEventListener('pointercancel',up); }

// ================= SIMPAN GAMBAR =================
var JOB=null;
function native(){ return kgIsNative(); }
function safe(s){ return String(s).replace(/[\\/:*?"<>|]/g,'_'); }
function fname(m,ext){ return 'Beza_'+m.bk.toFixed(1)+'_'+m.date+(S.src==='M1'?'_M1':'')+'.'+ext; }
function extOf(b){ return /jpe?g/.test(b.type)?'jpg':/webp/.test(b.type)?'webp':'png'; }
function folder(){ var b=bezaKini(); return safe('Beza '+(b==null?'':b)+' ('+curDate()+')'); }
function b64blob(b,t){ var s=atob(String(b).replace(/^data:[^,]*,/,'').replace(/\s/g,'')), a=new Uint8Array(s.length); for(var i=0;i<s.length;i++) a[i]=s.charCodeAt(i); return new Blob([a],{type:t}); }
function kind(a){ return a[0]===0x89&&a[1]===0x50?'image/png':a[0]===0xFF&&a[1]===0xD8?'image/jpeg':a[8]===0x57&&a[9]===0x45?'image/webp':null; }
async function sniff(b){ var t=kind(new Uint8Array(await b.slice(0,12).arrayBuffer())); return t?new Blob([b],{type:t}):null; }
// app Android: ambil terus ikut sambungan native (tak kena sekat CORS, tak perlu API key)
async function viaNative(id){ var HT=kgPlug('CapacitorHttp'); if(!HT) return null; var us=['https://drive.google.com/uc?export=download&id='+id,thumb(id,1920)];
  for(var i=0;i<us.length;i++){ try{ var r=await Promise.race([HT.get({url:us[i],responseType:'blob',connectTimeout:15000,readTimeout:30000}),new Promise(function(z){ setTimeout(z,30000); })]); if(r&&r.status===200&&r.data){ var b=await sniff(b64blob(r.data,'')); if(b) return b; } }catch(e){} } return null; }
async function getBlob(m,segera){   // m.img = id Drive; tanpa gambar → lukis dari data
  if(!m.img){ if(!H[m.date]) return null; return new Promise(function(res){ hCanvas(m,1920,1080).toBlob(res,'image/png'); }); }
  var b=await GBR.salinan(m.img,864e5); if(b) return b;
  if(AKEY){ if(!segera) await _slot(); try{ b=await sniff(await _fetchBlob(m.img,2)); }catch(e){} finally{ if(!segera) _release(); } }
  if(!b&&native()) b=await viaNative(m.img);
  if(b) GBR.simpan(m.img,b); else b=await GBR.salinan(m.img);
  return b; }
// tulis ke Gallery: Pictures/KIRAAN GOLD, kalau telefon tak bagi → Documents/KIRAAN GOLD
async function put(blob,name,sub){
  var FS=kgPlug('Filesystem'), data=await kgBlobToB64(blob), p='KIRAAN GOLD/'+(sub?sub+'/':'')+name;
  if(!put.ok){ put.ok=true; try{ var q=await FS.checkPermissions(); if(q&&q.publicStorage&&q.publicStorage!=='granted') await FS.requestPermissions(); }catch(e){} }
  try{ var r=await FS.writeFile({path:'Pictures/'+p,data:data,directory:'EXTERNAL_STORAGE',recursive:true}); return {uri:r.uri,where:'Pictures'}; }
  catch(e){ var r2=await FS.writeFile({path:p,data:data,directory:'DOCUMENTS',recursive:true}); return {uri:r2.uri,where:'Documents'}; } }
function dl(blob,name){ var a=D.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; D.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(a.href); },8000); }
// zip ringkas (tanpa mampat — PNG memang dah mampat) untuk versi web
var CT=null; function crc(a){ if(!CT){ CT=new Uint32Array(256); for(var n=0;n<256;n++){ var c=n; for(var k=0;k<8;k++) c=c&1?0xEDB88320^(c>>>1):c>>>1; CT[n]=c>>>0; } } var r=0xFFFFFFFF; for(var i=0;i<a.length;i++) r=CT[(r^a[i])&255]^(r>>>8); return (r^0xFFFFFFFF)>>>0; }
function zipper(){ var parts=[], cen=[], off=0, n=0, d=new Date(), tm=(d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1), dt=((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate();
  function head(sig,len,nm,c,sz,extra){ var v=new DataView(new ArrayBuffer(len)), o=0, w2=function(x){v.setUint16(o,x,true);o+=2;}, w4=function(x){v.setUint32(o,x,true);o+=4;}; w4(sig); if(extra!=null) w2(20); w2(20); w2(0x800); w2(0); w2(tm); w2(dt); w4(c); w4(sz); w4(sz); w2(nm.length); w2(0); if(extra!=null){ w2(0); w2(0); w2(0); w4(0); w4(extra); } return new Uint8Array(v.buffer); }
  return {add:async function(name,blob){ var a=new Uint8Array(await blob.arrayBuffer()), nm=new TextEncoder().encode(name), c=crc(a); parts.push(head(0x04034b50,30,nm,c,a.length),nm,blob); cen.push(head(0x02014b50,46,nm,c,a.length,off),nm); off+=30+nm.length+a.length; n++; },
    done:function(){ var sz=cen.reduce(function(t,x){return t+x.length;},0), v=new DataView(new ArrayBuffer(22)); v.setUint32(0,0x06054b50,true); v.setUint16(8,n,true); v.setUint16(10,n,true); v.setUint32(12,sz,true); v.setUint32(16,off,true); return new Blob(parts.concat(cen,[new Uint8Array(v.buffer)]),{type:'application/zip'}); }}; }

function noteHide(){ var d=$id('kgSaveNote'); if(d){ clearTimeout(d._t); d.style.opacity='0'; d.style.pointerEvents='none'; } }
function sheetEl(){ var s=$id('bkS'); if(s) return s; s=D.createElement('div'); s.id='bkS'; s.innerHTML='<div class="bx"></div>'; D.body.appendChild(s);
  s.addEventListener('click',function(e){ var b=e.target.closest('button'); if(e.target===s){ if(!JOB) sheetHide(); return; } if(!b) return;
    if(b.dataset.s) doSave(b.dataset.s); else if(b.dataset.a==='cancel'){ if(JOB) JOB.stop=true; else sheetHide(); } }); return s; }
function sheetShow(){ noteHide(); sheetEl(); if(JOB){ $id('bkS').classList.add('on'); return; } var A=S.src==='M1'?M_M1:M, bx=$id('bkS').firstChild, nt=native(), m=S.L[S.i];
  var op=function(s,ic,t,d){ return '<button type="button" class="op" data-s="'+s+'">'+IC[ic]+'<div><b>'+t+'</b><span>'+d+'</span></div></button>'; };
  bx.innerHTML='<h3>Simpan gambar</h3>'+op('one','one','Gambar ni sahaja',nice(m.date)+', saiz asal')+
    op('grp','many','Semua beza '+S.k,S.L.length+' gambar, satu fail setiap tarikh')+
    op('all','all','Semua beza 0.0 – 0.9',A.length+' gambar, nama fail ikut beza dan tarikh')+
    op('post','post','Poster beza '+S.k,'Semua tarikh dalam satu gambar, senang hantar ke Telegram atau WhatsApp')+
    '<div class="wh">'+(nt?'Masuk Gallery, album <b>KIRAAN GOLD</b>.':'Masuk folder Downloads. Bila banyak, jadi satu fail zip.')+'</div>';
  $id('bkS').classList.add('on'); if(anim) bx.animate([{transform:'translateY(70px)',opacity:0},{transform:'none',opacity:1}],{duration:320,easing:SPRING}); }
function sheetHide(){ var s=$id('bkS'); s&&s.classList.remove('on'); }
function prog(t,n,N,msg,btn){ var bx=sheetEl().firstChild; if(!bx.querySelector('.pr')) bx.innerHTML='<h3></h3><div class="pr"><div class="ln"><span class="a"></span><span class="c"></span></div><div class="bar"><i></i></div><p></p><button type="button" data-a="cancel"></button></div>';
  bx.querySelector('h3').textContent=t; bx.querySelector('.a').textContent=n+' daripada '+N; bx.querySelector('.c').textContent=Math.round(n/N*100)+'%'; bx.querySelector('.bar i').style.transform='scaleX('+(n/N)+')'; bx.querySelector('p').textContent=msg||''; bx.querySelector('button').textContent=btn||'Batal'; }
function noKey(){ kgNote(native()?'⚠️ Gambar tak dapat dimuat turun. Semak internet, lepas tu cuba lagi.':'⚠️ Isi API key Google dulu dalam <b>Sumber data</b> (tab Utama), baru gambar boleh disimpan.'); }
async function doSave(w){
  if(JOB) return; var A=S.src==='M1'?M_M1:M, m=S.L[S.i], sub=folder();
  if(w==='one'){ sheetHide(); await saveOne(m); return; }
  if(w==='post'){ await poster(S.L.slice(),sub); return; }
  await saveMany(w,A,sub); }
async function saveOne(m){ kgNote('⏳ Menyimpan '+nice(m.date)+'…'); var b=await getBlob(m); if(!b){ noKey(); return; } var n=fname(m,extOf(b));
    try{ if(native()){ var r=await put(b,n,''); note1('✅ Dah simpan<br><span style="color:var(--mut);font-size:.9em">Gallery › KIRAAN GOLD › '+n+'</span>',[r.uri],n); } else { dl(b,n); kgNote('✅ Dah simpan dalam Downloads<br><span style="color:var(--mut);font-size:.9em">'+n+'</span>'); } }catch(e){ kgNote('⚠️ Gagal simpan: '+e.message); } }
async function saveMany(w,A,sub){
  var L=(w==='all'?A:S.L).slice(), title=w==='all'?'Simpan semua beza':'Simpan beza '+S.k, J=JOB={stop:false}, zip=native()?null:zipper(), ok=0, bad=[], done=0, next=0, where='Pictures', lock=Promise.resolve();
  prog(title,0,L.length,'Jangan tutup app sampai siap.');
  async function work(){ while(next<L.length&&!J.stop){ var x=L[next++], b=null; try{ b=await getBlob(x); }catch(e){}
      if(b&&!J.stop){ (function(x,b){ lock=lock.then(async function(){ try{ if(zip) await zip.add(sub+'/'+fname(x,extOf(b)),b); else where=(await put(b,fname(x,extOf(b)),sub)).where; ok++; }catch(e){ bad.push(x.date); J.err=e.message; } }); })(x,b); await lock; }
      else if(!J.stop) bad.push(x.date);
      done++; prog(title,done,L.length,'Jangan tutup app sampai siap.'); if(done>=6&&!ok){ J.stop=true; J.fail=true; } } }
  await Promise.all([work(),work(),work()]); await lock; JOB=null;
  if(J.fail||(!ok&&!J.stop)){ sheetHide(); noKey(); return; }
  if(zip&&ok) dl(zip.done(),safe('KIRAAN GOLD '+sub+(w==='all'?'':' beza '+S.k))+'.zip');
  if(J.stop&&!ok){ sheetHide(); return; }
  prog(J.stop?'Dihentikan':'Siap',ok,L.length,ok+' gambar disimpan. '+(zip?'Fail zip ada dalam Downloads. Buka dengan My Files, tekan Extract.':(where==='Pictures'?'Buka Gallery, album "'+sub+'".':'Buka My Files › Documents › KIRAAN GOLD › '+sub+'.'))+(bad.length?' '+bad.length+' tak dapat dimuat: '+bad.slice(0,6).join(', ')+(bad.length>6?' …':''):''),'Tutup'); }
function note1(h,uris,t){ var SH=kgPlug('Share'); kgNote(h,SH?[['Kongsi',function(){ try{ SH.share({title:t,files:uris}); }catch(e){} }]]:[]); }

// poster: semua tarikh satu beza dalam satu gambar panjang (24 setiap keping)
async function poster(L,sub){
  var J=JOB={stop:false}, k=S.k, title='Buat poster beza '+k, per=24, uris=[], got=[], nt=native(), fail=0; prog(title,0,L.length,'Memuat gambar…');
  for(var i=0;i<L.length&&!J.stop;i+=3){ var bs=await Promise.all(L.slice(i,i+3).map(function(m){ return getBlob(m).then(function(b){ return b?createImageBitmap(b,{resizeWidth:900,resizeQuality:'high'}):null; }).catch(function(){return null;}); }));
    bs.forEach(function(b,j){ if(b) got.push([L[i+j],b]); else fail++; }); prog(title,Math.min(L.length,i+3),L.length,'Memuat gambar…'); if(i>=3&&!got.length) break; }
  if(J.stop||!got.length){ JOB=null; sheetHide(); if(!J.stop) noKey(); return; }
  var pages=Math.ceil(got.length/per), cw=900, gap=24, lab=62, top=130, up=got.filter(function(x){return x[0].dir==='B';}).length, dn=got.filter(function(x){return x[0].dir==='S';}).length, name;
  try{ for(var p=0;p<pages;p++){ var A=got.slice(p*per,(p+1)*per), cols=A.length>1?2:1, ch=Math.round(Math.max.apply(0,A.map(function(x){return cw*x[1].height/x[1].width;}))), rows=Math.ceil(A.length/cols), c=D.createElement('canvas'); c.width=cols*cw+(cols+1)*gap; c.height=top+rows*(ch+lab+gap)+gap;
      var x=c.getContext('2d'); x.fillStyle='#0b0e0d'; x.fillRect(0,0,c.width,c.height); x.textBaseline='alphabetic'; x.fillStyle='#eaf2ee'; x.font='800 46px Inter,system-ui,sans-serif'; x.fillText('Beza '+k,gap,66);
      x.fillStyle='#88938e'; x.font='500 28px Inter,system-ui,sans-serif'; x.fillText(nice(curDate())+' · beza '+bezaKini()+' · '+got.length+' tarikh · '+up+' ▲ · '+dn+' ▼'+(pages>1?' · '+(p+1)+'/'+pages:''),gap,106);
      A.forEach(function(q,j){ var X=gap+(j%cols)*(cw+gap), Y=top+Math.floor(j/cols)*(ch+lab+gap), m=q[0]; x.fillStyle='#131816'; x.fillRect(X,Y,cw,ch+lab); x.drawImage(q[1],X,Y,cw,cw*q[1].height/q[1].width);
        x.font='700 30px Inter,system-ui,sans-serif'; x.fillStyle='#eaf2ee'; x.fillText(nice(m.date),X+18,Y+ch+42); var w=x.measureText(nice(m.date)).width; x.font='500 26px Inter,system-ui,sans-serif'; x.fillStyle='#88938e'; x.fillText('beza '+m.beza+' · selisih '+m.sel,X+18+w+20,Y+ch+42);
        if(m.dir){ x.textAlign='right'; x.font='700 28px Inter,system-ui,sans-serif'; x.fillStyle=m.dir==='B'?'#4fd39b':'#ff6f80'; x.fillText(m.dir==='B'?'▲':'▼',X+cw-18,Y+ch+42); x.textAlign='left'; } });
      var b=await new Promise(function(r){ c.toBlob(r,'image/jpeg',.94); }); if(!b) throw new Error('gambar terlalu besar'); name='Poster_beza_'+k+'_'+curDate()+(S.src==='M1'?'_M1':'')+(pages>1?'_'+(p+1):'')+'.jpg';
      if(nt) uris.push((await put(b,name,'')).uri); else dl(b,name); c.width=c.height=1; await _sleep(150); } }
  catch(e){ JOB=null; sheetHide(); kgNote('⚠️ Gagal buat poster: '+e.message); return; }
  got.forEach(function(q){ q[1].close&&q[1].close(); }); JOB=null; sheetHide(); var h='✅ '+(pages>1?pages+' poster':'Poster')+' beza '+k+' dah siap<br><span style="color:var(--mut);font-size:.9em">'+(nt?'Gallery › KIRAAN GOLD':'Folder Downloads')+(fail?' · '+fail+' gambar tak dapat dimuat':'')+'</span>';
  if(nt) note1(h,uris,'Beza '+k); else kgNote(h); }

// ================= PINTU MASUK (tab Utama & M1) =================
function fan(L){ var a=L.filter(function(m){return m.img;}).slice(0,3), h='<span class="bkFan" role="button" aria-label="Buka buku">'; for(var i=0;i<3;i++) h+='<i'+(a[i]?' data-bg="'+a[i].img+'"':'')+'></i>'; return h+'</span>'; }
function folder3(L){ var a=L.filter(function(m){return m.img;}).slice(0,3), h='<span class="fd" aria-hidden="true">'; for(var i=2;i>=0;i--) h+='<i'+(a[i]?' data-bg="'+a[i].img+'"':'')+'></i>'; return h+'<b></b></span>'; }
function dress(src){
  var G=$id(src==='M1'?'mgrM1':'mgr'), g=groups(src), ks=Object.keys(g).sort(), cta=$id('bkCta'+src), N=(src==='M1'?M_M1:M).length;
  if(!cta){ cta=D.createElement('div'); cta.id='bkCta'+src; cta.className='bkCta'; cta.setAttribute('role','button'); cta.tabIndex=0; G.parentNode.insertBefore(cta,G); cta.style.marginTop='12px'; cta.addEventListener('click',function(){ open(src,cta.dataset.k,cta.querySelector('.bkFan')); }); }
  cta.style.display=N?'flex':'none'; if(!N) return; deck(src,G); cta.dataset.k=ks[0]; var all=ks.reduce(function(a,k){return a.concat(g[k]);},[]); cta.innerHTML=fan(all)+'<div class="t"><b>Buka buku beza</b><span>'+N+' gambar. Selak, zoom dan simpan.</span></div><span class="g">›</span>';
  Array.prototype.forEach.call(G.querySelectorAll('.bkgrp'),function(d){ var sp=d.querySelector('summary>span'), k=(sp.textContent.match(/\d\.\d/)||[])[0]; if(!g[k]||d.querySelector('.fd')) return; sp.className='bkL'; sp.innerHTML=folder3(g[k])+'<span>BEZA '+k+'</span>';
    var bb=D.createElement('button'), ar=d.querySelector('.bkA'); var tk=ar.parentNode.firstChild; if(tk&&tk.nodeType===3&&/ tarikh/.test(tk.nodeValue)){ var w=D.createElement('span'); w.innerHTML=tk.nodeValue.replace(' tarikh','<span class="bkW"> tarikh</span>'); tk.replaceWith(w); } bb.type='button'; bb.className='bkB'; bb.setAttribute('aria-label','Buka buku beza '+k); bb.innerHTML=IC.book; ar.parentNode.insertBefore(bb,ar);
    bb.addEventListener('click',function(e){ e.preventDefault(); e.stopPropagation(); open(src,k,sp.querySelector('.fd')); }); });
  GBR.hias(cta); GBR.hias(G); window.kgKecil&&kgKecil(G); }

// ================= KAD BEZA: butang simpan, tekan lama, zoom dua jari =================
var ZK={}, zkTag={M15:'',M1:''}, SVGD=IC.save;   // zoom diingat ikut tarikh supaya tak hilang bila grid dilukis semula
function mcOf(t){ return t&&t.closest?t.closest('.mc'):null; }
function media(c){ return c.querySelector('img,canvas'); }
function zof(c){ return ZK[c.dataset.zk]||(ZK[c.dataset.zk]={x:0,y:0,s:1}); }   // x,y = pecahan lebar/tinggi gambar
function zput(c,sm){ var z=zof(c), im=media(c); if(z.s<1.02){ z.s=1; z.x=z.y=0; } z.x=Math.max(1-z.s,Math.min(0,z.x)); z.y=Math.max(1-z.s,Math.min(0,z.y));
  im.style.transition=sm&&R.classList.contains('anim')?'transform .28s cubic-bezier(.2,.8,.2,1)':'none'; im.style.transformOrigin='0 0';
  im.style.transform=z.s===1?'':'translate('+(z.x*100).toFixed(3)+'%,'+(z.y*100).toFixed(3)+'%) scale('+z.s.toFixed(4)+')';
  c.classList.toggle('kz',z.s>1); var b=c.querySelector('.kzr'); if(z.s>1&&!b){ b=D.createElement('button'); b.type='button'; b.className='kzr'; b.setAttribute('aria-label','Saiz asal'); c.appendChild(b); } if(b){ b.style.display=z.s>1?'':'none'; b.innerHTML=z.s.toFixed(1)+'× '+IC.x; } }
function sharp(c){ var im=media(c), id=im&&im.dataset.fid; if(!id||zof(c).s<1.3||im._hi) return; im._hi=1; var u=thumb(id,2200), h=new Image(); h.onload=function(){ if(im.isConnected&&h.naturalWidth>=im.naturalWidth){ im.src=u; } }; h.onerror=function(){ im._hi=0; }; h.src=u; }
function find(c){ var src=c.dataset.src, A=src==='M1'?M_M1:M; return A.find(function(m){return m.date===c.dataset.d;}); }
function ctx(c){ var m=find(c); if(!m||S.open||JOB) return null; S.src=c.dataset.src; S.G=groups(S.src); S.k=m.bk.toFixed(1); S.L=S.G[S.k]; S.i=S.L.indexOf(m); return m; }
function deck(src,G){
  var tag=String(src==='M1'?CURDATE_M1:CURDATE); if(zkTag[src]!==tag){ zkTag[src]=tag; Object.keys(ZK).forEach(function(k){ if(k.indexOf(src+'|')===0) delete ZK[k]; }); }
  Array.prototype.forEach.call(G.querySelectorAll('.mc'),function(c){ var q=c.querySelector('.qfav'); if(!q||c.dataset.zk) return; c.dataset.src=src; c.dataset.d=q.dataset.mdate; c.dataset.zk=src+'|'+q.dataset.mdate;
    var b=D.createElement('button'); b.type='button'; b.className='kdl'; b.setAttribute('aria-label','Simpan gambar '+c.dataset.d); b.innerHTML=SVGD; c.insertBefore(b,q.nextSibling);
    if(zof(c).s>1){ zput(c); var im=media(c); im.addEventListener('load',function(){ sharp(c); }); } });
  if(!G._kad){ G._kad=1; kadBind(G); } }
function kadBind(G){
  var t=null, lp=0, mute=0, touch=0, tapT=0, tapC=null;
  function ukur(c){ var r=media(c).parentNode.getBoundingClientRect(), im=media(c), k=r.width/(c.offsetWidth||1); return {l:r.left+im.offsetLeft*k,t:r.top+im.offsetTop*k,w:im.offsetWidth*k,h:im.offsetHeight*k}; }
  function two(T){ return {d:Math.hypot(T[0].clientX-T[1].clientX,T[0].clientY-T[1].clientY)||1,x:(T[0].clientX+T[1].clientX)/2,y:(T[0].clientY+T[1].clientY)/2}; }
  function pinch(c,T){ var q=two(T), u=ukur(c), z=zof(c); t={c:c,m:'pin',d:q.d,s:z.s,ix:((q.x-u.l)/u.w-z.x)/z.s,iy:((q.y-u.t)/u.h-z.y)/z.s}; }
  function lama(){ clearTimeout(lp); lp=0; }
  G.addEventListener('touchstart',function(e){ touch=Date.now(); var T=e.touches; lama();
    if(T.length>=2){ var c=mcOf(T[0].target)||mcOf(T[1].target); if(!c||!G.contains(c)||D.body.classList.contains('kgGest')) return; if(e.cancelable) e.preventDefault(); e.stopPropagation(); pinch(c,T); mute=Date.now()+600; return; }
    var k=mcOf(e.target); if(!k||e.target.closest('button,.qfav,.err-badge')) { t=null; return; } var p=T[0];
    t={c:k,m:'one',x:p.clientX,y:p.clientY,z:zof(k).s>1&&e.target===media(k),t0:Date.now(),mv:0,ox:zof(k).x,oy:zof(k).y};
    lp=setTimeout(function(){ lp=0; if(!t||t.m!=='one'||t.mv) return; if(!ctx(k)) return; t.m='lama'; mute=Date.now()+1500; try{ navigator.vibrate&&navigator.vibrate(18); }catch(_){} sheetShow(); },450);
  },{capture:true,passive:false});
  G.addEventListener('touchmove',function(e){ if(!t) return; var T=e.touches;
    if(t.m==='pin'&&T.length>=2){ if(e.cancelable) e.preventDefault(); e.stopPropagation(); var q=two(T), u=ukur(t.c), z=zof(t.c); z.s=Math.max(1,Math.min(8,t.s*q.d/t.d)); z.x=(q.x-u.l)/u.w-t.ix*z.s; z.y=(q.y-u.t)/u.h-t.iy*z.s; zputLive(t.c); return; }
    if(t.m==='lama'){ if(e.cancelable) e.preventDefault(); return; }
    var dx=T[0].clientX-t.x, dy=T[0].clientY-t.y; if(!t.mv){ if(Math.hypot(dx,dy)<6) return; t.mv=1; lama();
      if(t.m==='one'&&t.z){ var a=zof(t.c), tegak=Math.abs(dy)>Math.abs(dx), hujung=dy>0?a.y>-.002:a.y<1-a.s+.002; if(tegak&&hujung){ t.m='skrol'; return; } t.m='pan'; mute=Date.now()+400; } }
    if(t.m==='pan'){ if(e.cancelable) e.preventDefault(); e.stopPropagation(); var v=ukur(t.c), w=zof(t.c); w.x=t.ox+dx/v.w; w.y=t.oy+dy/v.h; mute=Date.now()+400; zputLive(t.c); }
  },{capture:true,passive:false});
  function zputLive(c){ var z=zof(c), s=z.s; zput(c); if(s<1.02) z.s=s; }
  function end(e){ lama(); if(!t) return; var c=t.c, m=t.m;
    if(m==='pin'){ e.stopPropagation(); mute=Date.now()+450; if(e.touches.length===1&&zof(c).s>1.02){ var p=e.touches[0]; t={c:c,m:'pan',x:p.clientX,y:p.clientY,mv:1,ox:zof(c).x,oy:zof(c).y}; } else if(!e.touches.length||zof(c).s<=1.02) t=null; zput(c); sharp(c); return; }
    if(m==='lama'||m==='pan'){ if(e.cancelable) e.preventDefault(); if(!e.touches.length) t=null; return; }
    if(m==='one'&&!t.mv&&t.z){ var n=Date.now(); if(tapC===c&&n-tapT<330){ var z=zof(c); z.s=1; zput(c,true); tapC=null; mute=n+400; if(e.cancelable) e.preventDefault(); } else { tapC=c; tapT=n; } }
    if(!e.touches.length) t=null; }
  G.addEventListener('touchend',end,{capture:true,passive:false}); G.addEventListener('touchcancel',function(){ lama(); if(t&&t.m==='pin') zput(t.c); t=null; },true);
  G.addEventListener('contextmenu',function(e){ if(mcOf(e.target)&&Date.now()-touch<3000) e.preventDefault(); });
  G.addEventListener('click',function(e){ var c=mcOf(e.target); if(!c) return; var stop=function(){ e.stopPropagation(); e.preventDefault(); };
    if(e.target.closest('.kdl')){ stop(); var m=find(c); if(!m||JOB) return; if(!S.open) S.src=c.dataset.src; saveOne(m); return; }
    if(e.target.closest('.kzr')){ stop(); zof(c).s=1; zput(c,true); return; }
    if(Date.now()<mute||(zof(c).s>1&&e.target===media(c))) stop(); },true); }
['renderMatches','renderMatchesM1'].forEach(function(n){ var f=window[n], src=n==='renderMatches'?'M15':'M1'; if(typeof f!=='function') return; window[n]=function(){ var r=f.apply(this,arguments); try{ dress(src); }catch(e){ console.warn('buku',e); } return r; }; });

window.BUKU={lukis:hUrl,simpan:function(src,m){ if(JOB) return; if(!S.open) S.src=src; saveOne(m); },
  // untuk vs.js: tulis satu fail (Gallery dalam app, Downloads dalam web)
  tulis:async function(b,name){ var n=safe(name)+'.'+extOf(b); if(native()) return put(b,n,''); dl(b,n); return null; },
  nama:function(src,m){ return 'Beza_'+m.bk.toFixed(1)+'_'+m.date+(src==='M1'?'_M1':''); },nota:function(h,u,t){ if(native()) note1(h,u,t); else kgNote(h); },tiada:noKey,
  blob:getBlob,open:open,close:close,step:step,state:S,
  back:function(){ var s=$id('bkS'); if(s&&s.classList.contains('on')){ if(JOB) JOB.stop=true; else sheetHide(); return true; } if(!S.open) return false; if(Z.on) zoomClose(); else close(); return true; }};
})();
