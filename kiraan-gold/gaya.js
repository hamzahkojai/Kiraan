/* ===== GAYA =====
   1) Ikon: tukar emoji dalam teks app kepada ikon vektor (ikon.css), termasuk teks yang dijana kemudian.
   2) Folder beza: gambar keluar dari folder & masuk balik, baris lain meluncur (FLIP, transform sahaja). */
(function(){
'use strict';
var D=document, R=D.documentElement, $id=function(i){return D.getElementById(i);};
function anim(){ return R.classList.contains('anim')&&!!Element.prototype.animate; }

// ---------- spring sebenar sebagai linear() ----------
function spring(k,c,ms){ var w=Math.sqrt(k), z=c/(2*w), wd=w*Math.sqrt(Math.max(1e-6,1-z*z)), o=[]; for(var i=0;i<=44;i++){ var t=i/44*ms/1000, e=Math.exp(-z*w*t); o.push(i===44?1:+(1-e*(Math.cos(wd*t)+z*w/wd*Math.sin(wd*t))).toFixed(4)); } return 'linear('+o.join(',')+')'; }
var LIN=window.CSS&&CSS.supports&&CSS.supports('transition-timing-function','linear(0,1)');
var SPR=LIN?spring(190,23,720):'cubic-bezier(.22,1,.36,1)', SPRC=LIN?spring(170,20,760):'cubic-bezier(.22,1.12,.36,1)', KEL='cubic-bezier(.5,0,.2,1)';
if(LIN) R.style.setProperty('--spr',spring(260,18,560));

// ================= IKON =================
var E={'📌':'pin','🖼':'image','⚙':'gear','👆':'tap','⇕':'tall','⛶':'full','▾':'down','▸':'right','▴':'up','✅':'ok c-ok','⚠':'warn c-wn','⏳':'spin','🔍':'search','🔎':'zoom','⬇':'save','⬆':'upload','✕':'x','✓':'check','✗':'x',
'☆':'star','★':'starf','⭐':'starf','⇅':'stack','↕':'sort','↔':'horiz','❌':'err c-er','💾':'disk','🎯':'target','↺':'undo','✎':'pencil','✏':'pencil','🔬':'history','🌐':'globe','🔄':'sync','⚏':'filter','📷':'scan','📝':'note','📅':'cal',
'📂':'folderO','📁':'folder','📰':'news','📋':'clip','🧮':'calc','🔔':'bell','🔕':'mute','🌅':'dawn','🤏':'pinch','☁':'cloud','📲':'phone','↻':'redo','⏰':'alarm','📈':'chart','☕':'coffee','🔥':'fire','⚡':'bolt','✨':'spark','↩':'back','⟳':'sync'};
var RX=new RegExp('('+Object.keys(E).join('|')+')\\uFE0F?','gu'), SKIP={SCRIPT:1,STYLE:1,TEXTAREA:1,OPTION:1,SELECT:1,TITLE:1,NOSCRIPT:1};
function ki(n){ var i=D.createElement('i'); i.className='ki ki-'+n; i.setAttribute('aria-hidden','true'); return i; }
function teks(t){ var v=t.nodeValue; if(!v||v.length>4000) return; RX.lastIndex=0; if(!RX.test(v)) return; var p=t.parentElement; if(!p||SKIP[p.nodeName]||p.namespaceURI!=='http://www.w3.org/1999/xhtml'||p.closest('.qfav,[contenteditable]')) return;
  var f=D.createDocumentFragment(), a=0, m; RX.lastIndex=0; while((m=RX.exec(v))){ if(m.index>a) f.appendChild(D.createTextNode(v.slice(a,m.index))); f.appendChild(ki(E[m[1]])); a=m.index+m[0].length; } if(a<v.length) f.appendChild(D.createTextNode(v.slice(a))); t.replaceWith(f); }
function sapu(n){ if(n.nodeType===3){ teks(n); return; } if(n.nodeType!==1||SKIP[n.nodeName]||n.namespaceURI!=='http://www.w3.org/1999/xhtml') return; var w=D.createTreeWalker(n,4), L=[], x; while((x=w.nextNode())) L.push(x); L.forEach(teks); }
sapu(D.body); D.querySelectorAll('[placeholder]').forEach(function(i){ i.placeholder=i.placeholder.replace(RX,'').trim(); });
new MutationObserver(function(ms){ ms.forEach(function(m){ if(m.type==='characterData') teks(m.target); else m.addedNodes.forEach(sapu); }); }).observe(D.body,{childList:true,characterData:true,subtree:true});
[['pane-home','nHome'],['pane-plan','nPlan'],['pane-jurnal','nJur'],['pane-alert','nM1'],['pane-lain','nLain']].forEach(function(a){ var b=D.querySelector('.bnavBtn[data-pane="'+a[0]+'"] .bi'); if(b){ b.innerHTML=''; b.appendChild(ki(a[1])); b.appendChild(ki(a[1]+'F')); } });

// ================= FOLDER BEZA =================
var run=[], gh=[];
function siap(){ run.splice(0).forEach(function(a){ try{ a.finish(); }catch(_){} }); gh.splice(0).forEach(function(x){ x.remove(); }); D.querySelectorAll('.kgTop').forEach(function(x){ x.classList.remove('kgTop'); }); }
function go(el,kf,o){ var a=el.animate(kf,o); run.push(a); a.onfinish=function(){ var i=run.indexOf(a); if(i>=0) run.splice(i,1); a.cancel(); }; return a; }
function atas(){ var p=$id('kgPin'), y=0; if(p&&p.offsetParent){ var r=p.getBoundingClientRect(); if(r.top<=(parseFloat(getComputedStyle(p).top)||0)+1) y=Math.max(0,r.bottom); } return y; }   // sempadan bawah chart semasa
function bawah(){ var n=$id('bnav'); return n?n.getBoundingClientRect().top:innerHeight; }
function ikut(G){ var o=[], e=G; for(var k=0;k<3&&e&&e!==D.body;k++,e=e.parentElement){ for(var s=e.nextElementSibling;s;s=s.nextElementSibling){ if(s.id!=='bnav'&&s.offsetHeight&&getComputedStyle(s).position!=='fixed') o.push(s); } if(e.classList.contains('tabPane')) break; } return o; }
function rot(i){ return [-9,8,-3,4][i%4]; }
window.kgBuka=function(G,det,on){
  siap(); var ds=[].slice.call(G.querySelectorAll('.bkgrp')), lama=ds.filter(function(x){return x.open;})[0], T=atas(), B=bawah(), A=anim();
  var els=ds.concat(ikut(G)), t0=els.map(function(x){return x.getBoundingClientRect().top;}), dt0=det.getBoundingClientRect().top, G0=G.getBoundingClientRect(), hantu=[];
  if(A&&lama&&(!on||lama!==det)) [].slice.call(lama.querySelectorAll('.mc')).some(function(c){ var r=c.getBoundingClientRect(); if(r.top>B) return true; if(r.bottom<T||!r.height) return false; hantu.push([c,r]); return hantu.length>=5; });
  hantu=hantu.map(function(h){ var w=D.createElement('div'), c=h[0].cloneNode(true); w.className='kgGh '+h[0].parentNode.className; c.classList.remove('on','kz'); c.removeAttribute('data-zk'); c.removeAttribute('data-d'); [].forEach.call(c.querySelectorAll('.kdl,.kzr,.qfav'),function(x){ x.remove(); }); w.appendChild(c); return {w:w,r:h[1]}; });
  ds.forEach(function(x){ var v=x===det&&on; if(x.open!==v) x.open=v; });
  var dy=det.getBoundingClientRect().top-dt0; if(Math.abs(dy)>1) window.scrollBy({top:dy,behavior:'instant'});
  if(!A) return;
  // baris lain: dari kedudukan lama ke baru; yang datang dari jauh mula dari tepi skrin sahaja
  var t1=els.map(function(x){return x.getBoundingClientRect().top;}), H=innerHeight, dariBawah=1e9, keBawah=1e9, dariAtas=-1e9;
  els.forEach(function(x,i){ var d=t0[i]-t1[i]; if(d>0&&t0[i]>B&&t1[i]<B) dariBawah=Math.min(dariBawah,t1[i]); if(d<0&&t0[i]<B&&t1[i]>B) keBawah=Math.min(keBawah,t0[i]); if(d<0&&t0[i]<T-40&&t1[i]>T-60) dariAtas=Math.max(dariAtas,t1[i]+(x.offsetHeight||60)); });
  els.forEach(function(x,i){ var d=t0[i]-t1[i]; if(Math.abs(d)<1) return;
    if(d>0&&t0[i]>B&&dariBawah<1e9) d=Math.min(d,Math.max(60,B-dariBawah));
    else if(d<0&&t0[i]<T-40&&t1[i]>T-60) d=Math.max(d,-Math.max(60,dariAtas-T));
    else if(d<0&&t0[i]<B&&t1[i]>B){ go(x,[{transform:'translate3d(0,'+d+'px,0)'},{transform:'translate3d(0,'+(d+Math.max(80,B-keBawah+20))+'px,0)'}],{duration:430,easing:KEL}); return; }
    else if(t1[i]>H+80||t1[i]+x.offsetHeight<-80) return;
    go(x,[{transform:'translate3d(0,'+d+'px,0)'},{transform:'none'}],{duration:720,easing:SPR}); });
  // gambar lama masuk balik ke folder dia
  if(hantu.length){ var g1=G.getBoundingClientRect(), f=lama.querySelector('.fd'), fr=f?f.getBoundingClientRect():null, nampak=fr&&fr.bottom>T-30&&fr.top<B; hantu.forEach(function(h,i){ var r=h.r, w=h.w; w.style.left=(r.left-g1.left)+'px'; w.style.top=(r.top-g1.top)+'px'; w.style.width=r.width+'px'; w.style.transformOrigin='50% 50%'; w.style.zIndex=9-i; G.appendChild(w); gh.push(w);
      var K=nampak?(function(){ var x=fr.left+fr.width/2-(r.left+r.width/2), y=fr.top+16-(r.top+r.height/2), s=40/r.width; return [{transform:'none',opacity:1},{transform:'translate3d('+x+'px,'+(y-24)+'px,0) scale('+(s*1.25)+') rotate('+rot(i)+'deg)',opacity:1,offset:.8},{transform:'translate3d('+x+'px,'+(y+6)+'px,0) scale('+s+') rotate('+rot(i)/2+'deg)',opacity:0}]; })()
        :[{transform:'none',opacity:1},{transform:'translate3d(0,-30px,0) scale(.94)',opacity:0}];
      var a=w.animate(K,{duration:nampak?400:200,delay:nampak?(hantu.length-1-i)*28:0,easing:KEL,fill:'both'}); run.push(a); a.onfinish=function(){ w.remove(); var j=run.indexOf(a); if(j>=0) run.splice(j,1); }; });
    if(nampak&&f){ f.classList.add('buka'); setTimeout(function(){ f.classList.remove('buka'); },360); go(f,[{transform:'scale(1)',offset:0},{transform:'scale(1)',offset:.62},{transform:'scale(1.13,.9)',offset:.76},{transform:'scale(1)'}],{duration:620,easing:'ease-out'}); } }
  // gambar baru keluar dari folder
  if(on){ var fd=det.querySelector('.fd'), q=fd&&fd.getBoundingClientRect(), n=0; det.classList.add('kgTop'); if(q) [].slice.call(det.querySelectorAll('.mc')).some(function(c){ var r=c.getBoundingClientRect(); if(r.top>B+30||n>4) return true; var x=q.left+q.width/2-(r.left+r.width/2), y=q.top+12-(r.top+r.height/2), s=40/r.width, i=n++; c.style.zIndex=9-i;
      var a=c.animate([{transform:'translate3d('+x+'px,'+(y+10)+'px,0) scale('+s+') rotate(0deg)',opacity:0,easing:'cubic-bezier(.2,.7,.3,1)'},{transform:'translate3d('+x+'px,'+(y-20)+'px,0) scale('+(s*1.3)+') rotate('+rot(i)+'deg)',opacity:1,offset:.17,easing:SPRC},{transform:'none',opacity:1}],{duration:880,delay:i*48,fill:'backwards'}); run.push(a);
      a.onfinish=a.oncancel=function(){ c.style.zIndex=''; var j=run.indexOf(a); if(j>=0) run.splice(j,1); }; });
    setTimeout(function(){ det.classList.remove('kgTop'); },1000); }
  try{ navigator.vibrate&&navigator.vibrate(7); }catch(_){}
};

// folder tarikh dalam Jurnal: buka/tutup tanpa lukis semula
window.kgLaci=function(l,fd,on){ siap(); var ds=[].slice.call(l.querySelectorAll('.fold')), t0=ds.map(function(x){return x.getBoundingClientRect().top;}), y=fd.getBoundingClientRect().top;
  ds.forEach(function(x){ if(x.lastElementChild!==x.firstElementChild) x.lastElementChild.style.display=x===fd&&on?'block':'none'; }); var dy=fd.getBoundingClientRect().top-y; if(Math.abs(dy)>1) window.scrollBy({top:dy,behavior:'instant'}); if(!anim()) return;
  ds.forEach(function(x,i){ var d=t0[i]-x.getBoundingClientRect().top; d=Math.max(-innerHeight*.7,Math.min(innerHeight*.7,d)); if(Math.abs(d)>1) go(x,[{transform:'translate3d(0,'+d+'px,0)'},{transform:'none'}],{duration:640,easing:SPR}); });
  if(on){ var h=fd.firstElementChild.getBoundingClientRect(); [].slice.call(fd.lastElementChild.querySelectorAll('.fit,.jr')).slice(0,8).forEach(function(c,i){ var r=c.getBoundingClientRect(), x=h.left+24-(r.left+r.width/2), z=h.top+h.height/2-(r.top+r.height/2); go(c,[{transform:'translate3d('+x+'px,'+z+'px,0) scale(.14) rotate('+rot(i)+'deg)',opacity:0},{opacity:1,offset:.14},{transform:'none',opacity:1}],{duration:720,delay:i*36,easing:SPRC,fill:'backwards'}); }); } };

// gambar kecil dulu, jadi kad tak pernah hitam; gambar penuh 2 kad teratas dimuat awal, tapi hanya untuk folder yang nampak di skrin
var giliran=[], sibuk=0;
function lagi(){ if(sibuk>1||!giliran.length) return; var im=giliran.shift(); if(!im.isConnected||im.complete&&im.naturalWidth){ lagi(); return; } sibuk++; var s=function(){ sibuk--; im.removeEventListener('load',s); im.removeEventListener('error',s); lagi(); }; im.addEventListener('load',s); im.addEventListener('error',s); im.loading='eager'; if(im._muat) im._muat(); setTimeout(lagi,30); }
var nampak=window.IntersectionObserver?new IntersectionObserver(function(E){ E.forEach(function(e){ if(e.isIntersecting){ nampak.unobserve(e.target); sedia(e.target); } }); },{rootMargin:'120px'}):null;
function sedia(d){ [].slice.call(d.querySelectorAll('.mc img[data-fid]'),0,3).forEach(function(im,i){ var id=im.dataset.fid; GBR.kecil(id).then(function(u){ if(u&&im.isConnected) GBR.latar(im,u); }); if(i<2) giliran.push(im); }); setTimeout(lagi,400); }
window.kgKecil=function(G){ giliran=[]; G.querySelectorAll('.bkgrp').forEach(function(d){ d.querySelectorAll('.mc img[data-fid]').forEach(function(im){ if(!im.dataset.bg) im.dataset.bg=im.dataset.fid; }); if(nampak) nampak.observe(d); else sedia(d);
    var isi=function(){ GBR.hias(d); }; if(d.open) isi(); d.addEventListener('toggle',function(){ if(d.open) isi(); }); }); };
})();
