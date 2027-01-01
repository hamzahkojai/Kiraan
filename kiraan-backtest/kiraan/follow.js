/* ===== FOLLOW (tab Jurnal) =====
   Yang di-follow untuk tarikh HARI NI sahaja duduk paling atas: gambar besar, nota, dan gambar market semasa yang disimpan ikut jam.
   Bila folder satu tarikh dibuka (OPEN_FOLD), atas tukar kepada yang di-follow untuk tarikh tu sahaja; tutup folder, balik ke hari ni.
   Data dalam FAV: pinned (tengah follow), ikutPada (masa mula), kini:[{id,t}] (gambar semasa), gnota:[{id,t}] (gambar galeri dalam nota). Isi gambar dalam IndexedDB. */
(function(){
'use strict';
var D=document, $id=function(i){return D.getElementById(i);}, BULAN=['Jan','Feb','Mac','Apr','Mei','Jun','Jul','Ogos','Sep','Okt','Nov','Dis'], HAD=60, HADN=12;
var pilih=null, senyap=false, sibuk=false, FAIL=null, sasaran=null, siapN=null, FAILN=null, hariLukis='';
function esc(t){ var x=D.createElement('i'); x.textContent=String(t==null?'':t); return x.innerHTML.replace(/"/g,'&quot;'); }
function ki(n){ return '<i class="ki ki-'+n+'" aria-hidden="true"></i>'; }
function nice(d){ var p=String(d).split('-'); return p.length<3?d:(+p[2])+' '+BULAN[+p[1]-1]+' '+p[0]; }
function pendek(d){ var p=String(d).split('-'); return p.length<3?d:(+p[2])+' '+BULAN[+p[1]-1]+' '+p[0].slice(2); }
function jam(t){ var d=new Date(t); return ('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2); }
function hari(t){ var d=new Date(t); return d.getDate()+' '+BULAN[d.getMonth()]; }
function anim(){ return D.documentElement.classList.contains('anim')&&!!Element.prototype.animate; }
function kunci(f){ return f.today+'|'+f.match+'|'+(f.src||''); }
function asli(f){ return FAV.indexOf(f)>=0?f:FAV.find(function(x){ return kunci(x)===kunci(f); })||null; }
var FMT=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Athens',year:'numeric',month:'2-digit',day:'2-digit'});
function hariMT5(t){ return FMT.format(t?new Date(t):new Date()); }   // hari ikut masa server MT5 (sama macam carta.js), bukan tengah malam phone
// yang di-follow untuk tarikh folder yang terbuka, atau untuk hari ni kalau tiada folder terbuka. Tarikh lain tak pernah bercampur.
function senarai(){ var h=OPEN_FOLD||hariMT5(); return FAV.filter(function(f){ return f.pinned&&String(f.today)===h; }).sort(function(a,b){ return (b.ikutPada||0)-(a.ikutPada||0); }); }
function arah(f){ return f.dir==='B'?'<span class="up">▲ Naik</span>':f.dir==='S'?'<span class="dn">▼ Turun</span>':''; }   // arah tak diketahui: jangan tulis apa-apa
function gambar(im,f){ im.alt='Chart '+nice(f.match); im.onerror=function(){ GBR.tampung(im); }; if(f.imgId) idbGet(f.imgId).then(function(u){ im.src=u||f.thumbUrl||''; }); else if(f.thumbUrl) im.src=f.thumbUrl; }

// simpan tanpa lukis semula seluruh Jurnal
(function(){ var rf=window.renderFav; window.renderFav=function(){ if(senyap) return; return rf.apply(this,arguments); }; })();
function simpan(){ senyap=true; try{ saveFav(); }finally{ senyap=false; } }
// benda di atas berubah tinggi: apa yang kau tengah tengok kekal di tempat dia
function tetap(el,f){ var a=el&&el.isConnected?el.getBoundingClientRect().top:null; f(); if(a!==null&&el.isConnected){ var d=el.getBoundingClientRect().top-a; if(Math.abs(d)>1&&el.closest('#fl')) scrollBy({top:d,behavior:'instant'}); } }

// ---------- kad favorit dalam folder tarikh ----------
function kad(f,buka){ var it=D.createElement('div'); it.className='fit'; it.dataset.fk=kunci(f); it.innerHTML='<span class="del" role="button" aria-label="Buang favorit" data-i="'+f.i+'">✕</span>'; var im=new Image(); gambar(im,f); im.onclick=buka; it.appendChild(im);
  var b=D.createElement('div'); b.className='fb'; it.appendChild(b); isiKad(it,f); return it; }
function isiKad(it,f){ it.classList.toggle('ikut',!!f.pinned); it.querySelector('.fb').innerHTML='<div class="cap"><b>'+nice(f.match)+'</b><span>'+(f.src==='M1'?'M1 · ':'')+'Beza '+esc(f.bk)+'</span> '+arah(f)+'</div>'+(f.note?'<button type="button" class="nt" data-f="nota">'+esc(f.note)+'</button>':'')+(f.gnota&&f.gnota.length?'<button type="button" class="gk" data-f="gnota" data-g="'+esc(f.gnota[0].id)+'" aria-label="Buka gambar nota"><img alt="">'+(f.gnota.length>1?'<span>'+f.gnota.length+' gambar</span>':'')+'</button>':'')+
  '<div class="fa"><button type="button" class="fo" data-f="ikut" aria-pressed="'+!!f.pinned+'">'+ki(f.pinned?'pinf':'pin')+'<span>'+(f.pinned?'Following':'Follow')+'</span></button><button type="button" class="fn kbtF" data-f="replay" aria-label="Replay hari ni"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5z"/></svg></button><button type="button" class="fn" data-f="nota" aria-label="'+(f.note?'Ubah nota':'Tulis nota')+'">'+ki('note')+'</button></div>'+
  (f.kini&&f.kini.length?'<button type="button" class="fk" data-f="market">'+ki('camera')+'<span>'+f.kini.length+' market</span></button>':''); var g=it.querySelector('.gk'); if(g) GBR.bilaNampak(g,function(){ isiG(g.firstChild,f.gnota[0].id); }); }
function isiG(im,id){ idbGet(id).then(function(u){ if(u) im.src=u; else im.parentNode.classList.add('tiadaG'); }); }

// ---------- bahagian atas ----------
function lukis(){ var p=$id('pinl'), L=senarai(), ada={}; if(!p) return; p.querySelectorAll('[data-simpan]').forEach(function(x){ ada[x.dataset.simpan]=x; });
  hariLukis=hariMT5(); if(!L.length){ p.innerHTML=FAV.length&&!OPEN_FOLD?'<div class="flK kosong">'+ki('pin')+'<p><b>Belum follow apa-apa hari ni</b>Tekan Follow pada favorit yang market betul-betul ikut. Dia akan duduk kat sini.</p></div>':''; return; }
  var f=L.find(function(x){ return kunci(x)===pilih; })||L[0], k=kunci(f), S=f.kini||[], N=f.gnota||[]; pilih=k;
  var w=D.createElement('div'); w.className='flK'; w.innerHTML=(L.length>1?'<div class="flC" role="tablist" aria-label="Yang kau follow">'+L.map(function(x){ return '<button type="button" role="tab" data-f="pilih" data-k="'+esc(kunci(x))+'" aria-selected="'+(x===f)+'">'+pendek(x.match)+'</button>'; }).join('')+'</div>':'')+
    '<div class="flA"></div><div class="flI"><div class="flT"><div><b>'+nice(f.match)+'</b><span>Beza '+esc(f.bk)+(f.dir?' · ':'')+arah(f)+'</span><span>Favorit '+nice(f.today)+'</span>'+(f.ikutPada?'<span>Follow sejak '+hari(f.ikutPada)+', '+jam(f.ikutPada)+'</span>':'')+'</div><button type="button" class="ub" data-f="henti" aria-label="Berhenti follow">'+ki('pinf')+'</button></div>'+
    '<button type="button" class="flN'+(f.note?'':' tiada')+'" data-f="notaAtas">'+ki('note')+'<span>'+(f.note?esc(f.note):'Tulis nota')+'</span></button>'+
    (N.length?'<div class="flL'+(N.length>1?' ramai':'')+'" aria-label="Gambar dalam nota"></div>':'')+'<button type="button" class="flT2" data-f="naikNota">'+ki('image')+'<span>'+(N.length?'Tambah gambar lagi':'Tambah gambar dalam nota')+'</span></button>'+
    '<div class="flB"><button type="button" class="kbtF" data-f="replay" aria-label="Replay hari ni"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5z"/></svg></button><button type="button" class="u" data-f="ambil">'+ki('camera')+'<span>Ambil chart live</span></button><button type="button" data-f="naik">'+ki('upload')+'<span>Upload</span></button></div>'+
    (S.length?'<div class="flS" aria-label="Gambar market yang disimpan"></div>':'<p class="flP">Simpan gambar market sekarang, lepas tu tekan untuk banding dengan chart ni.</p>')+'</div>';
  var g=ada['g'+k]; if(!g){ g=D.createElement('button'); g.type='button'; g.className='flG'; g.dataset.f='besar'; g.dataset.simpan='g'+k; g.setAttribute('aria-label','Buka full size lawan market sekarang'); var im=new Image(); gambar(im,f); g.appendChild(im); } w.querySelector('.flA').appendChild(g);
  var gl=w.querySelector('.flL'); N.forEach(function(x){ var t=ada['n'+x.id]; if(!t){ t=D.createElement('button'); t.type='button'; t.dataset.f='gnota'; t.dataset.g=x.id; t.dataset.simpan='n'+x.id; t.setAttribute('aria-label','Buka gambar nota'); t.innerHTML='<img alt="Gambar nota">'; isiG(t.firstChild,x.id); } gl.appendChild(t); });
  var s=w.querySelector('.flS'); S.forEach(function(x,i){ var t=ada['s'+x.id]; if(!t){ t=D.createElement('button'); t.type='button'; t.dataset.f='banding'; t.dataset.simpan='s'+x.id; t.innerHTML='<img alt=""><span></span>'; (function(t,x){ GBR.bilaNampak(t,function(){ idbGet(x.id).then(function(u){ if(u) t.firstChild.src=u; }); }); })(t,x); }
    t.dataset.i=i; t.setAttribute('aria-label','Banding dengan market '+hari(x.t)+' '+jam(x.t)); t.lastChild.innerHTML='<b>'+jam(x.t)+'</b> '+hari(x.t); s.appendChild(t); });
  p.innerHTML=''; p.appendChild(w); var c=w.querySelector('.flC [aria-selected=true]'); if(c) c.parentNode.scrollLeft=Math.max(0,c.offsetLeft-60); }
function semasa(){ return senarai().find(function(x){ return kunci(x)===pilih; })||null; }
function segar(f,el){ f=asli(f); simpan(); if($id('pane-jurnal').style.display==='none'){ window.renderFav(); return; } tetap(el||(f&&D.querySelector('#fl .fit[data-fk="'+kunci(f)+'"]')),lukis); if(f) D.querySelectorAll('#fl .fit').forEach(function(it){ if(it.dataset.fk===kunci(f)) isiKad(it,f); }); }
function tanda(f,on){ f=asli(f); if(!f) return; f.pinned=!!on; if(on){ f.ikutPada=Date.now(); pilih=kunci(f); if(OPEN_FOLD&&OPEN_FOLD!==String(f.today)) OPEN_FOLD=null; } }   // follow dari tab lain: jangan terlindung oleh folder lama yang terbuka
function tukar(f,el){ f=asli(f); if(!f) return false; tanda(f,!f.pinned); try{ navigator.vibrate&&navigator.vibrate(12); }catch(_){} segar(f,el); if(f.pinned) nota(f); return f.pinned; }
function nota(f){ if(senarai().indexOf(f)>=0) kgNote('Follow <b>'+nice(f.match)+'</b>, duduk paling atas dalam Jurnal',[['Tengok',pergi]]); else kgNote('Follow <b>'+nice(f.match)+'</b>, duduk dalam folder '+nice(f.today)); }
function pergi(){ if(window.VS) VS.back(); var b=D.querySelector('.bnavBtn[data-pane=pane-jurnal]'); if(b&&!b.classList.contains('on')) b.click(); setTimeout(function(){ scrollTo({top:0,behavior:anim()?'smooth':'auto'}); },60); }

// ---------- gambar market semasa ----------
function kecilkan(s,W,H,had){ var k=Math.min(1,had/W), c=D.createElement('canvas'), x; c.width=Math.round(W*k); c.height=Math.round(H*k); x=c.getContext('2d'); x.imageSmoothingQuality='high'; x.drawImage(s,0,0,c.width,c.height); return c; }
async function tambah(f,du,t){ var id=newImgId(), ok=await idbPut(id,du); if(!ok) throw new Error('storan phone tak dapat dibuka'); f=asli(f); if(!f){ idbDel(id); return null; } var L=[{id:id,t:t}].concat(f.kini||[]).sort(function(a,b){ return b.t-a.t; }); L.slice(HAD).forEach(function(x){ idbDel(x.id); }); f.kini=L.slice(0,HAD); return f.kini.find(function(x){ return x.id===id; }); }
function masuk(f,n){ segar(f); if(pilih!==kunci(f)) return; var s=$id('pinl').querySelector('.flS'); if(!s) return; s.scrollLeft=0; if(anim()) [].slice.call(s.children,0,n).forEach(function(t){ t.animate([{opacity:0,transform:'scale(.7)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.22,1,.36,1)'}); }); }
function tunggu(ms){ return new Promise(function(z){ setTimeout(z,ms); }); }
async function ambil(b){ var f=semasa(); if(!f||sibuk) return; sibuk=true; b.classList.add('sb'); var c=null;
  try{ if(window.KGC){ try{ await Promise.race([KGC.muat(),tunggu(4000)]); }catch(_){} c=KGC.foto(760,428); if(c) c=kecilkan(c,c.width,c.height,1600); }
    if(!c&&kgIsNative()){ var q=$id('kgPinBox'); if(q&&q.offsetParent){ var im=await VS.tangkap(q.getBoundingClientRect()); if(im) c=kecilkan(im,im.naturalWidth,im.naturalHeight,1600); } }   // sumber TradingView: ambil dari skrin app
    if(!c){ kgNote('Chart live tak dapat diambil sekarang. Buka chart kat atas, atau guna <b>Upload</b>.'); return; }
    var x=await tambah(f,c.toDataURL('image/png'),Date.now()); masuk(f,1); if(x) kgNote('Chart '+jam(x.t)+' dah simpan',[['Banding',function(){ banding(x.id); }]]);
  }catch(e){ kgNote('Gagal simpan gambar: '+esc(e.message)); } finally{ sibuk=false; b.classList.remove('sb'); } }
function baca(file){ return new Promise(function(z,x){ var u=URL.createObjectURL(file), i=new Image(); i.onload=function(){ var c=kecilkan(i,i.naturalWidth,i.naturalHeight,2200); URL.revokeObjectURL(u); z(c.toDataURL('image/jpeg',.93)); }; i.onerror=function(){ URL.revokeObjectURL(u); x(new Error('gambar tak dapat dibaca')); }; i.src=u; }); }
async function naik(files){ var f=sasaran&&asli(sasaran), n=0, gagal=0, akhir=null; if(!f||!files.length) return; kgNote('⏳ Memasukkan '+files.length+' gambar…');
  for(var i=0;i<files.length;i++){ try{ var m=files[i].lastModified, k=Date.now(); akhir=await tambah(f,await baca(files[i]),m&&m<=k&&k-m<3*864e5?m:k); n++; }catch(e){ gagal++; } }   // jam ikut screenshot kalau baru
  if(n) masuk(f,n); if(!n) kgNote('Gambar tak dapat dibaca. Cuba screenshot atau gambar JPG/PNG.'); else kgNote((n===1?'Gambar':n+' gambar')+' dah simpan'+(gagal?', '+gagal+' tak dapat dibaca':''),akhir?[['Banding',function(){ banding(akhir.id); }]]:[]); }
function banding(id){ var f=FAV.find(function(x){ return (x.kini||[]).some(function(s){ return s.id===id; }); }); if(!f) return; var S=f.kini.slice(), g=$id('pinl').querySelector('.flG'); VS.banding(f,S,S.findIndex(function(s){ return s.id===id; }),g&&g.dataset.simpan==='g'+kunci(f)?g.querySelector('img'):null,function(s){ padam(f,s); }); }
async function padam(f,s){ if(!(await TANYA({t:'Betul ke nak padam gambar ni?',s:'Market '+hari(s.t)+', '+jam(s.t)+' lawan '+nice(f.match),ya:'Ya, padam',im:await idbGet(s.id)||''}))) return; VS.back(); f=asli(f); if(!f) return; var batal=false; f.kini=(f.kini||[]).filter(function(x){ return x.id!==s.id; }); segar(f);
  kgNote('Gambar market '+jam(s.t)+' dipadam',[['Batal',function(){ if(batal) return; batal=true; var g=asli(f); if(g){ g.kini=[s].concat(g.kini||[]).sort(function(a,b){ return b.t-a.t; }); segar(g); } kgNote('Gambar dikembalikan'); }]]); setTimeout(function(){ if(!batal) idbDel(s.id); },9000); }

// ---------- gambar dari galeri dalam nota (screenshot yang dah dilukis) ----------
function pilihNota(f,siap){ sasaran=f; siapN=siap||null; if(!FAILN){ FAILN=D.createElement('input'); FAILN.type='file'; FAILN.accept='image/*'; FAILN.multiple=true; FAILN.id='flFailN'; FAILN.hidden=true; D.body.appendChild(FAILN); FAILN.addEventListener('change',function(){ var a=[].slice.call(FAILN.files); FAILN.value=''; naikNota(a); }); } FAILN.click(); }
async function naikNota(files){ var k=sasaran, siap=siapN, f=asli(k), n=0, gagal=0, penuh=0; if(!f||!files.length) return; if(!siap) kgNote('⏳ Memasukkan gambar…');
  for(var i=0;i<files.length;i++){ if((f.gnota||[]).length>=HADN){ penuh=files.length-i; break; }
    try{ var id=newImgId(), du=await baca(files[i]); if(!(await idbPut(id,du))) throw new Error('storan'); f=asli(k); if(!f){ idbDel(id); return; } f.gnota=(f.gnota||[]).concat([{id:id,t:Date.now()}]); n++; }catch(e){ gagal++; } }
  if(n) segar(f); siap&&siap(f);
  var h=[]; if(n) h.push((n===1?'Gambar':n+' gambar')+' dah masuk nota'); if(gagal) h.push(gagal+' gambar tak dapat disimpan'); if(penuh) h.push('Had '+HADN+' gambar satu nota'); if(!siap||gagal||penuh) kgNote(h.join('. ')); }
function lihatNota(f,id,dari){ f=asli(f); if(!f) return; var N=f.gnota||[]; VS.open({i:Math.max(0,N.findIndex(function(x){ return x.id===id; })),live:false,from:dari||null,balik:function(i){ return D.querySelector('#pinl [data-simpan="n'+N[i].id+'"] img'); },L:N.map(function(x,i){
  return {kunci:'Gambar nota '+(i+1),tajuk:'Nota '+nice(f.match),sub:esc(f.note||'Gambar '+hari(x.t)+', '+jam(x.t)),pendek:'Gambar '+(i+1),ambil:function(){ return idbGet(x.id); },info:'beza '+f.bk,nota:f.note||'',dir:f.dir,nama:'Nota_'+f.today+'_vs_'+f.match+'_'+(i+1),
    fail:async function(){ var u=await idbGet(x.id); return u?(await fetch(u)).blob():null; },padam:function(){ padamNota(f,x,function(){ VS.back(); }); }}; })}); }
async function padamNota(f,x,siap){ if(!(await TANYA({t:'Betul ke nak buang gambar ni?',s:'Gambar dalam nota '+nice(f.match)+'. Gambar dalam galeri phone kau tak terusik.',im:await idbGet(x.id)||''}))) return; var k=f, batal=false, di; f=asli(f); if(!f) return; di=(f.gnota||[]).findIndex(function(y){ return y.id===x.id; }); if(di<0) return;
  siap&&siap(); f.gnota=f.gnota.filter(function(y){ return y.id!==x.id; }); segar(f); FAVUI.gambar();
  kgNote('Gambar nota dibuang',[['Batal',function(){ if(batal) return; batal=true; var g=asli(k); if(g){ g.gnota=(g.gnota||[]).slice(); g.gnota.splice(di,0,x); segar(g); FAVUI.gambar(); } kgNote('Gambar dikembalikan'); }]]); setTimeout(function(){ if(!batal) idbDel(x.id); },9000); }

// buang satu favorit, dengan peluang batal
function soal(f){ var n=(f.kini||[]).length, h=[]; if(f.note) h.push('nota'); if((f.gnota||[]).length) h.push(f.gnota.length+' gambar nota'); if(n) h.push(n+' gambar market'); var g=D.querySelector('#fl .fit[data-fk="'+kunci(f)+'"] img');
  return {t:'Betul ke nak buang '+nice(f.match)+'?',s:'Beza '+esc(f.bk)+' · favorit '+nice(f.today)+(h.length?'<br>'+h.join(', ').replace(/, ([^,]*)$/,' dan $1').replace(/^n/,'N')+' dia pun hilang sekali.':''),im:g&&(g.currentSrc||g.src)||f.thumbUrl||''}; }
async function buang(i,terus){ var v=FAV[i], batal=false; if(!v) return; if(!terus){ if(!(await TANYA(soal(v)))) return; v=asli(v); i=FAV.indexOf(v); if(i<0) return; } FAV.splice(i,1); saveFav(); kgNote('Favorit '+nice(v.match)+' dibuang',[['Batal',function(){ if(batal) return; batal=true; FAV.splice(Math.min(i,FAV.length),0,v); saveFav(); kgNote('Favorit dikembalikan'); }]]);
  setTimeout(function(){ if(!batal) [v.imgId].concat((v.kini||[]).concat(v.gnota||[]).map(function(x){ return x.id; })).forEach(function(id){ if(id) idbDel(id); }); },9000); }

// ---------- sentuhan ----------
$id('fc').addEventListener('click',function(e){ var b=e.target.closest('[data-f]'); if(!b) return; var c=b.closest('.fit'), f=c?FAV.find(function(x){ return kunci(x)===c.dataset.fk; }):semasa(); if(!f) return;
  switch(b.dataset.f){ case 'ikut': tukar(f,c); break; case 'replay': KBX.fav(f); break; case 'nota': FAVUI.edit(f,true,c&&c.querySelector('img')); break; case 'notaAtas': FAVUI.edit(f,true,$id('pinl').querySelector('.flG img')); break;
    case 'pilih': pilih=b.dataset.k; lukis(); break; case 'henti': tukar(f); kgNote('Dah berhenti follow '+nice(f.match),[['Batal',function(){ var t=f.ikutPada; tukar(f); var g=asli(f); if(g){ g.ikutPada=t; segar(g); } }]]); break;
    case 'besar': var L=senarai(); showBig(f,L,L.indexOf(f),b); break; case 'ambil': ambil(b); break; case 'market': banding(f.kini[0].id); break; case 'banding': banding(b.dataset.simpan.slice(1)); break;
    case 'naikNota': pilihNota(f); break; case 'gnota': lihatNota(f,b.dataset.g,b.querySelector('img')); break;
    case 'naik': sasaran=f; if(!FAIL){ FAIL=D.createElement('input'); FAIL.type='file'; FAIL.accept='image/*'; FAIL.multiple=true; FAIL.id='flFail'; FAIL.hidden=true; D.body.appendChild(FAIL); FAIL.addEventListener('change',function(){ var a=[].slice.call(FAIL.files); FAIL.value=''; naik(a); }); } FAIL.click(); break; } });
window.FOLLOW={lukis:lukis,asli:asli,pilihNota:pilihNota,lihatNota:lihatNota,padamNota:padamNota,tarikh:function(el){ tetap(el,lukis); },soal:soal,kad:kad,tanda:tanda,nota:nota,segar:segar,buang:buang,pergi:pergi,dariVS:function(f,t){ f=asli(f); return !!f&&(t?tukar(f):!!f.pinned); }};
// app dibiar terbuka sampai hari bertukar: tutup folder lama dan buang follow semalam dari atas
function tukarHari(){ if(!D.hidden&&hariLukis&&hariMT5()!==hariLukis){ hariLukis=hariMT5(); OPEN_FOLD=null; window.renderFav(); } }
setInterval(tukarHari,60000); D.addEventListener('visibilitychange',tukarHari);
window.renderFav();
})();
