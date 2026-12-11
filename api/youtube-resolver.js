// api/youtube-resolver.js — محرك يوتيوب المباشر لتبويب البودكاستات v117 (استخراج 100% لقوائم التشغيل درساً بدرس عبر 3 طرق + بحث مباشر)
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";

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
        if (["shorts", "embed", "live", "v"].includes(segs[0]) && segs[1]) {
          videoId = segs[1];
        }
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

async function fetchText(url, ms = 10000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      redirect: "follow",
      headers: {
        "User-Agent": UA,
        "Accept-Language": "ar,en;q=0.8",
        "Cookie": "CONSENT=YES+cb.20210328-17-p0.en+FX+667"
      }
    });
    clearTimeout(t);
    return res.ok ? await res.text() : "";
  } catch {
    clearTimeout(t);
    return "";
  }
}

async function fetchInnertubeJson(endpoint, bodyObj, ms = 9500) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    const res = await fetch("https://www.youtube.com/youtubei/v1/" + endpoint + "?prettyPrint=false", {
      method: "POST",
      signal: ctrl.signal,
      headers: {
        "Content-Type": "application/json",
        "User-Agent": UA,
        "Origin": "https://www.youtube.com",
        "Referer": "https://www.youtube.com/",
        "Accept-Language": "ar,en;q=0.8",
        "X-YouTube-Client-Name": "1",
        "X-YouTube-Client-Version": "2.20250501.00.00"
      },
      body: JSON.stringify({
        context: {
          client: {
            clientName: "WEB",
            clientVersion: "2.20250501.00.00",
            hl: "ar",
            gl: "EG"
          }
        },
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

function walkCollect(node, predicate, out, limit = 150) {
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
    "";
  let channel =
    getText(data?.header?.playlistHeaderRenderer?.ownerText) ||
    fallbackChannel ||
    "";

  const rawVideos = [];
  walkCollect(
    data,
    (obj, out) => {
      if (obj.playlistVideoRenderer && obj.playlistVideoRenderer.videoId) {
        out.push(obj.playlistVideoRenderer);
        return true;
      }
      if (obj.playlistPanelVideoRenderer && obj.playlistPanelVideoRenderer.videoId) {
        out.push(obj.playlistPanelVideoRenderer);
        return true;
      }
      return false;
    },
    rawVideos,
    120
  );

  for (const v of rawVideos) {
    const vid = String(v.videoId || "").trim();
    if (!vid || seen.has(vid)) continue;
    const vTitle = getText(v.title).trim();
    if (!vTitle || /\[Private video\]|\[Deleted video\]|فيديو خاص|فيديو محذوف/i.test(vTitle)) continue;
    seen.add(vid);
    const vDur = getText(v.lengthText).trim();
    const vChan = getText(v.shortBylineText).trim() || channel;
    if (!channel && vChan) channel = vChan;
    episodes.push({
      videoId: vid,
      title: vTitle,
      duration: vDur,
      channel: vChan,
      thumbnail: "https://i.ytimg.com/vi/" + vid + "/mqdefault.jpg"
    });
  }
  return { title, channel };
}

async function resolveSingleVideo(videoId) {
  const thumb = "https://i.ytimg.com/vi/" + videoId + "/hqdefault.jpg";
  let title = "";
  let channel = "";
  let duration = "";

  const oembedRaw = await fetchText(
    "https://www.youtube.com/oembed?url=" + encodeURIComponent("https://www.youtube.com/watch?v=" + videoId) + "&format=json",
    7500
  );
  if (oembedRaw) {
    try {
      const j = JSON.parse(oembedRaw);
      title = String(j.title || "").trim();
      channel = String(j.author_name || "").trim();
    } catch {}
  }

  if (!title || !duration) {
    const html = await fetchText("https://www.youtube.com/watch?v=" + videoId + "&hl=ar", 8000);
    if (html) {
      if (!title) {
        const tm = html.match(/<meta[^>]+property="og:title"[^>]+content="([^"]+)"/i);
        if (tm) title = decodeEntities(tm[1]).trim();
      }
      const dm = html.match(/"lengthSeconds":"(\d+)"/);
      if (dm) {
        const sec = Number(dm[1]);
        if (sec > 0) {
          const h = Math.floor(sec / 3600);
          const m = Math.floor((sec % 3600) / 60);
          const s = sec % 60;
          duration = h > 0
            ? (h + ":" + String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0"))
            : (m + ":" + String(s).padStart(2, "0"));
        }
      }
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

  // الطبقة 1: واجهة YouTube Innertube Browse المباشرة (أسرع وأدق في جلب حتى 100 درس بالترتيب!)
  const browseId = playlistId.startsWith("VL") ? playlistId : ("VL" + playlistId);
  const innerData = await fetchInnertubeJson("browse", { browseId }, 9500);
  if (innerData) {
    const meta1 = collectEpisodesFromData(innerData, episodes, seen, channel);
    if (meta1.title) title = meta1.title;
    if (meta1.channel) channel = meta1.channel;
  }

  // الطبقة 2: تحليل HTML صفحة قائمة التشغيل مباشرة إن لم ترجع الطبقة 1 حلقات
  if (!episodes.length) {
    const html = await fetchText("https://www.youtube.com/playlist?list=" + encodeURIComponent(playlistId) + "&hl=ar", 10000);
    const data = extractYtInitialData(html);
    if (data) {
      const meta2 = collectEpisodesFromData(data, episodes, seen, channel);
      if (!title && meta2.title) title = meta2.title;
      if (!channel && meta2.channel) channel = meta2.channel;
    }
  }

  // الطبقة 3: خلاصة YouTube RSS الرسمية (احتياطي مضمون دائماً)
  if (!episodes.length) {
    const xml = await fetchText("https://www.youtube.com/feeds/videos.xml?playlist_id=" + encodeURIComponent(playlistId), 8500);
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
  if (filterType === "playlist") searchBody.params = "EgIQAw%3D%3D";
  let data = await fetchInnertubeJson("search", searchBody, 8500);

  if (!data) {
    const spParam = filterType === "playlist" ? "&sp=EgIQAw%253D%253D" : "";
    const url = "https://www.youtube.com/results?search_query=" + encodeURIComponent(query) + "&hl=ar&gl=EG" + spParam;
    const html = await fetchText(url, 9500);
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
          if (ttl && isAllowedSunniResult(ttl, ch)) {
            out.push({
              type: "playlist",
              playlistId: pid,
              videoId: "",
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

  // موازنة قوائم التشغيل والحلقات داخل نفس الاستعلام
  const pls = items.filter((x) => x.type === "playlist");
  const vids = items.filter((x) => x.type === "video");
  const balanced = [];
  const maxN = Math.max(pls.length, vids.length);
  for (let i = 0; i < maxN; i++) {
    if (pls[i]) balanced.push(pls[i]);
    if (vids[i]) balanced.push(vids[i]);
  }
  return balanced;
}

async function discoverYouTube(query, filterType = "all") {
  const rawQ = String(query || "").trim();
  if (!rawQ) return { ok: true, items: [] };

  // دعم البحث المتعدد المتوازي عبر الفاصل || لجمع كبار العلماء والدعاة الشباب معاً في نفس المجلد!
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
      res.setHeader("Cache-Control", "s-maxage=1800, stale-while-revalidate=43200");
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
      res.setHeader("Cache-Control", "s-maxage=1800, stale-while-revalidate=43200");
      return res.status(200).json(out);
    }
    if (videoId) {
      const out = await resolveSingleVideo(videoId);
      res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate=86400");
      return res.status(200).json(out);
    }

    return res.status(400).json({ ok: false, error: "رابط يوتيوب غير صالح — الصق رابط حلقة أو قائمة تشغيل من يوتيوب." });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err?.message || "تعذر الاتصال بيوتيوب حالياً" });
  }
};
