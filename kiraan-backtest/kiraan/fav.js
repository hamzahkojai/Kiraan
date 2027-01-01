/* ===== FAVORIT =====
   Tekan bintang → terus disimpan, panel nota naik dari bawah. Kerja berat (snapshot PNG, IndexedDB, lukis Jurnal)
   dibuat selepas animasi siap, dan grid tak dilukis semula — jadi tiada kelip. */
(function(){
'use strict';
var D=document, R=D.documentElement, $id=function(i){return D.getElementById(i);};
var BULAN=['Jan','Feb','Mac','Apr','Mei','Jun','Jul','Ogos','Sep','Okt','Nov','Dis'];
var EZ='cubic-bezier(.22,1,.36,1)', cur=null, S=null, Q=Promise.resolve();
function anim(){ return R.classList.contains('anim')&&!!Element.prototype.animate; }
function nice(d){ var p=String(d).split('-'); return p.length<3?d:(+p[2])+' '+BULAN[+p[1]-1]+' '+p[0]; }
function wait(ms){ return new Promise(function(r){ setTimeout(r,ms); }); }
function idle(){ return new Promise(function(r){ window.requestIdleCallback?requestIdleCallback(r,{timeout:900}):setTimeout(r,60); }); }
function esc(t){ var x=D.createElement('i'); x.textContent=String(t); return x.innerHTML; }

// mesej amaran ikut gaya app, bukan dialog kelabu Android
window.alert=function(t){ kgNote(esc(t).replace(/\n/g,'<br>')); };

// ---------- pilih kad / buka baris beza: ubah kelas sahaja ----------
window.kgPilih=function(d){ var G=d.closest('#mgr,#mgrM1'); if(!G) return; G.querySelectorAll('.mc.on').forEach(function(x){ if(x!==d) x.classList.remove('on'); }); d.classList.add('on'); };
// kgBuka (buka/tutup folder beza): gaya.js

// ---------- tab Jurnal dilukis bila dibuka sahaja (dulu setiap simpan muat semua gambar favorit) ----------
(function(){ var pj=$id('pane-jurnal'), rf=window.renderFav, kotor=false; if(!pj||!rf) return;
  window.renderFav=function(){ if(pj.style.display==='none'){ kotor=true; return; } kotor=false; return rf.apply(this,arguments); };
  new MutationObserver(function(){ if(kotor&&pj.style.display!=='none') window.renderFav(); }).observe(pj,{attributes:true,attributeFilter:['style']}); })();

// ---------- data ----------
function same(f,e){ return f===e||(f.today===e.today&&f.match===e.match&&(f.src||'')===(e.src||'')); }
function idx(e){ var i=FAV.indexOf(e); return i>=0?i:FAV.findIndex(function(f){return same(f,e);}); }
function cari(src,m){ var t=CURDATE; return FAV.find(function(f){ return f.today===t&&f.match===m.date&&f.src!=='M1'; }); }   // f.src 'M1' = favorit lama dari tab M1
function bintang(src,date,on){ D.querySelectorAll('#mgr .qfav[data-mdate="'+date+'"]').forEach(function(s){ s.classList.toggle('kgIsFav',on); s.textContent=on?'★':'☆'; var c=s.closest('.mc'); c&&c.classList.toggle('kgFavCard',on); }); }
function toDU(b){ return new Promise(function(res,rej){ var r=new FileReader(); r.onload=function(){res(r.result);}; r.onerror=rej; r.readAsDataURL(b); }); }
async function snap(e,m,src){
  await idle(); if(idx(e)<0) return; var b=null, du=null, u=null;
  try{
    if(m.img) b=await BUKU.blob(m); if(m.img&&!b) return;             // gambar penuh tak dapat → kekal guna pautan Drive
    if(src==='M1') du=await toDU(b);
    else { var o={m:m,today:e.today}; if(b){ var im=new Image(); im.src=u=URL.createObjectURL(b); await im.decode(); o.img=im; } else if(CUR!==m) draw(m);
      await idle(); var c=buildPNG(1,o), p=await new Promise(function(r){ c.toBlob(r,'image/png'); }); c.width=c.height=1; du=await toDU(p); }
    if(idx(e)<0) return; var id=newImgId(); await idbPut(id,du); var i=idx(e); if(i<0){ try{ idbDel(id); }catch(_){} return; } FAV[i].imgId=id; delete FAV[i].thumbUrl; saveFav();
  }catch(_){} finally{ if(u) URL.revokeObjectURL(u); } }

// ---------- percikan ----------
function percik(el){ try{ navigator.vibrate&&navigator.vibrate(12); }catch(_){} if(!anim()||!el) return; var r=el.getBoundingClientRect(), p=D.createElement('div'); p.className='fvP'; p.style.transform='translate('+(r.left+r.width/2)+'px,'+(r.top+r.height/2)+'px)';
  p.innerHTML='<b></b>'+new Array(9).join('<i></i>'); D.body.appendChild(p);
  p.firstChild.animate([{opacity:.9,transform:'scale(.3)'},{opacity:0,transform:'scale(1.25)'}],{duration:520,easing:EZ});
  for(var k=1;k<9;k++){ var a=(k-1)*Math.PI/4+.3, q=k%2?34:25; p.children[k].animate([{opacity:1,transform:'translate(0,0) scale(1)'},{opacity:1,offset:.5},{opacity:0,transform:'translate('+Math.cos(a)*q+'px,'+Math.sin(a)*q+'px) scale(.3)'}],{duration:560,easing:EZ}); }
  el.animate([{transform:'scale(1)'},{transform:'scale(.72)',offset:.18},{transform:'scale(1.22)',offset:.5},{transform:'scale(.96)',offset:.76},{transform:'scale(1)'}],{duration:520,easing:'ease-out'}); setTimeout(function(){ p.remove(); },640); }

// ---------- panel ----------
function build(){ S=D.createElement('div'); S.id='fvS'; S.setAttribute('role','dialog'); S.setAttribute('aria-label','Favorit');
  S.innerHTML='<div class="bg"></div><div class="sh"><div class="hn"></div><div class="hd"><div class="th"><img alt=""></div><div class="tx"><b></b><span></span></div></div>'+
    '<textarea rows="1" placeholder="Apa kau perasan? (tak wajib)"></textarea><div class="cp"></div><div class="gn"></div><button type="button" class="fw" role="switch" aria-checked="false"><i class="ki ki-pin"></i><span><b>Follow yang ni</b><small>Letak paling atas dalam Jurnal hari ni</small></span><i class="sw"></i></button><div class="bt"><button type="button" class="no">Buang</button><button type="button" class="ok">Siap</button></div></div>';
  D.body.appendChild(S); var sh=S.querySelector('.sh'), ta=S.querySelector('textarea');
  S.querySelector('.bg').addEventListener('click',function(){ tutup(); }); S.querySelector('.ok').addEventListener('click',function(){ tutup(); }); S.querySelector('.no').addEventListener('click',buang);
  S.querySelector('.fw').addEventListener('click',function(){ if(!cur) return; cur.fw=!cur.fw; suis(); try{ navigator.vibrate&&navigator.vibrate(9); }catch(_){} });
  ta.addEventListener('input',tinggi); S.querySelector('.cp').addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b) return; ta.value=ta.value.trim()?ta.value.trim()+', '+b.dataset.t:b.dataset.t; tinggi(); });
  S.querySelector('.gn').addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b||!cur) return; var c=cur, f=FOLLOW.asli(c.e), id=b.dataset.g, x=f&&(f.gnota||[]).find(function(y){ return y.id===id; }); if(!f) return;
    if(b.dataset.a==='tambah') FOLLOW.pilihNota(f,function(){ gambar(); }); else if(x&&b.dataset.a==='buang') FOLLOW.padamNota(f,x); else if(x&&!VS.state()){ tutup(); setTimeout(function(){ FOLLOW.lihatNota(f,id); },260); } });
  // tarik ke bawah untuk tutup
  var g=null; sh.addEventListener('pointerdown',function(e){ if(e.button||e.target.closest('textarea,button,.cp,.gn')) return; g={y:e.clientY,t:performance.now(),d:0,id:e.pointerId}; try{ sh.setPointerCapture(e.pointerId); }catch(_){} sh.getAnimations().forEach(function(a){ a.finish(); }); });
  sh.addEventListener('pointermove',function(e){ if(!g||e.pointerId!==g.id) return; g.d=Math.max(0,e.clientY-g.y); sh.style.transform='translate3d(0,'+g.d+'px,0)'; S.querySelector('.bg').style.opacity=Math.max(0,1-g.d/sh.offsetHeight); });
  function up(e){ if(!g||e.pointerId!==g.id) return; var d=g.d, v=d/(performance.now()-g.t); g=null; if(d>sh.offsetHeight*.3||(v>.55&&d>24)) tutup(d); else if(d>0){ slide(sh,'translate3d(0,'+d+'px,0)','none',300); fade(+S.querySelector('.bg').style.opacity,1,300); } }
  sh.addEventListener('pointerup',up); sh.addEventListener('pointercancel',up);
  // papan kekunci (Chrome): naikkan panel ikut ruang yang tinggal
  if(window.visualViewport) visualViewport.addEventListener('resize',function(){ if(cur) sh.style.bottom=Math.max(0,innerHeight-visualViewport.height-visualViewport.offsetTop)+'px'; }); }
// gambar dari galeri yang duduk dalam nota
function gambar(){ if(!cur) return; var f=FOLLOW.asli(cur.e), g=S.querySelector('.gn'), N=f&&f.gnota||[]; g.classList.toggle('ada',!!N.length); g.innerHTML='<button type="button" class="tb" data-a="tambah"><i class="ki ki-image"></i><span>'+(N.length?'Tambah':'Tambah gambar dari galeri')+'</span></button>';
  N.forEach(function(x){ var d=D.createElement('div'); d.className='gi'; d.innerHTML='<button type="button" class="gb" data-a="buka" aria-label="Buka gambar"><img alt=""></button><button type="button" class="gx" data-a="buang" aria-label="Buang gambar"><i class="ki ki-x"></i></button>'; d.firstChild.dataset.g=d.lastChild.dataset.g=x.id; idbGet(x.id).then(function(u){ if(u) d.querySelector('img').src=u; }); g.appendChild(d); }); }
function suis(){ var b=S.querySelector('.fw'); b.setAttribute('aria-checked',cur.fw?'true':'false'); b.querySelector('.ki').className='ki ki-'+(cur.fw?'pinf':'pin'); }
function tinggi(){ var t=S.querySelector('textarea'); t.style.height='54px'; t.style.height=Math.min(130,Math.max(54,t.scrollHeight+2))+'px'; }
function slide(el,a,b,ms,done){ el.style.transform=b; if(!anim()){ done&&done(); return; } var x=el.animate([{transform:a},{transform:b}],{duration:ms,easing:done?'cubic-bezier(.4,0,.7,.4)':EZ}); if(done) x.onfinish=done; }
function fade(a,b,ms){ var bg=S.querySelector('.bg'); bg.style.opacity=b; if(anim()) bg.animate([{opacity:a},{opacity:b}],{duration:ms,easing:'ease-out'}); }
function notaLama(kini){ var o=[], s={}; if(kini) s[kini.toLowerCase()]=1; FAV.forEach(function(f){ var n=(f.note||'').trim(); if(n&&n.length<=40&&!s[n.toLowerCase()]&&o.length<6){ s[n.toLowerCase()]=1; o.push(n); } }); return o; }

/* o: {src:'M15'|'M1', m, star, from}  from = gambar yang akan "terbang" masuk panel
   o.e = favorit sedia ada (dibuka dari Jurnal), o.tulis = terus buka papan kekunci */
function tekan(o){
  if(cur) return; if(!S) build(); var src=o.src, m=o.m, e=o.e||cari(src,m), baru=!e;
  if(baru){ e={today:CURDATE,match:m.date,bk:m.bk.toFixed(1),dir:m.dir,beza:m.beza,sel:m.sel,note:''}; if(m.img) e.thumbUrl='https://drive.google.com/thumbnail?id='+m.img+'&sz=w2200'; FAV.unshift(e); FAV=FAV.slice(0,300); bintang(src,m.date,true); percik(o.star); }
  cur={e:e,src:src,m:m,baru:baru,cb:o.done,jur:!!o.e,fw:!!e.pinned}; suis(); var kad=o.star&&o.star.closest('.mc'); if(kad&&src==='M15') kgPilih(kad);
  var im=S.querySelector('.th img'), sh=S.querySelector('.sh'), th=S.querySelector('.th'), ta=S.querySelector('textarea'), from=o.from; var url=from&&(from.currentSrc||from.src)||e.thumbUrl||''; im.src=url; th.style.display=url||e.imgId?'':'none'; if(!url&&e.imgId){ var ini=cur; idbGet(e.imgId).then(function(u){ if(u&&cur===ini) im.src=u; }); }
  S.querySelector('.tx b').innerHTML='<i class="fvI"></i>'+(baru?'Masuk Favorit':o.e?nice(m.date):'Dalam Favorit'); S.querySelector('.tx span').innerHTML=(o.e?'Favorit '+nice(e.today):nice(m.date))+'<br>Beza '+esc(m.beza)+(m.sel==null?'':' · selisih '+esc(m.sel));
  ta.value=e.note||''; S.querySelector('.cp').innerHTML=''; notaLama((e.note||'').trim()).forEach(function(n){ var b=D.createElement('button'); b.type='button'; b.textContent=n; b.dataset.t=n; S.querySelector('.cp').appendChild(b); });
  gambar(); sh.style.bottom='0px'; sh.style.transform='none'; S.classList.add('on'); tinggi(); if(o.tulis){ ta.focus({preventScroll:true}); ta.setSelectionRange(ta.value.length,ta.value.length); } var t=th.getBoundingClientRect(), H=sh.offsetHeight; fade(0,1,260); slide(sh,'translate3d(0,'+H+'px,0)','none',460);
  if(anim()&&from&&url&&t.width){ var r=from.getBoundingClientRect(); if(r.width>60&&r.bottom>40&&r.top<innerHeight-40&&r.width<innerWidth*1.2){ var f=D.createElement('div'), sc=t.width/r.width; f.className='fvF'; f.style.width=r.width+'px'; f.style.height=(r.width*t.height/t.width)+'px'; var y0=r.top+(r.height-r.width*t.height/t.width)/2;
      var i2=new Image(); i2.src=url; i2.decoding='sync'; f.appendChild(i2); D.body.appendChild(f); th.style.opacity=0; f.animate([{transform:'translate3d('+r.left+'px,'+y0+'px,0) scale(1)'},{transform:'translate3d('+t.left+'px,'+t.top+'px,0) scale('+sc+')'}],{duration:480,easing:EZ,fill:'forwards'}).onfinish=function(){ th.style.opacity=''; f.remove(); }; } }
  if(baru) setTimeout(function(){ if(idx(e)<0) return; if(src==='M15'&&CUR!==m) draw(m); saveFav(); Q=Q.then(function(){ return snap(e,m,src); }); },620); }
function tutup(d,senyap){ if(!cur) return; var c=cur, sh=S.querySelector('.sh'), n=S.querySelector('textarea').value.trim(); cur=null; S.querySelector('textarea').blur();
  if(!senyap){ var i=idx(c.e); if(i>=0){ var f=FAV[i], a=(f.note||'')!==n, b=!!f.pinned!==c.fw; if(a) f.note=n; if(b) FOLLOW.tanda(f,c.fw); if(a||b) setTimeout(function(){ c.jur?FOLLOW.segar(f):saveFav(); },c.baru?700:260); if(b&&c.fw&&!c.jur) FOLLOW.nota(f); } }
  fade(d?+S.querySelector('.bg').style.opacity:1,0,240); slide(sh,'translate3d(0,'+(d||0)+'px,0)','translate3d(0,105%,0)',240,function(){ if(!cur) S.classList.remove('on'); }); c.cb&&c.cb(); }
async function buang(){ if(!cur) return; var c=cur; if(!c.baru&&(!(await TANYA(FOLLOW.soal(c.e)))||cur!==c)) return;   // yang baru sangat ditekan bintang: terus buang
  var i=idx(c.e); if(i>=0&&c.jur) setTimeout(function(){ FOLLOW.buang(idx(c.e),true); },260); else if(i>=0){ var v=FAV[i]; FAV.splice(i,1); bintang(c.src,c.m.date,false); setTimeout(function(){ [v.imgId].concat((v.gnota||[]).concat(v.kini||[]).map(function(x){ return x.id; })).forEach(function(id){ if(id) idbDel(id); }); saveFav(); },300); } tutup(0,true); }

// ---------- pintu masuk ----------
D.addEventListener('click',function(ev){ var s=ev.target.closest&&ev.target.closest('.qfav'); if(!s) return; ev.stopImmediatePropagation(); ev.preventDefault(); var src='M15', m=M.find(function(x){return x.date===s.dataset.mdate;}); if(!m) return;
  var c=s.closest('.mc'); tekan({src:src,m:m,star:s,from:c&&!c.classList.contains('kz')?c.querySelector('img'):null}); },true);
window.FAVUI={tap:tekan,gambar:gambar,edit:function(f,tulis,from){ tekan({e:f,src:f.src==='M1'?'M1':'M15',m:{date:f.match,beza:f.beza!=null?f.beza:f.bk,sel:f.sel},star:null,from:from||null,tulis:tulis}); },has:function(src,m){ return !!cari(src,m); },back:function(){ if(!cur) return false; tutup(); return true; }};
})();
