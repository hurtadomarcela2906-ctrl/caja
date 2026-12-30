// Caja Aquí Fue - service worker
// Pide la versión más reciente a internet. Si no hay conexión, o tarda más de 6 segundos, abre la copia guardada.
const CACHE = "aquifue-20261229-sinred";
const BASE = ["./", "index.html", "manifest.webmanifest", "logo.png", "icon-192.png"];

self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(BASE.map(u => c.add(new Request(u, { cache: "no-store" })).catch(() => {})))));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k.indexOf("aquifue-") === 0 && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (u.origin !== self.location.origin) return;
  const copia = () => caches.open(CACHE).then(c => c.match(r, { ignoreSearch: true })
    .then(m => m || (r.mode === "navigate" ? c.match("index.html") : undefined)));
  const red = fetch(r, { cache: "no-store" }).then(res => {
    if (res && res.ok) { const x = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(r, x)).catch(() => {})); }
    return res;
  });
  const lento = new Promise(si => setTimeout(si, 6000)).then(copia).then(m => m || red);
  e.respondWith(Promise.race([red, lento]).catch(() => copia().then(m => m || Response.error())));
});
