const APP_CACHE = "tilawat-app-shell-v193";
const FONTS_CACHE = "tilawat-mushaf-fonts-v1";
const HADITH_CACHE = "tilawat-hadith-books-v1";
const OTA_CACHE = "tilawat-ota-live-v1";
const OFFLINE_AUDIO_CACHE = "tilawat-offline-audio-v1";

const CORE_ASSETS = [
  './',
  './channel-admin.html',
  './channel.html',
  './css/style.css',
  './css/audio-studio-v192.css',
  './css/khushoo-focus-cinema-v191.css',
  './css/global-flagship-v190.css',
  './css/world-class-v188.css',
  './css/editorial-craft-v186.css',
  './download.html',
  './hadith.html',
  './hifz-test.html',
  './index.html',
  './audio-studio.html',
  './sadaqah.html',
  './js/channel/channel-audio-boost.js',
  './js/channel/channel-broadcast-pro.js',
  './js/channel/channel-core.js',
  './js/channel/channel-fx.js',
  './js/channel/channel-offline.js',
  './js/channel/channel-ramadaniyat.js',
  './js/core/dashboard.js',
  './js/core/downloader.js',
  './js/core/firebase.js',
  './js/core/global-audio-bridge.js',
  './js/core/notifications-reminders.js',
  './js/core/prayer-adhan-pro.js',
  './js/core/protect.js',
  './js/core/schedule.js',
  './js/core/reciters-archive-pro.js',
  './js/core/khashia-archive-pro.js',
  './js/core/script.js',
  './js/core/podcasts-youtube-hub.js',
  './js/core/feedback-voice-fab.js',
  './js/core/prophets-encyclopedia.js',
  './js/core/seerah-academy-data.js',
  './js/core/seerah-academy-app.js',
  './js/core/islamic-quiz-data.js',
  './js/core/islamic-quiz-app.js',
  './js/core/hajj-umrah-guide.js',
  './js/core/dawah-cards-maker.js',
  './js/core/quran-mutashabihat.js',
  './js/core/islamic-super-hub-v165.js',
  './js/core/tajweed-academy-pro.js',
  './js/core/anasheed-ibtihalat-hub.js',
  './js/core/mobile-polish-v193.js',
  './js/core/audio-studio-pro.js',
  './js/core/khushoo-focus-cinema-v191.js',
  './js/global-flagship-v190.js',
  './js/core/world-class-ui-v188.js',
  './js/core/editorial-craft-v186.js',
  './js/core/ui-overhaul-v185.js',
  './js/core/friday-sunnah-hub.js',
  './js/core/khatmah-pro-suite.js',
  './js/core/memorials-rahiloon.js',
  './js/core/admin-super-control.js',
  './js/core/tilawat-world-suite.js',
  './js/core/sadaqah-portal.js',
  './js/core/fatwa-bank-100.js',
  './js/core/fatwa-bank-extra.js',
  './js/core/ai-fatwa-pro.js',
  './js/library/library-books-data.js',
  './js/library/book-shuruh-engine.js',
  './js/mushaf/mushaf-asbab-nuzul.js',
  './js/mushaf/mushaf-pro-addons.js',
  './js/mushaf/mushaf-qiraat.js',
  './js/mushaf/mushaf-surah-cards-data.js',
  './js/mushaf/mushaf-master-v103.js',
  './js/mushaf/mushaf-share-pro.js',
  './js/mushaf/mushaf-tajweed.js',
  './js/mushaf/mushaf-voice-hifz.js',
  './js/reels/islamic-live-addons.js',
  './js/reels/reels-addons.js',
  './js/reels/studio-cloud-media.js',
  './manifest.json',
  './mushaf.html',
  './ota/ota-updater.js',
  './reels-pro-studio.html'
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

// 2. مسح الكاش القديم مع حماية كاش الخطوط وكتب الحديث من المسح
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== APP_CACHE && k !== FONTS_CACHE && k !== HADITH_CACHE && k !== OTA_CACHE && k !== OFFLINE_AUDIO_CACHE)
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

// 3. اعتراض الطلبات وتشغيل التطبيق والمصحف والحديث أوفلاين
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  // عدم اعتراض البث الإذاعي المباشر نهائياً حتى لا يتوقف البث
  if (url.hostname.includes("radiojar") || url.hostname.includes("qurango")) return;

  // أ) خط المصحف QCF وخطوط جوجل: الكاش أولاً ثم الشبكة
if (
    url.hostname.includes("verses.quran.foundation") ||
    url.hostname.includes("fonts.googleapis.com") ||
    url.hostname.includes("fonts.gstatic.com") ||
    (url.hostname.includes("cdn.jsdelivr.net") && (url.pathname.includes("quran-data-kfgqpc") || url.pathname.includes("Quran-Tajweed-Engine") || url.pathname.includes("pdfjs-dist"))) ||
    (url.hostname.includes("cdnjs.cloudflare.com") && url.pathname.includes("pdf.js"))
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

  // ب) ملفات كتب الحديث الشريف (JSON) من cdn.jsdelivr.net: الكاش أولاً ثم الشبكة
if (
    url.hostname.includes("cdn.jsdelivr.net") &&
    (url.pathname.includes("hadith-json") || url.pathname.includes("hadith-api") || url.pathname.includes("hisn_almuslim"))
  ) {
    event.respondWith(
      caches.open(HADITH_CACHE).then(async (cache) => {
        const cached = await cache.match(req);
        if (cached) return cached;
        try {
          const fresh = await fetch(req);
          if (fresh && (fresh.ok || fresh.type === "opaque")) {
            cache.put(req, fresh.clone());
          }
          return fresh;
        } catch {
          return new Response("{}", { headers: { "Content-Type": "application/json" } });
        }
      })
    );
    return;
  }

  // ج-0) تشغيل التلاوات المحفوظة أوفلاين من كاش الصوت (حتى للسيرفرات الخارجية بدون CORS)
  if (/\.(mp3|m4a|ogg|wav)(\?|$)/i.test(url.pathname) || url.hostname.includes("mp3quran") || url.hostname.includes("archive.org") || url.hostname.includes("quranicaudio") || url.hostname.includes("everyayah") || url.hostname.includes("cloudinary")) {
    event.respondWith(
      caches.open(OFFLINE_AUDIO_CACHE).then(async (cache) => {
        const hit = await cache.match(req, { ignoreSearch: true }) || await cache.match(req.url);
        if (hit) return hit;
        return fetch(req);
      })
    );
    return;
  }

  // تجاهل باقي الـ APIs الخارجية (تُدار تلقائياً عبر IndexedDB داخل الصفحات)
  if (url.origin !== self.location.origin) return;
  // تجاهل جميع مسارات الـ API السحابية و version.json حتى لا يطابقها ignoreSearch بكاش مجلد آخر!
  if (url.pathname.startsWith("/api/") || url.pathname.endsWith("/version.json")) return;

  // ج) فتح الصفحات (تنقّل المتصفح): محاولة شبكة سريعة ثم الكاش المخصص للصفحة فوراً
  if (req.mode === "navigate") {
    event.respondWith(
      (async () => {
        const otaCache = await caches.open(OTA_CACHE);
        const otaNav = await otaCache.match(req, { ignoreSearch: true });
        if (otaNav) return otaNav;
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

        if (url.pathname.includes("hadith")) {
          const cachedHadith = await cache.match("./hadith.html");
          if (cachedHadith) return cachedHadith;
        }

        if (url.pathname.includes("mushaf")) {
          const cachedMushaf = await cache.match("./mushaf.html");
          if (cachedMushaf) return cachedMushaf;
        }

        if (url.pathname.includes("reels-pro-studio")) {
          const cachedStudio = await cache.match("./reels-pro-studio.html");
          if (cachedStudio) return cachedStudio;
        }

        if (url.pathname.includes("hifz-test")) {
          const cachedHifz = await cache.match("./hifz-test.html");
          if (cachedHifz) return cachedHifz;
        }

        const cachedIndex = await cache.match("./index.html");
        return cachedIndex || new Response("يرجى فتح التطبيق مرة واحدة مع الإنترنت لتفعيل وضع الأوفلاين.", {
          headers: { "Content-Type": "text/plain; charset=utf-8" }
        });
      })()
    );
    return;
  }

  // د) ملفات CSS و JS والصور الداخلية: الكاش أولاً لسرعة الفتح الفورية
  event.respondWith(
    (async () => {
      const otaCache = await caches.open(OTA_CACHE);
      const otaHit = await otaCache.match(req, { ignoreSearch: true });
      if (otaHit) return otaHit;
      const cache = await caches.open(APP_CACHE);
      const cached = await cache.match(req, { ignoreSearch: true });
      if (cached) return cached;
      try {
        const fresh = await fetch(req);
        if (fresh && fresh.ok) cache.put(req, fresh.clone());
        return fresh;
      } catch {
        return new Response("", { status: 408 });
      }
    })()
  );
});
