// mushaf-tajweed.js — مصحف التجويد الملون (طبقة مستقلة لا تؤثر على شكل المصحف الأصلي QCF V2)
(function () {
  "use strict";

  const TAJWEED_MODE_KEY = "tilawat_tajweed_mode_v1";
  const TAJWEED_CACHE_PREFIX = "tilawat_tj_page_v1_";
  let tajweedActive = localStorage.getItem(TAJWEED_MODE_KEY) === "1";
  const memPageCache = new Map();

  // ================= 1. حقن الألوان والستايل بدون المساس بالمصحف الأصلي =================
  function injectTajweedStyles() {
    if (document.getElementById("mushafTajweedStyles")) return;
    const style = document.createElement("style");
    style.id = "mushafTajweedStyles";
    style.textContent = `
      .header-chip-btn.tj-on {
        background: linear-gradient(135deg, #e11d48, #be123c) !important;
        border-color: #fb7185 !important;
        color: #fff !important;
        box-shadow: 0 0 12px rgba(225, 29, 72, 0.42);
      }
      .header-chip-btn.tj-on svg { color: #fff !important; }

      /* إخفاء طبقة QCF مؤقتاً فقط عند تفعيل التجويد وإظهار طبقة التجويد بدلاً منها */
      .mushaf-app.tajweed-active .page-lines-box {
        display: none !important;
      }
      .tajweed-page-box {
        display: none;
        flex: 1;
        overflow-y: auto;
        padding: 8px 10px 16px;
        font-family: "Amiri Quran", "Amiri", serif;
        font-size: calc(clamp(19px, 5vw, 26px) * var(--font-scale, 1));
        line-height: 2.25;
        text-align: justify;
        text-align-last: center;
        direction: rtl;
        color: var(--mushaf-text);
      }
      .mushaf-app.tajweed-active .tajweed-page-box {
        display: block;
      }

      .tj-verse-span {
        cursor: pointer;
        border-radius: 6px;
        padding: 1px 2px;
        transition: background 0.16s ease;
      }
      .tj-verse-span:hover {
        background: rgba(224, 190, 116, 0.14);
      }
      .tj-ayah-num {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-family: "Amiri", serif;
        font-size: 0.72em;
        color: var(--mushaf-accent);
        margin: 0 4px;
        padding: 0 6px;
        border: 1px solid color-mix(in srgb, var(--mushaf-border) 70%, transparent);
        border-radius: 999px;
        background: color-mix(in srgb, var(--mushaf-border) 12%, transparent);
      }

      /* ===== ألوان مصحف التجويد المعتمدة ===== */
      .tajweed-page-box tajweed.madda_necessary,
      .tajweed-page-box .tj-madd-lazim { color: #b91c1c; font-weight: 700; }

      .tajweed-page-box tajweed.madda_obligatory,
      .tajweed-page-box .tj-madd-wajib { color: #dc2626; }
      .tajweed-page-box tajweed.madda_permissible,
      .tajweed-page-box .tj-madd-jaiz { color: #ea580c; }
      .tajweed-page-box tajweed.madda_normal { color: #d97706; }

      .tajweed-page-box tajweed.ghunnah,
      .tajweed-page-box tajweed.ikhafa,
      .tajweed-page-box tajweed.ikhafa_shafawi,
      .tajweed-page-box tajweed.idgham_ghunnah,
      .tajweed-page-box tajweed.idgham_shafawi,
      .tajweed-page-box tajweed.iqlab,
      .tajweed-page-box .tj-ghunnah { color: #15803d; font-weight: 600; }

      .tajweed-page-box tajweed.qalaqah,
      .tajweed-page-box .tj-qalqalah { color: #1d4ed8; font-weight: 700; }

      .tajweed-page-box tajweed.idgham_wo_ghunnah,
      .tajweed-page-box tajweed.slnt,
      .tajweed-page-box tajweed.ham_wasl,
      .tajweed-page-box tajweed.laam_shamsiyah,
      .tajweed-page-box .tj-silent { color: #94a3b8; }

      /* تفتيح الألوان تلقائياً في المظهر الليلي */
      [data-dark-paper="1"] .tajweed-page-box tajweed.madda_necessary,
      [data-dark-paper="1"] .tajweed-page-box .tj-madd-lazim { color: #fb7185; }
      [data-dark-paper="1"] .tajweed-page-box tajweed.madda_obligatory,
      [data-dark-paper="1"] .tajweed-page-box .tj-madd-wajib { color: #f87171; }
      [data-dark-paper="1"] .tajweed-page-box tajweed.madda_permissible { color: #fb923c; }
      [data-dark-paper="1"] .tajweed-page-box tajweed.ghunnah,
      [data-dark-paper="1"] .tajweed-page-box tajweed.ikhafa,
      [data-dark-paper="1"] .tajweed-page-box tajweed.ikhafa_shafawi,
      [data-dark-paper="1"] .tajweed-page-box tajweed.idgham_ghunnah,
      [data-dark-paper="1"] .tajweed-page-box tajweed.idgham_shafawi,
      [data-dark-paper="1"] .tajweed-page-box tajweed.iqlab,
      [data-dark-paper="1"] .tajweed-page-box .tj-ghunnah { color: #4ade80; }
      [data-dark-paper="1"] .tajweed-page-box tajweed.qalaqah,
      [data-dark-paper="1"] .tajweed-page-box .tj-qalqalah { color: #60a5fa; }
      [data-dark-paper="1"] .tajweed-page-box tajweed.idgham_wo_ghunnah,
      [data-dark-paper="1"] .tajweed-page-box tajweed.slnt,
      [data-dark-paper="1"] .tajweed-page-box tajweed.ham_wasl,
      [data-dark-paper="1"] .tajweed-page-box tajweed.laam_shamsiyah,
      [data-dark-paper="1"] .tajweed-page-box .tj-silent { color: #64748b; }

      /* شريط مفتاح الألوان العائم عند تفعيل التجويد */
      .tj-legend-bar {
        position: fixed;
        top: calc(108px + env(safe-area-inset-top, 0px));
        left: 50%;
        transform: translateX(-50%);
        z-index: 62;
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
        justify-content: center;
        max-width: min(560px, calc(100% - 20px));
        padding: 5px 12px;
        border-radius: 999px;
        background: rgba(7, 21, 16, 0.92);
        border: 1px solid rgba(224, 190, 116, 0.42);
        backdrop-filter: blur(12px);
        font-size: 10.5px;
        font-weight: 700;
        color: #f7f3e8;
        box-shadow: 0 8px 22px rgba(0, 0, 0, 0.4);
        transition: opacity 0.25s ease, transform 0.25s ease;
      }
      .controls-hidden .tj-legend-bar {
        opacity: 0;
        pointer-events: none;
        transform: translateX(-50%) translateY(-18px);
      }
      .tj-dot {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        white-space: nowrap;
      }
      .tj-dot i {
        width: 9px;
        height: 9px;
        border-radius: 50%;
        display: inline-block;
      }
    `;
    document.head.appendChild(style);
  }

  // ================= 2. تلوين احتياطي أوفلاين عند انقطاع الإنترنت =================
  function fallbackOfflineTajweedHtml(text) {
    let s = String(text || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
    s = s.replace(/([نم]\u0651[\u064B-\u0650\u0670]?)/g, '<span class="tj-ghunnah">$1</span>');
    s = s.replace(/([\u0621-\u064A]\u0653)/g, '<span class="tj-madd-wajib">$1</span>');
    s = s.replace(/([قطبجد][\u0652\u06E1])/g, '<span class="tj-qalqalah">$1</span>');
    return s;
  }

  function toArNum(n) {
    return String(n).replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
  }

  // ================= 3. جلب تلوين التجويد الرسمي للصفحة من Quran.com v4 =================
  async function fetchTajweedPageVerses(pageNum) {
    const p = Math.max(1, Math.min(604, Number(pageNum) || 1));
    if (memPageCache.has(p)) return memPageCache.get(p);

    try {
      const saved = sessionStorage.getItem(TAJWEED_CACHE_PREFIX + p);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length) {
          memPageCache.set(p, parsed);
          return parsed;
        }
      }
    } catch {}

    try {
      const url = `https://api.quran.com/api/v4/quran/verses/uthmani_tajweed?page_number=${p}`;
      const res = typeof fetchWithTimeout === "function" ? await fetchWithTimeout(url, 9000) : await fetch(url);
      if (!res.ok) throw new Error("HTTP " + res.status);
      const json = await res.json();
      const verses = (json.verses || []).map((v) => ({
        key: v.verse_key,
        html: String(v.text_uthmani_tajweed || "").trim()
      }));
      if (verses.length) {
        memPageCache.set(p, verses);
        try { sessionStorage.setItem(TAJWEED_CACHE_PREFIX + p, JSON.stringify(verses)); } catch {}
        return verses;
      }
    } catch {
      console.warn("Tajweed offline fallback for page", p);
    }

    const fallback = [];
    const seen = new Set();
    const pageEl = document.getElementById(`mpage_${p}`);
    if (pageEl) {
      pageEl.querySelectorAll(".qcf-word[data-vkey]").forEach((el) => {
        const k = el.dataset.vkey;
        if (!k || seen.has(k)) return;
        seen.add(k);
        const vObj = typeof versesByKey !== "undefined" ? versesByKey.get(k) : null;
        if (vObj?.text) fallback.push({ key: k, html: fallbackOfflineTajweedHtml(vObj.text) });
      });
    }
    return fallback;
  }

  function syncDarkPaperFlag() {
    const cur = localStorage.getItem("tilawat_mushaf_theme") || "cream";
    const isDark = ["night", "midnight", "amoled"].includes(cur);
    document.getElementById("mushafApp")?.setAttribute("data-dark-paper", isDark ? "1" : "0");
  }

  // ================= 4. حقن طبقة التجويد داخل إطار الصفحة بأمان تام =================
  async function renderTajweedIntoPageEl(pageEl) {
    if (!pageEl || !tajweedActive) return;
    const p = Number(pageEl.dataset.page || 0);
    if (!p) return;
    const frame = pageEl.querySelector(".mushaf-page-frame");
    const origBox = pageEl.querySelector(".page-lines-box");
    if (!frame || !origBox) return;

    let tjBox = frame.querySelector(".tajweed-page-box");
    if (!tjBox) {
      tjBox = document.createElement("div");
      tjBox.className = "tajweed-page-box";
      tjBox.innerHTML = `<div style="text-align:center; padding:32px; color:var(--mushaf-accent); font-size:15px;">جاري تلوين أحكام التجويد للصفحة ${p}...</div>`;
      origBox.insertAdjacentElement("afterend", tjBox);
    }
    if (tjBox.dataset.renderedPage === String(p)) return;

    const verses = await fetchTajweedPageVerses(p);
    if (!verses.length) {
      tjBox.innerHTML = `<div style="text-align:center; padding:28px; color:var(--mushaf-accent); font-size:15px;">تعذر تحميل تلوين التجويد لهذه الصفحة.</div>`;
      return;
    }

    const renderedSurahs = new Set();
    let html = "";
    verses.forEach((v) => {
      const [sNum, aNum] = String(v.key || "1:1").split(":").map(Number);
      if (aNum === 1 && !renderedSurahs.has(sNum)) {
        renderedSurahs.add(sNum);
        const sObj = typeof SURAHS !== "undefined" ? SURAHS.find((x) => x.n === sNum) : null;
        if (typeof buildOrnamentalBannerSvg === "function") {
          html += `<div class="surah-banner-wrap">${buildOrnamentalBannerSvg()}<span class="surah-banner-title">سُورَةُ ${sObj ? sObj.name : ""}</span></div>`;
        } else {
          html += `<div style="text-align:center; font-weight:700; color:var(--mushaf-accent); margin:8px 0;">سُورَةُ ${sObj ? sObj.name : ""}</div>`;
        }
        if (sNum !== 1 && sNum !== 9) {
          html += `<div class="bismillah-line">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>`;
        }
      }
      const cleanHtml = v.html.replace(/<span class=end>[^<]*<\/span>/gi, "").trim();
      html += `<span class="tj-verse-span" data-tj-vkey="${v.key}">${cleanHtml}<span class="tj-ayah-num">${toArNum(aNum)}</span></span> `;
    });

    tjBox.innerHTML = html;
    tjBox.dataset.renderedPage = String(p);

    // دعم الضغط المطوّل لفتح خيارات الآية واستوديو الريلز من داخل وضع التجويد أيضاً
    tjBox.querySelectorAll("[data-tj-vkey]").forEach((el) => {
      let tPress = null;
      el.addEventListener("pointerdown", () => {
        tPress = setTimeout(() => {
          if (typeof openAyahActionSheet === "function") openAyahActionSheet(el.dataset.tjVkey);
        }, 460);
      });
      el.addEventListener("pointerup", () => clearTimeout(tPress));
      el.addEventListener("pointermove", () => clearTimeout(tPress));
      el.addEventListener("dblclick", (e) => {
        e.stopPropagation();
        if (typeof openAyahActionSheet === "function") openAyahActionSheet(el.dataset.tjVkey);
      });
      el.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        if (typeof openAyahActionSheet === "function") openAyahActionSheet(el.dataset.tjVkey);
      });
    });
  }

  function renderAllVisibleTajweedPages() {
    if (!tajweedActive) return;
    syncDarkPaperFlag();
    document.querySelectorAll(".mushaf-page[data-page]").forEach((el) => renderTajweedIntoPageEl(el));
  }

  // ================= 5. التشغيل وحقن الزر ومراقبة الصفحات =================
  function setTajweedMode(active, silent = false) {
    tajweedActive = Boolean(active);
    localStorage.setItem(TAJWEED_MODE_KEY, tajweedActive ? "1" : "0");
    const app = document.getElementById("mushafApp");
    app?.classList.toggle("tajweed-active", tajweedActive);
    document.getElementById("tajweedModeBtn")?.classList.toggle("tj-on", tajweedActive);
    document.getElementById("tjLegendBar")?.classList.toggle("hidden", !tajweedActive);
    syncDarkPaperFlag();

    if (tajweedActive) {
      if (typeof hifzActive !== "undefined" && hifzActive && typeof setHifzModeActive === "function") {
        setHifzModeActive(false);
      }
      renderAllVisibleTajweedPages();
      if (!silent && typeof showToast === "function") showToast("🎨 تم تفعيل مصحف التجويد الملون (اضغط مجدداً للعودة للمصحف الأصلي)");
    } else {
      if (typeof fitAllLoadedPages === "function") requestAnimationFrame(fitAllLoadedPages);
      if (!silent && typeof showToast === "function") showToast("تمت العودة لمصحف المدينة الأصلي ✓");
    }
  }

  function initTajweedModule() {
    injectTajweedStyles();

    const strip = document.querySelector(".header-tools-strip");
    if (strip && !document.getElementById("tajweedModeBtn")) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "header-chip-btn";
      btn.id = "tajweedModeBtn";
      btn.title = "مصحف التجويد الملون";
      btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.9 0 1.6-.7 1.6-1.6 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.9.7-1.6 1.6-1.6H16c3.3 0 6-2.7 6-6 0-5-4.5-8.6-10-8.6z"/></svg><span>تجويد</span>`;
      strip.appendChild(btn);
      btn.addEventListener("click", () => setTajweedMode(!tajweedActive));
    }

    if (!document.getElementById("tjLegendBar")) {
      const bar = document.createElement("div");
      bar.id = "tjLegendBar";
      bar.className = "tj-legend-bar hidden";
      bar.innerHTML = `
        <span class="tj-dot"><i style="background:#ef4444;"></i>مدود</span>
        <span class="tj-dot"><i style="background:#22c55e;"></i>غنة وإخفاء</span>
        <span class="tj-dot"><i style="background:#3b82f6;"></i>قلقلة</span>
        <span class="tj-dot"><i style="background:#94a3b8;"></i>إدغام بلا غنة / صامت</span>
      `;
      document.getElementById("mushafApp")?.appendChild(bar);
    }

    const slider = document.getElementById("mushafSlider");
    if (slider) {
      const obs = new MutationObserver((mutations) => {
        if (!tajweedActive) return;
        mutations.forEach((m) => {
          m.addedNodes.forEach((node) => {
            if (node.nodeType === 1 && node.classList?.contains("mushaf-page")) {
              renderTajweedIntoPageEl(node);
            }
          });
        });
      });
      obs.observe(slider, { childList: true });
    }

    document.getElementById("quickNightBtn")?.addEventListener("click", () => setTimeout(syncDarkPaperFlag, 50));
    document.getElementById("mushafThemesList")?.addEventListener("click", () => setTimeout(syncDarkPaperFlag, 50));

    if (tajweedActive) setTimeout(() => setTajweedMode(true, true), 400);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initTajweedModule);
  } else {
    initTajweedModule();
  }

  window.setTajweedMode = setTajweedMode;
})();