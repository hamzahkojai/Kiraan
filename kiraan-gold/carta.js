/* ===== CARTA: chart live dari MT5 sendiri, dengan pemisah hari =====
   Laptop (upload_drive.py) tulis candle M15 ke satu fail dalam folder Drive M15 setiap minit; app baca fail tu.
   Masa candle = masa server MT5, jadi pemisah hari jatuh betul-betul macam dalam gambar MT5 di bawah.
   Chart: TradingView Lightweight Charts (Apache 2.0, lihat lwc-LICENSE.txt). Kalau laptop tak hantar, panel balik ke TradingView. */
(function(){
'use strict';
var D=document, $id=function(i){return D.getElementById(i);}, FAIL='KIRAAN_LIVE_M15.json', HR=['Ahd','Isn','Sel','Rab','Kha','Jum','Sab'], BL=['Jan','Feb','Mac','Apr','Mei','Jun','Jul','Ogos','Sep','Okt','Nov','Dis'];
var data=null, lamaC=null, hari=[], chart=null, siri=null, el=null, jam=0, ambil=null, sejak=0, cariPada=0, lama='', dahJulat=false, vsOn=false, W92=92;
function ls(k,v){ try{ if(v===undefined) return localStorage.getItem(k); v===null?localStorage.removeItem(k):localStorage.setItem(k,v); }catch(e){ return null; } }
function nilai(i){ var e=$id(i); return e?e.value.trim():''; }
// ---------- masa server ----------
function server(){ var p={}; new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Athens',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).forEach(function(x){ p[x.type]=+x.value; }); return Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute)/1000; }
function cuti(d){ return !!(window.KGW&&KGW.tutup(d)); }   // hujung minggu, Krismas, Tahun Baru, Good Friday (waktu.js)
// hari market tutup awal (lebih kurang 20:00 server): malam Krismas, malam Tahun Baru dan cuti Amerika
function awal(d){ var x=new Date(d+'T00:00Z'), b=x.getUTCMonth()+1, h=x.getUTCDate(), w=x.getUTCDay(), n=Math.ceil(h/7), m=d.slice(5);
  if(['12-24','12-31','06-19','07-03','07-04'].indexOf(m)>=0) return true;
  return w===1&&(((b===1||b===2)&&n===3)||(b===5&&h>24)||(b===9&&n===1))||b===11&&((w===4&&n===4)||(w===5&&h>22&&h<30)); }
function buka(s){ var x=new Date(s*1000), h=x.getUTCHours()*60+x.getUTCMinutes(), w=x.getUTCDay(), d=x.toISOString().slice(0,10); return w>0&&w<6&&h>=80&&h<(awal(d)?1200:1435)&&!cuti(d); }
function segar(){ if(!data) return false; var s=server(); return !buka(s)||s-data.c[data.c.length-1][0]<2400; }   // masa market buka: candle terakhir mesti < 40 minit
function sedia(){ return !!(data&&segar()&&window.LightweightCharts); }
// ---------- data ----------
async function json(u){ var r=await fetch(u,{cache:'no-store'}); if(!r.ok){ var e=new Error('HTTP '+r.status); e.kod=r.status; throw e; } return r.json(); }
async function cari(){ var id=ls('kg_live_id'); if(id) return id; if(Date.now()-cariPada<120000) return null; cariPada=Date.now();
  var j=await json('https://www.googleapis.com/drive/v3/files?q='+encodeURIComponent("'"+nilai('fid')+"' in parents and name='"+FAIL+"' and trashed=false")+'&fields=files(id)&key='+nilai('akey')); id=j.files&&j.files[0]&&j.files[0].id; if(id) ls('kg_live_id',id); return id||null; }
function sah(j){ return j&&Array.isArray(j.c)&&j.c.length>10&&j.c.every(function(c,i){ return c.length===5&&isFinite(c[4])&&(!i||c[0]>j.c[i-1][0]); }); }
function muat(paksa){ if(paksa) cariPada=0; if(ambil) return ambil; if(!nilai('fid')||!nilai('akey')||(!paksa&&D.hidden)) return Promise.resolve(); var dulu=sedia();
  return ambil=(async function(){ try{ var id=await cari(); if(id){ var j=await json('https://www.googleapis.com/drive/v3/files/'+id+'?alt=media&key='+nilai('akey')); if(sah(j)){ data=j; await skrip(); lukis(); } } }
    catch(e){ if(e.kod===404) ls('kg_live_id',null); }
    finally{ ambil=null; } if(dulu!==sedia()||paksa) beritahu(); else info(); })(); }
function beritahu(){ window.kgPinSemula&&kgPinSemula(); if(!sedia()&&data&&ls('kg_pinsrc')!=='tv'){ var i=$id('kgPinInfo'); if(i) i.textContent='TV (MT5 terhenti)'; } else info(); }
function info(){ var i=$id('kgPinInfo'); if(!i||!aktif()) return; var d=new Date(data.t*1000), t=('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2); i.textContent='MT5 '+t; }
function aktif(){ return sedia()&&el&&el.style.display!=='none'; }
var sk=null; function skrip(){ if(window.LightweightCharts) return Promise.resolve(); return sk||(sk=new Promise(function(z,x){ var s=D.createElement('script'); s.src='./lwc.js'; s.onload=z; s.onerror=function(){ sk=null; x(new Error('lwc')); }; D.head.appendChild(s); })); }
function mula(){ el=$id('kgPinKg'); if(!jam) jam=setInterval(function(){ if(!D.hidden) muat(); },30000); if(Date.now()-sejak>4000){ sejak=Date.now(); muat(); } }
D.addEventListener('visibilitychange',function(){ if(!D.hidden&&jam) muat(); });
// ---------- hari ----------
function kiraHari(){ var L=[], k='', n=[]; data.c.forEach(function(c,i){ var d=new Date(c[0]*1000).toISOString().slice(0,10); if(d!==k){ if(L.length) n.push(i-L[L.length-1].i); k=d; L.push({i:i,d:d}); } });
  if(L.length>1&&n[0]<n[1]*.7) L.shift();   // hari pertama terpotong: garisan dia bukan permulaan hari
  n=n.slice(1).sort(function(a,b){return a-b;}); W92=n.length?n[n.length>>1]:92; var a=L[L.length-1]; L[L.length-1].kini=1;
  for(var j=1,x=new Date(a.d+'T00:00Z');j<=3;j++){ do{ x.setUTCDate(x.getUTCDate()+1); }while(x.getUTCDay()%6===0||cuti(x.toISOString().slice(0,10))); L.push({i:a.i+j*W92,d:x.toISOString().slice(0,10),depan:1}); }
  L.forEach(function(h){ var y=new Date(h.d+'T00:00Z'); h.p=y.getUTCDate()+' '+BL[y.getUTCMonth()]; h.n=HR[y.getUTCDay()]+' '+h.p; h.s=String(y.getUTCDate()); }); hari=L; }
// ---------- lukisan: jalur hari, garisan pemisah, nama hari di atas, tarikh emas di paksi ----------
var GOLD='#ffcf4d', FT="Inter,'Segoe UI',system-ui,sans-serif";
function X(i){ var t=chart.timeScale(), a=t.logicalToCoordinate(i), b=t.logicalToCoordinate(i-1); return a===null||b===null?null:(a+b)/2; }   // tepi kiri candle pertama hari tu
function tanda(){ var akhir=-99, W=chart.timeScale().width(); return hari.map(function(h){ var x=X(h.i), ok=x!==null&&x>=-2&&x<=W+2&&x-akhir>50; if(ok) akhir=x; return {h:h,x:x,ok:ok}; }); }   // tag tarikh yang nampak
function Pemisah(){ var self=this; this.axis=[];
  this.view={zOrder:function(){return 'bottom';},renderer:function(){return {draw:function(t){ t.useMediaCoordinateSpace(function(s){ var c=s.context, W=s.mediaSize.width, H=s.mediaSize.height; hari.forEach(function(h,k){ var a=X(h.i), b=hari[k+1]?X(hari[k+1].i):W+999; if(a===null||b<0||a>W) return;
      if(h.kini||k%2){ c.fillStyle=h.kini?'rgba(255,207,77,.055)':'rgba(255,255,255,.028)'; c.fillRect(Math.max(0,a),0,Math.min(W,b)-Math.max(0,a),H); }
      if(a>=0){ c.strokeStyle=h.depan?'rgba(201,210,223,.28)':'rgba(232,238,247,.8)'; c.lineWidth=1; c.setLineDash([3,3]); c.beginPath(); c.moveTo(Math.round(a)+.5,0); c.lineTo(Math.round(a)+.5,H); c.stroke(); c.setLineDash([]); } }); }); }};}};
  this.jam={zOrder:function(){return 'bottom';},renderer:function(){return {draw:function(t){ t.useMediaCoordinateSpace(function(s){ if(!data) return; var c=s.context, ts=chart.timeScale(), W=s.mediaSize.width, r=ts.getVisibleLogicalRange(), bs=ts.options().barSpacing, L=tanda(), a, b;
      var q=[1,2,4,8,12,16,24,32,48].find(function(n){ return n*bs>=60; }); if(!r||!q) return; c.font='500 11px '+FT; c.textAlign='center'; c.textBaseline='middle'; c.fillStyle='#8291a8';
      for(a=Math.max(0,Math.ceil(r.from)),b=Math.min(data.c.length-1,Math.floor(r.to));a<=b;a++){ var m=data.c[a][0]; if(m%(q*900)) continue; var x=ts.logicalToCoordinate(a); if(x===null||x<16||x>W-16||L.some(function(h){ return h.ok&&Math.abs(Math.max(28,Math.min(W-28,h.x))-x)<50; })) continue; c.fillText(new Date(m*1000).toISOString().slice(11,16),x,s.mediaSize.height/2); } }); }};}};
  this.nama={zOrder:function(){return 'top';},renderer:function(){return {draw:function(t){ t.useMediaCoordinateSpace(function(s){ var c=s.context, W=s.mediaSize.width; c.textBaseline='middle'; hari.forEach(function(h,k){ var a=X(h.i), b=hari[k+1]?X(hari[k+1].i):W; if(a===null||b<8||a>W-8) return;
      c.font='700 12px '+FT; var x=Math.max(a,0)+6, room=Math.min(b,W)-x-4, tx=[h.n,h.p,h.s].find(function(q){ return c.measureText(q).width<=room; }); if(!tx) return; var w=c.measureText(tx).width; c.fillStyle='rgba(5,7,13,.72)'; c.fillRect(x-4,4,w+8,18); c.fillStyle=h.depan?'rgba(201,210,223,.6)':h.kini?GOLD:'#eef2f8'; c.fillText(tx,x,13.5); }); }); }};}};
}
Pemisah.prototype={paneViews:function(){ return [this.view,this.nama]; },updateAllViews:function(){},
  timeAxisPaneViews:function(){ return [this.jam]; },
  timeAxisViews:function(){ return tanda().map(function(q){ var h=q.h, x=q.x, ok=q.ok;
    return {coordinate:function(){return x||0;},text:function(){return h.p;},textColor:function(){return h.kini?'#1a1303':h.depan?'#93a0b5':GOLD;},backColor:function(){return h.kini?GOLD:h.depan?'#141a24':'#2b230c';},visible:function(){return ok;},tickVisible:function(){return true;}}; }); }};
// ---------- chart ----------
function warna(){ var bm=ls('kg_pincol')==='bm', u=bm?'#3aa0ff':'#26c281', d=bm?'#ff5c6c':'#ff5964'; return {upColor:u,downColor:d,wickUpColor:u,wickDownColor:d,borderVisible:false}; }
function pilihan(o){ return Object.assign({layout:{background:{type:'solid',color:'#05070d'},textColor:'#8291a8',fontSize:11,fontFamily:FT,attributionLogo:true},
    grid:{vertLines:{visible:false},horzLines:{color:'rgba(138,153,179,.13)'}},rightPriceScale:{borderVisible:false,scaleMargins:{top:.13,bottom:.05}},crosshair:{mode:0},
    timeScale:{borderVisible:false,timeVisible:true,secondsVisible:false,rightOffset:6,minBarSpacing:.4,tickMarkFormatter:function(){ return ''; }},
    localization:{timeFormatter:function(t){ var x=new Date(t*1000); return HR[x.getUTCDay()]+' '+x.getUTCDate()+' '+BL[x.getUTCMonth()]+' '+x.toISOString().slice(11,16); }},handleScroll:{vertTouchDrag:vsOn}},o); }
function tambah(){ siri=chart.addSeries(LightweightCharts.CandlestickSeries,Object.assign({priceLineWidth:1,priceLineStyle:1},warna())); siri.attachPrimitive(new Pemisah()); }
function bina(){ el=$id('kgPinKg'); el.innerHTML=''; chart=LightweightCharts.createChart(el,pilihan({autoSize:true})); tambah(); lama=''; dahJulat=false; }
// gambar chart sekarang, saiz tetap 16:9 macam gambar MT5, hari yang sama dengan yang tengah nampak
function foto(W,H){ if(!sedia()||!hari.length) return null; var c0=chart, s0=siri, r=c0&&c0.timeScale().width()>50?c0.timeScale().getVisibleLogicalRange():null, d=D.createElement('div'), k=hari.findIndex(function(h){return h.kini;}), a=hari[Math.max(0,k-1)].i;
  d.style.cssText='position:fixed;left:-9999px;top:0;width:'+W+'px;height:'+H+'px'; D.body.appendChild(d);
  try{ chart=LightweightCharts.createChart(d,pilihan({width:W,height:H})); tambah(); siri.setData(data.c.map(function(q){ return {time:q[0],open:q[1],high:q[2],low:q[3],close:q[4]}; })); chart.timeScale().setVisibleLogicalRange(r||{from:a-1.5,to:a+2*W92}); return chart.takeScreenshot(true,false); }
  catch(e){ console.warn('foto',e); return null; }
  finally{ try{ chart!==c0&&chart.remove(); }catch(_){} chart=c0; siri=s0; d.remove(); } }
function lukis(){ if(!data||!window.LightweightCharts) return; if(!chart) bina(); var c=data.c, k=c.length+'|'+c[0][0]; kiraHari();
  var f=function(q){ return {time:q[0],open:q[1],high:q[2],low:q[3],close:q[4]}; };
  if(k===lama) siri.update(f(c[c.length-1]));   // candle hidup sahaja: zoom kau tak terusik
  else { var r=dahJulat&&lamaC?chart.timeScale().getVisibleLogicalRange():null, geser=0;
    if(r){ var o=lamaC, akhir=o[o.length-1][0], buang=o.findIndex(function(q){ return q[0]>=c[0][0]; }), baru=c.filter(function(q){ return q[0]>akhir; }).length; if(buang<0) r=null; else geser=(r.to>=o.length-1?baru:0)-buang; }   // tengok hujung chart = ikut candle baru; tengok hari lama = kekal di situ
    siri.setData(c.map(f)); if(r) chart.timeScale().setVisibleLogicalRange({from:r.from+geser,to:r.to+geser}); }
  lamaC=c; lama=k; if(!dahJulat) julat(); }
function julat(n0){ if(!chart||!hari.length||!el||!el.clientWidth) return; if(chart.timeScale().width()<50){ if((n0||0)<60) requestAnimationFrame(function(){ julat((n0||0)+1); }); return; }   // tunggu chart dapat saiz sebenar
  var n=+(ls('kg_pinrng')||'2D').charAt(0)||2, k=hari.findIndex(function(h){return h.kini;}), a=hari[Math.max(0,k-n+1)].i, z=data.c.length; dahJulat=true; chart.timeScale().setVisibleLogicalRange({from:a-1.5,to:Math.max(z+(z-a)*.12,a+n*W92)}); }
window.KGC={mula:mula,muat:muat,sedia:sedia,aktif:aktif,info:info,
  papar:function(){ if(!data||!window.LightweightCharts) return; lukis(); if(!dahJulat) julat(); info(); },
  gaya:function(){ if(siri) siri.applyOptions(warna()); },julat:function(){ dahJulat=false; julat(); },
  vs:function(v){ vsOn=v; if(!chart) return; var t=chart.timeScale(), w=t.width(), r=t.getVisibleLogicalRange(); chart.applyOptions({handleScroll:{vertTouchDrag:v}}); if(r) setTimeout(function(){ if(Math.abs(t.width()-w)>40) t.setVisibleLogicalRange(r); },90); },   // lebar panel berubah: hari yang sama kekal nampak
  foto:foto,
  gambar:function(){ return aktif()?chart.takeScreenshot(true,false):null; },
  _uji:function(){ return {hari:hari.map(function(h){return [h.d,h.i,h.kini?1:h.depan?2:0,chart&&Math.round(X(h.i))];}),n:data&&data.c.length,r:chart&&chart.timeScale().getVisibleLogicalRange(),segar:segar()}; }};
})();
