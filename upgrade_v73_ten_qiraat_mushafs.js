const fs = require("fs");

function patchFile(filePath, mutator) {
  const raw = fs.readFileSync(filePath, "utf8");
  const normalized = raw.replace(/\r\n/g, "\n");
  const updated = mutator(normalized);
  fs.writeFileSync(filePath, updated, "utf8");
  console.log("✅ تم تحديث:", filePath);
}

// ============================================================================
// 1. ربط js/mushaf/mushaf-qiraat.js في mushaf.html + تعديل رسالة القارئ الكامل
// ============================================================================
patchFile("mushaf.html", (html) => {
  if (!html.includes("js/mushaf/mushaf-qiraat.js")) {
    html = html.replace(
      '  <script src="js/mushaf/mushaf-tajweed.js"></script>',
      '  <script src="js/mushaf/mushaf-tajweed.js"></script>\n  <script src="js/mushaf/mushaf-qiraat.js"></script>'
    );
  }
  html = html.replace(
    'showToast("الشيخ عبد الله القرافي للسورة كاملة فقط، ألغِ تحديد الآيات أولاً.");',
    'showToast("هذا القارئ متاح للسورة كاملة فقط، ألغِ تحديد الآيات أولاً.");'
  );
  return html;
});

// ============================================================================
// 2. ترقية js/mushaf/mushaf-qiraat.js
//    (ألوان ورش الـ 8 + ألوان شعبة + شريط دليل الألوان السفلي + تصفح أونلاين فوري + قراء الرواية في المشغل الرئيسي)
// ============================================================================
const NEW_DIFF_LEGEND = String.raw`  const DIFF_LEGEND = [
    {
      cls: "rw-diff-farsh",
      colorLight: "#e11d8a",
      colorDark: "#f472b6",
      label: "الحرف المخالف لحفص",
      desc: "اختلاف الحروف أو النقل أو الإبدال أو الصيغة عن حفص (مثل: الَاوَّلِينَ، مُومِنِينَ، كَسْفًا، نَزَّلَ، أَجْرِيَ)."
    },
    {
      cls: "rw-diff-silah",
      colorLight: "#b45309",
      colorDark: "#fbbf24",
      label: "صلة ميم الجمع / هاء الكناية",
      desc: "صلة ميم الجمع بواو لفظية (لَهُمُو، عَلَيْهِمُو) عند ورش قبل همز القطع وعند قالون وابن كثير."
    },
    {
      cls: "rw-diff-badal",
      colorLight: "#0891b2",
      colorDark: "#22d3ee",
      label: "مد البدل",
      desc: "كل همز ممدود (ءَامَنُوا، ءَامِنِينَ، لَآيَةً، بِئَايَةٍ) يُمد عند ورش 2 أو 4 أو 6 حركات."
    },
    {
      cls: "rw-diff-imalah",
      colorLight: "#dc2626",
      colorDark: "#f87171",
      label: "التقليل / الإمالة",
      desc: "مواضع التقليل (بين بين) في ذوات الياء عند ورش، والإمالة الكبرى عند الدوري والسوسي وشعبة."
    },
    {
      cls: "rw-diff-idgham",
      colorLight: "#1d4ed8",
      colorDark: "#60a5fa",
      label: "الإدغام",
      desc: "مواضع الإدغام الكبير عند السوسي وإدغامات القراءات (إذ، قد، تاء التأنيث، هل وبل وغيرها)."
    },
    {
      cls: "rw-diff-ra",
      colorLight: "#16a34a",
      colorDark: "#4ade80",
      label: "الراءات المرققة",
      desc: "ترقيق الراء المفتوحة أو المضمومة المسبوقة بكسرة لازمة أو ياء ساكنة في رواية ورش."
    },
    {
      cls: "rw-diff-lam",
      colorLight: "#2563eb",
      colorDark: "#818cf8",
      label: "اللامات المغلظة",
      desc: "تغليظ اللام المفتوحة إذا سبقها صاد أو طاء أو ظاء مفتوحة أو ساكنة في رواية ورش."
    },
    {
      cls: "rw-diff-leen",
      colorLight: "#65a30d",
      colorDark: "#a3e635",
      label: "مد اللين المهموز",
      desc: "الواو أو الياء الساكنة المفتوح ما قبلها وبعدها همزة في كلمة واحدة (شَيْءٍ، سَوْءٍ) لورش 4 أو 6 حركات."
    }
  ];

  // خريطة عناصر شريط دليل الألوان السفلي لكل رواية (مطابقة للصور)
  function getLegendItemsForRiwayah(rwKey) {
    if (rwKey === "warsh") {
      return [
        { cls: "rw-diff-farsh", label: "الحرف المخالف" },
        { cls: "rw-diff-idgham", label: "الإدغام" },
        { cls: "rw-diff-imalah", label: "التقليل" },
        { cls: "rw-diff-badal", label: "مد البدل" },
        { cls: "rw-diff-silah", label: "صلة ميم الجمع" },
        { cls: "rw-diff-leen", label: "مد اللين" },
        { cls: "rw-diff-ra", label: "الراءات المرققة" },
        { cls: "rw-diff-lam", label: "اللامات المغلظة" }
      ];
    }
    if (rwKey === "shubah") {
      return [
        { cls: "rw-diff-farsh", label: "الحرف المخالف لحفص" },
        { cls: "rw-diff-idgham", label: "الإدغام" },
        { cls: "rw-diff-imalah", label: "الإمالة" }
      ];
    }
    if (rwKey === "susi" || rwKey === "duri_abu_amr") {
      return [
        { cls: "rw-diff-farsh", label: "الحرف المخالف لحفص" },
        { cls: "rw-diff-imalah", label: "الإمالة" },
        { cls: "rw-diff-idgham", label: "الإدغام" },
        { cls: "rw-diff-silah", label: "الصلة / الهمز" }
      ];
    }
    return [
      { cls: "rw-diff-farsh", label: "الحرف المخالف لحفص" },
      { cls: "rw-diff-silah", label: "صلة ميم الجمع" },
      { cls: "rw-diff-idgham", label: "الإدغام" },
      { cls: "rw-diff-imalah", label: "التقليل / الإمالة" }
    ];
  }

  // ================= 2.`;

const NEW_CLASSIFY_FN = String.raw`  function classifyWordDiffVsHafs(rwWord, hafsWord, rwKey, nextRwWord = "") {
    if (!rwWord || !hafsWord) return null;

    // 1) التقليل / الإمالة (علامة الإمالة/التقليل ۪ أو ٜ أو ألف مقصورة ممالة)
    if (/[\u06EA\u06EC\u065C]/.test(rwWord)) {
      return { cls: "rw-diff-imalah", label: rwKey === "warsh" ? "التقليل (بين بين)" : "الإمالة" };
    }

    // 2) صلة ميم الجمع أو هاء الكناية
    const hasSilahMark = /[\u06E5\u06E6]/.test(rwWord) && !/[\u06E5\u06E6]/.test(hafsWord);
    const isMeemJam = /(هُمُ|كُمُ|تُمُ|هُمُو|كُمُو|تُمُو)[\u0640\u06E5\u0653]?$/.test(rwWord);
    const nextStartsHamza = /^[أإآءئؤ]/.test(String(nextRwWord || "").trim());
    if (
      hasSilahMark ||
      (rwKey === "warsh" && isMeemJam && nextStartsHamza) ||
      ((rwKey === "qaloon" || rwKey === "bazzi" || rwKey === "qunbul") && isMeemJam && !/(هُمُ|كُمُ|تُمُ)$/.test(hafsWord))
    ) {
      return { cls: "rw-diff-silah", label: "صلة ميم الجمع / هاء الكناية" };
    }

    // 3) قواعد ورش الخاصة (مد البدل، مد اللين المهموز، اللامات المغلظة، الراءات المرققة)
    if (rwKey === "warsh") {
      // مد البدل (همز ممدود: ءامنين، لآية، بئاية، ءامنوا، أوتوا، إيمانا)
      if (/([ءأإآ]\u064E?[\u0627\u0670\u0653]|بِئَا|لَآيَ|ءَا|ءُو|ءِي)/.test(rwWord)) {
        return { cls: "rw-diff-badal", label: "مد البدل (2 / 4 / 6 حركات)" };
      }
      // مد اللين المهموز (واو أو ياء ساكنة مفتوح ما قبلها وبعدها همز في نفس الكلمة)
      if (/[\u064E][وي][\u0652\u06E1]?[ءأإؤئ]/.test(rwWord)) {
        return { cls: "rw-diff-leen", label: "مد اللين المهموز (4 / 6 حركات)" };
      }
      // اللامات المغلظة (ص/ط/ظ مفتوحة أو ساكنة تليها لام مفتوحة)
      if (/[صطظ][\u064E\u0652\u06E1]ل\u064E/.test(rwWord)) {
        return { cls: "rw-diff-lam", label: "اللام المغلظة عند ورش" };
      }
    }

    const rwClean = cleanCompareHaraka(rwWord);
    const hfClean = cleanCompareHaraka(hafsWord);

    // 4) الاختلافات الفعلية عن حفص (الحرف المخالف / النقل / الإبدال / الفرش / الإدغام)
    if (rwClean !== hfClean) {
      const rwSkel = skeletonLetters(rwWord);
      const hfSkel = skeletonLetters(hafsWord);

      // الإدغام (تشديد غير موجود في حفص على أول حرف أو عند التقاء حرفين)
      if (rwSkel === hfSkel && rwWord.includes("\u0651") && !hafsWord.includes("\u0651")) {
        return { cls: "rw-diff-idgham", label: "إدغام" };
      }

      if (rwSkel === hfSkel) {
        const stripSukun = (x) => x.replace(/[\u0652\u06E1\u0653\u0654\u0655]/g, "");
        if (stripSukun(rwClean) === stripSukun(hfClean)) {
          // لو الكلمة متطابقة مع حفص في اللفظ: نفحص الراء المرققة لورش فقط
          if (rwKey === "warsh" && /[\u0650ي][\u0652\u06E1]?ر[\u064E\u064F]/.test(rwWord) && !/[صضطظقغخ]/.test(rwWord)) {
            return { cls: "rw-diff-ra", label: "الراء المرققة عند ورش" };
          }
          return null;
        }
        return { cls: "rw-diff-farsh", label: "الحرف المخالف لحفص (حركة / نقل)" };
      }

      return { cls: "rw-diff-farsh", label: "الحرف المخالف لحفص" };
    }

    // 5) الراءات المرققة عند ورش حتى لو وافق الرسم حفصاً
    if (rwKey === "warsh" && /([\u0650]|ي[\u0652\u06E1])ر[\u064E\u064F]/.test(rwWord) && !/[صضطظقغخ]/.test(rwWord)) {
      return { cls: "rw-diff-ra", label: "الراء المرققة عند ورش" };
    }

    return null;
  }

  // موازنة أسطر`;

const NEW_DIFF_CSS = String.raw`      /* ألوان تلوين الاختلافات عن رواية حفص (نهاري — مطابقة لمصاحف القراءات الملونة) */
      .riwayah-lines-box .rw-diff-word {
        border-radius: 4px;
        padding: 0 1px;
        cursor: pointer;
        transition: opacity 0.15s ease;
      }
      .riwayah-lines-box .rw-diff-word:active { opacity: 0.7; }
      .riwayah-lines-box .rw-diff-farsh,
      .riwayah-lines-box .rw-diff-haraka { color: #e11d8a !important; }
      .riwayah-lines-box .rw-diff-silah  { color: #b45309 !important; }
      .riwayah-lines-box .rw-diff-badal  { color: #0891b2 !important; }
      .riwayah-lines-box .rw-diff-imalah { color: #dc2626 !important; }
      .riwayah-lines-box .rw-diff-idgham { color: #1d4ed8 !important; }
      .riwayah-lines-box .rw-diff-ra     { color: #16a34a !important; }
      .riwayah-lines-box .rw-diff-lam    { color: #2563eb !important; }
      .riwayah-lines-box .rw-diff-leen   { color: #65a30d !important; }

      /* ألوان تلوين الاختلافات في الوضع الليلي */
      [data-dark-paper="1"] .riwayah-lines-box .rw-diff-farsh,
      [data-dark-paper="1"] .riwayah-lines-box .rw-diff-haraka { color: #f472b6 !important; }
      [data-dark-paper="1"] .riwayah-lines-box .rw-diff-silah  { color: #fbbf24 !important; }
      [data-dark-paper="1"] .riwayah-lines-box .rw-diff-badal  { color: #22d3ee !important; }
      [data-dark-paper="1"] .riwayah-lines-box .rw-diff-imalah { color: #f87171 !important; }
      [data-dark-paper="1"] .riwayah-lines-box .rw-diff-idgham { color: #60a5fa !important; }
      [data-dark-paper="1"] .riwayah-lines-box .rw-diff-ra     { color: #4ade80 !important; }
      [data-dark-paper="1"] .riwayah-lines-box .rw-diff-lam    { color: #818cf8 !important; }
      [data-dark-paper="1"] .riwayah-lines-box .rw-diff-leen   { color: #a3e635 !important; }

      /* شريط دليل ألوان الرواية السفلي القابل للطي (مطابق لمصحف ورش وشعبة) */
      .rw-bottom-legend-bar {
        position: fixed;
        bottom: calc(6px + env(safe-area-inset-bottom, 0px));
        left: 50%;
        transform: translateX(-50%);
        z-index: 64;
        width: min(560px, calc(100% - 14px));
        background: rgba(255, 255, 255, 0.96);
        color: #1f2937;
        border: 1px solid rgba(15, 23, 42, 0.14);
        border-radius: 16px;
        box-shadow: 0 -4px 24px rgba(0, 0, 0, 0.16);
        padding: 8px 12px;
        direction: rtl;
        transition: all 0.22s ease;
      }
      [data-dark-paper="1"] .rw-bottom-legend-bar {
        background: rgba(8, 24, 18, 0.95);
        color: #f3efe6;
        border-color: rgba(224, 190, 116, 0.35);
        box-shadow: 0 -6px 26px rgba(0, 0, 0, 0.55);
      }
      .rw-bottom-legend-bar.hidden { display: none !important; }
      .rw-legend-inner {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .rw-legend-grid {
        flex: 1;
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 6px 8px;
        align-items: center;
      }
      .rw-legend-grid.cols-3 {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }
      .rw-legend-chip {
        display: inline-flex;
        align-items: center;
        justify-content: flex-start;
        gap: 5px;
        font-size: 10.5px;
        font-weight: 700;
        line-height: 1.25;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .rw-legend-dot {
        width: 11px;
        height: 11px;
        border-radius: 50%;
        flex-shrink: 0;
        display: inline-block;
      }
      .rw-legend-toggle-btn {
        width: 28px;
        height: 28px;
        border-radius: 50%;
        border: 1px solid rgba(128, 128, 128, 0.25);
        background: transparent;
        color: inherit;
        font-size: 13px;
        font-weight: 900;
        cursor: pointer;
        flex-shrink: 0;
        display: grid;
        place-items: center;
      }
      .rw-bottom-legend-bar.collapsed {
        width: auto;
        padding: 4px 12px;
        border-radius: 999px;
      }
      .rw-bottom-legend-bar.collapsed .rw-legend-grid { display: none; }
      .rw-legend-mini-lbl { display: none; font-size: 11px; font-weight: 800; }
      .rw-bottom-legend-bar.collapsed .rw-legend-mini-lbl { display: inline; }

      /* الشريط العائم للرواية النشطة + زر الدليل */`;

const ONLINE_STREAM_AND_ACTIVATE_FN = String.raw`  // جلب نص الرواية للعرض الأونلاين الفوري بدون إجبار على التنزيل الأوفلاين
  async function loadRiwayahOnlineForBrowse(riwayah) {
    const existing = await getLoadedRiwayahMushaf(riwayah.key);
    if (existing) return existing;
    if (!riwayah || !riwayah.textSlug) return null;
    notify("⏳ جاري فتح مصحف رواية " + riwayah.short + " أونلاين...");
    const textUrl = QIRAAT_TEXT_BASE + "/qiraat/qiraah-" + riwayah.textSlug + ".json";
    const res = await fetch(textUrl);
    if (!res.ok) throw new Error("تعذر الاتصال بخادم المصاحف.");
    const textJson = await res.json();
    await loadRiwayahFont(riwayah);
    const payload = {
      key: riwayah.key,
      name: riwayah.name,
      short: riwayah.short,
      fontName: riwayah.fontName || "",
      onlineOnly: true,
      surahs: textJson
    };
    loadedMushafMem.set(riwayah.key, payload);
    return payload;
  }

  // ربط قراء الرواية النشطة مباشرة في شريط القراء الرئيسي داخل المصحف (#reciterSelect)
  let savedHafsReciterKey = null;

  async function syncRiwayahRecitersToMainBar(riwayah) {
    const sel = document.getElementById("reciterSelect");
    if (!sel || typeof MUSHAF_RECITERS === "undefined") return;

    const oldGroup = document.getElementById("riwayahRecitersOptGroup");
    if (oldGroup) oldGroup.remove();

    if (!riwayah || riwayah.key === "hafs") {
      if (savedHafsReciterKey && MUSHAF_RECITERS[savedHafsReciterKey]) {
        sel.value = savedHafsReciterKey;
        sel.dispatchEvent(new Event("change"));
      }
      return;
    }

    if (!savedHafsReciterKey && !String(sel.value || "").startsWith("rw_")) {
      savedHafsReciterKey = sel.value || "minsh";
    }

    // جلب قائمة mp3quran.net في الخلفية لملء أكبر عدد من قراء الرواية
    try { await ensureQiraatRecitersDirectory(); } catch {}
    const recs = getRecitersForRiwayah(riwayah, 1, 1);
    if (!recs.length) return;

    const grp = document.createElement("optgroup");
    grp.id = "riwayahRecitersOptGroup";
    grp.label = "🎙️ قراء رواية " + riwayah.name;

    let firstKey = "";
    recs.slice(0, 12).forEach((rec, idx) => {
      const k = "rw_" + riwayah.key + "_" + idx;
      if (!firstKey) firstKey = k;
      if (rec.mode === "ayah") {
        // استخراج مجلد everyayah من الرابط
        const mFolder = String(rec.url || "").match(/everyayah\.com\/data\/(.+)\/\d{6}\.mp3$/);
        const folder = mFolder ? mFolder[1] : null;
        MUSHAF_RECITERS[k] = {
          name: rec.name,
          initials: riwayah.short.slice(0, 2),
          avatar: "",
          everyAyah: folder,
          fullUrl: (n3) => folder ? ("https://everyayah.com/data/" + folder + "/" + n3 + "001.mp3") : rec.url,
          fullSurahOnly: false
        };
      } else {
        const baseServer = String(rec.url || "").replace(/\d{3}\.mp3$/, "");
        MUSHAF_RECITERS[k] = {
          name: rec.name,
          initials: riwayah.short.slice(0, 2),
          avatar: "",
          everyAyah: null,
          fullUrl: (n3) => baseServer + n3 + ".mp3",
          fullSurahOnly: true
        };
      }
      const opt = document.createElement("option");
      opt.value = k;
      opt.textContent = "⭐ " + rec.name + (rec.mode === "ayah" ? " (آية بآية)" : " (سورة كاملة)");
      grp.appendChild(opt);
    });

    sel.insertBefore(grp, sel.firstChild);
    if (firstKey) {
      sel.value = firstKey;
      sel.dispatchEvent(new Event("change"));
    }
  }

  function renderBottomLegendBarForRiwayah(riwayah) {
    let bar = document.getElementById("riwayahColorLegendBar");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "riwayahColorLegendBar";
      bar.className = "rw-bottom-legend-bar hidden";
      bar.innerHTML =
        '<div class="rw-legend-inner">' +
          '<div class="rw-legend-grid" id="rwLegendGrid"></div>' +
          '<span class="rw-legend-mini-lbl" id="rwLegendMiniLbl">🎨 دليل الألوان</span>' +
          '<button type="button" class="rw-legend-toggle-btn" id="rwLegendToggleBtn" title="طي / فتح دليل الألوان">⌄</button>' +
        '</div>';
      document.getElementById("mushafApp")?.appendChild(bar);
      document.getElementById("rwLegendToggleBtn")?.addEventListener("click", () => {
        const col = bar.classList.toggle("collapsed");
        document.getElementById("rwLegendToggleBtn").textContent = col ? "⌃" : "⌄";
      });
    }

    if (!riwayah || riwayah.key === "hafs") {
      bar.classList.add("hidden");
      return;
    }

    const items = getLegendItemsForRiwayah(riwayah.key);
    const grid = document.getElementById("rwLegendGrid");
    const mini = document.getElementById("rwLegendMiniLbl");
    if (mini) mini.textContent = "🎨 ألوان " + riwayah.short;
    if (grid) {
      grid.className = "rw-legend-grid" + (items.length <= 3 ? " cols-3" : "");
      grid.innerHTML = items.map((it) => {
        const def = DIFF_LEGEND.find((d) => d.cls === it.cls) || DIFF_LEGEND[0];
        return '<span class="rw-legend-chip"><span class="rw-legend-dot" style="background:' + def.colorLight + ';"></span><span>' + it.label + '</span></span>';
      }).join("");
    }
    bar.classList.remove("hidden");
  }

  async function activateRiwayahMushaf(key, silent = false, allowOnline = true) {
    const app = document.getElementById("mushafApp");
    const banner = document.getElementById("activeRiwayahBanner");
    const hdrBtn = document.getElementById("headerQiraatBtn");
    syncDarkFlagForQiraat();

    if (!key || key === "hafs") {
      activeRiwayahKey = "hafs";
      activeRiwayahData = null;
      localStorage.setItem(ACTIVE_RIWAYAH_KEY, "hafs");
      app?.classList.remove("riwayah-active");
      banner?.classList.add("hidden");
      renderBottomLegendBarForRiwayah(null);
      syncRiwayahRecitersToMainBar(null);
      hdrBtn?.classList.remove("rw-on");
      if (hdrBtn) {
        const sp = hdrBtn.querySelector("span");
        if (sp) sp.textContent = "القراءات";
      }
      if (typeof fitAllLoadedPages === "function") requestAnimationFrame(fitAllLoadedPages);
      if (!silent) notify("تمت العودة لمصحف حفص عن عاصم الأصلي ✓");
      return true;
    }

    const found = findRiwayahByKey(key);
    if (!found || !found.riwayah.hasMushafText) {
      if (!silent) notify("هذه الرواية متاحة للاستماع الصوتي ودراسة الأصول.");
      return false;
    }

    let data = await getLoadedRiwayahMushaf(key);
    if (!data) {
      if (!allowOnline) return false;
      try {
        data = await loadRiwayahOnlineForBrowse(found.riwayah);
      } catch {
        if (!silent) notify("تعذر فتح المصحف أونلاين — تأكد من الإنترنت أو نزّله أوفلاين.");
        return false;
      }
    }
    if (!data) return false;

    if (typeof window.setTajweedMode === "function") window.setTajweedMode(false, true);
    if (typeof hifzActive !== "undefined" && hifzActive && typeof setHifzModeActive === "function") setHifzModeActive(false);

    await loadRiwayahFont(found.riwayah);
    activeRiwayahKey = key;
    activeRiwayahData = data;
    localStorage.setItem(ACTIVE_RIWAYAH_KEY, key);

    app?.classList.add("riwayah-active");
    hdrBtn?.classList.add("rw-on");
    if (hdrBtn) {
      const sp = hdrBtn.querySelector("span");
      if (sp) sp.textContent = found.riwayah.short;
    }

    if (banner) {
      const offlineBadge = downloadedRiwayatSet.has(key) ? " (أوفلاين ✓)" : " (أونلاين 🌐)";
      document.getElementById("activeRiwayahBannerTxt").textContent = "📖 مصحف " + found.riwayah.name + offlineBadge;
      banner.classList.remove("hidden");
    }

    renderBottomLegendBarForRiwayah(found.riwayah);
    syncRiwayahRecitersToMainBar(found.riwayah);

    document.querySelectorAll(".mushaf-page[data-page]").forEach((el) => renderRiwayahIntoPageEl(el));
    if (!silent) notify("📖 تم فتح مصحف " + found.riwayah.name + " مع تلوين الاختلافات وتبديل قراء الرواية ✓");
    return true;
  }

  // ================= 7.`;

const NEW_DL_CARD_FN = String.raw`  function renderMushafDownloadCard(riwayah) {
    const box = document.getElementById("qiraatMushafDownloadBox");
    if (!box) return;

    if (riwayah.isDefaultHafs) {
      const isCur = activeRiwayahKey === "hafs";
      box.innerHTML =
        '<div class="qiraat-dl-row">' +
          '<div>' +
            '<strong style="color:var(--gold); font-size:13px;">📖 مصحف رواية حفص عن عاصم (الأساسي)</strong>' +
            '<div style="font-size:11px; color:var(--ui-muted);">مصحف المدينة المنورة الأصلي بخط QCF V2 (15 سطراً)</div>' +
          '</div>' +
          (isCur
            ? '<span class="qiraat-mode-badge ayah">✅ المفتوح حالياً</span>'
            : '<button type="button" class="qiraat-dl-cta gold" id="btnOpenThisMushaf">📖 العودة لمصحف حفص</button>') +
        '</div>';
      document.getElementById("btnOpenThisMushaf")?.addEventListener("click", () => { activateRiwayahMushaf("hafs"); closeTenQiraatModal(); });
      return;
    }

    if (riwayah.hasMushafText) {
      const isDownloaded = downloadedRiwayatSet.has(riwayah.key);
      const isCurrentActive = activeRiwayahKey === riwayah.key;

      if (isDownloaded) {
        box.innerHTML =
          '<div class="qiraat-dl-row">' +
            '<div>' +
              '<strong style="color:#34d399; font-size:13px;">✅ مصحف ' + safeEsc(riwayah.name) + ' محفوظ أوفلاين</strong>' +
              '<div style="font-size:11px; color:var(--ui-muted);">15 سطراً + تلوين الاختلافات عن حفص + قراء الرواية في المشغل</div>' +
            '</div>' +
            '<div style="display:flex; gap:6px; flex-wrap:wrap;">' +
              (isCurrentActive
                ? '<span class="qiraat-mode-badge ayah">مفتوح الآن ✓</span>'
                : '<button type="button" class="qiraat-dl-cta green" id="btnOpenThisMushaf">📖 فتح مصحف ' + safeEsc(riwayah.short) + '</button>') +
              '<button type="button" class="qiraat-dl-cta danger" id="btnDeleteThisMushaf">حذف</button>' +
            '</div>' +
          '</div>';

        document.getElementById("btnOpenThisMushaf")?.addEventListener("click", async () => {
          const ok = await activateRiwayahMushaf(riwayah.key, false, true);
          if (ok) closeTenQiraatModal();
        });
        document.getElementById("btnDeleteThisMushaf")?.addEventListener("click", async () => {
          if (activeRiwayahKey === riwayah.key) await activateRiwayahMushaf("hafs", true);
          await qDbDelete(riwayah.key);
          loadedMushafMem.delete(riwayah.key);
          downloadedRiwayatSet.delete(riwayah.key);
          renderImamsStrip();
          renderRiwayatAndContent(false);
          notify("تم حذف مصحف " + riwayah.short + " من الذاكرة.");
        });
      } else {
        box.innerHTML =
          '<div class="qiraat-dl-row">' +
            '<div style="flex:1; min-width:170px;">' +
              '<strong style="color:var(--gold); font-size:13px;">📖 مصحف رواية ' + safeEsc(riwayah.name) + ' الملون</strong>' +
              '<div style="font-size:11px; color:var(--ui-muted); line-height:1.5;">تصفحه الآن مباشرة بالإنترنت أو نزّله مرة واحدة (' + riwayah.approxSize + ') ليعمل معك أوفلاين بالكامل.</div>' +
            '</div>' +
            '<div style="display:flex; gap:6px; flex-wrap:wrap;">' +
              (isCurrentActive
                ? '<span class="qiraat-mode-badge ayah">مفتوح أونلاين ✓</span>'
                : '<button type="button" class="qiraat-dl-cta green" id="btnBrowseOnlineMushaf">🌐 تصفح الآن (أونلاين)</button>') +
              '<button type="button" class="qiraat-dl-cta gold" id="btnDownloadThisMushaf">⬇ تنزيل أوفلاين (' + riwayah.approxSize + ')</button>' +
            '</div>' +
          '</div>' +
          '<div id="qiraatDlProgWrap" class="hidden" style="display:flex; flex-direction:column; gap:4px;">' +
            '<div style="display:flex; justify-content:space-between; font-size:11px; color:var(--gold);">' +
              '<span id="qiraatDlProgTxt">جاري التنزيل...</span>' +
              '<span id="qiraatDlProgPct">0%</span>' +
            '</div>' +
            '<div class="offline-progress-track"><div class="offline-progress-fill" id="qiraatDlProgFill"></div></div>' +
          '</div>';

        document.getElementById("btnBrowseOnlineMushaf")?.addEventListener("click", async (e) => {
          const btn = e.currentTarget;
          btn.disabled = true;
          btn.textContent = "⏳ جاري الفتح...";
          const ok = await activateRiwayahMushaf(riwayah.key, false, true);
          if (ok) closeTenQiraatModal();
          else { btn.disabled = false; btn.textContent = "🌐 تصفح الآن (أونلاين)"; }
        });

        document.getElementById("btnDownloadThisMushaf")?.addEventListener("click", async (e) => {
          if (isDownloadingMushaf) return;
          isDownloadingMushaf = true;
          const btn = e.currentTarget;
          btn.disabled = true;
          btn.textContent = "⏳ جاري التنزيل...";
          document.getElementById("qiraatDlProgWrap")?.classList.remove("hidden");
          try {
            await downloadRiwayahMushaf(riwayah, (pct, msg) => {
              const fill = document.getElementById("qiraatDlProgFill");
              const txt = document.getElementById("qiraatDlProgTxt");
              const pctEl = document.getElementById("qiraatDlProgPct");
              if (fill) fill.style.width = pct + "%";
              if (txt) txt.textContent = msg;
              if (pctEl) pctEl.textContent = pct + "%";
            });
            notify("✅ تم حفظ مصحف " + riwayah.short + " أوفلاين بنجاح — جاري فتحه...");
            renderImamsStrip();
            renderRiwayatAndContent(false);
            const ok = await activateRiwayahMushaf(riwayah.key, true, true);
            if (ok) closeTenQiraatModal();
          } catch (err) {
            console.error(err);
            btn.disabled = false;
            btn.textContent = "إعادة التنزيل أوفلاين";
            notify("تعذر تنزيل المصحف، تأكد من الاتصال بالإنترنت.");
          } finally {
            isDownloadingMushaf = false;
          }
        });
      }
      return;
    }

    box.innerHTML =
      '<div class="qiraat-dl-row">' +
        '<div>' +
          '<strong style="color:var(--gold); font-size:12.5px;">🎧 رواية ' + safeEsc(riwayah.name) + ' (صوت + أصول القراءة)</strong>' +
          '<div style="font-size:11px; color:var(--ui-muted); line-height:1.5;">المصحف النصي الرقمي الملون متاح للروايات الثمان (حفص، ورش، قالون، شعبة، الدوري، السوسي، البزي، قنبل) — ويمكنك هنا الاستماع لقراء هذه الرواية ودراسة أصولها.</div>' +
        '</div>' +
      '</div>';
  }

  function renderRiwayatAndContent(`;

patchFile("js/mushaf/mushaf-qiraat.js", (code) => {
  const reLegend = /  const DIFF_LEGEND = \[[\s\S]*?  \];\n\n  \/\/ ================= 2\./;
  if (!reLegend.test(code)) throw new Error("لم يتم العثور على DIFF_LEGEND في mushaf-qiraat.js");
  code = code.replace(reLegend, NEW_DIFF_LEGEND);

  const reClassify = /  function classifyWordDiffVsHafs\(rwWord, hafsWord, rwKey\) \{[\s\S]*?\n  \}\n\n  \/\/ موازنة أسطر/;
  if (!reClassify.test(code)) throw new Error("لم يتم العثور على classifyWordDiffVsHafs في mushaf-qiraat.js");
  code = code.replace(reClassify, NEW_CLASSIFY_FN);

  // تمرير الكلمة التالية داخل renderRiwayahIntoPageEl لتلوين صلة ميم الجمع قبل همز القطع لورش بدقة
  code = code.replace(
    "      // فحص وتلوين الاختلاف عن رواية حفص عن عاصم\n      const diff = classifyWordDiffVsHafs(rwWord, hafsText, activeRiwayahKey);",
    "      // فحص وتلوين الاختلاف عن رواية حفص عن عاصم\n      const nextCur = verseCursors.get(vk) || 0;\n      const nextRwWord = (rwTokens.length && nextCur < rwTokens.length) ? rwTokens[nextCur] : \"\";\n      const diff = classifyWordDiffVsHafs(rwWord, hafsText, activeRiwayahKey, nextRwWord);"
  );

  const reCss = /      \/\* ألوان تلوين الاختلافات عن رواية حفص \(نهاري\) \*\/[\s\S]*?      \/\* الشريط العائم للرواية النشطة \+ زر الدليل \*\//;
  if (!reCss.test(code)) throw new Error("لم يتم العثور على CSS ألوان الاختلافات في mushaf-qiraat.js");
  code = code.replace(reCss, NEW_DIFF_CSS);

  const reActivate = /  async function activateRiwayahMushaf\(key, silent = false\) \{[\s\S]*?\n  \}\n\n  \/\/ ================= 7\./;
  if (!reActivate.test(code)) throw new Error("لم يتم العثور على activateRiwayahMushaf في mushaf-qiraat.js");
  code = code.replace(reActivate, ONLINE_STREAM_AND_ACTIVATE_FN);

  const reDlCard = /  function renderMushafDownloadCard\(riwayah\) \{[\s\S]*?\n  \}\n\n  function renderRiwayatAndContent\(/;
  if (!reDlCard.test(code)) throw new Error("لم يتم العثور على renderMushafDownloadCard في mushaf-qiraat.js");
  code = code.replace(reDlCard, NEW_DL_CARD_FN);

  // دعم استعادة آخر رواية حتى لو أونلاين عند توفر الإنترنت
  code = code.replace(
    '    if (activeRiwayahKey && activeRiwayahKey !== "hafs" && downloadedRiwayatSet.has(activeRiwayahKey)) {\n      setTimeout(() => activateRiwayahMushaf(activeRiwayahKey, true), 450);\n    }',
    '    if (activeRiwayahKey && activeRiwayahKey !== "hafs") {\n      const canAuto = downloadedRiwayatSet.has(activeRiwayahKey) || navigator.onLine !== false;\n      if (canAuto) setTimeout(() => activateRiwayahMushaf(activeRiwayahKey, true, navigator.onLine !== false), 450);\n    }'
  );

  // إضافة قراء إضافيين لرواية البزي وقنبل والدوري لضمان وجود قراء فوريين دائماً
  code = code.replace(
    '          key: "bazzi",\n          name: "البزي عن ابن كثير",\n          short: "البزي",\n          desc: "قصر المنفصل، صلة ميم الجمع وهاء الكناية، وتشديد التاء في نحو (تَنَزَّلُ) وصلاً، وتسهيل الهمزة الثانية.",\n          hasMushafText: true,\n          textSlug: "buzzi",\n          fontName: "KFGQPC_Bazzi",\n          fontUrl: `${KFGQPC_FONT_BASE}/bazzi/font/bazzi.7.woff2`,\n          approxSize: "1.6 MB",\n          everyAyah: [],\n          match: (n) => n.includes("بزي") || (n.includes("ابن كثير") && !n.includes("قنبل")),\n          fallbacks: []',
    '          key: "bazzi",\n          name: "البزي عن ابن كثير",\n          short: "البزي",\n          desc: "قصر المنفصل، صلة ميم الجمع وهاء الكناية، وتشديد التاء في نحو (تَنَزَّلُ) وصلاً، وتسهيل الهمزة الثانية.",\n          hasMushafText: true,\n          textSlug: "buzzi",\n          fontName: "KFGQPC_Bazzi",\n          fontUrl: `${KFGQPC_FONT_BASE}/bazzi/font/bazzi.7.woff2`,\n          approxSize: "1.6 MB",\n          everyAyah: [],\n          match: (n) => n.includes("بزي") || (n.includes("ابن كثير") && !n.includes("قنبل")),\n          fallbacks: [{ name: "الشيخ عكاشة كميني (البزي عن ابن كثير)", server: "https://server16.mp3quran.net/okasha/Rewayat-Albazzi-A-n-Ibn-Katheer/" }]'
  );

  return code;
});

// ============================================================================
// 3. تحديث sw.js (تخزين نصوص وخطوط القراءات + رفع الإصدار v73) و ota/version.json
// ============================================================================
patchFile("sw.js", (code) => {
  code = code.replace(/tilawat-app-shell-v\d+/, "tilawat-app-shell-v73");
  if (!code.includes("Quran-Tajweed-Engine")) {
    code = code.replace(
      '(url.hostname.includes("cdn.jsdelivr.net") && (url.pathname.includes("quran-data-kfgqpc") || url.pathname.includes("pdfjs-dist")))',
      '(url.hostname.includes("cdn.jsdelivr.net") && (url.pathname.includes("quran-data-kfgqpc") || url.pathname.includes("Quran-Tajweed-Engine") || url.pathname.includes("pdfjs-dist")))'
    );
  }
  return code;
});

patchFile("ota/version.json", (code) => {
  const vj = JSON.parse(code);
  vj.version = "v73";
  vj.notes = "تفعيل مصاحف القراءات العشر الملونة (ورش، قالون، شعبة، الدوري، السوسي، البزي، قنبل) بالتصفح الأونلاين والتنزيل الأوفلاين + دليل الألوان السفلي وقراء كل رواية";
  return JSON.stringify(vj, null, 2) + "\n";
});

console.log("🎉 تم تفعيل وتطوير مصاحف القراءات العشر الملونة وقرائها (v73) بنجاح 100%!");