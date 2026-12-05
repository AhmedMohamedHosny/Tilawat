import {
  DEFAULT_CHANNEL_CONFIG,
  subscribeChannelConfig,
  getKasebSurahUrl,
  getMandourSurahUrl,
  getObadaSurahUrl
} from "./channel-core.js";

const RM_PLAY = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5.5v13l11-6.5-11-6.5Z"/></svg>';
const RM_PAUSE = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
const RM_CHEVRON = '<svg class="rm-chev-svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>';
const RM_MOON = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
const RM_SEARCH = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>';
const RM_CLOCK = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>';
const RM_AVATAR_SVG = '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><radialGradient id="rmAvBg" cx="30%" cy="25%" r="75%"><stop offset="0%" stop-color="#174536"/><stop offset="68%" stop-color="#091f17"/><stop offset="100%" stop-color="#040e0a"/></radialGradient><linearGradient id="rmAvG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff0bc"/><stop offset="55%" stop-color="#e0be74"/><stop offset="100%" stop-color="#9e7325"/></linearGradient></defs><rect width="120" height="120" rx="60" fill="url(#rmAvBg)"/><g transform="translate(60 60)" fill="none" stroke="url(#rmAvG)" stroke-width="1.6" opacity="0.62"><rect x="-32" y="-32" width="64" height="64" rx="5"/><rect x="-32" y="-32" width="64" height="64" rx="5" transform="rotate(45)"/></g><path d="M55 40 A14 14 0 1 0 71 59 A11 11 0 1 1 55 40 Z" fill="#fdf1c6"/><path d="M40 78 C40 66, 50 61, 60 56 C70 61, 80 66, 80 78 Z" fill="url(#rmAvG)" fill-opacity="0.28" stroke="url(#rmAvG)" stroke-width="1.8"/></svg>';
const RM_EQ = '<svg class="rm-eq-svg" width="15" height="15" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><rect class="eq-b1" x="2" y="8" width="3" height="10" rx="1.5"/><rect class="eq-b2" x="8.5" y="3" width="3" height="15" rx="1.5"/><rect class="eq-b3" x="15" y="6" width="3" height="12" rx="1.5"/></svg>';

function fmtTime(s) {
  if (!isFinite(s) || s < 0) return "0:00";
  return Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
}

function esc(s) {
  return String(s || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
}

function normAr(s) {
  return String(s || "")
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/^(الشيخ|القارئ|الدكتور)\s+/g, "")
    .trim()
    .toLowerCase();
}

function getRamadan2027Countdown() {
  // 1 رمضان 1448 هـ الموافق تقريباً 18 فبراير 2027
  const target = new Date("2027-02-18T00:00:00+02:00").getTime();
  const diff = target - Date.now();
  if (diff <= 0) return { started: true, days: 0, hours: 0 };
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  return { started: false, days, hours };
}

function injectRamadan2027Styles() {
  if (document.getElementById("tilawatRamadan2027Styles")) return;
  const st = document.createElement("style");
  st.id = "tilawatRamadan2027Styles";
  st.textContent = [
    ".rm-page { direction: rtl; color: #f7f3e8; padding-bottom: 120px; }",
    ".rm-hero { position: relative; overflow: hidden; border-radius: 26px; padding: 26px 20px 22px; margin-bottom: 18px; background: radial-gradient(circle at 18% 12%, rgba(235,200,118,0.28) 0%, transparent 45%), radial-gradient(circle at 86% 85%, rgba(16,185,129,0.22) 0%, transparent 48%), linear-gradient(155deg, #102f25 0%, #071913 56%, #040c09 100%); border: 1px solid rgba(224,190,116,0.44); box-shadow: 0 22px 58px rgba(0,0,0,0.55); isolation: isolate; }",
    ".rm-hero-svg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: -1; }",
    ".rm-hero-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-bottom: 10px; }",
    ".rm-badge { display: inline-flex; align-items: center; gap: 7px; padding: 6px 14px; border-radius: 999px; background: rgba(231,201,128,0.16); border: 1px solid rgba(224,190,116,0.45); color: #f5df9f; font-size: 12px; font-weight: 800; }",
    ".rm-cd-pill { display: inline-flex; align-items: center; gap: 7px; padding: 6px 13px; border-radius: 999px; background: rgba(16,185,129,0.16); border: 1px solid rgba(52,211,153,0.4); color: #6ee7b7; font-size: 11.5px; font-weight: 800; }",
    ".rm-hero-title { font-family: 'Amiri', serif; font-size: clamp(27px, 5vw, 40px); line-height: 1.25; margin: 0 0 8px; background: linear-gradient(180deg, #fff9e6 0%, #e0be74 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }",
    ".rm-hero-sub { margin: 0; font-size: 13.5px; color: #bcd5ca; max-width: 610px; line-height: 1.75; }",
    ".rm-player-bar { display: none; align-items: center; gap: 12px; flex-wrap: wrap; padding: 13px 16px; border-radius: 20px; margin-bottom: 16px; background: linear-gradient(135deg, rgba(12,38,29,0.96), rgba(5,16,12,0.98)); border: 1px solid rgba(224,190,116,0.48); box-shadow: 0 14px 36px rgba(0,0,0,0.42); }",
    ".rm-player-bar.visible { display: flex; }",
    ".rm-pbtn { width: 42px; height: 42px; border-radius: 50%; border: none; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #e7c980, #be943d); color: #0b1812; flex-shrink: 0; }",
    ".rm-ptitle { font-weight: 800; font-size: 13.5px; color: #fff; }",
    ".rm-psub { font-size: 11.5px; color: #6ee7b7; }",
    ".rm-seek-wrap { flex: 1 1 180px; display: flex; align-items: center; gap: 8px; direction: ltr; }",
    ".rm-seek { flex: 1; accent-color: #e0be74; cursor: pointer; }",
    ".rm-time { font-size: 11px; color: #c7dad2; font-variant-numeric: tabular-nums; min-width: 36px; text-align: center; }",
    ".rm-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-bottom: 14px; }",
    ".rm-sec-heading { font-family: 'Amiri', serif; font-size: 23px; color: #e0be74; margin: 0; }",
    ".rm-search-wrap { position: relative; width: 265px; max-width: 100%; }",
    ".rm-search-wrap svg { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); color: #e0be74; opacity: 0.72; pointer-events: none; }",
    ".rm-search { width: 100%; padding: 9px 36px 9px 14px; border-radius: 14px; background: rgba(8,26,20,0.86); border: 1px solid rgba(224,190,116,0.28); color: #f7f3e8; font-family: inherit; font-size: 13px; outline: none; }",
    ".rm-search:focus { border-color: #e0be74; }",
    ".rm-reciters-stack { display: flex; flex-direction: column; gap: 12px; }",
    ".rm-rec-card { border-radius: 22px; background: linear-gradient(160deg, rgba(11,35,27,0.92), rgba(6,18,14,0.96)); border: 1px solid rgba(224,190,116,0.24); overflow: hidden; transition: border-color 0.22s ease, box-shadow 0.22s ease; }",
    ".rm-rec-card.is-open { border-color: rgba(224,190,116,0.58); box-shadow: 0 16px 40px rgba(0,0,0,0.42); }",
    ".rm-rec-trigger { width: 100%; padding: 15px 16px; border: none; background: transparent; color: inherit; font-family: inherit; cursor: pointer; display: flex; align-items: center; justify-content: space-between; gap: 12px; text-align: right; }",
    ".rm-rec-trigger:hover { background: rgba(224,190,116,0.05); }",
    ".rm-rec-main { display: flex; align-items: center; gap: 13px; min-width: 0; flex: 1; }",
    ".rm-rec-avatar { width: 58px; height: 58px; border-radius: 50%; overflow: hidden; position: relative; flex-shrink: 0; border: 2px solid rgba(224,190,116,0.58); background: #071d15; box-shadow: 0 6px 18px rgba(0,0,0,0.38); }",
    ".rm-rec-avatar img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: center 18%; z-index: 2; }",
    ".rm-rec-avatar svg { width: 100%; height: 100%; display: block; }",
    ".rm-rec-name { font-family: 'Amiri', serif; font-size: 22px; font-weight: 700; color: #fff; line-height: 1.25; }",
    ".rm-rec-title { font-size: 12px; color: #a7c3b7; margin-top: 2px; }",
    ".rm-rec-right { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }",
    ".rm-rec-status { padding: 5px 11px; border-radius: 999px; font-size: 11px; font-weight: 800; white-space: nowrap; }",
    ".rm-rec-status.has-items { background: rgba(16,185,129,0.16); border: 1px solid rgba(52,211,153,0.4); color: #6ee7b7; }",
    ".rm-rec-status.soon { background: rgba(224,190,116,0.14); border: 1px solid rgba(224,190,116,0.36); color: #f5df9f; }",
    ".rm-chev-wrap { width: 34px; height: 34px; border-radius: 50%; background: rgba(255,255,255,0.06); border: 1px solid rgba(224,190,116,0.28); color: #f4d88c; display: grid; place-items: center; transition: transform 0.25s ease, background 0.2s ease; }",
    ".rm-rec-card.is-open .rm-chev-wrap { transform: rotate(180deg); background: rgba(224,190,116,0.2); }",
    ".rm-rec-panel { display: none; padding: 0 16px 16px; border-top: 1px solid rgba(255,255,255,0.07); }",
    ".rm-rec-card.is-open .rm-rec-panel { display: block; animation: rmSlideDown 0.24s ease; }",
    "@keyframes rmSlideDown { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: translateY(0); } }",
    ".rm-tracks-list { display: flex; flex-direction: column; gap: 9px; margin-top: 12px; }",
    ".rm-track-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 14px; border-radius: 15px; background: rgba(4,16,12,0.78); border: 1px solid rgba(255,255,255,0.08); transition: border-color 0.2s ease; }",
    ".rm-track-row:hover { border-color: rgba(224,190,116,0.42); }",
    ".rm-track-row.is-active { border-color: #e0be74; background: rgba(224,190,116,0.13); }",
    ".rm-track-surah { font-size: 14.5px; font-weight: 800; color: #fff; }",
    ".rm-track-meta { font-size: 11.5px; color: #9ebcb0; margin-top: 3px; }",
    ".rm-mini-play { display: inline-flex; align-items: center; gap: 6px; padding: 8px 14px; border-radius: 12px; border: 1px solid rgba(224,190,116,0.42); background: rgba(224,190,116,0.14); color: #f7e2aa; font-family: inherit; font-size: 12px; font-weight: 800; cursor: pointer; flex-shrink: 0; }",
    ".rm-mini-play:hover, .rm-track-row.is-active .rm-mini-play { background: linear-gradient(135deg, #e7c980, #be943d); color: #0a1711; border-color: transparent; }",
    ".rm-soon-box { margin-top: 12px; padding: 20px 16px; border-radius: 16px; background: radial-gradient(circle at 50% 0%, rgba(224,190,116,0.14), rgba(4,16,12,0.74)); border: 1px dashed rgba(224,190,116,0.38); text-align: center; display: flex; flex-direction: column; align-items: center; gap: 7px; }",
    ".rm-soon-box svg { color: #f4d88c; opacity: 0.9; }",
    ".rm-soon-title { font-family: 'Amiri', serif; font-size: 20px; font-weight: 700; color: #f5df9f; }",
    ".rm-soon-sub { font-size: 12.5px; color: #b5cfc3; max-width: 420px; line-height: 1.6; }",
    ".rm-eq-svg rect { transform-origin: bottom; animation: rmEq 0.9s ease-in-out infinite alternate; }",
    ".rm-eq-svg .eq-b2 { animation-delay: 0.25s; }",
    ".rm-eq-svg .eq-b3 { animation-delay: 0.5s; }",
    "@keyframes rmEq { 0% { transform: scaleY(0.35); } 100% { transform: scaleY(1); } }",
    "@media (max-width: 520px) { .rm-rec-avatar { width: 48px; height: 48px; } .rm-rec-name { font-size: 19px; } .rm-rec-status { display: none; } }"
  ].join("\n");
  document.head.appendChild(st);
}

function initRamadaniyat2027() {
  const pageRoot = document.getElementById("ramadaniyatPageRoot");
  if (!pageRoot) return;
  injectRamadan2027Styles();

  let enabled = true;
  let headline = DEFAULT_CHANNEL_CONFIG.ramadaniyatHeadline || "انتظروا تلاوات رمضان 2027 (1448 هـ) الحصرية";
  let reciters = Array.isArray(DEFAULT_CHANNEL_CONFIG.ramadaniyatReciters)
    ? [...DEFAULT_CHANNEL_CONFIG.ramadaniyatReciters]
    : [];
  let tracks = [];
  let searchQuery = "";
  let openReciterIds = new Set();
  let activeTrackId = null;
  let activeTrackObj = null;

  const rmAudio = new Audio();
  rmAudio.preload = "none";

  function buildReciterGroups() {
    const groups = reciters.map((r, idx) => ({
      id: r.id || "rm_rec_" + idx,
      name: r.name || "قارئ من منصة تلاوات",
      title: r.title || "تلاوات رمضانية حصرية • موسم 2027",
      avatar: r.avatar || "",
      tracks: []
    }));

    // ربط كل تلاوة بالقارئ المناسب (عن طريق reciterId أو تطابق الاسم)
    tracks.forEach((tr, idx) => {
      const normalizedTrack = {
        id: tr.id || "rm_tr_" + idx,
        day: Number(tr.day || tr.dayNum || idx + 1),
        hijriDate: tr.hijriDate || "",
        gregorianDate: tr.gregorianDate || tr.gregDate || "",
        releaseTime: tr.releaseTime || "",
        reciterId: tr.reciterId || "",
        reciterName: tr.reciterName || "",
        surahName: tr.surahName || "تلاوة رمضانية",
        note: tr.note || "",
        audioUrl: tr.audioUrl || ""
      };
      if (!normalizedTrack.audioUrl) return;

      let target = groups.find((g) => normalizedTrack.reciterId && g.id === normalizedTrack.reciterId);
      if (!target && normalizedTrack.reciterName) {
        const tn = normAr(normalizedTrack.reciterName);
        target = groups.find((g) => normAr(g.name) === tn || normAr(g.name).includes(tn) || tn.includes(normAr(g.name)));
      }
      if (!target && normalizedTrack.reciterName) {
        target = {
          id: "rm_auto_" + groups.length,
          name: normalizedTrack.reciterName,
          title: "تلاوات رمضانية مختارة",
          avatar: "",
          tracks: []
        };
        groups.push(target);
      }
      if (target) target.tracks.push(normalizedTrack);
    });

    groups.forEach((g) => g.tracks.sort((a, b) => a.day - b.day));
    return groups;
  }

  async function playRamadanTrack(track, reciterName) {
    if (!track || !track.audioUrl) return;
    if (activeTrackId === track.id && !rmAudio.paused) {
      rmAudio.pause();
      renderPage();
      return;
    }
    const mainAudio = document.getElementById("audioElement");
    if (mainAudio && !mainAudio.paused) mainAudio.pause();

    let finalUrl = track.audioUrl;
    if (finalUrl.startsWith("resolve:") || finalUrl.includes("ahmed-kaseb-quran") || finalUrl.includes("ahmed-alsaeed-mandour")) {
      if (typeof window.showToast === "function") window.showToast("⏳ جاري تجهيز رابط التلاوة...");
      if (finalUrl.startsWith("resolve:kaseb:") || finalUrl.includes("ahmed-kaseb-quran")) {
        finalUrl = await getKasebSurahUrl(Number(finalUrl.split(":")[2]) || 18);
      } else if (finalUrl.startsWith("resolve:mandour:") || finalUrl.includes("ahmed-alsaeed-mandour")) {
        finalUrl = await getMandourSurahUrl(Number(finalUrl.split(":")[2]) || 12);
      } else if (finalUrl.startsWith("resolve:obada:")) {
        finalUrl = await getObadaSurahUrl(Number(finalUrl.split(":")[2]) || 12);
      }
      track.audioUrl = finalUrl;
    }

    if (activeTrackId !== track.id || rmAudio.src !== finalUrl) {
      activeTrackId = track.id;
      activeTrackObj = { ...track, reciterName: reciterName || track.reciterName };
      rmAudio.src = finalUrl;
    }
    rmAudio.play().catch(() => {
      if (typeof window.showToast === "function") window.showToast("تعذر تشغيل التلاوة — تحقق من الاتصال بالإنترنت.");
    });
    if ("mediaSession" in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: track.surahName + " • رمضانيات تلاوات",
        artist: reciterName || track.reciterName || "رمضانيات 2027",
        album: track.hijriDate || "رمضان 1448 هـ"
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
  rmAudio.addEventListener("pause", renderPage);
  rmAudio.addEventListener("play", renderPage);
  rmAudio.addEventListener("ended", renderPage);

  function renderPage() {
    if (!enabled) {
      pageRoot.innerHTML = '<div class="rm-page"><div class="rm-hero" style="text-align:center;"><h2 class="rm-hero-title">انتظروا موسم رمضانيات 2027 قريباً</h2><p class="rm-hero-sub" style="margin:0 auto;">سيتم افتتاح مكتبة التلاوات الرمضانية الحصرية قريباً بإذن الله.</p></div></div>';
      return;
    }

    const groups = buildReciterGroups();
    const q = searchQuery.trim().toLowerCase();
    const filteredGroups = groups.filter((g) => {
      if (!q) return true;
      return (
        g.name.toLowerCase().includes(q) ||
        g.title.toLowerCase().includes(q) ||
        g.tracks.some((t) => (t.surahName || "").toLowerCase().includes(q) || (t.note || "").toLowerCase().includes(q))
      );
    });

    const cd = getRamadan2027Countdown();
    const cdText = cd.started ? "رمضان مبارك 1448 هـ" : ("متبقي " + cd.days + " يوم على رمضان 2027");
    const isPlaying = !rmAudio.paused;
    const tracksById = new Map();
    groups.forEach((g) => g.tracks.forEach((t) => tracksById.set(t.id, { track: t, reciterName: g.name })));

    pageRoot.innerHTML = [
      '<div class="rm-page">',
      '  <div class="rm-hero">',
      '    <svg class="rm-hero-svg" viewBox="0 0 900 340" preserveAspectRatio="xMidYMax slice" aria-hidden="true">',
      '      <defs>',
      '        <radialGradient id="rmGoldH27" cx="16%" cy="18%" r="44%"><stop offset="0%" stop-color="#f2d58b" stop-opacity="0.34"/><stop offset="55%" stop-color="#e0be74" stop-opacity="0.08"/><stop offset="100%" stop-color="#e0be74" stop-opacity="0"/></radialGradient>',
      '        <linearGradient id="rmMosq27" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e7c980" stop-opacity="0.3"/><stop offset="100%" stop-color="#05140e" stop-opacity="0.08"/></linearGradient>',
      '      </defs>',
      '      <rect width="900" height="340" fill="url(#rmGoldH27)"/>',
      '      <g fill="#f5df9f" opacity="0.62">',
      '        <path d="M115 44a24 24 0 1 0 22 32 18 18 0 1 1-22-32Z"/>',
      '        <circle cx="230" cy="46" r="1.6"/><circle cx="370" cy="32" r="1.2"/><circle cx="520" cy="48" r="1.5"/><circle cx="690" cy="36" r="1.4"/><circle cx="790" cy="56" r="1.8"/>',
      '        <line x1="74" y1="0" x2="74" y2="50" stroke="#e0be74" stroke-width="1.2" opacity="0.65"/>',
      '        <path d="M68 50h12l4 11-4 14H68l-4-14 4-11Z" fill="#e7c980" fill-opacity="0.38" stroke="#f5df9f" stroke-width="1"/>',
      '      </g>',
      '      <g fill="url(#rmMosq27)" stroke="#e0be74" stroke-opacity="0.24" stroke-width="1.1">',
      '        <rect x="44" y="138" width="18" height="202"/><path d="M40 138 L53 96 L66 138 Z"/>',
      '        <path d="M98 248 C98 158, 168 122, 206 88 C244 122, 314 158, 314 248 Z"/><line x1="206" y1="70" x2="206" y2="89"/><circle cx="206" cy="66" r="4" fill="#e7c980" fill-opacity="0.55"/>',
      '        <path d="M326 260 C326 208, 366 184, 394 168 C422 184, 462 208, 462 260 Z"/>',
      '        <rect x="760" y="150" width="15" height="190" opacity="0.65"/><path d="M756 150 L767.5 116 L779 150 Z" opacity="0.65"/>',
      '        <rect x="0" y="248" width="900" height="92" fill="#04110c" fill-opacity="0.58" stroke="none"/>',
      '      </g>',
      '    </svg>',
      '    <div class="rm-hero-top">',
      '      <div class="rm-badge">' + RM_MOON + '<span>رمضانيات تلاوات • موسم 2027</span></div>',
      '      <span class="rm-cd-pill">' + esc(cdText) + '</span>',
      '    </div>',
      '    <h2 class="rm-hero-title">' + esc(headline) + '</h2>',
      '    <p class="rm-hero-sub">اضغط على أي قارئ أو السهم بجانبه لاستعراض تلاواته الرمضانية الحصرية، وتُحدّث القائمة تلقائياً مع كل تلاوة جديدة يُضيفها المشرف.</p>',
      '  </div>',
      '  <div class="rm-player-bar ' + (activeTrackObj ? "visible" : "") + '" id="rmEmbeddedPlayer">',
      '    <button type="button" class="rm-pbtn" id="rmBarToggleBtn">' + (isPlaying ? RM_PAUSE : RM_PLAY) + '</button>',
      '    <div><div class="rm-ptitle">' + esc(activeTrackObj ? activeTrackObj.reciterName : "") + '</div><div class="rm-psub">' + esc(activeTrackObj ? activeTrackObj.surahName : "") + '</div></div>',
      '    <div class="rm-seek-wrap">',
      '      <span class="rm-time" id="rmCurTime">' + fmtTime(rmAudio.currentTime) + '</span>',
      '      <input type="range" class="rm-seek" id="rmPlayerSeek" min="0" max="100" step="0.2" value="' + (rmAudio.duration ? (rmAudio.currentTime / rmAudio.duration) * 100 : 0) + '" />',
      '      <span class="rm-time" id="rmDurTime">' + fmtTime(rmAudio.duration) + '</span>',
      '    </div>',
      '  </div>',
      '  <div class="rm-toolbar">',
      '    <h3 class="rm-sec-heading">قراء رمضانيات 2027 (' + filteredGroups.length + ')</h3>',
      '    <div class="rm-search-wrap">' + RM_SEARCH + '<input type="search" class="rm-search" id="rmSearchInput" value="' + esc(searchQuery) + '" placeholder="ابحث باسم القارئ أو السورة..." /></div>',
      '  </div>',
      '  <div class="rm-reciters-stack">',
      filteredGroups.length
        ? filteredGroups.map((g) => {
            const isOpen = openReciterIds.has(g.id) || (q.length > 0 && g.tracks.length > 0);
            const hasTracks = g.tracks.length > 0;
            const avatarInner = (g.avatar ? '<img src="' + esc(g.avatar) + '" alt="' + esc(g.name) + '" onerror="this.remove()" />' : "") + RM_AVATAR_SVG;
            const panelInner = hasTracks
              ? '<div class="rm-tracks-list">' + g.tracks.map((tr) => {
                  const isAct = activeTrackId === tr.id;
                  const playingThis = isAct && !rmAudio.paused;
                  const metaParts = [];
                  if (tr.day) metaParts.push("اليوم " + tr.day);
                  if (tr.hijriDate) metaParts.push(tr.hijriDate);
                  if (tr.note) metaParts.push(tr.note);
                  return '<div class="rm-track-row ' + (isAct ? "is-active" : "") + '">' +
                    '<div style="min-width:0; flex:1;"><div class="rm-track-surah">' + esc(tr.surahName) + '</div><div class="rm-track-meta">' + esc(metaParts.join(" • ") || "تلاوة رمضانية مختارة") + '</div></div>' +
                    '<button type="button" class="rm-mini-play" data-rm-track="' + esc(tr.id) + '">' + (playingThis ? RM_EQ : RM_PLAY) + '<span>' + (playingThis ? "إيقاف" : "استماع") + '</span></button>' +
                  '</div>';
                }).join("") + '</div>'
              : '<div class="rm-soon-box">' + RM_CLOCK + '<div class="rm-soon-title">ستُضاف تلاوات هذا القارئ قريباً</div><div class="rm-soon-sub">انتظروا أندى التلاوات الحصرية بصوت ' + esc(g.name) + ' في موسم رمضان 2027 بإذن الله.</div></div>';

            return '<article class="rm-rec-card ' + (isOpen ? "is-open" : "") + '">' +
              '<button type="button" class="rm-rec-trigger" data-rm-toggle-rec="' + esc(g.id) + '" aria-expanded="' + (isOpen ? "true" : "false") + '">' +
                '<div class="rm-rec-main">' +
                  '<div class="rm-rec-avatar">' + avatarInner + '</div>' +
                  '<div style="min-width:0;"><div class="rm-rec-name">' + esc(g.name) + '</div><div class="rm-rec-title">' + esc(g.title) + '</div></div>' +
                '</div>' +
                '<div class="rm-rec-right">' +
                  '<span class="rm-rec-status ' + (hasTracks ? "has-items" : "soon") + '">' + (hasTracks ? (g.tracks.length + " تلاوة متاحة") : "قريباً • 2027") + '</span>' +
                  '<span class="rm-chev-wrap">' + RM_CHEVRON + '</span>' +
                '</div>' +
              '</button>' +
              '<div class="rm-rec-panel">' + panelInner + '</div>' +
            '</article>';
          }).join("")
        : '<div class="rm-soon-box">' + RM_CLOCK + '<div class="rm-soon-title">انتظروا قراء وتلاوات رمضان 2027</div><div class="rm-soon-sub">سيتم إضافة القراء وتلاواتهم الحصرية قريباً من قِبل إدارة منصة تلاوات.</div></div>',
      '  </div>',
      '</div>'
    ].join("");

    pageRoot.querySelectorAll("[data-rm-toggle-rec]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const rid = btn.dataset.rmToggleRec;
        if (openReciterIds.has(rid)) openReciterIds.delete(rid);
        else openReciterIds.add(rid);
        renderPage();
      });
    });

    pageRoot.querySelectorAll("[data-rm-track]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const entry = tracksById.get(btn.dataset.rmTrack);
        if (entry) playRamadanTrack(entry.track, entry.reciterName);
      });
    });

    document.getElementById("rmBarToggleBtn")?.addEventListener("click", () => {
      if (activeTrackObj) playRamadanTrack(activeTrackObj, activeTrackObj.reciterName);
    });
    document.getElementById("rmPlayerSeek")?.addEventListener("input", (e) => {
      if (rmAudio.duration) rmAudio.currentTime = (Number(e.target.value) / 100) * rmAudio.duration;
    });

    const sInp = document.getElementById("rmSearchInput");
    if (sInp) {
      sInp.addEventListener("input", (e) => {
        searchQuery = e.target.value;
        renderPage();
        const nextInp = document.getElementById("rmSearchInput");
        if (nextInp) { nextInp.focus(); nextInp.setSelectionRange(searchQuery.length, searchQuery.length); }
      });
    }
  }

  renderPage();
  try {
    subscribeChannelConfig((cfg) => {
      if (typeof cfg?.ramadaniyatEnabled === "boolean") enabled = cfg.ramadaniyatEnabled;
      if (cfg?.ramadaniyatHeadline) headline = cfg.ramadaniyatHeadline;
      if (Array.isArray(cfg?.ramadaniyatReciters)) reciters = cfg.ramadaniyatReciters;
      if (Array.isArray(cfg?.ramadaniyatList)) tracks = cfg.ramadaniyatList;
      renderPage();
    });
  } catch {}
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initRamadaniyat2027);
else initRamadaniyat2027();
