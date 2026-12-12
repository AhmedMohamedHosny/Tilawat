// js/core/protect.js — حماية منصة تلاوات v111 (مقاومة للزوم 50%–200% • كشف DevTools ثلاثي الطبقات • منع التلاعب في العناصر)
(() => {
  "use strict";
  if (window.__TILAWAT_PROTECT_V111__) return;
  window.__TILAWAT_PROTECT_V111__ = true;
  const PROTECT_ENABLED = true;
  if (!PROTECT_ENABLED) return;

  // السماح بالتطوير فقط على جهازك المحلي (Live Server) أو داخل تطبيق الأندرويد Capacitor
  const isLocalDev =
    location.hostname === "localhost" ||
    location.hostname === "127.0.0.1" ||
    location.protocol === "file:";
  if (isLocalDev) return;

  const isMobile = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || Boolean(window.Capacitor?.isNativePlatform?.());

  const isEditable = (el) =>
    Boolean(
      el &&
      (el.tagName === "INPUT" ||
        el.tagName === "TEXTAREA" ||
        el.tagName === "SELECT" ||
        el.isContentEditable)
    );

  // 1) منع الكليك يمين والقائمة المختصرة
  document.addEventListener("contextmenu", (e) => {
    if (e.target && e.target.closest && e.target.closest(".dc-allow-save-img")) return;
    if (!isEditable(e.target)) e.preventDefault();
  }, { capture: true });

  // 2) منع النسخ والقص والتحديد والسحب خارج الحقول النصية
  ["copy", "cut", "dragstart"].forEach((evt) => {
    document.addEventListener(evt, (e) => {
      if (!isEditable(e.target)) e.preventDefault();
    }, { capture: true });
  });

  document.addEventListener("selectstart", (e) => {
    if (!isEditable(e.target)) e.preventDefault();
  }, { capture: true });

  // 3) منع اختصارات أدوات المطورين وعرض السورس والحفظ والطباعة
  document.addEventListener("keydown", (e) => {
    const key = (e.key || "").toLowerCase();
    const ctrl = e.ctrlKey || e.metaKey;
    const shift = e.shiftKey;

    if (
      e.key === "F12" ||
      e.keyCode === 123 ||
      (ctrl && shift && ["i", "j", "c", "k", "m", "e"].includes(key)) ||
      (ctrl && ["u", "s", "p"].includes(key)) ||
      (!isEditable(document.activeElement) && ctrl && ["c", "x", "a"].includes(key))
    ) {
      e.preventDefault();
      e.stopPropagation();
      return false;
    }
  }, { capture: true });

  if (isMobile) return;

  // 4) شاشة القفل المحمية ضد الحذف (Anti-Tamper) + إيقاف الصوت تلقائياً
  let lockOverlay = null;
  let isLocked = false;
  let trapTimer = null;

  function buildLockOverlay() {
    const el = document.createElement("div");
    el.id = "tilawatProtectOverlay";
    el.style.cssText =
      "position:fixed;inset:0;z-index:2147483647;background:#071510;color:#e0be74;" +
      "display:flex;flex-direction:column;align-items:center;justify-content:center;" +
      "text-align:center;padding:24px;font-family:'Cairo','IBM Plex Sans Arabic',sans-serif;gap:12px;" +
      "user-select:none;-webkit-user-select:none;";
    el.innerHTML =
      '<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">' +
        '<rect x="3" y="11" width="18" height="11" rx="2"/>' +
        '<path d="M7 11V7a5 5 0 0 1 10 0v4"/>' +
      '</svg>' +
      '<h2 style="font-size:20px;margin:0;">تم تفعيل حماية منصة تلاوات</h2>' +
      '<p style="color:rgba(247,243,232,0.78);font-size:14px;max-width:380px;line-height:1.8;margin:0;">' +
        'يرجى إغلاق أدوات المطورين (Inspect) للعودة إلى التصفح والاستماع.' +
      '</p>';
    return el;
  }

  function pauseAllMedia() {
    try {
      document.querySelectorAll("audio, video").forEach((m) => {
        if (!m.paused) m.pause();
      });
    } catch {}
  }

  function setLockState(locked) {
    isLocked = Boolean(locked);
    if (!document.body) return;
    if (isLocked) {
      pauseAllMedia();
      if (!lockOverlay || !document.body.contains(lockOverlay)) {
        lockOverlay = buildLockOverlay();
        document.body.appendChild(lockOverlay);
      }
      lockOverlay.style.display = "flex";
      lockOverlay.style.visibility = "visible";
      lockOverlay.style.opacity = "1";
      // تجميد المصحح (Sources Debugger) بشكل متواصل طالما DevTools مفتوحة
      if (!trapTimer) {
        trapTimer = setInterval(() => {
          if (!isLocked) return;
          try { console.clear(); } catch {}
          try {
            (function () { return false; })["constructor"]("debugger")["call"]("action");
          } catch {}
        }, 450);
      }
    } else {
      if (trapTimer) {
        clearInterval(trapTimer);
        trapTimer = null;
      }
      if (lockOverlay) lockOverlay.style.display = "none";
    }
  }

  // مراقب ضد العبث: لو حاول أحدهم مسح شاشة الحماية من Elements تعود فوراً!
  function watchAntiTamper() {
    if (!document.body || typeof MutationObserver === "undefined") return;
    new MutationObserver(() => {
      if (!isLocked) return;
      if (!lockOverlay || !document.body.contains(lockOverlay) || lockOverlay.style.display === "none") {
        lockOverlay = buildLockOverlay();
        document.body.appendChild(lockOverlay);
      }
    }).observe(document.body, { childList: true, attributes: true, subtree: false });
  }

  // ================= الطبقة أ: كشف DevTools المدمج (مقاوم للزوم 50% – 200% بنسبة 100%) =================
  // عند التكبير أو التصغير (مثل 110% أو 50%) تتغير innerWidth و innerHeight بنفس النسبة تماماً،
  // بينما فتح DevTools يميناً/يساراً أو أسفل يكسر التناسب بين نسبة العرض ونسبة الارتفاع مهما كان مستوى الزوم!
  function checkZoomProofDockedPanel() {
    const oW = window.outerWidth || 0;
    const oH = window.outerHeight || 0;
    const iW = window.innerWidth || 0;
    const iH = window.innerHeight || 0;
    if (oW < 400 || oH < 300 || iW <= 0 || iH <= 0) return false;

    const zW = oW / iW;
    const zHLow = Math.max(0.1, (oH - 175) / iH);
    const zHHigh = Math.max(0.1, (oH - 55) / iH);

    const sideDocked = (zW / zHHigh) > 1.18;
    const bottomDocked = (zHLow / zW) > 1.22;
    return sideDocked || bottomDocked;
  }

  // ================= الطبقة ب: فحص توقيت debugger (يكتشف DevTools العائمة وبأي زوم بدون أي تأثير لو مغلقة) =================
  function checkDebuggerTiming() {
    const t0 = performance.now();
    try {
      (function () { return false; })["constructor"]("debugger")["call"]("action");
    } catch {}
    return (performance.now() - t0) > 85;
  }

  // ================= الطبقة ج: فخ الكونسول (يكتشف فتح Console حتى لو عُطّلت نقاط التوقف أو كانت نافذة منفصلة) =================
  let consoleProbeHit = false;
  function runConsoleProbe() {
    consoleProbeHit = false;
    try {
      const probe = new Image();
      Object.defineProperty(probe, "id", {
        get() {
          consoleProbeHit = true;
          return "t";
        }
      });
      console.debug("%c", probe);
      if (consoleProbeHit) {
        try { console.clear(); } catch {}
      }
    } catch {}
    return consoleProbeHit;
  }

  function evaluateProtection() {
    if (document.hidden) return;
    const docked = checkZoomProofDockedPanel();
    const timed = docked ? true : checkDebuggerTiming();
    const probed = (docked || timed) ? true : runConsoleProbe();
    setLockState(docked || timed || probed);
  }

  function startProtectionLoop() {
    watchAntiTamper();
    evaluateProtection();
    setInterval(evaluateProtection, 900);
    window.addEventListener("resize", () => setTimeout(evaluateProtection, 120));
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startProtectionLoop);
  } else {
    startProtectionLoop();
  }
})();
