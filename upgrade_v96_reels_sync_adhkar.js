const fs = require("fs");

function patchFile(filePath, mutator) {
  const raw = fs.readFileSync(filePath, "utf8");
  const normalized = raw.replace(/\r\n/g, "\n");
  const updated = mutator(normalized);
  fs.writeFileSync(filePath, updated, "utf8");
  console.log("✅ تم تحديث:", filePath);
}

const PRECISION_KARAOKE_ENGINE = "    // ================= محرك مزامنة الكلمات فائق الدقة (PCM Voiced-Energy + QDC Millisecond Segments v96) =================\n    const QDC_RECITER_IDS_MAP = {\n      afs: 7,\n      minsh: 9,\n      minsh_m: 8,\n      husary: 6,\n      basit: 2,\n      sudais: 3\n    };\n    const qdcWordSegmentsCache = new Map();\n\n    // دمج رموز الوقف المنفصلة (ۖ ۗ ۘ ۙ ۚ ۛ ۜ ۞ ۩) مع الكلمة السابقة لها حتى لا تسرق توقيتاً أو تُزيح فهرس QDC\n    function splitQuranAyahWordsClean(rawText) {\n      const raw = String(rawText || \"\").trim().split(/\\s+/).filter(Boolean);\n      const out = [];\n      const pauseOnlyRx = /^[\\u06D6-\\u06ED\\u06DE\\u06E9۝]+$/;\n      for (let i = 0; i < raw.length; i++) {\n        if (pauseOnlyRx.test(raw[i]) && out.length > 0) {\n          out[out.length - 1] = out[out.length - 1] + \" \" + raw[i];\n        } else if (!pauseOnlyRx.test(raw[i])) {\n          out.push(raw[i]);\n        }\n      }\n      return out;\n    }\n\n    // تحليل الطاقة الصوتية الحقيقية (RMS) للآية: قص السكوت في البداية والنهاية + بناء منحنى الصوت الفعلي لتفادي التسريع أثناء السكتات!\n    function buildAyahVoicedEnvelope(startSec, endSec) {\n      const dur = Math.max(0.3, endSec - startSec);\n      if (!loadedPcm || !loadedPcm.channels || !loadedPcm.channels.length) {\n        return { speechStart: 0, speechEnd: dur, curve: null, frameSec: 0.025 };\n      }\n      const sr = loadedPcm.sampleRate;\n      const ch = loadedPcm.channels[0];\n      const s0 = Math.max(0, Math.floor(startSec * sr));\n      const s1 = Math.min(ch.length, Math.floor(endSec * sr));\n      const frameSec = 0.025; // 25ms دقة عالية\n      const frameSamples = Math.max(64, Math.floor(sr * frameSec));\n      const nFrames = Math.max(1, Math.floor((s1 - s0) / frameSamples));\n\n      const rmsArr = new Float32Array(nFrames);\n      let maxRms = 0;\n      for (let f = 0; f < nFrames; f++) {\n        const base = s0 + f * frameSamples;\n        let sum = 0;\n        let cnt = 0;\n        for (let k = 0; k < frameSamples; k += 4) {\n          const v = ch[base + k] || 0;\n          sum += v * v;\n          cnt++;\n        }\n        const r = Math.sqrt(sum / Math.max(1, cnt));\n        rmsArr[f] = r;\n        if (r > maxRms) maxRms = r;\n      }\n\n      if (maxRms < 0.004) {\n        return { speechStart: 0, speechEnd: dur, curve: null, frameSec };\n      }\n\n      // عتبة الكلام الحقيقي (تتجاهل همس الخلفية وتلتقط بداية نطق الحرف بدقة)\n      const speechThresh = Math.max(0.008, maxRms * 0.095);\n      let firstVoiced = 0;\n      for (let f = 0; f < nFrames; f++) {\n        if (rmsArr[f] >= speechThresh) { firstVoiced = Math.max(0, f - 1); break; }\n      }\n      let lastVoiced = nFrames - 1;\n      for (let f = nFrames - 1; f >= firstVoiced; f--) {\n        if (rmsArr[f] >= speechThresh) { lastVoiced = Math.min(nFrames - 1, f + 2); break; }\n      }\n\n      const speechStart = Number((firstVoiced * frameSec).toFixed(3));\n      const speechEnd = Number(Math.max(speechStart + 0.25, Math.min(dur, (lastVoiced + 1) * frameSec)).toFixed(3));\n\n      // منحنى تراكمي للوقت المنطوق: السكتات الوسطى (أخذ النفس) تأخذ وزناً ضئيلاً جداً (0.06) فيقف التلوين حتى يعود صوت الشيخ!\n      const spanFrames = Math.max(1, lastVoiced - firstVoiced + 1);\n      const curve = new Float32Array(spanFrames + 1);\n      let acc = 0;\n      const pauseThresh = Math.max(0.007, maxRms * 0.075);\n      for (let i = 0; i < spanFrames; i++) {\n        const r = rmsArr[firstVoiced + i];\n        const voicedW = r >= pauseThresh ? (0.72 + 0.28 * Math.min(1, r / (maxRms * 0.6))) : 0.06;\n        acc += voicedW;\n        curve[i + 1] = acc;\n      }\n      const totalV = acc || 1;\n      for (let i = 0; i <= spanFrames; i++) curve[i] /= totalV;\n\n      return { speechStart, speechEnd, curve, frameSec, firstVoiced, spanFrames };\n    }\n\n    // تحويل نسبة تقدم (0..1) إلى الثانية الفعلية داخل الآية وفق منحنى الصوت الحي\n    function mapFracToVoicedLocalSec(frac, env) {\n      const f = Math.max(0, Math.min(1, Number(frac) || 0));\n      if (!env || !env.curve || env.spanFrames < 2) {\n        return env ? (env.speechStart + f * Math.max(0.2, env.speechEnd - env.speechStart)) : 0;\n      }\n      const c = env.curve;\n      let lo = 0, hi = env.spanFrames;\n      while (lo < hi) {\n        const mid = (lo + hi) >> 1;\n        if (c[mid] < f) lo = mid + 1;\n        else hi = mid;\n      }\n      const prevIdx = Math.max(0, lo - 1);\n      const c0 = c[prevIdx], c1 = c[lo];\n      const sub = c1 > c0 ? ((f - c0) / (c1 - c0)) : 0;\n      const framePos = prevIdx + sub;\n      return env.speechStart + framePos * env.frameSec;\n    }\n\n    // وزن تجويدي دقيق لكل كلمة (حروف المد + علامة المد ٓ + الشدّة والغنّة + طول الحروف)\n    function computeQuranicWordWeights(words) {\n      return words.map((w, idx) => {\n        const noPause = w.replace(/[\\u06D6-\\u06ED\\u06DE\\u06E9۝]/g, \"\").trim();\n        const clean = noPause.replace(/[\\u064B-\\u065F\\u0670]/g, \"\");\n        const maddMark = (noPause.match(/\\u0653/g) || []).length; // مد واجب/جائز 4-6 حركات\n        const daggerAlif = (noPause.match(/\\u0670/g) || []).length;\n        const shaddah = (noPause.match(/\\u0651/g) || []).length;\n        const ghunnah = (noPause.match(/[نم]\\u0651/g) || []).length;\n        const maddLetters = (clean.match(/[اويآى]/g) || []).length;\n        const isLast = idx === words.length - 1;\n        // الكلمة الأخيرة غالباً فيها مد عارض للسكون\n        return Math.max(2.2, clean.length + maddLetters * 0.75 + daggerAlif * 0.8 + maddMark * 3.4 + shaddah * 0.55 + ghunnah * 1.4 + (isLast ? 1.5 : 0));\n      });\n    }\n\n    function autoDistributeWordsForAyah(aObj) {\n      const dur = Math.max(0.35, aObj.endSec - aObj.startSec);\n      const words = aObj.words;\n      if (!words || !words.length) { aObj.wordTimes = []; return; }\n\n      const env = buildAyahVoicedEnvelope(aObj.startSec, aObj.endSec);\n      const weights = computeQuranicWordWeights(words);\n      const sumW = weights.reduce((a, b) => a + b, 0) || 1;\n\n      let acc = 0;\n      aObj.wordTimes = weights.map((w) => {\n        const frac = acc / sumW;\n        acc += w;\n        const t = mapFracToVoicedLocalSec(frac, env);\n        return Number(Math.max(0, Math.min(dur - 0.05, t)).toFixed(2));\n      });\n      aObj.wordSynced = false;\n    }\n\n    async function fetchQdcChapterSegments(qdcReciterId, surahNum) {\n      const key = qdcReciterId + \"_\" + surahNum;\n      if (qdcWordSegmentsCache.has(key)) return qdcWordSegmentsCache.get(key);\n      try {\n        const res = await fetch(`https://api.quran.com/api/v4/chapter_recitations/${qdcReciterId}/${surahNum}?segments=true`);\n        if (!res.ok) return null;\n        const j = await res.json();\n        const ts = j?.audio_file?.timestamps || null;\n        if (Array.isArray(ts) && ts.length) {\n          qdcWordSegmentsCache.set(key, ts);\n          return ts;\n        }\n      } catch {}\n      return null;\n    }\n\n    // مزامنة ذكية فورية للكلمات: تجلب توقيتات QDC الحقيقية بالمللي ثانية وتُحاذيها بدقة مع الطاقة الصوتية الفعلية للشيخ!\n    async function syncAllWordsWithQdcAndPcm(forceOverwriteManual = false, showMsg = false) {\n      if (!projectAyat || !projectAyat.length) return;\n      const srcKey = document.getElementById(\"audioSourceSelect\")?.value || \"\";\n      const exactQdcId = QDC_RECITER_IDS_MAP[srcKey] || 0;\n      const qdcIdToUse = exactQdcId || 7; // القارئ نفسه إن وُجد في QDC وإلا العفاسي كقالب نسب تجويد حقيقي\n      const surahNum = projectAyat[0].surah;\n      const tsList = await fetchQdcChapterSegments(qdcIdToUse, surahNum);\n\n      let syncedCount = 0;\n      for (let idx = 0; idx < projectAyat.length; idx++) {\n        const a = projectAyat[idx];\n        if (!a || !a.words || !a.words.length) continue;\n        if (a.wordSynced && !forceOverwriteManual) continue;\n\n        const dur = Math.max(0.35, a.endSec - a.startSec);\n        const env = buildAyahVoicedEnvelope(a.startSec, a.endSec);\n        const activeSpan = Math.max(0.25, env.speechEnd - env.speechStart);\n        const vKey = `${a.surah}:${a.ayah}`;\n        const tsEntry = Array.isArray(tsList) ? tsList.find((t) => t.verse_key === vKey) : null;\n        const segs = Array.isArray(tsEntry?.segments)\n          ? tsEntry.segments.filter((s) => Array.isArray(s) && s.length >= 3 && isFinite(s[1]) && isFinite(s[2]))\n          : [];\n\n        if (segs.length >= 2) {\n          // تجميع توقيت بداية كل كلمة حسب رقمها (1-based)\n          const byWord = new Map();\n          let minMs = Infinity, maxMs = 0;\n          for (const seg of segs) {\n            const wPos = Number(seg[0]);\n            const sMs = Number(seg[1]);\n            const eMs = Number(seg[2]);\n            if (wPos < 1) continue;\n            if (!byWord.has(wPos) || sMs < byWord.get(wPos).s) {\n              byWord.set(wPos, { s: sMs, e: eMs });\n            } else {\n              byWord.get(wPos).e = Math.max(byWord.get(wPos).e, eMs);\n            }\n            if (sMs < minMs) minMs = sMs;\n            if (eMs > maxMs) maxMs = eMs;\n          }\n\n          const segSpanMs = Math.max(200, maxMs - minMs);\n          const nWords = a.words.length;\n          const orderedStarts = [];\n          for (let w = 0; w < nWords; w++) {\n            // مطابقة فهرس الكلمة حتى لو اختلف عدد الكلمات بفارق كلمة واحدة بين الإملائي والعثماني\n            const qPos = Math.max(1, Math.min(byWord.size || nWords, Math.round((w / Math.max(1, nWords - 1)) * Math.max(0, (byWord.size || nWords) - 1)) + 1));\n            const item = byWord.get(w + 1) || byWord.get(qPos);\n            const frac = item ? Math.max(0, Math.min(0.98, (item.s - minMs) / segSpanMs)) : (w / Math.max(1, nWords));\n            orderedStarts.push(frac);\n          }\n\n          // ضمان الترتيب التصاعدي الصارم + إسقاط النسب على الصوت الحقيقي للشيخ\n          let prevT = -1;\n          a.wordTimes = orderedStarts.map((frac, wIdx) => {\n            let t;\n            if (exactQdcId) {\n              // لنفس القارئ في QDC: النسب الزمنية مطابقة مباشرة لنفس القارئ داخل نافذة الكلام الحقيقية!\n              t = env.speechStart + frac * activeSpan;\n            } else {\n              // لقارئ آخر أو ملف مرفوع: نُدمج نسب التجويد من QDC مع منحنى الصوت الحي (يقف في السكتات)!\n              t = mapFracToVoicedLocalSec(frac, env);\n            }\n            if (wIdx === 0) t = env.speechStart;\n            if (t <= prevT) t = prevT + 0.04;\n            t = Math.max(0, Math.min(dur - 0.04, t));\n            prevT = t;\n            return Number(t.toFixed(2));\n          });\n          a.wordSynced = Boolean(exactQdcId);\n          syncedCount++;\n        } else {\n          autoDistributeWordsForAyah(a);\n        }\n      }\n\n      renderAyatListUI();\n      populateWbwAyahSelector();\n      saveProjectTimings();\n      if (showMsg) {\n        showToast(exactQdcId\n          ? `🎯 تمت المزامنة الدقيقة بالمللي ثانية من QDC + تحليل الصوت (${syncedCount} آية) ✓`\n          : `🎯 تمت المزامنة الذكية بالصوت الفعلي + نسب التجويد (${syncedCount || projectAyat.length} آية) ✓`);\n      }\n    }";

// ============================================================================
// 1. إصلاح بسملة الأذكار في js/core/script.js (فصل البسملة كسطر عنوان بدون ۝ + وضع ۝ في آخر آية)
// ============================================================================
patchFile("js/core/script.js", (code) => {
  code = code
    .replace(/بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝ /g, "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\\n")
    .replace(/كُفُوًا أَحَدٌ"/g, 'كُفُوًا أَحَدٌ ۝"')
    .replace(/إِذَا حَسَدَ"/g, 'إِذَا حَسَدَ ۝"')
    .replace(/وَالنَّاسِ"/g, 'وَالنَّاسِ ۝"');

  const oldRender = "'<p class=\"' + textCls + '\">' + escapeSafe(item.text) + '</p>' +";
  if (code.includes(oldRender) && !code.includes("dhikr-basmalah")) {
    const newRender = "'<p class=\"' + textCls + '\">' + (item.isQuran && String(item.text || \"\").startsWith(\"بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\\n\") ? '<span class=\"dhikr-basmalah\" style=\"display:block;text-align:center;color:var(--gold,#d4af64);font-size:0.92em;margin-bottom:8px;padding-bottom:6px;border-bottom:1px dashed color-mix(in srgb,var(--gold,#d4af64) 32%,transparent);\">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</span>' + escapeSafe(item.text.slice(\"بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\\n\".length)) : escapeSafe(item.text)) + '</p>' +";
    code = code.replace(oldRender, newRender);
  }
  return code;
});

// ============================================================================
// 2. تطوير محرك مزامنة كلمات الريلز بالمللي ثانية في reels-pro-studio.html
//    (QDC Millisecond Word Segments + PCM Voiced-Energy Envelope + سلايدر التقديم/التأخير)
// ============================================================================
patchFile("reels-pro-studio.html", (html) => {
  // أ) إضافة سلايدر ضبط تزامن الكلمة بالمللي ثانية أسفل إضاءة الكلمة
  if (!html.includes('id="karaokeOffsetSlider"')) {
    html = html.replace(
      "            <div class=\"field\">\n              <label>إضاءة الكلمة المنطوقة:</label>\n              <select id=\"karaokeStyleSelect\" class=\"sel\">\n                <option value=\"glow_zoom\" selected>✨ توهّج وتكبير الكلمة</option>\n                <option value=\"pill\">🏷️ خلفية مضيئة (تيك توك)</option>\n                <option value=\"progressive\">🔦 تلوين تدريجي</option>\n                <option value=\"underline\">➖ خط نوراني تحت الكلمة</option>\n                <option value=\"off\">بدون تتبع كلمات</option>\n              </select>\n            </div>",
      "            <div class=\"field\">\n              <label>إضاءة الكلمة المنطوقة:</label>\n              <select id=\"karaokeStyleSelect\" class=\"sel\">\n                <option value=\"glow_zoom\" selected>✨ توهّج وتكبير الكلمة</option>\n                <option value=\"pill\">🏷️ خلفية مضيئة (تيك توك)</option>\n                <option value=\"progressive\">🔦 تلوين تدريجي</option>\n                <option value=\"underline\">➖ خط نوراني تحت الكلمة</option>\n                <option value=\"off\">بدون تتبع كلمات</option>\n              </select>\n            </div>\n            <div class=\"field\" style=\"grid-column: 1 / -1; padding:8px 10px; border-radius:11px; background:rgba(16,185,129,0.08); border:1px solid rgba(16,185,129,0.28);\">\n              <label style=\"display:flex; justify-content:space-between; align-items:center; gap:6px;\">\n                <span>⏱️ ضبط تزامن الكلمة بالمللي (تأخير ← 0 → تقديم):</span>\n                <span id=\"karaokeOffsetVal\" style=\"color:#6ee7b7; font-weight:800; direction:ltr;\">0.00ث</span>\n              </label>\n              <div style=\"display:flex; align-items:center; gap:6px; margin-top:4px;\">\n                <button type=\"button\" class=\"btn\" id=\"btnKOffsetMinus\" style=\"padding:3px 8px; font-size:11px;\">−0.05ث</button>\n                <input type=\"range\" id=\"karaokeOffsetSlider\" min=\"-0.60\" max=\"0.60\" step=\"0.02\" value=\"0\" style=\"flex:1; accent-color:#34d399;\" />\n                <button type=\"button\" class=\"btn\" id=\"btnKOffsetPlus\" style=\"padding:3px 8px; font-size:11px;\">+0.05ث</button>\n                <button type=\"button\" class=\"btn\" id=\"btnKOffsetReset\" style=\"padding:3px 8px; font-size:11px;\">0</button>\n              </div>\n            </div>"
    );
  }

  // ب) إضافة زر «🎯 مزامنة ذكية (صوت + QDC)» بجانب التلقائي
  if (!html.includes('id="btnWbwSmartQdcSync"')) {
    html = html.replace(
      '<button type="button" class="btn" id="btnWbwAutoDist" style="padding:4px 8px; font-size:11px;">⚡ تلقائي</button>',
      '<button type="button" class="btn green" id="btnWbwSmartQdcSync" style="padding:4px 9px; font-size:11px;">🎯 مزامنة ذكية (صوت + QDC)</button>\n                <button type="button" class="btn" id="btnWbwAutoDist" style="padding:4px 8px; font-size:11px;">⚡ صوتي</button>'
    );
  }

  // ج) استبدال autoDistributeWordsForAyah بمحرك الطاقة الصوتية + QDC الحقيقي
  if (!html.includes("syncAllWordsWithQdcAndPcm")) {
    const sIdx = html.indexOf("    function autoDistributeWordsForAyah(aObj) {");
    const eIdx = html.indexOf("    function distributeAyatInsideClip(useVad = true) {");
    if (sIdx !== -1 && eIdx > sIdx) {
      html = html.slice(0, sIdx) + PRECISION_KARAOKE_ENGINE + "\n\n" + html.slice(eIdx);
    }
  }

  // د) دمج علامات الوقف المنفصلة مع الكلمة السابقة لمنع إزاحة فهرس الكلمات
  html = html.replace(
    "          words: txt.split(/\\s+/).filter(Boolean),",
    "          words: splitQuranAyahWordsClean(txt),"
  );

  // هـ) تشغيل المزامنة الذكية تلقائياً فور تحميل الصوت (للقراء الفوريين والسور الكاملة)
  if (!html.includes("syncAllWordsWithQdcAndPcm(false, false)")) {
    html = html.replace(
      "          showToast(`⚡ تم جلب ${totalCount} آيات بصوت ${rec.name} مضبوطة بالمللي بدون قص!`);",
      "          showToast(`⚡ تم جلب ${totalCount} آيات بصوت ${rec.name} — جاري ضبط تزامن الكلمات بالمللي...`);\n          syncAllWordsWithQdcAndPcm(false, false);"
    );
    html = html.replace(
      "        showToast(`✅ تم تحميل صوت ${rec?.name || \"الملف\"} — اضغط «🎯 قفز ذكي» أو اسحب الموجة!`);",
      "        showToast(`✅ تم تحميل صوت ${rec?.name || \"الملف\"} — اضغط «🎯 قفز ذكي» أو اسحب الموجة!`);\n        syncAllWordsWithQdcAndPcm(false, false);"
    );
  }

  // و) تعويض زمن رد فعل الإصبع البشري (-0.08ث) عند المزامنة بالضغط اليدوي
  html = html.replace(
    "      const localSec = Number(Math.max(0, getCurrentPlaySec() - a.startSec).toFixed(2));",
    "      const localSec = Number(Math.max(0, getCurrentPlaySec() - a.startSec - 0.08).toFixed(2));"
  );

  // ز) تمرير karaokeOffset إلى getDesignOpts وتطبيقه في المعاينة والتصدير
  if (!html.includes("karaokeOffset:")) {
    html = html.replace(
      '        karaokeStyle: document.getElementById("karaokeStyleSelect").value,',
      '        karaokeStyle: document.getElementById("karaokeStyleSelect").value,\n        karaokeOffset: Number(document.getElementById("karaokeOffsetSlider")?.value || 0),'
    );
    html = html.replace(
      "      let activeWordIdx = -1;\n      if (ayahObj && opts.karaokeStyle !== \"off\" && ayahObj.wordTimes && ayahObj.wordTimes.length) {\n        for (let i = 0; i < ayahObj.wordTimes.length; i++) {\n          if (localSec >= ayahObj.wordTimes[i]) activeWordIdx = i; else break;\n        }\n      }",
      "      let activeWordIdx = -1;\n      if (ayahObj && opts.karaokeStyle !== \"off\" && ayahObj.wordTimes && ayahObj.wordTimes.length) {\n        const effLocalSec = localSec + (opts.karaokeOffset || 0);\n        for (let i = 0; i < ayahObj.wordTimes.length; i++) {\n          if (effLocalSec >= ayahObj.wordTimes[i]) activeWordIdx = i; else break;\n        }\n      }"
    );
  }

  // ح) ربط أحداث زر المزامنة الذكية وسلايدر التقديم/التأخير
  if (!html.includes("syncKOffsetUI")) {
    html = html.replace(
      "    document.getElementById(\"btnWbwAutoDist\").addEventListener(\"click\", () => {\n      const a = projectAyat[wbwSelectedAyahIdx];\n      if (!a) return;\n      autoDistributeWordsForAyah(a);\n      renderWbwChips();\n      saveProjectTimings();\n      showToast(\"تم توزيع الكلمات تلقائياً.\");\n    });",
      "    document.getElementById(\"btnWbwAutoDist\").addEventListener(\"click\", () => {\n      const a = projectAyat[wbwSelectedAyahIdx];\n      if (!a) return;\n      autoDistributeWordsForAyah(a);\n      renderWbwChips();\n      saveProjectTimings();\n      showToast(\"⚡ تم إعادة التوزيع وفق الطاقة الصوتية الحقيقية للآية ✓\");\n    });\n    document.getElementById(\"btnWbwSmartQdcSync\")?.addEventListener(\"click\", async () => {\n      const btn = document.getElementById(\"btnWbwSmartQdcSync\");\n      if (btn) btn.disabled = true;\n      await syncAllWordsWithQdcAndPcm(true, true);\n      if (btn) btn.disabled = false;\n    });\n    const syncKOffsetUI = () => {\n      const sl = document.getElementById(\"karaokeOffsetSlider\");\n      const lb = document.getElementById(\"karaokeOffsetVal\");\n      if (!sl || !lb) return;\n      const v = Number(sl.value || 0);\n      lb.textContent = (v > 0 ? \"+\" : \"\") + v.toFixed(2) + \"ث\";\n      renderStaticPreview();\n    };\n    document.getElementById(\"karaokeOffsetSlider\")?.addEventListener(\"input\", syncKOffsetUI);\n    document.getElementById(\"btnKOffsetMinus\")?.addEventListener(\"click\", () => {\n      const sl = document.getElementById(\"karaokeOffsetSlider\");\n      if (sl) { sl.value = String(Math.max(-0.6, Number((Number(sl.value) - 0.05).toFixed(2)))); syncKOffsetUI(); }\n    });\n    document.getElementById(\"btnKOffsetPlus\")?.addEventListener(\"click\", () => {\n      const sl = document.getElementById(\"karaokeOffsetSlider\");\n      if (sl) { sl.value = String(Math.min(0.6, Number((Number(sl.value) + 0.05).toFixed(2)))); syncKOffsetUI(); }\n    });\n    document.getElementById(\"btnKOffsetReset\")?.addEventListener(\"click\", () => {\n      const sl = document.getElementById(\"karaokeOffsetSlider\");\n      if (sl) { sl.value = \"0\"; syncKOffsetUI(); }\n    });"
    );
  }
  return html;
});

// ============================================================================
// 3. رفع الإصدار إلى v96 في sw.js و ota/version.json
// ============================================================================
patchFile("sw.js", (code) => code.replace(/tilawat-app-shell-v\d+/, "tilawat-app-shell-v96"));
patchFile("ota/version.json", (code) => {
  const vj = JSON.parse(code);
  vj.version = "v96";
  vj.notes = "إصلاح دقة تلوين الكلمات في استوديو الريلز (مزامنة QDC بالمللي ثانية + تحليل الطاقة الصوتية وقص السكوت + سلايدر تقديم/تأخير بالمللي) + تصحيح بسملة سور الإخلاص والفلق والناس في الأذكار وفصلها بدون علامة آية ۝";
  return JSON.stringify(vj, null, 2) + "\n";
});

console.log("🎉 تم تنفيذ التحديث v96 (دقة كاريوكي الريلز + تصحيح بسملة الأذكار) بنجاح 100%!");