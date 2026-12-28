/* KIRAAN VOL 75 (GitHub Pages): HTML ikut rangkaian dahulu supaya update terus sampai, lepas tu salinan luar talian. */
const CACHE = 'kiraan-vol75-gh-v2';
const SHELL = ['./', './index.html', './manifest.json', './v75-m15.csv', './v75.js', './v75-ui.js', './v75-live.js', './v75.css', './motion.min.js', './buku.css', './buku.js', './fav.css', './fav.js', './ikon.css', './gaya.css', './gaya.js', './vs.js', './vs.css', './logo-mark.png', './logo-mark-dark.png', './icon-192.png', './icon-512.png'];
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
