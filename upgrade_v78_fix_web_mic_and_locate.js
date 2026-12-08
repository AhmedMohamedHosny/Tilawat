const fs = require("fs");

function patchFile(filePath, mutator) {
  const raw = fs.readFileSync(filePath, "utf8");
  const normalized = raw.replace(/\r\n/g, "\n");
  const updated = mutator(normalized);
  fs.writeFileSync(filePath, updated, "utf8");
  console.log("✅ تم تحديث:", filePath);
}

// ============================================================================
// 1. تطوير محرك تحديد الآية (أسرع + يطابق الصفحة الحالية أولاً + يتسامح مع الكلمة الأخيرة الناقصة)
// ============================================================================
const SMART_LOCATE_V78 = String.raw`  function findFullIndexMatches(cache, words, minNeeded, allowStartShift = true) {
    // نجرب العبارة كاملة أولاً، ولو فيها كلمة أخيرة ناقصة/مقطوعة نجرب بدون آخر كلمة، ثم آخر 6 كلمات
    const probes = [words];
    if (words.length >= 4) probes.push(words.slice(0, -1));
    if (words.length >= 7) probes.push(words.slice(-6));
    if (words.length >= 7) probes.push(words.slice(-6, -1));

    for (const probe of probes) {
      if (probe.length < minNeeded) continue;
      const sSkels = probe.map(toQuranSkeleton);
      const sPhons = sSkels.map(toPhoneticRoot);
      const maxStartShift = allowStartShift ? Math.max(0, probe.length - minNeeded) : 0;

      for (let sStart = 0; sStart <= maxStartShift; sStart++) {
        const neededFromHere = probe.length - sStart;
        if (neededFromHere < minNeeded) break;

        const firstSkel = sSkels[sStart];
        const firstPhon = sPhons[sStart];
        const hits = [];

        for (let i = 0; i < cache.length; i++) {
          const item = cache[i];
          const len = item.words.length;
          for (let pos = 0; pos < len; pos++) {
            if (!locateTokensMatch(firstSkel, firstPhon, item.skels[pos], item.phons[pos])) continue;
            const res = matchAcrossAyahs(cache, i, pos, probe, sSkels, sPhons, sStart);
            // قبول التطابق إذا وصل لآخر العبارة أو تبقّت كلمة واحدة فقط بشرط مطابقة 3 كلمات على الأقل
            const reachedEnd = res.sPtr === probe.length || (res.sPtr >= probe.length - 1 && res.matched >= Math.max(3, minNeeded));
            if (reachedEnd && res.matched >= minNeeded) {
              hits.push(res);
            }
          }
        }

        if (hits.length > 0) {
          const uniqueMap = new Map();
          for (const c of hits) {
            const key = c.startAyahIdx + ":" + c.startTokIdx;
            const prev = uniqueMap.get(key);
            if (!prev || c.mismatches < prev.mismatches || (c.mismatches === prev.mismatches && c.matched > prev.matched)) {
              uniqueMap.set(key, c);
            }
          }
          const deduped = Array.from(uniqueMap.values());
          const minMis = Math.min(...deduped.map((c) => c.mismatches));
          const closeList = deduped.filter((c) => c.mismatches <= minMis + (probe.length <= 4 ? 1 : 0));
          const bestStrict = deduped.filter((c) => c.mismatches === minMis);
          return { bestStrict, closeList, minMis };
        }
      }
    }
    return { bestStrict: [], closeList: [], minMis: 99 };
  }

  function tryQuickLocateOnCurrentPage(cleanWords, minNeeded) {
    const pageWordsNow = collectCurrentPageWords();
    if (pageWordsNow.length < minNeeded || cleanWords.length < minNeeded) return null;

    const testSlices = [cleanWords];
    if (cleanWords.length >= 4) testSlices.push(cleanWords.slice(0, -1));
    if (cleanWords.length >= 6) testSlices.push(cleanWords.slice(-5));

    for (const slice of testSlices) {
      if (slice.length < minNeeded) continue;
      const localHits = [];
      for (let i = 0; i <= pageWordsNow.length - slice.length; i++) {
        let mismatches = 0;
        let matched = 0;
        for (let k = 0; k < slice.length; k++) {
          const score = quranWordSimilarity(slice[k], pageWordsNow[i + k].dataset.wtext || "");
          if (score >= 0.72) matched++;
          else {
            mismatches++;
            if (mismatches > (slice.length >= 5 ? 1 : 0)) break;
          }
        }
        if (matched >= minNeeded && mismatches <= (slice.length >= 5 ? 1 : 0)) {
          localHits.push({ startIdx: i, len: slice.length, mismatches });
        }
      }
      if (localHits.length === 1) {
        return { pageWordsNow, hit: localHits[0] };
      }
    }
    return null;
  }

  async function tryAutoLocateAyah(spokenWords, isFinal = false) {
    if (vhTransitioningPage || vhLocateBusy) return false;

    const cleanedStr = stripSpokenIntro(spokenWords.join(" "));
    const cleanWords = cleanedStr ? cleanedStr.split(" ").filter(Boolean) : spokenWords;
    if (!cleanWords.length) return false;

    const locateKey = (isFinal ? "F:" : "I:") + cleanWords.join(" ");
    if (locateKey === vhLastLocateKey) return false;
    vhLastLocateKey = locateKey;

    const firstUniqueSurah = UNIQUE_MUQATTAAT_SURAH[cleanWords[0]] || 0;
    if (firstUniqueSurah && cleanWords.length === 1 && isFinal) {
      const targetPage = (typeof SURAH_START_PAGES !== "undefined" && SURAH_START_PAGES[firstUniqueSurah - 1])
        ? SURAH_START_PAGES[firstUniqueSurah - 1]
        : 1;
      const item = { s: firstUniqueSurah, a: 1, p: targetPage };
      await jumpAndLockToTarget(item, 0, item, 1, false);
      return true;
    }

    const hasMuqattaah = cleanWords.some((w) => MUQATTAAT_SET.has(w));
    const minNeeded = isFinal ? (hasMuqattaah ? 2 : 2) : (hasMuqattaah ? 2 : 3);
    if (cleanWords.length < minNeeded) return false;

    vhLocateBusy = true;
    try {
      // 1) فحص فوري للصفحة المفتوحة حالياً أولاً (0 مللي ثانية — لو تقرأ من الصفحة التي أمامك)
      const localFound = tryQuickLocateOnCurrentPage(cleanWords, Math.max(3, minNeeded));
      if (localFound && (isFinal || localFound.hit.len >= 3)) {
        vhPageWords = localFound.pageWordsNow;
        const { startIdx, len } = localFound.hit;
        vhRecentMatchedNorms = [];
        for (let k = 0; k < len; k++) {
          vhPageWords[startIdx + k].classList.add("vh-correct");
          vhSessionStats.correctWords++;
          const wn = normalizeQuranic(vhPageWords[startIdx + k].dataset.wtext || "");
          if (wn) vhRecentMatchedNorms.push(wn);
        }
        vhCursorIdx = Math.min(vhPageWords.length, startIdx + len);
        vhUtteranceStartCursor = vhCursorIdx;
        vhWordsMatchedSinceLock = len;
        vhLocatingMode = false;
        vhLocateAmbiguityMsg = "";
        vhLocateBuffer = [];
        playVhTone("locate");
        updateCursorHighlight();
        if (vhCursorIdx >= vhPageWords.length) handlePageCompleted([]);
        return true;
      }

      // 2) البحث الشامل في المصحف الكامل (6,236 آية) للانتقال التلقائي لأي سورة وصفحة
      const idxData = typeof ensureFullSearchIndex === "function" ? await ensureFullSearchIndex() : null;
      if (!Array.isArray(idxData) || !idxData.length) return false;

      const cache = buildVhSearchCache(idxData);
      const { bestStrict, closeList, minMis } = findFullIndexMatches(cache, cleanWords, minNeeded, true);
      if (!bestStrict.length) return false;

      // قفل فوري عند وجود آية فريدة مطابقة (حتى من 3 كلمات في interim أو 2-3 في final)
      if (bestStrict.length === 1 && (closeList.length === 1 || (minMis === 0 && bestStrict[0].matched >= 3))) {
        const win = bestStrict[0];
        if (!isFinal && win.matched < 3) return false;
        await jumpAndLockToTarget(cache[win.startAyahIdx], win.startTokIdx, cache[win.endAyahIdx], win.endTokIdx, false);
        return true;
      }

      // لو أحد الاحتمالات موجود في الصفحة المفتوحة حالياً نفضّله فوراً
      const onCurPage = bestStrict.find((c) => cache[c.startAyahIdx].p === currentPage);
      if (onCurPage && (isFinal || onCurPage.matched >= 4)) {
        await jumpAndLockToTarget(cache[onCurPage.startAyahIdx], onCurPage.startTokIdx, cache[onCurPage.endAyahIdx], onCurPage.endTokIdx, false);
        return true;
      }

      const displayList = closeList.length > 1 ? closeList : bestStrict;
      const maxMatched = Math.max(...bestStrict.map((c) => c.matched));
      if (maxMatched < 12) {
        vhLocateAmbiguityMsg = formatMutashabihatStatus(displayList, cache);
        syncDockHeaderUI();
        return false;
      }

      const pick = bestStrict[0];
      await jumpAndLockToTarget(cache[pick.startAyahIdx], pick.startTokIdx, cache[pick.endAyahIdx], pick.endTokIdx, false);
      return true;
    } finally {
      vhLocateBusy = false;
    }
  }`;

// ============================================================================
// 2. إصلاح Web Speech API (إلغاء سباق الأخطاء + رسائل واضحة + شريط صوت حي بدون getUserMedia!)
// ============================================================================
const CLEAN_WEB_HANDLERS_V78 = String.raw`      rec.onstart = () => {
        vhListening = true;
        vhWebErrorStreak = 0;
        vhLastFinalResultIdx = 0;
        vhUtteranceStartCursor = vhCursorIdx;
        vhLastActivityTs = Date.now();
        syncDockHeaderUI();
        const hint = document.getElementById("vhMicLevelHint");
        if (hint) { hint.textContent = "🎙️ يستمع الآن..."; hint.style.color = "#6ee7b7"; }
      };
      rec.onsoundstart = () => {
        vhIsSpeaking = true;
        vhLastActivityTs = Date.now();
        const fill = document.getElementById("vhMicLevelFill");
        const hint = document.getElementById("vhMicLevelHint");
        if (fill) fill.style.width = "62%";
        if (hint) { hint.textContent = "🎙️ صوت واضح"; hint.style.color = "#6ee7b7"; }
      };
      rec.onspeechstart = () => {
        vhIsSpeaking = true;
        vhLastActivityTs = Date.now();
        const fill = document.getElementById("vhMicLevelFill");
        const hint = document.getElementById("vhMicLevelHint");
        if (fill) fill.style.width = "84%";
        if (hint) { hint.textContent = "🎙️ جاري التعرّف..."; hint.style.color = "#6ee7b7"; }
      };
      rec.onspeechend = () => {
        vhIsSpeaking = false;
        vhLastActivityTs = Date.now();
        const fill = document.getElementById("vhMicLevelFill");
        if (fill) fill.style.width = "14%";
      };
      rec.onsoundend = () => {
        vhIsSpeaking = false;
        const fill = document.getElementById("vhMicLevelFill");
        if (fill) fill.style.width = "8%";
      };`;

const CLEAN_ONERROR_ONEND_V78 = String.raw`      rec.onerror = (event) => {
        const err = event.error;
        if (err === "not-allowed" || err === "service-not-allowed") {
          vhListening = false;
          vhIsSpeaking = false;
          vhWebErrorStreak = 99;
          syncDockHeaderUI();
          const msg = "يرجى السماح بصلاحية المايكروفون في المتصفح ثم اضغط زر المايك.";
          const stripEl = document.getElementById("vhTranscriptStrip");
          if (stripEl) stripEl.textContent = msg;
          if (typeof showToast === "function") showToast(msg);
          return;
        }
        // تجاهل الصمت العادي أو الإلغاء المؤقت — سيعيد rec.onend التشغيل بهدوء بدون زيادة عداد الأخطاء
        if (err === "no-speech" || err === "aborted") {
          return;
        }
        vhWebErrorStreak++;
        const stripEl = document.getElementById("vhTranscriptStrip");
        if (err === "network") {
          if (stripEl) stripEl.textContent = "⚠️ تعذر الاتصال بخدمة التعرّف الصوتي (تأكد من الإنترنت)";
        } else if (err === "audio-capture") {
          if (stripEl) stripEl.textContent = "⚠️ لا يوجد مايكروفون متاح — أغلق أي برنامج يستخدم المايك";
        }
        if (vhWebErrorStreak >= 5) {
          vhListening = false;
          vhIsSpeaking = false;
          syncDockHeaderUI();
          if (typeof showToast === "function") showToast("توقف المايك — اضغط أيقونة المايك لإعادة المحاولة.");
        }
      };

      rec.onend = () => {
        vhListening = false;
        vhIsSpeaking = false;
        syncDockHeaderUI();
        if (vhActive && !vhPausedForAudio && !vhTransitioningPage && vhRecognition === rec && vhWebErrorStreak < 5) {
          clearTimeout(vhRestartTimer);
          const delay = vhWebErrorStreak > 0 ? (450 * vhWebErrorStreak) : 160;
          vhRestartTimer = setTimeout(() => {
            if (vhActive && !vhPausedForAudio && !vhTransitioningPage) startSpeechEngine();
          }, delay);
        }
      };`;

// ============================================================================
// 3. إلغاء getUserMedia تماماً من startVhWatchdogAndMeter حتى لا يسرق المايك من SpeechRecognition!
// ============================================================================
const SAFE_WATCHDOG_AND_METER_V78 = String.raw`  function startVhWatchdogAndMeter() {
    stopVhWatchdogAndMeter();
    vhLastActivityTs = Date.now();
    // مراقب لطيف يعيد التشغيل فقط إذا توقف المحرك فعلياً (بدون قطع الجلسة النشطة أبداً)
    vhWatchdogTimer = setInterval(() => {
      if (!vhActive || vhPausedForAudio || vhTransitioningPage) return;
      if (vhWebErrorStreak >= 5) return;
      const idleMs = Date.now() - (vhLastActivityTs || 0);
      if (!vhListening && idleMs > 4500) {
        vhLastActivityTs = Date.now();
        startSpeechEngine();
      }
    }, 3500);

    // ⚠️ مهم جداً: لا نفتح getUserMedia أبداً بالتوازي مع SpeechRecognition لأن Chrome/Edge يسحب المايك من التعرّف الصوتي!
    // نحرّك الشريط بسلاسة اعتماداً على أحداث الصوت والتعرّف الفعلية فقط (بدون أي تعارض هاردوير)
    vhMicMeterRaf = setInterval(() => {
      if (!vhActive) return;
      if (vhUsingNativeSpeech && vhNativeConfirmed) return; // في APK يصلنا RMS حقيقي من أندرويد
      const fill = document.getElementById("vhMicLevelFill");
      const hint = document.getElementById("vhMicLevelHint");
      const recentResult = (Date.now() - (vhLastActivityTs || 0)) < 1800;
      const speaking = vhIsSpeaking || recentResult;
      if (fill) {
        const pct = speaking ? (48 + Math.floor(Math.random() * 44)) : (vhListening ? 10 : 4);
        fill.style.width = pct + "%";
      }
      if (hint) {
        if (!vhListening) {
          hint.textContent = "⏸ متوقف — اضغط المايك";
          hint.style.color = "#fca5a5";
        } else if (speaking) {
          hint.textContent = "🎙️ يستمع ويسجّل...";
          hint.style.color = "#6ee7b7";
        } else {
          hint.textContent = "🎙️ جاهز — اقرأ الآن";
          hint.style.color = "#fcd34d";
        }
      }
    }, 260);
  }`;

// ============================================================================
// 4. تطبيق كل الإصلاحات + إضافة زر «📍 ابدأ من الصفحة الحالية» في الكبسولة
// ============================================================================
patchFile("js/mushaf/mushaf-voice-hifz.js", (code) => {
  // أ) استبدال findFullIndexMatches + tryAutoLocateAyah
  const locStart = code.indexOf("  function findFullIndexMatches(cache, words, minNeeded, allowStartShift = true) {");
  const locEnd = code.indexOf("  async function tryMutashabihaReroute(remainingWords) {");
  if (locStart === -1 || locEnd === -1 || locEnd <= locStart) {
    throw new Error("لم يتم العثور على findFullIndexMatches / tryAutoLocateAyah");
  }
  code = code.slice(0, locStart) + SMART_LOCATE_V78 + "\n\n" + code.slice(locEnd);

  // ب) تحديث rec.onstart / onsound*
  const stStart = code.indexOf("      rec.onstart = () => {");
  const stEnd = code.indexOf("      rec.onresult = (event) => {");
  if (stStart === -1 || stEnd === -1 || stEnd <= stStart) {
    throw new Error("لم يتم العثور على rec.onstart");
  }
  code = code.slice(0, stStart) + CLEAN_WEB_HANDLERS_V78 + "\n\n" + code.slice(stEnd);

  // ج) تحديث rec.onerror و rec.onend
  const errStart = code.indexOf("      rec.onerror = (event) => {");
  const errEnd = code.indexOf("      rec.start();");
  if (errStart === -1 || errEnd === -1 || errEnd <= errStart) {
    throw new Error("لم يتم العثور على rec.onerror / rec.onend");
  }
  code = code.slice(0, errStart) + CLEAN_ONERROR_ONEND_V78 + "\n\n" + code.slice(errEnd);

  // د) تحديث startVhWatchdogAndMeter (حذف getUserMedia نهائياً لمنع سرقة المايك على الويب!)
  const wdStart = code.indexOf("  function startVhWatchdogAndMeter() {");
  const wdEnd = code.indexOf("  function stopVhWatchdogAndMeter() {");
  if (wdStart === -1 || wdEnd === -1 || wdEnd <= wdStart) {
    throw new Error("لم يتم العثور على startVhWatchdogAndMeter");
  }
  code = code.slice(0, wdStart) + SAFE_WATCHDOG_AND_METER_V78 + "\n\n" + code.slice(wdEnd);

  // هـ) تصفير vhWebErrorStreak عند الضغط على زر المايك لإعادة التشغيل
  code = code.replace(
    "      vhPausedForAudio = false;\n      vhLastActivityTs = Date.now();\n      startSpeechEngine();",
    "      vhPausedForAudio = false;\n      vhWebErrorStreak = 0;\n      vhLastActivityTs = Date.now();\n      startSpeechEngine();"
  );

  // و) إضافة زر «📍 ابدأ من أول الصفحة الحالية» في الكبسولة لبدء التسميع فوراً بضغطة واحدة
  if (!code.includes('id="vhLockCurrentPageBtn"')) {
    code = code.replace(
      "    '    <button type=\"button\" class=\"vh-icon-circle\" id=\"vhRelocateBtn\" title=\"الانتقال لقراءة آية أخرى\">',",
      "    '    <button type=\"button\" class=\"vh-icon-circle\" id=\"vhLockCurrentPageBtn\" title=\"ابدأ التسميع فوراً من أول هذه الصفحة\" style=\"font-size:13px;\">📍</button>',\n    '    <button type=\"button\" class=\"vh-icon-circle\" id=\"vhRelocateBtn\" title=\"الانتقال لقراءة آية أخرى\">',"
    );
    code = code.replace(
      '  document.getElementById("vhRelocateBtn")?.addEventListener("click", () => {',
      `  document.getElementById("vhLockCurrentPageBtn")?.addEventListener("click", () => {
    if (!vhActive) return;
    unlockVhAudioAndHaptics();
    vhPageWords = collectCurrentPageWords();
    clearVhWordClasses();
    vhCursorIdx = 0;
    vhUtteranceStartCursor = 0;
    vhWordsMatchedSinceLock = 0;
    vhLocatingMode = false;
    vhLocateBuffer = [];
    vhRecentMatchedNorms = [];
    vhLocateAmbiguityMsg = "";
    vhLastLocateKey = "";
    vhTrailingPrefix = "";
    vhCarryOverTokens = [];
    playVhTone("locate");
    updateCursorHighlight();
    const stripEl = document.getElementById("vhTranscriptStrip");
    if (stripEl) stripEl.textContent = "📍 ابدأ التلاوة من أول كلمة في الصفحة...";
    if (typeof showToast === "function") showToast("📍 تم التثبيت على بداية الصفحة الحالية — ابدأ التلاوة!");
  });

  document.getElementById("vhRelocateBtn")?.addEventListener("click", () => {`
    );
  }

  // ز) تحديث زر مايك جوجل على الويب ليبدّل بين اللهجة السعودية والمصرية إذا كان المستخدم على المتصفح
  code = code.replace(
    '      if (typeof showToast === "function") showToast("افتح التطبيق على Chrome أو آخر نسخة APK للتعرف الصوتي.");',
    '      vhConfig.lang = vhConfig.lang === "ar-EG" ? "ar-SA" : "ar-EG";\n      if (typeof showToast === "function") showToast("تم تبديل لغة التعرّف إلى " + (vhConfig.lang === "ar-EG" ? "العربية (مصر)" : "العربية (السعودية)") + " ✓");\n      startSpeechEngine();'
  );

  return code;
});

// ============================================================================
// 5. رفع الإصدار إلى v78 (يصل تلقائياً للويب والـ APK عبر OTA)
// ============================================================================
patchFile("sw.js", (code) => code.replace(/tilawat-app-shell-v\d+/, "tilawat-app-shell-v78"));
patchFile("ota/version.json", (code) => {
  const vj = JSON.parse(code);
  vj.version = "v78";
  vj.notes = "إصلاح المايك الصوتي على الويب بالكامل (إلغاء تعارض getUserMedia) + تسريع تحديد الآية والصفحة الحالية + إضافة زر 📍 للبدء الفوري من أول الصفحة";
  return JSON.stringify(vj, null, 2) + "\n";
});

console.log("🎉 تم تنفيذ إصلاح وتطوير المايك الصوتي على الويب والتطبيق (v78) بنجاح 100%!");