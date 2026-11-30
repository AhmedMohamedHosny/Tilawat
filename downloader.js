// downloader.js — Universal Media Downloader & Precision Media Trimmer
(() => {
  let mediaObjectUrl = null;
  let mediaType = "video";
  let mediaDuration = 0;
  let trimStart = 0;
  let trimEnd = 0;
  let currentExtractedStream = null;

  const PLATFORMS = [
    { match: /youtu\.?be/i, name: "يوتيوب", badge: "YouTube", color: "#ef4444", helper: "https://cobalt.tools" },
    { match: /tiktok\.com/i, name: "تيك توك", badge: "TikTok", color: "#00f2fe", helper: "https://snaptik.app" },
    { match: /instagram\.com/i, name: "إنستجرام", badge: "Instagram", color: "#ec4899", helper: "https://snapinsta.app" },
    { match: /facebook\.com|fb\.watch/i, name: "فيسبوك", badge: "Facebook", color: "#3b82f6", helper: "https://snapsave.app" },
    { match: /twitter\.com|x\.com/i, name: "تويتر / X", badge: "Twitter X", color: "#e0be74", helper: "https://twdown.net" }
  ];

  function detectPlatform(url) {
    return PLATFORMS.find((p) => p.match.test(url)) || { name: "Direct", badge: "رابط وسائط مباشر", color: "#10b981", helper: "" };
  }

  function formatSec(sec) {
    if (!isFinite(sec) || sec < 0) return "00:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  // --- 1) استخراج البث عبر محركات التحميل السريعة ---
  async function parseMediaUrl(targetUrl) {
    const plat = detectPlatform(targetUrl);
    const resultBox = document.getElementById("dlResultCard");
    const loader = document.getElementById("dlLoadingState");
    const errBox = document.getElementById("dlErrorBox");

    errBox?.classList.add("hidden");
    resultBox?.classList.add("hidden");
    loader?.classList.remove("hidden");
    currentExtractedStream = null;

    // إذا كان الرابط مباشراً لملف صوت أو فيديو (مثل Cloudinary أو MP3 أو MP4)
    if (/\.(mp4|mp3|wav|m4a|webm|ogg)(\?.*)?$/i.test(targetUrl)) {
      loader?.classList.add("hidden");
      resultBox?.classList.remove("hidden");
      renderDirectMediaOptions(targetUrl, plat);
      return;
    }

    try {
      // محاولة استخراج البث الحي عبر Cobalt API instances
      const apiEndpoints = [
        "https://api.cobalt.tools/api/json",
        "https://co.wuk.sh/api/json"
      ];
      let streamUrl = null;

      for (const endpoint of apiEndpoints) {
        try {
          const res = await fetch(endpoint, {
            method: "POST",
            headers: { "Accept": "application/json", "Content-Type": "application/json" },
            body: JSON.stringify({ url: targetUrl, isAudioOnly: false })
          });
          const json = await res.json();
          if (json.url) { streamUrl = json.url; break; }
        } catch {}
      }

      loader?.classList.add("hidden");

      if (streamUrl) {
        currentExtractedStream = streamUrl;
        resultBox?.classList.remove("hidden");
        renderDirectMediaOptions(streamUrl, plat);
      } else {
        // حماية تامة: لا نقوم بتوجيه المستخدم لرابط فيسبوك أو يوتيوب إطلاقاً
        showSmartHelper(targetUrl, plat);
      }
    } catch {
      loader?.classList.add("hidden");
      showSmartHelper(targetUrl, plat);
    }
  }

  function renderDirectMediaOptions(mediaStreamUrl, plat) {
    const wrap = document.getElementById("dlOptionsGrid");
    const badge = document.getElementById("dlPlatformBadge");
    if (badge) {
      badge.textContent = plat.badge;
      badge.style.color = plat.color;
      badge.style.borderColor = plat.color;
    }

    wrap.innerHTML = `
      <div class="dl-format-tile">
        <div class="dl-tile-icon">🎬</div>
        <div style="flex:1;">
          <strong>تحميل الفيديو بجودة عالية</strong>
          <small class="muted">جاهز للتنزيل الفوري على جهازك</small>
        </div>
        <button type="button" class="btn-primary" id="triggerDownloadVideoBtn">تنزيل الفيديو ⬇</button>
      </div>

      <div class="dl-format-tile">
        <div class="dl-tile-icon">🎧</div>
        <div style="flex:1;">
          <strong>سحب الصوت فقط</strong>
          <small class="muted">استخراج الصوت بجودة نقية</small>
        </div>
        <button type="button" class="btn-primary" id="triggerDownloadAudioBtn">تنزيل الصوت ⬇</button>
      </div>

      <div class="dl-format-tile" style="border-color:var(--gold); background:rgba(224,190,116,0.1);">
        <div class="dl-tile-icon">✂️</div>
        <div style="flex:1;">
          <strong>قص وتعديل المقطع في المتصفح</strong>
          <small class="muted">تحديد البداية والنهاية قبل الحفظ</small>
        </div>
        <button type="button" class="btn-primary" id="loadToTrimmerBtn" style="background:var(--gold); color:#081913;">فتح في المقص ✂</button>
      </div>`;

    document.getElementById("triggerDownloadVideoBtn")?.addEventListener("click", () => {
      forceBrowserDownload(mediaStreamUrl, `tilawat_${Date.now()}.mp4`);
    });
    document.getElementById("triggerDownloadAudioBtn")?.addEventListener("click", () => {
      forceBrowserDownload(mediaStreamUrl, `tilawat_audio_${Date.now()}.mp3`);
    });
    document.getElementById("loadToTrimmerBtn")?.addEventListener("click", () => {
      loadMediaForTrimming(mediaStreamUrl, "video");
    });
  }

  function showSmartHelper(targetUrl, plat) {
    const errBox = document.getElementById("dlErrorBox");
    const msg = document.getElementById("dlErrorMsg");
    const altWrap = document.getElementById("dlAlternativeWrap");
    if (!errBox) return;

    errBox.classList.remove("hidden");
    msg.innerHTML = `حماية ${plat.name} تمنع الاستخراج المباشر داخل المتصفح بدون وسيط.<br>اضغط الزر المباشر أدناه لتنزيل الفيديو، ثم ارفعه في المقص لقصه وتعديله فوراً:`;

    if (altWrap) {
      altWrap.classList.remove("hidden");
      document.getElementById("dlAltCobaltBtn").href = plat.helper || "https://cobalt.tools";
      document.getElementById("dlAltCobaltBtn").textContent = `تحميل من ${plat.name} عبر البوابة السريعة ↗`;
      document.getElementById("dlAltSaveFromBtn").href = "https://en.savefrom.net/";
    }
  }

  async function forceBrowserDownload(url, filename) {
    if (typeof showToast === "function") showToast("جاري بدء التنزيل...");
    try {
      const res = await fetch(url);
      const blob = await res.blob();
      const obj = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = obj;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { a.remove(); URL.revokeObjectURL(obj); }, 4000);
    } catch {
      // فتح رابط البث المباشر في نافذة تنزيل
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.target = "_blank";
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
  }

  // --- 2) مقص الوسائط المباشر (Trimmer) ---
  function loadMediaForTrimming(fileOrUrl, type = "video") {
    mediaType = type;
    const stage = document.getElementById("trimmerStage");
    const previewBox = document.getElementById("trimmerPreviewBox");
    if (!stage || !previewBox) return;

    previewBox.innerHTML = "";
    if (mediaObjectUrl && mediaObjectUrl.startsWith("blob:")) URL.revokeObjectURL(mediaObjectUrl);

    mediaObjectUrl = typeof fileOrUrl === "string" ? fileOrUrl : URL.createObjectURL(fileOrUrl);
    stage.classList.remove("hidden");
    stage.scrollIntoView({ behavior: "smooth" });

    const mediaEl = document.createElement(type === "video" ? "video" : "audio");
    mediaEl.id = "trimmerMediaEl";
    mediaEl.controls = true;
    mediaEl.playsInline = true;
    mediaEl.src = mediaObjectUrl;
    mediaEl.style.width = "100%";
    mediaEl.style.maxHeight = "360px";
    mediaEl.style.borderRadius = "14px";
    mediaEl.style.backgroundColor = "#000";
    previewBox.appendChild(mediaEl);

    mediaEl.onloadedmetadata = () => {
      mediaDuration = mediaEl.duration || 60;
      trimStart = 0;
      trimEnd = mediaDuration;

      const startSlider = document.getElementById("trimStartSlider");
      const endSlider = document.getElementById("trimEndSlider");
      if (startSlider && endSlider) {
        startSlider.max = mediaDuration;
        startSlider.value = 0;
        endSlider.max = mediaDuration;
        endSlider.value = mediaDuration;
      }
      updateTrimmerLabels();
    };

    mediaEl.ontimeupdate = () => {
      if (mediaEl.currentTime >= trimEnd) {
        mediaEl.currentTime = trimStart;
      }
    };
  }

  function updateTrimmerLabels() {
    document.getElementById("trimStartLabel").textContent = formatSec(trimStart);
    document.getElementById("trimEndLabel").textContent = formatSec(trimEnd);
    document.getElementById("trimDurationLabel").textContent = formatSec(Math.max(0, trimEnd - trimStart));
  }

  // --- 3) تصدير وقص المقطع بدون خوادم ---
  async function exportTrimmedMedia() {
    const mediaEl = document.getElementById("trimmerMediaEl");
    const exportBtn = document.getElementById("exportTrimmedBtn");
    const progBar = document.getElementById("trimmerProgBar");
    const progFill = document.getElementById("trimmerProgFill");

    if (!mediaEl || trimEnd <= trimStart) return alert("حدد نطاق قص صالح.");

    exportBtn.disabled = true;
    exportBtn.textContent = "جاري استخراج المقطع المقصوص...";
    progBar?.classList.remove("hidden");
    if (progFill) progFill.style.width = "20%";

    try {
      if (mediaType === "audio" || mediaEl.tagName === "AUDIO") {
        const actx = new (window.AudioContext || window.webkitAudioContext)();
        const res = await fetch(mediaEl.src);
        const arrayBuf = await res.arrayBuffer();
        const audioBuf = await actx.decodeAudioData(arrayBuf);

        const rate = audioBuf.sampleRate;
        const startOffset = Math.floor(trimStart * rate);
        const endOffset = Math.floor(trimEnd * rate);
        const frames = endOffset - startOffset;

        const offlineCtx = new OfflineAudioContext(audioBuf.numberOfChannels, frames, rate);
        const srcNode = offlineCtx.createBufferSource();
        srcNode.buffer = audioBuf;
        srcNode.connect(offlineCtx.destination);
        srcNode.start(0, trimStart, trimEnd - trimStart);

        if (progFill) progFill.style.width = "70%";
        const rendered = await offlineCtx.startRendering();
        const wav = audioBufferToWavBlob(rendered);
        if (progFill) progFill.style.width = "100%";
        downloadBlob(wav, `tilawat_trimmed_${Date.now()}.wav`);
      } else {
        const stream = mediaEl.captureStream ? mediaEl.captureStream(30) : mediaEl.mozCaptureStream(30);
        const recorder = new MediaRecorder(stream, { mimeType: "video/webm" });
        const chunks = [];
        recorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
        recorder.onstop = () => {
          const blob = new Blob(chunks, { type: "video/webm" });
          downloadBlob(blob, `tilawat_trimmed_${Date.now()}.webm`);
          exportBtn.disabled = false;
          exportBtn.textContent = "قص وتنزيل المقطع المحدد ✂";
          progBar?.classList.add("hidden");
        };

        recorder.start();
        mediaEl.currentTime = trimStart;
        await mediaEl.play();

        const timer = setInterval(() => {
          if (mediaEl.currentTime >= trimEnd || mediaEl.ended) {
            clearInterval(timer);
            mediaEl.pause();
            recorder.stop();
          }
        }, 150);
        return;
      }
    } catch {
      alert("تعذر القص التلقائي لهذا المصدر مباشرة، حمّل الملف إلى جهازك ثم اختره بالزر الرمادي لقصه بنجاح.");
    } finally {
      exportBtn.disabled = false;
      exportBtn.textContent = "قص وتنزيل المقطع المحدد ✂";
      progBar?.classList.add("hidden");
    }
  }

  function downloadBlob(blob, filename) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { a.remove(); URL.revokeObjectURL(a.href); }, 3000);
  }

  function audioBufferToWavBlob(buffer) {
    const numOfChan = buffer.numberOfChannels;
    const length = buffer.length * numOfChan * 2 + 44;
    const out = new DataView(new ArrayBuffer(length));
    const channels = [];
    let offset = 0, pos = 0;

    function setUint16(d) { out.setUint16(pos, d, true); pos += 2; }
    function setUint32(d) { out.setUint32(pos, d, true); pos += 4; }

    setUint32(0x46464952); setUint32(length - 8); setUint32(0x45564157); setUint32(0x20746d66);
    setUint32(16); setUint16(1); setUint16(numOfChan); setUint32(buffer.sampleRate);
    setUint32(buffer.sampleRate * 2 * numOfChan); setUint16(numOfChan * 2); setUint16(16);
    setUint32(0x61746164); setUint32(length - pos - 4);

    for (let i = 0; i < numOfChan; i++) channels.push(buffer.getChannelData(i));
    while (offset < buffer.length) {
      for (let i = 0; i < numOfChan; i++) {
        let sample = Math.max(-1, Math.min(1, channels[i][offset]));
        sample = (0.5 + sample < 0 ? sample * 32768 : sample * 32767) | 0;
        out.setInt16(pos, sample, true);
        pos += 2;
      }
      offset++;
    }
    return new Blob([out.buffer], { type: "audio/wav" });
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("dlFetchBtn")?.addEventListener("click", () => {
      const url = document.getElementById("dlUrlInput")?.value.trim();
      if (url) parseMediaUrl(url);
    });

    document.getElementById("dlLocalFileInput")?.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (file) {
        loadMediaForTrimming(file, file.type.startsWith("video") ? "video" : "audio");
      }
    });

    document.getElementById("trimStartSlider")?.addEventListener("input", (e) => {
      trimStart = Math.min(Number(e.target.value), trimEnd - 1);
      e.target.value = trimStart;
      const el = document.getElementById("trimmerMediaEl");
      if (el) el.currentTime = trimStart;
      updateTrimmerLabels();
    });

    document.getElementById("trimEndSlider")?.addEventListener("input", (e) => {
      trimEnd = Math.max(Number(e.target.value), trimStart + 1);
      e.target.value = trimEnd;
      updateTrimmerLabels();
    });

    document.getElementById("trimPreviewBtn")?.addEventListener("click", () => {
      const el = document.getElementById("trimmerMediaEl");
      if (el) { el.currentTime = trimStart; el.play(); }
    });

    document.getElementById("exportTrimmedBtn")?.addEventListener("click", exportTrimmedMedia);
  });
})();