const fs = require("fs");

function patchFile(filePath, mutator) {
  let content = fs.readFileSync(filePath, "utf8");
  const updated = mutator(content);
  fs.writeFileSync(filePath, updated, "utf8");
  console.log("✅ تم تحديث:", filePath);
}

// ============================================================================
// 1. ترقية channel.html: محرك الصوت المزدوج (ضد كتم CORS) + إبطاء الشريط الهادئ + إخفاء بوكس التفسير الفارغ
// ============================================================================
patchFile("channel.html", (html) => {
  // أ) إضافة عنصر <audio id="tvAudioDirect"> النضيف (غير مربوط بـ Web Audio API)
  if (!html.includes('id="tvAudioDirect"')) {
    const audioTag = '<audio id="tvAudio" preload="auto"></audio>';
    if (!html.includes(audioTag)) throw new Error("لم يتم العثور على <audio id=\"tvAudio\"> في channel.html");
    html = html.replace(
      audioTag,
      audioTag + '\n  <audio id="tvAudioDirect" preload="auto"></audio>'
    );
  }

  // ب) تعريف المحرك المزدوج audioEl بدل الثابت الوحيد
  const constAudio = 'const audioEl = document.getElementById("tvAudio");';
  if (html.includes(constAudio)) {
    html = html.replace(
      constAudio,
      `const corsAudioEl = document.getElementById("tvAudio");
    const directAudioEl = document.getElementById("tvAudioDirect");
    let audioEl = corsAudioEl;
    window.__TILAWAT_GET_ACTIVE_AUDIO__ = () => audioEl;
    function stopAllTvAudios() {
      [corsAudioEl, directAudioEl].forEach((el) => {
        if (!el) return;
        el.onended = null;
        el.onerror = null;
        el.pause();
      });
    }`
    );
  }

  // ج) إيقاف العنصرين عند بدء أي سورة جديدة
  html = html.replace(
    /audioEl\.pause\(\);\s*audioEl\.removeAttribute\("src"\);/,
    'stopAllTvAudios();\n      corsAudioEl.removeAttribute("src");\n      directAudioEl.removeAttribute("src");'
  );

  // د) ربط timeupdate بالعنصرين في وضع السورة الكاملة
  html = html.replace(
    'audioEl.addEventListener("timeupdate", onTimeUpdate);',
    'corsAudioEl.addEventListener("timeupdate", onTimeUpdate);\n      directAudioEl.addEventListener("timeupdate", onTimeUpdate);'
  );
  html = html.replace(
    'audioEl.removeEventListener("timeupdate", onTimeUpdate);',
    'corsAudioEl.removeEventListener("timeupdate", onTimeUpdate);\n      directAudioEl.removeEventListener("timeupdate", onTimeUpdate);'
  );

  // هـ) كتم الصوت يطبّق على العنصرين معاً
  html = html.replace(
    'audioEl.muted = isMuted;',
    'corsAudioEl.muted = isMuted;\n      directAudioEl.muted = isMuted;'
  );

  // و) تحديث playSingleUrlUntilEnd لاستخدام corsAudioEl لروابط CORS و directAudioEl لـ archive.org و mp3quran.net
  const rePlaySingle = /function playSingleUrlUntilEnd\(url,\s*myToken,\s*allowCorsRetry\s*=\s*true\)\s*\{[\s\S]*?tryPlay\(prefersCors\);\s*\}\);\s*\}/;
  if (!rePlaySingle.test(html)) throw new Error("لم يتم العثور على playSingleUrlUntilEnd في channel.html");
  html = html.replace(
    rePlaySingle,
    `function playSingleUrlUntilEnd(url, myToken, allowCorsRetry = true) {
      return new Promise(async (resolve) => {
        if (!url || myToken !== playToken) return resolve(false);

        const finalUrl = window.TilawatChannelOffline
          ? await window.TilawatChannelOffline.resolveAudioUrl(url)
          : url;

        const tryPlay = (useCors) => {
          if (myToken !== playToken) return resolve(false);
          stopAllTvAudios();

          // إذا كان السيرفر يدعم CORS نشغّل على corsAudioEl للاستفادة من مضخم 500%،
          // وإلا نشغّل على directAudioEl النظيف تماماً حتى لا يكتم المتصفح الصوت أبداً
          const target = useCors ? corsAudioEl : directAudioEl;
          audioEl = target;

          const cleanup = () => {
            target.onended = null;
            target.onerror = null;
          };

          if (useCors) target.crossOrigin = "anonymous";
          else target.removeAttribute("crossorigin");

          target.onended = () => { cleanup(); resolve(true); };
          target.onerror = () => {
            cleanup();
            if (useCors && allowCorsRetry) tryPlay(false);
            else resolve(false);
          };

          target.muted = isMuted;
          target.src = finalUrl;
          target.load();
          target.play().then(() => {
            isPaused = false;
            tvStage.classList.remove("is-paused");
            document.getElementById("hudPlayPauseBtn").textContent = "⏸ إيقاف";
          }).catch(() => {
            cleanup();
            if (useCors && allowCorsRetry) tryPlay(false);
            else resolve(false);
          });
        };

        const prefersCors =
          finalUrl.startsWith("blob:") ||
          finalUrl.includes("everyayah.com") ||
          finalUrl.includes("verses.quran.foundation") ||
          finalUrl.includes("cdn.islamic.network");
        tryPlay(prefersCors);
      });
    }`
  );

  // ز) إزالة !important عن مدة أنيميشن الشريط حتى تتحكم فيها JS بحرية + إخفاء بوكس التفسير الفارغ في وضع السور الكاملة
  html = html.replace(
    "animation: tickerSeamlessRtl 90s linear infinite !important;",
    "animation-name: tickerSeamlessRtl !important;\n      animation-timing-function: linear !important;\n      animation-iteration-count: infinite !important;\n      animation-duration: 185s;"
  );

  if (!html.includes(".tv-meaning-bar.hidden")) {
    html = html.replace(
      "</style>",
      "    .tv-meaning-bar.hidden { display: none !important; }\n  </style>"
    );
  }

  // ح) ضبط سرعة الشريط الأبيض على سرعة فضائية هادئة ومريحة (38 بكسل/ثانية حسب العرض الحقيقي)
  const reTickerDur = /const totalChars = items\.reduce[\s\S]*?track\.style\.animationDuration = `\$\{durSec\}s`;/;
  if (!reTickerDur.test(html)) throw new Error("لم يتم العثور على حساب مدة الشريط في channel.html");
  html = html.replace(
    reTickerDur,
    `const totalChars = items.reduce((sum, it) => sum + (it.label.length + it.text.length + 6), 0);
      const fallbackDur = Math.max(120, Math.round(totalChars * 0.28));
      track.style.animationDuration = \`\${fallbackDur}s\`;
      requestAnimationFrame(() => {
        const halfWidth = track.scrollWidth / 2;
        if (halfWidth > 200) {
          const pxPerSec = 38;
          const calmDur = Math.max(95, Math.round(halfWidth / pxPerSec));
          track.style.animationDuration = \`\${calmDur}s\`;
        }
      });`
  );

  return html;
});

// ============================================================================
// 2. ربط مؤقت النوم والأذان بالصوت النشط حالياً في js/channel/channel-broadcast-pro.js
// ============================================================================
patchFile("js/channel/channel-broadcast-pro.js", (code) => {
  if (!code.includes("function getActiveTvAudio()")) {
    code = code.replace(
      'const tvAudio = document.getElementById("tvAudio");',
      'const tvAudio = document.getElementById("tvAudio");\n  const getActiveTvAudio = () => (typeof window.__TILAWAT_GET_ACTIVE_AUDIO__ === "function" ? window.__TILAWAT_GET_ACTIVE_AUDIO__() : tvAudio) || tvAudio;'
    );
    code = code
      .replaceAll("tvAudio.volume", "getActiveTvAudio().volume")
      .replaceAll("tvAudio.pause()", "getActiveTvAudio().pause()")
      .replaceAll("tvAudio.play()", "getActiveTvAudio().play()")
      .replaceAll("!tvAudio.paused", "!getActiveTvAudio().paused");
  }
  return code;
});

// ============================================================================
// 3. رفع إصدار الكاش إلى v53
// ============================================================================
patchFile("sw.js", (code) => code.replace(/tilawat-app-shell-v\d+/, "tilawat-app-shell-v53"));
patchFile("ota/version.json", (code) => {
  const vj = JSON.parse(code);
  vj.version = "v53";
  vj.notes = "محرك صوت مزدوج لإصلاح كتم صوت القراء مع مضخم 500% + إبطاء الشريط السفلي لسرعة فضائية هادئة";
  return JSON.stringify(vj, null, 2) + "\n";
});

console.log("🎉 تم إصلاح الصوت وسرعة الشريط السفلي (v53) بنجاح 100%!");