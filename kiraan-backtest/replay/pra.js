/* Asingkan simpanan: app lain di hamzahkojai.github.io berkongsi domain yang sama.
   Semua kunci localStorage/sessionStorage, IndexedDB dan cache dalam app ni diberi awalan sendiri,
   jadi app Kiraan Gold dan Backtest Gold yang asal tak pernah tersentuh. MESTI skrip pertama dalam <head>. */
(function(){
'use strict';
var me=document.currentScript, P='kbt_'+me.dataset.nama+'_';
var S=Storage.prototype, g=S.getItem, s=S.setItem, r=S.removeItem;
S.getItem=function(k){ return g.call(this,P+k); };
S.setItem=function(k,v){ s.call(this,P+k,v); };
S.removeItem=function(k){ r.call(this,P+k); };
S.clear=function(){ var a=[],i; for(i=0;i<this.length;i++) if(this.key(i).indexOf(P)===0) a.push(this.key(i)); for(i=0;i<a.length;i++) r.call(this,a[i]); };
if(window.IDBFactory){ var o=IDBFactory.prototype.open, d=IDBFactory.prototype.deleteDatabase;
  IDBFactory.prototype.open=function(n,v){ return v===undefined?o.call(this,P+n):o.call(this,P+n,v); };
  IDBFactory.prototype.deleteDatabase=function(n){ return d.call(this,P+n); }; }
if(window.CacheStorage){ var c=CacheStorage.prototype, co=c.open, cd=c.delete;
  c.open=function(n){ return co.call(this,P+n); }; c.delete=function(n){ return cd.call(this,P+n); }; }
// app Android: plugin Capacitor cuma menjawab bingkai utama, jadi pinjam jambatan cangkerang
try{ var C=window.parent!==window&&window.parent.Capacitor; if(C&&C.isNativePlatform&&C.isNativePlatform()){ window.Capacitor=C; document.documentElement.classList.add('native'); } }catch(e){}
// satu service worker sahaja untuk seluruh app, didaftar oleh cangkerang
if(window.ServiceWorkerContainer) ServiceWorkerContainer.prototype.register=function(){ return this.ready; };
// API key Google: kalau belum diisi di sini, BACA (tak ubah) yang pernah diisi dalam Kiraan Gold versi web di phone yang sama
try{ if(me.dataset.nama==='k'&&!localStorage.getItem('kg_akey')){ var k=window.parent.KBT_KUNCI||g.call(localStorage,'kg_akey'); if(k) localStorage.setItem('kg_akey',k); } }catch(e){}
// dicari setiap kali dipakai, bukan disimpan sekali: cangkerang mungkin siap lepas iframe ni
var kosong={replay:function(){},tunjuk:function(){},keluar:function(){}};
Object.defineProperty(window,'KBT',{get:function(){ return window.parent!==window&&window.parent.KBT||kosong; }});
})();
