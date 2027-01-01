/* Kiraan dalam Replay: beza ikut Kiraan Gold, senarai hari sama beza, dan panel chart ikut (follow).
   Guna window.BT yang didedahkan oleh bina.py. Semua data dipotong supaya tak pernah mengintai hari yang tengah di-replay. */
(function(){
'use strict';
var D=document, $=function(i){ return D.getElementById(i); }, BL=['Jan','Feb','Mac','Apr','Mei','Jun','Jul','Ogos','Sep','Okt','Nov','Dis'], HR=['Ahd','Isn','Sel','Rab','Kha','Jum','Sab'];
var HARI=86400, IKUT=3;                            // panel tunjuk hari ikut + 2 hari dagangan selepas dia
function iso(t){ return new Date(t*1000).toISOString().slice(0,10); }
function saat(d){ return Date.parse(d+'T00:00:00Z')/1000; }
function nice(d){ var p=d.split('-'); return (+p[2])+' '+BL[+p[1]-1]+' '+p[0]; }
function off(){ return BT.num('tzo')*3600; }
function sekarang(){ var b=BT.cur(); return b?b.time-off():0; }          // masa server

// ---------- indeks hari dagangan dari candle asas ----------
var hRaw=null, hari=[], pos={};
function indeks(){ var r=BT.raw; if(r===hRaw) return; hRaw=r; hari=[]; pos={}; cariSimpan=null;
  for(var i=0,l='',k;i<r.length;i++){ k=Math.floor(r[i].time/HARI); if(k!==l){ l=k; var d=iso(r[i].time); pos[d]=hari.length; hari.push({d:d,i:i,n:0}); } hari[hari.length-1].n++; } }
function lilin(d,n){ var p=pos[d]; if(p==null) return []; var z=hari[Math.min(hari.length-1,p+n-1)]; return BT.raw.slice(hari[p].i,z.i+z.n); }

// ---------- beza ----------
// Musim sejuk (Eropah dan Amerika) sejak 2026 robot kira 11:15/12:15; selain tu paling lewat 10:15. Beza Sheet disorok sampai candle tu tutup.
var FM={}; function jamUTC(tz,t){ var f=FM[tz]||(FM[tz]=new Intl.DateTimeFormat('en-GB',{timeZone:tz,hour:'2-digit',hourCycle:'h23'})); return +f.format(new Date(t*1000)); }
var KEL={}; function keluar(d){ if(KEL[d]==null){ var t=saat(d)+12*3600; KEL[d]=d>='2026'&&jamUTC('Europe/Athens',t)===14&&jamUTC('America/New_York',t)===7?735:615; } return KEL[d]; }
function sheet(){ var k=KBT.kiraan&&KBT.kiraan(); return k?k.beza():{}; }
var CD=null, CDr=null; function candle(){ if(CDr!==BT.raw){ CDr=BT.raw; CD={}; var h={}; BT.raw.forEach(function(b){ var m=b.time%HARI/60; if(m===555) h[iso(b.time)]=b.high; else if(m===615){ var d=iso(b.time); if(h[d]!=null){ var v=Math.abs(h[d]-b.high); CD[d]=Math.round((v<10?v*10:v)*100)/100; } } }); } return CD; }
function peta(d){ var S=sheet(); return S[d]!=null?{m:S,sheet:true}:{m:candle(),sheet:false}; }
var man={d:'',v:null};                              // beza yang diubah sendiri (÷10 / ×10) untuk satu hari
function dahKeluar(d,sh){ var b=BT.cur(), tf=(+$('tf').value||BT.baseTf)*60; return b.time-off()+tf>=saat(d)+(sh?keluar(d):615)*60+BT.baseTf*60; }
function bezaHari(){ var d=iso(sekarang()), P=peta(d), v=P.m[d]; if(v==null) return {d:d,state:'na'};
  if(!dahKeluar(d,P.sheet)) return {d:d,state:'wait',jam:P.sheet&&keluar(d)===735?'12:15':'10:15'};
  return {d:d,state:'ok',v:man.d===d&&man.v!=null?man.v:v,asal:v,P:P}; }

// ---------- hari yang sama beza ----------
var cariSimpan=null, susun='baru', had=40;
function cari(z){ var k=z.d+'|'+z.v+'|'+z.P.sheet; if(cariSimpan&&cariSimpan.k===k) return cariSimpan.L;
  var L=[], p0=pos[z.d]; Object.keys(z.P.m).forEach(function(d){ var s=Math.abs(z.P.m[d]-z.v), p=pos[d]; if(p==null||p+IKUT-1>=p0||s>=1-1e-9) return; L.push({d:d,bz:z.P.m[d],s:Math.round(s*100)/100}); });   // p+2 < hari replay: panel takkan sampai ke hari ni
  L.sort(function(a,b){ return a.d<b.d?1:-1; }); L.forEach(function(x){ x.ar=arah(x.d); }); cariSimpan={k:k,L:L}; return L; }
function arah(d){ var k=KBT.kiraan&&KBT.kiraan(), a=k&&k.arah(d); if(a) return a; var c=lilin(d,1), i=c.findIndex(function(b){ return b.time%HARI===54900; }); return i<0?null:c[c.length-1].close>=c[i].close?'B':'S'; }   // lepas 15:15
function bentuk(L,z){ var t=sekarang()-saat(z.d), A=lilin(z.d,1).filter(function(b){ return b.time%HARI<=t; }), a={}; A.forEach(function(b){ a[b.time%HARI]=b.close; });
  L.forEach(function(x){ var n=0,sx=0,sy=0,xx=0,yy=0,xy=0; lilin(x.d,1).forEach(function(b){ var v=a[b.time%HARI]; if(v==null) return; var w=b.close; n++; sx+=v; sy+=w; xx+=v*v; yy+=w*w; xy+=v*w; });
    var q=(n*xx-sx*sx)*(n*yy-sy*sy); x.r=n>7&&q>1e-6?(n*xy-sx*sy)/Math.sqrt(q):-1; }); }

// ---------- lembaran "Hari sama beza" ----------
var S=D.createElement('section'); S.className='sheet'; S.id='sKg'; S.innerHTML='<div class="grab"></div><div class="sh"><h2>Hari sama beza</h2><button class="x">✕</button></div><div id="kgIsi"></div>';
$('sMore').parentNode.insertBefore(S,$('sMore'));
S.querySelector('.x').onclick=BT.closeSheet;
function lukisSenarai(){ indeks(); var z=bezaHari(), o=$('kgIsi');
  if(z.state!=='ok'){ o.innerHTML='<p class="empty">'+(z.state==='wait'?'Beza '+nice(z.d)+' belum keluar. Main sampai candle '+z.jam+' (masa server) tutup.':'Tiada beza untuk '+nice(z.d)+'.')+'</p>'+(z.state==='wait'?'<button class="gold blk" data-k="tunggu">Main sampai beza keluar</button>':''); return; }
  var L=cari(z).slice(), nB=L.filter(function(x){ return x.ar==='B'; }).length, nS=L.filter(function(x){ return x.ar==='S'; }).length;
  if(susun==='bentuk'){ bentuk(L,z); L.sort(function(a,b){ return b.r-a.r; }); } else L.forEach(function(x){ x.r=null; });
  o.innerHTML='<p class="note" style="margin:0 0 8px">'+nice(z.d)+' · beza <b class="num" style="color:var(--gold)">'+z.v+'</b>'+(z.v!==z.asal?' (asal '+z.asal+')':'')+(z.P.sheet?'':' · dari candle, Sheet belum ada')+' · '+L.length+' hari sebelum ni</p>'+
    '<div class="kgsum"><div><b class="num up">'+nB+'</b>naik lepas 15:15</div><div><b class="num dn">'+nS+'</b>turun lepas 15:15</div></div>'+
    '<div class="kgbar"><button data-k="baru" class="'+(susun==='baru'?'on':'')+'">Terkini</button><button data-k="bentuk" class="'+(susun==='bentuk'?'on':'')+'">Bentuk sama</button><button data-k="bagi">÷10</button><button data-k="darab">×10</button></div>'+
    '<div class="kgl">'+L.slice(0,had).map(function(x){ return '<button data-d="'+x.d+'" class="'+(ruj&&ruj.m===x.d?'on':'')+'"><canvas width="360" height="152"></canvas><div class="i"><span>'+nice(x.d)+'</span>'+(x.ar?'<span class="'+(x.ar==='B'?'up':'dn')+'">'+(x.ar==='B'?'▲':'▼')+'</span>':'')+'</div><div class="j num"><span>'+x.bz+'</span><span>'+(x.r!=null?(x.r>0?'≈'+Math.round(x.r*100)+'%':'–'):'Δ'+x.s)+'</span></div></button>'; }).join('')+'</div>'+
    (L.length>had?'<button class="blk" data-k="lagi" style="margin-top:10px">Tunjuk lagi ('+(L.length-had)+')</button>':'')+(L.length?'<p class="note">Tekan satu untuk jadikan chart ikut. Dia duduk atas chart replay.</p>':'');
  o.querySelectorAll('[data-d]').forEach(function(b){ mini(b.firstChild,b.dataset.d); }); }
function mini(cv,d){ var c=lilin(d,2), x=cv.getContext('2d'), W=cv.width, Hh=cv.height; if(!c.length) return; var lo=1e9, hi=0, w=W/c.length; c.forEach(function(b){ lo=Math.min(lo,b.low); hi=Math.max(hi,b.high); });
  var Y=function(v){ return 6+(hi-v)/(hi-lo||1)*(Hh-12); }; c.forEach(function(b,i){ var X=i*w, u=b.close>=b.open; x.fillStyle=u?'#2fd38a':'#ff4d6d'; x.fillRect(X+w/2-.5,Y(b.high),1,Math.max(1,Y(b.low)-Y(b.high))); x.fillRect(X+.3,Math.min(Y(b.open),Y(b.close)),Math.max(1,w-.6),Math.max(1,Math.abs(Y(b.open)-Y(b.close)))); if(i&&iso(c[i-1].time)!==iso(b.time)){ x.fillStyle='rgba(255,255,255,.35)'; x.fillRect(X,0,1,Hh); } }); }
function ubah(f){ var z=bezaHari(); if(z.state==='ok'){ man={d:z.d,v:+(z.v*f).toFixed(4)}; had=40; BT.segarBeza(); lukisSenarai(); } }
$('kgIsi').addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b) return; if(b.dataset.d){ var z=bezaHari(); mahuG=false; ikutkan(b.dataset.d,z.d); BT.closeSheet(); return; }
  switch(b.dataset.k){ case 'baru': case 'bentuk': susun=b.dataset.k; lukisSenarai(); break; case 'bagi': ubah(.1); break; case 'darab': ubah(10); break; case 'lagi': had+=40; lukisSenarai(); break;
    case 'tunggu': BT.closeSheet(); BT.run(200,function(){ return bezaHari().state!=='wait'; }); setTimeout(function(){ if(bezaHari().state==='ok') bukaSenarai(); },350); break; } });
function bukaSenarai(){ BT.stop(); had=40; lukisSenarai(); if(BT.curSheet!=='sKg') BT.openSheet('sKg'); S.scrollTop=0; }

// ---------- panel ikut ----------
var R=D.createElement('div'); R.className='ruj'; R.id='ruj'; R.hidden=true;
R.innerHTML='<div class="rujh"><div class="t num" id="rujT"></div><button class="m" id="rujM"></button><button id="rujP" aria-label="Hari ikut sebelumnya">‹</button><button id="rujN" aria-label="Hari ikut seterusnya">›</button><button id="rujX" aria-label="Tutup chart ikut">✕</button></div><div class="rujc"><div id="rujC"></div><canvas id="rujG"></canvas><div id="rujI"><img alt=""><div id="rujS" hidden></div></div></div>';
var T=D.createElement('div'); T.className='rujt'; T.hidden=true; T.setAttribute('aria-label','Tarik untuk ubah saiz'); var fig=D.querySelector('.fig'); fig.parentNode.insertBefore(R,fig); fig.parentNode.insertBefore(T,fig);
var ruj=null, rc=null, rs=null, rd=[], tanda=-1;       // ruj = {m: hari ikut, h: hari replay masa dipilih, g: tunjuk gambar (bukan candle), L: galeri yang dibawa dari Kiraan}
function bina(){ if(rc) return; rc=LightweightCharts.createChart($('rujC'),{autoSize:true,layout:{background:{color:'transparent'},textColor:'rgba(214,222,255,.62)',fontSize:10},grid:{vertLines:{visible:false},horzLines:{color:'rgba(255,255,255,.04)'}},timeScale:{timeVisible:true,secondsVisible:false,borderVisible:false,rightOffset:2,minBarSpacing:.3},crosshair:{mode:0},rightPriceScale:{borderVisible:false,scaleMargins:{top:.16,bottom:.06}}});
  rs=rc.addCandlestickSeries({upColor:'#2fd38a',downColor:'#ff4d6d',borderVisible:false,wickUpColor:'#2fd38a',wickDownColor:'#ff4d6d',priceLineVisible:false,lastValueVisible:false,priceFormat:{type:'price',precision:2,minMove:.01}});
  rc.timeScale().subscribeVisibleLogicalRangeChange(minta); new ResizeObserver(minta).observe($('rujC')); }
var rq=0; function minta(){ if(!rq) rq=requestAnimationFrame(function(){ rq=0; garis(); }); }
function garis(){ var g=$('rujG'), w=g.clientWidth, h=g.clientHeight, k=devicePixelRatio||1, x=g.getContext('2d'); if(!w||!rc) return; if(g.width!==Math.round(w*k)||g.height!==Math.round(h*k)){ g.width=Math.round(w*k); g.height=Math.round(h*k); } x.setTransform(k,0,0,k,0,0); x.clearRect(0,0,w,h);
  var ts=rc.timeScale(), pw=ts.width(), ph=h-ts.height(); x.font='700 10px system-ui,sans-serif'; x.textBaseline='middle';
  for(var i=0;i<rd.length;i++) if(!i||iso(rd[i].time-off())!==iso(rd[i-1].time-off())){ var c=ts.logicalToCoordinate(i); if(c==null||c<-60||c>pw) continue; c=Math.round(c)+.5; if(i){ x.strokeStyle='rgba(159,196,255,.4)'; x.setLineDash([3,3]); x.beginPath(); x.moveTo(c,0); x.lineTo(c,ph); x.stroke(); x.setLineDash([]); }
      var t=rd[i].time-off(), s=HR[new Date(t*1000).getUTCDay()]+' '+nice(iso(t)).replace(/ \d{4}$/,''); x.fillStyle='rgba(159,196,255,.85)'; x.fillText(s,Math.max(4,c+4),8); }
  if(tanda>=0){ var m=ts.logicalToCoordinate(tanda); if(m!=null&&m>=0&&m<=pw){ m=Math.round(m)+.5; x.strokeStyle='#f5b93a'; x.lineWidth=1.5; x.beginPath(); x.moveTo(m,14); x.lineTo(m,ph); x.stroke(); x.fillStyle='#f5b93a'; x.beginPath(); x.moveTo(m-5,14); x.lineTo(m+5,14); x.lineTo(m,21); x.fill(); x.lineWidth=1; } } }
function dedah(on){ R.hidden=!on; T.hidden=!on; }
function candleIkut(m,h){ var z=saat(h); return lilin(m,IKUT).filter(function(b){ return b.time<z; }); }
function ikutkan(m,h,g,L){ indeks(); var c=candleIkut(m,h), ada=adaGambar(m,h,L); g=ada&&(!!g||!c.length); if(!c.length&&!g){ BT.toast('Candle '+nice(m)+' tiada dalam data'); return false; }
  ruj={m:m,h:h,g:g,L:L||null}; BT.ls.set('ruj',ruj); R.classList.toggle('gmb',g); $('rujM').hidden=!(ada&&c.length); $('rujM').textContent=g?'Candle':'Gambar'; dedah(true); if(g){ rd=[]; tanda=-1; tajuk(); gambar(); return true; } gambarTutup(); bina(); rd=c.map(function(b){ return off()?Object.assign({},b,{time:b.time+off()}):b; }); rs.setData(rd); tanda=-1;
  var n=lilin(m,2).length; requestAnimationFrame(function(){ rc.timeScale().setVisibleLogicalRange({from:-1,to:Math.min(rd.length,n)+1}); }); tajuk(); gerak(); return true; }
function tajuk(){ var i=ruj.L?ruj.L.findIndex(function(x){ return x.k===ruj.m; }):-1; if(ruj.g&&i>=0){ $('rujT').innerHTML='<b>'+nice(ruj.m)+'</b>'+(ruj.L.length>1?' · '+(i+1)+'/'+ruj.L.length:'')+' · '; $('rujT').append(ruj.L[i].b); return; } var z=peta(ruj.h), v=z.m[ruj.m]; $('rujT').innerHTML='Ikut <b>'+nice(ruj.m)+'</b>'+(v!=null?' · beza '+v:'')+' · untuk '+nice(ruj.h).replace(/ \d{4}$/,''); }
function tutup(){ ruj=null; gambarTutup(); BT.ls.set('ruj',null); dedah(false); }
// garis emas = jam yang sama dengan replay (hari kedua replay jatuh pada hari kedua chart ikut)
function beza2(){ if(!ruj) return -1; var a=pos[ruj.h], b=pos[iso(sekarang())]; return a==null||b==null?-1:b-a; }
function gerak(){ if(!ruj||ruj.g) return; var t=sekarang(), n=beza2(), p=pos[ruj.m], k=-1; if(n>=0&&n<IKUT&&p!=null&&hari[p+n]){ var s=saat(hari[p+n].d)+t%HARI+off(); for(var lo=0,hi=rd.length-1;lo<=hi;){ var q=lo+hi>>1; if(rd[q].time<=s){ k=q; lo=q+1; } else hi=q-1; } }
  if(k!==tanda){ tanda=k; minta(); } }
function langkah(a){ if(!ruj) return; if(ruj.L&&ruj.L.length>1){ var j=ruj.L.findIndex(function(x){ return x.k===ruj.m; })-a; while(ruj.L[j]&&intai(ruj.L[j].k,ruj.h)) j-=a; if(!ruj.L[j]) return BT.toast(a>0?'Ni gambar pertama':'Ni gambar terakhir'); ikutkan(ruj.L[j].k,ruj.h,mahuG,ruj.L); return; } var P=peta(ruj.h), v=man.d===ruj.h&&man.v!=null?man.v:P.m[ruj.h]; if(v==null) return BT.toast('Tiada senarai untuk hari ni'); var L=cari({d:ruj.h,v:v,P:P}), i=L.findIndex(function(x){ return x.d===ruj.m; }); i=i<0?0:i+a; if(!L[i]) return BT.toast(a>0?'Dah yang paling lama':'Dah yang paling baru'); ikutkan(L[i].d,ruj.h,mahuG); }
$('rujP').onclick=function(){ langkah(1); }; $('rujN').onclick=function(){ langkah(-1); }; $('rujX').onclick=tutup; $('rujM').onclick=function(){ mahuG=!ruj.g; ikutkan(ruj.m,ruj.h,mahuG,ruj.L); };
(function(){ var y0=null,h0=0; function max(){ return Math.max(120,R.offsetHeight+fig.offsetHeight-170); }
  T.addEventListener('pointerdown',function(e){ y0=e.clientY; h0=R.offsetHeight; T.setPointerCapture(e.pointerId); e.preventDefault(); });
  T.addEventListener('pointermove',function(e){ if(y0==null) return; R.style.setProperty(ruj&&ruj.g?'--rujI':'--rujH',Math.max(96,Math.min(max(),h0+e.clientY-y0))+'px'); });
  var z=function(){ if(y0==null) return; y0=null; BT.ls.set(ruj&&ruj.g?'rujI':'rujH',R.offsetHeight); }; T.addEventListener('pointerup',z); T.addEventListener('pointercancel',z);
  ['rujH','rujI'].forEach(function(n){ var v=BT.ls.get(n,0); if(v) R.style.setProperty('--'+n,Math.min(v,innerHeight*.5)+'px'); }); })();

// ---------- gambar asal MT5 sebagai rujukan ----------
// Gambar lama (sebelum Julai 2018) tiada candle dalam data, jadi gambar Drive tu sendiri yang duduk di atas.
var GI=$('rujI'), GS=$('rujS'), im=GI.firstChild, mahuG=false, gk='', Z={x:0,y:0,s:1}, F=null;
function kx(){ return KBT.kiraan&&KBT.kiraan(); }
function intai(m,h){ var a=pos[m], b=pos[h]; return a!=null&&b!=null&&Math.abs(a-b)<6; }   // satu gambar = lebih kurang 6 hari dagangan; yang dekat boleh tunjuk hari replay
function adaGambar(m,h,L){ if(L&&L.some(function(x){ return x.k===m; })) return true; var k=kx(); return !!(k&&k.idGmb(m))&&!intai(m,h); }
function nota(t,cuba){ GS.hidden=!t; GS.textContent=t||''; if(cuba){ var b=D.createElement('button'); b.textContent='Cuba lagi'; b.onclick=function(){ gk=''; gambar(true); }; GS.append(b); } }
function gambarTutup(){ gk=''; Z={x:0,y:0,s:1}; im.onload=im.onerror=null; im.removeAttribute('src'); im.style.visibility='hidden'; nota(''); }
function gambar(ulang){ var m=ruj.m, kini=function(){ return ruj&&ruj.g&&ruj.m===m&&gk===m; }; if(gk===m) return; gk=m; im.onload=im.onerror=null; im.style.visibility='hidden'; nota('Memuat gambar '+nice(m)+'…');
  var x=(ruj.L||[]).find(function(x){ return x.k===m; }), k=kx(), gagal=function(){ if(kini()) nota(navigator.onLine===false?'Tiada internet. Gambar belum dapat dimuat.':'Gambar '+nice(m)+' belum dapat dimuat.',true); };
  if(!k) return gagal(); k.gmb(m,x&&x.id,ulang).then(function(u){ if(!kini()) return; if(!u) return gagal(); im.dataset.k=m; im._tajam=0;
    im.onload=function(){ if(!kini()) return; nota(''); im.style.visibility=''; muatG(); }; im.onerror=function(){ if(!kini()) return; if(ulang) gagal(); else { gk=''; gambar(true); } }; im.src=u; }, gagal); }
function muatG(){ var W=GI.clientWidth, Hh=GI.clientHeight, a=im.naturalWidth/im.naturalHeight; if(!W||!a) return; var w=Math.min(W,Hh*a), h=w/a; F={x:(W-w)/2,y:(Hh-h)/2,w:w,h:h,W:W,H:Hh}; im.style.width=w+'px'; im.style.height=h+'px'; lukisG(); }
function lukisG(){ if(!F) return; var w=F.w*Z.s, h=F.h*Z.s, had=function(v,b,n,N){ return n<=N?(N-n)/2-b:Math.max(N-n-b,Math.min(-b,v)); }; Z.x=had(Z.x,F.x,w,F.W); Z.y=had(Z.y,F.y,h,F.H); im.style.transform='translate('+(F.x+Z.x)+'px,'+(F.y+Z.y)+'px) scale('+Z.s+')'; if(Z.s>1.6) tajam(); }
function tajam(){ var u=im.src, m=im.dataset.k; if(im._tajam||!/^https:.*&sz=w1600$/.test(u)) return; im._tajam=1; var n=new Image(); n.onload=function(){ if(n.naturalWidth>1&&ruj&&ruj.g&&gk===m&&im.src===u) im.src=n.src; }; n.src=u.replace('w1600','w2200'); }
function zumG(cx,cy,s){ if(!F) return; s=Math.max(1,Math.min(8,s)); var ix=(cx-F.x-Z.x)/Z.s, iy=(cy-F.y-Z.y)/Z.s; Z.s=s; Z.x=cx-F.x-ix*s; Z.y=cy-F.y-iy*s; lukisG(); }
new ResizeObserver(function(){ if(ruj&&ruj.g&&im.naturalWidth) muatG(); }).observe(GI);
(function(){ var P=new Map(), d0=0, tap=0, gerakDah=false; function rel(e){ var r=GI.getBoundingClientRect(); return {x:e.clientX-r.left,y:e.clientY-r.top}; } function jarak(a){ return Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)||1; }
  GI.addEventListener('pointerdown',function(e){ if(e.target.closest('button')) return; try{ GI.setPointerCapture(e.pointerId); }catch(_){} if(!P.size) gerakDah=false; P.set(e.pointerId,rel(e)); if(P.size===2) d0=jarak([...P.values()]); });
  GI.addEventListener('pointermove',function(e){ var o=P.get(e.pointerId); if(!o) return; var n=rel(e), a; if(P.size===1){ if(!gerakDah&&Math.hypot(n.x-o.x,n.y-o.y)<6) return; gerakDah=true; P.set(e.pointerId,n); Z.x+=n.x-o.x; Z.y+=n.y-o.y; lukisG(); return; }
    gerakDah=true; P.set(e.pointerId,n); a=[...P.values()]; var d=jarak(a); Z.x+=(n.x-o.x)/2; Z.y+=(n.y-o.y)/2; zumG((a[0].x+a[1].x)/2,(a[0].y+a[1].y)/2,Z.s*d/d0); d0=d; });
  function lepas(e){ if(!P.delete(e.pointerId)||P.size||gerakDah) return; var t=performance.now(), c=rel(e); if(e.type==='pointerup'&&t-tap<320){ tap=0; if(Z.s>1.02){ Z={x:0,y:0,s:1}; lukisG(); } else zumG(c.x,c.y,2.5); } else tap=t; }
  GI.addEventListener('pointerup',lepas); GI.addEventListener('pointercancel',lepas);
  GI.addEventListener('wheel',function(e){ e.preventDefault(); var c=rel(e); zumG(c.x,c.y,Z.s*(e.deltaY<0?1.15:1/1.15)); },{passive:false}); })();

// ---------- dari Kiraan ----------
var minta1=null, pm=0;
function sedia(){ return BT.raw.length&&!BT.isSample; }
function buka(o){ minta1=o; clearInterval(pm); if(sedia()) return pergi(); BT.toast('Memuat candle…'); var n=0; pm=setInterval(function(){ if(sedia()){ clearInterval(pm); pergi(); } else if(++n>300){ clearInterval(pm); BT.toast('Candle belum dapat dimuat. Semak internet, cuba lagi.'); } },200); }
function pergi(){ var o=minta1; if(!o) return; indeks(); BT.stop();
  if(pos[o.d]==null){ minta1=null; var z=hari[hari.length-1].d; BT.toast(o.d>z?'Candle '+nice(o.d)+' belum sampai. Data setakat '+nice(z):'Tiada candle untuk '+nice(o.d)); return; }
  var t=saat(o.d)+(peta(o.d).sheet?keluar(o.d):615)*60+off();
  if(BT.open.length||BT.pend.length){ BT.tanyaTarikh(t); return; }     // disambung dalam lepasPergi bila dia tekan "Close semua & pergi"
  BT.goTime(t,true); }
function lepasPergi(){ var o=minta1; if(!o||iso(sekarang())!==o.d) return; minta1=null; man={d:o.d,v:o.bz!=null&&isFinite(o.bz)?+o.bz:null}; BT.segarBeza(); if(o.match){ gambarTutup(); mahuG=!!o.gmb; ikutkan(o.match,o.d,mahuG,o.gmb); } else if(ruj&&ruj.h!==o.d) tutup(); }

$('tabs').insertAdjacentHTML('afterbegin','<button id="keKiraan" aria-label="Balik ke Kiraan"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M14.8 9.2A3.4 3.4 0 1 0 15.4 13H12.5"/></svg>Kiraan</button>');
$('keKiraan').onclick=function(){ BT.closeSheet(); KBT.tunjuk('kiraan'); };
$('bezaChip').onclick=function(){ bukaSenarai(); };

window.BTX={
  beza:function(){ indeks(); var z=bezaHari(); return z.state==='ok'?{state:'ok',kg:1,raw:z.v,val:z.v}:z; },
  detik:function(){ indeks(); $('bezaChip').classList.toggle('ada',bezaHari().state==='ok'); gerak(); },
  ikut:function(){ var n=beza2(); return n>=0&&n<IKUT?ruj.m:null; },
  lepasPergi:lepasPergi, buka:buka,
  mula:function(){ var r=BT.ls.get('ruj',null); if(r&&!ruj&&sedia()){ indeks(); var a=pos[r.h], b=pos[iso(sekarang())]; if(a!=null&&b>=a&&b-a<(r.g?6:IKUT)){ mahuG=!!r.g; ikutkan(r.m,r.h,r.g,r.L); } } },
  back:function(){ if(BT.curSheet){ BT.closeSheet(); return true; } if(BT.selMode){ BT.exitSel(); return true; } return false; },
  sembunyi:function(){ BT.stop(); }, segar:function(){ cariSimpan=null; BT.segarBeza(); }
};
var siap=setInterval(function(){ if(sedia()){ clearInterval(siap); BTX.mula(); BTX.detik(); } },300);
})();
