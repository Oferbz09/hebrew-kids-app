/* Service worker for the GitHub Pages build (docs/): path-safe (relative scope), tiny.
 * - the page (index.html): network first, cached copy when offline
 * - audio/*.mp3: cache first (filled as clips are played, or all at once from the parent screen)
 * Cache name is stamped at publish time so a new build always installs a new worker.
 */
const PAGE = 'page-v__SW_VER__';
const AUDIO = 'audio-v1';
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(PAGE).then((c) => c.add('./')).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('page-') && k !== PAGE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});
self.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (url.pathname.endsWith('.mp3')) {
    e.respondWith(
      caches.open(AUDIO).then(async (c) => {
        const hit = await c.match(req, { ignoreSearch: true, ignoreVary: true });
        if (hit) return hit;
        const res = await fetch(req);
        if (res.ok && res.status === 200) c.put(req, res.clone());
        return res;
      }),
    );
    return;
  }
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(PAGE).then((c) => c.put('./', copy));
          return res;
        })
        .catch(() => caches.match('./')),
    );
  }
});
