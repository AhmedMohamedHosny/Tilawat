// protect.js - حماية المحتوى ومنع النسخ وأدوات المطورين
(() => {
  // السماح بالتطوير فقط على جهازك المحلي (Live Server) وتفعيل الحماية الكاملة على الموقع الحي
  const isLocalDev =
    location.hostname === "localhost" ||
    location.hostname === "127.0.0.1";
  if (isLocalDev) return;

  const isEditable = (el) =>
    el &&
    (el.tagName === "INPUT" ||
      el.tagName === "TEXTAREA" ||
      el.tagName === "SELECT" ||
      el.isContentEditable);

  // 1) منع القائمة المختصرة (الكليك يمين)
  document.addEventListener("contextmenu", (e) => {
    if (!isEditable(e.target)) e.preventDefault();
  }, { capture: true });

  // 2) منع النسخ والقص والتحديد وسحب النصوص والصور
  ["copy", "cut", "dragstart"].forEach((evt) => {
    document.addEventListener(evt, (e) => {
      if (!isEditable(e.target)) e.preventDefault();
    }, { capture: true });
  });

  document.addEventListener("selectstart", (e) => {
    if (!isEditable(e.target)) e.preventDefault();
  }, { capture: true });

  // 3) منع اختصارات F12 و Inspect وعرض السورس والحفظ والطباعة
  document.addEventListener("keydown", (e) => {
    const key = (e.key || "").toLowerCase();
    const ctrl = e.ctrlKey || e.metaKey;
    const shift = e.shiftKey;

    if (
      e.key === "F12" ||
      e.keyCode === 123 ||
      (ctrl && shift && ["i", "j", "c", "k"].includes(key)) ||
      (ctrl && ["u", "s", "p"].includes(key)) ||
      (!isEditable(document.activeElement) && ctrl && ["c", "x", "a"].includes(key))
    ) {
      e.preventDefault();
      e.stopPropagation();
      return false;
    }
  }, { capture: true });

  // 4) اكتشاف فتح DevTools على الكمبيوتر وإخفاء المحتوى فوراً (بدون التأثير على كيبورد الموبايل)
  const isMobile = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  let lockOverlay = null;

  function setLockState(locked) {
    if (locked) {
      if (!lockOverlay) {
        lockOverlay = document.createElement("div");
        lockOverlay.id = "tilawatProtectOverlay";
        lockOverlay.style.cssText =
          "position:fixed;inset:0;z-index:2147483647;background:#071510;color:#e0be74;" +
          "display:flex;flex-direction:column;align-items:center;justify-content:center;" +
          "text-align:center;padding:24px;font-family:'IBM Plex Sans Arabic',sans-serif;gap:12px;";
        lockOverlay.innerHTML = `
          <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <rect x="3" y="11" width="18" height="11" rx="2"/>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
          </svg>
          <h2 style="font-size:20px;margin:0;">تم تفعيل حماية منصة تلاوات</h2>
          <p style="color:rgba(247,243,232,0.75);font-size:14px;max-width:360px;line-height:1.8;margin:0;">
            يرجى إغلاق أدوات المطورين (Inspect) للعودة إلى التصفح والاستماع.
          </p>`;
        document.body.appendChild(lockOverlay);
      }
      lockOverlay.style.display = "flex";
    } else if (lockOverlay) {
      lockOverlay.style.display = "none";
    }
  }

  if (!isMobile) {
    setInterval(() => {
      const widthGap = window.outerWidth - window.innerWidth > 170;
      const heightGap = window.outerHeight - window.innerHeight > 170;
      setLockState(widthGap || heightGap);
    }, 800);
  }
})();