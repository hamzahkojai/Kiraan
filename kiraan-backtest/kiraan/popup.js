/* ===== POPUP =====
   TANYA(o)  : "betul ke nak buang?" sebelum padam. Pulangkan Promise<true/false>.
   KEMAS     : update app dari dalam app (Android sahaja). Semak Releases di GitHub, muat turun APK, buka pemasang Android.
   Kod native: KemasPlugin.java */
(function(){
'use strict';
var D=document, $id=function(i){return D.getElementById(i);}, S=null, kini=null;   // kini = {tutup:fn} popup yang tengah terbuka
function esc(t){ var x=D.createElement('i'); x.textContent=String(t==null?'':t); return x.innerHTML.replace(/"/g,'&quot;'); }
function anim(){ return D.documentElement.classList.contains('anim')&&!!Element.prototype.animate; }
function ls(k,v){ try{ if(v===undefined) return localStorage.getItem(k); if(v===null) localStorage.removeItem(k); else localStorage.setItem(k,v); }catch(e){} return null; }
function bina(){ S=D.createElement('div'); S.id='kgPop'; S.innerHTML='<div class="bg"></div><div class="kt" role="alertdialog" aria-modal="true" aria-labelledby="kgPopT" aria-describedby="kgPopS"></div>'; D.body.appendChild(S);
  S.querySelector('.bg').addEventListener('click',function(){ kini&&kini.batal(); }); D.addEventListener('keydown',function(e){ if(e.key==='Escape'&&kini){ e.stopPropagation(); kini.batal(); } },true); }
function buka(html,batal){ if(!S) bina(); var k=S.querySelector('.kt'), dah=!!kini; if(D.activeElement&&D.activeElement.blur) D.activeElement.blur(); k.innerHTML=html; kini={batal:batal,t:performance.now()}; S.classList.add('on');
  if(!dah&&anim()){ S.querySelector('.bg').animate([{opacity:0},{opacity:1}],{duration:200,easing:'ease-out'}); k.animate([{opacity:0,transform:'translateY(18px) scale(.95)'},{opacity:1,transform:'none'}],{duration:360,easing:'cubic-bezier(.22,1,.36,1)'}); } return k; }
function tutup(){ if(!kini) return; kini=null; var k=S.querySelector('.kt'); function habis(){ if(!kini) S.classList.remove('on'); } if(!anim()) return habis(); S.querySelector('.bg').animate([{opacity:1},{opacity:0}],{duration:180,fill:'forwards'}).onfinish=function(){ this.cancel(); }; k.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(10px) scale(.97)'}],{duration:170,easing:'ease-in'}).onfinish=habis; }

// ---------- pengesahan ----------
window.TANYA=function(o){ return new Promise(function(z){ if(kini){ z(false); return; }
  var k=buka((o.im?'<div class="gb"><img alt="" src="'+esc(o.im)+'"></div>':'')+'<div class="is"><h3 id="kgPopT">'+esc(o.t)+'</h3><p id="kgPopS">'+(o.s||'')+'</p><div class="bt"><button type="button" class="no">'+esc(o.tidak||'Tak jadi')+'</button><button type="button" class="ya bh">'+esc(o.ya||'Ya, buang')+'</button></div></div>',function(){ jawab(false); }), sudah=false, t0=performance.now();
  function jawab(v){ if(sudah) return; sudah=true; tutup(); z(v); }
  var im=k.querySelector('.gb img'); if(im) im.onerror=function(){ im.parentNode.remove(); };
  k.querySelector('.no').onclick=function(){ jawab(false); }; k.querySelector('.ya').onclick=function(){ if(performance.now()-t0>350) jawab(true); };   // elak tertekan dua kali laju
  k.querySelector('.no').focus({preventScroll:true}); try{ navigator.vibrate&&navigator.vibrate(10); }catch(_){} }); };

// ---------- update dalam app ----------
var REPO='hamzahkojai/Kiraan', FAIL='KIRAAN-BACKTEST.apk', RE=/^backtest-v(\d+(?:\.\d+)*)$/, P=null, VER='', BARU=null, semakPada=0, sibuk=false, kerja=0;
function native(){ return D.documentElement.classList.contains('native')&&(P=P||kgPlug('Kemas')); }
function banding(a,b){ var x=String(a).split('.').map(Number), y=String(b).split('.').map(Number); for(var i=0;i<4;i++) if((x[i]||0)!==(y[i]||0)) return (x[i]||0)-(y[i]||0); return 0; }
function mb(n){ return (n/1048576).toFixed(1)+' MB'; }
function link(v){ return 'https://github.com/'+REPO+'/releases/download/backtest-v'+v+'/'+FAIL; }
async function dariApi(){ var r=await fetch('https://api.github.com/repos/'+REPO+'/releases?per_page=40',{cache:'no-cache'}); if(!r.ok) throw new Error('api '+r.status); var B=null; (await r.json()).forEach(function(x){ var m=RE.exec(x.tag_name), a=(x.assets||[]).find(function(q){ return q.name===FAIL&&(!q.state||q.state==='uploaded'); }); if(!m||!a||x.draft||x.prerelease) return; if(!B||banding(m[1],B.v)>0) B={v:m[1],saiz:a.size,sha:String(a.digest||'').replace(/^sha256:/,''),nota:String(x.body||'').split(/\r?\n/).filter(function(l){ return /^- /.test(l); }).map(function(l){ return l.slice(2).trim(); }).slice(0,6)}; }); if(!B) throw new Error('tiada'); return B; }
async function dariFeed(){ var t=(await P.teks({url:'https://github.com/'+REPO+'/releases.atom'})).teks, B=null; (t.match(/\/releases\/tag\/backtest-v[\d.]+/g)||[]).forEach(function(q){ var v=q.split('backtest-v')[1]; if(!B||banding(v,B.v)>0) B={v:v,saiz:0,sha:'',nota:[]}; }); if(!B) throw new Error('tiada'); return B; }   // had API GitHub dikongsi satu rangkaian: guna suapan biasa
async function semak(manual){ if(!native()||sibuk) return null; sibuk=true; papar('Menyemak…'); try{ if(!VER) VER=(await P.info()).versi; var B; try{ B=await dariApi(); }catch(e){ B=await dariFeed(); } semakPada=Date.now(); BARU=banding(B.v,VER)>0?B:null; papar(); if(BARU){ if(manual||patut(B.v)) tunjuk(); } return BARU; }
  catch(e){ papar('Tak dapat semak. Cuba lagi bila ada internet.'); return null; } finally{ sibuk=false; } }
function patut(v){ try{ var n=JSON.parse(ls('kg_kemas_nanti')||'null'); return !n||n.v!==v||Date.now()-n.t>12*36e5; }catch(e){ return true; } }
function lapang(){ return !kini&&!D.hidden&&!$id('kgSplash')&&!$id('kgWel')&&!D.querySelector('#fvS.on,#vs.on')&&!(window.BUKU&&BUKU.state&&BUKU.state.open)&&!['kgExit','ksPanel','ksLb','imglb','lb'].some(function(i){ var e=$id(i); return e&&getComputedStyle(e).display!=='none'; }); }
function kad(t,s,isi,kiri,kanan){ return '<div class="is"><div class="hu"><img src="./icon-192.png" alt=""><div><h3 id="kgPopT">'+t+'</h3><p id="kgPopS">'+s+'</p></div></div>'+(isi||'')+'<div class="bt"><button type="button" class="no">'+kiri+'</button>'+(kanan?'<button type="button" class="ya">'+kanan+'</button>':'')+'</div></div>'; }
function pasangButang(k,a,b){ k.querySelector('.no').onclick=a; var y=k.querySelector('.ya'); if(y) y.onclick=b; }
function nanti(){ kerja++; ls('kg_kemas_mahu',null); if(BARU) ls('kg_kemas_nanti',JSON.stringify({v:BARU.v,t:Date.now()})); tutup(); papar(); }
function tunjuk(){ if(!BARU) return; if(!lapang()){ setTimeout(function(){ if(BARU&&!kini) tunjuk(); },4000); return; } var B=BARU;
  pasangButang(buka(kad('Update baru: v'+esc(B.v),'Kau guna v'+esc(VER)+(B.saiz?' · '+mb(B.saiz):''),B.nota.length?'<ul>'+B.nota.map(function(n){ return '<li>'+esc(n)+'</li>'; }).join('')+'</ul>':'','Nanti','Update'),nanti),nanti,mula); }
async function mula(){ var B=BARU, me=++kerja; if(!B) return; ls('kg_kemas_mahu',JSON.stringify({v:B.v,t:Date.now()}));
  try{ if(!(await P.izin()).ok){ if(me===kerja) izin(); return; } muat(B,me); }catch(e){ ralat(e); } }
function izin(){ pasangButang(buka(kad('Satu izin, sekali je','Android perlu kau benarkan KIRAAN BACKTEST pasang update.','<ol><li>Tekan <b>Buka tetapan</b></li><li>Hidupkan suis <b>Allow from this source</b></li><li>Tekan back, update terus jalan</li></ol>','Nanti','Buka tetapan'),nanti),nanti,async function(){ var me=kerja; try{ var r=await P.bukaIzin(); if(me!==kerja) return; if(r.ok) mula(); }catch(e){ ralat(e); } }); }
async function muat(B,me){ var k=buka(kad('Memuat turun v'+esc(B.v),'<span id="kgKmS">Menyambung…</span>','<div class="ln" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i></i></div>','Batal'),henti); function henti(){ P.batal(); nanti(); } pasangButang(k,henti); var h=null;
  try{ h=await P.addListener('maju',function(m){ var l=k.querySelector('.ln'), s=$id('kgKmS'); if(me!==kerja||!l||!s) return; var j=m.jumlah>0?m.jumlah:B.saiz, p=j?Math.min(100,m.dapat/j*100):0; l.firstChild.style.transform='scaleX('+p/100+')'; l.setAttribute('aria-valuenow',Math.round(p)); s.textContent=j?mb(m.dapat)+' / '+mb(j):mb(m.dapat); });
    await P.muat({url:link(B.v),versi:B.v,sha:B.sha}); if(me!==kerja) return; sedia(B); pasang(); }
  catch(e){ if(me===kerja) ralat(e); } finally{ try{ h&&h.remove(); }catch(_){} } }
function sedia(B){ pasangButang(buka(kad('v'+esc(B.v)+' dah sedia','Tekan <b>Update</b> dalam kotak Android, lepas tu <b>Open</b>.','','Nanti','Pasang'),nanti),nanti,pasang); }
async function pasang(){ try{ await P.pasang(); }catch(e){ ralat(e); } }
function ralat(e){ var m=String(e&&e.message||e); pasangButang(buka(kad('Update tak jadi',/404/.test(m)?'Fail update belum siap naik. Cuba lagi beberapa minit.':/sambungan|timeout|resolve|connect/i.test(m)?'Internet terputus. Cuba lagi.':esc(m),'','Tutup','Cuba lagi'),nanti),nanti,mula); }

// baris versi dalam tab Lain-lain
function papar(t){ var s=$id('kgVerS'), b=$id('kgVerB'), n=D.querySelector('.bnavBtn[data-pane=pane-lain]'); if(!s) return; $id('kgVerN').textContent=VER?'KIRAAN BACKTEST v'+VER:'KIRAAN BACKTEST'; s.textContent=t||(BARU?'v'+BARU.v+' dah keluar':'Kau dah guna versi terbaru'); b.textContent=BARU?'Update':'Semak update'; b.classList.toggle('ada',!!BARU); if(n) n.classList.toggle('kgBaru',!!BARU); }
async function hidup(){ if(!native()) return; $id('kgVerCard').style.display=''; $id('kgVerB').onclick=function(){ if(BARU) tunjuk(); else semak(true); };
  try{ VER=(await P.info()).versi; }catch(e){ return; } papar(' '); var l=ls('kg_versi'); ls('kg_versi',VER); if(l&&banding(VER,l)>0) setTimeout(function(){ kgNote('Dah guna versi baru, <b>v'+esc(VER)+'</b>'); },2600);
  var m=null; try{ m=JSON.parse(ls('kg_kemas_mahu')||'null'); }catch(e){} if(m&&banding(m.v,VER)<=0){ ls('kg_kemas_mahu',null); m=null; }
  setTimeout(async function(){ var sambung=m&&Date.now()-m.t<10*6e4; if(sambung) ls('kg_kemas_nanti',null); ls('kg_kemas_mahu',null); var b=await semak(false); if(b&&sambung) try{ if((await P.izin()).ok) mula(); }catch(e){} },2800);   // Android boleh tutup app bila izin diubah: sambung semula
  D.addEventListener('visibilitychange',function(){ if(!D.hidden&&!kini&&Date.now()-semakPada>30*6e4) semak(false); }); }
window.KEMAS={semak:semak,tunjuk:tunjuk,state:function(){ return {ver:VER,baru:BARU,buka:!!kini}; }};
window.POPUP={back:function(){ if(!kini) return false; kini.batal(); return true; }};
hidup();
})();
