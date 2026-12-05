import { subscribeChannelConfig } from "./channel-core.js";

const DEFAULT_RAMADANIYAT = [
  { day: 1, hijriDate: "1 رمضان 1448 هـ", gregorianDate: "الخميس 18 فبراير 2027", releaseTime: "05:30 م", reciterName: "الشيخ محمد رفعت", surahName: "سورة مريم والطارق", note: "تلاوة نادرة خاشعة من روائع الإذاعة المصرية في افتتاح الشهر الكريم.", audioUrl: "https://server14.mp3quran.net/refat/019.mp3" },
  { day: 2, hijriDate: "2 رمضان 1448 هـ", gregorianDate: "الجمعة 19 فبراير 2027", releaseTime: "05:30 م", reciterName: "القارئ أحمد كاسب", surahName: "سورة الكهف", note: "تلاوة هادئة تملأ القلب سكينة في ليلة الجمعة المباركة.", audioUrl: "https://archive.org/download/ahmed-kaseb-quran/018.mp3" },
  { day: 3, hijriDate: "3 رمضان 1448 هـ", gregorianDate: "السبت 20 فبراير 2027", releaseTime: "05:30 م", reciterName: "الشيخ محمد عبادة", surahName: "سورة يوسف", note: "أداء خاشع متقن من المصحف المرتل.", audioUrl: "https://archive.org/download/z02402xxxxxxxxxxx/012.mp3" }
];

const RM_PLAY = '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M7 5.5v13l11-6.5-11-6.5Z"/></svg>';
const RM_PAUSE = '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
const RM_MOON = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';

function fmtTime(s) {
  if (!isFinite(s) || s < 0) return "0:00";
  return Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
}

function injectRamadanStyles() {
  if (document.getElementById("tilawatRamadanProStyles")) return;
  const st = document.createElement("style");
  st.id = "tilawatRamadanProStyles";
  st.textContent = `
    .rm-page { direction: rtl; color: #f7f3e8; padding-bottom: 110px; }
    .rm-hero { position: relative; overflow: hidden; border-radius: 28px; padding: 26px 20px 22px; margin-bottom: 18px; background: radial-gradient(circle at 18% 12%, rgba(235,200,118,0.28) 0%, transparent 45%), radial-gradient(circle at 86% 85%, rgba(16,185,129,0.2) 0%, transparent 48%), linear-gradient(155deg, #102f25 0%, #071913 55%, #040c09 100%); border: 1px solid rgba(224,190,116,0.42); box-shadow: 0 24px 60px rgba(0,0,0,0.58); isolation: isolate; }
    .rm-hero-svg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: -1; }
    .rm-badge { display: inline-flex; align-items: center; gap: 7px; padding: 6px 14px; border-radius: 999px; background: rgba(231,201,128,0.16); border: 1px solid rgba(224,190,116,0.45); color: #f5df9f; font-size: 12px; font-weight: 800; margin-bottom: 12px; }
    .rm-hero-title { font-family: "Amiri", serif; font-size: clamp(28px, 5vw, 40px); line-height: 1.2; margin: 0 0 8px; background: linear-gradient(180deg, #fff9e6 0%, #e0be74 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    .rm-hero-sub { margin: 0 0 18px; font-size: 13.5px; color: #b9d2c7; max-width: 560px; line-height: 1.7; }
    .rm-spotlight { position: relative; z-index: 2; padding: 18px; border-radius: 22px; background: rgba(5,18,14,0.74); border: 1px solid rgba(224,190,116,0.34); backdrop-filter: blur(12px); display: grid; grid-template-columns: 1fr auto; gap: 16px; align-items: center; }
    @media (max-width: 640px) { .rm-spotlight { grid-template-columns: 1fr; } }
    .rm-spot-meta { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 8px; font-size: 11.5px; color: #e0be74; font-weight: 700; }
    .rm-spot-pill { padding: 3px 10px; border-radius: 999px; background: rgba(224,190,116,0.14); border: 1px solid rgba(224,190,116,0.28); }
    .rm-spot-reciter { font-family: "Amiri", serif; font-size: 26px; font-weight: 700; color: #fff; margin: 0 0 4px; }
    .rm-spot-surah { font-size: 14px; color: #6ee7b7; font-weight: 800; margin-bottom: 6px; }
    .rm-spot-note { font-size: 12.5px; color: #b6ccc2; line-height: 1.65; margin: 0; }
    .rm-play-cta { display: inline-flex; align-items: center; justify-content: center; gap: 9px; padding: 13px 22px; border-radius: 16px; border: none; cursor: pointer; background: linear-gradient(135deg, #ead08c, #be923b); color: #0a1711; font-family: inherit; font-size: 13.5px; font-weight: 900; box-shadow: 0 12px 28px rgba(224,190,116,0.3); transition: all 0.2s ease; white-space: nowrap; }
    .rm-play-cta:hover { transform: translateY(-2px); filter: brightness(1.06); }
    .rm-play-cta.is-playing { background: linear-gradient(135deg, #34d399, #059669); color: #03150e; }
    .rm-player-bar { display: none; align-items: center; gap: 12px; flex-wrap: wrap; padding: 14px 16px; border-radius: 20px; margin-bottom: 18px; background: linear-gradient(135deg, rgba(12,38,29,0.94), rgba(5,16,12,0.96)); border: 1px solid rgba(224,190,116,0.42); }
    .rm-player-bar.visible { display: flex; }
    .rm-pbtn { width: 42px; height: 42px; border-radius: 50%; border: none; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #e7c980, #be943d); color: #0b1812; flex-shrink: 0; }
    .rm-ptitle { font-weight: 800; font-size: 13.5px; color: #fff; }
    .rm-psub { font-size: 11.5px; color: #6ee7b7; }
    .rm-seek-wrap { flex: 1 1 180px; display: flex; align-items: center; gap: 8px; direction: ltr; }
    .rm-seek { flex: 1; accent-color: #e0be74; cursor: pointer; }
    .rm-time { font-size: 11px; color: #c7dad2; font-variant-numeric: tabular-nums; min-width: 36px; text-align: center; }
    .rm-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-bottom: 14px; }
    .rm-sec-heading { font-family: "Amiri", serif; font-size: 22px; color: #e0be74; margin: 0; }
    .rm-search { padding: 9px 14px; border-radius: 14px; width: 240px; max-width: 100%; background: rgba(8,26,20,0.85); border: 1px solid rgba(224,190,116,0.28); color: #f7f3e8; font-family: inherit; font-size: 13px; outline: none; }
    .rm-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(265px, 1fr)); gap: 12px; }
    .rm-card { padding: 16px; border-radius: 20px; background: linear-gradient(160deg, rgba(11,35,27,0.88), rgba(6,18,14,0.94)); border: 1px solid rgba(255,255,255,0.09); transition: all 0.2s ease; display: flex; flex-direction: column; gap: 8px; }
    .rm-card:hover { transform: translateY(-3px); border-color: rgba(224,190,116,0.45); }
    .rm-card.is-active { border-color: #e0be74; background: linear-gradient(160deg, rgba(224,190,116,0.16), rgba(6,22,17,0.94)); }
    .rm-card-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .rm-day-tag { padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 800; background: rgba(224,190,116,0.16); color: #f5df9f; border: 1px solid rgba(224,190,116,0.3); }
    .rm-date-sm { font-size: 11px; color: #9eb9ad; }
    .rm-card-reciter { font-family: "Amiri", serif; font-size: 20px; font-weight: 700; color: #fff; }
    .rm-card-surah { font-size: 13px; color: #6ee7b7; font-weight: 700; }
    .rm-card-note { font-size: 12px; color: #a7c0b5; line-height: 1.6; flex: 1; }
    .rm-card-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-top: 8px; border-top: 1px solid rgba(255,255,255,0.07); }
    .rm-mini-play { display: inline-flex; align-items: center; gap: 6px; padding: 7px 14px; border-radius: 12px; border: 1px solid rgba(224,190,116,0.42); background: rgba(224,190,116,0.14); color: #f7e2aa; font-family: inherit; font-size: 12px; font-weight: 800; cursor: pointer; }
    .rm-mini-play:hover, .rm-card.is-active .rm-mini-play { background: linear-gradient(135deg, #e7c980, #be943d); color: #0a1711; border-color: transparent; }
    .rm-tv-pill { position: fixed; bottom: 52px; right: 16px; z-index: 42; max-width: 310px; padding: 12px 15px; border-radius: 18px; direction: rtl; background: rgba(6,22,17,0.88); border: 1px solid rgba(224,190,116,0.45); backdrop-filter: blur(12px); color: #f7f3e8; }
  `;
  document.head.appendChild(st);
}

function initRamadaniyatPro() {
  injectRamadanStyles();
  const pageRoot = document.getElementById("ramadaniyatPageRoot");
  const isTvPage = Boolean(document.getElementById("tvStage")) && !pageRoot;
  let items = [...DEFAULT_RAMADANIYAT];
  let enabled = true;
  let searchQuery = "";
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
    rmAudio.play().catch(() => { if (typeof window.showToast === "function") window.showToast("تعذر تشغيل التلاوة — تحقق من الرابط."); });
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
    const filtered = items.map((item, idx) => ({ item, idx })).filter(({ item }) =>
      !q || (item.reciterName || "").toLowerCase().includes(q) || (item.surahName || "").toLowerCase().includes(q) || (item.hijriDate || "").toLowerCase().includes(q)
    );
    const curItem = activeIndex >= 0 ? items[activeIndex] : null;
    const isPlaying = !rmAudio.paused;

    pageRoot.innerHTML = `
      <div class="rm-page">
        <div class="rm-hero">
          <svg class="rm-hero-svg" viewBox="0 0 900 360" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
            <defs>
              <radialGradient id="rmGoldHalo" cx="15%" cy="18%" r="42%"><stop offset="0%" stop-color="#f2d58b" stop-opacity="0.34"/><stop offset="55%" stop-color="#e0be74" stop-opacity="0.08"/><stop offset="100%" stop-color="#e0be74" stop-opacity="0"/></radialGradient>
              <linearGradient id="rmMosqueGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e7c980" stop-opacity="0.28"/><stop offset="100%" stop-color="#05140e" stop-opacity="0.06"/></linearGradient>
            </defs>
            <rect width="900" height="360" fill="url(#rmGoldHalo)"/>
            <g fill="#f5df9f" opacity="0.58">
              <path d="M115 44a24 24 0 1 0 22 32 18 18 0 1 1-22-32Z"/>
              <circle cx="210" cy="48" r="1.6"/><circle cx="320" cy="34" r="1.2"/><circle cx="465" cy="52" r="1.4"/><circle cx="620" cy="36" r="1.3"/><circle cx="770" cy="58" r="1.7"/>
              <line x1="78" y1="0" x2="78" y2="52" stroke="#e0be74" stroke-width="1.2" opacity="0.6"/>
              <path d="M72 52h12l4 10-4 14H72l-4-14 4-10Z" fill="#e7c980" fill-opacity="0.35" stroke="#f5df9f" stroke-width="1"/>
            </g>
            <g fill="url(#rmMosqueGrad)" stroke="#e0be74" stroke-opacity="0.2" stroke-width="1">
              <rect x="44" y="138" width="18" height="222"/><path d="M40 138 L53 96 L66 138 Z"/><line x1="53" y1="80" x2="53" y2="96"/>
              <path d="M98 250 C98 158, 168 122, 206 88 C244 122, 314 158, 314 250 Z"/><line x1="206" y1="70" x2="206" y2="89"/><circle cx="206" cy="66" r="4" fill="#e7c980" fill-opacity="0.5"/>
              <path d="M320 262 C320 208, 360 185, 388 168 C416 185, 456 208, 456 262 Z"/>
              <rect x="478" y="168" width="14" height="192" opacity="0.72"/><path d="M474 168 L485 134 L496 168 Z" opacity="0.72"/>
              <path d="M518 272 C518 228, 550 210, 574 198 C598 210, 630 228, 630 272 Z" opacity="0.65"/>
              <rect x="0" y="250" width="900" height="110" fill="#04110c" fill-opacity="0.52" stroke="none"/>
            </g>
          </svg>
          <div class="rm-badge">${RM_MOON}<span>رمضانيات تلاوات • السلسلة اليومية</span></div>
          <h2 class="rm-hero-title">نفحات قرآنية مختارة لليالي رمضان</h2>
          <p class="rm-hero-sub">تلاوات يومية منتقاة بعناية من روائع القراء، متجددة يومياً ومرتبطة مباشرة بلوحة إدارة منصة تلاوات.</p>
          <div class="rm-spotlight">
            <div>
              <div class="rm-spot-meta">
                <span class="rm-spot-pill">تلاوة اليوم المختارة</span>
                <span>${featured.hijriDate || ""}</span>
                ${featured.gregorianDate ? `<span>• ${featured.gregorianDate}</span>` : ""}
                ${featured.releaseTime ? `<span>• موعد النشر: ${featured.releaseTime}</span>` : ""}
              </div>
              <h3 class="rm-spot-reciter">${featured.reciterName || ""}</h3>
              <div class="rm-spot-surah">${featured.surahName || ""}</div>
              ${featured.note ? `<p class="rm-spot-note">${featured.note}</p>` : ""}
            </div>
            <button type="button" class="rm-play-cta ${isFeatPlaying ? "is-playing" : ""}" data-rm-play="0">
              ${isFeatPlaying ? RM_PAUSE : RM_PLAY}<span>${isFeatPlaying ? "إيقاف التلاوة" : "استمع لتلاوة اليوم"}</span>
            </button>
          </div>
        </div>

        <div class="rm-player-bar ${curItem ? "visible" : ""}" id="rmEmbeddedPlayer">
          <button type="button" class="rm-pbtn" id="rmBarToggleBtn">${isPlaying ? RM_PAUSE : RM_PLAY}</button>
          <div><div class="rm-ptitle">${curItem?.reciterName || ""}</div><div class="rm-psub">${curItem?.surahName || ""} • ${curItem?.hijriDate || ""}</div></div>
          <div class="rm-seek-wrap">
            <span class="rm-time" id="rmCurTime">${fmtTime(rmAudio.currentTime)}</span>
            <input type="range" class="rm-seek" id="rmPlayerSeek" min="0" max="100" step="0.2" value="${rmAudio.duration ? (rmAudio.currentTime / rmAudio.duration) * 100 : 0}" />
            <span class="rm-time" id="rmDurTime">${fmtTime(rmAudio.duration)}</span>
          </div>
        </div>

        <div class="rm-toolbar">
          <h3 class="rm-sec-heading">جدول تلاوات رمضان (${items.length})</h3>
          <input type="search" class="rm-search" id="rmSearchInput" value="${searchQuery.replace(/"/g, "&quot;")}" placeholder="ابحث باسم القارئ أو السورة..." />
        </div>

        <div class="rm-grid">
          ${filtered.map(({ item, idx }) => {
            const playingThis = activeIndex === idx && !rmAudio.paused;
            return `
              <article class="rm-card ${activeIndex === idx ? "is-active" : ""}">
                <div class="rm-card-top"><span class="rm-day-tag">اليوم ${item.day || (idx + 1)}</span><span class="rm-date-sm">${item.hijriDate || ""}</span></div>
                <div class="rm-card-reciter">${item.reciterName || ""}</div>
                <div class="rm-card-surah">${item.surahName || ""}</div>
                <div class="rm-card-note">${item.note || "تلاوة رمضانية مختارة من منصة تلاوات."}</div>
                <div class="rm-card-foot">
                  <span class="rm-date-sm">${item.releaseTime ? "النشر: " + item.releaseTime : (item.gregorianDate || "")}</span>
                  <button type="button" class="rm-mini-play" data-rm-play="${idx}">${playingThis ? RM_PAUSE : RM_PLAY}<span>${playingThis ? "إيقاف" : "استماع"}</span></button>
                </div>
              </article>`;
          }).join("")}
        </div>
      </div>
    `;

    pageRoot.querySelectorAll("[data-rm-play]").forEach((b) => b.addEventListener("click", () => playItem(Number(b.dataset.rmPlay))));
    document.getElementById("rmBarToggleBtn")?.addEventListener("click", () => { if (activeIndex >= 0) playItem(activeIndex); });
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
    el.innerHTML = `<div style="font-size:11px;color:#e0be74;font-weight:800;">رمضانيات تلاوات • ${today.hijriDate || ""}</div><div style="font-family:'Amiri',serif;font-size:18px;font-weight:700;">${today.reciterName || ""}</div><div style="font-size:12px;color:#6ee7b7;">${today.surahName || ""}</div>`;
  }

  if (pageRoot) renderPage();
  if (isTvPage) renderTvBadge();
  try {
    subscribeChannelConfig((cfg) => {
      if (typeof cfg?.ramadaniyatEnabled === "boolean") enabled = cfg.ramadaniyatEnabled;
      if (Array.isArray(cfg?.ramadaniyatList) && cfg.ramadaniyatList.length) items = cfg.ramadaniyatList;
      if (pageRoot) renderPage();
      if (isTvPage) renderTvBadge();
    });
  } catch {}
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initRamadaniyatPro);
else initRamadaniyatPro();
