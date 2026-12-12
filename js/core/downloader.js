// js/core/downloader.js — v143: مركز التحميل والقص الاحترافي (يوتيوب، فيسبوك، تيك توك، إنستجرام، X، ساوندكلاود • شريط تقدم بالـ MB • لصق ذكي • حفظ في معرض الـ APK)
(() => {
  "use strict";
  if (window.__TILAWAT_DL_PRO_V143__) return;
  window.__TILAWAT_DL_PRO_V143__ = true;

  const API_DL_URL = (location.hostname === "tilawat-quran-eight.vercel.app" || location.hostname.endsWith(".vercel.app"))
    ? "/api/media-downloader"
    : "https://tilawat-quran-eight.vercel.app/api/media-downloader";

  // شعارات SVG رسمية حادة لجميع المنصات
  const LOGOS = {
    youtube: '<svg viewBox="0 0 24 24" width="18" height="18"><path fill="#FF0000" d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8z"/><path fill="#FFF" d="M9.6 15.6V8.4l6.3 3.6-6.3 3.6z"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" width="18" height="18"><circle cx="12" cy="12" r="11" fill="#1877F2"/><path fill="#FFF" d="M15.4 12.8l.4-2.7h-2.6V8.3c0-.7.4-1.5 1.5-1.5h1.2V4.5s-1.1-.2-2.1-.2c-2.2 0-3.6 1.3-3.6 3.7v2.1H7.8v2.7h2.4V20h3v-7.2h2.2z"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24" width="18" height="18"><rect width="24" height="24" rx="6" fill="#0F0F12"/><path fill="#25F4EE" d="M16.2 6.8a4.2 4.2 0 0 1-1.6-2.4h-2.2v10.2a2.2 2.2 0 1 1-1.6-2.1V10a4.6 4.6 0 1 0 3.9 4.5V9.2a6.4 6.4 0 0 0 3.7 1.2V8.1a4.1 4.1 0 0 1-2.2-1.3z"/><path fill="#FE2C55" d="M16.9 7.4a4.2 4.2 0 0 1-1.6-2.4h-2.2v10.2a2.2 2.2 0 1 1-1.6-2.1v-2.5a4.6 4.6 0 1 0 3.9 4.5V9.8a6.4 6.4 0 0 0 3.7 1.2V8.7a4.1 4.1 0 0 1-2.2-1.3z"/><path fill="#FFF" d="M16.5 7.1a4.2 4.2 0 0 1-1.6-2.4h-2v10.2a2.2 2.2 0 1 1-1.6-2.1v-2.4a4.6 4.6 0 1 0 3.8 4.5V9.5a6.4 6.4 0 0 0 3.6 1.2V8.4a4.1 4.1 0 0 1-2.2-1.3z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" width="18" height="18"><defs><linearGradient id="igG143" x1="0" y1="24" x2="24" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#F58529"/><stop offset="0.5" stop-color="#DD2A7B"/><stop offset="1" stop-color="#515BD4"/></linearGradient></defs><rect width="24" height="24" rx="6" fill="url(#igG143)"/><rect x="5" y="5" width="14" height="14" rx="4" fill="none" stroke="#FFF" stroke-width="1.9"/><circle cx="12" cy="12" r="3.2" fill="none" stroke="#FFF" stroke-width="1.9"/><circle cx="16.4" cy="7.6" r="1.1" fill="#FFF"/></svg>',
    twitter: '<svg viewBox="0 0 24 24" width="18" height="18"><rect width="24" height="24" rx="6" fill="#111"/><path fill="#FFF" d="M16.9 5h2.4l-5.2 6 6.1 8h-4.8l-3.8-4.9L7.3 19H4.9l5.6-6.4L4.7 5h4.9l3.4 4.5L16.9 5zm-.8 12.6h1.3L8.1 6.3H6.7l9.4 11.3z"/></svg>',
    soundcloud: '<svg viewBox="0 0 24 24" width="18" height="18"><rect width="24" height="24" rx="6" fill="#FF5500"/><path fill="#FFF" d="M17.7 10.6a3 3 0 0 0-.9.1 4.4 4.4 0 0 0-8.6 1v4.7h9.5a2.9 2.9 0 0 0 0-5.8zM6.5 11.3h1v5.1h-1v-5.1zm-2 1.1h1v4h-1v-4zm-2 1.2h1v2.8h-1v-2.8z"/></svg>',
    direct: '<svg viewBox="0 0 24 24" width="18" height="18"><rect width="24" height="24" rx="6" fill="#10B981"/><path fill="none" stroke="#FFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M12 5v10m0 0l-4-4m4 4l4-4M5 19h14"/></svg>'
  };

  const PLATFORMS = [
    { id: "youtube", match: /(?:youtube\.com|youtu\.be|music\.youtube\.com)/i, name: "يوتيوب", color: "#FF0000", helper: "https://cobalt.tools" },
    { id: "facebook", match: /(?:facebook\.com|fb\.watch|fb\.com)/i, name: "فيسبوك", color: "#1877F2", helper: "https://fdown.net" },
    { id: "tiktok", match: /(?:tiktok\.com|vm\.tiktok\.com|vt\.tiktok\.com)/i, name: "تيك توك", color: "#25F4EE", helper: "https://snaptik.app" },
    { id: "instagram", match: /(?:instagram\.com|instagr\.am)/i, name: "إنستجرام", color: "#DD2A7B", helper: "https://snapinsta.app" },
    { id: "twitter", match: /(?:twitter\.com|x\.com|t\.co)/i, name: "إكس / تويتر", color: "#e0be74", helper: "https://ssstwitter.com" },
    { id: "soundcloud", match: /(?:soundcloud\.com|on\.soundcloud\.com)/i, name: "ساوندكلاود", color: "#FF5500", helper: "https://cobalt.tools" }
  ];

  // حالة الواجهة والتنزيلات
  let inspectedMedia = null;
  let selectedMode = "video"; // "video" | "audio"
  let selectedOptionId = "";
  let lastAutoClipboardUrl = "";
  let downloadTasks = []; // [{ id, title, platform, ext, mime, status:'downloading'|'extracting'|'saving'|'done'|'error', pct, loadedBytes, totalBytes, speedBps, blob, objectUrl, filename, abortCtrl }]
  let taskIdSeq = 1;

  // حالة المقص (Trimmer)
  let mediaObjectUrl = null;
  let mediaType = "video";
  let mediaDuration = 0;
  let trimStart = 0;
  let trimEnd = 0;

  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }
  function toast(msg) {
    if (typeof window.showToast === "function") window.showToast(msg);
  }
  function detectPlatform(url) {
    const u = String(url || "").trim();
    const hit = PLATFORMS.find((p) => p.match.test(u));
    if (hit) return hit;
    if (/\.(mp3|m4a|wav|ogg|aac|mp4|webm|mov)(\?.*)?$/i.test(u)) {
      return { id: "direct", name: "رابط مباشر", color: "#10B981", helper: "" };
    }
    return { id: "direct", name: "رابط وسائط", color: "#10B981", helper: "https://cobalt.tools" };
  }
  function isSupportedUrl(txt) {
    const s = String(txt || "").trim();
    if (!/^https?:\/\/\S+$/i.test(s) || s.length > 500) return false;
    return PLATFORMS.some((p) => p.match.test(s)) || /\.(mp4|mp3|m4a|wav|webm|ogg|aac)(\?.*)?$/i.test(s);
  }
  function fmtSec(sec) {
    if (!isFinite(sec) || sec < 0) return "00:00";
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = Math.floor(sec % 60);
    return h > 0
      ? (h + ":" + String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0"))
      : (String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0"));
  }
  function fmtMB(bytes) {
    const n = Number(bytes) || 0;
    if (n <= 0) return "0 MB";
    if (n >= 1024 * 1024 * 1024) return (n / (1024 * 1024 * 1024)).toFixed(2) + " GB";
    if (n >= 1024 * 1024) return (n / (1024 * 1024)).toFixed(1) + " MB";
    return Math.max(1, Math.round(n / 1024)) + " KB";
  }

  // ================= التنسيقات الاحترافية (متوافقة 100% مع الموبايل والكمبيوتر والوضع الفاتح والداكن) =================
  function injectProStyles() {
    if (document.getElementById("tilawatDownloaderProCss")) return;
    const css = [
      ".dlp-shell { display: flex; flex-direction: column; gap: 14px; direction: rtl; padding-bottom: 52px; max-width: 920px; margin: 0 auto; }",
      ".dlp-hero { padding: 18px 16px; border-radius: 22px; background: radial-gradient(circle at top left, rgba(224,190,116,0.2), transparent 55%), linear-gradient(155deg, color-mix(in srgb, var(--surface) 88%, #072017), var(--surface)); border: 1.5px solid color-mix(in srgb, var(--gold, #d4af64) 44%, var(--border)); display: flex; flex-direction: column; gap: 12px; }",
      ".dlp-hero h2 { margin: 0; font-family: 'Amiri', serif; font-size: clamp(1.45rem, 3.8vw, 1.95rem); color: var(--gold, #e0be74); }",
      ".dlp-hero p { margin: 2px 0 0; font-size: 0.82rem; color: var(--muted); line-height: 1.6; }",
      ".dlp-plats { display: flex; gap: 7px; flex-wrap: wrap; align-items: center; }",
      ".dlp-plat-chip { display: inline-flex; align-items: center; gap: 6px; padding: 6px 11px; border-radius: 999px; font-size: 0.76rem; font-weight: 800; background: color-mix(in srgb, var(--bg) 56%, var(--surface)); border: 1px solid var(--border); color: var(--text); transition: all 0.16s ease; }",
      ".dlp-plat-chip.active { border-color: var(--gold, #e0be74); background: rgba(224,190,116,0.18); transform: scale(1.04); box-shadow: 0 4px 14px rgba(0,0,0,0.2); }",
      ".dlp-input-wrap { display: flex; gap: 7px; flex-wrap: wrap; align-items: stretch; }",
      ".dlp-url-box { flex: 1; min-width: 210px; display: flex; align-items: center; gap: 6px; padding: 4px 6px 4px 10px; border-radius: 15px; background: color-mix(in srgb, var(--bg) 62%, var(--surface)); border: 1.5px solid color-mix(in srgb, var(--gold, #d4af64) 38%, var(--border)); }",
      ".dlp-url-box input { flex: 1; min-width: 0; border: none; background: transparent; color: var(--text); font-family: inherit; font-size: 0.88rem; outline: none; padding: 8px 4px; direction: ltr; text-align: right; }",
      ".dlp-paste-btn { border: none; border-radius: 10px; padding: 7px 11px; font-family: inherit; font-size: 0.76rem; font-weight: 800; cursor: pointer; background: rgba(224,190,116,0.18); color: var(--gold, #e0be74); white-space: nowrap; }",
      ".dlp-fetch-btn { border: none; border-radius: 14px; padding: 11px 18px; font-family: inherit; font-size: 0.88rem; font-weight: 900; cursor: pointer; background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14; display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-width: 138px; }",
      ".dlp-clip-banner { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; padding: 9px 12px; border-radius: 13px; background: rgba(16,185,129,0.14); border: 1px solid rgba(16,185,129,0.42); font-size: 0.79rem; }",
      ".dlp-media-card { padding: 16px; border-radius: 20px; background: var(--surface); border: 1.5px solid color-mix(in srgb, var(--gold, #d4af64) 44%, var(--border)); display: flex; flex-direction: column; gap: 13px; }",
      ".dlp-media-head { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }",
      ".dlp-thumb { width: 132px; height: 78px; border-radius: 13px; object-fit: cover; background: #071b14; flex-shrink: 0; border: 1px solid var(--border); }",
      ".dlp-mode-tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; padding: 5px; border-radius: 14px; background: color-mix(in srgb, var(--bg) 56%, var(--surface)); border: 1px solid var(--border); }",
      ".dlp-mode-btn { padding: 9px 10px; border-radius: 11px; border: none; background: transparent; color: var(--muted); font-family: inherit; font-size: 0.85rem; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 6px; transition: all 0.16s ease; }",
      ".dlp-mode-btn.active { background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14; box-shadow: 0 4px 14px rgba(212,175,100,0.28); }",
      ".dlp-qual-list { display: grid; grid-template-columns: repeat(auto-fill, minmax(235px, 1fr)); gap: 8px; }",
      ".dlp-qual-item { padding: 11px 12px; border-radius: 14px; cursor: pointer; text-align: right; font-family: inherit; background: color-mix(in srgb, var(--bg) 55%, var(--surface)); border: 1.5px solid var(--border); color: var(--text); display: flex; align-items: center; justify-content: space-between; gap: 10px; transition: all 0.15s ease; }",
      ".dlp-qual-item:hover { border-color: color-mix(in srgb, var(--gold, #d4af64) 60%, var(--border)); }",
      ".dlp-qual-item.selected { border-color: #10b981; background: rgba(16,185,129,0.14); box-shadow: 0 6px 16px rgba(0,0,0,0.18); }",
      ".dlp-size-pill { padding: 4px 9px; border-radius: 999px; font-size: 0.74rem; font-weight: 900; background: rgba(224,190,116,0.16); color: var(--gold, #e0be74); direction: ltr; white-space: nowrap; }",
      ".dlp-qual-item.selected .dlp-size-pill { background: #10b981; color: #fff; }",
      ".dlp-cta-row { display: flex; gap: 8px; flex-wrap: wrap; }",
      ".dlp-dl-main-btn { flex: 1; min-width: 190px; padding: 13px 16px; border-radius: 15px; border: none; font-family: inherit; font-size: 0.94rem; font-weight: 900; cursor: pointer; background: linear-gradient(135deg, #10b981, #047857); color: #fff; box-shadow: 0 8px 22px rgba(16,185,129,0.3); }",
      ".dlp-queue-card { padding: 14px; border-radius: 18px; background: var(--surface); border: 1px solid var(--border); display: flex; flex-direction: column; gap: 9px; }",
      ".dlp-task-row { padding: 11px 12px; border-radius: 14px; background: color-mix(in srgb, var(--bg) 55%, var(--surface)); border: 1px solid var(--border); display: flex; flex-direction: column; gap: 7px; }",
      ".dlp-prog-bar { width: 100%; height: 7px; border-radius: 999px; background: rgba(255,255,255,0.1); overflow: hidden; }",
      ".dlp-prog-fill { height: 100%; border-radius: 999px; background: linear-gradient(90deg, #10b981, #e0be74); transition: width 0.2s ease; }",
      ".dlp-bg-pill { position: fixed; bottom: calc(74px + env(safe-area-inset-bottom, 0px)); left: 50%; transform: translateX(-50%); z-index: 9850; padding: 9px 14px; border-radius: 999px; background: rgba(7,26,19,0.96); border: 1.5px solid #e0be74; color: #f7f3e8; box-shadow: 0 12px 32px rgba(0,0,0,0.55); display: flex; align-items: center; gap: 10px; font-size: 0.78rem; font-weight: 800; cursor: pointer; direction: rtl; max-width: 92vw; }",
      ".dlp-bg-pill.hidden { display: none !important; }",
      "@media (max-width: 600px) { .dlp-fetch-btn { width: 100%; } .dlp-thumb { width: 100%; height: 168px; } }"
    ].join("\n");
    const st = document.createElement("style");
    st.id = "tilawatDownloaderProCss";
    st.textContent = css;
    document.head.appendChild(st);
  }

  // ================= بناء الواجهة الاحترافية داخل #tab-downloader =================
  function upgradeDownloaderDom() {
    const sec = document.getElementById("tab-downloader");
    if (!sec || sec.dataset.dlpUpgraded === "1") return;
    sec.dataset.dlpUpgraded = "1";

    const existingTrimmer = document.getElementById("trimmerStage");
    const proWrap = document.createElement("div");
    proWrap.className = "dlp-shell";
    proWrap.id = "dlpProShell";
    proWrap.innerHTML = [
      '<div class="dlp-hero">',
      '  <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;flex-wrap:wrap;">',
      '    <div style="flex:1;min-width:200px;">',
      '      <h2>مركز التحميل والقص الذكي ⬇️✂️</h2>',
      '      <p>حمّل الفيديوهات والصوتيات من يوتيوب، فيسبوك، تيك توك، إنستجرام، X، وساوندكلاود مع اختيار الجودة ومعرفة الحجم بالميجابايت والتحميل في الخلفية.</p>',
      '    </div>',
      '    <button type="button" class="dlp-paste-btn hidden" id="dlpAdminYtCookiesBtn" style="border:1px solid rgba(224,190,116,0.48);padding:8px 12px;">🔑 كوكيز يوتيوب (للمشرف)</button>',
      '  </div>',
      '  <div class="dlp-plats" id="dlpPlatsRow">' +
          PLATFORMS.map((p) =>
            '<span class="dlp-plat-chip" data-dlp-plat="' + p.id + '">' + (LOGOS[p.id] || "") + '<span>' + p.name + '</span></span>'
          ).join("") +
          '<span class="dlp-plat-chip" data-dlp-plat="direct">' + LOGOS.direct + '<span>روابط مباشرة</span></span>' +
      '  </div>',
      '  <div id="dlpClipBannerWrap"></div>',
      '  <div class="dlp-input-wrap">',
      '    <div class="dlp-url-box">',
      '      <span id="dlpInputLogo" style="display:inline-flex;align-items:center;flex-shrink:0;">' + LOGOS.direct + '</span>',
      '      <input type="url" id="dlUrlInput" placeholder="الصق رابط يوتيوب، فيسبوك، تيك توك، إنستجرام أو رابط صوت..." autocomplete="off" />',
      '      <button type="button" class="dlp-paste-btn" id="dlpSmartPasteBtn" title="لصق الرابط المنسوخ وفحصه فوراً">📋 لصق ذكي</button>',
      '    </div>',
      '    <button type="button" class="dlp-fetch-btn" id="dlFetchBtn">🔍 فحص واستخراج</button>',
      '  </div>',
      '  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">',
      '    <label class="dl-upload-local-btn" style="cursor:pointer;font-size:0.8rem;font-weight:800;color:var(--gold);display:inline-flex;align-items:center;gap:6px;">',
      '      <span>📁 أو اختر فيديو / ملف صوتي من جهازك لقصّه فوراً</span>',
      '      <input type="file" id="dlLocalFileInput" accept="audio/*,video/*" class="hidden" />',
      '    </label>',
      '    <span style="font-size:0.73rem;color:var(--muted);">✨ يكشف آخر رابط منسوخ تلقائياً</span>',
      '  </div>',
      '</div>',

      '<div class="dlp-media-card hidden" id="dlLoadingState" style="text-align:center;padding:28px;align-items:center;">',
      '  <div class="amw-avatar-ring" style="width:46px;height:46px;animation:spinSlow 1.8s linear infinite;"></div>',
      '  <strong style="color:var(--gold);font-size:0.95rem;" id="dlpLoadingTxt">جاري فحص الرابط واستخراج الجودات والأحجام بالميجابايت...</strong>',
      '  <small style="color:var(--muted);font-size:0.77rem;">قد يستغرق الأمر بضع ثوانٍ لفحص دقة الفيديو وحجم كل جودة</small>',
      '</div>',

      '<div class="dlp-media-card hidden" id="dlErrorBox" style="border-color:rgba(239,68,68,0.5);background:rgba(239,68,68,0.08);">',
      '  <strong id="dlErrorMsg" style="color:#fca5a5;font-size:0.86rem;line-height:1.65;"></strong>',
      '  <div id="dlAlternativeWrap" style="display:flex;gap:8px;flex-wrap:wrap;"></div>',
      '</div>',

      '<div id="dlpResultHost"></div>',
      '<div id="dlpQueueHost"></div>'
    ].join("\n");

    sec.innerHTML = "";
    sec.appendChild(proWrap);
    if (existingTrimmer) proWrap.appendChild(existingTrimmer);

    // إنشاء الشريط العائم للتحميل بالخلفية عند التنقل لتبويب آخر
    if (!document.getElementById("dlpBgProgressPill")) {
      const pill = document.createElement("button");
      pill.type = "button";
      pill.id = "dlpBgProgressPill";
      pill.className = "dlp-bg-pill hidden";
      pill.onclick = () => document.querySelector('.nav-btn[data-tab="downloader"]')?.click();
      document.body.appendChild(pill);
    }
  }

  function highlightPlatformInUi(url) {
    const plat = detectPlatform(url);
    const inpLogo = document.getElementById("dlpInputLogo");
    if (inpLogo) inpLogo.innerHTML = LOGOS[plat.id] || LOGOS.direct;
    document.querySelectorAll("[data-dlp-plat]").forEach((el) => {
      el.classList.toggle("active", Boolean(url) && el.dataset.dlpPlat === plat.id);
    });
  }

  // ================= الكشف الذكي عن الحافظة (Clipboard Auto-Detect) =================
  async function checkClipboardForLink(autoRunIfEmpty = false) {
    if (!navigator.clipboard || typeof navigator.clipboard.readText !== "function") return;
    try {
      if (navigator.permissions && typeof navigator.permissions.query === "function") {
        const perm = await navigator.permissions.query({ name: "clipboard-read" }).catch(() => null);
        if (!perm || perm.state !== "granted") return;
      } else {
        return;
      }
      const txt = (await navigator.clipboard.readText() || "").trim();
      if (!isSupportedUrl(txt)) return;
      const inp = document.getElementById("dlUrlInput");
      const curVal = inp ? inp.value.trim() : "";
      if (txt === curVal && inspectedMedia) return;

      const plat = detectPlatform(txt);
      if (autoRunIfEmpty && !curVal && txt !== lastAutoClipboardUrl) {
        lastAutoClipboardUrl = txt;
        if (inp) inp.value = txt;
        highlightPlatformInUi(txt);
        toast("📋 تم لصق رابط " + plat.name + " المنسوخ تلقائياً — جاري الفحص...");
        inspectMediaUrl(txt);
        return;
      }

      const wrap = document.getElementById("dlpClipBannerWrap");
      if (wrap && txt !== curVal) {
        wrap.innerHTML =
          '<div class="dlp-clip-banner">' +
            '<div style="display:flex;align-items:center;gap:8px;min-width:0;flex:1;">' +
              (LOGOS[plat.id] || LOGOS.direct) +
              '<span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"><strong>رابط ' + esc(plat.name) + ' في الحافظة:</strong> ' + esc(txt.slice(0, 48)) + '...</span>' +
            '</div>' +
            '<button type="button" class="dlp-paste-btn" id="dlpUseClipNowBtn" style="background:#10b981;color:#fff;">فحص فوري ⚡</button>' +
          '</div>';
        document.getElementById("dlpUseClipNowBtn").onclick = () => {
          lastAutoClipboardUrl = txt;
          wrap.innerHTML = "";
          if (inp) inp.value = txt;
          highlightPlatformInUi(txt);
          inspectMediaUrl(txt);
        };
      }
    } catch {}
  }

  // ================= فحص الرابط عبر الخادم الذكي /api/media-downloader =================
  async function inspectMediaUrl(rawUrl) {
    const url = String(rawUrl || "").trim();
    if (!url || !/^https?:\/\//i.test(url)) {
      return toast("الصق رابطاً صحيحاً يبدأ بـ https:// أولاً.");
    }
    highlightPlatformInUi(url);
    const plat = detectPlatform(url);
    const loader = document.getElementById("dlLoadingState");
    const loadTxt = document.getElementById("dlpLoadingTxt");
    const errBox = document.getElementById("dlErrorBox");
    const resHost = document.getElementById("dlpResultHost");

    errBox?.classList.add("hidden");
    if (resHost) resHost.innerHTML = "";
    inspectedMedia = null;
    if (loadTxt) loadTxt.textContent = "جاري فحص رابط " + plat.name + " وحساب الميجات لكل جودة...";
    loader?.classList.remove("hidden");

    // 1) المسار الذهبي داخل الـ APK: استخراج يوتيوب مباشرة من IP هاتف المستخدم نفسه (بدون حظر سيرفرات ولا حاجة لكوكيز!)
    if (plat.id === "youtube" && window.TilawatNativeSave && typeof window.TilawatNativeSave.fetchYouTubeDirect === "function") {
      try {
        const ytIdMatch = url.match(/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([a-zA-Z0-9_-]{11})/);
        const ytId = ytIdMatch ? ytIdMatch[1] : "";
        if (ytId) {
          const nativeRaw = window.TilawatNativeSave.fetchYouTubeDirect(ytId);
          const nativeData = JSON.parse(nativeRaw || "null");
          if (nativeData && nativeData.ok && ((nativeData.videoOptions && nativeData.videoOptions.length) || (nativeData.audioOptions && nativeData.audioOptions.length))) {
            loader?.classList.add("hidden");
            inspectedMedia = { ...nativeData, sourceUrl: url, fromNativePhoneIp: true };
            const hasV = Array.isArray(nativeData.videoOptions) && nativeData.videoOptions.length > 0;
            selectedMode = hasV ? "video" : "audio";
            const activeL = selectedMode === "video" ? nativeData.videoOptions : nativeData.audioOptions;
            selectedOptionId = activeL[0]?.id || "";
            renderInspectedMediaCard();
            return;
          }
        }
      } catch {}
    }

    try {
      const ctrl = new AbortController();
      const tm = setTimeout(() => ctrl.abort(), 24000);
      const res = await fetch(API_DL_URL + "?action=inspect&url=" + encodeURIComponent(url), { signal: ctrl.signal, cache: "no-store" });
      clearTimeout(tm);
      const data = await res.json().catch(() => null);
      loader?.classList.add("hidden");

      if (data && data.ok && ((data.videoOptions && data.videoOptions.length) || (data.audioOptions && data.audioOptions.length))) {
        inspectedMedia = { ...data, sourceUrl: url };
        const hasV = Array.isArray(data.videoOptions) && data.videoOptions.length > 0;
        const hasA = Array.isArray(data.audioOptions) && data.audioOptions.length > 0;
        selectedMode = (data.mediaKind === "audio" || !hasV) ? "audio" : "video";
        const activeList = selectedMode === "video" ? data.videoOptions : data.audioOptions;
        selectedOptionId = activeList[0]?.id || (hasA ? data.audioOptions[0].id : "");
        renderInspectedMediaCard();
        return;
      }

      showFallbackHelper(url, plat, data?.error || "");
    } catch {
      loader?.classList.add("hidden");
      showFallbackHelper(url, plat, "");
    }
  }

  function showFallbackHelper(targetUrl, plat, errDetail) {
    const errBox = document.getElementById("dlErrorBox");
    const msg = document.getElementById("dlErrorMsg");
    const alt = document.getElementById("dlAlternativeWrap");
    if (!errBox || !msg) return;
    errBox.classList.remove("hidden");
    msg.innerHTML = (errDetail ? (esc(errDetail) + "<br>") : "") +
      "بعض روابط " + esc(plat.name) + " تكون محمية أو خاصة. يمكنك نسخ الرابط وفتحه في بوابة سريعة، ثم قصّه هنا فوراً:";
    if (alt) {
      alt.innerHTML =
        '<button type="button" class="dlp-paste-btn" id="dlpRetryInspectBtn" style="background:rgba(224,190,116,0.2);color:var(--gold);">↻ إعادة المحاولة</button>' +
        '<a class="btn-outline" href="' + esc(plat.helper || "https://cobalt.tools") + '" target="_blank" rel="noopener" style="font-size:0.78rem;padding:7px 12px;">تحميل عبر ' + esc(plat.name) + ' ↗</a>' +
        '<a class="btn-outline" href="https://cobalt.tools" target="_blank" rel="noopener" style="font-size:0.78rem;padding:7px 12px;">Cobalt السريع ↗</a>';
      document.getElementById("dlpRetryInspectBtn").onclick = () => inspectMediaUrl(targetUrl);
    }
  }

  // ================= رسم بطاقة الاختيارات (فيديو / صوت + الميجات لكل جودة) =================
  function renderInspectedMediaCard() {
    const host = document.getElementById("dlpResultHost");
    if (!host || !inspectedMedia) return;

    const m = inspectedMedia;
    const plat = detectPlatform(m.sourceUrl);
    const vList = Array.isArray(m.videoOptions) ? m.videoOptions : [];
    const aList = Array.isArray(m.audioOptions) ? m.audioOptions : [];
    const hasBoth = vList.length > 0 && aList.length > 0;
    const list = selectedMode === "video" ? (vList.length ? vList : aList) : (aList.length ? aList : vList);
    if (!list.some((x) => x.id === selectedOptionId) && list[0]) {
      selectedOptionId = list[0].id;
    }
    const chosen = list.find((x) => x.id === selectedOptionId) || list[0];

    host.innerHTML = [
      '<div class="dlp-media-card">',
      '  <div class="dlp-media-head">',
      (m.thumbnail ? '<img class="dlp-thumb" src="' + esc(m.thumbnail) + '" alt="" />' : '<div class="dlp-thumb" style="display:grid;place-items:center;font-size:32px;">' + (selectedMode === "audio" ? "🎵" : "🎬") + '</div>'),
      '    <div style="flex:1;min-width:190px;display:flex;flex-direction:column;gap:5px;">',
      '      <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;">',
      '        <span class="dlp-plat-chip active" style="padding:4px 9px;font-size:0.72rem;">' + (LOGOS[plat.id] || LOGOS.direct) + '<span>' + esc(plat.name) + '</span></span>',
      (m.durationSec > 0 ? '<span class="dlp-size-pill" style="font-size:0.71rem;">⏱️ ' + fmtSec(m.durationSec) + '</span>' : ''),
      '      </div>',
      '      <strong style="font-size:0.95rem;line-height:1.5;color:var(--text);">' + esc(m.title || "ملف وسائط") + '</strong>',
      (m.author ? '<span style="font-size:0.76rem;color:var(--muted);">' + esc(m.author) + '</span>' : ''),
      '    </div>',
      '  </div>',

      (hasBoth
        ? '<div class="dlp-mode-tabs">' +
            '<button type="button" class="dlp-mode-btn ' + (selectedMode === "video" ? "active" : "") + '" data-dlp-mode="video">🎬 تحميل كفيديو (' + vList.length + ')</button>' +
            '<button type="button" class="dlp-mode-btn ' + (selectedMode === "audio" ? "active" : "") + '" data-dlp-mode="audio">🎵 تحميل كصوت فقط (' + aList.length + ')</button>' +
          '</div>'
        : '<div style="font-size:0.84rem;font-weight:800;color:var(--gold);">' + (selectedMode === "audio" ? "🎵 خيارات الصوت المتاحة:" : "🎬 جودات الفيديو المتاحة:") + '</div>'),

      '  <div class="dlp-qual-list">' +
          list.map((opt) => {
            const sel = opt.id === selectedOptionId;
            const sz = opt.sizeLabel || (opt.sizeBytes > 0 ? fmtMB(opt.sizeBytes) : "حجم متغير");
            return '<button type="button" class="dlp-qual-item ' + (sel ? "selected" : "") + '" data-dlp-opt="' + esc(opt.id) + '">' +
              '<div style="min-width:0;flex:1;">' +
                '<div style="font-size:0.84rem;font-weight:800;">' + (sel ? "● " : "○ ") + esc(opt.label) + '</div>' +
                '<div style="font-size:0.71rem;color:var(--muted);margin-top:2px;">' + esc(opt.sub || opt.ext.toUpperCase()) + '</div>' +
              '</div>' +
              '<span class="dlp-size-pill">' + esc(sz) + '</span>' +
            '</button>';
          }).join("") +
      '  </div>',

      '  <div class="dlp-cta-row">',
      '    <button type="button" class="dlp-dl-main-btn" id="dlpStartDownloadBtn">⬇️ تم — بدء التحميل الآن (' + esc(chosen?.sizeLabel || "") + ')</button>',
      '    <button type="button" class="dlp-paste-btn" id="dlpSendToTrimmerBtn" style="padding:12px 14px;font-size:0.82rem;border:1px solid rgba(224,190,116,0.4);">✂️ قص المقطع</button>',
      '  </div>',
      '</div>'
    ].join("\n");

    host.querySelectorAll("[data-dlp-mode]").forEach((btn) => {
      btn.onclick = () => {
        selectedMode = btn.dataset.dlpMode;
        const nextL = selectedMode === "video" ? vList : aList;
        selectedOptionId = nextL[0]?.id || "";
        renderInspectedMediaCard();
      };
    });
    host.querySelectorAll("[data-dlp-opt]").forEach((btn) => {
      btn.onclick = () => {
        selectedOptionId = btn.dataset.dlpOpt;
        renderInspectedMediaCard();
      };
    });
    document.getElementById("dlpStartDownloadBtn").onclick = () => {
      if (chosen) startQueuedDownload(m, chosen, false);
    };
    document.getElementById("dlpSendToTrimmerBtn").onclick = () => {
      if (chosen) startQueuedDownload(m, chosen, true);
    };
  }

  // ================= محرك التحميل الحي والحفظ الحقيقي المضمون في المعرض (v145) =================
  function isRunningInsideApk() {
    if (window.TilawatNativeSave && typeof window.TilawatNativeSave.beginSave === "function") return true;
    if (window.Capacitor && typeof window.Capacitor.isNativePlatform === "function" && window.Capacitor.isNativePlatform()) return true;
    const ua = navigator.userAgent || "";
    const isLocalHost = location.hostname === "localhost" || location.hostname === "127.0.0.1";
    return /Android/i.test(ua) && (isLocalHost || ua.includes("; wv)"));
  }

  function makeSafeMediaFilename(rawTitle, platformId, ext) {
    // تنظيف عنوان فيسبوك/تيك توك من أرقام المشاهدات والفواصل العربية حتى يقبله MediaStore في جميع أجهزة أندرويد!
    const cleaned = String(rawTitle || "")
      .replace(/[٠-٩0-9.,،٫]+\s*(?:ألف|مليون|مشاهدة|تفاعل|إعجاب|تعليق|مشاركة|views?|likes?)[|•\-\s]*/gi, " ")
      .replace(/[^a-zA-Z0-9\u0621-\u064A\s_-]/g, " ")
      .replace(/\s+/g, "_")
      .replace(/^_+|_+$/g, "")
      .slice(0, 34);
    const stamp = Date.now().toString(36).slice(-5);
    const base = cleaned || ("tilawat_" + (platformId || "media"));
    return base + "_" + stamp + "." + ext;
  }

  function buildBrowserDirectDownloadUrl(opt, filename) {
    // رابط تحميل HTTP حقيقي بـ Content-Disposition: attachment (يُنزله متصفح Chrome/نظام أندرويد للمعرض حتى في الـ APK القديم!)
    return API_DL_URL + "?action=proxy&url=" + encodeURIComponent(opt.url) + "&filename=" + encodeURIComponent(filename);
  }

  function renderDownloadQueue() {
    const host = document.getElementById("dlpQueueHost");
    const bgPill = document.getElementById("dlpBgProgressPill");
    const activeTasks = downloadTasks.filter((t) => ["downloading", "extracting", "saving"].includes(t.status));

    if (bgPill) {
      const dlSec = document.getElementById("tab-downloader");
      const onDlTab = dlSec && dlSec.classList.contains("active");
      if (activeTasks.length && !onDlTab) {
        const cur = activeTasks[0];
        bgPill.textContent = "⬇️ جاري التحميل (" + cur.pct + "%) • " + fmtMB(cur.loadedBytes) + (cur.totalBytes ? (" / " + fmtMB(cur.totalBytes)) : "");
        bgPill.classList.remove("hidden");
      } else {
        bgPill.classList.add("hidden");
      }
    }

    if (!host) return;
    if (!downloadTasks.length) { host.innerHTML = ""; return; }

    host.innerHTML = [
      '<div class="dlp-queue-card">',
      '  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">',
      '    <strong style="font-size:0.9rem;color:var(--gold);">📥 التحميلات النشطة والمكتملة (' + downloadTasks.length + ')</strong>',
      (activeTasks.length === 0 ? '<button type="button" class="dlp-paste-btn" id="dlpClearDoneBtn" style="padding:4px 9px;font-size:0.72rem;">مسح القائمة</button>' : '<span style="font-size:0.74rem;color:#6ee7b7;font-weight:800;">⚡ يحمّل في الخلفية — يمكنك تصفح التطبيق</span>'),
      '  </div>',
      downloadTasks.map((t) => {
        const stTxt = t.status === "downloading"
          ? ("⬇️ جاري التحميل " + t.pct + "% • " + fmtMB(t.loadedBytes) + (t.totalBytes ? (" / " + fmtMB(t.totalBytes)) : "") + (t.speedBps > 0 ? (" • " + fmtMB(t.speedBps) + "/ث") : ""))
          : (t.status === "extracting"
            ? "🎵 جاري استخراج الصوت النقي من الفيديو..."
            : (t.status === "saving"
              ? "💾 جاري الحفظ الفعلي في المعرض / الملفات..."
              : (t.status === "done"
                ? (t.savedFolder
                  ? ("✅ محفوظ فعلياً في: " + t.savedFolder + " (" + fmtMB(t.loadedBytes || t.totalBytes) + ")")
                  : ("✅ تم التنزيل (" + fmtMB(t.loadedBytes || t.totalBytes) + ")"))
                : (t.status === "browser_handoff"
                  ? ("📲 اضغط «حفظ في المعرض الآن» لحفظه فوراً عبر متصفح الهاتف (" + fmtMB(t.loadedBytes || t.totalBytes) + ") — أو حدّث الـ APK للحفظ الصامت المباشر")
                  : ("❌ " + (t.errMsg || "تعذر التحميل المباشر"))))));

        const stClr = t.status === "done" ? "#6ee7b7" : (t.status === "browser_handoff" ? "#f4d88c" : (t.status === "error" ? "#fca5a5" : "var(--muted)"));

        return '<div class="dlp-task-row">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">' +
            '<div style="display:flex;align-items:center;gap:7px;min-width:0;flex:1;">' +
              (LOGOS[t.platform] || LOGOS.direct) +
              '<strong style="font-size:0.82rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(t.title) + '</strong>' +
            '</div>' +
            '<span style="font-size:0.72rem;font-weight:800;color:' + (t.status === "done" ? "#6ee7b7" : (t.status === "error" ? "#fca5a5" : "var(--gold)")) + ';flex-shrink:0;">' + esc(t.ext.toUpperCase()) + '</span>' +
          '</div>' +
          '<div class="dlp-prog-bar"><div class="dlp-prog-fill" style="width:' + Math.max(4, t.pct) + '%;"></div></div>' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">' +
            '<span style="font-size:0.74rem;color:' + stClr + ';line-height:1.5;">' + esc(stTxt) + '</span>' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
              (t.status === "downloading" ? '<button type="button" class="dlp-paste-btn" data-dlp-cancel="' + t.id + '" style="background:rgba(239,68,68,0.16);color:#fca5a5;padding:5px 10px;">إلغاء</button>' : '') +
              (t.savedUri ? '<button type="button" class="dlp-paste-btn" data-dlp-open-uri="' + t.id + '" style="background:rgba(16,185,129,0.22);color:#6ee7b7;padding:5px 10px;">📂 فتح / مشاركة</button>' : '') +
              ((t.status === "browser_handoff" || t.status === "error") && t.browserDlUrl ? '<a class="dlp-paste-btn" href="' + esc(t.browserDlUrl) + '" target="_blank" rel="noopener" style="background:linear-gradient(135deg,#10b981,#047857);color:#fff;padding:5px 11px;text-decoration:none;">⬇️ حفظ في المعرض عبر المتصفح ↗</a>' : '') +
              (t.blob ? '<button type="button" class="dlp-paste-btn" data-dlp-trim-task="' + t.id + '" style="padding:5px 10px;">✂️ قص الآن</button>' : '') +
              (t.status === "done" && t.blob && !t.savedUri ? '<button type="button" class="dlp-paste-btn" data-dlp-resave="' + t.id + '" style="background:rgba(16,185,129,0.2);color:#6ee7b7;padding:5px 10px;">⬇️ حفظ مجدداً</button>' : '') +
            '</div>' +
          '</div>' +
        '</div>';
      }).join(""),
      '</div>'
    ].join("\n");

    document.getElementById("dlpClearDoneBtn")?.addEventListener("click", () => {
      downloadTasks = downloadTasks.filter((t) => ["downloading", "extracting", "saving"].includes(t.status));
      renderDownloadQueue();
    });
    host.querySelectorAll("[data-dlp-cancel]").forEach((b) => {
      b.onclick = () => {
        const t = downloadTasks.find((x) => x.id === Number(b.dataset.dlpCancel));
        if (t && t.abortCtrl) { try { t.abortCtrl.abort(); } catch {} }
        if (t) { t.status = "error"; t.errMsg = "تم إلغاء التحميل"; }
        renderDownloadQueue();
      };
    });
    host.querySelectorAll("[data-dlp-open-uri]").forEach((b) => {
      b.onclick = () => {
        const t = downloadTasks.find((x) => x.id === Number(b.dataset.dlpOpenUri));
        if (!t || !t.savedUri) return;
        if (window.TilawatNativeSave && typeof window.TilawatNativeSave.openUri === "function") {
          const ok = window.TilawatNativeSave.openUri(t.savedUri, t.mime);
          if (ok === "1") return;
        }
        if (window.TilawatNativeSave && typeof window.TilawatNativeSave.shareUri === "function") {
          window.TilawatNativeSave.shareUri(t.savedUri, t.mime, t.title);
          return;
        }
        const ota = window.Capacitor?.Plugins?.TilawatOta;
        if (ota && typeof ota.shareVideoUri === "function") {
          ota.shareVideoUri({ uri: t.savedUri, mimeType: t.mime, title: t.title }).catch(() => {});
        }
      };
    });
    host.querySelectorAll("[data-dlp-trim-task]").forEach((b) => {
      b.onclick = () => {
        const t = downloadTasks.find((x) => x.id === Number(b.dataset.dlpTrimTask));
        if (t && t.blob) {
          const isVid = String(t.mime || "").startsWith("video/") && !t.ext.match(/^(mp3|m4a|wav|ogg)$/);
          loadMediaForTrimming(t.blob, isVid ? "video" : "audio");
        }
      };
    });
    host.querySelectorAll("[data-dlp-resave]").forEach((b) => {
      b.onclick = async () => {
        const t = downloadTasks.find((x) => x.id === Number(b.dataset.dlpResave));
        if (t && t.blob) await saveDownloadedBlob(t.blob, t.filename, t.mime, t);
      };
    });
  }

  async function saveDownloadedBlob(blob, filename, mime, taskRef) {
    const cleanMime = String(mime || blob.type || "application/octet-stream").split(";")[0].trim();

    // 1) المسار الأول (الأقوى داخل الـ APK): الحفظ المباشر إلى MediaStore (Movies/Tilawat أو Music/Tilawat)
    if (typeof window.tilawatSaveBlobNative === "function") {
      const r = await window.tilawatSaveBlobNative(blob, filename, cleanMime, (p) => {
        if (taskRef) { taskRef.pct = Math.max(taskRef.pct, Math.min(99, p)); renderDownloadQueue(); }
      });
      if (r && r.ok) {
        const fld = r.folder || (cleanMime.startsWith("video/") ? "Movies/Tilawat" : (cleanMime.startsWith("audio/") ? "Music/Tilawat" : "Download/Tilawat"));
        if (taskRef) {
          taskRef.savedFolder = fld;
          taskRef.savedUri = r.uri || "";
          taskRef.status = "done";
          taskRef.pct = 100;
          renderDownloadQueue();
        }
        toast("✅ تم الحفظ فعلياً في " + fld + " ✓");
        return { ok: true, mode: "native", folder: fld, uri: r.uri || "" };
      }

      // 2) لو المستخدم داخل APK قديم (قبل v136) لا يحتوي على جسر MediaStore بعد:
      // لا تخدعه بـ <a download="blob:..."> لأن WebView يتجاهله تماماً!
      if (r && r.needsApkUpdate) {
        // تجربة مشاركة/حفظ الملف مباشرة عبر ورقة أندرويد إن دعمها WebView
        try {
          const fileObj = new File([blob], filename, { type: cleanMime });
          if (navigator.canShare && navigator.canShare({ files: [fileObj] })) {
            await navigator.share({ files: [fileObj], title: filename });
            if (taskRef) {
              taskRef.savedFolder = "تمت المشاركة / الحفظ";
              taskRef.status = "done";
              taskRef.pct = 100;
              renderDownloadQueue();
            }
            return { ok: true, mode: "share" };
          }
        } catch {}

        // فتح رابط التحميل الحقيقي عبر متصفح الهاتف (Chrome / مدير تنزيلات أندرويد) لحفظه فوراً في الجهاز!
        if (taskRef) {
          taskRef.status = "browser_handoff";
          taskRef.pct = 100;
          renderDownloadQueue();
          if (taskRef.browserDlUrl) {
            try { window.open(taskRef.browserDlUrl, "_blank", "noopener"); } catch {}
          }
        }
        toast("📲 تم تحويل الملف لمتصفح الهاتف لحفظه في المعرض (حدّث الـ APK للحفظ التلقائي الصامت)");
        return { ok: false, mode: "browser_handoff", needsApkUpdate: true };
      }
    }

    // 3) في حالة Android WebView بدون جسر: لا نعتمد على blob: الصامت بل نفتح رابط التحميل الحقيقي
    if (isRunningInsideApk()) {
      if (taskRef) {
        taskRef.status = "browser_handoff";
        taskRef.pct = 100;
        renderDownloadQueue();
        if (taskRef.browserDlUrl) {
          try { window.open(taskRef.browserDlUrl, "_blank", "noopener"); } catch {}
        }
      }
      toast("📲 اضغط «حفظ في المعرض عبر المتصفح» لإكمال الحفظ على جهازك");
      return { ok: false, mode: "browser_handoff" };
    }

    // 4) على المتصفح العادي (الكمبيوتر أو Chrome على الموبايل): التنزيل القياسي يحفظ مباشرة في Downloads
    const a = document.createElement("a");
    const u = URL.createObjectURL(blob);
    a.href = u;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { a.remove(); URL.revokeObjectURL(u); }, 5000);
    if (taskRef) {
      taskRef.savedFolder = "التنزيلات (Downloads)";
      taskRef.status = "done";
      taskRef.pct = 100;
      renderDownloadQueue();
    }
    toast("✅ تم الحفظ في التنزيلات: " + filename);
    return { ok: true, mode: "browser" };
  }

  async function extractWavFromVideoBlob(videoBlob) {
    const actx = new (window.AudioContext || window.webkitAudioContext)();
    const ab = await videoBlob.arrayBuffer();
    const audioBuf = await actx.decodeAudioData(ab);
    try { await actx.close(); } catch {}
    return audioBufferToWavBlob(audioBuf);
  }

  async function streamFetchWithProgress(url, task) {
    const res = await fetch(url, { signal: task.abortCtrl.signal });
    if (!res.ok) throw new Error("HTTP_" + res.status);
    const cl = Number(res.headers.get("content-length") || 0);
    if (cl > 0) task.totalBytes = cl;

    if (!res.body || typeof res.body.getReader !== "function") {
      const b = await res.blob();
      task.loadedBytes = b.size;
      task.totalBytes = b.size;
      task.pct = 90;
      return b;
    }

    const reader = res.body.getReader();
    const chunks = [];
    let loaded = 0;
    let lastUiTs = 0;
    const t0 = performance.now();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        chunks.push(value);
        loaded += value.byteLength;
        const now = performance.now();
        if (now - lastUiTs > 180) {
          lastUiTs = now;
          task.loadedBytes = loaded;
          const elapsedS = Math.max(0.2, (now - t0) / 1000);
          task.speedBps = loaded / elapsedS;
          task.pct = task.totalBytes > 0 ? Math.min(88, Math.round((loaded / task.totalBytes) * 88)) : Math.min(85, Math.round(18 + (loaded / (1024 * 1024)) * 4));
          renderDownloadQueue();
        }
      }
    }
    task.loadedBytes = loaded;
    task.pct = 90;
    return new Blob(chunks, { type: task.mime || res.headers.get("content-type") || "application/octet-stream" });
  }

  async function startQueuedDownload(mediaMeta, opt, openInTrimmerAfter = false) {
    const platId = detectPlatform(mediaMeta.sourceUrl).id;
    const ext = opt.extractAudioFromVideo ? "wav" : (opt.ext || (opt.kind === "audio" ? "m4a" : "mp4"));
    const mime = opt.extractAudioFromVideo ? "audio/wav" : (opt.mime || (opt.kind === "audio" ? "audio/mp4" : "video/mp4"));
    const filename = makeSafeMediaFilename(mediaMeta.title, platId, ext);
    const browserDlUrl = buildBrowserDirectDownloadUrl(opt, filename);

    // لو المستخدم على APK v145+ وبيرغب بتحميل فيديو/صوت كبير بدون قص -> نستطيع أيضاً استخدام DownloadManager الأصلي للملفات الكبيرة جداً (>35MB)
    if (!openInTrimmerAfter && !opt.extractAudioFromVideo && (opt.sizeBytes || 0) > 35 * 1024 * 1024 && window.TilawatNativeSave && typeof window.TilawatNativeSave.downloadUrl === "function") {
      const dmRes = window.TilawatNativeSave.downloadUrl(opt.url, filename, mime);
      if (dmRes === "1") {
        toast("⬇️ بدأ التحميل في شريط إشعارات الهاتف (Download/Tilawat) ✓");
        return;
      }
    }

    const task = {
      id: taskIdSeq++,
      title: (mediaMeta.title || "ملف وسائط").slice(0, 56) + " (" + opt.label + ")",
      platform: platId,
      ext,
      mime,
      filename,
      browserDlUrl,
      savedFolder: "",
      savedUri: "",
      status: "downloading",
      pct: 5,
      loadedBytes: 0,
      totalBytes: Number(opt.sizeBytes) || 0,
      speedBps: 0,
      blob: null,
      abortCtrl: new AbortController(),
      errMsg: ""
    };

    downloadTasks.unshift(task);
    if (downloadTasks.length > 8) downloadTasks = downloadTasks.slice(0, 8);
    renderDownloadQueue();
    toast("⬇️ بدأ التحميل — يمكنك متابعة التصفح بحرية ✓");

    try {
      let blob = null;
      try {
        blob = await streamFetchWithProgress(opt.url, task);
      } catch (directErr) {
        if (task.abortCtrl.signal.aborted) throw directErr;
        blob = await streamFetchWithProgress(browserDlUrl, task);
      }

      if (!blob || blob.size < 1024) throw new Error("الملف المحمّل فارغ");

      if (opt.extractAudioFromVideo) {
        task.status = "extracting";
        task.pct = 92;
        renderDownloadQueue();
        blob = await extractWavFromVideoBlob(blob);
        task.loadedBytes = blob.size;
        task.totalBytes = blob.size;
      }

      task.blob = blob;
      task.status = "saving";
      task.pct = 95;
      renderDownloadQueue();

      if (openInTrimmerAfter) {
        task.status = "done";
        task.savedFolder = "جاهز في المقص ✂️";
        task.pct = 100;
        renderDownloadQueue();
        loadMediaForTrimming(blob, opt.kind === "video" && !opt.extractAudioFromVideo ? "video" : "audio");
        return;
      }

      await saveDownloadedBlob(blob, filename, mime, task);
    } catch (err) {
      if (task.abortCtrl.signal.aborted) return;
      task.status = "browser_handoff";
      task.pct = 100;
      renderDownloadQueue();
      const targetUrl = (opt.sizeBytes > 4 * 1024 * 1024) ? opt.url : browserDlUrl;
      try { window.open(targetUrl, "_blank", "noopener"); } catch {}
      toast("📲 تم فتح التنزيل المباشر في المتصفح لحفظ الملف على جهازك");
    }
  }

  // ================= مقص الوسائط المباشر (Trimmer — محفوظ ومطوّر بحفظ APK أصلي) =================
  function loadMediaForTrimming(fileOrUrl, type = "video") {
    mediaType = type;
    const stage = document.getElementById("trimmerStage");
    const previewBox = document.getElementById("trimmerPreviewBox");
    if (!stage || !previewBox) return;

    previewBox.innerHTML = "";
    if (mediaObjectUrl && mediaObjectUrl.startsWith("blob:")) URL.revokeObjectURL(mediaObjectUrl);

    mediaObjectUrl = typeof fileOrUrl === "string" ? fileOrUrl : URL.createObjectURL(fileOrUrl);
    stage.classList.remove("hidden");
    stage.scrollIntoView({ behavior: "smooth" });

    const mediaEl = document.createElement(type === "video" ? "video" : "audio");
    mediaEl.id = "trimmerMediaEl";
    mediaEl.controls = true;
    mediaEl.playsInline = true;
    mediaEl.src = mediaObjectUrl;
    mediaEl.style.width = "100%";
    mediaEl.style.maxHeight = "340px";
    mediaEl.style.borderRadius = "14px";
    mediaEl.style.backgroundColor = "#000";
    previewBox.appendChild(mediaEl);

    mediaEl.onloadedmetadata = () => {
      mediaDuration = mediaEl.duration || 60;
      trimStart = 0;
      trimEnd = mediaDuration;
      const startSlider = document.getElementById("trimStartSlider");
      const endSlider = document.getElementById("trimEndSlider");
      if (startSlider && endSlider) {
        startSlider.max = mediaDuration;
        startSlider.value = 0;
        endSlider.max = mediaDuration;
        endSlider.value = mediaDuration;
      }
      updateTrimmerLabels();
    };
    mediaEl.ontimeupdate = () => {
      if (mediaEl.currentTime >= trimEnd) mediaEl.currentTime = trimStart;
    };
  }

  function updateTrimmerLabels() {
    const sEl = document.getElementById("trimStartLabel");
    const eEl = document.getElementById("trimEndLabel");
    const dEl = document.getElementById("trimDurationLabel");
    if (sEl) sEl.textContent = fmtSec(trimStart);
    if (eEl) eEl.textContent = fmtSec(trimEnd);
    if (dEl) dEl.textContent = fmtSec(Math.max(0, trimEnd - trimStart));
  }

  async function exportTrimmedMedia() {
    const mediaEl = document.getElementById("trimmerMediaEl");
    const exportBtn = document.getElementById("exportTrimmedBtn");
    const progBar = document.getElementById("trimmerProgBar");
    const progFill = document.getElementById("trimmerProgFill");
    if (!mediaEl || trimEnd <= trimStart) return toast("حدّد نقطة بداية ونهاية صالحة أولاً.");

    exportBtn.disabled = true;
    exportBtn.textContent = "⏳ جاري قص وتجهيز المقطع...";
    progBar?.classList.remove("hidden");
    if (progFill) progFill.style.width = "20%";

    try {
      if (mediaType === "audio" || mediaEl.tagName === "AUDIO") {
        const actx = new (window.AudioContext || window.webkitAudioContext)();
        const res = await fetch(mediaEl.src);
        const arrayBuf = await res.arrayBuffer();
        const audioBuf = await actx.decodeAudioData(arrayBuf);

        const rate = audioBuf.sampleRate;
        const frames = Math.max(1, Math.floor((trimEnd - trimStart) * rate));
        const offlineCtx = new OfflineAudioContext(audioBuf.numberOfChannels, frames, rate);
        const srcNode = offlineCtx.createBufferSource();
        srcNode.buffer = audioBuf;
        srcNode.connect(offlineCtx.destination);
        srcNode.start(0, trimStart, trimEnd - trimStart);

        if (progFill) progFill.style.width = "70%";
        const rendered = await offlineCtx.startRendering();
        const wav = audioBufferToWavBlob(rendered);
        if (progFill) progFill.style.width = "100%";
        await saveDownloadedBlob(wav, "tilawat_trimmed_" + Date.now().toString(36) + ".wav", "audio/wav");
        toast("✅ تم قص وحفظ الصوت بنجاح ✓");
      } else {
        const stream = mediaEl.captureStream ? mediaEl.captureStream(30) : mediaEl.mozCaptureStream(30);
        const mime = MediaRecorder.isTypeSupported("video/webm;codecs=vp8,opus") ? "video/webm;codecs=vp8,opus" : "video/webm";
        const recorder = new MediaRecorder(stream, { mimeType: mime });
        const chunks = [];
        recorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
        recorder.onstop = async () => {
          const blob = new Blob(chunks, { type: "video/webm" });
          await saveDownloadedBlob(blob, "tilawat_trimmed_" + Date.now().toString(36) + ".webm", "video/webm");
          toast("✅ تم قص وحفظ الفيديو بنجاح ✓");
          exportBtn.disabled = false;
          exportBtn.textContent = "قص وتنزيل المقطع المحدد ✂";
          progBar?.classList.add("hidden");
        };
        recorder.start();
        mediaEl.currentTime = trimStart;
        await mediaEl.play();
        const timer = setInterval(() => {
          const prog = Math.min(98, Math.round(((mediaEl.currentTime - trimStart) / Math.max(0.5, trimEnd - trimStart)) * 100));
          if (progFill) progFill.style.width = prog + "%";
          if (mediaEl.currentTime >= trimEnd || mediaEl.ended) {
            clearInterval(timer);
            mediaEl.pause();
            recorder.stop();
          }
        }, 150);
        return;
      }
    } catch {
      toast("تعذر القص المباشر لهذا الملف — جرّب تنزيله أولاً ثم اختياره من الجهاز.");
    } finally {
      exportBtn.disabled = false;
      exportBtn.textContent = "قص وتنزيل المقطع المحدد ✂";
      progBar?.classList.add("hidden");
    }
  }

  function audioBufferToWavBlob(buffer) {
    const numOfChan = buffer.numberOfChannels;
    const length = buffer.length * numOfChan * 2 + 44;
    const out = new DataView(new ArrayBuffer(length));
    const channels = [];
    let offset = 0, pos = 0;
    function setUint16(d) { out.setUint16(pos, d, true); pos += 2; }
    function setUint32(d) { out.setUint32(pos, d, true); pos += 4; }
    setUint32(0x46464952); setUint32(length - 8); setUint32(0x45564157); setUint32(0x20746d66);
    setUint32(16); setUint16(1); setUint16(numOfChan); setUint32(buffer.sampleRate);
    setUint32(buffer.sampleRate * 2 * numOfChan); setUint16(numOfChan * 2); setUint16(16);
    setUint32(0x61746164); setUint32(length - pos - 4);
    for (let i = 0; i < numOfChan; i++) channels.push(buffer.getChannelData(i));
    while (offset < buffer.length) {
      for (let i = 0; i < numOfChan; i++) {
        let sample = Math.max(-1, Math.min(1, channels[i][offset]));
        sample = (0.5 + sample < 0 ? sample * 32768 : sample * 32767) | 0;
        out.setInt16(pos, sample, true);
        pos += 2;
      }
      offset++;
    }
    return new Blob([out.buffer], { type: "audio/wav" });
  }


  // ================= لوحة المشرف: إدارة واختبار كوكيز يوتيوب (v147) =================
  function normalizeCookiesClient(raw) {
    const s = String(raw || "").trim();
    if (!s) return "";
    const keep = new Set([
      "SID","HSID","SSID","APISID","SAPISID",
      "__Secure-1PSID","__Secure-3PSID","__Secure-1PAPISID","__Secure-3PAPISID",
      "__Secure-1PSIDTS","__Secure-3PSIDTS","__Secure-1PSIDCC","__Secure-3PSIDCC",
      "SIDCC","LOGIN_INFO","VISITOR_INFO1_LIVE","VISITOR_PRIVACY_METADATA","YSC","PREF","SOCS","CONSENT"
    ]);
    const map = new Map();
    if (s.includes("\t")) {
      for (const line of s.split(/\r?\n/)) {
        const ln = line.trim();
        if (!ln || ln.startsWith("#")) continue;
        const parts = ln.split("\t");
        if (parts.length >= 7) {
          const dom = String(parts[0] || "").toLowerCase();
          if (!dom.includes("youtube.com") && !dom.includes("google.com")) continue;
          const nm = String(parts[5] || "").trim();
          const vl = String(parts[6] || "").trim();
          if (nm && vl && !nm.startsWith("ST-")) map.set(nm, vl);
        }
      }
    } else {
      const cleaned = s.replace(/^cookie\s*:\s*/i, "").replace(/[\r\n]+/g, " ").trim();
      for (const seg of cleaned.split(";")) {
        const eq = seg.indexOf("=");
        if (eq <= 0) continue;
        const nm = seg.slice(0, eq).trim();
        const vl = seg.slice(eq + 1).trim();
        if (nm && vl && !nm.startsWith("ST-")) map.set(nm, vl);
      }
    }
    const core = [];
    map.forEach((v, k) => { if (keep.has(k)) core.push(k + "=" + v); });
    return core.length >= 3 ? core.join("; ") : Array.from(map.entries()).map(([k, v]) => k + "=" + v).join("; ");
  }

  function syncAdminYtCookiesBtn() {
    const btn = document.getElementById("dlpAdminYtCookiesBtn");
    if (btn) btn.classList.toggle("hidden", !window.__TILAWAT_IS_ADMIN__);
  }

  async function openAdminYtCookiesModal() {
    if (!window.__TILAWAT_IS_ADMIN__) return toast("هذه اللوحة متاحة لحساب المشرف فقط.");
    let bg = document.getElementById("dlpYtCookiesModalBg");
    if (!bg) {
      bg = document.createElement("div");
      bg.id = "dlpYtCookiesModalBg";
      bg.style.cssText = "position:fixed;inset:0;z-index:9920;background:rgba(2,10,8,0.84);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;padding:14px;direction:rtl;";
      bg.onclick = (e) => { if (e.target === bg) bg.style.display = "none"; };
      document.body.appendChild(bg);
    }
    bg.style.display = "flex";
    bg.innerHTML =
      '<div style="width:min(560px,100%);max-height:88vh;overflow-y:auto;padding:18px;border-radius:22px;background:var(--surface,#0c1f19);color:var(--text);border:1.5px solid rgba(224,190,116,0.5);display:flex;flex-direction:column;gap:11px;">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">' +
          '<h3 style="margin:0;color:var(--gold);font-size:1.05rem;">🔑 إعدادات كوكيز يوتيوب (للمشرف فقط)</h3>' +
          '<button type="button" id="dlpCkCloseBtn" class="dlp-paste-btn">✕ إغلاق</button>' +
        '</div>' +
        '<div id="dlpCkStatusBox" style="padding:10px 12px;border-radius:12px;background:rgba(224,190,116,0.1);border:1px solid rgba(224,190,116,0.32);font-size:0.79rem;line-height:1.6;">⏳ جاري فحص حالة خادم يوتيوب...</div>' +
        '<div style="padding:10px 12px;border-radius:12px;background:rgba(239,68,68,0.1);border:1px solid rgba(239,68,68,0.34);font-size:0.76rem;line-height:1.65;color:#fecaca;">' +
          '<strong>⚠️ تنبيه أمني مهم:</strong> استخدم كوكيز <strong>حساب جوجل فرعي مخصص للتحميل فقط</strong> (لا تستخدم حسابك الأساسي). يمكنك لصق ملف <code>cookies.txt</code> كاملاً من إضافة <strong>Get cookies.txt LOCALLY</strong> أو سطر <code>Cookie</code> من DevTools.' +
        '</div>' +
        '<textarea id="dlpCkInput" rows="5" placeholder="الصق محتوى cookies.txt أو سطر Cookie هنا..." style="width:100%;padding:10px;border-radius:12px;border:1px solid var(--border);background:color-mix(in srgb,var(--bg) 62%,var(--surface));color:var(--text);font-family:monospace;font-size:0.76rem;direction:ltr;resize:vertical;"></textarea>' +
        '<div style="display:flex;gap:7px;flex-wrap:wrap;">' +
          '<button type="button" id="dlpCkSaveBtn" class="dlp-dl-main-btn" style="padding:10px 14px;font-size:0.84rem;min-width:150px;">💾 حفظ وتفعيل فوراً</button>' +
          '<button type="button" id="dlpCkCopyVercelBtn" class="dlp-paste-btn" style="padding:10px 12px;font-size:0.78rem;">📋 نسخ كسطر لـ Vercel</button>' +
          '<button type="button" id="dlpCkTestBtn" class="dlp-paste-btn" style="padding:10px 12px;font-size:0.78rem;background:rgba(16,185,129,0.2);color:#6ee7b7;">🧪 اختبار يوتيوب الآن</button>' +
          '<button type="button" id="dlpCkClearBtn" class="dlp-paste-btn" style="padding:10px 12px;font-size:0.78rem;background:rgba(239,68,68,0.16);color:#fca5a5;">🗑️ مسح</button>' +
        '</div>' +
      '</div>';

    const stBox = document.getElementById("dlpCkStatusBox");
    const refreshStatus = async (runTest = false) => {
      stBox.textContent = runTest ? "🧪 جاري اختبار استخراج فيديو يوتيوب حقيقي من السيرفر..." : "⏳ جاري فحص حالة الكوكيز...";
      try {
        const r = await fetch(API_DL_URL + "?action=yt-status" + (runTest ? "&test=1" : ""), { cache: "no-store" });
        const j = await r.json();
        const srcTxt = j.cookieSource === "vercel_env" ? "متغير Vercel (YT_COOKIES) 🔒" : (j.cookieSource === "firestore" ? "سحابة Firestore ☁️" : "غير مفعّلة بعد");
        let html = "<strong>حالة الكوكيز:</strong> " + (j.hasCookies ? ("✅ مفعّلة (" + srcTxt + (j.hasSapisid ? " • SAPISIDHASH ✓" : " • ⚠️ ناقص SAPISID") + ")") : "❌ غير مضافة بعد");
        if (runTest) {
          html += "<br><strong>نتيجة الاختبار:</strong> " + (j.testOk
            ? ("✅ نجح الاستخراج عبر <b>" + esc(j.winLayer) + "</b> (" + j.videoCount + " فيديو • " + j.audioCount + " صوت)")
            : ("❌ تعذر الاستخراج (" + esc((j.diag || []).join(" | ") || "مطلوب كوكيز صالحة") + ")"));
        }
        stBox.innerHTML = html;
      } catch {
        stBox.textContent = "تعذر الاتصال بخادم يوتيوب حالياً.";
      }
    };
    refreshStatus(false);

    document.getElementById("dlpCkCloseBtn").onclick = () => { bg.style.display = "none"; };
    document.getElementById("dlpCkTestBtn").onclick = () => refreshStatus(true);
    document.getElementById("dlpCkCopyVercelBtn").onclick = () => {
      const clean = normalizeCookiesClient(document.getElementById("dlpCkInput").value);
      if (!clean) return toast("الصق الكوكيز في الخانة أولاً.");
      navigator.clipboard?.writeText(clean).then(() => toast("✅ تم نسخ سطر الكوكيز — أضفه في Vercel باسم YT_COOKIES ✓")).catch(() => {});
    };
    document.getElementById("dlpCkSaveBtn").onclick = async () => {
      const clean = normalizeCookiesClient(document.getElementById("dlpCkInput").value);
      if (!clean || clean.length < 25) return toast("الصق كوكيز يوتيوب صالحة أولاً.");
      const api = window.__TILAWAT_YT_COOKIES_BRIDGE__;
      if (!api || typeof api.save !== "function") return toast("جسر الحفظ السحابي غير جاهز — اعمل Ctrl+Shift+R.");
      try {
        await api.save(clean);
        toast("✅ تم حفظ كوكيز يوتيوب وتفعيلها للجميع ✓");
        refreshStatus(true);
      } catch (e) {
        toast("❌ تعذر الحفظ: " + (e?.message || "تأكد من صلاحية المشرف"));
      }
    };
    document.getElementById("dlpCkClearBtn").onclick = async () => {
      const api = window.__TILAWAT_YT_COOKIES_BRIDGE__;
      if (api && typeof api.save === "function") {
        await api.save("");
        document.getElementById("dlpCkInput").value = "";
        toast("تم مسح كوكيز يوتيوب من السحابة ✓");
        refreshStatus(false);
      }
    };
  }

  // ================= تهيئة المركز وربط الموبايل =================
  function bootDownloaderPro() {
    injectProStyles();
    upgradeDownloaderDom();

    // إضافة اختصار سريع على الشاشة الرئيسية (#homeQuickHub) ليكون ظاهراً بوضوح على الموبايل!
    const hub = document.getElementById("homeQuickHub");
    if (hub && !hub.querySelector('[data-qh-dl="1"]')) {
      hub.insertAdjacentHTML("beforeend",
        '<button type="button" class="qh-tile" data-qh-dl="1">' +
          '<span class="qh-ico">⬇️</span>' +
          '<strong>التحميل والقص</strong><small>يوتيوب • فيس • تيك توك</small>' +
        '</button>'
      );
      hub.querySelector('[data-qh-dl="1"]').onclick = () => {
        document.querySelector('.nav-btn[data-tab="downloader"]')?.click();
      };
    }

    const urlInp = document.getElementById("dlUrlInput");
    urlInp?.addEventListener("input", () => highlightPlatformInUi(urlInp.value));
    urlInp?.addEventListener("paste", () => {
      setTimeout(() => {
        const v = urlInp.value.trim();
        highlightPlatformInUi(v);
        if (isSupportedUrl(v)) inspectMediaUrl(v);
      }, 90);
    });
    urlInp?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); inspectMediaUrl(urlInp.value); }
    });

    document.getElementById("dlpSmartPasteBtn")?.addEventListener("click", async () => {
      try {
        const txt = (await navigator.clipboard.readText() || "").trim();
        if (!txt) return toast("الحافظة فارغة — انسخ رابط فيديو أو صوت أولاً.");
        if (urlInp) urlInp.value = txt;
        highlightPlatformInUi(txt);
        inspectMediaUrl(txt);
      } catch {
        urlInp?.focus();
        toast("اضغط مطولاً داخل الخانة واختر «لصق» وسيبدأ الفحص تلقائياً.");
      }
    });

    syncAdminYtCookiesBtn();
    window.addEventListener("tilawat-admin-changed", syncAdminYtCookiesBtn);
    document.getElementById("dlpAdminYtCookiesBtn")?.addEventListener("click", openAdminYtCookiesModal);

    document.getElementById("dlFetchBtn")?.addEventListener("click", () => {
      inspectMediaUrl(urlInp?.value || "");
    });

    document.getElementById("dlLocalFileInput")?.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (file) loadMediaForTrimming(file, file.type.startsWith("video") ? "video" : "audio");
    });

    document.getElementById("trimStartSlider")?.addEventListener("input", (e) => {
      trimStart = Math.min(Number(e.target.value), trimEnd - 1);
      e.target.value = trimStart;
      const el = document.getElementById("trimmerMediaEl");
      if (el) el.currentTime = trimStart;
      updateTrimmerLabels();
    });
    document.getElementById("trimEndSlider")?.addEventListener("input", (e) => {
      trimEnd = Math.max(Number(e.target.value), trimStart + 1);
      e.target.value = trimEnd;
      updateTrimmerLabels();
    });
    document.getElementById("trimPreviewBtn")?.addEventListener("click", () => {
      const el = document.getElementById("trimmerMediaEl");
      if (el) { el.currentTime = trimStart; el.play(); }
    });
    document.getElementById("exportTrimmedBtn")?.addEventListener("click", exportTrimmedMedia);

    // فحص ذكي تلقائي للحافظة عند فتح التبويب أو الرجوع للتطبيق من يوتيوب/فيسبوك!
    document.addEventListener("click", (e) => {
      if (e.target.closest('[data-tab="downloader"], [data-qh-dl="1"]')) {
        setTimeout(() => { checkClipboardForLink(true); renderDownloadQueue(); }, 180);
      } else if (e.target.closest("[data-tab]")) {
        setTimeout(renderDownloadQueue, 120);
      }
    });
    window.addEventListener("focus", () => {
      const dlSec = document.getElementById("tab-downloader");
      if (dlSec && dlSec.classList.contains("active")) checkClipboardForLink(false);
    });
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) {
        const dlSec = document.getElementById("tab-downloader");
        if (dlSec && dlSec.classList.contains("active")) checkClipboardForLink(false);
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(bootDownloaderPro, 140));
  } else {
    setTimeout(bootDownloaderPro, 140);
  }
})();
