/* ===== VS =====
   Tekan gambar (folder beza / favorit) → gambar terbang keluar jadi skrin penuh, market sekarang di atas.
   Panel chart semasa (#kgPin) TIDAK dialih dalam DOM: cuma dijadikan position:fixed, jadi TradingView kekal hidup. */
(function(){
'use strict';
var D=document, R=D.documentElement, $id=function(i){return D.getElementById(i);};
var BULAN=['Jan','Feb','Mac','Apr','Mei','Jun','Jul','Ogos','Sep','Okt','Nov','Dis'];
var KOSONG="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='9'/%3E";
var el=null, q=null, X=null, LY=null, IMG=null, A={x:0,y:0,s:1,b:null,im:null,ar:16/9}, V={x:0,y:0,sx:1,sy:1}, B={x:0,y:0,w:1,h:1}, SPR='cubic-bezier(.22,1,.36,1)';
function anim(){ return R.classList.contains('anim')&&!!Element.prototype.animate; }
function nice(d){ var p=String(d).split('-'); return p.length<3?d:(+p[2])+' '+BULAN[+p[1]-1]+' '+p[0]; }
function thumb(id,w){ return 'https://drive.google.com/thumbnail?id='+id+'&sz=w'+w; }
function k(n){ return '<i class="ki ki-'+n+'" aria-hidden="true"></i>'; }
function ls(a,b){ try{ if(b===undefined) return localStorage.getItem(a); localStorage.setItem(a,b); }catch(e){ return null; } }
function pendek(d){ var p=String(d).split('-'); return p.length<3?d:(+p[2])+' '+BULAN[+p[1]-1]+' '+p[0].slice(2); }
function esc(t){ var x=D.createElement('i'); x.textContent=String(t==null?'':t); return x.innerHTML; }
function land(){ return innerWidth>innerHeight; }

function build(){
  el=D.createElement('div'); el.id='vs'; el.setAttribute('role','dialog'); el.setAttribute('aria-label','Banding dengan market sekarang');
  el.innerHTML='<div class="bg"></div><div class="in"><div class="vt"><div class="tt"><b></b><span></span></div><button type="button" data-v="x" aria-label="Tutup">'+k('x')+'</button></div>'+
    '<div class="mid"><div class="pa"></div><div class="sp" role="separator" aria-label="Tarik untuk ubah saiz"></div><div class="pb"><div class="ly"><img alt=""></div><div class="gl"></div><div class="zz"></div><div class="tip"><i>Leret tukar gambar, cubit zoom, tekan anak panah 4 hala untuk gerakkan</i></div></div></div>'+
    '<div class="rg"><div><label><span>Lebar</span><input type="range" min="30" max="500" data-r="sx"></label><label><span>Tinggi</span><input type="range" min="30" max="500" data-r="sy"></label></div></div>'+
    '<div class="vs"></div><div class="vb"><button type="button" data-v="p" aria-label="Sebelum">'+k('left')+'</button><button type="button" data-v="rg" aria-label="Gerak dan regang gambar">'+k('regang')+'</button><button type="button" data-v="rs" aria-label="Reset">'+k('undo')+'</button>'+
    '<button type="button" class="fv" data-v="fv" aria-label="Favorit">'+k('star')+k('starf')+'</button><button type="button" class="fo" data-v="fo" aria-label="Follow">'+k('pin')+k('pinf')+'</button><button type="button" class="pd" data-v="pd" aria-label="Padam gambar semasa ini">'+k('trash')+'</button><button type="button" data-v="sv" aria-label="Simpan gambar">'+k('save')+'</button><button type="button" data-v="n" aria-label="Seterusnya">'+k('right')+'</button></div></div>';
  D.body.appendChild(el); q=function(s){ return el.querySelector(s); }; LY=q('.ly'); IMG=q('.ly img');
  el.addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b||!X||b.disabled) return;
    if(b.dataset.j){ pergi(+b.dataset.j); return; }
    switch(b.dataset.v){ case 'x': tutup(); break; case 'p': pergi(X.i-1); break; case 'n': pergi(X.i+1); break; case 'rs': reset(true); if(X.st&&A.im){ A.x=A.y=0; A.s=1; atasLukis(true); } break;
      case 'rg': var on=q('.rg').classList.toggle('on'); b.classList.toggle('on',on); b.setAttribute('aria-pressed',on); setTimeout(function(){ if(X) ukur(true); },340); break;
      case 'sv': simpanDua(b); break; case 'cb': tunjuk(X.i,0); break; case 'fv': X.L[X.i].fav&&X.L[X.i].fav(b,IMG); break;
      case 'fo': X.L[X.i].ikut&&b.classList.toggle('on',X.L[X.i].ikut(true)); break; case 'pd': X.L[X.i].padam&&X.L[X.i].padam(); break; } });
  el.querySelectorAll('.rg input').forEach(function(r){ r.addEventListener('input',function(){ var P=q('.pb').getBoundingClientRect(); skala(P.width/2,P.height/2,r.dataset.r==='sx'?r.value/100:V.sx,r.dataset.r==='sy'?r.value/100:V.sy); }); });
  jari(q('.pb')); jariAtas(q('.pa')); pemisah(q('.sp'));
  addEventListener('keydown',function(e){ if(!X) return; if(e.key!=='Escape'&&e.target.closest&&e.target.closest('textarea,input')) return; if(e.key==='Escape'){ if(!(window.FAVUI&&FAVUI.back())) tutup(); } else if(e.key==='ArrowRight') pergi(X.i+1); else if(e.key==='ArrowLeft') pergi(X.i-1); });
  addEventListener('resize',function(){ if(X) ukur(true); }); }

// ---------- susun atur ----------
function pin(){ return $id('kgPin'); }
function ratio(){ var r=+ls(land()?'kg_vs_rl':'kg_vs_r'); return r>=.2&&r<=.8?r:.5; }
function ukur(simpanView){   // kira ruang, letak chart semasa & gambar
  var mid=q('.mid'), pa=q('.pa'), W=mid.clientWidth, H=mid.clientHeight, l=land(), P=pin();
  if(X.live||X.st){ var s=Math.round(((l?W:H)-22)*ratio()); pa.style.flexBasis=s+'px'; var r=pa.getBoundingClientRect(); if(X.st) atasMuat(!simpanView); else P.setAttribute('style','position:fixed;left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px'); }
  muat(); if(!simpanView) reset(false); else lukis(); }
function muat(){ var im=IMG, p=q('.pb'), W=p.clientWidth, H=p.clientHeight, a=X.ar||16/9, w=Math.min(W,H*a), h=w/a; B={x:(W-w)/2,y:(H-h)/2,w:w,h:h}; im.style.width=w+'px'; im.style.height=h+'px'; }
function lukis(sm){ var p=q('.pb'), W=p.clientWidth, H=p.clientHeight, w=B.w*V.sx, h=B.h*V.sy, m=70; V.x=Math.max(m-w-B.x,Math.min(W-m-B.x,V.x)); V.y=Math.max(m-h-B.y,Math.min(H-m-B.y,V.y));
  var im=IMG; im.style.transition=sm&&anim()?'transform .38s cubic-bezier(.22,1,.36,1)':'none'; im.style.transform='translate3d('+(B.x+V.x)+'px,'+(B.y+V.y)+'px,0) scale('+V.sx+','+V.sy+')';
  el.querySelectorAll('.rg input').forEach(function(r){ r.value=Math.round(V[r.dataset.r]*100); }); var z=q('.zz'), on=Math.abs(V.sx-1)>.02||Math.abs(V.sy-1)>.02; z.classList.toggle('on',on); if(on) z.textContent=Math.abs(V.sx-V.sy)<.02?V.sx.toFixed(1)+'×':'L '+V.sx.toFixed(1)+'×  T '+V.sy.toFixed(1)+'×'; }
function reset(sm){ V={x:0,y:0,sx:1,sy:1}; lukis(sm); }
function had(v){ return Math.max(.3,Math.min(8,v)); }
function skala(cx,cy,sx,sy,sm){ sx=had(sx); sy=had(sy); var ix=(cx-B.x-V.x)/V.sx, iy=(cy-B.y-V.y)/V.sy; V.sx=sx; V.sy=sy; V.x=cx-B.x-ix*sx; V.y=cy-B.y-iy*sy; lukis(sm); if(sx>1.25) tajam(); }
function tajam(){ var t=X&&X.L[X.i]; if(!t||!t.id||t._hi||GBR.off()||!/^https/.test(t.src||'')) return; t._hi=1; var h=new Image(), i=X.i; h.onload=function(){ t.src=h.src; if(X&&X.i===i&&X.L[i]===t) IMG.src=h.src; }; h.onerror=function(){ t._hi=0; }; h.src=thumb(t.id,2200); }

// ---------- gambar market yang disimpan (atas): zoom dan geser sendiri ----------
function atasMuat(asal){ var p=q('.pa'), W=p.clientWidth, H=p.clientHeight, w=Math.min(W,H*A.ar), h=w/A.ar; A.b={x:(W-w)/2,y:(H-h)/2,w:w,h:h}; if(asal){ A.x=A.y=0; A.s=1; } if(A.im){ A.im.style.width=w+'px'; A.im.style.height=h+'px'; atasLukis(); } }
function atasLukis(sm){ var p=q('.pa'), W=p.clientWidth, H=p.clientHeight, b=A.b, w=b.w*A.s, h=b.h*A.s, m=70; A.x=Math.max(m-w-b.x,Math.min(W-m-b.x,A.x)); A.y=Math.max(m-h-b.y,Math.min(H-m-b.y,A.y)); A.im.style.transition=sm&&anim()?'transform .38s cubic-bezier(.22,1,.36,1)':'none'; A.im.style.transform='translate3d('+(b.x+A.x)+'px,'+(b.y+A.y)+'px,0) scale('+A.s+')'; }
function atasSkala(cx,cy,s,sm){ s=had(s); var ix=(cx-A.b.x-A.x)/A.s, iy=(cy-A.b.y-A.y)/A.s; A.s=s; A.x=cx-A.b.x-ix*s; A.y=cy-A.b.y-iy*s; atasLukis(sm); }
function atasTunjuk(t,dir){ var x=X, n=new Image(), l=A.im; n.alt=''; n.style.visibility='hidden'; n.dataset.k=t.atas.id; A.im=n; l?l.replaceWith(n):q('.pa').appendChild(n);
  idbGet(t.atas.id).then(function(u){ if(X!==x||A.im!==n) return; if(!u){ q('.pa').dataset.kosong='1'; return; } n.onload=function(){ if(X!==x||A.im!==n) return; delete q('.pa').dataset.kosong; A.ar=n.naturalWidth/n.naturalHeight; atasMuat(false); n.style.visibility=''; if(anim()) n.animate([{opacity:0},{opacity:1}],{duration:dir?220:300,easing:'ease-out'}); }; n.src=u; }); }
function jariAtas(p){ var P=new Map(), g=null, tap=0, mv=false, sw=0, vx=0, lt=0;
  function rel(e){ var r=p.getBoundingClientRect(); return {x:e.clientX-r.left,y:e.clientY-r.top}; }
  function mula(){ var a=Array.from(P.values()); if(a.length>1){ var cx=(a[0].x+a[1].x)/2, cy=(a[0].y+a[1].y)/2; g={m:2,d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)||1,s:A.s,ix:(cx-A.b.x-A.x)/A.s,iy:(cy-A.b.y-A.y)/A.s}; } else g=a.length?{m:1,x:a[0].x,y:a[0].y,ox:A.x,oy:A.y}:null; }
  p.addEventListener('pointerdown',function(e){ if(e.button||!X||!X.st||!A.im) return; try{ p.setPointerCapture(e.pointerId); }catch(_){} if(!P.size){ mv=false; sw=0; } else { if(sw===1) leretLepas(0,true); sw=2; } vx=0; lt=performance.now(); P.set(e.pointerId,rel(e)); mula(); });
  p.addEventListener('pointermove',function(e){ if(!P.has(e.pointerId)||!g||!X||!X.st) return; var o=P.get(e.pointerId), n=rel(e); P.set(e.pointerId,n); var a=Array.from(P.values());
    if(g.m===2&&a.length>1){ mv=true; var cx=(a[0].x+a[1].x)/2, cy=(a[0].y+a[1].y)/2; A.s=had(g.s*(Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)||1)/g.d); A.x=cx-A.b.x-g.ix*A.s; A.y=cy-A.b.y-g.iy*A.s; }
    else { if(!mv&&Math.hypot(n.x-g.x,n.y-g.y)<6) return; var t=performance.now(), dt=Math.max(4,t-lt); lt=t; vx=.7*(n.x-o.x)/dt+.3*vx;
      if(!gerak()||sw===1){ if(!mv&&!sw) sw=Math.abs(n.x-g.x)>Math.abs(n.y-g.y)?1:2; mv=true; if(sw===1) leret(n.x-g.x); return; }
      mv=true; A.x=g.ox+n.x-g.x; A.y=g.oy+n.y-g.y; } atasLukis(); });
  function up(e){ if(!P.delete(e.pointerId)) return; var c=rel(e); mula(); if(!P.size&&sw===1){ sw=0; leretLepas(performance.now()-lt<80?vx:0,e.type!=='pointerup'); return; } if(P.size||mv||!X||!X.st) return; var n=performance.now(); if(e.type==='pointerup'&&n-tap<320){ tap=0; if(A.s===1&&!A.x&&!A.y) atasSkala(c.x,c.y,2.4,true); else { A.x=A.y=0; A.s=1; atasLukis(true); } } else tap=n; }
  p.addEventListener('pointerup',up); p.addEventListener('pointercancel',up);
  p.addEventListener('wheel',function(e){ if(!X||!X.st) return; e.preventDefault(); var c=rel(e); atasSkala(c.x,c.y,A.s*(e.deltaY<0?1.12:1/1.12)); },{passive:false}); }
function atasKanvas(){ var p=q('.pa'), W=p.clientWidth, H=p.clientHeight, c=D.createElement('canvas'), x; c.width=W*3; c.height=H*3; x=c.getContext('2d'); x.scale(3,3); x.imageSmoothingQuality='high'; x.fillStyle='#000'; x.fillRect(0,0,W,H); if(A.im&&A.im.naturalWidth) x.drawImage(A.im,A.b.x+A.x,A.b.y+A.y,A.b.w*A.s,A.b.h*A.s); return c; }

// ---------- leret: satu jari ke tepi = gambar seterusnya / sebelum. Gambar cuma boleh diseret bila butang gerak hidup ----------
var JARAK=14;
function gerak(){ return q('[data-v=rg]').classList.contains('on'); }
function leretBersih(){ LY.style.transform=''; if(A.im) A.im.style.translate=''; if(X){ if(X.pk) X.pk.remove(); X.pk=null; X.pj=-1; X.sw=0; X.lr=false; } }
function leret(dx){ var d=dx<0?1:-1, j=X.i+d, t=X.L[j], W=q('.pb').clientWidth; if(!t) dx*=.25; X.sw=dx;   // hujung senarai: melawan sikit, tak pergi mana
  if(X.L[X.i].atas){ if(A.im) A.im.style.translate=dx+'px'; return; }
  if(!X.lr){ X.lr=true; if(LY.getAnimations) LY.getAnimations().forEach(function(a){ a.cancel(); }); if(X.gh){ X.gh.remove(); X.gh=null; } }
  if(X.pj!==j){ if(X.pk) X.pk.remove(); X.pk=null; X.pj=j; var s=t&&(sedia(t)||t.lo); if(s){ var p=X.pk=LY.cloneNode(false), n=new Image(); p.className='ly gh'; n.alt=''; n.style.cssText=IMG.style.cssText; n.style.backgroundImage='none'; n.src=s; p.appendChild(n); LY.parentNode.insertBefore(p,LY); } }
  LY.style.transform='translate3d('+dx+'px,0,0)'; if(X.pk) X.pk.style.transform='translate3d('+(dx+d*(W+JARAK))+'px,0,0)'; }
function leretLepas(v,batal){ if(!X) return; var dx=X.sw, d=dx<0?1:-1, j=X.i+d, W=q('.pb').clientWidth, laju=Math.abs(v)>.35, sama=v*dx>0;
  if(!batal&&X.L[j]&&(laju?sama&&Math.abs(dx)>16:Math.abs(dx)>Math.min(W*.22,110))){ X.dari=dx; pergi(j); return; }
  var pk=X.pk, atas=X.L[X.i].atas&&A.im; X.pk=null; leretBersih(); if(!anim()||!dx){ if(pk) pk.remove(); return; }
  var o={duration:260,easing:SPR}; if(atas){ atas.animate([{translate:dx+'px'},{translate:'0px'}],o); return; }
  LY.animate([{transform:'translate3d('+dx+'px,0,0)'},{transform:'none'}],o); if(pk) pk.animate([{transform:pk.style.transform},{transform:'translate3d('+d*(W+JARAK)+'px,0,0)'}],o).onfinish=function(){ pk.remove(); }; }

// ---------- jari: seret (dengan momentum), cubit, ketuk 2x ----------
function jari(p){ var P=new Map(), g=null, tap=0, tx=0, mv=false, sw=0, raf=0, vx=0, vy=0, lt=0, dirty=false;
  function rel(e){ var r=p.getBoundingClientRect(); return {x:e.clientX-r.left,y:e.clientY-r.top}; }
  function mula(){ var a=Array.from(P.values()); if(a.length>1){ var d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)||1, cx=(a[0].x+a[1].x)/2, cy=(a[0].y+a[1].y)/2; g={m:2,d:d,sx:V.sx,sy:V.sy,ix:(cx-B.x-V.x)/V.sx,iy:(cy-B.y-V.y)/V.sy}; } else if(a.length) g={m:1,x:a[0].x,y:a[0].y,ox:V.x,oy:V.y}; else g=null; }
  function henti(){ cancelAnimationFrame(raf); raf=0; dirty=false; }
  function frame(){ raf=0; if(dirty){ dirty=false; lukis(); } }
  p.addEventListener('pointerdown',function(e){ if(e.button||!X||e.target.closest('button')) return; henti(); try{ p.setPointerCapture(e.pointerId); }catch(_){} if(!P.size){ mv=false; sw=0; } else { if(sw===1) leretLepas(0,true); sw=2; } P.set(e.pointerId,rel(e)); vx=vy=0; lt=performance.now(); tip(false); mula(); });
  p.addEventListener('pointermove',function(e){ if(!P.has(e.pointerId)||!g) return; var o=P.get(e.pointerId), n=rel(e); P.set(e.pointerId,n); var a=Array.from(P.values());
    if(g.m===2&&a.length>1){ mv=true; var f=(Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)||1)/g.d, cx=(a[0].x+a[1].x)/2, cy=(a[0].y+a[1].y)/2; V.sx=had(g.sx*f); V.sy=had(g.sy*f); V.x=cx-B.x-g.ix*V.sx; V.y=cy-B.y-g.iy*V.sy; }
    else { if(!mv&&Math.hypot(n.x-g.x,n.y-g.y)<6) return; var t=performance.now(), dt=Math.max(4,t-lt); lt=t; vx=.7*(n.x-o.x)/dt+.3*vx; vy=.7*(n.y-o.y)/dt+.3*vy;
      if(!gerak()||sw===1){ if(!X) return; if(!mv&&!sw) sw=Math.abs(n.x-g.x)>Math.abs(n.y-g.y)?1:2; mv=true; if(sw===1) leret(n.x-g.x); return; }   // sw: 1 = leret, 2 = bukan leret (menegak / lepas cubit)
      mv=true; V.x=g.ox+n.x-g.x; V.y=g.oy+n.y-g.y; }
    dirty=true; if(!raf) raf=requestAnimationFrame(frame); });
  function up(e){ if(!P.delete(e.pointerId)) return; var dua=g&&g.m===2; mula(); if(P.size) return; if(dua&&V.sx>1.25) tajam();
    if(sw===1){ sw=0; leretLepas(performance.now()-lt<80?vx:0,e.type!=='pointerup'); return; }
    if(mv){ if(!dua&&gerak()&&anim()&&performance.now()-lt<60&&Math.hypot(vx,vy)>.25){ var l=performance.now(); (function luncur(t){ var dt=Math.min(32,Math.max(1,t-l)); l=t; var d=Math.pow(.994,dt); V.x+=vx*dt; V.y+=vy*dt; vx*=d; vy*=d; lukis(); if(Math.hypot(vx,vy)>.03&&X) raf=requestAnimationFrame(luncur); else raf=0; })(l); } return; }
    var n=performance.now(), c=rel(e); if(e.type==='pointerup'&&n-tap<320&&Math.abs(c.x-tx)<40){ tap=0; var asal=Math.abs(V.sx-1)<.02&&Math.abs(V.sy-1)<.02&&Math.hypot(V.x,V.y)<3; if(asal) skala(c.x,c.y,2.4,2.4,true); else reset(true); } else { tap=n; tx=c.x; } }
  p.addEventListener('pointerup',up); p.addEventListener('pointercancel',up);
  p.addEventListener('wheel',function(e){ e.preventDefault(); var c=rel(e), f=e.deltaY<0?1.12:1/1.12; skala(c.x,c.y,V.sx*f,V.sy*f); },{passive:false}); }
function pemisah(s){ var g=null, raf=0; s.addEventListener('pointerdown',function(e){ if(!X) return; g={id:e.pointerId}; try{ s.setPointerCapture(e.pointerId); }catch(_){} s.classList.add('dr'); D.body.classList.add('vsDr'); });
  s.addEventListener('pointermove',function(e){ if(!g||e.pointerId!==g.id) return; var m=q('.mid').getBoundingClientRect(), l=land(), r=l?(e.clientX-m.left-11)/(m.width-22):(e.clientY-m.top-11)/(m.height-22); r=Math.max(.2,Math.min(.8,r)); g.r=r; ls(l?'kg_vs_rl':'kg_vs_r',r.toFixed(3)); if(!raf) raf=requestAnimationFrame(function(){ raf=0; if(X) ukur(true); }); });
  function up(){ if(!g) return; g=null; s.classList.remove('dr'); D.body.classList.remove('vsDr'); } s.addEventListener('pointerup',up); s.addEventListener('pointercancel',up); }
function tip(on){ q('.tip').classList.toggle('on',on); }

// ---------- isi ----------
function isi(){ var t=X.L[X.i]; q('.vt b').textContent=t.tajuk; q('.vt span').innerHTML=(X.L.length>1?(X.i+1)+' / '+X.L.length+' · ':'')+t.sub;
  q('[data-v=p]').disabled=X.i<1; q('[data-v=n]').disabled=X.i>=X.L.length-1; var f=q('.fv'); f.style.display=t.fav?'':'none'; f.classList.toggle('on',!!(t.ada&&t.ada())); var fo=q('.fo'); fo.style.display=t.ikut&&!t.atas?'':'none'; fo.classList.toggle('on',!!(t.ikut&&t.ikut())); q('.pd').style.display=t.padam?'':'none';
  [].forEach.call(q('.vs').children,function(b,i){ b.classList.toggle('on',i===X.i); }); var c=q('.vs').children[X.i]; if(c) q('.vs').scrollTo({left:c.offsetLeft-q('.vs').clientWidth/2+34,behavior:anim()?'smooth':'auto'}); }
// keadaan: '' = ada gambar, 'muat' = tengah ambil, 'gagal' = semua laluan dah dicuba
function keadaan(s){ var g=q('.gl'); g.className='gl'+(s?' on':''); g.innerHTML=s==='muat'?'<i class="pu" role="status" aria-label="Memuat gambar"></i>':s==='gagal'?'<div>'+(navigator.onLine===false?'Tiada internet. Sambung dulu, lepas tu cuba lagi.':'Google Drive tak bagi gambar ni sekarang.')+'<button type="button" data-v="cb">Cuba lagi</button></div>':''; }
function letak(src,segera){ var t=X.L[X.i], n=new Image(); n.alt=''; n.decoding=segera?'sync':'async'; n.style.cssText=IMG.style.cssText; n.style.transition='none'; n.style.visibility=''; n.dataset.k=t.kunci;   // elemen baru setiap tarikh: gambar lama tak boleh tertinggal bawah tajuk baru
  if(t.lo){ n.style.backgroundImage='url("'+t.lo+'")'; n.style.backgroundSize='100% 100%'; } else n.style.backgroundImage='none';
  n.onload=function(){ n.style.backgroundImage='none'; if(!X||IMG!==n||!n.naturalWidth) return; keadaan(''); var a=n.naturalWidth/n.naturalHeight; if(Math.abs(a-X.ar)>.01){ X.ar=a; muat(); lukis(); } };
  n.onerror=function(){ n.onload=n.onerror=null; n.src=KOSONG; t.src=t.dom=null; if(t.id) GBR.lupa(t.id); if(!X||IMG!==n) return; if(!t._ul){ t._ul=1; tunjuk(X.i,0); } else keadaan('gagal'); };
  IMG.replaceWith(n); IMG=n; if(src) n.src=src; else { n.onload=n.onerror=null; n.src=KOSONG; } }
function sedia(t){ var d=t.dom; return t.src||(d&&d.isConnected&&d.complete&&d.naturalWidth?t.src=d.currentSrc||d.src:null)||(t.id&&GBR.ada(t.id)?t.src=GBR.ada(t.id):null); }   // dah ada dalam phone/skrin?
function sumber(t){ var s=sedia(t); return s?Promise.resolve(s):Promise.resolve(t.ambil()).catch(function(){ return null; }).then(function(u){ if(u) t.src=u; return u; }); }
function tunjuk(j,dir){ var t=X.L[j], s=sedia(t), lama=null, ly=LY, x=X; clearTimeout(X.tm); if(dir&&anim()&&!X.gh){ lama=X.gh=ly.cloneNode(true); lama.className='ly gh'; lama.style.transform=''; }
  var dari=X.dari, W=q('.pb').clientWidth+JARAK, L=dari!=null; X.dari=null; leretBersih(); keadaan(''); letak(s,L);
  if(lama){ ly.parentNode.insertBefore(lama,ly); lama.animate(L?[{transform:'translate3d('+dari+'px,0,0)'},{transform:'translate3d('+(-dir*W)+'px,0,0)'}]:[{transform:'none',opacity:1},{transform:'translate3d('+(-dir*26)+'%,0,0)',opacity:0}],{duration:L?320:260,easing:L?SPR:'cubic-bezier(.4,0,.6,1)',fill:'forwards'}).onfinish=function(){ lama.remove(); if(x.gh===lama) x.gh=null; }; }
  if(dir&&anim()) ly.animate(L?[{transform:'translate3d('+(dari+dir*W)+'px,0,0)'},{transform:'none'}]:[{transform:'translate3d('+(dir*40)+'%,0,0)',opacity:0},{transform:'none',opacity:1}],{duration:L?320:380,easing:SPR});
  if(s){ if(V.sx>1.25) tajam(); return; }
  X.tm=setTimeout(function(){ if(X===x&&X.i===j) keadaan('muat'); },160);
  sumber(t).then(function(u){ if(X!==x||X.i!==j) return; clearTimeout(X.tm); if(u){ letak(u); if(V.sx>1.25) tajam(); } else keadaan('gagal'); }); }
function jiran(){ if(X) [X.i+1,X.i-1].forEach(function(n){ var t=X.L[n]; if(t&&t.id&&!sedia(t)) GBR.penuh(t.id); }); }
function pergi(j){ if(!X||j<0||j>=X.L.length||j===X.i) return; var dir=j>X.i?1:-1, a=X.L[X.i].atas&&X.L[j].atas; X.i=j; isi(); try{ navigator.vibrate&&navigator.vibrate(7); }catch(_){}
  if(a){ X.dari=null; X.sw=0; atasTunjuk(X.L[j],dir); return; }   // gambar bawah sama, cuma gambar market bertukar
  X.L[j]._ul=0; tunjuk(j,dir); jiran(); }   // zoom & kedudukan kekal supaya setiap tarikh dibanding pada skala yang sama

// ---------- buka / tutup ----------
function rImg(im){ if(!im) return null; var r=im.getBoundingClientRect(), a=(im.naturalWidth/im.naturalHeight)||16/9; if(r.width<40||r.bottom<20||r.top>innerHeight-20) return null; var w=Math.min(r.width,r.height*a), h=w/a; return {left:r.left+(r.width-w)/2,top:r.top+(r.height-h)/2,width:w,height:h,ar:a}; }
function rDst(){ var p=q('.pb').getBoundingClientRect(); return {left:p.left+B.x,top:p.top+B.y,width:B.w,height:B.h}; }
function terbang(src,a,b,ms,ease,done){ var f=D.createElement('div'), i=new Image(); f.className='vsF'; i.decoding='sync'; i.src=src; f.appendChild(i); f.style.width=b.width+'px'; f.style.height=b.height+'px'; D.body.appendChild(f);
  var T=function(r,rd){ return {transform:'translate3d('+r.left+'px,'+r.top+'px,0) scale('+(r.width/b.width)+','+(r.height/b.height)+')',borderRadius:rd+'px'}; };
  f.animate([T(a,ms>400?14:0),T(b,ms>400?0:10)],{duration:ms,easing:ease,fill:'forwards'}).onfinish=function(){ done(); f.remove(); }; }
function buka(o){   // o: {L,i,from,live,tutup}
  if(X) return; D.body.classList.remove('vsZ'); if(!el) build(); var P=pin(), box=$id('kgPinBox'), im=o.from, t=o.L[o.i], a=rImg(im);
  X={L:o.L,i:o.i,ar:a?a.ar:16/9,o:o,live:false,st:!!t.atas}; if(im&&im.naturalWidth) t.src=t.src||im.currentSrc||im.src;
  q('.rg').classList.remove('on'); q('[data-v=rg]').classList.remove('on'); q('[data-v=rg]').setAttribute('aria-pressed','false'); leretBersih();
  var S=q('.vs'); S.innerHTML=''; if(o.L.length>1) o.L.forEach(function(x,j){ var b=D.createElement('button'); b.type='button'; b.dataset.j=j; b.setAttribute('aria-label',x.tajuk); if(x.id&&!x.atas){ b.dataset.bg=x.id; } b.innerHTML='<span>'+esc(x.pendek)+'</span>'; S.appendChild(b); x._ul=0; }); S.style.display=o.L.length>1?'':'none';
  // chart semasa ikut sekali kalau panel tu ada dalam tab ini
  var pr=null; if(!X.st&&o.live!==false&&P&&P.offsetParent!==null&&box){ X.live=true; if(box.offsetParent===null){ X.tg=1; $id('kgPinTg').click(); } pr=box.getBoundingClientRect(); X.gaya=P.getAttribute('style'); var c=getComputedStyle(P), sp=D.createElement('div'); sp.style.cssText='height:'+P.offsetHeight+'px;margin:'+c.marginTop+' '+c.marginRight+' '+c.marginBottom+' '+c.marginLeft; P.parentNode.insertBefore(sp,P); X.sp=sp; D.body.classList.add('kgVS'); window.KGC&&KGC.vs(true); }
  el.classList.toggle('sorang',!X.live&&!X.st); el.classList.toggle('stat',X.st); if(!X.st&&A.im){ A.im.remove(); A.im=null; } if(X.st) A.ar=16/9; el.classList.add('on'); D.body.style.overflow='hidden'; isi(); ukur(false); tunjuk(X.i,0); if(X.st) atasTunjuk(t,0); GBR.hias(S);
  try{ navigator.vibrate&&navigator.vibrate(9); }catch(_){}
  if(anim()){ var ly=LY, bg=q('.bg'); bg.animate([{opacity:0},{opacity:1}],{duration:240,easing:'ease-out'}); ['.vt','.vb','.vs','.sp'].forEach(function(s,n){ var e=q(s); if(e) e.animate([{opacity:0,transform:'translate3d(0,'+(s==='.vt'?-18:22)+'px,0)'},{opacity:1,transform:'none'}],{duration:440,delay:90+n*25,easing:SPR,fill:'backwards'}); });
    if(X.live&&pr&&pr.height){ var r2=P.getBoundingClientRect(); P.animate([{transform:'translate3d('+(pr.left-r2.left)+'px,'+(pr.top-r2.top)+'px,0)'},{transform:'none'}],{duration:480,easing:SPR}); }
    if(a&&t.src){ ly.style.visibility='hidden'; terbang(t.src,a,rDst(),520,SPR,function(){ if(el) ly.style.visibility=''; }); } else ly.animate([{opacity:0,transform:'scale(.9)'},{opacity:1,transform:'none'}],{duration:420,easing:SPR}); }
  X.masa=setTimeout(function(){ if(!X) return; tajam(); jiran(); var n=+(ls('kg_vs_tip2')||0); if(n<3){ ls('kg_vs_tip2',String(n+1)); tip(true); setTimeout(function(){ el&&tip(false); },3200); } },700); }
function tutup(){ if(!X) return; var x=X, P=pin(), box=$id('kgPinBox'), t=x.L[x.i], src=t.src, p0=x.live?P.getBoundingClientRect():null, d0=rDst(), asal=Math.abs(V.sx-1)<.05&&Math.abs(V.sy-1)<.05&&Math.hypot(V.x,V.y)<30; clearTimeout(x.masa); X=null; tip(false);
  if(asal){ d0.left+=V.x; d0.top+=V.y; } if(x.live){ window.KGC&&KGC.vs(false); D.body.classList.remove('kgVS'); if(anim()) D.body.classList.add('vsZ'); P.setAttribute('style',x.gaya); x.sp&&x.sp.remove(); if(x.tg) $id('kgPinTg').click(); }
  D.body.style.overflow=''; var im=x.o.balik?x.o.balik(x.i):null, a=rImg(im);
  if(!anim()){ el.classList.remove('on'); x.o.tutup&&x.o.tutup(x.i); return; }
  if(x.live&&box.offsetParent!==null){ var p1=box.getBoundingClientRect(); P.animate([{transform:'translate3d('+(p0.left-p1.left)+'px,'+(p0.top-p1.top)+'px,0)'},{transform:'none'}],{duration:380,easing:SPR}); }
  var ly=LY; if(a&&src&&asal){ ly.style.visibility='hidden'; im.style.visibility='hidden'; terbang(src,d0,a,360,'cubic-bezier(.4,0,.15,1)',function(){ im.style.visibility=''; ly.style.visibility=''; }); } else ly.animate([{opacity:1},{opacity:0}],{duration:200});
  el.animate([{opacity:1},{opacity:0}],{duration:260,easing:'ease-out',fill:'forwards'}).onfinish=function(){ this.cancel(); if(!X) el.classList.remove('on'); }; setTimeout(function(){ D.body.classList.remove('vsZ'); },390);
  setTimeout(function(){ x.o.tutup&&x.o.tutup(x.i); },420); }

// ---------- simpan: gambar banding (macam skrin, tanpa butang) + gambar original, sekali tekan ----------
var SIBUK=false;
function tunggu(n){ return new Promise(function(z){ (function f(){ n--<1?z():requestAnimationFrame(f); })(); }); }
async function tangkap(r){   // isi TradingView tak boleh dibaca JavaScript, jadi app Android yang ambil dari skrin sendiri
  var P=kgIsNative()?kgPlug('Skrin'):null; if(!P||!P.tangkap) return null; var n=$id('kgSaveNote'), v=n&&n.style.visibility;
  try{ if(n) n.style.visibility='hidden'; D.body.classList.add('vsSnap'); await tunggu(3); await new Promise(function(z){ setTimeout(z,60); }); var o=await P.tangkap({x:r.left,y:r.top,w:r.width,h:r.height,vw:innerWidth});
    var im=new Image(); im.src='data:image/png;base64,'+o.data; await im.decode(); return im; }
  catch(e){ console.info('tangkap: '+(e&&e.message)); return null; }
  finally{ D.body.classList.remove('vsSnap'); if(n) n.style.visibility=v||''; } }
function kilat(r){ if(!anim()) return; var f=D.createElement('div'); f.style.cssText='position:fixed;z-index:12650;pointer-events:none;background:#fff;left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px'; D.body.appendChild(f); f.animate([{opacity:.45},{opacity:0}],{duration:320,easing:'ease-out'}).onfinish=function(){ f.remove(); }; }
function lukisBanding(g,cap,bmp){   // g = kedudukan masa butang ditekan. Setiap chart ada label sendiri di atasnya
  var M=g.mid, L=g.live, P=g.pb, tepi=L&&L.width<M.width-1, n=g.t.nota?66:46, hL=tepi?n:46, F="Inter,'Segoe UI',system-ui,sans-serif";
  var W=tepi?L.width+10+P.width:P.width, H=tepi?n+P.height:(L?hL+L.height:0)+n+P.height, a={x:0,y:hL}, z={x:tepi?L.width+10:0,y:tepi?n:(L?hL+L.height:0)+n};
  var k=cap?cap.naturalWidth/M.width:3, S=k; while(S*W<1400) S+=k; var c=D.createElement('canvas'); c.width=Math.round(W*S); c.height=Math.round(H*S); var x=c.getContext('2d'); x.scale(S,S); x.fillStyle='#0a0e15'; x.fillRect(0,0,W,H); x.imageSmoothingQuality='high'; x.textBaseline='alphabetic';
  function capai(r,o){ x.drawImage(cap,(r.left-M.left)*k,(r.top-M.top)*k,r.width*k,r.height*k,o.x,o.y,r.width,r.height); }
  function potong(t,w){ if(x.measureText(t).width<=w) return t; while(t.length>1&&x.measureText(t+'…').width>w) t=t.slice(0,-1); return t+'…'; }
  function label(X,Y,w,tajuk,info,dir,nota){ x.textAlign='left'; x.font='800 18px '+F; x.fillStyle='#eef2f8'; x.fillText(tajuk,X+14,Y+30); var e=X+w-14, l=w-28-x.measureText(tajuk).width-14; x.textAlign='right';
    if(dir){ var d=dir==='B'?'▲ Naik':'▼ Turun'; x.font='700 13px '+F; x.fillStyle=dir==='B'?'#4fd39b':'#ff6f80'; x.fillText(d,e,Y+29.5); var dw=x.measureText(d).width+10; e-=dw; l-=dw; }
    var fz=13; x.font='500 13px '+F; while(fz>10.5&&x.measureText(info).width>l){ fz-=.5; x.font='500 '+fz+'px '+F; } x.fillStyle='#a3afc2'; x.fillText(potong(info,l),e,Y+29.5); x.textAlign='left'; if(nota){ x.font='500 13px '+F; x.fillStyle='#dbe2ec'; x.fillText(potong(nota,w-28),X+14,Y+52); } }
  if(L){ label(a.x,0,L.width,'Market',g.hari+', '+g.jam); if(cap) capai(L,a); else x.drawImage(g.kv,a.x,a.y,L.width,L.height); }
  label(z.x,z.y-n,P.width,g.t.atas?nice(g.t.kunci):g.t.tajuk,String(g.t.info),g.t.dir,g.t.nota);
  x.save(); x.beginPath(); x.rect(z.x,z.y,P.width,P.height); x.clip(); x.fillStyle='#000'; x.fillRect(z.x,z.y,P.width,P.height);
  if(bmp){ x.translate(z.x+g.x,z.y+g.y); x.scale(g.sx,g.sy); x.drawImage(bmp,0,0,g.w,g.h); } else capai(P,z); x.restore();
  return new Promise(function(r){ c.toBlob(r,'image/png'); }); }
async function simpanDua(b){
  if(SIBUK||!X) return; SIBUK=true; b.classList.add('sb'); var t=X.L[X.i], R0=function(e){ var r=e.getBoundingClientRect(); return {left:r.left,top:r.top,width:r.width,height:r.height}; }, d=new Date(), two=function(n){ return (n<10?'0':'')+n; }, hari=d.getFullYear()+'-'+two(d.getMonth()+1)+'-'+two(d.getDate());
  var g={t:t,mid:R0(q('.mid')),pb:R0(q('.pb')),live:X.live||X.st?R0(q('.pa')):null,x:B.x+V.x,y:B.y+V.y,w:B.w,h:B.h,sx:V.sx,sy:V.sy,hari:nice(hari),jam:two(d.getHours())+':'+two(d.getMinutes())};
  if(X.st){ var ta=new Date(t.atas.t); hari=ta.getFullYear()+'-'+two(ta.getMonth()+1)+'-'+two(ta.getDate()); g.hari=nice(hari); g.jam=two(ta.getHours())+':'+two(ta.getMinutes()); }
  var ubah=Math.abs(V.sx-1)>.02||Math.abs(V.sy-1)>.02||Math.hypot(V.x,V.y)>3, live=!!g.live, cap=null, asal=null, uris=[], bila='', url=null, err='', L=0;
  try{
    if(X.st) g.kv=atasKanvas(); else if(live){ cap=await tangkap(g.mid); g.kv=cap?null:window.KGC&&KGC.gambar(); if(!cap&&!g.kv) g.live=null; }   // chart MT5 sendiri boleh disalin terus, termasuk dalam versi web kilat(g.mid); try{ navigator.vibrate&&navigator.vibrate(12); }catch(_){}
    kgNote('⏳ Menyimpan '+nice(t.kunci)+'…');
    try{ asal=t._b||(t._b=await t.fail()); }catch(e){ err=e.message; }
    if(asal){ var r1=await BUKU.tulis(asal,t.nama); if(r1){ uris.push(r1.uri); bila=r1.where; } L++; }
    if((g.live&&(cap||asal))||(ubah&&asal)){ var bmp=asal?await createImageBitmap(asal):null, bb=await lukisBanding(g,cap,bmp); bmp&&bmp.close(); if(!bb) throw new Error('gambar banding tak jadi');
      if(!kgIsNative()&&L) await new Promise(function(z){ setTimeout(z,500); });
      var r2=await BUKU.tulis(bb,t.nama.replace(/^Favorit_.*_vs_/,'Favorit_')+(g.live?'_vs_'+hari:'_zoom')+'_'+g.jam.replace(':','')+two(d.getSeconds())); if(r2){ uris.push(r2.uri); bila=r2.where; } L+=2; url=URL.createObjectURL(bb); }
    if(!L){ BUKU.tiada(); return; }
    var kecik=function(h){ return '<span style="display:block;color:var(--mut);font-size:.9em;margin-top:2px">'+h+'</span>'; }, di=!kgIsNative()?'Downloads':bila==='Pictures'?'Gallery › KIRAAN BACKTEST':'My Files › Documents › KIRAAN BACKTEST';
    var h=L===3?'✅ 2 gambar dah simpan'+kecik((g.live?'Banding + original':'Yang di-zoom + original')+' · '+di):L===2?'✅ Gambar banding dah simpan'+kecik('Original tak dapat dimuat turun. Semak internet, tekan sekali lagi.'):'✅ Original dah simpan'+kecik(di);
    if(live&&!g.live) h+=kecik(kgIsNative()?'Chart market tak dapat ditangkap.':'Chart market cuma boleh disimpan dari app Android.');
    BUKU.nota('<span style="display:flex;gap:12px;align-items:center">'+(url?'<img src="'+url+'" alt="" style="width:46px;height:62px;object-fit:cover;object-position:top;border-radius:8px;flex:0 0 auto">':'')+'<span>'+h+'</span></span>',uris,'KIRAAN BACKTEST '+t.tajuk);
    if(url) setTimeout(function(){ URL.revokeObjectURL(url); },12000);
  }catch(e){ kgNote('⚠️ Gagal simpan: '+esc(e.message||err)); }
  finally{ SIBUK=false; b.classList.remove('sb'); } }

// ---------- dari folder beza (Utama) ----------
function item(src,m,c){ var im=c&&c.querySelector('img'); return {hari:CURDATE,kunci:m.date,tajuk:nice(m.date),sub:'beza '+esc(m.beza)+' · selisih '+esc(m.sel)+(m.dir?' · <span class="'+(m.dir==='B'?'up':'dn')+'" style="display:inline">'+(m.dir==='B'?'▲ Naik':'▼ Turun')+'</span>':''),
  id:m.img||null,dom:im,pendek:pendek(m.date),ambil:function(){ return m.img?GBR.penuh(m.img,{segera:1}):BUKU.lukis(m); },
  info:'beza '+m.beza+' · selisih '+m.sel,dir:m.dir,nama:BUKU.nama(src,m),fail:function(){ return BUKU.blob(m); },ada:function(){ return FAVUI.has(src,m); },fav:function(b,gb){ FAVUI.tap({src:src,m:m,star:b,from:V.sx<1.05?gb:null,done:function(){ b.classList.toggle('on',FAVUI.has(src,m)); }}); b.classList.toggle('on',true); }}; }
function grid(c){ var src='M15', C=[].slice.call(c.parentNode.querySelectorAll('.mc')), A=M, L=C.map(function(x){ var m=A.find(function(y){return y.date===x.dataset.d;}); return m&&item(src,m,x); }); if(L.indexOf(undefined)>=0) return;
  kgPilih(c); buka({L:L,i:C.indexOf(c),from:c.querySelector('img'),live:src==='M15',
    balik:function(i){ var x=C[i]; if(!x.isConnected) return null; kgPilih(x); var r=x.getBoundingClientRect(), p=src==='M15'?pin().getBoundingClientRect().bottom:60, n=$id('bnav').getBoundingClientRect().top; if(r.top<p+4||r.bottom>n) scrollBy({top:r.top-p-14,behavior:'instant'}); if(x.classList.contains('kz')) return null; return x.querySelector('img'); },
    tutup:function(i){ if(src==='M15'){ var m=M.find(function(y){return y.date===C[i].dataset.d;}); if(m) draw(m); } }}); }

// ---------- dari favorit (Jurnal) ----------
function itemFav(f){ var id=GBR.id(f.thumbUrl)||DRV&&DRV[f.match]||null; return {hari:f.today,kunci:f.match,tajuk:nice(f.match),sub:esc(nice(f.today))+' · beza '+esc(f.bk)+(f.dir?' · <span class="'+(f.dir==='B'?'up':'dn')+'" style="display:inline">'+(f.dir==='B'?'▲ Naik':'▼ Turun')+'</span>':'')+(f.note?' · '+esc(f.note):''),
      id:id,pendek:pendek(f.match),ambil:async function(){ return f.imgId&&await idbGet(f.imgId)||id&&await GBR.penuh(id,{segera:1})||null; },
      info:'beza '+f.bk,nota:f.note||'',dir:f.dir,nama:'Favorit_'+f.today+'_vs_'+f.match,
      fail:async function(){ var u=f.imgId?await idbGet(f.imgId):null; if(!u&&id){ var b=await BUKU.blob({img:id,date:f.match}); if(b) return b; } u=u||f.thumbUrl; return u?(await fetch(u)).blob():null; },ikut:window.FOLLOW?function(tukar){ return FOLLOW.dariVS(f,tukar); }:null}; }
window.showBig=function(f,list,idx,dari){ if(!Array.isArray(list)||!list.length){ list=[f]; idx=0; } if(typeof idx!=='number') idx=Math.max(0,list.indexOf(f)); var ev=window.event, T=dari||(ev&&ev.target&&ev.target.closest?ev.target.closest('.fit'):null), C=dari?(list.length===1?[dari]:[]):T?[].slice.call(T.parentNode.querySelectorAll('.fit')):[]; if(C.length!==list.length) C=[];
  buka({i:idx,from:T?T.querySelector('img'):null,L:list.map(itemFav),
    balik:function(i){ var x=C[i]; if(!x||!x.isConnected) return null; var r=x.getBoundingClientRect(), p=pin().getBoundingClientRect().bottom, n=$id('bnav').getBoundingClientRect().top; if(r.top<p+4||r.bottom>n) scrollBy({top:r.top-p-14,behavior:'instant'}); return x.querySelector('img'); }}); };
// banding favorit yang di-follow (bawah) dengan gambar market yang disimpan (atas). S = [{id,t}], padam(s) bila butang padam ditekan
function banding(f,S,i,dari,padam){ var a=itemFav(f); buka({i:i,live:false,from:dari||null,L:S.map(function(s){ var d=new Date(s.t), jam=('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2), h=d.getDate()+' '+BULAN[d.getMonth()];
  return Object.assign({},a,{atas:s,tajuk:'Market '+h+', '+jam,sub:'lawan '+a.tajuk+' · '+a.info,pendek:h+' '+jam,id:a.id,padam:function(){ padam(s); }}); }),balik:function(){ return null; }}); }
window.VS={itemFav:itemFav,banding:banding,tangkap:tangkap,grid:grid,open:buka,back:function(){ if(!X) return false; tutup(); return true; },state:function(){ return X&&{img:IMG.dataset.k,key:X.L[X.i].kunci,hari:X.L[X.i].hari,L:X.L,vis:IMG.style.visibility,gl:q('.gl').className,i:X.i,n:X.L.length,live:X.live,V:V,B:B,atas:X.st&&A.im?{id:A.im.dataset.k,lebar:A.im.naturalWidth,s:+A.s.toFixed(2),x:A.x,y:A.y}:null}; }};
})();
