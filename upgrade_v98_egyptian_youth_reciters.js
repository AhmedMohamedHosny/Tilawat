const fs = require("fs");

function patchFile(filePath, mutator) {
  const raw = fs.readFileSync(filePath, "utf8");
  const normalized = raw.replace(/\r\n/g, "\n");
  const updated = mutator(normalized);
  fs.writeFileSync(filePath, updated, "utf8");
  console.log("✅ تم تحديث:", filePath);
}

const EXTRA_25_EGYPTIAN_RECITERS = [{"id": "hasan_saleh", "name": "الشيخ حسن صالح", "short": "حسن صالح", "style": "المصحف المرتل", "school": "مصرية", "country": "مصر", "avatar": "", "initials": "حص", "bio": "قارئ مصري أزهري من البحيرة، يتميز بصوت شجيّ دافئ وهادئ يفيض بالخشوع والطمأنينة.", "server": "https://server16.mp3quran.net/h_saleh/Rewayat-Hafs-A-n-Assem/", "apiMatch": ["حسن صالح", "حسن محمد صالح"]}, {"id": "ahmed_amer", "name": "الشيخ أحمد عامر", "short": "أحمد عامر", "style": "المصحف المرتل", "school": "مصرية", "country": "مصر", "avatar": "", "initials": "أع", "bio": "رحمه الله؛ من أعذب الأصوات المصرية الهادئة المتزنة، ترتيله مريح جداً للاستماع والختمات.", "server": "https://server10.mp3quran.net/Aamer/", "apiMatch": ["أحمد عامر", "احمد عامر"]}, {"id": "suwaisi", "name": "الشيخ علي حجاج السويسي", "short": "علي السويسي", "style": "المصحف المرتل", "school": "مصرية", "country": "مصر", "avatar": "", "initials": "عس", "bio": "قارئ مصري متقن للتجويد نقي الصوت وواضح المخارج من الكنوز المصرية الهادئة.", "server": "https://server9.mp3quran.net/hajjaj/", "apiMatch": ["علي حجاج السويسي", "السويسي"]}, {"id": "lahoni", "name": "الشيخ مصطفى اللاهوني", "short": "مصطفى اللاهوني", "style": "المصحف المرتل", "school": "مصرية", "country": "مصر", "avatar": "", "initials": "مل", "bio": "قارئ مصري متقن بنبرة وقورة هادئة ومخارج حروف منضبطة تعين على التدبر والحفظ.", "server": "https://server6.mp3quran.net/lahoni/", "apiMatch": ["مصطفى اللاهوني", "اللاهوني"]}, {"id": "abdulhakam", "name": "الشيخ محمود عبد الحكم", "short": "محمود عبد الحكم", "style": "المصحف المرتل", "school": "مصرية", "country": "مصر", "avatar": "", "initials": "مع", "bio": "من أعلام الجيل الذهبي المصري؛ صوت وقور خاشع يجمع بين الهيبة والسكينة.", "server": "https://server11.mp3quran.net/m_abdelhakam/", "apiMatch": ["محمود عبد الحكم", "محمود عبدالحكم"]}, {"id": "mahmoud_minsh", "name": "الشيخ محمود صديق المنشاوي", "short": "محمود المنشاوي", "style": "المصحف المرتل", "school": "مصرية", "country": "مصر", "avatar": "", "initials": "مم", "bio": "شقيق الشيخ محمد صديق المنشاوي؛ صوت نديّ خاشع يحمل عبق المدرسة المنشاوية الأصيلة.", "server": "https://server10.mp3quran.net/m_minsh/", "apiMatch": ["محمود صديق المنشاوي"]}, {"id": "saeed_abdullah", "name": "الشيخ محمد عبد الحكيم سعيد العبد الله", "short": "محمد العبد الله", "style": "المصحف المرتل", "school": "مصرية", "country": "مصر", "avatar": "", "initials": "مع", "bio": "عالم قراءات مصري متقن، يتميز بالترتيل المنضبط الواضح المثالي للمراجعة والتثبيت.", "server": "https://server9.mp3quran.net/abdullah/", "apiMatch": ["محمد عبدالحكيم سعيد", "سعيد العبدالله", "العبدالله"]}, {"id": "hamdi_zamel", "name": "الشيخ حمدي الزامل", "short": "حمدي الزامل", "style": "تلاوات مصرية نادرة", "school": "مصرية", "country": "مصر", "avatar": "", "initials": "حز", "bio": "رحمه الله؛ من أجمل الأصوات النادرة في تاريخ مصر، يجمع بين شجن المنشاوي وعذوبة مصطفى إسماعيل.", "server": "", "apiMatch": ["حمدي الزامل", "الزامل"], "archiveQuery": "حمدي الزامل"}, {"id": "bahtimi", "name": "الشيخ كامل يوسف البهتيمي", "short": "البهتيمي", "style": "تلاوات مصرية عريقة", "school": "مصرية", "country": "مصر", "avatar": "", "initials": "كب", "bio": "رحمه الله؛ حنجرة ذهبية قوية ونادرة في الخشوع والتصوير الصوتي لمعاني القرآن.", "server": "", "apiMatch": ["كامل يوسف البهتيمي", "البهتيمي"], "archiveQuery": "كامل يوسف البهتيمي"}, {"id": "sayed_saeed", "name": "الشيخ سيد سعيد", "short": "سيد سعيد", "style": "سلطان قراء سورة يوسف", "school": "مصرية", "country": "مصر", "avatar": "", "initials": "سس", "bio": "من أعظم قراء المحافل في مصر، لُقّب بسلطان القراء بأسلوبه الفريد المؤثر.", "server": "", "apiMatch": ["سيد سعيد"], "archiveQuery": "الشيخ سيد سعيد"}, {"id": "shuaisha", "name": "الشيخ أبو العينين شعيشع", "short": "شعيشع", "style": "دولة التلاوة المصرية", "school": "مصرية", "country": "مصر", "avatar": "", "initials": "أش", "bio": "رحمه الله؛ من عمالقة الجيل الأول ونقيب القراء الأسبق، اشتهر بصوته الشجي المهيب.", "server": "", "apiMatch": ["أبو العينين شعيشع", "ابو العينين شعيشع", "شعيشع"], "archiveQuery": "أبو العينين شعيشع"}, {"id": "refaat", "name": "الشيخ محمد رفعت", "short": "محمد رفعت", "style": "قيثارة السماء", "school": "مصرية", "country": "مصر", "avatar": "", "initials": "مر", "bio": "رحمه الله؛ قيثارة السماء وأول من صدح بالقرآن عبر الإذاعة المصرية بروحانية لا تُضاهى.", "server": "https://server14.mp3quran.net/refat/", "apiMatch": ["محمد رفعت"], "archiveQuery": "الشيخ محمد رفعت"}, {"id": "tantawi", "name": "الشيخ محمد عبد الوهاب الطنطاوي", "short": "الطنطاوي", "style": "تلاوات مصرية خاشعة", "school": "مصرية", "country": "مصر", "avatar": "", "initials": "مط", "bio": "رحمه الله؛ أداء مصري عذب وحنون قريب جداً من القلب يفيض بالخشوع والتدبر.", "server": "", "apiMatch": ["محمد عبد الوهاب الطنطاوي", "الطنطاوي"], "archiveQuery": "محمد عبد الوهاب الطنطاوي"}, {"id": "sayyad", "name": "الشيخ شعبان الصياد", "short": "شعبان الصياد", "style": "دولة التلاوة المصرية", "school": "مصرية", "country": "مصر", "avatar": "", "initials": "شص", "bio": "رحمه الله؛ صوت جهوري دافئ ومؤثر جداً من أبرز أعلام إذاعة القرآن الكريم بمصر.", "server": "", "apiMatch": ["شعبان الصياد", "الصياد"], "archiveQuery": "شعبان الصياد"}, {"id": "ghalwash", "name": "الشيخ راغب مصطفى غلوش", "short": "راغب غلوش", "style": "المرتل والمجود", "school": "مصرية", "country": "مصر", "avatar": "", "initials": "رغ", "bio": "رحمه الله؛ صوت متزن وهادئ وعذب من عمالقة القراء المصريين في الإذاعة والمحافل.", "server": "", "apiMatch": ["راغب مصطفى غلوش", "غلوش"], "archiveQuery": "راغب مصطفى غلوش"}, {"id": "shahat", "name": "الشيخ الشحات محمد أنور", "short": "الشحات أنور", "style": "دولة التلاوة المصرية", "school": "مصرية", "country": "مصر", "avatar": "", "initials": "شأ", "bio": "رحمه الله؛ أحد أركان المدرسة المصرية في طول النفس وجمال الوقف والابتداء.", "server": "", "apiMatch": ["الشحات محمد أنور", "الشحات أنور"], "archiveQuery": "الشحات محمد أنور"}, {"id": "mahmoud_shahat", "name": "الشيخ محمود الشحات أنور", "short": "محمود الشحات", "style": "تلاوات مصرية مميزة", "school": "مصرية", "country": "مصر", "isYouth": true, "avatar": "", "initials": "مش", "bio": "نجل الشيخ الشحات أنور؛ يتميز بحنجرة قوية وإبداع متفرد في المقامات والوقف والابتداء.", "server": "", "apiMatch": ["محمود الشحات أنور", "محمود الشحات"], "archiveQuery": "محمود الشحات أنور"}, {"id": "anwar_shahat", "name": "الشيخ أنور الشحات أنور", "short": "أنور الشحات", "style": "تلاوات مصرية مميزة", "school": "مصرية", "country": "مصر", "isYouth": true, "avatar": "", "initials": "أش", "bio": "امتداد أصيل لمدرسة الشحات أنور بنبرة عذبة وقوية ومؤثرة في المحافل.", "server": "", "apiMatch": ["أنور الشحات أنور", "أنور الشحات"], "archiveQuery": "أنور الشحات أنور"}, {"id": "laithi", "name": "الشيخ محمد الليثي", "short": "محمد الليثي", "style": "دولة التلاوة المصرية", "school": "مصرية", "country": "مصر", "avatar": "", "initials": "مل", "bio": "رحمه الله؛ عُرف ببراعته الفائقة في التنقل بين المقامات والخشوع في التلاوات المحفلية.", "server": "", "apiMatch": ["محمد الليثي", "الليثي"], "archiveQuery": "الشيخ محمد الليثي"}, {"id": "tarouti", "name": "الشيخ عبد الفتاح الطاروطي", "short": "الطاروطي", "style": "تلاوة مصرية إذاعية", "school": "مصرية", "country": "مصر", "avatar": "", "initials": "عط", "bio": "من أبرز قراء الإذاعة المصرية المعاصرين، يجمع بين القوة والصفاء وإتقان التجويد.", "server": "", "apiMatch": ["عبد الفتاح الطاروطي", "عبدالفتاح الطاروطي", "الطاروطي"], "archiveQuery": "عبد الفتاح الطاروطي"}, {"id": "shabib", "name": "الشيخ محمد أحمد شبيب", "short": "محمد شبيب", "style": "دولة التلاوة المصرية", "school": "مصرية", "country": "مصر", "avatar": "", "initials": "مش", "bio": "رحمه الله؛ من أعلام المدرسة المصرية الأصيلة ذوي الصوت الرخيم المؤثر.", "server": "", "apiMatch": ["محمد أحمد شبيب", "شبيب"], "archiveQuery": "محمد أحمد شبيب"}, {"id": "abdulrahman_mossad", "name": "القارئ عبد الرحمن مسعد", "short": "عبد الرحمن مسعد", "style": "تلاوة شبابية هادئة", "school": "مصرية", "country": "مصر", "isYouth": true, "avatar": "", "initials": "عم", "bio": "من أرقّ وأهدأ الأصوات الشابة المصرية؛ تلاواته مريحة جداً للقلب قبل النوم وأثناء المذاكرة.", "server": "https://server16.mp3quran.net/a_mosad/Rewayat-Hafs-A-n-Assem/", "apiMatch": ["عبدالرحمن مسعد", "عبد الرحمن مسعد"], "archiveQuery": "عبد الرحمن مسعد"}, {"id": "mohamed_tarek", "name": "القارئ محمد طارق", "short": "محمد طارق", "style": "تلاوة شبابية خاشعة", "school": "مصرية", "country": "مصر", "isYouth": true, "avatar": "", "initials": "مط", "bio": "قارئ مصري شاب بنبرة ناعمة هادئة ومؤثرة محبوبة جداً بين الشباب.", "server": "", "apiMatch": ["محمد طارق"], "archiveQuery": "القارئ محمد طارق قرآن"}, {"id": "mohamed_hisham", "name": "القارئ محمد هشام", "short": "محمد هشام", "style": "تلاوة شبابية ندية", "school": "مصرية", "country": "مصر", "isYouth": true, "avatar": "", "initials": "مه", "bio": "صوت مصري شاب نقي وخاشع من الكنوز الشبابية الهادئة التي تريح القلوب.", "server": "", "apiMatch": ["محمد هشام"], "archiveQuery": "القارئ محمد هشام قرآن"}, {"id": "mamdouh_amer", "name": "القارئ ممدوح عامر", "short": "ممدوح عامر", "style": "تلاوة مصرية شجية", "school": "مصرية", "country": "مصر", "isYouth": true, "avatar": "", "initials": "مع", "bio": "صوت مصري شجي جداً ومتمكن من النغمة المصرية الأصيلة والأداء الخاشع.", "server": "", "apiMatch": ["ممدوح عامر"], "archiveQuery": "الشيخ ممدوح عامر قرآن"}];
const YOUTH_AND_EGYPT_RUNTIME_JS = "\n// ================= v98: تبويب «القراء الشباب» + فلاتر سريعة في الرئيسية + دعم السور المتاحة والأرشيف =================\nconst YOUTH_RECITER_IDS = new Set([\n  \"obada\", \"islam\", \"kaseb\", \"mandour\", \"abdulrahman_mossad\", \"mohamed_tarek\",\n  \"mohamed_hisham\", \"mamdouh_amer\", \"sherif\", \"mahmoud_shahat\", \"anwar_shahat\",\n  \"haitham\", \"peshawa\", \"hazza\", \"raad\", \"nufais\", \"omar_d\", \"mansour\",\n  \"yousef_abkr\", \"imadi\", \"kalo\", \"wadee\", \"badr\", \"salman\", \"diban\"\n]);\nlet homeReciterQuickFilter = \"all\";\n\nfunction isYouthReciter(r) {\n  return Boolean(r && (r.isYouth || YOUTH_RECITER_IDS.has(r.id)));\n}\n\nfunction mountHomeRecitersFilterPills() {\n  const recGrid = document.getElementById(\"homeRecitersGrid\");\n  if (!recGrid) return;\n  let bar = document.getElementById(\"homeRecitersFilterPills\");\n  if (!bar) {\n    bar = document.createElement(\"div\");\n    bar.id = \"homeRecitersFilterPills\";\n    bar.className = \"filter-group\";\n    bar.style.cssText = \"margin-bottom:12px; display:flex; gap:7px; flex-wrap:wrap;\";\n    bar.innerHTML = [\n      '<button type=\"button\" class=\"pill active\" data-hrec-f=\"all\">الكل (' + RECITERS.length + ')</button>',\n      '<button type=\"button\" class=\"pill\" data-hrec-f=\"شباب\">القراء الشباب ✨</button>',\n      '<button type=\"button\" class=\"pill\" data-hrec-f=\"مصرية\">المدرسة المصرية</button>',\n      '<button type=\"button\" class=\"pill\" data-hrec-f=\"نادرة\">أصوات نادرة وهادئة</button>',\n      '<button type=\"button\" class=\"pill\" data-hrec-f=\"حجازية\">الحرمين والخليج</button>'\n    ].join(\"\");\n    recGrid.insertAdjacentElement(\"beforebegin\", bar);\n    bar.querySelectorAll(\"[data-hrec-f]\").forEach((btn) => {\n      btn.addEventListener(\"click\", () => {\n        homeReciterQuickFilter = btn.dataset.hrecF || \"all\";\n        homeRecitersVisibleCount = 8;\n        bar.querySelectorAll(\"[data-hrec-f]\").forEach((b) => b.classList.toggle(\"active\", b === btn));\n        renderHomePage();\n      });\n    });\n  } else {\n    const allBtn = bar.querySelector('[data-hrec-f=\"all\"]');\n    if (allBtn) allBtn.textContent = \"الكل (\" + RECITERS.length + \")\";\n    bar.querySelectorAll(\"[data-hrec-f]\").forEach((b) => b.classList.toggle(\"active\", b.dataset.hrecF === homeReciterQuickFilter));\n  }\n}\n\nfunction getFilteredHomeReciters() {\n  const ordered = getOrderedReciters();\n  if (homeReciterQuickFilter === \"all\") return ordered;\n  if (homeReciterQuickFilter === \"شباب\") return ordered.filter(isYouthReciter);\n  return ordered.filter((r) => r.school === homeReciterQuickFilter);\n}\n\n// جلب تلقائي ذكي من Archive.org للقراء الكلاسيكيين والشباب الذين لم يُضافوا بعد في MP3Quran\nconst dynamicArchiveCache = JSON.parse(localStorage.getItem(\"tilawat_dyn_archive_v1\") || \"{}\");\nasync function resolveDynamicArchiveSurah(reciter, surahId) {\n  if (!reciter || !reciter.archiveQuery) return \"\";\n  const map = dynamicArchiveCache[reciter.id] || (dynamicArchiveCache[reciter.id] = {});\n  if (map[surahId]) return map[surahId];\n  try {\n    const q = encodeURIComponent(`title:(\"${reciter.archiveQuery}\") AND mediatype:audio`);\n    const sRes = await fetch(`https://archive.org/advancedsearch.php?q=${q}&fl[]=identifier&rows=6&output=json`);\n    if (!sRes.ok) return \"\";\n    const sJson = await sRes.json();\n    const docs = sJson?.response?.docs || [];\n    const pad = String(surahId).padStart(3, \"0\");\n    const sObj = SURAHS.find((x) => x.id === Number(surahId));\n    const norm = (str = \"\") => String(str).replace(/[\\u064B-\\u065F\\u0670]/g, \"\").replace(/[أإآٱ]/g, \"ا\").replace(/ى/g, \"ي\").replace(/ة/g, \"ه\").trim();\n    const sName = sObj ? norm(sObj.name) : \"\";\n\n    for (const d of docs) {\n      if (!d.identifier) continue;\n      const fRes = await fetch(`https://archive.org/metadata/${d.identifier}/files`);\n      if (!fRes.ok) continue;\n      const fJson = await fRes.json();\n      const files = (fJson.result || []).filter((f) => f.name && /\\.(mp3|m4a|ogg)$/i.test(f.name));\n      const hit = files.find((f) => f.name.includes(pad) || (sName && norm(f.name).includes(sName)));\n      if (hit) {\n        const url = `https://archive.org/download/${d.identifier}/${encodeURIComponent(hit.name)}`;\n        map[surahId] = url;\n        try { localStorage.setItem(\"tilawat_dyn_archive_v1\", JSON.stringify(dynamicArchiveCache)); } catch {}\n        return url;\n      }\n    }\n  } catch {}\n  return \"\";\n}\n";

// ============================================================================
// 1. إضافة تبويب «القراء الشباب ✨» داخل دليل القراء في index.html
// ============================================================================
patchFile("index.html", (html) => {
  if (!html.includes('data-rfilter="شباب"')) {
    html = html.replace(
      '<button class="pill active" data-rfilter="all">الكل</button>',
      '<button class="pill active" data-rfilter="all">الكل</button>\n            <button class="pill" data-rfilter="شباب">القراء الشباب ✨</button>'
    );
  }
  return html;
});

// ============================================================================
// 2. إضافة الـ 25 قارئاً مصرياً (مصاحف كاملة + دولة التلاوة + القراء الشباب)
//    + تفعيل تبويب «القراء الشباب» في الدليل والرئيسية + دعم Archive الذكي في js/core/script.js
// ============================================================================
patchFile("js/core/script.js", (code) => {
  // أ) حقن الـ 25 قارئاً المصريين الجدد في نهاية مصفوفة RECITERS أياً كان آخر عنصر فيها (متوافق مع v97 وما قبلها)
  if (!code.includes('"id": "hasan_saleh"') && !code.includes('"id":"hasan_saleh"')) {
    const marker = "\nconst DEFAULT_RECITERS_COUNT = RECITERS.length;";
    const mIdx = code.indexOf(marker);
    if (mIdx !== -1) {
      const closeArrIdx = code.lastIndexOf("];", mIdx);
      if (closeArrIdx !== -1) {
        const beforeClose = code.slice(0, closeArrIdx).trimEnd();
        const entriesStr = EXTRA_25_EGYPTIAN_RECITERS.map((r) => "  " + JSON.stringify(r)).join(",\n");
        code = beforeClose + ",\n" + entriesStr + "\n];" + code.slice(closeArrIdx + 2);
      }
    }
  }

  // ب) تفعيل فلتر «القراء الشباب» داخل renderRecitersDirectory
  if (!code.includes('reciterDirFilter === "شباب"')) {
    code = code.replace(
      '    if (reciterDirFilter === "followed") return followedReciters.includes(r.id);\n    return r.school === reciterDirFilter;',
      '    if (reciterDirFilter === "followed") return followedReciters.includes(r.id);\n    if (reciterDirFilter === "شباب") return isYouthReciter(r);\n    return r.school === reciterDirFilter;'
    );
  }

  // ج) إضافة شريط التبويبات السريع (الكل • القراء الشباب • المدرسة المصرية • أصوات نادرة) فوق قراء الرئيسية
  if (!code.includes("mountHomeRecitersFilterPills()")) {
    code = code.replace(
      "  const allOrderedRecs = getOrderedReciters();",
      "  mountHomeRecitersFilterPills();\n  const allOrderedRecs = getFilteredHomeReciters();"
    );
  }

  // د) دعم جلب التلاوات تلقائياً من Archive.org للقراء الذين لم يُعثر لهم على سيرفر مباشر في MP3Quran
  if (!code.includes("resolveDynamicArchiveSurah(")) {
    code = code.replace(
      '  if ((track.reciterId === "kaseb" || track.reciterId === "mandour") && derivedSurahId) {\n    track.audioUrl = await resolveArchiveReciterSurah(track.reciterId, derivedSurahId);\n  }',
      [
        '  if ((track.reciterId === "kaseb" || track.reciterId === "mandour") && derivedSurahId) {',
        '    track.audioUrl = await resolveArchiveReciterSurah(track.reciterId, derivedSurahId);',
        '  } else if (recObj && !recObj.server && recObj.archiveQuery && derivedSurahId) {',
        '    showToast("⏳ جاري البحث عن التلاوة في الأرشيف الصوتي...");',
        '    const dynUrl = await resolveDynamicArchiveSurah(recObj, derivedSurahId);',
        '    if (dynUrl) track.audioUrl = dynUrl;',
        '    else showToast("هذه السورة غير متوفرة حالياً في الأرشيف لهذا القارئ — جرّب سورة أخرى أو تلاواته الخاشعة.");',
        '  }'
      ].join("\n")
    );
  }

  // هـ) إلحاق دوال القراء الشباب وفلاتر الرئيسية ومحلل الأرشيف
  if (!code.includes("YOUTH_RECITER_IDS")) {
    code += "\n" + YOUTH_AND_EGYPT_RUNTIME_JS;
  }
  return code;
});

// ============================================================================
// 3. رفع الإصدار إلى v98 في sw.js و ota/version.json
// ============================================================================
patchFile("sw.js", (code) => code.replace(/tilawat-app-shell-v\d+/, "tilawat-app-shell-v98"));
patchFile("ota/version.json", (code) => {
  const vj = JSON.parse(code);
  vj.version = "v98";
  vj.notes = "إضافة 25 قارئاً مصرياً جديداً (مصاحف كاملة + كنوز دولة التلاوة + القراء الشباب ليصل الإجمالي إلى 99 قارئاً) + إضافة تبويب «القراء الشباب ✨» في الدليل والرئيسية يضم محمد عبادة وإسلام صبحي وعبد الرحمن مسعد وأحمد كاسب ومندور ونخبة الشباب";
  return JSON.stringify(vj, null, 2) + "\n";
});

console.log("🎉 تم تنفيذ التحديث v98 (25 قارئاً مصرياً + تبويب القراء الشباب = 99 قارئاً) بنجاح 100%!");