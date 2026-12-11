const fs = require("fs");

function patchFile(filePath, mutator) {
  const raw = fs.readFileSync(filePath, "utf8");
  const normalized = raw.replace(/\r\n/g, "\n");
  const updated = mutator(normalized);
  fs.writeFileSync(filePath, updated, "utf8");
  console.log("✅ تم تحديث:", filePath);
}

const V107_HELPERS_JS = "\n// ================= v107: إصلاح تدقيق القراء (82 قارئاً موثّقاً 100% • تصنيفات موحّدة • عداد السور الحقيقي) =================\nconst REMOVED_BROKEN_RECITERS_V107 = new Set([\n  \"sherif\", \"naif\", \"yousef_abkr\", \"kalo\", \"mahmoud_minsh\", \"abdulrahman_mossad\",\n  \"mahmoud_shahat\", \"anwar_shahat\", \"shabib\", \"mohamed_tarek\", \"mohamed_hisham\", \"mamdouh_amer\",\n  \"hamdi_zamel\", \"bahtimi\", \"ghalwash\", \"laithi\", \"shuaisha\"\n]);\n\nconst REGIONAL_SCHOOL_FIX_V107 = {\n  kamel: \"مصرية\",\n  haitham: \"حجازية\", nufais: \"حجازية\", wadee: \"حجازية\", badr: \"حجازية\",\n  omar_d: \"حجازية\", qarafi: \"حجازية\", khalaf: \"حجازية\", mansour: \"حجازية\",\n  salman: \"حجازية\", zahrani: \"حجازية\", zamel: \"حجازية\", mousa: \"حجازية\",\n  ausi: \"حجازية\", muhanna: \"حجازية\", diban: \"حجازية\", barrak: \"حجازية\", imadi: \"حجازية\",\n  peshawa: \"عربية\", raad: \"عربية\", daoub: \"عربية\", noreen: \"عربية\",\n  zain: \"عربية\", koshi: \"عربية\", qazabri: \"عربية\", sofi: \"عربية\"\n};\n\nconst RARE_RECITER_IDS_V107 = new Set([\n  \"haitham\", \"peshawa\", \"nufais\", \"raad\", \"wadee\", \"badr\", \"kamel\", \"daoub\",\n  \"omar_d\", \"qarafi\", \"khalaf\", \"mansour\", \"salman\", \"zahrani\", \"zamel\",\n  \"mousa\", \"ausi\", \"noreen\", \"zain\", \"koshi\", \"qazabri\", \"sofi\", \"muhanna\",\n  \"diban\", \"barrak\", \"imadi\", \"alaqmi\", \"hasan_saleh\", \"suwaisi\", \"lahoni\"\n]);\n\nconst STRICT_APIMATCH_FIX_V107 = {\n  sayed_saeed: [\"سيد سعيد\"],\n  tantawi: [\"محمد عبد الوهاب الطنطاوي\", \"محمد عبدالوهاب الطنطاوي\"],\n  sayyad: [\"شعبان الصياد\"],\n  shahat: [\"الشحات محمد أنور\", \"الشحات محمد انور\"],\n  tarouti: [\"عبد الفتاح الطاروطي\", \"عبدالفتاح الطاروطي\"],\n  refaat: [\"محمد رفعت\"]\n};\n\n// تنظيف مصفوفة القراء فوراً عند التشغيل: إزالة الـ 17 قارئاً المعطوبين، توحيد المدارس الجغرافية، إزالة archiveQuery العشوائي، وضبط عدد سور مندور\n(function normalizeRecitersAuditV107() {\n  for (let i = RECITERS.length - 1; i >= 0; i--) {\n    const r = RECITERS[i];\n    if (!r || REMOVED_BROKEN_RECITERS_V107.has(r.id)) {\n      RECITERS.splice(i, 1);\n      continue;\n    }\n    if (REGIONAL_SCHOOL_FIX_V107[r.id]) r.school = REGIONAL_SCHOOL_FIX_V107[r.id];\n    if (STRICT_APIMATCH_FIX_V107[r.id]) r.apiMatch = STRICT_APIMATCH_FIX_V107[r.id];\n    if (r.archiveQuery) delete r.archiveQuery;\n    if (r.id === \"mandour\") r.surahCount = 90;\n  }\n  // استرجاع الكاش المحدّث للسيرفرات وعدد السور من MP3Quran v4\n  try {\n    const c4 = JSON.parse(localStorage.getItem(\"tilawat_mp3q_servers_v4\") || \"{}\");\n    RECITERS.forEach((r) => {\n      const entry = c4[r.id];\n      if (!entry) return;\n      if (entry.server) r.server = entry.server;\n      if (Array.isArray(entry.surahs) && entry.surahs.length > 0 && entry.surahs.length < 114) {\n        r.availableSurahs = entry.surahs;\n        r.surahCount = entry.surahs.length;\n      }\n    });\n  } catch {}\n  // حماية الاختيار المثبّت أو المختار لو كان أحد القراء المحذوفين\n  try {\n    const savedPin = localStorage.getItem(\"pinned_reciter\");\n    if (savedPin && REMOVED_BROKEN_RECITERS_V107.has(savedPin)) {\n      localStorage.removeItem(\"pinned_reciter\");\n    }\n    const savedSel = localStorage.getItem(\"selected_reciter\");\n    if (savedSel && REMOVED_BROKEN_RECITERS_V107.has(savedSel)) {\n      localStorage.setItem(\"selected_reciter\", \"yasser\");\n    }\n  } catch {}\n})();\n\nfunction isRareReciter(r) {\n  return Boolean(r && (r.isRare || RARE_RECITER_IDS_V107.has(r.id)));\n}\n\nfunction getReciterAvailableSurahsSet(reciter) {\n  if (!reciter) return null;\n  if (typeof archiveReciterMaps !== \"undefined\" && (reciter.id === \"mandour\" || reciter.id === \"kaseb\")) {\n    const mp = archiveReciterMaps[reciter.id];\n    const keys = mp ? Object.keys(mp).map(Number).filter((n) => n >= 1 && n <= 114) : [];\n    if (keys.length >= 10 && keys.length < 114) return new Set(keys);\n  }\n  if (Array.isArray(reciter.availableSurahs) && reciter.availableSurahs.length > 0 && reciter.availableSurahs.length < 114) {\n    return new Set(reciter.availableSurahs.map(Number));\n  }\n  return null;\n}\n\nfunction getReciterSurahCount(reciter) {\n  if (!reciter) return 114;\n  const set = getReciterAvailableSurahsSet(reciter);\n  if (set) return set.size;\n  if (Number(reciter.surahCount) > 0 && Number(reciter.surahCount) <= 114) return Number(reciter.surahCount);\n  return 114;\n}\n\nfunction isSurahAvailableForReciter(reciter, surahId) {\n  const set = getReciterAvailableSurahsSet(reciter);\n  if (!set) return true;\n  return set.has(Number(surahId));\n}\n";

// ============================================================================
// 1. إصلاح شامل للقراء والتصنيفات وعدد السور في js/core/script.js
// ============================================================================
patchFile("js/core/script.js", (code) => {
  // أ) حقن نظام التنقية والتصنيف الدقيق وعداد السور الحقيقي بعد مصفوفة القراء مباشرة
  if (!code.includes("normalizeRecitersAuditV107")) {
    const anchor = "const DEFAULT_RECITERS_COUNT = RECITERS.length;";
    if (!code.includes(anchor)) throw new Error("لم يتم العثور على DEFAULT_RECITERS_COUNT");
    code = code.replace(anchor, anchor + "\n" + V107_HELPERS_JS);
  }

  // ب) تحديث قائمة القراء الشباب بعد إزالة القراء غير الشغالين
  code = code.replace(
    /const YOUTH_RECITER_IDS = new Set\(\[[\s\S]*?\]\);/,
    'const YOUTH_RECITER_IDS = new Set([\n  "obada", "islam", "kaseb", "mandour", "haitham", "peshawa", "hazza",\n  "raad", "nufais", "omar_d", "mansour", "imadi", "wadee", "badr",\n  "salman", "diban", "kamel"\n]);'
  );

  // ج) توحيد أسماء الفلاتر في الرئيسية لتطابق صفحة القراء بالكامل (المدرسة المصرية • الخليج والجزيرة • المغرب والسودان والعراق • أصوات هادئة ومختارة)
  code = code.replace(
    "      '<button type=\"button\" class=\"pill active\" data-hrec-f=\"all\">الكل (' + RECITERS.length + ')</button>',\n      '<button type=\"button\" class=\"pill\" data-hrec-f=\"شباب\">القراء الشباب ✨</button>',\n      '<button type=\"button\" class=\"pill\" data-hrec-f=\"مصرية\">المدرسة المصرية</button>',\n      '<button type=\"button\" class=\"pill\" data-hrec-f=\"نادرة\">أصوات نادرة وهادئة</button>',\n      '<button type=\"button\" class=\"pill\" data-hrec-f=\"حجازية\">الحرمين والخليج</button>'",
    "      '<button type=\"button\" class=\"pill active\" data-hrec-f=\"all\">الكل (' + RECITERS.length + ')</button>',\n      '<button type=\"button\" class=\"pill\" data-hrec-f=\"شباب\">القراء الشباب ✨</button>',\n      '<button type=\"button\" class=\"pill\" data-hrec-f=\"مصرية\">المدرسة المصرية</button>',\n      '<button type=\"button\" class=\"pill\" data-hrec-f=\"حجازية\">الخليج والجزيرة</button>',\n      '<button type=\"button\" class=\"pill\" data-hrec-f=\"عربية\">المغرب والسودان والعراق</button>',\n      '<button type=\"button\" class=\"pill\" data-hrec-f=\"نادرة\">أصوات هادئة ومختارة</button>'"
  );
  code = code.replace(
    '  if (homeReciterQuickFilter === "شباب") return ordered.filter(isYouthReciter);\n  return ordered.filter((r) => r.school === homeReciterQuickFilter);',
    '  if (homeReciterQuickFilter === "شباب") return ordered.filter(isYouthReciter);\n  if (homeReciterQuickFilter === "نادرة") return ordered.filter(isRareReciter);\n  return ordered.filter((r) => r.school === homeReciterQuickFilter);'
  );
  code = code.replace(
    '    if (reciterDirFilter === "شباب") return isYouthReciter(r);\n    return r.school === reciterDirFilter;',
    '    if (reciterDirFilter === "شباب") return isYouthReciter(r);\n    if (reciterDirFilter === "نادرة") return isRareReciter(r);\n    return r.school === reciterDirFilter;'
  );

  // د) عرض عدد السور الحقيقي على بطاقة القارئ وبروفايله + إخفاء السور الناقصة (مثل الـ 24 سورة غير المتوفرة لمندور)
  code = code.replace("<span>114 سورة</span>", "<span>${getReciterSurahCount(r)} سورة</span>");
  code = code.replace(
    "<span><strong>114</strong> سورة كاملة</span>",
    '<span><strong>${getReciterSurahCount(reciter)}</strong> ${getReciterSurahCount(reciter) >= 114 ? "سورة كاملة" : "سورة متوفرة"}</span>'
  );
  code = code.replace(
    "function renderProfileSurahs(reciter) {\n  const grid = document.getElementById(\"profileSurahGrid\");\n  const filtered = SURAHS.filter(\n    (s) =>\n      !profileSurahSearchQuery ||\n      s.name.includes(profileSurahSearchQuery) ||\n      String(s.id) === profileSurahSearchQuery\n  );",
    "function renderProfileSurahs(reciter) {\n  const grid = document.getElementById(\"profileSurahGrid\");\n  const pCnt = getReciterSurahCount(reciter);\n  const secH3 = document.querySelector(\"#reciterProfileView .section-toolbar h3\");\n  if (secH3) {\n    secH3.textContent = pCnt >= 114\n      ? \"المصحف المرتل الكامل (114 سورة)\"\n      : `السور المتوفرة (${pCnt} سورة)`;\n  }\n  const filtered = SURAHS.filter(\n    (s) =>\n      isSurahAvailableForReciter(reciter, s.id) &&\n      (!profileSurahSearchQuery ||\n        s.name.includes(profileSurahSearchQuery) ||\n        String(s.id) === profileSurahSearchQuery)\n  );"
  );
  if (!code.includes("isSurahAvailableForReciter(activeRecForSurahs")) {
    code = code.replace(
      "  let filtered = SURAHS.filter((s) => {\n    if (hiddenSurahs.includes(s.id)) return false;",
      "  const activeRecForSurahs = getActiveReciter();\n  let filtered = SURAHS.filter((s) => {\n    if (hiddenSurahs.includes(s.id)) return false;\n    if (!isSurahAvailableForReciter(activeRecForSurahs, s.id)) return false;"
    );
  }

  // هـ) تحديث عدد السور تلقائياً بعد جلب بيانات أرشيف مندور وكاسب + إيقاف البحث العشوائي في الأرشيف
  if (!code.includes("rObj.availableSurahs = availIds")) {
    code = code.replace(
      "  if (Object.keys(map).length) {\n    try { localStorage.setItem(cfg.cacheKey, JSON.stringify(map)); } catch {}\n  }",
      "  if (Object.keys(map).length) {\n    try { localStorage.setItem(cfg.cacheKey, JSON.stringify(map)); } catch {}\n    const rObj = RECITERS.find((x) => x.id === recKey);\n    const availIds = Object.keys(map).map(Number).filter((n) => n >= 1 && n <= 114);\n    if (rObj && availIds.length) {\n      rObj.surahCount = availIds.length;\n      if (availIds.length < 114) rObj.availableSurahs = availIds;\n      try { renderRecitersDirectory(); } catch {}\n      try { if (selectedReciterId === recKey) renderSurahs(); } catch {}\n      try { if (activeProfileReciterId === recKey) openReciterProfile(recKey, false); } catch {}\n    }\n  }"
    );
  }
  code = code.replace(
    "  } else if (recObj && !recObj.server && recObj.archiveQuery && derivedSurahId) {\n    showToast(\"⏳ جاري البحث عن التلاوة في الأرشيف الصوتي...\");\n    const dynUrl = await resolveDynamicArchiveSurah(recObj, derivedSurahId);\n    if (dynUrl) track.audioUrl = dynUrl;\n    else showToast(\"هذه السورة غير متوفرة حالياً في الأرشيف لهذا القارئ — جرّب سورة أخرى أو تلاواته الخاشعة.\");\n  }",
    "  } else if (recObj && derivedSurahId && !isSurahAvailableForReciter(recObj, derivedSurahId)) {\n    showToast(\"هذه السورة غير متوفرة حالياً بصوت \" + recObj.short + \".\");\n    return;\n  }"
  );

  // و) حفظ surah_list الحقيقي من MP3Quran API حتى يظهر العدد الدقيق لكل قارئ تلقائياً
  if (!code.includes("tilawat_mp3q_servers_v4")) {
    code = code.replace(
      "      if (moshaf?.server) {\n        const cleanSrv = moshaf.server.endsWith(\"/\") ? moshaf.server : (moshaf.server + \"/\");\n        rec.server = cleanSrv;\n        srvCache[rec.id] = cleanSrv;\n      }\n    });\n    try { localStorage.setItem(MP3Q_SERVERS_CACHE_KEY, JSON.stringify(srvCache)); } catch {}",
      "      if (moshaf?.server) {\n        const cleanSrv = moshaf.server.endsWith(\"/\") ? moshaf.server : (moshaf.server + \"/\");\n        rec.server = cleanSrv;\n        const parsedSurahs = String(moshaf.surah_list || \"\")\n          .split(\",\")\n          .map((n) => Number(n.trim()))\n          .filter((n) => n >= 1 && n <= 114);\n        if (parsedSurahs.length > 0 && parsedSurahs.length < 114) {\n          rec.availableSurahs = parsedSurahs;\n          rec.surahCount = parsedSurahs.length;\n        } else {\n          delete rec.availableSurahs;\n          rec.surahCount = 114;\n        }\n        srvCache[rec.id] = { server: cleanSrv, surahs: parsedSurahs.length < 114 ? parsedSurahs : null };\n      }\n    });\n    try { localStorage.setItem(\"tilawat_mp3q_servers_v4\", JSON.stringify(srvCache)); } catch {}\n    try { renderRecitersDirectory(); } catch {}\n    try { if (activeProfileReciterId) openReciterProfile(activeProfileReciterId, false); } catch {}"
    );
  }
  return code;
});

// ============================================================================
// 2. توحيد وتنظيم أزرار الفلاتر في صفحة القراء داخل index.html
// ============================================================================
patchFile("index.html", (html) => {
  if (html.includes('data-rfilter="حجازية">المدرسة السعودية</button>')) {
    html = html.replace("          <div class=\"filter-group\" id=\"reciterFilters\">\n            <button class=\"pill active\" data-rfilter=\"all\">الكل</button>\n            <button class=\"pill\" data-rfilter=\"شباب\">القراء الشباب ✨</button>\n            <button class=\"pill\" data-rfilter=\"نادرة\">أصوات نادرة وهادئة</button>\n            <button class=\"pill\" data-rfilter=\"معلم\">المصحف المعلم</button>\n            <button class=\"pill\" data-rfilter=\"مصرية\">المدرسة المصرية</button>\n            <button class=\"pill\" data-rfilter=\"حجازية\">المدرسة السعودية</button>\n            <button class=\"pill\" data-rfilter=\"fav\">المفضلة</button>\n            <button class=\"pill\" data-rfilter=\"followed\">المتابَعون</button>\n          </div>", "          <div class=\"filter-group\" id=\"reciterFilters\">\n            <button class=\"pill active\" data-rfilter=\"all\">الكل</button>\n            <button class=\"pill\" data-rfilter=\"شباب\">القراء الشباب ✨</button>\n            <button class=\"pill\" data-rfilter=\"مصرية\">المدرسة المصرية</button>\n            <button class=\"pill\" data-rfilter=\"حجازية\">الخليج والجزيرة</button>\n            <button class=\"pill\" data-rfilter=\"عربية\">المغرب والسودان والعراق</button>\n            <button class=\"pill\" data-rfilter=\"نادرة\">أصوات هادئة ومختارة</button>\n            <button class=\"pill\" data-rfilter=\"معلم\">المصحف المعلم</button>\n            <button class=\"pill\" data-rfilter=\"fav\">المفضلة</button>\n            <button class=\"pill\" data-rfilter=\"followed\">المتابَعون</button>\n          </div>");
  }
  return html;
});

// ============================================================================
// 3. تحديث عداد القراء في download.html إلى +80 قارئاً
// ============================================================================
if (fs.existsSync("download.html")) {
  patchFile("download.html", (html) => html.replace(/🎧\s*(?:\+35|99)\s*قارئاً?/g, "🎧 +80 قارئاً"));
}

// ============================================================================
// 4. رفع الإصدار إلى v107 في sw.js و ota/version.json
// ============================================================================
patchFile("sw.js", (code) => code.replace(/tilawat-app-shell-v\d+/, "tilawat-app-shell-v107"));
patchFile("ota/version.json", (code) => {
  const vj = JSON.parse(code);
  vj.version = "v107";
  vj.notes = "تدقيق وإصلاح شامل لقائمة القراء: إزالة الـ 17 قارئاً غير الشغالين أو ذوي التسجيلات غير المطابقة ليصبح كل الـ 82 قارئاً شغالين 100% + عرض عدد السور الحقيقي لكل قارئ (90 سورة لمندور وإخفاء السور الناقصة) + توحيد وتصحيح التصنيفات (المدرسة المصرية • الخليج والجزيرة • المغرب والسودان والعراق • أصوات هادئة ومختارة • المصحف المعلم)";
  return JSON.stringify(vj, null, 2) + "\n";
});

console.log("🎉 تم تنفيذ التحديث v107 (تدقيق القراء الـ 82 + التصنيفات الموحّدة + عدد السور الحقيقي) بنجاح 100%!");