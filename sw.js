const APP_CACHE = "tilawat-app-shell-v23";
const FONTS_CACHE = "tilawat-mushaf-fonts-v1";
const HADITH_DATA_CACHE = "tilawat-hadith-books-v1";

const CORE_ASSETS = [
  "./",
  "./index.html",
  "./mushaf.html",
  "./hifz-test.html",
  "./manifest.json",
  "./style.css",
  "./script.js",
  "./hadith.html",
  "./reels-pro-studio.html",
  "./mushaf-qiraat.js",
  "./dashboard.js",
  "./downloader.js",
  "./firebase.js",
  "./schedule.js",
  "./protect.js",
  "./ahm.jpg"
];

// 1. تثبيت وتخزين جميع ملفات التطبيق الأساسية بأمان
self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(APP_CACHE).then(async (cache) => {
      await Promise.allSettled(
        CORE_ASSETS.map(async (url) => {
          try {
            const res = await fetch(new Request(url, { cache: "reload" }));
            if (res.ok) await cache.put(url, res);
          } catch {}
        })
      );
    })
  );
});

// 2. مسح أي إصدارات كاش قديمة وتفعيل التحكم الفوري
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== APP_CACHE && k !== FONTS_CACHE)
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

// مهلة سريعة للشبكة (2.5 ثانية) حتى لا يعلق التطبيق عند انقطاع الإنترنت
function fetchWithFastTimeout(request, ms = 2500) {
  const ctrl = new AbortController();
  const id = setTimeout(() => ctrl.abort(), ms);
  return fetch(request, { signal: ctrl.signal }).finally(() => clearTimeout(id));
}

// 3. اعتراض الطلبات وتشغيل التطبيق والمصحف أوفلاين
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);

  // أ) خط المصحف QCF وخطوط جوجل: الكاش أولاً ثم الشبكة
  if (
    url.hostname.includes("verses.quran.foundation") ||
    url.hostname.includes("fonts.googleapis.com") ||
    url.hostname.includes("fonts.gstatic.com")
  ) {
    event.respondWith(
      caches.open(FONTS_CACHE).then(async (cache) => {
        const cached = await cache.match(req);
        if (cached) return cached;
        try {
          const fresh = await fetch(req);
          if (fresh && (fresh.ok || fresh.type === "opaque")) {
            cache.put(req, fresh.clone());
          }
          return fresh;
        } catch {
          return new Response("", { status: 408 });
        }
      })
    );
    return;
  }

  // تجاهل طلبات الـ API الخارجية (تُدار عبر IndexedDB داخل الصفحات)
  if (url.origin !== self.location.origin) return;

  // ب) فتح الصفحات (index.html / mushaf.html): شبكة سريعة ثم الكاش فوراً مع تجاهل ?page=
  if (req.mode === "navigate") {
    event.respondWith(
      (async () => {
        const cache = await caches.open(APP_CACHE);
        try {
          const fresh = await fetchWithFastTimeout(req, 2500);
          if (fresh && fresh.ok) {
            cache.put(req, fresh.clone());
            return fresh;
          }
        } catch {}

        const cachedExact = await cache.match(req, { ignoreSearch: true });
        if (cachedExact) return cachedExact;

        if (url.pathname.includes("mushaf")) {
          const cachedMushaf = await cache.match("./mushaf.html");
          if (cachedMushaf) return cachedMushaf;
        }

        const cachedIndex = await cache.match("./index.html");
        return cachedIndex || new Response("يرجى فتح التطبيق مرة واحدة مع الإنترنت لتفعيل وضع الأوفلاين.", {
          headers: { "Content-Type": "text/plain; charset=utf-8" }
        });
      })()
    );
    return;
  }

  // ج) ملفات CSS و JS والصور: الكاش أولاً لسرعة الفتح أوفلاين
  event.respondWith(
    caches.open(APP_CACHE).then(async (cache) => {
      const cached = await cache.match(req, { ignoreSearch: true });
      if (cached) return cached;
      try {
        const fresh = await fetch(req);
        if (fresh && fresh.ok) cache.put(req, fresh.clone());
        return fresh;
      } catch {
        return new Response("", { status: 408 });
      }
    })
  );
});
