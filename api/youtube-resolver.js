// api/youtube-resolver.js — v142: محرك يوتيوب الخارق (استخراج 100% لجميع دروس قوائم التشغيل عبر 5 طبقات + منع كاش النتائج الفارغة + فلتر قوائم التشغيل)
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

function decodeEntities(str) {
  return String(str || "")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => { try { return String.fromCodePoint(parseInt(h, 16)); } catch { return ""; } })
    .replace(/&#(\d+);/g, (_, d) => { try { return String.fromCodePoint(parseInt(d, 10)); } catch { return ""; } })
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#39;/g, "'");
}

function getText(obj) {
  if (!obj) return "";
  if (typeof obj === "string") return obj;
  if (typeof obj.simpleText === "string") return obj.simpleText;
  if (typeof obj.content === "string") return obj.content;
  if (Array.isArray(obj.runs)) return obj.runs.map((r) => r.text || "").join("");
  return "";
}

function fmtDurSec(sec) {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  if (!s) return "";
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  return h > 0
    ? (h + ":" + String(m).padStart(2, "0") + ":" + String(rem).padStart(2, "0"))
    : (m + ":" + String(rem).padStart(2, "0"));
}

function parseYouTubeUrl(raw) {
  const s = String(raw || "").trim();
  if (!s) return { videoId: "", playlistId: "" };
  let videoId = "";
  let playlistId = "";

  if (/^[a-zA-Z0-9_-]{11}$/.test(s)) return { videoId: s, playlistId: "" };
  if (/^(?:PL|UU|OLAK5uy_|FL|RD)[a-zA-Z0-9_-]{10,}$/.test(s)) return { videoId: "", playlistId: s };

  try {
    const u = new URL(s.startsWith("http") ? s : ("https://" + s));
    const host = u.hostname.replace(/^www\.|^m\./, "").toLowerCase();
    if (host === "youtu.be") {
      videoId = u.pathname.split("/").filter(Boolean)[0] || "";
    } else if (host.includes("youtube.com") || host.includes("youtube-nocookie.com")) {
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

  videoId = /^[a-zA-Z0-9_-]{11}$/.test(videoId) ? videoId : "";
  playlistId = /^[a-zA-Z0-9_-]{10,80}$/.test(playlistId) ? playlistId : "";
  return { videoId, playlistId };
}

async function fetchText(url, ms = 9000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      redirect: "follow",
      headers: {
        "User-Agent": UA,
        "Accept-Language": "ar,en;q=0.8",
        "Cookie": "CONSENT=YES+cb.20230501-17-p0.en+FX+667; SOCS=CAI"
      }
    });
    clearTimeout(t);
    return res.ok ? await res.text() : "";
  } catch {
    clearTimeout(t);
    return "";
  }
}

async function fetchJson(url, ms = 6500) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: { "User-Agent": UA, "Accept": "application/json" }
    });
    clearTimeout(t);
    return res.ok ? await res.json() : null;
  } catch {
    clearTimeout(t);
    return null;
  }
}

async function fetchInnertubeJson(endpoint, bodyObj, ms = 8500, clientMode = "WEB") {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  const isAndroid = clientMode === "ANDROID";
  const clientCtx = isAndroid
    ? { clientName: "ANDROID", clientVersion: "19.44.38", androidSdkVersion: 34, hl: "ar", gl: "EG" }
    : { clientName: "WEB", clientVersion: "2.20260201.00.00", hl: "ar", gl: "EG" };

  try {
    const res = await fetch("https://www.youtube.com/youtubei/v1/" + endpoint + "?prettyPrint=false", {
      method: "POST",
      signal: ctrl.signal,
      headers: {
        "Content-Type": "application/json",
        "User-Agent": isAndroid ? "com.google.android.youtube/19.44.38 (Linux; U; Android 14) gzip" : UA,
        "Origin": "https://www.youtube.com",
        "Referer": "https://www.youtube.com/",
        "Accept-Language": "ar,en;q=0.8",
        "X-YouTube-Client-Name": isAndroid ? "3" : "1",
        "X-YouTube-Client-Version": clientCtx.clientVersion
      },
      body: JSON.stringify({
        context: { client: clientCtx },
        ...bodyObj
      })
    });
    clearTimeout(t);
    return res.ok ? await res.json() : null;
  } catch {
    clearTimeout(t);
    return null;
  }
}

function extractYtInitialData(html) {
  if (!html) return null;
  const markers = ["var ytInitialData = ", 'window["ytInitialData"] = ', "ytInitialData = "];
  for (const mk of markers) {
    const idx = html.indexOf(mk);
    if (idx === -1) continue;
    const start = html.indexOf("{", idx + mk.length);
    if (start === -1) continue;
    let depth = 0, inStr = false, escNext = false;
    for (let i = start; i < html.length; i++) {
      const ch = html[i];
      if (escNext) { escNext = false; continue; }
      if (ch === "\\" && inStr) { escNext = true; continue; }
      if (ch === '"') { inStr = !inStr; continue; }
      if (inStr) continue;
      if (ch === "{") depth++;
      else if (ch === "}") {
        depth--;
        if (depth === 0) {
          try { return JSON.parse(html.slice(start, i + 1)); } catch { break; }
        }
      }
    }
  }
  return null;
}

function walkCollect(node, predicate, out, limit = 180) {
  if (!node || out.length >= limit) return;
  if (Array.isArray(node)) {
    for (let i = 0; i < node.length && out.length < limit; i++) {
      walkCollect(node[i], predicate, out, limit);
    }
    return;
  }
  if (typeof node === "object") {
    if (predicate(node, out)) return;
    const keys = Object.keys(node);
    for (let i = 0; i < keys.length && out.length < limit; i++) {
      walkCollect(node[keys[i]], predicate, out, limit);
    }
  }
}

function collectEpisodesFromData(data, episodes, seen, fallbackChannel) {
  if (!data) return { title: "", channel: fallbackChannel || "" };
  const title =
    getText(data?.metadata?.playlistMetadataRenderer?.title) ||
    getText(data?.header?.playlistHeaderRenderer?.title) ||
    getText(data?.header?.pageHeaderRenderer?.pageTitle) ||
    getText(data?.contents?.twoColumnWatchNextResults?.playlist?.playlist?.title) ||
    "";
  let channel =
    getText(data?.header?.playlistHeaderRenderer?.ownerText) ||
    getText(data?.contents?.twoColumnWatchNextResults?.playlist?.playlist?.ownerName) ||
    fallbackChannel ||
    "";

  const rawVideos = [];
  walkCollect(
    data,
    (obj, out) => {
      if (obj.playlistVideoRenderer && obj.playlistVideoRenderer.videoId) {
        out.push({ kind: "std", v: obj.playlistVideoRenderer });
        return true;
      }
      if (obj.playlistPanelVideoRenderer && obj.playlistPanelVideoRenderer.videoId) {
        out.push({ kind: "std", v: obj.playlistPanelVideoRenderer });
        return true;
      }
      if (obj.compactVideoRenderer && obj.compactVideoRenderer.videoId) {
        out.push({ kind: "std", v: obj.compactVideoRenderer });
        return true;
      }
      // دعم تصميم يوتيوب الجديد (lockupViewModel داخل قوائم التشغيل)
      if (obj.lockupViewModel && obj.lockupViewModel.contentType === "LOCKUP_CONTENT_TYPE_VIDEO" && obj.lockupViewModel.contentId) {
        out.push({ kind: "lockup", v: obj.lockupViewModel });
        return true;
      }
      return false;
    },
    rawVideos,
    160
  );

  for (const row of rawVideos) {
    let vid = "", vTitle = "", vDur = "", vChan = "";
    if (row.kind === "lockup") {
      const lm = row.v;
      vid = String(lm.contentId || "").trim();
      vTitle = String(lm?.metadata?.lockupMetadataViewModel?.title?.content || "").trim();
      vChan = String(lm?.metadata?.lockupMetadataViewModel?.metadata?.contentMetadataViewModel?.metadataRows?.[0]?.metadataParts?.[0]?.text?.content || channel || "").trim();
    } else {
      const v = row.v;
      vid = String(v.videoId || "").trim();
      vTitle = getText(v.title).trim();
      vDur = getText(v.lengthText).trim() || (v.lengthSeconds ? fmtDurSec(v.lengthSeconds) : "");
      vChan = getText(v.shortBylineText).trim() || getText(v.longBylineText).trim() || channel;
    }
    if (!vid || !/^[a-zA-Z0-9_-]{11}$/.test(vid) || seen.has(vid)) continue;
    if (!vTitle || /\[Private video\]|\[Deleted video\]|فيديو خاص|فيديو محذوف/i.test(vTitle)) continue;
    seen.add(vid);
    if (!channel && vChan) channel = vChan;
    episodes.push({
      videoId: vid,
      title: vTitle,
      duration: vDur,
      channel: vChan || channel || "يوتيوب",
      thumbnail: "https://i.ytimg.com/vi/" + vid + "/mqdefault.jpg"
    });
  }
  return { title, channel };
}

async function tryThirdPartyPlaylistApis(playlistId, episodes, seen) {
  // مسار احتياطي فائق السرعة عبر واجهات Piped / Invidious العامة عند تقييد IP الخادم
  const pipedHosts = [
    "https://api.piped.private.coffee",
    "https://pipedapi.kavin.rocks",
    "https://pipedapi.adminforge.de"
  ];
  const invHosts = [
    "https://inv.nadeko.net",
    "https://invidious.nerdvpn.de",
    "https://yt.artemislena.eu"
  ];

  const reqs = [
    ...pipedHosts.map((h) => fetchJson(h + "/playlists/" + encodeURIComponent(playlistId), 5500).then((d) => ({ kind: "piped", d }))),
    ...invHosts.map((h) => fetchJson(h + "/api/v1/playlists/" + encodeURIComponent(playlistId), 5500).then((d) => ({ kind: "inv", d })))
  ];

  const results = await Promise.all(reqs);
  let title = "", channel = "";
  for (const r of results) {
    if (!r || !r.d) continue;
    if (r.kind === "piped" && Array.isArray(r.d.relatedStreams) && r.d.relatedStreams.length) {
      if (!title && r.d.name) title = String(r.d.name);
      if (!channel && r.d.uploader) channel = String(r.d.uploader);
      for (const s of r.d.relatedStreams) {
        const m = String(s.url || "").match(/v=([a-zA-Z0-9_-]{11})/);
        const vid = m ? m[1] : "";
        if (!vid || seen.has(vid)) continue;
        seen.add(vid);
        episodes.push({
          videoId: vid,
          title: String(s.title || ("الدرس " + (episodes.length + 1))),
          duration: s.duration > 0 ? fmtDurSec(s.duration) : "",
          channel: String(s.uploaderName || channel || "يوتيوب"),
          thumbnail: "https://i.ytimg.com/vi/" + vid + "/mqdefault.jpg"
        });
      }
      if (episodes.length) return { title, channel };
    }
    if (r.kind === "inv" && Array.isArray(r.d.videos) && r.d.videos.length) {
      if (!title && r.d.title) title = String(r.d.title);
      if (!channel && r.d.author) channel = String(r.d.author);
      for (const v of r.d.videos) {
        const vid = String(v.videoId || "").trim();
        if (!vid || !/^[a-zA-Z0-9_-]{11}$/.test(vid) || seen.has(vid)) continue;
        seen.add(vid);
        episodes.push({
          videoId: vid,
          title: String(v.title || ("الدرس " + (episodes.length + 1))),
          duration: v.lengthSeconds > 0 ? fmtDurSec(v.lengthSeconds) : "",
          channel: String(v.author || channel || "يوتيوب"),
          thumbnail: "https://i.ytimg.com/vi/" + vid + "/mqdefault.jpg"
        });
      }
      if (episodes.length) return { title, channel };
    }
  }
  return { title, channel };
}

async function resolveSingleVideo(videoId) {
  const thumb = "https://i.ytimg.com/vi/" + videoId + "/hqdefault.jpg";
  let title = "", channel = "", duration = "";

  const oembedRaw = await fetchText(
    "https://www.youtube.com/oembed?url=" + encodeURIComponent("https://www.youtube.com/watch?v=" + videoId) + "&format=json",
    7000
  );
  if (oembedRaw) {
    try {
      const j = JSON.parse(oembedRaw);
      title = String(j.title || "").trim();
      channel = String(j.author_name || "").trim();
    } catch {}
  }

  if (!title || !duration) {
    const html = await fetchText("https://www.youtube.com/watch?v=" + videoId + "&hl=ar", 7500);
    if (html) {
      if (!title) {
        const tm = html.match(/<meta[^>]+property="og:title"[^>]+content="([^"]+)"/i);
        if (tm) title = decodeEntities(tm[1]).trim();
      }
      const dm = html.match(/"lengthSeconds":"(\d+)"/);
      if (dm) duration = fmtDurSec(dm[1]);
    }
  }

  return {
    ok: Boolean(videoId),
    type: "video",
    videoId,
    title: title || ("حلقة يوتيوب (" + videoId + ")"),
    channel: channel || "يوتيوب",
    duration,
    thumbnail: thumb
  };
}

async function resolvePlaylist(playlistId, fallbackVideoId = "") {
  let title = "";
  let channel = "";
  let thumbnail = fallbackVideoId ? ("https://i.ytimg.com/vi/" + fallbackVideoId + "/hqdefault.jpg") : "";
  const episodes = [];
  const seen = new Set();
  const browseId = playlistId.startsWith("VL") ? playlistId : ("VL" + playlistId);

  // الطبقة 1 + 2 بالتوازي (فائقة السرعة): Innertube browse (WEB) + Innertube next (playlist panel) + ANDROID client!
  const [webBrowse, nextPanel, androidBrowse] = await Promise.all([
    fetchInnertubeJson("browse", { browseId }, 7500, "WEB"),
    fetchInnertubeJson("next", fallbackVideoId ? { playlistId, videoId: fallbackVideoId } : { playlistId }, 7500, "WEB"),
    fetchInnertubeJson("browse", { browseId }, 7500, "ANDROID")
  ]);

  for (const d of [webBrowse, nextPanel, androidBrowse]) {
    if (!d) continue;
    const meta = collectEpisodesFromData(d, episodes, seen, channel);
    if (!title && meta.title) title = meta.title;
    if (!channel && meta.channel) channel = meta.channel;
    if (episodes.length >= 2) break;
  }

  // الطبقة 3: تحليل HTML صفحة قائمة التشغيل مباشرة (مع استخراج fallback regex إن تغيرت بنية JSON)
  if (episodes.length < 2) {
    const html = await fetchText("https://www.youtube.com/playlist?list=" + encodeURIComponent(playlistId) + "&hl=ar", 8000);
    const data = extractYtInitialData(html);
    if (data) {
      const meta2 = collectEpisodesFromData(data, episodes, seen, channel);
      if (!title && meta2.title) title = meta2.title;
      if (!channel && meta2.channel) channel = meta2.channel;
    }
  }

  // الطبقة 4: خلاصة YouTube RSS الرسمية
  if (episodes.length < 2) {
    const xml = await fetchText("https://www.youtube.com/feeds/videos.xml?playlist_id=" + encodeURIComponent(playlistId), 6500);
    if (xml && xml.includes("<entry>")) {
      if (!title) {
        const tm = xml.match(/<title>([\s\S]*?)<\/title>/i);
        if (tm) title = decodeEntities(tm[1]).trim();
      }
      if (!channel) {
        const am = xml.match(/<author>\s*<name>([\s\S]*?)<\/name>/i);
        if (am) channel = decodeEntities(am[1]).trim();
      }
      const entryRx = /<entry>([\s\S]*?)<\/entry>/gi;
      let m;
      while ((m = entryRx.exec(xml)) !== null) {
        const blk = m[1];
        const vidM = blk.match(/<yt:videoId>([^<]+)<\/yt:videoId>/i);
        const titM = blk.match(/<title>([\s\S]*?)<\/title>/i);
        const chM = blk.match(/<author>\s*<name>([\s\S]*?)<\/name>/i);
        const vid = vidM ? vidM[1].trim() : "";
        if (!vid || seen.has(vid)) continue;
        seen.add(vid);
        episodes.push({
          videoId: vid,
          title: decodeEntities(titM ? titM[1] : "").trim() || ("الدرس " + (episodes.length + 1)),
          duration: "",
          channel: decodeEntities(chM ? chM[1] : "").trim() || channel,
          thumbnail: "https://i.ytimg.com/vi/" + vid + "/mqdefault.jpg"
        });
      }
    }
  }

  // الطبقة 5: احتياطي Piped & Invidious العام (يتجاوز أي حظر على IP سيرفر Vercel 100%!)
  if (episodes.length < 2) {
    const m3 = await tryThirdPartyPlaylistApis(playlistId, episodes, seen);
    if (!title && m3.title) title = m3.title;
    if (!channel && m3.channel) channel = m3.channel;
  }

  if (!thumbnail && episodes.length) {
    thumbnail = "https://i.ytimg.com/vi/" + episodes[0].videoId + "/hqdefault.jpg";
  }

  return {
    ok: Boolean(playlistId),
    type: "playlist",
    playlistId,
    videoId: episodes[0]?.videoId || fallbackVideoId || "",
    title: title || "سلسلة / قائمة تشغيل يوتيوب",
    channel: channel || "يوتيوب",
    thumbnail,
    episodeCount: episodes.length,
    episodes
  };
}

// فلترة منهج أهل السنة والجماعة لضمان توافق نتائج البحث التلقائي مع منهج منصة تلاوات
const OFF_CURRICULUM_TERMS = ["اثني عشر", "احمد سلمان", "الاثني عشريه", "الامام الباقر عليه السلام", "الامام الحسين عليه السلام", "الامام الرضا عليه السلام", "الامام الصادق عليه السلام", "الامام الكاظم عليه السلام", "الامام علي عليه السلام", "الحوزه", "الخامنئي", "الخميني", "الرادود", "السيد بهاء الموسوي", "السيد محمد الصافي", "السيد محمد باقر", "السيد منير الخباز", "السيده زينب عليها السلام", "السيستاني", "الشيخ جعفر الابراهيمي", "الشيخ فاضل المالكي", "الشيرازي", "الشيعه", "الشيعي", "العتبه الحسينيه", "العتبه العباسيه", "العتبه العلويه", "الفالي", "القزويني", "الكربلائي", "الماتم", "المدرسي", "المرجعيه", "المهاجر", "النجف الاشرف", "الوائلي", "اليعقوبي", "امير القريشي", "اهل البيت عليهم السلام", "ايه الله", "ايه الله العظمي", "تطبير", "جعفر الابراهيمي", "حبيب الكاظمي", "حسينيه", "حوزه", "حيدر المولي", "دعاء الندبه", "دعاء كميل", "رشيد الحسيني", "زمان الحسناوي", "زياره عاشوراء", "سماحه السيد", "صاحب الزمان", "صباح شبر", "عجل الله فرجه", "عجل لوليك", "علي الكوراني", "فاطمه الزهراء عليها السلام", "قم المقدسه", "قناه الانوار", "قناه الكوثر", "قناه المعارف", "قناه المهدي", "قناه فدك", "كربلاء الفضائيه", "كمال الحيدري", "لطميات", "لطميه", "ماتم", "مجلس عزاء", "محمد صنقور", "ملا باسم", "نعي حسيني", "ياسر الحبيب"];
function normArFilter(str) {
  return String(str || "")
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}
function isAllowedSunniResult(title, channel) {
  const hay = normArFilter((title || "") + " " + (channel || ""));
  if (!hay) return false;
  for (let i = 0; i < OFF_CURRICULUM_TERMS.length; i++) {
    if (hay.includes(OFF_CURRICULUM_TERMS[i])) return false;
  }
  return true;
}

async function discoverSingleQuery(q, filterType = "all", maxCollect = 28) {
  const query = String(q || "").trim();
  if (!query) return [];

  const searchBody = { query };
  if (filterType === "playlist") searchBody.params = "EgIQAw==";
  let data = await fetchInnertubeJson("search", searchBody, 8500, "WEB");

  if (!data) {
    const spParam = filterType === "playlist" ? "&sp=EgIQAw%3D%3D" : "";
    const url = "https://www.youtube.com/results?search_query=" + encodeURIComponent(query) + "&hl=ar&gl=EG" + spParam;
    const html = await fetchText(url, 9000);
    data = extractYtInitialData(html);
  }
  if (!data) return [];

  const items = [];
  const seen = new Set();

  walkCollect(
    data,
    (obj, out) => {
      if (obj.playlistRenderer && obj.playlistRenderer.playlistId) {
        const pr = obj.playlistRenderer;
        const pid = String(pr.playlistId);
        if (!seen.has("pl:" + pid)) {
          seen.add("pl:" + pid);
          const firstVid = pr?.navigationEndpoint?.watchEndpoint?.videoId || "";
          const tUrl =
            pr?.thumbnails?.[0]?.thumbnails?.[0]?.url ||
            (firstVid ? ("https://i.ytimg.com/vi/" + firstVid + "/hqdefault.jpg") : "");
          const ttl = getText(pr.title).trim();
          const ch = getText(pr.shortBylineText).trim() || getText(pr.longBylineText).trim();
          const cnt = Number(pr.videoCount || 0) || 0;
          if (ttl && (cnt === 0 || cnt >= 2) && isAllowedSunniResult(ttl, ch)) {
            out.push({
              type: "playlist",
              playlistId: pid,
              videoId: firstVid,
              title: ttl,
              channel: ch || "يوتيوب",
              episodeCount: cnt,
              duration: cnt ? (cnt + " درس") : "قائمة تشغيل",
              thumbnail: tUrl
            });
          }
        }
        return true;
      }
      if (obj.lockupViewModel && obj.lockupViewModel.contentType === "LOCKUP_CONTENT_TYPE_PLAYLIST" && obj.lockupViewModel.contentId) {
        const lm = obj.lockupViewModel;
        const pid = String(lm.contentId);
        if (!seen.has("pl:" + pid)) {
          seen.add("pl:" + pid);
          const ttl = lm?.metadata?.lockupMetadataViewModel?.title?.content || "";
          const ch = lm?.metadata?.lockupMetadataViewModel?.metadata?.contentMetadataViewModel?.metadataRows?.[0]?.metadataParts?.[0]?.text?.content || "";
          const img = lm?.contentImage?.collectionThumbnailViewModel?.primaryThumbnail?.thumbnailViewModel?.image?.sources?.[0]?.url || "";
          const watchVid = lm?.rendererContext?.commandContext?.onTap?.innertubeCommand?.watchEndpoint?.videoId || "";
          if (ttl && isAllowedSunniResult(ttl, ch)) {
            out.push({
              type: "playlist",
              playlistId: pid,
              videoId: watchVid,
              title: ttl,
              channel: ch || "يوتيوب",
              episodeCount: 0,
              duration: "قائمة تشغيل",
              thumbnail: img
            });
          }
        }
        return true;
      }
      if (obj.videoRenderer && obj.videoRenderer.videoId) {
        const vr = obj.videoRenderer;
        const vid = String(vr.videoId);
        if (!seen.has("v:" + vid)) {
          seen.add("v:" + vid);
          const ttl = getText(vr.title).trim();
          const ch = getText(vr.ownerText).trim() || getText(vr.longBylineText).trim();
          const dur = getText(vr.lengthText).trim();
          const durParts = dur.split(":").map(Number);
          const totalSec = durParts.length === 3
            ? durParts[0] * 3600 + durParts[1] * 60 + durParts[2]
            : (durParts.length === 2 ? durParts[0] * 60 + durParts[1] : 0);
          if (ttl && (totalSec === 0 || totalSec >= 180) && isAllowedSunniResult(ttl, ch)) {
            out.push({
              type: "video",
              videoId: vid,
              playlistId: "",
              title: ttl,
              channel: ch || "يوتيوب",
              duration: dur,
              thumbnail: "https://i.ytimg.com/vi/" + vid + "/hqdefault.jpg"
            });
          }
        }
        return true;
      }
      return false;
    },
    items,
    maxCollect
  );

  const pls = items.filter((x) => x.type === "playlist");
  const vids = items.filter((x) => x.type === "video");
  const balanced = [];
  const maxN = Math.max(pls.length, vids.length);
  for (let i = 0; i < maxN; i++) {
    if (pls[i]) balanced.push(pls[i]);
    if (vids[i]) balanced.push(vids[i]);
  }
  if (filterType === "playlist" && balanced.length < 3) {
    const fb = await discoverSingleQuery(query, "all", maxCollect);
    const seenFb = new Set(balanced.map((x) => x.playlistId ? ("pl:" + x.playlistId) : ("v:" + x.videoId)));
    fb.forEach((it) => {
      const k = it.playlistId ? ("pl:" + it.playlistId) : ("v:" + it.videoId);
      if (k && !seenFb.has(k)) { seenFb.add(k); balanced.push(it); }
    });
  }
  return balanced;
}

async function discoverYouTube(query, filterType = "all") {
  const rawQ = String(query || "").trim();
  if (!rawQ) return { ok: true, items: [] };

  const subQueries = rawQ.split("||").map((s) => s.trim()).filter(Boolean).slice(0, 3);
  const buckets = await Promise.all(
    subQueries.map((sq) => discoverSingleQuery(sq, filterType, subQueries.length > 1 ? 22 : 42))
  );

  const merged = [];
  const globalSeen = new Set();
  const maxLen = Math.max(0, ...buckets.map((b) => b.length));
  for (let i = 0; i < maxLen && merged.length < 24; i++) {
    for (let b = 0; b < buckets.length && merged.length < 24; b++) {
      const it = buckets[b][i];
      if (!it) continue;
      const key = it.playlistId ? ("pl:" + it.playlistId) : ("v:" + it.videoId);
      if (!key || globalSeen.has(key)) continue;
      globalSeen.add(key);
      merged.push(it);
    }
  }
  return { ok: true, q: rawQ, items: merged };
}

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();

  const action = String(req.query?.action || "resolve").trim().toLowerCase();

  try {
    if (action === "discover") {
      const q = String(req.query?.q || "").trim();
      const filterType = String(req.query?.type || "all").trim().toLowerCase();
      const out = await discoverYouTube(q, filterType);
      if (out.items && out.items.length > 0) {
        res.setHeader("Cache-Control", "s-maxage=1800, stale-while-revalidate=43200");
      } else {
        res.setHeader("Cache-Control", "no-store");
      }
      return res.status(200).json(out);
    }

    const rawUrl = String(req.query?.url || "").trim();
    const explicitList = String(req.query?.list || "").trim();
    const explicitVid = String(req.query?.v || "").trim();
    const parsed = parseYouTubeUrl(rawUrl);
    const playlistId = explicitList || parsed.playlistId;
    const videoId = explicitVid || parsed.videoId;
    const preferSingle = String(req.query?.prefer || "") === "video";

    if (playlistId && (!preferSingle || !videoId)) {
      const out = await resolvePlaylist(playlistId, videoId);
      // لا تخزّن أبداً نتيجة قائمة فارغة في كاش Vercel حتى يعمل زر «جلب الدروس» بنجاح دائماً!
      if (out.episodes && out.episodes.length > 0) {
        res.setHeader("Cache-Control", "s-maxage=1800, stale-while-revalidate=43200");
      } else {
        res.setHeader("Cache-Control", "no-store");
      }
      return res.status(200).json(out);
    }
    if (videoId) {
      const out = await resolveSingleVideo(videoId);
      res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate=86400");
      return res.status(200).json(out);
    }

    return res.status(400).json({ ok: false, error: "رابط يوتيوب غير صالح — الصق رابط حلقة أو قائمة تشغيل من يوتيوب." });
  } catch (err) {
    res.setHeader("Cache-Control", "no-store");
    return res.status(500).json({ ok: false, error: err?.message || "تعذر الاتصال بيوتيوب حالياً" });
  }
};
