/* ===== NOTIFICATION (app Android sahaja) =====
   Loceng di atas buka panel: empat suis, dan alert harga.
   Di sini cuma kira RANCANGAN (bila market open, bila kiraan robot, bila news) dan hantar ke Android.
   Yang bunyikan notification masa app tertutup: Jaga.java. */
(function(){
'use strict';
var D=document, $id=function(i){ return D.getElementById(i); }, MIN=60000, HARI=864e5, P=null, S=null, st=null, kini=null, jam=0, ralat='';
if(!(window.kgIsNative&&kgIsNative()&&(P=kgPlug('Notis')))) return;
var JENIS=[['henti','Laptop atau robot berhenti','Bila candle MT5 tak masuk, atau robot tak hantar kiraan'],['robot','Kiraan robot dah siap','Terus tunjuk High dan beza hari tu'],
  ['news','News merah USD','30 minit sebelum keluar'],['open','Market nak open','10 minit sebelum']];
function ls(k,v){ try{ if(v===undefined) return JSON.parse(localStorage.getItem(k)||'null'); localStorage.setItem(k,JSON.stringify(v)); }catch(e){} return null; }
function esc(t){ var x=D.createElement('i'); x.textContent=String(t==null?'':t); return x.innerHTML.replace(/"/g,'&quot;'); }
function duit(x){ return (+x).toFixed(2); }
function nilai(i){ var e=$id(i); return e?e.value.trim():''; }
function anim(){ return D.documentElement.classList.contains('anim')&&!!Element.prototype.animate; }
var A=ls('kg_notis')||{on:{henti:true,robot:true,news:true,open:true},harga:[]};   // harga: [{id,l,naik,ct,h,lo,t,kena}]

// ---------- rancangan 60 hari ----------
function rancangan(t0){
  var W=window.KGW, m=[], buka=[], robot=[], d=W.hariServer(t0-HARI), i, j, off;
  for(i=0;i<62;i++,d=W.tambah(d,1)){ if(W.tutup(d)) continue; j=W.jadual(d); off=Date.parse(d+'T00:00:00Z')-j.gmt*36e5;
    var hingga=off+(KGC.awal(d)?1200:1435)*MIN; if(hingga<t0) continue;
    m.push({id:'open'+d,k:'open',t:j.t[0]-10*MIN,x:j.t[0],is:'Gold XM open '+W.jamMY(j.t[0])+' waktu Malaysia.'});
    buka.push([j.t[0]+20*MIN,hingga]); robot.push({d:d,t:j.t[2]+90000}); }   // candle M1 kedua tutup, lepas tu beri setengah minit
  var n={}; (window.kgNewsMerah?kgNewsMerah():[]).forEach(function(e){ var t=+e.t; if(t>t0&&t<t0+60*HARI) (n[t]=n[t]||[]).push(e.title); });
  Object.keys(n).forEach(function(t){ m.push({id:'news'+t,k:'news',t:t-30*MIN,x:+t,is:n[t].filter(function(q,i,a){ return a.indexOf(q)===i; }).join(', ')+'. Keluar '+W.jamMY(+t)+'.'}); });
  return {on:A.on,fid:nilai('fid'),akey:nilai('akey'),sid:nilai('sid'),masa:m.filter(function(e){ return e.x>t0; }).sort(function(a,b){ return a.t-b.t; }),buka:buka,robot:robot,
    harga:A.harga.filter(function(h){ return !h.kena; }).map(function(h){ return {id:h.id,l:h.l,naik:h.naik,ct:h.ct,h:h.h,lo:h.lo}; })};
}
var tunda=0;
function hantar(){ clearTimeout(tunda); tunda=setTimeout(hantarTerus,400); }
// ambil dulu level yang dah kena, baru hantar: rancangan baru memadam catatan level yang tiada di dalamnya
async function hantarTerus(){ clearTimeout(tunda); try{ terima(await P.status()); terima(await P.rancang({r:rancangan(Date.now())})); }catch(e){ console.warn('notis',e); } lukis(); }
function terima(s){ st=s; var k=s.kena||{}, u=false; A.harga.forEach(function(h){ if(k[h.id]&&!h.kena){ h.kena=k[h.id].t; u=true; } }); if(u) simpan(); loceng(); }
function simpan(){ ls('kg_notis',A); }
function loceng(){ var b=$id('kgLoc'); b.hidden=false; b.classList.toggle('mati',!st||!st.izin); }

// ---------- panel ----------
function bina(){ S=D.createElement('div'); S.id='ntS'; S.innerHTML='<div class="bg"></div><div class="sh" role="dialog" aria-modal="true" aria-labelledby="ntT"><div class="hd"><h3 id="ntT">Notification</h3><button type="button" class="x1" aria-label="Tutup"><i class="ki ki-x"></i></button></div><div class="iz"></div>'+
    '<div class="sw">'+JENIS.map(function(j){ return '<button type="button" role="switch" data-k="'+j[0]+'"><span><b>'+j[1]+'</b><small>'+j[2]+'</small></span><i></i></button>'; }).join('')+'</div>'+
    '<h4>Alert harga</h4><p class="hk" aria-live="polite"></p><form class="ah"><input id="ntL" type="text" inputmode="decimal" autocomplete="off" placeholder="Harga, cth 3600" aria-label="Level harga"><button type="submit">Tambah</button></form><p class="er" role="alert"></p><div class="ls"></div>'+
    '<p class="nt">Kiraan robot dan alert harga perlukan laptop dan MT5 hidup. Alert harga boleh lambat satu dua minit.</p><button type="button" class="uj">Cuba satu notification</button></div>'; D.body.appendChild(S);
  S.querySelector('.bg').onclick=S.querySelector('.x1').onclick=tutup;
  S.querySelector('.sw').onclick=function(e){ var b=e.target.closest('[data-k]'); if(!b) return; A.on[b.dataset.k]=!A.on[b.dataset.k]; simpan(); lukis(); hantar(); if(A.on[b.dataset.k]&&st&&!st.izin) minta(); };
  S.querySelector('.iz').onclick=function(e){ var b=e.target.closest('button'); if(b) b.dataset.i==='b'?bateri():minta(); };
  S.querySelector('.ah').onsubmit=function(e){ e.preventDefault(); tambah(); };
  S.querySelector('.ls').onclick=function(e){ var b=e.target.closest('[data-x]'); if(!b) return; A.harga=A.harga.filter(function(h){ return h.id!==b.dataset.x; }); simpan(); lukis(); hantar(); };
  S.querySelector('.uj').onclick=async function(){ if(!st||!st.izin) await minta(); if(st&&st.izin) P.uji(); }; }
function lukis(){ if(!S||!S.classList.contains('on')) return;
  S.querySelectorAll('[data-k]').forEach(function(b){ b.setAttribute('aria-checked',!!A.on[b.dataset.k]); });
  var z=S.querySelector('.iz'), h=!st?'':!st.izin?'<p><b>Notification belum dibenarkan</b>Selagi tak dibenarkan, tak ada apa yang bunyi.</p><button type="button" data-i="n">Benarkan</button>':
    !st.bateri?'<p><b>Phone boleh tidurkan app ni</b>Benarkan app jalan di belakang, supaya notification sampai tepat masa.</p><button type="button" data-i="b">Benarkan</button>':''; if(z.innerHTML!==h) z.innerHTML=h;
  S.querySelector('.hk').innerHTML=kini?'Gold sekarang <b>'+duit(kini.c[4])+'</b>'+(segar()?'':' <span>(harga terakhir laptop hantar)</span>'):ralat||'Tengah ambil harga…';
  var L=A.harga.slice().sort(function(a,b){ return (!!a.kena-!!b.kena)||b.l-a.l; });
  S.querySelector('.ls').innerHTML=L.length?L.map(function(a){ var d=new Date(a.kena||0); return '<div class="'+(a.kena?'kn':'')+'"><span><b>'+duit(a.l)+'</b><small>'+(a.kena?'Dah sampai '+d.getDate()+'/'+(d.getMonth()+1)+', '+KGW.jamMY(a.kena):a.naik?'Bila harga naik ke sini':'Bila harga turun ke sini')+'</small></span><button type="button" data-x="'+esc(a.id)+'" aria-label="Buang alert '+duit(a.l)+'"><i class="ki ki-trash"></i></button></div>'; }).join(''):''; }
function segar(){ return kini&&Date.now()/1000-kini.t<300; }
async function harga(){ try{ kini=await P.harga({fid:nilai('fid'),akey:nilai('akey')}); ralat=''; }catch(e){ ralat='Harga tak dapat diambil. Semak internet.'; } lukis(); return kini; }
async function tambah(){ var i=$id('ntL'), e=S.querySelector('.er'), b=S.querySelector('.ah button'), v=parseFloat(i.value.replace(/[, ]/g,'')); e.textContent='';
  if(!(v>0)){ e.textContent='Tulis harga dulu, contoh 3600.'; i.focus(); return; }
  b.disabled=true; var dulu=kini; kini=null; var k=await harga(); b.disabled=false; if(!k){ kini=dulu; lukis(); e.textContent='Harga semasa tak dapat diambil, jadi alert belum disimpan. Cuba lagi.'; return; }
  var c=k.c, p=c[4]; v=Math.round(v*100)/100;
  if(v===p){ e.textContent='Gold memang tengah '+duit(p)+'. Pilih harga lain.'; return; }
  if(v<p*.5||v>p*2){ e.textContent='Jauh sangat dari harga sekarang ('+duit(p)+'). Semak nombor tu.'; return; }
  if(A.harga.some(function(h){ return !h.kena&&h.l===v; })){ e.textContent='Alert '+duit(v)+' dah ada.'; return; }
  A.harga.push({id:'h'+Date.now(),l:v,naik:v>p,ct:c[0],h:c[2],lo:c[3],t:Date.now()}); simpan(); i.value=''; i.blur(); lukis(); await hantarTerus(); if(st&&!st.izin) minta(); }
function buka(){ if(!S) bina(); if(S.classList.contains('on')) return; S.classList.add('on'); S.querySelector('.er').textContent=''; lukis(); hantarTerus(); harga(); jam=setInterval(function(){ if(!D.hidden) harga(); },30000);
  if(anim()){ S.querySelector('.bg').animate([{opacity:0},{opacity:1}],{duration:200}); S.querySelector('.sh').animate([{transform:'translateY(100%)'},{transform:'none'}],{duration:340,easing:'cubic-bezier(.22,1,.36,1)'}); } }
function tutup(){ if(!S||!S.classList.contains('on')) return false; clearInterval(jam); if(D.activeElement) D.activeElement.blur(); function h(){ S.classList.remove('on'); } if(!anim()){ h(); return true; }
  S.querySelector('.bg').animate([{opacity:1},{opacity:0}],{duration:180,fill:'forwards'}).onfinish=function(){ this.cancel(); }; S.querySelector('.sh').animate([{transform:'none'},{transform:'translateY(100%)'}],{duration:190,easing:'ease-in'}).onfinish=h; return true; }

// ---------- izin ----------
async function minta(){ try{ terima(await P.izin()); lukis(); if(st.izin&&!st.bateri) await bateri(); }catch(e){ console.warn('izin',e); } }
async function bateri(){ try{ terima(await P.bateri()); }catch(e){ kgNote('Tetapan bateri tak dapat dibuka di phone ni'); } lukis(); }
function lapang(){ return !D.hidden&&!$id('kgSplash')&&!$id('kgWel')&&!(window.KEMAS&&KEMAS.state().buka)&&!(S&&S.classList.contains('on'))&&!D.querySelector('#fvS.on,#vs.on')&&!(window.BUKU&&BUKU.state&&BUKU.state.open); }
function kenal(n){ if(ls('kg_notis_tanya')||st&&st.izin) return; if(!lapang()){ if(n<40) setTimeout(function(){ kenal(n+1); },5000); return; }
  ls('kg_notis_tanya',1); TANYA({t:'Hidupkan notification?',s:'App boleh beritahu bila laptop berhenti, kiraan robot siap, news merah dan market nak open, walaupun app tertutup.',ya:'Hidupkan',tidak:'Nanti',baik:true}).then(function(y){ if(y) minta(); }); }

// ---------- notification ditekan ----------
function pane(p){ var b=D.querySelector('.bnavBtn[data-pane="'+p+'"]'); if(b) b.click(); }
function tunggu(f,had){ return new Promise(function(z){ var t0=Date.now(); (function q(){ if(f()) z(true); else if(Date.now()-t0>had) z(false); else setTimeout(q,250); })(); }); }
async function bukaBeza(d){ pane('pane-home'); var s=$id('dt'); function ada(){ return [].some.call(s.options,function(o){ return o.value===d; }); }
  if(!await tunggu(ada,4000)){ syncBeza(); if(!await tunggu(ada,12000)){ kgNote('Beza hari ni belum masuk Sheet. Cuba sekejap lagi.'); return; } }
  await tunggu(function(){ return Object.keys(DRV).length>0; },10000);   // senarai gambar Drive, kalau tak senarai jadi kosong
  var m=$id('bzIn'); if(m&&m.value) $id('bzRst').click();                // beza yang ditaip sendiri untuk hari lain
  s.value=d; s.dispatchEvent(new Event('change',{bubbles:true})); $id('go').click(); var l=$id('dtTriggerLabel'); if(l) { l.textContent=d+'  ·  beza '+SB[d]; l.style.color='var(--txt)'; }; setTimeout(function(){ $id('rc').scrollIntoView({block:'start',behavior:'instant'}); },300); }
async function dariNotis(){ var k=''; try{ k=(await P.dibuka()).ke; }catch(e){} if(!k) return; await tunggu(function(){ return !$id('kgSplash'); },9000);
  tutup(); if(k.indexOf('robot|')===0) bukaBeza(k.slice(6)); else if(k==='news') pane('pane-plan'); else if(k==='harga') buka(); else { pane('pane-home'); scrollTo({top:0,behavior:'instant'}); } }

$id('kgLoc').onclick=buka; loceng();
P.addListener('buka',dariNotis); dariNotis();
addEventListener('kg-news',hantar);
['fid','akey','sid'].forEach(function(i){ var e=$id(i); if(e) e.addEventListener('change',hantar); });
D.addEventListener('visibilitychange',function(){ if(!D.hidden) hantar(); });
hantarTerus().then(function(){ setTimeout(function(){ kenal(0); },7000); });
window.NOTIS={back:tutup,buka:buka,_r:rancangan,_a:function(){ return A; }};
})();
