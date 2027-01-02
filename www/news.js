/* ===== KALENDAR NEWS: gaya Forex Factory (merah / oren / kuning), waktu Malaysia ===== */
(function(){
'use strict';
var G=function(i){return document.getElementById(i)};
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
var FEED='https://nfs.faireconomy.media/ff_calendar_thisweek.json', TTL=60*60e3, GAP=5*60e3, TZS='Europe/Athens', TZM='Asia/Kuala_Lumpur';
var opt={cur:ls('kg_nw_cur')||'USD',lv:(ls('kg_nw_lv')||'High,Medium,Low').split(',')}, DATA=null, SRC='', GAGAL=false, JAD=[];
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]})}
function fj(u,ms){var c=new AbortController(),t=setTimeout(function(){c.abort()},ms);return fetch(u,{signal:c.signal,cache:'no-store'}).then(function(r){clearTimeout(t);if(!r.ok)throw new Error('HTTP '+r.status);return r.json()})}
function NATIF(){try{return window.kgIsNative&&kgIsNative()&&window.kgPlug&&kgPlug('CapacitorHttp')}catch(e){return null}}
async function natif(u){var r=await Promise.race([NATIF().get({url:u,connectTimeout:12000,readTimeout:12000}),new Promise(function(_,x){setTimeout(function(){x(new Error('lambat'))},15000)})]);
  if(!r||r.status!==200)throw new Error('HTTP '+(r&&r.status));return typeof r.data==='string'?JSON.parse(r.data):r.data}
function cache(){try{return JSON.parse(ls('kg_news_cache')||'null')}catch(e){return null}}
function save(ev,src){DATA=ev;SRC=src;ls('kg_news_cache',JSON.stringify({t:Date.now(),src:src,events:ev}));return ev}
async function load(force){
  var c=cache(), now=Date.now();
  function old(){var age=now-c.t,h=Math.max(1,Math.round(age/3600e3));DATA=c.events;SRC=age<TTL?c.src+' (simpanan)':c.src+' (lama '+(h>=48?Math.round(h/24)+' hari':h+' jam')+')'}
  if(!force&&c&&now-c.t<TTL){DATA=c.events;SRC=c.src+' (simpanan)';return}                                   /* feed ForexFactory cuma dikemas kini sejam sekali */
  var why=[],r,gap=now-(+ls('kg_news_try')||0),canDirect=gap>=GAP;
  if(canDirect&&NATIF()){ls('kg_news_try',String(now));canDirect=false;                       /* 0) app Android: terus dari Forex Factory ikut sambungan native (tak kena sekat CORS) */
    try{r=await natif(FEED);if(Array.isArray(r)&&r.length){save(r,'Forex Factory');return}why.push('native: bukan senarai')}catch(e){why.push('native: '+String(e&&e.message).slice(0,40))}}
  var su=(ls('kg_sync_url')||'').trim(),stk=(ls('kg_sync_token')||'').trim();
  if(su&&stk){try{r=await fj(su+(su.indexOf('?')<0?'?':'&')+'action=news&token='+encodeURIComponent(stk),30000);                       /* 1) Apps Script kau: satu tempat sahaja yang minta dari ForexFactory */
    if(r&&Array.isArray(r.events)){save(r.events,'Apps Script'+(r.stale?' (salinan lama)':''));return}
    why.push('Apps Script: '+((r&&(r.error||''))||'tiada data')+((r&&r.why)?' ('+String(r.why).slice(0,90)+')':''))}catch(e){why.push('Apps Script: '+String(e.message).slice(0,40))}}
  else why.push('Apps Script belum diisi (Lain-lain → Simpan online)');
  try{var b=(ls('kg_termux')||'http://localhost:8766').replace(/\/+$/,'');r=await fj(b+'/api/news',15000);if(r&&Array.isArray(r.events)){save(r.events,'Termux');return}why.push('Termux: tiada data')}catch(e){why.push('Termux tak sambung')}   /* 2) Termux */
  if(canDirect){
    ls('kg_news_try',String(now));
    var tries=[['terus',FEED],['proksi 1','https://api.allorigins.win/raw?url='+encodeURIComponent(FEED)],['proksi 2','https://corsproxy.io/?'+encodeURIComponent(FEED)]];   /* 3) terus (selalunya disekat CORS), lepas tu proksi awam */
    for(var k=0;k<tries.length;k++){try{r=await fj(tries[k][1],12000);if(Array.isArray(r)&&r.length){save(r,k?'Forex Factory (via '+tries[k][0]+')':'Forex Factory');return}why.push(tries[k][0]+': bukan senarai')}catch(e){why.push(tries[k][0]+': disekat / had kadar')}}
  } else why.push('cuba terus ditangguh '+Math.ceil((GAP-gap)/60000)+' min (elak disekat ForexFactory)');
  ls('kg_news_why',why.join(' | '));
  if(c){old();return}
  throw new Error('tiada sumber news boleh dicapai ['+why.join(' | ')+']')
}
function key(d,tz){return new Intl.DateTimeFormat('en-CA',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit'}).format(d)}
function hm(d,tz){return new Intl.DateTimeFormat('en-GB',{timeZone:tz,hour:'2-digit',minute:'2-digit',hour12:false}).format(d)}
function rel(ms){var m=Math.round(ms/60000),a=Math.abs(m),t=a>=60?Math.floor(a/60)+'j '+(a%60?(a%60)+'m':''):a+'m';return m>=0?'dalam '+t.trim():t.trim()+' lalu'}
function norm(e){var d=new Date(e.date);return d&&!isNaN(d)?{t:d,title:e.title||'',cur:e.country||'',imp:e.impact||'',fc:e.forecast||'',pv:e.previous||''}:null}
/* minggu depan: Forex Factory tak bagi dalam feed percuma, jadi guna jadual rasmi (jadual-news.json, masa New York) */
var JURL='https://hamzahkojai.github.io/Kiraan/kiraan-gold/jadual-news.json';
function et(d,h){var t=Date.parse(d+'T'+h+':00Z');for(var o=4;o<6;o++){var x=new Date(t+o*3600e3);if(key(x,'America/New_York')===d&&hm(x,'America/New_York')===h)return x}return new Date(t+5*3600e3)}
function jadual(){function ada(j){if(!j||!Array.isArray(j.events)||!j.events.length)throw new Error('jadual');
    JAD=j.events.map(function(e){return {t:et(e[0],e[1]),title:e[4],cur:e[2],imp:e[3],fc:'',pv:'',dpn:true}})}
  return fj('jadual-news.json',8000).then(ada).catch(function(){}).then(function(){if(JAD.length)render();return fj(JURL+'?d='+key(new Date(),TZM),8000)}).then(ada).catch(function(){}).then(function(){if(JAD.length){render();pinLine();window.dispatchEvent(new Event('kg-news'))}})}
function batas(ff){   // Ahad 00:00 New York selepas minggu dalam feed
  if(!ff.length)return new Date(0);
  var k=key(ff[ff.length-1].t,'America/New_York'),d=new Date(k+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+7-d.getUTCDay());return et(d.toISOString().slice(0,10),'00:00')}
function events(){var ff=(DATA||[]).map(norm).filter(Boolean).sort(function(a,b){return a.t-b.t}),b=batas(ff),mula=Math.max(+b,Date.now()-15*60000),had=mula+7*864e5;
  return ff.concat(JAD.filter(function(e){return e.t>=mula&&e.t<had}).sort(function(a,b){return a.t-b.t}))}
function wanted(e){
  if(opt.cur==='USD'&&e.cur!=='USD')return false;
  return e.imp==='Holiday'||opt.lv.indexOf(e.imp)>=0}
var CLS={High:'im-h',Medium:'im-m',Low:'im-l',Holiday:'im-c'}, NAMA={High:'merah',Medium:'oren',Low:'kuning'};
var HARI=['Ahad','Isnin','Selasa','Rabu','Khamis','Jumaat','Sabtu'], BLN=['Jan','Feb','Mac','Apr','Mei','Jun','Jul','Ogos','Sep','Okt','Nov','Dis'];
function cdTxt(ms){var m=Math.max(0,Math.round(ms/60000)),h=Math.floor(m/60),d=Math.floor(h/24);return d?d+' hari '+(h%24?(h%24)+' jam':''):h?h+' jam '+(m%60?(m%60)+' min':''):m+' min'}
function jam(d){var p=hm(d,TZM).split(':'),h=+p[0];return (h%12||12)+':'+p[1]+(h<12?'am':'pm')}
function tajuk(k,today,tom){var p=k.split('-'),d=new Date(Date.UTC(+p[0],p[1]-1,+p[2]));return '<b>'+HARI[d.getUTCDay()]+', '+(+p[2])+' '+BLN[p[1]-1]+'</b>'+(k===today?'<em>Hari ni</em>':k===tom?'<em class="e">Esok</em>':'')}
function baris(e,now,sama,nx){
  var cuti=e.imp==='Holiday', d=e.t-now, lepas=!cuti&&d<-15*60000, kini=!cuti&&!lepas&&d<=15*60000, seterus=nx&&+e.t===+nx.t;
  var ak=e.ac?'<span class="ac">Keluar <b>'+esc(e.ac)+'</b></span>':'';
  return '<div class="nwR '+(CLS[e.imp]||'im-c')+(lepas?' past':'')+(sama?' sm':'')+(kini?' now':'')+'" data-t="'+(+e.t)+'"'+(cuti?'':' role="button" tabindex="0" aria-expanded="false"')+'>'+
    '<div class="tm">'+(sama?'':(seterus?'<i class="nx"></i>':'')+(cuti?'Cuti':jam(e.t)))+'</div><div class="cu">'+esc(e.cur)+'</div><span class="nwF '+(CLS[e.imp]||'im-c')+'"></span>'+
    '<div class="bd"><div class="ti">'+esc(e.title)+'</div>'+
    ((ak||e.fc||e.pv)?'<div class="fp">'+ak+(e.fc?'<span>Ramalan <b>'+esc(e.fc)+'</b></span>':'')+(e.pv?'<span>Sebelum <b>'+esc(e.pv)+'</b></span>':'')+'</div>':'')+
    (cuti?'':'<div class="mr">'+hm(e.t,TZS)+' masa server MT5 · '+(kini?'sekarang':lepas?'dah keluar':cdTxt(d)+' lagi')+'</div>')+'</div></div>'}
var BUKA={}, LEPAS=false;
function render(){
  var L=G('kgNwList'); if(!L) return; var now=new Date(),today=key(now,TZM),tom=key(new Date(+now+864e5),TZM);
  document.querySelectorAll('.kgNwChip').forEach(function(b){var on=b.dataset.k==='lv'?opt.lv.indexOf(b.dataset.v)>=0:opt.cur==='USD';b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  G('kgNwSrc').textContent=DATA?(SRC?'Sumber: '+SRC:''):GAGAL?'Forex Factory tak dapat dicapai':'';
  if(!DATA&&!GAGAL) return;
  var all=events(), ev=all.filter(wanted), hari={}, akhir=today;
  all.forEach(function(e){if(e.dpn)return;var k=key(e.t,TZM);if(k>akhir)akhir=k});
  ev.forEach(function(e){var k=key(e.t,TZM);(hari[k]=hari[k]||[]).push(e)});
  var dpn=ev.filter(function(e){return e.imp!=='Holiday'&&e.t-now>=-15*60000}), nx=dpn[0], h='';
  if(!opt.lv.length) h+='<div class="nwEmpty">Pilih sekurang-kurangnya satu warna di atas.</div>';
  if(nx){var sm=dpn.filter(function(e){return +e.t===+nx.t}), kuat=sm.filter(function(e){return /^Non-Farm/.test(e.title)})[0]||sm.filter(function(e){return e.imp==='High'})[0]||sm.filter(function(e){return e.imp==='Medium'})[0]||nx, d=nx.t-now;
    h+='<div class="nwNext '+CLS[kuat.imp]+'"><span class="nwF '+CLS[kuat.imp]+'"></span><div><b>'+esc(kuat.title)+'</b><small>'+esc(kuat.cur)+' · '+jam(kuat.t)+(sm.length>1?' · '+(sm.length-1)+' lagi serentak':'')+'</small></div><strong>'+(d>0?cdTxt(d):'Sekarang')+'</strong></div>'}
  function blok(k){var r=hari[k]||[],pt=0,o='<div class="nwD'+(k===today?' td':'')+(r.length?'':' ks')+'"><div class="nwDH">'+tajuk(k,today,tom)+(r.length?'':'<span>tiada news</span>')+'</div>';
    r.sort(function(a,b){return (b.imp==='Holiday')-(a.imp==='Holiday')||a.t-b.t});
    r.forEach(function(e){var c=e.imp==='Holiday';o+=baris(e,now,!c&&+e.t===pt,nx);pt=c?0:+e.t});return o+'</div>'}
  var lama=Object.keys(hari).filter(function(k){return k<today}).sort();
  if(lama.length) h+='<details class="nwOld"'+(LEPAS?' open':'')+'><summary>Hari yang dah lepas ('+lama.length+')</summary>'+lama.map(blok).join('')+'</details>';
  if(DATA) for(var t=Date.parse(today+'T00:00:00Z'),z=Date.parse(akhir+'T00:00:00Z');t<=z;t+=864e5) h+=blok(new Date(t).toISOString().slice(0,10));
  var dp=Object.keys(hari).filter(function(k){return DATA?k>akhir:k>=today}).sort();
  if(dp.length) h+='<div class="nwDpn"><b>'+(DATA?'Minggu depan':'Jadual 7 hari')+'</b><small>'+(DATA?'Jadual awal USD. Ramalan masuk hari Ahad.':'Jadual rasmi USD sahaja, tanpa ramalan. Tekan butang muat semula untuk cuba lagi.')+'</small></div>'+dp.map(blok).join('');
  else if(!DATA) h+='<div class="nwEmpty">Tak dapat muat news. Semak internet, lepas tu tekan butang muat semula.</div>';
  L.innerHTML=h;
  L.querySelectorAll('.nwR[role]').forEach(function(r){var id=r.dataset.t+r.querySelector('.ti').textContent;
    function set(v){r.classList.toggle('op',v);r.setAttribute('aria-expanded',v)} if(BUKA[id]) set(true);
    r.onclick=function(){BUKA[id]=!BUKA[id];set(BUKA[id])}; r.onkeydown=function(x){if(x.key==='Enter'||x.key===' '){x.preventDefault();r.onclick()}}});
  var od=L.querySelector('.nwOld'); if(od) od.ontoggle=function(){LEPAS=od.open};
}
function pinLine(){
  var el=G('kgPinNews'); if(!el) return;
  var now=new Date(),nx=events().filter(function(e){return e.cur==='USD'&&e.imp==='High'&&(e.t-now)>=-30*60000&&(e.t-now)<=8*3600e3})[0];
  if(!nx){el.style.display='none';return}
  var diff=nx.t-now,hot=diff<=60*60000;
  el.style.display='block';el.style.color=hot?'#ff5c6c':'var(--gold)';el.innerHTML='📰 '+hm(nx.t,TZS)+' USD '+esc(nx.title)+' · <b>'+rel(diff)+'</b>'}
async function refresh(force){
  var L=G('kgNwList'); if(L&&!DATA)L.innerHTML='<div class="nwEmpty">Memuat…</div>';
  try{await load(force);GAGAL=false}catch(e){GAGAL=true}   /* senarai tak dapat: tunjuk jadual rasmi, jangan biar kosong */
  render();pinLine();window.dispatchEvent(new Event('kg-news'))
}
document.querySelectorAll('.kgNwChip').forEach(function(b){b.onclick=function(){var k=b.dataset.k,v=b.dataset.v;
  if(k==='cur')opt.cur=opt.cur==='USD'?'ALL':'USD';else{var ix=opt.lv.indexOf(v);if(ix>=0)opt.lv.splice(ix,1);else opt.lv.push(v)}
  ls('kg_nw_cur',opt.cur);ls('kg_nw_lv',opt.lv.join(','));render()}});
var ub=G('kgNwUse');
if(ub)ub.onclick=function(){
  var m=G('kgNwPmsg'),t=(G('kgNwPaste').value||'').trim();
  try{var j=JSON.parse(t);if(!Array.isArray(j)||!j.length||!j[0].title||!j[0].date)throw new Error('format');
    save(j,'Manual (tampal)');m.style.color='var(--grn)';m.textContent='✅ '+j.length+' event disimpan';G('kgNwPaste').value='';render();pinLine()}
  catch(e){m.style.color='var(--red)';m.textContent='❌ Bukan feed yang sah. Salin keseluruhan teks, bermula [{'}
};
var rf=G('kgNwRef'); if(rf)rf.onclick=function(){refresh(true)};
window.kgNewsRefresh=refresh;
/* news merah USD untuk notification (notis.js): feed minggu ni, lepas tu jadual rasmi */
window.kgNewsMerah=function(){var ff=(DATA||[]).map(norm).filter(Boolean).sort(function(a,b){return a.t-b.t}),b=batas(ff);
  return ff.concat(JAD.filter(function(e){return e.t>=b})).filter(function(e){return e.cur==='USD'&&e.imp==='High'})};
setTimeout(function(){refresh(false);jadual()},1500);
setInterval(function(){render();pinLine()},60000);
setInterval(function(){if(!document.hidden)refresh(false)},TTL);
})();
