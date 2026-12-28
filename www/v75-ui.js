/* ===== KIRAAN VOL 75 · SKRIN =====  sambungan enjin (v75.js) ke skrin Utama, Kiraan, Test dan Sumber data */
(function(){
'use strict';
var D=document, $=function(i){return D.getElementById(i);}, V=window.V75, bulan='', diuji='';
function f2(v){ return v==null?'-':v.toFixed(2); }
function arahTag(r){ return r==='B'?'<span class="tag tb">▲</span>':r==='S'?'<span class="tag ts">▼</span>':'<span class="tag tk">…</span>'; }

/* ---- sumber data ---- */
function sumber(){
  var L=V.last(), n=V.days().length;
  $('dvs').innerHTML='<span class="st ok">✅ '+n+' hari · sampai '+V.nice(L.d)+' '+V.hm(L.s)+' server</span>';
  $('ss1').innerHTML='<span class="st ok">✅ '+Object.keys(SB).length+' beza · guna High M15</span>';
  $('vPo').value=V.S.po; $('vMod').value=V.S.mod; $('vGb').value=V.S.gb;
  $('vGb').querySelector('[value=ss]').disabled=!V.nSS();
  $('vGb').querySelector('[value=ss]').textContent='Screenshot MT5 aku'+(V.nSS()?' ('+V.nSS()+' gambar)':' (belum dimasukkan)');
}
/* ---- kira semula semuanya, kekal pada tarikh yang dipilih ---- */
window.v75Guna=function(tarikh){
  DRV=V.drv(); DRV_M1={}; SB=V.beza();
  V.days().forEach(function(d){ H[d]={d:V.arah(d)}; });
  var ds=Object.keys(SB).sort().reverse(), sel=$('dt'); sel.innerHTML='<option value="">— pilih —</option>';
  ds.forEach(function(d){ var o=D.createElement('option'); o.value=d; o.textContent=d+'  (beza '+SB[d]+')'; sel.appendChild(o); });
  buildDtList(); sumber(); diuji='';
  var d=tarikh&&SB[tarikh]!=null?tarikh:ds[0]; if(d) pilih(d); kiraan(); if($('pane-plan').style.display!=='none') test(); };
function pilih(d){ var s=$('dt'); s.value=d; $('dtTriggerLabel').innerHTML=d+' <b style="color:var(--gold)">· beza '+SB[d]+'</b>'; $('dtTriggerLabel').style.color='var(--txt)'; $('dtCal').style.display='none'; s.onchange({target:s}); $('go').click(); }
window.v75Pilih=pilih;

/* ---- tab Kiraan ---- */
function kiraan(){
  var d=$('dt').value||V.last().d, k=V.kira(d), p=V.po(), a=V.hm(p.a), b=V.hm(p.b);
  $('kTajuk').textContent='Kiraan '+V.nice(d);
  if(!k) $('kHari').innerHTML='<div class="h">Beza hari ni belum keluar. Tunggu candle '+b+' server ('+V.my(p.b)+' Malaysia) tutup.</div>';
  else {
    var kc=k.raw, m=V.S.mod, ayat=m==='asal'?(kc<10?f2(kc)+' bawah 10, jadi × 10':f2(kc)+' cukup 10, jadi guna terus'):m==='normal'?(kc>10?f2(kc)+' lebih 10, jadi ÷ 10':kc<1?f2(kc)+' bawah 1, jadi × 10':'guna terus'):'guna terus';
    $('kHari').innerHTML='<div class="kDua"><div><span>High '+a+'</span><b class="num">'+f2(k.a)+'</b></div><div><span>High '+b+'</span><b class="num">'+f2(k.b)+'</b></div></div>'+
      '<div class="kBz"><span>Beza</span><b class="num">'+k.beza+'</b><small>'+ayat+'</small></div>'+
      '<table class="kTb"><thead><tr><th>Paras PO</th><th>'+a+'</th><th>'+b+'</th></tr></thead><tbody>'+
      [['Atas','atas','bawah + 24.4'],['Tengah','tengah','bawah + 10.2'],['Bawah','bawah','High − 15.6']].map(function(x){ return '<tr><td>'+x[0]+' <small>'+x[2]+'</small></td><td class="num">'+f2(k.pa[x[1]])+'</td><td class="num">'+f2(k.pb[x[1]])+'</td></tr>'; }).join('')+'</tbody></table>'; }
  $('kJam').innerHTML='Market V75 bermula 00:00 server = 06:00 Malaysia, jadi ikut formula kau: PO <b>'+a+'</b> dan <b>'+b+'</b> server ('+V.my(p.a)+' dan '+V.my(p.b)+' Malaysia).';
  if(V.S.po!=='0815') $('kJam').innerHTML='Kau pilih jam PO <b>'+a+'</b> dan <b>'+b+'</b> server ('+V.my(p.a)+' dan '+V.my(p.b)+' Malaysia).';
  var bs=[]; V.days().forEach(function(x){ if(!V.kira(x)&&x!==V.last().d) return; var y=x.slice(0,7); if(bs[bs.length-1]!==y) bs.push(y); }); if(bs.indexOf(bulan)<0) bulan=d.slice(0,7);
  $('kBln').innerHTML=bs.slice().reverse().map(function(x){ return '<option value="'+x+'"'+(x===bulan?' selected':'')+'>'+V.nice(x+'-01').slice(2)+'</option>'; }).join('');
  $('kSen').innerHTML='<thead><tr><th>Tarikh</th><th>'+a+'</th><th>'+b+'</th><th>Beza</th><th></th></tr></thead><tbody>'+V.days().filter(function(x){return x.slice(0,7)===bulan&&(V.kira(x)||x===V.last().d);}).reverse().map(function(x){ var q=V.kira(x); return '<tr data-d="'+x+'"'+(x===d?' class="on"':'')+'><td>'+x.slice(8)+'/'+x.slice(5,7)+'</td><td class="num">'+(q?f2(q.a):'-')+'</td><td class="num">'+(q?f2(q.b):'-')+'</td><td class="num bz">'+(q?q.beza:'-')+'</td><td>'+arahTag(V.arah(x))+'</td></tr>'; }).join('')+'</tbody>';
}
$('kBln').onchange=function(){ bulan=this.value; kiraan(); };
$('kSen').addEventListener('click',function(e){ var r=e.target.closest('tr[data-d]'); if(!r||SB[r.dataset.d]==null) return; pilih(r.dataset.d); D.querySelector('.bnavBtn[data-pane="pane-home"]').click(); });
$('kSalin').onclick=function(){
  var p=V.po(), t='Tarikh\tHigh '+V.hm(p.a)+'\tHigh '+V.hm(p.b)+'\tBeza mentah\tBeza\tArah lepas '+V.lbl()+'\n'+V.days().map(function(x){ var q=V.kira(x), r=V.arah(x); return q?[x,q.a,q.b,q.raw,q.beza,r==='B'?'NAIK':r==='S'?'TURUN':''].join('\t'):null; }).filter(Boolean).join('\n');
  navigator.clipboard.writeText(t).then(function(){ kgNote('✅ Semua '+Object.keys(SB).length+' hari dah disalin. Buka Google Sheet dan tampal.'); }).catch(function(){ alert('Browser tak bagi salin. Cuba buka app dalam Chrome.'); }); };

/* ---- tab Test ---- */
function pc(w,n){ return n?w/n*100:0; }
function test(){
  var key=[V.S.po,V.S.mod,V.last().d].join(); if(diuji===key) return; diuji=key; $('tBesar').innerHTML='<div class="h">Mengira…</div>';
  setTimeout(function(){
    var u=V.uji(), P=pc(u.w,u.n), j=1.96*Math.sqrt(.25/Math.max(1,u.n))*100, luar=P>50+j, F=pc(u.fw,u.fn);
    $('tBesar').innerHTML='<b class="num">'+P.toFixed(1)+'%</b><span>'+u.w+' betul daripada '+u.n+' hari</span><p>'+(u.n<100?'Baru '+u.n+' hari boleh diuji, terlalu sikit untuk buat kesimpulan.':luar?'Lebih tinggi daripada julat teka syiling.':P<50-j?'Lebih rendah daripada julat teka syiling.':'Sama macam teka syiling.')+' Untuk '+u.n+' hari, teka syiling biasanya dapat '+(50-j).toFixed(1)+'% hingga '+(50+j).toFixed(1)+'%.</p>';
    $('tBar').innerHTML=u.bk.map(function(q,i){ var x=pc(q[0],q[1]); return '<div class="tR"><span class="num">0.'+i+'</span><i><em style="width:'+x+'%"></em></i><b class="num">'+x.toFixed(0)+'%</b><small class="num">'+q[0]+'/'+q[1]+'</small></div>'; }).join('');
    var rn=Math.max(1,Math.round(u.bk.reduce(function(t,q){return t+q[1];},0)/10)), rj=Math.min(50,Math.round(196*Math.sqrt(.25/rn))); $('tCap').textContent='Garis tengah ialah 50%. Setiap baris ada lebih kurang '+rn+' hari sahaja, jadi '+(50-rj)+'% hingga '+(50+rj)+'% masih julat teka syiling. Bila tengok 10 baris sekali, satu dua terkeluar sikit memang biasa.';
    $('tForm').innerHTML='<b class="num">'+F.toFixed(1)+'%</b><span>'+u.fw+' betul daripada '+u.fn+' hari</span>';
    $('tBln').innerHTML=Object.keys(u.bl).sort().reverse().map(function(m){ var q=u.bl[m], x=pc(q[0],q[1]); return '<div class="tR"><span>'+V.nice(m+'-01').slice(2)+'</span><i><em style="width:'+x+'%"></em></i><b class="num">'+x.toFixed(0)+'%</b><small class="num">'+q[0]+'/'+q[1]+'</small></div>'; }).join('');
    $('tLbl').textContent=V.lbl();
  },40); }
$('kgNav').addEventListener('click',test);
$('navKira').addEventListener('click',kiraan);

/* ---- tukar tetapan & masukkan fail ---- */
[['vPo','po'],['vMod','mod'],['vGb','gb']].forEach(function(x){ $(x[0]).onchange=function(){ V.set(x[1],this.value); $('bzIn').value=''; v75Guna($('dt').value); }; });
$('vFail').onchange=async function(){
  var fs=[].slice.call(this.files||[]); if(!fs.length) return; $('dvsM1').textContent='⏳ Membaca '+fs.length+' fail…';
  try{ var o=await V.masuk(fs); $('dvsM1').textContent=''; o.forEach(function(t){ var e=D.createElement('div'); e.textContent=t; $('dvsM1').appendChild(e); }); v75Guna(); }
  catch(e){ $('dvsM1').textContent='❌ '+e.message; } this.value=''; };

/* Android selalu kelabukan fail .csv kalau jenis fail dihadkan */
if(/Android/i.test(navigator.userAgent)) $('vFail').removeAttribute('accept');

/* ---- candle baru masuk live: beza hari baru terus keluar, tak kacau apa yang kau tengah buka ---- */
window.v75Baru=function(){ var b=V.beza(), lama=Object.keys(SB).sort().pop(), baru=Object.keys(b).sort().pop(), sibuk=D.querySelector('#vs.on')||(window.BUKU&&BUKU.buka&&BUKU.buka());
  DRV=V.drv(); V.days().forEach(function(d){ H[d]={d:V.arah(d)}; }); if(baru!==lama&&!sibuk&&(!$('dt').value||$('dt').value===lama)){ v75Guna(baru); return; } SB=b; sumber(); if($('pane-kira').style.display!=='none') kiraan();
  if(!sibuk&&CURDATE===V.last().d&&IMGURL) { var u=V.hariIni(CURDATE); if(u){ IMGURL=u; $('ss').src=u; } } };

/* ---- mula ---- */
$('dtTriggerLabel').textContent='Memuat data V75…';
V.mula(function(n){ $('dtTriggerLabel').textContent='Memuat data V75… '+(n/1048576).toFixed(1)+' MB'; }).then(function(){ v75Guna(); V.live&&V.live.mula(); }).catch(function(e){ $('dtTriggerLabel').textContent='Data tak dapat dimuat'; $('dvs').innerHTML='<span class="st er">❌ '+String(e.message).replace(/[<&]/g,'')+'</span>'; });
})();
