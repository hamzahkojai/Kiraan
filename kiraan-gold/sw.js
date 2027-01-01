/* KIRAAN GOLD (GitHub Pages): HTML ikut rangkaian dahulu supaya update terus sampai, lepas tu salinan luar talian. */
const CACHE = 'kiraan-gold-gh-v33';
const SHELL = ['./', './index.html', './manifest.json', './data-h.js', './motion.min.js', './buku.css', './buku.js', './gbr.js', './fav.css', './fav.js', './ikon.css', './gaya.css', './gaya.js','./vs.js', './carta.js', './lwc.js', './vs.css', './follow.js', './follow.css', './waktu.js', './waktu.css', './popup.js', './popup.css', './ikon3d.css', './news.js', './news.css', './jadual-news.json', './i3/ikon.webp', './i3/pusing.webp', './i3/fdB.webp', './i3/fdF.webp', './i3/sp-merah.webp', './i3/sp-hijau.webp', './i3/sp-jongkong.webp', './i3/sp-pusing.webp', './i3/sp-penuh.webp', './i3/sp-t1.webp', './i3/sp-t2.webp', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
/* Buang simpanan lama KIRAAN GOLD sahaja — Jam Market & Backtest kongsi domain yang sama */
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('kiraan-gold-gh-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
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
