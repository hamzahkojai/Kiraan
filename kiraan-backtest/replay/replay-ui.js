/* Susun atur ringkas skrin Replay: bar atas cuma floating (tekan atau tarik ke bawah = semua), SL/TP/lot dalam satu kad, ikon 3D.
   Elemen asal dialihkan, bukan disalin, jadi semua id dan fungsi enjin kekal. Dimuat sebelum replay-tambah.js. */
(function(){
'use strict';
var D=document, $=function(i){ return D.getElementById(i); }, q=function(s){ return D.querySelector(s); };
function el(t,c,h){ var e=D.createElement(t); if(c) e.className=c; if(h) e.innerHTML=h; return e; }

// ---------- bar atas ----------
var top=q('.top'), P=el('div','penuh'); P.id='penuh'; while(top.firstChild) P.append(top.firstChild);
var B=el('div','ring'); B.innerHTML='<button id="ringT" aria-expanded="false" aria-controls="penuh" aria-label="Tunjuk semua butiran akaun"><span class="fl"><small>Floating</small><b class="num" id="ringF">0.00</b></span><span class="in num"><span id="ringM">—</span><span id="ringN"></span></span><i class="cv"></i></button>';
var tkh=el('button','ik','<i class="i3 i-tarikh"></i>'); tkh.id='ringD'; tkh.setAttribute('aria-label','Pergi ke tarikh'); tkh.onclick=function(){ if(performance.now()-habis<600) return; buka(false); $('dateBtn').onclick(); };
B.append(tkh,$('quick')); top.append(B,P); $('quickClose').textContent='Close';
function buka(v){ top.classList.toggle('on',v); $('ringT').setAttribute('aria-expanded',v); }
var habis=0;      // Close tutup posisi masa jari turun; klik yang sama jangan kena ikon tarikh yang ganti tempat dia
var tarik=0;      // jari ditarik: klik selepas tu jangan tukar balik
$('ringT').onclick=function(){ if(performance.now()-tarik<400) return; buka(!top.classList.contains('on')); };
(function(){ var y=null; top.addEventListener('touchstart',function(e){ y=e.target.closest('select')?null:e.touches[0].clientY; },{passive:true});
  top.addEventListener('touchmove',function(e){ if(y==null) return; var d=e.touches[0].clientY-y; if(Math.abs(d)<24) return; buka(d>0); y=null; tarik=performance.now(); },{passive:true}); })();
P.addEventListener('click',function(e){ if(e.target.closest('#acctWrap,#pt,#dateBtn,#bezaChip')) buka(false); });

// ---------- kad SL / TP / lot ----------
var tr=q('.trade'), K=q('.sltp'), L=el('label','fld'); K.id='tiket'; K.hidden=true; L.append($('lotLbl'),$('lots')); K.insertBefore(L,K.firstChild); tr.append(K);
var C=q('.step div'); C.innerHTML='<button id="tiketT" aria-expanded="false" aria-controls="tiket"><b class="num" id="tkL"></b><small class="num" id="tkS"></small></button>';
function kad(v){ K.hidden=!v; $('tiketT').setAttribute('aria-expanded',v); tr.classList.toggle('buka',v); }
$('tiketT').onclick=function(){ kad(K.hidden); };
D.addEventListener('pointerdown',function(e){ if(!K.hidden&&!e.target.closest('.trade')) kad(false); if(top.classList.contains('on')&&!e.target.closest('.top')) buka(false); });
['sellBtn','buyBtn'].forEach(function(i){ $(i).addEventListener('click',function(){ kad(false); }); });

// ---------- ikon ----------
[['sOrder','order'],['sPos','posisi'],['sStats','stats'],['sLog','log'],['sMore','lagi']].forEach(function(a){ q('#tabs [data-s='+a[0]+'] svg').replaceWith(el('i','i3 i-'+a[1])); });
q('#dateBtn svg').replaceWith(el('i','i3 i-tarikh'));
$('selBtn').innerHTML='<i class="i3 i-potong"></i>'; $('drawBtn').setAttribute('aria-label','Garis level');

var HR=['Ahd','Isn','Sel','Rab','Kha','Jum','Sab'], baris='';
function dua(n){ return (n<10?'0':'')+n; }
function masa(t){ var d=new Date(t*1000); return HR[d.getUTCDay()]+' '+dua(d.getUTCDate())+'/'+dua(d.getUTCMonth()+1)+'/'+String(d.getUTCFullYear()).slice(2)+' '+dua(d.getUTCHours())+':'+dua(d.getUTCMinutes()); }
function isi(v){ v=parseFloat(v); return v>0?String(+v.toFixed(2)):'—'; }
window.BUI={
  akaun:function(fl,teks,kelas,pos){ var f=$('ringF'); f.textContent=teks; f.className='num '+kelas; f.style.fontSize=teks.length>9?'18px':''; var n=pos.length; baris=n?n+' posisi · '+pos.reduce(function(s,p){ return s+p.lots; },0).toFixed(2)+' lot':'Tiada posisi'; $('ringN').textContent=baris; if(!n&&top.classList.contains('ada')) habis=performance.now(); top.classList.toggle('ada',n>0); },
  detik:function(b){ $('ringM').textContent=masa(b.time); $('ringN').textContent=baris; },
  silang:function(t,d){ $('ringM').textContent=masa(t); $('ringN').textContent='H '+d.high.toFixed(2)+' L '+d.low.toFixed(2); },
  tiket:function(){ var r=$('lmode').value==='risk'; $('tkL').textContent=r?isi($('lots').value)+'%':(parseFloat($('lots').value)||0).toFixed(2); var s=isi($('sl').value), p=isi($('tp').value), pj=(s+p).length>5; $('tkS').textContent=pj?'S'+s+' T'+p:'SL '+s+' TP '+p; $('tiketT').setAttribute('aria-label',(r?'Risk ':'Lot ')+$('tkL').textContent+', SL '+s+', TP '+p+'. Tekan untuk ubah'); },
  back:function(){ if(!K.hidden){ kad(false); return true; } if(top.classList.contains('on')){ buka(false); return true; } return false; }
};
BUI.tiket(); if(BT.cur()) BT.segarAkaun();
})();
