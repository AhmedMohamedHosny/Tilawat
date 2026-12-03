// mushaf-tajweed.js — مصحف التجويد الملون بالمحافظة الكاملة على الـ 15 سطراً + دليل الألوان التفاعلي
(function () {
  "use strict";

  const TAJWEED_MODE_KEY = "tilawat_tajweed_mode_v1";
  const TAJWEED_CACHE_PREFIX = "tilawat_tj_page_v2_";
  let tajweedActive = localStorage.getItem(TAJWEED_MODE_KEY) === "1";
  const memPageCache = new Map();

  // ================= 1. دليل أحكام وألوان التجويد المعتمدة =================
  const TAJWEED_RULES_GUIDE = [
    {
      cls: "madda_necessary",
      colorLight: "#b91c1c",
      colorDark: "#fb7185",
      title: "مد لازم (6 حركات)",
      short: "مد لازم",
      desc: "يُمد ست حركات لزوماً لوجود سكون أصلي أو شدة بعد حرف المد.",
      example: "الضَّالِّينَ • الْحَاقَّةُ • آلْآنَ"
    },
    {
      cls: "madda_obligatory",
      colorLight: "#dc2626",
      colorDark: "#f87171",
      title: "مد واجب متصل (4–5 حركات)",
      short: "مد واجب",
      desc: "أن يأتي حرف المد وبعده همزة في نفس الكلمة.",
      example: "جَاءَ • السَّمَاءِ • سُوءَ"
    },
    {
      cls: "madda_permissible",
      colorLight: "#ea580c",
      colorDark: "#fb923c",
      title: "مد جائز منفصل / عارض (2–4–6 حركات)",
      short: "مد جائز",
      desc: "المد المنفصل بين كلمتين أو العارض للسكون أو مد اللين.",
      example: "بِمَا أُنزِلَ • يَعْلَمُونَ • قُرَيْشٍ"
    },
    {
      cls: "ghunnah",
      colorLight: "#15803d",
      colorDark: "#4ade80",
      title: "الغنة والإخفاء والإقلاب والإدغام بغنة",
      short: "غنة وإخفاء",
      desc: "صوت أغن يخرج من الخيشوم بمقدار حركتين (النون والميم المشددتان، الإخفاء، الإقلاب، الإدغام بغنة).",
      example: "إِنَّ • مِن بَعْدِ • مَن يَقُولُ • أَنذَرْتَهُمْ"
    },
    {
      cls: "qalaqah",
      colorLight: "#1d4ed8",
      colorDark: "#60a5fa",
      title: "القلقلة (قطب جد)",
      short: "قلقلة",
      desc: "اهتزاز الحرف الساكن من حروف (ق ط ب ج د) عند النطق به حتى يُسمع له نبرة قوية.",
      example: "يَخْلُقُ • الْفَلَقِ • لَمْ يَلِدْ • أَحَدٌ"
    },
    {
      cls: "silent",
      colorLight: "#94a3b8",
      colorDark: "#64748b",
      title: "حروف لا تُلفظ / إدغام بلا غنة",
      short: "لا يُلفظ / بلا غنة",
      desc: "اللام الشمسية، همزة الوصل في درج الكلام، الألف الفارقة، والإدغام الكامل بغير غنة (في اللام والراء).",
      example: "الشَّمْسُ • مِن رَّبِّهِمْ • آمَنُوا"
    }
  ];

  const CLASS_TO_RULE_LABEL = {
    madda_necessary: "🔴 مد لازم (6 حركات)",
    madda_obligatory: "🔴 مد واجب متصل (4-5 حركات)",
    madda_permissible: "🟠 مد جائز منفصل / عارض (2-4-6)",
    madda_normal: "🟠 مد طبيعي / صلة صغرى (حركتان)",
    ghunnah: "🟢 غنة (حركتان من الخيشوم)",
    ikhafa: "🟢 إخفاء حقيقي (مع غنة حركتين)",
    ikhafa_shafawi: "🟢 إخفاء شفوي (الميم الساكنة عند الباء)",
    idgham_ghunnah: "🟢 إدغام بغنة (حركتان)",
    idgham_shafawi: "🟢 إدغام مثلين صغير (بغنة)",
    iqlab: "🟢 إقلاب (قلب النون ميماً بغنة)",
    qalaqah: "🔵 قلقلة (قطب جد)",
    idgham_wo_ghunnah: "⚪ إدغام كامل بغير غنة (ل، ر)",
    idgham_mutajanisayn: "⚪ إدغام متجانسين",
    idgham_mutaqaribayn: "⚪ إدغام متقاربين",
    slnt: "⚪ حرف مكتوب لا يُلفظ",
    ham_wasl: "⚪ همزة وصل تسقط في الوصل",
    laam_shamsiyah: "⚪ لام شمسية مدغمة لا تُلفظ"
  };

  // ================= 2. حقن الـ CSS مع المحافظة الكاملة على تخطيط الـ 15 سطراً =================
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

      /* إخفاء طبقة QCF وإظهار طبقة التجويد بنفس بنية الـ 15 سطراً بالظبط */
      .mushaf-app.tajweed-active .page-lines-box:not(.tajweed-lines-box) {
        display: none !important;
      }
      .tajweed-lines-box {
        display: none !important;
      }
      .mushaf-app.tajweed-active .tajweed-lines-box {
        display: flex !important;
        flex-direction: column;
        justify-content: space-between;
        flex: 1;
        width: 100%;
        overflow: hidden;
        padding: 2px 2px 4px;
        font-family: "Amiri Quran", "Amiri", serif;
      }
      .mushaf-app.tajweed-active .tajweed-lines-box.special-center {
        justify-content: center;
        gap: 10px;
      }

      .tajweed-lines-box .qcf-word {
        font-family: "Amiri Quran", "Amiri", serif;
        line-height: 1.45;
      }
      .tajweed-lines-box .qcf-word.tj-end-qcf {
        font-size: 0.94em;
        color: var(--mushaf-accent);
      }
      .tajweed-lines-box tajweed {
        display: inline;
        cursor: pointer;
      }

      /* ===== ألوان مصحف التجويد (الورقي النهاري) ===== */
      .tajweed-lines-box tajweed.madda_necessary,
      .tajweed-lines-box .tj-madd-lazim { color: #b91c1c; font-weight: 700; }

      .tajweed-lines-box tajweed.madda_obligatory,
      .tajweed-lines-box .tj-madd-wajib { color: #dc2626; }

      .tajweed-lines-box tajweed.madda_permissible,
      .tajweed-lines-box .tj-madd-jaiz { color: #ea580c; }
      .tajweed-lines-box tajweed.madda_normal { color: #d97706; }

      .tajweed-lines-box tajweed.ghunnah,
      .tajweed-lines-box tajweed.ikhafa,
      .tajweed-lines-box tajweed.ikhafa_shafawi,
      .tajweed-lines-box tajweed.idgham_ghunnah,
      .tajweed-lines-box tajweed.idgham_shafawi,
      .tajweed-lines-box tajweed.iqlab,
      .tajweed-lines-box .tj-ghunnah { color: #15803d; font-weight: 600; }

      .tajweed-lines-box tajweed.qalaqah,
      .tajweed-lines-box .tj-qalqalah { color: #1d4ed8; font-weight: 700; }

      .tajweed-lines-box tajweed.idgham_wo_ghunnah,
      .tajweed-lines-box tajweed.idgham_mutajanisayn,
      .tajweed-lines-box tajweed.idgham_mutaqaribayn,
      .tajweed-lines-box tajweed.slnt,
      .tajweed-lines-box tajweed.ham_wasl,
      .tajweed-lines-box tajweed.laam_shamsiyah,
      .tajweed-lines-box .tj-silent { color: #94a3b8; }

      /* ===== ألوان مصحف التجويد في الوضع الليلي (تباين عالٍ ومريح للعين) ===== */
      [data-dark-paper="1"] .tajweed-lines-box tajweed.madda_necessary,
      [data-dark-paper="1"] .tajweed-lines-box .tj-madd-lazim { color: #fb7185; }
      [data-dark-paper="1"] .tajweed-lines-box tajweed.madda_obligatory,
      [data-dark-paper="1"] .tajweed-lines-box .tj-madd-wajib { color: #f87171; }
      [data-dark-paper="1"] .tajweed-lines-box tajweed.madda_permissible,
      [data-dark-paper="1"] .tajweed-lines-box .tj-madd-jaiz { color: #fb923c; }
      [data-dark-paper="1"] .tajweed-lines-box tajweed.madda_normal { color: #fbbf24; }
      [data-dark-paper="1"] .tajweed-lines-box tajweed.ghunnah,
      [data-dark-paper="1"] .tajweed-lines-box tajweed.ikhafa,
      [data-dark-paper="1"] .tajweed-lines-box tajweed.ikhafa_shafawi,
      [data-dark-paper="1"] .tajweed-lines-box tajweed.idgham_ghunnah,
      [data-dark-paper="1"] .tajweed-lines-box tajweed.idgham_shafawi,
      [data-dark-paper="1"] .tajweed-lines-box tajweed.iqlab,
      [data-dark-paper="1"] .tajweed-lines-box .tj-ghunnah { color: #4ade80; }
      [data-dark-paper="1"] .tajweed-lines-box tajweed.qalaqah,
      [data-dark-paper="1"] .tajweed-lines-box .tj-qalqalah { color: #60a5fa; }
      [data-dark-paper="1"] .tajweed-lines-box tajweed.idgham_wo_ghunnah,
      [data-dark-paper="1"] .tajweed-lines-box tajweed.idgham_mutajanisayn,
      [data-dark-paper="1"] .tajweed-lines-box tajweed.idgham_mutaqaribayn,
      [data-dark-paper="1"] .tajweed-lines-box tajweed.slnt,
      [data-dark-paper="1"] .tajweed-lines-box tajweed.ham_wasl,
      [data-dark-paper="1"] .tajweed-lines-box tajweed.laam_shamsiyah,
      [data-dark-paper="1"] .tajweed-lines-box .tj-silent { color: #64748b; }

      /* شريط مفتاح ألوان التجويد العائم + زر الدليل الكامل */
      .tj-legend-bar {
        position: fixed;
        top: calc(114px + env(safe-area-inset-top, 0px));
        left: 50%;
        transform: translateX(-50%);
        z-index: 62;
        display: flex;
        align-items: center;
        gap: 7px;
        flex-wrap: nowrap;
        overflow-x: auto;
        scrollbar-width: none;
        max-width: min(600px, calc(100% - 16px));
        padding: 5px 10px;
        border-radius: 999px;
        background: rgba(7, 21, 16, 0.94);
        border: 1px solid rgba(224, 190, 116, 0.45);
        backdrop-filter: blur(12px);
        font-size: 10.5px;
        font-weight: 700;
        color: #f7f3e8;
        box-shadow: 0 8px 22px rgba(0, 0, 0, 0.45);
        transition: opacity 0.25s ease, transform 0.25s ease;
      }
      .tj-legend-bar::-webkit-scrollbar { display: none; }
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
        flex-shrink: 0;
      }
      .tj-dot i {
        width: 9px;
        height: 9px;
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

  // ================= 3. تقسيم HTML التجويد إلى كلمات فردية مع الحفاظ على وسوم التلوين =================
  function splitTajweedHtmlToWordTokens(rawHtml) {
    // إزالة رقم الآية المدمج في نهاية النص
    const cleaned = String(rawHtml || "").replace(/<span[^>]*class=["']?end["']?[^>]*>[\s\S]*?<\/span>/gi, "").trim();
    const tokens = [];
    let cur = "";
    const openStack = []; // أسماء كلاسات <tajweed> المفتوحة حالياً

    const re = /(<tajweed\b[^>]*>|<\/tajweed>|<[^>]+>|\s+|[^<\s]+)/gi;
    let m;
    while ((m = re.exec(cleaned)) !== null) {
      const part = m[0];
      if (/^<tajweed\b/i.test(part)) {
        const clsM = part.match(/class=["']?([a-z0-9_-]+)["']?/i);
        const cls = clsM ? clsM[1] : "";
        openStack.push(cls);
        cur += `<tajweed class="${cls}">`;
      } else if (/^<\/tajweed>/i.test(part)) {
        if (openStack.length) openStack.pop();
        cur += "</tajweed>";
      } else if (/^</.test(part)) {
        // تجاهل أي وسم آخر غير tajweed
      } else if (/^\s+$/.test(part)) {
        if (cur.trim()) {
          // إغلاق أي وسم مفتوح مؤقتاً في نهاية الكلمة وإعادة فتحه في الكلمة التالية
          for (let k = openStack.length - 1; k >= 0; k--) cur += "</tajweed>";
          tokens.push(cur);
          cur = "";
          for (let k = 0; k < openStack.length; k++) cur += `<tajweed class="${openStack[k]}">`;
        }
      } else {
        cur += part;
      }
    }
    if (cur.trim()) {
      for (let k = openStack.length - 1; k >= 0; k--) cur += "</tajweed>";
      tokens.push(cur);
    }
    return tokens;
  }

  function stripTagsAndDiacritics(s) {
    return String(s || "")
      .replace(/<[^>]+>/g, "")
      .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u06DF-\u06E8\u06EA-\u06EC]/g, "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .trim();
  }

  function fallbackOfflineTajweedWord(text) {
    let s = String(text || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
    s = s.replace(/([نم]\u0651[\u064B-\u0650\u0670]?)/g, '<tajweed class="ghunnah">$1</tajweed>');
    s = s.replace(/([\u0621-\u064A]\u0653)/g, '<tajweed class="madda_obligatory">$1</tajweed>');
    s = s.replace(/([قطبجد][\u0652\u06E1])/g, '<tajweed class="qalaqah">$1</tajweed>');
    return s;
  }

  // ================= 4. جلب بيانات التجويد الرسمية للصفحة =================
  async function fetchTajweedPageMap(pageNum) {
    const p = Math.max(1, Math.min(604, Number(pageNum) || 1));
    if (memPageCache.has(p)) return memPageCache.get(p);

    try {
      const saved = sessionStorage.getItem(TAJWEED_CACHE_PREFIX + p);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === "object" && Object.keys(parsed).length) {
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
      const map = {};
      (json.verses || []).forEach((v) => {
        if (v.verse_key && v.text_uthmani_tajweed) {
          map[v.verse_key] = splitTajweedHtmlToWordTokens(v.text_uthmani_tajweed);
        }
      });
      if (Object.keys(map).length) {
        memPageCache.set(p, map);
        try { sessionStorage.setItem(TAJWEED_CACHE_PREFIX + p, JSON.stringify(map)); } catch {}
        return map;
      }
    } catch {
      console.warn("Tajweed API offline fallback for page", p);
    }

    return {};
  }

  function syncDarkPaperFlag() {
    const cur = localStorage.getItem("tilawat_mushaf_theme") || "cream";
    const isDark = ["night", "midnight", "amoled"].includes(cur);
    document.getElementById("mushafApp")?.setAttribute("data-dark-paper", isDark ? "1" : "0");
  }

  // موازنة أسطر طبقة التجويد بنفس محرك المصحف الأصلي حتى تبقى الـ 15 سطراً داخل الإطار 100%
  function fitTajweedBoxLines(tjBox) {
    if (!tjBox) return;
    tjBox.style.removeProperty("--page-font-size");
    const rows = Array.from(tjBox.querySelectorAll(".qcf-line-row"));
    if (!rows.length) return;
    rows.forEach((r) => r.style.removeProperty("font-size"));

    const availW = tjBox.clientWidth - 2;
    const availH = tjBox.clientHeight;
    if (availW <= 40 || availH <= 40) return;

    const scale = typeof mushafFontScale !== "undefined" ? (mushafFontScale || 1) : 1;
    let curPx = parseFloat(getComputedStyle(rows[0]).fontSize) || 21;

    let maxRatioW = 1;
    rows.forEach((row) => {
      if (row.scrollWidth > availW) {
        const r = row.scrollWidth / availW;
        if (r > maxRatioW) maxRatioW = r;
      }
    });
    if (maxRatioW > 1.005) {
      curPx = Math.max(11, (curPx / maxRatioW) * 0.985);
      tjBox.style.setProperty("--page-font-size", `${(curPx / scale).toFixed(2)}px`);
    }

    const slider = document.getElementById("mushafSlider");
    if (!slider?.classList.contains("vscroll-mode") && tjBox.scrollHeight > availH + 2) {
      const ratioH = tjBox.scrollHeight / availH;
      curPx = Math.max(10.5, (curPx / ratioH) * 0.98);
      tjBox.style.setProperty("--page-font-size", `${(curPx / scale).toFixed(2)}px`);
    }

    rows.forEach((row) => {
      if (row.scrollWidth > availW) {
        const rowPx = parseFloat(getComputedStyle(row).fontSize) || curPx;
        const fitted = Math.max(10, (rowPx * (availW / row.scrollWidth)) * 0.985);
        row.style.fontSize = `${fitted.toFixed(2)}px`;
      }
    });
  }

  // ================= 5. بناء طبقة التجويد بنفس الـ 15 سطراً الأصلية بالمللي =================
  async function renderTajweedIntoPageEl(pageEl) {
    if (!pageEl || !tajweedActive) return;
    const p = Number(pageEl.dataset.page || 0);
    if (!p) return;
    const frame = pageEl.querySelector(".mushaf-page-frame");
    const origBox = pageEl.querySelector(".page-lines-box:not(.tajweed-lines-box):not(.riwayah-lines-box)");
    if (!frame || !origBox) return;

    let tjBox = frame.querySelector(".tajweed-lines-box");
    if (tjBox && tjBox.dataset.renderedPage === String(p)) {
      requestAnimationFrame(() => fitTajweedBoxLines(tjBox));
      return;
    }

    const tjMap = await fetchTajweedPageMap(p);
    if (!tajweedActive) return;

    // استنساخ هيكل الـ 15 سطراً الأصلي بالكامل (البانرات + البسملة + الـ 15 صف)
    const cloned = origBox.cloneNode(true);
    cloned.classList.add("tajweed-lines-box");
    cloned.style.fontFamily = "'Amiri Quran', 'Amiri', serif";
    cloned.dataset.renderedPage = String(p);

    // تتبع مؤشر الكلمة لكل آية لربطها بدقة مع مصفوفة كلمات التجويد
    const verseWordCursors = new Map();

    cloned.querySelectorAll(".qcf-word").forEach((wordEl) => {
      const vk = wordEl.dataset.vkey;
      const rawText = (wordEl.dataset.wtext || "").trim();
      const isPause = wordEl.classList.contains("is-pause-mark");
      const isEnd = wordEl.dataset.wend === "1" && !isPause;

      if (isEnd) {
        // الإبقاء على رمز رقم الآية المزخرف بخط المصحف الأصلي QCF ليبقى متطابقاً 100%
        wordEl.classList.add("tj-end-qcf");
        wordEl.style.fontFamily = origBox.style.fontFamily;
        return;
      }

      if (isPause) {
        wordEl.textContent = rawText;
        wordEl.style.color = "var(--mushaf-accent)";
        return;
      }

      const tokens = tjMap[vk];
      if (Array.isArray(tokens) && tokens.length) {
        let cursor = verseWordCursors.get(vk) || 0;
        // لو الآية بدأت في الصفحة السابقة نحدد بدايتها من widx إن أمكن
        const wIdxNum = Number(wordEl.dataset.widx || 0);
        if (cursor === 0 && wIdxNum > 0 && wIdxNum < tokens.length) {
          cursor = wIdxNum;
        }
        const targetNorm = stripTagsAndDiacritics(rawText);
        let pickedIdx = -1;

        // بحث ذكي قريب من المؤشر لضمان مطابقة 100% حتى مع علامات الوقف
        for (let offset = 0; offset <= 3; offset++) {
          if (cursor + offset < tokens.length) {
            const candNorm = stripTagsAndDiacritics(tokens[cursor + offset]);
            if (candNorm && targetNorm && (candNorm === targetNorm || candNorm.includes(targetNorm) || targetNorm.includes(candNorm))) {
              pickedIdx = cursor + offset;
              break;
            }
          }
        }
        if (pickedIdx === -1 && cursor < tokens.length) {
          pickedIdx = cursor;
        }

        if (pickedIdx >= 0 && tokens[pickedIdx]) {
          wordEl.innerHTML = tokens[pickedIdx];
          verseWordCursors.set(vk, pickedIdx + 1);
          return;
        }
      }

      // احتياطي أوفلاين عند عدم توفر الإنترنت
      wordEl.innerHTML = fallbackOfflineTajweedWord(rawText);
    });

    // عند لمس أي حرف ملون يظهر اسم الحكم التجويدي فوراً
    cloned.addEventListener("click", (e) => {
      const tjTag = e.target.closest("tajweed");
      if (tjTag) {
        const cls = Array.from(tjTag.classList).find((c) => CLASS_TO_RULE_LABEL[c]);
        if (cls && typeof showToast === "function") {
          e.stopPropagation();
          showToast(CLASS_TO_RULE_LABEL[cls]);
        }
      }
    });

    if (tjBox) tjBox.replaceWith(cloned);
    else origBox.insertAdjacentElement("afterend", cloned);

    requestAnimationFrame(() => fitTajweedBoxLines(cloned));
  }

  function renderAllVisibleTajweedPages() {
    if (!tajweedActive) return;
    syncDarkPaperFlag();
    document.querySelectorAll(".mushaf-page[data-page]").forEach((el) => renderTajweedIntoPageEl(el));
  }

  // ================= 6. نافذة «دليل ألوان وأحكام التجويد» الكاملة =================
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
                <div style="font-size:11px; color:var(--ui-muted);">اضغط على أي حرف ملون في المصحف لمعرفة حكمه فوراً</div>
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

  // ================= 7. التشغيل وحقن الزر ومراقبة التقليب =================
  function setTajweedMode(active, silent = false) {
    tajweedActive = Boolean(active);
    localStorage.setItem(TAJWEED_MODE_KEY, tajweedActive ? "1" : "0");
    const app = document.getElementById("mushafApp");
    app?.classList.toggle("tajweed-active", tajweedActive);
    document.getElementById("tajweedModeBtn")?.classList.toggle("tj-on", tajweedActive);
    document.getElementById("tjLegendBar")?.classList.toggle("hidden", !tajweedActive);
    syncDarkPaperFlag();

    if (tajweedActive) {
      if (typeof window.activateRiwayahMushaf === "function" && localStorage.getItem("tilawat_active_riwayah_v1") !== "hafs") {
        window.activateRiwayahMushaf("hafs", true);
      }
      if (typeof hifzActive !== "undefined" && hifzActive && typeof setHifzModeActive === "function") {
        setHifzModeActive(false);
      }
      renderAllVisibleTajweedPages();
      if (!silent && typeof showToast === "function") showToast("🎨 مصحف التجويد الملون مفعّل بنفس الـ 15 سطراً — اضغط «دليل الألوان» للتفاصيل");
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
      btn.title = "مصحف التجويد الملون (بنفس الـ 15 سطراً)";
      btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.9 0 1.6-.7 1.6-1.6 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.9.7-1.6 1.6-1.6H16c3.3 0 6-2.7 6-6 0-5-4.5-8.6-10-8.6z"/></svg><span>تجويد</span>`;
      strip.appendChild(btn);
      btn.addEventListener("click", () => setTajweedMode(!tajweedActive));
    }

    if (!document.getElementById("tjLegendBar")) {
      const bar = document.createElement("div");
      bar.id = "tjLegendBar";
      bar.className = "tj-legend-bar hidden";
      bar.innerHTML = `
        <span class="tj-dot"><i style="background:#ef4444;"></i>مد لازم/واجب</span>
        <span class="tj-dot"><i style="background:#fb923c;"></i>مد جائز</span>
        <span class="tj-dot"><i style="background:#22c55e;"></i>غنة وإخفاء</span>
        <span class="tj-dot"><i style="background:#3b82f6;"></i>قلقلة</span>
        <span class="tj-dot"><i style="background:#94a3b8;"></i>لا يُلفظ</span>
        <button type="button" class="tj-guide-open-btn" id="btnOpenTjGuide">📘 دليل الألوان</button>
      `;
      document.getElementById("mushafApp")?.appendChild(bar);
      document.getElementById("btnOpenTjGuide")?.addEventListener("click", openTajweedGuideModal);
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

    window.addEventListener("resize", () => {
      if (!tajweedActive) return;
      clearTimeout(window._tjFitT);
      window._tjFitT = setTimeout(() => {
        document.querySelectorAll(".tajweed-lines-box").forEach(fitTajweedBoxLines);
      }, 120);
    });

    document.getElementById("mushafScaleSlider")?.addEventListener("input", () => {
      if (!tajweedActive) return;
      requestAnimationFrame(() => document.querySelectorAll(".tajweed-lines-box").forEach(fitTajweedBoxLines));
    });
    document.getElementById("quickNightBtn")?.addEventListener("click", () => setTimeout(syncDarkPaperFlag, 50));
    document.getElementById("mushafThemesList")?.addEventListener("click", () => setTimeout(syncDarkPaperFlag, 50));

    if (tajweedActive) setTimeout(() => setTajweedMode(true, true), 420);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initTajweedModule);
  } else {
    initTajweedModule();
  }

  window.setTajweedMode = setTajweedMode;
  window.openTajweedGuideModal = openTajweedGuideModal;
})();
