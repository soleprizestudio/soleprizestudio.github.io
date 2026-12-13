// 홈 화면 앱 설치 조건을 채우고, 오프라인일 때 마지막으로 받은 화면을 보여 준다.
// 항상 네트워크를 먼저 써서 새 배포가 바로 반영되게 한다.
const CACHE = 'physics-lotto-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
