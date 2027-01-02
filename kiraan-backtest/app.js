/* Cangkerang: dua bahagian (Kiraan, Replay) dalam satu app. Dia uruskan tukar skrin, butang back, pasang app dan update. */
(function(){
'use strict';
var D=document, K=D.getElementById('kiraan'), R=D.getElementById('replay'), kini='kiraan', tunggu=null, keluarDah=false, W=new Map();
// KBT MESTI ada sebelum skrip dalam iframe jalan. Sebab tu kiraan dimuat dari sini (K.src di bawah), bukan dari index.html:
// kalau iframe menang lumba, semua butang Replay mati sampai app dibuka semula.
window.KBT={
  kiraan:function(){ return K.contentWindow.KBX||null; },
  tunjuk:tunjuk,
  replay:function(o){ if(!o||!o.d) return; tunjuk('replay'); var w=R.contentWindow; if(w.BTX) w.BTX.buka(o); else tunggu=o; },
  keluar:keluar
};
function hidup(){ if(!R.getAttribute('src')) R.src='./replay/index.html'; }
function tunjuk(n){ hidup(); var w=R.contentWindow; if(n!=='replay'&&w.BTX) w.BTX.sembunyi(); kini=n; K.classList.toggle('on',n!=='replay'); R.classList.toggle('on',n==='replay');
  if(n==='replay'&&w.BTX) w.BTX.segar(); warna(); var f=(n==='replay'?R:K).contentWindow; try{ f.focus(); }catch(e){} jaga(f); }
function warna(){ try{ var m=(kini==='replay'?R:K).contentDocument.querySelector('meta[name=theme-color]'); if(m&&m.content) D.querySelector('meta[name=theme-color]').content=m.content; }catch(e){} }

// ---------- butang back ----------
// CloseWatcher terikat pada frame yang tengah difokus, jadi setiap bahagian ada penjaga sendiri. Chrome lama: guna history.
var C=window.Capacitor, APP=C&&C.isNativePlatform&&C.isNativePlatform()&&C.Plugins&&C.Plugins.App||null;   // APP = app Android
var CW=!APP&&'CloseWatcher' in window;
if(APP) APP.addListener('backButton',function(){ back(); });
function back(){ if(kini==='replay'){ var w=R.contentWindow; if(!(w.BTX&&w.BTX.back())) tunjuk('kiraan'); return; } var k=window.KBT.kiraan(); if(k) k.back(); }
function jaga(f){ if(!CW||!f||!f.CloseWatcher) return; try{ var a=W.get(f); if(a) a.destroy(); a=new f.CloseWatcher(); a.onclose=function(){ W.delete(f); if(keluarDah) return; back(); jaga((kini==='replay'?R:K).contentWindow); }; W.set(f,a); }catch(e){ W.delete(f); } }
function kawal(){ if(!APP&&!CW&&!(history.state&&history.state.kbt==='kawal')) try{ history.pushState({kbt:'kawal'},''); }catch(e){} }
if(!APP&&!CW){ try{ history.replaceState({kbt:'asas'},''); }catch(e){} kawal(); addEventListener('popstate',function(e){ if(!(e.state&&e.state.kbt==='asas')||keluarDah) return; back(); kawal(); }); }
function keluar(){ if(APP){ APP.exitApp(); return; } keluarDah=true; W.forEach(function(a){ try{ a.destroy(); }catch(e){} }); W.clear(); if(!CW) history.back(); try{ window.close(); }catch(e){} setTimeout(function(){ nota('Swipe back untuk tutup'); },400); }
function sentuh(f){ f.addEventListener('pointerdown',function(){ keluarDah=false; if(CW){ if(!W.get(f)) jaga(f); } else kawal(); },{passive:true,capture:true}); }

// ---------- nota kecil ----------
var N=D.getElementById('nota'), nt; function nota(t,b,fn){ N.firstChild.textContent=t; N.lastChild.hidden=!b; N.lastChild.style.display=b?'':'none'; N.lastChild.textContent=b||''; N.lastChild.onclick=function(){ N.hidden=true; fn&&fn(); }; N.hidden=false; clearTimeout(nt); nt=setTimeout(function(){ N.hidden=true; },b?15000:2600); }

K.addEventListener('load',function(){ if(!K.getAttribute('src')) return; sentuh(K.contentWindow); jaga(K.contentWindow); warna(); hantarPasang(); setTimeout(hidup,2500); });
R.addEventListener('load',function(){ if(!R.getAttribute('src')) return; sentuh(R.contentWindow); hantarPasang(); if(kini==='replay'){ jaga(R.contentWindow); warna(); } if(tunggu&&R.contentWindow.BTX){ var o=tunggu; tunggu=null; R.contentWindow.BTX.buka(o); } });

K.src='./kiraan/index.html';

// ---------- pasang sebagai app: Chrome cuma beritahu cangkerang, jadi sampaikan pada kad "Pasang" dalam dua-dua bahagian ----------
var ev=null; addEventListener('beforeinstallprompt',function(e){ e.preventDefault(); ev=e; hantarPasang(); });
addEventListener('appinstalled',function(){ ev=null; [K,R].forEach(function(f){ try{ f.contentWindow.dispatchEvent(new f.contentWindow.Event('appinstalled')); }catch(e){} }); });
function hantarPasang(){ if(!ev) return; [K,R].forEach(function(f){ var w=f.contentWindow; if(!w||!w.KBT||w.__pasang===ev) return; w.__pasang=ev; var e=new w.Event('beforeinstallprompt',{cancelable:true}), a=ev; e.prompt=function(){ return a.prompt(); }; e.userChoice=a.userChoice; w.dispatchEvent(e); }); }

// ---------- luar talian dan update ----------
if(!APP&&'serviceWorker' in navigator&&window.isSecureContext){ var S=navigator.serviceWorker, ada=!!S.controller;
  S.addEventListener('controllerchange',function(){ if(!ada){ ada=true; return; } nota('Versi baru dah sedia','Guna',function(){ location.reload(); }); });
  S.register('./sw.js',{updateViaCache:'none'}).then(function(r){ D.addEventListener('visibilitychange',function(){ if(!D.hidden) r.update().catch(function(){}); }); }).catch(function(){}); }
})();
