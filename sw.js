// sw.js
const CACHE_NAME = "tilawat-v20";
const OFFLINE_AUDIO_CACHE = "tilawat-offline-audio-v1";

const STATIC_ASSETS = [
  "./",
  "./index.html",
  "./mushaf.html",
  "./protect.js",
  "./schedule.js",
  "./manifest.json",
  "./ahm.jpg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.map((k) => (k !== CACHE_NAME && k !== OFFLINE_AUDIO_CACHE ? caches.delete(k) : null))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET") return;

  // 1) للصوتيات: لو السورة محفوظة في كاش الأوفلاين نشغّلها منه فوراً حتى بدون إنترنت
  if (
    url.pathname.endsWith(".mp3") ||
    url.hostname.includes("mp3quran.net") ||
    url.hostname.includes("archive.org") ||
    url.hostname.includes("quranicaudio.com")
  ) {
    event.respondWith(
      caches.open(OFFLINE_AUDIO_CACHE).then((cache) =>
        cache.match(event.request.url, { ignoreVary: true }).then((cached) => {
          if (cached) return cached;
          return fetch(event.request);
        })
      )
    );
    return;
  }

  // 2) استثناء الفيديو و Firebase و Cloudinary
  if (
    url.pathname.endsWith(".mp4") ||
    url.hostname.includes("cloudinary.com") ||
    url.hostname.includes("firebase") ||
    url.hostname.includes("googleapis.com")
  ) {
    return;
  }

  // 3) Network First لملفات التطبيق الأساسية
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.status === 200 && url.origin === self.location.origin) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return res;
      })
      .catch(() =>
        caches.match(event.request).then((c) => c || (event.request.mode === "navigate" ? caches.match("./index.html") : undefined))
      )
  );
});