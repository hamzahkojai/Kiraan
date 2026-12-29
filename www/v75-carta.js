/* ===== KIRAAN VOL 75 · CHART LIVE + PEMISAH HARI =====
   Dua sumber, satu chart:
   dv = Volatility 75 live terus dari saluran harga awam Deriv (tiada login, tiada laptop)
   tx = harga broker sendiri (MT5 laptop lalu v75-live.js; kalau laptop tutup, data terakhir dalam app)
   Masa candle = masa server MT5 (GMT+2), jadi pemisah hari jatuh pada 00:00 server.
   Chart: TradingView Lightweight Charts (Apache 2.0, lihat lwc-LICENSE.txt). Gaya pemisah sama dengan KIRAAN GOLD. */
(function(){
'use strict';
var D=document, V=window.V75, $id=function(i){return D.getElementById(i);}, HR=['Ahd','Isn','Sel','Rab','Kha','Jum','Sab'], BL=['Jan','Feb','Mac','Apr','Mei','Jun','Jul','Ogo','Sep','Okt','Nov','Dis'];
function ls(k,v){ try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k,v); }catch(e){ return null; } }
var UR=['wss://api.derivws.com/trading/v1/options/ws/public','wss://ws.derivws.com/websockets/v3?app_id=1089']; if(ls('v75_deriv')) UR=ls('v75_deriv').split(',');
var BLOK=!!(window.claude&&window.claude.use), SIMPAN=1000, SERVER=7200;
var sumber='', data=null, DV=null, hari=[], chart=null, siri=null, el=null, lama='', lamaC=null, dahJulat=false, vsOn=false, raf=0;

/* ---------- Deriv ---------- */
var ws=null, gil=0, cubaan=0, tunggu=1500, tmr=null, ping=null, akhir=0, hid=false;
function beritahu(){ window.kgPinSemula&&kgPinSemula(); }
function status(){ if(sumber==='dv') return hid?{t:'nyala',m:'Live'}:{t:'cuba',m:DV?'Sambung semula…':'Menyambung…'}; return null; }
function gagal(){ return !DV&&cubaan>=UR.length*2; }   // dua pusingan tak dapat: panel guna TradingView
function set(h){ if(hid===h) return; hid=h; window.kgPinInfo2&&kgPinInfo2(); }
function minta(w,o){ w.send(JSON.stringify(Object.assign({ticks_history:'R_75',adjust_start_time:1,end:'latest',style:'candles',granularity:900},o))); }
function sambung(){ clearTimeout(tmr); if(BLOK||ws||sumber!=='dv'||D.hidden) return; var w; try{ w=ws=new WebSocket(UR[gil%UR.length]); }catch(e){ ws=null; lagi(); return; }
  akhir=Date.now(); w.onopen=function(){ minta(w,{count:720,subscribe:1,req_id:1}); };
  w.onmessage=function(e){ var j; try{ j=JSON.parse(e.data); }catch(_){ return; } if(ws!==w) return;
    if(j.error){ console.info('Deriv: '+(j.error.message||j.error.code)); if(!w._ada) putus(); return; }
    if(j.candles){ masuk(j.candles.map(function(c){ return [Math.floor(+c.epoch/900)*900+SERVER,+c.open,+c.high,+c.low,+c.close]; })); if(DV.length<300&&!w._l){ w._l=1; minta(w,{start:Math.floor(Date.now()/1000)-8*86400,count:900,req_id:2}); } }
    else if(j.ohlc){ var o=j.ohlc, t=Math.floor(+(o.open_time||o.epoch)/900)*900+SERVER, z=DV&&DV[DV.length-1]; if(z&&t-z[0]>900) minta(w,{count:200,req_id:3}); masuk([[t,+o.open,+o.high,+o.low,+o.close]]); }
    else return;
    if(!DV) return; akhir=Date.now(); var baru=!w._ada||gagalDulu; w._ada=true; gagalDulu=false; cubaan=0; tunggu=1500; set(true); if(baru) beritahu(); else segar(); };
  w.onclose=w.onerror=function(){ if(ws===w) putus(); };
  clearInterval(ping); ping=setInterval(function(){ if(ws!==w) return; if(Date.now()-akhir>(w._ada?25000:12000)){ putus(); return; } if(w._ada&&w.readyState===1&&!(++w._p%10||(w._p=0))) w.send('{"ping":1}'); },3000); w._p=0; }
var gagalDulu=false;
function putus(){ var w=ws; ws=null; clearInterval(ping); if(w){ w.onclose=w.onerror=w.onmessage=w.onopen=null; try{ w.close(); }catch(e){} if(!w._ada){ gil++; cubaan++; } } set(false); if(gagal()&&!gagalDulu){ gagalDulu=true; beritahu(); } lagi(); }
function lagi(){ clearTimeout(tmr); if(sumber!=='dv'||D.hidden) return; tmr=setTimeout(sambung,tunggu); tunggu=Math.min(20000,tunggu*1.6); }
function masuk(L){ L=L.filter(function(c){ return c.every(isFinite); }); if(!L.length) return; if(!DV){ DV=L.sort(function(a,b){return a[0]-b[0];}); }
  var z=DV[DV.length-1]; if(L.length===1&&L[0][0]>=z[0]){ if(L[0][0]===z[0]) DV[DV.length-1]=L[0]; else DV=DV.concat([L[0]]); }
  else { var M=new Map(DV.map(function(c){return [c[0],c];})); L.forEach(function(c){ M.set(c[0],c); }); DV=Array.from(M.values()).sort(function(a,b){return a[0]-b[0];}); } if(DV.length>SIMPAN) DV=DV.slice(-SIMPAN); }
D.addEventListener('visibilitychange',function(){ if(D.hidden) setTimeout(function(){ if(D.hidden&&ws) putus(); },45000); else if(sumber==='dv'&&!ws){ tunggu=1500; sambung(); } });
addEventListener('online',function(){ if(!ws){ tunggu=1500; sambung(); } });

/* ---------- broker sendiri ---------- */
function dariMt(){ if(!V.last()) return null; var o=[]; V.days().slice(-9).forEach(function(d){ var t=Date.parse(d+'T00:00:00Z')/1000; V.C[d].forEach(function(v,s){ if(v) o.push([t+s*900].concat(v)); }); }); return o.length>10?o:null; }

/* ---------- hari ---------- */
function kiraHari(){ var L=[], k='', n=[]; data.forEach(function(c,i){ var d=new Date(c[0]*1000).toISOString().slice(0,10); if(d!==k){ if(L.length) n.push(i-L[L.length-1].i); k=d; L.push({i:i,d:d}); } });
  if(L.length>1&&n[0]<n[1]*.7) L.shift();   // hari pertama terpotong: garisan dia bukan permulaan hari
  var a=L[L.length-1]; a.kini=1; for(var j=1,x=new Date(a.d+'T00:00Z');j<=3;j++){ x.setUTCDate(x.getUTCDate()+1); L.push({i:a.i+j*96,d:x.toISOString().slice(0,10),depan:1}); }
  L.forEach(function(h){ var y=new Date(h.d+'T00:00Z'); h.p=y.getUTCDate()+' '+BL[y.getUTCMonth()]; h.n=HR[y.getUTCDay()]+' '+h.p; h.s=String(y.getUTCDate()); }); hari=L; }

/* ---------- lukisan pemisah ---------- */
var GOLD='#ffcf4d', FT="Inter,'Segoe UI',system-ui,sans-serif";
function X(i){ var t=chart.timeScale(), a=t.logicalToCoordinate(i), b=t.logicalToCoordinate(i-1); return a===null||b===null?null:(a+b)/2; }   // tepi kiri candle pertama hari tu
function Pemisah(){
  this.view={zOrder:function(){return 'bottom';},renderer:function(){return {draw:function(t){ t.useMediaCoordinateSpace(function(s){ var c=s.context, W=s.mediaSize.width, H=s.mediaSize.height; hari.forEach(function(h,k){ var a=X(h.i), b=hari[k+1]?X(hari[k+1].i):W+999; if(a===null||b<0||a>W) return;
      if(h.kini||k%2){ c.fillStyle=h.kini?'rgba(255,207,77,.055)':'rgba(255,255,255,.028)'; c.fillRect(Math.max(0,a),0,Math.min(W,b)-Math.max(0,a),H); }
      if(a>=0){ c.strokeStyle=h.depan?'rgba(201,210,223,.28)':'rgba(232,238,247,.8)'; c.lineWidth=1; c.setLineDash([3,3]); c.beginPath(); c.moveTo(Math.round(a)+.5,0); c.lineTo(Math.round(a)+.5,H); c.stroke(); c.setLineDash([]); } }); }); }};}};
  this.nama={zOrder:function(){return 'top';},renderer:function(){return {draw:function(t){ t.useMediaCoordinateSpace(function(s){ var c=s.context, W=s.mediaSize.width; c.textBaseline='middle'; hari.forEach(function(h,k){ var a=X(h.i), b=hari[k+1]?X(hari[k+1].i):W; if(a===null||b<8||a>W-8) return;
      c.font='700 12px '+FT; var x=Math.max(a,0)+6, room=Math.min(b,W)-x-4, tx=[h.n,h.p,h.s].find(function(q){ return c.measureText(q).width<=room; }); if(!tx) return; var w=c.measureText(tx).width; c.fillStyle='rgba(5,7,13,.72)'; c.fillRect(x-4,4,w+8,18); c.fillStyle=h.depan?'rgba(201,210,223,.6)':h.kini?GOLD:'#eef2f8'; c.fillText(tx,x,13.5); }); }); }};}};
}
Pemisah.prototype={paneViews:function(){ return [this.view,this.nama]; },updateAllViews:function(){},
  timeAxisViews:function(){ var ak=-99; return hari.map(function(h){ var x=X(h.i), W=chart.timeScale().width(), ok=x!==null&&x>=-2&&x<=W+2&&x-ak>50; if(ok) ak=x;
    return {coordinate:function(){return x||0;},text:function(){return h.p;},textColor:function(){return h.kini?'#1a1303':h.depan?'#93a0b5':GOLD;},backColor:function(){return h.kini?GOLD:h.depan?'#141a24':'#2b230c';},visible:function(){return ok;},tickVisible:function(){return true;}}; }); }};

/* ---------- chart ---------- */
function warna(){ var h=ls('v75k_pincol')==='hm', u=h?'#26c281':'#1fa2ff', d=h?'#ff5964':'#ff3344'; return {upColor:u,downColor:d,wickUpColor:u,wickDownColor:d,borderVisible:false}; }
var sk=null; function skrip(){ if(window.LightweightCharts) return Promise.resolve(); return sk||(sk=new Promise(function(z,x){ var s=D.createElement('script'); s.src='./lwc.js?v=5'; s.onload=z; s.onerror=function(){ sk=null; x(new Error('lwc')); }; D.head.appendChild(s); })); }
function bina(){ var L=LightweightCharts; el=$id('kgPinKg'); el.innerHTML=''; chart=L.createChart(el,{autoSize:true,layout:{background:{type:'solid',color:'#05070d'},textColor:'#8291a8',fontSize:11,fontFamily:FT,attributionLogo:true},
    grid:{vertLines:{visible:false},horzLines:{color:'rgba(138,153,179,.13)'}},rightPriceScale:{borderVisible:false,scaleMargins:{top:.13,bottom:.05}},crosshair:{mode:0},
    timeScale:{borderVisible:false,timeVisible:true,secondsVisible:false,rightOffset:6,minBarSpacing:.4,tickMarkFormatter:function(t,j){ return j<3?'':new Date(t*1000).toISOString().slice(11,16); }},
    localization:{timeFormatter:function(t){ var x=new Date(t*1000); return HR[x.getUTCDay()]+' '+x.getUTCDate()+' '+BL[x.getUTCMonth()]+' '+x.toISOString().slice(11,16); }},handleScroll:{vertTouchDrag:vsOn}});
  siri=chart.addSeries(L.CandlestickSeries,Object.assign({priceLineWidth:1,priceLineStyle:1},warna())); siri.attachPrimitive(new Pemisah()); lama=''; dahJulat=false; }
function lukis(){ data=sumber==='dv'?DV:dariMt(); if(!data||!window.LightweightCharts) return false; if(!chart) bina(); var c=data, k=sumber+'|'+c.length+'|'+c[0][0]+'|'+c[c.length-1][0];
  var f=function(q){ return {time:q[0],open:q[1],high:q[2],low:q[3],close:q[4]}; };
  if(k===lama) siri.update(f(c[c.length-1]));   // candle hidup sahaja: zoom kau tak terusik
  else { kiraHari(); var r=dahJulat&&lamaC?chart.timeScale().getVisibleLogicalRange():null, geser=0;
    if(r){ var o=lamaC, ak=o[o.length-1][0], buang=o.findIndex(function(q){ return q[0]>=c[0][0]; }), baru=c.filter(function(q){ return q[0]>ak; }).length; if(buang<0) r=null; else geser=(r.to>=o.length-1?baru:0)-buang; }   // tengok hujung chart = ikut candle baru; tengok hari lama = kekal di situ
    siri.setData(c.map(f)); if(r) chart.timeScale().setVisibleLogicalRange({from:r.from+geser,to:r.to+geser}); }
  lamaC=c; lama=k; if(!dahJulat) julat(); return true; }
function julat(n0){ if(!chart||!hari.length||!el||!el.clientWidth) return; if(chart.timeScale().width()<50){ if((n0||0)<60) requestAnimationFrame(function(){ julat((n0||0)+1); }); return; }   // tunggu chart dapat saiz sebenar
  var n=+(ls('v75k_pinrng')||'2D').charAt(0)||2, k=hari.findIndex(function(h){return h.kini;}), a=hari[Math.max(0,k-n+1)].i, z=data.length; dahJulat=true; chart.timeScale().setVisibleLogicalRange({from:a-1.5,to:Math.max(z+(z-a)*.12,a+n*96)}); }
function aktif(){ return !!(chart&&data&&el&&el.offsetParent!==null); }
function segar(){ if(!raf) raf=requestAnimationFrame(function(){ raf=0; if(el&&el.offsetParent!==null) lukis(); }); }
window.KGC={status:status,gagal:gagal,aktif:aktif,segar:segar,
  papar:function(s){ el=$id('kgPinKg'); if(s!==sumber){ sumber=s; lama=''; lamaC=null; dahJulat=false; data=null; if(siri) siri.setData([]); hari=[]; if(s!=='dv'&&ws){ var w=ws; ws=null; clearInterval(ping); w.onclose=w.onerror=w.onmessage=null; try{ w.close(); }catch(e){} hid=false; } }
    skrip().then(function(){ if(sumber===s) lukis(); }).catch(function(e){ console.warn(e); }); if(s==='dv'&&!ws){ clearTimeout(tmr); sambung(); } },
  paksa:function(){ if(sumber==='dv'){ cubaan=0; tunggu=1500; var w=ws; if(w) w._ada=true; putus(); clearTimeout(tmr); sambung(); } dahJulat=false; julat(); },
  gaya:function(){ if(siri) siri.applyOptions(warna()); },julat:function(){ dahJulat=false; julat(); },
  vs:function(v){ vsOn=v; if(!chart) return; var t=chart.timeScale(), w=t.width(), r=t.getVisibleLogicalRange(); chart.applyOptions({handleScroll:{vertTouchDrag:v}}); if(r) setTimeout(function(){ if(Math.abs(t.width()-w)>40) t.setVisibleLogicalRange(r); },90); },   // lebar panel berubah: hari yang sama kekal nampak
  gambar:function(){ return aktif()?chart.takeScreenshot(true,false):null; },
  _uji:function(){ return {s:sumber,hid:hid,hari:hari.map(function(h){return [h.d,h.i,h.kini?1:h.depan?2:0,chart&&Math.round(X(h.i))];}),n:data&&data.length,akhir:data&&data[data.length-1],r:chart&&chart.timeScale().getVisibleLogicalRange()}; }};
})();
