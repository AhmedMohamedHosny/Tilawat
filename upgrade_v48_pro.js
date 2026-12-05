const fs = require("fs");

function patchFile(filePath, mutator) {
  let content = fs.readFileSync(filePath, "utf8");
  const updated = mutator(content);
  fs.writeFileSync(filePath, updated, "utf8");
  console.log("✅ تم تحديث:", filePath);
}

// ============================================================================
// 1. تحديث js/core/prayer-adhan-pro.js (تزامن كلمات الأذان بالثانية + فيديو خلفية حقيقي + رفع فيديو مسجد Cloudinary)
// ============================================================================
patchFile("js/core/prayer-adhan-pro.js", (code) => {
  // أ) إضافة تحكم فيديو خلفية الأذان في مودال الإعدادات
  if (!code.includes("tpAdhanVideoBox")) {
    const videoCardHtml = `          <div id="tpAdhanVideoBox" style="display:flex; flex-direction:column; gap:8px; padding:12px; border-radius:14px; background:rgba(255,255,255,0.04); border:1px solid rgba(224,190,116,0.28);">
            <label style="display:flex; align-items:center; justify-content:space-between; cursor:pointer;">
              <strong style="font-size:12.5px; color:#f4d88c;">🎬 خلفية الفيديو الحية أثناء الأذان</strong>
              <input type="checkbox" id="tpAdhanVideoEnableChk" style="width:18px; height:18px; accent-color:#e0be74;" />
            </label>
            <div style="font-size:11px; color:rgba(247,243,232,0.72); line-height:1.5;">
              يعرض فيديو حقيقي متناغم مع كل صلاة (من مكتبة المنصة) مع بديل SVG تلقائي بدون إنترنت، ويمكنك رفع فيديو مسجد خاص بك:
            </div>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <input type="url" id="tpCustomAdhanVideoInp" class="input-select" placeholder="رابط فيديو مسجد MP4 مباشر (اختياري)..." style="flex:1; min-width:170px; direction:ltr; font-size:11.5px;" />
              <button type="button" class="tp-mini-btn" id="tpUploadAdhanVideoBtn">☁️ رفع فيديو مسجد</button>
              <button type="button" class="tp-mini-btn" id="tpClearAdhanVideoBtn" title="استخدام فيديوهات المنصة التلقائية">↺ افتراضي</button>
              <input type="file" id="tpAdhanVideoFileInp" accept="video/*" style="display:none;" />
            </div>
            <div id="tpAdhanVideoProg" style="display:none; font-size:11.5px; color:#6ee7b7; font-weight:700;">جاري رفع فيديو المسجد 0%...</div>
          </div>

`;
    const targetAnchor = code.includes('<div id="tpAndroidPermsBox"')
      ? '<div id="tpAndroidPermsBox"'
      : '<button type="button" class="tp-action-chip gold" id="tpSaveScheduleBtn"';
    if (!code.includes(targetAnchor)) throw new Error("لم يتم العثور على موضع إدراج بطاقة الفيديو في prayer-adhan-pro.js");
    code = code.replace(targetAnchor, videoCardHtml + "          " + targetAnchor);

    // ربط مستمعات بطاقة الفيديو
    const listenerAnchor = 'document.getElementById("tpSaveScheduleBtn")?.addEventListener("click", async () => {';
    if (!code.includes(listenerAnchor)) throw new Error("لم يتم العثور على tpSaveScheduleBtn listener في prayer-adhan-pro.js");
    const videoListeners = `document.getElementById("tpAdhanVideoEnableChk")?.addEventListener("change", (e) => {
        settings.adhanVideoEnabled = e.target.checked;
        saveSettings();
      });

      document.getElementById("tpCustomAdhanVideoInp")?.addEventListener("change", (e) => {
        settings.customAdhanVideoUrl = e.target.value.trim();
        saveSettings();
        toast("تم حفظ رابط فيديو المسجد لخلفية الأذان ✓");
      });

      document.getElementById("tpClearAdhanVideoBtn")?.addEventListener("click", () => {
        settings.customAdhanVideoUrl = "";
        saveSettings();
        const inp = document.getElementById("tpCustomAdhanVideoInp");
        if (inp) inp.value = "";
        toast("تمت استعادة فيديوهات الأذان التلقائية ✓");
      });

      document.getElementById("tpUploadAdhanVideoBtn")?.addEventListener("click", () => {
        document.getElementById("tpAdhanVideoFileInp")?.click();
      });

      document.getElementById("tpAdhanVideoFileInp")?.addEventListener("change", (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const prog = document.getElementById("tpAdhanVideoProg");
        const btn = document.getElementById("tpUploadAdhanVideoBtn");
        if (prog) { prog.style.display = "block"; prog.textContent = "جاري رفع فيديو المسجد 0%..."; }
        if (btn) btn.disabled = true;
        const fd = new FormData();
        fd.append("file", file);
        fd.append("upload_preset", "tilawat");
        const xhr = new XMLHttpRequest();
        xhr.open("POST", "https://api.cloudinary.com/v1_1/ng39glhi/video/upload");
        xhr.upload.onprogress = (ev) => {
          if (ev.lengthComputable && prog) {
            prog.textContent = \`جاري رفع فيديو المسجد \${Math.round((ev.loaded / ev.total) * 100)}%...\`;
          }
        };
        xhr.onload = () => {
          if (btn) btn.disabled = false;
          if (prog) prog.style.display = "none";
          try {
            const res = JSON.parse(xhr.responseText);
            if (res.secure_url) {
              const optUrl = res.secure_url
                .replace("/video/upload/", "/video/upload/w_720,q_auto:eco,ac_none,f_mp4/")
                .replace(/\\.(mov|webm|mkv|avi)$/i, ".mp4");
              settings.customAdhanVideoUrl = optUrl;
              settings.adhanVideoEnabled = true;
              saveSettings();
              const inp = document.getElementById("tpCustomAdhanVideoInp");
              if (inp) inp.value = optUrl;
              const chk = document.getElementById("tpAdhanVideoEnableChk");
              if (chk) chk.checked = true;
              toast("🎬 تم رفع فيديو المسجد وتفعيله لخلفية الأذان ✓");
            } else {
              toast("تعذر رفع الفيديو — جرّب ملف MP4 أصغر حجماً.");
            }
          } catch {
            toast("تعذر قراءة رد سيرفر الرفع.");
          }
        };
        xhr.onerror = () => {
          if (btn) btn.disabled = false;
          if (prog) prog.style.display = "none";
          toast("فشل الاتصال بسيرفر الرفع.");
        };
        xhr.send(fd);
      });

      `;
    code = code.replace(listenerAnchor, videoListeners + listenerAnchor);

    // مزامنة قيم حقول الفيديو عند فتح المودال
    const syncChkAnchor = 'if (chk) chk.checked = settings.enabled;';
    if (code.includes(syncChkAnchor)) {
      code = code.replace(
        syncChkAnchor,
        syncChkAnchor +
          '\n    const vChk = document.getElementById("tpAdhanVideoEnableChk");\n    if (vChk) vChk.checked = settings.adhanVideoEnabled !== false;\n    const vInp = document.getElementById("tpCustomAdhanVideoInp");\n    if (vInp) vInp.value = settings.customAdhanVideoUrl || "";'
      );
    }
  }

  // ب) استبدال كتلة شاشة الأذان السينمائية بالكامل بالنسخة المتزامنة مع الصوت + طبقة الفيديو الحية
  const stageStart = "  // ================= 10. TILAWAT_CINEMATIC_ADHAN_STAGE";
  const stageEnd = "  function initPrayerAdhanPro() {";
  const sIdx = code.indexOf(stageStart);
  const eIdx = code.indexOf(stageEnd);
  if (sIdx === -1 || eIdx === -1) throw new Error("لم يتم العثور على كتلة TILAWAT_CINEMATIC_ADHAN_STAGE في prayer-adhan-pro.js");

  const upgradedStageBlock = `  // ================= 10. TILAWAT_CINEMATIC_ADHAN_STAGE (فيديو حقيقي + 100% SVG + تزامن دقيق مع صوت المؤذن) =================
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
      motesColor: "rgba(255, 224, 155, 0.8)",
      videoUrl: "https://res.cloudinary.com/ng39glhi/video/upload/w_720,q_auto:eco,ac_none,f_mp4/v1796373848/yfjt2ns2vavnkgcbgexq.mp4"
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
      motesColor: "rgba(255, 245, 205, 0.85)",
      videoUrl: "https://res.cloudinary.com/ng39glhi/video/upload/w_720,q_auto:eco,ac_none,f_mp4/v1796373870/allr5u8dkxvfmcbaja25.mp4"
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
      motesColor: "rgba(255, 210, 130, 0.85)",
      videoUrl: "https://res.cloudinary.com/ng39glhi/video/upload/w_720,q_auto:eco,ac_none,f_mp4/v1796373875/a5kwkcpxcukcb6olvcnc.mp4"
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
      motesColor: "rgba(255, 195, 135, 0.85)",
      videoUrl: "https://res.cloudinary.com/ng39glhi/video/upload/w_720,q_auto:eco,ac_none,f_mp4/v1796373835/xykpkyjv2tkduxp5viby.mp4"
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
      motesColor: "rgba(242, 216, 145, 0.85)",
      videoUrl: "https://res.cloudinary.com/ng39glhi/video/upload/w_720,q_auto:eco,ac_none,f_mp4/v1796373861/y0nhmdlp9wdiumtebzmc.mp4"
    }
  };

  // المدة التقديرية الاحتياطية لكل مؤذن (تُستخدم فقط إذا كان الصوت يعمل من خدمة أندرويد بالخلفية)
  const MUEZZIN_EST_DURATION = {
    adhan_makkah: 195,
    adhan_afasy: 175,
    adhan_tilawat_calm: 185,
    adhan_madinah: 205,
    adhan_egypt: 215,
    adhan_aqsa: 190
  };

  // خريطة التزامن النسبي الحقيقي لجمل الأذان الـ 12 (و الـ 14 للفجر) مع نسبة تقدم الصوت
  function getAdhanTimeline(isFajr) {
    if (isFajr) {
      return [
        { p: 0.00, text: "اللهُ أَكْبَرُ ، اللهُ أَكْبَرُ", part: "التكبير الأول" },
        { p: 0.09, text: "اللهُ أَكْبَرُ ، اللهُ أَكْبَرُ", part: "التكبير الثاني" },
        { p: 0.18, text: "أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللهُ", part: "الشهادة الأولى" },
        { p: 0.27, text: "أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللهُ", part: "الشهادة الأولى" },
        { p: 0.36, text: "أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللهِ", part: "الشهادة الثانية" },
        { p: 0.45, text: "أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللهِ", part: "الشهادة الثانية" },
        { p: 0.54, text: "حَيَّ عَلَى الصَّلَاةِ", part: "النداء للصلاة" },
        { p: 0.61, text: "حَيَّ عَلَى الصَّلَاةِ", part: "النداء للصلاة" },
        { p: 0.68, text: "حَيَّ عَلَى الْفَلَاحِ", part: "النداء للفلاح" },
        { p: 0.75, text: "حَيَّ عَلَى الْفَلَاحِ", part: "النداء للفلاح" },
        { p: 0.81, text: "الصَّلَاةُ خَيْرٌ مِنَ النَّوْمِ", part: "التثويب للفجر" },
        { p: 0.86, text: "الصَّلَاةُ خَيْرٌ مِنَ النَّوْمِ", part: "التثويب للفجر" },
        { p: 0.91, text: "اللهُ أَكْبَرُ ، اللهُ أَكْبَرُ", part: "ختام الأذان" },
        { p: 0.955, text: "لَا إِلَهَ إِلَّا اللهُ", part: "كلمة التوحيد" }
      ];
    }
    return [
      { p: 0.00, text: "اللهُ أَكْبَرُ ، اللهُ أَكْبَرُ", part: "التكبير الأول" },
      { p: 0.10, text: "اللهُ أَكْبَرُ ، اللهُ أَكْبَرُ", part: "التكبير الثاني" },
      { p: 0.20, text: "أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللهُ", part: "الشهادة الأولى" },
      { p: 0.30, text: "أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللهُ", part: "الشهادة الأولى" },
      { p: 0.40, text: "أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللهِ", part: "الشهادة الثانية" },
      { p: 0.50, text: "أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللهِ", part: "الشهادة الثانية" },
      { p: 0.60, text: "حَيَّ عَلَى الصَّلَاةِ", part: "النداء للصلاة" },
      { p: 0.68, text: "حَيَّ عَلَى الصَّلَاةِ", part: "النداء للصلاة" },
      { p: 0.76, text: "حَيَّ عَلَى الْفَلَاحِ", part: "النداء للفلاح" },
      { p: 0.83, text: "حَيَّ عَلَى الْفَلَاحِ", part: "النداء للفلاح" },
      { p: 0.89, text: "اللهُ أَكْبَرُ ، اللهُ أَكْبَرُ", part: "ختام الأذان" },
      { p: 0.945, text: "لَا إِلَهَ إِلَّا اللهُ", part: "كلمة التوحيد" }
    ];
  }

  let adhanStageRaf = null;
  let adhanStageClockTimer = null;
  let adhanStagePhraseTimer = null;
  let adhanStageActiveKey = "Isha";
  let adhanStageStartedAt = 0;
  let adhanStageMuezzinId = "adhan_makkah";
  let adhanStageUseWebAudio = true;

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
      .tca-bg-video {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        z-index: 1;
        opacity: 0;
        filter: saturate(1.12) brightness(0.72);
        transition: opacity 0.9s ease;
        pointer-events: none;
      }
      .tca-bg-video.ready { opacity: 0.56; }
      .tca-video-scrim {
        position: absolute;
        inset: 0;
        z-index: 1;
        background: linear-gradient(180deg, rgba(4, 14, 11, 0.56) 0%, rgba(4, 14, 11, 0.32) 45%, rgba(4, 14, 11, 0.82) 100%);
        pointer-events: none;
      }
      .tca-canvas {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        z-index: 2;
        pointer-events: none;
      }
      .tca-mosque-layer {
        position: absolute;
        inset: 0;
        z-index: 3;
        pointer-events: none;
        opacity: 0.9;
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
        z-index: 5;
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
        background: rgba(5, 16, 13, 0.58);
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
        background: rgba(5, 16, 13, 0.58);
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
        gap: 11px;
        margin: auto 0;
        padding: 10px 0;
      }
      .tca-emblem-wrap {
        position: relative;
        width: 112px;
        height: 112px;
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
        width: 84px;
        height: 84px;
        border-radius: 50%;
        background: radial-gradient(circle at 30% 25%, rgba(242, 214, 140, 0.34), rgba(5, 20, 15, 0.88));
        border: 2px solid rgba(231, 201, 128, 0.78);
        box-shadow: 0 0 40px rgba(231, 201, 128, 0.35);
        display: grid;
        place-items: center;
      }
      .tca-clock {
        font-size: clamp(36px, 8vw, 54px);
        font-weight: 900;
        letter-spacing: 1px;
        line-height: 1;
        font-variant-numeric: tabular-nums;
        text-shadow: 0 6px 26px rgba(0, 0, 0, 0.58);
      }
      .tca-eyebrow {
        font-size: 13px;
        font-weight: 800;
        color: #f4d88c;
      }
      .tca-title {
        font-family: "Amiri", serif;
        font-size: clamp(29px, 6vw, 44px);
        line-height: 1.2;
        margin: 0;
        background: linear-gradient(180deg, #ffffff 0%, #f4d68c 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        filter: drop-shadow(0 6px 18px rgba(0, 0, 0, 0.5));
      }
      .tca-muezzin {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 6px 16px;
        border-radius: 999px;
        background: rgba(6, 22, 17, 0.74);
        border: 1px solid rgba(231, 201, 128, 0.42);
        font-size: 13px;
        font-weight: 700;
        color: #a7f3d0;
      }
      .tca-phrase-wrap {
        width: 100%;
        max-width: 500px;
        padding: 10px 18px 12px;
        border-radius: 18px;
        background: rgba(4, 15, 11, 0.64);
        border: 1px solid rgba(231, 201, 128, 0.34);
        backdrop-filter: blur(12px);
      }
      .tca-phrase-meta {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 11px;
        color: #e7c980;
        font-weight: 700;
        margin-bottom: 4px;
      }
      .tca-phrase-box {
        font-family: "Amiri", serif;
        font-size: clamp(20px, 4.4vw, 26px);
        color: #fff8df;
        line-height: 1.4;
      }
      .tca-phrase-bar {
        margin-top: 8px;
        height: 4px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.14);
        overflow: hidden;
      }
      .tca-phrase-fill {
        height: 100%;
        width: 2%;
        background: linear-gradient(90deg, #e7c980, #6ee7b7);
        transition: width 0.35s linear;
      }
      .tca-dua-card {
        width: 100%;
        max-width: 520px;
        padding: 12px 16px;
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
        margin-bottom: 4px;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .tca-dua-text {
        font-family: "Amiri", serif;
        font-size: 15px;
        line-height: 1.7;
        color: #eef5f1;
        margin: 0;
      }
      .tca-bottom {
        width: 100%;
        max-width: 520px;
        display: flex;
        flex-direction: column;
        gap: 11px;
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
        border: 1px solid rgba(255, 255, 255, 0.22);
        background: rgba(5, 16, 13, 0.6);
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
          <stop offset="35%" stop-color="\${theme.mosqueFill}" stop-opacity="0.86"/>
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
      alpha: 0.04 + Math.random() * 0.045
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

  function syncAdhanPhraseWithAudio() {
    const overlay = document.getElementById("tilawatCinematicAdhanOverlay");
    if (!overlay || overlay.classList.contains("hidden")) return;
    const timeline = getAdhanTimeline(adhanStageActiveKey === "Fajr");

    let ratio = 0;
    if (adhanStageUseWebAudio && isFinite(previewAudio.duration) && previewAudio.duration > 20) {
      ratio = Math.max(0, Math.min(1, previewAudio.currentTime / previewAudio.duration));
    } else if (adhanStageUseWebAudio && !previewAudio.paused && previewAudio.currentTime > 0) {
      const est = MUEZZIN_EST_DURATION[adhanStageMuezzinId] || 190;
      ratio = Math.max(0, Math.min(0.99, previewAudio.currentTime / est));
    } else if (!adhanStageUseWebAudio && adhanStageStartedAt > 0) {
      const est = MUEZZIN_EST_DURATION[adhanStageMuezzinId] || 190;
      const elapsedSec = (Date.now() - adhanStageStartedAt) / 1000;
      ratio = Math.max(0, Math.min(0.99, elapsedSec / est));
    } else {
      ratio = 0;
    }

    let current = timeline[0];
    let stepIdx = 0;
    for (let i = 0; i < timeline.length; i++) {
      if (ratio >= timeline[i].p) {
        current = timeline[i];
        stepIdx = i;
      }
    }

    const pBox = overlay.querySelector("#tcaPhraseBox");
    const pPart = overlay.querySelector("#tcaPhrasePart");
    const pStep = overlay.querySelector("#tcaPhraseStep");
    const pFill = overlay.querySelector("#tcaPhraseFill");

    if (pBox && pBox.textContent !== current.text) pBox.textContent = current.text;
    if (pPart) pPart.textContent = current.part;
    if (pStep) pStep.textContent = \`\${stepIdx + 1} / \${timeline.length}\`;
    if (pFill) pFill.style.width = Math.max(3, Math.round(ratio * 100)) + "%";
  }

  function applyStageBackgroundVideo(overlay, theme) {
    const vid = overlay.querySelector("#tcaBgVideo");
    if (!vid) return;
    const enabled = settings.adhanVideoEnabled !== false;
    const url = (settings.customAdhanVideoUrl || "").trim() || theme.videoUrl || "";

    vid.classList.remove("ready");
    if (!enabled || !url) {
      try { vid.pause(); } catch {}
      vid.removeAttribute("src");
      vid.load();
      return;
    }

    if (vid.dataset.activeUrl !== url) {
      vid.dataset.activeUrl = url;
      vid.src = url;
      vid.load();
    }
    vid.oncanplay = () => vid.classList.add("ready");
    vid.onerror = () => vid.classList.remove("ready");
    vid.play().then(() => {
      if (vid.readyState >= 2) vid.classList.add("ready");
    }).catch(() => {});
  }

  function closeCinematicAdhanStage(stopSound = true) {
    if (adhanStageRaf) { cancelAnimationFrame(adhanStageRaf); adhanStageRaf = null; }
    if (adhanStageClockTimer) { clearInterval(adhanStageClockTimer); adhanStageClockTimer = null; }
    if (adhanStagePhraseTimer) { clearInterval(adhanStagePhraseTimer); adhanStagePhraseTimer = null; }
    if (stopSound) stopPreviewAdhan();
    const el = document.getElementById("tilawatCinematicAdhanOverlay");
    if (el) {
      const vid = el.querySelector("#tcaBgVideo");
      if (vid) { try { vid.pause(); } catch {} }
      el.classList.add("hidden");
    }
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
    applyStageBackgroundVideo(overlay, theme);
    startCinematicCanvas(overlay.querySelector("#tcaCanvas"), theme);
    syncAdhanPhraseWithAudio();
  }

  function openCinematicAdhanStage(opts = {}) {
    injectCinematicAdhanStyles();
    const prayerKey = opts.prayerKey || "Isha";
    const theme = ADHAN_THEMES[prayerKey] || ADHAN_THEMES.Isha;
    const prayerLabel = opts.prayerLabel || theme.label;
    const m = MUEZZINS.find((x) => x.id === (opts.muezzinId || settings.muezzinId)) || MUEZZINS[0];

    adhanStageMuezzinId = m.id;
    adhanStageUseWebAudio = opts.playWebAudio !== false;
    adhanStageStartedAt = Date.now();

    const mainAudio = document.getElementById("audioElement");
    if (mainAudio && !mainAudio.paused) mainAudio.pause();

    let overlay = document.getElementById("tilawatCinematicAdhanOverlay");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "tilawatCinematicAdhanOverlay";
      overlay.className = "tca-backdrop hidden";
      overlay.innerHTML = \`
        <div class="tca-sky-bg"></div>
        <video id="tcaBgVideo" class="tca-bg-video" autoplay muted loop playsinline preload="metadata"></video>
        <div class="tca-video-scrim"></div>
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
                <svg width="44" height="44" viewBox="0 0 64 64" fill="none" aria-hidden="true">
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
            <div class="tca-phrase-wrap">
              <div class="tca-phrase-meta">
                <span id="tcaPhrasePart">التكبير الأول</span>
                <span id="tcaPhraseStep">1 / 12</span>
              </div>
              <div class="tca-phrase-box" id="tcaPhraseBox">اللهُ أَكْبَرُ ، اللهُ أَكْبَرُ</div>
              <div class="tca-phrase-bar"><div class="tca-phrase-fill" id="tcaPhraseFill"></div></div>
            </div>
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

    if (adhanStagePhraseTimer) clearInterval(adhanStagePhraseTimer);
    adhanStagePhraseTimer = setInterval(syncAdhanPhraseWithAudio, 250);

    overlay.classList.remove("hidden");
    applyAdhanStageTheme(prayerKey, prayerLabel);

    if (opts.playWebAudio !== false) {
      playMuezzinAudio(m.id, false);
    }
  }

  previewAudio.addEventListener("timeupdate", syncAdhanPhraseWithAudio);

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

  return code.slice(0, sIdx) + upgradedStageBlock + code.slice(eIdx);
});

// ============================================================================
// 2. إصلاح روابط أحمد كاسب وأحمد السعيد مندور الحقيقية في js/channel/channel-core.js
// ============================================================================
patchFile("js/channel/channel-core.js", (code) => {
  const reKasebMandour = /let kasebMapCache = \{\};[\s\S]*?(?=export async function getObadaSurahUrl)/;
  if (!reKasebMandour.test(code)) throw new Error("لم يتم العثور على دوال كاسب والمندور في channel-core.js");

  const fixedArchiveResolvers = `async function resolveVerifiedArchiveSurah(archiveIds, cacheKey, surahId) {
  const id = Number(surahId) || 1;
  const n3 = pad3(id);
  const norm = (str = "") => String(str)
    .replace(/[\\u064B-\\u065F\\u0670]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .trim();

  let map = {};
  try { map = JSON.parse(localStorage.getItem(cacheKey) || "{}"); } catch {}

  if (!map[id]) {
    for (const arcId of archiveIds) {
      try {
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), 8000);
        const r = await fetch(\`https://archive.org/metadata/\${arcId}/files\`, { signal: ctrl.signal });
        clearTimeout(t);
        if (!r.ok) continue;
        const j = await r.json();
        const files = (j.result || []).filter((f) => f.name && /\\.(mp3|ogg|m4a)$/i.test(f.name));
        if (!files.length) continue;

        const sorted = [...files].sort((a, b) => (a.name.toLowerCase().endsWith(".mp3") ? 0 : 1) - (b.name.toLowerCase().endsWith(".mp3") ? 0 : 1));
        for (let i = 1; i <= 114; i++) {
          if (map[i]) continue;
          const p3 = pad3(i);
          const sn = norm(getSurahInfo(i).name);
          const m =
            sorted.find((f) => new RegExp(\`(^|\\\\D)\${p3}(\\\\D|$)\`).test(f.name)) ||
            sorted.find((f) => norm(f.name).includes("سوره " + sn) || norm(f.name).includes("سورة " + sn)) ||
            sorted.find((f) => sn.length >= 3 && norm(f.name).includes(sn));
          if (m) map[i] = \`https://archive.org/download/\${arcId}/\${encodeURIComponent(m.name)}\`;
        }
        if (map[id]) break;
      } catch {}
    }
    if (Object.keys(map).length) {
      try { localStorage.setItem(cacheKey, JSON.stringify(map)); } catch {}
    }
  }

  return map[id] || \`https://archive.org/download/\${archiveIds[0]}/\${n3}.mp3\`;
}

export async function getKasebSurahUrl(surahId) {
  return resolveVerifiedArchiveSurah(
    ["a250927aaaaaa", "20250118_20250118_1721", "112.1437271111111111111111111111111111111111111"],
    "kaseb_surahs_map_v2",
    surahId
  );
}

export async function getMandourSurahUrl(surahId) {
  return resolveVerifiedArchiveSurah(
    ["20230906_202309"],
    "mandour_surahs_map_v2",
    surahId
  );
}

`;

  code = code.replace(reKasebMandour, fixedArchiveResolvers);

  // تصحيح رابط أحمد كاسب ومحمد عبادة المكسورين داخل القائمة الافتراضية لرمضانيات
  code = code.replace(
    "https://archive.org/download/ahmed-kaseb-quran/018.mp3",
    "resolve:kaseb:18"
  );
  code = code.replace(
    "https://archive.org/download/z02402xxxxxxxxxxx/012.mp3",
    "resolve:obada:12"
  );

  return code;
});

// ============================================================================
// 3. دعم جلب روابط كاسب والمندور وعبادة تلقائياً في js/channel/channel-ramadaniyat.js
// ============================================================================
patchFile("js/channel/channel-ramadaniyat.js", (code) => {
  code = code.replace(
    'import { subscribeChannelConfig } from "./channel-core.js";',
    'import { subscribeChannelConfig, getKasebSurahUrl, getMandourSurahUrl, getObadaSurahUrl } from "./channel-core.js";'
  );
  code = code.replaceAll("https://archive.org/download/ahmed-kaseb-quran/018.mp3", "resolve:kaseb:18");
  code = code.replaceAll("https://archive.org/download/z02402xxxxxxxxxxx/012.mp3", "resolve:obada:12");

  const rePlayItem = /function playItem\(index\)\s*\{[\s\S]*?renderPage\(\);\s*\}/;
  if (rePlayItem.test(code)) {
    code = code.replace(
      rePlayItem,
      `async function playItem(index) {
    const item = items[index];
    if (!item || !item.audioUrl) return;
    if (activeIndex === index && !rmAudio.paused) { rmAudio.pause(); renderPage(); return; }
    const mainAudio = document.getElementById("audioElement");
    if (mainAudio && !mainAudio.paused) mainAudio.pause();
    let finalUrl = item.audioUrl;
    if (finalUrl.startsWith("resolve:") || finalUrl.includes("ahmed-kaseb-quran") || finalUrl.includes("ahmed-alsaeed-mandour")) {
      if (typeof window.showToast === "function") window.showToast("⏳ جاري تجهيز رابط التلاوة من الأرشيف...");
      if (finalUrl.startsWith("resolve:kaseb:") || finalUrl.includes("ahmed-kaseb-quran")) {
        finalUrl = await getKasebSurahUrl(Number(finalUrl.split(":")[2]) || 18);
      } else if (finalUrl.startsWith("resolve:mandour:") || finalUrl.includes("ahmed-alsaeed-mandour")) {
        finalUrl = await getMandourSurahUrl(Number(finalUrl.split(":")[2]) || 12);
      } else if (finalUrl.startsWith("resolve:obada:")) {
        finalUrl = await getObadaSurahUrl(Number(finalUrl.split(":")[2]) || 12);
      }
      item.audioUrl = finalUrl;
    }
    if (activeIndex !== index || rmAudio.src !== finalUrl) { activeIndex = index; rmAudio.src = finalUrl; }
    rmAudio.play().catch(() => { if (typeof window.showToast === "function") window.showToast("تعذر تشغيل التلاوة — تحقق من الاتصال."); });
    if ("mediaSession" in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: item.surahName + " • رمضانيات تلاوات",
        artist: item.reciterName,
        album: item.hijriDate || "رمضانيات تلاوات"
      });
    }
    renderPage();
  }`
    );
  }
  return code;
});

// ============================================================================
// 4. رفع إصدار الكاش إلى v48
// ============================================================================
patchFile("sw.js", (code) => code.replace(/tilawat-app-shell-v\d+/, "tilawat-app-shell-v48"));
patchFile("ota/version.json", (code) => {
  const vj = JSON.parse(code);
  vj.version = "v48";
  vj.notes = "تزامن كلمات الأذان الحقيقي مع الصوت + خلفية فيديو حية للأذان + إصلاح أرشيف أحمد كاسب والمندور";
  return JSON.stringify(vj, null, 2) + "\n";
});

console.log("🎉 تم تنفيذ الترقية الشاملة v48 بنجاح 100%!");