// api/media-downloader.js — v143: محرك استخراج وتحميل الوسائط متعدد المنصات (يوتيوب، فيسبوك، تيك توك، إنستجرام، X، ساوندكلاود، روابط مباشرة)
const UA_DESKTOP = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const UA_MOBILE = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";

function detectPlatform(urlStr) {
  const s = String(urlStr || "").trim();
  if (/(?:youtube\.com|youtu\.be|music\.youtube\.com)/i.test(s)) return "youtube";
  if (/(?:facebook\.com|fb\.watch|fb\.com)/i.test(s)) return "facebook";
  if (/(?:tiktok\.com|vm\.tiktok\.com|vt\.tiktok\.com)/i.test(s)) return "tiktok";
  if (/(?:instagram\.com|instagr\.am)/i.test(s)) return "instagram";
  if (/(?:twitter\.com|x\.com|t\.co)/i.test(s)) return "twitter";
  if (/(?:soundcloud\.com|on\.soundcloud\.com)/i.test(s)) return "soundcloud";
  if (/\.(mp4|webm|mkv|mov|m4v)(\?.*)?$/i.test(s)) return "direct_video";
  if (/\.(mp3|m4a|wav|ogg|aac|flac|opus)(\?.*)?$/i.test(s)) return "direct_audio";
  return "other";
}

function extractYouTubeId(raw) {
  const s = String(raw || "").trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(s)) return s;
  try {
    const u = new URL(s.startsWith("http") ? s : ("https://" + s));
    const host = u.hostname.replace(/^www\.|^m\.|^music\./, "").toLowerCase();
    if (host === "youtu.be") {
      const seg = u.pathname.split("/").filter(Boolean)[0] || "";
      if (/^[a-zA-Z0-9_-]{11}$/.test(seg)) return seg;
    }
    if (host.includes("youtube.com")) {
      const v = u.searchParams.get("v");
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
      const segs = u.pathname.split("/").filter(Boolean);
      if (["shorts", "embed", "live", "v"].includes(segs[0]) && /^[a-zA-Z0-9_-]{11}$/.test(segs[1] || "")) {
        return segs[1];
      }
    }
  } catch {}
  const m = s.match(/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([a-zA-Z0-9_-]{11})/);
  return m ? m[1] : "";
}

function decodeHtml(str) {
  return String(str || "")
    .replace(/\\u0026/g, "&")
    .replace(/\\\//g, "/")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, d) => { try { return String.fromCodePoint(Number(d)); } catch { return ""; } })
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => { try { return String.fromCodePoint(parseInt(h, 16)); } catch { return ""; } });
}

function fmtBytes(bytes) {
  const n = Number(bytes) || 0;
  if (n <= 0) return "";
  if (n >= 1024 * 1024 * 1024) return (n / (1024 * 1024 * 1024)).toFixed(2) + " GB";
  if (n >= 1024 * 1024) return (n / (1024 * 1024)).toFixed(1) + " MB";
  return Math.max(1, Math.round(n / 1024)) + " KB";
}

function estBytesFromBitrate(bitrateBps, durationSec) {
  const b = Number(bitrateBps) || 0;
  const d = Number(durationSec) || 0;
  if (b <= 0 || d <= 0) return 0;
  return Math.round((b * d) / 8);
}

async function fetchTimeout(url, options = {}, ms = 9000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    const res = await fetch(url, { ...options, signal: ctrl.signal });
    clearTimeout(t);
    return res;
  } catch {
    clearTimeout(t);
    return null;
  }
}

async function probeHeadSize(url) {
  if (!url || !/^https?:\/\//i.test(url)) return 0;
  const res = await fetchTimeout(url, {
    method: "HEAD",
    redirect: "follow",
    headers: { "User-Agent": UA_DESKTOP }
  }, 3200);
  if (!res || !res.ok) return 0;
  const cl = Number(res.headers.get("content-length") || 0);
  return cl > 1000 ? cl : 0;
}

async function enrichSizes(items, durationSec) {
  const list = items.slice(0, 8);
  await Promise.all(list.map(async (it) => {
    if ((!it.sizeBytes || it.sizeBytes <= 0) && it.url && !it.needsCobalt) {
      const probed = await probeHeadSize(it.url);
      if (probed > 0) {
        it.sizeBytes = probed;
        it.sizeEstimated = false;
      } else if (it.bitrate && durationSec > 0) {
        it.sizeBytes = estBytesFromBitrate(it.bitrate, durationSec);
        it.sizeEstimated = true;
      }
    }
    it.sizeLabel = it.sizeBytes > 0 ? ((it.sizeEstimated ? "~" : "") + fmtBytes(it.sizeBytes)) : "حجم متغير";
  }));
  return list;
}

// ==================== 1) يوتيوب (Innertube Multi-Client + Piped/Invidious + Cobalt) ====================
async function inspectYouTube(urlStr) {
  const videoId = extractYouTubeId(urlStr);
  if (!videoId) return null;

  let title = "";
  let author = "";
  let durationSec = 0;
  let thumbnail = "https://i.ytimg.com/vi/" + videoId + "/hqdefault.jpg";
  const videoOptions = [];
  const audioOptions = [];
  const seenUrls = new Set();

  const pushOpt = (bucket, opt) => {
    if (!opt || !opt.url || seenUrls.has(opt.url)) return;
    seenUrls.add(opt.url);
    bucket.push(opt);
  };

  // الطبقة 1: YouTube Innertube /player عبر عدة عملاء بالتوازي (IOS, ANDROID_VR, ANDROID, TV_EMBEDDED)
  const ytClients = [
    { name: "IOS", version: "19.45.4", id: "5", ua: "com.google.ios.youtube/19.45.4 (iPhone16,2; U; CPU iOS 18_1_0 like Mac OS X;)" },
    { name: "ANDROID_VR", version: "1.60.19", id: "28", ua: "com.google.android.apps.youtube.vr.oculus/1.60.19 (Linux; U; Android 12L; eureka-user Build/SQ3A.220605.009.A1) gzip" },
    { name: "ANDROID", version: "19.44.38", id: "3", ua: "com.google.android.youtube/19.44.38 (Linux; U; Android 14) gzip" }
  ];

  const playerResults = await Promise.all(ytClients.map(async (cl) => {
    const res = await fetchTimeout("https://www.youtube.com/youtubei/v1/player?prettyPrint=false", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "User-Agent": cl.ua,
        "X-YouTube-Client-Name": cl.id,
        "X-YouTube-Client-Version": cl.version
      },
      body: JSON.stringify({
        videoId,
        context: {
          client: {
            clientName: cl.name,
            clientVersion: cl.version,
            hl: "ar",
            gl: "EG"
          }
        },
        contentCheckOk: true,
        racyCheckOk: true
      })
    }, 6500);
    if (!res || !res.ok) return null;
    return res.json().catch(() => null);
  }));

  for (const data of playerResults) {
    if (!data) continue;
    const vd = data.videoDetails || {};
    if (!title && vd.title) title = String(vd.title);
    if (!author && vd.author) author = String(vd.author);
    if (!durationSec && vd.lengthSeconds) durationSec = Number(vd.lengthSeconds) || 0;
    const sd = data.streamingData || {};

    // صيغ الفيديو المدمج بالصوت (formats)
    for (const f of (sd.formats || [])) {
      if (!f || !f.url) continue;
      const mime = String(f.mimeType || "video/mp4").split(";")[0];
      const ext = mime.includes("webm") ? "webm" : "mp4";
      const qLbl = f.qualityLabel || (f.height ? (f.height + "p") : "جودة قياسية");
      const bytes = Number(f.contentLength || 0) || estBytesFromBitrate(f.bitrate || f.averageBitrate, durationSec);
      pushOpt(videoOptions, {
        id: "yt_v_" + (f.itag || qLbl),
        kind: "video",
        label: qLbl + (f.height >= 720 ? " HD" : ""),
        sub: ext.toUpperCase() + " • فيديو + صوت مدمج",
        ext,
        mime,
        height: Number(f.height) || 360,
        bitrate: Number(f.bitrate || f.averageBitrate) || 0,
        sizeBytes: bytes,
        sizeEstimated: !Number(f.contentLength || 0),
        url: f.url
      });
    }

    // صيغ الصوت الصافي عالية الدقة (adaptiveFormats audio/*)
    for (const f of (sd.adaptiveFormats || [])) {
      if (!f || !f.url) continue;
      const mime = String(f.mimeType || "").split(";")[0];
      if (!mime.startsWith("audio/")) continue;
      const ext = mime.includes("mp4") ? "m4a" : (mime.includes("webm") ? "webm" : "mp3");
      const kbps = Math.round((Number(f.averageBitrate || f.bitrate) || 128000) / 1000);
      const tier = kbps >= 145 ? "عالية النقاء" : (kbps >= 95 ? "متوازنة (موصى بها)" : "خفيفة لتوفير الباقة");
      const bytes = Number(f.contentLength || 0) || estBytesFromBitrate(f.averageBitrate || f.bitrate, durationSec);
      pushOpt(audioOptions, {
        id: "yt_a_" + (f.itag || kbps),
        kind: "audio",
        label: tier + " (" + kbps + " kbps)",
        sub: ext.toUpperCase() + " • صوت صافي بدون فيديو",
        ext,
        mime,
        kbps,
        bitrate: Number(f.averageBitrate || f.bitrate) || (kbps * 1000),
        sizeBytes: bytes,
        sizeEstimated: !Number(f.contentLength || 0),
        url: f.url
      });
    }
    if (videoOptions.length && audioOptions.length) break;
  }

  // الطبقة 2: Piped & Invidious APIs لو لم تتوفر روابط مباشرة كافية
  if (!videoOptions.length || !audioOptions.length) {
    const pipedHosts = [
      "https://api.piped.private.coffee",
      "https://pipedapi.kavin.rocks",
      "https://pipedapi.adminforge.de"
    ];
    const invHosts = [
      "https://inv.nadeko.net",
      "https://yt.artemislena.eu"
    ];
    const fallbacks = await Promise.all([
      ...pipedHosts.map(async (h) => {
        const r = await fetchTimeout(h + "/streams/" + videoId, { headers: { "User-Agent": UA_DESKTOP } }, 6000);
        return r && r.ok ? { src: "piped", d: await r.json().catch(() => null) } : null;
      }),
      ...invHosts.map(async (h) => {
        const r = await fetchTimeout(h + "/api/v1/videos/" + videoId, { headers: { "User-Agent": UA_DESKTOP } }, 6000);
        return r && r.ok ? { src: "inv", d: await r.json().catch(() => null) } : null;
      })
    ]);

    for (const fb of fallbacks) {
      if (!fb || !fb.d) continue;
      if (fb.src === "piped") {
        const d = fb.d;
        if (!title && d.title) title = String(d.title);
        if (!author && d.uploader) author = String(d.uploader);
        if (!durationSec && d.duration) durationSec = Number(d.duration) || 0;
        if (d.thumbnailUrl) thumbnail = String(d.thumbnailUrl);
        for (const vs of (d.videoStreams || [])) {
          if (!vs.url || vs.videoOnly) continue;
          const bytes = Number(vs.contentLength || 0) || estBytesFromBitrate(vs.bitrate, durationSec);
          pushOpt(videoOptions, {
            id: "pip_v_" + (vs.quality || "sd"),
            kind: "video",
            label: (vs.quality || "360p"),
            sub: String(vs.format || "MP4") + " • فيديو + صوت",
            ext: String(vs.format || "mp4").toLowerCase().includes("webm") ? "webm" : "mp4",
            mime: String(vs.mimeType || "video/mp4").split(";")[0],
            height: parseInt(vs.quality, 10) || 360,
            bitrate: Number(vs.bitrate) || 0,
            sizeBytes: bytes,
            sizeEstimated: !Number(vs.contentLength || 0),
            url: vs.url
          });
        }
        for (const as of (d.audioStreams || [])) {
          if (!as.url) continue;
          const kbps = Math.round((Number(as.bitrate) || 128000) / 1000);
          const ext = String(as.mimeType || "").includes("mp4") ? "m4a" : "webm";
          const bytes = Number(as.contentLength || 0) || estBytesFromBitrate(as.bitrate, durationSec);
          pushOpt(audioOptions, {
            id: "pip_a_" + kbps + "_" + ext,
            kind: "audio",
            label: (kbps >= 140 ? "جودة عالية" : "جودة قياسية") + " (" + kbps + " kbps)",
            sub: ext.toUpperCase() + " • صوت صافي",
            ext,
            mime: String(as.mimeType || "audio/mp4").split(";")[0],
            kbps,
            bitrate: Number(as.bitrate) || (kbps * 1000),
            sizeBytes: bytes,
            sizeEstimated: !Number(as.contentLength || 0),
            url: as.url
          });
        }
      } else if (fb.src === "inv") {
        const d = fb.d;
        if (!title && d.title) title = String(d.title);
        if (!author && d.author) author = String(d.author);
        if (!durationSec && d.lengthSeconds) durationSec = Number(d.lengthSeconds) || 0;
        for (const f of (d.formatStreams || [])) {
          if (!f.url) continue;
          const h = parseInt(f.resolution || f.qualityLabel, 10) || 360;
          pushOpt(videoOptions, {
            id: "inv_v_" + (f.itag || h),
            kind: "video",
            label: f.qualityLabel || (h + "p"),
            sub: "MP4 • فيديو + صوت",
            ext: "mp4",
            mime: "video/mp4",
            height: h,
            bitrate: Number(f.bitrate) || 0,
            sizeBytes: Number(f.clen || 0) || estBytesFromBitrate(f.bitrate, durationSec),
            sizeEstimated: !Number(f.clen || 0),
            url: f.url
          });
        }
        for (const f of (d.adaptiveFormats || [])) {
          if (!f.url || !String(f.type || "").startsWith("audio/")) continue;
          const kbps = Math.round((Number(f.bitrate) || 128000) / 1000);
          const ext = String(f.type || "").includes("mp4") ? "m4a" : "webm";
          pushOpt(audioOptions, {
            id: "inv_a_" + (f.itag || kbps),
            kind: "audio",
            label: (kbps >= 140 ? "جودة عالية" : "جودة متوازنة") + " (" + kbps + " kbps)",
            sub: ext.toUpperCase() + " • صوت صافي",
            ext,
            mime: String(f.type || "audio/mp4").split(";")[0],
            kbps,
            bitrate: Number(f.bitrate) || (kbps * 1000),
            sizeBytes: Number(f.clen || 0) || estBytesFromBitrate(f.bitrate, durationSec),
            sizeEstimated: !Number(f.clen || 0),
            url: f.url
          });
        }
      }
      if (videoOptions.length && audioOptions.length) break;
    }
  }

  // جلب العنوان عبر oEmbed لو ما زال فارغاً
  if (!title) {
    const oe = await fetchTimeout("https://www.youtube.com/oembed?url=" + encodeURIComponent("https://www.youtube.com/watch?v=" + videoId) + "&format=json", {}, 4500);
    if (oe && oe.ok) {
      const oj = await oe.json().catch(() => null);
      if (oj?.title) title = String(oj.title);
      if (oj?.author_name) author = String(oj.author_name);
    }
  }

  // الطبقة 3: Cobalt v10 لو فشلت الطبقتان السابقتان
  if (!videoOptions.length && !audioOptions.length) {
    const cb = await tryCobaltUniversal(urlStr);
    if (cb) {
      cb.videoOptions.forEach((x) => pushOpt(videoOptions, x));
      cb.audioOptions.forEach((x) => pushOpt(audioOptions, x));
    }
  }

  // ترتيب وتنقية أفضل الخيارات بدون تكرار الدقة
  const uniqV = [];
  const seenH = new Set();
  videoOptions.sort((a, b) => (b.height || 0) - (a.height || 0));
  for (const v of videoOptions) {
    const k = String(v.height || v.label);
    if (!seenH.has(k)) { seenH.add(k); uniqV.push(v); }
  }

  const uniqA = [];
  const seenK = new Set();
  audioOptions.sort((a, b) => (b.kbps || 0) - (a.kbps || 0));
  for (const a of audioOptions) {
    const bucketK = a.ext + "_" + Math.round((a.kbps || 128) / 20);
    if (!seenK.has(bucketK) && uniqA.length < 4) { seenK.add(bucketK); uniqA.push(a); }
  }

  if (!uniqV.length && !uniqA.length) {
    return {
      ok: false,
      platform: "youtube",
      title: title || "فيديو يوتيوب",
      author: author || "YouTube",
      thumbnail,
      durationSec,
      videoOptions: [],
      audioOptions: []
    };
  }

  await Promise.all([enrichSizes(uniqV, durationSec), enrichSizes(uniqA, durationSec)]);
  return {
    ok: true,
    platform: "youtube",
    mediaKind: "video",
    title: title || "فيديو يوتيوب",
    author: author || "YouTube",
    thumbnail,
    durationSec,
    videoOptions: uniqV,
    audioOptions: uniqA
  };
}

// ==================== 2) تيك توك (TikWM API — فائق السرعة مع HD و SD وصوت MP3) ====================
async function inspectTikTok(urlStr) {
  const res = await fetchTimeout("https://www.tikwm.com/api/?url=" + encodeURIComponent(urlStr) + "&hd=1", {
    headers: { "User-Agent": UA_DESKTOP, "Accept": "application/json" }
  }, 9000);
  if (!res || !res.ok) return null;
  const j = await res.json().catch(() => null);
  const d = j && j.code === 0 ? j.data : null;
  if (!d) return null;

  const durationSec = Number(d.duration) || 0;
  const videoOptions = [];
  const audioOptions = [];

  if (d.hdplay) {
    videoOptions.push({
      id: "tt_hd",
      kind: "video",
      label: "جودة عالية HD (بدون علامة مائية)",
      sub: "MP4 • أعلى دقة أصلية",
      ext: "mp4",
      mime: "video/mp4",
      height: 1080,
      sizeBytes: Number(d.hd_size) || 0,
      url: d.hdplay
    });
  }
  if (d.play) {
    videoOptions.push({
      id: "tt_sd",
      kind: "video",
      label: "جودة متوسطة (بدون علامة مائية)",
      sub: "MP4 • حجم أخف وسريع",
      ext: "mp4",
      mime: "video/mp4",
      height: 540,
      sizeBytes: Number(d.size) || 0,
      url: d.play
    });
  }
  if (d.music) {
    audioOptions.push({
      id: "tt_mp3",
      kind: "audio",
      label: "صوت أصلي نقي (MP3)",
      sub: "MP3 • " + (d.music_info?.title || "صوت المقطع"),
      ext: "mp3",
      mime: "audio/mpeg",
      kbps: 128,
      bitrate: 128000,
      sizeBytes: 0,
      url: d.music
    });
  }

  await Promise.all([enrichSizes(videoOptions, durationSec), enrichSizes(audioOptions, durationSec)]);
  return {
    ok: videoOptions.length > 0 || audioOptions.length > 0,
    platform: "tiktok",
    mediaKind: "video",
    title: String(d.title || "مقطع تيك توك").slice(0, 140),
    author: String(d.author?.nickname || d.author?.unique_id || "TikTok"),
    thumbnail: d.cover || d.origin_cover || "",
    durationSec,
    videoOptions,
    audioOptions
  };
}

// ==================== 3) تويتر / X (VxTwitter + FxTwitter API) ====================
async function inspectTwitter(urlStr) {
  const m = String(urlStr || "").match(/(?:twitter\.com|x\.com)\/([^/?#]+)\/status\/(\d+)/i);
  if (!m) return null;
  const user = m[1], statusId = m[2];
  const [r1, r2] = await Promise.all([
    fetchTimeout("https://api.vxtwitter.com/" + user + "/status/" + statusId, { headers: { "User-Agent": UA_DESKTOP } }, 7500),
    fetchTimeout("https://api.fxtwitter.com/" + user + "/status/" + statusId, { headers: { "User-Agent": UA_DESKTOP } }, 7500)
  ]);

  let title = "", author = user, thumbnail = "", durationSec = 0;
  const videoOptions = [];
  const seen = new Set();

  if (r2 && r2.ok) {
    const j2 = await r2.json().catch(() => null);
    const tw = j2?.tweet;
    if (tw) {
      title = String(tw.text || "").slice(0, 140);
      author = String(tw.author?.name || user);
      const vids = tw.media?.videos || [];
      for (const v of vids) {
        if (!thumbnail && v.thumbnail_url) thumbnail = v.thumbnail_url;
        if (!durationSec && v.duration) durationSec = Math.round(Number(v.duration) || 0);
        const variants = Array.isArray(v.variants) && v.variants.length ? v.variants : (v.url ? [{ url: v.url, bitrate: 1500000 }] : []);
        variants.filter((vr) => vr.url && String(vr.content_type || "video/mp4").includes("mp4"))
          .sort((a, b) => (b.bitrate || 0) - (a.bitrate || 0))
          .forEach((vr, idx) => {
            if (seen.has(vr.url)) return;
            seen.add(vr.url);
            const lbl = idx === 0 ? "جودة عالية HD" : (idx === 1 ? "جودة متوسطة SD" : "جودة خفيفة");
            videoOptions.push({
              id: "tw_v_" + idx,
              kind: "video",
              label: lbl,
              sub: "MP4 • " + Math.round((Number(vr.bitrate) || 900000) / 1000) + " kbps",
              ext: "mp4",
              mime: "video/mp4",
              bitrate: Number(vr.bitrate) || 0,
              sizeBytes: 0,
              url: vr.url
            });
          });
      }
    }
  }

  if (!videoOptions.length && r1 && r1.ok) {
    const j1 = await r1.json().catch(() => null);
    if (j1) {
      title = title || String(j1.text || "").slice(0, 140);
      author = j1.user_name || author;
      for (const mIt of (j1.media_extended || [])) {
        if (mIt.type === "video" && mIt.url && !seen.has(mIt.url)) {
          seen.add(mIt.url);
          if (!thumbnail && mIt.thumbnail_url) thumbnail = mIt.thumbnail_url;
          if (!durationSec && mIt.duration_millis) durationSec = Math.round(mIt.duration_millis / 1000);
          videoOptions.push({
            id: "tw_vx_0",
            kind: "video",
            label: "جودة عالية HD",
            sub: "MP4 • فيديو مباشر من X",
            ext: "mp4",
            mime: "video/mp4",
            sizeBytes: 0,
            url: mIt.url
          });
        }
      }
    }
  }

  if (!videoOptions.length) return null;
  await enrichSizes(videoOptions, durationSec);
  const audioOptions = [{
    id: "tw_aud_ext",
    kind: "audio",
    label: "استخراج الصوت من المقطع (WAV / نقي)",
    sub: "سحب الصوت تلقائياً من الفيديو بدون فقدان جودة",
    ext: "wav",
    mime: "audio/wav",
    extractAudioFromVideo: true,
    sizeBytes: durationSec > 0 ? Math.round(durationSec * 16000) : Math.round((videoOptions[0].sizeBytes || 0) * 0.18),
    sizeEstimated: true,
    url: videoOptions[videoOptions.length - 1].url
  }];
  await enrichSizes(audioOptions, durationSec);

  return {
    ok: true,
    platform: "twitter",
    mediaKind: "video",
    title: title || "فيديو من منصة X",
    author,
    thumbnail,
    durationSec,
    videoOptions,
    audioOptions
  };
}

// ==================== 4) فيسبوك (استخراج HD & SD مباشر + تتبع fb.watch + احتياطي Cobalt) ====================
async function inspectFacebook(urlStr) {
  let html = "";
  const r = await fetchTimeout(urlStr, {
    redirect: "follow",
    headers: {
      "User-Agent": UA_DESKTOP,
      "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "Accept-Language": "ar,en;q=0.9",
      "Sec-Fetch-Mode": "navigate",
      "Sec-Fetch-Site": "none"
    }
  }, 9500);
  if (r && r.ok) html = await r.text();

  const videoOptions = [];
  const audioOptions = [];
  const seen = new Set();
  let title = "", author = "Facebook", thumbnail = "", durationSec = 0;

  if (html) {
    const tM = html.match(/<meta[^>]+property="og:title"[^>]+content="([^"]+)"/i) || html.match(/<title>([^<]+)<\/title>/i);
    if (tM) title = decodeHtml(tM[1]).replace(/\s*\|\s*Facebook.*$/i, "").trim();
    const imgM = html.match(/<meta[^>]+property="og:image"[^>]+content="([^"]+)"/i);
    if (imgM) thumbnail = decodeHtml(imgM[1]);
    const durM = html.match(/"playable_duration_in_ms":(\d+)/);
    if (durM) durationSec = Math.round(Number(durM[1]) / 1000);

    const hdPatterns = [
      /"browser_native_hd_url":"([^"]+)"/,
      /"playable_url_quality_hd":"([^"]+)"/,
      /"hd_src(?:_no_ratelimit)?":"([^"]+)"/
    ];
    const sdPatterns = [
      /"browser_native_sd_url":"([^"]+)"/,
      /"playable_url":"([^"]+)"/,
      /"sd_src(?:_no_ratelimit)?":"([^"]+)"/
    ];

    for (const rx of hdPatterns) {
      const m = html.match(rx);
      if (m && m[1]) {
        const u = decodeHtml(m[1]);
        if (u.startsWith("http") && !seen.has(u)) {
          seen.add(u);
          videoOptions.push({
            id: "fb_hd",
            kind: "video",
            label: "جودة عالية HD (720p / 1080p)",
            sub: "MP4 • أعلى دقة من فيسبوك",
            ext: "mp4",
            mime: "video/mp4",
            height: 720,
            sizeBytes: 0,
            url: u
          });
          break;
        }
      }
    }
    for (const rx of sdPatterns) {
      const m = html.match(rx);
      if (m && m[1]) {
        const u = decodeHtml(m[1]);
        if (u.startsWith("http") && !seen.has(u)) {
          seen.add(u);
          videoOptions.push({
            id: "fb_sd",
            kind: "video",
            label: "جودة متوسطة SD (توفير الباقة)",
            sub: "MP4 • حجم أصغر وسريع",
            ext: "mp4",
            mime: "video/mp4",
            height: 480,
            sizeBytes: 0,
            url: u
          });
          break;
        }
      }
    }
  }

  if (!videoOptions.length) {
    const cb = await tryCobaltUniversal(urlStr);
    if (cb) {
      cb.videoOptions.forEach((x) => videoOptions.push(x));
      cb.audioOptions.forEach((x) => audioOptions.push(x));
    }
  }

  if (!videoOptions.length && !audioOptions.length) return null;
  await enrichSizes(videoOptions, durationSec);
  if (!audioOptions.length && videoOptions.length) {
    const smallestV = videoOptions[videoOptions.length - 1];
    audioOptions.push({
      id: "fb_aud_ext",
      kind: "audio",
      label: "استخراج الصوت فقط من فيديو فيسبوك",
      sub: "سحب الصوت بجودة نقية مباشرة داخل التطبيق",
      ext: "wav",
      mime: "audio/wav",
      extractAudioFromVideo: true,
      sizeBytes: durationSec > 0 ? Math.round(durationSec * 16000) : Math.round((smallestV.sizeBytes || 0) * 0.2),
      sizeEstimated: true,
      url: smallestV.url
    });
  }
  await enrichSizes(audioOptions, durationSec);

  return {
    ok: true,
    platform: "facebook",
    mediaKind: "video",
    title: title || "فيديو من فيسبوك",
    author,
    thumbnail,
    durationSec,
    videoOptions,
    audioOptions
  };
}

// ==================== 5) محرك Cobalt v10 المجتمعي (لإنستجرام وفيسبوك وساوندكلاود واحتياطي عام) ====================
async function tryCobaltUniversal(urlStr) {
  const instances = [
    "https://cobalt-api.kwiatekmiki.com",
    "https://api.cobalt.tools",
    "https://cobalt-backend.canine.tools"
  ];
  const videoOptions = [];
  const audioOptions = [];
  let title = "";

  const tryOne = async (base, audioOnly, quality) => {
    const r = await fetchTimeout(base + "/", {
      method: "POST",
      headers: { "Accept": "application/json", "Content-Type": "application/json", "User-Agent": UA_DESKTOP },
      body: JSON.stringify({
        url: urlStr,
        downloadMode: audioOnly ? "audio" : "auto",
        videoQuality: quality || "720",
        audioFormat: "mp3",
        audioBitrate: "128"
      })
    }, 7500);
    if (!r || !r.ok) return null;
    const j = await r.json().catch(() => null);
    if (!j) return null;
    if ((j.status === "tunnel" || j.status === "redirect" || j.status === "stream") && j.url) {
      return { url: j.url, filename: j.filename || "" };
    }
    if (j.status === "picker" && Array.isArray(j.picker) && j.picker[0]?.url) {
      return { url: j.picker[0].url, filename: j.filename || "" };
    }
    return null;
  };

  for (const base of instances) {
    const [v720, aud] = await Promise.all([
      tryOne(base, false, "720"),
      tryOne(base, true, "720")
    ]);
    if (v720) {
      title = v720.filename ? v720.filename.replace(/\.[a-z0-9]{2,4}$/i, "") : title;
      videoOptions.push({
        id: "cb_v_hd",
        kind: "video",
        label: "جودة عالية HD (MP4)",
        sub: "MP4 • فيديو + صوت",
        ext: "mp4",
        mime: "video/mp4",
        height: 720,
        sizeBytes: 0,
        url: v720.url
      });
    }
    if (aud) {
      title = title || (aud.filename ? aud.filename.replace(/\.[a-z0-9]{2,4}$/i, "") : "");
      audioOptions.push({
        id: "cb_a_mp3",
        kind: "audio",
        label: "صوت نقي (MP3 • 128 kbps)",
        sub: "MP3 • ملف صوتي جاهز",
        ext: "mp3",
        mime: "audio/mpeg",
        kbps: 128,
        sizeBytes: 0,
        url: aud.url
      });
    }
    if (videoOptions.length || audioOptions.length) break;
  }

  if (!videoOptions.length && !audioOptions.length) return null;
  return { title, videoOptions, audioOptions };
}

// ==================== 6) إنستجرام وساوندكلاود والروابط المباشرة ====================
async function inspectGenericOrDirect(urlStr, platform) {
  if (platform === "direct_audio" || platform === "direct_video") {
    const sizeBytes = await probeHeadSize(urlStr);
    const cleanName = decodeURIComponent((urlStr.split("?")[0].split("/").pop() || "media")).slice(0, 90);
    const ext = (cleanName.match(/\.([a-z0-9]{2,4})$/i)?.[1] || (platform === "direct_audio" ? "mp3" : "mp4")).toLowerCase();
    const isAud = platform === "direct_audio";
    const opt = {
      id: "dir_0",
      kind: isAud ? "audio" : "video",
      label: isAud ? ("الملف الصوتي الأصلي (" + ext.toUpperCase() + ")") : ("الفيديو الأصلي (" + ext.toUpperCase() + ")"),
      sub: "رابط مباشر • أعلى جودة أصلية",
      ext,
      mime: isAud ? ("audio/" + (ext === "mp3" ? "mpeg" : ext)) : ("video/" + ext),
      sizeBytes,
      sizeLabel: sizeBytes > 0 ? fmtBytes(sizeBytes) : "حجم مباشر",
      url: urlStr
    };
    return {
      ok: true,
      platform,
      mediaKind: isAud ? "audio" : "video",
      title: cleanName,
      author: "رابط مباشر",
      thumbnail: "",
      durationSec: 0,
      videoOptions: isAud ? [] : [opt],
      audioOptions: isAud ? [opt] : [{
        id: "dir_aud_ext",
        kind: "audio",
        label: "سحب الصوت فقط من الفيديو",
        sub: "WAV • استخراج صوتي نقي",
        ext: "wav",
        mime: "audio/wav",
        extractAudioFromVideo: true,
        sizeBytes: sizeBytes > 0 ? Math.round(sizeBytes * 0.22) : 0,
        sizeEstimated: true,
        sizeLabel: sizeBytes > 0 ? ("~" + fmtBytes(Math.round(sizeBytes * 0.22))) : "حجم خفيف",
        url: urlStr
      }]
    };
  }

  // إنستجرام أو ساوندكلاود أو أي رابط آخر -> Cobalt v10
  const cb = await tryCobaltUniversal(urlStr);
  if (!cb) return null;
  await Promise.all([enrichSizes(cb.videoOptions, 0), enrichSizes(cb.audioOptions, 0)]);
  const isAudioOnly = platform === "soundcloud" || (!cb.videoOptions.length && cb.audioOptions.length > 0);
  return {
    ok: true,
    platform,
    mediaKind: isAudioOnly ? "audio" : "video",
    title: cb.title || (platform === "instagram" ? "مقطع إنستجرام" : (platform === "soundcloud" ? "مقطع صوتي ساوندكلاود" : "ملف وسائط")),
    author: platform === "instagram" ? "Instagram" : (platform === "soundcloud" ? "SoundCloud" : "Web"),
    thumbnail: "",
    durationSec: 0,
    videoOptions: isAudioOnly ? [] : cb.videoOptions,
    audioOptions: cb.audioOptions
  };
}

// ==================== 7) بروكسي البث المباشر للتنزيل مع Content-Length و CORS ====================
async function handleProxyStream(req, res) {
  const targetUrl = String(req.query?.url || "").trim();
  const rawName = String(req.query?.filename || "tilawat_media.mp4").replace(/[^a-zA-Z0-9._\-\u0600-\u06FF]/g, "_");
  if (!targetUrl || !/^https?:\/\//i.test(targetUrl)) {
    return res.status(400).json({ ok: false, error: "Invalid url" });
  }
  try {
    const upstream = await fetchTimeout(targetUrl, {
      redirect: "follow",
      headers: {
        "User-Agent": UA_DESKTOP,
        "Accept": "*/*"
      }
    }, 25000);
    if (!upstream || !upstream.ok) {
      return res.status(502).json({ ok: false, error: "Upstream unavailable" });
    }
    const ct = upstream.headers.get("content-type") || "application/octet-stream";
    const cl = upstream.headers.get("content-length");
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Expose-Headers", "Content-Length, Content-Type");
    res.setHeader("Content-Type", ct);
    if (cl) res.setHeader("Content-Length", cl);
    res.setHeader("Content-Disposition", 'attachment; filename="' + rawName.replace(/[^\x20-\x7E]/g, "_") + '"');
    res.setHeader("Cache-Control", "no-store");

    if (upstream.body && typeof upstream.body.getReader === "function") {
      const reader = upstream.body.getReader();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) res.write(Buffer.from(value));
      }
      return res.end();
    }
    const buf = Buffer.from(await upstream.arrayBuffer());
    return res.send(buf);
  } catch (e) {
    return res.status(500).json({ ok: false, error: e?.message || "proxy_error" });
  }
}

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();

  const action = String(req.query?.action || "inspect").trim().toLowerCase();
  if (action === "proxy") {
    return handleProxyStream(req, res);
  }

  let rawUrl = String(req.query?.url || "").trim();
  if (!rawUrl && req.method === "POST") {
    const b = typeof req.body === "string" ? (() => { try { return JSON.parse(req.body); } catch { return {}; } })() : (req.body || {});
    rawUrl = String(b.url || "").trim();
  }
  if (!rawUrl || !/^https?:\/\//i.test(rawUrl)) {
    return res.status(400).json({ ok: false, error: "الرجاء لصق رابط صحيح يبدأ بـ http أو https" });
  }

  const platform = detectPlatform(rawUrl);
  try {
    let result = null;
    if (platform === "youtube") result = await inspectYouTube(rawUrl);
    else if (platform === "tiktok") result = await inspectTikTok(rawUrl);
    else if (platform === "twitter") result = await inspectTwitter(rawUrl);
    else if (platform === "facebook") result = await inspectFacebook(rawUrl);
    else result = await inspectGenericOrDirect(rawUrl, platform);

    res.setHeader("Cache-Control", "no-store");
    if (result && result.ok) {
      return res.status(200).json(result);
    }
    return res.status(200).json({
      ok: false,
      platform,
      title: result?.title || "",
      author: result?.author || "",
      thumbnail: result?.thumbnail || "",
      error: "تعذر استخراج البث المباشر حالياً بسبب حماية المنصة — استخدم البوابة السريعة بالأسفل أو جرّب رابطاً آخر."
    });
  } catch (err) {
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).json({ ok: false, platform, error: err?.message || "inspect_failed" });
  }
};
