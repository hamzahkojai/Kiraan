/* DIJANA oleh alat/bina.py daripada alat/sw-asas.js.
   Semua fail satu versi duduk dalam satu cache, jadi Kiraan dan Replay tak pernah bercampur versi. */
const AWAL = 'kiraan-backtest-', CACHE = AWAL + 'v1.9-b7f88ab3';
const FAIL = [
  './',
  './manifest.json',
  './app.js',
  './icon-192.png',
  './icon-512.png',
  './kiraan/buku.css',
  './kiraan/buku.js',
  './kiraan/carta.js',
  './kiraan/data-h.js',
  './kiraan/fav.css',
  './kiraan/fav.js',
  './kiraan/follow.css',
  './kiraan/follow.js',
  './kiraan/gaya.css',
  './kiraan/gaya.js',
  './kiraan/gbr.js',
  './kiraan/i3/fdB.webp',
  './kiraan/i3/fdF.webp',
  './kiraan/i3/ikon.webp',
  './kiraan/i3/pusing.webp',
  './kiraan/i3/sp-hijau.webp',
  './kiraan/i3/sp-jongkong.webp',
  './kiraan/i3/sp-merah.webp',
  './kiraan/i3/sp-penuh.webp',
  './kiraan/i3/sp-pusing.webp',
  './kiraan/i3/sp-t1.webp',
  './kiraan/i3/sp-t2.webp',
  './kiraan/icon-180.png',
  './kiraan/icon-192.png',
  './kiraan/icon-32.png',
  './kiraan/ikon.css',
  './kiraan/ikon3d.css',
  './kiraan/index.html',
  './kiraan/jadual-news.json',
  './kiraan/kiraan-tambah.css',
  './kiraan/kiraan-tambah.js',
  './kiraan/logo-mark-dark.png',
  './kiraan/logo-mark.png',
  './kiraan/lwc.js',
  './kiraan/motion.min.js',
  './kiraan/news.css',
  './kiraan/news.js',
  './kiraan/popup.css',
  './kiraan/popup.js',
  './kiraan/pra.js',
  './kiraan/vs.css',
  './kiraan/vs.js',
  './kiraan/waktu.css',
  './kiraan/waktu.js',
  './kiraan/warna.js',
  './replay/ikon-replay.webp',
  './replay/index.html',
  './replay/lightweight-charts.js',
  './replay/pra.js',
  './replay/replay-tambah.css',
  './replay/replay-tambah.js',
  './replay/replay-ui.css',
  './replay/replay-ui.js',
  './replay/warna.css',
  './replay/warna.js'
];
const isi = async () => { const c = await caches.open(CACHE); await c.addAll(FAIL.map(u => new Request(u, { cache: 'reload' }))); };
// App Backtest Gold lama memadam cache app lain bila dia update. Kalau cache kita hilang, isi semula.
let baiki = null;
const semak = () => baiki || (baiki = caches.open(CACHE).then(async c => { if ((await c.keys()).length < FAIL.length) await isi(); }).catch(() => {}).finally(() => { baiki = null; }));
self.addEventListener('install', e => e.waitUntil(isi().then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith(AWAL) && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); if (u.origin !== self.location.origin || !u.href.startsWith(self.registration.scope)) return;
  if (r.mode === 'navigate') e.waitUntil(semak());
  const kunci = r.mode === 'navigate' ? u.origin + u.pathname.replace(/index\.html$/, m => u.pathname.endsWith('kiraan-backtest/index.html') ? '' : m) : r;
  e.respondWith(caches.open(CACHE).then(c => c.match(kunci, { ignoreSearch: true })).then(hit => hit || fetch(r)));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(l => (l.length ? l[0].focus() : self.clients.openWindow('./'))));
});
