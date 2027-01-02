#!/usr/bin/env python3
"""Bina app KIRAAN BACKTEST: salin Kiraan Gold (web) dan Backtest Gold, lepas tu sambungkan.

    python3 alat/bina.py <folder repo Backtest>

Hasil: kiraan/, replay/ dan sw.js. JANGAN edit fail-fail tu dengan tangan; ubah alat/tambah/ atau tampalan di bawah, lepas tu bina semula.
Dua app asal cuma dibaca. Kalau satu tampalan tak jumpa tempat dia (app asal dah berubah), binaan berhenti dengan ralat."""
import hashlib, pathlib, re, shutil, sys

A = pathlib.Path(__file__).resolve().parent
ROOT = A.parent
KG = ROOT.parent / 'kiraan-gold'
BT = pathlib.Path(sys.argv[1]).resolve()
VERSI = (A / 'VERSI').read_text().strip()


def tampal(teks, senarai, nama):
    for lama, baru in senarai:
        n = teks.count(lama)
        if n != 1:
            sys.exit(f'{nama}: dijangka 1 tempat, jumpa {n}: {lama[:90]!r}')
        teks = teks.replace(lama, baru)
    return teks


def salin_tambah(dst, *nama):
    for n in nama:
        shutil.copy(A / 'tambah' / n, dst / n)


# ---------- Kiraan ----------
K = ROOT / 'kiraan'
shutil.rmtree(K, ignore_errors=True)
shutil.copytree(KG, K, ignore=shutil.ignore_patterns('sw.js', 'manifest.json', 'screenshot-*', 'icon-512.png', 'icon-maskable-512.png'))
salin_tambah(K, 'pra.js', 'warna.js', 'kiraan-tambah.js', 'kiraan-tambah.css')

f = K / 'index.html'
t = f.read_text()
t = tampal(t, [
    ('<link rel="manifest" href="./manifest.json">', ''),
    # butang back telefon diuruskan oleh cangkerang
    ("Capacitor.registerPlugin('App'))); }catch(e){ CAPP=null; }",
     "Capacitor.registerPlugin('App'))); }catch(e){ CAPP=null; }\n    CAPP={addListener:function(){},exitApp:function(){ KBT.keluar(); }};"),
    # bar status telefon dah diberi ruang oleh cangkerang
    ("setProperty('--kg-sat','28px')", "setProperty('--kg-sat','0px')"),
    ('<script src="./waktu.js"></script>', '<script src="./waktu.js"></script>\n<script src="./warna.js"></script>\n<link rel="stylesheet" href="./kiraan-tambah.css">\n<script src="./kiraan-tambah.js"></script>'),
], 'kiraan/index.html')
t, n = re.subn(r'(<head>)', r'\1\n<script src="./pra.js" data-nama="k"></script>', t, count=1)
assert n == 1
f.write_text(t)

f = K / 'vs.js'
f.write_text(tampal(f.read_text(), [
    ('return {kunci:m.date,', 'return {hari:CURDATE,kunci:m.date,'),
    ('return {kunci:f.match,', 'return {hari:f.today,kunci:f.match,'),
    ('key:X.L[X.i].kunci,', 'key:X.L[X.i].kunci,hari:X.L[X.i].hari,L:X.L,'),
    ('window.VS={banding:', 'window.VS={itemFav:itemFav,banding:'),
], 'vs.js'))

# chart market ikut warna yang dipilih dalam Replay (warna.js). "Biru merah" dalam kad market tetap menang kalau dia pilih.
f = K / 'carta.js'
f.write_text(tampal(f.read_text(), [
    ("d=bm?'#ff5c6c':'#ff5964'; return {", "d=bm?'#ff5c6c':'#ff5964'; if(!bm) return KBW.lilin(u,d); return {"),
    ("color:'#05070d'},textColor:'#8291a8'", "color:KBW.bg()},textColor:KBW.teks()"),
    ("horzLines:{color:'rgba(138,153,179,.13)'}", "horzLines:{color:KBW.grid()}"),
    ("h.depan?'rgba(201,210,223,.28)':'rgba(232,238,247,.8)'", "KBW.cerah()?(h.depan?'rgba(40,48,62,.3)':'rgba(40,48,62,.75)'):h.depan?'rgba(201,210,223,.28)':'rgba(232,238,247,.8)'"),
    ("c.fillStyle='#8291a8';", "c.fillStyle=KBW.teks();"),
    ("gaya:function(){ if(siri) siri.applyOptions(warna()); }", "gaya:function(){ if(siri) siri.applyOptions(warna()); if(chart) chart.applyOptions({layout:{background:{type:'solid',color:KBW.bg()},textColor:KBW.teks()},grid:{horzLines:{color:KBW.grid()}}}); }"),
], 'carta.js'))

MAIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5z"/></svg>'
f = K / 'follow.js'
f.write_text(tampal(f.read_text(), [
    ('<button type="button" class="fn" data-f="nota" aria-label="', '<button type="button" class="fn kbtF" data-f="replay" aria-label="Replay hari ni">' + MAIN + '</button><button type="button" class="fn" data-f="nota" aria-label="'),
    ("case 'ikut': tukar(f,c); break;", "case 'ikut': tukar(f,c); break; case 'replay': KBX.fav(f); break;"),
    ("<div class=\"flB\">", "<div class=\"flB\"><button type=\"button\" class=\"kbtF\" data-f=\"replay\" aria-label=\"Replay hari ni\">" + MAIN + "</button>"),
], 'follow.js'))

# update dalam app Android: keluaran backtest-v... sahaja. Folder gambar pun berasingan daripada app Kiraan Gold
f = K / 'popup.js'
t = f.read_text()
assert t.count('app-v') == 4 and t.count('KIRAAN-GOLD.apk') == 1, 'popup.js berubah, semak tampalan update'
f.write_text(t.replace('app-v', 'backtest-v').replace('KIRAAN-GOLD.apk', 'KIRAAN-BACKTEST.apk'))
for f in [K / 'index.html', *K.glob('*.js')]:
    t = f.read_text()
    if 'KIRAAN GOLD' in t:
        f.write_text(t.replace('KIRAAN GOLD', 'KIRAAN BACKTEST'))

# ---------- Replay ----------
R = ROOT / 'replay'
shutil.rmtree(R, ignore_errors=True)
R.mkdir()
shutil.copy(BT / 'lightweight-charts.js', R)
salin_tambah(R, 'pra.js', 'replay-tambah.js', 'replay-tambah.css', 'replay-ui.js', 'replay-ui.css', 'warna.js', 'warna.css', 'ikon-replay.webp')
t = (BT / 'index.html').read_text()
asas = re.search(r'Backtest Gold (v[\d.]+)</div>', t).group(1)
HOOK = '''
window.BT={chart,series,reqSep,get ghost(){return ghost},get raw(){return raw},get bars(){return bars},get idx(){return idx},get open(){return open},get pend(){return pend},get closed(){return closed},get isSample(){return isSample},get baseTf(){return baseTf},get curSheet(){return curSheet},get selMode(){return selMode},
  cur,num,ls,toast,stop,run,goTime,openSheet,closeSheet,exitSel,save,segarAkaun(){showPrice();renderAcct()},segarBeza(){bezaTxt='';renderBeza()},tanyaTarikh(t){setSelFromT(t);renderDate();if(curSheet!=='sDate')openSheet('sDate');goTime(t,false);requestAnimationFrame(()=>sheetTo('dWarn'))}};
'''
LANCAR = """const WIN=3000;let w0=0,kiriQ=0;
function tetap(a){w0=a;series.setData(bars.slice(w0,idx+1));emaData()}   // jarak dari candle terakhir kekal, jadi pandangan tak melompat
function pandang(v){const ts=chart.timeScale();if(v===undefined){const r=ts.getVisibleLogicalRange();return r&&{from:r.from+w0,to:r.to+w0}}
  if(v)try{ts.setVisibleLogicalRange({from:v.from-w0,to:v.to-w0})}catch(e){}}
function lagiKiri(r){if(!r||!w0||kiriQ||r.from>300)return;kiriQ=requestAnimationFrame(()=>{kiriQ=0;const l=chart.timeScale().getVisibleLogicalRange();if(!l||!w0||l.from>300)return;
  tetap(Math.max(0,w0-WIN+Math.min(0,Math.floor(l.from))));drawMarkers();reqSep()})}   // tarik ke belakang: tambah candle lama
function kemasKiri(){if(selMode||idx-w0<WIN*2)return;const a=idx-WIN,l=chart.timeScale().getVisibleLogicalRange();if(l&&l.from+w0<a+300)return;tetap(a);drawMarkers()}
"""
t = tampal(t, [
    ('<link rel="manifest" href="manifest.webmanifest">', ''),
    ('<link rel="icon" href="icon-192.png">', ''),
    ('<link rel="apple-touch-icon" href="icon-192.png">', ''),
    ('</style>\n</head>', '</style>\n<link rel="stylesheet" href="replay-tambah.css">\n<link rel="stylesheet" href="replay-ui.css">\n<link rel="stylesheet" href="warna.css">\n</head>'),
    ("fetch('manifest.webmanifest'", "fetch('../manifest.json'"),
    ('hamzahkojai.github.io/Backtest dalam', 'hamzahkojai.github.io/Kiraan/kiraan-backtest dalam'),
    ('manifest.webmanifest ada', 'manifest.json ada'),
    ('manifest.webmanifest tak jumpa', 'manifest.json tak jumpa'),
    (f'Backtest Gold {asas}</div>', f'Kiraan Backtest {VERSI} (enjin Backtest Gold {asas})</div>'),
    # muat semula selepas update diuruskan oleh cangkerang
    ("navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!hadCtl||", "navigator.serviceWorker.addEventListener('controllerchange',()=>{return;if(!hadCtl||"),
    # beza ikut Kiraan
    ("function bezaNow(){const b=cur();if(!b)return {state:'na'};", "function bezaNow(){const b=cur();if(!b)return {state:'na'};if(window.BTX)return BTX.beza();"),
    ("approx=baseTf>1?'≈':'';", "approx=baseTf>1&&!z.kg?'≈':'';"),
    ("z.state==='wait'?'Beza 10:15':", "z.state==='wait'?'Beza '+(z.jam||'10:15'):"),
    ("renderBeza();renderNextNews()}\n", "renderBeza();renderNextNews();if(window.BTX)BTX.detik();if(window.BUI)BUI.detik(b)}\n"),
    # bar atas ringkas dan kad tiket (replay-ui.js)
    ("$('floatHdr').innerHTML=open.length?", "if(window.BUI)BUI.akaun(T.fl,sgnC(T.fl),cls(T.fl),open);$('floatHdr').innerHTML=open.length?"),
    ("L ${fmt(d.low)}`}else showPrice()", "L ${fmt(d.low)}`;if(window.BUI)BUI.silang(p.time,d)}else showPrice()"),
    ("function updPreview(){", "function updPreview(){if(window.BUI)BUI.tiket();"),
    ('<button data-v="glass">Glass</button>', '<button data-v="glass">3D</button>'),
    # chart ikut disimpan dengan setiap trade
    ("beza:bz.state==='ok'?r2(bz.val):null};", "beza:bz.state==='ok'?r2(bz.val):null,ikut:window.BTX?BTX.ikut():null};"),
    ("beza:p.beza==null?null:p.beza});", "beza:p.beza==null?null:p.beza,ikut:p.ikut||null});"),
    ("reason,R,pl,tag,beza\\n'", "reason,R,pl,tag,beza,ikut\\n'"),
    ("t.beza==null?'':t.beza].join(',')", "t.beza==null?'':t.beza,t.ikut||''].join(',')"),
    ("${t.tag?`<div class=\"sub tagline\">${esc(t.tag)}</div>`:''}</td><td class=\"num\">${t.lots.toFixed(2)}</td><td class=\"num\">${fmt(t.entry)}</td><td class=\"num\">${fmt(t.exit)}</td><td class=\"l\">${t.why}</td>",
     "${t.tag?`<div class=\"sub tagline\">${esc(t.tag)}</div>`:''}${t.ikut?`<div class=\"sub\">ikut ${esc(t.ikut)}</div>`:''}</td><td class=\"num\">${t.lots.toFixed(2)}</td><td class=\"num\">${fmt(t.entry)}</td><td class=\"num\">${fmt(t.exit)}</td><td class=\"l\">${t.why}</td>"),
    ("toast(`Pergi ke ${DOW[new Date(b.time*1000).getUTCDay()]} ${fmtT(b.time)}`)}", "toast(`Pergi ke ${DOW[new Date(b.time*1000).getUTCDay()]} ${fmtT(b.time)}`);if(window.BTX)BTX.lepasPergi()}"),
    # ---- kelancaran: chart pegang beberapa ribu candle sekitar replay sahaja, bukan semua sejak 2018.
    # Lightweight Charts proses semula SEMUA titik setiap kali candle baru masuk (200 ribu candle = ~85 ms sekali di komputer, lagi teruk di phone).
    # w0 = indeks bars[] untuk candle pertama dalam chart; kedudukan logik chart = indeks bars[] - w0.
    ("const cur=()=>bars[idx];", LANCAR + "const cur=()=>bars[idx];"),
    ("idx=ti;\n  series.setData(bars.slice(0,idx+1));emaData();", "idx=ti;\n  tetap(Math.max(0,idx-WIN));"),
    ("bars.length-1,i));series.setData(bars.slice(0,idx+1));emaData();", "bars.length-1,i));tetap(Math.max(0,idx-WIN));"),
    ("setVisibleLogicalRange({from:idx-100,to:idx+10})", "setVisibleLogicalRange({from:idx-100-w0,to:idx+10-w0})"),
    ("emaA.slice(0,idx+1)", "emaA.slice(w0,idx+1)"), ("emaB.slice(0,idx+1)", "emaB.slice(w0,idx+1)"),
    ("const a=Math.max(1,Math.floor(lr.from)),z=Math.min(selMode?bars.length-1:idx,Math.ceil(lr.to));", "const a=Math.max(1,w0+Math.floor(lr.from)),z=Math.min(selMode?bars.length-1:idx,w0+Math.ceil(lr.to));"),
    ("x0=ts.logicalToCoordinate(i-1),x1=ts.logicalToCoordinate(i);", "x0=ts.logicalToCoordinate(i-1-w0),x1=ts.logicalToCoordinate(i-w0);"),
    ("chart.timeScale().subscribeVisibleLogicalRangeChange(reqSep);", "chart.timeScale().subscribeVisibleLogicalRangeChange(reqSep);chart.timeScale().subscribeVisibleLogicalRangeChange(lagiKiri);"),
    ("selView=chart.timeScale().getVisibleLogicalRange();", "selView=pandang();"),
    ("ghost.setData(bars.slice(idx+1));if(selView)try{chart.timeScale().setVisibleLogicalRange(selView)}catch(e){}", "ghost.setData(bars.slice(idx+1));KBW.pakai();pandang(selView);"),
    ("if(!silent&&selView)try{chart.timeScale().setVisibleLogicalRange(selView)}catch(e){}reqSep()", "if(!silent)pandang(selView);reqSep()"),
    ("Math.min(bars.length-1,Math.round(lg))", "Math.min(bars.length-1,w0+Math.round(lg))"),
    ("x0=ts.logicalToCoordinate(selI);", "x0=ts.logicalToCoordinate(selI-w0);"),
    ("if(seen.has(p.id)||p.time>now)continue;", "if(seen.has(p.id)||p.time>now||bars[w0]&&p.time<bars[w0].time)continue;"),
    ("function renderAll(){reqSep();", "function renderAll(){kemasKiri();reqSep();"),
    # warna pilihan sendiri (warna.js)
    ("series.applyOptions({upColor:C[0],downColor:C[1],wickUpColor:C[0],wickDownColor:C[1]});", "window.TEMA=C;series.applyOptions({upColor:C[0],downColor:C[1],wickUpColor:C[0],wickDownColor:C[1]});"),
    ("for(const id of ['a_bal','a_eq','a_fl','a_gp','a_gl']){const el=$(id);if(el)el._fl=null}", "if(window.KBW)KBW.pakai();for(const id of ['a_bal','a_eq','a_fl','a_gp','a_gl']){const el=$(id);if(el)el._fl=null}"),
    # kerja setiap frame yang tak nampak di skrin
    ("const fmtM=x=>(Math.round(x*100)/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});", "const NF=new Intl.NumberFormat('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}),fmtM=x=>NF.format(Math.round(x*100)/100);"),
    ("pe.classList.remove('fu','fd');void pe.offsetWidth;", "pe.classList.remove('fu','fd');if(!document.body.classList.contains('glass'))void pe.offsetWidth;"),
    ("$('acct2').innerHTML=A.map(cell).join('');$('acct3').innerHTML=A.map(cell).join('');", "for(const k of ['acct2','acct3'])if(curSheet===$(k).closest('.sheet').id)$(k).innerHTML=A.map(cell).join('');"),
    ("$('scrim').classList.add('on');curSheet=id;", "$('scrim').classList.add('on');curSheet=id;if(cur())renderAcct();"),
    # market terus jalan lepas order, close, SL/TP (macam market betul). Yang nak berhenti: Lagi > "Pause bila SL/TP/pending kena"
    ("$('autoPause').checked=ls.get('autoPause',true);", "$('autoPause').checked=ls.get('autoPause',false);"),
    ('id="autoPause" checked>', 'id="autoPause">'),
    ("function closeAllNow(){stop();", "function closeAllNow(){"), ("function closeHalfNow(){stop();", "function closeHalfNow(){"),
    ("closePos(p,p.lots,ex,why,b.time);ev=true;", "closePos(p,p.lots,ex,why,b.time);ev=true;toast(`${why} kena · ${sgnM(closed[closed.length-1].pl)}`);"),
    ("if(!best)return;stop();drag=best;", "if(!best)return;best.main=!!timer;stop();drag=best;"),
    ("vib(12);renderAll();save()}}\n", "vib(12);renderAll();save()}if(d.main)play()}\n"),
    ('/* ---------- boot ---------- */', HOOK + '/* ---------- boot ---------- */'),
], 'replay/index.html')
assert t.count('✎ Garis') == 4, t.count('✎ Garis')
t = t.replace('✎ Garis', 'Garis')   # pensel datang dari ikon 3D
t, n = re.subn(r'(<head>)', r'\1\n<script src="pra.js" data-nama="r"></script>', t, count=1)
assert n == 1
i = t.rindex('</script>') + len('</script>')
t = t[:i] + '\n<script src="replay-ui.js"></script>\n<script src="warna.js"></script>\n<script src="replay-tambah.js"></script>' + t[i:]
(R / 'index.html').write_text(t)

# ---------- service worker ----------
LANGKAU = {'three.min.js'}   # cuma untuk skrin selamat datang, dimuat bila perlu
fail = ['./', './manifest.json', './app.js', './icon-192.png', './icon-512.png']
for d in (K, R):
    fail += ['./' + p.relative_to(ROOT).as_posix() for p in sorted(d.rglob('*')) if p.is_file() and p.name not in LANGKAU and not p.name.endswith(('LICENSE.txt', 'LICENSE.md'))]
h = hashlib.sha256()
for p in [ROOT / 'index.html', ROOT / 'app.js', ROOT / 'manifest.json', A / 'sw-asas.js'] + [ROOT / x for x in fail if x.startswith(('./kiraan/', './replay/'))]:
    h.update(p.read_bytes())
s = (A / 'sw-asas.js').read_text().replace('__CACHE__', f'{VERSI}-{h.hexdigest()[:8]}').replace('__FAIL__', ',\n  '.join(repr(x) for x in fail))
(ROOT / 'sw.js').write_text(s)
print('Siap', VERSI, h.hexdigest()[:8], len(fail), 'fail; enjin replay', asas)
