// js/core/dawah-cards-maker.js — v156: صانع البطاقات الدعوية السريع (توليد بطاقة PNG فخمة خلال ثانية واحدة • 10 ثيمات • 4 أطر إسلامية • 40 نصاً جاهزاً • رفع صورة خلفية • حفظ للمعرض أوفلاين)
(function () {
  "use strict";
  if (window.__TILAWAT_DAWAH_CARDS_V156__) return;
  window.__TILAWAT_DAWAH_CARDS_V156__ = true;

  const PRESET_TEXTS = {
    ayahs: [
      { text: "﴿أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ﴾", src: "سورة الرعد • آية 28" },
      { text: "﴿فَإِنَّ مَعَ الْعُسْرِ يُسْرًا • إِنَّ مَعَ الْعُسْرِ يُسْرًا﴾", src: "سورة الشرح • آية 5-6" },
      { text: "﴿وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مَخْرَجًا • وَيَرْزُقْهُ مِنْ حَيْثُ لَا يَحْتَسِبُ﴾", src: "سورة الطلاق • آية 2-3" },
      { text: "﴿لَا تَحْزَنْ إِنَّ اللَّهَ مَعَنَا﴾", src: "سورة التوبة • آية 40" },
      { text: "﴿وَلَسَوْفَ يُعْطِيكَ رَبُّكَ فَتَرْضَىٰ﴾", src: "سورة الضحى • آية 5" },
      { text: "﴿إِنَّ اللَّهَ وَمَلَائِكَتَهُ يُصَلُّونَ عَلَى النَّبِيِّ ۚ يَا أَيُّهَا الَّذِينَ آمَنُوا صَلُّوا عَلَيْهِ وَسَلِّمُوا تَسْلِيمًا﴾", src: "سورة الأحزاب • آية 56" },
      { text: "﴿وَاصْبِرْ لِحُكْمِ رَبِّكَ فَإِنَّكَ بِأَعْيُنِنَا﴾", src: "سورة الطور • آية 48" },
      { text: "﴿قُلْ يَا عِبَادِيَ الَّذِينَ أَسْرَفُوا عَلَىٰ أَنفُسِهِمْ لَا تَقْنَطُوا مِن رَّحْمَةِ اللَّهِ ۚ إِنَّ اللَّهَ يَغْفِرُ الذُّنُوبَ جَمِيعًا﴾", src: "سورة الزمر • آية 53" },
      { text: "﴿فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ﴾", src: "سورة البقرة • آية 152" },
      { text: "﴿وَقَالَ رَبُّكُمُ ادْعُونِي أَسْتَجِبْ لَكُمْ﴾", src: "سورة غافر • آية 60" }
    ],
    hadiths: [
      { text: "قال رسول الله ﷺ: «كَلِمَتَانِ خَفِيفَتَانِ عَلَى اللِّسَانِ، ثَقِيلَتَانِ فِي المِيزَانِ، حَبِيبَتَانِ إِلَى الرَّحْمَنِ: سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ العَظِيمِ».", src: "متفق عليه (البخاري ومسلم)" },
      { text: "قال رسول الله ﷺ: «أَحَبُّ الأَعْمَالِ إِلَى اللَّهِ أَدْوَمُهَا وَإِنْ قَلَّ».", src: "متفق عليه (البخاري ومسلم)" },
      { text: "قال رسول الله ﷺ: «مَنْ صَلَّى عَلَيَّ صَلَاةً صَلَّى اللَّهُ عَلَيْهِ بِهَا عَشْراً».", src: "صحيح مسلم" },
      { text: "قال رسول الله ﷺ: «مَنْ لَزِمَ الِاسْتِغْفَارَ جَعَلَ اللَّهُ لَهُ مِنْ كُلِّ ضِيقٍ مَخْرَجاً، وَمِنْ كُلِّ هَمٍّ فَرَجاً، وَرَزَقَهُ مِنْ حَيْثُ لَا يَحْتَسِبُ».", src: "أبو داود وابن ماجه" },
      { text: "قال رسول الله ﷺ: «عَجَباً لِأَمْرِ المُؤْمِنِ، إِنَّ أَمْرَهُ كُلَّهُ خَيْرٌ؛ إِنْ أَصَابَتْهُ سَرَّاءُ شَكَرَ فَكَانَ خَيْراً لَهُ، وَإِنْ أَصَابَتْهُ ضَرَّاءُ صَبَرَ فَكَانَ خَيْراً لَهُ».", src: "صحيح مسلم" },
      { text: "قال رسول الله ﷺ: «خَيْرُكُمْ مَنْ تَعَلَّمَ القُرْآنَ وَعَلَّمَهُ».", src: "صحيح البخاري" },
      { text: "قال رسول الله ﷺ: «اتَّقِ اللَّهَ حَيْثُمَا كُنْتَ، وَأَتْبِعِ السَّيِّئَةَ الحَسَنَةَ تَمْحُهَا، وَخَالِقِ النَّاسَ بِخُلُقٍ حَسَنٍ».", src: "سنن الترمذي (حسن صحيح)" },
      { text: "قال رسول الله ﷺ: «الدَّالُّ عَلَى الخَيْرِ كَفَاعِلِهِ».", src: "صحيح مسلم" }
    ],
    duas: [
      { text: "اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنَّا، وَاغْفِرْ لَنَا وَارْحَمْنَا، وَارْزُقْنَا الرِّضَا وَالطُّمَأْنِينَةَ.", src: "دعاء مأثور" },
      { text: "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ.", src: "أكثر دعاء النبي ﷺ" },
      { text: "يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْبِي عَلَى دِينِكَ، وَيَا مُصَرِّفَ الْقُلُوبِ صَرِّفْ قَلْبِي عَلَى طَاعَتِكَ.", src: "دعاء نبوي صحيح" },
      { text: "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْجُبْنِ وَالْبُخْلِ، وَضَلَعِ الدَّيْنِ وَغَلَبَةِ الرِّجَالِ.", src: "صحيح البخاري" },
      { text: "لَا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ.", src: "دعوة ذي النون المستجابة" },
      { text: "اللَّهُمَّ أَصْلِحْ لِي دِينِي الَّذِي هُوَ عِصْمَةُ أَمْرِي، وَأَصْلِحْ لِي دُنْيَايَ الَّتِي فِيهَا مَعَاشِي، وَأَصْلِحْ لِي آخِرَتِي الَّتِي فِيهَا مَعَادِي.", src: "صحيح مسلم" },
      { text: "رَبِّ اشْرَحْ لِي صَدْرِي، وَيَسِّرْ لِي أَمْرِي، وَاحْلُلْ عُقْدَةً مِّن لِّسَانِي يَفْقَهُوا قَوْلِي.", src: "سورة طه • آية 25-28" },
      { text: "اللَّهُمَّ اغْفِرْ لِوَالِدَيَّ وَارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيراً، وَاجْعَلْ قَبْرَ مَوْتَانَا رَوْضَةً مِنْ رِيَاضِ الْجَنَّةِ.", src: "دعاء للوالدين" }
    ],
    wisdom: [
      { text: "ما أُغلق بابٌ بصدقِ اللجوء إلى الله إلا فُتِح لك خيرٌ منه، فطِبْ نفساً بما يُدبّره الله لك.", src: "رقائق وطمأنينة" },
      { text: "القرآنُ إذا صاحبتَه في رَخائِك، أنارَ لكَ ظلماتِ شِدّتك؛ فلا تَمرّنّ عليك ليلةٌ بلا وردٍ ولو صفحةً.", src: "همسة قرآنية" },
      { text: "استغفرِ الله في كل حين؛ فكم من بابِ رزقٍ وفَرَجٍ لم يُفتَح إلا بمفتاحِ الاستغفار.", src: "أثر الذكر" },
      { text: "أصلِح ما بينك وبين الله يُصلحِ اللهُ لك ما بينك وبين الناس، ويكفِك ما أهمّك من أمر الدنيا والآخرة.", src: "حكمة السلف" },
      { text: "لا تستصغر معروفاً تُقدّمه؛ فربّ كلمةٍ طيبةٍ أو آيةٍ تشاركها تكون لك صدقةً جاريةً بعد رحيلك.", src: "أثرٌ باقٍ" },
      { text: "الصلاةُ على النبي ﷺ تُكفى بها همّك ويُغفر بها ذنبك؛ اللهم صلِّ وسلِّم على نبينا محمد.", src: "تذكير يومي" }
    ]
  };

  const CARD_THEMES = [
    { id: "haram_gold", name: "الحرم الذهبي", bg1: "#071a13", bg2: "#030b08", glow: "rgba(230,198,124,0.24)", accent: "#e6c67c", text: "#fbf7ee", sub: "#6ee7b7" },
    { id: "emerald_royal", name: "زمردي ملكي", bg1: "#0b3a2b", bg2: "#041610", glow: "rgba(16,185,129,0.26)", accent: "#f0d284", text: "#ffffff", sub: "#a7f3d0" },
    { id: "madinah_dawn", name: "فجر المدينة", bg1: "#0f293d", bg2: "#06111c", glow: "rgba(56,189,248,0.22)", accent: "#f4d378", text: "#f1f7fd", sub: "#7dd3fc" },
    { id: "mushaf_parch", name: "ورق المصحف", bg1: "#fbf4e3", bg2: "#ead9b5", glow: "rgba(180,132,48,0.18)", accent: "#8c5c15", text: "#1c1409", sub: "#0b6e4f" },
    { id: "midnight_stars", name: "ليل ونجوم", bg1: "#111827", bg2: "#030712", glow: "rgba(250,204,21,0.2)", accent: "#facc15", text: "#f8fafc", sub: "#93c5fd" },
    { id: "desert_sunset", name: "غروب دافئ", bg1: "#3b1d12", bg2: "#140906", glow: "rgba(251,146,60,0.25)", accent: "#fdba74", text: "#fff7ed", sub: "#fde68a" },
    { id: "ivory_marble", name: "رخامي فاتح", bg1: "#ffffff", bg2: "#f1ece1", glow: "rgba(16,185,129,0.12)", accent: "#065f46", text: "#111827", sub: "#9a6c1c" },
    { id: "royal_navy", name: "كحلي فخم", bg1: "#132145", bg2: "#060b1c", glow: "rgba(230,198,124,0.22)", accent: "#e8c87a", text: "#f8fafc", sub: "#93c5fd" },
    { id: "rose_dusk", name: "شفق وردي", bg1: "#3d1226", bg2: "#160711", glow: "rgba(251,113,133,0.22)", accent: "#fda4af", text: "#fff1f2", sub: "#fde68a" },
    { id: "obsidian_pure", name: "أسود فحمي", bg1: "#161618", bg2: "#050506", glow: "rgba(230,198,124,0.2)", accent: "#e6c67c", text: "#f5f5f5", sub: "#a3a3a3" }
  ];

  let activePresetCat = "ayahs";
  let cardText = PRESET_TEXTS.ayahs[0].text;
  let cardSource = PRESET_TEXTS.ayahs[0].src;
  let cardBrand = "منصة تلاوات • صدقة جارية";
  let themeId = "haram_gold";
  let ratio = "story"; // story (1080x1920) | square (1080x1080) | wide (1920x1080)
  let frameStyle = "double_royal"; // double_royal | arch | glass | clean
  let fontChoice = "amiri"; // amiri | modern
  let fontScale = 1.0;
  let customBgImg = null;
  let bgDimmer = 0.56;

  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }
  function toast(msg) {
    if (typeof window.showToast === "function") window.showToast(msg);
  }

  function injectStyles() {
    if (document.getElementById("tilawatDawahCardsCss")) return;
    const css = [
      ".dc-shell { display: flex; flex-direction: column; gap: 14px; direction: rtl; padding-bottom: 56px; max-width: 1020px; margin: 0 auto; }",
      ".dc-hero { padding: 18px 18px; border-radius: 22px; background: radial-gradient(circle at top left, rgba(224,190,116,0.22), transparent 55%), linear-gradient(155deg, color-mix(in srgb, var(--surface) 88%, #072017), var(--surface)); border: 1.5px solid color-mix(in srgb, var(--gold, #d4af64) 46%, var(--border)); display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }",
      ".dc-hero h2 { margin: 0; font-family: 'Amiri', serif; font-size: clamp(1.45rem, 3.8vw, 1.95rem); color: var(--gold, #e0be74); }",
      ".dc-hero p { margin: 2px 0 0; font-size: 0.81rem; color: var(--muted); }",
      ".dc-layout { display: grid; grid-template-columns: minmax(260px, 340px) 1fr; gap: 14px; align-items: start; }",
      "@media (max-width: 820px) { .dc-layout { grid-template-columns: 1fr; } }",
      ".dc-card { padding: 16px; border-radius: 20px; background: var(--surface); border: 1px solid var(--border); display: flex; flex-direction: column; gap: 12px; }",
      ".dc-preview-box { display: flex; flex-direction: column; align-items: center; gap: 10px; position: sticky; top: 14px; }",
      ".dc-canvas-stage { width: 100%; border-radius: 18px; overflow: hidden; background: #040d09; border: 1.5px solid color-mix(in srgb, var(--gold, #d4af64) 45%, var(--border)); display: flex; align-items: center; justify-content: center; padding: 8px; }",
      "#dcPreviewCanvas { max-width: 100%; max-height: 450px; width: auto; height: auto; border-radius: 12px; display: block; box-shadow: 0 14px 36px rgba(0,0,0,0.45); }",
      ".dc-btn { padding: 9px 13px; border-radius: 12px; border: 1px solid var(--border); background: color-mix(in srgb, var(--bg) 56%, var(--surface)); color: var(--text); font-family: inherit; font-size: 0.8rem; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 6px; transition: transform 0.12s ease; }",
      ".dc-btn:active { transform: scale(0.96); }",
      ".dc-btn.gold { background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14; border-color: transparent; }",
      ".dc-btn.emerald { background: linear-gradient(135deg, #10b981, #047857); color: #fff; border-color: transparent; }",
      ".dc-btn.danger { background: rgba(239,68,68,0.14); border-color: rgba(239,68,68,0.42); color: #fca5a5; }",
      ".dc-btn.active { border-color: var(--gold, #e0be74); background: rgba(224,190,116,0.2); color: var(--gold, #e0be74); }",
      ".dc-themes-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(92px, 1fr)); gap: 7px; }",
      ".dc-theme-chip { padding: 9px 7px; border-radius: 12px; cursor: pointer; font-family: inherit; font-size: 0.72rem; font-weight: 800; text-align: center; border: 2px solid transparent; transition: transform 0.14s ease, border-color 0.15s ease; }",
      ".dc-theme-chip.active { border-color: #10b981; transform: scale(1.03); box-shadow: 0 0 0 2px rgba(16,185,129,0.28); }",
      ".dc-inp, .dc-textarea, .dc-sel { width: 100%; padding: 9px 12px; border-radius: 12px; border: 1px solid var(--border); background: color-mix(in srgb, var(--bg) 62%, var(--surface)); color: var(--text); font-family: inherit; font-size: 0.85rem; outline: none; }",
      ".dc-presets-list { display: flex; flex-direction: column; gap: 6px; max-height: 195px; overflow-y: auto; }",
      ".dc-preset-item { padding: 9px 11px; border-radius: 12px; border: 1px solid var(--border); background: color-mix(in srgb, var(--bg) 52%, var(--surface)); color: var(--text); text-align: right; font-family: inherit; cursor: pointer; display: flex; flex-direction: column; gap: 2px; }",
      ".dc-preset-item:hover { border-color: var(--gold, #e0be74); }",
      ".dc-preset-item strong { font-family: 'Amiri', serif; font-size: 0.96rem; line-height: 1.5; }",
      ".dc-preset-item small { font-size: 0.7rem; color: var(--muted); }"
    ].join("\n");
    const st = document.createElement("style");
    st.id = "tilawatDawahCardsCss";
    st.textContent = css;
    document.head.appendChild(st);
  }

  function getDims() {
    if (ratio === "square") return { W: 1080, H: 1080 };
    if (ratio === "wide") return { W: 1920, H: 1080 };
    return { W: 1080, H: 1920 };
  }

  function wrapLines(ctx, text, maxW) {
    const paragraphs = String(text || "").split(/\r?\n/);
    const out = [];
    for (let p = 0; p < paragraphs.length; p++) {
      const words = paragraphs[p].trim().split(/\s+/).filter(Boolean);
      if (!words.length) { out.push(""); continue; }
      let line = "";
      for (let i = 0; i < words.length; i++) {
        const test = line ? (line + " " + words[i]) : words[i];
        if (ctx.measureText(test).width > maxW && line) {
          out.push(line);
          line = words[i];
        } else {
          line = test;
        }
      }
      if (line) out.push(line);
    }
    return out;
  }

  function drawCardToCanvas(canvas) {
    if (!canvas) return;
    const { W, H } = getDims();
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    const th = CARD_THEMES.find((x) => x.id === themeId) || CARD_THEMES[0];
    const isStory = ratio === "story";
    const isWide = ratio === "wide";

    // 1) الخلفية (صورة مرفوعة أو تدرج فخم أوفلاين)
    if (customBgImg) {
      const iw = customBgImg.naturalWidth || customBgImg.width || W;
      const ih = customBgImg.naturalHeight || customBgImg.height || H;
      const sc = Math.max(W / iw, H / ih);
      ctx.drawImage(customBgImg, (W - iw * sc) / 2, (H - ih * sc) / 2, iw * sc, ih * sc);
      ctx.fillStyle = "rgba(4, 14, 10, " + bgDimmer.toFixed(2) + ")";
      ctx.fillRect(0, 0, W, H);
    } else {
      const bg = ctx.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, th.bg1);
      bg.addColorStop(1, th.bg2);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      const gl = ctx.createRadialGradient(W * 0.5, H * 0.36, 30, W * 0.5, H * 0.36, Math.max(W, H) * 0.55);
      gl.addColorStop(0, th.glow);
      gl.addColorStop(1, "transparent");
      ctx.fillStyle = gl;
      ctx.fillRect(0, 0, W, H);

      // زخرفة هندسية إسلامية خفيفة في الخلفية
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.strokeStyle = th.accent;
      ctx.globalAlpha = 0.07;
      ctx.lineWidth = 3;
      const rad = Math.min(W, H) * 0.42;
      for (let k = 0; k < 4; k++) {
        ctx.rotate(Math.PI / 4);
        ctx.strokeRect(-rad * 0.72, -rad * 0.72, rad * 1.44, rad * 1.44);
      }
      ctx.beginPath();
      ctx.arc(0, 0, rad * 0.94, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    const txtColor = customBgImg ? "#ffffff" : th.text;
    const accColor = customBgImg ? "#f0d284" : th.accent;
    const subColor = customBgImg ? "#a7f3d0" : th.sub;

    // 2) الإطار الإسلامي المختار
    const pad = Math.round(Math.min(W, H) * 0.055);
    ctx.save();
    if (frameStyle === "double_royal") {
      ctx.strokeStyle = accColor;
      ctx.globalAlpha = 0.75;
      ctx.lineWidth = 5;
      ctx.strokeRect(pad, pad, W - pad * 2, H - pad * 2);
      ctx.globalAlpha = 0.32;
      ctx.lineWidth = 2;
      ctx.strokeRect(pad + 20, pad + 20, W - (pad + 20) * 2, H - (pad + 20) * 2);
      // زخرفة الزوايا الأربعة
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = accColor;
      [[pad, pad], [W - pad, pad], [pad, H - pad], [W - pad, H - pad]].forEach(([cx, cy]) => {
        ctx.beginPath(); ctx.arc(cx, cy, 9, 0, Math.PI * 2); ctx.fill();
      });
    } else if (frameStyle === "arch") {
      ctx.strokeStyle = accColor;
      ctx.globalAlpha = 0.7;
      ctx.lineWidth = 5;
      const ax = pad + 18, ay = pad + 18, aw = W - ax * 2, ah = H - ay * 2;
      const rTop = Math.min(aw / 2, isWide ? 240 : 420);
      ctx.beginPath();
      ctx.moveTo(ax, ay + ah);
      ctx.lineTo(ax, ay + rTop);
      ctx.quadraticCurveTo(ax, ay, W / 2, ay);
      ctx.quadraticCurveTo(ax + aw, ay, ax + aw, ay + rTop);
      ctx.lineTo(ax + aw, ay + ah);
      ctx.closePath();
      ctx.stroke();
    } else if (frameStyle === "glass") {
      const gx = pad + 24, gy = Math.round(H * 0.14), gw = W - gx * 2, gh = Math.round(H * 0.72);
      ctx.fillStyle = (th.id === "mushaf_parch" || th.id === "ivory_marble") && !customBgImg
        ? "rgba(255,255,255,0.68)"
        : "rgba(6, 22, 16, 0.52)";
      ctx.strokeStyle = accColor;
      ctx.globalAlpha = 0.9;
      ctx.lineWidth = 3;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(gx, gy, gw, gh, 36);
      else ctx.rect(gx, gy, gw, gh);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    // 3) حلية علوية ناعمة (بسم الله / نجمة إسلامية)
    ctx.save();
    ctx.textAlign = "center";
    ctx.direction = "rtl";
    ctx.fillStyle = accColor;
    ctx.font = "700 " + (isStory ? 44 : 34) + "px 'Amiri', serif";
    ctx.fillText("✦  بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ  ✦", W / 2, isStory ? 220 : 145);
    ctx.restore();

    // 4) النص الرئيسي بقياس تلقائي ذكي يمنع أي خروج عن الإطار
    const fontFamily = fontChoice === "modern"
      ? "'IBM Plex Sans Arabic', sans-serif"
      : "'Amiri', serif";
    const maxTextW = W - pad * 2 - (isWide ? 240 : 140);
    const maxTextH = H * (isStory ? 0.52 : 0.50);
    let fSize = Math.round((isStory ? 74 : (isWide ? 56 : 58)) * fontScale);
    let lines = [];
    let lineH = 0;

    while (fSize >= 28) {
      ctx.font = "700 " + fSize + "px " + fontFamily;
      lines = wrapLines(ctx, cardText || "اكتب آية أو حديثاً أو دعاءً هنا...", maxTextW);
      lineH = Math.round(fSize * (fontChoice === "amiri" ? 1.78 : 1.62));
      if (lines.length * lineH <= maxTextH) break;
      fSize -= 3;
    }

    const totalTextH = lines.length * lineH;
    let startY = (H - totalTextH) / 2 + lineH * 0.45;
    if (isStory) startY -= 30;

    ctx.save();
    ctx.textAlign = "center";
    ctx.direction = "rtl";
    ctx.fillStyle = txtColor;
    ctx.font = "700 " + fSize + "px " + fontFamily;
    if (customBgImg) {
      ctx.shadowColor = "rgba(0,0,0,0.65)";
      ctx.shadowBlur = 16;
    }
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], W / 2, startY + i * lineH);
    }
    ctx.restore();

    // 5) خط فاصل ذهبي + المصدر
    const afterTextY = startY + lines.length * lineH + (isStory ? 34 : 22);
    ctx.save();
    ctx.strokeStyle = accColor;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 140, afterTextY);
    ctx.lineTo(W / 2 + 140, afterTextY);
    ctx.stroke();
    ctx.restore();

    if (cardSource.trim()) {
      ctx.save();
      ctx.textAlign = "center";
      ctx.direction = "rtl";
      ctx.fillStyle = subColor;
      ctx.font = "700 " + (isStory ? 38 : 30) + "px 'IBM Plex Sans Arabic', sans-serif";
      ctx.fillText("— " + cardSource.trim() + " —", W / 2, afterTextY + (isStory ? 68 : 52));
      ctx.restore();
    }

    // 6) التوقيع / اسم المنصة بالأسفل
    if (cardBrand.trim()) {
      ctx.save();
      ctx.textAlign = "center";
      ctx.direction = "rtl";
      ctx.fillStyle = accColor;
      ctx.globalAlpha = 0.85;
      ctx.font = "600 " + (isStory ? 30 : 24) + "px 'IBM Plex Sans Arabic', sans-serif";
      ctx.fillText(cardBrand.trim(), W / 2, H - pad - (isStory ? 56 : 36));
      ctx.restore();
    }
  }

  async function exportCardPng(shareMode = false) {
    const cv = document.getElementById("dcPreviewCanvas");
    if (!cv) return;
    drawCardToCanvas(cv);
    const blob = await new Promise((res) => cv.toBlob(res, "image/png"));
    if (!blob) return toast("تعذر توليد الصورة — جرّب مرة أخرى.");
    const fname = "tilawat_card_" + Date.now().toString(36) + ".png";

    if (shareMode) {
      try {
        const f = new File([blob], fname, { type: "image/png" });
        if (navigator.canShare && navigator.canShare({ files: [f] })) {
          await navigator.share({ files: [f], title: "بطاقة دعوية • منصة تلاوات" });
          return;
        }
      } catch {}
    }

    // الحفظ المباشر في المعرض داخل الـ APK
    if (typeof window.tilawatSaveBlobNative === "function") {
      const r = await window.tilawatSaveBlobNative(blob, fname, "image/png");
      if (r && r.ok) {
        toast("✅ تم حفظ البطاقة في المعرض (" + (r.folder || "Pictures/Tilawat") + ") بنجاح ✓");
        return;
      }
    }

    // تنزيل مباشر للويب والكمبيوتر
    const a = document.createElement("a");
    const u = URL.createObjectURL(blob);
    a.href = u;
    a.download = fname;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { a.remove(); URL.revokeObjectURL(u); }, 4000);
    toast("✅ تم تحميل البطاقة الدعوية الفاخرة (PNG) ✓");
  }

  function render() {
    const root = document.getElementById("dawahCardsRoot");
    if (!root) return;

    const presets = PRESET_TEXTS[activePresetCat] || PRESET_TEXTS.ayahs;

    root.innerHTML = [
      '<div class="dc-hero">',
      '  <div>',
      '    <h2>صانع البطاقات الدعوية السريع 🎨</h2>',
      '    <p>صمّم بطاقة إسلامية فاخرة لآية أو حديث أو دعاء جاهزة لحالات واتساب وإنستجرام في 3 ثوانٍ — يعمل <strong>أوفلاين 100%</strong>.</p>',
      '  </div>',
      '  <button type="button" class="dc-btn gold" id="dcRandomDesignBtn">🎲 تصميم عشوائي</button>',
      '</div>',

      '<div class="dc-layout">',
      '  <!-- المعاينة الحية وأزرار التحميل -->',
      '  <div class="dc-card dc-preview-box">',
      '    <div class="dc-canvas-stage"><canvas id="dcPreviewCanvas"></canvas></div>',
      '    <div style="display:flex;gap:7px;width:100%;">',
      '      <button type="button" class="dc-btn emerald" id="dcDownloadBtn" style="flex:1;padding:12px;font-size:0.9rem;">⬇️ حفظ البطاقة (PNG)</button>',
      '      <button type="button" class="dc-btn gold" id="dcShareBtn" style="padding:12px 14px;">📤 مشاركة</button>',
      '    </div>',
      '  </div>',

      '  <!-- أدوات التحرير والتصميم -->',
      '  <div style="display:flex;flex-direction:column;gap:12px;">',
      '    <!-- 1) مكتبة النصوص الجاهزة -->',
      '    <div class="dc-card">',
      '      <strong style="color:var(--gold);font-size:0.92rem;">✨ اختر نصاً جاهزاً بضغطة زر (أو اكتب نصك بالأسفل):</strong>',
      '      <div style="display:flex;gap:6px;flex-wrap:wrap;">',
      '        <button type="button" class="dc-btn ' + (activePresetCat === "ayahs" ? "active" : "") + '" data-dc-pcat="ayahs">📖 آيات (10)</button>',
      '        <button type="button" class="dc-btn ' + (activePresetCat === "hadiths" ? "active" : "") + '" data-dc-pcat="hadiths">📚 أحاديث (8)</button>',
      '        <button type="button" class="dc-btn ' + (activePresetCat === "duas" ? "active" : "") + '" data-dc-pcat="duas">🤲 أدعية (8)</button>',
      '        <button type="button" class="dc-btn ' + (activePresetCat === "wisdom" ? "active" : "") + '" data-dc-pcat="wisdom">💎 رقائق (6)</button>',
      '      </div>',
      '      <div class="dc-presets-list">' +
              presets.map((p, idx) =>
                '<button type="button" class="dc-preset-item" data-dc-pick="' + idx + '">' +
                  '<strong>' + esc(p.text.slice(0, 95)) + (p.text.length > 95 ? "..." : "") + '</strong>' +
                  '<small>' + esc(p.src) + '</small>' +
                '</button>'
              ).join("") +
      '      </div>',
      '    </div>',

      '    <!-- 2) تحرير النص والمصدر والتوقيع -->',
      '    <div class="dc-card">',
      '      <strong style="color:var(--gold);font-size:0.92rem;">✍️ النص والمصدر والتوقيع:</strong>',
      '      <textarea id="dcTextInp" class="dc-textarea" rows="3" placeholder="اكتب الآية أو الحديث أو الدعاء...">' + esc(cardText) + '</textarea>',
      '      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">',
      '        <input type="text" id="dcSrcInp" class="dc-inp" value="' + esc(cardSource) + '" placeholder="المصدر (مثال: سورة الشرح)" />',
      '        <input type="text" id="dcBrandInp" class="dc-inp" value="' + esc(cardBrand) + '" placeholder="توقيعك أو اسم صفحتك (اختياري)" />',
      '      </div>',
      '    </div>',

      '    <!-- 3) الثيمات والأبعاد والإطار والخلفية -->',
      '    <div class="dc-card">',
      '      <strong style="color:var(--gold);font-size:0.92rem;">🎨 الثيم والخلفية والإطار:</strong>',
      '      <div class="dc-themes-grid">' +
              CARD_THEMES.map((th) =>
                '<button type="button" class="dc-theme-chip ' + (th.id === themeId && !customBgImg ? "active" : "") + '" data-dc-theme="' + th.id + '" style="background:linear-gradient(135deg,' + th.bg1 + ',' + th.bg2 + ');color:' + th.accent + ';">' + esc(th.name) + '</button>'
              ).join("") +
      '      </div>',
      '      <div style="display:flex;gap:7px;flex-wrap:wrap;align-items:center;">',
      '        <input type="file" id="dcBgFileInp" accept="image/*" class="hidden" />',
      '        <button type="button" class="dc-btn" id="dcPickBgBtn" style="flex:1;">🖼️ أو ارفع صورة خلفية من جهازك</button>',
      (customBgImg ? '<button type="button" class="dc-btn danger" id="dcClearBgBtn">✕ إزالة الصورة</button>' : ''),
      '      </div>',
      (customBgImg
        ? '<label style="display:flex;align-items:center;gap:8px;font-size:0.78rem;color:var(--muted);"><span>تغميق الصورة لوضوح النص:</span><input type="range" id="dcDimSlider" min="0.15" max="0.85" step="0.05" value="' + bgDimmer + '" style="flex:1;accent-color:var(--gold);" /></label>'
        : ''),
      '      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px;">',
      '        <select id="dcRatioSel" class="dc-sel">',
      '          <option value="story"' + (ratio === "story" ? " selected" : "") + '>📱 حالة واتساب / ريلز (9:16)</option>',
      '          <option value="square"' + (ratio === "square" ? " selected" : "") + '>🟦 مربع إنستجرام / فيس (1:1)</option>',
      '          <option value="wide"' + (ratio === "wide" ? " selected" : "") + '>🖥️ عريض تويتر / غلاف (16:9)</option>',
      '        </select>',
      '        <select id="dcFrameSel" class="dc-sel">',
      '          <option value="double_royal"' + (frameStyle === "double_royal" ? " selected" : "") + '>✨ إطار مزدوج ملكي</option>',
      '          <option value="arch"' + (frameStyle === "arch" ? " selected" : "") + '>🕌 إطار قوس محراب</option>',
      '          <option value="glass"' + (frameStyle === "glass" ? " selected" : "") + '>💎 بطاقة زجاجية</option>',
      '          <option value="clean"' + (frameStyle === "clean" ? " selected" : "") + '>🤍 نظيف بدون إطار</option>',
      '        </select>',
      '        <select id="dcFontSel" class="dc-sel">',
      '          <option value="amiri"' + (fontChoice === "amiri" ? " selected" : "") + '>📜 خط أميري قرآني</option>',
      '          <option value="modern"' + (fontChoice === "modern" ? " selected" : "") + '>✍️ خط عربي حديث</option>',
      '        </select>',
      '      </div>',
      '      <label style="display:flex;align-items:center;gap:8px;font-size:0.78rem;color:var(--muted);"><span>حجم الخط:</span><input type="range" id="dcFontScaleSlider" min="0.7" max="1.35" step="0.05" value="' + fontScale + '" style="flex:1;accent-color:var(--gold);" /><span>' + Math.round(fontScale * 100) + '%</span></label>',
      '    </div>',
      '  </div>',
      '</div>'
    ].join("\n");

    const cv = document.getElementById("dcPreviewCanvas");
    drawCardToCanvas(cv);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => drawCardToCanvas(document.getElementById("dcPreviewCanvas"))).catch(() => {});
    }

    root.querySelectorAll("[data-dc-pcat]").forEach((b) => {
      b.onclick = () => { activePresetCat = b.dataset.dcPcat; render(); };
    });
    root.querySelectorAll("[data-dc-pick]").forEach((b) => {
      b.onclick = () => {
        const p = presets[Number(b.dataset.dcPick)];
        if (!p) return;
        cardText = p.text;
        cardSource = p.src;
        const ti = document.getElementById("dcTextInp");
        const si = document.getElementById("dcSrcInp");
        if (ti) ti.value = cardText;
        if (si) si.value = cardSource;
        drawCardToCanvas(document.getElementById("dcPreviewCanvas"));
      };
    });

    document.getElementById("dcTextInp")?.addEventListener("input", (e) => { cardText = e.target.value; drawCardToCanvas(cv); });
    document.getElementById("dcSrcInp")?.addEventListener("input", (e) => { cardSource = e.target.value; drawCardToCanvas(cv); });
    document.getElementById("dcBrandInp")?.addEventListener("input", (e) => { cardBrand = e.target.value; drawCardToCanvas(cv); });

    root.querySelectorAll("[data-dc-theme]").forEach((b) => {
      b.onclick = () => {
        themeId = b.dataset.dcTheme;
        customBgImg = null;
        render();
      };
    });

    document.getElementById("dcPickBgBtn")?.addEventListener("click", () => document.getElementById("dcBgFileInp")?.click());
    document.getElementById("dcBgFileInp")?.addEventListener("change", (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const rd = new FileReader();
      rd.onload = () => {
        const im = new Image();
        im.onload = () => { customBgImg = im; render(); toast("🖼️ تم تطبيق صورة الخلفية ✓"); };
        im.src = rd.result;
      };
      rd.readAsDataURL(f);
    });
    document.getElementById("dcClearBgBtn")?.addEventListener("click", () => { customBgImg = null; render(); });
    document.getElementById("dcDimSlider")?.addEventListener("input", (e) => { bgDimmer = Number(e.target.value); drawCardToCanvas(cv); });

    document.getElementById("dcRatioSel")?.addEventListener("change", (e) => { ratio = e.target.value; drawCardToCanvas(cv); });
    document.getElementById("dcFrameSel")?.addEventListener("change", (e) => { frameStyle = e.target.value; drawCardToCanvas(cv); });
    document.getElementById("dcFontSel")?.addEventListener("change", (e) => { fontChoice = e.target.value; drawCardToCanvas(cv); });
    document.getElementById("dcFontScaleSlider")?.addEventListener("input", (e) => { fontScale = Number(e.target.value); drawCardToCanvas(cv); });

    document.getElementById("dcRandomDesignBtn")?.addEventListener("click", () => {
      const pick = (a) => a[Math.floor(Math.random() * a.length)];
      customBgImg = null;
      themeId = pick(CARD_THEMES).id;
      frameStyle = pick(["double_royal", "arch", "glass", "clean"]);
      fontChoice = pick(["amiri", "modern"]);
      render();
    });

    document.getElementById("dcDownloadBtn")?.addEventListener("click", () => exportCardPng(false));
    document.getElementById("dcShareBtn")?.addEventListener("click", () => exportCardPng(true));
  }

  function mount() {
    injectStyles();
    const hub = document.getElementById("homeQuickHub");
    if (hub && !hub.querySelector('[data-qh-cards="1"]')) {
      hub.insertAdjacentHTML("beforeend",
        '<button type="button" class="qh-tile" data-qh-cards="1">' +
          '<span class="qh-ico">🎨</span>' +
          '<strong>بطاقات دعوية</strong><small>صورة لواتساب في 3 ثوانٍ</small>' +
        '</button>'
      );
      hub.querySelector('[data-qh-cards="1"]').onclick = () => {
        document.querySelector('.nav-btn[data-tab="cards"]')?.click();
      };
    }
    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(mount, 170));
  } else {
    setTimeout(mount, 170);
  }
})();
