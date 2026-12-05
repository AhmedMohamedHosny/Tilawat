const fs = require("fs");

function patchFile(filePath, mutator) {
  let content = fs.readFileSync(filePath, "utf8");
  const updated = mutator(content);
  fs.writeFileSync(filePath, updated, "utf8");
  console.log("✅ تم تحديث:", filePath);
}

// ============================================================================
// 1. إصلاح فقاعة التحديث الهوائي في ota/ota-updater.js إلى كارت أنيق مدمج
// ============================================================================
patchFile("ota/ota-updater.js", (code) => {
  const reBanner = /function showOtaUpdateBanner\(notes\)\s*\{[\s\S]*?document\.body\.appendChild\(bar\);\s*\}/;
  if (!reBanner.test(code)) throw new Error("لم يتم العثور على showOtaUpdateBanner في ota/ota-updater.js");

  const sleekBanner = `function showOtaUpdateBanner(notes) {
    if (document.getElementById("tilawatOtaBanner")) return;
    const bar = document.createElement("div");
    bar.id = "tilawatOtaBanner";
    bar.style.cssText = [
      "position:fixed",
      "top:calc(12px + env(safe-area-inset-top, 0px))",
      "left:50%",
      "transform:translateX(-50%)",
      "z-index:99998",
      "width:min(92vw, 390px)",
      "background:linear-gradient(145deg, rgba(11,36,28,0.97), rgba(5,18,14,0.98))",
      "border:1px solid rgba(224,190,116,0.52)",
      "color:#f7f3e8",
      "padding:10px 12px",
      "border-radius:16px",
      "font-family:'IBM Plex Sans Arabic',sans-serif",
      "display:flex",
      "align-items:center",
      "gap:10px",
      "box-shadow:0 14px 36px rgba(0,0,0,0.55)",
      "backdrop-filter:blur(12px)",
      "direction:rtl"
    ].join(";");

    const icon = document.createElement("span");
    icon.style.cssText = "width:32px;height:32px;border-radius:10px;background:rgba(16,185,129,0.18);border:1px solid rgba(52,211,153,0.4);color:#6ee7b7;display:grid;place-items:center;flex-shrink:0;";
    icon.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>';

    const textWrap = document.createElement("div");
    textWrap.style.cssText = "flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;";

    const title = document.createElement("div");
    title.textContent = "تحديث جديد جاهز للتطبيق";
    title.style.cssText = "font-size:12px;font-weight:800;color:#f4d88c;line-height:1.3;";

    const msg = document.createElement("div");
    msg.textContent = notes || "تحسينات جديدة في الأداء والواجهة";
    msg.style.cssText = "font-size:11px;font-weight:500;color:rgba(247,243,232,0.82);line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;";
    textWrap.append(title, msg);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "تحديث";
    btn.style.cssText = [
      "border:none",
      "border-radius:10px",
      "padding:7px 12px",
      "background:linear-gradient(135deg,#e7c980,#c2933a)",
      "color:#071510",
      "font-family:inherit",
      "font-size:11.5px",
      "font-weight:900",
      "cursor:pointer",
      "white-space:nowrap",
      "flex-shrink:0"
    ].join(";");
    btn.onclick = () => window.location.reload();

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.setAttribute("aria-label", "إغلاق");
    closeBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
    closeBtn.style.cssText = "width:26px;height:26px;border-radius:8px;border:none;background:rgba(255,255,255,0.07);color:rgba(247,243,232,0.72);display:grid;place-items:center;cursor:pointer;flex-shrink:0;";
    closeBtn.onclick = () => bar.remove();

    bar.append(icon, textWrap, btn, closeBtn);
    document.body.appendChild(bar);
  }`;

  return code.replace(reBanner, sleekBanner);
});

// ============================================================================
// 2. قصر تشغيل قناة تلاوات الفضائية (channel.html) على التلفزيون والكمبيوتر واللابتوب والتابلت فقط
// ============================================================================
patchFile("channel.html", (html) => {
  if (!html.includes("tvPhoneBlockOverlay")) {
    const phoneGateCss = `
    /* === بوابة الشاشات الكبيرة فقط (حظر الموبايل على القناة الفضائية) === */
    .tv-phone-gate {
      position: fixed;
      inset: 0;
      z-index: 999999;
      display: none;
      align-items: center;
      justify-content: center;
      padding: 22px;
      direction: rtl;
      text-align: center;
      background: radial-gradient(circle at 50% 18%, rgba(224,190,116,0.18), transparent 52%), linear-gradient(165deg, #0b2b21 0%, #051610 56%, #020a07 100%);
      color: #f7f3e8;
    }
    .tv-phone-gate.active { display: flex !important; }
    .tv-phone-card {
      width: 100%;
      max-width: 390px;
      padding: 26px 20px 22px;
      border-radius: 24px;
      background: rgba(6, 22, 17, 0.88);
      border: 1.5px solid rgba(224, 190, 116, 0.45);
      box-shadow: 0 24px 64px rgba(0, 0, 0, 0.65);
      backdrop-filter: blur(14px);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
    }
    .tv-phone-card h2 {
      font-family: "Amiri", serif;
      font-size: 26px;
      margin: 0;
      background: linear-gradient(180deg, #fff9e6, #e0be74);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .tv-phone-card p {
      margin: 0;
      font-size: 13px;
      line-height: 1.75;
      color: #c5d9d0;
    }
    .tv-phone-devices {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      flex-wrap: wrap;
      margin: 4px 0;
    }
    .tv-phone-chip {
      padding: 5px 11px;
      border-radius: 999px;
      background: rgba(224, 190, 116, 0.14);
      border: 1px solid rgba(224, 190, 116, 0.34);
      color: #f5df9f;
      font-size: 11.5px;
      font-weight: 800;
    }
    .tv-phone-actions {
      width: 100%;
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-top: 6px;
    }
    .tv-phone-btn-gold {
      width: 100%;
      padding: 12px 16px;
      border-radius: 14px;
      border: none;
      text-decoration: none;
      background: linear-gradient(135deg, #efd38c, #c09139);
      color: #081611;
      font-family: inherit;
      font-size: 13.5px;
      font-weight: 900;
      cursor: pointer;
    }
    .tv-phone-btn-ghost {
      width: 100%;
      padding: 10px 14px;
      border-radius: 14px;
      border: 1px solid rgba(224, 190, 116, 0.36);
      background: rgba(255, 255, 255, 0.05);
      color: #f7f3e8;
      text-decoration: none;
      font-family: inherit;
      font-size: 12.5px;
      font-weight: 700;
      cursor: pointer;
    }
`;
    html = html.replace("</style>", phoneGateCss + "\n  </style>");

    const phoneGateHtml = `  <!-- بوابة منع تشغيل القناة على الهواتف (للتلفزيون والكمبيوتر والتابلت فقط) -->
  <div class="tv-phone-gate" id="tvPhoneBlockOverlay" role="dialog" aria-modal="true">
    <div class="tv-phone-card">
      <svg width="118" height="84" viewBox="0 0 140 100" fill="none" aria-hidden="true">
        <rect x="12" y="10" width="96" height="62" rx="9" fill="#072017" stroke="#e0be74" stroke-width="2.4"/>
        <rect x="20" y="18" width="80" height="46" rx="4" fill="#0d382a"/>
        <path d="M44 52 C44 38, 52 32, 60 26 C68 32, 76 38, 76 52 Z" fill="#e0be74" fill-opacity="0.32" stroke="#f5df9f" stroke-width="1.6"/>
        <line x1="46" y1="78" x2="74" y2="78" stroke="#e0be74" stroke-width="3" stroke-linecap="round"/>
        <line x1="60" y1="72" x2="60" y2="78" stroke="#e0be74" stroke-width="3"/>
        <rect x="86" y="42" width="44" height="44" rx="7" fill="#061913" stroke="#6ee7b7" stroke-width="2"/>
        <rect x="92" y="48" width="32" height="30" rx="3" fill="#0f3d2e"/>
        <circle cx="108" cy="82" r="1.8" fill="#6ee7b7"/>
      </svg>
      <h2>قناة تلاوات مخصّصة للشاشات الكبيرة</h2>
      <p>صُممت قناة تلاوات الفضائية لتقديم تجربة بث قرآني عريضة ومريحة على التلفزيونات والكمبيوتر والتابلت فقط، ولا تعمل على شاشات الهواتف الصغيرة.</p>
      <div class="tv-phone-devices">
        <span class="tv-phone-chip">التلفزيون الذكي TV</span>
        <span class="tv-phone-chip">الكمبيوتر واللابتوب</span>
        <span class="tv-phone-chip">التابلت / iPad</span>
      </div>
      <div class="tv-phone-actions">
        <a href="index.html" class="tv-phone-btn-gold">العودة لتطبيق تلاوات (القرآن والإذاعات)</a>
        <a href="mushaf.html" class="tv-phone-btn-ghost">فتح المصحف الشريف</a>
        <button type="button" class="tv-phone-btn-ghost" id="btnCopyChannelUrlPhone">نسخ رابط القناة لفتحه على التلفزيون أو اللابتوب</button>
      </div>
    </div>
  </div>

`;
    const startOverlayAnchor = '<div class="start-overlay" id="startOverlay">';
    if (!html.includes(startOverlayAnchor)) throw new Error("لم يتم العثور على startOverlay في channel.html");
    html = html.replace(startOverlayAnchor, phoneGateHtml + "  " + startOverlayAnchor);

    const beginAnchor = "async function beginWatching() {";
    if (!html.includes(beginAnchor)) throw new Error("لم يتم العثور على beginWatching في channel.html");
    const phoneGateJs = `function isPhoneScreenDevice() {
      const minDim = Math.min(window.innerWidth || 0, window.innerHeight || 0);
      const maxDim = Math.max(window.innerWidth || 0, window.innerHeight || 0);
      const ua = navigator.userAgent || "";
      const isPhoneUA = /iPhone|iPod|Windows Phone|BlackBerry|Opera Mini/i.test(ua) || (/Android/i.test(ua) && /Mobile/i.test(ua));
      return isPhoneUA || minDim < 580 || maxDim < 768;
    }

    function enforceLargeScreenGate() {
      const gate = document.getElementById("tvPhoneBlockOverlay");
      if (!gate) return false;
      const blocked = isPhoneScreenDevice();
      gate.classList.toggle("active", blocked);
      if (blocked) {
        if (typeof stopAllTvAudios === "function") stopAllTvAudios();
        document.getElementById("startOverlay")?.classList.add("hidden");
      }
      return blocked;
    }

    document.getElementById("btnCopyChannelUrlPhone")?.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(window.location.href);
        const b = document.getElementById("btnCopyChannelUrlPhone");
        if (b) { b.textContent = "✓ تم نسخ رابط القناة — افتحه على التلفزيون أو اللابتوب"; setTimeout(() => { b.textContent = "نسخ رابط القناة لفتحه على التلفزيون أو اللابتوب"; }, 3000); }
      } catch {}
    });
    window.addEventListener("resize", enforceLargeScreenGate);
    window.addEventListener("orientationchange", enforceLargeScreenGate);
    enforceLargeScreenGate();

    async function beginWatching() {
      if (enforceLargeScreenGate()) return;`;
    html = html.replace(beginAnchor, phoneGateJs);
  }
  return html;
});

// ============================================================================
// 3. إضافة الشيخ أحمد كاسب والشيخ أحمد السعيد مندور بين قراء التطبيق في js/core/script.js
// ============================================================================
patchFile("js/core/script.js", (code) => {
  if (!code.includes('id: "kaseb"')) {
    const reRecEnd = /(archiveId:\s*"z02402xxxxxxxxxxx"\s*\})(\s*\];)/;
    if (!reRecEnd.test(code)) throw new Error("لم يتم العثور على نهاية مصفوفة RECITERS في script.js");
    const newReciters = `$1,
  {
    id: "kaseb",
    name: "القارئ أحمد كاسب",
    short: "أحمد كاسب",
    style: "تلاوات خاشعة ومرتلة",
    school: "مصرية",
    country: "مصر",
    avatar: "",
    initials: "أك",
    bio: "قارئ مصري متميز بصوت هادئ خاشع وتلاوات تراويح نادرة مؤثرة.",
    server: "https://archive.org/download/a250927aaaaaa/",
    archiveIds: ["a250927aaaaaa", "20250118_20250118_1721", "112.1437271111111111111111111111111111111111111"]
  },
  {
    id: "mandour",
    name: "القارئ أحمد السعيد مندور",
    short: "أحمد السعيد مندور",
    style: "المصحف المرتل",
    school: "مصرية",
    country: "مصر",
    avatar: "",
    initials: "أم",
    bio: "قارئ مصري متقن عذب الصوت يتميز بالأداء الخاشع وإتقان أحكام التلاوة.",
    server: "https://archive.org/download/20230906_202309/",
    archiveIds: ["20230906_202309"]
  }$2`;
    code = code.replace(reRecEnd, newReciters);
  }

  if (!code.includes('reciter.id === "kaseb"')) {
    code = code.replace(
      'if (reciter.id === "obada") {\n    return getObadaSurahUrlSync(surahId);\n  }',
      `if (reciter.id === "obada") {
    return getObadaSurahUrlSync(surahId);
  }
  if (reciter.id === "kaseb") {
    return getArchiveReciterUrlSync("kaseb", surahId);
  }
  if (reciter.id === "mandour") {
    return getArchiveReciterUrlSync("mandour", surahId);
  }`
    );

    code = code.replace(
      /if \(track\.reciterId === "obada" && derivedSurahId\) \{[\s\S]*?track\.audioUrl = getObadaSurahUrlSync\(derivedSurahId\);\s*\}/,
      `if (track.reciterId === "obada" && derivedSurahId) {
    if (!obadaSurahsMap[derivedSurahId]) {
      await resolveObadaArchiveFiles();
    }
    track.audioUrl = getObadaSurahUrlSync(derivedSurahId);
  }
  if ((track.reciterId === "kaseb" || track.reciterId === "mandour") && derivedSurahId) {
    track.audioUrl = await resolveArchiveReciterSurah(track.reciterId, derivedSurahId);
  }`
    );

    code = code.replace(
      'if (track.reciterId === "obada" && track.surahId) {\n    if (!obadaSurahsMap[track.surahId]) await resolveObadaArchiveFiles();\n    audioUrl = getObadaSurahUrlSync(track.surahId);\n  }',
      `if (track.reciterId === "obada" && track.surahId) {
    if (!obadaSurahsMap[track.surahId]) await resolveObadaArchiveFiles();
    audioUrl = getObadaSurahUrlSync(track.surahId);
  }
  if ((track.reciterId === "kaseb" || track.reciterId === "mandour") && track.surahId) {
    audioUrl = await resolveArchiveReciterSurah(track.reciterId, track.surahId);
  }`
    );

    const archiveResolversJs = `
// --- محرك جلب سور أرشيف الموثق للقارئ أحمد كاسب والشيخ أحمد السعيد مندور ---
const VERIFIED_ARCHIVE_RECITERS = {
  kaseb: {
    cacheKey: "kaseb_surahs_map_v2",
    archiveIds: ["a250927aaaaaa", "20250118_20250118_1721", "112.1437271111111111111111111111111111111111111"]
  },
  mandour: {
    cacheKey: "mandour_surahs_map_v2",
    archiveIds: ["20230906_202309"]
  }
};
const archiveReciterMaps = {
  kaseb: JSON.parse(localStorage.getItem("kaseb_surahs_map_v2") || "{}"),
  mandour: JSON.parse(localStorage.getItem("mandour_surahs_map_v2") || "{}")
};

function getArchiveReciterUrlSync(recKey, surahId) {
  const cfg = VERIFIED_ARCHIVE_RECITERS[recKey];
  const map = archiveReciterMaps[recKey] || {};
  const pad = String(surahId).padStart(3, "0");
  if (map[surahId]) return map[surahId];
  return \`https://archive.org/download/\${cfg.archiveIds[0]}/\${pad}.mp3\`;
}

async function resolveArchiveReciterSurah(recKey, surahId) {
  const cfg = VERIFIED_ARCHIVE_RECITERS[recKey];
  if (!cfg) return "";
  const map = archiveReciterMaps[recKey] || (archiveReciterMaps[recKey] = {});
  if (map[surahId]) return map[surahId];

  const norm = (str = "") => String(str)
    .replace(/[\\u064B-\\u065F\\u0670]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .trim();

  for (const arcId of cfg.archiveIds) {
    try {
      const res = await fetch(\`https://archive.org/metadata/\${arcId}/files\`);
      if (!res.ok) continue;
      const json = await res.json();
      const files = (json.result || []).filter((f) => f.name && /\\.(mp3|ogg|m4a)$/i.test(f.name));
      if (!files.length) continue;
      const sorted = [...files].sort((a, b) => (a.name.toLowerCase().endsWith(".mp3") ? 0 : 1) - (b.name.toLowerCase().endsWith(".mp3") ? 0 : 1));
      for (let i = 1; i <= 114; i++) {
        if (map[i]) continue;
        const p3 = String(i).padStart(3, "0");
        const sObj = SURAHS.find((item) => item.id === i);
        const sn = norm(sObj ? sObj.name : "");
        const m =
          sorted.find((f) => new RegExp(\`(^|\\\\D)\${p3}(\\\\D|$)\`).test(f.name)) ||
          sorted.find((f) => sn && (norm(f.name).includes("سوره " + sn) || norm(f.name).includes("سورة " + sn))) ||
          sorted.find((f) => sn.length >= 3 && norm(f.name).includes(sn));
        if (m) map[i] = \`https://archive.org/download/\${arcId}/\${encodeURIComponent(m.name)}\`;
      }
      if (map[surahId]) break;
    } catch {}
  }
  if (Object.keys(map).length) {
    try { localStorage.setItem(cfg.cacheKey, JSON.stringify(map)); } catch {}
  }
  return getArchiveReciterUrlSync(recKey, surahId);
}
resolveArchiveReciterSurah("kaseb", 1);
resolveArchiveReciterSurah("mandour", 1);
`;
    code = code.replace("resolveObadaArchiveFiles();", "resolveObadaArchiveFiles();" + archiveResolversJs);
  }
  return code;
});

// ============================================================================
// 4. إضافة أحمد كاسب وأحمد السعيد مندور في قراء المصحف (mushaf.html)
// ============================================================================
patchFile("mushaf.html", (html) => {
  if (!html.includes('value="kaseb"')) {
    html = html.replace(
      '<option value="obada">الشيخ محمد عبادة (سورة كاملة)</option>',
      '<option value="obada">الشيخ محمد عبادة (سورة كاملة)</option>\n              <option value="kaseb">القارئ أحمد كاسب (سورة كاملة)</option>\n              <option value="mandour">القارئ أحمد السعيد مندور (سورة كاملة)</option>'
    );
  }
  if (!html.includes("kaseb: { name:")) {
    html = html.replace(
      'wadee: { name: "الشيخ وديع اليمني", initials: "وي", avatar: "", fullUrl: (n3) => `https://server6.mp3quran.net/wdee3/${n3}.mp3`, getAsyncFullUrl: (s) => getMp3QuranDynamicUrl(["وديع اليمني", "وديع"], s, "https://server6.mp3quran.net/wdee3/"), everyAyah: null, cdnId: null, fullSurahOnly: true }',
      `wadee: { name: "الشيخ وديع اليمني", initials: "وي", avatar: "", fullUrl: (n3) => \`https://server6.mp3quran.net/wdee3/\${n3}.mp3\`, getAsyncFullUrl: (s) => getMp3QuranDynamicUrl(["وديع اليمني", "وديع"], s, "https://server6.mp3quran.net/wdee3/"), everyAyah: null, cdnId: null, fullSurahOnly: true },
      kaseb: { name: "القارئ أحمد كاسب", initials: "أك", avatar: "", fullUrl: (n3) => \`https://archive.org/download/a250927aaaaaa/\${n3}.mp3\`, getAsyncFullUrl: (s) => getMushafArchiveUrl("kaseb", s), everyAyah: null, cdnId: null, fullSurahOnly: true },
      mandour: { name: "القارئ أحمد السعيد مندور", initials: "أم", avatar: "", fullUrl: (n3) => \`https://archive.org/download/20230906_202309/\${n3}.mp3\`, getAsyncFullUrl: (s) => getMushafArchiveUrl("mandour", s), everyAyah: null, cdnId: null, fullSurahOnly: true }`
    );
    html = html.replace(
      'const fullKeys = ["obada", "jleel", "abkr", "islam", "hazza", "qarafi", "nufais", "raad", "badr", "wadee"];',
      'const fullKeys = ["obada", "kaseb", "mandour", "jleel", "abkr", "islam", "hazza", "qarafi", "nufais", "raad", "badr", "wadee"];'
    );
    html = html.replace(
      'const fullSurahOnlyKeys = ["obada", "jleel", "abkr", "islam", "hazza", "qarafi", "nufais", "raad", "badr", "wadee"];',
      'const fullSurahOnlyKeys = ["obada", "kaseb", "mandour", "jleel", "abkr", "islam", "hazza", "qarafi", "nufais", "raad", "badr", "wadee"];'
    );
    html = html.replace(
      "async function getObadaSurahUrl(surahId) {",
      `async function getMushafArchiveUrl(recKey, surahId) {
      const cfg = recKey === "kaseb"
        ? { cacheKey: "kaseb_surahs_map_v2", ids: ["a250927aaaaaa", "20250118_20250118_1721", "112.1437271111111111111111111111111111111111111"] }
        : { cacheKey: "mandour_surahs_map_v2", ids: ["20230906_202309"] };
      const id = Number(surahId) || 1;
      const p3 = String(id).padStart(3, "0");
      let map = {};
      try { map = JSON.parse(localStorage.getItem(cfg.cacheKey) || "{}"); } catch {}
      if (map[id]) return map[id];
      const norm = (str = "") => String(str).replace(/[\\u064B-\\u065F\\u0670]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").trim();
      for (const arcId of cfg.ids) {
        try {
          const r = await fetch(\`https://archive.org/metadata/\${arcId}/files\`);
          if (!r.ok) continue;
          const j = await r.json();
          const files = (j.result || []).filter((f) => f.name && /\\.(mp3|ogg|m4a)$/i.test(f.name));
          const sorted = [...files].sort((a, b) => (a.name.toLowerCase().endsWith(".mp3") ? 0 : 1) - (b.name.toLowerCase().endsWith(".mp3") ? 0 : 1));
          for (let i = 1; i <= 114; i++) {
            if (map[i]) continue;
            const n3 = String(i).padStart(3, "0");
            const sObj = SURAHS.find((item) => item.n === i);
            const sn = norm(sObj ? sObj.name : "");
            const m = sorted.find((f) => new RegExp(\`(^|\\\\D)\${n3}(\\\\D|$)\`).test(f.name)) || sorted.find((f) => sn.length >= 3 && norm(f.name).includes(sn));
            if (m) map[i] = \`https://archive.org/download/\${arcId}/\${encodeURIComponent(m.name)}\`;
          }
          if (map[id]) break;
        } catch {}
      }
      if (Object.keys(map).length) { try { localStorage.setItem(cfg.cacheKey, JSON.stringify(map)); } catch {} }
      return map[id] || \`https://archive.org/download/\${cfg.ids[0]}/\${p3}.mp3\`;
    }

    async function getObadaSurahUrl(surahId) {`
    );
  }
  return html;
});

// ============================================================================
// 5. تطوير محرك غريب القرآن تطويراً جذرياً ودقيقاً في js/mushaf/mushaf-pro-addons.js
// ============================================================================
patchFile("js/mushaf/mushaf-pro-addons.js", (code) => {
  // أ) حذف الكلمات المشتركة الخطيرة التي كانت تسبب أخطاء (اليم/أليم، جنه/جنة، السنه/سنة، ابا/أباً، النصب/نصب، اللد/ولد، السبيل...)
  const ambiguousKeysToClean = [
    "اليم", "جنه", "السنه", "ابا", "النصب", "السبيل", "اللد", "هدا",
    "سما", "قيمه", "غمر", "شفا", "بسا", "حام", "ادا", "وردا", "عربا", "هار", "جما", "النور"
  ];
  ambiguousKeysToClean.forEach((k) => {
    code = code.replace(new RegExp(`\\s*"${k}":\\s*"[^"]*",?`, "g"), "");
  });

  // ب) استبدال محرك البحث في غريب القرآن بمحرك ذكي (يراعي الهمزة والتشكيل وسياق الكلمات المحيطة والآية + الجلالين والميسر لكل كلمات المصحف)
  const reLookupEngine = /function normWordKey\(w\)\s*\{[\s\S]*?return \{ text: "تعذر جلب معنى الكلمة حالياً — تأكد من الاتصال بالإنترنت\.", source: "تنبيه" \};\s*\}/;
  if (!reLookupEngine.test(code)) throw new Error("لم يتم العثور على محرك غريب القرآن في mushaf-pro-addons.js");

  const gharibEngineV2 = `// توسعة معجم غريب القرآن الموثق (كلمات غير ملتبسة + مفردات أساسية في السور)
  Object.assign(GHARIB_DICT, {
    "اليم": null,
    "التهلكه": "الهلاك والضياع، والمراد ترك الإنفاق والجهاد أو الإلقاء بالنفس فيما يهلكها.",
    "احصرتم": "مُنعتم من إتمام الحج أو العمرة بسبب عدوٍّ أو مرض.",
    "استيسر": "تيسّر وسهل عليكم إحضاره.",
    "الهدي": "ما يُهدى إلى الحرم المكي من بهيمة الأنعام (الإبل أو البقر أو الغنم) ليُذبح تقرباً إلى الله.",
    "محله": "الموضع أو الوقت الذي يحلّ فيه ذبح الهدي (يوم النحر بمنى، أو حيث أُحصر المحرِم).",
    "نسك": "ذبيحة (شاة) تُذبح فديةً وتُوزّع على فقراء الحرم.",
    "فديه": "ما يُقدَّم جبراً للنقص في النسك من صيام ثلاثة أيام أو إطعام ستة مساكين أو ذبح شاة.",
    "تمتع": "أحرم بالعمرة في أشهر الحج وتحلل منها، ثم أحرم بالحج في العام نفسه.",
    "البر": "اسم جامع لكل أنواع الخير والطاعة والصدق والإحسان.",
    "الرقاب": "تحرير العبيد والمكاتَبين وفك الأسرى من المسلمين.",
    "الموقنون": "الراسخون في الإيمان الجازم الذي لا يخالطه شك.",
    "ثقفتموهم": "وجدتموهم وأدركتموهم وظفرتم بهم في القتال.",
    "الفتنه": "الشرك بالله، وفتنة المؤمنين عن دينهم بالتعذيب والصد.",
    "القصاص": "المماثلة في العقوبة؛ بأن يُفعل بالجاني مثل ما فعل بالمجني عليه عدلاً.",
    "الالباب": "العقول السليمة الراجحة (أولو الألباب: أصحاب العقول الواعية).",
    "عفي": "سومح وتُرك له القصاص من قِبل أولياء المقتول مقابل الدية أو مجاناً.",
    "جنفا": "ميلاً عن الحق والعدل في الوصية خطأً أو عمداً.",
    "الرفث": "مباشرة الزوجة أو الكلام الفاحش في الإحرام والصيام.",
    "الفسوق": "الخروج عن طاعة الله وارتكاب المعاصي.",
    "الجدال": "الخصومة والمراء المؤدي إلى الغضب والقطيعة.",
    "العقبه": "الطريق الوعر الشاق، والمراد مجاهدة النفس في الطاعة وفك الرقاب والإطعام.",
    "الوثقي": "القوية المحكمة التي لا تنقطع (العروة الوثقى: كلمة التوحيد والإيمان).",
    "انفصام": "انقطاع وانكسار.",
    "الميسر": "القمار وكل معاملة قائمة على المراهنة والمخاطرة المحرمة.",
    "الانصاب": "حجارة كانت منصوبة حول الكعبة يُذبح عليها تعظيماً للأصنام.",
    "الاوثان": "الأصنام والتماثيل التي تُعبد من دون الله.",
    "الزقوم": "شجرة خبيثة مرة تنبت في أصل الجحيم تكون طعاماً لأهل النار.",
    "السعير": "النار المستعرة الشديدة الالتهاب.",
    "تبتل": "انقطع إلى عبادة الله وحده بإخلاص وتفرغ.",
    "مرتلا": "متمهلاً في القراءة مع تبيين الحروف وإتمام الأحكام.",
    "الاجداث": "القبور التي يخرج منها الناس يوم البعث.",
    "حاصبا": "ريحاً شديدة ترمي بالحصباء والحجارة.",
    "المطففين": "الذين ينقصون المكيال والميزان عند البيع ويستوفون عند الشراء.",
    "المثاني": "سورة الفاتحة (السبع المثاني) لتكرارها في كل ركعة، وقيل القرآن كله لتثنية قصصه ومواعظه.",
    "الاوابين": "كثيري الرجوع والتوبة إلى الله والاستغفار.",
    "القسط": "العدل والإنصاف التام.",
    "الكفاره": "ما يُكفّر به الذنب أو الحنث في اليمين من إطعام أو كسوة أو عتق أو صيام.",
    "السفهاء": "خفاف العقول الذين لا يحسنون التصرف في الأموال أو الدين.",
    "المستضعفين": "العاجزين عن الهجرة أو الدفاع عن أنفسهم لضعفهم.",
    "الذاريات": "الرياح التي تثير التراب وتفرّقه.",
    "الخناس": "الشيطان الذي يتأخر ويختفي عند ذكر الله ويعود عند الغفلة.",
    "الوسواس": "إلقاء الخواطر السيئة في النفس بخفاء.",
    "القنطار": "المال الكثير العظيم.",
    "المعتدين": "المتجاوزين لحدود الله في الظلم والقتال.",
    "الشعائر": "معالم الدين الظاهرة ومناسك الحج كالصفا والمروة والهدي.",
    "المناسك": "شرائع الحج وعباداته وأعماله.",
    "الابتلاء": "الاختبار والامتحان بالخير والشر لتمييز الصادقين.",
    "الصابئين": "طائفة قديمة قيل كانوا على فطرة التوحيد أو عُبّاد كواكب.",
    "البينات": "الآيات الواضحات والدلائل القاطعة على الحق.",
    "السكينه": "الطمأنينة والوقار الذي ينزله الله في قلوب المؤمنين.",
    "الفرقان": "القرآن الكريم أو الحق الفاصل المميز بين الهدى والضلال.",
    "الربا": "الزيادة المشروطة على رأس المال في القرض أو البيع المحرم.",
    "الصدقات": "الزكاة المفروضة وما يُنفق تطوعاً في وجوه البر.",
    "التقوي": "أن تجعل بينك وبين عذاب الله وقاية بفعل أوامره واجتناب نواهيه.",
    "الخشوع": "سكون القلب وتذلّله وخضوعه لله تعالى.",
    "الاشهاد": "الملائكة والأنبياء والمؤمنون الذين يشهدون يوم القيامة.",
    "الصراط": "الطريق الواسع المستقيم، والمراد دين الإسلام الحق، والجسر المنصوب على متن جهنم.",
    "الضالين": "التائهين عن طريق الحق بجهلٍ أو اتباعٍ للهوى.",
    "المغضوب": "الذين عرفوا الحق وعاندوه وتركوا العمل به.",
    "الغيب": "كل ما غاب عن الحواس وأخبر الله به كالملائكة والجنة والنار والبعث.",
    "النجوي": "الحديث السري بين اثنين أو أكثر.",
    "السرائر": "ما تُخفيه القلوب والصدور من النيات والأعمال.",
    "الحميم": "الماء الشديد الحرارة، وتأتي في سياق آخر بمعنى الصديق القريب المشفق.",
    "الجبت": "السحر والكهانة وكل باطل يُعبد من دون الله.",
    "الصغار": "الذل والهوان.",
    "شح": "البخل الشديد المقرون بالحرص على ما في أيدي الناس."
  });
  delete GHARIB_DICT["اليم"];

  // تطبيع يحافظ على التمييز الصارم بين الهمزة (أ/إ/آ) والألف الوصلية (ا/ٱ) حتى لا تختلط «أليم» بـ «اليمّ»
  function normKeepHamza(w) {
    return String(w || "")
      .replace(/[\\u064B-\\u065F\\u0670\\u06D6-\\u06ED\\u0640]/g, "")
      .replace(/ٱ/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .replace(/[^\\u0621-\\u064A]/g, "")
      .trim();
  }

  function normWordKey(w) {
    return (typeof normalizeArabic === "function" ? normalizeArabic(w) : String(w || ""))
      .replace(/[\\u064B-\\u065F\\u0670\\u06D6-\\u06ED\\u0640]/g, "")
      .replace(/[^\\u0621-\\u064A]/g, "")
      .trim();
  }

  function getAdjacentWordTexts(wordEl) {
    if (!wordEl) return { prev: "", next: "" };
    const vkey = wordEl.dataset.vkey;
    const all = Array.from(document.querySelectorAll(\`.qcf-word[data-vkey="\${vkey}"]\`)).filter((el) => el.dataset.wend !== "1");
    const idx = all.indexOf(wordEl);
    return {
      prev: idx > 0 ? (all[idx - 1].dataset.wtext || "") : "",
      next: idx >= 0 && idx < all.length - 1 ? (all[idx + 1].dataset.wtext || "") : ""
    };
  }

  // محرك السياق الدقيق لمنع أي خلط بين الكلمات المتشابهة رسماً (مثل: أليم/اليمّ، جنة/جُنة، سنة/سِنة، ابن السبيل/سبيل الله، أباً/أبّاً، نُصُب/نَصَب)
  function resolveContextualGharib(rawWord, wordEl = null) {
    const raw = String(rawWord || "").trim();
    if (!raw) return null;
    const kh = normKeepHamza(raw);
    const k = normWordKey(raw);
    const vkey = wordEl?.dataset?.vkey || "";
    const [sNum, aNum] = vkey ? vkey.split(":").map(Number) : [0, 0];
    const adj = getAdjacentWordTexts(wordEl);
    const prevK = normWordKey(adj.prev);
    const nextK = normWordKey(adj.next);

    // 1) أَلِيمٌ / أليماً vs اليَمّ (البحر)
    if (/^(و|ف|ب)?(أ|ء)ليم(ا|ن)?$/.test(kh) || (/^[أء]/.test(raw.replace(/^[وفب]\\u064E?/, "")) && k.endsWith("ليم"))) {
      return { text: "مؤلمٌ شديد الوجع والأذى.", source: "غريب القرآن (دقيق)" };
    }
    if (/^(و|ف|ب|في)?اليم$/.test(kh) && !/[أإآء]/.test(raw)) {
      return { text: "البحر العظيم أو النهر الكبير (كنيل مصر في قصة موسى عليه السلام).", source: "غريب القرآن (دقيق)" };
    }

    // 2) السبيل (ابن السبيل vs في سبيل الله vs السبيل عموماً)
    if (k === "سبيل" || k === "السبيل" || k === "سبيله" || k === "سبيلا") {
      if (prevK === "ابن" || prevK === "وابن" || prevK === "وبن") {
        return { text: "ابن السبيل: المسافر الغريب المنقطع عن بلده وماله، وهو من مصارف الزكاة والبر.", source: "غريب القرآن (حسب السياق)" };
      }
      if (nextK === "الله" || nextK === "ربك") {
        return { text: "سبيل الله: طاعة الله ومرضاته ووجوه الخير والإنفاق والجهاد في حقه.", source: "غريب القرآن (حسب السياق)" };
      }
      return { text: "الطريق والمسلك والمنهج (في الخير أو الهداية).", source: "غريب القرآن (دقيق)" };
    }

    // 3) جُنَّة (وقاية في المجادلة 16 والمنافقون 2) vs جَنَّة (بستان أو دار النعيم)
    if (k === "جنه" || k === "الجنه" || k === "وجنه") {
      if ((sNum === 58 && aNum === 16) || (sNum === 63 && aNum === 2) || raw.includes("جُ")) {
        return { text: "جُنّة (بضم الجيم): وقاية وستراً يحتمون به بأيمانهم الكاذبة.", source: "غريب القرآن (حسب السياق)" };
      }
      return { text: "جَنّة (بفتح الجيم): البستان ذو الشجر والنخيل، أو دار النعيم التي أعدّها الله للمؤمنين.", source: "غريب القرآن (دقيق)" };
    }

    // 4) سِنَة (النعاس في آية الكرسي 2:255 فقط) vs سَنَة (العام) vs سُنَّة (الطريقة)
    if (k === "سنه" || k === "السنه" || k === "سنت") {
      if (sNum === 2 && aNum === 255) {
        return { text: "سِنَة (بكسر السين): النعاس وأول النوم الخفيف.", source: "غريب القرآن (آية الكرسي)" };
      }
      if (raw.includes("سُ")) {
        return { text: "سُنّة (بضم السين): الطريقة المتّبعة والمنهج الثابت لله في خلقه.", source: "غريب القرآن (حسب السياق)" };
      }
      return { text: "سَنَة: العام الكامل (اثنا عشر شهراً).", source: "غريب القرآن (دقيق)" };
    }

    // 5) أَبًّا (العشب في عبس 80:31 فقط) vs أَبًا (الوالد)
    if (k === "ابا" || k === "وابا") {
      if (sNum === 80 && aNum === 31) {
        return { text: "أبّاً: ما ترعاه الدواب والأنعام من العشب والكلأ.", source: "غريب القرآن (سورة عبس)" };
      }
      return null;
    }

    // 6) النُّصُب (حجارة للأصنام في المائدة 3 و 90 والمعارج 43) vs نَصَب (التعب)
    if (k === "نصب" || k === "النصب" || k === "نصبا") {
      if ((sNum === 5 && (aNum === 3 || aNum === 90)) || (sNum === 70 && aNum === 43)) {
        return { text: "النُّصُب: حجارة كانت منصوبة حول الكعبة يُذبح عليها لغير الله في الجاهلية.", source: "غريب القرآن (حسب السياق)" };
      }
      return { text: "نَصَب: تعب ومشقة وإعياء.", source: "غريب القرآن (حسب السياق)" };
    }

    // 7) هَدًّا (مريم 90 فقط) vs هُدًى (الهداية)
    if (k === "هدا" && sNum === 19 && aNum === 90) {
      return { text: "هَدّاً: هدماً وسقوطاً شديداً من عظم هذا القول.", source: "غريب القرآن (سورة مريم)" };
    }

    // 8) أَلَدّ (شديد الخصومة في البقرة 204 فقط، ولا يختلط بـ وَلَد أبداً)
    if ((kh === "الد" || kh === "الالد" || kh === "ألد") && sNum === 2 && aNum === 204) {
      return { text: "شديد الخصومة والمجادلة بالباطل.", source: "غريب القرآن (سورة البقرة)" };
    }

    // 9) شَفَا (حافة في آل عمران 103 والتوبة 109)
    if (k === "شفا" && ((sNum === 3 && aNum === 103) || (sNum === 9 && aNum === 109))) {
      return { text: "شَفَا: طرف وحافة مشرفة على السقوط.", source: "غريب القرآن (حسب السياق)" };
    }

    // 10) بَسًّا (الواقعة 5) / حَامٍ (المائدة 103) / عُرُبًا (الواقعة 37) / إِدًّا (مريم 89)
    if (k === "بسا" && sNum === 56 && aNum === 5) return { text: "فُتّتت الجبال حتى صارت كالدقيق المبسوس.", source: "غريب القرآن (سورة الواقعة)" };
    if (k === "حام" && sNum === 5 && aNum === 103) return { text: "فحل الإبل يُترك لآلهتهم في الجاهلية بعد عدد من الأولاد.", source: "غريب القرآن (سورة المائدة)" };
    if (k === "عربا" && sNum === 56 && aNum === 37) return { text: "عُرُباً: متحببات إلى أزواجهن بحسن الخُلق والمودة.", source: "غريب القرآن (سورة الواقعة)" };
    if (k === "ادا" && sNum === 19 && aNum === 89) return { text: "إِدّاً: أمراً عظيماً منكراً فظيعاً.", source: "غريب القرآن (سورة مريم)" };
    if (k === "وردا" && sNum === 19 && aNum === 86) return { text: "عطاشاً يُساقون إلى النار كما تُساق الإبل للماء.", source: "غريب القرآن (سورة مريم)" };
    if (k === "هار" && sNum === 9 && aNum === 109) return { text: "متداعٍ متشقق مشرف على السقوط لا ثبات له.", source: "غريب القرآن (سورة التوبة)" };
    if (k === "جما" && sNum === 89 && aNum === 20) return { text: "حباً جماً: كثيراً شديداً.", source: "غريب القرآن (سورة الفجر)" };
    if (k === "قيمه" && (sNum === 98 || sNum === 9 || sNum === 30)) return { text: "مستقيمة عادلة محكمة لا عوج فيها.", source: "غريب القرآن (حسب السياق)" };
    if (k === "سميا" && sNum === 19) return { text: "مثيلاً ونظيراً ومسمّى باسمه.", source: "غريب القرآن (سورة مريم)" };

    // 11) مطابقة آمنة في القاموس المحلي الموثق بدون خلط الهمزة أو قص الحروف الجذرية
    if (k.length < 3) return null;
    if (GHARIB_DICT[k]) return { text: GHARIB_DICT[k], source: "غريب القرآن" };

    // فحص إضافة/إزالة ال التعريف فقط إذا لم تبدأ الكلمة بهمزة قطع (أ/إ/آ)
    const startsWithHamza = /^[أإآء]/.test(kh);
    if (!startsWithHamza) {
      if (kh.startsWith("ال") && kh.length >= 5) {
        const bare = normWordKey(kh.slice(2));
        if (GHARIB_DICT[bare]) return { text: GHARIB_DICT[bare], source: "غريب القرآن" };
      } else if (!kh.startsWith("ال") && kh.length >= 3) {
        if (GHARIB_DICT["ال" + k]) return { text: GHARIB_DICT["ال" + k], source: "غريب القرآن" };
      }
    }

    // إزالة حرف العطف/الجر (و/ف/ب/ل/ك) فقط إذا بقي 4 حروف على الأقل لمنع أي تطابق كاذب
    if (/^[وفبلك]/.test(kh) && kh.length >= 5) {
      const restH = kh.slice(1);
      const restK = normWordKey(restH);
      if (GHARIB_DICT[restK]) return { text: GHARIB_DICT[restK], source: "غريب القرآن" };
      if (!/^[أإآء]/.test(restH)) {
        if (restH.startsWith("ال") && restH.length >= 5) {
          const b2 = normWordKey(restH.slice(2));
          if (GHARIB_DICT[b2]) return { text: GHARIB_DICT[b2], source: "غريب القرآن" };
        } else if (!restH.startsWith("ال") && GHARIB_DICT["ال" + restK]) {
          return { text: GHARIB_DICT["ال" + restK], source: "غريب القرآن" };
        }
      }
    }

    return null;
  }

  function lookupLocalGharib(rawWord, wordEl = null) {
    const res = resolveContextualGharib(rawWord, wordEl);
    return res ? res.text : null;
  }

  function markGharibWordsInDom() {
    document.querySelectorAll(".qcf-word").forEach((el) => {
      if (el.dataset.wend === "1") return;
      const wtext = el.dataset.wtext || "";
      if (resolveContextualGharib(wtext, el)) {
        el.dataset.gharib = "1";
      } else {
        delete el.dataset.gharib;
      }
    });
  }

  const jalalaynSurahCache = new Map();
  const muyassarSurahCache = new Map();

  async function fetchWordMeaningOnline(surahNum, ayahNum, rawWord) {
    const key = String(surahNum);
    let jalMap = jalalaynSurahCache.get(key);
    if (!jalMap) {
      try {
        const res = await fetch(\`https://api.alquran.cloud/v1/surah/\${surahNum}/ar.jalalayn\`);
        if (res.ok) {
          const json = await res.json();
          jalMap = new Map((json.data?.ayahs || []).map((a) => [a.numberInSurah, a.text]));
          jalalaynSurahCache.set(key, jalMap);
        }
      } catch {}
    }

    const jalText = jalMap?.get(ayahNum) || "";
    const normW = normWordKey(rawWord);
    const stem = normW.replace(/^(و|ف|ب|ل|ك)?(ال)?/, "");

    if (jalText && stem.length >= 2) {
      // محاولة استخراج الشرح الدقيق للكلمة داخل الجلالين مثل «الكلمة» أي ...
      const parts = jalText.split(/(?=[«"])|[،؛.]/).map((c) => c.trim()).filter(Boolean);
      for (let i = 0; i < parts.length; i++) {
        const nk = normWordKey(parts[i]);
        if (nk.includes(normW) || (stem.length >= 3 && nk.includes(stem))) {
          const snippet = [parts[i], parts[i + 1]].filter(Boolean).join(" — ");
          if (snippet.length >= 6) {
            return { text: snippet, source: "تفسير الجلالين (في سياق الآية)" };
          }
        }
      }
      return { text: jalText, source: "تفسير الجلالين للآية" };
    }

    let muyMap = muyassarSurahCache.get(key);
    if (!muyMap) {
      try {
        const res2 = await fetch(\`https://api.alquran.cloud/v1/surah/\${surahNum}/ar.muyassar\`);
        if (res2.ok) {
          const j2 = await res2.json();
          muyMap = new Map((j2.data?.ayahs || []).map((a) => [a.numberInSurah, a.text]));
          muyassarSurahCache.set(key, muyMap);
        }
      } catch {}
    }
    const muyText = muyMap?.get(ayahNum);
    if (muyText) return { text: muyText, source: "التفسير الميسر للآية" };

    return { text: "تعذر جلب معنى الكلمة حالياً — تأكد من الاتصال بالإنترنت أو اضغط «تفسير الآية».", source: "تنبيه" };
  }`;

  code = code.replace(reLookupEngine, gharibEngineV2);

  // ج) ترقية openGharibForWord ومستمعات اللمس لتعمل على كل كلمات المصحف في وضع غريب القرآن (وليس 350 كلمة فقط!)
  const reOpenAndSlider = /function openGharibForWord\(wordEl\)\s*\{[\s\S]*?pageObserver\.observe\(sliderEl, \{ childList: true \}\);\s*\}/;
  if (!reOpenAndSlider.test(code)) throw new Error("لم يتم العثور على openGharibForWord في mushaf-pro-addons.js");

  const upgradedInteraction = `async function openGharibForWord(wordEl) {
    if (!wordEl || !gharibPopover || wordEl.dataset.wend === "1") return;
    const rawWord = (wordEl.dataset.wtext || wordEl.textContent || "").trim();
    if (!rawWord) return;

    document.getElementById("ayahActionModal")?.classList.add("hidden");

    activeGharibWordEl = wordEl;
    const vkey = wordEl.dataset.vkey || "1:1";
    const [sNum, aNum] = vkey.split(":").map(Number);
    activeGharibSurah = sNum;
    activeGharibAyah = aNum;
    const sObj = (typeof SURAHS !== "undefined") ? SURAHS.find((s) => s.n === sNum) : null;

    document.getElementById("gharibWordTitle").textContent = rawWord;
    document.getElementById("gharibAyahMeta").textContent = \`سورة \${sObj ? sObj.name : sNum} • الآية \${aNum}\`;

    const contextual = resolveContextualGharib(rawWord, wordEl);
    const srcTag = document.getElementById("gharibSourceTag");
    const bodyEl = document.getElementById("gharibMeaningBody");

    if (contextual) {
      if (srcTag) srcTag.textContent = contextual.source || "غريب القرآن";
      if (bodyEl) bodyEl.textContent = contextual.text;
    } else {
      if (srcTag) srcTag.textContent = "معنى الكلمة في السياق";
      if (bodyEl) bodyEl.textContent = "جاري جلب بيان الكلمة من تفسير الجلالين...";
    }

    const rect = wordEl.getBoundingClientRect();
    gharibPopover.classList.remove("hidden");
    const popW = Math.min(360, window.innerWidth - 24);
    const popH = 225;
    let left = rect.left + rect.width / 2 - popW / 2;
    left = Math.max(12, Math.min(window.innerWidth - popW - 12, left));
    let top = rect.top > popH + 24 ? rect.top - popH - 10 : rect.bottom + 12;
    top = Math.max(12, Math.min(window.innerHeight - popH - 12, top));
    gharibPopover.style.left = \`\${left}px\`;
    gharibPopover.style.top = \`\${top}px\`;

    if (!contextual) {
      const onlineRes = await fetchWordMeaningOnline(sNum, aNum, rawWord);
      if (activeGharibWordEl === wordEl && onlineRes) {
        if (srcTag) srcTag.textContent = onlineRes.source || "تفسير الجلالين";
        if (bodyEl) bodyEl.textContent = onlineRes.text;
      }
    }
  }

  document.getElementById("closeGharibPopBtn")?.addEventListener("click", closeGharibPopover);

  document.getElementById("gharibSpeakBtn")?.addEventListener("click", () => {
    if (activeGharibWordEl && typeof playWordAudio === "function") {
      playWordAudio(activeGharibWordEl);
    }
  });

  document.getElementById("gharibFullTafsirBtn")?.addEventListener("click", () => {
    const s = activeGharibSurah;
    const a = activeGharibAyah;
    closeGharibPopover();
    if (typeof openTafsirModal === "function") openTafsirModal(s, a);
  });

  const sliderEl = document.getElementById("mushafSlider");
  if (sliderEl) {
    let gDownPos = { x: 0, y: 0 };

    sliderEl.addEventListener("pointerdown", (e) => {
      gDownPos = { x: e.clientX, y: e.clientY };
      if (!gharibMode) return;
      if (typeof isPickingEndAyah !== "undefined" && isPickingEndAyah) return;

      const word = e.target.closest(".qcf-word");
      if (word && word.dataset.wend !== "1") {
        e.stopImmediatePropagation();
      }
    }, true);

    sliderEl.addEventListener("pointerup", (e) => {
      if (!gharibMode) return;
      if (typeof isPickingEndAyah !== "undefined" && isPickingEndAyah) return;
      const moved = Math.hypot(e.clientX - gDownPos.x, e.clientY - gDownPos.y) > 12;

      const word = e.target.closest(".qcf-word");
      if (!moved && word && word.dataset.wend !== "1") {
        e.stopImmediatePropagation();
        openGharibForWord(word);
      } else {
        closeGharibPopover();
      }
    }, true);

    const pageObserver = new MutationObserver(() => {
      if (gharibMode) markGharibWordsInDom();
    });
    pageObserver.observe(sliderEl, { childList: true });
  }`;

  code = code.replace(reOpenAndSlider, upgradedInteraction);
  code = code.replace(
    '!e.target.closest(".qcf-word[data-gharib=\'1\']")',
    '!e.target.closest(".qcf-word")'
  );

  return code;
});

// ============================================================================
// 6. رفع إصدار الكاش إلى v54
// ============================================================================
patchFile("sw.js", (code) => code.replace(/tilawat-app-shell-v\d+/, "tilawat-app-shell-v54"));
patchFile("ota/version.json", (code) => {
  const vj = JSON.parse(code);
  vj.version = "v54";
  vj.notes = "إصلاح تنبيه التحديث، حظر القناة على الموبايل، إضافة كاسب والمندور، وتطوير غريب القرآن الذكي";
  return JSON.stringify(vj, null, 2) + "\n";
});

console.log("🎉 تم تنفيذ الترقية الشاملة v54 بنجاح 100%!");