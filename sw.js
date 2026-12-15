/* TrueSheet offline cache. Same-origin only, so nothing is fetched from a third party.
   The page is served from /truesheet/ on GitHub Pages; relative URLs keep that scope. */
"use strict";
const CACHE = "truesheet-v2";
const CORE = ["./index.html", "./", "./sw.js"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  let url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const fresh = await fetch(req);
      if (fresh && fresh.ok) cache.put(req, fresh.clone());
      return fresh;
    } catch (e) {
      return (await cache.match(req)) || (await cache.match("./index.html")) || (await cache.match("./")) || Promise.reject(e);
    }
  })());
});
