// 홈 화면 앱 설치 조건을 채우고, 오프라인일 때 마지막으로 받은 화면을 보여 준다.
// 항상 네트워크를 먼저 쓴다. 첫 화면(HTML)과 version.json 은 브라우저 캐시도 건너뛰고
// 서버에 확인한다 — GitHub Pages 가 10분 캐시를 허용해 새 배포가 늦게 보이던 문제 방지.
const CACHE = 'physics-lotto-v2';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const key of await caches.keys()) if (key !== CACHE) await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  const fresh = req.mode === 'navigate' || url.pathname.endsWith('/version.json');
  const net = fresh ? fetch(new Request(req.url, { cache: 'no-cache', credentials: 'same-origin' })) : fetch(req);
  e.respondWith(
    net.then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req))
  );
});
