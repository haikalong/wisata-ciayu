// Selalu ambil versi terbaru; salinan tersimpan hanya dipakai saat tidak ada jaringan.
const SIMPANAN = "ciayu-2";
const BERKAS = ["./", "style.css", "app.js", "data.js", "acara.json", "gambar/hero.jpg", "gambar/lebar.jpg", "gambar/awan.svg", "vendor/leaflet.js", "vendor/leaflet.css", "manifest.webmanifest", "ikon/192.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(SIMPANAN).then(c => c.addAll(BERKAS)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("ciayu-") && x !== SIMPANAN).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const s = r.clone(); e.waitUntil(caches.open(SIMPANAN).then(c => c.put(e.request, s))); }
    return r;
  }).catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || (e.request.mode === "navigate" ? caches.match("./") : Response.error()))));
});
