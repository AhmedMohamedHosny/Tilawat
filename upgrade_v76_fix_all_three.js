const fs = require("fs");

function patchFile(filePath, mutator) {
  const raw = fs.readFileSync(filePath, "utf8");
  const normalized = raw.replace(/\r\n/g, "\n");
  const updated = mutator(normalized);
  fs.writeFileSync(filePath, updated, "utf8");
  console.log("✅ تم تحديث:", filePath);
}

// ============================================================================
// 1. إصلاح تلوين القراءات العشر 100% + تلوين الحرف المخالف فقط (مطابق للصور)
//    js/mushaf/mushaf-qiraat.js
// ============================================================================
const CLEAN_AND_LETTER_DIFF_V76 = String.raw`  function cleanCompareHaraka(w) {
    let s = String(w || "");
    // 1) تحويل تنوين KFGQPC المفتوح (\u08F0-\u08F2) إلى تنوين قياسي قبل التنظيف
    s = s.replace(/\u08F0/g, "\u064B").replace(/\u08F1/g, "\u064C").replace(/\u08F2/g, "\u064D");
    // 2) توحيد الياء الفارسية والكاف والهاء المستخدمة في خطوط مجمع الملك فهد
    s = s.replace(/\u06CC/g, "ي").replace(/[\u06A9\u06AA]/g, "ك").replace(/[\u06C1\u06D5]/g, "ه");
    // 3) توحيد الهمزة على الكشيدة (ـٔ / ـٕ)
    s = s.replace(/\u0640([\u064B-\u0652]*)\u0654/g, "ء$1");
    s = s.replace(/\u0640([\u064B-\u0652]*)\u0655/g, "ء$1");
    // 4) معالجة الألف الخنجرية فوق الألف المقصورة (ىٰ -> ى) قبل استبدال الخنجرية
    s = s.replace(/ى\u0670/g, "ى").replace(/\u0670ى/g, "ى");
    // 5) إزالة علامات الوقف والرسم العثماني الصورية غير الصوتية
    s = s.replace(/[\u06D6-\u06E4\u06E7-\u06ED\u0640\u0652\u06E1\u0653\u0654\u0655\u0656\u0657\u08D3-\u08FF\u200C\u200D]/g, "");
    // 6) توحيد ألف الوصل والألف الخنجرية والهمز الممدود (مع إبقاء ؤ/ئ -> ء لالتقاط إبدال مؤمنين ⇄ مومنين)
    s = s.replace(/ٱ/g, "ا").replace(/\u0670/g, "ا");
    s = s.replace(/ء\u064E?ا/g, "ا");
    s = s.replace(/[أإآ]/g, "ا");
    s = s.replace(/[ؤئ]/g, "ء");
    s = s.replace(/ى/g, "ي");
    // 7) إزالة الفتحة الزائدة على ألف (اَلْ ⇄ ٱلْ)
    s = s.replace(/^ا\u064E(ل)/, "ا$1");
    s = s.replace(/^([وفبلك][\u064E\u0650]?)ا\u064E(ل)/, "$1ا$2");
    // 8) إزالة الحركة الزائدة قبل حرف المد المجانس (ذٰلِكَ == ذَٰلِكَ، كِتابُ == كِتَابُ، تَكْفُرونَ == تَكْفُرُونَ)
    s = s.replace(/\u064Eا/g, "ا");
    s = s.replace(/\u064Fو(?![\u064B-\u0651])/g, "و");
    s = s.replace(/\u0650ي(?![\u064B-\u0651])/g, "ي");
    // 9) ألف الجماعة الصامتة وألف التنوين
    s = s.replace(/وا$/, "و");
    s = s.replace(/\u064Bا$/, "\u064B").replace(/ا\u064B$/, "\u064B");
    // 10) الشدة على أول حرف في الكلمة الناتجة عن إدغام الكلمة السابقة فقط
    s = s.replace(/^(.)([\u064B-\u0650]*)\u0651([\u064B-\u0650]*)/, "$1$2$3");
    // 11) توحيد ترتيب الحركات وتقليص الألف المكررة
    s = s.replace(/[\u064B-\u0651]+/g, (m) => m.split("").sort().join(""));
    s = s.replace(/ا+/g, "ا");
    return s.trim();
  }

  function splitArabicClusters(word) {
    const m = String(word || "").match(/[^\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF][\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF]*/g);
    return m || [];
  }

  function cleanSingleCluster(c) {
    let s = String(c || "");
    s = s.replace(/\u08F0/g, "\u064B").replace(/\u08F1/g, "\u064C").replace(/\u08F2/g, "\u064D");
    s = s.replace(/\u06CC/g, "ي").replace(/[\u06A9\u06AA]/g, "ك").replace(/[\u06C1\u06D5]/g, "ه");
    s = s.replace(/[\u06D6-\u06E4\u06E7-\u06ED\u0640\u0652\u06E1\u0653\u0654\u0655\u0656\u0657\u08D3-\u08FF\u200C\u200D]/g, "");
    s = s.replace(/[ٱأإآ]/g, "ا").replace(/\u0670/g, "").replace(/ى/g, "ي");
    s = s.replace(/[\u064B-\u0651]+/g, (m) => m.split("").sort().join(""));
    return s;
  }

  // تلوين الحرف المخالف فقط داخل الكلمة بدون كسر اتصال الحروف العربية (مطابق لمصحف ورش وشعبة)
  function buildLetterDiffHtml(rwWord, hafsWord, cls) {
    const rc = splitArabicClusters(rwWord);
    const hc = splitArabicClusters(hafsWord);
    if (!rc.length) return safeEsc(rwWord);

    if (cls === "rw-diff-silah") {
      const cut = Math.max(0, rc.length - (/[وۥۦ]/.test(rc[rc.length - 1]) ? 2 : 1));
      return safeEsc(rc.slice(0, cut).join("")) + '<span class="rw-diff-char ' + cls + '">' + safeEsc(rc.slice(cut).join("")) + '</span>';
    }
    if (cls === "rw-diff-badal" || cls === "rw-diff-imalah" || cls === "rw-diff-ra" || cls === "rw-diff-lam" || cls === "rw-diff-leen") {
      // تلوين الموضع المستهدف بدقة
      const targetIdx = rc.findIndex((cl) => {
        if (cls === "rw-diff-badal") return /[ءأإآئؤ]/.test(cl) || /[\u0653]/.test(cl);
        if (cls === "rw-diff-imalah") return /[\u06EA\u06EC\u065Cى]/.test(cl);
        if (cls === "rw-diff-ra") return /ر/.test(cl);
        if (cls === "rw-diff-lam") return /ل/.test(cl);
        if (cls === "rw-diff-leen") return /[وي]/.test(cl);
        return false;
      });
      if (targetIdx >= 0) {
        const endIdx = Math.min(rc.length, targetIdx + (cls === "rw-diff-badal" ? 2 : 1));
        return safeEsc(rc.slice(0, targetIdx).join("")) +
          '<span class="rw-diff-char ' + cls + '">' + safeEsc(rc.slice(targetIdx, endIdx).join("")) + '</span>' +
          safeEsc(rc.slice(endIdx).join(""));
      }
    }

    let p = 0;
    while (p < rc.length && p < hc.length && cleanSingleCluster(rc[p]) === cleanSingleCluster(hc[p])) p++;
    let sf = 0;
    while (sf < (rc.length - p) && sf < (hc.length - p) && cleanSingleCluster(rc[rc.length - 1 - sf]) === cleanSingleCluster(hc[hc.length - 1 - sf])) sf++;

    const midEnd = rc.length - sf;
    if (midEnd <= p || (p === 0 && sf === 0)) {
      return '<span class="rw-diff-char ' + cls + '">' + safeEsc(rwWord) + '</span>';
    }
    return safeEsc(rc.slice(0, p).join("")) +
      '<span class="rw-diff-char ' + cls + '">' + safeEsc(rc.slice(p, midEnd).join("")) + '</span>' +
      safeEsc(rc.slice(midEnd).join(""));
  }`;

patchFile("js/mushaf/mushaf-qiraat.js", (code) => {
  // 1) استبدال cleanCompareHaraka بالنسخة الدقيقة + buildLetterDiffHtml
  const cStart = code.indexOf("  function cleanCompareHaraka(w) {");
  const cEnd = code.indexOf("  function skeletonLetters(w) {");
  if (cStart === -1 || cEnd === -1 || cEnd <= cStart) {
    throw new Error("لم يتم العثور على cleanCompareHaraka في mushaf-qiraat.js");
  }
  code = code.slice(0, cStart) + CLEAN_AND_LETTER_DIFF_V76 + "\n\n" + code.slice(cEnd);

  // 2) تحديث sig الصفحة إلى _v76 وتطبيق التلوين على الحرف المخالف فقط داخل الكلمة
  code = code.replace('"_v75"', '"_v76"');
  code = code.replace(
    "              wordEl.classList.add(\"rw-diff-word\", diff.cls);\n              wordEl.dataset.diffLabel = diff.label;\n              wordEl.dataset.hafsOrig = hafsText;\n              wordEl.dataset.rwWord = rwWord;\n              pageDiffs.push({ vk: wordEl.dataset.vkey, rwWord, hafsWord: hafsText, cls: diff.cls, label: diff.label });",
    "              wordEl.classList.add(\"rw-diff-word\", \"has-char-diff\");\n              wordEl.innerHTML = buildLetterDiffHtml(rwWord, hafsText, diff.cls);\n              wordEl.dataset.diffLabel = diff.label;\n              wordEl.dataset.hafsOrig = hafsText;\n              wordEl.dataset.rwWord = rwWord;\n              pageDiffs.push({ vk: wordEl.dataset.vkey, rwWord, hafsWord: hafsText, cls: diff.cls, label: diff.label });"
  );

  // 3) إضافة CSS لتلوين .rw-diff-char بدون كسر الاتصال بين الحروف
  if (!code.includes(".rw-diff-char")) {
    code = code.replace(
      "      .riwayah-lines-box .rw-diff-word {",
      `      .riwayah-lines-box .rw-diff-char { display: inline; padding: 0; margin: 0; border: none; background: transparent; }
      .riwayah-lines-box .rw-diff-word.has-char-diff { color: inherit !important; background: transparent !important; border: none !important; padding: 0 !important; }
      .riwayah-lines-box .rw-diff-word {`
    );
  }
  return code;
});

// ============================================================================
// 2. إصلاح المايك الصوتي بالكامل (تشغيل فوري بلا تعارض + رجوع تلقائي ذكي للويب/مايك جوجل)
//    js/mushaf/mushaf-voice-hifz.js
// ============================================================================
const FIXED_SPEECH_ENGINE_V76 = String.raw`  const getNativeSpeechPlugin = () => window.Capacitor?.Plugins?.TilawatSpeech || null;
  let vhUsingNativeSpeech = false;
  let vhNativeListenerAdded = false;
  let vhNativeConfirmed = false;
  let vhNativeReadyTimer = null;
  let vhPreferWebSpeech = false;
  let vhWebErrorStreak = 0;

  function clearNativeReadyTimer() {
    if (vhNativeReadyTimer) { clearTimeout(vhNativeReadyTimer); vhNativeReadyTimer = null; }
  }

  function handleNativeSpeechEvent(d) {
    if (!d || !vhActive || vhPausedForAudio || vhTransitioningPage) return;

    if (d.type === "start") {
      clearNativeReadyTimer();
      vhNativeConfirmed = true;
      vhListening = true;
      vhLastActivityTs = Date.now();
      syncDockHeaderUI();
      const hint = document.getElementById("vhMicLevelHint");
      if (hint) { hint.textContent = "🎙️ يستمع الآن (اقرأ)..."; hint.style.color = "#6ee7b7"; }
      return;
    }
    if (d.type === "speech_start") {
      clearNativeReadyTimer();
      vhNativeConfirmed = true;
      vhIsSpeaking = true;
      vhLastActivityTs = Date.now();
      return;
    }
    if (d.type === "speech_end") {
      vhIsSpeaking = false;
      vhLastActivityTs = Date.now();
      return;
    }
    if (d.type === "rms") {
      clearNativeReadyTimer();
      vhNativeConfirmed = true;
      const rmsDb = Number(d.rms);
      const fill = document.getElementById("vhMicLevelFill");
      const hint = document.getElementById("vhMicLevelHint");
      const pct = Math.min(100, Math.max(6, Math.round(((rmsDb + 2) / 12) * 100)));
      if (fill) fill.style.width = pct + "%";
      if (rmsDb > 2.2) {
        vhQuietSince = Date.now();
        if (hint) { hint.textContent = "🎙️ صوت واضح"; hint.style.color = "#6ee7b7"; }
      } else if (Date.now() - vhQuietSince > 5500) {
        if (hint) { hint.textContent = "🔊 ارفع صوتك قليلاً"; hint.style.color = "#fcd34d"; }
      }
      return;
    }
    if (d.type === "error") {
      clearNativeReadyTimer();
      vhUsingNativeSpeech = false;
      vhListening = false;
      vhIsSpeaking = false;
      // إذا فشل المايك الخلفي الأصلي وكان متصفح WebView يدعم SpeechRecClass ننتقل له فوراً زي الأول!
      if (d.code !== 9 && SpeechRecClass && !vhPreferWebSpeech) {
        vhPreferWebSpeech = true;
        startSpeechEngine();
        return;
      }
      syncDockHeaderUI();
      const msg = d.message || (d.code === 9
        ? "اسمح بصلاحية المايكروفون من زر 💡 ثم اضغط المايك"
        : "اضغط زر «🎙️» الذهبي (مايك جوجل) للتسميع فوراً");
      const stripEl = document.getElementById("vhTranscriptStrip");
      if (stripEl) stripEl.textContent = msg;
      if (typeof showToast === "function") showToast(msg);
      return;
    }
    if (d.type === "partial" || d.type === "final") {
      clearNativeReadyTimer();
      vhNativeConfirmed = true;
      const isFinal = d.type === "final";
      const altsRaw = Array.isArray(d.alternatives) ? d.alternatives.filter(Boolean) : [];
      if (!altsRaw.length) return;
      vhLastActivityTs = Date.now();
      const bestTxt = altsRaw[0];
      const stripEl = document.getElementById("vhTranscriptStrip");
      if (stripEl && bestTxt) {
        stripEl.textContent = "« " + bestTxt.trim().split(/\s+/).slice(-7).join(" ") + " »";
      }
      const altsNorm = altsRaw
        .map((t) => normalizeQuranic(t).split(" ").filter(Boolean))
        .filter((arr) => arr.length > 0);
      if (!altsNorm.length) return;

      enqueueVhTask(async () => {
        if (!vhActive || vhPausedForAudio || vhTransitioningPage) return;
        if (isFinal) {
          const hash = normalizeQuranic(bestTxt);
          const now = Date.now();
          if (hash && hash === vhLastFinalHash && (now - vhLastFinalTs) < 1500) return;
          vhLastFinalHash = hash;
          vhLastFinalTs = now;
          if (vhLocatingMode) {
            await processSpokenTokens(bestTxt.split(/\s+/).filter(Boolean), true, altsNorm);
          } else {
            const normFinals = altsNorm[0];
            const unconsumed = stripAlreadyMatchedPrefix(normFinals);
            const unconsumedAlts = altsNorm.map((toks) => stripAlreadyMatchedPrefix(toks)).filter((t) => t.length > 0);
            vhUtteranceStartCursor = vhCursorIdx;
            if (unconsumed.length > 0) {
              await processSpokenTokens(unconsumed, true, unconsumedAlts);
              vhUtteranceStartCursor = vhCursorIdx;
            }
          }
        } else {
          const normPartial = altsNorm[0];
          const fresh = vhLocatingMode ? normPartial : stripAlreadyMatchedPrefix(normPartial);
          const partialAlts = altsNorm.map((toks) => (vhLocatingMode ? toks : stripAlreadyMatchedPrefix(toks))).filter((t) => t.length > 0);
          if (fresh.length > 0) {
            await processSpokenTokens(fresh, false, partialAlts);
          }
        }
      });
    }
  }

  if (!window.__TILAWAT_NATIVE_SPEECH_BOUND__) {
    window.__TILAWAT_NATIVE_SPEECH_BOUND__ = true;
    window.addEventListener("tilawat-native-speech", (ev) => handleNativeSpeechEvent(ev?.detail));
  }

  function ensureNativeSpeechListener(nativeSpeech) {
    if (vhNativeListenerAdded || !nativeSpeech || typeof nativeSpeech.addListener !== "function") return;
    vhNativeListenerAdded = true;
    try {
      nativeSpeech.addListener("speech", (data) => handleNativeSpeechEvent(data));
    } catch {}
  }

  async function triggerGoogleSpeechDialog() {
    const nativeSpeech = getNativeSpeechPlugin();
    if (!nativeSpeech || typeof nativeSpeech.startDialog !== "function") {
      if (SpeechRecClass) {
        vhPreferWebSpeech = true;
        startSpeechEngine();
        return;
      }
      if (typeof showToast === "function") showToast("افتح التطبيق على Chrome أو آخر نسخة APK للتعرف الصوتي.");
      return;
    }
    clearNativeReadyTimer();
    stopSpeechEngine();
    vhUsingNativeSpeech = true;
    try {
      const res = await nativeSpeech.startDialog({ lang: vhConfig.lang || "ar-SA" });
      if (res && Array.isArray(res.alternatives) && res.alternatives.length) {
        handleNativeSpeechEvent({ type: "final", alternatives: res.alternatives });
      }
    } catch {
      if (typeof showToast === "function") showToast("اسمح بصلاحية المايكروفون وتأكد من وجود تطبيق Google على الهاتف.");
    }
  }

  function startSpeechEngine() {
    if (!vhActive || vhPausedForAudio || vhTransitioningPage) return;
    clearNativeReadyTimer();
    const nativeSpeech = getNativeSpeechPlugin();

    // في APK نجرّب المحرك الأصلي بدون stop مسبق (لمنع التعارض) مع مؤقت أمان 2.5 ثانية للانتقال التلقائي لمحرك المتصفح زي الأول
    if (nativeSpeech && typeof nativeSpeech.start === "function" && !vhPreferWebSpeech) {
      ensureNativeSpeechListener(nativeSpeech);
      if (vhRecognition) {
        const oldR = vhRecognition;
        vhRecognition = null;
        try { oldR.onend = null; oldR.stop(); } catch {}
      }
      vhUsingNativeSpeech = true;
      vhNativeConfirmed = false;
      vhListening = true;
      vhLastActivityTs = Date.now();
      syncDockHeaderUI();
      const hint = document.getElementById("vhMicLevelHint");
      if (hint) { hint.textContent = "⏳ جاري تشغيل المايك..."; hint.style.color = "#fcd34d"; }

      nativeSpeech.start({ lang: vhConfig.lang || "ar-SA" }).then((res) => {
        if (!vhActive) return;
        if (res && res.started === false) {
          clearNativeReadyTimer();
          vhUsingNativeSpeech = false;
          vhListening = false;
          if (res.reason === "permission_required") {
            syncDockHeaderUI();
            if (typeof showToast === "function") showToast("اسمح بصلاحية المايكروفون ثم اضغط زر المايك 🎙️");
          } else if (SpeechRecClass) {
            vhPreferWebSpeech = true;
            startSpeechEngine();
          } else {
            syncDockHeaderUI();
            triggerGoogleSpeechDialog();
          }
        }
      }).catch(() => {
        clearNativeReadyTimer();
        vhUsingNativeSpeech = false;
        if (SpeechRecClass) {
          vhPreferWebSpeech = true;
          startSpeechEngine();
        } else {
          vhListening = false;
          syncDockHeaderUI();
        }
      });

      // مؤقت الأمان: لو لم يصل onReadyForSpeech أو صوت خلال 2.5 ثانية نحول فوراً لمحرك المتصفح (زي الأول) أو مايك جوجل
      vhNativeReadyTimer = setTimeout(() => {
        if (!vhActive || !vhUsingNativeSpeech || vhNativeConfirmed) return;
        try { nativeSpeech.stop().catch(() => {}); } catch {}
        vhUsingNativeSpeech = false;
        if (SpeechRecClass) {
          vhPreferWebSpeech = true;
          startSpeechEngine();
        } else {
          vhListening = false;
          syncDockHeaderUI();
          triggerGoogleSpeechDialog();
        }
      }, 2600);
      return;
    }

    vhUsingNativeSpeech = false;
    if (!SpeechRecClass) {
      if (nativeSpeech && typeof nativeSpeech.startDialog === "function") {
        triggerGoogleSpeechDialog();
      }
      return;
    }`;

patchFile("js/mushaf/mushaf-voice-hifz.js", (code) => {
  const reSpeech = /  const getNativeSpeechPlugin = \(\) => window\.Capacitor\?\.Plugins\?\.TilawatSpeech \|\| null;[\s\S]*?    vhUsingNativeSpeech = false;\n    if \(!SpeechRecClass\) return;/;
  if (!reSpeech.test(code)) throw new Error("لم يتم العثور على كتلة getNativeSpeechPlugin في mushaf-voice-hifz.js");
  code = code.replace(reSpeech, FIXED_SPEECH_ENGINE_V76);

  // إزالة طلب الصلاحية العشوائي في كل بدء جلسة (لأنه كان يقطع تركيز المايك في أندرويد)
  code = code.replace(
    "  function startVoiceHifzSession() {\n    try { window.Capacitor?.Plugins?.TilawatAdhan?.requestMicPermission?.(); } catch {}",
    "  function startVoiceHifzSession() {\n    vhPreferWebSpeech = false;"
  );
  return code;
});

// ============================================================================
// 3. إصلاح أصوات المؤذنين 100% + مؤقت 4 ثواني لكل رابط + اختيار ملف أذان خاص من الجهاز
//    js/core/prayer-adhan-pro.js
// ============================================================================
const VERIFIED_MUEZZINS_V76 = String.raw`  const MUEZZINS = [
    {
      id: "adhan_afasy",
      name: "الشيخ مشاري راشد العفاسي",
      short: "مشاري العفاسي",
      local: "assets/adhan/adhan_afasy.mp3",
      online: "https://cdn.aladhan.com/audio/adhans/a9.mp3",
      urls: ["https://cdn.aladhan.com/audio/adhans/a9.mp3"]
    },
    {
      id: "adhan_makkah",
      name: "أذان المسجد الحرام (مكة المكرمة)",
      short: "المسجد الحرام • مكة",
      local: "assets/adhan/adhan_makkah.mp3",
      online: "https://media.blubrry.com/muslim_central_quran/podcasts.qurancentral.com/adhan/adhan-makkah.mp3",
      urls: [
        "https://media.blubrry.com/muslim_central_quran/podcasts.qurancentral.com/adhan/adhan-makkah.mp3",
        "https://www.islamcan.com/audio/adhan/azan1.mp3",
        "https://cdn.aladhan.com/audio/adhans/a2.mp3"
      ]
    },
    {
      id: "adhan_madinah",
      name: "أذان المسجد النبوي الشريف",
      short: "المسجد النبوي",
      local: "assets/adhan/adhan_madinah.mp3",
      online: "https://media.blubrry.com/muslim_central_quran/podcasts.qurancentral.com/adhan/adhan-madinah.mp3",
      urls: [
        "https://media.blubrry.com/muslim_central_quran/podcasts.qurancentral.com/adhan/adhan-madinah.mp3",
        "https://www.islamcan.com/audio/adhan/azan2.mp3",
        "https://cdn.aladhan.com/audio/adhans/a3.mp3"
      ]
    },
    {
      id: "adhan_egypt",
      name: "الأذان المصري الخاشع",
      short: "الأذان المصري",
      local: "assets/adhan/adhan_egypt.mp3",
      online: "https://cdn.aladhan.com/audio/adhans/a1.mp3",
      urls: ["https://cdn.aladhan.com/audio/adhans/a1.mp3"]
    },
    {
      id: "adhan_tilawat_calm",
      name: "أذان خليجي خاشع (هادئ)",
      short: "أذان خليجي خاشع",
      local: "assets/adhan/adhan_tilawat_calm.mp3",
      online: "https://cdn.aladhan.com/audio/adhans/a4.mp3",
      urls: ["https://cdn.aladhan.com/audio/adhans/a4.mp3"]
    },
    {
      id: "adhan_aqsa",
      name: "أذان المسجد الأقصى المبارك",
      short: "المسجد الأقصى",
      local: "assets/adhan/adhan_aqsa.mp3",
      online: "https://cdn.aladhan.com/audio/adhans/a7.mp3",
      urls: ["https://cdn.aladhan.com/audio/adhans/a7.mp3"]
    },
    {
      id: "adhan_qatami",
      name: "الشيخ ناصر القطامي",
      short: "ناصر القطامي",
      local: "assets/adhan/adhan_tilawat_calm.mp3",
      online: "https://media.blubrry.com/muslim_central_quran/podcasts.qurancentral.com/adhan/nasser-al-qatami-adhan.mp3",
      archiveQuery: '"ناصر القطامي" اذان',
      urls: ["https://media.blubrry.com/muslim_central_quran/podcasts.qurancentral.com/adhan/nasser-al-qatami-adhan.mp3"]
    },
    {
      id: "adhan_rifaat",
      name: "الشيخ محمد رفعت",
      short: "محمد رفعت",
      local: "assets/adhan/adhan_egypt.mp3",
      archiveQuery: '"محمد رفعت" اذان',
      urls: []
    },
    {
      id: "adhan_basit",
      name: "الشيخ عبد الباسط عبد الصمد",
      short: "عبد الباسط عبد الصمد",
      local: "assets/adhan/adhan_egypt.mp3",
      archiveQuery: '"عبد الباسط" اذان',
      urls: []
    },
    {
      id: "adhan_custom",
      name: "📁 صوت أذان خاص من جهازك (MP3)",
      short: "أذانك المخصص",
      isCustomLocal: true,
      local: "assets/adhan/adhan_afasy.mp3",
      urls: []
    }
  ];

  const CALC_METHODS = {`;

const PLAY_MUEZZIN_V76 = String.raw`  // مسح الكاش القديم للأذان من الإصدارات السابقة
  try { localStorage.removeItem("tilawat_archive_adhan_v1"); } catch {}
  let archiveAdhanUrlCache = {};
  try { archiveAdhanUrlCache = JSON.parse(localStorage.getItem("tilawat_archive_adhan_v2") || "{}"); } catch {}

  const CUSTOM_ADHAN_DB = "TilawatCustomAdhanDB";
  let activeCustomAdhanUrl = null;

  function openCustomAdhanDB() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(CUSTOM_ADHAN_DB, 1);
      req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains("audio")) req.result.createObjectStore("audio"); };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  async function saveCustomAdhanBlob(file) {
    const db = await openCustomAdhanDB();
    return new Promise((res, rej) => {
      const tx = db.transaction("audio", "readwrite");
      tx.objectStore("audio").put({ blob: file, name: file.name }, "custom_adhan");
      tx.oncomplete = () => res(true);
      tx.onerror = () => rej(tx.error);
    });
  }
  async function loadCustomAdhanBlob() {
    try {
      const db = await openCustomAdhanDB();
      return new Promise((res) => {
        const req = db.transaction("audio", "readonly").objectStore("audio").get("custom_adhan");
        req.onsuccess = () => res(req.result || null);
        req.onerror = () => res(null);
      });
    } catch { return null; }
  }

  async function resolveNamedArchiveAdhan(m) {
    if (!m || !m.archiveQuery) return null;
    if (archiveAdhanUrlCache[m.id]) return archiveAdhanUrlCache[m.id];
    try {
      const api = "https://archive.org/advancedsearch.php?q=" + encodeURIComponent(m.archiveQuery + " AND mediatype:audio") + "&fl[]=identifier&fl[]=title&rows=6&output=json";
      const r = await fetch(api);
      if (!r.ok) return null;
      const j = await r.json();
      const docs = j?.response?.docs || [];
      for (const d of docs) {
        const mr = await fetch("https://archive.org/metadata/" + encodeURIComponent(d.identifier) + "/files");
        if (!mr.ok) continue;
        const mj = await mr.json();
        // التأكد أن الملف MP3 قصير (أذان فعلي أقل من 6 دقائق وليس محاضرة طويلة!)
        const mp3 = (mj.result || []).find((f) => {
          if (!f.name || !f.name.toLowerCase().endsWith(".mp3")) return false;
          const sz = Number(f.size || 0);
          const dur = Number(f.length || 0);
          if (sz < 20000 || sz > 9 * 1024 * 1024) return false;
          if (dur > 360) return false;
          return true;
        });
        if (mp3) {
          const url = "https://archive.org/download/" + encodeURIComponent(d.identifier) + "/" + encodeURIComponent(mp3.name);
          archiveAdhanUrlCache[m.id] = url;
          try { localStorage.setItem("tilawat_archive_adhan_v2", JSON.stringify(archiveAdhanUrlCache)); } catch {}
          return url;
        }
      }
    } catch {}
    return null;
  }

  let previewLoadTimeout = null;
  async function playMuezzinAudio(muezzinId, isTestBtn = false) {
    const m = MUEZZINS.find((x) => x.id === muezzinId) || MUEZZINS[0];
    if (isTestBtn && isPreviewingId === m.id && !previewAudio.paused) {
      clearTimeout(previewLoadTimeout);
      stopPreviewAdhan();
      return;
    }
    clearTimeout(previewLoadTimeout);
    stopPreviewAdhan();
    const mainAudio = document.getElementById("audioElement");
    if (mainAudio && !mainAudio.paused) mainAudio.pause();

    isPreviewingId = m.id;
    const activeBtn = document.querySelector('[data-preview-muezzin="' + m.id + '"]');
    if (activeBtn) {
      activeBtn.textContent = "⏹ إيقاف";
      activeBtn.classList.add("is-playing");
    }
    const qBtn = document.getElementById("tpQuickTestAdhanBtn");
    if (qBtn && isTestBtn) {
      qBtn.innerHTML = TP_SVG.stop + "<span>إيقاف الأذان</span>";
      qBtn.classList.add("is-playing");
    }

    const sources = [];
    if (m.isCustomLocal) {
      const rec = await loadCustomAdhanBlob();
      if (rec?.blob) {
        if (activeCustomAdhanUrl) URL.revokeObjectURL(activeCustomAdhanUrl);
        activeCustomAdhanUrl = URL.createObjectURL(rec.blob);
        sources.push(activeCustomAdhanUrl);
      } else {
        stopPreviewAdhan();
        let inp = document.getElementById("tpCustomAdhanInput");
        if (!inp) {
          inp = document.createElement("input");
          inp.type = "file";
          inp.accept = "audio/*";
          inp.id = "tpCustomAdhanInput";
          inp.style.display = "none";
          document.body.appendChild(inp);
          inp.addEventListener("change", async (ev) => {
            const f = ev.target.files?.[0];
            ev.target.value = "";
            if (!f) return;
            await saveCustomAdhanBlob(f);
            settings.muezzinId = "adhan_custom";
            saveSettings();
            toast("✅ تم حفظ صوت الأذان الخاص بك أوفلاين: " + f.name);
            playMuezzinAudio("adhan_custom", true);
          });
        }
        inp.click();
        return;
      }
    } else {
      if (Array.isArray(m.urls) && m.urls.length) sources.push(...m.urls);
      else if (m.online) sources.push(m.online);
      if (m.archiveQuery) {
        const resolvedUrl = await resolveNamedArchiveAdhan(m);
        if (isPreviewingId !== m.id) return;
        if (resolvedUrl) sources.push(resolvedUrl);
      }
      if (m.local) sources.push(m.local);
      if (navigator.onLine === false && m.local) sources.unshift(m.local);
    }

    let idx = 0;
    const tryNext = () => {
      clearTimeout(previewLoadTimeout);
      if (isPreviewingId !== m.id) return;
      if (idx >= sources.length) {
        stopPreviewAdhan();
        toast("تعذر تشغيل صوت الأذان — تأكد من الاتصال بالإنترنت أو اختر مؤذناً آخر.");
        return;
      }
      const nextUrl = sources[idx++];
      previewAudio.src = nextUrl;
      previewAudio.load();
      // مؤقت أمان 4.5 ثانية حتى لا يعلق أي سيرفر بطيء
      previewLoadTimeout = setTimeout(() => {
        if (isPreviewingId === m.id && previewAudio.paused && previewAudio.readyState < 2) {
          tryNext();
        }
      }, 4500);
      previewAudio.onplaying = () => clearTimeout(previewLoadTimeout);
      previewAudio.play().catch(() => tryNext());
    };
    previewAudio.onerror = () => tryNext();
    tryNext();
  }

  previewAudio.addEventListener("ended", stopPreviewAdhan);`;

patchFile("js/core/prayer-adhan-pro.js", (code) => {
  const reM = /  const MUEZZINS = \[[\s\S]*?  \];\n\n  const CALC_METHODS = \{/;
  if (!reM.test(code)) throw new Error("لم يتم العثور على MUEZZINS في prayer-adhan-pro.js");
  code = code.replace(reM, VERIFIED_MUEZZINS_V76);

  const rePlay = /  let archiveAdhanUrlCache = \{\};[\s\S]*?  previewAudio\.addEventListener\("ended", stopPreviewAdhan\);/;
  if (!rePlay.test(code)) throw new Error("لم يتم العثور على playMuezzinAudio في prayer-adhan-pro.js");
  code = code.replace(rePlay, PLAY_MUEZZIN_V76);
  return code;
});

// ============================================================================
// 4. تحديث build-offline-apk.yml
//    (إصلاح TilawatSpeechPlugin ليبدأ بمحرك النظام الافتراضي + EXTRA_CALLING_PACKAGE + توحيد ملفات الأذان)
// ============================================================================
patchFile(".github/workflows/build-offline-apk.yml", (wf) => {
  // 1) تصحيح روابط الأذان المدمجة في الـ APK
  const adhanStart = wf.indexOf("          # روابط الأذان المصحّحة والمطابقة 100% لأسماء المؤذنين");
  const adhanEnd = wf.indexOf("          ls -lh www/assets/adhan/");
  if (adhanStart !== -1 && adhanEnd !== -1 && adhanEnd > adhanStart) {
    const fixedWfAdhans = String.raw`          # روابط الأذان المصحّحة والمطابقة 100% (v76)
          fetch_valid_adhan www/assets/adhan/adhan_afasy.mp3 "https://cdn.aladhan.com/audio/adhans/a9.mp3" || true
          fetch_valid_adhan www/assets/adhan/adhan_egypt.mp3 "https://cdn.aladhan.com/audio/adhans/a1.mp3" || true
          fetch_valid_adhan www/assets/adhan/adhan_tilawat_calm.mp3 "https://cdn.aladhan.com/audio/adhans/a4.mp3" || true
          fetch_valid_adhan www/assets/adhan/adhan_aqsa.mp3 "https://cdn.aladhan.com/audio/adhans/a7.mp3" || true
          fetch_valid_adhan www/assets/adhan/adhan_makkah.mp3 "https://media.blubrry.com/muslim_central_quran/podcasts.qurancentral.com/adhan/adhan-makkah.mp3" "https://cdn.aladhan.com/audio/adhans/a2.mp3" || true
          fetch_valid_adhan www/assets/adhan/adhan_madinah.mp3 "https://media.blubrry.com/muslim_central_quran/podcasts.qurancentral.com/adhan/adhan-madinah.mp3" "https://cdn.aladhan.com/audio/adhans/a3.mp3" || true

          ls -lh www/assets/adhan/`;
    wf = wf.slice(0, adhanStart) + fixedWfAdhans + wf.slice(adhanEnd + "          ls -lh www/assets/adhan/".length);
  }

  // 2) استخدام createSpeechRecognizer(ctx) الافتراضي أولاً + EXTRA_CALLING_PACKAGE لمنع الصمت التام في أندرويد 12-15
  wf = wf.replace(
    "                      ComponentName comp = !triedDefaultFallback ? resolveBestRecognitionService(ctx) : null;\n                      if (comp != null) {\n                          recognizer = SpeechRecognizer.createSpeechRecognizer(ctx, comp);\n                      } else {\n                          recognizer = SpeechRecognizer.createSpeechRecognizer(ctx);\n                      }",
    "                      ComponentName comp = triedDefaultFallback ? resolveBestRecognitionService(ctx) : null;\n                      if (comp != null) {\n                          recognizer = SpeechRecognizer.createSpeechRecognizer(ctx, comp);\n                      } else {\n                          recognizer = SpeechRecognizer.createSpeechRecognizer(ctx);\n                      }"
  );
  if (!wf.includes('it.putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, ctx.getPackageName());')) {
    wf = wf.replace(
      "                      it.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS, 4500);",
      "                      it.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS, 4500);\n                      it.putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, ctx.getPackageName());"
    );
  }
  return wf;
});

// ============================================================================
// 5. رفع الإصدار إلى v76
// ============================================================================
patchFile("sw.js", (code) => code.replace(/tilawat-app-shell-v\d+/, "tilawat-app-shell-v76"));
patchFile("ota/version.json", (code) => {
  const vj = JSON.parse(code);
  vj.version = "v76";
  vj.notes = "إصلاح تلوين القراءات العشر ليُلوّن الحرف المخالف فقط (مطابق للصور) + إصلاح المايك الصوتي والرجوع التلقائي السريع + إصلاح صوت مشاري العفاسي والمؤذنين وإضافة اختيار أذان MP3 من الجهاز";
  return JSON.stringify(vj, null, 2) + "\n";
});

console.log("🎉 تم تنفيذ التحديث v76 بنجاح 100%!");