const fs = require("fs");

function patchFile(filePath, mutator) {
  let content = fs.readFileSync(filePath, "utf8");
  const updated = mutator(content);
  fs.writeFileSync(filePath, updated, "utf8");
  console.log("✅ تم تحديث:", filePath);
}

// ============================================================================
// 1. ترقية js/core/prayer-adhan-pro.js بشاشة الأذان السينمائية (100% SVG + Canvas)
// ============================================================================
patchFile("js/core/prayer-adhan-pro.js", (code) => {
  if (code.includes("TILAWAT_CINEMATIC_ADHAN_STAGE")) {
    console.log("ℹ️ شاشة الأذان السينمائية مضافة مسبقاً في prayer-adhan-pro.js");
    return code;
  }

  // أ) تمرير prayerKey و prayerLabel في جدولة الأندرويد
  const reAlarmPush = /alarms\.push\(\{\s*id:\s*baseId,\s*triggerAtMs:\s*targetMs,\s*type:\s*"adhan",[\s\S]*?repeatDaily:\s*false\s*\}\);/;
  if (!reAlarmPush.test(code)) throw new Error("لم يتم العثور على alarms.push للأذان في prayer-adhan-pro.js");
  code = code.replace(reAlarmPush, `alarms.push({
              id: baseId,
              triggerAtMs: targetMs,
              type: "adhan",
              prayerKey: pm.key,
              prayerLabel: pm.label,
              title: \`حان الآن موعد أذان \${pm.label}\`,
              body: \`\${coords.label} • الله أكبر، حيّ على الصلاة\`,
              soundKey: settings.muezzinId,
              repeatDaily: false
            });`);

  // ب) ربط زر "تجربة الأذان" في البطاقة الرئيسية لفتح الشاشة السينمائية فوراً
  const reQuickTest = /document\.getElementById\("tpQuickTestAdhanBtn"\)\?\.addEventListener\("click",\s*\(\)\s*=>\s*\{[\s\S]*?\}\);/;
  if (!reQuickTest.test(code)) throw new Error("لم يتم العثور على tpQuickTestAdhanBtn في prayer-adhan-pro.js");
  code = code.replace(reQuickTest, `document.getElementById("tpQuickTestAdhanBtn")?.addEventListener("click", () => {
      const next = getNextPrayer();
      const pKey = next && next.hasAdhan ? next.key : "Isha";
      const pLabel = next && next.hasAdhan ? next.label : "العشاء";
      openCinematicAdhanStage({
        prayerKey: pKey,
        prayerLabel: pLabel,
        muezzinId: settings.muezzinId,
        isPreview: true,
        playWebAudio: true
      });
    });`);

  // ج) فتح الشاشة السينمائية تلقائياً عند دخول وقت الصلاة في الويب/التطبيق
  const reTriggerWeb = /if \(!webTriggeredSet\.has\(key\)\)\s*\{\s*webTriggeredSet\.add\(key\);[\s\S]*?setTimeout\(recalculateAndRender,\s*2000\);\s*\}/;
  if (!reTriggerWeb.test(code)) throw new Error("لم يتم العثور على كتلة تشغيل الأذان عند الصفر في prayer-adhan-pro.js");
  code = code.replace(reTriggerWeb, `if (!webTriggeredSet.has(key)) {
          webTriggeredSet.add(key);
          openCinematicAdhanStage({
            prayerKey: next.key,
            prayerLabel: next.label,
            muezzinId: settings.muezzinId,
            isPreview: false,
            playWebAudio: !getNativePlugin()
          });
          setTimeout(recalculateAndRender, 2000);
        }`);

  // د) حقن محرك شاشة الأذان السينمائية الكامل + مستمعات الأندرويد (Lock Screen Bridge)
  const cinematicBlock = `
  // ================= 10. TILAWAT_CINEMATIC_ADHAN_STAGE (شاشة الأذان السينمائية 100% SVG + Canvas) =================
  const ADHAN_THEMES = {
    Fajr: {
      label: "الفجر",
      eyebrow: "الصلاة خير من النوم",
      skyTop: "#071026",
      skyMid: "#1b2b52",
      skyHorizon: "#b96b59",
      accent: "#f7d58b",
      mosqueFill: "#07131d",
      mosqueStroke: "#f7d58b",
      stars: 85,
      clouds: 4,
      celestial: "dawn",
      lanterns: true,
      motesColor: "rgba(255, 224, 155, 0.8)"
    },
    Dhuhr: {
      label: "الظهر",
      eyebrow: "حيّ على الصلاة • حيّ على الفلاح",
      skyTop: "#0a3642",
      skyMid: "#13656e",
      skyHorizon: "#e4bc78",
      accent: "#ffe8a3",
      mosqueFill: "#082422",
      mosqueStroke: "#f5d78c",
      stars: 0,
      clouds: 6,
      celestial: "sunHigh",
      lanterns: false,
      motesColor: "rgba(255, 245, 205, 0.85)"
    },
    Asr: {
      label: "العصر",
      eyebrow: "حافظوا على الصلوات والصلاة الوسطى",
      skyTop: "#1f2438",
      skyMid: "#6b4739",
      skyHorizon: "#e7a252",
      accent: "#ffd584",
      mosqueFill: "#14181e",
      mosqueStroke: "#f3c572",
      stars: 14,
      clouds: 5,
      celestial: "sunLow",
      lanterns: false,
      motesColor: "rgba(255, 210, 130, 0.85)"
    },
    Maghrib: {
      label: "المغرب",
      eyebrow: "غروب شمس النهار • أذان المغرب",
      skyTop: "#140e29",
      skyMid: "#5b2442",
      skyHorizon: "#e56a43",
      accent: "#ffb977",
      mosqueFill: "#0e0c18",
      mosqueStroke: "#f6b274",
      stars: 45,
      clouds: 5,
      celestial: "sunset",
      lanterns: true,
      motesColor: "rgba(255, 195, 135, 0.85)"
    },
    Isha: {
      label: "العشاء",
      eyebrow: "سكينة الليل • حان وقت صلاة العشاء",
      skyTop: "#030c0b",
      skyMid: "#09251e",
      skyHorizon: "#134739",
      accent: "#e7c980",
      mosqueFill: "#04120e",
      mosqueStroke: "#e7c980",
      stars: 110,
      clouds: 3,
      celestial: "moon",
      lanterns: true,
      motesColor: "rgba(242, 216, 145, 0.85)"
    }
  };

  const ADHAN_PHRASES = [
    "اللهُ أَكْبَرُ ، اللهُ أَكْبَرُ",
    "أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللهُ",
    "أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللهِ",
    "حَيَّ عَلَى الصَّلَاةِ",
    "حَيَّ عَلَى الْفَلَاحِ",
    "اللهُ أَكْبَرُ ، اللهُ أَكْبَرُ • لَا إِلَهَ إِلَّا اللهُ"
  ];

  let adhanStageRaf = null;
  let adhanStageClockTimer = null;
  let adhanStagePhraseTimer = null;
  let adhanStageActiveKey = "Isha";

  function injectCinematicAdhanStyles() {
    if (document.getElementById("tilawatCinematicAdhanStyles")) return;
    const st = document.createElement("style");
    st.id = "tilawatCinematicAdhanStyles";
    st.textContent = \`
      .tca-backdrop {
        position: fixed;
        inset: 0;
        z-index: 99999;
        direction: rtl;
        color: #fff9ec;
        overflow: hidden;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        background: #04100b;
        animation: tcaFadeIn 0.45s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .tca-backdrop.hidden { display: none !important; }
      @keyframes tcaFadeIn {
        from { opacity: 0; transform: scale(1.03); }
        to { opacity: 1; transform: scale(1); }
      }
      .tca-sky-bg {
        position: absolute;
        inset: 0;
        z-index: 0;
        transition: background 0.8s ease;
      }
      .tca-canvas {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        z-index: 1;
        pointer-events: none;
      }
      .tca-mosque-layer {
        position: absolute;
        inset: 0;
        z-index: 2;
        pointer-events: none;
      }
      .tca-mosque-layer svg {
        width: 100%;
        height: 100%;
        display: block;
      }
      .tca-lantern-sway {
        transform-origin: top center;
        animation: tcaSway 4.2s ease-in-out infinite alternate;
      }
      .tca-lantern-sway.l2 { animation-duration: 5.1s; animation-delay: 0.6s; }
      @keyframes tcaSway {
        0% { transform: rotate(-3.2deg); }
        100% { transform: rotate(3.2deg); }
      }
      .tca-sunrays {
        transform-origin: 50% 42%;
        animation: tcaSpinRays 38s linear infinite;
      }
      @keyframes tcaSpinRays {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
      }
      .tca-content {
        position: relative;
        z-index: 4;
        height: 100%;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        align-items: center;
        padding: max(22px, env(safe-area-inset-top)) 18px max(24px, env(safe-area-inset-bottom));
        text-align: center;
        overflow-y: auto;
      }
      .tca-top-strip {
        width: 100%;
        max-width: 560px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
      }
      .tca-pill {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 7px 14px;
        border-radius: 999px;
        background: rgba(5, 16, 13, 0.56);
        border: 1px solid rgba(231, 201, 128, 0.42);
        backdrop-filter: blur(12px);
        font-size: 12px;
        font-weight: 700;
        color: #f7e6b7;
      }
      .tca-close-icon {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        border: 1px solid rgba(255, 255, 255, 0.24);
        background: rgba(5, 16, 13, 0.56);
        color: #fff;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        backdrop-filter: blur(10px);
      }
      .tca-center {
        width: 100%;
        max-width: 560px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 12px;
        margin: auto 0;
        padding: 12px 0;
      }
      .tca-emblem-wrap {
        position: relative;
        width: 118px;
        height: 118px;
        display: grid;
        place-items: center;
      }
      .tca-ring {
        position: absolute;
        inset: 0;
        border-radius: 50%;
        border: 1.5px solid rgba(231, 201, 128, 0.48);
        animation: tcaPulseRing 2.6s ease-out infinite;
      }
      .tca-ring.r2 { animation-delay: 1.3s; }
      @keyframes tcaPulseRing {
        0% { transform: scale(0.86); opacity: 0.9; }
        100% { transform: scale(1.52); opacity: 0; }
      }
      .tca-emblem-core {
        width: 88px;
        height: 88px;
        border-radius: 50%;
        background: radial-gradient(circle at 30% 25%, rgba(242, 214, 140, 0.34), rgba(5, 20, 15, 0.88));
        border: 2px solid rgba(231, 201, 128, 0.78);
        box-shadow: 0 0 40px rgba(231, 201, 128, 0.35);
        display: grid;
        place-items: center;
      }
      .tca-clock {
        font-size: clamp(38px, 8vw, 56px);
        font-weight: 900;
        letter-spacing: 1px;
        line-height: 1;
        font-variant-numeric: tabular-nums;
        text-shadow: 0 6px 26px rgba(0, 0, 0, 0.55);
      }
      .tca-eyebrow {
        font-size: 13px;
        font-weight: 800;
        color: #f4d88c;
        letter-spacing: 0.4px;
      }
      .tca-title {
        font-family: "Amiri", serif;
        font-size: clamp(30px, 6.2vw, 46px);
        line-height: 1.2;
        margin: 0;
        background: linear-gradient(180deg, #ffffff 0%, #f4d68c 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        filter: drop-shadow(0 6px 18px rgba(0, 0, 0, 0.48));
      }
      .tca-muezzin {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 6px 16px;
        border-radius: 999px;
        background: rgba(6, 22, 17, 0.72);
        border: 1px solid rgba(231, 201, 128, 0.4);
        font-size: 13px;
        font-weight: 700;
        color: #a7f3d0;
      }
      .tca-phrase-box {
        min-height: 36px;
        padding: 8px 18px;
        border-radius: 16px;
        background: rgba(4, 15, 11, 0.54);
        border: 1px solid rgba(255, 255, 255, 0.14);
        backdrop-filter: blur(10px);
        font-family: "Amiri", serif;
        font-size: clamp(19px, 4vw, 24px);
        color: #fff6d9;
        transition: opacity 0.35s ease;
      }
      .tca-dua-card {
        width: 100%;
        max-width: 520px;
        padding: 13px 16px;
        border-radius: 18px;
        background: rgba(4, 16, 12, 0.72);
        border: 1px solid rgba(231, 201, 128, 0.3);
        backdrop-filter: blur(14px);
        text-align: right;
      }
      .tca-dua-head {
        font-size: 11.5px;
        font-weight: 800;
        color: #e7c980;
        margin-bottom: 5px;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .tca-dua-text {
        font-family: "Amiri", serif;
        font-size: 15.5px;
        line-height: 1.75;
        color: #eef5f1;
        margin: 0;
      }
      .tca-bottom {
        width: 100%;
        max-width: 520px;
        display: flex;
        flex-direction: column;
        gap: 12px;
        align-items: center;
      }
      .tca-scene-switcher {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      .tca-scene-btn {
        padding: 6px 12px;
        border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.2);
        background: rgba(5, 16, 13, 0.56);
        color: #dcebe4;
        font-family: inherit;
        font-size: 11.5px;
        font-weight: 700;
        cursor: pointer;
        backdrop-filter: blur(8px);
      }
      .tca-scene-btn.active {
        background: linear-gradient(135deg, #f0d48d, #c5953c);
        color: #081510;
        border-color: transparent;
        font-weight: 900;
      }
      .tca-actions-row {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
      }
      .tca-stop-btn {
        flex: 1;
        max-width: 310px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
        padding: 15px 24px;
        border-radius: 999px;
        border: none;
        cursor: pointer;
        background: linear-gradient(135deg, #f3d790 0%, #c6963c 100%);
        color: #071510;
        font-family: inherit;
        font-size: 15px;
        font-weight: 900;
        box-shadow: 0 14px 36px rgba(0, 0, 0, 0.48), 0 0 0 4px rgba(231, 201, 128, 0.22);
      }
      .tca-mute-btn {
        padding: 14px 18px;
        border-radius: 999px;
        border: 1px solid rgba(231, 201, 128, 0.44);
        background: rgba(5, 18, 14, 0.72);
        color: #f6e1aa;
        font-family: inherit;
        font-size: 13px;
        font-weight: 800;
        cursor: pointer;
        backdrop-filter: blur(10px);
      }
      .tca-eq {
        display: inline-flex;
        align-items: flex-end;
        gap: 3px;
        height: 15px;
      }
      .tca-eq i {
        width: 3px;
        border-radius: 3px;
        background: #6ee7b7;
        animation: tcaEq 0.75s ease-in-out infinite alternate;
      }
      .tca-eq i:nth-child(2) { animation-delay: 0.2s; }
      .tca-eq i:nth-child(3) { animation-delay: 0.4s; }
      @keyframes tcaEq {
        0% { height: 4px; }
        100% { height: 15px; }
      }
    \`;
    document.head.appendChild(st);
  }

  function buildCinematicMosqueSvg(theme) {
    const isSun = theme.celestial === "sunHigh" || theme.celestial === "sunLow" || theme.celestial === "sunset";
    const sunY = theme.celestial === "sunHigh" ? 185 : (theme.celestial === "sunLow" ? 310 : 410);
    const sunR = theme.celestial === "sunset" ? 95 : 70;
    const celestialSvg = isSun
      ? \`<g>
          <g class="tca-sunrays" opacity="0.22" stroke="\${theme.accent}" stroke-width="2.5">
            <line x1="450" y1="\${sunY - 190}" x2="450" y2="\${sunY + 190}"/>
            <line x1="260" y1="\${sunY}" x2="640" y2="\${sunY}"/>
            <line x1="315" y1="\${sunY - 135}" x2="585" y2="\${sunY + 135}"/>
            <line x1="585" y1="\${sunY - 135}" x2="315" y2="\${sunY + 135}"/>
          </g>
          <circle cx="450" cy="\${sunY}" r="\${sunR * 1.9}" fill="url(#tcaOrbGlow)"/>
          <circle cx="450" cy="\${sunY}" r="\${sunR}" fill="\${theme.accent}" opacity="0.45"/>
        </g>\`
      : \`<g>
          <circle cx="195" cy="145" r="120" fill="url(#tcaOrbGlow)"/>
          <path d="M182 96 A44 44 0 1 0 226 154 A34 34 0 1 1 182 96 Z" fill="\${theme.accent}" opacity="0.88"/>
        </g>\`;

    const lanternsSvg = theme.lanterns
      ? \`<g stroke="\${theme.accent}" stroke-width="1.3" opacity="0.82">
          <g class="tca-lantern-sway" style="transform-origin: 120px 0px;">
            <line x1="120" y1="0" x2="120" y2="92"/>
            <path d="M108 92 h24 l7 18 -7 24 h-24 l-7-24 7-18 Z" fill="\${theme.accent}" fill-opacity="0.24"/>
            <circle cx="120" cy="112" r="5" fill="#fff4c4" stroke="none"/>
          </g>
          <g class="tca-lantern-sway l2" style="transform-origin: 780px 0px;">
            <line x1="780" y1="0" x2="780" y2="74"/>
            <path d="M770 74 h20 l6 15 -6 20 h-20 l-6-20 6-15 Z" fill="\${theme.accent}" fill-opacity="0.22"/>
            <circle cx="780" cy="91" r="4.5" fill="#fff4c4" stroke="none"/>
          </g>
        </g>\`
      : "";

    return \`<svg viewBox="0 0 900 760" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <radialGradient id="tcaOrbGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="\${theme.accent}" stop-opacity="0.58"/>
          <stop offset="55%" stop-color="\${theme.accent}" stop-opacity="0.14"/>
          <stop offset="100%" stop-color="\${theme.accent}" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="tcaDomeFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="\${theme.mosqueStroke}" stop-opacity="0.24"/>
          <stop offset="35%" stop-color="\${theme.mosqueFill}" stop-opacity="0.88"/>
          <stop offset="100%" stop-color="\${theme.mosqueFill}" stop-opacity="0.98"/>
        </linearGradient>
      </defs>
      \${celestialSvg}
      \${lanternsSvg}
      <g fill="none" stroke="\${theme.mosqueStroke}" stroke-opacity="0.14" stroke-width="1.3">
        <path d="M60 760 L60 320 C60 155, 260 55, 450 18 C640 55, 840 155, 840 320 L840 760"/>
      </g>
      <g fill="url(#tcaDomeFill)" stroke="\${theme.mosqueStroke}" stroke-opacity="0.34" stroke-width="1.4">
        <rect x="64" y="340" width="26" height="420"/><path d="M56 340 L77 272 L98 340 Z"/><line x1="77" y1="246" x2="77" y2="272"/><circle cx="77" cy="242" r="4" fill="\${theme.accent}"/>
        <rect x="810" y="340" width="26" height="420"/><path d="M802 340 L823 272 L844 340 Z"/><line x1="823" y1="246" x2="823" y2="272"/><circle cx="823" cy="242" r="4" fill="\${theme.accent}"/>
        <rect x="206" y="420" width="18" height="340" opacity="0.85"/><path d="M201 420 L215 378 L229 420 Z" opacity="0.85"/>
        <rect x="676" y="420" width="18" height="340" opacity="0.85"/><path d="M671 420 L685 378 L699 420 Z" opacity="0.85"/>
        <path d="M115 620 C115 520, 185 480, 238 455 C290 480, 360 520, 360 620 Z" opacity="0.9"/>
        <path d="M540 620 C540 520, 610 480, 662 455 C715 480, 785 520, 785 620 Z" opacity="0.9"/>
        <path d="M250 620 C250 455, 370 392, 450 330 C530 392, 650 455, 650 620 Z"/>
        <line x1="450" y1="294" x2="450" y2="332"/>
        <path d="M445 278 A10 10 0 1 0 458 290 A8 8 0 1 1 445 278 Z" fill="\${theme.accent}" stroke="none"/>
        <rect x="0" y="616" width="900" height="144" fill="\${theme.mosqueFill}" stroke="none"/>
        <g fill="\${theme.accent}" opacity="0.34" stroke="none">
          <path d="M350 676 v-28 a14 14 0 0 1 28 0 v28 Z"/>
          <path d="M404 676 v-32 a16 16 0 0 1 32 0 v32 Z"/>
          <path d="M464 676 v-32 a16 16 0 0 1 32 0 v32 Z"/>
          <path d="M522 676 v-28 a14 14 0 0 1 28 0 v28 Z"/>
        </g>
      </g>
    </svg>\`;
  }

  function startCinematicCanvas(canvas, theme) {
    if (adhanStageRaf) cancelAnimationFrame(adhanStageRaf);
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const W = () => window.innerWidth;
    const H = () => window.innerHeight;

    const stars = Array.from({ length: theme.stars }, () => ({
      x: Math.random() * W(),
      y: Math.random() * H() * 0.62,
      r: Math.random() * 1.6 + 0.4,
      phase: Math.random() * Math.PI * 2,
      speed: 0.015 + Math.random() * 0.03
    }));

    const clouds = Array.from({ length: theme.clouds }, (_, i) => ({
      x: (i / Math.max(1, theme.clouds)) * W(),
      y: H() * (0.14 + Math.random() * 0.34),
      rx: 110 + Math.random() * 130,
      ry: 24 + Math.random() * 24,
      vx: 0.14 + Math.random() * 0.22,
      alpha: 0.045 + Math.random() * 0.055
    }));

    const motes = Array.from({ length: 34 }, () => ({
      x: Math.random() * W(),
      y: H() * (0.45 + Math.random() * 0.55),
      r: Math.random() * 2.1 + 0.7,
      vy: -(0.18 + Math.random() * 0.42),
      vx: (Math.random() - 0.5) * 0.25,
      alpha: Math.random() * 0.65 + 0.2
    }));

    let tick = 0;
    const draw = () => {
      tick++;
      const w = W(), h = H();
      ctx.clearRect(0, 0, w, h);

      for (const s of stars) {
        const a = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(tick * s.speed + s.phase));
        ctx.fillStyle = \`rgba(255, 245, 214, \${a.toFixed(2)})\`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const c of clouds) {
        c.x += c.vx;
        if (c.x - c.rx > w) c.x = -c.rx;
        const grad = ctx.createRadialGradient(c.x, c.y, 4, c.x, c.y, c.rx);
        grad.addColorStop(0, \`rgba(255, 240, 210, \${c.alpha})\`);
        grad.addColorStop(1, "rgba(255, 240, 210, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(c.x, c.y, c.rx, c.ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const m of motes) {
        m.y += m.vy;
        m.x += m.vx + Math.sin(tick * 0.02 + m.y * 0.01) * 0.18;
        if (m.y < h * 0.15) { m.y = h + 10; m.x = Math.random() * w; }
        ctx.fillStyle = theme.motesColor;
        ctx.globalAlpha = m.alpha * (0.6 + 0.4 * Math.sin(tick * 0.04 + m.x));
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      adhanStageRaf = requestAnimationFrame(draw);
    };
    draw();
  }

  function closeCinematicAdhanStage(stopSound = true) {
    if (adhanStageRaf) { cancelAnimationFrame(adhanStageRaf); adhanStageRaf = null; }
    if (adhanStageClockTimer) { clearInterval(adhanStageClockTimer); adhanStageClockTimer = null; }
    if (adhanStagePhraseTimer) { clearInterval(adhanStagePhraseTimer); adhanStagePhraseTimer = null; }
    if (stopSound) stopPreviewAdhan();
    const el = document.getElementById("tilawatCinematicAdhanOverlay");
    if (el) el.classList.add("hidden");
  }

  function applyAdhanStageTheme(prayerKey, customLabel) {
    const theme = ADHAN_THEMES[prayerKey] || ADHAN_THEMES.Isha;
    adhanStageActiveKey = ADHAN_THEMES[prayerKey] ? prayerKey : "Isha";
    const overlay = document.getElementById("tilawatCinematicAdhanOverlay");
    if (!overlay) return;
    const sky = overlay.querySelector(".tca-sky-bg");
    if (sky) sky.style.background = \`linear-gradient(180deg, \${theme.skyTop} 0%, \${theme.skyMid} 54%, \${theme.skyHorizon} 100%)\`;
    const mLayer = overlay.querySelector(".tca-mosque-layer");
    if (mLayer) mLayer.innerHTML = buildCinematicMosqueSvg(theme);
    const ey = overlay.querySelector("#tcaEyebrow");
    if (ey) ey.textContent = theme.eyebrow;
    const ttl = overlay.querySelector("#tcaTitle");
    if (ttl) ttl.textContent = \`حان الآن موعد أذان \${customLabel || theme.label}\`;
    overlay.querySelectorAll("[data-tca-scene]").forEach((b) => {
      b.classList.toggle("active", b.dataset.tcaScene === adhanStageActiveKey);
    });
    startCinematicCanvas(overlay.querySelector("#tcaCanvas"), theme);
  }

  function openCinematicAdhanStage(opts = {}) {
    injectCinematicAdhanStyles();
    const prayerKey = opts.prayerKey || "Isha";
    const theme = ADHAN_THEMES[prayerKey] || ADHAN_THEMES.Isha;
    const prayerLabel = opts.prayerLabel || theme.label;
    const m = MUEZZINS.find((x) => x.id === (opts.muezzinId || settings.muezzinId)) || MUEZZINS[0];

    const mainAudio = document.getElementById("audioElement");
    if (mainAudio && !mainAudio.paused) mainAudio.pause();

    let overlay = document.getElementById("tilawatCinematicAdhanOverlay");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "tilawatCinematicAdhanOverlay";
      overlay.className = "tca-backdrop hidden";
      overlay.innerHTML = \`
        <div class="tca-sky-bg"></div>
        <canvas class="tca-canvas" id="tcaCanvas"></canvas>
        <div class="tca-mosque-layer"></div>
        <div class="tca-content">
          <div class="tca-top-strip">
            <span class="tca-pill" id="tcaLocHijri"></span>
            <button type="button" class="tca-close-icon" id="tcaCloseTopBtn" aria-label="إغلاق">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>

          <div class="tca-center">
            <div class="tca-emblem-wrap">
              <span class="tca-ring"></span>
              <span class="tca-ring r2"></span>
              <div class="tca-emblem-core">
                <svg width="46" height="46" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                  <path d="M18 46 C18 30, 26 22, 32 16 C38 22, 46 30, 46 46 Z" fill="#f3d58a" fill-opacity="0.28" stroke="#f7e2a8" stroke-width="2.2"/>
                  <line x1="32" y1="8" x2="32" y2="16" stroke="#f7e2a8" stroke-width="2.2"/>
                  <circle cx="32" cy="7" r="2.6" fill="#fff4c4"/>
                  <rect x="14" y="46" width="36" height="5" rx="2.5" fill="#f3d58a"/>
                </svg>
              </div>
            </div>
            <div class="tca-clock" id="tcaClock">--:--</div>
            <div class="tca-eyebrow" id="tcaEyebrow"></div>
            <h2 class="tca-title" id="tcaTitle"></h2>
            <div class="tca-muezzin" id="tcaMuezzinPill">
              <span class="tca-eq"><i></i><i></i><i></i></span>
              <span id="tcaMuezzinName"></span>
            </div>
            <div class="tca-phrase-box" id="tcaPhraseBox">اللهُ أَكْبَرُ ، اللهُ أَكْبَرُ</div>
            <div class="tca-dua-card">
              <div class="tca-dua-head"><span>دعاء ما بعد الأذان</span><span>سنة نبوية</span></div>
              <p class="tca-dua-text">اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلَاةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ.</p>
            </div>
          </div>

          <div class="tca-bottom">
            <div class="tca-scene-switcher" id="tcaSceneSwitcher">
              <button type="button" class="tca-scene-btn" data-tca-scene="Fajr">الفجر</button>
              <button type="button" class="tca-scene-btn" data-tca-scene="Dhuhr">الظهر</button>
              <button type="button" class="tca-scene-btn" data-tca-scene="Asr">العصر</button>
              <button type="button" class="tca-scene-btn" data-tca-scene="Maghrib">المغرب</button>
              <button type="button" class="tca-scene-btn" data-tca-scene="Isha">العشاء</button>
            </div>
            <div class="tca-actions-row">
              <button type="button" class="tca-stop-btn" id="tcaStopBtn">
                \${TP_SVG.stop}<span>إيقاف الأذان والإغلاق</span>
              </button>
              <button type="button" class="tca-mute-btn" id="tcaSilentCloseBtn">إخفاء مع الصوت</button>
            </div>
          </div>
        </div>
      \`;
      document.body.appendChild(overlay);

      overlay.querySelector("#tcaCloseTopBtn")?.addEventListener("click", () => closeCinematicAdhanStage(true));
      overlay.querySelector("#tcaStopBtn")?.addEventListener("click", () => closeCinematicAdhanStage(true));
      overlay.querySelector("#tcaSilentCloseBtn")?.addEventListener("click", () => closeCinematicAdhanStage(false));
      overlay.querySelectorAll("[data-tca-scene]").forEach((btn) => {
        btn.addEventListener("click", () => applyAdhanStageTheme(btn.dataset.tcaScene));
      });
    }

    const now = new Date();
    const locEl = overlay.querySelector("#tcaLocHijri");
    if (locEl) locEl.textContent = \`\${coords.label} • \${getOfflineHijriDate(now)}\`;
    const mEl = overlay.querySelector("#tcaMuezzinName");
    if (mEl) mEl.textContent = \`بصوت: \${m.name}\`;

    const updateStageClock = () => {
      const d = new Date();
      const clk = overlay.querySelector("#tcaClock");
      if (clk) clk.textContent = formatTime12Ar(d.getHours(), d.getMinutes());
    };
    updateStageClock();
    if (adhanStageClockTimer) clearInterval(adhanStageClockTimer);
    adhanStageClockTimer = setInterval(updateStageClock, 1000);

    let phraseIdx = 0;
    const pBox = overlay.querySelector("#tcaPhraseBox");
    if (pBox) pBox.textContent = ADHAN_PHRASES[0];
    if (adhanStagePhraseTimer) clearInterval(adhanStagePhraseTimer);
    adhanStagePhraseTimer = setInterval(() => {
      phraseIdx = (phraseIdx + 1) % ADHAN_PHRASES.length;
      if (pBox) pBox.textContent = ADHAN_PHRASES[phraseIdx];
    }, 6500);

    overlay.classList.remove("hidden");
    applyAdhanStageTheme(prayerKey, prayerLabel);

    if (opts.playWebAudio !== false) {
      playMuezzinAudio(m.id, false);
    }
  }

  async function checkNativePendingAdhan() {
    if (window.__TILAWAT_PENDING_ADHAN__) {
      const d = window.__TILAWAT_PENDING_ADHAN__;
      window.__TILAWAT_PENDING_ADHAN__ = null;
      openCinematicAdhanStage({ prayerKey: d.prayerKey, prayerLabel: d.prayerLabel, muezzinId: d.soundKey, playWebAudio: false });
      return;
    }
    const plugin = getNativePlugin();
    if (!plugin || typeof plugin.getPendingAdhan !== "function") return;
    try {
      const res = await plugin.getPendingAdhan();
      if (res && res.active) {
        openCinematicAdhanStage({
          prayerKey: res.prayerKey || "Isha",
          prayerLabel: res.prayerLabel || "",
          muezzinId: res.soundKey || settings.muezzinId,
          playWebAudio: false
        });
      }
    } catch {}
  }

  window.addEventListener("tilawat-native-adhan", (ev) => {
    const d = ev?.detail || {};
    openCinematicAdhanStage({
      prayerKey: d.prayerKey || "Isha",
      prayerLabel: d.prayerLabel || "",
      muezzinId: d.soundKey || settings.muezzinId,
      playWebAudio: false
    });
  });

  window.openTilawatAdhanStage = openCinematicAdhanStage;
  window.closeTilawatAdhanStage = closeCinematicAdhanStage;
`;

  const anchorInit = "  function initPrayerAdhanPro() {";
  if (!code.includes(anchorInit)) throw new Error("لم يتم العثور على initPrayerAdhanPro في prayer-adhan-pro.js");
  code = code.replace(anchorInit, cinematicBlock + "\n" + anchorInit);

  const anchorAfterRender = "    recalculateAndRender();\n    setInterval(updateLiveCountdown, 1000);";
  if (!code.includes(anchorAfterRender)) throw new Error("لم يتم العثور على recalculateAndRender في initPrayerAdhanPro");
  code = code.replace(
    anchorAfterRender,
    "    recalculateAndRender();\n    setInterval(updateLiveCountdown, 1000);\n    setTimeout(checkNativePendingAdhan, 550);"
  );

  return code;
});

// ============================================================================
// 2. ترقية .github/workflows/build-offline-apk.yml للفتح فوق شاشة القفل (Full-Screen Adhan)
// ============================================================================
patchFile(".github/workflows/build-offline-apk.yml", (yml) => {
  const startMarker = "          # 1) MainActivity (Fullscreen + تسجيل إضافة الأذان)";
  const endMarker = "          # تطبيق أيقونة التطبيق من مجلد assets/icon-512.png";
  const sIdx = yml.indexOf(startMarker);
  const eIdx = yml.indexOf(endMarker);
  if (sIdx === -1 || eIdx === -1) throw new Error("لم يتم العثور على بلوك ملفات الأندرويد داخل build-offline-apk.yml");

  const upgradedAndroidBlock = `          # 1) MainActivity (Fullscreen + فتح فوق شاشة القفل عند الأذان + جسر WebView)
          cat << 'EOF' > "$JAVA_DIR/MainActivity.java"
          package app.tilawat.quran;
          import android.content.Intent;
          import android.os.Build;
          import android.os.Bundle;
          import android.os.Handler;
          import android.os.Looper;
          import android.view.WindowManager;
          import androidx.core.view.WindowCompat;
          import androidx.core.view.WindowInsetsCompat;
          import androidx.core.view.WindowInsetsControllerCompat;
          import com.getcapacitor.BridgeActivity;
          import org.json.JSONObject;

          public class MainActivity extends BridgeActivity {
              @Override
              protected void onCreate(Bundle savedInstanceState) {
                  registerPlugin(TilawatAdhanPlugin.class);
                  super.onCreate(savedInstanceState);
                  applyLockScreenFlagsIfNeeded(getIntent());
                  getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                  WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
                  WindowInsetsControllerCompat c = new WindowInsetsControllerCompat(getWindow(), getWindow().getDecorView());
                  c.hide(WindowInsetsCompat.Type.statusBars());
                  c.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                  dispatchAdhanIntentToWeb(getIntent());
              }

              @Override
              protected void onNewIntent(Intent intent) {
                  super.onNewIntent(intent);
                  setIntent(intent);
                  applyLockScreenFlagsIfNeeded(intent);
                  dispatchAdhanIntentToWeb(intent);
              }

              @SuppressWarnings("deprecation")
              private void applyLockScreenFlagsIfNeeded(Intent intent) {
                  if (intent == null || !intent.getBooleanExtra("open_adhan_stage", false)) return;
                  if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
                      setShowWhenLocked(true);
                      setTurnScreenOn(true);
                  } else {
                      getWindow().addFlags(
                          WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED |
                          WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON |
                          WindowManager.LayoutParams.FLAG_DISMISS_KEYGUARD
                      );
                  }
              }

              private void dispatchAdhanIntentToWeb(Intent intent) {
                  if (intent == null || !intent.getBooleanExtra("open_adhan_stage", false)) return;
                  final String pKey = intent.getStringExtra("prayerKey") != null ? intent.getStringExtra("prayerKey") : "Isha";
                  final String pLabel = intent.getStringExtra("prayerLabel") != null ? intent.getStringExtra("prayerLabel") : "";
                  final String sk = intent.getStringExtra("soundKey") != null ? intent.getStringExtra("soundKey") : "adhan_makkah";
                  TilawatAdhanPlugin.savePendingAdhan(this, pKey, pLabel, sk);
                  try {
                      JSONObject obj = new JSONObject();
                      obj.put("prayerKey", pKey);
                      obj.put("prayerLabel", pLabel);
                      obj.put("soundKey", sk);
                      final String js = "window.__TILAWAT_PENDING_ADHAN__=" + obj.toString() + ";window.dispatchEvent(new CustomEvent('tilawat-native-adhan',{detail:" + obj.toString() + "}));";
                      Handler h = new Handler(Looper.getMainLooper());
                      Runnable runJs = () -> {
                          if (getBridge() != null && getBridge().getWebView() != null) {
                              getBridge().getWebView().evaluateJavascript(js, null);
                          }
                      };
                      h.postDelayed(runJs, 450);
                      h.postDelayed(runJs, 1600);
                  } catch (Exception ignored) {}
              }
          }
          EOF

          # 2) TilawatAdhanPlugin (جدولة الأذان + استرجاع حالة الأذان النشط فوق شاشة القفل)
          cat << 'EOF' > "$JAVA_DIR/TilawatAdhanPlugin.java"
          package app.tilawat.quran;
          import android.Manifest;
          import android.app.AlarmManager;
          import android.app.PendingIntent;
          import android.content.Context;
          import android.content.Intent;
          import android.content.SharedPreferences;
          import android.content.pm.PackageManager;
          import android.os.Build;
          import androidx.core.app.ActivityCompat;
          import androidx.core.content.ContextCompat;
          import com.getcapacitor.*;
          import com.getcapacitor.annotation.CapacitorPlugin;
          import org.json.*;
          import java.util.*;

          @CapacitorPlugin(name = "TilawatAdhan")
          public class TilawatAdhanPlugin extends Plugin {
              public static final String PREFS_NAME = "TilawatAlarmsPrefs";

              public static void savePendingAdhan(Context ctx, String prayerKey, String prayerLabel, String soundKey) {
                  SharedPreferences sp = ctx.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
                  sp.edit()
                      .putBoolean("pending_adhan_active", true)
                      .putLong("pending_adhan_ts", System.currentTimeMillis())
                      .putString("pending_adhan_key", prayerKey != null ? prayerKey : "Isha")
                      .putString("pending_adhan_label", prayerLabel != null ? prayerLabel : "")
                      .putString("pending_adhan_sound", soundKey != null ? soundKey : "adhan_makkah")
                      .apply();
              }

              public static void clearPendingAdhan(Context ctx) {
                  SharedPreferences sp = ctx.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
                  sp.edit().putBoolean("pending_adhan_active", false).apply();
              }

              @PluginMethod
              public void getPendingAdhan(PluginCall call) {
                  SharedPreferences sp = getContext().getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
                  boolean active = sp.getBoolean("pending_adhan_active", false);
                  long ts = sp.getLong("pending_adhan_ts", 0);
                  JSObject r = new JSObject();
                  if (active && (System.currentTimeMillis() - ts) < 240000L) {
                      r.put("active", true);
                      r.put("prayerKey", sp.getString("pending_adhan_key", "Isha"));
                      r.put("prayerLabel", sp.getString("pending_adhan_label", ""));
                      r.put("soundKey", sp.getString("pending_adhan_sound", "adhan_makkah"));
                      clearPendingAdhan(getContext());
                  } else {
                      r.put("active", false);
                  }
                  call.resolve(r);
              }

              @PluginMethod
              public void requestPermissions(PluginCall call) {
                  List<String> p = new ArrayList<>();
                  if (Build.VERSION.SDK_INT >= 33 && ContextCompat.checkSelfPermission(getContext(), Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) p.add(Manifest.permission.POST_NOTIFICATIONS);
                  if (ContextCompat.checkSelfPermission(getContext(), Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED) p.add(Manifest.permission.ACCESS_FINE_LOCATION);
                  if (!p.isEmpty() && getActivity() != null) ActivityCompat.requestPermissions(getActivity(), p.toArray(new String[0]), 4021);
                  JSObject r = new JSObject(); r.put("requested", true); call.resolve(r);
              }

              @PluginMethod
              public void scheduleAlarms(PluginCall call) {
                  String ns = call.getString("namespace", "prayers");
                  JSArray arr = call.getArray("alarms");
                  if (arr == null) { call.reject("Missing alarms"); return; }
                  try {
                      Context ctx = getContext();
                      SharedPreferences sp = ctx.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
                      cancelAlarmsFromJson(ctx, sp.getString("ns_" + ns, "[]"));
                      String js = arr.toString();
                      sp.edit().putString("ns_" + ns, js).apply();
                      int cnt = scheduleAlarmsFromJson(ctx, js);
                      JSObject r = new JSObject(); r.put("scheduled", cnt); call.resolve(r);
                  } catch (Exception e) { call.reject(e.getMessage()); }
              }

              @PluginMethod
              public void stopAdhan(PluginCall call) {
                  clearPendingAdhan(getContext());
                  Intent i = new Intent(getContext(), AdhanForegroundService.class);
                  i.setAction(AdhanForegroundService.ACTION_STOP);
                  getContext().startService(i);
                  call.resolve();
              }

              public static void cancelAlarmsFromJson(Context ctx, String js) {
                  try {
                      AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
                      if (am == null) return;
                      JSONArray a = new JSONArray(js);
                      for (int i = 0; i < a.length(); i++) {
                          int id = a.getJSONObject(i).optInt("id", 0);
                          PendingIntent pi = PendingIntent.getBroadcast(ctx, id, new Intent(ctx, AdhanAlarmReceiver.class), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
                          am.cancel(pi);
                      }
                  } catch (Exception ignored) {}
              }

              public static int scheduleAlarmsFromJson(Context ctx, String js) {
                  int n = 0;
                  try {
                      AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
                      if (am == null) return 0;
                      long now = System.currentTimeMillis();
                      JSONArray a = new JSONArray(js);
                      for (int i = 0; i < a.length(); i++) {
                          JSONObject o = a.getJSONObject(i);
                          int id = o.optInt("id", 1000 + i);
                          long ms = o.optLong("triggerAtMs", 0);
                          boolean rep = o.optBoolean("repeatDaily", false);
                          while (rep && ms > 0 && ms <= now + 3000) ms += 86400000L;
                          if (ms <= now + 2000) continue;
                          scheduleSingleAlarm(
                              ctx, am, id, ms,
                              o.optString("type", "reminder"),
                              o.optString("title", "منصة تلاوات"),
                              o.optString("body", ""),
                              o.optString("soundKey", "adhan_makkah"),
                              o.optString("prayerKey", "Isha"),
                              o.optString("prayerLabel", ""),
                              rep
                          );
                          n++;
                      }
                  } catch (Exception ignored) {}
                  return n;
              }

              public static void scheduleSingleAlarm(Context ctx, AlarmManager am, int id, long ms, String type, String title, String body, String soundKey, String prayerKey, String prayerLabel, boolean rep) {
                  Intent it = new Intent(ctx, AdhanAlarmReceiver.class);
                  it.putExtra("id", id); it.putExtra("type", type); it.putExtra("title", title);
                  it.putExtra("body", body); it.putExtra("soundKey", soundKey);
                  it.putExtra("prayerKey", prayerKey); it.putExtra("prayerLabel", prayerLabel);
                  it.putExtra("repeatDaily", rep);
                  PendingIntent pi = PendingIntent.getBroadcast(ctx, id, it, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
                  try {
                      if ("adhan".equals(type) && Build.VERSION.SDK_INT >= 21) {
                          PendingIntent showPi = PendingIntent.getActivity(ctx, id, new Intent(ctx, MainActivity.class), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
                          am.setAlarmClock(new AlarmManager.AlarmClockInfo(ms, showPi), pi);
                      } else if (Build.VERSION.SDK_INT >= 23) {
                          am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, ms, pi);
                      } else { am.setExact(AlarmManager.RTC_WAKEUP, ms, pi); }
                  } catch (SecurityException se) {
                      if (Build.VERSION.SDK_INT >= 23) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, ms, pi);
                      else am.set(AlarmManager.RTC_WAKEUP, ms, pi);
                  }
              }
          }
          EOF

          # 3) AdhanAlarmReceiver (مستقبل موعد الأذان والتذكيرات)
          cat << 'EOF' > "$JAVA_DIR/AdhanAlarmReceiver.java"
          package app.tilawat.quran;
          import android.app.*;
          import android.content.*;
          import android.os.Build;
          import androidx.core.app.NotificationCompat;
          import androidx.core.content.ContextCompat;

          public class AdhanAlarmReceiver extends BroadcastReceiver {
              @Override
              public void onReceive(Context ctx, Intent it) {
                  int id = it.getIntExtra("id", 1001);
                  String type = it.getStringExtra("type"); if (type == null) type = "reminder";
                  String title = it.getStringExtra("title"); if (title == null) title = "منصة تلاوات";
                  String body = it.getStringExtra("body"); if (body == null) body = "";
                  String sk = it.getStringExtra("soundKey"); if (sk == null) sk = "adhan_makkah";
                  String pKey = it.getStringExtra("prayerKey"); if (pKey == null) pKey = "Isha";
                  String pLabel = it.getStringExtra("prayerLabel"); if (pLabel == null) pLabel = "";
                  boolean rep = it.getBooleanExtra("repeatDaily", false);

                  if ("adhan".equals(type)) {
                      Intent svc = new Intent(ctx, AdhanForegroundService.class);
                      svc.setAction(AdhanForegroundService.ACTION_PLAY);
                      svc.putExtra("title", title); svc.putExtra("body", body); svc.putExtra("soundKey", sk);
                      svc.putExtra("prayerKey", pKey); svc.putExtra("prayerLabel", pLabel);
                      ContextCompat.startForegroundService(ctx, svc);
                  } else {
                      NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
                      if (nm != null) {
                          if (Build.VERSION.SDK_INT >= 26) {
                              NotificationChannel ch = new NotificationChannel("tilawat_rem_ch", "تذكيرات الصلاة والأذكار", NotificationManager.IMPORTANCE_HIGH);
                              ch.enableVibration(true); nm.createNotificationChannel(ch);
                          }
                          Intent open = new Intent(ctx, MainActivity.class);
                          open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
                          PendingIntent pi = PendingIntent.getActivity(ctx, id, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
                          Notification n = new NotificationCompat.Builder(ctx, "tilawat_rem_ch")
                              .setSmallIcon(ctx.getApplicationInfo().icon).setContentTitle(title).setContentText(body)
                              .setStyle(new NotificationCompat.BigTextStyle().bigText(body))
                              .setPriority(NotificationCompat.PRIORITY_HIGH).setAutoCancel(true).setContentIntent(pi).build();
                          nm.notify(id, n);
                      }
                  }
                  if (rep) {
                      AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
                      if (am != null) TilawatAdhanPlugin.scheduleSingleAlarm(ctx, am, id, System.currentTimeMillis() + 86400000L, type, title, body, sk, pKey, pLabel, true);
                  }
              }
          }
          EOF

          # 4) AdhanForegroundService (تشغيل الأذان + فتح الشاشة السينمائية فوق القفل عبر FullScreenIntent)
          cat << 'EOF' > "$JAVA_DIR/AdhanForegroundService.java"
          package app.tilawat.quran;
          import android.app.*;
          import android.content.*;
          import android.content.pm.ServiceInfo;
          import android.media.*;
          import android.net.Uri;
          import android.os.*;
          import androidx.core.app.NotificationCompat;

          public class AdhanForegroundService extends Service {
              public static final String ACTION_PLAY = "app.tilawat.quran.PLAY_ADHAN";
              public static final String ACTION_STOP = "app.tilawat.quran.STOP_ADHAN";
              private MediaPlayer mp;
              private PowerManager.WakeLock wl;

              @Override
              public int onStartCommand(Intent it, int flags, int startId) {
                  if (it != null && ACTION_STOP.equals(it.getAction())) { stopAll(); return START_NOT_STICKY; }
                  String title = (it != null && it.getStringExtra("title") != null) ? it.getStringExtra("title") : "حان الآن موعد الأذان";
                  String body = (it != null && it.getStringExtra("body") != null) ? it.getStringExtra("body") : "الله أكبر، حيّ على الصلاة";
                  String sk = (it != null && it.getStringExtra("soundKey") != null) ? it.getStringExtra("soundKey") : "adhan_makkah";
                  String pKey = (it != null && it.getStringExtra("prayerKey") != null) ? it.getStringExtra("prayerKey") : "Isha";
                  String pLabel = (it != null && it.getStringExtra("prayerLabel") != null) ? it.getStringExtra("prayerLabel") : "";

                  TilawatAdhanPlugin.savePendingAdhan(this, pKey, pLabel, sk);

                  if (Build.VERSION.SDK_INT >= 26) {
                      NotificationChannel ch = new NotificationChannel("tilawat_adhan_ch", "أذان الصلاة المباشر", NotificationManager.IMPORTANCE_HIGH);
                      ch.setSound(null, null); ch.enableVibration(true);
                      ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
                      NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
                      if (nm != null) nm.createNotificationChannel(ch);
                  }

                  Intent open = new Intent(this, MainActivity.class);
                  open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
                  open.putExtra("open_adhan_stage", true);
                  open.putExtra("prayerKey", pKey);
                  open.putExtra("prayerLabel", pLabel);
                  open.putExtra("soundKey", sk);

                  PendingIntent fullScreenPi = PendingIntent.getActivity(this, 10, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
                  Intent stop = new Intent(this, AdhanForegroundService.class); stop.setAction(ACTION_STOP);
                  PendingIntent stopPi = PendingIntent.getService(this, 11, stop, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

                  Notification n = new NotificationCompat.Builder(this, "tilawat_adhan_ch")
                      .setSmallIcon(getApplicationInfo().icon)
                      .setContentTitle(title)
                      .setContentText(body)
                      .setPriority(NotificationCompat.PRIORITY_MAX)
                      .setCategory(NotificationCompat.CATEGORY_ALARM)
                      .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                      .setOngoing(true)
                      .setContentIntent(fullScreenPi)
                      .setFullScreenIntent(fullScreenPi, true)
                      .addAction(0, "⏹ إيقاف الأذان", stopPi)
                      .build();

                  if (Build.VERSION.SDK_INT >= 34) startForeground(7771, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
                  else startForeground(7771, n);

                  try { startActivity(open); } catch (Exception ignored) {}

                  playRaw(sk);
                  return START_NOT_STICKY;
              }

              @SuppressWarnings("deprecation")
              private void playRaw(String sk) {
                  releaseMp();
                  try {
                      PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
                      if (pm != null && wl == null) {
                          wl = pm.newWakeLock(PowerManager.SCREEN_BRIGHT_WAKE_LOCK | PowerManager.ACQUIRE_CAUSES_WAKEUP, "Tilawat::AdhanScreen");
                          wl.acquire(180000L);
                      }
                      int resId = getResources().getIdentifier(sk, "raw", getPackageName());
                      if (resId == 0) resId = getResources().getIdentifier("adhan_makkah", "raw", getPackageName());
                      if (resId == 0) { stopAll(); return; }
                      mp = new MediaPlayer();
                      mp.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build());
                      mp.setDataSource(this, Uri.parse("android.resource://" + getPackageName() + "/" + resId));
                      mp.setOnCompletionListener(p -> stopAll());
                      mp.setOnErrorListener((p, w, e) -> { stopAll(); return true; });
                      mp.prepare(); mp.start();
                  } catch (Exception e) { stopAll(); }
              }

              private void releaseMp() { if (mp != null) { try { if (mp.isPlaying()) mp.stop(); mp.release(); } catch (Exception ignored) {} mp = null; } }
              private void stopAll() {
                  TilawatAdhanPlugin.clearPendingAdhan(this);
                  releaseMp();
                  if (wl != null && wl.isHeld()) { try { wl.release(); } catch (Exception ignored) {} wl = null; }
                  stopForeground(true); stopSelf();
              }
              @Override public void onDestroy() { releaseMp(); super.onDestroy(); }
              @Override public IBinder onBind(Intent i) { return null; }
          }
          EOF

          # 5) AdhanBootReceiver (إعادة جدولة الأذان تلقائياً بعد إعادة تشغيل الموبايل)
          cat << 'EOF' > "$JAVA_DIR/AdhanBootReceiver.java"
          package app.tilawat.quran;
          import android.content.*;
          public class AdhanBootReceiver extends BroadcastReceiver {
              @Override
              public void onReceive(Context ctx, Intent it) {
                  SharedPreferences sp = ctx.getSharedPreferences(TilawatAdhanPlugin.PREFS_NAME, Context.MODE_PRIVATE);
                  TilawatAdhanPlugin.scheduleAlarmsFromJson(ctx, sp.getString("ns_prayers", "[]"));
                  TilawatAdhanPlugin.scheduleAlarmsFromJson(ctx, sp.getString("ns_reminders", "[]"));
              }
          }
          EOF

          # 6) حقن الصلاحيات (مع USE_FULL_SCREEN_INTENT و showWhenLocked) داخل AndroidManifest.xml
          node -e '
            const fs = require("fs");
            const p = "android/app/src/main/AndroidManifest.xml";
            let xml = fs.readFileSync(p, "utf8");
            const comps = \`
              <receiver android:name=".AdhanAlarmReceiver" android:exported="false" />
              <receiver android:name=".AdhanBootReceiver" android:exported="true">
                <intent-filter>
                  <action android:name="android.intent.action.BOOT_COMPLETED" />
                  <action android:name="android.intent.action.LOCKED_BOOT_COMPLETED" />
                  <action android:name="android.intent.action.TIME_SET" />
                  <action android:name="android.intent.action.TIMEZONE_CHANGED" />
                </intent-filter>
              </receiver>
              <service android:name=".AdhanForegroundService" android:exported="false" android:foregroundServiceType="mediaPlayback" />
            \`;
            const perms = \`
              <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
              <uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" />
              <uses-permission android:name="android.permission.USE_EXACT_ALARM" />
              <uses-permission android:name="android.permission.USE_FULL_SCREEN_INTENT" />
              <uses-permission android:name="android.permission.WAKE_LOCK" />
              <uses-permission android:name="android.permission.DISABLE_KEYGUARD" />
              <uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />
              <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
              <uses-permission android:name="android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK" />
              <uses-permission android:name="android.permission.VIBRATE" />
              <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
              <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
            \`;
            xml = xml.replace(/(<activity[^>]*android:name="[^"]*MainActivity"[^>]*)(>)/, \`$1 android:showWhenLocked="true" android:turnScreenOn="true"$2\`);
            xml = xml.replace("</application>", comps + "\\n    </application>").replace("</manifest>", perms + "\\n</manifest>");
            fs.writeFileSync(p, xml);
          '

`;

  return yml.slice(0, sIdx) + upgradedAndroidBlock + yml.slice(eIdx);
});

// ============================================================================
// 3. رفع إصدار الكاش إلى v45 في sw.js و ota/version.json
// ============================================================================
patchFile("sw.js", (code) => code.replace(/tilawat-app-shell-v\d+/, "tilawat-app-shell-v45"));
patchFile("ota/version.json", (code) => {
  const vj = JSON.parse(code);
  vj.version = "v45";
  vj.notes = "شاشة الأذان السينمائية الحية (5 أجواء SVG + Canvas أوفلاين) والفتح التلقائي فوق شاشة القفل للـ APK";
  return JSON.stringify(vj, null, 2) + "\n";
});

console.log("🎉 تم تنفيذ ترقية شاشة الأذان السينمائية و APK بنجاح 100%!");