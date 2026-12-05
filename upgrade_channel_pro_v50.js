const fs = require("fs");

function patchFile(filePath, mutator) {
  let content = fs.readFileSync(filePath, "utf8");
  const updated = mutator(content);
  fs.writeFileSync(filePath, updated, "utf8");
  console.log("✅ تم تحديث:", filePath);
}

// ============================================================================
// 1. إصلاح مصدر الشيخ المنشاوي المجود + إضافة الشيخ محمد رفعت في js/channel/channel-core.js
// ============================================================================
patchFile("js/channel/channel-core.js", (code) => {
  const reMinshMuj = /minsh_mujawwad:\s*\{[^\n]+\},/;
  if (!reMinshMuj.test(code)) {
    throw new Error("لم يتم العثور على minsh_mujawwad في js/channel/channel-core.js");
  }
  const replacement = [
    'minsh_mujawwad:  { name: "الشيخ محمد صديق المنشاوي (المجود النقي)", mode: "surah", fullUrl: (s) => `https://server10.mp3quran.net/minsh/Almusshaf-Al-Mojawwad/${pad3(s)}.mp3` },',
    '  refat:           { name: "الشيخ محمد رفعت (تسجيلات نادرة)", mode: "surah", fullUrl: (s) => `https://server14.mp3quran.net/refat/${pad3(s)}.mp3` },'
  ].join("\n");
  return code.replace(reMinshMuj, replacement);
});

// ============================================================================
// 2. ترقية channel.html (تصميم فضائي ملكي 100% SVG + شريط السيرة النبوية والأحداث الثري)
// ============================================================================
patchFile("channel.html", (html) => {
  // أ) حقن ستايلات الفخامة الفضائية وشريط التصنيفات الملونة قبل </style>
  if (!html.includes("/* === TILAWAT SATELLITE PRO v50 === */")) {
    const proCss = `
    /* === TILAWAT SATELLITE PRO v50 === */
    .tv-stage::before {
      content: "";
      position: fixed;
      inset: 0;
      z-index: 1;
      pointer-events: none;
      opacity: 0.055;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='96' viewBox='0 0 96 96'%3E%3Cg fill='none' stroke='%23e7c980' stroke-width='0.9'%3E%3Cpath d='M48 4 L60 36 L92 48 L60 60 L48 92 L36 60 L4 48 L36 36 Z'/%3E%3Ccircle cx='48' cy='48' r='16'/%3E%3Crect x='26' y='26' width='44' height='44' transform='rotate(45 48 48)' opacity='0.6'/%3E%3C/g%3E%3C/svg%3E");
      background-size: 96px 96px;
    }

    .tv-stage::after {
      content: "";
      position: fixed;
      inset: 0;
      z-index: 1;
      pointer-events: none;
      background: radial-gradient(ellipse at 50% 44%, rgba(231, 201, 128, 0.09) 0%, transparent 56%, rgba(0, 0, 0, 0.42) 100%);
    }

    .tv-ayahs-view {
      position: relative;
      border-radius: 20px;
      border: 1.5px solid color-mix(in srgb, var(--banner-border) 72%, transparent);
      background: linear-gradient(165deg, rgba(6, 22, 17, 0.62) 0%, rgba(3, 12, 9, 0.76) 100%);
      backdrop-filter: blur(10px);
      box-shadow: 0 24px 70px rgba(0, 0, 0, 0.52), inset 0 0 0 1px rgba(255, 240, 195, 0.12), inset 0 0 42px rgba(224, 190, 116, 0.08);
      padding: clamp(22px, 3.6vh, 42px) clamp(26px, 4.2vw, 56px);
      overflow: hidden;
    }

    .tv-frame-corner {
      position: absolute;
      width: clamp(32px, 3.6vw, 48px);
      height: clamp(32px, 3.6vw, 48px);
      color: var(--banner-border);
      opacity: 0.85;
      pointer-events: none;
      z-index: 2;
      filter: drop-shadow(0 0 8px rgba(224, 190, 116, 0.35));
    }
    .tv-frame-corner.tl { top: 8px; left: 8px; }
    .tv-frame-corner.tr { top: 8px; right: 8px; transform: scaleX(-1); }
    .tv-frame-corner.bl { bottom: 8px; left: 8px; transform: scaleY(-1); }
    .tv-frame-corner.br { bottom: 8px; right: 8px; transform: scale(-1, -1); }

    .tv-frame-top-glow {
      position: absolute;
      top: 0;
      left: 14%;
      right: 14%;
      height: 2px;
      background: linear-gradient(90deg, transparent, var(--banner-border), #fff5d1, var(--banner-border), transparent);
      opacity: 0.9;
      pointer-events: none;
    }

    .tv-ayah-span.is-active {
      text-shadow: 0 0 24px rgba(242, 214, 140, 0.45), 0 3px 12px rgba(0, 0, 0, 0.75) !important;
    }

    .tv-logo-badge {
      border: 1.5px solid color-mix(in srgb, var(--banner-border) 68%, transparent) !important;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.14) !important;
    }

    .tv-pill.reciter-pill {
      background: linear-gradient(135deg, #f3d78e 0%, #d2a447 50%, #e7c980 100%) !important;
      color: #091711 !important;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.55) !important;
      font-weight: 900 !important;
    }

    .tv-meaning-bar {
      background: linear-gradient(180deg, rgba(6, 22, 17, 0.86), rgba(3, 13, 10, 0.94)) !important;
      border: 1px solid color-mix(in srgb, var(--banner-border) 55%, transparent) !important;
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.44) !important;
    }

    .tv-qr-card {
      background: linear-gradient(155deg, rgba(10, 31, 24, 0.92), rgba(4, 14, 10, 0.96)) !important;
      border: 1.5px solid color-mix(in srgb, var(--banner-border) 65%, transparent) !important;
      box-shadow: 0 10px 28px rgba(0, 0, 0, 0.48) !important;
      color: #f6e3b0 !important;
    }
    .tv-qr-card img {
      border-radius: 6px;
      background: #fff;
      padding: 3px;
    }

    /* شريط الأخبار والسيرة الفضائي المطور */
    .tv-ticker-wrap {
      background: linear-gradient(180deg, #faf7ee 0%, #ebe4d2 100%) !important;
      border-top: 2.5px solid var(--banner-border) !important;
      box-shadow: 0 -6px 26px rgba(0, 0, 0, 0.45);
    }
    .tv-ticker-label-box {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 0 14px;
      background: linear-gradient(135deg, #0b2d22, #051812);
      color: #f4d88c;
      font-size: clamp(11px, 1vw, 14px);
      font-weight: 800;
      border-left: 2px solid var(--banner-border);
      flex-shrink: 0;
      z-index: 3;
      white-space: nowrap;
    }
    .tv-ticker-live-pulse {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #ef4444;
      box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.28);
      animation: tvLiveBlink 1.4s ease-in-out infinite;
    }
    @keyframes tvLiveBlink {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.45; transform: scale(0.85); }
    }
    .tv-ticker-item {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      white-space: nowrap;
    }
    .ticker-cat-badge {
      display: inline-flex;
      align-items: center;
      padding: 2px 10px;
      border-radius: 6px;
      font-size: 0.8em;
      font-weight: 900;
      color: #fff;
      letter-spacing: 0.1px;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.18);
    }
    .ticker-cat-badge.cat-now     { background: linear-gradient(135deg, #0f5132, #083320); color: #f6e1a6; }
    .ticker-cat-badge.cat-seerah  { background: linear-gradient(135deg, #8b5a14, #5c3a0a); }
    .ticker-cat-badge.cat-hadith  { background: linear-gradient(135deg, #0e604c, #083c2f); }
    .ticker-cat-badge.cat-quran   { background: linear-gradient(135deg, #1d4e6b, #113145); }
    .ticker-cat-badge.cat-names   { background: linear-gradient(135deg, #6b2d5c, #441a3a); }
    .ticker-cat-badge.cat-sahaba  { background: linear-gradient(135deg, #7c3f1d, #4e250f); }
    .ticker-cat-badge.cat-prayer  { background: linear-gradient(135deg, #164e3b, #0c2e22); color: #fde68a; }
    .ticker-cat-badge.cat-dhikr   { background: linear-gradient(135deg, #275845, #16362a); }
    .ticker-cat-badge.cat-admin   { background: linear-gradient(135deg, #9a6b1f, #6a470e); }
    .ticker-item-text {
      color: #0b241c;
      font-weight: 700;
    }
    .tv-clock-colon {
      animation: tvColonBlink 1s steps(1) infinite;
    }
    @keyframes tvColonBlink {
      0%, 49% { opacity: 1; }
      50%, 100% { opacity: 0.25; }
    }
`;
    const styleIdx = html.indexOf("</style>");
    if (styleIdx === -1) throw new Error("لم يتم العثور على </style> في channel.html");
    html = html.slice(0, styleIdx) + proCss + "\n  " + html.slice(styleIdx);
  }

  // ب) إضافة الزوايا الزخرفية الـ SVG الملكية داخل إطار الآيات
  if (!html.includes("tv-frame-corner")) {
    const cornerSvg = '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 44 V14 C4 8 8 4 14 4 H44"/><path d="M10 38 V16 C10 12 12 10 16 10 H38" opacity="0.65"/><polygon points="15,15 21,15 15,21" fill="currentColor" opacity="0.6"/><circle cx="10" cy="10" r="2.2" fill="currentColor"/></svg>';
    const ayahsAnchor = '<div class="tv-ayahs-view hidden" id="tvAyahsView">';
    if (!html.includes(ayahsAnchor)) throw new Error("لم يتم العثور على #tvAyahsView في channel.html");
    html = html.replace(
      ayahsAnchor,
      ayahsAnchor +
        `\n        <span class="tv-frame-top-glow" aria-hidden="true"></span>` +
        `\n        <span class="tv-frame-corner tl" aria-hidden="true">${cornerSvg}</span>` +
        `\n        <span class="tv-frame-corner tr" aria-hidden="true">${cornerSvg}</span>` +
        `\n        <span class="tv-frame-corner bl" aria-hidden="true">${cornerSvg}</span>` +
        `\n        <span class="tv-frame-corner br" aria-hidden="true">${cornerSvg}</span>`
    );
  }

  // ج) إضافة شارة البث الفضائي على الشريط الأبيض السفلي بجانب الساعة
  if (!html.includes("tv-ticker-label-box")) {
    const tickerClockAnchor = '<div class="tv-clock-box" id="tvClockBox">00:00</div>';
    if (!html.includes(tickerClockAnchor)) throw new Error("لم يتم العثور على #tvClockBox في channel.html");
    html = html.replace(
      tickerClockAnchor,
      tickerClockAnchor +
        '\n        <div class="tv-ticker-label-box"><span class="tv-ticker-live-pulse"></span><span>نفحات وسيرة</span></div>'
    );
  }

  // د) تحديث الساعة بنقطتين نابضتين
  html = html.replace(
    'document.getElementById("tvClockBox").textContent = `${hh}:${mm}`;',
    'document.getElementById("tvClockBox").innerHTML = `${hh}<span class="tv-clock-colon">:</span>${mm}`;'
  );

  // هـ) ترقية دالة rebuildTickerContent بمحتوى السيرة النبوية والأحاديث ومعلومات القرآن وأسماء الله الحسنى
  const reRebuildTicker = /function rebuildTickerContent\(\)\s*\{[\s\S]*?track\.style\.animationDuration = `\$\{durSec\}s`;\s*\}/;
  if (!reRebuildTicker.test(html)) throw new Error("لم يتم العثور على rebuildTickerContent في channel.html");

  const upgradedTickerFn = `const PRO_TICKER_LIBRARY = [
      { cat: "seerah", label: "السيرة النبوية", text: "وُلد النبي ﷺ في عام الفيل بمكة المكرمة يتيماً، وعُرف قبل البعثة بالصادق الأمين لحسن خلقه وأمانته." },
      { cat: "hadith", label: "حديث شريف", text: "قال رسول الله ﷺ: «خَيْرُكُمْ مَنْ تَعَلَّمَ القُرْآنَ وَعَلَّمَهُ» (رواه البخاري)." },
      { cat: "quran",  label: "معلومة قرآنية", text: "أطول سورة في القرآن الكريم هي سورة البقرة (286 آية)، وأقصرها سورة الكوثر (3 آيات)." },
      { cat: "seerah", label: "موقف من السيرة", text: "في غار ثور أثناء الهجرة، طمأن النبي ﷺ صاحبه أبا بكر رضي الله عنه قائلاً: «ما ظنك باثنين الله ثالثهما»." },
      { cat: "names",  label: "أسماء الله الحسنى", text: "«اللَّطيف»: الذي يَبرّ عباده ويوصل إليهم الخير والرحمة من حيث لا يحتسبون برفقٍ وخفاء." },
      { cat: "sahaba", label: "روائع الصحابة", text: "قال عمر بن الخطاب رضي الله عنه: «حاسبوا أنفسكم قبل أن تُحاسبوا، وزِنوا أعمالكم قبل أن تُوزن عليكم»." },
      { cat: "seerah", label: "أخلاق النبي ﷺ", text: "دخل النبي ﷺ مكة فاتحاً متواضعاً خافضاً رأسه لله، وقال لأهلها: «اذهبوا فأنتم الطلقاء»." },
      { cat: "hadith", label: "حديث شريف", text: "قال ﷺ: «كلمتان خفيفتان على اللسان، ثقيلتان في الميزان، حبيبتان إلى الرحمن: سبحان الله وبحمده، سبحان الله العظيم» (متفق عليه)." },
      { cat: "quran",  label: "معلومة قرآنية", text: "نزل القرآن الكريم مُنجّماً على قلب النبي ﷺ خلال 23 عاماً: 13 عاماً في مكة و10 أعوام في المدينة." },
      { cat: "seerah", label: "من السيرة", text: "أول ما بناه النبي ﷺ عند وصوله المدينة المنورة هو المسجد النبوي، ثم آخى بين المهاجرين والأنصار." },
      { cat: "names",  label: "أسماء الله الحسنى", text: "«الجَبّار»: الذي يجبر القلوب المنكسرة ويُصلح أحوال الضعفاء ويكفي من توكل عليه." },
      { cat: "hadith", label: "حديث شريف", text: "قال ﷺ: «اقْرَءُوا القُرْآنَ؛ فَإِنَّهُ يَأْتِي يَوْمَ القِيَامَةِ شَفِيعًا لِأَصْحَابِهِ» (رواه مسلم)." },
      { cat: "sahaba", label: "روائع الصحابة", text: "قال عثمان بن عفان رضي الله عنه: «لو طهرت قلوبكم ما شبعت من كلام ربكم»." },
      { cat: "seerah", label: "موقف من السيرة", text: "كان النبي ﷺ أرحم الناس بالصغار، يطيل السجود إذا ركب الحسن أو الحسين على ظهره حتى ينزل من تلقاء نفسه." },
      { cat: "quran",  label: "معلومة قرآنية", text: "سورة النمل هي السورة الوحيدة التي وردت فيها البسملة مرتين، وسورة التوبة هي الوحيدة التي تبدأ بدون بسملة." },
      { cat: "dhikr",  label: "أذكار وتسبيح", text: "اللهم صلّ وسلّم وبارك على نبينا محمد وعلى آله وصحبه أجمعين • أستغفر الله العظيم وأتوب إليه." },
      { cat: "seerah", label: "حجة الوداع", text: "في حجة الوداع خطب النبي ﷺ خطبته الجامعة مؤكداً حرمة الدماء والأموال والأعراض والوصية بالنساء والقرآن والسنة." },
      { cat: "names",  label: "أسماء الله الحسنى", text: "«الوَدُود»: المحب لعباده الصالحين، المحبوب في قلوب أوليائه، الذي يزرع المودة والسكينة في البيوت." },
      { cat: "hadith", label: "حديث شريف", text: "قال ﷺ: «المَاهِرُ بالقُرْآنِ مع السَّفَرَةِ الكِرَامِ البَرَرَةِ، والذي يقرأُ القرآنَ ويتتعتعُ فيه وهو عليه شاقٌّ له أجران» (متفق عليه)." },
      { cat: "quran",  label: "معلومة قرآنية", text: "أعظم آية في كتاب الله هي آية الكرسي (البقرة: 255)، وأعظم سورة هي الفاتحة أم الكتاب." }
    ];

    function rebuildTickerContent() {
      const items = [];
      const recName = CHANNEL_RECITERS[activeReciterKey]?.name || "";
      const sInfo = getSurahInfo(activeSurahNum);
      items.push({ cat: "now", label: "تلاوة الآن", text: \`سورة \${sInfo.name} بصوت \${recName}\` });

      if (config.showPrayerTimes && prayerInfo) {
        formatPrayerTickerSegment(prayerInfo, config.prayerCityLabel || "القاهرة").forEach((seg) => {
          items.push({ cat: "prayer", label: "مواقيت الصلاة", text: seg });
        });
      }

      if (Array.isArray(config.tickerMessages)) {
        config.tickerMessages.map((m) => String(m || "").trim()).filter(Boolean).forEach((m) => {
          items.push({ cat: "admin", label: "منصة تلاوات", text: m });
        });
      }

      // اختيار 10 فقرات متجددة من مكتبة السيرة والأحاديث والمعلومات حسب الساعة ليبقى الشريط حياً ومتنوعاً
      const offset = (new Date().getHours() * 3 + activeSurahNum) % PRO_TICKER_LIBRARY.length;
      for (let i = 0; i < 10; i++) {
        items.push(PRO_TICKER_LIBRARY[(offset + i) % PRO_TICKER_LIBRARY.length]);
      }

      const esc = (s) => String(s || "").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      const track = document.getElementById("tvTickerTrack");
      track.innerHTML = items
        .map((it) => \`<span class="tv-ticker-item"><span class="ticker-cat-badge cat-\${it.cat}">\${esc(it.label)}</span><span class="ticker-item-text">\${esc(it.text)}</span></span>\`)
        .join(\`\${SVG_STAR_SEP}\`);

      const totalChars = items.reduce((sum, it) => sum + (it.label.length + it.text.length + 6), 0);
      const durSec = Math.max(48, Math.min(260, Math.round(totalChars * 0.165)));
      track.style.animationDuration = \`\${durSec}s\`;
    }`;

  html = html.replace(reRebuildTicker, upgradedTickerFn);
  return html;
});

// ============================================================================
// 3. رفع إصدار الكاش إلى v50
// ============================================================================
patchFile("sw.js", (code) => code.replace(/tilawat-app-shell-v\d+/, "tilawat-app-shell-v50"));
patchFile("ota/version.json", (code) => {
  const vj = JSON.parse(code);
  vj.version = "v50";
  vj.notes = "إصلاح صوت المنشاوي المجود النقي + ترقية قناة تلاوات بهوية فضائية ملكية SVG وشريط السيرة النبوية والأحاديث";
  return JSON.stringify(vj, null, 2) + "\n";
});

console.log("🎉 تمت ترقية قناة تلاوات الفضائية وإصلاح المنشاوي المجود (v50) بنجاح 100%!");