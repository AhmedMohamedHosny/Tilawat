// js/core/mobile-polish-v193.js — الإصلاح الجذري لواجهة الموبايل والـ APK (الهيدر + بوابة الأقسام + الأزرار العائمة + شريط الصلاة)
(function () {
  "use strict";
  if (window.__TILAWAT_MOBILE_POLISH_V193__) return;
  window.__TILAWAT_MOBILE_POLISH_V193__ = true;

  function injectMobileRescueCss() {
    document.getElementById("tilawatMobileRescueV193Css")?.remove();
    const st = document.createElement("style");
    st.id = "tilawatMobileRescueV193Css";
    st.textContent = [
      "/* === 1. إصلاح هيدر الموبايل نهائياً (بدون قص كلمة «منصة تلاوات») === */",
      "@media (max-width: 768px) {",
      "  .header-inner { gap: 8px !important; padding: 8px 12px !important; min-height: 58px !important; flex-wrap: nowrap !important; }",
      "  .brand { flex: 1 1 auto !important; min-width: 0 !important; gap: 8px !important; }",
      "  .brand-logo { width: 34px !important; height: 34px !important; flex-shrink: 0 !important; }",
      "  .brand-title { font-size: 1.08rem !important; white-space: nowrap !important; overflow: visible !important; text-overflow: clip !important; }",
      "  .brand-sub { display: none !important; }",
      "  .header-actions { gap: 5px !important; flex-shrink: 0 !important; }",
      "  .settings-trigger-btn { width: 36px !important; height: 36px !important; padding: 0 !important; justify-content: center !important; border-radius: 10px !important; }",
      "  .settings-trigger-btn .settings-btn-label { display: none !important; }",
      "  .ui85-hdr-btn, .kh91-hdr-trigger { width: 36px !important; height: 36px !important; padding: 0 !important; justify-content: center !important; border-radius: 10px !important; }",
      "  .ui85-hdr-btn .ui85-hdr-txt, .ui85-hdr-btn .ui85-kbd, .kh91-hdr-trigger span { display: none !important; }",
      "",
      "  /* === 2. إصلاح شبكة بوابة الأقسام (#homeQuickHub) على الموبايل: عمودان واسعان + نصوص كاملة بدون تقطيع === */",
      "  #homeQuickHub.home-quick-hub { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; gap: 9px !important; margin: 0 0 10px !important; }",
      "  #homeQuickHub .qh-tile {",
      "    flex-direction: row !important; align-items: center !important; justify-content: flex-start !important;",
      "    text-align: right !important; min-height: 62px !important; padding: 10px 10px !important; gap: 9px !important;",
      "    border-radius: 14px !important;",
      "  }",
      "  #homeQuickHub .qh-tile .qh-ico { width: 36px !important; height: 36px !important; border-radius: 10px !important; flex-shrink: 0 !important; }",
      "  #homeQuickHub .qh-tile .ec-qh-copy { min-width: 0 !important; flex: 1 !important; }",
      "  #homeQuickHub .qh-tile strong { font-size: 0.81rem !important; font-weight: 700 !important; white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important; line-height: 1.3 !important; }",
      "  #homeQuickHub .qh-tile small { font-size: 0.67rem !important; white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important; }",
      "  #homeQuickHub .tsh-new-tag { top: 5px !important; left: 6px !important; font-size: 0.55rem !important; padding: 1px 5px !important; }",
      "",
      "  /* === 3. تنظيم شريط أزرار بطاقة الصلاة على الموبايل (بدون تكدّس أو قص) === */",
      "  #tilawatHomePrayerCard.tp-home-card { padding: 16px 13px 14px !important; border-radius: 22px !important; }",
      "  #tilawatHomePrayerCard .tp-footer-bar {",
      "    display: grid !important; grid-template-columns: repeat(2, minmax(0, 1fr)) !important; gap: 6px !important; padding: 7px !important;",
      "  }",
      "  #tilawatHomePrayerCard .tp-footer-bar #tpOpenAdhanSettingsBtn { grid-column: 1 / -1 !important; justify-content: center !important; }",
      "  #tilawatHomePrayerCard .tp-footer-bar .tp-action-chip { justify-content: center !important; padding: 8px 8px !important; font-size: 0.74rem !important; }",
      "",
      "  /* === 4. ترويض الأزرار العائمة على الموبايل (دوائر أنيقة مدمجة لا تغطي بطاقة الصلاة أو المحتوى) === */",
      "  #fbFabBtn.fb-fab {",
      "    width: 44px !important; height: 44px !important; padding: 0 !important; border-radius: 50% !important;",
      "    justify-content: center !important; left: 12px !important;",
      "    bottom: calc(74px + env(safe-area-inset-bottom, 0px)) !important;",
      "    box-shadow: 0 8px 22px rgba(0, 0, 0, 0.34) !important;",
      "  }",
      "  #fbFabBtn.fb-fab > span:not(.fb-fab-seal):not(.fb-unread-badge) { display: none !important; }",
      "  #fbFabBtn.fb-fab .fb-fab-seal { width: 32px !important; height: 32px !important; margin: 0 !important; }",
      "  #fproFabBtn.fpro-fab {",
      "    height: 44px !important; padding: 0 13px 0 8px !important; border-radius: 999px !important;",
      "    right: 12px !important; bottom: calc(74px + env(safe-area-inset-bottom, 0px)) !important;",
      "    font-size: 0.76rem !important; gap: 6px !important;",
      "    box-shadow: 0 8px 22px rgba(0, 0, 0, 0.34) !important;",
      "  }",
      "  #fproFabBtn.fpro-fab .fpro-fab-seal { width: 28px !important; height: 28px !important; }",
      "  body.fpro-has-player #fbFabBtn.fb-fab, body.fpro-has-player #fproFabBtn.fpro-fab {",
      "    bottom: calc(146px + env(safe-area-inset-bottom, 0px)) !important;",
      "  }",
      "}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function boot() {
    injectMobileRescueCss();
    setTimeout(injectMobileRescueCss, 800);
    setTimeout(injectMobileRescueCss, 2200);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
