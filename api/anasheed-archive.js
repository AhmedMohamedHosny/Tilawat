// api/anasheed-archive.js — v179: محرك أرشيف الأناشيد والابتهالات الحي (Archive.org + Vercel CDN Cache 24h)
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const ARTISTS_CONFIG = {
  tobar: {
    name: "الشيخ نصر الدين طوبار",
    queries: [
      '(title:("نصر الدين طوبار") OR creator:("نصر الدين طوبار")) AND mediatype:(audio)',
      '(title:("طوبار") AND (ابتهال OR ابتهالات OR توشيح)) AND mediatype:(audio)',
      '(title:("nasr eldin tobar") OR title:("tobar")) AND mediatype:(audio)'
    ],
    maxAlbums: 6, maxTracks: 95
  },
  naqshbandi: {
    name: "الشيخ سيد النقشبندي",
    queries: [
      '(title:("النقشبندي") OR creator:("النقشبندي")) AND mediatype:(audio)',
      '(title:("سيد النقشبندي") OR title:("naqshbandi")) AND mediatype:(audio)'
    ],
    maxAlbums: 6, maxTracks: 95
  },
  omran: {
    name: "الشيخ محمد عمران",
    queries: [
      '(title:("محمد عمران") AND (ابتهال OR ابتهالات OR تواشيح)) AND mediatype:(audio)',
      '(title:("الشيخ محمد عمران") OR creator:("محمد عمران")) AND mediatype:(audio)'
    ],
    maxAlbums: 5, maxTracks: 75
  },
  fashni: {
    name: "الشيخ طه الفشني",
    queries: [
      '(title:("طه الفشني") OR creator:("طه الفشني")) AND mediatype:(audio)',
      '(title:("الفشني") AND (ابتهال OR تواشيح OR مديح)) AND mediatype:(audio)'
    ],
    maxAlbums: 5, maxTracks: 75
  },
  egypt_ibtihalat: {
    name: "نوادر ابتهالات الفجر ورمضان",
    queries: [
      '(title:("ابتهالات") AND (الفجر OR رمضان OR نادرة)) AND mediatype:(audio)',
      '(title:("تواشيح") OR title:("ابتهالات دينية")) AND mediatype:(audio)'
    ],
    maxAlbums: 6, maxTracks: 85
  },
  afasy_nash: {
    name: "مشاري راشد العفاسي (الأناشيد)",
    queries: [
      '(title:("مشاري العفاسي") AND (اناشيد OR أناشيد OR نشيد)) AND mediatype:(audio)',
      '(title:("العفاسي") AND (اناشيد OR البوم)) AND mediatype:(audio)',
      '(title:("alafasy") AND (nasheed OR anasheed)) AND mediatype:(audio)'
    ],
    maxAlbums: 6, maxTracks: 90
  },
  mohamed_tarek: {
    name: "المنشد محمد طارق",
    queries: [
      '(title:("محمد طارق") AND (اناشيد OR أناشيد OR مديح OR منشد)) AND mediatype:(audio)',
      '(title:("mohamed tarek") AND (nasheed OR medley OR islamic)) AND mediatype:(audio)'
    ],
    maxAlbums: 6, maxTracks: 75
  },
  humood: {
    name: "المنشد حمود الخضر",
    queries: [
      '(title:("حمود الخضر") OR creator:("حمود الخضر")) AND mediatype:(audio)',
      '(title:("humood") OR title:("alkhudher")) AND mediatype:(audio)'
    ],
    maxAlbums: 5, maxTracks: 70
  },
  bukhatir: {
    name: "أحمد بوخاطر",
    queries: [
      '(title:("أحمد بوخاطر") OR title:("احمد بوخاطر")) AND mediatype:(audio)',
      '(title:("ahmed bukhatir") OR title:("bukhatir")) AND mediatype:(audio)'
    ],
    maxAlbums: 5, maxTracks: 75
  },
  maher_vocal: {
    name: "ماهر زين (بدون موسيقى)",
    queries: [
      '(title:("ماهر زين") AND (بدون موسيقى OR بدون ايقاع OR vocal)) AND mediatype:(audio)',
      '(title:("maher zain") AND (vocal OR vocals)) AND mediatype:(audio)'
    ],
    maxAlbums: 5, maxTracks: 70
  },
  arada: {
    name: "مشاري العرادة (رحمه الله)",
    queries: [
      '(title:("مشاري العرادة") OR title:("فرشي التراب")) AND mediatype:(audio)',
      '(title:("mishary alarada") OR title:("alarada")) AND mediatype:(audio)'
    ],
    maxAlbums: 5, maxTracks: 65
  },
  mustafa_atef: {
    name: "مصطفى عاطف",
    queries: [
      '(title:("مصطفى عاطف") OR title:("قمر سيدنا النبي")) AND mediatype:(audio)',
      '(title:("mostafa atef") OR title:("mustafa atef")) AND mediatype:(audio)'
    ],
    maxAlbums: 5, maxTracks: 65
  },
  mohamed_abbas: {
    name: "المنشد محمد عباس ومختارات",
    queries: [
      '(title:("محمد عباس") AND (اناشيد OR مديح OR منشد)) AND mediatype:(audio)',
      '(title:("اناشيد دينية") AND (شبابية OR مديح النبي)) AND mediatype:(audio)'
    ],
    maxAlbums: 5, maxTracks: 65
  },
  abu_ali: {
    name: "أبو علي (موسى العميرة)",
    queries: [
      '(title:("أبو علي") AND (اناشيد OR أناشيد OR نشيد)) AND mediatype:(audio)',
      '(title:("ابو علي") AND (اناشيد OR نشيد)) AND mediatype:(audio)',
      '(title:("موسى العميرة") OR title:("abu ali nasheed")) AND mediatype:(audio)'
    ],
    maxAlbums: 6, maxTracks: 90
  },
  almuqit: {
    name: "محمد المقيط",
    queries: [
      '(title:("محمد المقيط") OR title:("المقيط")) AND mediatype:(audio)',
      '(title:("al muqit") OR title:("almuqit")) AND mediatype:(audio)'
    ],
    maxAlbums: 5, maxTracks: 75
  },
  mahdawi: {
    name: "عبد الله المهداوي وأبو عبد الملك",
    queries: [
      '(title:("المهداوي") OR title:("أبو عبد الملك") OR title:("ابو عبد الملك")) AND mediatype:(audio)',
      '(title:("اناشيد شبابية") OR title:("اناشيد اسلامية بدون ايقاع")) AND mediatype:(audio)'
    ],
    maxAlbums: 6, maxTracks: 85
  }
};

const SKIP_FILE_RX = /(?:^__macosx|_64kb\.mp3$|\.ogg$|\.flac$|\.zip$|\.xml$|\.sqlite$|\.jpg$|\.jpeg$|\.png$|\.gif$|\.txt$|\.torrent$|sample|preview|vbr\.m3u)/i;

function parseDurationSec(raw) {
  if (!raw) return 0;
  const s = String(raw).trim();
  if (/^\d+(?:\.\d+)?$/.test(s)) return Math.round(Number(s));
  const parts = s.split(":").map((x) => Number(x));
  if (parts.some((x) => !isFinite(x))) return 0;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + Math.round(parts[2]);
  if (parts.length === 2) return parts[0] * 60 + Math.round(parts[1]);
  return 0;
}

function cleanTrackTitle(rawName, fallbackAlbum) {
  let s = String(rawName || "");
  try { s = decodeURIComponent(s); } catch {}
  s = s.split("/").pop() || s;
  s = s.replace(/\.(mp3|m4a|wav)$/i, "").replace(/[_]+/g, " ");
  s = s.replace(/\b(?:128\s*kb|64\s*kb|320\s*kb|mp3|hd|hq|way2sona|archive|org|youtube|yt|audio)\b/gi, " ");
  s = s.replace(/^\d{1,3}\s*[-._\s]+/, "").replace(/\s{2,}/g, " ").trim();
  if (s.length < 2) s = String(fallbackAlbum || "مقطع صوتي").slice(0, 60);
  return s;
}

async function fetchJsonWithTimeout(url, ms = 7500) {
  const ctrl = new AbortController();
  const tm = setTimeout(() => ctrl.abort(), ms);
  try {
    const r = await fetch(url, { signal: ctrl.signal, headers: { "User-Agent": UA, "Accept": "application/json" } });
    if (!r.ok) return null;
    return await r.json();
  } catch { return null; } finally { clearTimeout(tm); }
}

async function searchArchiveIds(queries, maxAlbums) {
  const ids = [];
  const seen = new Set();
  for (const q of queries) {
    if (ids.length >= maxAlbums) break;
    const url = "https://archive.org/advancedsearch.php?q=" + encodeURIComponent(q) +
      "&fl[]=identifier,title,downloads&sort[]=downloads+desc&rows=10&page=1&output=json";
    const data = await fetchJsonWithTimeout(url, 6500);
    const docs = Array.isArray(data?.response?.docs) ? data.response.docs : [];
    for (const d of docs) {
      const id = String(d?.identifier || "").trim();
      if (!id || seen.has(id)) continue;
      seen.add(id);
      ids.push({ id, albumTitle: String(d?.title || "") });
      if (ids.length >= maxAlbums) break;
    }
  }
  return ids;
}

async function fetchTracksFromArchiveId(arcObj, artistName, maxPerAlbum = 35) {
  const url = "https://archive.org/metadata/" + encodeURIComponent(arcObj.id) + "/files";
  const data = await fetchJsonWithTimeout(url, 6500);
  const files = Array.isArray(data?.result) ? data.result : [];
  const out = [];
  for (const f of files) {
    const name = String(f?.name || "");
    if (!name || !/\.(mp3|m4a)$/i.test(name) || SKIP_FILE_RX.test(name)) continue;
    const sizeBytes = Number(f?.size || 0);
    if (sizeBytes > 0 && sizeBytes < 140000) continue;
    const dur = parseDurationSec(f?.length);
    if (dur > 0 && (dur < 18 || dur > 3600)) continue;
    const encodedPath = name.split("/").map((seg) => encodeURIComponent(seg)).join("/");
    const audioUrl = "https://archive.org/download/" + encodeURIComponent(arcObj.id) + "/" + encodedPath;
    out.push({
      id: arcObj.id + "::" + name,
      title: cleanTrackTitle(f?.title || name, arcObj.albumTitle),
      artist: artistName,
      album: String(arcObj.albumTitle || "").slice(0, 70),
      duration: dur,
      sizeMB: sizeBytes > 0 ? Number((sizeBytes / (1024 * 1024)).toFixed(1)) : 0,
      audioUrl
    });
    if (out.length >= maxPerAlbum) break;
  }
  return out;
}

module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();

  const artistKey = String(req.query?.artist || "").trim();
  const customQ = String(req.query?.q || "").trim();

  let queries = [], artistName = "", maxAlbums = 5, maxTracks = 80;
  if (artistKey && ARTISTS_CONFIG[artistKey]) {
    const cfg = ARTISTS_CONFIG[artistKey];
    queries = cfg.queries; artistName = cfg.name; maxAlbums = cfg.maxAlbums; maxTracks = cfg.maxTracks;
  } else if (customQ.length >= 2) {
    const safeQ = customQ.replace(/["'()]/g, " ").trim();
    artistName = "نتائج البحث: " + safeQ;
    queries = [
      '(title:("' + safeQ + '") OR creator:("' + safeQ + '")) AND mediatype:(audio)',
      '("' + safeQ + '") AND mediatype:(audio)'
    ];
    maxAlbums = 5; maxTracks = 65;
  } else {
    return res.status(400).json({ ok: false, error: "missing_artist_or_q" });
  }

  try {
    const albums = await searchArchiveIds(queries, maxAlbums);
    const resultsPerAlbum = await Promise.all(
      albums.map((al) => fetchTracksFromArchiveId(al, artistName, Math.ceil(maxTracks / Math.max(1, albums.length)) + 8))
    );
    const merged = [];
    const seenTitle = new Set();
    for (const arr of resultsPerAlbum) {
      for (const tr of arr) {
        const normK = tr.title.replace(/[\u064B-\u065F\s\-_]/g, "").toLowerCase();
        if (seenTitle.has(normK)) continue;
        seenTitle.add(normK);
        merged.push(tr);
        if (merged.length >= maxTracks) break;
      }
      if (merged.length >= maxTracks) break;
    }
    res.setHeader("Cache-Control", "public, s-maxage=86400, stale-while-revalidate=604800");
    return res.status(200).json({ ok: true, artist: artistKey || "search", artistName, albumsCount: albums.length, count: merged.length, tracks: merged });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err?.message || "archive_error", tracks: [] });
  }
};
