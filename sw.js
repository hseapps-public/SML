// Service worker SML: aplikasi tersimpan di perangkat dan dibuka langsung dari penyimpanan (tidak menunggu internet).
const VERSI = "1.10.0";
const CACHE = "sml-" + VERSI;
const SHELL = ["index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png"];

self.addEventListener("install", e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.add(new Request("index.html", { cache: "reload" }));       // wajib
    await Promise.allSettled(SHELL.slice(1).map(u => c.add(new Request(u, { cache: "reload" }))));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    const ks = await caches.keys();
    await Promise.all(ks.filter(k => k.startsWith("sml-") && k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

// Cache dulu, perbarui di latar belakang (stale-while-revalidate): halaman selalu langsung terbuka walau sinyal buruk.
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;     // API Apps Script tidak disentuh
  const key = r.mode === "navigate" ? new Request("index.html") : r;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(key, { ignoreSearch: true });
    const net = fetch(r.mode === "navigate" ? "index.html" : r, { cache: "no-cache" }).then(res => {
      if (res && res.ok) c.put(key, res.clone());
      return res;
    }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    return (await net) || new Response("Offline. Buka aplikasi sekali saat ada internet.", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  })());
});
