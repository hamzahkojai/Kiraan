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
function papar(){ var s=$('vLiveS'); if(s) s.textContent=st.m; window.kgPinInfo2&&kgPinInfo2(); }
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

function lukisLagi(){ window.kgPinSegar&&kgPinSegar(); }

/* ---- kotak kod ---- */
var inp=$('vKod'); if(inp){ inp.value=kod(); $('vKodOk').onclick=function(){ ls('v75_kod',inp.value.toUpperCase().replace(/[^A-Z0-9]/g,'')); inp.value=kod(); putus(false); giliran=0; tunggu=2000; terima=0; sambung(); window.kgPinTukar&&kgPinTukar('tx'); }; inp.addEventListener('keydown',function(e){ if(e.key==='Enter'){ e.preventDefault(); $('vKodOk').click(); inp.blur(); } }); }
V.live={mula:sambung,hidup:hidup,status:function(){ return st; }}; papar();
})();
