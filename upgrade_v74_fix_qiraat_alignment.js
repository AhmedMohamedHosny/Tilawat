const fs = require("fs");

function patchFile(filePath, mutator) {
  const raw = fs.readFileSync(filePath, "utf8");
  const normalized = raw.replace(/\r\n/g, "\n");
  const updated = mutator(normalized);
  fs.writeFileSync(filePath, updated, "utf8");
  console.log("✅ تم تحديث:", filePath);
}

// ============================================================================
// 1. استبدال محرك المحاذاة والمقارنة والتلوين ووضع المصاحف للـ 20 رواية في mushaf-qiraat.js
// ============================================================================
const ALIGNED_ENGINE_V74 = String.raw`// ================= 5. محرك محاذاة كلمات السورة بالكامل + مقارنة دقيقة بلا ترحيل (v74) =================
  let activeRiwayahKey = localStorage.getItem(ACTIVE_RIWAYAH_KEY) || "hafs";
  let activeRiwayahData = null;
  let activeRiwayahIsUsoolMode = false;
  const pageDiffsRegistry = new Map();
  const surahTokenCache = new Map();

  function cleanCompareHaraka(w) {
    let s = String(w || "");
    // توحيد الهمزة على الكشيدة (ـٔ / ـٕ) قبل إزالة الكشيدة
    s = s.replace(/\u0640([\u064B-\u0652]*)\u0654/g, "ء$1");
    s = s.replace(/\u0640([\u064B-\u0652]*)\u0655/g, "ء$1");
    // إزالة علامات الوقف والرسم العثماني غير الصوتية (السكون الدائري/رأس الخاء، المدة، الكشيدة، الضبط الإملائي)
    s = s.replace(/[\u06D6-\u06E4\u06E7-\u06ED\u0640\u0652\u06E1\u0653\u0654\u0655\u0656\u0657\u08D3-\u08FF\u200C\u200D]/g, "");
    // توحيد ألف الوصل والألف الخنجرية وألف المد (آ داخل الكلمة في الرسم العثماني)
    s = s.replace(/ٱ/g, "ا").replace(/\u0670/g, "ا").replace(/آ/g, "ا");
    if (s.length) {
      const head = s[0].replace(/[أإٱ]/g, "ا");
      const tail = s.slice(1).replace(/[أإؤئ]/g, "ء");
      s = head + tail;
    }
    s = s.replace(/ى/g, "ي");
    // إزالة ألف الجماعة الصامتة في آخر الفعل (كانوا ⇄ كانو)
    s = s.replace(/وا$/, "و");
    // إزالة الشدة على أول حرف في الكلمة فقط لأنها ناتجة عن الإدغام مما قبلها في الرسم العثماني
    s = s.replace(/^(.)([\u064B-\u0650]*)\u0651([\u064B-\u0650]*)/, "$1$2$3");
    // توحيد ترتيب الحركات والشدة
    s = s.replace(/[\u064B-\u0651]+/g, (m) => m.split("").sort().join(""));
    s = s.replace(/ا+/g, "ا");
    return s.trim();
  }

  function skeletonLetters(w) {
    return String(w || "")
      .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u06E5\u06E6\u08D3-\u08FF\u200C\u200D]/g, "")
      .replace(/[أإآٱءؤئ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .trim();
  }

  function wordAlignScore(hfWord, rwWord) {
    const sa = skeletonLetters(hfWord);
    const sb = skeletonLetters(rwWord);
    if (!sa || !sb) return 0;
    if (sa === sb) return 3.0;
    const saTrim = sa.replace(/[او]+$/, "");
    const sbTrim = sb.replace(/[او]+$/, "");
    if (saTrim.length >= 2 && saTrim === sbTrim) return 2.6;
    const ca = sa.replace(/[اوي]/g, "");
    const cb = sb.replace(/[اوي]/g, "");
    if (ca.length >= 2 && ca === cb) return 2.2;
    if (sa.length >= 3 && sb.length >= 3 && (sa.includes(sb) || sb.includes(sa))) return 1.6;
    if (ca.length >= 3 && cb.length >= 3 && (ca.includes(cb) || cb.includes(ca))) return 1.2;
    return 0;
  }

  function getFlattenedSurahRwWords(rwKey, surahNum, surahArr) {
    const cacheKey = rwKey + "_" + surahNum;
    if (surahTokenCache.has(cacheKey)) return surahTokenCache.get(cacheKey);
    const out = [];
    if (Array.isArray(surahArr)) {
      for (const item of surahArr) {
        const toks = tokenizeRiwayahVerseText(item?.text || "");
        for (const t of toks) {
          // تجاهل أي أرقام آيات أو رموز وقف منفردة داخل نص الرواية
          if (!t || /^[\s٠-٩0-9﴿﴾()\u06DD\u06DE\u06D6-\u06ED]+$/.test(t)) continue;
          if (!skeletonLetters(t)) continue;
          out.push(t);
        }
      }
    }
    surahTokenCache.set(cacheKey, out);
    return out;
  }

  function findBestStartInSurahStream(hafsWords, rwStream, firstAyah, totalAyat) {
    if (!hafsWords.length || !rwStream.length) return 0;
    const win = Math.min(8, hafsWords.length);
    const expectedPos = Math.round(((Math.max(1, firstAyah) - 1) / Math.max(1, totalAyat || 20)) * rwStream.length);
    let bestPos = 0;
    let bestScore = -1;
    let bestDist = Infinity;

    for (let pos = 0; pos < rwStream.length; pos++) {
      let sc = 0;
      for (let k = 0; k < win; k++) {
        if (pos + k >= rwStream.length) break;
        const s0 = wordAlignScore(hafsWords[k], rwStream[pos + k]);
        const s1 = (pos + k + 1 < rwStream.length) ? wordAlignScore(hafsWords[k], rwStream[pos + k + 1]) * 0.72 : 0;
        const sPrev = (k > 0 && pos + k - 1 >= 0) ? wordAlignScore(hafsWords[k], rwStream[pos + k - 1]) * 0.65 : 0;
        sc += Math.max(s0, s1, sPrev);
      }
      const dist = Math.abs(pos - expectedPos);
      if (sc > bestScore + 0.05 || (Math.abs(sc - bestScore) <= 0.05 && dist < bestDist)) {
        bestScore = sc;
        bestPos = pos;
        bestDist = dist;
      }
    }
    return bestScore >= Math.min(4.5, win * 1.1) ? bestPos : -1;
  }

  // تصنيف الاختلاف الحقيقي فقط بين كلمة الرواية وكلمة حفص المقابلة لها بالظبط
  function classifyWordDiffVsHafs(rwWord, hafsWord, rwKey, nextRwWord = "") {
    if (!rwWord || !hafsWord) return null;

    // 1) الإمالة / التقليل (علامة الإمالة أو التقليل الصريحة في خط مجمع الملك فهد)
    if (/[\u06EA\u06EC\u065C]/.test(rwWord)) {
      return { cls: "rw-diff-imalah", label: rwKey === "warsh" ? "التقليل (بين بين)" : "الإمالة" };
    }

    // 2) صلة ميم الجمع أو هاء الكناية
    const rwHasSilah = /[\u06E5\u06E6]/.test(rwWord) || /(هُمُو|كُمُو|تُمُو|هِمُو)$/.test(rwWord);
    const hfHasSilah = /[\u06E5\u06E6]/.test(hafsWord);
    const nextStartsHamza = /^[أإآءئؤ]/.test(String(nextRwWord || "").trim());
    if (rwHasSilah && !hfHasSilah) {
      return { cls: "rw-diff-silah", label: "صلة ميم الجمع / هاء الكناية" };
    }
    if ((rwKey === "qaloon" || rwKey === "bazzi" || rwKey === "qunbul") && /(هُمُ|كُمُ|تُمُ|هِمُ)$/.test(rwWord) && !/(هُمُ|كُمُ|تُمُ|هِمُ)$/.test(hafsWord)) {
      return { cls: "rw-diff-silah", label: "صلة ميم الجمع" };
    }
    if (rwKey === "warsh" && /(هُمُ|كُمُ|تُمُ|هِمُ|هُمُو|كُمُو|تُمُو|هِمُو)[\u0640\u06E5\u0653]?$/.test(rwWord) && nextStartsHamza) {
      return { cls: "rw-diff-silah", label: "صلة ميم الجمع قبل همز القطع" };
    }

    // 3) قواعد ورش الخاصة (مد البدل / مد اللين المهموز / اللامات المغلظة)
    if (rwKey === "warsh") {
      if (/(ءَا|ءُو|ءِي|بِئَا|لَآيَ|لَايَ|ءَامَ|ءَاتَ|أُوتُ|إِيمَ)/.test(rwWord) && /[\u0627\u0670\u0648\u064A]/.test(rwWord)) {
        return { cls: "rw-diff-badal", label: "مد البدل (2 / 4 / 6 حركات)" };
      }
      if (/[\u064E][وي][\u0652\u06E1]?[ءأإؤئ]/.test(rwWord)) {
        return { cls: "rw-diff-leen", label: "مد اللين المهموز (4 / 6 حركات)" };
      }
      if (/[صطظ][\u064E\u0652\u06E1]ل\u064E/.test(rwWord)) {
        return { cls: "rw-diff-lam", label: "اللام المغلظة عند ورش" };
      }
    }

    // 4) المقارنة الصوتية الدقيقة (تتجاهل كل الفروق الإملائية الصورية وتلتقط الاختلاف الحقيقي فقط)
    const rwPhon = cleanCompareHaraka(rwWord);
    const hfPhon = cleanCompareHaraka(hafsWord);
    if (rwPhon !== hfPhon) {
      // تحقق إضافي: لو الكلمتين نفس الحروف والحركات الأساسية ولكن فقط اختلاف همزة/ألف إملائية في غير موضع إبدال
      const rwSkel = skeletonLetters(rwWord);
      const hfSkel = skeletonLetters(hafsWord);
      if (rwSkel === hfSkel && rwWord.includes("\u0651") && !hafsWord.includes("\u0651") && !/^(.)\u0651/.test(rwWord)) {
        return { cls: "rw-diff-idgham", label: "إدغام / تشديد" };
      }
      return { cls: "rw-diff-farsh", label: "الحرف المخالف لحفص" };
    }

    // 5) الراءات المرققة عند ورش
    if (rwKey === "warsh" && /([\u0650]|ي[\u0652\u06E1])ر[\u064E\u064F]/.test(rwWord) && !/[صضطظقغخ]/.test(rwWord)) {
      return { cls: "rw-diff-ra", label: "الراء المرققة عند ورش" };
    }

    return null;
  }

  // إبراز مواضع الأصول للروايات الـ 12 الأخرى على نص المصحف الصحيح (دون تعديل حرف واحد من القرآن)
  function classifyUsoolPositionForRiwayah(hafsWord, nextHafsWord, rwKey) {
    const w = String(hafsWord || "").trim();
    const nw = String(nextHafsWord || "").trim();
    if (!w) return null;

    if (rwKey === "khalaf_hamza" || rwKey === "khallad" || rwKey === "ishaq" || rwKey === "idris") {
      if ((rwKey === "khalaf_hamza" || rwKey === "idris") && /(^|[وفبلك])(ٱلْ?[أإآء]|الْ?[أإآء]|شَىْء|شَيْء)/.test(w)) {
        return { cls: "rw-diff-farsh", label: "موضع سكت / همز في هذه الرواية" };
      }
      if (w.includes("\u0653") && /[ءأإؤئ]/.test(w)) {
        return { cls: "rw-diff-badal", label: rwKey.includes("hamza") || rwKey === "khallad" ? "مد متصل (6 حركات)" : "مد متصل (4 حركات)" };
      }
      if (/ى\u0670$/.test(w) && !/^(عَلَىٰ|إِلَىٰ|حَتَّىٰ|لَدَىٰ|مَتَىٰ|أَنَّىٰ)$/.test(w)) {
        return { cls: "rw-diff-imalah", label: "موضع إمالة ذوات الياء" };
      }
      if ((rwKey === "khalaf_hamza" || rwKey === "ishaq" || rwKey === "idris") && /(ن[\u0652\u06E1]?|[\u064B\u064C\u064D])$/.test(w) && /^[وي]/.test(nw)) {
        return { cls: "rw-diff-idgham", label: "إدغام بغير غنة في الواو أو الياء" };
      }
      return null;
    }

    if (rwKey === "ibn_wardan" || rwKey === "ibn_jammaz") {
      if (/(هُمْ|كُمْ|تُمْ|هِمْ|هُم|كُم|هِم)$/.test(w) && nw) {
        return { cls: "rw-diff-silah", label: "صلة ميم الجمع عند أبي جعفر" };
      }
      if (/[أؤئ][\u0652\u06E1]/.test(w)) {
        return { cls: "rw-diff-farsh", label: "إبدال الهمز الساكن عند أبي جعفر" };
      }
      if (/(ن[\u0652\u06E1]?|[\u064B\u064C\u064D])$/.test(w) && /^[غخ]/.test(nw)) {
        return { cls: "rw-diff-idgham", label: "إخفاء النون عند الغين أو الخاء" };
      }
      return null;
    }

    if (rwKey === "ruways" || rwKey === "rawh") {
      if (/(عَلَيْهِم|إِلَيْهِم|فِيهِم|بِهِم|لَدَيْهِم|إِلَيْهِمْ|عَلَيْهِمْ)/.test(w)) {
        return { cls: "rw-diff-farsh", label: "ضم هاء الجمع بعد الياء الساكنة (يعقوب)" };
      }
      if (w.includes("\u0653") && /^[أإآء]/.test(nw)) {
        return { cls: "rw-diff-badal", label: "قصر المد المنفصل (حركتان)" };
      }
      return null;
    }

    if (rwKey === "abu_harith" || rwKey === "duri_kisai") {
      if (/ى\u0670$/.test(w) && !/^(عَلَىٰ|إِلَىٰ|حَتَّىٰ|لَدَىٰ)$/.test(w)) {
        return { cls: "rw-diff-imalah", label: "إمالة ذوات الياء عند الكسائي" };
      }
      if (/ة[\u064B-\u0650]*$/.test(w) && w.length >= 4) {
        return { cls: "rw-diff-farsh", label: "إمالة هاء التأنيث وقفاً بشروطها" };
      }
      return null;
    }

    if (rwKey === "hisham" || rwKey === "ibn_dhakwan") {
      if (rwKey === "ibn_dhakwan" && /(جَآءَ|شَآءَ|زَادَ|خَابَ|طَابَ|ضَاقَ)/.test(w)) {
        return { cls: "rw-diff-imalah", label: "إمالة خاصة بابن ذكوان" };
      }
      if (/^(قَدْ|إِذْ|هَلْ|بَلْ|لَقَدْ)$/.test(w)) {
        return { cls: "rw-diff-idgham", label: "موضع إدغام عند ابن عامر" };
      }
      if (rwKey === "hisham" && /[ءأإؤئ][\u064B-\u0652]*$/.test(w) && w.length >= 4) {
        return { cls: "rw-diff-farsh", label: "تخفيف الهمز المتطرف وقفاً لهشام" };
      }
      return null;
    }
    return null;
  }

  // موازنة أسطر طبقة الرواية لتبقى 15 سطراً داخل الإطار بدون أي قص أو سكرول
  function fitRiwayahBoxLines(rwBox) {
    if (!rwBox) return;
    rwBox.style.removeProperty("--page-font-size");
    const rows = Array.from(rwBox.querySelectorAll(".qcf-line-row"));
    if (!rows.length) return;
    rows.forEach((r) => r.style.removeProperty("font-size"));

    const availW = rwBox.clientWidth - 2;
    const availH = rwBox.clientHeight;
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
      rwBox.style.setProperty("--page-font-size", (curPx / scale).toFixed(2) + "px");
    }

    const slider = document.getElementById("mushafSlider");
    if (!slider?.classList.contains("vscroll-mode") && rwBox.scrollHeight > availH + 2) {
      const ratioH = rwBox.scrollHeight / availH;
      curPx = Math.max(10.5, (curPx / ratioH) * 0.98);
      rwBox.style.setProperty("--page-font-size", (curPx / scale).toFixed(2) + "px");
    }

    rows.forEach((row) => {
      if (row.scrollWidth > availW) {
        const rowPx = parseFloat(getComputedStyle(row).fontSize) || curPx;
        const fitted = Math.max(10, (rowPx * (availW / row.scrollWidth)) * 0.985);
        row.style.fontSize = fitted.toFixed(2) + "px";
      }
    });
  }

  function tokenizeRiwayahVerseText(txt) {
    return String(txt || "")
      .replace(/[\u06DD\uFD3E\uFD3F]/g, " ")
      .replace(/[٠-٩0-9]+/g, " ")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
  }

  async function renderRiwayahIntoPageEl(pageEl) {
    if (!pageEl || activeRiwayahKey === "hafs") return;
    if (!activeRiwayahIsUsoolMode && !activeRiwayahData) return;
    const p = Number(pageEl.dataset.page || 0);
    if (!p) return;
    const frame = pageEl.querySelector(".mushaf-page-frame");
    const origBox = pageEl.querySelector(".page-lines-box:not(.tajweed-lines-box):not(.riwayah-lines-box)");
    if (!frame || !origBox) return;

    const sig = activeRiwayahKey + "_" + p + (activeRiwayahIsUsoolMode ? "_usool" : "_v74");
    let rwBox = frame.querySelector(".riwayah-lines-box");
    if (rwBox && rwBox.dataset.renderedSig === sig) {
      requestAnimationFrame(() => fitRiwayahBoxLines(rwBox));
      return;
    }

    const info = findRiwayahByKey(activeRiwayahKey);
    const fontLoaded = !activeRiwayahIsUsoolMode && info ? loadedFontsSet.has(info.riwayah.fontName) : false;
    const fontStack = activeRiwayahIsUsoolMode
      ? origBox.style.fontFamily
      : (fontLoaded ? ("'" + info.riwayah.fontName + "', 'Amiri Quran', serif") : "'Amiri Quran', 'Amiri', serif");

    const cloned = origBox.cloneNode(true);
    cloned.classList.add("riwayah-lines-box");
    if (!activeRiwayahIsUsoolMode) cloned.style.fontFamily = fontStack;
    cloned.dataset.renderedSig = sig;

    const pageDiffs = [];

    // تجميع كلمات الصفحة المنطوقة مرتبةً حسب كل سورة موجودة في هذه الصفحة
    const surahWordElsMap = new Map();
    const allSpokenEls = [];
    cloned.querySelectorAll(".qcf-word").forEach((wordEl) => {
      const isPause = wordEl.classList.contains("is-pause-mark");
      const isEnd = wordEl.dataset.wend === "1" && !isPause;
      if (isEnd) {
        wordEl.classList.add("rw-end-qcf");
        wordEl.style.fontFamily = origBox.style.fontFamily;
        return;
      }
      if (isPause) {
        if (!activeRiwayahIsUsoolMode) wordEl.textContent = (wordEl.dataset.wtext || "").trim();
        wordEl.style.color = "var(--mushaf-accent)";
        return;
      }
      const vk = wordEl.dataset.vkey || "";
      const sNum = Number(vk.split(":")[0] || 0);
      if (!sNum) return;
      if (!surahWordElsMap.has(sNum)) surahWordElsMap.set(sNum, []);
      surahWordElsMap.get(sNum).push(wordEl);
      allSpokenEls.push(wordEl);
    });

    if (activeRiwayahIsUsoolMode) {
      // وضع إبراز أصول القراءة للروايات الـ 12 (مع الحفاظ التام على نص QCF الأصلي بدون تغيير حرف واحد)
      for (let i = 0; i < allSpokenEls.length; i++) {
        const el = allSpokenEls[i];
        const hafsText = (el.dataset.wtext || "").trim();
        const nextText = (allSpokenEls[i + 1]?.dataset?.wtext || "").trim();
        const diff = classifyUsoolPositionForRiwayah(hafsText, nextText, activeRiwayahKey);
        if (diff) {
          el.classList.add("rw-diff-word", diff.cls);
          el.dataset.diffLabel = diff.label;
          el.dataset.hafsOrig = hafsText;
          el.dataset.rwWord = hafsText;
          pageDiffs.push({ vk: el.dataset.vkey, rwWord: hafsText, hafsWord: hafsText, cls: diff.cls, label: diff.label });
        }
      }
    } else {
      // وضع المصحف النصي الكامل للروايات الثمان — بمحاذاة ذكية على مستوى كلمات السورة بلا أي ترحيل آيات!
      surahWordElsMap.forEach((els, sNum) => {
        const surahArr = activeRiwayahData.surahs?.[String(sNum)];
        const rwStream = getFlattenedSurahRwWords(activeRiwayahKey, sNum, surahArr);
        const hafsTexts = els.map((el) => (el.dataset.wtext || "").trim());
        const firstAyah = Number((els[0]?.dataset?.vkey || "1:1").split(":")[1] || 1);
        const totalAyat = (typeof SURAHS !== "undefined" ? SURAHS.find((x) => x.n === sNum)?.ayat : 0) || (Array.isArray(surahArr) ? surahArr.length : 20);

        let rwCur = findBestStartInSurahStream(hafsTexts, rwStream, firstAyah, totalAyat);

        for (let i = 0; i < els.length; i++) {
          const wordEl = els[i];
          const hafsText = hafsTexts[i];
          let rwWord = hafsText;
          let matchedOk = false;

          if (rwCur >= 0 && rwStream.length) {
            let bestOff = -1;
            let bestSc = 0;
            for (let off = 0; off <= 3; off++) {
              if (rwCur + off >= rwStream.length) break;
              const sc = wordAlignScore(hafsText, rwStream[rwCur + off]);
              if (sc > bestSc) {
                bestSc = sc;
                bestOff = off;
                if (sc >= 2.5) break;
              }
            }
            if (bestOff >= 0 && bestSc >= 1.1) {
              rwWord = rwStream[rwCur + bestOff];
              rwCur = rwCur + bestOff + 1;
              matchedOk = true;
            }
          }

          wordEl.textContent = rwWord;
          wordEl.style.fontFamily = fontStack;

          if (matchedOk) {
            const nextRwWord = (rwCur >= 0 && rwCur < rwStream.length) ? rwStream[rwCur] : "";
            const diff = classifyWordDiffVsHafs(rwWord, hafsText, activeRiwayahKey, nextRwWord);
            if (diff) {
              wordEl.classList.add("rw-diff-word", diff.cls);
              wordEl.dataset.diffLabel = diff.label;
              wordEl.dataset.hafsOrig = hafsText;
              wordEl.dataset.rwWord = rwWord;
              pageDiffs.push({ vk: wordEl.dataset.vkey, rwWord, hafsWord: hafsText, cls: diff.cls, label: diff.label });
            }
          }
        }
      });
    }

    pageDiffsRegistry.set(p, pageDiffs);

    cloned.addEventListener("click", (e) => {
      const diffEl = e.target.closest(".rw-diff-word");
      if (diffEl) {
        e.stopPropagation();
        const rwShort = info?.riwayah?.short || "الرواية";
        if (activeRiwayahIsUsoolMode) {
          notify("📖 " + rwShort + ": «" + diffEl.dataset.rwWord + "» • (" + diffEl.dataset.diffLabel + ")");
        } else {
          notify("📖 " + rwShort + ": «" + diffEl.dataset.rwWord + "»  ⇄  حفص: «" + diffEl.dataset.hafsOrig + "» • (" + diffEl.dataset.diffLabel + ")");
        }
      }
    });

    if (rwBox) rwBox.replaceWith(cloned);
    else origBox.insertAdjacentElement("afterend", cloned);

    requestAnimationFrame(() => fitRiwayahBoxLines(cloned));
  }

  function syncDarkFlagForQiraat() {
    const cur = localStorage.getItem("tilawat_mushaf_theme") || "cream";
    const isDark = ["night", "midnight", "amoled"].includes(cur);
    document.getElementById("mushafApp")?.setAttribute("data-dark-paper", isDark ? "1" : "0");
  }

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
      activeRiwayahIsUsoolMode = false;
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
    if (!found) return false;

    if (typeof window.setTajweedMode === "function") window.setTajweedMode(false, true);
    if (typeof hifzActive !== "undefined" && hifzActive && typeof setHifzModeActive === "function") setHifzModeActive(false);

    if (found.riwayah.hasMushafText) {
      let data = await getLoadedRiwayahMushaf(key);
      if (!data) {
        if (!allowOnline) return false;
        try {
          data = await loadRiwayahOnlineForBrowse(found.riwayah);
        } catch {
          if (!silent) notify("تعذر فتح المصحف أونلاين — تأكد من الاتصال بالإنترنت.");
          return false;
        }
      }
      if (!data) return false;
      await loadRiwayahFont(found.riwayah);
      activeRiwayahData = data;
      activeRiwayahIsUsoolMode = false;
    } else {
      // للروايات الـ 12 الأخرى: فتح المصحف الكامل بوضع إبراز أصول الرواية الملون + قرائها
      activeRiwayahData = null;
      activeRiwayahIsUsoolMode = true;
    }

    activeRiwayahKey = key;
    localStorage.setItem(ACTIVE_RIWAYAH_KEY, key);

    app?.classList.add("riwayah-active");
    hdrBtn?.classList.add("rw-on");
    if (hdrBtn) {
      const sp = hdrBtn.querySelector("span");
      if (sp) sp.textContent = found.riwayah.short;
    }

    if (banner) {
      const modeTag = activeRiwayahIsUsoolMode
        ? " (إبراز الأصول)"
        : (downloadedRiwayatSet.has(key) ? " (أوفلاين ✓)" : " (أونلاين 🌐)");
      document.getElementById("activeRiwayahBannerTxt").textContent = "📖 مصحف " + found.riwayah.name + modeTag;
      banner.classList.remove("hidden");
    }

    renderBottomLegendBarForRiwayah(found.riwayah);
    syncRiwayahRecitersToMainBar(found.riwayah);

    document.querySelectorAll(".mushaf-page[data-page]").forEach((el) => renderRiwayahIntoPageEl(el));
    if (!silent) {
      notify(activeRiwayahIsUsoolMode
        ? ("📖 تم فتح مصحف أصول رواية " + found.riwayah.name + " (604 صفحة + قراء الرواية) ✓")
        : ("📖 تم فتح مصحف " + found.riwayah.name + " بمحاذاة دقيقة وتلوين الاختلافات الحقيقية فقط ✓"));
    }
    return true;
  }

  `;

const USOOL_CARD_V74 = String.raw`    const isCurrentUsool = activeRiwayahKey === riwayah.key;
    const pdfSearchUrl = "https://archive.org/search?query=" + encodeURIComponent("مصحف " + riwayah.name + " pdf");
    box.innerHTML =
      '<div class="qiraat-dl-row">' +
        '<div style="flex:1; min-width:170px;">' +
          '<strong style="color:var(--gold); font-size:13px;">📖 مصحف أصول رواية ' + safeEsc(riwayah.name) + ' (604 صفحة أوفلاين)</strong>' +
          '<div style="font-size:11px; color:var(--ui-muted); line-height:1.55;">يعرض المصحف الكامل أوفلاين مع تلوين مواضع أصول الرواية (المدود، الإمالة، الصلة، السكت، الإدغام) + قراء الرواية في المشغل.</div>' +
        '</div>' +
        '<div style="display:flex; gap:6px; flex-wrap:wrap;">' +
          (isCurrentUsool
            ? '<span class="qiraat-mode-badge ayah">مفتوح الآن ✓</span>'
            : '<button type="button" class="qiraat-dl-cta green" id="btnOpenUsoolMushaf">📖 فتح المصحف الملون الآن</button>') +
          '<a href="' + pdfSearchUrl + '" target="_blank" rel="noopener" class="qiraat-dl-cta gold" style="text-decoration:none;">📕 مصحف مطبوع PDF ↗</a>' +
        '</div>' +
      '</div>';
    document.getElementById("btnOpenUsoolMushaf")?.addEventListener("click", async () => {
      const ok = await activateRiwayahMushaf(riwayah.key, false, true);
      if (ok) closeTenQiraatModal();
    });
  }`;

const LEGEND_CSS_FIX_V74 = String.raw`
      /* إصلاح عدم قص النصوص في شريط دليل الألوان السفلي + رفعه فوق شريط الصفحات */
      #mushafApp:not(.controls-hidden) .rw-bottom-legend-bar {
        bottom: calc(68px + env(safe-area-inset-bottom, 0px)) !important;
      }
      .rw-bottom-legend-bar .rw-legend-grid {
        display: flex !important;
        flex-wrap: wrap !important;
        gap: 6px 10px !important;
        justify-content: flex-start !important;
      }
      .rw-bottom-legend-bar .rw-legend-chip {
        white-space: nowrap !important;
        overflow: visible !important;
        text-overflow: clip !important;
        font-size: 11px !important;
      }
`;

patchFile("js/mushaf/mushaf-qiraat.js", (code) => {
  // 1) استبدال كامل القسم 5 و 6 بالمحرك المصحّح v74
  const startMarker = "// ================= 5. مقارنة ذكية بين كلمة الرواية وكلمة حفص وتلوين الاختلافات =================";
  const endMarker = "// ================= 7. نافذة «دليل الرواية والاختلافات عن حفص في الصفحة الحالية» =================";
  const sIdx = code.indexOf(startMarker);
  const eIdx = code.indexOf(endMarker);
  if (sIdx === -1 || eIdx === -1 || eIdx <= sIdx) {
    throw new Error("لم يتم العثور على القسم 5..7 في mushaf-qiraat.js");
  }
  code = code.slice(0, sIdx) + ALIGNED_ENGINE_V74 + code.slice(eIdx);

  // 2) إضافة زر فتح المصحف الملون للروايات الـ 12 الأخرى داخل renderMushafDownloadCard
  const reFallbackCard = /    box\.innerHTML =\s*'<div class="qiraat-dl-row">'[\s\S]*?المصحف النصي الرقمي الملون متاح للروايات الثمان[\s\S]*?  \}/;
  if (reFallbackCard.test(code)) {
    code = code.replace(reFallbackCard, USOOL_CARD_V74);
  }

  // 3) إصلاح مراقب الصفحات (MutationObserver) ليعمل في وضع الأصول أيضاً
  code = code.replace(
    'if (activeRiwayahKey === "hafs" || !activeRiwayahData) return;',
    'if (activeRiwayahKey === "hafs" || (!activeRiwayahData && !activeRiwayahIsUsoolMode)) return;'
  );

  // 4) إصلاح شريط دليل الألوان السفلي لمنع قص النصوص أو تداخله مع شريط الصفحات
  if (!code.includes("إصلاح عدم قص النصوص في شريط دليل الألوان السفلي")) {
    code = code.replace(
      "      /* الشريط العائم للرواية النشطة + زر الدليل */",
      LEGEND_CSS_FIX_V74 + "\n      /* الشريط العائم للرواية النشطة + زر الدليل */"
    );
  }

  return code;
});

// ============================================================================
// 2. رفع إصدار الكاش والتحديث الحي إلى v74
// ============================================================================
patchFile("sw.js", (code) => code.replace(/tilawat-app-shell-v\d+/, "tilawat-app-shell-v74"));
patchFile("ota/version.json", (code) => {
  const vj = JSON.parse(code);
  vj.version = "v74";
  vj.notes = "إصلاح محاذاة مصاحف القراءات العشر بدون أي ترحيل آيات + تلوين دقيق للاختلافات الحقيقية فقط + تفعيل المصحف الملون لجميع الـ 20 رواية";
  return JSON.stringify(vj, null, 2) + "\n";
});

console.log("🎉 تم تنفيذ إصلاح محاذاة القراءات العشر وتفعيل الـ 20 رواية (v74) بنجاح 100%!");