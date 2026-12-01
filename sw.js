/* Guia Contábil CPC — funciona offline depois do primeiro acesso */
const CACHE = "guiacpc-v2";
const ARQ = ["./", "index.html", "app.js?v=2", "dados/lancamentos.js?v=2", "dados/cpcs.js?v=2", "dados/contas.js?v=2", "manifest.webmanifest", "assets/kwik-simbolo.svg", "icon-192.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQ)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
/* rede primeiro (sempre a versão mais nova); sem internet, usa o cache */
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok && new URL(e.request.url).origin === location.origin) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); }
      return r;
    }).catch(() => caches.match(e.request).then(r => r || caches.match("index.html")))
  );
});
