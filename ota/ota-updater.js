// ota/ota-updater.js — محرك التحديث الذكي الحي (OTA) داخل مجلد ota/ بدون زحمة في الرئيسية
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

  function showOtaUpdateBanner(notes) {
    if (document.getElementById("tilawatOtaBanner")) return;
    const bar = document.createElement("div");
    bar.id = "tilawatOtaBanner";
    bar.style.cssText = [
      "position:fixed",
      "bottom:calc(16px + env(safe-area-inset-bottom, 0px))",
      "left:50%",
      "transform:translateX(-50%)",
      "z-index:9999",
      "background:linear-gradient(135deg,#0b241c,#06140f)",
      "border:1.5px solid #10b981",
      "color:#f7f3e8",
      "padding:10px 16px",
      "border-radius:999px",
      "font-family:'IBM Plex Sans Arabic',sans-serif",
      "font-size:12.5px",
      "font-weight:700",
      "display:flex",
      "align-items:center",
      "gap:10px",
      "box-shadow:0 12px 32px rgba(0,0,0,0.55)",
      "max-width:92vw",
      "direction:rtl"
    ].join(";");

    const msg = document.createElement("span");
    msg.textContent = notes ? `✨ ${notes}` : "✨ يتوفر تحديث جديد للتطبيق";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "تطبيق الآن";
    btn.style.cssText = [
      "border:none",
      "border-radius:999px",
      "padding:5px 12px",
      "background:linear-gradient(135deg,#10b981,#059669)",
      "color:#fff",
      "font-family:inherit",
      "font-size:12px",
      "font-weight:700",
      "cursor:pointer",
      "white-space:nowrap"
    ].join(";");
    btn.onclick = () => window.location.reload();

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.textContent = "✕";
    closeBtn.style.cssText = "border:none;background:transparent;color:rgba(247,243,232,0.65);font-size:14px;cursor:pointer;";
    closeBtn.onclick = () => bar.remove();

    bar.append(msg, btn, closeBtn);
    document.body.appendChild(bar);
  }

  async function fetchSmartText(relPath) {
    const clean = String(relPath || "").replace(/^\.?\//, "");
    const ts = Date.now();
    try {
      const r1 = await fetch(`${GITHUB_RAW_BASE}/${clean}?t=${ts}`, { cache: "no-store" });
      if (r1.ok) return await r1.text();
    } catch {}
    const r2 = await fetch(`${LIVE_ORIGIN}/${clean}?t=${ts}`, { cache: "no-store" });
    if (r2.ok) return await r2.text();
    return null;
  }

  async function checkAndApplyOtaUpdate() {
    if (isCheckingOta || navigator.onLine === false) return;
    if (!("caches" in window)) return;

    isCheckingOta = true;
    try {
      const verText = await fetchSmartText("ota/version.json");
      if (!verText) return;
      const manifest = JSON.parse(verText);
      const remoteVer = String(manifest?.version || "").trim();
      if (!remoteVer) return;

      const localVer = localStorage.getItem(OTA_VERSION_KEY) || "";
      if (localVer === remoteVer) return;

      const files = Array.isArray(manifest.files) ? manifest.files : [];
      if (!files.length) return;

      const otaCache = await caches.open(OTA_CACHE_NAME);
      let updatedCount = 0;

      // تحديث ملفات الكود فقط — مجلد offline-bundle (المصحف 65MB) يبقى ثابتاً دون مساس
      for (const relFile of files) {
        const cleanFile = String(relFile || "").replace(/^\.?\//, "");
        if (!cleanFile || cleanFile.startsWith("offline-bundle/")) continue;

        try {
          const bodyText = await fetchSmartText(cleanFile);
          if (bodyText !== null) {
            const wrappedRes = new Response(bodyText, {
              status: 200,
              headers: { "Content-Type": getMimeType(cleanFile) }
            });
            const localUrl = new URL(`./${cleanFile}`, location.origin).href;
            await otaCache.put(localUrl, wrappedRes.clone());
            if (cleanFile === "index.html") {
              await otaCache.put(new URL("./", location.origin).href, wrappedRes.clone());
            }
            updatedCount++;
          }
        } catch {}
      }

      if (updatedCount > 0) {
        localStorage.setItem(OTA_VERSION_KEY, remoteVer);
        if (localVer) {
          showOtaUpdateBanner(manifest.notes || "تم تحديث التطبيق تلقائياً");
        }
      }
    } catch {
      // يواصل العمل أوفلاين بصمت عند انقطاع الإنترنت
    } finally {
      isCheckingOta = false;
    }
  }

  window.addEventListener("load", () => {
    setTimeout(checkAndApplyOtaUpdate, 3000);
  });
  window.addEventListener("online", () => {
    setTimeout(checkAndApplyOtaUpdate, 1500);
  });
})();
