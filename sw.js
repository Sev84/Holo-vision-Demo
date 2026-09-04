"use strict";

const CACHE_NAME = "safe-signal-v5";
const LOCAL_ASSETS = [
  "./",
  "index.html",
  "styles.css",
  "app.js",
  "firebase-stats.js",
  "manifest.webmanifest",
  "logo1.png",
  "logo111111.png",
  "afis gorsel111.png",
  "assets/original-project/city-render-perspective.jpeg",
  "assets/original-project/city-render-top.jpeg",
  "downloads/SAFE_SIGNAL_Baskiya_Hazir_Calisma_Kitabi.pdf",
  "DURAK.png",
  "HASTANE.png",
  "OKUL.png",
  "PARK.png",
  "TİCARİ.png",
  "KARTLAR.png",
  "YONERGE.png",
  "KART YONERGE.png",
  "Otobüs Durağı.mp3",
  "Hastane Alanı.mp3",
  "Okul Alanı.mp3",
  "Park Alanı.mp3",
  "Ticari Alan.mp3"
];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(LOCAL_ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))))
  );
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET" || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
      return response;
    }))
  );
});
