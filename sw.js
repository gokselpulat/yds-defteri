/* YDS Defteri — çevrimdışı servis çalışanı
   Amaç: uygulama bir kez açıldıktan sonra internet olmadan da tam çalışsın.
   Güncelleme: VER değerini artır (index.html içindeki ?v= ile birlikte). */
const VER = 'yds-v11';
const ASSETS = [
  './',
  './index.html',
  './styles.css?v=11',
  './manifest.webmanifest',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
  './data/seed.js?v=11',
  './data/bank.js?v=11',
  './data/hints.js?v=11',
  './data/exams.js?v=11',
  './data/topics.js?v=11',
  './js/core.js?v=11',
  './js/words.js?v=11',
  './js/study.js?v=11',
  './js/lessons.js?v=11',
  './js/exams.js?v=11',
  './js/app.js?v=11'
];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(VER);
    // Tek tek ekle: biri hata verse bile kurulum tamamen düşmesin.
    await Promise.all(ASSETS.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {})));
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== VER).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', e => {
  if (e.data === 'skip-waiting') self.skipWaiting();
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // Firebase gibi dış istekler karışmasın

  // Sayfa açılışları: önce internet, olmazsa önbellek
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      try {
        const fresh = await fetch(req);
        const c = await caches.open(VER);
        c.put('./index.html', fresh.clone());
        return fresh;
      } catch (err) {
        const c = await caches.open(VER);
        return (await c.match('./index.html')) || (await c.match('./')) || Response.error();
      }
    })());
    return;
  }

  // Diğer dosyalar: önce önbellek, arkada sessizce tazele
  e.respondWith((async () => {
    const c = await caches.open(VER);
    const hit = await c.match(req, { ignoreSearch: true });
    if (hit) {
      fetch(req).then(r => { if (r && r.ok) c.put(req, r.clone()); }).catch(() => {});
      return hit;
    }
    try {
      const r = await fetch(req);
      if (r && r.ok) c.put(req, r.clone());
      return r;
    } catch (err) {
      return hit || Response.error();
    }
  })());
});
