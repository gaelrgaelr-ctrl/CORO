/* CORO Lite — service worker: la app abre sin internet. Nunca guarda datos de la cuenta ni respuestas del servidor. */
const V = "lite-v1";
const SHELL = ["./", "lite.css", "lite.js", "lecciones.json", "manifest.webmanifest", "icons/icon-192.png", "../js/config.js"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(V).then((c) => Promise.allSettled(SHELL.map((u) => c.add(u)))).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== self.location.origin) { return; }
  /* primero la copia guardada (rápido y sin datos); se actualiza en segundo plano */
  e.respondWith(caches.match(r, { ignoreSearch: true }).then((hit) => {
    const net = fetch(r).then((res) => { if (res && res.ok) { const cp = res.clone(); caches.open(V).then((c) => c.put(r, cp)); } return res; }).catch(() => hit);
    return hit || net;
  }));
});
