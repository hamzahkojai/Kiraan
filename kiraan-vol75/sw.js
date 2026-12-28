/* KIRAAN VOL 75 (GitHub Pages): HTML ikut rangkaian dahulu supaya update terus sampai, lepas tu salinan luar talian. */
const CACHE = 'kiraan-vol75-gh-v4';
const SHELL = ['./', './index.html', './manifest.json', './v75-m15.csv?v=4', './v75.js?v=4', './v75-ui.js?v=4', './v75-live.js?v=4', './v75.css?v=4', './motion.min.js?v=4', './buku.css?v=4', './buku.js?v=4', './fav.css?v=4', './fav.js?v=4', './ikon.css?v=4', './gaya.css?v=4', './gaya.js?v=4', './vs.js?v=4', './vs.css?v=4', './logo-mark.png', './logo-mark-dark.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
/* Buang simpanan lama KIRAAN VOL 75 sahaja — Jam Market & Backtest kongsi domain yang sama */
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('kiraan-vol75-gh-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); if (u.origin !== self.location.origin) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r, { cache: 'no-store' }).then(res => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put('./index.html', cp)); } return res; }).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); } return res; })));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(l => (l.length ? l[0].focus() : self.clients.openWindow('./'))));
});
