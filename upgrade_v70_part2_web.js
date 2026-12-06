const fs = require("fs");

function patchFile(filePath, mutator) {
  const raw = fs.readFileSync(filePath, "utf8");
  const normalized = raw.replace(/\r\n/g, "\n");
  const updated = mutator(normalized);
  fs.writeFileSync(filePath, updated, "utf8");
  console.log("✅ تم تحديث:", filePath);
}

// ============================================================================
// 1. ترقية ota/ota-updater.js (تحديث فعلي داخل الـ APK عبر TilawatOta + الويب)
// ============================================================================
const OTA_UPDATER_V70 = String.raw`// ota/ota-updater.js — محرك التحديث الحي الفعلي للـ APK (TilawatOta) والويب (v70)
(function () {
  "use strict";
  if (window.__TILAWAT_OTA_LOADED__) return;
  window.__TILAWAT_OTA_LOADED__ = true;

  const LIVE_ORIGIN = "https://tilawat-quran-eight.vercel.app";
  const GITHUB_RAW_BASE = "https://raw.githubusercontent.com/AhmedMohamedHosny/Tilawat/main";
  const OTA_CACHE_NAME = "tilawat-ota-live-v1";
  const OTA_VERSION_KEY = "tilawat_ota_version_v1";
  let isCheckingOta = false;

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  function getOtaPlugin() {
    return window.Capacitor?.Plugins?.TilawatOta || null;
  }

  function getMimeType(filename) {
    const ext = String(filename || "").split(".").pop().toLowerCase();
    if (ext === "html") return "text/html; charset=utf-8";
    if (ext === "js") return "application/javascript; charset=utf-8";
    if (ext === "css") return "text/css; charset=utf-8";
    if (ext === "json") return "application/json; charset=utf-8";
    if (ext === "png") return "image/png";
    if (ext === "jpg" || ext === "jpeg") return "image/jpeg";
    return "text/plain; charset=utf-8";
  }

  async function readBakedLocalVersion() {
    try {
      const r = await fetch("./ota/version.json", { cache: "no-store" });
      if (r.ok) {
        const j = await r.json();
        return String(j?.version || "").trim();
      }
    } catch {}
    return "";
  }

  function showOtaUpdateBanner(notes, remoteVer) {
    if (document.getElementById("tilawatOtaBanner")) return;
    const bar = document.createElement("div");
    bar.id = "tilawatOtaBanner";
    bar.style.cssText = [
      "position:fixed", "top:calc(12px + env(safe-area-inset-top, 0px))", "left:50%",
      "transform:translateX(-50%)", "z-index:99998", "width:min(92vw, 395px)",
      "background:linear-gradient(145deg, rgba(11,36,28,0.97), rgba(5,18,14,0.98))",
      "border:1px solid rgba(224,190,116,0.58)", "color:#f7f3e8", "padding:10px 12px",
      "border-radius:16px", "font-family:'IBM Plex Sans Arabic',sans-serif",
      "display:flex", "align-items:center", "gap:10px",
      "box-shadow:0 14px 36px rgba(0,0,0,0.55)", "backdrop-filter:blur(12px)", "direction:rtl"
    ].join(";");

    const icon = document.createElement("span");
    icon.style.cssText = "width:32px;height:32px;border-radius:10px;background:rgba(16,185,129,0.18);border:1px solid rgba(52,211,153,0.4);color:#6ee7b7;display:grid;place-items:center;flex-shrink:0;";
    icon.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>';

    const textWrap = document.createElement("div");
    textWrap.style.cssText = "flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;";
    const title = document.createElement("div");
    title.textContent = "تحديث جديد جاهز (" + (remoteVer || "جديد") + ")";
    title.style.cssText = "font-size:12px;font-weight:800;color:#f4d88c;line-height:1.3;";
    const msg = document.createElement("div");
    msg.textContent = notes || "تم تنزيل التحديثات — اضغط تطبيق الآن";
    msg.style.cssText = "font-size:11px;font-weight:500;color:rgba(247,243,232,0.84);line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;";
    textWrap.append(title, msg);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "تطبيق الآن";
    btn.style.cssText = "border:none;border-radius:10px;padding:7px 12px;background:linear-gradient(135deg,#e7c980,#c2933a);color:#071510;font-family:inherit;font-size:11.5px;font-weight:900;cursor:pointer;white-space:nowrap;flex-shrink:0;";
    btn.onclick = async () => {
      btn.disabled = true;
      btn.textContent = "جاري...";
      const plug = getOtaPlugin();
      if (plug && typeof plug.reloadApp === "function") {
        try { await plug.reloadApp(); return; } catch {}
      }
      window.location.reload();
    };

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.setAttribute("aria-label", "إغلاق");
    closeBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
    closeBtn.style.cssText = "width:26px;height:26px;border-radius:8px;border:none;background:rgba(255,255,255,0.07);color:rgba(247,243,232,0.72);display:grid;place-items:center;cursor:pointer;flex-shrink:0;";
    closeBtn.onclick = () => bar.remove();

    bar.append(icon, textWrap, btn, closeBtn);
    document.body.appendChild(bar);
  }

  async function fetchSmartText(relPath) {
    const clean = String(relPath || "").replace(/^\.?\//, "");
    const ts = Date.now();
    try {
      const r1 = await fetch(GITHUB_RAW_BASE + "/" + clean + "?t=" + ts, { cache: "no-store" });
      if (r1.ok) return await r1.text();
    } catch {}
    try {
      const r2 = await fetch(LIVE_ORIGIN + "/" + clean + "?t=" + ts, { cache: "no-store" });
      if (r2.ok) return await r2.text();
    } catch {}
    return null;
  }

  async function checkAndApplyOtaUpdate() {
    if (isCheckingOta || navigator.onLine === false) return;
    isCheckingOta = true;
    try {
      const verText = await fetchSmartText("ota/version.json");
      if (!verText) return;
      const manifest = JSON.parse(verText);
      const remoteVer = String(manifest?.version || "").trim();
      if (!remoteVer) return;

      const otaPlugin = getOtaPlugin();
      const bakedVer = await readBakedLocalVersion();
      let localVer = "";

      if (otaPlugin && typeof otaPlugin.getVersion === "function") {
        try {
          const res = await otaPlugin.getVersion();
          localVer = String(res?.version || "").trim();
        } catch {}
        if (!localVer) localVer = bakedVer || localStorage.getItem(OTA_VERSION_KEY) || "";
      } else {
        localVer = localStorage.getItem(OTA_VERSION_KEY) || bakedVer || "";
      }

      if (localVer === remoteVer) return;

      const files = Array.isArray(manifest.files) ? manifest.files : [];
      if (!files.length) return;

      const otaCache = ("caches" in window) ? await caches.open(OTA_CACHE_NAME) : null;
      let updatedCount = 0;

      for (const relFile of files) {
        const cleanFile = String(relFile || "").replace(/^\.?\//, "");
        if (!cleanFile || cleanFile.startsWith("offline-bundle/")) continue;
        try {
          const bodyText = await fetchSmartText(cleanFile);
          if (bodyText === null) continue;

          // 1) الحفظ الفعلي في ذاكرة أندرويد الداخلية (يُقرأ مباشرة عبر MainActivity.shouldInterceptRequest)
          if (otaPlugin && typeof otaPlugin.saveFile === "function") {
            await otaPlugin.saveFile({ path: cleanFile, content: bodyText });
          }

          // 2) الحفظ في كاش الويب (يُقرأ أولاً في sw.js)
          if (otaCache) {
            const wrappedRes = new Response(bodyText, {
              status: 200,
              headers: { "Content-Type": getMimeType(cleanFile) }
            });
            const localUrl = new URL("./" + cleanFile, location.origin).href;
            await otaCache.put(localUrl, wrappedRes.clone());
            if (cleanFile === "index.html") {
              await otaCache.put(new URL("./", location.origin).href, wrappedRes.clone());
            }
          }
          updatedCount++;
        } catch {}
      }

      if (updatedCount > 0) {
        if (otaPlugin && typeof otaPlugin.setVersion === "function") {
          await otaPlugin.setVersion({ version: remoteVer }).catch(() => {});
        }
        localStorage.setItem(OTA_VERSION_KEY, remoteVer);
        showOtaUpdateBanner(manifest.notes || "تم تنزيل أحدث نسخة بنجاح", remoteVer);
      }
    } catch {
      // يواصل العمل أوفلاين بصمت
    } finally {
      isCheckingOta = false;
    }
  }

  window.addEventListener("load", () => setTimeout(checkAndApplyOtaUpdate, 2800));
  window.addEventListener("online", () => setTimeout(checkAndApplyOtaUpdate, 1500));
})();
`;

fs.writeFileSync("ota/ota-updater.js", OTA_UPDATER_V70, "utf8");
console.log("✅ تم تحديث: ota/ota-updater.js");

// ============================================================================
// 2. ترقية sw.js لحفظ والقراءة من كاش OTA أولاً + كاش PDF.js أوفلاين + v70
// ============================================================================
patchFile("sw.js", (code) => {
  code = code.replace(/tilawat-app-shell-v\d+/, "tilawat-app-shell-v70");
  if (!code.includes("const OTA_CACHE =")) {
    code = code.replace(
      'const HADITH_CACHE = "tilawat-hadith-books-v1";',
      'const HADITH_CACHE = "tilawat-hadith-books-v1";\nconst OTA_CACHE = "tilawat-ota-live-v1";'
    );
  }
  code = code.replace(
    ".filter((k) => k !== APP_CACHE && k !== FONTS_CACHE && k !== HADITH_CACHE)",
    ".filter((k) => k !== APP_CACHE && k !== FONTS_CACHE && k !== HADITH_CACHE && k !== OTA_CACHE)"
  );
  if (!code.includes("pdfjs-dist")) {
    code = code.replace(
      '(url.hostname.includes("cdn.jsdelivr.net") && url.pathname.includes("quran-data-kfgqpc"))',
      '(url.hostname.includes("cdn.jsdelivr.net") && (url.pathname.includes("quran-data-kfgqpc") || url.pathname.includes("pdfjs-dist"))) ||\n    (url.hostname.includes("cdnjs.cloudflare.com") && url.pathname.includes("pdf.js"))'
    );
  }
  if (!code.includes("otaCache.match(req")) {
    code = code.replace(
      "        const cache = await caches.open(APP_CACHE);\n        try {",
      "        const otaCache = await caches.open(OTA_CACHE);\n        const otaNav = await otaCache.match(req, { ignoreSearch: true });\n        if (otaNav) return otaNav;\n        const cache = await caches.open(APP_CACHE);\n        try {"
    );
    code = code.replace(
      "    caches.open(APP_CACHE).then(async (cache) => {\n      const cached = await cache.match(req, { ignoreSearch: true });",
      "    (async () => {\n      const otaCache = await caches.open(OTA_CACHE);\n      const otaHit = await otaCache.match(req, { ignoreSearch: true });\n      if (otaHit) return otaHit;\n      const cache = await caches.open(APP_CACHE);\n      const cached = await cache.match(req, { ignoreSearch: true });"
    );
    code = code.replace(
      "      } catch {\n        return new Response(\"\", { status: 408 });\n      }\n    })\n  );\n});",
      "      } catch {\n        return new Response(\"\", { status: 408 });\n      }\n    })()\n  );\n});"
    );
  }
  return code;
});

// ============================================================================
// 3. ربط محرك الصوت الأصلي لأندرويد (TilawatSpeech) في js/mushaf/mushaf-voice-hifz.js
// ============================================================================
patchFile("js/mushaf/mushaf-voice-hifz.js", (code) => {
  if (!code.includes("getNativeSpeechPlugin")) {
    const nativeSpeechHelper = String.raw`  const getNativeSpeechPlugin = () => window.Capacitor?.Plugins?.TilawatSpeech || null;
  let vhUsingNativeSpeech = false;
  let vhWebErrorStreak = 0;

  if (!window.__TILAWAT_NATIVE_SPEECH_BOUND__) {
    window.__TILAWAT_NATIVE_SPEECH_BOUND__ = true;
    window.addEventListener("tilawat-native-speech", (ev) => {
      const d = ev?.detail || {};
      if (!vhActive || vhPausedForAudio || vhTransitioningPage) return;

      if (d.type === "start") {
        vhListening = true;
        vhLastActivityTs = Date.now();
        syncDockHeaderUI();
        return;
      }
      if (d.type === "speech_start") {
        vhIsSpeaking = true;
        vhLastActivityTs = Date.now();
        return;
      }
      if (d.type === "speech_end") {
        vhIsSpeaking = false;
        vhLastActivityTs = Date.now();
        return;
      }
      if (d.type === "rms") {
        const rmsDb = Number(d.rms);
        const fill = document.getElementById("vhMicLevelFill");
        const hint = document.getElementById("vhMicLevelHint");
        const pct = Math.min(100, Math.max(6, Math.round(((rmsDb + 2) / 12) * 100)));
        if (fill) fill.style.width = pct + "%";
        if (rmsDb > 3.2) {
          vhQuietSince = Date.now();
          if (hint) { hint.textContent = "🎙️ صوت واضح"; hint.style.color = "#6ee7b7"; }
        } else if (Date.now() - vhQuietSince > 5500) {
          if (hint) { hint.textContent = "🔊 ارفع صوتك قليلاً"; hint.style.color = "#fcd34d"; }
        }
        return;
      }
      if (d.type === "error") {
        vhListening = false;
        vhIsSpeaking = false;
        syncDockHeaderUI();
        if (d.code === 9 && typeof showToast === "function") {
          showToast("يرجى السماح بصلاحية المايكروفون من زر 💡 لتشغيل التسميع الصوتي.");
        } else if (typeof showToast === "function") {
          showToast("تأكد من تفعيل خدمات Google الصوتية والاتصال بالإنترنت ثم اضغط زر المايك.");
        }
        return;
      }
      if (d.type === "partial" || d.type === "final") {
        const isFinal = d.type === "final";
        const altsRaw = Array.isArray(d.alternatives) ? d.alternatives.filter(Boolean) : [];
        if (!altsRaw.length) return;
        vhLastActivityTs = Date.now();
        const bestTxt = altsRaw[0];
        const stripEl = document.getElementById("vhTranscriptStrip");
        if (stripEl && bestTxt) {
          stripEl.textContent = "« " + bestTxt.trim().split(/\s+/).slice(-7).join(" ") + " »";
        }
        const altsNorm = altsRaw
          .map((t) => normalizeQuranic(t).split(" ").filter(Boolean))
          .filter((arr) => arr.length > 0);
        if (!altsNorm.length) return;

        enqueueVhTask(async () => {
          if (!vhActive || vhPausedForAudio || vhTransitioningPage) return;
          if (isFinal) {
            const hash = normalizeQuranic(bestTxt);
            const now = Date.now();
            if (hash && hash === vhLastFinalHash && (now - vhLastFinalTs) < 1500) return;
            vhLastFinalHash = hash;
            vhLastFinalTs = now;
            if (vhLocatingMode) {
              await processSpokenTokens(bestTxt.split(/\s+/).filter(Boolean), true, altsNorm);
            } else {
              const normFinals = altsNorm[0];
              const unconsumed = stripAlreadyMatchedPrefix(normFinals);
              const unconsumedAlts = altsNorm.map((toks) => stripAlreadyMatchedPrefix(toks)).filter((t) => t.length > 0);
              vhUtteranceStartCursor = vhCursorIdx;
              if (unconsumed.length > 0) {
                await processSpokenTokens(unconsumed, true, unconsumedAlts);
                vhUtteranceStartCursor = vhCursorIdx;
              }
            }
          } else {
            const normPartial = altsNorm[0];
            const fresh = vhLocatingMode ? normPartial : stripAlreadyMatchedPrefix(normPartial);
            const partialAlts = altsNorm.map((toks) => (vhLocatingMode ? toks : stripAlreadyMatchedPrefix(toks))).filter((t) => t.length > 0);
            if (fresh.length > 0) {
              await processSpokenTokens(fresh, false, partialAlts);
            }
          }
        });
      }
    });
  }

  function startSpeechEngine() {
    if (!vhActive || vhPausedForAudio || vhTransitioningPage) return;
    const nativeSpeech = getNativeSpeechPlugin();
    if (nativeSpeech && typeof nativeSpeech.start === "function") {
      stopSpeechEngine();
      vhUsingNativeSpeech = true;
      vhListening = true;
      vhLastActivityTs = Date.now();
      syncDockHeaderUI();
      nativeSpeech.start({ lang: vhConfig.lang || "ar-SA" }).then((res) => {
        if (res && res.started === false) {
          vhListening = false;
          syncDockHeaderUI();
          if (res.reason === "permission_required" && typeof showToast === "function") {
            showToast("اسمح بصلاحية المايكروفون ثم اضغط زر المايك مرة أخرى 🎙️");
          } else if (res.reason === "unavailable" && typeof showToast === "function") {
            showToast("يرجى تفعيل تطبيق Google على الهاتف لدعم التعرّف الصوتي.");
          }
        }
      }).catch(() => {
        vhListening = false;
        syncDockHeaderUI();
      });
      return;
    }
    vhUsingNativeSpeech = false;
    if (!SpeechRecClass) return;`;

    code = code.replace(
      "  function startSpeechEngine() {\n    if (!SpeechRecClass || !vhActive || vhPausedForAudio || vhTransitioningPage) return;",
      nativeSpeechHelper
    );

    code = code.replace(
      "  function stopSpeechEngine() {\n    clearTimeout(vhRestartTimer);",
      "  function stopSpeechEngine() {\n    clearTimeout(vhRestartTimer);\n    const nativeSpeech = getNativeSpeechPlugin();\n    if (vhUsingNativeSpeech && nativeSpeech && typeof nativeSpeech.stop === \"function\") {\n      nativeSpeech.stop().catch(() => {});\n    }\n    vhUsingNativeSpeech = false;"
    );

    code = code.replace(
      "  function startVoiceHifzSession() {\n    try { window.Capacitor?.Plugins?.TilawatAdhan?.requestMicPermission?.(); } catch {}\n    if (!SpeechRecClass) {",
      "  function startVoiceHifzSession() {\n    try { window.Capacitor?.Plugins?.TilawatAdhan?.requestMicPermission?.(); } catch {}\n    if (!SpeechRecClass && !getNativeSpeechPlugin()) {"
    );

    // منع إعادة التشغيل المتكررة بسرعة (الرعشة) على WebView أو المتصفح
    code = code.replace(
      "        if (vhActive && !vhPausedForAudio && !vhTransitioningPage) {\n          vhListening = false;\n          clearTimeout(vhRestartTimer);\n          vhRestartTimer = setTimeout(() => {\n            if (vhActive && !vhPausedForAudio && !vhTransitioningPage) startSpeechEngine();\n          }, 280);\n        }",
      "        if (vhActive && !vhPausedForAudio && !vhTransitioningPage) {\n          vhListening = false;\n          vhWebErrorStreak++;\n          if (vhWebErrorStreak >= 4) {\n            syncDockHeaderUI();\n            if (typeof showToast === \"function\") showToast(\"توقف المايك — اضغط أيقونة المايك لإعادة المحاولة.\");\n            return;\n          }\n          clearTimeout(vhRestartTimer);\n          vhRestartTimer = setTimeout(() => {\n            if (vhActive && !vhPausedForAudio && !vhTransitioningPage) startSpeechEngine();\n          }, 600 * vhWebErrorStreak);\n        }"
    );
    code = code.replace(
      "        vhListening = true;\n        vhLastFinalResultIdx = 0;",
      "        vhListening = true;\n        vhWebErrorStreak = 0;\n        vhLastFinalResultIdx = 0;"
    );

    // عدم إرسال restart عشوائي أثناء عمل المحرك الأصلي لأندرويد
    code = code.replace(
      "      if (!vhListening || idleMs > 14000) {\n        vhLastActivityTs = Date.now();\n        startSpeechEngine();\n      }",
      "      if (vhUsingNativeSpeech) {\n        if (!vhListening && idleMs > 12000) { vhLastActivityTs = Date.now(); startSpeechEngine(); }\n      } else if (!vhListening || idleMs > 16000) {\n        vhLastActivityTs = Date.now();\n        startSpeechEngine();\n      }"
    );
  }
  return code;
});

// ============================================================================
// 4. ترقية js/library/waqfeya-library.js
//    (قارئ PDF.js حقيقي يعمل على أندرويد/الويب + بحث وتحميل PDF مباشر من أرشيف أوفلاين)
// ============================================================================
patchFile("js/library/waqfeya-library.js", (code) => {
  if (!code.includes("ensurePdfJsLoaded")) {
    // 1) تحديث هيكل نافذة قارئ PDF إلى صفحات Canvas بدلاً من iframe الفارغ على أندرويد
    code = code.replace(
      '            <button type="button" class="chip-btn active" data-pdfmode="normal">☀️ عادي</button>',
      '            <span id="wqPdfPageCounter" style="font-size:11.5px;color:#6ee7b7;font-weight:700;padding:4px 8px;border-radius:999px;background:rgba(16,185,129,0.16);">—</span>\n            <button type="button" class="chip-btn" id="btnWqPdfZoomOut">−</button>\n            <button type="button" class="chip-btn" id="btnWqPdfZoomIn">+</button>\n            <button type="button" class="chip-btn active" data-pdfmode="normal">☀️ عادي</button>'
    );
    code = code.replace(
      '        <div class="wq-pdf-frame-wrap" id="wqPdfFrameWrap">\n          <iframe id="wqPdfIframe" title="قارئ PDF"></iframe>\n        </div>',
      '        <div class="wq-pdf-frame-wrap" id="wqPdfFrameWrap" style="overflow-y:auto;padding:12px;display:flex;flex-direction:column;align-items:center;gap:12px;background:#111a16;">\n          <div id="wqPdfStatusBar" style="color:#f4d88c;font-size:13px;font-weight:700;padding:18px;text-align:center;">جاري تجهيز قارئ PDF...</div>\n          <div id="wqPdfCanvasList" style="width:100%;display:flex;flex-direction:column;align-items:center;gap:12px;"></div>\n        </div>'
    );

    // 2) إضافة نافذة البحث والتحميل المباشر لـ PDF + محرك PDF.js
    const pdfJsEngine = String.raw`  let activePdfDoc = null;
  let activePdfZoom = 1.25;
  let activePdfObserver = null;
  let pdfJsLoadingPromise = null;

  function ensurePdfJsLoaded() {
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    if (pdfJsLoadingPromise) return pdfJsLoadingPromise;
    pdfJsLoadingPromise = new Promise((resolve, reject) => {
      const urls = [
        { lib: "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js", worker: "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js" },
        { lib: "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js", worker: "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js" }
      ];
      let idx = 0;
      function tryLoad() {
        if (idx >= urls.length) { pdfJsLoadingPromise = null; return reject(new Error("تعذر تحميل محرك PDF.js — تأكد من الإنترنت لأول مرة")); }
        const item = urls[idx++];
        const s = document.createElement("script");
        s.src = item.lib;
        s.onload = () => {
          if (window.pdfjsLib) {
            window.pdfjsLib.GlobalWorkerOptions.workerSrc = item.worker;
            resolve(window.pdfjsLib);
          } else tryLoad();
        };
        s.onerror = tryLoad;
        document.head.appendChild(s);
      }
      tryLoad();
    });
    return pdfJsLoadingPromise;
  }

  async function renderPdfPageCanvas(pageNum, slotEl) {
    if (!activePdfDoc || slotEl.dataset.rendered === "1") return;
    slotEl.dataset.rendered = "1";
    try {
      const page = await activePdfDoc.getPage(pageNum);
      const wrap = document.getElementById("wqPdfFrameWrap");
      const maxW = Math.max(280, Math.min(820, (wrap?.clientWidth || window.innerWidth) - 24));
      const baseVp = page.getViewport({ scale: 1 });
      const scale = (maxW / baseVp.width) * activePdfZoom;
      const vp = page.getViewport({ scale });
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(vp.width * dpr);
      canvas.height = Math.round(vp.height * dpr);
      canvas.style.cssText = "width:100%;max-width:" + Math.round(vp.width) + "px;height:auto;border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,0.45);background:#fff;display:block;";
      const ctx = canvas.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      await page.render({ canvasContext: ctx, viewport: vp }).promise;
      slotEl.innerHTML = "";
      slotEl.appendChild(canvas);
      const badge = document.createElement("div");
      badge.textContent = "صفحة " + pageNum + " من " + activePdfDoc.numPages;
      badge.style.cssText = "font-size:10.5px;color:#9bb6ab;text-align:center;margin-top:4px;";
      slotEl.appendChild(badge);
    } catch {
      slotEl.dataset.rendered = "0";
    }
  }

  function rebuildPdfPageSlots() {
    if (!activePdfDoc) return;
    const listEl = document.getElementById("wqPdfCanvasList");
    const counterEl = document.getElementById("wqPdfPageCounter");
    if (!listEl) return;
    if (activePdfObserver) { try { activePdfObserver.disconnect(); } catch {} }
    listEl.innerHTML = "";
    const total = activePdfDoc.numPages;
    if (counterEl) counterEl.textContent = "صفحة 1 / " + total;

    activePdfObserver = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          const pNum = Number(en.target.dataset.pageNum);
          if (counterEl) counterEl.textContent = "صفحة " + pNum + " / " + total;
          renderPdfPageCanvas(pNum, en.target);
        }
      });
    }, { root: document.getElementById("wqPdfFrameWrap"), rootMargin: "500px 0px" });

    for (let p = 1; p <= total; p++) {
      const slot = document.createElement("div");
      slot.dataset.pageNum = String(p);
      slot.style.cssText = "width:100%;min-height:380px;display:flex;flex-direction:column;align-items:center;justify-content:center;";
      slot.innerHTML = '<div style="padding:18px;color:#9bb6ab;font-size:12px;">جاري تحميل صفحة ' + p + '...</div>';
      listEl.appendChild(slot);
      activePdfObserver.observe(slot);
    }
  }

  async function openPdfInViewer(blobOrUrl, title) {
    document.getElementById("wqPdfModalTitle").textContent = title || "قارئ الكتاب PDF";
    document.getElementById("wqPdfReaderModal").classList.remove("hidden");
    const statusBar = document.getElementById("wqPdfStatusBar");
    const listEl = document.getElementById("wqPdfCanvasList");
    if (listEl) listEl.innerHTML = "";
    if (statusBar) { statusBar.style.display = "block"; statusBar.textContent = "⏳ جاري فتح الكتاب داخل قارئ PDF المدمج..."; }

    try {
      const pdfjs = await ensurePdfJsLoaded();
      let srcParam;
      if (typeof blobOrUrl === "string") {
        srcParam = { url: blobOrUrl, withCredentials: false };
      } else {
        const ab = await blobOrUrl.arrayBuffer();
        srcParam = { data: new Uint8Array(ab) };
      }
      if (activePdfDoc) { try { activePdfDoc.destroy(); } catch {} activePdfDoc = null; }
      activePdfDoc = await pdfjs.getDocument(srcParam).promise;
      if (statusBar) statusBar.style.display = "none";
      rebuildPdfPageSlots();
    } catch (err) {
      if (statusBar) {
        statusBar.style.display = "block";
        statusBar.innerHTML = "⚠️ تعذر عرض الملف مباشرة داخل القارئ (" + esc(err.message || "") + ")<br><small>يمكنك فتحه في المتصفح أو اختيار ملف PDF محفوظ من جهازك.</small>";
      }
    }
  }

  function closePdfViewer() {
    document.getElementById("wqPdfReaderModal")?.classList.add("hidden");
    if (activePdfObserver) { try { activePdfObserver.disconnect(); } catch {} activePdfObserver = null; }
    if (activePdfDoc) { try { activePdfDoc.destroy(); } catch {} activePdfDoc = null; }
    const listEl = document.getElementById("wqPdfCanvasList");
    if (listEl) listEl.innerHTML = "";
    if (activePdfBlobUrl) { URL.revokeObjectURL(activePdfBlobUrl); activePdfBlobUrl = null; }
  }

  async function fetchArchivePdfsForBook(bookTitle) {
    const cleanQ = cleanBookTitleForSearch(bookTitle).split(/\s+/).slice(0, 5).join(" ");
    const api = "https://archive.org/advancedsearch.php?q=" + encodeURIComponent("(" + cleanQ + ") AND mediatype:texts") + "&fl[]=identifier&fl[]=title&rows=6&output=json";
    const r = await fetch(api);
    if (!r.ok) return [];
    const j = await r.json();
    const docs = j?.response?.docs || [];
    const results = [];
    for (const d of docs.slice(0, 4)) {
      try {
        const mr = await fetch("https://archive.org/metadata/" + encodeURIComponent(d.identifier) + "/files");
        if (!mr.ok) continue;
        const mj = await mr.json();
        const pdfs = (mj.result || []).filter((f) => f.name && f.name.toLowerCase().endsWith(".pdf") && !f.name.toLowerCase().includes("_text.pdf"));
        pdfs.slice(0, 3).forEach((f) => {
          const mb = f.size ? (Number(f.size) / (1024 * 1024)).toFixed(1) + " MB" : "";
          results.push({
            title: (d.title || cleanQ) + (pdfs.length > 1 ? (" — " + f.name.replace(/\.pdf$/i, "")) : ""),
            size: mb,
            url: "https://archive.org/download/" + encodeURIComponent(d.identifier) + "/" + encodeURIComponent(f.name)
          });
        });
        if (results.length >= 6) break;
      } catch {}
    }
    return results;
  }

  async function openSmartPdfPicker(book) {
    if (!book) return;
    // لو الكتاب محفوظ بالفعل أوفلاين افتحه فوراً
    const localRec = await getLocalPdf(book.id);
    if (localRec?.blob) {
      openPdfInViewer(localRec.blob, book.title);
      return;
    }

    let modal = document.getElementById("wqSmartPdfModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "wqSmartPdfModal";
      modal.className = "modal-backdrop hidden";
      modal.innerHTML = [
        '<div class="modal-card" style="max-width:520px;">',
        '  <div class="modal-head" style="display:flex;justify-content:space-between;align-items:center;gap:8px;">',
        '    <h3 id="wqSmartTitle" style="font-family:\'Amiri\',serif;color:var(--gold);font-size:19px;">جلب ملفات PDF</h3>',
        '    <button type="button" class="round-btn" id="closeWqSmartModal">✕</button>',
        '  </div>',
        '  <div id="wqSmartBody" style="display:flex;flex-direction:column;gap:8px;max-height:58vh;overflow-y:auto;margin-top:10px;"></div>',
        '  <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:12px;padding-top:10px;border-top:1px solid rgba(255,255,255,0.1);">',
        '    <a id="wqSmartExtLink" href="#" target="_blank" rel="noopener" class="act-btn" style="text-decoration:none;flex:1;justify-content:center;">🌐 فتح صفحة الوقفية ↗</a>',
        '    <button type="button" id="wqSmartAttachBtn" class="act-btn primary" style="flex:1;justify-content:center;">📁 ربط PDF من جهازك</button>',
        '  </div>',
        '</div>'
      ].join("");
      document.body.appendChild(modal);
      document.getElementById("closeWqSmartModal")?.addEventListener("click", () => modal.classList.add("hidden"));
      modal.addEventListener("click", (e) => { if (e.target === modal) modal.classList.add("hidden"); });
    }

    document.getElementById("wqSmartTitle").textContent = "📕 " + book.title;
    document.getElementById("wqSmartExtLink").href = buildWaqfeyaUrl(book.title);
    document.getElementById("wqSmartAttachBtn").onclick = () => {
      modal.classList.add("hidden");
      pendingUploadBookId = book.id;
      document.getElementById("wqPdfFileInput")?.click();
    };
    const bodyEl = document.getElementById("wqSmartBody");
    bodyEl.innerHTML = '<div style="text-align:center;padding:24px;color:var(--gold);font-size:13px;">⏳ جاري البحث عن نسخ PDF المباشرة من المكتبة الوقفية وأرشيف الإنترنت...</div>';
    modal.classList.remove("hidden");

    try {
      const files = await fetchArchivePdfsForBook(book.title);
      if (!files.length) {
        bodyEl.innerHTML = '<div style="text-align:center;padding:18px;color:var(--muted);font-size:13px;line-height:1.8;">لم يتم العثور على رابط PDF مباشر تلقائياً — اضغط «🌐 فتح صفحة الوقفية» لتنزيل الكتاب ثم اربطه من جهازك ليفتح أوفلاين دائماً داخل القارئ المدمج.</div>';
        return;
      }
      bodyEl.innerHTML = files.map((f, idx) =>
        '<div style="padding:10px;border-radius:12px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.1);display:flex;flex-direction:column;gap:7px;">' +
          '<div style="font-size:13px;font-weight:700;color:var(--text);">' + esc(f.title) + (f.size ? (' <span style="color:#6ee7b7;font-size:11px;">(' + f.size + ')</span>') : '') + '</div>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
            '<button type="button" class="act-btn primary" data-sm-read="' + idx + '" style="flex:1;justify-content:center;">📖 قراءة الآن داخل التطبيق</button>' +
            '<button type="button" class="act-btn" data-sm-dl="' + idx + '" style="flex:1;justify-content:center;border-color:rgba(16,185,129,0.5);color:#6ee7b7;">⬇️ تحميل وحفظ أوفلاين</button>' +
          '</div>' +
        '</div>'
      ).join("");

      bodyEl.querySelectorAll("[data-sm-read]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = files[Number(btn.dataset.smRead)];
          modal.classList.add("hidden");
          openPdfInViewer(item.url, book.title);
        });
      });

      bodyEl.querySelectorAll("[data-sm-dl]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const item = files[Number(btn.dataset.smDl)];
          btn.disabled = true;
          btn.textContent = "⏳ جاري التنزيل 0%...";
          try {
            const resp = await fetch(item.url);
            if (!resp.ok) throw new Error("HTTP " + resp.status);
            const total = Number(resp.headers.get("content-length") || 0);
            let blob;
            if (resp.body && total > 0) {
              const reader = resp.body.getReader();
              const chunks = [];
              let loaded = 0;
              while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                chunks.push(value);
                loaded += value.length;
                btn.textContent = "⏳ تنزيل " + Math.min(99, Math.round((loaded / total) * 100)) + "%...";
              }
              blob = new Blob(chunks, { type: "application/pdf" });
            } else {
              blob = await resp.blob();
            }
            const pdfFile = new File([blob], book.id + ".pdf", { type: "application/pdf" });
            await saveLocalPdf(book.id, pdfFile);
            await renderWaqfeyaGrid();
            modal.classList.add("hidden");
            openPdfInViewer(pdfFile, book.title);
          } catch (err) {
            btn.disabled = false;
            btn.textContent = "⚠️ فشل — افتح من الوقفية ↗";
            window.open(item.url, "_blank", "noopener");
          }
        });
      });
    } catch {
      bodyEl.innerHTML = '<div style="text-align:center;padding:18px;color:var(--muted);font-size:13px;">تأكد من الاتصال بالإنترنت للبحث عن نسخ PDF المباشرة، أو افتح من جهازك.</div>';
    }
  }`;

    // استبدال openPdfInViewer و closePdfViewer القديمين بالنسخة المطوّرة بـ PDF.js
    const reOldViewer = /  function openPdfInViewer\(blobOrFile, title\) \{[\s\S]*?  function closePdfViewer\(\) \{[\s\S]*?\n  \}/;
    if (!reOldViewer.test(code)) throw new Error("لم يتم العثور على openPdfInViewer في waqfeya-library.js");
    code = code.replace(reOldViewer, pdfJsEngine);

    // تحديث CSS لأن الوضع الداكن/الورقي يطبق الآن على canvas وليس iframe
    code = code.replace(".wq-pdf-frame-wrap.mode-dark iframe", ".wq-pdf-frame-wrap.mode-dark canvas");
    code = code.replace(".wq-pdf-frame-wrap.mode-sepia iframe", ".wq-pdf-frame-wrap.mode-sepia canvas");

    // تحويل زر "📕 الوقفية PDF ↗" إلى فتح مباشر داخل التطبيق + تحميل أوفلاين
    code = code.replace(
      '<a href="${buildWaqfeyaUrl(b.title)}" target="_blank" rel="noopener" class="act-btn primary" style="text-decoration:none;">📕 الوقفية PDF ↗</a>',
      '<button type="button" class="act-btn primary" data-wq-smart-pdf="${b.id}">📕 فتح / تحميل PDF</button>'
    );

    code = code.replace(
      '    grid.querySelectorAll("[data-wq-attach-pdf]").forEach((btn) => {',
      '    grid.querySelectorAll("[data-wq-smart-pdf]").forEach((btn) => {\n      btn.addEventListener("click", () => {\n        const meta = WAQFEYA_BOOKS.find((x) => x.id === btn.dataset.wqSmartPdf);\n        if (meta) openSmartPdfPicker(meta);\n      });\n    });\n\n    grid.querySelectorAll("[data-wq-attach-pdf]").forEach((btn) => {'
    );

    // ربط أزرار التكبير والتصغير في قارئ PDF
    code = code.replace(
      '    document.getElementById("btnCloseWqPdfModal")?.addEventListener("click", closePdfViewer);',
      '    document.getElementById("btnCloseWqPdfModal")?.addEventListener("click", closePdfViewer);\n    document.getElementById("btnWqPdfZoomIn")?.addEventListener("click", () => { activePdfZoom = Math.min(2.2, activePdfZoom + 0.2); rebuildPdfPageSlots(); });\n    document.getElementById("btnWqPdfZoomOut")?.addEventListener("click", () => { activePdfZoom = Math.max(0.75, activePdfZoom - 0.2); rebuildPdfPageSlots(); });'
    );
  }
  return code;
});

// ============================================================================
// 5. توسيع المكتبة: إضافة 9 كتب ومتون جديدة أوفلاين في js/library/library-books-data.js
// ============================================================================
const EXTRA_BOOKS_V70 = {
  qawaid_saadi: {
    isPoem: true,
    chapters: [
      { id: "1", title: "المقدمة وأمهات القواعد الفقهية", count: 8 },
      { id: "2", title: "قواعد التيسير والضرر والعرف واليقين", count: 8 }
    ],
    hadiths: [
      { num: 1, chId: "1", s1: "الحَمْدُ للهِ العَلِيِّ الأَرْفَقِ", s2: "وَجَامِعِ الأَشْيَاءِ وَالمُفَرِّقِ" },
      { num: 2, chId: "1", s1: "ذِي النِّعَمِ الوَاسِعَةِ الغَزِيرَةِ", s2: "وَالحِكَمِ البَاهِرَةِ الكَثِيرَةِ" },
      { num: 3, chId: "1", s1: "ثُمَّ الصَّلَاةُ مَعْ سَلَامٍ دَائِمِ", s2: "عَلَى الرَّسُولِ القُرَشِيِّ الخَاتِمِ" },
      { num: 4, chId: "1", s1: "اعْلَمْ هُدِيتَ أَنَّ أَفْضَلَ المِنَنْ", s2: "عِلْمٌ يُزِيلُ الشَّكَّ عَنْكَ وَالدَّرَنْ" },
      { num: 5, chId: "1", s1: "فَاحْرِصْ عَلَى فَهْمِكَ لِلْقَوَاعِدِ", s2: "جَامِعَةِ المَسَائِلِ الشَّوَارِدِ" },
      { num: 6, chId: "1", s1: "النِّيَّةُ شَرْطٌ لِسَائِرِ العَمَلْ", s2: "بِهَا الصَّلَاحُ وَالفَسَادُ لِلْعَمَلْ" },
      { num: 7, chId: "1", s1: "الدِّينُ مَبْنِيٌّ عَلَى المَصَالِحِ", s2: "فِي جَلْبِهَا وَالدَّرْءِ لِلْقَبَائِحِ" },
      { num: 8, chId: "1", s1: "فَإِنْ تَزَاحَمْ عَدَدُ المَصَالِحِ", s2: "يُقَدَّمُ الأَعْلَى مِنَ المَصَالِحِ" },
      { num: 9, chId: "2", s1: "وَمِنْ قَوَاعِدِ الشَّرِيعَةِ التَّيْسِيرُ", s2: "فِي كُلِّ أَمْرٍ نَابَهُ تَعْسِيرُ" },
      { num: 10, chId: "2", s1: "وَلَيْسَ وَاجِبٌ بِلَا اقْتِدَارِ", s2: "وَلَا مُحَرَّمٌ مَعَ اضْطِرَارِ" },
      { num: 11, chId: "2", s1: "وَكُلُّ مَحْظُورٍ مَعَ الضَّرُورَةِ", s2: "بِقَدْرِ مَا تَحْتَاجُهُ الضَّرُورَةُ" },
      { num: 12, chId: "2", s1: "وَتَرْجِعُ الأَحْكَامُ لِلْيَقِينِ", s2: "فَلَا يُزِيلُ الشَّكُّ لِلْيَقِينِ" },
      { num: 13, chId: "2", s1: "وَالأَصْلُ فِي مِيَاهِنَا الطَّهَارَةُ", s2: "وَالأَرْضِ وَالثِّيَابِ وَالحِجَارَةُ" },
      { num: 14, chId: "2", s1: "وَالأَصْلُ فِي الأَبْضَاعِ وَاللُّحُومِ", s2: "وَالنَّفْسِ وَالأَمْوَالِ لِلْمَعْصُومِ" },
      { num: 15, chId: "2", s1: "وَالأَصْلُ فِي عَادَاتِنَا الإِبَاحَةُ", s2: "حَتَّى يَجِيءَ صَارِفُ الإِبَاحَةِ" },
      { num: 16, chId: "2", s1: "وَالعُرْفُ مَعْمُولٌ بِهِ إِذَا وَرَدْ", s2: "حُكْمٌ مِنَ الشَّرْعِ الشَّرِيفِ لَمْ يُحَدْ" }
    ]
  },
  ajurrumiyyah: {
    isPoem: false,
    chapters: [
      { id: "1", title: "باب الكلام وأنواعه وعلامات الإعراب", count: 4 },
      { id: "2", title: "باب المرفوعات والمنصوبات والمخفوضات", count: 5 }
    ],
    hadiths: [
      { num: 1, chId: "1", gradeLabel: "الكلام", text: "الكلام: هو اللفظ المركب المفيد بالوضع، وأقسامه ثلاثة: اسم وفعل وحرف جاء لمعنى. فالاسم يُعرف بالخفض والتنوين ودخول الألف واللام وحروف الخفض، والفعل يُعرف بـ (قد، والسين، وسوف، وتاء التأنيث الساكنة)، والحرف ما لا يصلح معه دليل الاسم ولا دليل الفعل." },
      { num: 2, chId: "1", gradeLabel: "الإعراب", text: "الإعراب هو تغيير أواخر الكلم لاختلاف العوامل الداخلة عليها لفظاً أو تقديراً؛ وأقسامه أربعة: رفع ونصب وخفض وجزم. فللأسماء من ذلك الرفع والنصب والخفض ولا جزم فيها، وللأفعال الرفع والنصب والجزم ولا خفض فيها." },
      { num: 3, chId: "1", gradeLabel: "علامات الرفع", text: "للرفع أربع علامات: الضمة (في الاسم المفرد وجمع التكسير وجمع المؤنث السالم والفعل المضارع)، والواو (في جمع المذكر السالم والأسماء الخمسة: أبوك وأخوك وحموك وفوك وذو مال)، والألف (في المثنى)، والنون (في الأفعال الخمسة)." },
      { num: 4, chId: "1", gradeLabel: "علامات النصب والخفض", text: "للنصب خمس علامات: الفتحة والألف والكسرة (لجمع المؤنث السالم) والياء وحذف النون. وللخفض ثلاث علامات: الكسرة والياء والفتحة (للاسم الذي لا ينصرف). وللجزم علامتان: السكون وحذف حرف العلة أو النون." },
      { num: 5, chId: "2", gradeLabel: "الفاعل ونائبه", text: "المرفوعات سبعة: الفاعل، والمفعول الذي لم يُسمَّ فاعله (نائب الفاعل)، والمبتدأ، وخبره، واسم كان وأخواتها، وخبر إنّ وأخواتها، والتابع للمرفوع (النعت والعطف والتوكيد والبدل)." },
      { num: 6, chId: "2", gradeLabel: "المبتدأ والخبر", text: "المبتدأ هو الاسم المرفوع العاري عن العوامل اللفظية، والخبر هو الاسم المرفوع المسند إليه نحو: (العلمُ نورٌ). والخبر قسمان: مفرد، وغير مفرد (جار ومجرور، وظرف، وفعل مع فاعله، ومبتدأ مع خبره)." },
      { num: 7, chId: "2", gradeLabel: "النواسخ", text: "كان وأخواتها (كان، أمسى، أصبح، أضحى، ظل، بات، صار، ليس...) ترفع الاسم وتنصب الخبر. وإنّ وأخواتها (إنّ، أنّ، لكنّ، كأنّ، ليت، لعلّ) تنصب الاسم وترفع الخبر." },
      { num: 8, chId: "2", gradeLabel: "المنصوبات", text: "المنصوبات خمسة عشر: المفعول به، والمصدر (المفعول المطلق)، وظرف الزمان والمكان، والحال، والتمييز، والمستثنى، واسم لا، والمنادى، والمفعول من أجله، والمفعول معه، وخبر كان، واسم إنّ، والتابع للمنصوب." },
      { num: 9, chId: "2", gradeLabel: "المخفوضات", text: "المخفوضات ثلاثة أنواع: مخفوض بالحرف (من، إلى، عن، على، في، رُبّ، الباء، الكاف، اللام، وحروف القسم)، ومخفوض بالإضافة (مثل: كتابُ اللهِ)، وتابع للمخفوض." }
    ]
  },
  tawheed_mukhtar: {
    isPoem: false,
    chapters: [
      { id: "1", title: "فضل التوحيد وتحقيقه والخوف من الشرك", count: 4 },
      { id: "2", title: "العبادات القلبية: المحبة والتوكل والصبر", count: 4 }
    ],
    hadiths: [
      { num: 1, chId: "1", gradeLabel: "التوحيد", text: "قال الله تعالى: ﴿وَمَا خَلَقْتُ الْجِنَّ وَالْإِنسَ إِلَّا لِيَعْبُدُونِ﴾. وعن معاذ بن جبل رضي الله عنه أن النبي ﷺ قال: «حقُّ الله على العباد أن يعبدوه ولا يشركوا به شيئاً، وحقُّ العباد على الله أن لا يُعذِّب من لا يشرك به شيئاً» (متفق عليه)." },
      { num: 2, chId: "1", gradeLabel: "فضل التوحيد", text: "قال تعالى: ﴿الَّذِينَ آمَنُوا وَلَمْ يَلْبِسُوا إِيمَانَهُم بِظُلْمٍ أُولَٰئِكَ لَهُمُ الْأَمْنُ وَهُم مُّهْتَدُونَ﴾. والظلم هنا هو الشرك كما فسّره النبي ﷺ في الصحيحين؛ فمن حقق التوحيد الخالص نال الأمن التام في الدنيا والآخرة وتكفير الذنوب." },
      { num: 3, chId: "1", gradeLabel: "تحقيق التوحيد", text: "تحقيق التوحيد يعني تصفيته من شوائب الشرك الأكبر والأصغر والبدع والمعاصي؛ وفي الصحيحين أن سبعين ألفاً من هذه الأمة يدخلون الجنة بغير حساب ولا عذاب، هم الذين لا يسترقون ولا يكتوون ولا يتطيرون وعلى ربهم يتوكلون." },
      { num: 4, chId: "1", gradeLabel: "الحذر من الرياء", text: "قال النبي ﷺ: «إن أخوف ما أخاف عليكم الشرك الأصغر»، قالوا: وما الشرك الأصغر يا رسول الله؟ قال: «الرياء» (رواه أحمد بسند صحيح). وعلاجه استحضار نظر الله وحده وإخفاء النوافل والدعاء المأثور: «اللهم إني أعوذ بك أن أشرك بك وأنا أعلم وأستغفرك لما لا أعلم»." },
      { num: 5, chId: "2", gradeLabel: "المحبة", text: "قال تعالى: ﴿وَالَّذِينَ آمَنُوا أَشَدُّ حُبًّا لِّلَّهِ﴾. ومحبة الله أصل كل عبادة وعلامتها الصادقة اتباع رسوله ﷺ: ﴿قُلْ إِن كُنتُمْ تُحِبُّونَ اللَّهَ فَاتَّبِعُونِي يُحْبِبْكُمُ اللَّهُ﴾." },
      { num: 6, chId: "2", gradeLabel: "التوكل", text: "قال تعالى: ﴿وَعَلَى اللَّهِ فَتَوَكَّلُوا إِن كُنتُم مُّؤْمِنِينَ﴾. والتوكل الصحيح يجمع بين شيئين: صدق اعتماد القلب على الله وحده في جلب المنافع ودفع المضار، مع الأخذ بالأسباب المشروعة دون التعلق بها." },
      { num: 7, chId: "2", gradeLabel: "الخوف والرجاء", text: "المؤمن يسير إلى الله بين الخوف والرجاء كجناحي الطائر: يخاف ذنبه وعقاب ربه فيبتعد عن المعاصي، ويرجو رحمة الله ومغفرته فلا يقنط أبداً، مع محبة الله التي هي رأس الطائر وقائده." },
      { num: 8, chId: "2", gradeLabel: "الصبر على الأقدار", text: "قال تعالى: ﴿وَمَن يُؤْمِن بِاللَّهِ يَهْدِ قَلْبَهُ﴾؛ قال علقمة: هو الرجل تصيبه المصيبة فيعلم أنها من عند الله فيرضى ويسلّم. والصبر على أقدار الله المؤلمة من كمال التوحيد وحسن الظن بالله." }
    ]
  },
  wasitiyyah_matn: {
    isPoem: false,
    chapters: [
      { id: "1", title: "قاعدة أهل السنة في الأسماء والصفات", count: 4 },
      { id: "2", title: "الإيمان باليوم الآخر والقدر ومكانة الصحابة", count: 4 }
    ],
    hadiths: [
      { num: 1, chId: "1", gradeLabel: "منهج الإثبات", text: "من الإيمان بالله: الإيمان بما وصف به نفسه في كتابه، وبما وصفه به رسوله محمد ﷺ؛ من غير تحريف ولا تعطيل، ومن غير تكييف ولا تمثيل، عملاً بقوله تعالى: ﴿لَيْسَ كَمِثْلِهِ شَيْءٌ ۖ وَهُوَ السَّمِيعُ الْبَصِيرُ﴾." },
      { num: 2, chId: "1", gradeLabel: "الوسطية", text: "أهل السنة وسط في باب صفات الله بين أهل التعطيل وأهل التمثيل، ووسط في باب أفعال الله بين الجبرية والقدرية، ووسط في باب الوعيد بين المرجئة والوعيدية، ووسط في أصحاب رسول الله ﷺ بين الغلو والجفاء." },
      { num: 3, chId: "1", gradeLabel: "القرآن كلام الله", text: "من أصول الإيمان أن القرآن كلام الله منزل غير مخلوق، منه بدأ وإليه يعود، وأن الله تكلم به حقيقةً، وأن هذا القرآن الذي أنزله على محمد ﷺ هو كلام الله حقيقة لا كلام غيره." },
      { num: 4, chId: "1", gradeLabel: "رؤية الله في الجنة", text: "يؤمن أهل السنة بأن المؤمنين يرون ربهم يوم القيامة عياناً بأبصارهم في الجنة كما ثبت في القرآن ﴿وُجُوهٌ يَوْمَئِذٍ نَّاضِرَةٌ ۝ إِلَىٰ رَبِّهَا نَاظِرَةٌ﴾ وفي الأحاديث المتواترة في الصحيحين، وهي أعظم نعيم أهل الجنة." },
      { num: 5, chId: "2", gradeLabel: "مراتب القدر", text: "الإيمان بالقدر على درجتين، كل درجة تتضمن شيئين: (1) العلم الشامل وكتابة المقادير في اللوح المحفوظ، (2) مشيئة الله النافذة وخلقه لكل شيء؛ مع إثبات أن للعبد مشيئة وقدرة واختياراً يُحاسب عليه." },
      { num: 6, chId: "2", gradeLabel: "تعريف الإيمان", text: "الإيمان عند أهل السنة والجماعة: قول باللسان، واعتقاد بالقلب، وعمل بالجوارح؛ يزيد بالطاعة وينقص بالمعصية، ولا يُكفَّر أحد من أهل القبلة بمجرد الذنوب والكبائر ما لم يستحلها." },
      { num: 7, chId: "2", gradeLabel: "الصحابة الكرام", text: "من أصول أهل السنة سلامة قلوبهم وألسنتهم لأصحاب رسول الله ﷺ، ومعرفة فضلهم ومكانتهم، وترتيب الخلفاء الراشدين الأربعة في الفضل: أبو بكر، ثم عمر، ثم عثمان، ثم علي رضي الله عنهم أجمعين، ومحبة آل بيت النبي ﷺ وأزواجه أمهات المؤمنين." },
      { num: 8, chId: "2", gradeLabel: "الأخلاق والآداب", text: "أهل السنة يأمرون بالمعروف وينهون عن المنكر، ويأمرون بالصبر عند البلاء والشكر عند الرخاء والرضا بمرّ القضاء، ويدعون إلى مكارم الأخلاق وبر الوالدين وصلة الأرحام وحسن الجوار والإحسان إلى اليتامى والمساكين." }
    ]
  },
  tahawiyyah_matn: {
    isPoem: false,
    chapters: [
      { id: "1", title: "جوامع العقيدة الطحاوية في التوحيد والنبوة", count: 5 }
    ],
    hadiths: [
      { num: 1, chId: "1", gradeLabel: "الوحدانية", text: "إن الله واحد لا شريك له، ولا شيء مثله، ولا شيء يعجزه، ولا إله غيره؛ قديم بلا ابتداء، دائم بلا انتهاء، لا يفنى ولا يبيد، ولا يكون إلا ما يريد، لا تبلغه الأوهام ولا تدركه الأفهام، حي لا يموت، قيوم لا ينام." },
      { num: 2, chId: "1", gradeLabel: "النبوة", text: "وإن محمداً ﷺ عبده المصطفى، ونبيه المجتبى، ورسوله المرتضى، وهو خاتم الأنبياء وإمام الأتقياء وسيد المرسلين وحبيب رب العالمين؛ وكل دعوى النبوة بعده فغيٌّ وهوى." },
      { num: 3, chId: "1", gradeLabel: "الشفاعة والحوض", text: "والحوض الذي أكرمه الله تعالى به غياثاً لأمته حق، والشفاعة التي ادخرها لهم حق كما روي في الأخبار، والميزان والصراط والجنة والنار مخلوقتان لا تفنيان أبداً ولا تبيدان." },
      { num: 4, chId: "1", gradeLabel: "الرجاء والخوف", text: "ونرجو للمحسنين من المؤمنين أن يعفو عنهم ويدخلهم الجنة برحمته، ولا نأمن عليهم ولا نشهد لهم بالجنة، ونستغفر لمسيئهم ونخاف عليهم ولا نقنّطهم؛ والأمن والإياس ينقلان عن ملة الإسلام، وسبيل الحق بينهما لأهل القبلة." },
      { num: 5, chId: "1", gradeLabel: "الاتباع", text: "ولا نجادل في دين الله ولا نماري في القرآن، ونرى الجماعة حقاً وصواباً والفرقة زيغاً وعذاباً، ودين الله في الأرض والسماء واحد وهو دين الإسلام، وهو بين الغلو والتقصير." }
    ]
  },
  seerah_mukhtasar: {
    isPoem: false,
    chapters: [
      { id: "1", title: "العهد المكي: المولد والبعثة والهجرة", count: 4 },
      { id: "2", title: "العهد المدني: الغزوات وفتح مكة وحجة الوداع", count: 5 }
    ],
    hadiths: [
      { num: 1, chId: "1", gradeLabel: "المولد والنشأة", text: "وُلد سيدنا محمد ﷺ بمكة في عام الفيل (شهر ربيع الأول)، يتيماً من أبيه عبد الله، وتوفيت أمه آمنة وهو ابن ست سنين فكفله جده عبد المطلب ثم عمه أبو طالب، وعُرف منذ شبابه بالصادق الأمين قبل البعثة." },
      { num: 2, chId: "1", gradeLabel: "البعثة والوحي", text: "لما بلغ ﷺ الأربعين نزل عليه جبريل في غار حراء بأول آيات القرآن: ﴿اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ﴾. فبدأت الدعوة سراً ثلاث سنين ثم جهر بها، وصبر ﷺ وأصحابه على الأذى والمقاطعة في شعب أبي طالب." },
      { num: 3, chId: "1", gradeLabel: "الإسراء والمعراج", text: "بعد عام الحزن (وفاة خديجة وأبي طالب) أكرم الله نبيه ﷺ برحلة الإسراء من المسجد الحرام إلى المسجد الأقصى ثم المعراج إلى السماوات العلى، وفيها فُرضت الصلوات الخمس مباشرةً بلا واسطة." },
      { num: 4, chId: "1", gradeLabel: "الهجرة النبوية", text: "بعد بيعتي العقبة أذن الله بالهجرة إلى المدينة المنورة؛ فخرج ﷺ مع صاحبه أبي بكر الصديق واختبآ في غار ثور ثلاث ليالٍ، ثم وصلا المدينة فاستقبلهما الأنصار بالترحاب، وبنى ﷺ المسجد النبوي وآخى بين المهاجرين والأنصار." },
      { num: 5, chId: "2", gradeLabel: "غزوة بدر الكبرى", text: "وقعت في 17 رمضان سنة 2 هـ؛ خرج المسلمون في نحو 314 مقاتلاً أمام ألف من قريش، فأنزل الله الملائكة ونصر المؤمنين نصراً مؤزراً سماه القرآن «يوم الفرقان»." },
      { num: 6, chId: "2", gradeLabel: "أحد والأحزاب", text: "في شوال سنة 3 هـ وقعت غزوة أحد وفيها درس عظيم في وجوب طاعة أمر النبي ﷺ بعد نزول الرماة. وفي شوال سنة 5 هـ تحزّبت عشرة آلاف مقاتل حول المدينة، فأشار سلمان الفارسي بحفر الخندق، فأرسل الله ريحاً وجنوداً فهزم الأحزاب وحده." },
      { num: 7, chId: "2", gradeLabel: "صلح الحديبية", text: "في ذي القعدة سنة 6 هـ عُقد صلح الحديبية وسمّاه الله ﴿فَتْحًا مُّبِينًا﴾؛ لأنه أتاح انتشار الإسلام في الجزيرة العربية بحرية وأمن، ودخل الناس في دين الله أضعاف من دخلوا قبله." },
      { num: 8, chId: "2", gradeLabel: "فتح مكة", text: "في 20 رمضان سنة 8 هـ دخل النبي ﷺ مكة فاتحاً بعشرة آلاف صحابي خاضعاً متواضعاً لله، وحطّم الأصنام حول الكعبة، وأعلن العفو العام عن أهل مكة قائلاً: «اذهبوا فأنتم الطلقاء»." },
      { num: 9, chId: "2", gradeLabel: "حجة الوداع والوفاة", text: "في ذي الحجة سنة 10 هـ حجّ النبي ﷺ مع أكثر من مئة ألف صحابي، وخطب خطبة الوداع الجامعة لحقوق الإنسان وحرمة الدماء والأموال والأعراض ونزلت ﴿الْيَوْمَ أَكْمَلْتُ لَكُمْ دِينَكُمْ﴾. وتوفي ﷺ يوم الإثنين 12 ربيع الأول سنة 11 هـ في حجرة عائشة رضي الله عنها." }
    ]
  },
  raqaeq_fawaid: {
    isPoem: false,
    chapters: [
      { id: "1", title: "درر ابن القيم في علاج القلوب والتوبة", count: 5 },
      { id: "2", title: "فوائد الذكر وتدبر القرآن وإصلاح النفس", count: 4 }
    ],
    hadiths: [
      { num: 1, chId: "1", gradeLabel: "حياة القلب", text: "قال ابن القيم: «في القلب شعث لا يلمه إلا الإقبال على الله، وفيه وحشة لا يزيلها إلا الأنس به في خلوته، وفيه حزن لا يذهبه إلا السرور بمعرفته وصدق معاملته، وفيه قلق لا يسكنه إلا الاجتماع عليه والفرار منه إليه»." },
      { num: 2, chId: "1", gradeLabel: "القرآن شفاء", text: "القرآن هو الشفاء التام من جميع الأدواء القلبية والبدنية؛ قال ابن القيم: «ما أنزل الله من السماء شفاءً قط أعم ولا أنفع ولا أعظم في إزالة الداء من القرآن، ولكن الشأن في صدق الإقبال والتدبر»." },
      { num: 3, chId: "1", gradeLabel: "شروط التوبة", text: "التوبة النصوح لها ثلاثة أركان: الإقلاع عن الذنب فوراً، والندم الصادق على ما فات، والعزم الأكيد على عدم العودة؛ ويزاد رابع إن تعلق الذنب بحق آدمي وهو ردّ المظلمة أو التحلل منه." },
      { num: 4, chId: "1", gradeLabel: "الوقت والعمر", text: "قال ابن القيم: «إضاعة الوقت أشد من الموت؛ لأن إضاعة الوقت تقطعك عن الله والدار الآخرة، والموت يقطعك عن الدنيا وأهلها»." },
      { num: 5, chId: "1", gradeLabel: "ثمرة الدعاء", text: "الدعاء من أنفع الأدوية، وهو عدو البلاء يدافعه ويعالجه ويمنع نزوله أو يرفعه أو يخففه إذا نزل؛ والمداومة والإلحاح في الدعاء مع حضور القلب من أعظم أسباب الإجابة." },
      { num: 6, chId: "2", gradeLabel: "الذكر حياة", text: "ذكر الله للقلب مثل الماء للسمك؛ فكيف يكون حال السمك إذا فارق الماء؟ ومن واظب على أذكار الصباح والمساء وأدبار الصلوات رُزق سكينةً وحفظاً وبركةً في وقته." },
      { num: 7, chId: "2", gradeLabel: "مفتاح التدبر", text: "قال ابن القيم: «إذا أردت الانتفاع بالقرآن فاجمع قلبك عند تلاوته وسماعه، وألقِ سمعك، واحضر حضور من يخاطبه به من تكلم به سبحانه منه إليه»." },
      { num: 8, chId: "2", gradeLabel: "سلامة الصدر", text: "من أعظم أسباب الفلاح سلامة القلب من الغل والحسد والكبر؛ فالمؤمن يفرح بخير إخوانه ويدعو لهم بظهر الغيب فيقول له الملك: «آمين ولك بمثل»." },
      { num: 9, chId: "2", gradeLabel: "الثبات على العمل", text: "أحب الأعمال إلى الله أدومها وإن قلّ؛ فالقليل المستمر من الورد القرآني والذكر وقيام الليل يبني قلباً راسخاً خيراً من حماس مؤقت ينقطع بعد أيام." }
    ]
  },
  fadael_suwar: {
    isPoem: false,
    chapters: [
      { id: "1", title: "فضائل السور والآيات الثابتة في الصحيحين والسنن", count: 8 }
    ],
    hadiths: [
      { num: 1, chId: "1", gradeLabel: "الفاتحة", text: "سورة الفاتحة: هي أعظم سورة في القرآن الكريم، والسبع المثاني والقرآن العظيم، ورقية شافية بإذن الله، ولا تصح الصلاة إلا بها (رواه البخاري)." },
      { num: 2, chId: "1", gradeLabel: "البقرة وآل عمران", text: "سورتا البقرة وآل عمران: قال ﷺ: «اقرؤوا الزهراوين البقرة وسورة آل عمران فإنهما تأتيان يوم القيامة كأنهما غمامتان تحاجّان عن أصحابهما»، وقال: «إن الشيطان ينفر من البيت الذي تُقرأ فيه سورة البقرة» (رواه مسلم)." },
      { num: 3, chId: "1", gradeLabel: "آية الكرسي", text: "آية الكرسي (البقرة: 255): أعظم آية في كتاب الله، من قرأها دبر كل صلاة مكتوبة لم يمنعه من دخول الجنة إلا أن يموت، ومن قرأها عند النوم لم يزل عليه من الله حافظ حتى يصبح (البخاري والنسائي)." },
      { num: 4, chId: "1", gradeLabel: "خواتيم البقرة", text: "آخر آيتين من سورة البقرة (285-286): قال ﷺ: «الآيتان من آخر سورة البقرة من قرأ بهما في ليلة كفتاه» — أي كفتاه من الشرور والآفات أو من قيام الليل (متفق عليه)." },
      { num: 5, chId: "1", gradeLabel: "الكهف", text: "سورة الكهف: من حفظ عشر آيات من أولها عُصم من الدجال (رواه مسلم)، ومن قرأها يوم الجمعة أضاء له من النور ما بين الجمعتين (صححه الألباني)." },
      { num: 6, chId: "1", gradeLabel: "الملك", text: "سورة الملك (تبارك): هي المانعة والمنجية من عذاب القبر؛ قال ﷺ: «إن سورة من القرآن ثلاثون آية شفعت لرجل حتى غُفر له وهي: تبارك الذي بيده الملك» (الترمذي وأبو داود)." },
      { num: 7, chId: "1", gradeLabel: "الإخلاص", text: "سورة الإخلاص: تعدل ثلث القرآن في الأجر والثواب (متفق عليه)، وحبها وقراءتها سبب لمحبة الله ودخول الجنة." },
      { num: 8, chId: "1", gradeLabel: "المعوذتان", text: "سورتا الفلق والناس: قال ﷺ لعقبة بن عامر: «ألم ترَ آيات أُنزلت الليلة لم يُر مثلهن قط: قل أعوذ برب الفلق، وقل أعوذ برب الناس» (رواه مسلم)، وهما أعظم ما تعوّذ به المتعوذون في الصباح والمساء وعند النوم ودبر الصلوات." }
    ]
  },
  usul_tafsir: {
    isPoem: false,
    chapters: [
      { id: "1", title: "مباحث علوم القرآن وأصول التفسير الصحيحة", count: 6 }
    ],
    hadiths: [
      { num: 1, chId: "1", gradeLabel: "أحسن طرق التفسير", text: "أصح طرق التفسير وأعلاها مرتبةً أربع بالترتيب: (1) تفسير القرآن بالقرآن، (2) تفسير القرآن بالسنة النبوية الصحيحة، (3) تفسير القرآن بأقوال الصحابة الذين شهدوا التنزيل، (4) تفسير القرآن بأقوال التابعين ولغة العرب التي نزل بها." },
      { num: 2, chId: "1", gradeLabel: "المكي والمدني", text: "المكي ما نزل قبل الهجرة النبوية وإن كان خارج مكة، والمدني ما نزل بعد الهجرة وإن نزل بمكة (مثل يوم الفتح وحجة الوداع). ويغلب على المكي تثبيت التوحيد واليوم الآخر وقصص الأنبياء وقِصر الآيات، وعلى المدني التشريعات التفصيلية والعبادات والمعاملات." },
      { num: 3, chId: "1", gradeLabel: "أسباب النزول", text: "معرفة سبب النزول تعين على فهم الآية وإزالة الإشكال عنها؛ والقاعدة الذهبية عند الأصوليين والمفسرين هي: «العبرة بعموم اللفظ لا بخصوص السبب»، فالحكم يعم كل من دخل في اللفظ وإن نزلت الآية في شخص معين." },
      { num: 4, chId: "1", gradeLabel: "جمع القرآن", text: "مرّ جمع القرآن بثلاث مراحل: (1) في عهد النبي ﷺ حُفظ في الصدور وكُتب مفرقاً بين يديه، (2) في عهد أبي بكر الصديق جُمع في مصحف واحد بقيادة زيد بن ثابت بعد موقعة اليمامة، (3) في عهد عثمان بن عفان نُسخ في مصاحف متعددة بالرسم العثماني ووُزّعت على الأمصار جمعاً للأمة." },
      { num: 5, chId: "1", gradeLabel: "المحكم والمتشابه", text: "القرآن كله محكم في إتقانه وصدقه، والمحكم الخاص هو الواضح الدلالة الذي لا يحتمل إلا معنى واحداً، والمتشابه ما يحتمل أكثر من معنى؛ ومنهج الراسخين في العلم ردّ المتشابه إلى المحكم فيتضح المراد ويزول اللبس." },
      { num: 6, chId: "1", gradeLabel: "اختلاف السلف", text: "أغلب اختلاف السلف في التفسير هو «اختلاف تنوع» لا «اختلاف تضاد»؛ فقد يُعبّر كل مفسر عن معنى صحيح من معاني الآية (مثل تفسير الصراط المستقيم بالإسلام أو القرآن أو السنة)، فكلها متكاملة يصدّق بعضها بعضاً." }
    ]
  }
};

patchFile("js/library/library-books-data.js", (code) => {
  if (!code.includes("qawaid_saadi:")) {
    const entriesStr = Object.entries(EXTRA_BOOKS_V70)
      .map(([k, v]) => "  " + k + ": " + JSON.stringify(v, null, 2).replace(/\n/g, "\n  "))
      .join(",\n\n");
    const anchor = "};\n\n// بنك الأسئلة التفاعلي";
    if (!code.includes(anchor)) throw new Error("لم يتم العثور على نهاية BUILTIN_ISLAMIC_BOOKS في library-books-data.js");
    code = code.replace(anchor, ",\n\n" + entriesStr + "\n};\n\n// بنك الأسئلة التفاعلي");
  }
  return code;
});

// ============================================================================
// 6. تحديث hadith.html (تفعيل الـ 3 كتب المخفية + الـ 9 كتب الأوفلاين + مشكاة المصابيح ومسند أحمد = 37 كتاباً)
// ============================================================================
const NEW_LIBRARY_CATALOG_ITEMS = String.raw`,
      {
        id: "tajweed_guide", dept: "tajweed", builtin: true, isPoem: false,
        name: "الدليل الميسّر لأحكام التجويد (حفص)", short: "دج",
        author: "ملخص منهجي معتمد لرواية حفص عن عاصم",
        desc: "شرح مبسّط ومنظّم للاستعاذة والبسملة وأحكام النون والميم والمدود والتفخيم والقلقلة والسكتات الأربع.",
        approxCount: "26 مبحثاً أوفلاين", alwaysSahih: true
      },
      {
        id: "usul_tafsir", dept: "tajweed", builtin: true, isPoem: false,
        name: "الخلاصة في علوم القرآن وأصول التفسير", short: "عف",
        author: "خلاصة أصول التفسير وعلوم القرآن",
        desc: "أحسن طرق التفسير، المكي والمدني، أسباب النزول، مراحل جمع القرآن، المحكم والمتشابه، واختلاف السلف.",
        approxCount: "6 مباحث أوفلاين", alwaysSahih: true
      },
      {
        id: "fadael_suwar", dept: "tajweed", builtin: true, isPoem: false,
        name: "فضائل سور القرآن الكريم الصحيحة", short: "فض",
        author: "المستخرج من الصحيحين والسنن",
        desc: "ما صحّ في فضائل الفاتحة والبقرة وآل عمران وآية الكرسي والكهف والملك والإخلاص والمعوذتين.",
        approxCount: "8 أبواب صحيحة", alwaysSahih: true
      },
      {
        id: "ajurrumiyyah", dept: "tajweed", builtin: true, isPoem: false,
        name: "متن المقدمة الآجرومية في النحو", short: "آج",
        author: "الإمام محمد بن آجروم الصنهاجي (ت 723 هـ)",
        desc: "المتن الأشهر لتعلم قواعد اللغة العربية والنحو وفهم إعراب القرآن الكريم كاملاً أوفلاين.",
        approxCount: "9 أبواب أوفلاين", alwaysSahih: true
      },
      {
        id: "fiqh_ibadat", dept: "fiqh", builtin: true, isPoem: false,
        name: "الفقه الميسر في العبادات", short: "فق",
        author: "خلاصة الفقه بالأدلة من الكتاب والسنة",
        desc: "أحكام الطهارة والوضوء والصلاة وسجود السهو والزكاة والصيام ومفسداته والحج والعمرة باختصار متقن.",
        approxCount: "22 مسألة أوفلاين", alwaysSahih: true
      },
      {
        id: "fiqh_qawaid", dept: "fiqh", builtin: true, isPoem: false,
        name: "القواعد الفقهية الخمس الكبرى", short: "قك",
        author: "شرح ميسّر لأمهات القواعد الفقهية",
        desc: "الأمور بمقاصدها، اليقين لا يزول بالشك، المشقة تجلب التيسير، لا ضرر ولا ضرار، والعادة محكّمة.",
        approxCount: "10 مسائل أوفلاين", alwaysSahih: true
      },
      {
        id: "qawaid_saadi", dept: "fiqh", builtin: true, isPoem: true,
        name: "منظومة القواعد الفقهية للسعدي", short: "قس",
        author: "العلامة عبد الرحمن بن ناصر السعدي",
        desc: "أشهر وأسهل منظومة شعرية تجمع أهم القواعد الفقهية بأسلوب عذب سهل الحفظ.",
        approxCount: "16 بيتاً مختاراً", alwaysSahih: true
      },
      {
        id: "tawheed_mukhtar", dept: "aqeedah", builtin: true, isPoem: false,
        name: "مختصر كتاب التوحيد", short: "تو",
        author: "أبواب التوحيد بأدلتها من الكتاب والسنة",
        desc: "فضل التوحيد وتحقيقه والحذر من الشرك والرياء وعبادات القلب (المحبة، التوكل، الخوف والرجاء، الصبر).",
        approxCount: "8 أبواب أوفلاين", alwaysSahih: true
      },
      {
        id: "wasitiyyah_matn", dept: "aqeedah", builtin: true, isPoem: false,
        name: "العقيدة الواسطية (خلاصة الأصول)", short: "وس",
        author: "أصول اعتقاد أهل السنة والجماعة",
        desc: "قاعدة الأسماء والصفات والوسطية والإيمان بالقدر ومكانة الصحابة الكرام وأخلاق أهل السنة.",
        approxCount: "8 فصول أوفلاين", alwaysSahih: true
      },
      {
        id: "tahawiyyah_matn", dept: "aqeedah", builtin: true, isPoem: false,
        name: "متن العقيدة الطحاوية (عيون المسائل)", short: "طح",
        author: "الإمام أبو جعفر الطحاوي (ت 321 هـ)",
        desc: "جوامع عقيدة أهل السنة المجمع عليها في التوحيد والنبوة والشفاعة والحوض والرجاء والخوف.",
        approxCount: "5 فصول أوفلاين", alwaysSahih: true
      },
      {
        id: "seerah_mukhtasar", dept: "aqeedah", builtin: true, isPoem: false,
        name: "مختصر السيرة النبوية والغزوات", short: "سر",
        author: "من المولد الشريف إلى حجة الوداع",
        desc: "محطات السيرة النبوية العطرة في العهدين المكي والمدني: البعثة، الهجرة، بدر، أحد، الأحزاب، الحديبية، والفتح.",
        approxCount: "9 محطات أوفلاين", alwaysSahih: true
      },
      {
        id: "raqaeq_fawaid", dept: "aqeedah", builtin: true, isPoem: false,
        name: "عيون الرقائق وتزكية القلوب", short: "رق",
        author: "مختارات من الداء والدواء والفوائد",
        desc: "درر إيمانية في حياة القلب والتوبة النصوح والذكر وحفظ الوقت وتدبر القرآن وسلامة الصدر.",
        approxCount: "9 فوائد أوفلاين", alwaysSahih: true
      },
      {
        id: "mishkat", dept: "hadith", name: "مشكاة المصابيح", short: "مش",
        author: "الإمام ولي الدين الخطيب التبريزي (ت 741 هـ)",
        desc: "موسوعة حديثية جامعة تنتقي عيون أحاديث الصحيحين والسنن مرتّبة على الأبواب مع بيان درجاتها.",
        approxCount: "5,945 حديثاً", alwaysSahih: false,
        ahmedUrl: "https://cdn.jsdelivr.net/gh/AhmedBaset/hadith-json@main/db/by_book/other_books/mishkat_almasabih.json",
        fawazUrl: ""
      },
      {
        id: "musnad_ahmad", dept: "hadith", name: "مسند الإمام أحمد بن حنبل", short: "حم",
        author: "الإمام أحمد بن حنبل الشيباني (ت 241 هـ)",
        desc: "أضخم دواوين السنة النبوية المسندة على أسماء الصحابة الكرام رضي الله عنهم.",
        approxCount: "موسوعة مسندة", alwaysSahih: false,
        ahmedUrl: "https://cdn.jsdelivr.net/gh/AhmedBaset/hadith-json@main/db/by_book/the_9_books/ahmed.json",
        fawazUrl: ""
      }`;

patchFile("hadith.html", (html) => {
  if (!html.includes('id: "qawaid_saadi"')) {
    html = html.replace(
      '        approxCount: "34 بيتاً كاملاً + شرح", alwaysSahih: true\n      }\n    ];',
      '        approxCount: "34 بيتاً كاملاً + شرح", alwaysSahih: true\n      }' + NEW_LIBRARY_CATALOG_ITEMS + '\n    ];'
    );
  }
  html = html.replace(
    'all: "مكتبة العلوم الشرعية (25 كتاباً ومتناً)",',
    'all: "المكتبة الإسلامية الشاملة (37 كتاباً ومتناً)",'
  );
  html = html.replace(
    'hadith: "📚 قسم كتب الحديث والسنة النبوية (14 كتاباً ومتناً)",',
    'hadith: "📚 قسم كتب الحديث والسنة النبوية (16 كتاباً ومتناً)",'
  );
  html = html.replace(
    'tajweed: "🎙️ قسم كتب ومتون التجويد والقراءات (4 كتب أوفلاين)",',
    'tajweed: "🎙️ قسم التجويد وعلوم القرآن واللغة (7 كتب أوفلاين)",'
  );
  html = html.replace(
    'fiqh: "⚖️ قسم كتب الفقه والمواريث (4 كتب)",',
    'fiqh: "⚖️ قسم الفقه والقواعد والمواريث (5 كتب)",'
  );
  html = html.replace(
    'aqeedah: "🌙 قسم العقيدة والمنظومات والأذكار (3 كتب أوفلاين)"',
    'aqeedah: "🌙 قسم العقيدة والسيرة والرقائق والأذكار (8 كتب)"'
  );
  html = html.replace('<span class="dept-cnt">25 كتاباً ومتناً</span>', '<span class="dept-cnt">37 كتاباً ومتناً</span>');
  html = html.replace(
    '<h2 id="deptSectionHeading">مكتبة العلوم الشرعية (21 كتاباً ومتناً)</h2>',
    '<h2 id="deptSectionHeading">المكتبة الإسلامية الشاملة (37 كتاباً ومتناً)</h2>'
  );
  return html;
});

// ============================================================================
// 7. تسمية «المكتبة» في index.html + زر إغلاق (✕) للشريط الصوتي العائم + ربطه في global-audio-bridge.js
// ============================================================================
patchFile("index.html", (html) => {
  html = html.replace(
    '<a class="nav-btn" href="hadith.html" style="text-decoration:none;">الكتب </a>',
    '<a class="nav-btn" href="hadith.html" style="text-decoration:none;">المكتبة</a>'
  );
  html = html.replace('<span>الحديث</span>', '<span>المكتبة</span>');

  if (!html.includes('id="closePlayerBarBtn"')) {
    html = html.replace(
      '<button class="ghost-ctrl hide-btn" id="hidePlayerBtn" title="تصغير المشغل" aria-label="إخفاء">\n          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>\n        </button>',
      '<button class="ghost-ctrl hide-btn" id="hidePlayerBtn" title="تصغير المشغل" aria-label="إخفاء">\n          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>\n        </button>\n        <button class="ghost-ctrl" id="closePlayerBarBtn" title="إيقاف وإخفاء المشغل" aria-label="إغلاق المشغل" style="color:#fca5a5;">\n          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>\n        </button>'
    );
  }
  if (!html.includes('id="amwCloseBtn"')) {
    html = html.replace(
      '<button type="button" class="amw-icon-btn" id="amwExpandBtn" title="استعادة المشغل">\n        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/></svg>\n      </button>',
      '<button type="button" class="amw-icon-btn" id="amwExpandBtn" title="استعادة المشغل">\n        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/></svg>\n      </button>\n      <button type="button" class="amw-icon-btn" id="amwCloseBtn" title="إغلاق المشغل" style="color:#fca5a5;">\n        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>\n      </button>'
    );
  }
  return html;
});

patchFile("js/core/global-audio-bridge.js", (code) => {
  if (!code.includes("closePlayerBarBtn")) {
    const dismissWiring = `    const dismissIndexPlayer = () => {
      const a = document.getElementById("audioElement");
      if (a) { try { a.pause(); a.currentTime = 0; } catch {} }
      const mp = getMediaPlugin();
      if (mp && typeof mp.stop === "function") mp.stop().catch(() => {});
      clearAudioState();
      document.getElementById("audioPlayerBar")?.classList.add("hidden");
      document.getElementById("ambientMicroWidget")?.classList.add("hidden");
      syncIndexPlayerButtons(false);
    };
    document.getElementById("closePlayerBarBtn")?.addEventListener("click", dismissIndexPlayer);
    document.getElementById("amwCloseBtn")?.addEventListener("click", dismissIndexPlayer);
`;
    code = code.replace(
      "  function bootGlobalBridge() {",
      "  function bootGlobalBridge() {\n" + dismissWiring
    );
  }
  return code;
});

// ============================================================================
// 8. تحديث ota/version.json إلى v70
// ============================================================================
patchFile("ota/version.json", (code) => {
  const vj = JSON.parse(code);
  vj.version = "v70";
  vj.notes = "إصلاح المايك الأصلي بأندرويد + تفعيل تحديثات OTA الفعلية في الـ APK + قارئ PDF مدمج وأوفلاين للوقفية + توسيع المكتبة إلى 37 كتاباً + زر إغلاق المشغل";
  return JSON.stringify(vj, null, 2) + "\n";
});

console.log("🎉 تم تنفيذ الجزء 2/2 (v70) بنجاح 100% — جاهز للرفع وبناء الـ APK النهائي!");