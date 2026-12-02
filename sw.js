/* CORO — service worker: permite instalar la app y usarla sin conexión (lo ya visitado).
   Estrategia: con internet siempre baja lo más nuevo; sin internet usa la copia guardada.
   Nunca guarda datos de la cuenta ni respuestas del servidor (Supabase, traducciones, chat). */
const VERSION = "coro-v2";
const CORE = [
  "/offline.html", "/index.html", "/css/base.css", "/css/wise.css", "/css/fx.css", "/css/a11y.css", "/css/app.css",
  "/js/i18n.js", "/js/shared.js", "/js/a11y.js", "/js/app-shell.js",
  "/assets/icons/icon-192.png", "/assets/icons/icon-512.png"
];
const CDN = /^https:\/\/(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => Promise.allSettled(CORE.map((u) => c.add(u)))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("message", (e) => { if (e.data === "skipWaiting") { self.skipWaiting(); } });

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") { return; }
  const url = new URL(req.url);
  const same = url.origin === self.location.origin;
  if (!same) { return; }                                     // todo lo de afuera (Supabase, librerías, noticias, fuentes): directo a internet

  if (!same) {                                               // librerías y fuentes: primero la copia guardada
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res && (res.ok || res.type === "opaque")) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
      return res;
    })));
    return;
  }
  e.respondWith(
    fetch(req).then((res) => {
      if (res && res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req).then((hit) => hit || (req.mode === "navigate" ? caches.match("/offline.html") : Response.error())))
  );
});
