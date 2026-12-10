const fs = require("fs");

function patchFile(filePath, mutator) {
  const raw = fs.readFileSync(filePath, "utf8");
  const normalized = raw.replace(/\r\n/g, "\n");
  const updated = mutator(normalized);
  fs.writeFileSync(filePath, updated, "utf8");
  console.log("✅ تم تحديث:", filePath);
}

const EQUIV_PATCH = [
  '"هكذا": "هاكذا", "هذا": "هاذا", "هذه": "هاذه", "ذلك": "ذالك", "اله": "الاه",',
  '    "الربوا": "الربا", "الصلوت": "الصلوات", "صلوت": "صلوات", "العلمين": "العالمين", "العلمون": "العالمون",',
  '    "الظلمين": "الظالمين", "الظلمون": "الظالمون", "الكفرين": "الكافرين", "الكفرون": "الكافرون",',
  '    "الخلدين": "الخالدين", "الصلحت": "الصالحات", "الملئكه": "الملائكه", "المليكه": "الملائكه",',
  '    "الكتب": "الكتاب", "القيمه": "القيامه", "المنفقين": "المنافقين", "الصبرين": "الصابرين",',
  '    "الشكرين": "الشاكرين", "الصدقين": "الصادقين", "السجدين": "الساجدين", "الركعين": "الراكعين",',
  '    "الغفلين": "الغافلين", "اليل": "الليل", "يايها": "ياايها", "هانتم": "هاانتم", "اسرايل": "اسرائيل",',
  '    "القرءان": "القران", "تومنون": "تؤمنون", "يومنون": "يؤمنون", "مومنون": "مؤمنون", "مومنين": "مؤمنين",',
  '    "الضعفوا": "الضعفاء", "العلموا": "العلماء", "شركوا": "شركاء", "انبوا": "انباء", "شاي": "شي"',
  '  };'
].join("\n");

const CONFLICT_AND_SIM_BLOCK = [
  '  const PRONOUN_K_STEMS = new Set([',
  '    "ل", "ب", "في", "من", "عن", "علي", "الي", "رب", "مع", "عند", "ان", "نفس", "قبل", "بعد", "يد", "قلب", "اهل", "قوم"',
  '  ]);',
  '  const SHORT_CONFLICT_PAIRS = new Set([',
  '    "قل|قال", "قال|قل", "انا|انه", "انه|انا", "هو|هي", "هي|هو",',
  '    "لا|لم", "لم|لا", "لا|لن", "لن|لا", "لم|لن", "لن|لم",',
  '    "من|عن", "عن|من", "ان|اذ", "اذ|ان", "اذا|اذ", "اذ|اذا", "ان|او", "او|ان"',
  '  ]);',
  '',
  '  // حارس الدقة القرآنية (v91): يمنع تمرير أخطاء الحفظ الدقيقة (يشكرون/تشكرون، عليهم/عليكم، المؤمنون/المؤمنين، وقالوا/فقالوا، قل/قال)',
  '  function detectCriticalQuranicConflict(spokenRaw, expectedRaw) {',
  '    const a = normalizeQuranic(spokenRaw);',
  '    const b = normalizeQuranic(expectedRaw);',
  '    if (!a || !b || a === b) return null;',
  '    if (QURAN_EQUIV_MAP[a] === b || QURAN_EQUIV_MAP[b] === a) return null;',
  '',
  '    if (a.length >= 3 && b.length >= 3) {',
  '      if (((a[0] === "و" && b[0] === "ف") || (a[0] === "ف" && b[0] === "و")) && simScore(a.slice(1), b.slice(1)) >= 0.84) {',
  '        return "حرف العطف (" + a[0] + " بدل " + b[0] + ")";',
  '      }',
  '    }',
  '',
  '    let wa = a;',
  '    let wb = b;',
  '    if (wa.length >= 5 && wb.length >= 5 && wa[0] === wb[0] && "وفلس".includes(wa[0])) {',
  '      wa = wa.slice(1);',
  '      wb = wb.slice(1);',
  '    }',
  '    if (wa.length >= 4 && wb.length >= 4 && wa[0] !== wb[0] && !wa.startsWith("ال") && !wb.startsWith("ال")) {',
  '      if ("يتنا".includes(wa[0]) && "يتنا".includes(wb[0]) && simScore(wa.slice(1), wb.slice(1)) >= 0.80) {',
  '        return "حرف المضارعة (" + wa[0] + " بدل " + wb[0] + ")";',
  '      }',
  '    }',
  '',
  '    const pPairs = [["هم", "كم"], ["هن", "كن"], ["هما", "كما"], ["هم", "هن"], ["كم", "كن"], ["هم", "نا"], ["كم", "نا"]];',
  '    for (let k = 0; k < pPairs.length; k++) {',
  '      const p1 = pPairs[k][0];',
  '      const p2 = pPairs[k][1];',
  '      if (a.endsWith(p1) && b.endsWith(p2) && a.length > p1.length && a.slice(0, -p1.length) === b.slice(0, -p2.length)) {',
  '        return "الضمير (" + p1 + " بدل " + p2 + ")";',
  '      }',
  '      if (a.endsWith(p2) && b.endsWith(p1) && a.length > p2.length && a.slice(0, -p2.length) === b.slice(0, -p1.length)) {',
  '        return "الضمير (" + p2 + " بدل " + p1 + ")";',
  '      }',
  '    }',
  '',
  '    if ((a.endsWith("ها") && b.endsWith("ه") && b.length >= 2 && a.slice(0, -2) === b.slice(0, -1)) ||',
  '        (b.endsWith("ها") && a.endsWith("ه") && a.length >= 2 && b.slice(0, -2) === a.slice(0, -1))) {',
  '      return "الضمير (ها / ه)";',
  '    }',
  '',
  '    if ((a.endsWith("ك") && b.endsWith("ه") && a.slice(0, -1) === b.slice(0, -1) && PRONOUN_K_STEMS.has(a.slice(0, -1))) ||',
  '        (b.endsWith("ك") && a.endsWith("ه") && b.slice(0, -1) === a.slice(0, -1) && PRONOUN_K_STEMS.has(b.slice(0, -1)))) {',
  '      return "الضمير (ك / ه)";',
  '    }',
  '',
  '    if (a.length >= 5 && b.length >= 5 && a.slice(0, -2) === b.slice(0, -2)) {',
  '      if ((a.endsWith("ون") && b.endsWith("ين")) || (a.endsWith("ين") && b.endsWith("ون"))) {',
  '        return "نهاية الجمع (ون / ين)";',
  '      }',
  '    }',
  '',
  '    if (a.length >= 3 && b.length >= 3) {',
  '      if ((a + "ت" === b || b + "ت" === a) && !a.endsWith("ه") && !b.endsWith("ه")) {',
  '        return "تاء التأنيث";',
  '      }',
  '      if (a + "وا" === b || b + "وا" === a) {',
  '        return "الإفراد والجمع (وا)";',
  '      }',
  '    }',
  '',
  '    if (SHORT_CONFLICT_PAIRS.has(a + "|" + b)) {',
  '      return "تبديل الكلمة (" + a + " بدل " + b + ")";',
  '    }',
  '    return null;',
  '  }',
  '',
  '  function quranWordSimilarity(spokenRaw, expectedRaw) {',
  '    const a = normalizeQuranic(spokenRaw);',
  '    const b = normalizeQuranic(expectedRaw);',
  '    if (!a || !b) return 0;',
  '    if (a === b) return 1.0;',
  '',
  '    if (QURAN_EQUIV_MAP[a] && QURAN_EQUIV_MAP[a] === b) return 0.98;',
  '    if (QURAN_EQUIV_MAP[b] && QURAN_EQUIV_MAP[b] === a) return 0.98;',
  '',
  '    if (detectCriticalQuranicConflict(a, b)) return 0.25;',
  '',
  '    if (a.endsWith("ه") && b.endsWith("ت") && a.slice(0, -1) === b.slice(0, -1)) return 0.96;',
  '    if (b.endsWith("ه") && a.endsWith("ت") && a.slice(0, -1) === b.slice(0, -1)) return 0.96;',
  '',
  '    if (a.length >= 4 && b.length >= 4) {',
  '      if (a.endsWith("ا") && a.slice(0, -1) === b) return 0.92;',
  '      if (b.endsWith("ا") && b.slice(0, -1) === a) return 0.92;',
  '    }',
  '',
  '    const sa = toQuranSkeleton(a);',
  '    const sb = toQuranSkeleton(b);',
  '    if (sa === sb && sa.length >= 2) return 0.96;',
  '    if (sa.endsWith("ه") && sb.endsWith("ت") && sa.slice(0, -1) === sb.slice(0, -1)) return 0.94;',
  '',
  '    const rawSim = simScore(a, b);',
  '    const skelSim = (sa.length >= 2 && sb.length >= 2) ? simScore(sa, sb) * 0.95 : 0;',
  '',
  '    let phonSim = 0;',
  '    if (vhConfig.sensitivity !== "strict") {',
  '      const pa = toPhoneticRoot(sa || a);',
  '      const pb = toPhoneticRoot(sb || b);',
  '      if (pa === pb && pa.length >= 2) phonSim = 0.91;',
  '      else if (pa.length >= 3 && pb.length >= 3) phonSim = simScore(pa, pb) * 0.89;',
  '    }',
  '',
  '    return Math.max(rawSim, skelSim, phonSim);',
  '  }',
  '',
  '  function getMatchThreshold(sensitivity, wordLen = 4) {',
  '    let base = sensitivity === "relaxed" ? 0.62 : sensitivity === "strict" ? 0.84 : 0.72;',
  '    if (wordLen <= 3 && sensitivity !== "strict") {',
  '      base = Math.min(base, 0.64);',
  '    }',
  '    return base;',
  '  }',
  '',
  '  // اختيار أفضل بديل من بدائل جوجل الخمسة في أندرويد APK لمنع التوقيف المفاجئ وأنت تقرأ صح',
  '  function pickBestFromAlternativesArray(altsRaw) {',
  '    if (!Array.isArray(altsRaw) || !altsRaw.length) return "";',
  '    const primary = String(altsRaw[0] || "").trim();',
  '    if (altsRaw.length <= 1 || vhLocatingMode || !vhPageWords.length) return primary;',
  '',
  '    const upcoming = vhPageWords.slice(vhCursorIdx, vhCursorIdx + 10).map((el) => el.dataset.wtext || "");',
  '    if (!upcoming.length) return primary;',
  '',
  '    let bestText = primary;',
  '    let bestScore = -1;',
  '    const altCount = Math.min(5, altsRaw.length);',
  '',
  '    for (let a = 0; a < altCount; a++) {',
  '      const cand = String(altsRaw[a] || "").trim();',
  '      const toks = normalizeQuranic(cand).split(" ").filter(Boolean);',
  '      if (!toks.length) continue;',
  '',
  '      let score = 0;',
  '      let wPtr = 0;',
  '      for (let t = 0; t < toks.length; t++) {',
  '        for (let look = wPtr; look < Math.min(upcoming.length, wPtr + 3); look++) {',
  '          const sc = quranWordSimilarity(toks[t], upcoming[look]);',
  '          if (sc >= 0.70) {',
  '            score += sc + (look === 0 ? 0.25 : 0);',
  '            wPtr = look + 1;',
  '            break;',
  '          }',
  '        }',
  '      }',
  '      score -= a * 0.01;',
  '      if (score > bestScore) {',
  '        bestScore = score;',
  '        bestText = cand;',
  '      }',
  '    }',
  '    return bestText;',
  '  }'
].join("\n");

patchFile("js/mushaf/mushaf-voice-hifz.js", (code) => {
  if (!code.includes('"الربوا": "الربا"')) {
    code = code.replace(
      '"هكذا": "هاكذا", "هذا": "هاذا", "هذه": "هاذه", "ذلك": "ذالك", "اله": "الاه"\n  };',
      EQUIV_PATCH
    );
  }

  if (!code.includes("detectCriticalQuranicConflict")) {
    const sIdx = code.indexOf("  function quranWordSimilarity(spokenRaw, expectedRaw) {");
    const eIdx = code.indexOf("  function isSwallowableFastWord(expNorm) {");
    if (sIdx !== -1 && eIdx > sIdx) {
      code = code.slice(0, sIdx) + CONFLICT_AND_SIM_BLOCK + "\n\n" + code.slice(eIdx);
    }
  }

  if (!code.includes("let vhLastMatchedTs = 0;")) {
    code = code.replace(
      "let vhConsecutiveMismatches = 0;",
      "let vhConsecutiveMismatches = 0;\n  let vhLastMatchedTs = 0;"
    );
    code = code.replace(
      "    vhLastActivityTs = Date.now();\n    updateCursorHighlight();\n  }",
      "    vhLastActivityTs = Date.now();\n    vhLastMatchedTs = Date.now();\n    updateCursorHighlight();\n  }"
    );
  }

  const oldR56 = [
    '      // 5.6) محرك الملاحقة السريعة (يعمل في interim و final):',
    '      // إذا شوش جوجل على كلمة واحدة وسط قراءة سريعة متصلة وطابقت الكلمتان التاليتان تماماً -> لا تجمّد المؤشر!',
    '      if (vhCursorIdx + 2 < vhPageWords.length && i + 2 < normWords.length) {',
    '        const next1 = vhPageWords[vhCursorIdx + 1];',
    '        const next2 = vhPageWords[vhCursorIdx + 2];',
    '        const n1Ok = quranWordSimilarity(normWords[i + 1], next1.dataset.wtext || "") >= 0.76;',
    '        const n2Ok = quranWordSimilarity(normWords[i + 2], next2.dataset.wtext || "") >= 0.76;',
    '        if (n1Ok && n2Ok) {',
    '          // تشويش صوتي بسيط في الحدر: نقبلها ونسرّع المؤشر فوراً',
    '          markCursorWordCorrect(curEl);',
    '          markCursorWordCorrect(next1);',
    '          markCursorWordCorrect(next2);',
    '          i += 3;',
    '          continue;',
    '        }',
    '        // حالة تقسيم جوجل كلمة واحدة سريعة إلى رمزين مشوشين قبل كلمتين صحيحتين',
    '        if (i + 3 < normWords.length &&',
    '            quranWordSimilarity(normWords[i + 2], next1.dataset.wtext || "") >= 0.78 &&',
    '            quranWordSimilarity(normWords[i + 3], next2.dataset.wtext || "") >= 0.78) {',
    '          markCursorWordCorrect(curEl);',
    '          markCursorWordCorrect(next1);',
    '          markCursorWordCorrect(next2);',
    '          i += 4;',
    '          continue;',
    '        }',
    '      }'
  ].join("\n");

  const newR56 = [
    '      // 5.6) محرك الملاحقة السريعة الذكي (v91): يمنع تمرير أخطاء الحفظ الدقيقة (مثل يشكرون/تشكرون)',
    '      const criticalConflictNow = detectCriticalQuranicConflict(spk, expText);',
    '      if (!criticalConflictNow && vhCursorIdx + 2 < vhPageWords.length && i + 2 < normWords.length) {',
    '        const next1 = vhPageWords[vhCursorIdx + 1];',
    '        const next2 = vhPageWords[vhCursorIdx + 2];',
    '        const n1Ok = quranWordSimilarity(normWords[i + 1], next1.dataset.wtext || "") >= 0.78;',
    '        const n2Ok = quranWordSimilarity(normWords[i + 2], next2.dataset.wtext || "") >= 0.78;',
    '        const curSimNow = quranWordSimilarity(spk, expText);',
    '        if (n1Ok && n2Ok && (curSimNow >= 0.50 || matchesUnconsumedAlternative(unconsumedAlts, expText, threshold))) {',
    '          markCursorWordCorrect(curEl);',
    '          markCursorWordCorrect(next1);',
    '          markCursorWordCorrect(next2);',
    '          i += 3;',
    '          continue;',
    '        }',
    '        if (i + 3 < normWords.length &&',
    '            !detectCriticalQuranicConflict(spk + normWords[i + 1], expText) &&',
    '            quranWordSimilarity(spk + normWords[i + 1], expText) >= 0.50 &&',
    '            quranWordSimilarity(normWords[i + 2], next1.dataset.wtext || "") >= 0.78 &&',
    '            quranWordSimilarity(normWords[i + 3], next2.dataset.wtext || "") >= 0.78) {',
    '          markCursorWordCorrect(curEl);',
    '          markCursorWordCorrect(next1);',
    '          markCursorWordCorrect(next2);',
    '          i += 4;',
    '          continue;',
    '        }',
    '      }'
  ].join("\n");
  if (code.includes(oldR56)) code = code.replace(oldR56, newR56);

  const oldR6 = [
    '        for (let back = 1; back <= backLimit; back++) {',
    '          if (quranWordSimilarity(spk, vhPageWords[vhCursorIdx - back].dataset.wtext || "") >= 0.72) {',
    '            isBreathRepeat = true;',
    '            break;',
    '          }',
    '        }'
  ].join("\n");
  const newR6 = [
    '        const justMatchedRecently = (Date.now() - vhLastMatchedTs) < 2200;',
    '        for (let back = 1; back <= backLimit; back++) {',
    '          const prevW = vhPageWords[vhCursorIdx - back].dataset.wtext || "";',
    '          const backThresh = (isFinal && back <= 3 && justMatchedRecently && !criticalConflictNow) ? 0.55 : 0.72;',
    '          if (quranWordSimilarity(spk, prevW) >= backThresh) {',
    '            isBreathRepeat = true;',
    '            break;',
    '          }',
    '        }'
  ].join("\n");
  if (code.includes(oldR6)) code = code.replace(oldR6, newR6);

  code = code.replace(
    '        const partialCur = quranWordSimilarity(spk, expText) >= 0.45;\n        if (nextMatches && partialCur) {',
    '        const partialCur = !criticalConflictNow && quranWordSimilarity(spk, expText) >= 0.52;\n        if (nextMatches && partialCur) {'
  );

  const oldR10 = [
    '      // 10) كشف الخطأ الحقيقي مع صوت الخطأ المميز والاهتزاز',
    '      const skippedToNext = vhCursorIdx + 1 < vhPageWords.length &&',
    '        quranWordSimilarity(spk, vhPageWords[vhCursorIdx + 1].dataset.wtext || "") >= 0.80;',
    '',
    '      const isRealMismatch = skippedToNext || spk.length >= 3 || vhConsecutiveMismatches >= 2;',
    '      if (isRealMismatch) {',
    '        if (vhSameWordFailWid === curWid) vhSameWordFailCount++;',
    '        else {',
    '          vhSameWordFailWid = curWid;',
    '          vhSameWordFailCount = 1;',
    '        }',
    '',
    '        if (vhSameWordFailCount >= 3) {',
    '          vhSameWordFailWid = "";',
    '          vhSameWordFailCount = 0;',
    '          revealHintWord(curEl, false);',
    '          i++;',
    '          continue;',
    '        }',
    '',
    '        vhConsecutiveMismatches = 0;',
    '        const errLabel = skippedToNext ? ("تخطّيت كلمة (نطقت: " + spk + ")") : spk;',
    '        triggerInstantMistakeAlert(curEl, errLabel);',
    '        return;',
    '      } else {',
    '        vhConsecutiveMismatches++;',
    '      }'
  ].join("\n");

  const newR10 = [
    '      // 9.5) حماية من التوقف المفاجئ إذا قطع جوجل الكلمة في منتصفها عند أخذ النفس',
    '      if (!criticalConflictNow && i === normWords.length - 1 && spk.length >= 2 && spk.length < expNorm.length && expNorm.startsWith(spk)) {',
    '        vhTrailingPrefix = spk;',
    '        i++;',
    '        continue;',
    '      }',
    '',
    '      // 10) كشف الخطأ الحقيقي مع رسالة تشخيصية دقيقة',
    '      const skippedToNext = vhCursorIdx + 1 < vhPageWords.length &&',
    '        quranWordSimilarity(spk, vhPageWords[vhCursorIdx + 1].dataset.wtext || "") >= 0.80;',
    '',
    '      const isShortTrailingGlitch = !criticalConflictNow && !skippedToNext &&',
    '        spk.length <= 3 && (Date.now() - vhLastMatchedTs) < 1100 && vhConsecutiveMismatches === 0;',
    '      if (isShortTrailingGlitch) {',
    '        vhConsecutiveMismatches++;',
    '        i++;',
    '        continue;',
    '      }',
    '',
    '      const isRealMismatch = Boolean(criticalConflictNow) || skippedToNext || spk.length >= 3 || vhConsecutiveMismatches >= 2;',
    '      if (isRealMismatch) {',
    '        if (vhSameWordFailWid === curWid) vhSameWordFailCount++;',
    '        else {',
    '          vhSameWordFailWid = curWid;',
    '          vhSameWordFailCount = 1;',
    '        }',
    '',
    '        if (vhSameWordFailCount >= 3 && !criticalConflictNow) {',
    '          vhSameWordFailWid = "";',
    '          vhSameWordFailCount = 0;',
    '          revealHintWord(curEl, false);',
    '          i++;',
    '          continue;',
    '        }',
    '',
    '        vhConsecutiveMismatches = 0;',
    '        const errLabel = criticalConflictNow',
    '          ? ("انتبه لـ " + criticalConflictNow + " — نطقت «" + spk + "»")',
    '          : (skippedToNext ? ("تخطّيت كلمة (نطقت: " + spk + ")") : ("نطقت «" + spk + "»"));',
    '        triggerInstantMistakeAlert(curEl, errLabel);',
    '        return;',
    '      } else {',
    '        vhConsecutiveMismatches++;',
    '      }'
  ].join("\n");
  if (code.includes(oldR10)) code = code.replace(oldR10, newR10);

  code = code
    .replace("      const bestTxt = altsRaw[0];", "      const bestTxt = pickBestFromAlternativesArray(altsRaw) || altsRaw[0];")
    .replace("            const normFinals = altsNorm[0];", '            const normFinals = normalizeQuranic(bestTxt).split(" ").filter(Boolean);')
    .replace("          const normPartial = altsNorm[0];", '          const normPartial = normalizeQuranic(bestTxt).split(" ").filter(Boolean);')
    .replace("const delay = vhWebErrorStreak > 0 ? (450 * vhWebErrorStreak) : 160;", "const delay = vhWebErrorStreak > 0 ? (420 * vhWebErrorStreak) : 60;");

  return code;
});

patchFile("sw.js", (code) => code.replace(/tilawat-app-shell-v\d+/, "tilawat-app-shell-v91"));
patchFile("ota/version.json", (code) => {
  const vj = JSON.parse(code);
  vj.version = "v91";
  vj.notes = "تطوير التسميع الصوتي في المصحف للنسخة النهائية الدقيقة: كشف أخطاء المضارعة والضمائر والجمع والمتشابهات (يشكرون/تشكرون، عليهم/عليكم، المؤمنون/المؤمنين، وقالوا/فقالوا) ومنع التوقيف المفاجئ أثناء القراءة الصحيحة";
  return JSON.stringify(vj, null, 2) + "\n";
});

console.log("🎉 تم تنفيذ التحديث v91 (التسميع الصوتي القرآني فائق الدقة) بنجاح 100%!");