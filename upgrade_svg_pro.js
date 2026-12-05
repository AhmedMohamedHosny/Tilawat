const fs = require("fs");

function patchFile(filePath, mutator) {
  let content = fs.readFileSync(filePath, "utf8");
  const updated = mutator(content);
  fs.writeFileSync(filePath, updated, "utf8");
  console.log("✅ تم تحديث:", filePath);
}

// ================= 1. بيانات رمضانيات المختارة (15 تلاوة) =================
const PRO_RAMADANIYAT_LIST = [
  { id: "ramadan_1", dayNum: 1, day: 1, category: "heritage", hijriDate: "1 رمضان 1448 هـ", gregDate: "الخميس 18 فبراير 2027", gregorianDate: "الخميس 18 فبراير 2027", releaseTime: "05:30 م", reciterName: "الشيخ محمد رفعت", surahName: "سورة مريم", note: "افتتاحية الشهر الفضيل • تلاوة نادرة خاشعة من روائع الإذاعة المصرية.", audioUrl: "https://server14.mp3quran.net/refat/019.mp3" },
  { id: "ramadan_2", dayNum: 2, day: 2, category: "khashia", hijriDate: "2 رمضان 1448 هـ", gregDate: "الجمعة 19 فبراير 2027", gregorianDate: "الجمعة 19 فبراير 2027", releaseTime: "05:30 م", reciterName: "القارئ أحمد كاسب", surahName: "سورة الكهف", note: "تلاوة هادئة تملأ القلب سكينة في يوم الجمعة المبارك.", audioUrl: "https://archive.org/download/ahmed-kaseb-quran/018.mp3" },
  { id: "ramadan_3", dayNum: 3, day: 3, category: "khashia", hijriDate: "3 رمضان 1448 هـ", gregDate: "السبت 20 فبراير 2027", gregorianDate: "السبت 20 فبراير 2027", releaseTime: "05:30 م", reciterName: "الشيخ محمد عبادة", surahName: "سورة يوسف", note: "أداء خاشع متقن من المصحف المرتل يروي قصص الصبر واليقين.", audioUrl: "https://archive.org/download/z02402xxxxxxxxxxx/012.mp3" },
  { id: "ramadan_4", dayNum: 4, day: 4, category: "heritage", hijriDate: "4 رمضان 1448 هـ", gregDate: "الأحد 21 فبراير 2027", gregorianDate: "الأحد 21 فبراير 2027", releaseTime: "05:30 م", reciterName: "الشيخ محمد صديق المنشاوي", surahName: "سورة طه", note: "الصوت الباكي الخاشع في واحدة من أندى تلاوات الشهر الكريم.", audioUrl: "https://server10.mp3quran.net/minsh/020.mp3" },
  { id: "ramadan_5", dayNum: 5, day: 5, category: "heritage", hijriDate: "5 رمضان 1448 هـ", gregDate: "الإثنين 22 فبراير 2027", gregorianDate: "الإثنين 22 فبراير 2027", releaseTime: "05:30 م", reciterName: "الشيخ عبد الباسط عبد الصمد", surahName: "سورة الرحمن", note: "نبرة ذهبية خالدة تأسر القلوب في ليالي رمضان الهادئة.", audioUrl: "https://server7.mp3quran.net/basit/055.mp3" },
  { id: "ramadan_6", dayNum: 6, day: 6, category: "heritage", hijriDate: "6 رمضان 1448 هـ", gregDate: "الثلاثاء 23 فبراير 2027", gregorianDate: "الثلاثاء 23 فبراير 2027", releaseTime: "05:30 م", reciterName: "الشيخ محمود خليل الحصري", surahName: "سورة يس", note: "تلاوة متقنة الأحكام والمخارج بأسلوب شيخ المقارئ المصرية.", audioUrl: "https://server13.mp3quran.net/husr/036.mp3" },
  { id: "ramadan_7", dayNum: 7, day: 7, category: "heritage", hijriDate: "7 رمضان 1448 هـ", gregDate: "الأربعاء 24 فبراير 2027", gregorianDate: "الأربعاء 24 فبراير 2027", releaseTime: "05:30 م", reciterName: "الشيخ مصطفى إسماعيل", surahName: "سورة لقمان", note: "مقامات قرآنية رفيعة وإبداع لا يُضاهى من دولة التلاوة المصرية.", audioUrl: "https://server8.mp3quran.net/mustafa/031.mp3" },
  { id: "ramadan_8", dayNum: 8, day: 8, category: "heritage", hijriDate: "8 رمضان 1448 هـ", gregDate: "الخميس 25 فبراير 2027", gregorianDate: "الخميس 25 فبراير 2027", releaseTime: "05:30 م", reciterName: "الشيخ محمود علي البنا", surahName: "سورة المؤمنون", note: "أداء روحاني عذب يجمع بين الوقار والخشوع العميق.", audioUrl: "https://server8.mp3quran.net/bna/023.mp3" },
  { id: "ramadan_9", dayNum: 9, day: 9, category: "taraweeh", hijriDate: "9 رمضان 1448 هـ", gregDate: "الجمعة 26 فبراير 2027", gregorianDate: "الجمعة 26 فبراير 2027", releaseTime: "05:30 م", reciterName: "الشيخ ياسر الدوسري", surahName: "سورة الفرقان", note: "تلاوة مؤثرة بروحانية الحرم المكي في ليالي القيام.", audioUrl: "https://server11.mp3quran.net/yasser/025.mp3" },
  { id: "ramadan_10", dayNum: 10, day: 10, category: "taraweeh", hijriDate: "10 رمضان 1448 هـ", gregDate: "السبت 27 فبراير 2027", gregorianDate: "السبت 27 فبراير 2027", releaseTime: "05:30 م", reciterName: "الشيخ مشاري راشد العفاسي", surahName: "سورة الواقعة", note: "ترتيل عذب ومميز يضفي سكينة خاصة قبيل الإفطار.", audioUrl: "https://server8.mp3quran.net/afs/056.mp3" },
  { id: "ramadan_11", dayNum: 11, day: 11, category: "taraweeh", hijriDate: "11 رمضان 1448 هـ", gregDate: "الأحد 28 فبراير 2027", gregorianDate: "الأحد 28 فبراير 2027", releaseTime: "05:30 م", reciterName: "الشيخ ماهر المعيقلي", surahName: "سورة الملك", note: "ترتيل هادئ ونقي يبعث الطمأنينة قبل النوم وبعد التراويح.", audioUrl: "https://server12.mp3quran.net/maher/067.mp3" },
  { id: "ramadan_12", dayNum: 12, day: 12, category: "khashia", hijriDate: "12 رمضان 1448 هـ", gregDate: "الإثنين 1 مارس 2027", gregorianDate: "الإثنين 1 مارس 2027", releaseTime: "05:30 م", reciterName: "الشيخ ناصر القطامي", surahName: "سورة الزمر", note: "تلاوة خاشعة تهز الوجدان بآيات الرحمة والإنابة.", audioUrl: "https://server6.mp3quran.net/qtm/039.mp3" },
  { id: "ramadan_13", dayNum: 13, day: 13, category: "taraweeh", hijriDate: "13 رمضان 1448 هـ", gregDate: "الثلاثاء 2 مارس 2027", gregorianDate: "الثلاثاء 2 مارس 2027", releaseTime: "05:30 م", reciterName: "الشيخ محمد أيوب", surahName: "سورة ق", note: "من روائع محراب المسجد النبوي الشريف بنبرة حجازية أصيلة.", audioUrl: "https://server8.mp3quran.net/ayyub/050.mp3" },
  { id: "ramadan_14", dayNum: 14, day: 14, category: "khashia", hijriDate: "14 رمضان 1448 هـ", gregDate: "الأربعاء 3 مارس 2027", gregorianDate: "الأربعاء 3 مارس 2027", releaseTime: "05:30 م", reciterName: "القارئ إسلام صبحي", surahName: "سورة الرعد", note: "صوت شجي هادئ مناسب لجلسات التدبر والسكينة الليلية.", audioUrl: "https://server14.mp3quran.net/islam/Rewayat-Hafs-A-n-Assem/013.mp3" },
  { id: "ramadan_15", dayNum: 15, day: 15, category: "last10", hijriDate: "27 رمضان 1448 هـ", gregDate: "الثلاثاء 16 مارس 2027", gregorianDate: "الثلاثاء 16 مارس 2027", releaseTime: "09:00 م", reciterName: "الشيخ إدريس أبكر", surahName: "سورة القدر والدخان", note: "نفحات إيمانية خاصة لليالي الوتر والعشر الأواخر المباركة.", audioUrl: "https://server6.mp3quran.net/abkr/044.mp3" }
];

// ================= 2. تحديث js/core/script.js =================
patchFile("js/core/script.js", (code) => {
  const svgHelpersAndBuildAvatar = [
    'const TILAWAT_SVG_RADIO_AVATAR = \'<svg class="svg-avatar-art svg-radio-art" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><radialGradient id="tlRadBg" cx="35%" cy="28%" r="72%"><stop offset="0%" stop-color="#194d3c"/><stop offset="65%" stop-color="#0a241b"/><stop offset="100%" stop-color="#04110c"/></radialGradient><linearGradient id="tlRadGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff0bc"/><stop offset="50%" stop-color="#e0be74"/><stop offset="100%" stop-color="#a87c2a"/></linearGradient></defs><rect width="120" height="120" rx="60" fill="url(#tlRadBg)"/><circle cx="60" cy="60" r="54" fill="none" stroke="url(#tlRadGold)" stroke-opacity="0.35" stroke-width="1.4" stroke-dasharray="4 4"/><g fill="none" stroke="url(#tlRadGold)" stroke-linecap="round" stroke-width="2.6"><path class="rad-wave w1" d="M35 42 A34 34 0 0 0 35 78" opacity="0.9"/><path class="rad-wave w2" d="M25 32 A48 48 0 0 0 25 88" opacity="0.5"/><path class="rad-wave w1" d="M85 42 A34 34 0 0 1 85 78" opacity="0.9"/><path class="rad-wave w2" d="M95 32 A48 48 0 0 1 95 88" opacity="0.5"/></g><path d="M46 78 C46 58, 54 48, 60 40 C66 48, 74 58, 74 78 Z" fill="url(#tlRadGold)" fill-opacity="0.22" stroke="url(#tlRadGold)" stroke-width="2"/><line x1="60" y1="30" x2="60" y2="41" stroke="url(#tlRadGold)" stroke-width="2"/><circle cx="60" cy="27" r="3.4" fill="#fff0bc"/><rect x="42" y="77" width="36" height="6" rx="3" fill="url(#tlRadGold)"/></svg>\';',
    'const TILAWAT_SVG_RECITER_EMBLEM = \'<svg class="svg-avatar-art svg-reciter-art" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><radialGradient id="tlRecBg" cx="30%" cy="25%" r="75%"><stop offset="0%" stop-color="#174536"/><stop offset="65%" stop-color="#091f17"/><stop offset="100%" stop-color="#040e0a"/></radialGradient><linearGradient id="tlRecGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fdf1c6"/><stop offset="55%" stop-color="#e0be74"/><stop offset="100%" stop-color="#9c7124"/></linearGradient></defs><rect width="120" height="120" rx="60" fill="url(#tlRecBg)"/><g transform="translate(60 60)" fill="none" stroke="url(#tlRecGold)" stroke-width="1.5" opacity="0.55"><rect x="-32" y="-32" width="64" height="64" rx="5"/><rect x="-32" y="-32" width="64" height="64" rx="5" transform="rotate(45)"/></g><path d="M36 74 C44 69, 53 69, 60 74 C67 69, 76 69, 84 74 L84 47 C76 42, 67 42, 60 47 C53 42, 44 42, 36 47 Z" fill="url(#tlRecGold)" fill-opacity="0.18" stroke="url(#tlRecGold)" stroke-width="2.2" stroke-linejoin="round"/><line x1="60" y1="47" x2="60" y2="74" stroke="url(#tlRecGold)" stroke-width="2"/><path d="M56 30 A7 7 0 1 0 65 38 A5.5 5.5 0 1 1 56 30 Z" fill="#fdf1c6"/></svg>\';',
    'const TILAWAT_SVG_MOSQUE_FULL_BG = \'<svg class="full-mosque-svg" viewBox="0 0 900 700" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><radialGradient id="fpGlowTop" cx="50%" cy="18%" r="52%"><stop offset="0%" stop-color="#e7c980" stop-opacity="0.28"/><stop offset="50%" stop-color="#10b981" stop-opacity="0.10"/><stop offset="100%" stop-color="#04100b" stop-opacity="0"/></radialGradient><linearGradient id="fpArchGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e7c980" stop-opacity="0.26"/><stop offset="65%" stop-color="#0f3d2e" stop-opacity="0.24"/><stop offset="100%" stop-color="#04100b" stop-opacity="0.72"/></linearGradient><linearGradient id="fpGoldLine" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#e0be74" stop-opacity="0"/><stop offset="50%" stop-color="#f3d999" stop-opacity="0.5"/><stop offset="100%" stop-color="#e0be74" stop-opacity="0"/></linearGradient></defs><rect width="900" height="700" fill="url(#fpGlowTop)"/><g class="fp-stars" fill="#f7e3ab"><circle cx="120" cy="92" r="1.8" opacity="0.75"/><circle cx="245" cy="64" r="1.3" opacity="0.55"/><circle cx="340" cy="118" r="1.5" opacity="0.65"/><circle cx="580" cy="78" r="1.4" opacity="0.6"/><circle cx="710" cy="110" r="1.9" opacity="0.8"/><circle cx="805" cy="68" r="1.3" opacity="0.5"/><path d="M168 62 A24 24 0 1 0 192 94 A18 18 0 1 1 168 62 Z" opacity="0.68"/></g><g fill="none" stroke="#e0be74" stroke-opacity="0.12" stroke-width="1.2"><path d="M110 700 L110 290 C110 155, 290 70, 450 28 C610 70, 790 155, 790 290 L790 700"/><path d="M148 700 L148 308 C148 192, 305 112, 450 72 C595 112, 752 192, 752 308 L752 700"/></g><g fill="url(#fpArchGrad)" stroke="#e0be74" stroke-opacity="0.26" stroke-width="1.3"><rect x="76" y="345" width="24" height="355"/><path d="M70 345 L88 286 L106 345 Z"/><line x1="88" y1="264" x2="88" y2="286"/><circle cx="88" cy="260" r="3.5" fill="#f3d999" fill-opacity="0.6"/><rect x="800" y="345" width="24" height="355"/><path d="M794 345 L812 286 L830 345 Z"/><line x1="812" y1="264" x2="812" y2="286"/><circle cx="812" cy="260" r="3.5" fill="#f3d999" fill-opacity="0.6"/><path d="M150 545 C150 455, 215 422, 260 398 C305 422, 370 455, 370 545 Z" opacity="0.82"/><path d="M530 545 C530 455, 595 422, 640 398 C685 422, 750 455, 750 545 Z" opacity="0.82"/><path d="M270 545 C270 402, 378 348, 450 295 C522 348, 630 402, 630 545 Z"/><line x1="450" y1="265" x2="450" y2="296"/><path d="M446 254 A8 8 0 1 0 456 264 A6.5 6.5 0 1 1 446 254 Z" fill="#f7e3ab" stroke="none"/><rect x="0" y="545" width="900" height="155" fill="#04100b" fill-opacity="0.72" stroke="none"/><line x1="60" y1="545" x2="840" y2="545" stroke="url(#fpGoldLine)" stroke-width="1.5"/></g></svg>\';',
    'const TILAWAT_SVG_PLAY_MINI = \'<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.14v14l11-7-11-7z"/></svg>\';',
    'const TILAWAT_SVG_PAUSE_MINI = \'<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4.2" height="14" rx="1.4"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.4"/></svg>\';',
    'function svgToDataUri(svgStr) { return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgStr); }',
    'function buildAvatarHtml(reciter, sizeClass = "", options = {}) {',
    '  const isRadio = Boolean(options.isRadio || reciter?.isRadio);',
    '  if (isRadio) {',
    '    return `<div class="avatar-circle avatar-svg-radio ${sizeClass}">${TILAWAT_SVG_RADIO_AVATAR}</div>`;',
    '  }',
    '  const safeAvatar = reciter?.avatar && reciter.avatar !== "ahm.jpg" ? reciter.avatar : "";',
    '  const safeName = escapeSafe(reciter?.name || "منصة تلاوات");',
    '  return `',
    '    <div class="avatar-circle ${sizeClass}">',
    '      ${safeAvatar ? `<img src="${safeAvatar}" alt="${safeName}" onerror="this.remove()" />` : ""}',
    '      <span class="avatar-svg-fallback" aria-hidden="true">${TILAWAT_SVG_RECITER_EMBLEM}</span>',
    '    </div>`;',
    '}'
  ].join("\n");

  const reBuildAvatar = /function buildAvatarHtml\(reciter,\s*sizeClass\s*=\s*""\)\s*\{[\s\S]*?\n\}/;
  if (!reBuildAvatar.test(code)) throw new Error("لم يتم العثور على buildAvatarHtml في script.js");
  code = code.replace(reBuildAvatar, svgHelpersAndBuildAvatar);

  const reMediaSession = /if \("mediaSession" in navigator\)\s*\{\s*navigator\.mediaSession\.metadata = new MediaMetadata\(\{[\s\S]*?\}\);\s*\}/;
  if (!reMediaSession.test(code)) throw new Error("لم يتم العثور على mediaSession في script.js");
  const newMediaSession = [
    'if ("mediaSession" in navigator) {',
    '    const isRadMeta = Boolean(track.isRadio || track.trackKey?.startsWith("rad") || track.reciterName === "إذاعة مباشرة");',
    '    const recMeta = track.reciterId ? RECITERS.find((r) => r.id === track.reciterId) : null;',
    '    const artSrc = isRadMeta',
    '      ? svgToDataUri(TILAWAT_SVG_RADIO_AVATAR)',
    '      : (recMeta?.avatar || track.avatar || svgToDataUri(TILAWAT_SVG_RECITER_EMBLEM));',
    '    navigator.mediaSession.metadata = new MediaMetadata({',
    '      title: track.title,',
    '      artist: track.reciterName || (isRadMeta ? "بث إذاعي مباشر" : "منصة تلاوات"),',
    '      album: track.subtitle || "منصة تلاوات",',
    '      artwork: [{ src: artSrc, sizes: "512x512", type: artSrc.startsWith("data:image/svg") ? "image/svg+xml" : "image/jpeg" }]',
    '    });',
    '  }'
  ].join("\n");
  code = code.replace(reMediaSession, newMediaSession);

  const reUpdateUI = /function updateProPlayerTrackUI\(track\)\s*\{[\s\S]*?if \(!queueModal\.classList\.contains\("hidden"\)\) renderQueueModal\(\);\s*\r?\n\}/;
  if (!reUpdateUI.test(code)) throw new Error("لم يتم العثور على updateProPlayerTrackUI في script.js");
  const newUpdateUI = [
    'function updateProPlayerTrackUI(track) {',
    '  const isRadioTrack = Boolean(track.isRadio || track.trackKey?.startsWith("rad") || track.reciterName === "إذاعة مباشرة");',
    '  const matchedRec = track.reciterId ? RECITERS.find((r) => r.id === track.reciterId) : null;',
    '  const displayRec = isRadioTrack',
    '    ? { name: track.title || "إذاعة مباشرة", avatar: "", isRadio: true }',
    '    : (matchedRec || { name: track.reciterName || "منصة تلاوات", avatar: track.avatar || "" });',
    '  const miniWrap = document.getElementById("playerAvatarWrap");',
    '  const fullWrap = document.getElementById("fullPlayerAvatarWrap");',
    '  if (miniWrap) miniWrap.innerHTML = buildAvatarHtml(displayRec, "", { isRadio: isRadioTrack });',
    '  if (fullWrap) fullWrap.innerHTML = buildAvatarHtml(displayRec, "avatar-lg", { isRadio: isRadioTrack });',
    '  document.getElementById("fullPlayerTitle").textContent = track.title;',
    '  document.getElementById("fullPlayerSub").textContent = track.subtitle || displayRec.name;',
    '  document.getElementById("showPlayerFabTitle").textContent = track.title;',
    '  const ambientEl = document.getElementById("fullAmbientBg");',
    '  if (ambientEl) {',
    '    ambientEl.style.backgroundImage = "none";',
    '    ambientEl.classList.add("has-mosque-svg");',
    '    ambientEl.dataset.mode = isRadioTrack ? "radio" : "reciter";',
    '    if (!ambientEl.querySelector(".full-mosque-svg")) {',
    '      ambientEl.innerHTML = TILAWAT_SVG_MOSQUE_FULL_BG;',
    '    }',
    '  }',
    '  if (isPlayerCollapsed) showPlayerFab.classList.remove("hidden");',
    '  if (!queueModal.classList.contains("hidden")) renderQueueModal();',
    '}'
  ].join("\n");
  code = code.replace(reUpdateUI, newUpdateUI);

  const reRadioBlock = /grid\.innerHTML = filtered\s*\.slice\(0, 60\)[\s\S]*?renderRadios\(\);\s*\}\);\s*\}\);/;
  if (!reRadioBlock.test(code)) throw new Error("لم يتم العثور على renderRadios في script.js");
  const newRadioBlock = [
    'grid.innerHTML = filtered',
    '    .slice(0, 60)',
    '    .map((r, idx) => {',
    '      const isPlaying = activeTrack && activeTrack.trackKey === r.id;',
    '      return `',
    '      <div class="radio-card ${isPlaying ? "playing" : ""}" data-play-radio="${idx}">',
    '        <div class="radio-card-main">',
    '          <div class="radio-card-icon-svg" aria-hidden="true">${TILAWAT_SVG_RADIO_AVATAR}</div>',
    '          <div style="min-width:0;">',
    '            <div class="radio-badge-live">${escapeSafe(r.badge)}</div>',
    '            <div class="surah-name" style="margin-top:4px;">${escapeSafe(r.name)}</div>',
    '          </div>',
    '        </div>',
    '        <span class="mini-btn" aria-hidden="true">${isPlaying ? TILAWAT_SVG_PAUSE_MINI : TILAWAT_SVG_PLAY_MINI}</span>',
    '      </div>`;',
    '    })',
    '    .join("");',
    '',
    '  grid.querySelectorAll("[data-play-radio]").forEach((card) => {',
    '    card.addEventListener("click", () => {',
    '      const r = filtered[Number(card.dataset.playRadio)];',
    '      if (!r) return;',
    '      playQueue(',
    '        [{',
    '          trackKey: r.id,',
    '          isRadio: true,',
    '          reciterId: null,',
    '          reciterName: "إذاعة مباشرة",',
    '          title: r.name,',
    '          subtitle: "بث إذاعي مباشر • منصة تلاوات",',
    '          audioUrl: r.url,',
    '          filename: `${r.name}.mp3`',
    '        }],',
    '        0',
    '      );',
    '      renderRadios();',
    '    });',
    '  });'
  ].join("\n");
  code = code.replace(reRadioBlock, newRadioBlock);

  return code;
});

// ================= 3. تحديث js/core/dashboard.js =================
patchFile("js/core/dashboard.js", (code) => {
  return code.replace('return found?.avatar || "ahm.jpg";', 'return found?.avatar || "";');
});

// ================= 4. تحديث css/style.css =================
patchFile("css/style.css", (code) => {
  if (code.includes("/* === TILAWAT 100% SVG MOSQUE & AVATAR PRO === */")) return code;
  const extraCss = `

/* === TILAWAT 100% SVG MOSQUE & AVATAR PRO === */
.avatar-circle .avatar-svg-fallback,
.avatar-circle .svg-avatar-art {
  width: 100%;
  height: 100%;
  display: block;
}
.avatar-circle .avatar-svg-fallback {
  position: absolute;
  inset: 0;
  z-index: 1;
}
.avatar-circle.avatar-svg-radio {
  background: #061812 !important;
  border-color: rgba(224, 190, 116, 0.72) !important;
}
.is-playing .svg-radio-art .rad-wave {
  animation: tilawatRadPulse 1.7s ease-in-out infinite;
  transform-origin: center;
}
.is-playing .svg-radio-art .w2 {
  animation-delay: 0.35s;
}
@keyframes tilawatRadPulse {
  0%, 100% { opacity: 0.35; }
  50% { opacity: 1; }
}
.full-ambient-bg.has-mosque-svg {
  inset: 0 !important;
  filter: none !important;
  transform: none !important;
  opacity: 0.92 !important;
  background: radial-gradient(circle at 50% 15%, rgba(224, 190, 116, 0.16), transparent 55%), linear-gradient(175deg, #0c2c22 0%, #061812 52%, #030b08 100%) !important;
  overflow: hidden;
}
.full-ambient-bg.has-mosque-svg .full-mosque-svg {
  width: 100%;
  height: 100%;
  display: block;
}
.full-player-backdrop.is-playing .full-ambient-bg.has-mosque-svg .fp-stars {
  animation: tilawatStarTwinkle 3.8s ease-in-out infinite alternate;
}
@keyframes tilawatStarTwinkle {
  0% { opacity: 0.52; }
  100% { opacity: 0.96; }
}
.radio-card-main {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 0;
  flex: 1;
}
.radio-card-icon-svg {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  flex-shrink: 0;
  overflow: hidden;
  border: 1.5px solid rgba(224, 190, 116, 0.45);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.28);
}
.radio-card.playing .radio-card-icon-svg {
  border-color: #e0be74;
  box-shadow: 0 0 0 3px rgba(224, 190, 116, 0.22);
}
`;
  return code + extraCss;
});

// ================= 5. تحديث js/channel/channel-core.js =================
patchFile("js/channel/channel-core.js", (code) => {
  const reRamList = /ramadaniyatList:\s*\[\s*\{[\s\S]*?id:\s*"ramadan_1"[\s\S]*?\}\s*\]/;
  if (!reRamList.test(code)) {
    console.log("⚠️ لم يُعثر على ramadaniyatList الافتراضية في channel-core.js (قد تكون معدّلة مسبقاً)");
    return code;
  }
  return code.replace(reRamList, "ramadaniyatList: " + JSON.stringify(PRO_RAMADANIYAT_LIST, null, 2));
});

// ================= 6. ترقية js/channel/channel-ramadaniyat.js بالكامل =================
const ramadaniyatCode = `import { subscribeChannelConfig } from "./channel-core.js";

const DEFAULT_RAMADANIYAT = ${JSON.stringify(PRO_RAMADANIYAT_LIST, null, 2)};

const RM_PLAY = '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5.5v13l11-6.5-11-6.5Z"/></svg>';
const RM_PAUSE = '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
const RM_PREV = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg>';
const RM_NEXT = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 6h2v12H6zm3.5 6 8.5 6V6z"/></svg>';
const RM_MOON = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
const RM_SEARCH_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>';
const RM_MEDALLION = '<svg width="38" height="38" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="rmMedG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f9e6ae"/><stop offset="100%" stop-color="#b5862e"/></linearGradient></defs><circle cx="32" cy="32" r="30" fill="#082017" stroke="url(#rmMedG)" stroke-opacity="0.55" stroke-width="1.5"/><g transform="translate(32 32)" fill="none" stroke="url(#rmMedG)" stroke-width="1.3" opacity="0.72"><rect x="-15" y="-15" width="30" height="30" rx="3"/><rect x="-15" y="-15" width="30" height="30" rx="3" transform="rotate(45)"/></g><path d="M29 24a8 8 0 1 0 9 11 6.5 6.5 0 1 1-9-11Z" fill="#f9e6ae"/></svg>';
const RM_EQ_SVG = '<svg class="rm-eq-svg" width="16" height="16" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><rect class="eq-b1" x="2" y="8" width="3" height="10" rx="1.5"/><rect class="eq-b2" x="8.5" y="3" width="3" height="15" rx="1.5"/><rect class="eq-b3" x="15" y="6" width="3" height="12" rx="1.5"/></svg>';

const RM_CATEGORIES = [
  { id: "all", label: "جميع التلاوات" },
  { id: "heritage", label: "دولة التلاوة والتراث" },
  { id: "khashia", label: "تلاوات خاشعة" },
  { id: "taraweeh", label: "أجواء التراويح والحرمين" },
  { id: "last10", label: "العشر الأواخر" }
];

function fmtTime(s) {
  if (!isFinite(s) || s < 0) return "0:00";
  return Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
}

function normalizeRamadanItem(raw, fallbackIdx) {
  return {
    id: raw.id || "ramadan_" + (fallbackIdx + 1),
    day: Number(raw.day || raw.dayNum || (fallbackIdx + 1)),
    category: raw.category || "heritage",
    hijriDate: raw.hijriDate || ((raw.day || raw.dayNum || (fallbackIdx + 1)) + " رمضان 1448 هـ"),
    gregorianDate: raw.gregorianDate || raw.gregDate || "",
    releaseTime: raw.releaseTime || "05:30 م",
    reciterName: raw.reciterName || "قارئ من منصة تلاوات",
    surahName: raw.surahName || "تلاوة قرآنية مباركة",
    note: raw.note || "تلاوة رمضانية مختارة بعناية من منصة تلاوات.",
    audioUrl: raw.audioUrl || ""
  };
}

function mergeRamadanCatalog(remoteList) {
  const base = DEFAULT_RAMADANIYAT.map((it, idx) => normalizeRamadanItem(it, idx));
  if (!Array.isArray(remoteList) || !remoteList.length) return base;
  const normalizedRemote = remoteList.filter((x) => x && x.audioUrl).map((it, idx) => normalizeRamadanItem(it, idx));
  if (!normalizedRemote.length) return base;
  // إذا كان المخزن في Firebase يحتوي فقط على العنصر الافتراضي الوحيد، ندمجه مع السلسلة الكاملة بدل مسح الباقي
  const seen = new Set(normalizedRemote.map((x) => x.audioUrl));
  const merged = [...normalizedRemote];
  if (normalizedRemote.length <= 2) {
    base.forEach((b) => {
      if (!seen.has(b.audioUrl)) {
        seen.add(b.audioUrl);
        merged.push(b);
      }
    });
  }
  return merged.sort((a, b) => a.day - b.day);
}

function injectRamadanStyles() {
  if (document.getElementById("tilawatRamadanProStyles")) return;
  const st = document.createElement("style");
  st.id = "tilawatRamadanProStyles";
  st.textContent = \`
    .rm-page { direction: rtl; color: #f7f3e8; padding-bottom: 120px; }
    .rm-hero { position: relative; overflow: hidden; border-radius: 28px; padding: 28px 22px 24px; margin-bottom: 18px; background: radial-gradient(circle at 18% 12%, rgba(235,200,118,0.28) 0%, transparent 45%), radial-gradient(circle at 86% 85%, rgba(16,185,129,0.2) 0%, transparent 48%), linear-gradient(155deg, #102f25 0%, #071913 55%, #040c09 100%); border: 1px solid rgba(224,190,116,0.44); box-shadow: 0 24px 60px rgba(0,0,0,0.58); isolation: isolate; }
    .rm-hero-svg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: -1; }
    .rm-hero-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-bottom: 12px; }
    .rm-badge { display: inline-flex; align-items: center; gap: 7px; padding: 6px 14px; border-radius: 999px; background: rgba(231,201,128,0.16); border: 1px solid rgba(224,190,116,0.45); color: #f5df9f; font-size: 12px; font-weight: 800; }
    .rm-count-pill { padding: 5px 12px; border-radius: 999px; background: rgba(16,185,129,0.14); border: 1px solid rgba(52,211,153,0.35); color: #6ee7b7; font-size: 11.5px; font-weight: 800; }
    .rm-hero-title { font-family: "Amiri", serif; font-size: clamp(28px, 5vw, 42px); line-height: 1.2; margin: 0 0 8px; background: linear-gradient(180deg, #fff9e6 0%, #e0be74 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    .rm-hero-sub { margin: 0 0 18px; font-size: 13.5px; color: #b9d2c7; max-width: 580px; line-height: 1.7; }
    .rm-spotlight { position: relative; z-index: 2; padding: 18px 20px; border-radius: 22px; background: rgba(5,18,14,0.78); border: 1px solid rgba(224,190,116,0.38); backdrop-filter: blur(12px); display: grid; grid-template-columns: 1fr auto; gap: 16px; align-items: center; }
    @media (max-width: 640px) { .rm-spotlight { grid-template-columns: 1fr; } }
    .rm-spot-meta { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 8px; font-size: 11.5px; color: #e0be74; font-weight: 700; }
    .rm-spot-pill { padding: 3px 10px; border-radius: 999px; background: rgba(224,190,116,0.16); border: 1px solid rgba(224,190,116,0.34); }
    .rm-spot-reciter { font-family: "Amiri", serif; font-size: 27px; font-weight: 700; color: #fff; margin: 0 0 4px; }
    .rm-spot-surah { font-size: 14.5px; color: #6ee7b7; font-weight: 800; margin-bottom: 6px; }
    .rm-spot-note { font-size: 12.5px; color: #b6ccc2; line-height: 1.65; margin: 0; }
    .rm-play-cta { display: inline-flex; align-items: center; justify-content: center; gap: 9px; padding: 13px 22px; border-radius: 16px; border: none; cursor: pointer; background: linear-gradient(135deg, #ead08c, #be923b); color: #0a1711; font-family: inherit; font-size: 13.5px; font-weight: 900; box-shadow: 0 12px 28px rgba(224,190,116,0.3); transition: all 0.2s ease; white-space: nowrap; }
    .rm-play-cta:hover { transform: translateY(-2px); filter: brightness(1.06); }
    .rm-play-cta.is-playing { background: linear-gradient(135deg, #34d399, #059669); color: #03150e; }
    .rm-player-bar { display: none; align-items: center; gap: 12px; flex-wrap: wrap; padding: 14px 16px; border-radius: 20px; margin-bottom: 18px; background: linear-gradient(135deg, rgba(12,38,29,0.96), rgba(5,16,12,0.98)); border: 1px solid rgba(224,190,116,0.48); box-shadow: 0 14px 36px rgba(0,0,0,0.4); }
    .rm-player-bar.visible { display: flex; }
    .rm-pcontrols { display: inline-flex; align-items: center; gap: 6px; }
    .rm-pbtn { width: 42px; height: 42px; border-radius: 50%; border: none; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #e7c980, #be943d); color: #0b1812; flex-shrink: 0; }
    .rm-pbtn-sm { width: 34px; height: 34px; border-radius: 50%; border: 1px solid rgba(224,190,116,0.32); background: rgba(255,255,255,0.05); color: #f5df9f; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; }
    .rm-pbtn-sm:hover { background: rgba(224,190,116,0.18); }
    .rm-ptitle { font-weight: 800; font-size: 13.5px; color: #fff; }
    .rm-psub { font-size: 11.5px; color: #6ee7b7; }
    .rm-seek-wrap { flex: 1 1 180px; display: flex; align-items: center; gap: 8px; direction: ltr; }
    .rm-seek { flex: 1; accent-color: #e0be74; cursor: pointer; }
    .rm-time { font-size: 11px; color: #c7dad2; font-variant-numeric: tabular-nums; min-width: 36px; text-align: center; }
    .rm-cats { display: flex; align-items: center; gap: 8px; overflow-x: auto; padding-bottom: 6px; margin-bottom: 14px; scrollbar-width: none; }
    .rm-cats::-webkit-scrollbar { display: none; }
    .rm-cat-pill { flex-shrink: 0; padding: 7px 14px; border-radius: 999px; border: 1px solid rgba(224,190,116,0.28); background: rgba(8,26,20,0.75); color: #cde0d7; font-family: inherit; font-size: 12px; font-weight: 700; cursor: pointer; transition: all 0.18s ease; }
    .rm-cat-pill:hover { border-color: #e0be74; color: #f7e2aa; }
    .rm-cat-pill.active { background: linear-gradient(135deg, #e7c980, #be943d); color: #091812; border-color: transparent; font-weight: 900; }
    .rm-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-bottom: 12px; }
    .rm-sec-heading { font-family: "Amiri", serif; font-size: 23px; color: #e0be74; margin: 0; }
    .rm-search-wrap { position: relative; width: 255px; max-width: 100%; }
    .rm-search-wrap svg { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); color: #e0be74; opacity: 0.7; pointer-events: none; }
    .rm-search { width: 100%; padding: 9px 36px 9px 14px; border-radius: 14px; background: rgba(8,26,20,0.85); border: 1px solid rgba(224,190,116,0.28); color: #f7f3e8; font-family: inherit; font-size: 13px; outline: none; }
    .rm-search:focus { border-color: #e0be74; }
    .rm-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(275px, 1fr)); gap: 13px; }
    .rm-card { padding: 16px; border-radius: 20px; background: linear-gradient(160deg, rgba(11,35,27,0.9), rgba(6,18,14,0.95)); border: 1px solid rgba(255,255,255,0.09); transition: all 0.2s ease; display: flex; flex-direction: column; gap: 9px; position: relative; overflow: hidden; }
    .rm-card:hover { transform: translateY(-3px); border-color: rgba(224,190,116,0.48); box-shadow: 0 12px 28px rgba(0,0,0,0.34); }
    .rm-card.is-active { border-color: #e0be74; background: linear-gradient(160deg, rgba(224,190,116,0.16), rgba(6,22,17,0.95)); }
    .rm-card-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .rm-day-tag { padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 800; background: rgba(224,190,116,0.16); color: #f5df9f; border: 1px solid rgba(224,190,116,0.3); }
    .rm-date-sm { font-size: 11px; color: #9eb9ad; }
    .rm-card-head { display: flex; align-items: center; gap: 11px; }
    .rm-card-reciter { font-family: "Amiri", serif; font-size: 20px; font-weight: 700; color: #fff; line-height: 1.25; }
    .rm-card-surah { font-size: 13px; color: #6ee7b7; font-weight: 700; }
    .rm-card-note { font-size: 12px; color: #a7c0b5; line-height: 1.6; flex: 1; }
    .rm-card-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-top: 9px; border-top: 1px solid rgba(255,255,255,0.07); }
    .rm-mini-play { display: inline-flex; align-items: center; gap: 6px; padding: 7px 14px; border-radius: 12px; border: 1px solid rgba(224,190,116,0.42); background: rgba(224,190,116,0.14); color: #f7e2aa; font-family: inherit; font-size: 12px; font-weight: 800; cursor: pointer; }
    .rm-mini-play:hover, .rm-card.is-active .rm-mini-play { background: linear-gradient(135deg, #e7c980, #be943d); color: #0a1711; border-color: transparent; }
    .rm-eq-svg rect { transform-origin: bottom; animation: rmEq 0.9s ease-in-out infinite alternate; }
    .rm-eq-svg .eq-b2 { animation-delay: 0.25s; }
    .rm-eq-svg .eq-b3 { animation-delay: 0.5s; }
    @keyframes rmEq { 0% { transform: scaleY(0.35); } 100% { transform: scaleY(1); } }
    .rm-tv-pill { position: fixed; bottom: 52px; right: 16px; z-index: 42; max-width: 310px; padding: 12px 15px; border-radius: 18px; direction: rtl; background: rgba(6,22,17,0.88); border: 1px solid rgba(224,190,116,0.45); backdrop-filter: blur(12px); color: #f7f3e8; }
  \`;
  document.head.appendChild(st);
}

function initRamadaniyatPro() {
  injectRamadanStyles();
  const pageRoot = document.getElementById("ramadaniyatPageRoot");
  const isTvPage = Boolean(document.getElementById("tvStage")) && !pageRoot;
  let items = mergeRamadanCatalog([]);
  let enabled = true;
  let searchQuery = "";
  let activeCategory = "all";
  let activeIndex = -1;
  const rmAudio = new Audio();
  rmAudio.preload = "none";

  function playItem(index) {
    const item = items[index];
    if (!item || !item.audioUrl) return;
    if (activeIndex === index && !rmAudio.paused) { rmAudio.pause(); renderPage(); return; }
    const mainAudio = document.getElementById("audioElement");
    if (mainAudio && !mainAudio.paused) mainAudio.pause();
    if (activeIndex !== index) { activeIndex = index; rmAudio.src = item.audioUrl; }
    rmAudio.play().catch(() => { if (typeof window.showToast === "function") window.showToast("تعذر تشغيل التلاوة — تحقق من الاتصال."); });
    if ("mediaSession" in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: item.surahName + " • رمضانيات تلاوات",
        artist: item.reciterName,
        album: item.hijriDate || "رمضانيات تلاوات"
      });
    }
    renderPage();
  }

  rmAudio.addEventListener("timeupdate", () => {
    const seek = document.getElementById("rmPlayerSeek");
    const cur = document.getElementById("rmCurTime");
    const dur = document.getElementById("rmDurTime");
    if (seek && rmAudio.duration) seek.value = String((rmAudio.currentTime / rmAudio.duration) * 100);
    if (cur) cur.textContent = fmtTime(rmAudio.currentTime);
    if (dur) dur.textContent = fmtTime(rmAudio.duration);
  });
  rmAudio.addEventListener("ended", () => { if (activeIndex + 1 < items.length) playItem(activeIndex + 1); else renderPage(); });
  rmAudio.addEventListener("pause", renderPage);
  rmAudio.addEventListener("play", renderPage);

  function renderPage() {
    if (!pageRoot) return;
    const featured = items[0] || DEFAULT_RAMADANIYAT[0];
    const isFeatPlaying = activeIndex === 0 && !rmAudio.paused;
    const q = searchQuery.trim().toLowerCase();
    const filtered = items
      .map((item, idx) => ({ item, idx }))
      .filter(({ item }) => activeCategory === "all" || item.category === activeCategory)
      .filter(({ item }) => !q || (item.reciterName || "").toLowerCase().includes(q) || (item.surahName || "").toLowerCase().includes(q) || (item.hijriDate || "").toLowerCase().includes(q) || (item.note || "").toLowerCase().includes(q));
    const curItem = activeIndex >= 0 ? items[activeIndex] : null;
    const isPlaying = !rmAudio.paused;

    pageRoot.innerHTML = \`
      <div class="rm-page">
        <div class="rm-hero">
          <svg class="rm-hero-svg" viewBox="0 0 900 380" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
            <defs>
              <radialGradient id="rmGoldHalo" cx="16%" cy="18%" r="44%"><stop offset="0%" stop-color="#f2d58b" stop-opacity="0.34"/><stop offset="55%" stop-color="#e0be74" stop-opacity="0.08"/><stop offset="100%" stop-color="#e0be74" stop-opacity="0"/></radialGradient>
              <linearGradient id="rmMosqueGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e7c980" stop-opacity="0.30"/><stop offset="100%" stop-color="#05140e" stop-opacity="0.08"/></linearGradient>
            </defs>
            <rect width="900" height="380" fill="url(#rmGoldHalo)"/>
            <g fill="#f5df9f" opacity="0.62">
              <path d="M115 44a24 24 0 1 0 22 32 18 18 0 1 1-22-32Z"/>
              <circle cx="210" cy="48" r="1.6"/><circle cx="320" cy="34" r="1.2"/><circle cx="465" cy="52" r="1.5"/><circle cx="620" cy="36" r="1.3"/><circle cx="770" cy="58" r="1.8"/>
              <line x1="76" y1="0" x2="76" y2="54" stroke="#e0be74" stroke-width="1.2" opacity="0.65"/>
              <path d="M70 54h12l4 11-4 14H70l-4-14 4-11Z" fill="#e7c980" fill-opacity="0.38" stroke="#f5df9f" stroke-width="1"/>
              <line x1="824" y1="0" x2="824" y2="42" stroke="#e0be74" stroke-width="1.2" opacity="0.55"/>
              <path d="M819 42h10l3 9-3 12h-10l-3-12 3-9Z" fill="#e7c980" fill-opacity="0.3" stroke="#f5df9f" stroke-width="1"/>
            </g>
            <g fill="url(#rmMosqueGrad)" stroke="#e0be74" stroke-opacity="0.24" stroke-width="1.1">
              <rect x="44" y="146" width="18" height="234"/><path d="M40 146 L53 102 L66 146 Z"/><line x1="53" y1="86" x2="53" y2="102"/>
              <path d="M98 264 C98 168, 168 132, 206 96 C244 132, 314 168, 314 264 Z"/><line x1="206" y1="78" x2="206" y2="97"/><circle cx="206" cy="74" r="4" fill="#e7c980" fill-opacity="0.55"/>
              <path d="M320 276 C320 220, 360 195, 388 178 C416 195, 456 220, 456 276 Z"/>
              <rect x="478" y="176" width="14" height="204" opacity="0.78"/><path d="M474 176 L485 142 L496 176 Z" opacity="0.78"/>
              <path d="M518 282 C518 232, 554 212, 582 198 C610 212, 646 232, 646 282 Z" opacity="0.7"/>
              <rect x="760" y="162" width="15" height="218" opacity="0.65"/><path d="M756 162 L767.5 128 L779 162 Z" opacity="0.65"/>
              <rect x="0" y="264" width="900" height="116" fill="#04110c" fill-opacity="0.55" stroke="none"/>
            </g>
          </svg>
          <div class="rm-hero-top">
            <div class="rm-badge">\${RM_MOON}<span>رمضانيات تلاوات • السلسلة اليومية</span></div>
            <span class="rm-count-pill">\${items.length} تلاوة رمضانية مختارة</span>
          </div>
          <h2 class="rm-hero-title">نفحات قرآنية مختارة لليالي رمضان</h2>
          <p class="rm-hero-sub">مكتبة متجددة من أندى التلاوات التراثية والخاشعة وتلاوات الحرمين، مرتبة حسب ليالي الشهر الكريم ومرتبطة مباشرة بلوحة إدارة تلاوات.</p>
          <div class="rm-spotlight">
            <div>
              <div class="rm-spot-meta">
                <span class="rm-spot-pill">تلاوة اليوم المختارة</span>
                <span>\${featured.hijriDate || ""}</span>
                \${featured.gregorianDate ? \`<span>• \${featured.gregorianDate}</span>\` : ""}
                \${featured.releaseTime ? \`<span>• النشر: \${featured.releaseTime}</span>\` : ""}
              </div>
              <h3 class="rm-spot-reciter">\${featured.reciterName || ""}</h3>
              <div class="rm-spot-surah">\${featured.surahName || ""}</div>
              \${featured.note ? \`<p class="rm-spot-note">\${featured.note}</p>\` : ""}
            </div>
            <button type="button" class="rm-play-cta \${isFeatPlaying ? "is-playing" : ""}" data-rm-play="0">
              \${isFeatPlaying ? RM_PAUSE : RM_PLAY}<span>\${isFeatPlaying ? "إيقاف التلاوة" : "استمع لتلاوة اليوم"}</span>
            </button>
          </div>
        </div>

        <div class="rm-player-bar \${curItem ? "visible" : ""}" id="rmEmbeddedPlayer">
          <div class="rm-pcontrols">
            <button type="button" class="rm-pbtn-sm" id="rmBarPrevBtn" title="التلاوة السابقة">\${RM_PREV}</button>
            <button type="button" class="rm-pbtn" id="rmBarToggleBtn" title="تشغيل / إيقاف">\${isPlaying ? RM_PAUSE : RM_PLAY}</button>
            <button type="button" class="rm-pbtn-sm" id="rmBarNextBtn" title="التلاوة التالية">\${RM_NEXT}</button>
          </div>
          <div>
            <div class="rm-ptitle">\${curItem?.reciterName || ""}</div>
            <div class="rm-psub">\${curItem?.surahName || ""} • \${curItem?.hijriDate || ""}</div>
          </div>
          <div class="rm-seek-wrap">
            <span class="rm-time" id="rmCurTime">\${fmtTime(rmAudio.currentTime)}</span>
            <input type="range" class="rm-seek" id="rmPlayerSeek" min="0" max="100" step="0.2" value="\${rmAudio.duration ? (rmAudio.currentTime / rmAudio.duration) * 100 : 0}" />
            <span class="rm-time" id="rmDurTime">\${fmtTime(rmAudio.duration)}</span>
          </div>
        </div>

        <div class="rm-toolbar">
          <h3 class="rm-sec-heading">جدول تلاوات رمضان (\${filtered.length})</h3>
          <div class="rm-search-wrap">
            \${RM_SEARCH_SVG}
            <input type="search" class="rm-search" id="rmSearchInput" value="\${searchQuery.replace(/"/g, "&quot;")}" placeholder="ابحث باسم القارئ أو السورة..." />
          </div>
        </div>

        <div class="rm-cats">
          \${RM_CATEGORIES.map((c) => \`<button type="button" class="rm-cat-pill \${activeCategory === c.id ? "active" : ""}" data-rm-cat="\${c.id}">\${c.label}</button>\`).join("")}
        </div>

        <div class="rm-grid">
          \${filtered.length ? filtered.map(({ item, idx }) => {
            const playingThis = activeIndex === idx && !rmAudio.paused;
            return \`
              <article class="rm-card \${activeIndex === idx ? "is-active" : ""}">
                <div class="rm-card-top">
                  <span class="rm-day-tag">اليوم \${item.day || (idx + 1)}</span>
                  <span class="rm-date-sm">\${item.hijriDate || ""}</span>
                </div>
                <div class="rm-card-head">
                  \${RM_MEDALLION}
                  <div style="min-width:0;">
                    <div class="rm-card-reciter">\${item.reciterName || ""}</div>
                    <div class="rm-card-surah">\${item.surahName || ""}</div>
                  </div>
                </div>
                <div class="rm-card-note">\${item.note || "تلاوة رمضانية مختارة من منصة تلاوات."}</div>
                <div class="rm-card-foot">
                  <span class="rm-date-sm">\${item.gregorianDate || (item.releaseTime ? "النشر: " + item.releaseTime : "")}</span>
                  <button type="button" class="rm-mini-play" data-rm-play="\${idx}">
                    \${playingThis ? RM_EQ_SVG : RM_PLAY}<span>\${playingThis ? "يُشغّل الآن" : "استماع"}</span>
                  </button>
                </div>
              </article>\`;
          }).join("") : '<p class="empty-state">لا توجد تلاوة مطابقة للبحث الحالي.</p>'}
        </div>
      </div>
    \`;

    pageRoot.querySelectorAll("[data-rm-play]").forEach((b) => b.addEventListener("click", () => playItem(Number(b.dataset.rmPlay))));
    pageRoot.querySelectorAll("[data-rm-cat]").forEach((b) => b.addEventListener("click", () => { activeCategory = b.dataset.rmCat; renderPage(); }));
    document.getElementById("rmBarToggleBtn")?.addEventListener("click", () => { if (activeIndex >= 0) playItem(activeIndex); });
    document.getElementById("rmBarPrevBtn")?.addEventListener("click", () => { if (activeIndex > 0) playItem(activeIndex - 1); });
    document.getElementById("rmBarNextBtn")?.addEventListener("click", () => { if (activeIndex >= 0 && activeIndex + 1 < items.length) playItem(activeIndex + 1); });
    document.getElementById("rmPlayerSeek")?.addEventListener("input", (e) => { if (rmAudio.duration) rmAudio.currentTime = (Number(e.target.value) / 100) * rmAudio.duration; });
    const sInp = document.getElementById("rmSearchInput");
    if (sInp) sInp.addEventListener("input", (e) => { searchQuery = e.target.value; renderPage(); const n = document.getElementById("rmSearchInput"); if (n) { n.focus(); n.setSelectionRange(searchQuery.length, searchQuery.length); } });
  }

  function renderTvBadge() {
    if (!isTvPage) return;
    let el = document.getElementById("rmTvCornerBadge");
    if (!enabled || !items.length) { if (el) el.remove(); return; }
    const today = items[0];
    if (!el) { el = document.createElement("div"); el.id = "rmTvCornerBadge"; el.className = "rm-tv-pill"; document.body.appendChild(el); }
    el.innerHTML = \`<div style="font-size:11px;color:#e0be74;font-weight:800;">رمضانيات تلاوات • \${today.hijriDate || ""}</div><div style="font-family:'Amiri',serif;font-size:18px;font-weight:700;">\${today.reciterName || ""}</div><div style="font-size:12px;color:#6ee7b7;">\${today.surahName || ""}</div>\`;
  }

  if (pageRoot) renderPage();
  if (isTvPage) renderTvBadge();
  try {
    subscribeChannelConfig((cfg) => {
      if (typeof cfg?.ramadaniyatEnabled === "boolean") enabled = cfg.ramadaniyatEnabled;
      items = mergeRamadanCatalog(cfg?.ramadaniyatList);
      if (pageRoot) renderPage();
      if (isTvPage) renderTvBadge();
    });
  } catch {}
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initRamadaniyatPro);
else initRamadaniyatPro();
`;
fs.writeFileSync("js/channel/channel-ramadaniyat.js", ramadaniyatCode, "utf8");
console.log("✅ تم ترقية: js/channel/channel-ramadaniyat.js");

// ================= 7. رفع إصدار الكاش v43 -> v44 =================
patchFile("sw.js", (code) => code.replace(/tilawat-app-shell-v\d+/, "tilawat-app-shell-v44"));
patchFile("ota/version.json", (code) => {
  const vj = JSON.parse(code);
  vj.version = "v44";
  vj.notes = "واجهة 100% SVG للمسجد والإذاعات وتصفير صور القراء وترقية رمضانيات تلاوات (15 تلاوة)";
  return JSON.stringify(vj, null, 2) + "\n";
});

console.log("🎉 انتهت جميع التحديثات بنجاح 100%!");