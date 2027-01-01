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
salin_tambah(K, 'pra.js', 'kiraan-tambah.js', 'kiraan-tambah.css')

f = K / 'index.html'
t = f.read_text()
t = tampal(t, [
    ('<link rel="manifest" href="./manifest.json">', ''),
    # butang back telefon diuruskan oleh cangkerang
    ("Capacitor.registerPlugin('App'))); }catch(e){ CAPP=null; }",
     "Capacitor.registerPlugin('App'))); }catch(e){ CAPP=null; }\n    CAPP={addListener:function(){},exitApp:function(){ KBT.keluar(); }};"),
    # bar status telefon dah diberi ruang oleh cangkerang
    ("setProperty('--kg-sat','28px')", "setProperty('--kg-sat','0px')"),
    ('<script src="./waktu.js"></script>', '<script src="./waktu.js"></script>\n<link rel="stylesheet" href="./kiraan-tambah.css">\n<script src="./kiraan-tambah.js"></script>'),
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
salin_tambah(R, 'pra.js', 'replay-tambah.js', 'replay-tambah.css', 'replay-ui.js', 'replay-ui.css', 'ikon-replay.webp')
t = (BT / 'index.html').read_text()
asas = re.search(r'Backtest Gold (v[\d.]+)</div>', t).group(1)
HOOK = '''
window.BT={get raw(){return raw},get bars(){return bars},get idx(){return idx},get open(){return open},get pend(){return pend},get closed(){return closed},get isSample(){return isSample},get baseTf(){return baseTf},get curSheet(){return curSheet},get selMode(){return selMode},
  cur,num,ls,toast,stop,run,goTime,openSheet,closeSheet,exitSel,save,segarAkaun(){showPrice();renderAcct()},segarBeza(){bezaTxt='';renderBeza()},tanyaTarikh(t){setSelFromT(t);renderDate();if(curSheet!=='sDate')openSheet('sDate');goTime(t,false);requestAnimationFrame(()=>sheetTo('dWarn'))}};
'''
t = tampal(t, [
    ('<link rel="manifest" href="manifest.webmanifest">', ''),
    ('<link rel="icon" href="icon-192.png">', ''),
    ('<link rel="apple-touch-icon" href="icon-192.png">', ''),
    ('</style>\n</head>', '</style>\n<link rel="stylesheet" href="replay-tambah.css">\n<link rel="stylesheet" href="replay-ui.css">\n</head>'),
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
    ('/* ---------- boot ---------- */', HOOK + '/* ---------- boot ---------- */'),
], 'replay/index.html')
assert t.count('✎ Garis') == 4, t.count('✎ Garis')
t = t.replace('✎ Garis', 'Garis')   # pensel datang dari ikon 3D
t, n = re.subn(r'(<head>)', r'\1\n<script src="pra.js" data-nama="r"></script>', t, count=1)
assert n == 1
i = t.rindex('</script>') + len('</script>')
t = t[:i] + '\n<script src="replay-ui.js"></script>\n<script src="replay-tambah.js"></script>' + t[i:]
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
