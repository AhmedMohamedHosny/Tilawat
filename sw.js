// sw.js
const CACHE_NAME = "tilawat-v6";

const STATIC_ASSETS = [
  "./",
  "./index.html",
  "./style.css",
  "./script.js",
  "./dashboard.js",
  "./firebase.js",
  "./manifest.json",
  "./ahm.jpg"
];

// تثبيت الـ Service Worker وحفظ الملفات الثابتة
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS);
    })
  );
  self.skipWaiting();
});

// تفعيل وتنظيف النسخ القديمة من الكاش
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// التعامل مع الطلبات (Network First مع الرجوع للكاش للملفات المحلية)
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  // استثناء ملفات الصوت، الفيديو، وطلبات فايربيز وكلودينيري لتعمل مباشرة عبر الشبكة
  if (
    event.request.method !== "GET" ||
    url.pathname.endsWith(".mp3") ||
    url.pathname.endsWith(".mp4") ||
    url.hostname.includes("mp3quran.net") ||
    url.hostname.includes("cloudinary.com") ||
    url.hostname.includes("firebase") ||
    url.hostname.includes("googleapis.com")
  ) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(event.request).catch(() => {
        // في حال انقطاع النت وعدم وجود كاش للصفحة
        if (event.request.mode === "navigate") {
          return caches.match("./index.html");
        }
      });
    })
  );
});
