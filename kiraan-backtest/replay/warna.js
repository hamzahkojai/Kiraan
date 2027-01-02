/* Warna chart pilihan sendiri (background, candle naik, candle turun), macam Properties dalam MT4/MT5.
   Dimuat dalam dua-dua bahagian: Replay ada lembaran pemilih, Kiraan cuma ikut warna yang sama.
   Simpanan dikongsi melalui localStorage cangkerang (kunci kbt_warna). null = warna asal. */
(function(){
'use strict';
var D=document, KUNCI='kbt_warna', S=window.parent.localStorage, W={bg:null,naik:null,turun:null};
function hex(v){ return /^#[0-9a-f]{6}$/i.test(v)?v.toLowerCase():null; }
function baca(){ var j={}; try{ j=JSON.parse(S.getItem(KUNCI))||{}; }catch(e){} W={bg:hex(j.bg),naik:hex(j.naik),turun:hex(j.turun)}; }
function simpan(){ try{ S.setItem(KUNCI,JSON.stringify(W)); }catch(e){} }
baca();
function rgb(h){ return [1,3,5].map(function(i){ return parseInt(h.substr(i,2),16); }); }
function kilau(h){ var a=rgb(h).map(function(v){ v/=255; return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4); }); return .2126*a[0]+.7152*a[1]+.0722*a[2]; }
function beza(a,b){ a=rgb(a); b=rgb(b); return Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]); }
function lut(h,o){ return 'rgba('+rgb(h).join(',')+','+o+')'; }
var K=window.KBW={
  bg:function(){ return W.bg||'#000000'; },
  cerah:function(){ return kilau(K.bg())>.18; },
  teks:function(){ return K.cerah()?'#333a46':'#a0a6b4'; },
  grid:function(){ return K.cerah()?'rgba(0,0,0,.09)':'rgba(255,255,255,.07)'; },
  // candle yang warnanya hampir sama dengan background dapat garisan tepi, supaya tak pernah hilang
  lilin:function(u,d,o){ u=W.naik||u; d=W.turun||d; var t=K.cerah()?'#20242c':'#c9ced8', a=beza(u,K.bg())<70?t:u, b=beza(d,K.bg())<70?t:d, f=function(c){ return o?lut(c,o):c; };
    return {upColor:f(u),downColor:f(d),wickUpColor:f(a),wickDownColor:f(b),borderVisible:a!==u||b!==d,borderUpColor:f(a),borderDownColor:f(b)}; },
  rupa:function(){ return {layout:{textColor:K.teks()},grid:{horzLines:{color:K.grid()}}}; },
  pakai:function(){}
};
if(!window.BT){   // bahagian Kiraan
  addEventListener('storage',function(e){ if(e.key===KUNCI){ baca(); if(window.KGC) KGC.gaya(); } }); return; }

// ---------- Replay ----------
var $=function(i){ return D.getElementById(i); }, B=D.body, kedua=null;
function asal(){ return {bg:'#000000',naik:TEMA[0],turun:TEMA[1]}; }
function nilai(k){ return W[k]||asal()[k]; }
K.kedua=function(c,s){ kedua=[c,s]; K.pakai(); };   // panel chart ikut
K.pakai=function(){ var b=K.bg(), L=kilau(b)<.03?b:'#000000', o=K.lilin(TEMA[0],TEMA[1]), m=D.querySelector('meta[name=theme-color]');
  B.style.setProperty('--carta',b); B.style.setProperty('--latar',L); B.classList.toggle('cerah',K.cerah());   // background gelap: seluruh skrin ikut; cerah: chart sahaja, butang kekal boleh dibaca
  if(m) m.content=L; try{ if(D.defaultView.frameElement.classList.contains('on')) window.parent.document.querySelector('meta[name=theme-color]').content=L; }catch(e){}
  BT.chart.applyOptions(K.rupa()); BT.series.applyOptions(o); if(BT.ghost) BT.ghost.applyOptions(K.lilin(TEMA[0],TEMA[1],.38));
  if(kedua){ kedua[0].applyOptions(K.rupa()); kedua[1].applyOptions(o); kedua[0].timeScale().applyOptions({}); }
  BT.reqSep(); if(window.BTX&&BTX.lukis) BTX.lukis(); titik(); };

// ---------- lembaran pemilih ----------
var NAMA={bg:'Background',naik:'Candle naik',turun:'Candle turun'}, kini='bg', H=0, Sa=0, V=0;
var PAL={bg:['#000000','#0b0e11','#131722','#1c1c1e','#2b2b2b','#0a1a3a','#08251c','#2a0f14','#f5ecd7','#d9dde3','#ffffff'],
  lilin:['#2fd38a','#00ff00','#26a69a','#089981','#3aa0ff','#2962ff','#ffffff','#9aa0ab','#000000','#ffcf4d','#ff8c3c','#ff4d6d','#ef5350','#ff0000','#c44dff']};
var SET=[['Hitam',null,null,null],['Lime putih','#000000','#00ff00','#ffffff'],['Biru merah','#000000','#3aa0ff','#ff4d4d'],['Kelabu','#131722','#26a69a','#ef5350'],['Putih','#ffffff','#26a69a','#ef5350'],['Hitam putih','#ffffff','#ffffff','#000000']];
var L=D.createElement('section'); L.className='sheet'; L.id='sWarna';
L.innerHTML='<div class="grab"></div><div class="sh"><h2>Warna chart</h2><button class="x" data-x aria-label="Tutup">✕</button></div>'+
 '<div class="wset">'+SET.map(function(s,i){ return '<button data-i="'+i+'"><svg viewBox="0 0 44 28" aria-hidden="true"></svg><span>'+s[0]+'</span></button>'; }).join('')+'</div>'+
 '<div class="wtab">'+Object.keys(NAMA).map(function(k){ return '<button data-k="'+k+'"><i></i>'+NAMA[k]+'</button>'; }).join('')+'</div>'+
 '<div class="wpal"></div><div class="wsv" role="slider" tabindex="0" aria-label="Terang dan pekat"><i></i></div><div class="wh" role="slider" tabindex="0" aria-label="Warna"><i></i></div>'+
 '<div class="wkod"><label>Kod warna<input id="wKod" maxlength="7" autocapitalize="off" autocomplete="off" spellcheck="false"></label><button id="wAsal">Balik asal</button></div>';
$('sMore').after(L); var q=function(s){ return L.querySelector(s); };
L.querySelector('[data-x]').onclick=function(){ BT.closeSheet(); };
[].forEach.call(L.querySelectorAll('.wset button'),function(b,i){ var s=SET[i], a=asal(), g=s[1]||a.bg, u=s[2]||a.naik, d=s[3]||a.turun, t=kilau(g)>.18?'#20242c':'#c9ced8', e=function(c){ return beza(c,g)<70?t:c; };
  b.firstChild.innerHTML='<rect width="44" height="28" rx="6" fill="'+g+'"/><path d="M15 4v20" stroke="'+e(u)+'"/><rect x="11.5" y="8" width="7" height="12" fill="'+u+'" stroke="'+e(u)+'"/><path d="M29 4v20" stroke="'+e(d)+'"/><rect x="25.5" y="9" width="7" height="11" fill="'+d+'" stroke="'+e(d)+'"/>'; });
function hsv(h){ var a=rgb(h).map(function(v){ return v/255; }), x=Math.max.apply(0,a), n=Math.min.apply(0,a), c=x-n; V=x; Sa=x?c/x:0; if(c) H=60*(x===a[0]?((a[1]-a[2])/c+6)%6:x===a[1]?(a[2]-a[0])/c+2:(a[0]-a[1])/c+4); }   // kelabu: rona lama kekal
function keHex(){ return '#'+[5,3,1].map(function(n){ var k=(n+H/60)%6; return ('0'+Math.round(255*(V-V*Sa*Math.max(0,Math.min(k,4-k,1)))).toString(16)).slice(-2); }).join(''); }
function lukis(){ var v=nilai(kini); [].forEach.call(L.querySelectorAll('.wtab button'),function(b){ b.classList.toggle('on',b.dataset.k===kini); b.setAttribute('aria-pressed',b.dataset.k===kini); b.firstChild.style.background=nilai(b.dataset.k); });
  q('.wpal').innerHTML=PAL[kini==='bg'?'bg':'lilin'].map(function(c){ return '<button data-c="'+c+'" style="--c:'+c+'" aria-label="Warna '+c+'"'+(c===v?' class="on"':'')+'></button>'; }).join('');
  [].forEach.call(L.querySelectorAll('.wset button'),function(b,i){ var a=asal(), s=SET[i]; b.classList.toggle('on',nilai('bg')===(s[1]||a.bg)&&nilai('naik')===(s[2]||a.naik)&&nilai('turun')===(s[3]||a.turun)); });
  var sv=q('.wsv'); sv.style.setProperty('--h',H); sv.firstChild.style.left=Sa*100+'%'; sv.firstChild.style.top=(1-V)*100+'%'; sv.firstChild.style.background=v; q('.wh').firstChild.style.left=H/3.6+'%'; if(D.activeElement!==$('wKod')) $('wKod').value=v; }
function titik(){ [].forEach.call(D.querySelectorAll('#wBuka i'),function(i){ i.style.background=nilai(i.dataset.k); }); }
var rq=0; function tukar(v){ W[kini]=v; lukis(); if(!rq) rq=requestAnimationFrame(function(){ rq=0; K.pakai(); simpan(); }); }
function pilih(k){ kini=k; hsv(nilai(k)); lukis(); }
q('.wtab').onclick=function(e){ var b=e.target.closest('button'); if(b) pilih(b.dataset.k); };
q('.wpal').onclick=function(e){ var b=e.target.closest('button'); if(b){ hsv(b.dataset.c); tukar(b.dataset.c); } };
q('.wset').onclick=function(e){ var b=e.target.closest('button'); if(!b) return; var s=SET[b.dataset.i]; W={bg:s[1],naik:s[2],turun:s[3]}; pilih(kini); K.pakai(); simpan(); };
$('wAsal').onclick=function(){ W={bg:null,naik:null,turun:null}; pilih(kini); K.pakai(); simpan(); };
$('wKod').oninput=function(){ var v=this.value.trim(); v=hex(v[0]==='#'?v:'#'+v); if(v){ hsv(v); tukar(v); } }; $('wKod').onblur=lukis;
function seret(el,fn){ var on=false, f=function(e){ var r=el.getBoundingClientRect(), h=function(v){ return Math.max(0,Math.min(1,v)); }; fn(h((e.clientX-r.left)/r.width),h((e.clientY-r.top)/r.height)); tukar(keHex()); };
  el.addEventListener('pointerdown',function(e){ on=true; try{ el.setPointerCapture(e.pointerId); }catch(_){} f(e); }); el.addEventListener('pointermove',function(e){ if(on) f(e); }); ['pointerup','pointercancel'].forEach(function(n){ el.addEventListener(n,function(){ on=false; }); }); }
seret(q('.wsv'),function(x,y){ Sa=x; V=1-y; }); seret(q('.wh'),function(x){ H=Math.min(359.9,x*360); if(Sa<.05||V<.05){ Sa=1; V=kini==='bg'?.25:1; } });   // dari hitam/putih/kelabu, gerak rona mesti nampak kesan
function kunci(el,fn){ el.addEventListener('keydown',function(e){ var d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key]; if(!d) return; e.preventDefault(); fn(d[0],d[1]); tukar(keHex()); }); }
var had=function(v){ return Math.max(0,Math.min(1,v)); }; kunci(q('.wsv'),function(x,y){ Sa=had(Sa+x*.04); V=had(V+y*.04); }); kunci(q('.wh'),function(x,y){ H=(H+(x+y)*6+360)%360; });

// butang buka: paling atas dalam tab Lagi
var b=D.createElement('button'); b.className='blk'; b.id='wBuka'; b.innerHTML='<span>Warna background dan candle</span><i data-k="bg"></i><i data-k="naik"></i><i data-k="turun"></i>'; b.onclick=function(){ pilih('bg'); BT.openSheet('sWarna'); L.scrollTop=0; };
$('sMore').querySelector('.sh').after(b);
K.pakai();
})();
