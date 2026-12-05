const fs = require("fs");

const PEXELS_API_KEY = process.env.PEXELS_KEY || "";
const CLOUD_NAME = "ng39glhi";
const UPLOAD_PRESET = "tilawat";
const CACHE_FILE = ".v63_uploaded_cache.json";

if (!PEXELS_API_KEY || PEXELS_API_KEY.length < 15) {
  console.error("❌ من فضلك مرّر مفتاح Pexels المجاني هكذا:\n   PEXELS_KEY=\"مفتاحك_هنا\" node upgrade_v63_50_videos.js");
  process.exit(1);
}

// الـ 10 فيديوهات الأصلية الموجودة بالفعل (مع تصنيفها)
const BASE_10_VIDEOS = [
  { id: 1,  cat: "waterfall", label: "شلال",         url: "https://res.cloudinary.com/ng39glhi/video/upload/w_720,q_auto:eco,ac_none,f_mp4/v1796373831/j1yxlwgs70cclte8mqmz.mp4" },
  { id: 2,  cat: "sea",       label: "بحر وغروب",    url: "https://res.cloudinary.com/ng39glhi/video/upload/w_720,q_auto:eco,ac_none,f_mp4/v1796373835/xykpkyjv2tkduxp5viby.mp4" },
  { id: 3,  cat: "rain",      label: "مطر حقيقي",    url: "https://res.cloudinary.com/ng39glhi/video/upload/w_720,q_auto:eco,ac_none,f_mp4/v1796373842/uuy6mmuwdhuyhe6ttcex.mp4" },
  { id: 4,  cat: "sky",       label: "سحاب وسماء",   url: "https://res.cloudinary.com/ng39glhi/video/upload/w_720,q_auto:eco,ac_none,f_mp4/v1796373848/yfjt2ns2vavnkgcbgexq.mp4" },
  { id: 5,  cat: "forest",    label: "غابة وأشجار",  url: "https://res.cloudinary.com/ng39glhi/video/upload/w_720,q_auto:eco,ac_none,f_mp4/v1796373852/ohcknmg9ety7fugvemv1.mp4" },
  { id: 6,  cat: "night",     label: "ليل ونجوم",    url: "https://res.cloudinary.com/ng39glhi/video/upload/w_720,q_auto:eco,ac_none,f_mp4/v1796373861/y0nhmdlp9wdiumtebzmc.mp4" },
  { id: 7,  cat: "mountain",  label: "جبال وضباب",   url: "https://res.cloudinary.com/ng39glhi/video/upload/w_720,q_auto:eco,ac_none,f_mp4/v1796373870/allr5u8dkxvfmcbaja25.mp4" },
  { id: 8,  cat: "desert",    label: "صحراء وغسق",   url: "https://res.cloudinary.com/ng39glhi/video/upload/w_720,q_auto:eco,ac_none,f_mp4/v1796373875/a5kwkcpxcukcb6olvcnc.mp4" },
  { id: 9,  cat: "forest",    label: "خريف وورق",    url: "https://res.cloudinary.com/ng39glhi/video/upload/w_720,q_auto:eco,ac_none,f_mp4/v1796373881/m9ydy4qrschjv5p66nfo.mp4" },
  { id: 10, cat: "nature",    label: "أجواء هادئة",  url: "https://res.cloudinary.com/ng39glhi/video/upload/w_720,q_auto:eco,ac_none,f_mp4/v1796373887/s2pqng8kz2gwsgvc3ax4.mp4" }
];

// 10 تصنيفات × 4 فيديوهات = 40 فيديو جديد متنوع الأشكال والألوان
const SEARCH_PLANS = [
  { cat: "sea",       query: "ocean waves sunset calm",       labels: ["أمواج هادئة", "بحر فيروزي", "شاطئ وغروب", "موج أزرق"] },
  { cat: "mountain",  query: "misty mountains snow peaks",    labels: ["قمم جبلية", "جبال وثلوج", "وادي وضباب", "جبال خضراء"] },
  { cat: "waterfall", query: "waterfall flowing river nature",labels: ["شلال غزير", "نهر جارٍ", "مياه صافية", "شلال غابة"] },
  { cat: "sky",       query: "dramatic clouds sunrise sky",   labels: ["شروق ذهبي", "غيوم متحركة", "سماء زرقاء", "شفق وردي"] },
  { cat: "night",     query: "night sky stars milky way",     labels: ["مجرة ونجوم", "قمر وليل", "سماء مرصعة", "ليل هادئ"] },
  { cat: "rain",      query: "rain drops window forest",      labels: ["قطرات مطر", "مطر على الشجر", "أجواء ممطرة", "سكون المطر"] },
  { cat: "forest",    query: "green forest sunlight autumn",  labels: ["شمس وغابة", "أشجار شاهقة", "طريق الخريف", "طبيعة خضراء"] },
  { cat: "desert",    query: "desert sand dunes sunset",      labels: ["كثبان ذهبية", "غروب الصحراء", "رمال هادئة", "أفق الصحراء"] },
  { cat: "mosque",    query: "mosque islamic architecture",   labels: ["مسجد مضاء", "مئذنة وسماء", "قبة إسلامية", "روحانية مسجد"] },
  { cat: "nature",    query: "flower field aurora lake calm", labels: ["بحيرة صافية", "حقل أزهار", "أضواء الشفق", "سكينة الطبيعة"] }
];

function pickBestPexelsMp4(videoObj) {
  const files = (videoObj.video_files || []).filter(
    (f) => f.file_type === "video/mp4" && f.link && (f.width || 0) >= 360
  );
  if (!files.length) return null;
  // نختار جودة متوسطة ممتازة (720p أو أقرب) لتسريع الرفع على Cloudinary
  files.sort((a, b) => Math.abs((a.width || 720) - 720) - Math.abs((b.width || 720) - 720));
  return files[0].link;
}

async function fetchPexelsVideos(query, perPage = 12) {
  const url = `https://api.pexels.com/videos/search?query=${encodeURIComponent(query)}&orientation=portrait&per_page=${perPage}`;
  const r = await fetch(url, { headers: { Authorization: PEXELS_API_KEY } });
  if (!r.ok) throw new Error(`Pexels HTTP ${r.status} for "${query}"`);
  const j = await r.json();
  let vids = (j.videos || []).filter((v) => v.duration >= 4 && v.duration <= 35);
  if (vids.length < 4) {
    const r2 = await fetch(`https://api.pexels.com/videos/search?query=${encodeURIComponent(query)}&per_page=${perPage}`, {
      headers: { Authorization: PEXELS_API_KEY }
    });
    if (r2.ok) {
      const j2 = await r2.json();
      vids = vids.concat((j2.videos || []).filter((v) => v.duration >= 4 && v.duration <= 40));
    }
  }
  return vids;
}

async function uploadRemoteVideoToCloudinary(remoteUrl) {
  const body = new URLSearchParams();
  body.append("file", remoteUrl);
  body.append("upload_preset", UPLOAD_PRESET);
  const r = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/video/upload`, {
    method: "POST",
    body
  });
  const j = await r.json();
  if (!r.ok || !j.secure_url) {
    throw new Error(j?.error?.message || `Cloudinary HTTP ${r.status}`);
  }
  return j.secure_url
    .replace("/video/upload/", "/video/upload/w_720,q_auto:eco,ac_none,f_mp4/")
    .replace(/\.(mov|webm|mkv|avi)$/i, ".mp4");
}

function patchFile(filePath, mutator) {
  const content = fs.readFileSync(filePath, "utf8");
  const updated = mutator(content);
  fs.writeFileSync(filePath, updated, "utf8");
  console.log("✅ تم تحديث:", filePath);
}

async function main() {
  let cache = {};
  if (fs.existsSync(CACHE_FILE)) {
    try { cache = JSON.parse(fs.readFileSync(CACHE_FILE, "utf8")); } catch {}
  }

  const allVideos = [...BASE_10_VIDEOS];
  const usedPexelsIds = new Set(Object.values(cache).map((x) => x.pexelsId));
  let nextId = 11;

  for (const plan of SEARCH_PLANS) {
    console.log(`\n🔎 جاري جلب تصنيف [${plan.cat}] (${plan.query})...`);
    let candidates = [];
    try {
      candidates = await fetchPexelsVideos(plan.query, 15);
    } catch (err) {
      console.error(`⚠️ تعذر جلب تصنيف ${plan.cat}:`, err.message);
      continue;
    }

    let pickedForCat = 0;
    for (let slot = 0; slot < 4; slot++) {
      const cacheKey = `${plan.cat}_${slot}`;
      const label = plan.labels[slot];

      if (cache[cacheKey]?.url) {
        console.log(`  ♻️ [${nextId}] ${label} (محفوظ مسبقاً على Cloudinary)`);
        allVideos.push({ id: nextId++, cat: plan.cat, label, url: cache[cacheKey].url });
        pickedForCat++;
        continue;
      }

      let uploadedUrl = "";
      for (const cand of candidates) {
        if (usedPexelsIds.has(cand.id)) continue;
        const mp4 = pickBestPexelsMp4(cand);
        if (!mp4) continue;
        try {
          process.stdout.write(`  ☁️ رفع [${nextId}/50] ${label}... `);
          uploadedUrl = await uploadRemoteVideoToCloudinary(mp4);
          usedPexelsIds.add(cand.id);
          cache[cacheKey] = { pexelsId: cand.id, cat: plan.cat, label, url: uploadedUrl };
          fs.writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 2), "utf8");
          console.log("تم ✓");
          break;
        } catch (e) {
          console.log(`تخطي (${e.message})`);
        }
      }

      if (uploadedUrl) {
        allVideos.push({ id: nextId++, cat: plan.cat, label, url: uploadedUrl });
        pickedForCat++;
      }
    }
    console.log(`  ✅ أُضيف ${pickedForCat}/4 من تصنيف ${plan.cat}`);
  }

  if (allVideos.length < 20) {
    throw new Error(`عدد الفيديوهات المرفوعة قليل (${allVideos.length}) — تأكد من صحة Pexels API Key واتصال الإنترنت.`);
  }

  console.log(`\n🎬 إجمالي الفيديوهات الجاهزة الآن: ${allVideos.length} فيديو على Cloudinary!`);

  // ============================================================================
  // 1. تحديث reels-pro-studio.html بالـ 50 فيديو + شريط الفلاتر الملون
  // ============================================================================
  patchFile("reels-pro-studio.html", (html) => {
    const arrStr = "const READY_VIDEOS = " + JSON.stringify(allVideos, null, 2) + ";";
    html = html.replace(/const READY_VIDEOS = \[[\s\S]*?\];/, arrStr);

    const catPillsHtml = [
      '<div id="readyVidCatsRow" style="display:flex; gap:5px; overflow-x:auto; padding-bottom:4px; scrollbar-width:none;">',
      '  <button type="button" class="btn gold" data-rvcat="all" style="padding:4px 9px; font-size:11px; white-space:nowrap;">الكل (' + allVideos.length + ')</button>',
      '  <button type="button" class="btn" data-rvcat="sea" style="padding:4px 9px; font-size:11px; white-space:nowrap;">بحر</button>',
      '  <button type="button" class="btn" data-rvcat="mountain" style="padding:4px 9px; font-size:11px; white-space:nowrap;">جبال</button>',
      '  <button type="button" class="btn" data-rvcat="waterfall" style="padding:4px 9px; font-size:11px; white-space:nowrap;">شلالات</button>',
      '  <button type="button" class="btn" data-rvcat="sky" style="padding:4px 9px; font-size:11px; white-space:nowrap;">سماء</button>',
      '  <button type="button" class="btn" data-rvcat="night" style="padding:4px 9px; font-size:11px; white-space:nowrap;">ليل</button>',
      '  <button type="button" class="btn" data-rvcat="rain" style="padding:4px 9px; font-size:11px; white-space:nowrap;">مطر</button>',
      '  <button type="button" class="btn" data-rvcat="forest" style="padding:4px 9px; font-size:11px; white-space:nowrap;">غابات</button>',
      '  <button type="button" class="btn" data-rvcat="desert" style="padding:4px 9px; font-size:11px; white-space:nowrap;">صحراء</button>',
      '  <button type="button" class="btn" data-rvcat="mosque" style="padding:4px 9px; font-size:11px; white-space:nowrap;">مساجد</button>',
      '  <button type="button" class="btn" data-rvcat="nature" style="padding:4px 9px; font-size:11px; white-space:nowrap;">طبيعة</button>',
      '</div>',
      '<div class="bg-grid" id="readyVideosGrid" style="max-height:175px; overflow-y:auto; padding:2px;"></div>'
    ].join("\n            ");

    html = html.replace(/(?:<div id="readyVidCatsRow"[\s\S]*?<\/div>\s*)?<div class="bg-grid" id="readyVideosGrid"[^>]*>[\s\S]*?<\/div>/, catPillsHtml);

    const dynamicBindReels = `let activeReadyVidCat = "all";
    let activeReadyVidId = null;
    function renderReadyVideosGrid(cat = activeReadyVidCat) {
      activeReadyVidCat = cat;
      const grid = document.getElementById("readyVideosGrid");
      if (!grid) return;
      const filtered = cat === "all" ? READY_VIDEOS : READY_VIDEOS.filter((v) => v.cat === cat);
      grid.innerHTML = filtered.map((v) =>
        '<button type="button" class="bg-chip ' + (activeReadyVidId === v.id ? "active" : "") + '" data-rvid="' + v.id + '" style="background:rgba(16,185,129,0.16); color:#a7f3d0;">🎬 ' + v.id + '. ' + v.label + '</button>'
      ).join("");

      grid.querySelectorAll("[data-rvid]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const vidObj = READY_VIDEOS.find((x) => x.id === Number(btn.dataset.rvid));
          if (!vidObj) return;
          activeReadyVidId = vidObj.id;
          showToast(\`⏳ جاري تشغيل \${vidObj.label}...\`);
          try {
            const el = await loadMp4Element(vidObj.url);
            customBgImg = null; customBgVideo = el; el.play().catch(() => {});
            if (!mediaPool.some((m) => m.url === vidObj.url)) mediaPool.push({ name: vidObj.label, type: "video", el, url: vidObj.url });
            grid.querySelectorAll("[data-rvid]").forEach((x) => x.classList.toggle("active", x === btn));
            document.getElementById("btnClearMultiMedia")?.classList.remove("hidden");
            setBgMode("video");
            showToast(\`🎬 تم تشغيل \${vidObj.label} على الشاشة ✓\`);
          } catch {
            showToast("⚠️ تعذر تحميل الفيديو — تأكد من الاتصال بالإنترنت أو اختر من المعرض.");
          }
        });
      });
    }
    document.querySelectorAll("#readyVidCatsRow [data-rvcat]").forEach((b) => {
      b.addEventListener("click", () => {
        document.querySelectorAll("#readyVidCatsRow [data-rvcat]").forEach((x) => x.classList.toggle("gold", x === b));
        renderReadyVideosGrid(b.dataset.rvcat);
      });
    });
    renderReadyVideosGrid("all");`;

    const reOldBind = /document\.querySelectorAll\("#readyVideosGrid \[data-rvid\]"\)\.forEach\(\(btn\) => \{[\s\S]*?showToast\(`⚠️[^`]+`\);\s*\}\s*\}\);\s*\}\);/;
    if (reOldBind.test(html)) {
      html = html.replace(reOldBind, dynamicBindReels);
    }
    return html;
  });

  // ============================================================================
  // 2. تحديث mushaf.html (الاستوديو السريع) بنفس الـ 50 فيديو + فلاتر التصنيف
  // ============================================================================
  patchFile("mushaf.html", (html) => {
    const mushVideos = allVideos.map((v) => ({
      id: "v" + v.id,
      cat: v.cat,
      label: `🎬 ${v.id}. ${v.label}`,
      url: v.url
    }));
    html = html.replace(/const REAL_LOCAL_VIDEOS = \[[\s\S]*?\];/, "const REAL_LOCAL_VIDEOS = " + JSON.stringify(mushVideos, null, 2) + ";");

    const mushCatsHtml = [
      '<div id="studioVidCatsRow" style="display:flex; gap:5px; overflow-x:auto; padding-bottom:5px; scrollbar-width:none;">',
      '  <button type="button" class="jump-tool-btn primary" data-svcat="all" style="padding:4px 9px; font-size:11px; white-space:nowrap;">الكل (' + mushVideos.length + ')</button>',
      '  <button type="button" class="jump-tool-btn" data-svcat="sea" style="padding:4px 9px; font-size:11px; white-space:nowrap;">بحر</button>',
      '  <button type="button" class="jump-tool-btn" data-svcat="mountain" style="padding:4px 9px; font-size:11px; white-space:nowrap;">جبال</button>',
      '  <button type="button" class="jump-tool-btn" data-svcat="waterfall" style="padding:4px 9px; font-size:11px; white-space:nowrap;">شلالات</button>',
      '  <button type="button" class="jump-tool-btn" data-svcat="sky" style="padding:4px 9px; font-size:11px; white-space:nowrap;">سماء</button>',
      '  <button type="button" class="jump-tool-btn" data-svcat="night" style="padding:4px 9px; font-size:11px; white-space:nowrap;">ليل</button>',
      '  <button type="button" class="jump-tool-btn" data-svcat="rain" style="padding:4px 9px; font-size:11px; white-space:nowrap;">مطر</button>',
      '  <button type="button" class="jump-tool-btn" data-svcat="forest" style="padding:4px 9px; font-size:11px; white-space:nowrap;">غابات</button>',
      '  <button type="button" class="jump-tool-btn" data-svcat="desert" style="padding:4px 9px; font-size:11px; white-space:nowrap;">صحراء</button>',
      '  <button type="button" class="jump-tool-btn" data-svcat="mosque" style="padding:4px 9px; font-size:11px; white-space:nowrap;">مساجد</button>',
      '  <button type="button" class="jump-tool-btn" data-svcat="nature" style="padding:4px 9px; font-size:11px; white-space:nowrap;">طبيعة</button>',
      '</div>',
      '<div class="studio-bg-grid" id="studioRealVideosRow" style="max-height:170px; overflow-y:auto;"></div>'
    ].join("\n          ");

    html = html.replace(/(?:<div id="studioVidCatsRow"[\s\S]*?<\/div>\s*)?<div class="studio-bg-grid" id="studioRealVideosRow"[^>]*>[\s\S]*?<\/div>/, mushCatsHtml);

    const dynamicBindMush = `let activeStudioVidCat = "all";
    let activeStudioVidUrl = "";
    function renderStudioRealVideosGrid(cat = activeStudioVidCat) {
      activeStudioVidCat = cat;
      const row = document.getElementById("studioRealVideosRow");
      if (!row) return;
      const list = cat === "all" ? REAL_LOCAL_VIDEOS : REAL_LOCAL_VIDEOS.filter((v) => v.cat === cat);
      row.innerHTML = list.map((item) =>
        '<button type="button" class="studio-bg-btn ' + (activeStudioVidUrl === item.url ? "active" : "") + '" data-realvid-id="' + item.id + '" style="background:rgba(16,185,129,0.16); color:#a7f3d0;">' + item.label + '</button>'
      ).join("");
      row.querySelectorAll("[data-realvid-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = REAL_LOCAL_VIDEOS.find((x) => x.id === btn.dataset.realvidId);
          if (!item) return;
          activeStudioVidUrl = item.url;
          row.querySelectorAll("[data-realvid-id]").forEach((b) => b.classList.toggle("active", b === btn));
          applyRealVideoSelection(item.url, item.label);
        });
      });
    }
    document.querySelectorAll("#studioVidCatsRow [data-svcat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#studioVidCatsRow [data-svcat]").forEach((b) => b.classList.toggle("primary", b === btn));
        renderStudioRealVideosGrid(btn.dataset.svcat);
      });
    });
    renderStudioRealVideosGrid("all");`;

    const reOldMushBind = /document\.querySelectorAll\("#studioRealVideosRow \[data-realvid\]"\)\.forEach\(\(btn\) => \{[\s\S]*?applyRealVideoSelection\(item\.url, item\.label\);\s*\}\);\s*\}\);/;
    if (reOldMushBind.test(html)) {
      html = html.replace(reOldMushBind, dynamicBindMush);
    }
    return html;
  });

  // ============================================================================
  // 3. رفع إصدار الكاش إلى v63 وحذف ملف الكاش المؤقت
  // ============================================================================
  patchFile("sw.js", (code) => code.replace(/tilawat-app-shell-v\d+/, "tilawat-app-shell-v63"));
  patchFile("ota/version.json", (code) => {
    const vj = JSON.parse(code);
    vj.version = "v63";
    vj.notes = `توسعة مكتبة فيديوهات الريلز إلى ${allVideos.length} فيديو متنوع مع تصنيفات سريعة (بحر، جبال، مساجد، سماء، مطر...)`;
    return JSON.stringify(vj, null, 2) + "\n";
  });

  try { fs.unlinkSync(CACHE_FILE); } catch {}
  console.log("\n🎉 تم رفع ودمج الـ 50 فيديو في الاستوديو والمصحف (v63) بنجاح 100%!");
}

main().catch((err) => {
  console.error("❌ حدث خطأ:", err.message);
  process.exit(1);
});