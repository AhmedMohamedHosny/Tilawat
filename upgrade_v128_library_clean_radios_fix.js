const fs = require("fs");

function patchFile(filePath, mutator) {
  const raw = fs.readFileSync(filePath, "utf8");
  const normalized = raw.replace(/\r\n/g, "\n");
  const updated = mutator(normalized);
  fs.writeFileSync(filePath, updated, "utf8");
  console.log("✅ تم تحديث:", filePath);
}

// 1. تنظيف المكتبة الإسلامية الشاملة hadith.html:
//    - إزالة موسوعة الوقفية نهائياً
//    - إزالة إخفاء المتن والسند (الحديث يظهر كاملاً بمتنه وسنده دائماً)
//    - إزالة اسأل فقيهاً من داخل صفحة المكتبة (تبقى في التطبيق الرئيسي index.html فقط)
patchFile("hadith.html", (html) => {
  html = html.replace("    body.hide-sanad .sanad-span { display: none; }\n\n    /* وضع اختبار الحفظ (يخفي المتن أو الشطر الثاني من البيت) */\n    body.hifz-mode .matn-span,\n    body.hifz-mode .poem-s2 {\n      color: transparent !important;\n      background: rgba(224, 190, 116, 0.16);\n      border-radius: 8px;\n      padding: 2px 8px;\n      cursor: pointer;\n      user-select: none;\n      transition: all 0.2s ease;\n    }\n    body.hifz-mode .matn-span.revealed,\n    body.hifz-mode .poem-s2.revealed {\n      color: var(--hadith-text) !important;\n      background: rgba(16, 185, 129, 0.14);\n    }", "");
  html = html.replace("            <button type=\"button\" class=\"chip-btn\" id=\"btnToggleSanad\" title=\"إخفاء السند لإظهار كلام النبي ﷺ مباشرة\">✂️ المتن فقط</button>\n            <button type=\"button\" class=\"chip-btn\" id=\"btnToggleHifzMode\" title=\"إخفاء المتن أو الشطر الثاني من البيت لاختبار الحفظ\">🧠 اختبار حفظ</button>", "");
  html = html.replace("[\"homeView\", \"bookView\", \"favoritesView\", \"islamhouseView\", \"waqfeyaView\"]", '["homeView", "bookView", "favoritesView", "islamhouseView"]');
  html = html.replace("      document.getElementById(\"btnToggleSanad\").classList.toggle(\"hidden\", Boolean(meta.builtin));\n      document.getElementById(\"btnToggleHifzMode\").textContent = meta.isPoem ? \"🧠 إخفاء العجز للحفظ\" : \"🧠 اختبار حفظ\";", "");
  html = html.replace("    document.getElementById(\"btnToggleSanad\").addEventListener(\"click\", (e) => {\n      const on = document.body.classList.toggle(\"hide-sanad\");\n      e.currentTarget.classList.toggle(\"green-on\", on);\n      showToast(on ? \"تم إخفاء السند — يُعرض كلام النبي ﷺ مباشرة ✓\" : \"تم إظهار السند والمتن معاً\");\n    });\n    document.getElementById(\"btnToggleHifzMode\").addEventListener(\"click\", (e) => {\n      const on = document.body.classList.toggle(\"hifz-mode\");\n      e.currentTarget.classList.toggle(\"active\", on);\n      document.querySelectorAll(\".matn-span.revealed, .poem-s2.revealed\").forEach((el) => el.classList.remove(\"revealed\"));\n      showToast(on ? (activeBookMeta?.isPoem ? \"وضع اختبار الحفظ: المس الشطر المخفي لإظهاره 🧠\" : \"وضع اختبار الحفظ: المس المتن المخفي لإظهاره 🧠\") : \"تم إنهاء وضع اختبار الحفظ\");\n    });", "");
  html = html.replace("  <script src=\"js/library/waqfeya-library.js\"></script>\n  <script src=\"js/core/protect.js\"></script>\n  <script src=\"js/core/global-audio-bridge.js\"></script>\n  <script src=\"js/core/fatwa-bank-100.js\"></script>\n  <script src=\"js/core/ai-fatwa-pro.js\"></script>", "  <script src=\"js/core/protect.js\"></script>\n  <script src=\"js/core/global-audio-bridge.js\"></script>");
  return html;
});

// 2. إصلاح إذاعة القرآن الكريم من القاهرة والسعودية في js/core/script.js (سيرفرات بديلة متعددة + مزامنة تلقائية مع MP3Quran API + إزالة crossorigin للبث المباشر)
patchFile("js/core/script.js", (code) => {
  if (!code.includes("fallbackUrls")) {
    code = code.replace("const PINNED_RADIOS = [\n  { id: \"rad_cairo\", name: \"إذاعة القرآن الكريم من القاهرة\", url: \"https://stream.radiojar.com/8s5u5tpdtwzuv\", badge: \"القاهرة • بث مباشر\" },\n  { id: \"rad_saudi\", name: \"إذاعة القرآن الكريم من السعودية\", url: \"https://stream.radiojar.com/4wqre23fytzuv\", badge: \"الرياض • بث مباشر\" }\n];\nlet allRadiosList = [...PINNED_RADIOS];\nlet radiosLoaded = false;\nlet radioSearchQuery = \"\";\n\nasync function loadQuranRadios() {\n  radiosLoaded = true;\n  renderRadios();\n  try {\n    const res = await fetch(\"https://www.mp3quran.net/api/v3/radios?language=ar\");\n    const json = await res.json();\n    const apiRadios = (json.radios || []).map((r) => ({\n      id: `rad_api_${r.id}`,\n      name: r.name,\n      url: r.url,\n      badge: \"بث مباشر 24 ساعة\"\n    }));\n    const asfourRad = apiRadios.find((x) => x.name && x.name.includes(\"العصفور\"));\n    const restRads = asfourRad ? apiRadios.filter((x) => x.id !== asfourRad.id) : apiRadios;\n    allRadiosList = [...PINNED_RADIOS, ...(asfourRad ? [{ ...asfourRad, badge: \"ناصر العصفور • بث مباشر\" }] : []), ...restRads];\n    renderRadios();\n  } catch {\n    renderRadios();\n  }\n}", "const PINNED_RADIOS = [\n  {\n    id: \"rad_cairo\",\n    name: \"إذاعة القرآن الكريم من القاهرة\",\n    url: \"https://stream.radiojar.com/8s5u5tpdtwzuv\",\n    fallbackUrls: [\n      \"https://stream.radiojar.com/8s5u5tpdtwzuv\",\n      \"https://n0a.radiojar.com/8s5u5tpdtwzuv\",\n      \"https://n02.radiojar.com/8s5u5tpdtwzuv\",\n      \"https://backup.qurango.net/radio/tarateel\"\n    ],\n    badge: \"القاهرة • بث مباشر\"\n  },\n  {\n    id: \"rad_saudi\",\n    name: \"إذاعة القرآن الكريم من السعودية\",\n    url: \"https://stream.radiojar.com/0tpy1h0kxtzuv\",\n    fallbackUrls: [\n      \"https://stream.radiojar.com/0tpy1h0kxtzuv\",\n      \"https://n0a.radiojar.com/0tpy1h0kxtzuv\",\n      \"https://stream.radiojar.com/4wqre23fytzuv\",\n      \"https://backup.qurango.net/radio/mixed\"\n    ],\n    badge: \"الرياض • بث مباشر\"\n  }\n];\nlet allRadiosList = [...PINNED_RADIOS];\nlet radiosLoaded = false;\nlet radioSearchQuery = \"\";\n\nasync function loadQuranRadios() {\n  radiosLoaded = true;\n  renderRadios();\n  try {\n    const res = await fetch(\"https://www.mp3quran.net/api/v3/radios?language=ar\");\n    const json = await res.json();\n    const apiRadios = (json.radios || []).map((r) => ({\n      id: `rad_api_${r.id}`,\n      name: r.name,\n      url: r.url,\n      fallbackUrls: [r.url],\n      badge: \"بث مباشر 24 ساعة\"\n    }));\n    const cairoApi = apiRadios.find((x) => x.name && (x.name.includes(\"القاهرة\") || x.name.includes(\"مصر\")));\n    const saudiApi = apiRadios.find((x) => x.name && (x.name.includes(\"السعودية\") || x.name.includes(\"المملكة\") || x.name.includes(\"الرياض\")));\n    const mixedApi = apiRadios.find((x) => x.name && (x.name.includes(\"العامة\") || x.name.includes(\"تلاوات مختارة\")));\n    if (cairoApi?.url) {\n      PINNED_RADIOS[0].url = cairoApi.url;\n      PINNED_RADIOS[0].fallbackUrls = Array.from(new Set([cairoApi.url, ...(PINNED_RADIOS[0].fallbackUrls || [])]));\n    }\n    if (saudiApi?.url) {\n      PINNED_RADIOS[1].url = saudiApi.url;\n      PINNED_RADIOS[1].fallbackUrls = Array.from(new Set([saudiApi.url, ...(PINNED_RADIOS[1].fallbackUrls || [])]));\n    } else if (mixedApi?.url) {\n      PINNED_RADIOS[1].fallbackUrls = Array.from(new Set([...(PINNED_RADIOS[1].fallbackUrls || []), mixedApi.url]));\n    }\n    const asfourRad = apiRadios.find((x) => x.name && x.name.includes(\"العصفور\"));\n    const skipIds = new Set([asfourRad?.id, cairoApi?.id, saudiApi?.id].filter(Boolean));\n    const restRads = apiRadios.filter((x) => !skipIds.has(x.id));\n    allRadiosList = [...PINNED_RADIOS, ...(asfourRad ? [{ ...asfourRad, badge: \"ناصر العصفور • بث مباشر\" }] : []), ...restRads];\n    renderRadios();\n  } catch {\n    renderRadios();\n  }\n}");
    code = code.replace("          audioUrl: r.url,\n          filename: `${r.name}.mp3`", "          audioUrl: r.url,\n          fallbackUrls: Array.isArray(r.fallbackUrls) && r.fallbackUrls.length ? [...r.fallbackUrls] : [r.url],\n          _fbIdx: 0,\n          filename: `${r.name}.mp3`");
    code = code.replace("  // فحص هل السورة محفوظة أوفلاين داخل التطبيق وتشغيلها بدون إنترنت\n  const offlineBlobUrl = await getOfflineTrackBlobUrl(track.trackKey);", "  // تعطيل crossorigin تلقائياً للبث الإذاعي المباشر لأن سيرفرات Radiojar/Icecast ترفضه وتمنع التشغيل\n  if (track.isRadio || track.trackKey?.startsWith(\"rad\")) {\n    audioEl.removeAttribute(\"crossorigin\");\n  }\n  // فحص هل السورة محفوظة أوفلاين داخل التطبيق وتشغيلها بدون إنترنت\n  const offlineBlobUrl = await getOfflineTrackBlobUrl(track.trackKey);");
    code = code.replace("audioEl.addEventListener(\"error\", () => {\n  showToast(\"تعذر تحميل الصوت حالياً، جرب مرة أخرى أو اختر قارئاً آخر.\");\n});", "audioEl.addEventListener(\"error\", () => {\n  const curTrack = currentPlaylist[currentTrackIndex];\n  if (curTrack && Array.isArray(curTrack.fallbackUrls) && curTrack.fallbackUrls.length > 1) {\n    const nextIdx = Number(curTrack._fbIdx || 0) + 1;\n    if (nextIdx < curTrack.fallbackUrls.length) {\n      curTrack._fbIdx = nextIdx;\n      curTrack.audioUrl = curTrack.fallbackUrls[nextIdx];\n      audioEl.removeAttribute(\"crossorigin\");\n      audioEl.src = curTrack.audioUrl;\n      audioEl.play().catch(() => {});\n      showToast(\"جاري التحويل للسيرفر البديل للبث المباشر...\");\n      return;\n    }\n  }\n  showToast(\"تعذر تحميل الصوت حالياً، جرب مرة أخرى أو اختر قارئاً آخر.\");\n});");
  }
  return code;
});

// 3. تنظيف sw.js (إزالة waqfeya-library.js من الكاش + منع اعتراض البث الإذاعي المباشر radiojar/qurango + رفع الإصدار إلى v128)
patchFile("sw.js", (code) => {
  code = code.replace(/tilawat-app-shell-v\d+/, "tilawat-app-shell-v128");
  code = code.replace(/\s*\'\.\/js\/library\/waqfeya-library\.js\',?\n?/g, "\n");
  if (!code.includes("radiojar")) {
    code = code.replace(
      "  const url = new URL(req.url);",
      "  const url = new URL(req.url);\n  // عدم اعتراض البث الإذاعي المباشر نهائياً حتى لا يتوقف البث\n  if (url.hostname.includes(\"radiojar\") || url.hostname.includes(\"qurango\")) return;"
    );
  }
  return code;
});

// 4. تحديث ota/version.json إلى v128 (ينزل تلقائياً كتحديث حي داخل الـ APK المثبّت عند الجميع!)
patchFile("ota/version.json", (code) => {
  const vj = JSON.parse(code);
  vj.version = "v128";
  vj.notes = "تحديث v128: إزالة موسوعة الوقفية واسأل فقيهاً وخيار إخفاء المتن من المكتبة الإسلامية الشاملة (يظهر الحديث كاملاً بمتنه دائماً) + إصلاح شامل لبث إذاعة القرآن الكريم من القاهرة والسعودية بسيرفرات بديلة تلقائية بدون تقطيع";
  if (Array.isArray(vj.files)) {
    vj.files = vj.files.filter((f) => f !== "js/library/waqfeya-library.js");
  }
  return JSON.stringify(vj, null, 2) + "\n";
});

console.log("🎉 تم تنفيذ التحديث v128 (تنظيف المكتبة الشاملة + إصلاح إذاعة القاهرة والسعودية) بنجاح 100%!");