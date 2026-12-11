// js/core/podcasts-youtube-hub.js — v117: تبويب «بودكاستات» (إصلاح جلب كل مجلد على حدة + فتح قوائم التشغيل درساً بدرس + تبويب «المخفي للمشرف» لإخفاء واستعادة أي فيديو أو قائمة للجميع)
(function () {
  "use strict";
  if (window.__TILAWAT_PODCASTS_HUB_V117__) return;
  window.__TILAWAT_PODCASTS_HUB_V117__ = true;
  window.__TILAWAT_PODCASTS_HUB_V115__ = true;

  const API_BASE = (location.hostname === "tilawat-quran-eight.vercel.app" || location.hostname.endsWith(".vercel.app"))
    ? "/api/youtube-resolver"
    : "https://tilawat-quran-eight.vercel.app/api/youtube-resolver";

  const CLOUD_CACHE_KEY = "tilawat_podcasts_catalog_v2";
  const DISCOVER_CACHE_KEY = "tilawat_podcasts_discover_v4";
  const WATCHED_KEY = "tilawat_podcasts_watched_v1";
  const FAVS_KEY = "tilawat_podcasts_favs_v1";

  // مسح الكاش القديم تلقائياً لضمان تطبيق المجلدات الشاملة (الدعاة الشباب + كبار العلماء) وفلتر أهل السنة فوراً
  try {
    localStorage.removeItem("tilawat_podcasts_discover_v1");
    localStorage.removeItem("tilawat_podcasts_discover_v2");
    localStorage.removeItem("tilawat_podcasts_discover_v3");
  } catch {}

  const DEFAULT_FOLDERS = [
    {
      "id": "seerah",
      "name": "السيرة النبوية والشمائل",
      "icon": "🕌",
      "desc": "السيرة النبوية الكاملة بأسلوب الشيخ سمير مصطفى، م. أحمد عامر، بدر المشاري، وعثمان الخميس",
      "query": "السيرة النبوية الشيخ سمير مصطفى قائمة تشغيل || السيرة النبوية أحمد عامر كاملة || السيرة النبوية بدر المشاري عثمان الخميس"
    },
    {
      "id": "tafsir",
      "name": "تفسير وتدبّر القرآن",
      "icon": "📖",
      "desc": "مجالس القرآن لأحمد عامر، وتدبر السور لأحمد عبد المنعم، محمد الغليظ، علاء حامد، وعثمان الخميس",
      "query": "مجالس القرآن أحمد عامر قائمة تشغيل || تدبر القرآن أحمد عبد المنعم محمد الغليظ || تفسير القرآن عثمان الخميس علاء حامد"
    },
    {
      "id": "sahaba",
      "name": "قصص الصحابة والتاريخ الإسلامي",
      "icon": "⚔️",
      "desc": "سلسلة أصحاب الرسول لأحمد عامر، وقصص الصحابة لسمير مصطفى، بدر المشاري، ومحمود الحسنات",
      "query": "أصحاب الرسول أحمد عامر قائمة تشغيل || قصص الصحابة سمير مصطفى بدر المشاري || قصص الصحابة عثمان الخميس محمود الحسنات"
    },
    {
      "id": "aqeedah",
      "name": "العقيدة وأسماء الله الحسنى",
      "icon": "✨",
      "desc": "معرفة الله وشرح الأسماء الحسنى لسمير مصطفى، أحمد عامر، علاء حامد، وعثمان الخميس",
      "query": "شرح أسماء الله الحسنى سمير مصطفى || أسماء الله الحسنى أحمد عامر علاء حامد || العقيدة الصحيحة عثمان الخميس"
    },
    {
      "id": "tazkiyah",
      "name": "تزكية النفس وإصلاح القلوب",
      "icon": "🌿",
      "desc": "دروس الخشوع وإصلاح القلب للشيخ سمير مصطفى، حازم شومان، ياسر ممدوح، علاء حامد، ومحمد الغليظ",
      "query": "تزكية النفس الشيخ سمير مصطفى || إصلاح القلوب ياسر ممدوح محمد الغليظ || الخشوع والتوبة حازم شومان علاء حامد"
    },
    {
      "id": "podcasts",
      "name": "بودكاستات إسلامية هادفة",
      "icon": "🎙️",
      "desc": "بودكاست وعي (أحمد عامر وحازم الصديق وشريف علي)، إيه المشكلة (محمد الغليظ وأمير منير)، وفاهم",
      "query": "بودكاست وعي أحمد عامر حازم الصديق || بودكاست إيه المشكلة محمد الغليظ أمير منير ياسر ممدوح || بودكاست فاهم بودكاست بدون ورق إسلامي"
    },
    {
      "id": "youth",
      "name": "الشباب والهمة ومواجهة الفتن",
      "icon": "🚀",
      "desc": "دروس وبودكاست الشباب مع محمد الغليظ، أمير منير، ياسر ممدوح، أحمد عامر، علاء حامد، وأحمد السيد",
      "query": "محمد الغليظ أمير منير ياسر ممدوح الشباب || أحمد عامر سمير مصطفى الشباب والفتن || علاء حامد أحمد السيد بناء الوعي"
    },
    {
      "id": "fiqh_family",
      "name": "الفقه الميسّر وبناء الأسرة",
      "icon": "⚖️",
      "desc": "الفقه اليومي والزواج وتربية الأبناء لعلاء حامد، سمير مصطفى، أحمد عامر، عثمان الخميس، وياسر الحزيمي",
      "query": "الفقه الميسر علاء حامد سمير مصطفى || الزواج وبناء الأسرة أحمد عامر ياسر الحزيمي || فقه العبادات عثمان الخميس"
    },
    {
      "id": "hadith_sharh",
      "name": "شرح الأحاديث والأربعين النووية",
      "icon": "📜",
      "desc": "شروح ميسّرة للأربعين النووية ورياض الصالحين للشيخ سمير مصطفى، علاء حامد، وعثمان الخميس",
      "query": "شرح الأربعين النووية عثمان الخميس || شرح رياض الصالحين علاء حامد سمير مصطفى || شرح أحاديث نبوية أحمد عامر"
    },
    {
      "id": "serenity",
      "name": "السكينة وعلاج الهم والقلق",
      "icon": "🤍",
      "desc": "طمأنينة القلب والتوكل والرضا بالقدر مع سمير مصطفى، ياسر ممدوح، محمد الغليظ، وأحمد عامر",
      "query": "علاج القلق والهموم ياسر ممدوح محمد الغليظ || السكينة والتوكل سمير مصطفى حازم شومان || الرضا بالقدر أحمد عامر أحمد العربي"
    }
  ];

  const LEGACY_DEFAULT_QUERIES = {"seerah": ["السيرة النبوية كاملة دروس قائمة تشغيل", "السيرة النبوية كاملة بدر المشاري عثمان الخميس أحمد العربي قائمة تشغيل"], "tafsir": ["تفسير القرآن الكريم تدبر السور دروس", "تفسير القرآن الكريم تدبر السور أحمد عبد المنعم محمد الغليظ عثمان الخميس"], "sahaba": ["قصص الصحابة والتاريخ الإسلامي بدر المشاري عثمان الخميس محمود الحسنات"], "aqeedah": ["شرح أسماء الله الحسنى العقيدة الصحيحة عثمان الخميس سمير مصطفى"], "tazkiyah": ["تزكية النفس والرقائق وإصلاح القلوب دروس", "تزكية النفس وإصلاح القلوب الخشوع ياسر ممدوح سمير مصطفى حازم شومان"], "podcasts": ["بودكاست وعي بودكاست ايه المشكلة إسلامي", "بودكاست وعي بودكاست ايه المشكلة بودكاست فاهم بودكاست بدون ورق"], "youth": ["بناء وعي الشباب ومواجهة الفتن أحمد السيد علاء حامد محمد الغليظ"], "fiqh_family": ["الفقه الميسر وبناء الأسرة المسلمة دروس", "الفقه الميسر وبناء الأسرة وتربية الأبناء عثمان الخميس ياسر الحزيمي"], "hadith_sharh": ["شرح الأربعين النووية رياض الصالحين عثمان الخميس ابن عثيمين"], "serenity": ["علاج القلق والهموم التوكل والرضا ياسر ممدوح أحمد العربي بدر المشاري"]};

  const CLIENT_OFF_CURRICULUM_TERMS = ["اثني عشر", "احمد سلمان", "الاثني عشريه", "الامام الباقر عليه السلام", "الامام الحسين عليه السلام", "الامام الرضا عليه السلام", "الامام الصادق عليه السلام", "الامام الكاظم عليه السلام", "الامام علي عليه السلام", "الحوزه", "الخامنئي", "الخميني", "الرادود", "السيد بهاء الموسوي", "السيد محمد الصافي", "السيد محمد باقر", "السيد منير الخباز", "السيده زينب عليها السلام", "السيستاني", "الشيخ جعفر الابراهيمي", "الشيخ فاضل المالكي", "الشيرازي", "الشيعه", "الشيعي", "العتبه الحسينيه", "العتبه العباسيه", "العتبه العلويه", "الفالي", "القزويني", "الكربلائي", "الماتم", "المدرسي", "المرجعيه", "المهاجر", "النجف الاشرف", "الوائلي", "اليعقوبي", "امير القريشي", "اهل البيت عليهم السلام", "ايه الله", "ايه الله العظمي", "تطبير", "جعفر الابراهيمي", "حبيب الكاظمي", "حسينيه", "حوزه", "حيدر المولي", "دعاء الندبه", "دعاء كميل", "رشيد الحسيني", "زمان الحسناوي", "زياره عاشوراء", "سماحه السيد", "صاحب الزمان", "صباح شبر", "عجل الله فرجه", "عجل لوليك", "علي الكوراني", "فاطمه الزهراء عليها السلام", "قم المقدسه", "قناه الانوار", "قناه الكوثر", "قناه المعارف", "قناه المهدي", "قناه فدك", "كربلاء الفضائيه", "كمال الحيدري", "لطميات", "لطميه", "ماتم", "مجلس عزاء", "محمد صنقور", "ملا باسم", "نعي حسيني", "ياسر الحبيب"];
  function isSunniCleanItem(it) {
    if (!it) return false;
    const hay = String((it.title || "") + " " + (it.channel || ""))
      .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
    for (let i = 0; i < CLIENT_OFF_CURRICULUM_TERMS.length; i++) {
      if (hay.includes(CLIENT_OFF_CURRICULUM_TERMS[i])) return false;
    }
    return true;
  }

  const SVG = {
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v1a7 7 0 0 1-14 0v-1"/><path d="M12 18v4M8 22h8"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.14v14l11-7-11-7z"/></svg>',
    folder: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>',
    ban: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><line x1="5.6" y1="5.6" x2="18.4" y2="18.4"/></svg>',
    restore: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16h14v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1h1V4H7v2h1a1 1 0 0 1 1 1z"/></svg>',
    headphones: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>',
    ext: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>'
  };

  let cloudCatalog = { folders: null, items: [], hiddenKeys: [], hiddenMeta: {}, removedDefaultIds: [] };
  try {
    const saved = JSON.parse(localStorage.getItem(CLOUD_CACHE_KEY) || localStorage.getItem("tilawat_podcasts_catalog_v1") || "null");
    if (saved && typeof saved === "object") {
      cloudCatalog = {
        folders: Array.isArray(saved.folders) && saved.folders.length ? saved.folders : null,
        items: Array.isArray(saved.items) ? saved.items : [],
        hiddenKeys: Array.isArray(saved.hiddenKeys) ? saved.hiddenKeys : [],
        hiddenMeta: (saved.hiddenMeta && typeof saved.hiddenMeta === "object") ? saved.hiddenMeta : {},
        removedDefaultIds: Array.isArray(saved.removedDefaultIds) ? saved.removedDefaultIds : []
      };
    }
  } catch {}

  let discoverCache = {};
  try {
    const dc = JSON.parse(localStorage.getItem(DISCOVER_CACHE_KEY) || "{}");
    if (dc && typeof dc === "object") discoverCache = dc;
  } catch {}

  let watchedSet = new Set();
  try {
    const w = JSON.parse(localStorage.getItem(WATCHED_KEY) || "[]");
    if (Array.isArray(w)) watchedSet = new Set(w);
  } catch {}

  let favItems = [];
  try {
    const fv = JSON.parse(localStorage.getItem(FAVS_KEY) || "[]");
    if (Array.isArray(fv)) favItems = fv;
  } catch {}

  const playlistEpisodesCache = new Map();

  let activeFolderId = "seerah"; // folderId | "all" | "favs" | "admin_hidden"
  let searchFilter = "";
  let liveSearchMode = false;
  let liveSearchResults = [];
  let liveSearchLoading = false;
  let discoverLoadingFolder = "";
  let activePlayer = null; // { item, episodes:[], epIndex:0, audioFocus:false, loadingPlaylist:false }

  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }
  function notify(msg) {
    if (typeof window.showToast === "function") window.showToast(msg);
  }
  function isAdmin() {
    return Boolean(window.__TILAWAT_IS_ADMIN__);
  }
  function getApi() {
    return window.__TILAWAT_PODCASTS_BRIDGE__ || null;
  }
  function getRemovedDefaultIds() {
    return Array.isArray(cloudCatalog.removedDefaultIds) ? cloudCatalog.removedDefaultIds : [];
  }
  function getFolders() {
    const removedSet = new Set(getRemovedDefaultIds());
    if (Array.isArray(cloudCatalog.folders) && cloudCatalog.folders.length > 0) {
      const defMap = new Map(DEFAULT_FOLDERS.map((d) => [d.id, d]));
      const merged = cloudCatalog.folders.map((fl) => {
        const def = defMap.get(fl.id);
        const legList = LEGACY_DEFAULT_QUERIES[fl.id] || [];
        if (def && (!fl.query || legList.includes(fl.query))) {
          return { ...fl, query: def.query, desc: def.desc };
        }
        return fl;
      });
      const existingIds = new Set(merged.map((f) => f.id));
      DEFAULT_FOLDERS.forEach((def) => {
        if (!existingIds.has(def.id) && !removedSet.has(def.id)) merged.push(def);
      });
      return merged;
    }
    return DEFAULT_FOLDERS.filter((d) => !removedSet.has(d.id));
  }
  function getItems() {
    return Array.isArray(cloudCatalog.items) ? cloudCatalog.items : [];
  }
  function getHiddenKeys() {
    return Array.isArray(cloudCatalog.hiddenKeys) ? cloudCatalog.hiddenKeys : [];
  }
  function getHiddenMeta() {
    return (cloudCatalog.hiddenMeta && typeof cloudCatalog.hiddenMeta === "object") ? cloudCatalog.hiddenMeta : {};
  }
  function getContentKey(it) {
    if (!it) return "";
    if (it.playlistId) return "pl:" + String(it.playlistId).trim();
    if (it.videoId) return "v:" + String(it.videoId).trim();
    return "";
  }
  function isItemHidden(it) {
    const k = getContentKey(it);
    if (!k) return false;
    const set = new Set(getHiddenKeys());
    if (set.has(k)) return true;
    if (it.videoId && set.has("v:" + String(it.videoId).trim())) return true;
    return false;
  }
  function saveWatched() {
    try { localStorage.setItem(WATCHED_KEY, JSON.stringify(Array.from(watchedSet).slice(-400))); } catch {}
  }
  function saveFavs() {
    try { localStorage.setItem(FAVS_KEY, JSON.stringify(favItems.slice(0, 120))); } catch {}
  }
  function isFavItem(it) {
    const key = getContentKey(it);
    return key ? favItems.some((x) => getContentKey(x) === key) : false;
  }
  function toggleFavItem(it) {
    const key = getContentKey(it);
    if (!key) return;
    const idx = favItems.findIndex((x) => getContentKey(x) === key);
    if (idx >= 0) {
      favItems.splice(idx, 1);
      notify("تمت الإزالة من المفضلة");
    } else {
      favItems.unshift({
        id: it.id || ("fav_" + Date.now()),
        type: it.type || (it.playlistId ? "playlist" : "video"),
        videoId: it.videoId || "",
        playlistId: it.playlistId || "",
        title: it.title || "بودكاست",
        channel: it.channel || "يوتيوب",
        duration: it.duration || "",
        episodeCount: it.episodeCount || 0,
        thumbnail: it.thumbnail || "",
        folderId: it.folderId || activeFolderId
      });
      notify("تم الحفظ في مفضلة البودكاست ♥");
    }
    saveFavs();
    renderPodcastsView();
  }

  function parseYtUrlClient(raw) {
    const s = String(raw || "").trim();
    if (!s) return { videoId: "", playlistId: "" };
    if (/^[a-zA-Z0-9_-]{11}$/.test(s)) return { videoId: s, playlistId: "" };
    if (/^(?:PL|UU|OLAK5uy_|FL)[a-zA-Z0-9_-]{10,}$/.test(s)) return { videoId: "", playlistId: s };
    let videoId = "";
    let playlistId = "";
    try {
      const u = new URL(s.startsWith("http") ? s : ("https://" + s));
      const host = u.hostname.replace(/^www\.|^m\./, "").toLowerCase();
      if (host === "youtu.be") videoId = u.pathname.split("/").filter(Boolean)[0] || "";
      else if (host.includes("youtube.com") || host.includes("youtube-nocookie.com")) {
        videoId = u.searchParams.get("v") || "";
        if (!videoId) {
          const segs = u.pathname.split("/").filter(Boolean);
          if (["shorts", "embed", "live", "v"].includes(segs[0]) && segs[1]) videoId = segs[1];
        }
      }
      playlistId = u.searchParams.get("list") || "";
    } catch {
      const vm = s.match(/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([a-zA-Z0-9_-]{11})/);
      const lm = s.match(/[?&]list=([a-zA-Z0-9_-]+)/);
      if (vm) videoId = vm[1];
      if (lm) playlistId = lm[1];
    }
    return {
      videoId: /^[a-zA-Z0-9_-]{11}$/.test(videoId) ? videoId : "",
      playlistId: /^[a-zA-Z0-9_-]{10,80}$/.test(playlistId) ? playlistId : ""
    };
  }

  async function resolveYouTubeRemote(urlStr, preferMode = "") {
    try {
      const parsed = parseYtUrlClient(urlStr);
      const qs = parsed.playlistId && preferMode !== "video"
        ? ("?action=resolve&list=" + encodeURIComponent(parsed.playlistId) + (parsed.videoId ? ("&v=" + encodeURIComponent(parsed.videoId)) : ""))
        : ("?action=resolve&url=" + encodeURIComponent(urlStr) + (preferMode ? ("&prefer=" + preferMode) : ""));
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 14500);
      const res = await fetch(API_BASE + qs, { signal: ctrl.signal, cache: "no-store" });
      clearTimeout(t);
      if (res.ok) {
        const j = await res.json();
        if (j && j.ok && (j.type === "playlist" || j.type === "video")) return j;
      }
    } catch {}

    const parsed = parseYtUrlClient(urlStr);
    if (parsed.playlistId && preferMode !== "video") {
      return {
        ok: true,
        type: "playlist",
        playlistId: parsed.playlistId,
        videoId: parsed.videoId || "",
        title: "قائمة تشغيل يوتيوب",
        channel: "يوتيوب",
        thumbnail: parsed.videoId ? ("https://i.ytimg.com/vi/" + parsed.videoId + "/hqdefault.jpg") : "",
        episodeCount: 0,
        episodes: []
      };
    }
    if (parsed.videoId) {
      let title = "حلقة بودكاست يوتيوب";
      let channel = "يوتيوب";
      try {
        const r = await fetch("https://www.youtube.com/oembed?url=" + encodeURIComponent("https://www.youtube.com/watch?v=" + parsed.videoId) + "&format=json");
        if (r.ok) {
          const j = await r.json();
          if (j.title) title = j.title;
          if (j.author_name) channel = j.author_name;
        }
      } catch {}
      return {
        ok: true,
        type: "video",
        videoId: parsed.videoId,
        playlistId: "",
        title,
        channel,
        duration: "",
        thumbnail: "https://i.ytimg.com/vi/" + parsed.videoId + "/hqdefault.jpg"
      };
    }
    return { ok: false, error: "تأكد من لصق رابط صحيح لحلقة أو قائمة تشغيل من يوتيوب." };
  }

  async function ensureDiscoverForFolder(folder, forceRefresh = false) {
    if (!folder || !folder.query) return;
    const cached = discoverCache[folder.id];
    const FRESH_MS = 6 * 3600 * 1000;
    if (!forceRefresh && cached && cached.q === folder.query && Array.isArray(cached.items) && cached.items.length && (Date.now() - (cached.ts || 0)) < FRESH_MS) {
      return;
    }
    if (discoverLoadingFolder === folder.id) return;
    discoverLoadingFolder = folder.id;
    renderPodcastsView();
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 14500);
      const url = API_BASE + "?action=discover&fid=" + encodeURIComponent(folder.id) + "&q=" + encodeURIComponent(folder.query);
      const res = await fetch(url, { signal: ctrl.signal, cache: "no-store" });
      clearTimeout(t);
      if (res.ok) {
        const j = await res.json();
        if (j && Array.isArray(j.items)) {
          discoverCache[folder.id] = { ts: Date.now(), q: folder.query, items: j.items };
          try { localStorage.setItem(DISCOVER_CACHE_KEY, JSON.stringify(discoverCache)); } catch {}
        }
      }
    } catch {}
    if (discoverLoadingFolder === folder.id) discoverLoadingFolder = "";
    renderPodcastsView();
  }

  async function runLiveYouTubeSearch(q) {
    const query = String(q || "").trim();
    if (!query) return;
    liveSearchMode = true;
    liveSearchLoading = true;
    liveSearchResults = [];
    renderPodcastsView();
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 14500);
      const res = await fetch(API_BASE + "?action=discover&q=" + encodeURIComponent(query), { signal: ctrl.signal, cache: "no-store" });
      clearTimeout(t);
      if (res.ok) {
        const j = await res.json();
        liveSearchResults = Array.isArray(j?.items) ? j.items : [];
      }
    } catch {}
    liveSearchLoading = false;
    renderPodcastsView();
  }

  // ================= حفظ التحديثات السحابية للمشرف (المجلدات + الإضافات + قائمة المخفي) =================
  async function persistCatalogToCloud(nextCatalog, okMsg) {
    const api = getApi();
    if (!api || typeof api.savePodcastsCatalog !== "function") {
      return notify("جسر الحفظ السحابي غير جاهز.");
    }
    const cleanPayload = {
      folders: Array.isArray(nextCatalog.folders) && nextCatalog.folders.length ? nextCatalog.folders : getFolders(),
      items: Array.isArray(nextCatalog.items) ? nextCatalog.items : getItems(),
      hiddenKeys: Array.isArray(nextCatalog.hiddenKeys) ? nextCatalog.hiddenKeys : getHiddenKeys(),
      hiddenMeta: (nextCatalog.hiddenMeta && typeof nextCatalog.hiddenMeta === "object") ? nextCatalog.hiddenMeta : getHiddenMeta(),
      removedDefaultIds: Array.isArray(nextCatalog.removedDefaultIds) ? nextCatalog.removedDefaultIds : getRemovedDefaultIds()
    };
    await api.savePodcastsCatalog(cleanPayload);
    cloudCatalog = cleanPayload;
    try { localStorage.setItem(CLOUD_CACHE_KEY, JSON.stringify(cloudCatalog)); } catch {}
    renderPodcastsView();
    if (okMsg) notify(okMsg);
  }

  async function adminHideContentItem(it) {
    if (!isAdmin() || !it) return;
    const key = getContentKey(it);
    if (!key) return;
    const nextKeys = Array.from(new Set([key, ...getHiddenKeys()]));
    const nextMeta = { ...getHiddenMeta() };
    nextMeta[key] = {
      key,
      type: it.type || (it.playlistId ? "playlist" : "video"),
      videoId: it.videoId || "",
      playlistId: it.playlistId || "",
      title: it.title || key,
      channel: it.channel || "يوتيوب",
      thumbnail: it.thumbnail || (it.videoId ? ("https://i.ytimg.com/vi/" + it.videoId + "/hqdefault.jpg") : ""),
      hiddenAt: Date.now()
    };
    // لو كان هذا العنصر مشغّلاً حالياً -> نغلقه فوراً
    if (activePlayer && getContentKey(activePlayer.item) === key) activePlayer = null;
    // لو كان مضافاً في مختارات المشرف أيضاً نزيله
    const nextItems = getItems().filter((x) => getContentKey(x) !== key);
    await persistCatalogToCloud(
      { folders: getFolders(), items: nextItems, hiddenKeys: nextKeys, hiddenMeta: nextMeta },
      "🚫 تم إخفاء المحتوى عن جميع المستخدمين بنجاح ✓"
    );
  }

  async function adminUnhideContentKey(key) {
    if (!isAdmin() || !key) return;
    const nextKeys = getHiddenKeys().filter((k) => k !== key);
    const nextMeta = { ...getHiddenMeta() };
    delete nextMeta[key];
    await persistCatalogToCloud(
      { folders: getFolders(), items: getItems(), hiddenKeys: nextKeys, hiddenMeta: nextMeta },
      "↩️ تم استعادة المحتوى وإظهاره مجدداً للجميع ✓"
    );
  }

  async function adminQuickPinLiveItem(item, targetFolderId) {
    if (!isAdmin()) return;
    const fId = targetFolderId && !["all", "favs", "admin_hidden"].includes(targetFolderId) ? targetFolderId : getFolders()[0].id;
    let episodes = Array.isArray(item.episodes) ? item.episodes : [];
    let epCount = item.episodeCount || episodes.length || 0;
    if ((item.type === "playlist" || item.playlistId) && item.playlistId && !episodes.length) {
      notify("⏳ جاري جلب جميع دروس القائمة لتثبيتها في المجلد...");
      const resolved = await resolveYouTubeRemote("https://www.youtube.com/playlist?list=" + item.playlistId);
      if (resolved && resolved.ok && Array.isArray(resolved.episodes)) {
        episodes = resolved.episodes.slice(0, 90);
        epCount = resolved.episodeCount || episodes.length;
      }
    }
    const items = [...getItems()];
    const dup = items.some((x) => x.folderId === fId && getContentKey(x) === getContentKey(item));
    if (dup) return notify("هذا المحتوى مثبّت بالفعل في هذا المجلد ✓");

    items.unshift({
      id: "pod_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
      folderId: fId,
      type: item.type || (item.playlistId ? "playlist" : "video"),
      videoId: item.videoId || (episodes[0]?.videoId || ""),
      playlistId: item.playlistId || "",
      title: item.title || "بودكاست",
      channel: item.channel || "يوتيوب",
      duration: item.duration || (epCount ? (epCount + " درس") : ""),
      thumbnail: item.thumbnail || (item.videoId ? ("https://i.ytimg.com/vi/" + item.videoId + "/hqdefault.jpg") : ""),
      episodeCount: epCount,
      episodes: episodes.map((e) => ({ videoId: e.videoId, title: e.title, duration: e.duration || "" })),
      addedAt: Date.now()
    });

    await persistCatalogToCloud({ folders: getFolders(), items }, "📌 تم تثبيت البودكاست في المجلد ونشره للجميع ✓");
  }

  // ================= تشغيل حلقة أو قائمة تشغيل كاملة درساً بدرس =================
  async function loadPlaylistEpisodesIntoPlayer(item, force = false) {
    if (!item || !item.playlistId) return;
    if (!force && playlistEpisodesCache.has(item.playlistId)) {
      const eps = playlistEpisodesCache.get(item.playlistId);
      if (activePlayer && activePlayer.item === item) {
        activePlayer.episodes = eps;
        activePlayer.loadingPlaylist = false;
        if (!item.videoId && eps[0]) item.videoId = eps[0].videoId;
        renderPodcastsView();
      }
      return;
    }
    if (activePlayer && activePlayer.item === item) {
      activePlayer.loadingPlaylist = true;
      renderPodcastsView();
    }
    const res = await resolveYouTubeRemote("https://www.youtube.com/playlist?list=" + item.playlistId);
    if (activePlayer && activePlayer.item === item) {
      activePlayer.loadingPlaylist = false;
      if (res && res.ok && Array.isArray(res.episodes) && res.episodes.length) {
        const cleanEps = res.episodes.filter((ep) => ep && ep.videoId && !isItemHidden({ videoId: ep.videoId }));
        playlistEpisodesCache.set(item.playlistId, cleanEps);
        activePlayer.episodes = cleanEps;
        if (!item.videoId && cleanEps[0]) item.videoId = cleanEps[0].videoId;
        if (cleanEps[0]?.videoId) { watchedSet.add(cleanEps[0].videoId); saveWatched(); }
      }
      renderPodcastsView();
    }
  }

  async function openPodcastPlayer(item) {
    if (!item) return;
    const mainAudio = document.getElementById("audioElement");
    if (mainAudio && !mainAudio.paused) { try { mainAudio.pause(); } catch {} }

    const isPl = item.type === "playlist" || Boolean(item.playlistId);
    const savedEps = Array.isArray(item.episodes) && item.episodes.length
      ? item.episodes.filter((ep) => ep && ep.videoId && !isItemHidden({ videoId: ep.videoId }))
      : (item.playlistId && playlistEpisodesCache.has(item.playlistId) ? playlistEpisodesCache.get(item.playlistId) : []);

    activePlayer = {
      item,
      episodes: savedEps,
      epIndex: 0,
      audioFocus: false,
      loadingPlaylist: isPl && !savedEps.length
    };
    const firstVid = (savedEps[0] && savedEps[0].videoId) || item.videoId || "";
    if (firstVid) { watchedSet.add(firstVid); saveWatched(); }
    renderPodcastsView();
    window.scrollTo({ top: 0, behavior: "smooth" });

    if (isPl && item.playlistId && !savedEps.length) {
      loadPlaylistEpisodesIntoPlayer(item, false);
    }
  }

  function buildEmbedUrl(playerState) {
    if (!playerState || !playerState.item) return "";
    const it = playerState.item;
    const eps = playerState.episodes || [];
    const curEp = eps[playerState.epIndex] || null;
    const vid = (curEp && curEp.videoId) || it.videoId || "";
    const plId = it.playlistId || "";

    if (vid && plId && !eps.length) {
      return "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(vid) + "?list=" + encodeURIComponent(plId) + "&autoplay=1&rel=0&modestbranding=1";
    }
    if (vid) {
      return "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(vid) + "?autoplay=1&rel=0&modestbranding=1";
    }
    if (plId) {
      return "https://www.youtube-nocookie.com/embed/videoseries?list=" + encodeURIComponent(plId) + "&autoplay=1&rel=0&modestbranding=1";
    }
    return "";
  }

  // ================= التنسيقات =================
  function injectStyles() {
    if (document.getElementById("tilawatPodcastsCss")) return;
    const css = [
      ".pod-shell { display: flex; flex-direction: column; gap: 15px; direction: rtl; padding-bottom: 46px; }",
      ".pod-hero {",
      "  padding: 20px 18px; border-radius: 22px;",
      "  background: radial-gradient(circle at top left, rgba(224,190,116,0.19), transparent 55%), linear-gradient(155deg, color-mix(in srgb, var(--surface) 88%, #072017), var(--surface));",
      "  border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 44%, var(--border));",
      "  display: flex; flex-direction: column; gap: 11px;",
      "}",
      ".pod-hero-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; flex-wrap: wrap; }",
      ".pod-hero h2 { margin: 0; font-family: 'Amiri', serif; font-size: clamp(1.45rem, 3.6vw, 1.95rem); color: var(--gold, #e0be74); }",
      ".pod-hero p { margin: 3px 0 0; font-size: 0.84rem; color: var(--muted); line-height: 1.7; }",
      ".pod-admin-bar { display: flex; gap: 7px; flex-wrap: wrap; align-items: center; }",
      ".pod-btn {",
      "  min-height: 36px; padding: 7px 13px; border-radius: 12px; font-family: inherit; font-size: 0.8rem; font-weight: 800;",
      "  cursor: pointer; text-decoration: none; display: inline-flex; align-items: center; justify-content: center; gap: 6px;",
      "  border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 38%, var(--border));",
      "  background: color-mix(in srgb, var(--bg) 48%, var(--surface)); color: var(--text); transition: transform 0.12s ease;",
      "}",
      ".pod-btn:active { transform: scale(0.96); }",
      ".pod-btn:disabled { opacity: 0.45; cursor: not-allowed; }",
      ".pod-btn svg { width: 15px; height: 15px; }",
      ".pod-btn.gold { background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14; border-color: transparent; }",
      ".pod-btn.emerald { background: linear-gradient(135deg, #10b981, #047857); color: #fff; border-color: transparent; }",
      ".pod-btn.danger { background: rgba(239,68,68,0.14); border-color: rgba(239,68,68,0.42); color: #f87171; }",
      ".pod-folders-row { display: grid; grid-template-columns: repeat(auto-fill, minmax(175px, 1fr)); gap: 9px; }",
      ".pod-folder-card {",
      "  padding: 12px 13px; border-radius: 16px; cursor: pointer; text-align: right; font-family: inherit;",
      "  background: color-mix(in srgb, var(--bg) 50%, var(--surface));",
      "  border: 1px solid var(--border); color: var(--text);",
      "  display: flex; flex-direction: column; gap: 5px; transition: all 0.16s ease;",
      "}",
      ".pod-folder-card:hover { border-color: color-mix(in srgb, var(--gold, #d4af64) 55%, var(--border)); transform: translateY(-1px); }",
      ".pod-folder-card.active {",
      "  background: linear-gradient(145deg, rgba(224,190,116,0.22), rgba(16,185,129,0.12));",
      "  border-color: var(--gold, #d4af64); box-shadow: 0 8px 22px rgba(0,0,0,0.2);",
      "}",
      ".pod-folder-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; }",
      ".pod-folder-ico { font-size: 1.25rem; line-height: 1; }",
      ".pod-folder-cnt { font-size: 0.7rem; font-weight: 800; padding: 2px 7px; border-radius: 999px; background: rgba(224,190,116,0.16); color: var(--gold, #e0be74); }",
      ".pod-folder-name { font-size: 0.86rem; font-weight: 800; color: var(--text); }",
      ".pod-folder-card.active .pod-folder-name { color: var(--gold, #e0be74); }",
      ".pod-folder-desc { font-size: 0.72rem; color: var(--muted); line-height: 1.45; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }",
      ".pod-player-box {",
      "  border-radius: 20px; overflow: hidden;",
      "  background: var(--surface); border: 1.5px solid color-mix(in srgb, var(--gold, #d4af64) 52%, var(--border));",
      "  box-shadow: 0 18px 46px rgba(0,0,0,0.34);",
      "}",
      ".pod-video-frame-wrap { position: relative; width: 100%; aspect-ratio: 16 / 9; background: #040d0a; transition: all 0.25s ease; }",
      ".pod-video-frame-wrap.audio-focus { aspect-ratio: auto; height: 92px; }",
      ".pod-video-frame-wrap iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; }",
      ".pod-player-meta { padding: 14px 16px; display: flex; flex-direction: column; gap: 10px; }",
      ".pod-ep-list { max-height: 340px; overflow-y: auto; display: flex; flex-direction: column; gap: 6px; padding-top: 8px; border-top: 1px dashed var(--border); }",
      ".pod-ep-row {",
      "  padding: 9px 11px; border-radius: 12px; border: 1px solid var(--border); cursor: pointer;",
      "  background: color-mix(in srgb, var(--bg) 52%, var(--surface));",
      "  display: flex; align-items: center; justify-content: space-between; gap: 9px; text-align: right; font-family: inherit; color: var(--text);",
      "}",
      ".pod-ep-row:hover { border-color: color-mix(in srgb, var(--gold, #d4af64) 55%, var(--border)); }",
      ".pod-ep-row.active { border-color: #10b981; background: rgba(16,185,129,0.16); }",
      ".pod-ep-num { width: 26px; height: 26px; border-radius: 8px; flex-shrink: 0; background: rgba(224,190,116,0.16); color: var(--gold, #e0be74); font-size: 0.72rem; font-weight: 900; display: grid; place-items: center; }",
      ".pod-ep-row.active .pod-ep-num { background: #10b981; color: #fff; }",
      ".pod-sec-hd { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }",
      ".pod-sec-hd h3 { margin: 0; font-family: 'Amiri', serif; font-size: 1.2rem; color: var(--gold, #e0be74); }",
      ".pod-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(265px, 1fr)); gap: 13px; }",
      ".pod-card {",
      "  border-radius: 18px; overflow: hidden; background: var(--surface);",
      "  border: 1px solid var(--border); display: flex; flex-direction: column;",
      "  transition: transform 0.15s ease, border-color 0.18s ease, box-shadow 0.18s ease;",
      "}",
      ".pod-card:hover { transform: translateY(-2px); border-color: color-mix(in srgb, var(--gold, #d4af64) 55%, var(--border)); box-shadow: 0 12px 28px rgba(0,0,0,0.22); }",
      ".pod-thumb { position: relative; width: 100%; aspect-ratio: 16 / 9; background: #071b14; overflow: hidden; cursor: pointer; }",
      ".pod-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }",
      ".pod-thumb-overlay {",
      "  position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0,0,0,0.08) 35%, rgba(0,0,0,0.72) 100%);",
      "  display: flex; align-items: center; justify-content: center;",
      "}",
      ".pod-play-fab { width: 46px; height: 46px; border-radius: 50%; background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14; display: grid; place-items: center; box-shadow: 0 8px 22px rgba(0,0,0,0.45); }",
      ".pod-play-fab svg { width: 20px; height: 20px; }",
      ".pod-type-badge { position: absolute; top: 8px; right: 8px; padding: 3px 9px; border-radius: 999px; font-size: 0.7rem; font-weight: 800; background: rgba(5,18,14,0.88); color: #f4d88c; border: 1px solid rgba(224,190,116,0.42); backdrop-filter: blur(6px); }",
      ".pod-type-badge.is-pl { background: rgba(16,185,129,0.9); color: #051c14; border-color: transparent; }",
      ".pod-dur-badge { position: absolute; bottom: 8px; left: 8px; padding: 2px 7px; border-radius: 7px; font-size: 0.7rem; font-weight: 800; background: rgba(0,0,0,0.78); color: #fff; direction: ltr; }",
      ".pod-card-body { padding: 12px 13px; display: flex; flex-direction: column; gap: 7px; flex: 1; justify-content: space-between; }",
      ".pod-card-title { margin: 0; font-size: 0.89rem; font-weight: 800; line-height: 1.5; color: var(--text); cursor: pointer; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }",
      ".pod-card-sub { font-size: 0.75rem; color: var(--muted); display: flex; align-items: center; justify-content: space-between; gap: 6px; }",
      ".pod-card-acts { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; padding-top: 6px; border-top: 1px dashed var(--border); }",
      ".pod-hidden-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; padding: 11px 13px; border-radius: 15px; background: var(--surface); border: 1px solid rgba(239,68,68,0.34); }",
      ".pod-modal-bg { position: fixed; inset: 0; z-index: 9890; background: rgba(2,10,8,0.82); backdrop-filter: blur(8px); display: flex; align-items: center; justify-content: center; padding: 14px; direction: rtl; }",
      ".pod-modal-bg.hidden { display: none !important; }",
      ".pod-modal { width: min(560px, 100%); max-height: 88vh; overflow-y: auto; padding: 18px; border-radius: 22px; background: var(--surface, #0c1f19); color: var(--text); border: 1.5px solid color-mix(in srgb, var(--gold, #d4af64) 50%, var(--border)); box-shadow: 0 24px 62px rgba(0,0,0,0.65); display: flex; flex-direction: column; gap: 12px; }",
      ".pod-inp { width: 100%; padding: 9px 12px; border-radius: 12px; border: 1px solid var(--border); background: color-mix(in srgb, var(--bg) 62%, var(--surface)); color: var(--text); font-family: inherit; font-size: 0.85rem; outline: none; }"
    ].join("\n");
    const st = document.createElement("style");
    st.id = "tilawatPodcastsCss";
    st.textContent = css;
    document.head.appendChild(st);
  }

  // ================= نافذة المشرف: إضافة حلقة أو قائمة تشغيل =================
  function openAdminAddYouTubeModal(presetFolderId) {
    if (!isAdmin()) return notify("هذه اللوحة متاحة لحساب المشرف فقط.");
    let bg = document.getElementById("podAdminModalBg");
    if (!bg) {
      document.body.insertAdjacentHTML("beforeend", '<div class="pod-modal-bg hidden" id="podAdminModalBg"><div class="pod-modal" id="podAdminModalSheet"></div></div>');
      bg = document.getElementById("podAdminModalBg");
      bg.addEventListener("click", (e) => { if (e.target === bg) bg.classList.add("hidden"); });
    }

    const folders = getFolders();
    const defFolder = presetFolderId && !["all", "favs", "admin_hidden"].includes(presetFolderId) ? presetFolderId : folders[0].id;
    let resolvedData = null;

    const sheet = document.getElementById("podAdminModalSheet");
    sheet.innerHTML = [
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">',
      '  <h3 style="margin:0;font-size:1.02rem;color:var(--gold);">🎙️ إضافة حلقة أو قائمة تشغيل من يوتيوب</h3>',
      '  <button type="button" class="pod-btn" id="podAdmCloseBtn" style="min-height:32px;padding:4px 9px;">' + SVG.close + '</button>',
      '</div>',
      '<p style="margin:0;font-size:0.79rem;color:var(--muted);line-height:1.65;">الصق رابط أي <strong>حلقة يوتيوب</strong> أو <strong>قائمة تشغيل كاملة (Playlist)</strong> وسيتعرف التطبيق تلقائياً على العنوان والقناة وجميع الدروس بالترتيب!</p>',
      '<div style="display:flex;gap:7px;flex-wrap:wrap;">',
      '  <input type="url" id="podAdmUrlInp" class="pod-inp" style="flex:1;min-width:210px;direction:ltr;" placeholder="https://youtube.com/playlist?list=PL... أو https://youtu.be/..." />',
      '  <button type="button" class="pod-btn gold" id="podAdmDetectBtn">' + SVG.search + '<span>تعرّف وجلب</span></button>',
      '</div>',
      '<div id="podAdmStatus" style="font-size:0.78rem;color:#34d399;font-weight:700;display:none;"></div>',
      '<div id="podAdmPreviewBox" style="display:none;flex-direction:column;gap:9px;padding:12px;border-radius:14px;background:color-mix(in srgb,var(--bg) 52%,var(--surface));border:1px solid var(--border);">',
      '  <div style="display:flex;gap:10px;align-items:center;">',
      '    <img id="podAdmPrevImg" src="" alt="" style="width:96px;height:54px;border-radius:10px;object-fit:cover;flex-shrink:0;" />',
      '    <div style="flex:1;min-width:0;">',
      '      <span id="podAdmPrevType" class="pod-folder-cnt"></span>',
      '      <div id="podAdmPrevEpCnt" style="font-size:0.74rem;color:var(--muted);margin-top:3px;"></div>',
      '    </div>',
      '  </div>',
      '  <label style="font-size:0.77rem;font-weight:800;color:var(--gold);">العنوان (يمكنك تعديله):</label>',
      '  <input type="text" id="podAdmTitleInp" class="pod-inp" />',
      '  <label style="font-size:0.77rem;font-weight:800;color:var(--gold);">اسم الشيخ / القناة:</label>',
      '  <input type="text" id="podAdmChanInp" class="pod-inp" />',
      '  <label style="font-size:0.77rem;font-weight:800;color:var(--gold);">المجلد:</label>',
      '  <select id="podAdmFolderSel" class="input-select">' +
            folders.map((fl) => '<option value="' + esc(fl.id) + '" ' + (fl.id === defFolder ? "selected" : "") + '>' + esc(fl.icon + " " + fl.name) + '</option>').join("") +
      '  </select>',
      '  <div id="podAdmEpPreviewList" style="max-height:130px;overflow-y:auto;font-size:0.75rem;color:var(--muted);display:flex;flex-direction:column;gap:4px;"></div>',
      '  <button type="button" class="pod-btn emerald" id="podAdmSaveBtn" style="padding:10px;font-size:0.88rem;">' + SVG.check + '<span>حفظ ونشر للجميع فوراً</span></button>',
      '</div>'
    ].join("\n");

    document.getElementById("podAdmCloseBtn").onclick = () => bg.classList.add("hidden");

    const runDetect = async () => {
      const urlVal = document.getElementById("podAdmUrlInp").value.trim();
      const stEl = document.getElementById("podAdmStatus");
      const prevBox = document.getElementById("podAdmPreviewBox");
      if (!urlVal) return notify("الصق رابط يوتيوب أولاً.");
      const parsed = parseYtUrlClient(urlVal);
      if (!parsed.videoId && !parsed.playlistId) return notify("الرابط غير صالح — الصق رابط حلقة أو قائمة تشغيل يوتيوب.");

      stEl.style.display = "block";
      stEl.textContent = parsed.playlistId
        ? "⏳ جاري جلب عنوان القائمة وجميع الدروس بالترتيب من يوتيوب..."
        : "⏳ جاري جلب بيانات الحلقة من يوتيوب...";

      const res = await resolveYouTubeRemote(urlVal);
      if (!res || !res.ok) {
        stEl.textContent = "❌ " + (res?.error || "تعذر جلب البيانات — تأكد من الرابط");
        return;
      }

      resolvedData = res;
      stEl.textContent = res.type === "playlist"
        ? ("✅ تم جلب قائمة التشغيل بنجاح (" + (res.episodes?.length || 0) + " درس جاهز للنشر)!")
        : "✅ تم جلب بيانات الحلقة بنجاح!";

      document.getElementById("podAdmPrevImg").src = res.thumbnail || "";
      document.getElementById("podAdmPrevType").textContent = res.type === "playlist" ? "قائمة تشغيل كاملة 📋" : "حلقة مفردة 🎙️";
      document.getElementById("podAdmPrevEpCnt").textContent = res.type === "playlist"
        ? ((res.episodes?.length ? (res.episodes.length + " درس تم جلبهم تلقائياً") : "قائمة تشغيل يوتيوب"))
        : (res.duration ? ("المدة: " + res.duration) : "جاهزة للتشغيل الفوري");
      document.getElementById("podAdmTitleInp").value = res.title || "";
      document.getElementById("podAdmChanInp").value = res.channel || "";

      const epBox = document.getElementById("podAdmEpPreviewList");
      if (res.type === "playlist" && Array.isArray(res.episodes) && res.episodes.length) {
        epBox.innerHTML = res.episodes.slice(0, 12).map((ep, i) =>
          '<div>' + (i + 1) + '. ' + esc(ep.title) + (ep.duration ? (' (' + esc(ep.duration) + ')') : '') + '</div>'
        ).join("") + (res.episodes.length > 12 ? ('<div style="color:var(--gold);">+ ' + (res.episodes.length - 12) + ' درس آخر...</div>') : '');
      } else {
        epBox.innerHTML = "";
      }
      prevBox.style.display = "flex";
    };

    document.getElementById("podAdmDetectBtn").onclick = runDetect;
    document.getElementById("podAdmUrlInp").addEventListener("paste", () => setTimeout(runDetect, 120));

    document.getElementById("podAdmSaveBtn").onclick = async () => {
      if (!resolvedData) return notify("اضغط «تعرّف وجلب» أولاً.");
      const title = document.getElementById("podAdmTitleInp").value.trim() || resolvedData.title;
      const channel = document.getElementById("podAdmChanInp").value.trim() || resolvedData.channel || "يوتيوب";
      const folderId = document.getElementById("podAdmFolderSel").value;
      const eps = Array.isArray(resolvedData.episodes)
        ? resolvedData.episodes.slice(0, 95).map((e) => ({ videoId: e.videoId, title: e.title, duration: e.duration || "" }))
        : [];

      const newItem = {
        id: "pod_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
        folderId,
        type: resolvedData.type,
        videoId: resolvedData.videoId || (eps[0]?.videoId || ""),
        playlistId: resolvedData.playlistId || "",
        title,
        channel,
        duration: resolvedData.duration || (eps.length ? (eps.length + " درس") : ""),
        thumbnail: resolvedData.thumbnail || "",
        episodeCount: resolvedData.episodeCount || eps.length || 0,
        episodes: eps,
        addedAt: Date.now()
      };

      const k = getContentKey(newItem);
      const nextHiddenKeys = getHiddenKeys().filter((hk) => hk !== k);
      const btn = document.getElementById("podAdmSaveBtn");
      btn.disabled = true;
      try {
        await persistCatalogToCloud(
          { folders: getFolders(), items: [newItem, ...getItems()], hiddenKeys: nextHiddenKeys },
          "✅ تم نشر البودكاست في المجلد المختار لجميع المستخدمين ✓"
        );
        activeFolderId = folderId;
        liveSearchMode = false;
        bg.classList.add("hidden");
        renderPodcastsView();
      } catch (err) {
        notify("❌ تعذر الحفظ: " + (err?.message || "تأكد من صلاحية المشرف"));
      } finally {
        btn.disabled = false;
      }
    };

    bg.classList.remove("hidden");
  }

  // ================= نافذة المشرف: إدارة المجلدات =================
  function openAdminFoldersModal() {
    if (!isAdmin()) return notify("هذه اللوحة متاحة لحساب المشرف فقط.");
    let bg = document.getElementById("podAdminModalBg");
    if (!bg) {
      document.body.insertAdjacentHTML("beforeend", '<div class="pod-modal-bg hidden" id="podAdminModalBg"><div class="pod-modal" id="podAdminModalSheet"></div></div>');
      bg = document.getElementById("podAdminModalBg");
      bg.addEventListener("click", (e) => { if (e.target === bg) bg.classList.add("hidden"); });
    }

    const folders = [...getFolders()];
    const sheet = document.getElementById("podAdminModalSheet");
    sheet.innerHTML = [
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">',
      '  <h3 style="margin:0;font-size:1.02rem;color:var(--gold);">📁 إدارة مجلدات البودكاست</h3>',
      '  <button type="button" class="pod-btn" id="podFldCloseBtn" style="min-height:32px;padding:4px 9px;">' + SVG.close + '</button>',
      '</div>',
      '<div style="display:flex;flex-direction:column;gap:7px;">' +
        folders.map((fl, idx) =>
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 11px;border-radius:12px;background:color-mix(in srgb,var(--bg) 52%,var(--surface));border:1px solid var(--border);">' +
            '<div style="min-width:0;flex:1;">' +
              '<strong style="font-size:0.86rem;color:var(--gold);">' + esc(fl.icon + " " + fl.name) + '</strong>' +
              '<div style="font-size:0.73rem;color:var(--muted);">' + esc(fl.desc || "") + '</div>' +
            '</div>' +
            '<button type="button" class="pod-btn danger" data-del-fld="' + idx + '" style="min-height:30px;padding:3px 9px;font-size:0.74rem;">' + SVG.trash + '</button>' +
          '</div>'
        ).join("") +
      '</div>',
      '<form id="podAddFolderForm" style="display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:14px;border:1px dashed color-mix(in srgb,var(--gold) 45%,var(--border));">',
      '  <strong style="font-size:0.84rem;color:var(--gold);">+ إنشاء مجلد جديد</strong>',
      '  <div style="display:flex;gap:7px;">',
      '    <input type="text" id="podNewFldIco" class="pod-inp" style="width:68px;text-align:center;" value="🎧" maxlength="4" />',
      '    <input type="text" id="podNewFldName" class="pod-inp" style="flex:1;" placeholder="اسم المجلد (مثال: قصص الصحابة، العقيدة...)" required />',
      '  </div>',
      '  <input type="text" id="podNewFldDesc" class="pod-inp" placeholder="وصف مختصر للمجلد..." />',
      '  <input type="text" id="podNewFldQuery" class="pod-inp" placeholder="كلمة بحث يوتيوب التلقائية للمجلد (اختياري)" />',
      '  <button type="submit" class="pod-btn gold">' + SVG.plus + '<span>إضافة المجلد للجميع</span></button>',
      '</form>'
    ].join("\n");

    document.getElementById("podFldCloseBtn").onclick = () => bg.classList.add("hidden");

    sheet.querySelectorAll("[data-del-fld]").forEach((btn) => {
      btn.onclick = async () => {
        const idx = Number(btn.dataset.delFld);
        if (folders.length <= 1) return notify("يجب أن يبقى مجلد واحد على الأقل.");
        if (!confirm("حذف مجلد «" + folders[idx].name + "»؟")) return;
        const removed = folders.splice(idx, 1)[0];
        if (activeFolderId === removed.id) activeFolderId = folders[0].id;
        const nextRemoved = DEFAULT_FOLDERS.some((d) => d.id === removed.id)
          ? Array.from(new Set([...getRemovedDefaultIds(), removed.id]))
          : getRemovedDefaultIds();
        await persistCatalogToCloud({ folders, items: getItems(), removedDefaultIds: nextRemoved }, "تم حذف المجلد ✓");
        openAdminFoldersModal();
      };
    });

    document.getElementById("podAddFolderForm").onsubmit = async (e) => {
      e.preventDefault();
      const name = document.getElementById("podNewFldName").value.trim();
      if (!name) return;
      const icon = document.getElementById("podNewFldIco").value.trim() || "🎙️";
      const desc = document.getElementById("podNewFldDesc").value.trim() || ("مجلد " + name);
      const query = document.getElementById("podNewFldQuery").value.trim() || ("بودكاست " + name + " إسلامي");
      const newFld = { id: "fld_" + Date.now().toString(36), name, icon, desc, query };
      await persistCatalogToCloud({ folders: [...folders, newFld], items: getItems() }, "✅ تم إنشاء المجلد الجديد بنجاح ✓");
      activeFolderId = newFld.id;
      openAdminFoldersModal();
    };

    bg.classList.remove("hidden");
  }

  // ================= رسم بطاقة بودكاست / قائمة تشغيل =================
  function renderCardHtml(it, idx, isLiveCard, isAdm) {
    const isPl = it.type === "playlist" || Boolean(it.playlistId);
    const fav = isFavItem(it);
    const watched = it.videoId && watchedSet.has(it.videoId);
    const thumb = it.thumbnail || (it.videoId ? ("https://i.ytimg.com/vi/" + it.videoId + "/hqdefault.jpg") : "");
    const dataPrefix = isLiveCard ? "live" : "saved";
    const durLbl = it.duration || (isPl && it.episodeCount ? (it.episodeCount + " درس") : "");

    return '<article class="pod-card">' +
      '<div class="pod-thumb" data-pod-play="' + dataPrefix + ":" + idx + '">' +
        (thumb ? '<img src="' + esc(thumb) + '" loading="lazy" alt="" />' : '') +
        '<div class="pod-thumb-overlay"><span class="pod-play-fab">' + SVG.play + '</span></div>' +
        '<span class="pod-type-badge ' + (isPl ? "is-pl" : "") + '">' + (isPl ? "قائمة تشغيل 📋" : "حلقة 🎙️") + '</span>' +
        (durLbl ? '<span class="pod-dur-badge">' + esc(durLbl) + '</span>' : '') +
      '</div>' +
      '<div class="pod-card-body">' +
        '<div>' +
          '<h4 class="pod-card-title" data-pod-play="' + dataPrefix + ":" + idx + '">' + esc(it.title) + '</h4>' +
          '<div class="pod-card-sub">' +
            '<span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(it.channel || "يوتيوب") + '</span>' +
            (watched ? '<span style="color:#34d399;font-weight:800;flex-shrink:0;">✓ تم التشغيل</span>' : '') +
          '</div>' +
        '</div>' +
        '<div class="pod-card-acts">' +
          '<button type="button" class="pod-btn gold" style="flex:1;min-height:32px;padding:4px 10px;font-size:0.75rem;" data-pod-play="' + dataPrefix + ":" + idx + '">' + SVG.play + '<span>' + (isPl ? "فتح الدروس" : "استماع الآن") + '</span></button>' +
          '<button type="button" class="pod-btn" style="min-height:32px;padding:4px 9px;' + (fav ? "color:#ef4444;border-color:rgba(239,68,68,0.45);" : "") + '" data-pod-fav="' + dataPrefix + ":" + idx + '" title="حفظ في المفضلة">' + SVG.heart + '</button>' +
          (isAdm && isLiveCard ? '<button type="button" class="pod-btn emerald" style="min-height:32px;padding:4px 8px;font-size:0.72rem;" data-pod-pin="' + idx + '" title="تثبيت في هذا المجلد للجميع">' + SVG.pin + '<span>تثبيت</span></button>' : '') +
          (isAdm && isLiveCard ? '<button type="button" class="pod-btn danger" style="min-height:32px;padding:4px 8px;font-size:0.72rem;" data-pod-hide="' + idx + '" title="إخفاء ومنع ظهوره للجميع">' + SVG.ban + '<span>إخفاء</span></button>' : '') +
          (isAdm && !isLiveCard ? '<button type="button" class="pod-btn danger" style="min-height:32px;padding:4px 9px;" data-pod-del="' + esc(it.id) + '" title="حذف من المجلد">' + SVG.trash + '</button>' : '') +
        '</div>' +
      '</div>' +
    '</article>';
  }

  // ================= الرسم الرئيسي لتبويب البودكاستات =================
  function renderPodcastsView() {
    const root = document.getElementById("podcastsHubRoot");
    if (!root) return;

    const adm = isAdmin();
    const folders = getFolders();
    const allSavedItems = getItems().filter((it) => !isItemHidden(it));
    const hiddenKeysList = getHiddenKeys();
    const hiddenMetaMap = getHiddenMeta();
    const currentFolder = folders.find((f) => f.id === activeFolderId) || null;

    // 1) قسم المشغّل الداخلي (يدعم قوائم التشغيل درساً بدرس + وضع التركيز الصوتي)
    let playerHtml = "";
    if (activePlayer && activePlayer.item) {
      const pIt = activePlayer.item;
      const isPl = pIt.type === "playlist" || Boolean(pIt.playlistId);
      const eps = activePlayer.episodes || [];
      const curEp = eps[activePlayer.epIndex] || null;
      const curTitle = (curEp && curEp.title) || pIt.title;
      const curVid = (curEp && curEp.videoId) || pIt.videoId || "";
      const ytExternalUrl = curVid
        ? ("https://www.youtube.com/watch?v=" + curVid + (pIt.playlistId ? ("&list=" + pIt.playlistId) : ""))
        : ("https://www.youtube.com/playlist?list=" + pIt.playlistId);
      const embedUrl = buildEmbedUrl(activePlayer);

      playerHtml = [
        '<section class="pod-player-box" id="podActivePlayerBox">',
        '  <div class="pod-video-frame-wrap ' + (activePlayer.audioFocus ? "audio-focus" : "") + '">',
        (embedUrl ? ('<iframe src="' + esc(embedUrl) + '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>') : ''),
        '  </div>',
        '  <div class="pod-player-meta">',
        '    <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;flex-wrap:wrap;">',
        '      <div style="flex:1;min-width:200px;">',
        '        <strong style="font-size:1rem;color:var(--gold);line-height:1.45;display:block;">' + esc(curTitle) + '</strong>',
        '        <div style="font-size:0.78rem;color:var(--muted);margin-top:2px;">' + esc(pIt.channel || "يوتيوب") + (eps.length ? (' • الدرس ' + (activePlayer.epIndex + 1) + ' من ' + eps.length) : '') + '</div>',
        '      </div>',
        '      <div style="display:flex;gap:6px;flex-wrap:wrap;">',
        '        <button type="button" class="pod-btn ' + (activePlayer.audioFocus ? "emerald" : "") + '" id="podAudioFocusBtn" style="min-height:33px;padding:4px 10px;font-size:0.75rem;">' + SVG.headphones + '<span>' + (activePlayer.audioFocus ? "إظهار الفيديو" : "تركيز صوتي") + '</span></button>',
        (adm ? '<button type="button" class="pod-btn danger" id="podHideActiveBtn" style="min-height:33px;padding:4px 10px;font-size:0.75rem;">' + SVG.ban + '<span>إخفاء للجميع</span></button>' : ''),
        '        <button type="button" class="pod-btn" id="podShareActiveBtn" style="min-height:33px;padding:4px 10px;font-size:0.75rem;">' + SVG.share + '<span>مشاركة</span></button>',
        '        <a class="pod-btn" href="' + esc(ytExternalUrl) + '" target="_blank" rel="noopener" style="min-height:33px;padding:4px 10px;font-size:0.75rem;">' + SVG.ext + '<span>يوتيوب</span></a>',
        '        <button type="button" class="pod-btn danger" id="podClosePlayerBtn" style="min-height:33px;padding:4px 9px;">' + SVG.close + '</button>',
        '      </div>',
        '    </div>',
        (eps.length > 1
          ? '<div style="display:flex;gap:7px;flex-wrap:wrap;align-items:center;">' +
              '<button type="button" class="pod-btn" id="podPrevEpBtn" ' + (activePlayer.epIndex <= 0 ? "disabled" : "") + '>→ الدرس السابق</button>' +
              '<button type="button" class="pod-btn gold" id="podNextEpBtn" ' + (activePlayer.epIndex + 1 >= eps.length ? "disabled" : "") + '>الدرس التالي ←</button>' +
              '<span style="font-size:0.76rem;color:var(--muted);margin-right:auto;">قائمة الدروس (' + eps.length + ' درس)</span>' +
            '</div>'
          : ''),
        (activePlayer.loadingPlaylist
          ? '<div style="font-size:0.82rem;color:var(--gold);font-weight:700;padding:8px 0;">⏳ جاري جلب دروس قائمة التشغيل درساً بدرس من يوتيوب...</div>'
          : (eps.length
              ? '<div class="pod-ep-list">' +
                  eps.map((ep, eIdx) => {
                    const isAct = eIdx === activePlayer.epIndex;
                    const done = watchedSet.has(ep.videoId);
                    return '<button type="button" class="pod-ep-row ' + (isAct ? "active" : "") + '" data-pod-ep-idx="' + eIdx + '">' +
                      '<div style="display:flex;align-items:center;gap:8px;min-width:0;flex:1;">' +
                        '<span class="pod-ep-num">' + (done && !isAct ? "✓" : (eIdx + 1)) + '</span>' +
                        '<span style="font-size:0.82rem;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(ep.title) + '</span>' +
                      '</div>' +
                      (ep.duration ? '<span style="font-size:0.72rem;color:var(--muted);direction:ltr;flex-shrink:0;">' + esc(ep.duration) + '</span>' : '') +
                    '</button>';
                  }).join("") +
                '</div>'
              : (isPl && pIt.playlistId
                  ? '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding-top:6px;border-top:1px dashed var(--border);">' +
                      '<span style="font-size:0.78rem;color:var(--muted);">لم تُجلب قائمة الدروس بعد — اضغط لتحديث الدروس من يوتيوب.</span>' +
                      '<button type="button" class="pod-btn gold" id="podRetryEpsBtn" style="min-height:31px;padding:3px 10px;font-size:0.75rem;">↻ جلب الدروس الآن</button>' +
                    '</div>'
                  : ''))),
        '  </div>',
        '</section>'
      ].join("\n");
    }

    // 2) تصفية العناصر (مع استبعاد أي فيديو/قائمة أخفاها المشرف عن الجميع!)
    let savedList = [];
    if (activeFolderId === "favs") {
      savedList = favItems.filter((it) => !isItemHidden(it));
    } else if (activeFolderId === "all") {
      savedList = allSavedItems;
    } else if (activeFolderId !== "admin_hidden") {
      savedList = allSavedItems.filter((it) => it.folderId === activeFolderId);
    }

    if (searchFilter && !liveSearchMode && activeFolderId !== "admin_hidden") {
      const qL = searchFilter.toLowerCase();
      savedList = savedList.filter((it) => (it.title + " " + (it.channel || "")).toLowerCase().includes(qL));
    }

    let liveList = [];
    if (liveSearchMode) {
      liveList = liveSearchResults.filter((it) => !isItemHidden(it) && isSunniCleanItem(it));
    } else if (currentFolder && currentFolder.query) {
      const cached = discoverCache[currentFolder.id];
      liveList = (cached && Array.isArray(cached.items)) ? cached.items.filter((it) => !isItemHidden(it) && isSunniCleanItem(it)) : [];
      if (searchFilter) {
        const qL = searchFilter.toLowerCase();
        liveList = liveList.filter((it) => (it.title + " " + (it.channel || "")).toLowerCase().includes(qL));
      }
    }

    // 3) محتوى تبويب «🚫 المخفي للمشرف» (يظهر للمشرف فقط لإخفاء أو استعادة أي فيديو/قائمة تشغيل)
    let adminHiddenSectionHtml = "";
    if (adm && !liveSearchMode && activeFolderId === "admin_hidden") {
      adminHiddenSectionHtml = [
        '<div class="pod-sec-hd">',
        '  <h3>🚫 المحتوى المخفي عن المستخدمين (' + hiddenKeysList.length + ')</h3>',
        (hiddenKeysList.length ? '<button type="button" class="pod-btn" id="podUnhideAllBtn" style="min-height:31px;padding:3px 10px;font-size:0.75rem;">↩️ استعادة الكل</button>' : ''),
        '</div>',
        '<form id="podBanLinkForm" style="display:flex;gap:7px;flex-wrap:wrap;padding:12px;border-radius:15px;background:var(--surface);border:1px solid rgba(239,68,68,0.34);">',
        '  <input type="url" id="podBanLinkInp" class="pod-inp" style="flex:1;min-width:210px;direction:ltr;" placeholder="الصق رابط أي فيديو أو قائمة تشغيل يوتيوب لمنع ظهوره للجميع..." />',
        '  <button type="submit" class="pod-btn danger">' + SVG.ban + '<span>حظر وإخفاء الرابط</span></button>',
        '</form>',
        (hiddenKeysList.length
          ? '<div style="display:flex;flex-direction:column;gap:8px;">' +
              hiddenKeysList.map((hk) => {
                const meta = hiddenMetaMap[hk] || {};
                const isPlH = hk.startsWith("pl:") || meta.type === "playlist";
                return '<div class="pod-hidden-row">' +
                  '<div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1;">' +
                    (meta.thumbnail ? '<img src="' + esc(meta.thumbnail) + '" alt="" style="width:74px;height:42px;border-radius:8px;object-fit:cover;flex-shrink:0;" />' : '') +
                    '<div style="min-width:0;flex:1;">' +
                      '<div style="font-size:0.86rem;font-weight:800;color:var(--text);">' + esc(meta.title || hk) + '</div>' +
                      '<div style="font-size:0.74rem;color:var(--muted);">' + (isPlH ? "قائمة تشغيل محظورة 📋" : "فيديو محظور 🎙️") + (meta.channel ? (" • " + esc(meta.channel)) : "") + '</div>' +
                    '</div>' +
                  '</div>' +
                  '<button type="button" class="pod-btn emerald" data-pod-unhide="' + esc(hk) + '" style="min-height:33px;padding:4px 11px;font-size:0.76rem;">' + SVG.restore + '<span>إظهار للجميع</span></button>' +
                '</div>';
              }).join("") +
            '</div>'
          : '<div style="text-align:center;padding:24px;color:var(--muted);font-size:0.85rem;">لا توجد أي قوائم أو فيديوهات مخفية حالياً. اضغط «🚫 إخفاء» على أي كارت في أي مجلد لمنع ظهوره للمستخدمين فوراً.</div>')
      ].join("\n");
    }

    root.innerHTML = [
      '<div class="pod-hero">',
      '  <div class="pod-hero-top">',
      '    <div>',
      '      <h2>بودكاستات ودروس يوتيوب 🎙️</h2>',
      '      <p>مكتبة بودكاستات وسلاسل مرئية وصوتية مباشرة من يوتيوب مقسّمة في مجلدات منظّمة، تُشغَّل داخل التطبيق درساً بدرس.</p>',
      '    </div>',
      (adm
        ? '<div class="pod-admin-bar">' +
            '<button type="button" class="pod-btn gold" id="podOpenAddYtBtn">' + SVG.plus + '<span>إضافة حلقة / قائمة يوتيوب</span></button>' +
            '<button type="button" class="pod-btn" id="podOpenFoldersBtn">' + SVG.folder + '<span>إدارة المجلدات</span></button>' +
          '</div>'
        : ''),
      '  </div>',
      '  <form id="podSearchForm" style="display:flex;gap:7px;flex-wrap:wrap;">',
      '    <input type="search" id="podSearchInp" class="input-search" style="flex:1;min-width:200px;" value="' + esc(searchFilter) + '" placeholder="ابحث داخل البودكاست أو اكتب للبحث مباشرة في يوتيوب..." autocomplete="off" />',
      '    <button type="submit" class="pod-btn gold">' + SVG.search + '<span>بحث في يوتيوب</span></button>',
      (liveSearchMode ? '<button type="button" class="pod-btn" id="podExitLiveSearchBtn">العودة للمجلدات</button>' : ''),
      '  </form>',
      '  <div style="display:flex;gap:6px;flex-wrap:wrap;">',
      '    <button type="button" class="pill ' + (!liveSearchMode && activeFolderId === "all" ? "active" : "") + '" data-pod-spec="all">مختارات المشرف (' + allSavedItems.length + ')</button>',
      '    <button type="button" class="pill ' + (!liveSearchMode && activeFolderId === "favs" ? "active" : "") + '" data-pod-spec="favs">المفضلة (' + favItems.length + ') ♥</button>',
      (adm ? '<button type="button" class="pill ' + (!liveSearchMode && activeFolderId === "admin_hidden" ? "active" : "") + '" data-pod-spec="admin_hidden" style="border-color:rgba(239,68,68,0.45);color:#fca5a5;">🚫 المخفي للمشرف (' + hiddenKeysList.length + ')</button>' : ''),
      '  </div>',
      '  <div class="pod-folders-row">' +
          folders.map((fl) => {
            const cnt = allSavedItems.filter((x) => x.folderId === fl.id).length;
            const isAct = !liveSearchMode && activeFolderId === fl.id;
            return '<button type="button" class="pod-folder-card ' + (isAct ? "active" : "") + '" data-pod-fld="' + esc(fl.id) + '">' +
              '<div class="pod-folder-top"><span class="pod-folder-ico">' + esc(fl.icon || "📁") + '</span><span class="pod-folder-cnt">' + (cnt > 0 ? (cnt + " مضاف") : "يوتيوب حي") + '</span></div>' +
              '<div class="pod-folder-name">' + esc(fl.name) + '</div>' +
              '<div class="pod-folder-desc">' + esc(fl.desc || "") + '</div>' +
            '</button>';
          }).join("") +
      '  </div>',
      '</div>',

      playerHtml,
      adminHiddenSectionHtml,

      (!liveSearchMode && activeFolderId !== "admin_hidden" && savedList.length
        ? '<div class="pod-sec-hd"><h3>' + (activeFolderId === "favs" ? "♥ بودكاستاتك المحفوظة" : (activeFolderId === "all" ? "⭐ مختارات وإضافات المشرف" : ("⭐ مختارات المشرف في «" + esc(currentFolder?.name || "") + "»"))) + '</h3><span style="font-size:0.76rem;color:var(--muted);">' + savedList.length + ' عنصر</span></div>' +
          '<div class="pod-grid">' + savedList.map((it, i) => renderCardHtml(it, i, false, adm)).join("") + '</div>'
        : (activeFolderId === "favs" ? '<div style="text-align:center;padding:24px;color:var(--muted);font-size:0.86rem;">اضغط على ♥ في أي حلقة أو سلسلة لحفظها هنا.</div>' : '')),

      (liveSearchMode || (activeFolderId !== "admin_hidden" && currentFolder && currentFolder.query)
        ? '<div class="pod-sec-hd">' +
            '<h3>' + (liveSearchMode ? ('🔍 نتائج يوتيوب المباشرة عن «' + esc(searchFilter) + '»') : ('📺 مقترحات يوتيوب المباشرة • ' + esc(currentFolder.name))) + '</h3>' +
            (!liveSearchMode && currentFolder ? '<button type="button" class="pod-btn" id="podRefreshLiveBtn" style="min-height:31px;padding:3px 10px;font-size:0.74rem;">↻ تحديث من يوتيوب</button>' : '') +
          '</div>' +
          ((liveSearchLoading || discoverLoadingFolder === currentFolder?.id)
            ? '<div style="text-align:center;padding:26px;color:var(--gold);font-weight:700;font-size:0.88rem;">⏳ جاري جلب أحدث الدروس وقوائم التشغيل الخاصة بـ «' + esc(liveSearchMode ? searchFilter : (currentFolder?.name || "")) + '»...</div>'
            : (liveList.length
                ? '<div class="pod-grid">' + liveList.map((it, i) => renderCardHtml(it, i, true, adm)).join("") + '</div>'
                : '<div style="text-align:center;padding:22px;color:var(--muted);font-size:0.84rem;">اضغط «↻ تحديث من يوتيوب» لجلب السلاسل والدروس لهذا المجلد.</div>'))
        : '')
    ].join("\n");

    // ربط الأحداث
    document.getElementById("podOpenAddYtBtn")?.addEventListener("click", () => openAdminAddYouTubeModal(activeFolderId));
    document.getElementById("podOpenFoldersBtn")?.addEventListener("click", openAdminFoldersModal);
    document.getElementById("podExitLiveSearchBtn")?.addEventListener("click", () => { liveSearchMode = false; searchFilter = ""; renderPodcastsView(); });
    document.getElementById("podRefreshLiveBtn")?.addEventListener("click", () => { if (currentFolder) ensureDiscoverForFolder(currentFolder, true); });

    document.getElementById("podSearchForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = document.getElementById("podSearchInp")?.value.trim() || "";
      searchFilter = val;
      if (!val) { liveSearchMode = false; renderPodcastsView(); return; }
      const parsed = parseYtUrlClient(val);
      if (parsed.videoId || parsed.playlistId) {
        if (adm) {
          openAdminAddYouTubeModal(activeFolderId);
          setTimeout(() => {
            const inp = document.getElementById("podAdmUrlInp");
            if (inp) { inp.value = val; document.getElementById("podAdmDetectBtn")?.click(); }
          }, 80);
          return;
        }
        openPodcastPlayer({
          type: parsed.playlistId ? "playlist" : "video",
          videoId: parsed.videoId,
          playlistId: parsed.playlistId,
          title: "تشغيل رابط يوتيوب مباشر",
          channel: "يوتيوب"
        });
        return;
      }
      runLiveYouTubeSearch(val);
    });

    root.querySelectorAll("[data-pod-fld]").forEach((btn) => {
      btn.onclick = () => {
        liveSearchMode = false;
        activeFolderId = btn.dataset.podFld;
        renderPodcastsView();
        const fl = folders.find((x) => x.id === activeFolderId);
        if (fl) ensureDiscoverForFolder(fl, false);
      };
    });
    root.querySelectorAll("[data-pod-spec]").forEach((btn) => {
      btn.onclick = () => {
        liveSearchMode = false;
        activeFolderId = btn.dataset.podSpec;
        renderPodcastsView();
      };
    });

    // أحداث البطاقات
    root.querySelectorAll("[data-pod-play]").forEach((el) => {
      el.onclick = () => {
        const [kind, idxStr] = el.dataset.podPlay.split(":");
        const it = kind === "live" ? liveList[Number(idxStr)] : savedList[Number(idxStr)];
        if (it) openPodcastPlayer(it);
      };
    });
    root.querySelectorAll("[data-pod-fav]").forEach((el) => {
      el.onclick = () => {
        const [kind, idxStr] = el.dataset.podFav.split(":");
        const it = kind === "live" ? liveList[Number(idxStr)] : savedList[Number(idxStr)];
        if (it) toggleFavItem(it);
      };
    });
    root.querySelectorAll("[data-pod-pin]").forEach((el) => {
      el.onclick = () => {
        const it = liveList[Number(el.dataset.podPin)];
        if (it) adminQuickPinLiveItem(it, activeFolderId);
      };
    });
    root.querySelectorAll("[data-pod-hide]").forEach((el) => {
      el.onclick = () => {
        const it = liveList[Number(el.dataset.podHide)];
        if (it) adminHideContentItem(it);
      };
    });
    root.querySelectorAll("[data-pod-del]").forEach((el) => {
      el.onclick = async () => {
        const id = el.dataset.podDel;
        if (!confirm("حذف هذا البودكاست من المجلد للجميع؟")) return;
        const nextItems = getItems().filter((x) => x.id !== id);
        await persistCatalogToCloud({ folders: getFolders(), items: nextItems }, "تم الحذف بنجاح ✓");
      };
    });

    // أحداث تبويب المخفي للمشرف
    root.querySelectorAll("[data-pod-unhide]").forEach((btn) => {
      btn.onclick = () => adminUnhideContentKey(btn.dataset.podUnhide);
    });
    document.getElementById("podUnhideAllBtn")?.addEventListener("click", async () => {
      if (!confirm("استعادة جميع القوائم والفيديوهات المخفية وإظهارها مجدداً؟")) return;
      await persistCatalogToCloud({ folders: getFolders(), items: getItems(), hiddenKeys: [], hiddenMeta: {} }, "تمت استعادة كل المحتوى المخفي ✓");
    });
    document.getElementById("podBanLinkForm")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const raw = document.getElementById("podBanLinkInp")?.value.trim() || "";
      const parsed = parseYtUrlClient(raw);
      if (!parsed.playlistId && !parsed.videoId) return notify("الصق رابط فيديو أو قائمة تشغيل يوتيوب صحيح.");
      await adminHideContentItem({
        type: parsed.playlistId ? "playlist" : "video",
        playlistId: parsed.playlistId,
        videoId: parsed.videoId,
        title: parsed.playlistId ? ("قائمة تشغيل (" + parsed.playlistId + ")") : ("فيديو (" + parsed.videoId + ")"),
        channel: "حظر مباشر من المشرف"
      });
    });

    // أحداث المشغّل الداخلي
    document.getElementById("podClosePlayerBtn")?.addEventListener("click", () => { activePlayer = null; renderPodcastsView(); });
    document.getElementById("podHideActiveBtn")?.addEventListener("click", () => {
      if (activePlayer && activePlayer.item) adminHideContentItem(activePlayer.item);
    });
    document.getElementById("podRetryEpsBtn")?.addEventListener("click", () => {
      if (activePlayer && activePlayer.item) loadPlaylistEpisodesIntoPlayer(activePlayer.item, true);
    });
    document.getElementById("podAudioFocusBtn")?.addEventListener("click", () => {
      if (!activePlayer) return;
      activePlayer.audioFocus = !activePlayer.audioFocus;
      renderPodcastsView();
    });
    document.getElementById("podShareActiveBtn")?.addEventListener("click", () => {
      if (!activePlayer) return;
      const pIt = activePlayer.item;
      const curEp = (activePlayer.episodes || [])[activePlayer.epIndex];
      const vid = curEp?.videoId || pIt.videoId || "";
      const url = vid ? ("https://youtu.be/" + vid) : ("https://youtube.com/playlist?list=" + pIt.playlistId);
      const txt = "🎙️ " + (curEp?.title || pIt.title) + "\n" + url + "\n— بودكاست منصة تلاوات";
      if (navigator.share) navigator.share({ title: curEp?.title || pIt.title, text: txt, url }).catch(() => {});
      else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => notify("تم نسخ رابط الحلقة للمشاركة ✓")).catch(() => {});
    });
    document.getElementById("podPrevEpBtn")?.addEventListener("click", () => {
      if (activePlayer && activePlayer.epIndex > 0) {
        activePlayer.epIndex--;
        const ep = activePlayer.episodes[activePlayer.epIndex];
        if (ep?.videoId) { watchedSet.add(ep.videoId); saveWatched(); }
        renderPodcastsView();
      }
    });
    document.getElementById("podNextEpBtn")?.addEventListener("click", () => {
      if (activePlayer && activePlayer.epIndex + 1 < activePlayer.episodes.length) {
        activePlayer.epIndex++;
        const ep = activePlayer.episodes[activePlayer.epIndex];
        if (ep?.videoId) { watchedSet.add(ep.videoId); saveWatched(); }
        renderPodcastsView();
      }
    });
    root.querySelectorAll("[data-pod-ep-idx]").forEach((btn) => {
      btn.onclick = () => {
        if (!activePlayer) return;
        activePlayer.epIndex = Number(btn.dataset.podEpIdx);
        const ep = activePlayer.episodes[activePlayer.epIndex];
        if (ep?.videoId) { watchedSet.add(ep.videoId); saveWatched(); }
        renderPodcastsView();
      };
    });
  }

  function bindCloudRealtime() {
    const api = getApi();
    if (api && typeof api.subscribePodcastsCatalog === "function" && !window.__TILAWAT_PODCASTS_UNSUB__) {
      window.__TILAWAT_PODCASTS_UNSUB__ = api.subscribePodcastsCatalog((data) => {
        if (data && typeof data === "object") {
          cloudCatalog = {
            folders: Array.isArray(data.folders) && data.folders.length ? data.folders : null,
            items: Array.isArray(data.items) ? data.items : [],
            hiddenKeys: Array.isArray(data.hiddenKeys) ? data.hiddenKeys : [],
            hiddenMeta: (data.hiddenMeta && typeof data.hiddenMeta === "object") ? data.hiddenMeta : {},
            removedDefaultIds: Array.isArray(data.removedDefaultIds) ? data.removedDefaultIds : []
          };
          try { localStorage.setItem(CLOUD_CACHE_KEY, JSON.stringify(cloudCatalog)); } catch {}
          renderPodcastsView();
        }
      });
    }
  }

  function mountPodcastsHub() {
    injectStyles();

    const hub = document.getElementById("homeQuickHub");
    if (hub && !hub.querySelector('[data-qh-podcasts="1"]')) {
      hub.insertAdjacentHTML("beforeend",
        '<button type="button" class="qh-tile" data-qh-podcasts="1">' +
          '<span class="qh-ico" style="color:var(--gold);display:grid;place-items:center;"><span style="width:23px;height:23px;display:inline-flex;">' + SVG.mic + '</span></span>' +
          '<strong>بودكاستات</strong><small>دروس وسلاسل يوتيوب</small>' +
        '</button>'
      );
      hub.querySelector('[data-qh-podcasts="1"]').onclick = () => {
        document.querySelector('.nav-btn[data-tab="podcasts"]')?.click();
      };
    }

    renderPodcastsView();
    setTimeout(bindCloudRealtime, 450);
    window.addEventListener("tilawat-admin-changed", () => renderPodcastsView());

    document.addEventListener("click", (e) => {
      if (e.target.closest('[data-tab="podcasts"], [data-qh-podcasts="1"]')) {
        setTimeout(() => {
          const fl = getFolders().find((x) => x.id === activeFolderId);
          if (fl) ensureDiscoverForFolder(fl, false);
        }, 80);
      }
    });

    window.openTilawatPodcastsHub = () => {
      document.querySelector('.nav-btn[data-tab="podcasts"]')?.click();
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(mountPodcastsHub, 180));
  } else {
    setTimeout(mountPodcastsHub, 180);
  }
})();
