/* Sambungan Kiraan -> Replay. Dimuat paling akhir dalam kiraan/index.html (dijana oleh alat/bina.py). */
(function(){
'use strict';
var D=document, $id=function(i){ return D.getElementById(i); }, PL='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5z"/></svg>';
var BL=['Jan','Feb','Mac','Apr','Mei','Jun','Jul','Ogos','Sep','Okt','Nov','Dis'];
function nice(d){ var p=String(d).split('-'); return p.length<3?d:(+p[2])+' '+BL[+p[1]-1]+' '+p[0]; }
function butang(id,sebelum,fn){ var b=D.createElement('button'); b.type='button'; b.id=id; b.className='kbtGo'; b.hidden=true; b.onclick=fn; sebelum.parentNode.insertBefore(b,sebelum.nextSibling); return b; }
function isi(b,d){ b.hidden=!d; if(d) b.innerHTML=PL+'<span>Replay '+nice(d)+'</span>'; }

// beza dari Sheet: simpan salinan supaya Replay boleh guna masa offline
var sh=window.syncBeza;
function simpanBeza(){ try{ if(Object.keys(SB).length) localStorage.setItem('beza_salinan',JSON.stringify(SB)); }catch(e){} }
var mo=$id('ss1'); if(mo) new MutationObserver(simpanBeza).observe(mo,{childList:true,subtree:true});
// gambar rujukan untuk panel atas Replay. IT = item galeri yang tengah dibuka (dia tahu cara ambil gambar dia sendiri)
var IT={};
function bawa(L,key){ IT={}; var o=[]; L.forEach(function(t){ if(!IT[t.kunci]){ IT[t.kunci]=t; o.push({k:t.kunci,id:t.id||null,b:t.info||''}); } }); var i=o.findIndex(function(x){ return x.k===key; }); return o.slice(Math.max(0,i-60),i+61); }
window.KBX={
  idGmb:function(k){ return DRV[k]||null; },
  gmb:function(k,id,ulang){ var t=IT[k], d=t&&t.dom; id=t&&t.id||id||DRV[k];
    if(ulang){ if(t) t.src=null; if(id) GBR.lupa(id); } else if(t){ var s=t.src||(d&&d.complete&&d.naturalWidth>1?d.currentSrc||d.src:null); if(s) return Promise.resolve(s); }
    return Promise.resolve(t?t.ambil():id?GBR.penuh(id,{segera:1}):null).catch(function(){ return null; }); },
  beza:function(){ if(Object.keys(SB).length) return SB; try{ return JSON.parse(localStorage.getItem('beza_salinan')||'{}'); }catch(e){ return {}; } },
  arah:function(d){ return H[d]?H[d].d:null; },
  back:function(){ window.__kgBack&&window.__kgBack(); },
  fav:function(f){ KBT.replay({d:f.today,match:f.match,gmb:bawa([VS.itemFav(f)],f.match)}); }
};

// Utama: lepas pilih tarikh, dan di atas senarai hari yang sama beza
var b1=butang('kbtGo1',$id('go'),function(){ KBT.replay({d:$id('dt').value,bz:bzManual()}); });
$id('dt').addEventListener('change',function(){ isi(b1,this.value); });
var b2=butang('kbtGo2',$id('inf'),function(){ KBT.replay({d:CURDATE,bz:CURBZ}); });
var rm=window.renderMatches; window.renderMatches=function(){ var r=rm.apply(this,arguments); isi(b2,CURDATE); isi(b1,$id('dt').value); return r; };

// M15: hari yang tengah dibuka
var h=$id('hariM1'); if(h){ var b3=butang('kbtGo3',h.previousElementSibling,function(){ KBT.replay({d:CURDATE_M1}); }); b3.style.margin='0 0 10px';
  new MutationObserver(function(){ isi(b3,CURDATE_M1); }).observe(h,{childList:true}); }

// skrin penuh (tekan gambar): replay hari tu dengan gambar ni sebagai rujukan
function pasangVS(){ var t=D.querySelector('#vs .vt'); if(!t||t.querySelector('.kbtT')) return !!t; var b=D.createElement('button'); b.type='button'; b.className='kbtT'; b.innerHTML=PL+'Replay';
  b.addEventListener('click',function(e){ e.stopPropagation(); var s=VS.state(); if(!s) return; var o=s.hari?{d:s.hari,match:s.key,gmb:bawa(s.L,s.key)}:{d:s.key};   // tab M15: gambar tu hari yang sama, jadi tak dibawa (nanti nampak jawapan)
    if(s.hari===CURDATE) o.bz=CURBZ; VS.back(); KBT.replay(o); });
  t.insertBefore(b,t.lastElementChild); return true; }
if(!pasangVS()){ var m=new MutationObserver(function(){ if(pasangVS()) m.disconnect(); }); m.observe(D.body,{childList:true}); }

// bar bawah
var n=D.createElement('div'); n.className='kbtNav'; n.setAttribute('role','button'); n.setAttribute('aria-label','Buka Replay'); n.innerHTML='<div class="bi"><i>'+PL+'</i></div><div>Replay</div>';
n.onclick=function(){ KBT.tunjuk('replay'); }; var nav=$id('bnav'), lain=nav.querySelector('[data-pane="pane-lain"]'); nav.insertBefore(n,lain);
function tinggi(){ var i=lain.querySelector('.bi'); if(i&&i.offsetHeight) n.style.setProperty('--kbtI',i.offsetHeight+'px'); } tinggi(); setTimeout(tinggi,1500); dispatchEvent(new Event('resize'));
})();
