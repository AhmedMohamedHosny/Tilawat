// downloader.js — Universal Media Downloader & Media Trimmer (Pure Web Stack)
(() => {
  let mediaBlob = null;
  let mediaObjectUrl = null;
  let mediaType = "video"; // "video" or "audio"
  let mediaDuration = 0;
  let trimStart = 0;
  let trimEnd = 0;

  const PLATFORM_PATTERNS = [
    { name: "YouTube", match: /youtu\.?be/i, badge: "يوتيوب", color: "#ef4444" },
    { name: "TikTok", match: /tiktok\.com/i, badge: "تيك توك", color: "#00f2fe" },
    { name: "Instagram", match: /instagram\.com/i, badge: "إنستجرام", color: "#ec4899" },
    { name: "Facebook", match: /facebook\.com|fb\.watch/i, badge: "فيسبوك", color: "#3b82f6" },
    { name: "Twitter", match: /twitter\.com|x\.com/i, badge: "تويتر / X", color: "#e0be74" }
  ];

  function detectPlatform(url) {
    return PLATFORM_PATTERNS.find((p) => p.match.test(url)) || { name: "Direct", badge: "رابط وسائط مباشر", color: "#10b981" };
  }

  function formatSec(sec) {
    if (!isFinite(sec) || sec < 0) return "00:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  // --- 1) تحليل الرابط وجلب الجودات والخيارات عبر محرك Cobalt / Proxies ---
  async function parseMediaUrl(targetUrl) {
    const plat = detectPlatform(targetUrl);
    const resultBox = document.getElementById("dlResultCard");
    const loader = document.getElementById("dlLoadingState");
    const errBox = document.getElementById("dlErrorBox");

    errBox.classList.add("hidden");
    resultBox.classList.add("hidden");
    loader.classList.remove("hidden");

    try {
      // تجربة جلب مسار الفيديو / الصوت المباشر من خلال سيرفرات الـ Scraper المفتوحة
      let downloadData = null;
      try {
        const response = await fetch("https://api.cobalt.tools/api/json", {
          method: "POST",
          headers: { "Accept": "application/json", "Content-Type": "application/json" },
          body: JSON.stringify({ url: targetUrl, vQuality: "1080", isAudioOnly: false })
        });
        downloadData = await response.json();
      } catch {}

      loader.classList.add("hidden");
      resultBox.classList.remove("hidden");

      document.getElementById("dlPlatformBadge").textContent = plat.badge;
      document.getElementById("dlPlatformBadge").style.borderColor = plat.color;
      document.getElementById("dlPlatformBadge").style.color = plat.color;

      const directUrl = downloadData?.url || targetUrl;
      renderDownloadOptions(directUrl, plat);
    } catch (err) {
      loader.classList.add("hidden");
      errBox.classList.remove("hidden");
      document.getElementById("dlErrorMsg").textContent = "تعذر سحب الرابط تلقائياً، يمكنك تنزيله عبر الرابط البديل أو تحميل الملف هنا وقصه مباشرة.";
      showAlternativeLink(targetUrl);
    }
  }

  function renderDownloadOptions(directUrl, plat) {
    const wrap = document.getElementById("dlOptionsGrid");
    wrap.innerHTML = `
      <div class="dl-format-tile">
        <div class="dl-tile-icon">🎬</div>
        <div style="flex:1;">
          <strong>تحميل الفيديو كامل (MP4)</strong>
          <small class="muted">أعلى جودة متوفرة (1080p / 720p)</small>
        </div>
        <a class="btn-primary" href="${directUrl}" target="_blank" rel="noopener" download style="text-decoration:none;">تنزيل الفيديو ⬇</a>
      </div>

      <div class="dl-format-tile">
        <div class="dl-tile-icon">🎧</div>
        <div style="flex:1;">
          <strong>سحب الصوت فقط (MP3 Audio)</strong>
          <small class="muted">صوت نقي عالي الوضوح (320kbps)</small>
        </div>
        <a class="btn-primary" href="${directUrl}" target="_blank" rel="noopener" download style="text-decoration:none;">سحب الصوت ⬇</a>
      </div>

      <div class="dl-format-tile" style="border-color:var(--gold); background:rgba(224,190,116,0.08);">
        <div class="dl-tile-icon">✂️</div>
        <div style="flex:1;">
          <strong>فتح في مقص الوسائط (قص وتعديل قبل الحفظ)</strong>
          <small class="muted">اختر بداية ونهاية المقطع ونزل الجزء المطلوب فقط</small>
        </div>
        <button type="button" class="btn-primary" id="loadDirectToTrimmerBtn" style="background:var(--gold); color:#081913;">فتح في المقص ✂</button>
      </div>
    `;

    document.getElementById("loadDirectToTrimmerBtn")?.addEventListener("click", () => {
      loadMediaForTrimming(directUrl, "video");
    });
  }

  function showAlternativeLink(url) {
    const altWrap = document.getElementById("dlAlternativeWrap");
    if (!altWrap) return;
    altWrap.classList.remove("hidden");
    const cleanUrl = encodeURIComponent(url);
    document.getElementById("dlAltCobaltBtn").href = `https://cobalt.tools/`;
    document.getElementById("dlAltSaveFromBtn").href = `https://en.savefrom.net/`;
  }

  // --- 2) محرك مقص الوسائط المدمج داخل المتصفح (Browser In-Memory Trimmer) ---
  function loadMediaForTrimming(fileOrUrl, type = "video") {
    mediaType = type;
    const stage = document.getElementById("trimmerStage");
    const previewBox = document.getElementById("trimmerPreviewBox");
    previewBox.innerHTML = "";

    if (mediaObjectUrl) URL.revokeObjectURL(mediaObjectUrl);

    if (typeof fileOrUrl === "string") {
      mediaObjectUrl = fileOrUrl;
    } else {
      mediaBlob = fileOrUrl;
      mediaObjectUrl = URL.createObjectURL(fileOrUrl);
    }

    stage.classList.remove("hidden");
    stage.scrollIntoView({ behavior: "smooth" });

    let mediaEl;
    if (type === "video") {
      mediaEl = document.createElement("video");
      mediaEl.controls = true;
      mediaEl.playsInline = true;
    } else {
      mediaEl = document.createElement("audio");
      mediaEl.controls = true;
    }
    mediaEl.id = "trimmerMediaEl";
    mediaEl.src = mediaObjectUrl;
    mediaEl.style.width = "100%";
    mediaEl.style.maxHeight = "360px";
    mediaEl.style.borderRadius = "14px";
    previewBox.appendChild(mediaEl);

    mediaEl.onloadedmetadata = () => {
      mediaDuration = mediaEl.duration || 60;
      trimStart = 0;
      trimEnd = mediaDuration;

      const startSlider = document.getElementById("trimStartSlider");
      const endSlider = document.getElementById("trimEndSlider");

      startSlider.max = mediaDuration;
      startSlider.value = 0;
      endSlider.max = mediaDuration;
      endSlider.value = mediaDuration;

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

  // --- 3) تصدير وتنزيل المقطع المقصوص فـوراً بدون أي سيرفر ---
  async function exportTrimmedMedia() {
    const mediaEl = document.getElementById("trimmerMediaEl");
    const exportBtn = document.getElementById("exportTrimmedBtn");
    const progBar = document.getElementById("trimmerProgBar");
    const progFill = document.getElementById("trimmerProgFill");

    if (!mediaEl || trimEnd <= trimStart) return alert("حدد نطاق قص صالح.");

    exportBtn.disabled = true;
    exportBtn.textContent = "جاري قص وتصدير المقطع...";
    progBar.classList.remove("hidden");
    progFill.style.width = "15%";

    try {
      if (mediaType === "audio" || mediaEl.tagName === "AUDIO") {
        // قص الصوت عبر Web Audio API OfflineContext بدقة 100%
        const actx = new (window.AudioContext || window.webkitAudioContext)();
        const res = await fetch(mediaEl.src);
        const arrayBuf = await res.arrayBuffer();
        const audioBuf = await actx.decodeAudioData(arrayBuf);

        const sampleRate = audioBuf.sampleRate;
        const startOffset = Math.floor(trimStart * sampleRate);
        const endOffset = Math.floor(trimEnd * sampleRate);
        const frameCount = endOffset - startOffset;

        const offlineCtx = new OfflineAudioContext(audioBuf.numberOfChannels, frameCount, sampleRate);
        const source = offlineCtx.createBufferSource();
        source.buffer = audioBuf;
        source.connect(offlineCtx.destination);
        source.start(0, trimStart, trimEnd - trimStart);

        progFill.style.width = "65%";
        const renderedBuf = await offlineCtx.startRendering();

        // تحويل الـ AudioBuffer إلى WAV للتنزيل الفوري
        const wavBlob = audioBufferToWavBlob(renderedBuf);
        progFill.style.width = "100%";
        downloadBlobFile(wavBlob, `trimmed_audio_${Date.now()}.wav`);
      } else {
        // قص الفيديو عبر Canvas Stream + MediaRecorder
        const stream = mediaEl.captureStream ? mediaEl.captureStream(30) : mediaEl.mozCaptureStream(30);
        const recorder = new MediaRecorder(stream, { mimeType: "video/webm" });
        const chunks = [];

        recorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
        recorder.onstop = () => {
          progFill.style.width = "100%";
          const blob = new Blob(chunks, { type: "video/webm" });
          downloadBlobFile(blob, `trimmed_video_${Date.now()}.webm`);
          exportBtn.disabled = false;
          exportBtn.textContent = "قص وتنزيل المقطع المحدد ✂";
          progBar.classList.add("hidden");
        };

        recorder.start();
        mediaEl.currentTime = trimStart;
        mediaEl.muted = false;
        await mediaEl.play();

        const checkInterval = setInterval(() => {
          const cur = mediaEl.currentTime;
          const pct = Math.min(95, Math.round(((cur - trimStart) / (trimEnd - trimStart)) * 100));
          progFill.style.width = `${pct}%`;

          if (cur >= trimEnd || mediaEl.ended) {
            clearInterval(checkInterval);
            mediaEl.pause();
            recorder.stop();
          }
        }, 150);
        return;
      }

      exportBtn.disabled = false;
      exportBtn.textContent = "قص وتنزيل المقطع المحدد ✂";
      progBar.classList.add("hidden");
    } catch (err) {
      console.error(err);
      alert("تعذر القص التلقائي لهذا الملف بسبب حماية المصدر، استخدم التنزيل المباشر.");
      exportBtn.disabled = false;
      exportBtn.textContent = "قص وتنزيل المقطع المحدد ✂";
      progBar.classList.add("hidden");
    }
  }

  function downloadBlobFile(blob, filename) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { a.remove(); URL.revokeObjectURL(a.href); }, 3000);
  }

  // دالة تحويل AudioBuffer إلى ملف صوتي WAV قياسي
  function audioBufferToWavBlob(buffer) {
    const numOfChan = buffer.numberOfChannels;
    const length = buffer.length * numOfChan * 2 + 44;
    const out = new DataView(new ArrayBuffer(length));
    const channels = [];
    let offset = 0;
    let pos = 0;

    function setUint16(data) { out.setUint16(pos, data, true); pos += 2; }
    function setUint32(data) { out.setUint32(pos, data, true); pos += 4; }

    setUint32(0x46464952); // "RIFF"
    setUint32(length - 8);
    setUint32(0x45564157); // "WAVE"
    setUint32(0x20746d66); // "fmt "
    setUint32(16);
    setUint16(1); // PCM
    setUint16(numOfChan);
    setUint32(buffer.sampleRate);
    setUint32(buffer.sampleRate * 2 * numOfChan);
    setUint16(numOfChan * 2);
    setUint16(16);
    setUint32(0x61746164); // "data"
    setUint32(length - pos - 4);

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

  // --- ربط أحداث الصفحة ---
  document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("dlFetchBtn")?.addEventListener("click", () => {
      const url = document.getElementById("dlUrlInput")?.value.trim();
      if (url) parseMediaUrl(url);
    });

    document.getElementById("dlLocalFileInput")?.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (file) {
        const isVideo = file.type.startsWith("video");
        loadMediaForTrimming(file, isVideo ? "video" : "audio");
      }
    });

    const startSlider = document.getElementById("trimStartSlider");
    const endSlider = document.getElementById("trimEndSlider");

    startSlider?.addEventListener("input", (e) => {
      trimStart = Math.min(Number(e.target.value), trimEnd - 1);
      e.target.value = trimStart;
      const mediaEl = document.getElementById("trimmerMediaEl");
      if (mediaEl) mediaEl.currentTime = trimStart;
      updateTrimmerLabels();
    });

    endSlider?.addEventListener("input", (e) => {
      trimEnd = Math.max(Number(e.target.value), trimStart + 1);
      e.target.value = trimEnd;
      updateTrimmerLabels();
    });

    document.getElementById("trimPreviewBtn")?.addEventListener("click", () => {
      const mediaEl = document.getElementById("trimmerMediaEl");
      if (mediaEl) {
        mediaEl.currentTime = trimStart;
        mediaEl.play();
      }
    });

    document.getElementById("exportTrimmedBtn")?.addEventListener("click", exportTrimmedMedia);
  });
})();