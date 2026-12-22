/* 동원샘물 공주대리점 — 오프라인 지원 서비스 워커 */
const CACHE = 'dongwon-gongju-v4';
const CORE = [
  './', './index.html', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png',
  './images/dongwon-18.9l.png', './images/dongwon-2l.png', './images/dongwon-500ml.png',
  './images/sparkle-18.9l.png', './images/sparkle-2l.png', './images/sparkle-500ml.png',
  './images/sparkle-330ml.png', './images/sparkle-15l-poster.png', './images/sparkle-15l.png',
  './images/paper-cup.jpg', './images/maxim-coffee-210.jpg', './images/water-cooler.jpg'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // 페이지: 새 버전을 먼저 받고, 인터넷이 없으면 저장본 표시
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put('./index.html', copy));
        return res;
      }).catch(() => caches.match('./index.html'))
    );
    return;
  }
  // 같은 사이트의 이미지·아이콘: 저장본 먼저
  if (url.origin === self.location.origin) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    })));
  }
});
