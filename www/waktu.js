/* ===== WAKTU MARKET di Utama =====
   Tunjuk pukul berapa gold XM buka hari ni, pukul berapa robot ambil High M1 (PO 1 & PO 2), dalam waktu Malaysia dan server,
   lepas tu semak catatan robot sendiri (tab "Log EA" dalam Sheet beza).
   Jadual disahkan dengan candle M15 dan High dalam tab "Kira Beza":
     server GMT+3 (Eropah musim panas)               : buka 01:00, kira 09:15 & 10:15
     server GMT+2, Amerika dah/masih musim panas     : buka 00:00, kira 08:15 & 09:15   (beberapa minggu Mac & hujung Okt)
     server GMT+2, dua-dua musim sejuk (sejak 2026)  : buka 01:00, kira 11:15 & 12:15 */
(function(root){
'use strict';
var SRV='Europe/Athens', NY='America/New_York', MY='Asia/Kuala_Lumpur', MIN=60000, HARI=864e5;
var HR=['Ahad','Isnin','Selasa','Rabu','Khamis','Jumaat','Sabtu'], BL=['Jan','Feb','Mac','Apr','Mei','Jun','Jul','Ogo','Sep','Okt','Nov','Dis'];
var F={};
function bhg(tz,t){ var f=F[tz]||(F[tz]=new Intl.DateTimeFormat('en-GB',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})), p={}; f.formatToParts(new Date(t)).forEach(function(x){ p[x.type]=+x.value; }); return Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute); }
function beza(tz,t){ return (bhg(tz,t)-Math.floor(t/MIN)*MIN)/MIN; }          // minit dari UTC
function iso(ms){ return new Date(ms).toISOString().slice(0,10); }
function hariServer(t){ return iso(bhg(SRV,t)); }
function tambah(d,n){ return iso(Date.parse(d+'T00:00:00Z')+n*HARI); }
function paskah(y){ var a=y%19,b=Math.floor(y/100),c=y%100,d=b>>2,e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=c>>2,k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),n=h+l-7*m+114; return iso(Date.UTC(y,Math.floor(n/31)-1,n%31+1)); }
function tutup(d){                                                            // sebab market tutup, atau '' kalau buka
  var w=new Date(d+'T00:00:00Z').getUTCDay(), md=d.slice(5);
  if(w===0||w===6) return 'hujung minggu';
  if(md==='12-25'||(w===1&&md==='12-26')||(w===5&&md==='12-24')) return 'cuti Krismas';
  if(md==='01-01'||(w===1&&md==='01-02')) return 'cuti Tahun Baru';
  if(d===tambah(paskah(+d.slice(0,4)),-2)) return 'cuti Good Friday';
  return '';
}
function jadual(d){
  var tgh=Date.parse(d+'T12:00:00Z'), o=beza(SRV,tgh), us=beza(NY,tgh)===-240;
  var j=o===180?['01:00','09:15','10:15']:us?['00:00','08:15','09:15']:['01:00','11:15','12:15'];
  function m(h){ return Date.parse(d+'T'+h+':00Z')-o*MIN; }
  return {d:d, sv:j, t:j.map(m), gmt:o/60};
}
function buka(d){ for(var i=0;i<10&&tutup(d);i++) d=tambah(d,1); return d; }
function jamMY(t){ var x=new Date(bhg(MY,t)), h=x.getUTCHours(), m=x.getUTCMinutes(); return (h%12||12)+':'+('0'+m).slice(-2)+' '+(h<12?'pagi':h<14?'tghari':h<19?'petang':'malam'); }
function tarikh(d){ var x=new Date(d+'T00:00:00Z'); return HR[x.getUTCDay()]+', '+x.getUTCDate()+' '+BL[x.getUTCMonth()]; }
function lagi(ms){ var m=Math.ceil(ms/MIN), h=Math.floor(m/60), dd=Math.floor(h/24); return dd?dd+' hari '+(h%24?h%24+' jam':''):h?h+' jam '+(m%60?m%60+' min':''):m+' min'; }
// ---------- catatan robot ----------
function masa(c){ if(!c||c.v==null) return ''; var v=c.v, m; if(Array.isArray(v)) return ('0'+v[0]).slice(-2)+':'+('0'+v[1]).slice(-2);
  m=/^Date\(\d+,\d+,\d+,(\d+),(\d+)/.exec(v)||/(\d{1,2}):(\d{2})/.exec(c.f||v); return m?('0'+m[1]).slice(-2)+':'+('0'+m[2]).slice(-2):''; }
function tkh(c){ if(!c||c.v==null) return ''; var m=/^Date\((\d+),(\d+),(\d+)/.exec(c.v); if(m) return iso(Date.UTC(+m[1],+m[2],+m[3])); m=/(\d{4})[-.\/](\d{2})[-.\/](\d{2})/.exec(c.v); return m?m[1]+'-'+m[2]+'-'+m[3]:''; }
function baca(tx){                                                            // teks gviz -> {tarikh: catatan}; baris paling bawah menang
  var tb=JSON.parse(tx.slice(tx.indexOf('{'),tx.lastIndexOf('}')+1)).table, nm=tb.cols.map(function(c){ return String(c.label||'').trim(); }), k={}, out={};
  ['Tarikh','Open_Server','PO1_Server','High_PO1','PO2_Server','High_PO2'].forEach(function(n){ k[n]=nm.indexOf(n); if(k[n]<0) throw new Error('Log EA: kolum '+n+' tiada'); });
  tb.rows.forEach(function(r){ var c=r.c||[], d=tkh(c[k.Tarikh]); if(!d) return;
    out[d]={d:d,sv:[masa(c[k.Open_Server]),masa(c[k.PO1_Server]),masa(c[k.PO2_Server])],h:[c[k.High_PO1]&&c[k.High_PO1].v,c[k.High_PO2]&&c[k.High_PO2].v]}; });
  return out;
}
function semak(l){                                                            // [] = betul; kalau tak, senarai yang lain dari jadual
  var j=jadual(l.d), nm=['Open','Kiraan 1','Kiraan 2'], x=[];
  j.sv.forEach(function(s,i){ if(l.sv[i]!==s) x.push(nm[i]+' robot '+(l.sv[i]||'kosong')+', patut '+s+' server'); });
  [0,1].forEach(function(i){ if(typeof l.h[i]!=='number') x.push('High kiraan '+(i+1)+' kosong'); });
  return x;
}
// ---------- paparan ----------
var LOG=null, GAGAL=false;
function esc(s){ return String(s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
function robot(kini,hari,j){
  var ada=LOG&&Object.keys(LOG).filter(function(d){ return d<=hari; }).sort(), akhir=ada&&ada.length?LOG[ada[ada.length-1]]:null, h='';
  if(!LOG) return GAGAL?'Catatan robot tak dapat dibaca sekarang. Jadual di atas tetap betul.':'Tengah baca catatan robot...';
  if(!(akhir&&akhir.d===hari)&&!tutup(hari)){
    h=kini<j.t[2]+10*MIN?'Robot hantar kiraan hari ni lepas <b>'+jamMY(j.t[2]+MIN)+'</b>.<br>':'<span class="wkEr">Robot belum hantar kiraan hari ni.</span> Semak MT5 dan laptop.<br>';
  }
  if(!akhir) return h+'Belum ada catatan robot.';
  var x=semak(akhir), nm=akhir.d===hari?'hari ni':'terakhir ('+esc(tarikh(akhir.d))+')';
  h+=x.length?'<span class="wkEr">✕ Kiraan robot '+nm+' lain dari jadual</span><br>'+x.map(esc).join('<br>')
    :'<span class="wkOk">✓ Masa kiraan robot '+nm+' betul</span><br>'+[0,1].map(function(i){ return akhir.sv[i+1]+' server, High <b>'+akhir.h[i].toFixed(2)+'</b>'; }).join('<br>');
  return h;
}
function html(kini){
  var hari=hariServer(kini), sb=tutup(hari), d=buka(hari), j=jadual(d), nm=['Market open','Robot ambil kiraan&nbsp;1','Robot ambil kiraan&nbsp;2'];
  var dp=j.t[0]>kini, h='<div class="wkH"><b>Waktu market XM</b><span>'+(sb?'':'Hari ni, ')+tarikh(d)+'</span></div>';
  if(sb) h+='<p class="wkTutup"><b>Market tengah tutup</b> ('+sb+'). Open semula '+tarikh(d)+', '+jamMY(j.t[0])+'.</p>';
  h+='<table><thead><tr><th></th><th>Malaysia</th><th>Server XM</th></tr></thead><tbody>'+j.sv.map(function(s,i){
    var ket=j.t[i]>kini?(i&&dp?'High M1':(i?'High M1, ':'')+lagi(j.t[i]-kini)+' lagi'):(i?'High M1, dah lepas':'Dah open');
    return '<tr><td>'+nm[i]+'<small>'+ket+'</small></td><td class="my">'+jamMY(j.t[i])+'</td><td class="sv">'+s+'</td></tr>'; }).join('')+'</tbody></table>';
  return h+'<div class="wkR">'+robot(kini,hari,j)+'</div>';
}
if(typeof module!=='undefined'&&module.exports){ module.exports={jadual:jadual,tutup:tutup,buka:buka,baca:baca,semak:semak,jamMY:jamMY,hariServer:hariServer}; return; }
root.KGW={tutup:tutup,jadual:jadual,buka:buka,tambah:tambah,hariServer:hariServer,jamMY:jamMY};   // notis.js guna jadual yang sama
   // carta.js guna senarai cuti yang sama
var D=document, el=null, lama='', sejak=0;
function lukis(){ if(!el) return; var h=html(Date.now()); if(h!==lama){ lama=h; el.innerHTML=h; } }
function ambil(){
  var s=D.getElementById('sid'), id=s&&s.value.trim(); if(!id||Date.now()-sejak<5*MIN) return; sejak=Date.now();
  fetch('https://docs.google.com/spreadsheets/d/'+encodeURIComponent(id)+'/gviz/tq?tqx=out:json&headers=1&sheet='+encodeURIComponent('Log EA'),{cache:'no-store'})
    .then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.text(); }).then(function(t){ LOG=baca(t); GAGAL=false; })
    .catch(function(e){ GAGAL=true; sejak=Date.now()-4*MIN; console.warn('waktu.js',e); }).then(lukis);
}
function mula(){ var p=D.getElementById('pane-home'); if(!p||el) return; el=D.createElement('div'); el.className='card'; el.id='wkt'; p.insertBefore(el,p.firstChild); lukis(); ambil(); }
mula();
setInterval(function(){ if(!D.hidden){ lukis(); ambil(); } },20000);
D.addEventListener('visibilitychange',function(){ if(!D.hidden){ lukis(); ambil(); } });
})(this);
