// ota/ota-updater.js — محرك التحديث الحي الفعلي للـ APK (TilawatOta) والويب (v70)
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

  function parseVerNum(v) {
    const m = String(v || "").match(/(\d+)/);
    return m ? parseInt(m[1], 10) : 0;
  }

  async function fetchSmartText(relPath) {
    const clean = String(relPath || "").replace(/^\.?\//, "");
    const ts = Date.now();
    // جلب التحديث من سيرفر Vercel أولاً (يعمل حتى لو كان ريبو GitHub خاصاً Private وبدون تأخير كاش Raw)
    try {
      const r1 = await fetch(LIVE_ORIGIN + "/" + clean + "?t=" + ts, { cache: "no-store" });
      if (r1.ok) return await r1.text();
    } catch {}
    try {
      const r2 = await fetch(GITHUB_RAW_BASE + "/" + clean + "?t=" + ts, { cache: "no-store" });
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

      if (parseVerNum(bakedVer) > parseVerNum(localVer)) {
        localVer = bakedVer;
      }
      if (localVer === remoteVer || (parseVerNum(localVer) > 0 && parseVerNum(localVer) >= parseVerNum(remoteVer))) return;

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

      if (updatedCount === files.filter((x) => x && !String(x).startsWith("offline-bundle/")).length && updatedCount > 0) {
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
