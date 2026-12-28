/* ===== KIRAAN VOL 75 · LIVE =====
   Harga dari MT5 laptop (V75_LIVE.py) → broker MQTT awam → sini. Setiap mesej disemak tandatangan dengan kod kau.
   Mesej T = candle sekarang, mesej S = candle M15 yang dah tutup (30 hari terakhir). */
(function(){
'use strict';
var D=document, $=function(i){return D.getElementById(i);}, V=window.V75, enc=new TextEncoder(), dec=new TextDecoder();
var URLS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://mqtt.eclipseprojects.io/mqtt'];
function ls(k,v){ try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k,v); }catch(e){ return null; } }
if(ls('v75_broker')) URLS=ls('v75_broker').split(',');
var ws=null, giliran=0, tunggu=2000, tmr=null, ping=null, jaga=null, topik='', kunci=null, akhirMs=0, terima=0, sampai=0, umur=0, buf=new Uint8Array(0), st={t:'mati',m:'Belum disambung'};
var NAT=D.documentElement.classList.contains('native'), BLOK=!!(window.claude&&window.claude.use);
function hex(b){ return [].map.call(new Uint8Array(b),function(x){return ('0'+x.toString(16)).slice(-2);}).join(''); }
function kod(){ return (ls('v75_kod')||'').toUpperCase().replace(/[^A-Z0-9]/g,''); }

/* ---- status ---- */
function set(t,m){ if(st.t===t&&st.m===m) return; st={t:t,m:m}; papar(); }
function papar(){ var d=$('vLiveD'), s=$('vLiveS'); if(d) d.className='vD '+(st.t==='ok'?'nyala':st.t); if(s) s.textContent=st.m; window.kgPinInfo2&&kgPinInfo2(); }
function hidup(){ return st.t==='ok'; }

/* ---- MQTT ringkas atas WebSocket ---- */
function len(n){ var o=[]; do{ var b=n%128; n=Math.floor(n/128); if(n) b|=128; o.push(b); }while(n); return o; }
function str(t){ var b=enc.encode(t); return [b.length>>8,b.length&255].concat([].slice.call(b)); }
function pkt(h,b){ return new Uint8Array([h].concat(len(b.length),b)); }
async function sambung(){
  clearTimeout(tmr); if(BLOK){ set('mati','Live jalan dalam app Android dan versi web GitHub'); return; }
  var k=kod(); if(k.length<8){ set('mati','Masukkan kod live dari laptop'); return; } if(ws) return;
  if(!kunci||kunci.k!==k){ var h=await crypto.subtle.digest('SHA-256',enc.encode('v75|'+k)), q=await crypto.subtle.digest('SHA-256',enc.encode('kunci|'+k)); topik='kv75/'+hex(h).slice(0,20); kunci={k:k,c:await crypto.subtle.importKey('raw',q,{name:'HMAC',hash:'SHA-256'},false,['sign'])}; akhirMs=0; }
  if(ws) return; set('cuba','Menyambung…'); buf=new Uint8Array(0); var w; try{ w=ws=new WebSocket(URLS[giliran%URLS.length],'mqtt'); }catch(e){ ws=null; ulang(); return; } w.binaryType='arraybuffer';
  w.onopen=function(){ w.send(pkt(0x10,str('MQTT').concat([4,2,0,60],str('app-'+Math.random().toString(36).slice(2,12))))); };
  w.onmessage=function(e){ var a=new Uint8Array(e.data), n=new Uint8Array(buf.length+a.length); n.set(buf); n.set(a,buf.length); buf=n; urai(w); };
  w.onclose=w.onerror=function(){ if(ws!==w) return; ws=null; clearInterval(ping); clearTimeout(jaga); if(!w._ada) giliran++; ulang(); };   // server ni gagal: cuba server lain
  jaga=setTimeout(function(){ if(ws===w&&!terimaSejak(w)) putus(true); },12000); }
function terimaSejak(w){ return w._ada; }
function putus(tukar){ var w=ws; ws=null; clearInterval(ping); clearTimeout(jaga); if(w){ w.onclose=w.onerror=w.onmessage=null; try{ w.close(); }catch(e){} } if(tukar){ giliran++; ulang(); } }
function ulang(){ if(D.hidden){ set('mati','Berhenti seketika'); return; } if(st.t==='ok'||st.t==='cuba') set('cuba',!sampai||Date.now()-sampai>60000?'Server live tak dapat dihubungi. Cuba server lain…':terima?'Tunggu MT5 laptop…':'Belum ada data. Buka V75_LIVE.bat kat laptop'); clearTimeout(tmr); tmr=setTimeout(sambung,tunggu); tunggu=Math.min(20000,tunggu*1.6); }
function urai(w){
  for(;;){ if(buf.length<2) return; var n=0,m=1,i=1,b; do{ if(i>=buf.length) return; b=buf[i++]; n+=(b&127)*m; m*=128; }while(b&128&&i<6); if(buf.length<i+n) return;
    var h=buf[0], p=buf.slice(i,i+n); buf=buf.slice(i+n);
    if(h>>4===2){ if(p[1]!==0){ putus(true); return; } sampai=Date.now(); if(!terima) set('cuba','Dah sampai server. Tunggu data dari laptop…'); w.send(pkt(0x82,[0,1].concat(str(topik+'/s'),[0],str(topik+'/t'),[0]))); clearInterval(ping); ping=setInterval(function(){ if(ws===w&&w.readyState===1) w.send(new Uint8Array([0xC0,0])); },30000); }
    else if(h>>4===3){ var L=p[0]<<8|p[1], q=(h>>1&3)?2:0; mesej(dec.decode(p.slice(2+L+q)),w,!!(h&1)); } } }

/* ---- mesej ---- */
var rantai=Promise.resolve();
function mesej(t,w,kekal){ rantai=rantai.then(async function(){
  var i=t.indexOf('\n'); if(i!==32) return; var b=t.slice(33), s=hex(await crypto.subtle.sign('HMAC',kunci.c,enc.encode(b))).slice(0,32); if(s!==t.slice(0,32)) return;   // bukan dari laptop kau
  if(b[0]==='S'){ var n=b.indexOf('\n'); if(V.tambah(b.slice(n+1))) baru(); }
  else if(b[0]==='T'){ var p=b.split('|'), ms=+p[1]; if(ms<akhirMs) return; akhirMs=ms; var tukar=V.semasa(p[2],+p[3],[+p[4],+p[5],+p[6],+p[7]]); umur=+p[9]||0;
    if(!kekal||Date.now()-ms<20000){ w._ada=true; terima=sampai=Date.now(); tunggu=2000; set(umur>90?'cuba':'ok',umur>90?'MT5 tak bergerak. Semak laptop':'Live'); }
    else set('cuba','Laptop tutup. Harga terakhir '+new Date(ms).toLocaleTimeString('ms-MY',{hour:'2-digit',minute:'2-digit'}));
    if(tukar) lukisLagi(); }
}).catch(function(e){ console.warn('live',e); }); }
setInterval(function(){ if(st.t==='ok'&&Date.now()-terima>25000) set('cuba','Tunggu MT5 laptop…'); if(ws&&terima&&Date.now()-terima>60000){ putus(true); } },5000);
var simpanT=null; function baru(){ clearTimeout(simpanT); simpanT=setTimeout(V.simpan,1500); window.v75Baru&&v75Baru(); lukisLagi(); }
D.addEventListener('visibilitychange',function(){ if(D.hidden){ setTimeout(function(){ if(D.hidden) putus(false); },45000); } else { tunggu=2000; if(!ws) sambung(); } });
addEventListener('online',function(){ if(!ws) sambung(); });

/* ================= CHART: candle sahaja, macam MT5 ================= */
var UP='#1e90ff', UB='#00bfff', DN='#ff0000', W0={n:0,off:0}, raf=0;   // n = candle dalam skrin, off = berapa candle ditolak ke belakang
function lukisLagi(){ if(!raf) raf=requestAnimationFrame(function(){ raf=0; window.kgPinSegar&&kgPinSegar(); }); }
function banyak(W){ return W0.n||Math.max(192,Math.round(W/3.6)); }
function harga(v){ return v.toFixed(2); }
V.lukisLive=function(cv,W,H,dpr){
  cv.width=Math.round(W*dpr); cv.height=Math.round(H*dpr); var x=cv.getContext('2d'); x.setTransform(dpr,0,0,dpr,0,0); x.fillStyle='#000'; x.fillRect(0,0,W,H);
  var L=V.last(); if(!L) return; var DY=V.days(), pR=W<300?44:54, pB=16, N=banyak(W), w=(W-pR)/N, kanan=Math.max(2,Math.round(N*.03)), akhir=(DY.length-1)*96+L.s+kanan-W0.off, mula=akhir-N+1, lo=1e18, hi=-1e18, i, v;
  // indeks = hari ke-i × 96 + slot (V75 24 jam, jadi hari bersambung terus)
  var A=[]; for(i=mula;i<=akhir;i++){ var d=Math.floor(i/96); v=d>=0&&d<DY.length?V.C[DY[d]][i-d*96]:null; A.push(v); if(v){ if(v[2]<lo) lo=v[2]; if(v[1]>hi) hi=v[1]; } }
  if(hi<lo) return; var pad=(hi-lo)*.05||1; lo-=pad; hi+=pad; var Y=function(p){ return (hi-p)/(hi-lo)*(H-pB); }, X=function(j){ return j*w; };
  x.font='10px system-ui,sans-serif'; x.textBaseline='middle';
  var kasar=(hi-lo)/Math.max(3,Math.floor(H/46)), m=Math.pow(10,Math.floor(Math.log10(kasar))), st=[1,2,2.5,5,10].map(function(q){return q*m;}).find(function(q){return q>=kasar;}); x.fillStyle='#9aa4b5';
  for(var p=Math.ceil(lo/st)*st;p<hi;p+=st){ var y=Y(p); if(y<8||y>H-pB-6) continue; x.fillText(harga(p),W-pR+5,y); x.fillRect(W-pR,Math.round(y),3,1); }
  x.strokeStyle='rgba(255,255,255,.35)'; x.lineWidth=1; x.setLineDash([2,3]); x.textBaseline='alphabetic';
  for(i=mula;i<=akhir;i++) if(((i%96)+96)%96===0){ var dx=Math.round(X(i-mula))+.5, di=i/96; x.beginPath(); x.moveTo(dx,0); x.lineTo(dx,H-pB); x.stroke(); if(DY[di]&&dx<W-pR-40){ x.fillStyle='#9aa4b5'; x.fillText(V.nice(DY[di]).replace(/ \d{4}$/,''),dx+3,H-4); } }
  x.setLineDash([]); x.strokeStyle='rgba(255,255,255,.35)'; x.beginPath(); x.moveTo(W-pR+.5,0); x.lineTo(W-pR+.5,H-pB+.5); x.lineTo(0,H-pB+.5); x.stroke();
  x.save(); x.beginPath(); x.rect(0,0,W-pR,H-pB); x.clip(); var bw=Math.max(1,w*.72);
  A.forEach(function(v,j){ if(!v) return; var u=v[3]>=v[0], cx=X(j)+w/2, a=Y(Math.max(v[0],v[3])), b=Y(Math.min(v[0],v[3])); x.fillStyle=u?UP:DN; var ww=Math.min(1.4,Math.max(.7,w*.22)); x.fillRect(cx-ww/2,Y(v[1]),ww,Math.max(.7,Y(v[2])-Y(v[1]))); x.fillStyle=u?UB:DN; x.fillRect(cx-bw/2,a,bw,Math.max(1,b-a)); }); x.restore();
  // garis harga sekarang
  var c=L.c, yc=Y(c), nk=V.C[L.d][L.s][3]>=V.C[L.d][L.s][0]; if(yc>0&&yc<H-pB){ x.strokeStyle=nk?'rgba(0,191,255,.7)':'rgba(255,70,70,.75)'; x.setLineDash([3,3]); x.beginPath(); x.moveTo(0,Math.round(yc)+.5); x.lineTo(W-pR,Math.round(yc)+.5); x.stroke(); x.setLineDash([]); x.fillStyle=nk?'#0a84d6':'#d92b2b'; x.fillRect(W-pR+1,yc-8,pR-1,16); x.fillStyle='#fff'; x.textBaseline='middle'; x.font='600 10.5px system-ui,sans-serif'; x.fillText(harga(c),W-pR+5,yc+.5); }
};
/* seret = tengok belakang, cubit = zoom, ketuk 2× = balik ke sekarang */
(function(){ var cv=$('kgPinCv'), P=new Map(), g=null, tk=0; if(!cv) return; cv.style.touchAction='pan-y';
  function had(){ var L=V.last(); if(!L) return; var maks=(V.days().length-1)*96+L.s-20; W0.off=Math.max(0,Math.min(maks,W0.off)); }
  function mulaG(){ var a=[].concat(Array.from(P.values())), N=banyak(cv.clientWidth); g=a.length>1?{n:N,d:Math.abs(a[0].x-a[1].x)||1,off:W0.off}:{x:a[0].x,off:W0.off,n:N}; }
  cv.addEventListener('pointerdown',function(e){ P.set(e.pointerId,{x:e.clientX}); try{ cv.setPointerCapture(e.pointerId); }catch(_){} mulaG(); });
  cv.addEventListener('pointermove',function(e){ if(!P.has(e.pointerId)||!g) return; P.get(e.pointerId).x=e.clientX; var a=Array.from(P.values()), W=cv.clientWidth-54;
    if(a.length>1&&g.d){ W0.n=Math.max(30,Math.min(1200,Math.round(g.n*g.d/Math.max(12,Math.abs(a[0].x-a[1].x))))); } else if(g.x!=null) W0.off=Math.round(g.off+(e.clientX-g.x)/(W/g.n)); had(); lukisLagi(); });
  function up(e){ if(!P.delete(e.pointerId)) return; if(P.size) mulaG(); else { if(g&&g.x!=null&&Math.abs(e.clientX-g.x)<8&&e.type==='pointerup'){ var n=Date.now(); if(n-tk<330){ W0={n:0,off:0}; tk=0; lukisLagi(); } else tk=n; } g=null; } }
  cv.addEventListener('pointerup',up); cv.addEventListener('pointercancel',up);
  cv.addEventListener('wheel',function(e){ e.preventDefault(); if(Math.abs(e.deltaX)>Math.abs(e.deltaY)) W0.off-=Math.round(e.deltaX/4); else W0.n=Math.max(30,Math.min(1200,Math.round(banyak(cv.clientWidth)*(e.deltaY>0?1.12:1/1.12)))); had(); lukisLagi(); },{passive:false});
  if('ResizeObserver' in window){ var ro=new ResizeObserver(lukisLagi); ro.observe(cv); } })();

/* ---- kotak kod ---- */
var inp=$('vKod'); if(inp){ inp.value=kod(); $('vKodOk').onclick=function(){ ls('v75_kod',inp.value.toUpperCase().replace(/[^A-Z0-9]/g,'')); inp.value=kod(); putus(false); giliran=0; tunggu=2000; terima=0; sambung(); }; inp.addEventListener('keydown',function(e){ if(e.key==='Enter'){ e.preventDefault(); $('vKodOk').click(); inp.blur(); } }); }
V.live={mula:sambung,hidup:hidup,status:function(){ return st; }}; papar();
})();
