// js/core/global-flagship-v190.js — طبقة التحسين العام للمنصة بالكامل (الهيدر الموحّد + شريط التمرير الذهبي + حلقة الختمة المضمونة)
(function () {
  "use strict";
  if (window.__TILAWAT_GLOBAL_FLAGSHIP_V190__) return;
  window.__TILAWAT_GLOBAL_FLAGSHIP_V190__ = true;

  // 1. حقن أولوية أخيرة للهيدر بعد تحميل كل السكربتات القديمة حتى لا يفرض islamic-super-hub أزراراً مربعة أو تدرجات ثقيلة فوق الهيدر
  function injectFinalHeaderPriorityCss() {
    document.getElementById("tilawatV190FinalNavPriority")?.remove();
    const st = document.createElement("style");
    st.id = "tilawatV190FinalNavPriority";
    st.textContent = [
      "#mainNav { gap: 4px !important; padding: 3px 0 !important; }",
      "#mainNav .nav-btn {",
      "  background: transparent !important;",
      "  border: 1px solid transparent !important;",
      "  box-shadow: none !important;",
      "  color: var(--muted) !important;",
      "  font-weight: 600 !important;",
      "  font-size: 0.86rem !important;",
      "  padding: 8px 13px !important;",
      "  border-radius: 11px !important;",
      "  transition: background 0.16s ease, color 0.16s ease !important;",
      "}",
      "#mainNav .nav-btn:hover {",
      "  background: color-mix(in srgb, var(--text) 5%, transparent) !important;",
      "  color: var(--text) !important;",
      "  border-color: transparent !important;",
      "  transform: none !important;",
      "}",
      "#mainNav .nav-btn.active {",
      "  background: color-mix(in srgb, var(--accent) 13%, var(--surface)) !important;",
      "  color: var(--accent) !important;",
      "  border: 1px solid color-mix(in srgb, var(--accent) 26%, transparent) !important;",
      "  box-shadow: 0 2px 10px color-mix(in srgb, var(--accent) 10%, transparent) !important;",
      "  font-weight: 800 !important;",
      "}",
      "[data-theme='dark'] #mainNav .nav-btn.active, [data-theme='amoled'] #mainNav .nav-btn.active, [data-theme='midnight'] #mainNav .nav-btn.active {",
      "  background: rgba(224, 190, 116, 0.14) !important;",
      "  color: #f3d58d !important;",
      "  border-color: rgba(224, 190, 116, 0.36) !important;",
      "}",
      "#mainNav .nav-btn.active::after { display: none !important; }",
      "#mainNav .ui85-launcher-nav-btn {",
      "  background: var(--surface) !important;",
      "  border: 1px solid var(--v190-border-strong, var(--border)) !important;",
      "  color: var(--text) !important;",
      "  font-weight: 700 !important;",
      "  box-shadow: var(--v190-elev-1) !important;",
      "}",
      "#mainNav .ui85-launcher-nav-btn:hover {",
      "  border-color: var(--v190-gold-line, var(--gold)) !important;",
      "  color: var(--gold) !important;",
      "}"
    ].join("\n");
    document.head.appendChild(st);
  }

  // 2. شريط التقدّم الذهبي الرفيع وحالة التمرير للهيدر
  function mountScrollEffects() {
    if (!document.getElementById("v190ScrollRail")) {
      const rail = document.createElement("div");
      rail.id = "v190ScrollRail";
      rail.className = "v190-scroll-rail";
      rail.setAttribute("aria-hidden", "true");
      rail.innerHTML = '<div class="v190-scroll-rail-fill" id="v190ScrollRailFill"></div>';
      document.body.appendChild(rail);
    }
    const fill = document.getElementById("v190ScrollRailFill");
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const y = window.scrollY || document.documentElement.scrollTop || 0;
        document.body.classList.toggle("v190-scrolled", y > 18);
        if (fill) {
          const max = Math.max(1, (document.documentElement.scrollHeight || 0) - window.innerHeight);
          const pct = Math.max(0, Math.min(100, (y / max) * 100));
          fill.style.width = (y > 24 ? pct.toFixed(1) : "0") + "%";
        }
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // 3. ضمان رسم الحلقة الدائرية + شريط التقدّم في بطاقة «ختماتك الجارية الآن» دائماً مهما أعاد السكربت بناءها
  function upgradeKhatmahHomeCard() {
    const strip = document.getElementById("kpHomeStrip");
    if (!strip) return;
    strip.querySelectorAll(".kp-home-pill").forEach((pill) => {
      const badge = pill.querySelector(".kp-badge, .kp-home-pct");
      const textWrap = pill.querySelector("div");
      let pctNum = 0;

      if (badge) {
        pctNum = Math.max(0, Math.min(100, parseInt(badge.textContent || "0", 10) || 0));
        if (!pill.querySelector(".wc88-kp-ring")) {
          const r = 17;
          const circ = 2 * Math.PI * r;
          const offset = circ * (1 - pctNum / 100);
          const ring = document.createElement("div");
          ring.className = "wc88-kp-ring";
          ring.innerHTML =
            '<svg viewBox="0 0 44 44" aria-hidden="true">' +
              '<circle cx="22" cy="22" r="' + r + '" fill="none" stroke="rgba(184,139,58,0.18)" stroke-width="3.6"/>' +
              '<circle cx="22" cy="22" r="' + r + '" fill="none" stroke="var(--gold, #b88b3a)" stroke-width="3.6" stroke-linecap="round" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + offset.toFixed(1) + '"/>' +
            '</svg>' +
            '<span class="wc88-kp-ring-txt">' + pctNum + '%</span>';
          badge.replaceWith(ring);
        }
      } else {
        const ringTxt = pill.querySelector(".wc88-kp-ring-txt");
        if (ringTxt) pctNum = Math.max(0, Math.min(100, parseInt(ringTxt.textContent || "0", 10) || 0));
      }

      if (textWrap && !textWrap.querySelector(".v190-kp-meta-bar")) {
        const bar = document.createElement("div");
        bar.className = "v190-kp-meta-bar";
        bar.innerHTML = '<i style="width:' + Math.max(pctNum > 0 ? 4 : 0, pctNum) + '%;"></i>';
        textWrap.appendChild(bar);
      }
    });
  }

  function observeKhatmahStrip() {
    const tabHome = document.getElementById("tab-home");
    if (!tabHome || tabHome.__v190KpWatched) return;
    tabHome.__v190KpWatched = true;
    new MutationObserver(() => upgradeKhatmahHomeCard()).observe(tabHome, { childList: true, subtree: true });
  }

  function boot() {
    injectFinalHeaderPriorityCss();
    mountScrollEffects();
    upgradeKhatmahHomeCard();
    observeKhatmahStrip();
    setTimeout(() => {
      injectFinalHeaderPriorityCss();
      upgradeKhatmahHomeCard();
    }, 700);
    setTimeout(() => {
      injectFinalHeaderPriorityCss();
      upgradeKhatmahHomeCard();
    }, 2000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
