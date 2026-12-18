// Service worker: menyimpan aplikasi di perangkat agar bisa dibuka tanpa internet.
const CACHE = "sml-v1";
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(["./", "index.html"])).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return; // API Apps Script tidak disentuh
  e.respondWith(
    fetch(r).then(res => {
      if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r.mode === "navigate" ? "index.html" : r, cp)); }
      return res;
    }).catch(() => caches.match(r.mode === "navigate" ? "index.html" : r, { ignoreSearch: true }))
  );
});
