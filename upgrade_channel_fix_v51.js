const fs = require("fs");

function patchFile(filePath, mutator) {
  let content = fs.readFileSync(filePath, "utf8");
  const updated = mutator(content);
  fs.writeFileSync(filePath, updated, "utf8");
  console.log("✅ تم تحديث:", filePath);
}

// ============================================================================
// 1. إرجاع المنشاوي المجود آية بآية (مع عرض الآيات والبدء من أي آية) من سيرفرات نقية وموثقة
// ============================================================================
patchFile("js/channel/channel-core.js", (code) => {
  // أ) تحديث تعريف minsh_mujawwad ليصبح mode: "ayah" بسيرفرات Quran.com و AlQuran.cloud النقية
  const reMinsh = /minsh_mujawwad:\s*\{[^\n]+\},/;
  if (!reMinsh.test(code)) throw new Error("لم يتم العثور على minsh_mujawwad في channel-core.js");
  code = code.replace(
    reMinsh,
    'minsh_mujawwad:  { name: "الشيخ محمد صديق المنشاوي (المجود)", everyAyah: "Minshawy_Mujawwad_192kbps", quranComPath: "Minshawi/Mujawwad/mp3", islamicNetEd: "64/ar.minshawimujawwad", mode: "ayah" },'
  );

  // ب) حفظ globalNumber لكل آية في fetchSurahBundle لدعم بديل cdn.islamic.network
  if (!code.includes("globalNumber: a.number")) {
    code = code.replace(
      "ayah: a.numberInSurah,",
      "ayah: a.numberInSurah,\n      globalNumber: a.number || null,"
    );
  }

  // ج) إضافة دالة getAyahAudioUrls التي تعيد قائمة السيرفرات بالترتيب (مع بقاء getAyahAudioUrl متوافقة)
  if (!code.includes("export function getAyahAudioUrls(")) {
    const reGetAyah = /export function getAyahAudioUrl\(reciterKey,\s*surahNum,\s*ayahNum\)\s*\{[\s\S]*?\}/;
    if (!reGetAyah.test(code)) throw new Error("لم يتم العثور على getAyahAudioUrl في channel-core.js");
    code = code.replace(
      reGetAyah,
      `export function getAyahAudioUrls(reciterKey, surahNum, ayahNum, globalNumber = null) {
  const rec = CHANNEL_RECITERS[reciterKey];
  if (!rec) return [];
  const urls = [];
  const s3a3 = \`\${pad3(surahNum)}\${pad3(ayahNum)}\`;
  if (rec.quranComPath) {
    urls.push(\`https://verses.quran.foundation/\${rec.quranComPath}/\${s3a3}.mp3\`);
  }
  if (rec.islamicNetEd && globalNumber) {
    urls.push(\`https://cdn.islamic.network/quran/audio/\${rec.islamicNetEd}/\${globalNumber}.mp3\`);
  }
  if (rec.everyAyah) {
    urls.push(\`https://everyayah.com/data/\${rec.everyAyah}/\${s3a3}.mp3\`);
  }
  return [...new Set(urls)];
}

export function getAyahAudioUrl(reciterKey, surahNum, ayahNum, globalNumber = null) {
  const list = getAyahAudioUrls(reciterKey, surahNum, ayahNum, globalNumber);
  return list[0] || null;
}`
    );
  }

  return code;
});

// ============================================================================
// 2. إصلاح الشريط اللانهائي + الساعة + عدم قص الآيات الطويلة + خطأ 404 في channel.html
// ============================================================================
patchFile("channel.html", (html) => {
  // أ) استيراد getAyahAudioUrls
  if (!html.includes("getAyahAudioUrls")) {
    html = html.replace("getAyahAudioUrl,", "getAyahAudioUrl,\n      getAyahAudioUrls,");
  }

  // ب) إصلاح خطأ 404 لصورة ahm.jpg
  html = html.replace(
    'artwork: [{ src: "ahm.jpg", sizes: "512x512", type: "image/jpeg" }]',
    'artwork: [{ src: "assets/ahm.jpg", sizes: "512x512", type: "image/jpeg" }]'
  );

  // ج) دعم CORS لسيرفرات verses.quran.foundation و cdn.islamic.network
  html = html.replace(
    'const prefersCors = finalUrl.startsWith("blob:") || finalUrl.includes("everyayah.com");',
    'const prefersCors = finalUrl.startsWith("blob:") || finalUrl.includes("everyayah.com") || finalUrl.includes("verses.quran.foundation") || finalUrl.includes("cdn.islamic.network");'
  );

  // د) تشغيل قائمة الروابط البديلة للآية بالترتيب في playAyahByAyahSequence
  const rePlayAyah = /const url = getAyahAudioUrl\(activeReciterKey, activeSurahNum, ayahObj\.ayah\);[\s\S]*?const ok = await playSingleUrlUntilEnd\(url, myToken\);/;
  if (rePlayAyah.test(html)) {
    html = html.replace(
      rePlayAyah,
      `const urls = getAyahAudioUrls(activeReciterKey, activeSurahNum, ayahObj.ayah, ayahObj.globalNumber);
        if (i + 1 < ayahs.length) {
          const nextAyah = ayahs[i + 1];
          const preUrl = getAyahAudioUrl(activeReciterKey, activeSurahNum, nextAyah.ayah, nextAyah.globalNumber);
          if (preUrl) {
            const pre = new Audio();
            pre.preload = "auto";
            pre.src = preUrl;
          }
        }
        let ok = false;
        for (const u of urls) {
          if (myToken !== playToken) return;
          ok = await playSingleUrlUntilEnd(u, myToken);
          if (ok) break;
        }`
    );
  }

  // هـ) ضبط تصغير الخط الذكي للآيات الطويلة (مثل النور 58) حتى لا تُقص من الأعلى أبداً
  const reSizeRatio = /let sizeRatio = 1;\s*if \(totalChars > 240\) sizeRatio = 0\.74;\s*else if \(totalChars > 170\) sizeRatio = 0\.85;\s*else if \(totalChars < 65\) sizeRatio = 1\.12;/;
  if (reSizeRatio.test(html)) {
    html = html.replace(
      reSizeRatio,
      `let sizeRatio = 1;
        if (totalChars > 460) sizeRatio = 0.50;
        else if (totalChars > 340) sizeRatio = 0.60;
        else if (totalChars > 240) sizeRatio = 0.70;
        else if (totalChars > 170) sizeRatio = 0.82;
        else if (totalChars < 65) sizeRatio = 1.08;
        if (config.showEnTrans) sizeRatio = Number((sizeRatio * 0.86).toFixed(2));`
    );
  }

  // و) تحديث rebuildTickerContent لبناء نسختين متطابقتين (Seamless Loop) لا يفرغ الشريط فيها أبداً
  const reTrackInner = /track\.innerHTML = items[\s\S]*?track\.style\.animationDuration = `\$\{durSec\}s`;/;
  if (!reTrackInner.test(html)) throw new Error("لم يتم العثور على track.innerHTML داخل rebuildTickerContent في channel.html");
  html = html.replace(
    reTrackInner,
    `const groupHtml = items
        .map((it) => \`<span class="tv-ticker-item"><span class="ticker-cat-badge cat-\${it.cat}">\${esc(it.label)}</span><span class="ticker-item-text">\${esc(it.text)}</span></span>\`)
        .join(\`\${SVG_STAR_SEP}\`) + \`\${SVG_STAR_SEP}\`;

      track.innerHTML = \`<div class="tv-ticker-group">\${groupHtml}</div><div class="tv-ticker-group" aria-hidden="true">\${groupHtml}</div>\`;

      const totalChars = items.reduce((sum, it) => sum + (it.label.length + it.text.length + 6), 0);
      const durSec = Math.max(48, Math.min(210, Math.round(totalChars * 0.14)));
      track.style.animationDuration = \`\${durSec}s\`;`
  );

  // ز) حقن CSS نهائي لإصلاح: الساعة LTR + الشريط اللانهائي المليء دائماً + منع قص الآيات الطويلة
  if (!html.includes("/* === TILAWAT FIX PACK v51 === */")) {
    const fixCss = `
    /* === TILAWAT FIX PACK v51 === */
    .tv-clock-box {
      direction: ltr !important;
      unicode-bidi: isolate !important;
      gap: 2px;
    }

    .tv-ticker-viewport {
      direction: ltr !important;
      overflow: hidden !important;
      display: flex !important;
      align-items: center !important;
      position: relative !important;
    }

    .tv-ticker-track {
      display: flex !important;
      flex-direction: row !important;
      align-items: center !important;
      width: max-content !important;
      white-space: nowrap !important;
      will-change: transform !important;
      animation: tickerSeamlessRtl 90s linear infinite !important;
    }

    .tv-ticker-track:hover {
      animation-play-state: paused !important;
    }

    .tv-ticker-group {
      display: inline-flex !important;
      align-items: center !important;
      direction: rtl !important;
      flex-shrink: 0 !important;
    }

    @keyframes tickerSeamlessRtl {
      0%   { transform: translateX(-50%); }
      100% { transform: translateX(0%); }
    }

    .tv-center-stage {
      overflow: hidden;
    }

    .tv-ayahs-view {
      max-height: 100% !important;
      overflow-y: auto !important;
      overflow-x: hidden !important;
      scrollbar-width: none !important;
      justify-content: safe center !important;
      padding: clamp(16px, 2.5vh, 30px) clamp(22px, 3.6vw, 48px) !important;
    }
    .tv-ayahs-view::-webkit-scrollbar {
      display: none;
    }

    .tv-ayahs-flow {
      line-height: 1.85 !important;
    }

    .tv-en-trans {
      font-size: clamp(12.5px, 1.25vw, 17px) !important;
      line-height: 1.5 !important;
      max-width: 960px;
    }
`;
    const styleIdx = html.indexOf("</style>");
    if (styleIdx === -1) throw new Error("لم يتم العثور على </style> في channel.html");
    html = html.slice(0, styleIdx) + fixCss + "\n  " + html.slice(styleIdx);
  }

  return html;
});

// ============================================================================
// 3. رفع إصدار الكاش إلى v51
// ============================================================================
patchFile("sw.js", (code) => code.replace(/tilawat-app-shell-v\d+/, "tilawat-app-shell-v51"));
patchFile("ota/version.json", (code) => {
  const vj = JSON.parse(code);
  vj.version = "v51";
  vj.notes = "إرجاع المنشاوي المجود آية بآية من سيرفر نقي + شريط لا نهائي لا يفرغ أبداً + إصلاح الساعة ومنع قص الآيات الطويلة";
  return JSON.stringify(vj, null, 2) + "\n";
});

console.log("🎉 تم تنفيذ حزمة الإصلاحات النهائية v51 بنجاح 100%!");