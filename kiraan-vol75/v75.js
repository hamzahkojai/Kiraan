/* ===== KIRAAN VOL 75 · ENJIN =====
   Data candle M15 V75, kiraan beza ikut formula PO, dan pelukis chart (ganti gambar Drive).
   Masa semua = masa server MT5. Slot 0 = 00:00, slot 1 = 00:15 … slot 95 = 23:45. */
(function(){
'use strict';
var D=document, $=function(i){return D.getElementById(i);};
var MO=['Jan','Feb','Mac','Apr','Mei','Jun','Jul','Ogo','Sep','Okt','Nov','Dis'];
function ls(k,v){ try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k,v); }catch(e){ return null; } }
function r2(v){ return Math.round(v*100)/100; }
function nice(d){ var p=d.split('-'); return (+p[2])+' '+MO[+p[1]-1]+' '+p[0]; }
function hm(s){ return ('0'+Math.floor(s/4)).slice(-2)+':'+('0'+(s%4)*15).slice(-2); }
function my(s){ return hm((s+24)%96); }                       // server GMT+2 → Malaysia GMT+8 = +6 jam

/* ---- formula PO Hamzah: jam ikut waktu market open (server) ---- */
var PO=[
  {id:'0815',a:33,b:37,t:'Open 6 pagi Malaysia · server 0:00'},
  {id:'0915',a:37,b:41,t:'Open 6 pagi Malaysia · server 1:00'},
  {id:'1015',a:41,b:45,t:'Open 7 pagi Malaysia · server 0:00'},
  {id:'1115',a:45,b:49,t:'Open 7 pagi Malaysia · server 1:00'}];
var MOD={asal:'Asal (bawah 10 darab 10)',mentah:'Mentah (tak darab)',normal:'Normal (atas 10 bahagi 10)'};
var S={po:ls('v75_po')||'0815', mod:ls('v75_mod')||'asal', gb:ls('v75_gb')||'lukis'};
if(!PO.some(function(p){return p.id===S.po;})) S.po='0815'; if(!MOD[S.mod]) S.mod='asal';
function po(){ return PO.find(function(p){return p.id===S.po;}); }

var C={}, DAYS=[], SS={}, URLS={}, LAST=null, SEPARUH=null;           // C[tarikh] = array 96 [o,h,l,c] atau null

/* ---- storan dalam telefon ni ---- */
function db(){ return new Promise(function(ok,no){ var q=indexedDB.open('v75_data',1); q.onupgradeneeded=function(){ q.result.createObjectStore('kv'); }; q.onsuccess=function(){ ok(q.result); }; q.onerror=function(){ no(q.error); }; }); }
function put(k,v){ return db().then(function(d){ return new Promise(function(ok,no){ var t=d.transaction('kv','readwrite'); t.objectStore('kv').put(v,k); t.oncomplete=ok; t.onerror=function(){ no(t.error); }; }); }); }
function get(k){ return db().then(function(d){ return new Promise(function(ok,no){ var q=d.transaction('kv').objectStore('kv').get(k); q.onsuccess=function(){ ok(q.result); }; q.onerror=function(){ no(q.error); }; }); }); }
function semua(){ return db().then(function(d){ return new Promise(function(ok,no){ var o={}, q=d.transaction('kv').objectStore('kv').openCursor(); q.onsuccess=function(){ var c=q.result; if(!c){ ok(o); return; } if(String(c.key).slice(0,3)==='ss:') o[String(c.key).slice(3)]=c.value; c.continue(); }; q.onerror=function(){ no(q.error); }; }); }); }

/* ---- baca data ---- */
// Fail padat: satu baris satu hari = tarikh,slot mula, lepas tu open|high|low|close (sen) beza dari close sebelumnya
function bacaPadat(t){
  t.trim().split('\n').forEach(function(L){ var p=L.split(','), d=p[0], c=+p[1], a=new Array(96).fill(null);
    for(var i=2;i<p.length&&i-2<96;i++){ if(!p[i]) continue; var q=p[i].split(' '), o=c+(+q[0]), h=o+(+q[1]), l=o-(+q[2]), k=o+(+q[3]); a[i-2]=[o/100,h/100,l/100,k/100]; c=k; }
    C[d]=a; }); }
// CSV GoldFeed: time,open,high,low,close,volume
function bacaCsv(t){
  var n=0; t.split(/\r?\n/).forEach(function(L){ var m=L.match(/^(\d{4})[.\-](\d\d)[.\-](\d\d)[ T](\d\d):(\d\d)[^,;\t]*[,;\t](.+)$/); if(!m) return;
    var v=m[6].split(/[,;\t]/).slice(0,4).map(Number); if(v.length<4||v.some(function(x){return !isFinite(x);})||+m[5]%15) return;
    var d=m[1]+'-'+m[2]+'-'+m[3]; (C[d]=C[d]||new Array(96).fill(null))[+m[4]*4+m[5]/15]=v; n++; }); return n; }
// Export terus dari MT5 (Symbols > Bars): <DATE> <TIME> <OPEN> <HIGH> <LOW> <CLOSE> … M1 atau M15
function bacaMt5(t){
  var L=t.split('\n'), R=[], i; for(i=1;i<L.length;i++){ var p=L[i].split(/[\t,;]/); if(p.length<6||!/^\d{4}\.\d\d\.\d\d$/.test(p[0])) continue; R.push([p[0].replace(/\./g,'-'),+p[1].slice(0,2)*60+ +p[1].slice(3,5),+p[2],+p[3],+p[4],+p[5]]); }
  if(R.length<3) return null; var g={}; for(i=1;i<Math.min(R.length,400);i++){ var x=R[i][1]-R[i-1][1]; g[x]=(g[x]||0)+1; } var tf=+Object.keys(g).sort(function(a,b){return g[b]-g[a];})[0];
  if(tf!==1&&tf!==15) return {tf:tf}; var B={}, U=[]; R.forEach(function(r){ var s=Math.floor(r[1]/15), k=r[0]+'|'+s, b=B[k];
    if(!b){ B[k]=[r[2],r[3],r[4],r[5]]; U.push([r[0],s]); } else { if(r[3]>b[1]) b[1]=r[3]; if(r[4]<b[2]) b[2]=r[4]; b[3]=r[5]; } });
  U.forEach(function(u,j){ if(j===U.length-1||(tf===1&&j===0)) return; (C[u[0]]=C[u[0]]||new Array(96).fill(null))[u[1]]=B[u[0]+'|'+u[1]]; });   // candle hujung belum tentu tutup
  return {tf:tf,n:R.length}; }
function siap(){ DAYS=Object.keys(C).sort(); LAST=null; for(var i=DAYS.length-1;i>=0&&!LAST;i--){ var a=C[DAYS[i]]; for(var s=95;s>=0;s--) if(a[s]){ LAST={d:DAYS[i],s:s,c:a[s][3]}; break; } } URLS={}; SIM={}; }
function csvPenuh(){ return DAYS.map(function(d){ return C[d].map(function(v,s){ return v&&SEPARUH!==d+'|'+s?d.replace(/-/g,'.')+' '+hm(s)+','+v.join(','):''; }).filter(Boolean).join('\n'); }).join('\n'); }

/* ---- KIRAAN ---- */
function high(d,s){ if(SEPARUH===d+'|'+s) return null; var v=C[d]&&C[d][s]; return v?v[1]:null; }
function formula(x){ if(S.mod==='asal') return x<10?x*10:x; if(S.mod==='normal') return x<1?x*10:(x>10?x/10:x); return x; }
function kira(d){ var p=po(), a=high(d,p.a), b=high(d,p.b); if(a==null||b==null) return null; var x=r2(Math.abs(a-b)); return {d:d,a:a,b:b,raw:x,beza:r2(formula(x)),pa:para(a),pb:para(b)}; }
function para(h){ var w=h-15.6; return {bawah:r2(w),tengah:r2(w+10.2),atas:r2(w+24.4)}; }
// NAIK / TURUN: harga buka candle selepas beza siap → harga tutup hari server tu
function arah(d){ var a=C[d], s=po().b+1; if(!a||!a[95]||!a[s]||SEPARUH===d+'|95') return null; var x=a[95][3]-a[s][0]; return x>0?'B':x<0?'S':null; }
function lbl(){ return hm(po().b+1); }
function beza(){ var o={}; DAYS.forEach(function(d){ var k=kira(d); if(k) o[d]=k.beza; }); return o; }
function sebelum(d,n){ var i=DAYS.indexOf(d); return i-(n||1)>=0?DAYS[i-(n||1)]:null; }
function bilang(d){ var a=C[d]; if(!a) return 0; for(var s=95;s>=0;s--) if(a[s]) return s+1; return 0; }
function lebih(d,n){ var t=new Date(d+'T00:00:00Z'); t.setUTCDate(t.getUTCDate()+n); return t.toISOString().slice(0,10); }

/* ---- bentuk: semalam ≈ tarikh beza sama, hari ni ≈ hari selepasnya (SOP Hamzah) ---- */
var SIM={};
function penuh(d){ return bilang(d)-(SEPARUH===d+'|'+(bilang(d)-1)?1:0); }
function tutup(d,n){ var a=C[d], o=[], p=null; if(!a) return null; for(var s=0;s<n;s++){ if(a[s]) p=a[s][3]; o.push(p); } var f=o.find(function(v){return v!=null;}); return f==null?null:o.map(function(v){return v==null?f:v;}); }
function corr(a,b){ var n=a.length,x=0,y=0,i; for(i=0;i<n;i++){x+=a[i];y+=b[i];} x/=n;y/=n; var p=0,q=0,r=0; for(i=0;i<n;i++){ var u=a[i]-x,v=b[i]-y; p+=u*v;q+=u*u;r+=v*v; } return q&&r?p/Math.sqrt(q*r):0; }
function serupa(hari,D1,n){ var sm=sebelum(hari), D2=lebih(D1,1); if(!sm||D2>=hari||!C[D2]) return null; n=n||bilang(hari); var a=tutup(sm,96),b=tutup(hari,n),c=tutup(D1,96),e=tutup(D2,n); if(!a||!b||!c||!e) return null; return corr(a.concat(b),c.concat(e)); }

/* ---- LUKIS: 4 hari — sehari sebelum, tarikh beza, dua hari selepas. Hitam, biru naik, merah turun macam MT5 ---- */
var UP='#1e90ff', UB='#00bfff', DN='#ff0000', GOLD='#ffcf4d', HR=['Ahd','Isn','Sel','Rab','Kha','Jum','Sab'];
function ringkas(d){ var p=d.split('-'); return (+p[2])+' '+MO[+p[1]-1]; }
function hr(d){ return HR[new Date(d+'T00:00:00Z').getUTCDay()]; }
function lukis(d,W,o){
  o=o||{}; var Hh=Math.round(W*9/16), k=W/1600, kecil=W<700, c=D.createElement('canvas'); c.width=W; c.height=Hh; var x=c.getContext('2d');
  x.fillStyle='#000'; x.fillRect(0,0,W,Hh);
  var L=[lebih(d,-1),d,lebih(d,1),lebih(d,2)], pR=kecil?2:146*k, pB=kecil?2:64*k, pT=kecil?4:78*k, w=(W-pR)/384, lo=1e18, hi=-1e18;
  L.forEach(function(q,j){ if(o.had&&q>o.had) return; (C[q]||[]).forEach(function(v){ if(v){ if(v[2]<lo) lo=v[2]; if(v[1]>hi) hi=v[1]; } }); });
  if(hi<lo){ x.fillStyle='#8a99b3'; x.font=(30*k)+'px sans-serif'; x.fillText('Tiada data',20,Hh/2); return c; }
  var Y=function(v){ return pT+(hi-v)/(hi-lo)*(Hh-pT-pB); }, X=function(j,s){ return (j*96+s)*w; };
  // pemisah hari: jalur belakang, garis putus terang, nama hari di atas, tarikh di bawah. Emas = hari utama gambar ni
  var U=o.had?L.indexOf(o.had):1, Hb=Hh-pB; L.forEach(function(q,j){ if(j===U||j%2){ x.fillStyle=j===U?'rgba(255,207,77,.075)':'rgba(255,255,255,.035)'; x.fillRect(X(j,0),0,96*w,Hb); } });
  if(!kecil){ x.font=Math.round(31*k)+'px "Segoe UI",system-ui,sans-serif'; x.textBaseline='middle'; for(var g=0;g<=4;g++){ var v=lo+(hi-lo)*g/4, y=Y(v); x.strokeStyle='rgba(255,255,255,.10)'; x.lineWidth=1; x.beginPath(); x.moveTo(0,y); x.lineTo(W-pR,y); x.stroke(); x.fillStyle='#d5dbe6'; x.fillText(v.toFixed(2),W-pR+9*k,y); } }
  x.strokeStyle='rgba(232,238,247,.85)'; x.lineWidth=Math.max(1,3*k); x.setLineDash([11*k+1,9*k+1]); [1,2,3].forEach(function(j){ x.beginPath(); x.moveTo(X(j,0),0); x.lineTo(X(j,0),Hh-pB); x.stroke(); }); x.setLineDash([]);
  L.forEach(function(q,j){ if(o.had&&q>o.had) return; (C[q]||[]).forEach(function(v,s){ if(!v) return; var u=v[3]>=v[0], cx=X(j,s)+w/2, a=Y(Math.max(v[0],v[3])), b=Y(Math.min(v[0],v[3])); x.strokeStyle=u?UP:DN; x.lineWidth=Math.max(.8,1.15*k); x.beginPath(); x.moveTo(cx,Y(v[1])); x.lineTo(cx,Y(v[2])); x.stroke(); x.fillStyle=u?UB:DN; x.fillRect(cx-w*.39,a,Math.max(1,w*.78),Math.max(1,b-a)); }); });
  if(!kecil){
    var F=' "Segoe UI",system-ui,sans-serif'; x.textBaseline='middle';
    L.forEach(function(q,j){ var t=hr(q)+' '+(j===U?nice(q):ringkas(q)), a=X(j,0)+10*k, m; x.font='700 '+Math.round(42*k)+'px'+F; m=x.measureText(t).width; x.fillStyle='rgba(0,0,0,.72)'; x.fillRect(a,9*k,m+20*k,56*k); x.fillStyle=j===U?GOLD:'#eef2f8'; x.fillText(t,a+10*k,38*k); });
    x.textAlign='center'; [1,2,3].forEach(function(j){ var t=ringkas(L[j]), cx=X(j,0), m; x.font=(j===U?'700 ':'600 ')+Math.round(38*k)+'px'+F; m=x.measureText(t).width+34*k; x.fillStyle=j===U?GOLD:'#2b230c'; x.beginPath(); x.roundRect?x.roundRect(cx-m/2,Hb+4*k,m,54*k,7*k):x.rect(cx-m/2,Hb+4*k,m,54*k); x.fill(); x.fillStyle=j===U?'#1a1303':GOLD; x.fillText(t,cx,Hb+32*k); }); x.textAlign='left';
  }
  return c; }
function b64(u){ var p=u.split(','), s=atob(p[1]), a=new Uint8Array(s.length); for(var i=0;i<s.length;i++) a[i]=s.charCodeAt(i); return new Blob([a],{type:/:(.*?);/.exec(p[0])[1]}); }
function tarikh(id){ return String(id).replace(/^v75:/,''); }
// URL gambar (terus dapat, dilukis sekali sahaja untuk setiap saiz)
function thumb(id,w){ id=String(id||''); if(id.slice(0,4)!=='v75:') return id; var d=tarikh(id); if(S.gb==='ss'&&SS[d]) return SS[d];
  var W=w<=400?440:(w<=1600?1600:2560), key=d+'|'+W; if(!URLS[key]) URLS[key]=URL.createObjectURL(b64(lukis(d,W).toDataURL('image/png'))); return URLS[key]; }
function blob(id){ return fetch(thumb(id,2200)).then(function(r){ return r.blob(); }); }
var IO='IntersectionObserver' in window?new IntersectionObserver(function(es){ es.forEach(function(e){ if(!e.isIntersecting) return; var im=e.target; IO.unobserve(im); im.src=thumb(im._v,1600); }); },{rootMargin:'400px 0px'}):null;
function img(im,id){ im.style.opacity='1'; im._v=id; if(IO&&im.closest&&im.closest('.mc')){ IO.unobserve(im); IO.observe(im); } else im.src=thumb(id,1600); }
function hariIni(d){ var s=sebelum(d); if(!s) return null; var key='H|'+d; if(!URLS[key]) URLS[key]=URL.createObjectURL(b64(lukis(s,1600,{hari:true,had:d}).toDataURL('image/png'))); return URLS[key]; }
function polos(im,d){ var key='P|'+d; if(S.gb==='ss'&&SS[d]) im.src=SS[d]; else im.src=URLS[key]||(URLS[key]=URL.createObjectURL(b64(lukis(d,1600,{polos:true}).toDataURL('image/png')))); }
function drv(){ var o={}; DAYS.forEach(function(d){ o[d]='v75:'+d; }); return o; }
function pin(d){ d=d&&C[d]?d:LAST&&LAST.d; if(!d) return null; var s=sebelum(d), n=bilang(d); return {ok:true,d0:s||d,d1:d,c0:s?C[s]:new Array(96).fill(null),c1:C[d],last:n?C[d][n-1][3]:null,last_time:n?hm(n-1):'-'}; }

function nota(){ return ' daripada '+DAYS.length+' hari'; }
/* ---- TEST: setiap hari guna tarikh SEBELUM hari tu sahaja ---- */
function uji(){
  var K=DAYS.map(function(d){ var k=kira(d); return {d:d,b:k?k.beza:null,r:arah(d)}; }), n=0, w=0, bk=[], bl={}, i, j;
  for(j=0;j<10;j++) bk.push([0,0]);
  var ada=0, mula=0; K.forEach(function(k){ if(k.b!=null) ada++; }); var panas=Math.min(60,Math.floor(ada/4)); for(i=0;i<K.length&&panas>0;i++) if(K[i].b!=null&&!--panas){ mula=i+1; break; }
  for(i=mula;i<K.length;i++){ if(K[i].b==null||!K[i].r) continue; var v=0, vb=new Array(10).fill(0);
    for(j=0;j<i;j++){ if(K[j].b==null||!K[j].r) continue; var s=Math.floor(Math.round(Math.abs(K[j].b-K[i].b)*1e6)/1e5+1e-9); if(s>9) continue; var g=K[j].r==='B'?1:-1; v+=g; vb[s]+=g; }
    var t=K[i].r==='B'?1:-1; if(v){ n++; var ok=(v>0?1:-1)===t; w+=ok; var m=K[i].d.slice(0,7); bl[m]=bl[m]||[0,0]; bl[m][1]++; bl[m][0]+=ok; }
    vb.forEach(function(q,z){ if(q){ bk[z][1]++; bk[z][0]+=(q>0?1:-1)===t; } }); }
  // ikut bentuk: pasangan paling serupa masa beza siap, tengok 8 jam selepas
  var fn=0, fw=0, p=po().b+1; for(i=mula;i<K.length;i++){ if(K[i].b==null||!C[K[i].d][95]||!C[K[i].d][p+31]) continue; var top=null, tr=-2;
    for(j=0;j<i;j++){ if(K[j].b==null) continue; if(Math.floor(Math.round(Math.abs(K[j].b-K[i].b)*1e6)/1e5+1e-9)>9) continue; var r=serupa(K[i].d,K[j].d,p); if(r!=null&&r>tr){ tr=r; top=lebih(K[j].d,1); } }
    if(!top) continue; var A=C[K[i].d], B=C[top]; if(!B[p+31]||!A[p]||!B[p]) continue; var x=A[p+31][3]-A[p][0], y=B[p+31][3]-B[p][0]; if(!x||!y) continue; fn++; fw+=(x>0)===(y>0); }
  return {n:n,w:w,bk:bk,bl:bl,fn:fn,fw:fw}; }

/* ---- live dari MT5 (v75-live.js) ---- */
// S: baris padat candle yang dah tutup. Pulang true kalau ada candle baru / berubah
function tambah(t){ var n=0; t.trim().split('\n').forEach(function(L){ var p=L.split(','), d=p[0], c=+p[1]; if(!/^\d{4}-\d\d-\d\d$/.test(d)) return; var a=C[d]=C[d]||new Array(96).fill(null);
    for(var i=2;i<p.length&&i-2<96;i++){ if(!p[i]) continue; var q=p[i].split(' ').map(Number), o=c+q[0], v=[o/100,(o+q[1])/100,(o-q[2])/100,(o+q[3])/100], b=a[i-2]; c=o+q[3]; if(SEPARUH===d+'|'+(i-2)){ SEPARUH=null; n++; } if(!b||b[0]!==v[0]||b[1]!==v[1]||b[2]!==v[2]||b[3]!==v[3]){ a[i-2]=v; n++; } } });
  if(n) siap(); return n>0; }
// T: candle sekarang (belum tutup)
function semasa(d,s,v){ if(!/^\d{4}-\d\d-\d\d$/.test(d)||!(s>=0&&s<96)||v.some(function(x){return !(x>0);})) return false; if(LAST&&(d<LAST.d||(d===LAST.d&&s<LAST.s))) return false;
  var hb=!C[d]; if(hb) C[d]=new Array(96).fill(null); var b=C[d][s]; SEPARUH=d+'|'+s; C[d][s]=v; if(hb||!LAST||LAST.s!==s||LAST.d!==d) siap(); else LAST.c=v[3]; return !b||b[1]!==v[1]||b[2]!==v[2]||b[3]!==v[3]; }
function simpan(){ return put('m15',csvPenuh()).catch(function(){}); }

/* ---- fail dari phone ---- */
async function masuk(files){
  var out=[], gm=0, ada=false;
  for(var i=0;i<files.length;i++){ var f=files[i], nm=f.name;
    if(/^image\//.test(f.type)||/\.(png|jpe?g|webp)$/i.test(nm)){ var m=nm.match(/(\d{4})[-_.](\d{2})[-_.](\d{2})/); if(!m) { out.push('⚠️ '+nm+': nama fail tak ada tarikh YYYY-MM-DD'); continue; } var d=m[1]+'-'+m[2]+'-'+m[3]; SS[d]=URL.createObjectURL(f); gm++; try{ await put('ss:'+d,f); }catch(e){} continue; }
    var t=await f.text();
    if(/^\s*\{/.test(t)){ try{ var j=JSON.parse(t), q=/^(\d{4})\.(\d\d)\.(\d\d) (\d\d):(\d\d)/.exec(j.bar||''); if(!q||!/75/.test(j.symbol||'')) throw 0; var e=q[1]+'-'+q[2]+'-'+q[3]; SEPARUH=e+'|'+(+q[4]*4+q[5]/15); (C[e]=C[e]||new Array(96).fill(null))[+q[4]*4+q[5]/15]=[+j.o,+j.h,+j.l,+j.c]; ada=true; out.push('✅ Candle semasa '+q[4]+':'+q[5]+' dimasukkan'); }catch(_){ out.push('⚠️ '+nm+' bukan fail feed V75'); } continue; }
    if(/^\s*<DATE>/i.test(t)){ if(!/75/.test(nm)){ out.push('⚠️ '+nm+': nama fail tak ada 75. Pastikan ni data Vol 75'); continue; } var z=bacaMt5(t); if(!z||!z.n){ out.push('⚠️ '+nm+': export M1 atau M15 sahaja'); continue; } siap(); ada=true;
      try{ await put('m15',csvPenuh()); }catch(e){} out.push('✅ '+z.n+' candle M'+z.tf+' dibaca'+(z.tf===1?' dan dicantum jadi M15':'')); continue; }
    var sb=DAYS.length, c=bacaCsv(t); if(c){ siap(); ada=true; try{ await put('m15',csvPenuh()); }catch(e){} out.push('✅ '+c+' candle dibaca, '+(DAYS.length-sb)+' hari baru'); } else out.push('⚠️ '+nm+': format tak dikenali'); }
  if(gm){ S.gb='ss'; ls('v75_gb','ss'); out.push('✅ '+gm+' screenshot dimasukkan'); }
  if(ada||gm) siap(); return out; }

async function mula(kemajuan){
  var r=await fetch('./v75-m15.csv?v=5'); if(!r.ok) throw new Error('data tak dapat dimuat ('+r.status+')');
  var t=''; if(r.body&&r.body.getReader){ var rd=r.body.getReader(), dc=new TextDecoder(), n=0; for(;;){ var q=await rd.read(); if(q.done) break; n+=q.value.length; t+=dc.decode(q.value,{stream:true}); kemajuan&&kemajuan(n); } } else t=await r.text();
  bacaPadat(t);
  try{ var a=await get('m15'); if(a) bacaCsv(a); var s=await semua(); for(var d in s) SS[d]=URL.createObjectURL(s[d]); }catch(e){}
  siap(); }

window.V75={S:S,PO:PO,MOD:MOD,C:C,mula:mula,masuk:masuk,kira:kira,beza:beza,arah:arah,lbl:lbl,po:po,hm:hm,my:my,nice:nice,drv:drv,thumb:thumb,img:img,blob:blob,pin:pin,serupa:serupa,bilang:bilang,hariIni:hariIni,polos:polos,uji:uji,nota:nota,tambah:tambah,semasa:semasa,simpan:simpan,penuh:penuh,
  set:function(k,v){ S[k]=v; ls('v75_'+k,v); URLS={}; }, days:function(){ return DAYS; }, last:function(){ return LAST; }, nSS:function(){ return Object.keys(SS).length; },
  url:function(u){ return String(u||'').slice(0,4)==='v75:'?thumb(u,1600):(u||''); }};

/* ---- dalam claude.ai: alert & download biasa disekat, jadi ganti dengan yang dibenarkan ---- */
window.alert=function(t){ if(window.kgNote){ var i=D.createElement('i'); i.textContent=String(t); kgNote(i.innerHTML); } };
// fetch('blob:…') pun boleh disekat, jadi ingat setiap Blob dan pulangkan terus
var BL=new Map(), cU=URL.createObjectURL, rU=URL.revokeObjectURL, fA=window.fetch;
URL.createObjectURL=function(b){ var u=cU.call(URL,b); if(b instanceof Blob) BL.set(u,b); return u; };
URL.revokeObjectURL=function(u){ BL.delete(u); return rU.call(URL,u); };
window.fetch=function(u,o){ if(typeof u==='string'){ if(BL.has(u)) return Promise.resolve(new Response(BL.get(u))); if(u.slice(0,5)==='data:'&&/;base64,/.test(u.slice(0,80))) return Promise.resolve(new Response(b64(u))); } return fA.call(window,u,o); };
var asalKlik=HTMLAnchorElement.prototype.click;
HTMLAnchorElement.prototype.click=function(){
  var a=this, h=a.getAttribute('href')||''; if(!a.hasAttribute('download')||!/^(blob:|data:)/.test(h)||!(window.claude&&window.claude.use)) return asalKlik.apply(a,arguments);
  var nama=a.getAttribute('download')||'vol75.png', data=/^data:/.test(h)?Promise.resolve(b64(h)):fetch(h).then(function(r){return r.blob();});
  Promise.all([window.claude.use('downloads'),data]).then(function(v){ if(!v[0]) throw new Error('muat turun tak dibenarkan di sini'); return v[0].save({filename:nama,data:v[1]}); }).catch(function(e){ window.alert('Tak jadi simpan: '+(e&&e.message||'dibatalkan')); }); };
})();
