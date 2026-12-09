// mushaf-tajweed.js — مصحف التجويد الملون الأصلي (QCF V4 COLRv1) على نفس صفحات المصحف بدون استنساخ
(function () {
  "use strict";

  const TAJWEED_MODE_KEY = "tilawat_tajweed_mode_v1";
  let tajweedActive = localStorage.getItem(TAJWEED_MODE_KEY) === "1";
  const loadedV4Fonts = new Set();
  const loadingV4Promises = new Map();

  // ================= 1. دليل أحكام وألوان مصحف التجويد =================
  const TAJWEED_RULES_GUIDE = [
    {
      colorLight: "#b91c1c",
      colorDark: "#fb7185",
      title: "مد لازم (6 حركات)",
      desc: "يُمد ست حركات لزوماً لوجود سكون أصلي أو شدة بعد حرف المد.",
      example: "الضَّالِّينَ • الْحَاقَّةُ • آلْآنَ"
    },
    {
      colorLight: "#dc2626",
      colorDark: "#f87171",
      title: "مد واجب متصل (4–5 حركات)",
      desc: "أن يأتي حرف المد وبعده همزة في نفس الكلمة.",
      example: "جَاءَ • السَّمَاءِ • سُوءَ"
    },
    {
      colorLight: "#ea580c",
      colorDark: "#fb923c",
      title: "مد جائز منفصل / عارض (2–4–6 حركات)",
      desc: "المد المنفصل بين كلمتين أو العارض للسكون أو مد اللين.",
      example: "بِمَا أُنزِلَ • يَعْلَمُونَ • قُرَيْشٍ"
    },
    {
      colorLight: "#15803d",
      colorDark: "#4ade80",
      title: "الغنة والإخفاء والإقلاب والإدغام بغنة",
      desc: "صوت أغن يخرج من الخيشوم بمقدار حركتين (النون والميم المشددتان، الإخفاء، الإقلاب، الإدغام بغنة).",
      example: "إِنَّ • مِن بَعْدِ • مَن يَقُولُ • أَنذَرْتَهُمْ"
    },
    {
      colorLight: "#1d4ed8",
      colorDark: "#60a5fa",
      title: "القلقلة (قطب جد)",
      desc: "اهتزاز الحرف الساكن من حروف (ق ط ب ج د) عند النطق به حتى يُسمع له نبرة قوية.",
      example: "يَخْلُقُ • الْفَلَقِ • لَمْ يَلِدْ • أَحَدٌ"
    },
    {
      colorLight: "#94a3b8",
      colorDark: "#94a3b8",
      title: "حروف لا تُلفظ / إدغام بلا غنة",
      desc: "اللام الشمسية، همزة الوصل في درج الكلام، الألف الفارقة، والإدغام الكامل بغير غنة (في اللام والراء).",
      example: "الشَّمْسُ • مِن رَّبِّهِمْ • آمَنُوا"
    }
  ];

  // ================= 2. حقن الـ CSS النظيف (بدون تغطية شريط القارئ) =================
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

      /* تفعيل ألوان التجويد بوضوح تام في الوضع الفاتح والداكن (v80) */
      .mushaf-app.tajweed-active .page-lines-box {
        font-palette: light;
      }
      /* في الوضع الداكن: تحويل الحروف الأساسية السوداء في خط QCF V4 إلى أبيض ناصع مع الحفاظ على كل ألوان التجويد زاهية */
      .mushaf-app.tajweed-active[data-dark-paper="1"] .page-lines-box:not(.riwayah-lines-box) .qcf-word,
      .mushaf-app.tajweed-active[data-dark-paper="1"] .bismillah-line.qcf-bismillah {
        filter: invert(0.95) hue-rotate(180deg) brightness(1.08) saturate(1.22);
        will-change: filter;
      }
      .mushaf-app.tajweed-active[data-dark-paper="1"] .page-lines-box:not(.riwayah-lines-box) .qcf-word.ayah-playing,
      .mushaf-app.tajweed-active[data-dark-paper="1"] .page-lines-box:not(.riwayah-lines-box) .qcf-word.ayah-selected {
        background: transparent !important;
        box-shadow: inset 0 -2.5px 0 #1f418b;
      }

      /* شريط مفتاح ألوان التجويد مدمج أسفل شريط الصوت مباشرة بدون أي قص على الموبايل */
      .tj-legend-bar {
        max-width: 820px;
        margin: 0 auto;
        padding: 5px 10px 7px;
        border-top: 1px solid rgba(255, 255, 255, 0.08);
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: center;
        gap: 6px 9px;
        font-size: 10.5px;
        font-weight: 700;
        color: var(--ui-text, #f7f3e8);
      }

      .tj-dot {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        white-space: nowrap;
        flex-shrink: 0;
      }
      .tj-dot i {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        display: inline-block;
      }
      .tj-guide-open-btn {
        border: none;
        border-radius: 999px;
        padding: 3px 10px;
        background: linear-gradient(135deg, #eccd82, #c19442);
        color: #081913;
        font-family: inherit;
        font-size: 10.5px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        flex-shrink: 0;
      }
      .tj-guide-card {
        display: flex;
        align-items: flex-start;
        gap: 11px;
        padding: 11px 12px;
        border-radius: 14px;
        background: rgba(255, 255, 255, 0.045);
        border: 1px solid rgba(255, 255, 255, 0.09);
      }
      .tj-guide-swatch {
        width: 18px;
        height: 18px;
        border-radius: 50%;
        flex-shrink: 0;
        margin-top: 3px;
        box-shadow: 0 0 10px currentColor;
      }
    `;
    document.head.appendChild(style);
  }

  // ================= 3. تحميل خط التجويد الملون الرسمي QCF V4 (نفس رموز code_v2 بالملّي) =================
  async function loadQcfV4TajweedFont(pageNum) {
    const p = Math.max(1, Math.min(604, Number(pageNum) || 1));
    if (loadedV4Fonts.has(p)) return true;
    if (loadingV4Promises.has(p)) return loadingV4Promises.get(p);

    const fontName = `QCF_V4_P${p}`;
    const fontUrl = `https://verses.quran.foundation/fonts/quran/hafs/v4/colrv1/woff2/p${p}.woff2`;

    const promise = (async () => {
      try {
        let fontRes = null;
        if (window.isSecureContext && "caches" in window) {
          try {
            const cache = await caches.open("tilawat-mushaf-fonts-v1");
            fontRes = await cache.match(fontUrl);
            if (!fontRes) {
              const fetched = typeof fetchWithTimeout === "function"
                ? await fetchWithTimeout(fontUrl, 9000)
                : await fetch(fontUrl);
              if (fetched.ok) {
                cache.put(fontUrl, fetched.clone());
                fontRes = fetched;
              }
            }
          } catch {
            fontRes = null;
          }
        }

        const face = fontRes
          ? new FontFace(fontName, await fontRes.arrayBuffer())
          : new FontFace(fontName, `url(${fontUrl})`);

        await Promise.race([
          face.load(),
          new Promise((_, rej) => setTimeout(() => rej(new Error("v4 font timeout")), 9000))
        ]);
        document.fonts.add(face);
        loadedV4Fonts.add(p);
        return true;
      } catch {
        return false;
      } finally {
        loadingV4Promises.delete(p);
      }
    })();

    loadingV4Promises.set(p, promise);
    return promise;
  }

  function syncDarkPaperFlag() {
    const cur = localStorage.getItem("tilawat_mushaf_theme") || "cream";
    const isDark = ["night", "midnight", "amoled"].includes(cur);
    document.getElementById("mushafApp")?.setAttribute("data-dark-paper", isDark ? "1" : "0");
  }

  // ================= 4. تطبيق أو إزالة التجويد على نفس عناصر الصفحة الأصلية =================
  async function applyTajweedToPageEl(pageEl) {
    if (!pageEl) return;
    const p = Number(pageEl.dataset.page || 0);
    if (!p) return;
    const box = pageEl.querySelector(".page-lines-box");
    if (!box || box.classList.contains("fallback-text-mode")) return;

    if (!tajweedActive) {
      box.style.fontFamily = `'QCF_V2_P${p}', 'Amiri Quran', serif`;
      pageEl.querySelectorAll(".bismillah-line.qcf-bismillah").forEach((b) => {
        b.style.fontFamily = `'QCF_V2_P1', 'Amiri Quran', serif`;
      });
      if (typeof fitPageLines === "function") requestAnimationFrame(() => fitPageLines(pageEl));
      return;
    }

    const [ok] = await Promise.all([
      loadQcfV4TajweedFont(p),
      loadQcfV4TajweedFont(1)
    ]);

    if (!tajweedActive) return;
    if (ok) {
      box.style.fontFamily = `'QCF_V4_P${p}', 'QCF_V2_P${p}', 'Amiri Quran', serif`;
      if (loadedV4Fonts.has(1)) {
        pageEl.querySelectorAll(".bismillah-line.qcf-bismillah").forEach((b) => {
          b.style.fontFamily = `'QCF_V4_P1', 'QCF_V2_P1', 'Amiri Quran', serif`;
        });
      }
      if (typeof fitPageLines === "function") requestAnimationFrame(() => fitPageLines(pageEl));
    }
  }

  function syncAllLoadedTajweedPages() {
    syncDarkPaperFlag();
    document.querySelectorAll(".mushaf-page[data-page]").forEach((el) => applyTajweedToPageEl(el));
  }

  // ================= 5. نافذة دليل ألوان التجويد =================
  function openTajweedGuideModal() {
    let modal = document.getElementById("tajweedGuideModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "tajweedGuideModal";
      modal.className = "modal-backdrop hidden";
      modal.innerHTML = `
        <div class="sheet-card" style="max-height:86vh;">
          <div class="sheet-handle"></div>
          <div class="sheet-head">
            <div class="sheet-head-title">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 8v4m0 4h.01"/></svg>
              <div>
                <h3>دليل ألوان مصحف التجويد</h3>
                <div style="font-size:11px; color:var(--ui-muted);">نفس مصحف المدينة الـ 15 سطراً بألوان التجويد المعتمدة</div>
              </div>
            </div>
            <button class="ctrl-round-btn" id="closeTjGuideModalBtn">✕</button>
          </div>
          <div class="sheet-scroll" id="tjGuideListBody" style="flex:1;"></div>
        </div>`;
      document.body.appendChild(modal);
      document.getElementById("closeTjGuideModalBtn")?.addEventListener("click", () => modal.classList.add("hidden"));
      modal.addEventListener("click", (e) => { if (e.target === modal) modal.classList.add("hidden"); });
    }

    const isDark = document.getElementById("mushafApp")?.getAttribute("data-dark-paper") === "1";
    const body = document.getElementById("tjGuideListBody");
    if (body) {
      body.innerHTML = TAJWEED_RULES_GUIDE.map((r) => {
        const col = isDark ? r.colorDark : r.colorLight;
        return `
          <div class="tj-guide-card">
            <span class="tj-guide-swatch" style="background:${col}; color:${col};"></span>
            <div style="flex:1; min-width:0;">
              <div style="font-size:13.5px; font-weight:700; color:${col};">${r.title}</div>
              <div style="font-size:12px; color:var(--ui-text); line-height:1.65; margin-top:2px;">${r.desc}</div>
              <div style="font-family:'Amiri Quran','Amiri',serif; font-size:16px; color:var(--gold); margin-top:4px;">مثال: ${r.example}</div>
            </div>
          </div>`;
      }).join("");
    }
    modal.classList.remove("hidden");
  }

  // ================= 6. تفعيل وإيقاف وضع التجويد وحقن الزر =================
  function setTajweedMode(active, silent = false) {
    tajweedActive = Boolean(active);
    localStorage.setItem(TAJWEED_MODE_KEY, tajweedActive ? "1" : "0");
    const app = document.getElementById("mushafApp");
    app?.classList.toggle("tajweed-active", tajweedActive);
    document.getElementById("tajweedModeBtn")?.classList.toggle("tj-on", tajweedActive);
    document.getElementById("tjLegendBar")?.classList.toggle("hidden", !tajweedActive);
    syncAllLoadedTajweedPages();

    if (!silent && typeof showToast === "function") {
      showToast(tajweedActive
        ? "🎨 تم تلوين أحكام التجويد على نفس المصحف ✓"
        : "تم إيقاف ألوان التجويد والعودة للون العادي ✓");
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
      btn.title = "تلوين أحكام التجويد على نفس المصحف";
      btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.9 0 1.6-.7 1.6-1.6 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.9.7-1.6 1.6-1.6H16c3.3 0 6-2.7 6-6 0-5-4.5-8.6-10-8.6z"/></svg><span>تجويد</span>`;
      strip.appendChild(btn);
      btn.addEventListener("click", () => setTajweedMode(!tajweedActive));
    }

    // وضع شريط دليل الألوان داخل الشريط العلوي أسفل شريط القارئ مباشرة حتى لا يغطيه أبداً
    const topControls = document.getElementById("mushafTopControls");
    if (topControls && !document.getElementById("tjLegendBar")) {
      const bar = document.createElement("div");
      bar.id = "tjLegendBar";
      bar.className = "tj-legend-bar hidden";
      bar.innerHTML = `
        <span class="tj-dot"><i style="background:#ef4444;"></i>مد لازم/واجب</span>
        <span class="tj-dot"><i style="background:#fb923c;"></i>مد جائز</span>
        <span class="tj-dot"><i style="background:#22c55e;"></i>غنة وإخفاء</span>
        <span class="tj-dot"><i style="background:#3b82f6;"></i>قلقلة</span>
        <span class="tj-dot"><i style="background:#94a3b8;"></i>لا يُلفظ</span>
        <button type="button" class="tj-guide-open-btn" id="btnOpenTjGuide">📘 الدليل</button>
      `;
      topControls.appendChild(bar);
      document.getElementById("btnOpenTjGuide")?.addEventListener("click", openTajweedGuideModal);
    }

    const slider = document.getElementById("mushafSlider");
    if (slider) {
      const obs = new MutationObserver((mutations) => {
        if (!tajweedActive) return;
        mutations.forEach((m) => {
          m.addedNodes.forEach((node) => {
            if (node.nodeType === 1 && node.classList?.contains("mushaf-page")) {
              applyTajweedToPageEl(node);
            }
          });
        });
      });
      obs.observe(slider, { childList: true });
    }

    document.getElementById("quickNightBtn")?.addEventListener("click", () => setTimeout(syncDarkPaperFlag, 40));
    document.getElementById("mushafThemesList")?.addEventListener("click", () => setTimeout(syncDarkPaperFlag, 40));
    const tjThemeObserver = new MutationObserver(() => syncDarkPaperFlag());
    tjThemeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["style", "data-theme"] });
    syncDarkPaperFlag();

    if (tajweedActive) {
      setTimeout(() => setTajweedMode(true, true), 350);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initTajweedModule);
  } else {
    initTajweedModule();
  }

  window.setTajweedMode = setTajweedMode;
  window.openTajweedGuideModal = openTajweedGuideModal;
})();
