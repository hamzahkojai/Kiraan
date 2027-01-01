/* DIJANA oleh alat/bina.py daripada alat/sw-asas.js.
   Semua fail satu versi duduk dalam satu cache, jadi Kiraan dan Replay tak pernah bercampur versi. */
const AWAL = 'kiraan-backtest-', CACHE = AWAL + '__CACHE__';
const FAIL = [
  __FAIL__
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
