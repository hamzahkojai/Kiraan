/* ===== GBR: satu pintu untuk semua gambar Drive =====
   Google Drive menolak (429) kalau terlalu banyak gambar diminta serentak. Jadi:
   1. gambar kecil diminta hanya bila nampak di skrin, 3 serentak, tak pernah dua kali
   2. bila Drive mula menolak, berhenti minta gambar kecil 10 minit dan guna laluan lain
      (salinan dalam phone, API key, sambungan terus app)
   3. gambar yang datang ikut laluan lain disimpan dalam phone, lain kali terus keluar */
(function(){
'use strict';
var T='https://drive.google.com/thumbnail?id=', P={}, K={}, JP={}, JK={}, gagal=0, CN='kg-gambar-v1', HAD=400, HARI=864e5;
var tutup=0; try{ tutup=+localStorage.getItem('kg_thoff')||0; if(tutup>Date.now()+6e5) tutup=0; }catch(e){}
function off(){ return Date.now()<tutup; }
function catat(v){ tutup=v; try{ v?localStorage.setItem('kg_thoff',v):localStorage.removeItem('kg_thoff'); }catch(e){} }
function jaya(){ gagal=0; if(tutup) catat(0); }
function kalah(){ if(navigator.onLine===false) return; if(++gagal>=2) catat(Date.now()+6e5); }
function cuba(u){ return new Promise(function(z){ var i=new Image(), t=setTimeout(function(){ i.onload=i.onerror=null; i.src=''; z(0); },10000); i.onload=function(){ clearTimeout(t); z(i.naturalWidth>1?1:-1); }; i.onerror=function(){ clearTimeout(t); z(-1); }; i.src=u; }); }
// giliran: 3 serentak. Kad yang nampak di skrin dulu, lepas tu yang paling baru diminta.
// Kerja yang tersangkut lepaskan tempat dia lepas 20 saat, supaya satu permintaan tergantung tak hentikan semua gambar.
var Q=[], n=0, EL={};
function nampak(x,m){ if(!x||!x.isConnected) return false; var r=x.getBoundingClientRect(); return r.height>0&&r.bottom>-m&&r.top<innerHeight+m; }
function gilir(f,id){ return new Promise(function(z){ Q.push({id:id,go:function(){ n++; var bebas=0, lepas=function(){ if(bebas) return; bebas=1; clearTimeout(t); n--; lagi(); }, t=setTimeout(lepas,20000); Promise.resolve().then(f).catch(function(){ return null; }).then(function(v){ z(v); lepas(); }); }}); lagi(); }); }
function lagi(){ while(n<3&&Q.length){ var i=Q.length-1; while(i>=0&&!nampak(EL[Q[i].id],0)) i--; Q.splice(i<0?Q.length-1:i,1)[0].go(); } }
// salinan dalam phone
function kunci(id){ return 'https://kiraan-gold.local/gambar/'+id; }
async function ambilSalinan(id,umur){ try{ var c=await caches.open(CN), r=await c.match(kunci(id)); if(!r) return null; if(umur&&Date.now()-(+r.headers.get('x-masa')||0)>umur) return null; return await r.blob(); }catch(e){ return null; } }
async function simpanSalinan(id,b){ try{ var c=await caches.open(CN); await c.put(kunci(id),new Response(b,{headers:{'content-type':b.type||'image/png','x-masa':String(Date.now())}})); var k=await c.keys(); for(var i=0;i<k.length-HAD;i++) await c.delete(k[i]); }catch(e){} }
async function cari(id,o){ var u=T+id+'&sz=w1600', b=await ambilSalinan(id,7*HARI);
  if(b) return URL.createObjectURL(b);
  if(!o.langkau&&!off()){ var r=await cuba(u); if(r===1){ jaya(); return u; } kalah(); }
  b=await BUKU.blob({img:id},o.segera); if(b) return URL.createObjectURL(b);
  b=await ambilSalinan(id); if(b) return URL.createObjectURL(b);
  return await cuba(u)===1?u:null; }
// gambar penuh. o.segera = user tengah tunggu; o.langkau = thumbnail baru saja gagal
function penuh(id,o){ o=o||{}; if(P[id]) return Promise.resolve(P[id]); var k=JP[id];
  if(!k){ k=JP[id]={}; k.p=new Promise(function(z){ k.jalan=function(){ if(k.dah) return k.p; k.dah=1; cari(id,o).catch(function(){ return null; }).then(function(u){ delete JP[id]; if(u) P[id]=u; z(u||null); }); return k.p; }; }); if(!o.segera) gilir(k.jalan,id); }
  if(o.segera){ o.segera=k.dah?0:1; k.jalan(); }   // potong barisan
  return k.p; }
function kecil(id){ var a=K[id]||P[id]; if(a) return Promise.resolve(a); if(JK[id]) return JK[id];
  return JK[id]=(off()?Promise.resolve(null):gilir(async function(){ if(off()||P[id]) return null; var u=T+id+'&sz=w220', r=await cuba(u); if(r===1){ jaya(); return u; } kalah(); return null; },id)).then(function(u){ if(u) return K[id]=u; return penuh(id); }).then(function(u){ delete JK[id]; return u; }); }
// latar gambar kecil: <x data-bg="id">, dimuat bila hampir nampak
var io=window.IntersectionObserver?new IntersectionObserver(function(E){ E.forEach(function(e){ if(!e.isIntersecting) return; io.unobserve(e.target); buat(e.target); }); },{rootMargin:'220px 120px'}):null;
function latar(x,u){ if(x.tagName==='IMG'){ if(x.naturalWidth) return; x.style.backgroundSize='contain'; x.style.backgroundPosition='center'; x.style.backgroundRepeat='no-repeat'; } x.style.backgroundImage='url("'+u+'")'; x.classList.add('ada'); }
function buat(x){ if(x._gb){ var f=x._gb; x._gb=null; f(); return; } var id=x.dataset.bg; if(!id||x.tagName==='IMG'&&x.complete&&x.naturalWidth) return; if(x.tagName==='IMG'||!EL[id]) EL[id]=x; kecil(id).then(function(u){ if(u&&x.dataset.bg===id&&!(x.tagName==='IMG'&&x.naturalWidth))latar(x,u); }); }
function hias(r){ r.querySelectorAll('[data-bg]').forEach(function(x){ if(x._h) return; x._h=1; var a=K[x.dataset.bg]||P[x.dataset.bg]; if(a) latar(x,a); else if(io) io.observe(x); else buat(x); }); }
// penjaga: kad yang nampak di skrin tak boleh kekal kosong. Gambar yang belum mula dimuat dimulakan,
// thumbnail yang tergantung (tiada gambar, tiada ralat) lebih 8 saat dianggap gagal dan guna laluan lain
setInterval(function(){ if(document.hidden) return; document.querySelectorAll('.bkgrp[open] .mc img[data-fid]').forEach(function(x){
  if(!x._muat&&!x._ganti||!nampak(x,0)) return; if(x._muat){ x._muat(); return; } if(x.complete&&x.naturalWidth){ x._ganti=null; return; }
  var t=Date.now(); if(!x._sejak) x._sejak=t; else if(t-x._sejak>(off()?2500:8000)) x._ganti(); }); },1000);
window.GBR={siapa:function(id,x){ EL[id]=x; },penuh:penuh,kecil:kecil,latar:latar,hias:hias,off:off,kalah:kalah,salinan:ambilSalinan,simpan:simpanSalinan,
  ada:function(id){ return P[id]||null; }, tahu:function(id,u){ if(id&&u&&!P[id]) P[id]=u; if(/^https/.test(u)) jaya(); }, lupa:function(id){ delete P[id]; },
  // <img onerror="GBR.tampung(this)"> untuk gambar yang link thumbnail dia tersimpan (favorit)
  tampung:function(im){ im.onerror=null; var id=GBR.id(im.src); if(!id) return; kalah(); penuh(id,{langkau:1}).then(function(u){ if(u) im.src=u; }); },
  bilaNampak:function(x,f){ if(!io){ f(); return; } x._gb=f; io.observe(x); }, id:function(u){ return (/[?&]id=([^&]+)/.exec(u||'')||[])[1]||null; }};
})();
