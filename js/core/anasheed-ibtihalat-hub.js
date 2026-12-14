// js/core/anasheed-ibtihalat-hub.js — v179: مكتبة الأناشيد والابتهالات العالمية (16 منشداً ومبتهلاً + بحث حي في Archive.org + تشغيل بالمشغّل العائم + مفضلة + تحميل MP3)
(function () {
  "use strict";
  if (window.__TILAWAT_ANASHEED_HUB_V179__) return;
  window.__TILAWAT_ANASHEED_HUB_V179__ = true;

  const CACHE_KEY = "tilawat_anasheed_archive_cache_v1";
  const FAV_KEY = "tilawat_anasheed_favs_v1";
  const CACHE_TTL_MS = 14 * 24 * 3600 * 1000;
  const API_BASE = (location.hostname === "tilawat-quran-eight.vercel.app" || location.hostname.endsWith(".vercel.app"))
    ? "/api/anasheed-archive"
    : "https://tilawat-quran-eight.vercel.app/api/anasheed-archive";

  const CATEGORIES = [
    { id: "all", label: "✨ الكل (16)" },
    { id: "ibtihalat", label: "🕌 عمالقة الابتهالات" },
    { id: "youth", label: "🌟 المنشدون الشباب" },
    { id: "hamas", label: "🔥 أناشيد الشباب والرقائق" },
    { id: "favs", label: "❤️ مفضلتي" }
  ];

  const ARTISTS = [
    { id: "tobar", cat: "ibtihalat", name: "الشيخ نصر الدين طوبار", badge: "مبتهل الفجر والخشوع", color: "#d4af64", initials: "ن ط", desc: "روائع «جلّ المنادي» و«يا سالكين إليه الدرب» وابتهالات الفجر النادرة", directQueries: ['(title:("نصر الدين طوبار") OR creator:("نصر الدين طوبار")) AND mediatype:(audio)', '(title:("طوبار") AND ابتهالات) AND mediatype:(audio)'] },
    { id: "naqshbandi", cat: "ibtihalat", name: "الشيخ سيد النقشبندي", badge: "كروان الابتهالات", color: "#10b981", initials: "س ن", desc: "«مولاي إني ببابك»، «يا رب»، وأشهر التواشيح والابتهالات الخالدة", directQueries: ['(title:("النقشبندي") OR creator:("النقشبندي")) AND mediatype:(audio)', '(title:("سيد النقشبندي")) AND mediatype:(audio)'] },
    { id: "omran", cat: "ibtihalat", name: "الشيخ محمد عمران", badge: "صوت الخشوع الرفيع", color: "#38bdf8", initials: "م ع", desc: "ابتهالات وتواشيح نادرة بأداء روحاني عميق ومقامات أصيلة", directQueries: ['(title:("محمد عمران") AND (ابتهال OR ابتهالات)) AND mediatype:(audio)', '(title:("الشيخ محمد عمران")) AND mediatype:(audio)'] },
    { id: "fashni", cat: "ibtihalat", name: "الشيخ طه الفشني", badge: "رائد التواشيح", color: "#f59e0b", initials: "ط ف", desc: "تواشيح دينية أصيلة ومدائح نبوية من زمن الفن الرفيع", directQueries: ['(title:("طه الفشني") OR creator:("طه الفشني")) AND mediatype:(audio)'] },
    { id: "egypt_ibtihalat", cat: "ibtihalat", name: "نوادر ابتهالات الفجر ورمضان", badge: "مختارات إذاعية", color: "#a855f7", initials: "ف ر", desc: "باقة من أجمل الابتهالات الرمضانية وتواشيح قبل أذان الفجر", directQueries: ['(title:("ابتهالات") AND (الفجر OR رمضان)) AND mediatype:(audio)'] },
    { id: "afasy_nash", cat: "youth", name: "مشاري راشد العفاسي", badge: "روائع الأناشيد", color: "#10b981", initials: "م ر", desc: "أشهر الأناشيد الإسلامية المؤثرة والمدائح العذبة", directQueries: ['(title:("مشاري العفاسي") AND (اناشيد OR أناشيد)) AND mediatype:(audio)'] },
    { id: "mohamed_tarek", cat: "youth", name: "المنشد محمد طارق", badge: "منشد الشباب", color: "#f43f5e", initials: "م ط", desc: "أناشيد ومدائح شبابية عصرية محبوبة وميدليات روحانية", directQueries: ['(title:("محمد طارق") AND (اناشيد OR مديح OR منشد)) AND mediatype:(audio)'] },
    { id: "humood", cat: "youth", name: "المنشد حمود الخضر", badge: "أناشيد هادفة", color: "#06b6d4", initials: "ح خ", desc: "أناشيد إيجابية وشبابية ملهمة («كن أنت»، «لغات العالم»...)", directQueries: ['(title:("حمود الخضر") OR creator:("حمود الخضر")) AND mediatype:(audio)'] },
    { id: "bukhatir", cat: "youth", name: "أحمد بوخاطر", badge: "صوت الرقائق", color: "#d4af64", initials: "أ ب", desc: "روائع الأناشيد الإسلامية الراقية والمؤثرة", directQueries: ['(title:("أحمد بوخاطر") OR title:("احمد بوخاطر")) AND mediatype:(audio)'] },
    { id: "maher_vocal", cat: "youth", name: "ماهر زين (بدون موسيقى)", badge: "نسخة صوتية نقية", color: "#34d399", initials: "م ز", desc: "أشهر أناشيد ماهر زين العالمية بنسخة صوتية نقية بدون معازف", directQueries: ['(title:("ماهر زين") AND (بدون موسيقى OR بدون ايقاع)) AND mediatype:(audio)'] },
    { id: "arada", cat: "youth", name: "مشاري العرادة (رحمه الله)", badge: "فرشي التراب", color: "#eab308", initials: "م ع", desc: "«فرشي التراب» وسلسلة يا رجائي والأناشيد الإيمانية الخالدة", directQueries: ['(title:("مشاري العرادة") OR title:("فرشي التراب")) AND mediatype:(audio)'] },
    { id: "mustafa_atef", cat: "youth", name: "مصطفى عاطف", badge: "قمر سيدنا النبي", color: "#fb923c", initials: "م ع", desc: "مدائح نبوية وأناشيد شبابية مشرقة", directQueries: ['(title:("مصطفى عاطف") OR title:("قمر سيدنا النبي")) AND mediatype:(audio)'] },
    { id: "mohamed_abbas", cat: "youth", name: "المنشد محمد عباس ومختارات", badge: "مدائح شبابية", color: "#8b5cf6", initials: "م ع", desc: "باقة شبابية من المدائح النبوية والأناشيد الدينية المعاصرة", directQueries: ['(title:("محمد عباس") AND (اناشيد OR مديح)) AND mediatype:(audio)'] },
    { id: "abu_ali", cat: "hamas", name: "أبو علي (موسى العميرة)", badge: "أسطورة أناشيد الشباب", color: "#10b981", initials: "أ ع", desc: "أقوى الأناشيد الشبابية والإيمانية والرقائق بدون إيقاع", directQueries: ['(title:("أبو علي") AND (اناشيد OR أناشيد)) AND mediatype:(audio)', '(title:("موسى العميرة")) AND mediatype:(audio)'] },
    { id: "almuqit", cat: "hamas", name: "محمد المقيط", badge: "هادئة بدون إيقاع", color: "#38bdf8", initials: "م م", desc: "أناشيد مؤثرة للقلب والتدبّر بصوت شجي بدون موسيقى", directQueries: ['(title:("محمد المقيط") OR title:("المقيط")) AND mediatype:(audio)'] },
    { id: "mahdawi", cat: "hamas", name: "عبد الله المهداوي وأبو عبد الملك", badge: "همّة وحماس شبابي", color: "#f59e0b", initials: "ع م", desc: "أناشيد شبابية حماسية وتربوية عالية الهمة بدون إيقاع", directQueries: ['(title:("المهداوي") OR title:("أبو عبد الملك") OR title:("ابو عبد الملك")) AND mediatype:(audio)'] }
  ];

  let activeCat = "all";
  let selectedArtistId = "tobar";
  let globalSearchMode = false;
  let globalSearchQuery = "";
  let inListFilter = "";
  let currentTracks = [];
  let isLoadingTracks = false;
  let currentPlayingId = "";
  let memCache = {};

  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }
  function toast(msg) { if (typeof window.showToast === "function") window.showToast(msg); }
  function fmtDur(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    if (!s) return "";
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  }

  function loadCacheStore() { try { return JSON.parse(localStorage.getItem(CACHE_KEY) || "{}"); } catch { return {}; } }
  function saveCacheEntry(key, tracks) {
    memCache[key] = tracks;
    try {
      const store = loadCacheStore();
      store[key] = { ts: Date.now(), tracks: tracks.slice(0, 90) };
      const keys = Object.keys(store);
      if (keys.length > 18) { keys.sort((a, b) => (store[a].ts || 0) - (store[b].ts || 0)); delete store[keys[0]]; }
      localStorage.setItem(CACHE_KEY, JSON.stringify(store));
    } catch {}
  }
  function getCachedEntry(key) {
    if (memCache[key]) return memCache[key];
    const e = loadCacheStore()[key];
    if (e && Array.isArray(e.tracks) && e.tracks.length && (Date.now() - (e.ts || 0)) < CACHE_TTL_MS) {
      memCache[key] = e.tracks;
      return e.tracks;
    }
    return null;
  }

  function loadFavs() { try { return JSON.parse(localStorage.getItem(FAV_KEY) || "[]"); } catch { return []; } }
  function saveFavs(arr) { try { localStorage.setItem(FAV_KEY, JSON.stringify(arr.slice(0, 150))); } catch {} }
  function isFav(id) { return loadFavs().some((x) => x.id === id); }
  function toggleFav(track) {
    const arr = loadFavs();
    const idx = arr.findIndex((x) => x.id === track.id);
    if (idx >= 0) { arr.splice(idx, 1); saveFavs(arr); toast("تمت الإزالة من المفضلة"); }
    else { arr.unshift(track); saveFavs(arr); toast("❤️ تمت الإضافة إلى مفضلة الأناشيد والابتهالات ✓"); }
    if (activeCat === "favs") currentTracks = loadFavs();
    renderTrackListOnly();
  }

  const SKIP_RX = /(?:^__macosx|_64kb\.mp3$|\.ogg$|\.flac$|\.zip$|\.xml$|\.sqlite$|\.jpg$|\.png$|\.txt$|sample|preview)/i;
  function cleanTitleClient(raw, album) {
    let s = String(raw || "");
    try { s = decodeURIComponent(s); } catch {}
    s = (s.split("/").pop() || s).replace(/\.(mp3|m4a|wav)$/i, "").replace(/[_]+/g, " ");
    s = s.replace(/\b(?:128\s*kb|64\s*kb|320\s*kb|mp3|hd|hq|way2sona|archive|org)\b/gi, " ");
    s = s.replace(/^\d{1,3}\s*[-._\s]+/, "").replace(/\s{2,}/g, " ").trim();
    return s.length >= 2 ? s : String(album || "مقطع صوتي").slice(0, 55);
  }
  function parseDurClient(raw) {
    if (!raw) return 0;
    const s = String(raw).trim();
    if (/^\d+(?:\.\d+)?$/.test(s)) return Math.round(Number(s));
    const p = s.split(":").map(Number);
    if (p.some((x) => !isFinite(x))) return 0;
    return p.length === 3 ? (p[0] * 3600 + p[1] * 60 + Math.round(p[2])) : (p.length === 2 ? (p[0] * 60 + Math.round(p[1])) : 0);
  }

  async function fetchDirectFromArchiveClient(queries, artistName) {
    const albums = [];
    const seenIds = new Set();
    for (const q of queries) {
      if (albums.length >= 4) break;
      try {
        const u = "https://archive.org/advancedsearch.php?q=" + encodeURIComponent(q) +
          "&fl[]=identifier,title,downloads&sort[]=downloads+desc&rows=8&page=1&output=json";
        const r = await fetch(u);
        if (!r.ok) continue;
        const j = await r.json();
        const docs = Array.isArray(j?.response?.docs) ? j.response.docs : [];
        for (const d of docs) {
          const id = String(d?.identifier || "").trim();
          if (!id || seenIds.has(id)) continue;
          seenIds.add(id);
          albums.push({ id, title: String(d?.title || "") });
          if (albums.length >= 4) break;
        }
      } catch {}
    }
    const merged = [];
    const seenT = new Set();
    await Promise.all(albums.map(async (al) => {
      try {
        const mr = await fetch("https://archive.org/metadata/" + encodeURIComponent(al.id) + "/files");
        if (!mr.ok) return;
        const mj = await mr.json();
        const files = Array.isArray(mj?.result) ? mj.result : [];
        let cnt = 0;
        for (const f of files) {
          const nm = String(f?.name || "");
          if (!nm || !/\.(mp3|m4a)$/i.test(nm) || SKIP_RX.test(nm)) continue;
          const sz = Number(f?.size || 0);
          if (sz > 0 && sz < 140000) continue;
          const dur = parseDurClient(f?.length);
          if (dur > 0 && (dur < 18 || dur > 3600)) continue;
          const title = cleanTitleClient(f?.title || nm, al.title);
          const nk = title.replace(/[\u064B-\u065F\s\-_]/g, "").toLowerCase();
          if (seenT.has(nk)) continue;
          seenT.add(nk);
          const encP = nm.split("/").map((x) => encodeURIComponent(x)).join("/");
          merged.push({
            id: al.id + "::" + nm, title, artist: artistName, album: al.title.slice(0, 65),
            duration: dur, sizeMB: sz > 0 ? Number((sz / (1024 * 1024)).toFixed(1)) : 0,
            audioUrl: "https://archive.org/download/" + encodeURIComponent(al.id) + "/" + encP
          });
          cnt++;
          if (cnt >= 26) break;
        }
      } catch {}
    }));
    return merged.slice(0, 80);
  }

  async function fetchTracksForArtistOrSearch(artistId, searchQ, forceRefresh = false) {
    const cacheKey = searchQ ? ("q::" + searchQ.toLowerCase()) : ("art::" + artistId);
    if (!forceRefresh) {
      const cached = getCachedEntry(cacheKey);
      if (cached && cached.length) return cached;
    }
    try {
      const apiUrl = searchQ ? (API_BASE + "?q=" + encodeURIComponent(searchQ)) : (API_BASE + "?artist=" + encodeURIComponent(artistId));
      const ctrl = new AbortController();
      const tm = setTimeout(() => ctrl.abort(), 14000);
      const res = await fetch(apiUrl, { signal: ctrl.signal });
      clearTimeout(tm);
      if (res.ok) {
        const j = await res.json();
        if (j && j.ok && Array.isArray(j.tracks) && j.tracks.length) {
          saveCacheEntry(cacheKey, j.tracks);
          return j.tracks;
        }
      }
    } catch {}
    const artObj = ARTISTS.find((a) => a.id === artistId);
    const qs = searchQ
      ? ['(title:("' + searchQ.replace(/["']/g, " ") + '") OR creator:("' + searchQ.replace(/["']/g, " ") + '")) AND mediatype:(audio)']
      : (artObj ? artObj.directQueries : []);
    const fb = await fetchDirectFromArchiveClient(qs, searchQ ? ("بحث: " + searchQ) : (artObj?.name || "أناشيد"));
    if (fb.length) saveCacheEntry(cacheKey, fb);
    return fb;
  }

  function playAnasheedQueue(tracksArr, startIndex) {
    if (!Array.isArray(tracksArr) || !tracksArr.length) return;
    const safeIdx = Math.max(0, Math.min(tracksArr.length - 1, startIndex || 0));
    const chosen = tracksArr[safeIdx];
    currentPlayingId = chosen.id;
    const queue = tracksArr.map((t) => ({
      trackKey: "nash-" + t.id.replace(/[^a-zA-Z0-9_-]/g, "").slice(-28),
      title: t.title,
      subtitle: "🎶 " + (t.artist || "أناشيد وابتهالات"),
      reciterId: "",
      audioUrl: t.audioUrl
    }));
    if (window.__TILAWAT_CUSTOM_PLAYER__ && typeof window.__TILAWAT_CUSTOM_PLAYER__.playQueue === "function") {
      window.__TILAWAT_CUSTOM_PLAYER__.playQueue(queue, safeIdx, 0);
    } else {
      const el = document.getElementById("audioElement");
      const bar = document.getElementById("audioPlayerBar");
      if (el) {
        if (bar) bar.classList.remove("hidden");
        const pT = document.getElementById("playerTitle");
        const pS = document.getElementById("playerSub");
        if (pT) pT.textContent = chosen.title;
        if (pS) pS.textContent = "🎶 " + (chosen.artist || "أناشيد وابتهالات");
        el.src = chosen.audioUrl;
        el.play().catch(() => {});
      }
    }
    toast("🎶 جاري تشغيل: " + chosen.title);
    renderTrackListOnly();
  }

  async function downloadAnasheedTrack(tr) {
    toast("⬇️ جاري تجهيز تحميل: " + tr.title + "...");
    const safeFname = (tr.title || "tilawat_nasheed").replace(/[\\/:*?"<>|]/g, "").slice(0, 50) + ".mp3";
    if (window.TilawatNativeSave && typeof window.tilawatSaveBlobNative === "function") {
      try {
        const r = await fetch(tr.audioUrl);
        if (r.ok) {
          const b = await r.blob();
          const sv = await window.tilawatSaveBlobNative(b, safeFname, "audio/mpeg");
          if (sv && sv.ok) { toast("✅ تم حفظ الملف الصوتي على هاتفك ✓"); return; }
        }
      } catch {}
    }
    const a = document.createElement("a");
    a.href = tr.audioUrl; a.download = safeFname; a.target = "_blank"; a.rel = "noopener";
    document.body.appendChild(a); a.click();
    setTimeout(() => a.remove(), 1200);
  }

  function injectStyles() {
    if (document.getElementById("tilawatAnasheedHubCss")) return;
    const css = [
      ".an-shell { max-width: 1080px; margin: 0 auto; display: flex; flex-direction: column; gap: 13px; direction: rtl; padding-bottom: 92px; }",
      ".an-hero { padding: 16px 18px; border-radius: 20px; background: radial-gradient(circle at top left, rgba(224,190,116,0.22), transparent 55%), linear-gradient(155deg, color-mix(in srgb, var(--surface) 88%, #072017), var(--surface)); border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 44%, var(--border)); display: flex; flex-direction: column; gap: 11px; }",
      ".an-hero h2 { margin: 0; font-family: 'Amiri', serif; font-size: clamp(1.38rem, 4.4vw, 1.95rem); color: var(--gold, #e0be74); }",
      ".an-hero p { margin: 3px 0 0; font-size: 0.79rem; color: var(--muted); line-height: 1.55; }",
      ".an-search-row { display: flex; gap: 7px; flex-wrap: wrap; }",
      ".an-inp { flex: 1; min-width: 190px; padding: 10px 13px; border-radius: 13px; border: 1px solid var(--border); background: color-mix(in srgb, var(--bg) 62%, var(--surface)); color: var(--text); font-family: inherit; font-size: 0.85rem; outline: none; }",
      ".an-btn { padding: 9px 13px; border-radius: 12px; border: 1px solid var(--border); background: color-mix(in srgb, var(--bg) 52%, var(--surface)); color: var(--text); font-family: inherit; font-size: 0.8rem; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 5px; white-space: nowrap; }",
      ".an-btn.gold { background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14; border-color: transparent; }",
      ".an-btn.emerald { background: linear-gradient(135deg, #10b981, #047857); color: #fff; border-color: transparent; }",
      ".an-cats { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 2px; scrollbar-width: none; }",
      ".an-cats::-webkit-scrollbar { display: none; }",
      ".an-cat-pill { flex-shrink: 0; padding: 7px 13px; border-radius: 999px; border: 1px solid var(--border); background: color-mix(in srgb, var(--bg) 50%, var(--surface)); color: var(--text); font-family: inherit; font-size: 0.78rem; font-weight: 800; cursor: pointer; }",
      ".an-cat-pill.active { background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14; border-color: transparent; }",
      ".an-artists-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(175px, 1fr)); gap: 9px; }",
      ".an-artist-card { padding: 11px; border-radius: 16px; border: 1.5px solid var(--border); background: var(--surface); color: var(--text); text-align: right; cursor: pointer; font-family: inherit; display: flex; flex-direction: column; gap: 6px; transition: border-color 0.16s ease, transform 0.14s ease; }",
      ".an-artist-card.active { border-color: #10b981; background: color-mix(in srgb, #10b981 10%, var(--surface)); box-shadow: 0 6px 18px rgba(16,185,129,0.16); }",
      ".an-artist-top { display: flex; align-items: center; gap: 9px; }",
      ".an-av { width: 40px; height: 40px; border-radius: 13px; flex-shrink: 0; display: grid; place-items: center; font-family: 'Amiri', serif; font-size: 1rem; font-weight: 700; color: #061b14; }",
      ".an-artist-card strong { font-size: 0.85rem; line-height: 1.3; display: block; }",
      ".an-artist-card small { font-size: 0.7rem; color: var(--muted); display: block; line-height: 1.4; }",
      ".an-tracks-box { padding: 15px; border-radius: 20px; background: var(--surface); border: 1px solid var(--border); display: flex; flex-direction: column; gap: 11px; }",
      ".an-tracks-hd { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }",
      ".an-tracks-list { display: flex; flex-direction: column; gap: 7px; }",
      ".an-track-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 12px; border-radius: 14px; border: 1px solid var(--border); background: color-mix(in srgb, var(--bg) 50%, var(--surface)); }",
      ".an-track-row.playing { border-color: #10b981; background: rgba(16,185,129,0.11); }",
      ".an-track-main { display: flex; align-items: center; gap: 10px; flex: 1; min-width: 0; cursor: pointer; }",
      ".an-play-ico { width: 36px; height: 36px; border-radius: 50%; flex-shrink: 0; display: grid; place-items: center; background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14; font-size: 0.9rem; font-weight: 900; }",
      ".an-track-row.playing .an-play-ico { background: linear-gradient(135deg, #10b981, #047857); color: #fff; }",
      ".an-track-meta { min-width: 0; flex: 1; }",
      ".an-track-meta strong { display: block; font-size: 0.88rem; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }",
      ".an-track-meta small { display: block; font-size: 0.72rem; color: var(--muted); margin-top: 2px; }",
      ".an-track-acts { display: flex; align-items: center; gap: 5px; flex-shrink: 0; }",
      "@media (max-width: 600px) { .an-artists-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }"
    ].join("\n");
    const st = document.createElement("style");
    st.id = "tilawatAnasheedHubCss";
    st.textContent = css;
    document.head.appendChild(st);
  }

  function renderTrackListOnly() {
    const host = document.getElementById("anTracksHost");
    if (!host) return;
    const artObj = ARTISTS.find((a) => a.id === selectedArtistId);
    const titleLabel = activeCat === "favs"
      ? "❤️ مفضلة الأناشيد والابتهالات"
      : (globalSearchMode ? ("🔎 نتائج أرشيف الإنترنت: «" + globalSearchQuery + "»") : (artObj ? artObj.name : "الأناشيد والابتهالات"));

    if (isLoadingTracks) {
      host.innerHTML = '<div style="text-align:center;padding:34px 12px;display:flex;flex-direction:column;align-items:center;gap:10px;"><div style="font-size:2rem;">🎶</div><strong style="color:var(--gold);">جاري جلب الأرشيف الصوتي النقي لـ «' + esc(titleLabel) + '»...</strong><small style="color:var(--muted);">يُحفظ تلقائياً في الكاش ليعمل بلمح البصر في المرات القادمة ✓</small></div>';
      return;
    }

    const qIn = inListFilter.trim().toLowerCase();
    const visible = currentTracks.filter((t) => !qIn || (t.title + " " + t.album + " " + t.artist).toLowerCase().includes(qIn));

    host.innerHTML = [
      '<div class="an-tracks-hd">',
      '  <div><strong style="font-size:1rem;color:var(--gold);">' + esc(titleLabel) + '</strong><div style="font-size:0.75rem;color:var(--muted);">' + visible.length + ' مقطع صوتي جاهز للاستماع والتحميل</div></div>',
      '  <div style="display:flex;gap:6px;flex-wrap:wrap;">',
      (visible.length ? '<button type="button" class="an-btn emerald" id="anPlayAllBtn">▶ تشغيل الكل</button>' : ''),
      (visible.length > 1 ? '<button type="button" class="an-btn gold" id="anShuffleBtn">🔀 عشوائي</button>' : ''),
      (activeCat !== "favs" ? '<button type="button" class="an-btn" id="anRefreshArcBtn">↻ تحديث</button>' : ''),
      '  </div>',
      '</div>',
      (currentTracks.length > 5 ? '<input type="search" id="anInListFilterInp" class="an-inp" style="padding:8px 11px;font-size:0.8rem;" value="' + esc(inListFilter) + '" placeholder="🔎 فلترة داخل المقاطع الحالية..." />' : ''),
      (!visible.length
        ? '<div style="text-align:center;padding:28px;color:var(--muted);font-size:0.85rem;">' + (activeCat === "favs" ? "مفضلتك فارغة حالياً — اضغط على ❤️ بجوار أي ابتهال أو أنشودة لحفظها هنا." : "لم يتم العثور على مقاطع حالياً — اضغط «↻ تحديث» أو ابحث باسم آخر بالأعلى.") + '</div>'
        : '<div class="an-tracks-list">' + visible.map((t, idx) => {
            const isPl = currentPlayingId === t.id;
            const fav = isFav(t.id);
            const metaBits = [fmtDur(t.duration), t.sizeMB ? (t.sizeMB + " MB") : "", t.artist].filter(Boolean).join(" • ");
            return '<div class="an-track-row ' + (isPl ? "playing" : "") + '">' +
              '<div class="an-track-main" data-an-play="' + idx + '">' +
                '<span class="an-play-ico">' + (isPl ? "🔊" : "▶") + '</span>' +
                '<div class="an-track-meta"><strong>' + (idx + 1) + '. ' + esc(t.title) + '</strong><small>' + esc(metaBits || "صوت MP3 نقي من أرشيف الإنترنت") + '</small></div>' +
              '</div>' +
              '<div class="an-track-acts">' +
                '<button type="button" class="an-btn" data-an-fav="' + idx + '" style="padding:6px 9px;' + (fav ? "color:#f43f5e;border-color:rgba(244,63,94,0.45);" : "") + '">' + (fav ? "❤️" : "🤍") + '</button>' +
                '<button type="button" class="an-btn" data-an-dl="' + idx + '" style="padding:6px 9px;" title="تحميل MP3">⬇️</button>' +
              '</div>' +
            '</div>';
          }).join("") + '</div>')
    ].join("\n");

    document.getElementById("anPlayAllBtn")?.addEventListener("click", () => playAnasheedQueue(visible, 0));
    document.getElementById("anShuffleBtn")?.addEventListener("click", () => { playAnasheedQueue([...visible].sort(() => Math.random() - 0.5), 0); toast("🔀 تشغيل عشوائي ✓"); });
    document.getElementById("anRefreshArcBtn")?.addEventListener("click", () => loadSelection(selectedArtistId, globalSearchMode ? globalSearchQuery : "", true));
    document.getElementById("anInListFilterInp")?.addEventListener("input", (e) => { inListFilter = e.target.value || ""; renderTrackListOnly(); });
    host.querySelectorAll("[data-an-play]").forEach((el) => { el.onclick = () => playAnasheedQueue(visible, Number(el.dataset.anPlay)); });
    host.querySelectorAll("[data-an-fav]").forEach((b) => { b.onclick = () => toggleFav(visible[Number(b.dataset.anFav)]); });
    host.querySelectorAll("[data-an-dl]").forEach((b) => { b.onclick = () => downloadAnasheedTrack(visible[Number(b.dataset.anDl)]); });
  }

  async function loadSelection(artistId, searchQ = "", forceRefresh = false) {
    if (activeCat === "favs" && !searchQ) {
      globalSearchMode = false; currentTracks = loadFavs(); isLoadingTracks = false; renderTrackListOnly(); return;
    }
    inListFilter = "";
    if (searchQ) { globalSearchMode = true; globalSearchQuery = searchQ.trim(); }
    else { globalSearchMode = false; selectedArtistId = artistId || selectedArtistId; }
    isLoadingTracks = true;
    renderTrackListOnly();
    currentTracks = await fetchTracksForArtistOrSearch(selectedArtistId, globalSearchMode ? globalSearchQuery : "", forceRefresh);
    isLoadingTracks = false;
    renderTrackListOnly();
  }

  function renderMainShell() {
    const root = document.getElementById("anasheedHubRoot");
    if (!root) return;
    const visibleArtists = activeCat === "favs" ? [] : ARTISTS.filter((a) => activeCat === "all" || a.cat === activeCat);

    root.innerHTML = [
      '<div class="an-shell">',
      '  <div class="an-hero">',
      '    <div><h2>مكتبة الأناشيد والابتهالات العالمية 🎶</h2><p>نصر الدين طوبار • النقشبندي • محمد عمران • طه الفشني • العفاسي • محمد طارق • حمود الخضر • بوخاطر • أبو علي • المقيط — مرتبطة مباشرة بأرشيف الإنترنت المفتوح!</p></div>',
      '    <div class="an-search-row">',
      '      <input type="search" id="anGlobalSearchInp" class="an-inp" value="' + esc(globalSearchQuery) + '" placeholder="🔎 ابحث في أرشيف الإنترنت عن أي منشد أو ابتهال (جل المنادي، مولاي، يحيى حوى...)..." />',
      '      <button type="button" class="an-btn gold" id="anGlobalSearchBtn">🔎 بحث حي بالأرشيف</button>',
      '    </div>',
      '    <div class="an-cats">' + CATEGORIES.map((c) => '<button type="button" class="an-cat-pill ' + (activeCat === c.id ? "active" : "") + '" data-an-cat="' + c.id + '">' + c.label + '</button>').join("") + '</div>',
      '  </div>',
      (visibleArtists.length ? ('<div class="an-artists-grid">' + visibleArtists.map((a) =>
        '<button type="button" class="an-artist-card ' + (!globalSearchMode && selectedArtistId === a.id ? "active" : "") + '" data-an-artist="' + a.id + '">' +
          '<div class="an-artist-top"><span class="an-av" style="background:linear-gradient(135deg,' + a.color + ',#e8c876);">' + esc(a.initials) + '</span><div style="min-width:0;flex:1;"><strong>' + esc(a.name) + '</strong><small style="color:var(--gold);font-weight:700;">' + esc(a.badge) + '</small></div></div>' +
          '<small>' + esc(a.desc) + '</small>' +
        '</button>'
      ).join("") + '</div>') : ''),
      '  <div class="an-tracks-box" id="anTracksHost"></div>',
      '</div>'
    ].join("\n");

    root.querySelectorAll("[data-an-cat]").forEach((b) => {
      b.onclick = () => {
        activeCat = b.dataset.anCat; globalSearchMode = false;
        if (activeCat !== "favs") {
          const f = ARTISTS.find((a) => activeCat === "all" || a.cat === activeCat);
          if (f && !ARTISTS.some((a) => a.id === selectedArtistId && (activeCat === "all" || a.cat === activeCat))) selectedArtistId = f.id;
        }
        renderMainShell(); loadSelection(selectedArtistId, "", false);
      };
    });
    root.querySelectorAll("[data-an-artist]").forEach((b) => {
      b.onclick = () => {
        selectedArtistId = b.dataset.anArtist; globalSearchMode = false;
        renderMainShell(); loadSelection(selectedArtistId, "", false);
        document.getElementById("anTracksHost")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      };
    });
    const triggerSearch = () => {
      const q = (document.getElementById("anGlobalSearchInp")?.value || "").trim();
      if (q.length < 2) return toast("اكتب كلمتين أو اسم منشد للبحث في أرشيف الإنترنت.");
      loadSelection("", q, false); renderMainShell();
      document.getElementById("anTracksHost")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    };
    document.getElementById("anGlobalSearchBtn")?.addEventListener("click", triggerSearch);
    document.getElementById("anGlobalSearchInp")?.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); triggerSearch(); } });
    renderTrackListOnly();
  }

  let hasAutoLoadedFirst = false;
  function mount() {
    injectStyles();
    const hub = document.getElementById("homeQuickHub");
    if (hub && !hub.querySelector('[data-qh-anasheed="1"]')) {
      const btn = document.createElement("button");
      btn.type = "button"; btn.className = "qh-tile"; btn.dataset.qhAnasheed = "1"; btn.dataset.tshCat = "worship";
      btn.innerHTML = '<span class="tsh-new-tag">جديد</span><span class="qh-ico">🎶</span><strong>الأناشيد والابتهالات</strong><small>طوبار • النقشبندي • الشباب</small>';
      btn.onclick = () => document.querySelector('.nav-btn[data-tab="anasheed"]')?.click();
      hub.insertBefore(btn, hub.firstChild);
    }
    renderMainShell();
    document.querySelector('.nav-btn[data-tab="anasheed"]')?.addEventListener("click", () => {
      if (!hasAutoLoadedFirst) { hasAutoLoadedFirst = true; loadSelection(selectedArtistId, "", false); }
    });
    if (document.getElementById("tab-anasheed")?.classList.contains("active") && !hasAutoLoadedFirst) {
      hasAutoLoadedFirst = true; loadSelection(selectedArtistId, "", false);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(mount, 200));
  else setTimeout(mount, 200);
})();
