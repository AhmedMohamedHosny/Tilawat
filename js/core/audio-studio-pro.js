// js/core/audio-studio-pro.js — استوديو الهندسة الصوتية الاحترافي v195
// ميكسر المطر والأجواء متعدد الطبقات (6 أصوات أوفلاين + خلفية مخصصة + Auto-Ducking) + محسّن الصوت + بار خارج المسجد + صدى التكرار Echo + الصوت المزدوج + ضغط السكتات + العلامات + قوالبي + MP3/WAV
(function () {
  "use strict";

  const savedTheme = localStorage.getItem("site_theme") || "dark";
  document.documentElement.setAttribute("data-theme", savedTheme);

  const $ = (id) => document.getElementById(id);
  const AudioCtxClass = window.AudioContext || window.webkitAudioContext;
  const actx = new AudioCtxClass();

  let toastTimer = null;
  function showToast(msg) {
    const el = $("asToast");
    if (!el) return;
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add("hidden"), 3600);
  }

  function fmtTime(sec) {
    const s = Math.max(0, Number(sec) || 0);
    const m = Math.floor(s / 60);
    const r = (s % 60).toFixed(1).padStart(4, "0");
    return String(m).padStart(2, "0") + ":" + r;
  }

  function setProgress(show, pct = 0, msg = "") {
    $("exportProgWrap")?.classList.toggle("hidden", !show);
    if ($("exportProgFill")) $("exportProgFill").style.width = Math.max(0, Math.min(100, pct)) + "%";
    if ($("exportProgPct")) $("exportProgPct").textContent = Math.round(pct) + "%";
    if (msg && $("exportProgTxt")) $("exportProgTxt").textContent = msg;
  }

  // ================= الحالة الرئيسية =================
  let pcm = null;
  let originalPcmBackup = null;
  let capturedNoiseProfile = null;
  const undoStack = [];
  let sourceTitle = "تسجيل_استوديو";

  let loadedVideoFile = null;
  let loadedVideoUrl = "";

  // طبقات الأجواء المدمجة (6 أصوات أوفلاين قابلة للدمج معاً!) + خلفية مخصصة من الجهاز
  const AMB_KEYS = ["rain", "thunder", "courtyard", "breeze", "ocean", "fireplace"];
  const ambEnabled = { rain: false, thunder: false, courtyard: false, breeze: false, ocean: false, fireplace: false };
  let customAmbBuffer = null; // AudioBuffer لملف الخلفية المخصص من جهاز المستخدم
  let customAmbName = "";
  let ambientPreviewNodes = [];
  let isAmbientSoloPreview = false;

  // علامات الفصول/الآيات على الموجة
  let waveMarkers = [];

  let waveCursorSec = 0;
  let waveZoomWindowSec = 30;
  let selA = 0;
  let selB = 0;
  let abBypass = false;
  let loopEnabled = false;

  let playSource = null;
  let playAmbNodes = [];
  let playGraph = null;
  let playAnalyser = null;
  let playAnalyserL = null;
  let playAnalyserR = null;
  let playStartWall = 0;
  let playOriginSec = 0;
  let playStopSec = 0;
  let playRateUsed = 1;
  let playRaf = null;
  let isPlaying = false;

  let mediaRecorder = null;
  let recStream = null;
  let recChunks = [];
  let recAnalyser = null;
  let recSrcNode = null;
  let recRaf = null;
  let recStartWall = 0;
  let recPausedAccumMs = 0;
  let recPauseWall = 0;
  let isRecording = false;
  let isRecPaused = false;

  const irCache = new Map();
  const ambLoopCache = new Map();

  // ================= 1. محرك Radix-2 FFT + STFT الحقيقي =================
  function buildFftTables(N) {
    const cosT = new Float32Array(N / 2), sinT = new Float32Array(N / 2);
    for (let i = 0; i < N / 2; i++) { const ang = (-2 * Math.PI * i) / N; cosT[i] = Math.cos(ang); sinT[i] = Math.sin(ang); }
    const rev = new Uint32Array(N), bits = Math.round(Math.log2(N));
    for (let i = 0; i < N; i++) { let x = i, r = 0; for (let b = 0; b < bits; b++) { r = (r << 1) | (x & 1); x >>= 1; } rev[i] = r; }
    const hann = new Float32Array(N);
    for (let i = 0; i < N; i++) hann[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (N - 1)));
    return { N, cosT, sinT, rev, hann };
  }
  const FFT_2048 = buildFftTables(2048);

  function fftInPlace(re, im, tbl, inverse = false) {
    const N = tbl.N, rev = tbl.rev;
    for (let i = 0; i < N; i++) {
      const j = rev[i];
      if (j > i) { let tr = re[i]; re[i] = re[j]; re[j] = tr; let ti = im[i]; im[i] = im[j]; im[j] = ti; }
    }
    const cosT = tbl.cosT, sinT = tbl.sinT, sign = inverse ? -1 : 1;
    for (let len = 2; len <= N; len <<= 1) {
      const half = len >> 1, step = N / len;
      for (let i = 0; i < N; i += len) {
        for (let k = 0; k < half; k++) {
          const idx = k * step, wr = cosT[idx], wi = sign * sinT[idx], u = i + k, v = u + half;
          const vr = re[v] * wr - im[v] * wi, vi = re[v] * wi + im[v] * wr;
          re[v] = re[u] - vr; im[v] = im[u] - vi; re[u] += vr; im[u] += vi;
        }
      }
    }
    if (inverse) { const invN = 1 / N; for (let i = 0; i < N; i++) { re[i] *= invN; im[i] *= invN; } }
  }

  function estimateNoiseProfile(leftCh, sr, fromSec = -1, toSec = -1) {
    const tbl = FFT_2048, N = tbl.N, hop = N >> 2, bins = (N >> 1) + 1;
    const re = new Float32Array(N), im = new Float32Array(N), profile = new Float32Array(bins);
    if (fromSec >= 0 && toSec > fromSec + 0.12) {
      const s0 = Math.max(0, Math.floor(fromSec * sr)), s1 = Math.min(leftCh.length - N, Math.floor(toSec * sr));
      let frames = 0;
      for (let pos = s0; pos <= s1; pos += hop) {
        for (let i = 0; i < N; i++) { re[i] = leftCh[pos + i] * tbl.hann[i]; im[i] = 0; }
        fftInPlace(re, im, tbl, false);
        for (let k = 0; k < bins; k++) profile[k] += Math.hypot(re[k], im[k]);
        frames++;
      }
      if (frames > 0) { for (let k = 0; k < bins; k++) profile[k] /= frames; return profile; }
    }
    const frameStarts = [], energies = [];
    for (let pos = 0; pos + N <= leftCh.length; pos += hop * 2) {
      let e = 0; for (let i = 0; i < N; i += 8) e += leftCh[pos + i] * leftCh[pos + i];
      if (e > 1e-10) { frameStarts.push(pos); energies.push(e); }
    }
    if (!frameStarts.length) return profile;
    const indices = frameStarts.map((_, i) => i).sort((a, b) => energies[a] - energies[b]);
    const takeCount = Math.max(4, Math.min(45, Math.ceil(indices.length * 0.14)));
    for (let t = 0; t < takeCount; t++) {
      const pos = frameStarts[indices[t]];
      for (let i = 0; i < N; i++) { re[i] = leftCh[pos + i] * tbl.hann[i]; im[i] = 0; }
      fftInPlace(re, im, tbl, false);
      for (let k = 0; k < bins; k++) profile[k] += Math.hypot(re[k], im[k]);
    }
    for (let k = 0; k < bins; k++) profile[k] /= takeCount;
    return profile;
  }

  async function runRealStftVocalIsolation() {
    if (!pcm) return showToast("سجّل صوتاً أو ارفع ملف صوت/فيديو أولاً.");
    stopPlayback();
    const strength = Math.max(0.25, Math.min(1.0, Number($("stftVocalStrength")?.value || 80) / 100));
    const bassCutHz = Math.max(80, Math.min(260, Number($("stftBassCut")?.value || 135)));
    const sr = pcm.sampleRate, len = pcm.length, leftIn = pcm.channels[0], rightIn = pcm.channels[1] || pcm.channels[0];
    let diffE = 0, sumE = 1e-9;
    for (let i = 0; i < len; i += 32) { const d = leftIn[i] - rightIn[i], s = leftIn[i] + rightIn[i]; diffE += d * d; sumE += s * s; }
    const isRealStereo = (diffE / sumE) > 0.008;
    setProgress(true, 6, isRealStereo ? "🔇 تحليل طيفي ستيريو لعزل الصوت البشري..." : "🔇 تحليل طيفي مونو لإضعاف الموسيقى...");
    await new Promise((r) => setTimeout(r, 25));

    const tbl = FFT_2048, N = tbl.N, hop = N >> 2, bins = (N >> 1) + 1;
    const outArr = new Float32Array(len), normArr = new Float32Array(len);
    const reL = new Float32Array(N), imL = new Float32Array(N), reR = new Float32Array(N), imR = new Float32Array(N), reM = new Float32Array(N), imM = new Float32Array(N);
    const bgFloor = estimateNoiseProfile(leftIn, sr);
    const prevMask = new Float32Array(bins).fill(1), runningFloor = new Float32Array(bgFloor);
    const lowBin = Math.floor((bassCutHz / sr) * N), highBin = Math.floor((4800 / sr) * N), topVoiceBin = Math.floor((7200 / sr) * N);
    const totalSteps = Math.max(1, Math.ceil((len - N) / hop));
    let step = 0;

    for (let pos = 0; pos + N <= len; pos += hop) {
      if (isRealStereo) {
        for (let i = 0; i < N; i++) { const w = tbl.hann[i]; reL[i] = leftIn[pos + i] * w; imL[i] = 0; reR[i] = rightIn[pos + i] * w; imR[i] = 0; }
        fftInPlace(reL, imL, tbl, false); fftInPlace(reR, imR, tbl, false);
      } else {
        for (let i = 0; i < N; i++) { reL[i] = leftIn[pos + i] * tbl.hann[i]; imL[i] = 0; }
        fftInPlace(reL, imL, tbl, false);
      }
      for (let k = 0; k < bins; k++) {
        let mr, mi, stereoMask = 1.0;
        if (isRealStereo) {
          const lr = reL[k], li = imL[k], rr = reR[k], ri = imR[k];
          mr = 0.5 * (lr + rr); mi = 0.5 * (li + ri);
          const sr2 = 0.5 * (lr - rr), si2 = 0.5 * (li - ri);
          const midPow = mr * mr + mi * mi, sidePow = sr2 * sr2 + si2 * si2;
          stereoMask = Math.pow(Math.max(0, Math.min(1, midPow / (midPow + sidePow * (1.2 + strength * 4.5) + 1e-12))), 0.75 + strength * 1.85);
        } else { mr = reL[k]; mi = imL[k]; }
        const mag = Math.hypot(mr, mi);
        runningFloor[k] = mag < runningFloor[k] ? (runningFloor[k] * 0.85 + mag * 0.15) : (runningFloor[k] * 0.992 + mag * 0.008);
        const floorRef = Math.max(bgFloor[k] * 0.85, runningFloor[k]);
        const subGain = Math.max(0.06, 1 - (strength * 1.15 * floorRef) / (mag + 1e-9));
        let freqMask = 1.0;
        if (k < lowBin) freqMask = Math.max(0.03, Math.pow(k / Math.max(1, lowBin), 2.4) * (1 - strength * 0.7));
        else if (k > highBin) freqMask = Math.max(0.08, 1 - Math.min(1, (k - highBin) / Math.max(1, topVoiceBin - highBin)) * (0.55 + strength * 0.37));
        const smoothMask = prevMask[k] * 0.32 + Math.max(0.04, stereoMask * subGain * freqMask) * 0.68;
        prevMask[k] = smoothMask;
        reM[k] = mr * smoothMask; imM[k] = mi * smoothMask;
        if (k > 0 && k < N - k) { reM[N - k] = reM[k]; imM[N - k] = -imM[k]; }
      }
      fftInPlace(reM, imM, tbl, true);
      for (let i = 0; i < N; i++) { const w = tbl.hann[i]; outArr[pos + i] += reM[i] * w; normArr[pos + i] += w * w; }
      step++;
      if (step % 45 === 0) {
        setProgress(true, 8 + (step / totalSteps) * 86, "🔇 عزل الصوت البشري (" + Math.round((step / totalSteps) * 100) + "%)...");
        await new Promise((r) => setTimeout(r, 0));
      }
    }
    let peak = 0;
    for (let i = 0; i < len; i++) { outArr[i] = normArr[i] > 1e-6 ? (outArr[i] / normArr[i]) : leftIn[i]; const a = Math.abs(outArr[i]); if (a > peak) peak = a; }
    if (peak > 0.01) { const g = Math.min(3.0, 0.90 / peak); for (let i = 0; i < len; i++) outArr[i] = Math.max(-0.98, Math.min(0.98, outArr[i] * g)); }
    pushUndo();
    loadNewPcmIntoStudio({ sampleRate: sr, length: len, duration: len / sr, channels: [outArr, new Float32Array(outArr)] }, sourceTitle, false);
    setProgress(true, 100, "✅ تم عزل الصوت وإضعاف الموسيقى بنجاح ✓");
    showToast("✅ تم عزل الصوت — شغّل وقارن بـ «الأصلي (قبل)» ✓");
    setTimeout(() => setProgress(false), 1600);
  }

  async function runRealStftNoiseReduction(customStrength = null) {
    if (!pcm) return showToast("سجّل صوتاً أو ارفع ملفاً أولاً.");
    stopPlayback();
    const strength = customStrength !== null ? customStrength : Math.max(0.2, Math.min(1.0, Number($("stftNoiseStrength")?.value || 70) / 100));
    const sr = pcm.sampleRate, len = pcm.length, numCh = Math.min(2, pcm.channels.length);
    setProgress(true, 8, "🧹 تحليل بصمة الضوضاء وإزالتها طيفياً...");
    await new Promise((r) => setTimeout(r, 20));
    const tbl = FFT_2048, N = tbl.N, hop = N >> 2, bins = (N >> 1) + 1;
    const noiseSpec = capturedNoiseProfile || estimateNoiseProfile(pcm.channels[0], sr);
    const alpha = 0.8 + strength * 2.1, floorMin = Math.max(0.03, 0.24 - strength * 0.19);
    const outChannels = [], totalWork = numCh * Math.max(1, Math.ceil((len - N) / hop));
    let doneWork = 0;

    for (let c = 0; c < numCh; c++) {
      const inp = pcm.channels[c], out = new Float32Array(len), norm = new Float32Array(len);
      const re = new Float32Array(N), im = new Float32Array(N), prevG = new Float32Array(bins).fill(1);
      for (let pos = 0; pos + N <= len; pos += hop) {
        for (let i = 0; i < N; i++) { re[i] = inp[pos + i] * tbl.hann[i]; im[i] = 0; }
        fftInPlace(re, im, tbl, false);
        for (let k = 0; k < bins; k++) {
          const mag = Math.hypot(re[k], im[k]), nVal = noiseSpec[k] || 0;
          const cleanMag = Math.max(mag * floorMin, mag - alpha * nVal);
          const g = prevG[k] * 0.35 + (mag > 1e-9 ? (cleanMag / mag) : floorMin) * 0.65;
          prevG[k] = g; re[k] *= g; im[k] *= g;
          if (k > 0 && k < N - k) { re[N - k] = re[k]; im[N - k] = -im[k]; }
        }
        fftInPlace(re, im, tbl, true);
        for (let i = 0; i < N; i++) { const w = tbl.hann[i]; out[pos + i] += re[i] * w; norm[pos + i] += w * w; }
        doneWork++;
        if (doneWork % 55 === 0) {
          setProgress(true, 10 + (doneWork / totalWork) * 86, "🧹 إزالة الضوضاء (" + Math.round((doneWork / totalWork) * 100) + "%)...");
          await new Promise((r) => setTimeout(r, 0));
        }
      }
      for (let i = 0; i < len; i++) out[i] = norm[i] > 1e-6 ? Math.max(-0.99, Math.min(0.99, out[i] / norm[i])) : inp[i];
      outChannels.push(out);
    }
    pushUndo();
    loadNewPcmIntoStudio({ sampleRate: sr, length: len, duration: len / sr, channels: outChannels }, sourceTitle, false);
    setProgress(true, 100, "✅ تم تنظيف الضوضاء والهواء بنقاء تام ✓");
    showToast("🧹 تم تنظيف الضوضاء — شغّل وقارن بـ «الأصلي (قبل)» ✓");
    setTimeout(() => setProgress(false), 1500);
  }

  // ضغط واختصار السكتات الطويلة تلقائياً مع Crossfade 15ms (NEW v195!)
  async function runSmartSilenceCompactor() {
    if (!pcm) return showToast("حمّل ملفاً أو سجّل صوتك أولاً.");
    stopPlayback();
    const minPauseSec = Math.max(0.6, Math.min(3.5, Number($("silenceMinDurSlider")?.value || 1.4)));
    const keepPauseSec = 0.45;
    const sr = pcm.sampleRate, ch0 = pcm.channels[0], len = pcm.length;
    const winN = Math.max(128, Math.floor(sr * 0.025)); // 25ms windows
    const thresh = 0.014;
    const silenceRegions = [];
    let inSil = false, silStart = 0;

    for (let pos = 0; pos < len; pos += winN) {
      let peak = 0;
      const end = Math.min(len, pos + winN);
      for (let i = pos; i < end; i += 4) { const a = Math.abs(ch0[i]); if (a > peak) peak = a; }
      if (peak < thresh) {
        if (!inSil) { inSil = true; silStart = pos; }
      } else {
        if (inSil) {
          inSil = false;
          if ((pos - silStart) / sr >= minPauseSec) {
            silenceRegions.push([silStart, pos]);
          }
        }
      }
    }
    if (inSil && (len - silStart) / sr >= minPauseSec) silenceRegions.push([silStart, len]);

    if (!silenceRegions.length) {
      return showToast("لا توجد سكتات طويلة أطول من " + minPauseSec.toFixed(1) + "ث في هذا التسجيل ✓");
    }

    // بناء مقاطع الإبقاء (Keep Segments) مع إبقاء 0.45ث من كل سكتة طويلة
    const keepSegs = [];
    const halfKeep = Math.floor((keepPauseSec * sr) / 2);
    let cursor = 0;
    let totalRemovedSamples = 0;
    for (const [s0, s1] of silenceRegions) {
      const cutStart = s0 + halfKeep;
      const cutEnd = s1 - halfKeep;
      if (cutEnd > cutStart + Math.floor(sr * 0.1)) {
        keepSegs.push([cursor, cutStart]);
        totalRemovedSamples += (cutEnd - cutStart);
        cursor = cutEnd;
      }
    }
    if (cursor < len) keepSegs.push([cursor, len]);

    const newLen = keepSegs.reduce((acc, [a, b]) => acc + (b - a), 0);
    if (newLen < Math.floor(sr * 0.3) || totalRemovedSamples < Math.floor(sr * 0.2)) {
      return showToast("التسجيل منضبط ولا يحتاج اختصار سكتات ✓");
    }

    pushUndo();
    const xfade = Math.floor(sr * 0.015);
    const outChannels = pcm.channels.map((ch) => {
      const out = new Float32Array(newLen);
      let dst = 0;
      keepSegs.forEach(([a, b], segIdx) => {
        const segLen = b - a;
        out.set(ch.subarray(a, b), dst);
        if (segIdx > 0 && xfade > 4 && dst >= xfade && segLen > xfade) {
          for (let i = 0; i < xfade; i++) {
            const p = i / xfade;
            out[dst + i] = out[dst - xfade + i] * (1 - p) + out[dst + i] * p;
          }
        }
        dst += segLen;
      });
      return out;
    });

    waveCursorSec = 0;
    loadNewPcmIntoStudio({ sampleRate: sr, length: newLen, duration: newLen / sr, channels: outChannels }, sourceTitle, false);
    showToast("✂️ تم اختصار " + silenceRegions.length + " سكتة طويلة (وفّرت " + (totalRemovedSamples / sr).toFixed(1) + "ث) بسلاسة ✓");
  }

  // ================= 1B. محرك الاستوديو الحقيقي بضغطة واحدة (5 مراحل Adaptive DSP: DC/HPF + STFT Denoise & De-Reverb + Adaptive Auto-EQ + RMS Vocal Leveler + -14 LUFS Mastering — v196) =================
  let selectedOcStudioMode = "pure_studio"; // "pure_studio" | "haram_studio" | "broadcast_clear"

  // تحليل طاقة الـ 5 نطاقات الترددية للصوت البشري في الإطارات المنطوقة فقط لحساب Auto-EQ التلقائي
  function analyzeVocalSpectralBalance(ch, sr) {
    const tbl = FFT_2048, N = tbl.N, hop = N, bins = (N >> 1) + 1;
    const re = new Float32Array(N), im = new Float32Array(N);
    const binHz = sr / N;
    const bChest1 = Math.floor(100 / binHz), bChest2 = Math.floor(230 / binHz);
    const bMud1 = Math.floor(280 / binHz), bMud2 = Math.floor(520 / binHz);
    const bMid1 = Math.floor(560 / binHz), bMid2 = Math.floor(1800 / binHz);
    const bPres1 = Math.floor(2200 / binHz), bPres2 = Math.floor(5000 / binHz);
    const bAir1 = Math.floor(5800 / binHz), bAir2 = Math.min(bins - 1, Math.floor(11000 / binHz));

    let eChest = 0, eMud = 0, eMid = 0, ePres = 0, eAir = 0, frames = 0;
    const stride = Math.max(hop, Math.floor(ch.length / 90));
    for (let pos = 0; pos + N <= ch.length; pos += stride) {
      let rms = 0;
      for (let i = 0; i < N; i += 8) rms += ch[pos + i] * ch[pos + i];
      if (Math.sqrt(rms / (N / 8)) < 0.018) continue; // تجاهل السكتات

      for (let i = 0; i < N; i++) { re[i] = ch[pos + i] * tbl.hann[i]; im[i] = 0; }
      fftInPlace(re, im, tbl, false);
      const bandAvg = (a, b) => {
        let s = 0, c = 0;
        for (let k = Math.max(1, a); k <= Math.min(bins - 1, b); k++) { s += (re[k] * re[k] + im[k] * im[k]); c++; }
        return s / Math.max(1, c);
      };
      eChest += bandAvg(bChest1, bChest2);
      eMud += bandAvg(bMud1, bMud2);
      eMid += bandAvg(bMid1, bMid2);
      ePres += bandAvg(bPres1, bPres2);
      eAir += bandAvg(bAir1, bAir2);
      frames++;
    }
    if (frames < 2 || eMid < 1e-12) {
      return { chestDb: 2.5, mudDb: -2.8, presDb: 3.0, airDb: 2.2, deEssDb: -3.2, notes: ["توازن استوديو متكامل"] };
    }

    const dbRel = (val) => 10 * Math.log10((val + 1e-12) / (eMid + 1e-12));
    const rChest = dbRel(eChest); // المثالي حول +1 إلى +4 dB فوق الوسط
    const rMud = dbRel(eMud);     // المثالي حول -1 إلى +2 dB (لو زاد عن +4 يسبب كتمة غرفة!)
    const rPres = dbRel(ePres);   // المثالي حول -10 إلى -6 dB
    const rAir = dbRel(eAir);     // المثالي حول -18 إلى -13 dB

    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    const chestDb = clamp((2.5 - rChest) * 0.45 + 1.4, -1.5, 5.2);
    const mudDb = clamp((-1.2 - rMud) * 0.42 - 1.6, -6.0, -0.8);
    const presDb = clamp((-7.5 - rPres) * 0.35 + 2.2, 0.8, 5.2);
    const airDb = clamp((-14.5 - rAir) * 0.30 + 1.8, -1.5, 4.8);
    const deEssDb = rAir > -11 ? -5.5 : -3.2;

    const notes = [];
    if (chestDb >= 2.2) notes.push("تعميق النبرة");
    if (mudDb <= -3.0) notes.push("إزالة كتمة الغرفة");
    if (presDb >= 2.6) notes.push("توضيح مخارج الحروف");
    if (airDb >= 2.2) notes.push("بريق مايك استوديو");
    if (deEssDb <= -5.0) notes.push("تنعيم حرف السين");
    return { chestDb, mudDb, presDb, airDb, deEssDb, notes };
  }

  async function runRealStudioOneClickEnhance() {
    if (!pcm) return showToast("سجّل صوتك بالمايك أو ارفع ملف صوت/فيديو أولاً.");
    stopPlayback();
    stopAmbientSoloPreview();

    const strength = Math.max(0.25, Math.min(1.0, Number($("ocStudioStrength")?.value || 85) / 100));
    const mode = selectedOcStudioMode || "pure_studio";
    const isBroadcast = mode === "broadcast_clear";
    const isHaram = mode === "haram_studio";

    // نبدأ دائماً من النسخة الأصلية النظيفة لو المستخدم عدّل القوة وعايز يجرّب تاني بدون تراكم تشويه!
    const baseSource = originalPcmBackup || pcm;
    const sr = baseSource.sampleRate;
    const len = baseSource.length;
    const numCh = Math.min(2, baseSource.channels.length);

    const runBtn = $("btnRunRealStudioOneClick");
    if (runBtn) runBtn.disabled = true;

    try {
      setProgress(true, 6, "🎙️ المرحلة 1/5: إزالة الهمهمة المنخفضة (Sub-Rumble) وضبط إزاحة الإشارة...");
      await new Promise((r) => setTimeout(r, 20));

      // المرحلة 1: إزالة DC Offset + تمرير عالٍ نظيف (82Hz) عبر OfflineAudioContext
      const preCtx = new OfflineAudioContext(numCh, len, sr);
      const rawBuf = preCtx.createBuffer(numCh, len, sr);
      for (let c = 0; c < numCh; c++) {
        const srcCh = baseSource.channels[c];
        let mean = 0;
        for (let i = 0; i < len; i += 8) mean += srcCh[i];
        mean /= Math.max(1, Math.ceil(len / 8));
        const dst = rawBuf.getChannelData(c);
        for (let i = 0; i < len; i++) dst[i] = srcCh[i] - mean;
      }
      const preSrc = preCtx.createBufferSource();
      preSrc.buffer = rawBuf;
      const hpf1 = preCtx.createBiquadFilter(); hpf1.type = "highpass"; hpf1.frequency.value = isBroadcast ? 92 : 80; hpf1.Q.value = 0.71;
      const hpf2 = preCtx.createBiquadFilter(); hpf2.type = "highpass"; hpf2.frequency.value = isBroadcast ? 92 : 80; hpf2.Q.value = 0.71;
      preSrc.connect(hpf1); hpf1.connect(hpf2); hpf2.connect(preCtx.destination);
      preSrc.start(0);
      const cleanHpBuf = await preCtx.startRendering();

      // المرحلة 2: إزالة الضوضاء والوشّ + إزالة صدى الغرفة الفارغة (STFT Denoise + De-Reverb — FFT 2048)
      setProgress(true, 18, "🧹 المرحلة 2/5: إزالة الوشّ وصدى الغرفة الفارغة (STFT Denoise + De-Reverb)...");
      await new Promise((r) => setTimeout(r, 20));

      const tbl = FFT_2048, N = tbl.N, hop = N >> 2, bins = (N >> 1) + 1;
      const ch0Clean = cleanHpBuf.getChannelData(0);
      const noiseSpec = capturedNoiseProfile || estimateNoiseProfile(ch0Clean, sr);
      const noiseAlpha = (isBroadcast ? 2.2 : 1.75) * strength;
      const dereverbAmt = (isBroadcast ? 0.46 : 0.36) * strength;
      const floorMin = Math.max(0.035, 0.20 - strength * 0.14);

      const stftChannels = [];
      const totalWork = numCh * Math.max(1, Math.ceil((len - N) / hop));
      let doneWork = 0;

      for (let c = 0; c < numCh; c++) {
        const inp = cleanHpBuf.getChannelData(c);
        const out = new Float32Array(len);
        const norm = new Float32Array(len);
        const re = new Float32Array(N), im = new Float32Array(N);
        const prevG = new Float32Array(bins).fill(1);
        const revEst = new Float32Array(bins);
        // ذاكرة تأخير 4 إطارات (~45ms) لتقدير ذيل صدى الغرفة المتأخر بدون المساس بالصوت المباشر!
        const histRing = [new Float32Array(bins), new Float32Array(bins), new Float32Array(bins), new Float32Array(bins)];
        let ringPtr = 0;

        for (let pos = 0; pos + N <= len; pos += hop) {
          for (let i = 0; i < N; i++) { re[i] = inp[pos + i] * tbl.hann[i]; im[i] = 0; }
          fftInPlace(re, im, tbl, false);

          const delayedMag = histRing[ringPtr];
          const curMagArr = new Float32Array(bins);

          for (let k = 0; k < bins; k++) {
            const mag = Math.hypot(re[k], im[k]);
            curMagArr[k] = mag;
            // تحديث تقدير صدى الغرفة المتأخر
            revEst[k] = revEst[k] * 0.84 + delayedMag[k] * 0.16;
            const totalUnwanted = noiseAlpha * (noiseSpec[k] || 0) + dereverbAmt * revEst[k];
            const cleanMag = Math.max(mag * floorMin, mag - totalUnwanted);
            const rawG = mag > 1e-9 ? (cleanMag / mag) : floorMin;
            const g = prevG[k] * 0.36 + rawG * 0.64;
            prevG[k] = g;
            re[k] *= g; im[k] *= g;
            if (k > 0 && k < N - k) { re[N - k] = re[k]; im[N - k] = -im[k]; }
          }
          histRing[ringPtr] = curMagArr;
          ringPtr = (ringPtr + 1) & 3;

          fftInPlace(re, im, tbl, true);
          for (let i = 0; i < N; i++) { const w = tbl.hann[i]; out[pos + i] += re[i] * w; norm[pos + i] += w * w; }

          doneWork++;
          if (doneWork % 55 === 0) {
            setProgress(true, 18 + (doneWork / totalWork) * 44, "🧹 إزالة الضوضاء وصدى الغرفة (" + Math.round((doneWork / totalWork) * 100) + "%)...");
            await new Promise((r) => setTimeout(r, 0));
          }
        }
        for (let i = 0; i < len; i++) out[i] = norm[i] > 1e-6 ? (out[i] / norm[i]) : inp[i];
        stftChannels.push(out);
      }

      // المرحلة 3: تحليل طيفي ذكي Auto-EQ + دفء مايك استوديو + ضغط صوتي احترافي
      setProgress(true, 68, "🎛️ المرحلة 3/5: تصحيح التوازن الصوتي التلقائي (Adaptive Auto-EQ + Studio Tube)...");
      await new Promise((r) => setTimeout(r, 20));

      const specBal = analyzeVocalSpectralBalance(stftChannels[0], sr);
      const eqCtx = new OfflineAudioContext(2, len, sr);
      const stftBuf = eqCtx.createBuffer(2, len, sr);
      stftBuf.copyToChannel(stftChannels[0], 0);
      stftBuf.copyToChannel(stftChannels[1] || stftChannels[0], 1);

      const eqSrc = eqCtx.createBufferSource(); eqSrc.buffer = stftBuf;
      const nChest = eqCtx.createBiquadFilter(); nChest.type = "peaking"; nChest.frequency.value = 165; nChest.Q.value = 0.85; nChest.gain.value = specBal.chestDb * strength;
      const nMud = eqCtx.createBiquadFilter(); nMud.type = "peaking"; nMud.frequency.value = 370; nMud.Q.value = 1.25; nMud.gain.value = specBal.mudDb * strength;
      const nPres = eqCtx.createBiquadFilter(); nPres.type = "peaking"; nPres.frequency.value = isBroadcast ? 3400 : 3000; nPres.Q.value = 1.0; nPres.gain.value = (specBal.presDb + (isBroadcast ? 1.0 : 0)) * strength;
      const nDeEss = eqCtx.createBiquadFilter(); nDeEss.type = "peaking"; nDeEss.frequency.value = 6600; nDeEss.Q.value = 2.6; nDeEss.gain.value = specBal.deEssDb * strength;
      const nAir = eqCtx.createBiquadFilter(); nAir.type = "highshelf"; nAir.frequency.value = 9500; nAir.gain.value = specBal.airDb * strength;

      const tube = eqCtx.createWaveShaper();
      tube.curve = buildTubeSaturationCurve(0.42 * strength);
      tube.oversample = "2x";

      const comp = eqCtx.createDynamicsCompressor();
      comp.threshold.value = isBroadcast ? -24 : -20;
      comp.knee.value = 16;
      comp.ratio.value = isBroadcast ? 4.5 : 3.2;
      comp.attack.value = 0.008;
      comp.release.value = 0.16;

      eqSrc.connect(nChest); nChest.connect(nMud); nMud.connect(nPres); nPres.connect(nDeEss); nDeEss.connect(nAir);
      nAir.connect(tube); tube.connect(comp); comp.connect(eqCtx.destination);
      eqSrc.start(0);
      const eqedBuf = await eqCtx.startRendering();

      // المرحلة 4 & 5: موازن الجهارة الذكي (Vocal Auto-Leveler) + ماسترينج -14 LUFS + Soft Limiter + مزج حسب Strength
      setProgress(true, 86, "🚀 المرحلة 4 و 5: موازنة الجهارة الاحترافية (-14 LUFS Studio Mastering)...");
      await new Promise((r) => setTimeout(r, 20));

      const outL = new Float32Array(eqedBuf.getChannelData(0));
      const outR = new Float32Array(eqedBuf.getChannelData(1));

      // Vocal Auto-Leveler (يرفع المقاطع الهادئة بنعومة ويحكم الذروات العالية على نافذة 180ms)
      const lvlAtk = 1 - Math.exp(-1 / (sr * 0.04));
      const lvlRel = 1 - Math.exp(-1 / (sr * 0.32));
      let envRms = 0.08, curRide = 1.0;
      const targetRms = 0.18;
      for (let i = 0; i < len; i++) {
        const a = Math.max(Math.abs(outL[i]), Math.abs(outR[i]));
        envRms += (a - envRms) * (a > envRms ? lvlAtk : lvlRel);
        let desired = 1.0;
        if (envRms > 0.015) {
          desired = Math.max(0.55, Math.min(2.1, targetRms / (envRms + 0.01)));
          desired = 1 + (desired - 1) * (0.55 * strength);
        }
        curRide += (desired - curRide) * 0.0015;
        outL[i] *= curRide;
        outR[i] *= curRide;
      }

      // ضبط الجهارة النهائية على معيار -14 LUFS (RMS ≈ 0.20) مع Soft Brickwall Limiter عند -0.5 dBTP
      let sumSq = 0, voicedN = 0;
      for (let i = 0; i < len; i += 4) {
        const v = (outL[i] + outR[i]) * 0.5;
        if (Math.abs(v) > 0.012) { sumSq += v * v; voicedN++; }
      }
      const voicedRms = Math.sqrt(sumSq / Math.max(1, voicedN));
      const targetFinalRms = isBroadcast ? 0.22 : 0.195;
      const masterGain = voicedRms > 0.005 ? Math.max(0.5, Math.min(4.2, targetFinalRms / voicedRms)) : 1.0;

      const origL = baseSource.channels[0];
      const origR = baseSource.channels[1] || baseSource.channels[0];
      const wetMix = Math.min(1, 0.35 + strength * 0.65);

      const softLim = (x) => Math.abs(x) < 0.88 ? x : Math.sign(x) * (0.88 + Math.tanh((Math.abs(x) - 0.88) * 3.8) * 0.095);
      for (let i = 0; i < len; i++) {
        const mL = softLim(outL[i] * masterGain);
        const mR = softLim(outR[i] * masterGain);
        outL[i] = softLim(origL[i] * (1 - wetMix) + mL * wetMix);
        outR[i] = softLim(origR[i] * (1 - wetMix) + mR * wetMix);
      }

      pushUndo();
      loadNewPcmIntoStudio({ sampleRate: sr, length: len, duration: len / sr, channels: [outL, outR] }, sourceTitle, false);

      // تصفير السلايدرات الحية لمنع التضاعف؛ وإن اختار «استوديو + صدى الحرمين» نفعّل صدى الحرم تلقائياً بلطف
      if (isHaram) {
        applyFxToUI({ ...PRESETS.flat, room: "haram", reverbMix: 28, reverbDecay: 3.4, echoMix: 10, echoTime: 320, width: 122 });
      } else if (mode === "pure_studio") {
        applyFxToUI({ ...PRESETS.flat, room: "studio", reverbMix: 8, reverbDecay: 1.1, width: 108 });
      } else {
        applyFxToUI(PRESETS.flat);
      }
      abBypass = false;
      $("btnAbProcessed")?.classList.add("active");
      $("btnAbOriginal")?.classList.remove("active");

      // عرض تقرير ما تم إصلاحه تلقائياً
      const chips = [
        "✓ إزالة الضوضاء والهمهمة",
        "✓ تقليل صدى الغرفة (De-Reverb)",
        ...specBal.notes.slice(0, 2).map((n) => "✓ " + n),
        isHaram ? "✓ صدى الحرم المكي" : "✓ ماسترينج -14 LUFS"
      ];
      if ($("ocStudioReportChips")) {
        $("ocStudioReportChips").innerHTML = chips.map((c) => '<span class="as-oc-chip">' + c + '</span>').join("");
      }
      $("ocStudioReportBar")?.classList.remove("hidden");

      setProgress(true, 100, "✅ تم تحويل الصوت لجودة الاستوديو الحقيقي بنجاح ✓");
      showToast("🎙️ جاهز! صوتك الآن بجودة الاستوديو الحقيقي — اضغط ▶ اسمع النتيجة وقارن بالأصلي ✓");
      setTimeout(() => setProgress(false), 1600);
    } catch (err) {
      console.error(err);
      setProgress(false);
      showToast("حدث خطأ أثناء التنقية — حاول مجدداً.");
    } finally {
      if (runBtn) runBtn.disabled = false;
    }
  }

  // ================= 2. مولّدات الأجواء الطبيعية الستة (100% أوفلاين + واقعية فائقة) =================
  function createNatureLayerBuffer(context, key, durationSec = 10.0) {
    const cacheKey = context.sampleRate + "_" + key + "_" + Math.round(durationSec);
    if (context === actx && ambLoopCache.has(cacheKey)) return ambLoopCache.get(cacheKey);

    const sr = context.sampleRate;
    const len = Math.max(sr * 4, Math.ceil(durationSec * sr));
    const buf = context.createBuffer(2, len, sr);

    // لمولد الرعد نجهز 2-3 نوبات رعد بعيدة ناعمة موزعة طبيعياً
    const thunderPeaks = [];
    if (key === "thunder") {
      const nBursts = Math.max(1, Math.floor(durationSec / 6.5));
      for (let b = 0; b < nBursts; b++) {
        const startT = 1.4 + b * (durationSec / nBursts) + Math.random() * 1.6;
        thunderPeaks.push({ t0: startT, dur: 2.6 + Math.random() * 1.4 });
      }
    }

    for (let c = 0; c < 2; c++) {
      const out = buf.getChannelData(c);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, lp = 0, lp2 = 0;
      let crackleEnv = 0;

      for (let i = 0; i < len; i++) {
        const t = i / sr;
        const w = Math.random() * 2 - 1;

        if (key === "rain") {
          // مطر ناعم واقعي (Pink-filtered sheet rain + قطرات عشوائية خفيفة)
          b0 = 0.996 * b0 + w * 0.032;
          b1 = 0.985 * b1 + w * 0.036;
          b2 = 0.950 * b2 + w * 0.044;
          b3 = 0.860 * b3 + w * 0.025;
          const drop = Math.random() < 0.00075 ? (Math.random() * 0.35 - 0.175) : 0;
          const mod = 0.86 + 0.14 * Math.sin(t * 0.55 + c * 1.1);
          out[i] = ((b0 + b1 + b2 + b3) * 0.36 + drop) * mod;
        } else if (key === "thunder") {
          // رعد بعيد عميق ومهيب (Sub-bass filtered rumble bursts)
          lp = lp * 0.988 + w * 0.012;
          lp2 = lp2 * 0.975 + lp * 0.025;
          let env = 0.04;
          for (const tp of thunderPeaks) {
            const dt = t - tp.t0;
            if (dt > 0 && dt < tp.dur) {
              const p = dt / tp.dur;
              const rise = Math.min(1, p * 4.5);
              const decay = Math.pow(1 - p, 1.7);
              const flutter = 0.65 + 0.35 * Math.sin(dt * 7.5 + c * 0.9);
              env = Math.max(env, rise * decay * flutter);
            }
          }
          out[i] = lp2 * 13.5 * env;
        } else if (key === "courtyard") {
          // سكون ساحة المسجد ليلاً (دفء هواء خفيف جداً وهادئ)
          lp = lp * 0.993 + w * 0.007;
          const drift = 0.62 + 0.38 * Math.sin(t * 0.28 + c * 1.3);
          out[i] = lp * 2.1 * drift;
        } else if (key === "breeze") {
          // نسيم الفجر العليل (موجات هواء لطيفة متبدّلة)
          lp = lp * 0.985 + w * 0.015;
          lp2 = lp2 * 0.96 + lp * 0.04;
          const swell = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(t * 0.45 + c * 0.7), 1.4);
          out[i] = (lp * 1.4 + lp2 * 2.2) * swell;
        } else if (key === "ocean") {
          // أمواج البحر الهادئة
          lp = lp * 0.982 + w * 0.018;
          const waveCycle = Math.pow(0.5 + 0.5 * Math.sin(t * 0.68 + c * 0.35), 2.0);
          const foam = (w * 0.045) * waveCycle;
          out[i] = lp * 2.6 * (0.28 + 0.72 * waveCycle) + foam;
        } else {
          // دفء المدفأة الليلية (حرارة منخفضة + طقطقة خشب ناعمة جداً)
          lp = lp * 0.991 + w * 0.009;
          if (Math.random() < 0.00045) crackleEnv = 0.25 + Math.random() * 0.45;
          crackleEnv *= 0.965;
          const crack = crackleEnv > 0.01 ? (w * crackleEnv * 0.55) : 0;
          out[i] = lp * 2.3 + crack;
        }
      }

      // تنعيم بداية ونهاية الحلقة (Loop Crossfade) لمنع أي نقرة عند التكرار
      const fadeN = Math.min(Math.floor(sr * 0.35), Math.floor(len / 6));
      for (let i = 0; i < fadeN; i++) {
        const p = i / fadeN;
        out[i] *= p;
        out[len - 1 - i] *= p;
      }
    }

    if (context === actx) ambLoopCache.set(cacheKey, buf);
    return buf;
  }

  function getActiveAmbientLayers() {
    const list = [];
    AMB_KEYS.forEach((k) => {
      if (ambEnabled[k]) {
        list.push({ key: k, vol: Math.max(0.01, Number($("ambVol_" + k)?.value || 20) / 100) });
      }
    });
    return list;
  }

  function applyAutoDuckingCurve(gainParam, srcPcm, startSec, endSec, baseGain, duckAmt, startTimeCtx, rate = 1) {
    gainParam.setValueAtTime(baseGain, startTimeCtx);
    if (!srcPcm || duckAmt <= 0.01) return;
    const ch = srcPcm.channels[0], sr = srcPcm.sampleRate;
    const stepSec = 0.09; // تحديث سلس كل 90ms
    const dur = Math.max(0.1, endSec - startSec);
    let smoothGain = baseGain;

    for (let tRel = 0; tRel <= dur; tRel += stepSec) {
      const s0 = Math.max(0, Math.floor((startSec + tRel) * sr));
      const s1 = Math.min(srcPcm.length, s0 + Math.floor(stepSec * sr));
      let rms = 0, cnt = 0;
      for (let i = s0; i < s1; i += 8) { rms += ch[i] * ch[i]; cnt++; }
      rms = Math.sqrt(rms / Math.max(1, cnt));
      // عندما يتكلم القارئ (rms > 0.02) تنخفض الخلفية بنعومة؛ وعند السكتة ترتفع تدريجياً
      const voiceFactor = Math.max(0, Math.min(1, (rms - 0.016) / 0.065));
      const target = baseGain * (1 - voiceFactor * duckAmt);
      smoothGain = target < smoothGain ? (smoothGain * 0.35 + target * 0.65) : (smoothGain * 0.78 + target * 0.22);
      const tCtx = startTimeCtx + (tRel / Math.max(0.5, rate));
      try { gainParam.linearRampToValueAtTime(Math.max(0.0005, smoothGain), tCtx); } catch {}
    }
  }

  function stopAmbientSoloPreview() {
    isAmbientSoloPreview = false;
    ambientPreviewNodes.forEach((n) => { try { n.stop?.(); n.disconnect?.(); } catch {} });
    ambientPreviewNodes = [];
    const btn = $("btnPreviewAmbientOnly");
    if (btn) { btn.textContent = "🎧 اسمع الأجواء فقط"; btn.classList.remove("danger"); btn.classList.add("emerald"); }
  }

  async function toggleAmbientSoloPreview() {
    if (isAmbientSoloPreview) { stopAmbientSoloPreview(); return; }
    const layers = getActiveAmbientLayers();
    if (!layers.length && !customAmbBuffer) {
      return showToast("فعّل طبقة مطر أو أجواء واحدة على الأقل (أو اختر مشهداً جاهزاً) لسماعها.");
    }
    stopPlayback();
    if (actx.state === "suspended") await actx.resume();
    isAmbientSoloPreview = true;
    const btn = $("btnPreviewAmbientOnly");
    if (btn) { btn.textContent = "⏹ إيقاف معاينة الأجواء"; btn.classList.remove("emerald"); btn.classList.add("danger"); }

    layers.forEach((ly) => {
      const src = actx.createBufferSource();
      src.buffer = createNatureLayerBuffer(actx, ly.key, ly.key === "thunder" ? 14 : 9);
      src.loop = true;
      const g = actx.createGain();
      g.gain.value = ly.vol;
      src.connect(g); g.connect(actx.destination);
      src.start();
      ambientPreviewNodes.push(src, g);
      src._ambKey = ly.key; g._ambKey = ly.key;
    });
    if (customAmbBuffer) {
      const cSrc = actx.createBufferSource();
      cSrc.buffer = customAmbBuffer; cSrc.loop = true;
      const cG = actx.createGain();
      cG.gain.value = Number($("customAmbVolSlider")?.value || 22) / 100;
      cSrc.connect(cG); cG.connect(actx.destination);
      cSrc.start();
      ambientPreviewNodes.push(cSrc, cG);
      cG._ambKey = "__custom";
    }
  }

  function updateAmbientGainsLive() {
    const duckBypass = abBypass;
    playAmbNodes.forEach((n) => {
      if (n._ambGainNode && n._ambKey) {
        if (duckBypass) { n._ambGainNode.gain.value = 0.0001; return; }
        const v = n._ambKey === "__custom"
          ? (Number($("customAmbVolSlider")?.value || 22) / 100)
          : (ambEnabled[n._ambKey] ? (Number($("ambVol_" + n._ambKey)?.value || 20) / 100) : 0.0001);
        try { n._ambGainNode.gain.cancelScheduledValues(actx.currentTime); n._ambGainNode.gain.setValueAtTime(v, actx.currentTime); } catch {}
      }
    });
    ambientPreviewNodes.forEach((n) => {
      if (n.gain && n._ambKey) {
        n.gain.value = n._ambKey === "__custom"
          ? (Number($("customAmbVolSlider")?.value || 22) / 100)
          : (ambEnabled[n._ambKey] ? (Number($("ambVol_" + n._ambKey)?.value || 20) / 100) : 0.0001);
      }
    });
  }

  function syncAmbientTilesUI() {
    AMB_KEYS.forEach((k) => {
      const tile = document.querySelector('[data-amb-card="' + k + '"]');
      const btn = document.querySelector('[data-amb-toggle="' + k + '"]');
      const lbl = $("valAmb_" + k);
      if (tile) tile.classList.toggle("is-on", Boolean(ambEnabled[k]));
      if (btn) btn.textContent = ambEnabled[k] ? "مفعّل ✓" : "مغلق";
      if (lbl) lbl.textContent = ($("ambVol_" + k)?.value || 20) + "%";
    });
    if ($("valAutoDuck")) $("valAutoDuck").textContent = ($("fxAutoDuck")?.value || 45) + "%";
    if ($("valCustomAmbVol")) $("valCustomAmbVol").textContent = ($("customAmbVolSlider")?.value || 22) + "%";
  }

  // ================= 3. القوالب وحالة المؤثرات + حفظ قوالبي الخاصة =================
  const USER_PRESETS_KEY = "tilawat_audio_studio_user_presets_v1";

  const PRESETS = {
    flat: { enhancer: 0, warmth: 0, air: 0, maximizer: 0, doubler: 0, outsideMosque: 0, echoMix: 0, echoTime: 280, noiseGate: 0, highPass: 20, deEsser: 0, gain: 100, comp: 0, speed: 1, pitch: 0, room: "haram", reverbMix: 0, reverbDecay: 2.2, width: 100, eq: [0, 0, 0, 0, 0], amb: {} },
    studio_master: { enhancer: 74, warmth: 50, air: 44, maximizer: 60, doubler: 14, outsideMosque: 0, echoMix: 0, echoTime: 260, noiseGate: 22, highPass: 80, deEsser: 4.5, gain: 118, comp: 38, speed: 1, pitch: 0, room: "studio", reverbMix: 14, reverbDecay: 1.4, width: 112, eq: [1.5, 1, 0, 2, 1.5] },
    outside_mosque: { enhancer: 38, warmth: 54, air: 0, maximizer: 36, doubler: 12, outsideMosque: 78, echoMix: 16, echoTime: 360, noiseGate: 12, highPass: 75, deEsser: 4, gain: 128, comp: 35, speed: 1, pitch: 0, room: "haram", reverbMix: 18, reverbDecay: 3.8, width: 135, eq: [2, 2.5, -1, -1.5, -3], amb: { courtyard: 16 } },
    rainy_tahajjud: { enhancer: 58, warmth: 56, air: 20, maximizer: 44, doubler: 15, outsideMosque: 42, echoMix: 14, echoTime: 320, noiseGate: 16, highPass: 78, deEsser: 4, gain: 122, comp: 36, speed: 1, pitch: 0, room: "nabawi", reverbMix: 26, reverbDecay: 3.2, width: 128, eq: [2, 2, 0, 1.5, 0], amb: { rain: 22, thunder: 16, courtyard: 10 } },
    haram_makkah: { enhancer: 58, warmth: 42, air: 32, maximizer: 45, doubler: 16, outsideMosque: 18, echoMix: 15, echoTime: 340, noiseGate: 18, highPass: 75, deEsser: 3.5, gain: 118, comp: 40, speed: 1, pitch: 0, room: "haram", reverbMix: 34, reverbDecay: 3.8, width: 130, eq: [2, 1.5, 0, 2, 1.5] },
    nabawi_madinah: { enhancer: 54, warmth: 46, air: 28, maximizer: 40, doubler: 12, outsideMosque: 14, echoMix: 10, echoTime: 290, noiseGate: 18, highPass: 75, deEsser: 3, gain: 116, comp: 36, speed: 1, pitch: 0, room: "nabawi", reverbMix: 28, reverbDecay: 2.9, width: 125, eq: [2, 2, 0.5, 1.5, 1] },
    warm_studio: { enhancer: 64, warmth: 58, air: 35, maximizer: 42, doubler: 10, outsideMosque: 0, echoMix: 0, echoTime: 250, noiseGate: 22, highPass: 85, deEsser: 4, gain: 116, comp: 45, speed: 1, pitch: 0, room: "studio", reverbMix: 12, reverbDecay: 1.2, width: 110, eq: [2.5, 2, -0.5, 2.5, 1.5] },
    broadcast: { enhancer: 82, warmth: 44, air: 52, maximizer: 72, doubler: 0, outsideMosque: 0, echoMix: 0, echoTime: 240, noiseGate: 28, highPass: 95, deEsser: 5, gain: 124, comp: 55, speed: 1, pitch: 0, room: "studio", reverbMix: 5, reverbDecay: 0.7, width: 100, eq: [2, -1, 1.5, 4, 2] },
    clean_phone: { enhancer: 62, warmth: 38, air: 24, maximizer: 55, doubler: 0, outsideMosque: 0, echoMix: 0, echoTime: 250, noiseGate: 40, highPass: 120, deEsser: 5.5, gain: 128, comp: 55, speed: 1, pitch: 0, room: "studio", reverbMix: 8, reverbDecay: 1.0, width: 100, eq: [-1.5, 1.5, 1.5, 3.5, -1.5] }
  };

  function getFxState() {
    const ambSnap = {};
    AMB_KEYS.forEach((k) => { if (ambEnabled[k]) ambSnap[k] = Number($("ambVol_" + k)?.value || 20); });
    return {
      enhancer: Number($("fxEnhancer")?.value || 0),
      warmth: Number($("fxWarmth")?.value || 0),
      air: Number($("fxAir")?.value || 0),
      maximizer: Number($("fxMaximizer")?.value || 0),
      doubler: Number($("fxDoubler")?.value || 0),
      outsideMosque: Number($("fxOutsideMosque")?.value || 0),
      echoMix: Number($("fxEchoMix")?.value || 0),
      echoTime: Number($("fxEchoTime")?.value || 280),
      autoDuck: Number($("fxAutoDuck")?.value || 45),
      noiseGate: Number($("fxNoiseGate")?.value || 0),
      highPass: Number($("fxHighPass")?.value || 20),
      deEsser: Number($("fxDeEsser")?.value || 0),
      gain: Number($("fxGain")?.value || 100),
      comp: Number($("fxComp")?.value || 0),
      speed: Number($("fxSpeed")?.value || 1),
      pitch: Number($("fxPitch")?.value || 0),
      room: $("fxReverbRoom")?.value || "haram",
      reverbMix: Number($("fxReverbMix")?.value || 0),
      reverbDecay: Number($("fxReverbDecay")?.value || 2.2),
      width: Number($("fxWidth")?.value || 100),
      eq: [
        Number($("eq80")?.value || 0),
        Number($("eq250")?.value || 0),
        Number($("eq1000")?.value || 0),
        Number($("eq3500")?.value || 0),
        Number($("eq10000")?.value || 0)
      ],
      amb: ambSnap
    };
  }

  function applyFxToUI(p) {
    if (!p) return;
    const setV = (id, v) => { const el = $(id); if (el && v !== undefined) el.value = String(v); };
    setV("fxEnhancer", p.enhancer ?? 0);
    setV("fxWarmth", p.warmth ?? 0);
    setV("fxAir", p.air ?? 0);
    setV("fxMaximizer", p.maximizer ?? 0);
    setV("fxDoubler", p.doubler ?? 0);
    setV("fxOutsideMosque", p.outsideMosque ?? 0);
    setV("fxEchoMix", p.echoMix ?? 0);
    setV("fxEchoTime", p.echoTime ?? 280);
    if (p.autoDuck !== undefined) setV("fxAutoDuck", p.autoDuck);
    setV("fxNoiseGate", p.noiseGate ?? 0);
    setV("fxHighPass", p.highPass ?? 20);
    setV("fxDeEsser", p.deEsser ?? 0);
    setV("fxGain", p.gain ?? 100);
    setV("fxComp", p.comp ?? 0);
    setV("fxSpeed", p.speed ?? 1);
    setV("fxPitch", p.pitch ?? 0);
    setV("fxReverbRoom", p.room ?? "haram");
    setV("fxReverbMix", p.reverbMix ?? 0);
    setV("fxReverbDecay", p.reverbDecay ?? 2.2);
    setV("fxWidth", p.width ?? 100);
    ["eq80", "eq250", "eq1000", "eq3500", "eq10000"].forEach((id, i) => setV(id, (p.eq || [0, 0, 0, 0, 0])[i]));
    if (p.amb && typeof p.amb === "object") {
      AMB_KEYS.forEach((k) => {
        if (p.amb[k] > 0) { ambEnabled[k] = true; setV("ambVol_" + k, p.amb[k]); }
        else ambEnabled[k] = false;
      });
    }
    syncFxLabels();
    syncAmbientTilesUI();
    updateLiveGraphParams();
  }

  function syncFxLabels() {
    const fx = getFxState();
    $("valEnhancer").textContent = fx.enhancer + "%";
    $("valWarmth").textContent = fx.warmth + "%";
    $("valAir").textContent = fx.air + "%";
    $("valMaximizer").textContent = fx.maximizer + "%";
    $("valDoubler").textContent = fx.doubler + "%";
    $("valOutsideMosque").textContent = fx.outsideMosque + "%";
    const stageLbl = fx.outsideMosque === 0 ? "مباشر أمام المايك"
      : (fx.outsideMosque <= 35 ? "داخل صحن المسجد"
      : (fx.outsideMosque <= 70 ? "ساحة المسجد الخارجية" : "من خارج المسجد (أجواء ليلية)"));
    if ($("outsideMosqueStageLbl")) $("outsideMosqueStageLbl").textContent = stageLbl;
    $("valEchoMix").textContent = fx.echoMix + "%";
    $("valEchoTime").textContent = fx.echoTime + "ms";
    $("valStftVocalStr").textContent = ($("stftVocalStrength")?.value || 80) + "%";
    $("valStftBassCut").textContent = ($("stftBassCut")?.value || 135) + " Hz";
    $("valStftNoiseStr").textContent = ($("stftNoiseStrength")?.value || 70) + "%";
    if ($("valSilenceMinDur")) $("valSilenceMinDur").textContent = Number($("silenceMinDurSlider")?.value || 1.4).toFixed(1) + "ث";
    $("valNoiseGate").textContent = fx.noiseGate + "%";
    $("valHighPass").textContent = fx.highPass + " Hz";
    $("valDeEsser").textContent = "-" + fx.deEsser + " dB";
    $("valGain").textContent = fx.gain + "%";
    $("valComp").textContent = fx.comp + "%";
    $("valSpeed").textContent = fx.speed.toFixed(2) + "x";
    $("valPitch").textContent = (fx.pitch > 0 ? "+" : "") + fx.pitch;
    $("valReverbMix").textContent = fx.reverbMix + "%";
    $("valReverbDecay").textContent = fx.reverbDecay.toFixed(1) + "s";
    if ($("valReverbDecaySub")) $("valReverbDecaySub").textContent = fx.reverbDecay.toFixed(1) + "s";
    $("valWidth").textContent = fx.width + "%";
    ["valEq80", "valEq250", "valEq1000", "valEq3500", "valEq10000"].forEach((id, i) => {
      const v = fx.eq[i]; $(id).textContent = (v > 0 ? "+" : "") + v;
    });
    updateEstimatedExportSizes();
  }

  function updateEstimatedExportSizes() {
    if (!pcm) {
      if ($("estMp3Size")) $("estMp3Size").textContent = "~0 MB";
      if ($("estWavSize")) $("estWavSize").textContent = "~0 MB";
      return;
    }
    const fx = getFxState();
    const effDur = pcm.duration / Math.max(0.5, fx.speed || 1);
    const kbps = Number($("mp3BitrateSelect")?.value || 192);
    if ($("estMp3Size")) $("estMp3Size").textContent = "~" + (((effDur * kbps * 1000) / 8) / 1048576).toFixed(1) + " MB";
    if ($("estWavSize")) $("estWavSize").textContent = "~" + ((effDur * pcm.sampleRate * 4) / 1048576).toFixed(1) + " MB";
  }

  // قوالب المستخدم المحفوظة في localStorage
  function loadUserPresets() {
    try { return JSON.parse(localStorage.getItem(USER_PRESETS_KEY) || "[]"); } catch { return []; }
  }
  function saveUserPresets(arr) {
    try { localStorage.setItem(USER_PRESETS_KEY, JSON.stringify(arr.slice(0, 12))); } catch {}
  }
  function renderUserPresets() {
    const row = $("userPresetsRow");
    if (!row) return;
    const arr = loadUserPresets();
    row.classList.toggle("hidden", arr.length === 0);
    if (!arr.length) return;
    row.innerHTML = '<span style="font-size:0.74rem;color:var(--muted);font-weight:700;">قوالبي:</span>' +
      arr.map((p, i) =>
        '<span class="as-user-preset-pill">' +
          '<button type="button" data-up-apply="' + i + '">⭐ ' + p.name + '</button>' +
          '<button type="button" data-up-del="' + i + '" style="color:#fca5a5;">×</button>' +
        '</span>'
      ).join("");
    row.querySelectorAll("[data-up-apply]").forEach((b) => {
      b.onclick = () => {
        const p = loadUserPresets()[Number(b.dataset.upApply)];
        if (!p) return;
        applyFxToUI(p.fx);
        if (isPlaying && pcm && !abBypass) startPlayback(waveCursorSec, pcm.duration);
        showToast("⭐ تم تطبيق قالبك «" + p.name + "» ✓");
      };
    });
    row.querySelectorAll("[data-up-del]").forEach((b) => {
      b.onclick = () => {
        const list = loadUserPresets();
        list.splice(Number(b.dataset.upDel), 1);
        saveUserPresets(list);
        renderUserPresets();
      };
    });
  }

  // ================= 4. بناء سلسلة DSP (شامل المحسّن + خارج المسجد + صدى التكرار Echo + الصوت المزدوج Doubler + EQ + Limiter) =================
  function buildImpulseResponse(context, roomType, decaySec) {
    const key = context.sampleRate + "_" + roomType + "_" + decaySec.toFixed(1);
    if (irCache.has(key)) return irCache.get(key);
    const sr = context.sampleRate, dur = Math.max(0.4, Math.min(5.5, decaySec)), len = Math.floor(sr * dur);
    const buf = context.createBuffer(2, len, sr);
    const isOutside = roomType === "outside_courtyard";
    const preMs = isOutside ? 62 : (roomType === "haram" ? 44 : (roomType === "nabawi" ? 30 : (roomType === "mosque" ? 18 : 8)));
    const preN = Math.floor((preMs / 1000) * sr);
    const damp = isOutside ? 0.14 : (roomType === "studio" ? 0.55 : (roomType === "haram" ? 0.25 : 0.35));

    for (let c = 0; c < 2; c++) {
      const ch = buf.getChannelData(c);
      let lp = 0;
      for (let i = preN; i < len; i++) {
        const t = (i - preN) / Math.max(1, len - preN);
        const env = Math.pow(1 - t, isOutside ? 1.85 : (roomType === "haram" ? 2.1 : 2.8));
        lp = lp * (1 - damp) + (Math.random() * 2 - 1) * damp;
        ch[i] = lp * env * (isOutside ? 0.88 : 0.72);
      }
      const taps = isOutside ? [0.048, 0.095, 0.165, 0.245, 0.34] : (roomType === "haram" ? [0.028, 0.054, 0.089, 0.135] : [0.015, 0.032, 0.058]);
      taps.forEach((sec, ti) => { const idx = Math.floor(sec * sr) + c * 47; if (idx < len) ch[idx] += (0.30 / (ti + 1)); });
    }
    irCache.set(key, buf);
    return buf;
  }

  function buildTubeSaturationCurve(amount) {
    const n = 2048, curve = new Float32Array(n), k = Math.max(0.01, amount * 2.6);
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / n - 1;
      curve[i] = Math.tanh((x + 0.04 * amount * x * x) * (1 + k)) / Math.tanh(1 + k);
    }
    return curve;
  }

  function buildProcessedInputBuffer(context, srcPcm, startSec, endSec, fx, bypass) {
    const sr = srcPcm.sampleRate;
    const s0 = Math.max(0, Math.floor(startSec * sr)), s1 = Math.min(srcPcm.length, Math.max(s0 + Math.floor(sr * 0.1), Math.floor(endSec * sr)));
    const len = s1 - s0, out = context.createBuffer(2, len, sr);
    const leftIn = srcPcm.channels[0].subarray(s0, s1), rightIn = (srcPcm.channels[1] || srcPcm.channels[0]).subarray(s0, s1);
    const outL = out.getChannelData(0), outR = out.getChannelData(1);
    if (bypass) { outL.set(leftIn); outR.set(rightIn); return out; }

    const widthMul = Math.max(0, Math.min(1.6, (fx.width || 100) / 100));
    const gateAmt = Math.max(0, Math.min(1, (fx.noiseGate || 0) / 100));
    const gateThresh = gateAmt > 0 ? (0.004 + gateAmt * 0.042) : 0;
    for (let i = 0; i < len; i++) {
      const mid = (leftIn[i] + rightIn[i]) * 0.5, side = (leftIn[i] - rightIn[i]) * 0.5;
      outL[i] = mid + side * widthMul; outR[i] = mid - side * widthMul;
    }
    if (gateThresh > 0) {
      const atk = 1 - Math.exp(-1 / (sr * 0.008)), rel = 1 - Math.exp(-1 / (sr * 0.085));
      let env = 0, gEnv = 1;
      for (let i = 0; i < len; i++) {
        const amp = Math.max(Math.abs(outL[i]), Math.abs(outR[i]));
        env = amp > env ? (env + (amp - env) * 0.25) : (env + (amp - env) * 0.003);
        const tgt = env >= gateThresh ? 1.0 : Math.max(0.03, (env / gateThresh) * 0.4);
        gEnv += (tgt - gEnv) * (tgt > gEnv ? atk : rel);
        outL[i] *= gEnv; outR[i] *= gEnv;
      }
    }
    return out;
  }

  function buildDspChain(context, destination, fx, bypass) {
    const input = context.createGain();
    if (bypass) { input.connect(destination); return { input, update: () => {} }; }

    const hp = context.createBiquadFilter(); hp.type = "highpass";
    const chestNode = context.createBiquadFilter(); chestNode.type = "peaking"; chestNode.frequency.value = 165; chestNode.Q.value = 0.85;
    const mudCutNode = context.createBiquadFilter(); mudCutNode.type = "peaking"; mudCutNode.frequency.value = 360; mudCutNode.Q.value = 1.25;
    const presenceNode = context.createBiquadFilter(); presenceNode.type = "peaking"; presenceNode.frequency.value = 3200; presenceNode.Q.value = 1.05;
    const airNode = context.createBiquadFilter(); airNode.type = "highshelf"; airNode.frequency.value = 9500;
    const tubeShaper = context.createWaveShaper(); tubeShaper.oversample = "2x";

    const eqFreqs = [80, 250, 1000, 3500, 10000];
    const eqTypes = ["lowshelf", "peaking", "peaking", "peaking", "highshelf"];
    const eqNodes = eqFreqs.map((f, i) => { const n = context.createBiquadFilter(); n.type = eqTypes[i]; n.frequency.value = f; n.Q.value = 1.1; return n; });
    const deEsser = context.createBiquadFilter(); deEsser.type = "peaking"; deEsser.frequency.value = 6500; deEsser.Q.value = 2.6;

    const comp = context.createDynamicsCompressor();
    const makeupGain = context.createGain();

    // Vocal Doubler (فخامة الصوت المزدوج المجسّم: 18ms L / 29ms R + warm filter)
    const dblDelayL = context.createDelay(0.1); dblDelayL.delayTime.value = 0.017;
    const dblDelayR = context.createDelay(0.1); dblDelayR.delayTime.value = 0.029;
    const dblMerger = context.createChannelMerger(2);
    const dblLp = context.createBiquadFilter(); dblLp.type = "lowpass"; dblLp.frequency.value = 4800;
    const dblGain = context.createGain();

    // بار العزل وبُعد المسجد (خارج المسجد)
    const outsideLp = context.createBiquadFilter(); outsideLp.type = "lowpass"; outsideLp.Q.value = 0.65;
    const outsideBody = context.createBiquadFilter(); outsideBody.type = "peaking"; outsideBody.frequency.value = 340; outsideBody.Q.value = 0.9;
    const outsideConv = context.createConvolver();
    const outsideWetG = context.createGain();
    let outsideIrBuilt = false;

    // صدى التكرار الخاشع (Warm Echo Delay)
    const echoDelay = context.createDelay(1.0);
    const echoLp = context.createBiquadFilter(); echoLp.type = "lowpass"; echoLp.frequency.value = 3200;
    const echoFeedback = context.createGain();
    const echoWetG = context.createGain();

    // صدى القاعة (Reverb)
    const dryG = context.createGain();
    const wetG = context.createGain();
    const conv = context.createConvolver();

    const masterG = context.createGain();
    const limiter = context.createWaveShaper();
    const limCurve = new Float32Array(2048);
    for (let i = 0; i < 2048; i++) {
      const x = (i * 2) / 2048 - 1;
      limCurve[i] = Math.abs(x) < 0.86 ? x : Math.sign(x) * (0.86 + Math.tanh((Math.abs(x) - 0.86) * 3.5) * 0.125);
    }
    limiter.curve = limCurve; limiter.oversample = "2x";

    // التوصيل
    input.connect(hp);
    hp.connect(chestNode); chestNode.connect(mudCutNode); mudCutNode.connect(presenceNode); presenceNode.connect(airNode); airNode.connect(tubeShaper);
    let cur = tubeShaper;
    eqNodes.forEach((n) => { cur.connect(n); cur = n; });
    cur.connect(deEsser); deEsser.connect(comp); comp.connect(makeupGain);

    // فرع الصوت المزدوج
    makeupGain.connect(dblDelayL); dblDelayL.connect(dblMerger, 0, 0);
    makeupGain.connect(dblDelayR); dblDelayR.connect(dblMerger, 0, 1);
    dblMerger.connect(dblLp); dblLp.connect(dblGain); dblGain.connect(outsideLp);

    makeupGain.connect(outsideLp);
    outsideLp.connect(outsideBody);

    outsideBody.connect(dryG); dryG.connect(masterG);
    outsideBody.connect(conv); conv.connect(wetG); wetG.connect(masterG);
    outsideBody.connect(outsideConv); outsideConv.connect(outsideWetG); outsideWetG.connect(masterG);

    // حلقة صدى التكرار الدافئ
    outsideBody.connect(echoDelay);
    echoDelay.connect(echoLp);
    echoLp.connect(echoFeedback);
    echoFeedback.connect(echoDelay);
    echoLp.connect(echoWetG);
    echoWetG.connect(masterG);

    masterG.connect(limiter); limiter.connect(destination);

    let lastIrKey = "", lastTubeAmt = -1;
    const applyParams = (st) => {
      const enh = (st.enhancer || 0) / 100, warm = (st.warmth || 0) / 100, air = (st.air || 0) / 100, maxm = (st.maximizer || 0) / 100, outM = (st.outsideMosque || 0) / 100;
      hp.frequency.value = Math.max(st.highPass || 20, (enh > 0.1 || warm > 0.1) ? 68 : 20);
      chestNode.gain.value = warm * 7.2 + enh * 2.4;
      mudCutNode.gain.value = -enh * 4.2;
      presenceNode.gain.value = enh * 5.2;
      airNode.gain.value = air * 6.8 + enh * 1.8;
      if (Math.abs(enh - lastTubeAmt) > 0.02) { lastTubeAmt = enh; tubeShaper.curve = buildTubeSaturationCurve(enh * 0.65); }

      eqNodes.forEach((n, i) => { n.gain.value = (st.eq && st.eq[i]) || 0; });
      deEsser.gain.value = -(st.deEsser || 0);

      const cAmt = Math.min(1, ((st.comp || 0) / 100) + maxm * 0.72);
      comp.threshold.value = -5 - cAmt * 29; comp.knee.value = 16; comp.ratio.value = 1 + cAmt * 9.5; comp.attack.value = 0.006; comp.release.value = 0.15;
      makeupGain.gain.value = 1 + maxm * 1.25 + enh * 0.18;

      dblGain.gain.value = Math.max(0, Math.min(0.45, (st.doubler || 0) / 100));

      outsideLp.frequency.value = outM <= 0.01 ? 20000 : (20000 * Math.pow(2150 / 20000, Math.pow(outM, 0.78)));
      outsideBody.gain.value = outM * 4.4;
      if (outM > 0.02 && !outsideIrBuilt) { outsideIrBuilt = true; outsideConv.buffer = buildImpulseResponse(context, "outside_courtyard", 4.3); }
      outsideWetG.gain.value = outM * 0.72;

      const eMix = (st.echoMix || 0) / 100;
      echoDelay.delayTime.value = Math.max(0.1, Math.min(0.8, (st.echoTime || 280) / 1000));
      echoFeedback.gain.value = Math.min(0.46, eMix * 0.72);
      echoWetG.gain.value = eMix * 0.65;

      const mix = (st.reverbMix || 0) / 100;
      dryG.gain.value = Math.max(0.28, (1 - mix * 0.35) * (1 - outM * 0.56));
      wetG.gain.value = mix;
      const irKey = st.room + "_" + st.reverbDecay.toFixed(1);
      if (irKey !== lastIrKey && mix > 0) { lastIrKey = irKey; conv.buffer = buildImpulseResponse(context, st.room, st.reverbDecay); }
      masterG.gain.value = Math.max(0.2, Math.min(3.4, (st.gain || 100) / 100));
    };

    applyParams(fx);
    return { input, update: applyParams };
  }

  function updateLiveGraphParams() {
    const fx = getFxState();
    if (playGraph && !abBypass) playGraph.update(fx);
    if (playSource && !abBypass) {
      try { playSource.playbackRate.value = fx.speed; if (playSource.detune) playSource.detune.value = fx.pitch; } catch {}
    }
    updateAmbientGainsLive();
  }

  // ================= 5. الموجة + العلامات + المحلل الطيفي + التشغيل مع الأجواء والـ Auto-Ducking =================
  function computeAudioDiagnostics(obj) {
    if (!obj || !obj.channels.length) return;
    const ch = obj.channels[0], step = Math.max(1, Math.floor(ch.length / 80000));
    let sumSq = 0, n = 0;
    for (let i = 0; i < ch.length; i += step) { sumSq += ch[i] * ch[i]; n++; }
    const rms = Math.sqrt(sumSq / Math.max(1, n));
    if ($("diagDur")) $("diagDur").textContent = fmtTime(obj.duration);
    if ($("diagSr")) $("diagSr").textContent = (obj.sampleRate / 1000).toFixed(1) + " kHz";
    if ($("diagCh")) $("diagCh").textContent = obj.channels.length > 1 ? "Stereo" : "Mono";
    if ($("diagLufs")) $("diagLufs").textContent = (rms > 1e-5 ? (20 * Math.log10(rms) - 0.7).toFixed(1) : "-∞") + " LUFS";
  }

  function buildPeaks(obj, pRate = 50) {
    const ch = obj.channels[0], total = Math.max(1, Math.floor(obj.duration * pRate)), step = Math.max(1, Math.floor(ch.length / total)), peaks = new Float32Array(total);
    for (let i = 0; i < total; i++) { let m = 0, base = i * step, lim = Math.min(ch.length, base + step); for (let k = base; k < lim; k += 6) { const v = Math.abs(ch[k] || 0); if (v > m) m = v; } peaks[i] = Math.min(1, m); }
    obj.peaks = peaks; obj.peaksRate = pRate;
  }

  function clonePcm(obj) {
    if (!obj || !obj.channels) return null;
    return { sampleRate: obj.sampleRate, length: obj.length, duration: obj.duration, channels: obj.channels.map((c) => new Float32Array(c)) };
  }

  function pushUndo() {
    if (!pcm) return;
    undoStack.push({ pcm: clonePcm(pcm), cursor: waveCursorSec });
    if (undoStack.length > 8) undoStack.shift();
    syncEditorButtons();
  }

  function renderMarkersStrip() {
    const strip = $("waveMarkersStrip");
    if (!strip) return;
    strip.classList.toggle("hidden", waveMarkers.length === 0);
    if (!waveMarkers.length) return;
    strip.innerHTML = '<span style="font-size:0.72rem;color:var(--muted);font-weight:700;">العلامات:</span>' +
      waveMarkers.map((mk, i) =>
        '<span class="as-marker-chip" data-mk-jump="' + i + '">🔖 ' + mk.label + ' (' + fmtTime(mk.sec) + ')<button type="button" data-mk-del="' + i + '">×</button></span>'
      ).join("");
    strip.querySelectorAll("[data-mk-jump]").forEach((el) => {
      el.addEventListener("click", (e) => {
        if (e.target.closest("[data-mk-del]")) return;
        const m = waveMarkers[Number(el.dataset.mkJump)];
        if (m && pcm) { waveCursorSec = Math.min(pcm.duration, m.sec); drawWaveform(); if (isPlaying) startPlayback(waveCursorSec, pcm.duration); }
      });
    });
    strip.querySelectorAll("[data-mk-del]").forEach((b) => {
      b.addEventListener("click", () => { waveMarkers.splice(Number(b.dataset.mkDel), 1); renderMarkersStrip(); drawWaveform(); });
    });
  }

  function syncEditorButtons() {
    $("btnUndoEdit").disabled = undoStack.length === 0;
    $("btnResetOriginal").disabled = !originalPcmBackup || undoStack.length === 0;
    $("selectionInfoTxt").textContent = (selB > selA + 0.05)
      ? ("المحدد: " + fmtTime(selA) + " ← " + fmtTime(selB) + " (" + (selB - selA).toFixed(1) + "ث)")
      : "اسحب الموجة أو حدّد [A ← B]";
    updateEstimatedExportSizes();
  }

  function loadNewPcmIntoStudio(newPcm, titleLabel, resetHistory = true) {
    stopPlayback();
    pcm = newPcm;
    buildPeaks(pcm, 50);
    if (resetHistory) {
      originalPcmBackup = clonePcm(pcm);
      capturedNoiseProfile = null;
      waveMarkers = [];
      if ($("noiseProfileStatus")) $("noiseProfileStatus").textContent = "تلقائي ذكي";
      undoStack.length = 0;
      sourceTitle = titleLabel || "ملف_صوتي";
      if ($("exportFileNameInput")) $("exportFileNameInput").value = sourceTitle;
      waveCursorSec = 0;
      waveZoomWindowSec = Math.max(8, Math.min(180, Math.ceil(pcm.duration * 1.05)));
    } else {
      waveMarkers = waveMarkers.filter((m) => m.sec <= pcm.duration);
    }
    selA = 0; selB = 0;
    waveCursorSec = Math.max(0, Math.min(pcm.duration, waveCursorSec));
    $("loadedSourceBadge").textContent = sourceTitle.slice(0, 26);
    computeAudioDiagnostics(pcm);
    renderMarkersStrip();
    syncEditorButtons();
    drawWaveform();
  }

  function drawWaveform() {
    const cv = $("studioWaveCanvas");
    if (!cv) return;
    const dpr = window.devicePixelRatio || 1;
    const W = (cv.width = Math.max(300, Math.floor(cv.clientWidth * dpr)));
    const H = (cv.height = Math.max(120, Math.floor(cv.clientHeight * dpr)));
    const ctx = cv.getContext("2d");
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "rgba(255,255,255,0.06)"; ctx.fillRect(0, H / 2, W, 1);

    const activeViewPcm = (abBypass && originalPcmBackup) ? originalPcmBackup : pcm;
    if (!activeViewPcm) {
      ctx.fillStyle = "rgba(245,241,232,0.5)";
      ctx.font = Math.round(13.5 * dpr) + "px 'IBM Plex Sans Arabic', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("سجّل بالمايك أو ارفع ملف صوت/فيديو للبدء — يمكنك أيضاً سماع المطر والأجواء مباشرة", W / 2, H / 2 - 4);
      $("waveCursorTime").textContent = "00:00.0";
      return;
    }
    if (!activeViewPcm.peaks) buildPeaks(activeViewPcm, 50);

    const dur = activeViewPcm.duration, win = waveZoomWindowSec, minT = waveCursorSec - win / 2;
    const toX = (sec) => ((sec - minT) / win) * W;

    if (selB > selA + 0.04) {
      const rx1 = Math.max(0, toX(selA)), rx2 = Math.min(W, toX(selB));
      if (rx2 > rx1) { ctx.fillStyle = "rgba(239, 68, 68, 0.25)"; ctx.fillRect(rx1, 0, rx2 - rx1, H); }
    }

    const bars = Math.floor(W / (3.4 * dpr)), bw = (W / bars) * 0.64, pRate = activeViewPcm.peaksRate || 50;
    for (let i = 0; i < bars; i++) {
      const bt = minT + (i / bars) * win;
      if (bt < 0 || bt > dur) continue;
      const pv = activeViewPcm.peaks[Math.floor(bt * pRate)] || 0.03;
      const bh = Math.max(3 * dpr, pv * H * 0.84);
      const bx = (i / bars) * W;
      const inSel = selB > selA + 0.04 && bt >= selA && bt <= selB;
      ctx.fillStyle = inSel ? "#f87171" : (bt <= waveCursorSec ? "#e0be74" : (abBypass ? "#94a3b8" : "#10b981"));
      ctx.fillRect(bx, (H - bh) / 2, bw, bh);
    }

    // رسم العلامات المرجعية الذهبية
    waveMarkers.forEach((mk) => {
      const mx = toX(mk.sec);
      if (mx < -10 || mx > W + 10) return;
      ctx.strokeStyle = "rgba(224,190,116,0.75)";
      ctx.lineWidth = 1.5 * dpr;
      ctx.setLineDash([4 * dpr, 3 * dpr]);
      ctx.beginPath(); ctx.moveTo(mx, 0); ctx.lineTo(mx, H); ctx.stroke();
      ctx.setLineDash([]);
    });

    if (selB > selA + 0.04) {
      const drawTag = (sec, ch) => {
        const tx = toX(sec); if (tx < -16 * dpr || tx > W + 16 * dpr) return;
        ctx.fillStyle = "#ef4444"; ctx.fillRect(tx - 1.5 * dpr, 0, 3 * dpr, H);
        const s = 19 * dpr; ctx.beginPath(); ctx.roundRect?.(tx - s / 2, 6 * dpr, s, s, 5 * dpr); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.font = "bold " + Math.round(10.5 * dpr) + "px sans-serif";
        ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(ch, tx, 6 * dpr + s / 2); ctx.textBaseline = "alphabetic";
      };
      drawTag(selA, "A"); drawTag(selB, "B");
    }

    ctx.fillStyle = "#ef4444"; ctx.fillRect(W / 2 - dpr, 0, 2.2 * dpr, H);
    $("waveCursorTime").textContent = fmtTime(waveCursorSec);
  }

  function drawLiveSpectrumAndMeters(clearOnly = false) {
    const cv = $("liveSpectrumCanvas");
    if (!cv) return;
    const dpr = window.devicePixelRatio || 1;
    const W = (cv.width = Math.max(200, Math.floor(cv.clientWidth * dpr)));
    const H = (cv.height = Math.max(30, Math.floor(cv.clientHeight * dpr)));
    const ctx = cv.getContext("2d");
    ctx.clearRect(0, 0, W, H);
    if (clearOnly || !playAnalyser) {
      if ($("meterFillL")) $("meterFillL").style.width = "0%";
      if ($("meterFillR")) $("meterFillR").style.width = "0%";
      return;
    }
    const freqData = new Uint8Array(playAnalyser.frequencyBinCount);
    playAnalyser.getByteFrequencyData(freqData);
    const barCount = 44, barW = (W / barCount) * 0.72, gap = W / barCount;
    for (let i = 0; i < barCount; i++) {
      const idx = Math.min(freqData.length - 1, Math.floor(Math.pow(i / barCount, 1.55) * (freqData.length * 0.72)));
      const v = freqData[idx] / 255, bh = Math.max(2 * dpr, v * H * 0.92);
      ctx.fillStyle = v > 0.78 ? "#e0be74" : "#10b981";
      ctx.fillRect(i * gap, H - bh, barW, bh);
    }
    const readPeak = (an) => {
      if (!an) return 0;
      const td = new Float32Array(an.fftSize); an.getFloatTimeDomainData(td);
      let pk = 0; for (let i = 0; i < td.length; i += 4) { const a = Math.abs(td[i]); if (a > pk) pk = a; }
      return Math.min(100, Math.round(Math.pow(pk, 0.72) * 100));
    };
    if ($("meterFillL")) $("meterFillL").style.width = readPeak(playAnalyserL) + "%";
    if ($("meterFillR")) $("meterFillR").style.width = readPeak(playAnalyserR) + "%";
  }

  let dragging = false, dragMode = "cursor", dragX0 = 0, dragT0 = 0;
  const waveCv = $("studioWaveCanvas");
  waveCv.addEventListener("pointerdown", (e) => {
    if (!pcm) return;
    stopPlayback();
    const rect = waveCv.getBoundingClientRect(), px = e.clientX - rect.left, cw = rect.width || 320;
    const minT = waveCursorSec - waveZoomWindowSec / 2, secToX = (s) => ((s - minT) / waveZoomWindowSec) * cw;
    dragMode = "cursor"; dragT0 = waveCursorSec;
    if (selB > selA + 0.04) {
      const dA = Math.abs(px - secToX(selA)), dB = Math.abs(px - secToX(selB));
      if (dA <= 18 && dA <= dB) { dragMode = "a"; dragT0 = selA; }
      else if (dB <= 18) { dragMode = "b"; dragT0 = selB; }
    }
    dragging = true; dragX0 = e.clientX; waveCv.setPointerCapture?.(e.pointerId);
  });
  waveCv.addEventListener("pointermove", (e) => {
    if (!dragging || !pcm) return;
    const cw = waveCv.clientWidth || 320, dt = ((e.clientX - dragX0) / cw) * waveZoomWindowSec;
    if (dragMode === "cursor") waveCursorSec = Math.max(0, Math.min(pcm.duration, dragT0 - dt));
    else if (dragMode === "a") { selA = Math.max(0, Math.min(selB - 0.1, dragT0 + dt)); syncEditorButtons(); }
    else { selB = Math.max(selA + 0.1, Math.min(pcm.duration, dragT0 + dt)); syncEditorButtons(); }
    drawWaveform();
  });
  const endDrag = (e) => { if (!dragging) return; dragging = false; try { waveCv.releasePointerCapture?.(e.pointerId); } catch {} };
  waveCv.addEventListener("pointerup", endDrag); waveCv.addEventListener("pointercancel", endDrag);

  function syncPlayIcon() {
    $("btnPlayToggle").innerHTML = isPlaying
      ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>'
      : '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.14v14l11-7-11-7z"/></svg>';
  }

  function stopPlayback() {
    isPlaying = false;
    if (playSource) { try { playSource.stop(); playSource.disconnect(); } catch {} playSource = null; }
    playAmbNodes.forEach((n) => { try { n.stop?.(); n.disconnect?.(); } catch {} });
    playAmbNodes = [];
    playGraph = null; playAnalyser = null; playAnalyserL = null; playAnalyserR = null;
    cancelAnimationFrame(playRaf); playRaf = null;
    const vid = $("loadedVideoPreview");
    if (vid && !vid.paused) { try { vid.pause(); } catch {} }
    drawLiveSpectrumAndMeters(true);
    syncPlayIcon();
  }

  async function startPlayback(startSec, endSec) {
    stopAmbientSoloPreview();
    const srcPcm = (abBypass && originalPcmBackup) ? originalPcmBackup : pcm;
    if (!srcPcm) return showToast("سجّل صوتاً أو ارفع ملفاً أولاً.");
    stopPlayback();
    if (actx.state === "suspended") await actx.resume();

    const safeS = Math.max(0, Math.min(srcPcm.duration - 0.1, startSec));
    const safeE = Math.max(safeS + 0.15, Math.min(srcPcm.duration, endSec));
    const fx = getFxState();
    const buf = buildProcessedInputBuffer(actx, srcPcm, safeS, safeE, fx, abBypass);

    const masterOut = actx.createGain();
    playAnalyser = actx.createAnalyser(); playAnalyser.fftSize = 512; playAnalyser.smoothingTimeConstant = 0.78;
    const splitter = actx.createChannelSplitter(2);
    playAnalyserL = actx.createAnalyser(); playAnalyserL.fftSize = 256;
    playAnalyserR = actx.createAnalyser(); playAnalyserR.fftSize = 256;
    masterOut.connect(playAnalyser); masterOut.connect(splitter);
    splitter.connect(playAnalyserL, 0); splitter.connect(playAnalyserR, 1);
    masterOut.connect(actx.destination);

    const src = actx.createBufferSource();
    src.buffer = buf;
    const rate = abBypass ? 1 : fx.speed;
    src.playbackRate.value = rate;
    if (src.detune) src.detune.value = abBypass ? 0 : fx.pitch;
    playGraph = buildDspChain(actx, masterOut, fx, abBypass);
    src.connect(playGraph.input);
    const tNow = actx.currentTime;
    src.start(tNow);

    // تشغيل جميع طبقات المطر والأجواء المفعّلة + الخلفية المخصصة مع الـ Auto-Ducking!
    if (!abBypass) {
      const duckAmt = Math.max(0, Math.min(0.88, (fx.autoDuck || 0) / 100));
      const layers = getActiveAmbientLayers();
      layers.forEach((ly) => {
        const aSrc = actx.createBufferSource();
        aSrc.buffer = createNatureLayerBuffer(actx, ly.key, ly.key === "thunder" ? 14 : 9);
        aSrc.loop = true;
        const aG = actx.createGain();
        applyAutoDuckingCurve(aG.gain, srcPcm, safeS, safeE, ly.vol, duckAmt, tNow, rate);
        aSrc.connect(aG); aG.connect(masterOut);
        aSrc.start(tNow);
        aSrc._ambKey = ly.key; aSrc._ambGainNode = aG;
        playAmbNodes.push(aSrc, aG);
      });
      if (customAmbBuffer) {
        const cVol = Math.max(0.01, Number($("customAmbVolSlider")?.value || 22) / 100);
        const cSrc = actx.createBufferSource();
        cSrc.buffer = customAmbBuffer; cSrc.loop = true;
        const cG = actx.createGain();
        applyAutoDuckingCurve(cG.gain, srcPcm, safeS, safeE, cVol, duckAmt, tNow, rate);
        cSrc.connect(cG); cG.connect(masterOut);
        cSrc.start(tNow);
        cSrc._ambKey = "__custom"; cSrc._ambGainNode = cG;
        playAmbNodes.push(cSrc, cG);
      }
    }

    playSource = src; isPlaying = true;
    playStartWall = performance.now(); playOriginSec = safeS; playStopSec = safeE; playRateUsed = rate;
    syncPlayIcon();

    const vid = $("loadedVideoPreview");
    if (loadedVideoFile && vid && vid.readyState >= 2) {
      try { vid.currentTime = Math.min(vid.duration || safeS, safeS); vid.playbackRate = rate; vid.play().catch(() => {}); } catch {}
    }

    src.onended = () => {
      if (playSource !== src) return;
      if (loopEnabled && isPlaying) startPlayback(selB > selA + 0.1 ? selA : safeS, selB > selA + 0.1 ? selB : safeE);
      else stopPlayback();
    };

    const tick = () => {
      if (!isPlaying || playSource !== src) return;
      const cur = playOriginSec + ((performance.now() - playStartWall) / 1000) * playRateUsed;
      waveCursorSec = Math.min(srcPcm.duration, cur);
      drawWaveform();
      drawLiveSpectrumAndMeters(false);
      if (cur >= playStopSec - 0.03) {
        if (loopEnabled) startPlayback(selB > selA + 0.1 ? selA : safeS, selB > selA + 0.1 ? selB : safeE);
        else stopPlayback();
        return;
      }
      playRaf = requestAnimationFrame(tick);
    };
    playRaf = requestAnimationFrame(tick);
  }

  // ================= 6. التسجيل + الاستيراد + القص =================
  async function populateMicDevices() {
    try {
      const devs = await navigator.mediaDevices?.enumerateDevices?.();
      const mics = (devs || []).filter((d) => d.kind === "audioinput");
      const sel = $("micDeviceSelect");
      if (!sel || !mics.length) return;
      const prev = sel.value;
      sel.innerHTML = '<option value="">الميكروفون الافتراضي للجهاز</option>' +
        mics.map((m, i) => '<option value="' + m.deviceId + '">' + (m.label || ("ميكروفون " + (i + 1))) + '</option>').join("");
      if (prev) sel.value = prev;
    } catch {}
  }

  function startLiveVuMeter(stream) {
    const cv = $("recLiveCanvas"); if (!cv) return;
    const ctx = cv.getContext("2d");
    recSrcNode = actx.createMediaStreamSource(stream);
    recAnalyser = actx.createAnalyser(); recAnalyser.fftSize = 1024;
    recSrcNode.connect(recAnalyser);
    const data = new Float32Array(recAnalyser.fftSize);
    const draw = () => {
      if (!isRecording) return;
      recRaf = requestAnimationFrame(draw);
      const dpr = window.devicePixelRatio || 1;
      const W = (cv.width = Math.max(240, Math.floor(cv.clientWidth * dpr))), H = (cv.height = Math.max(46, Math.floor(cv.clientHeight * dpr)));
      ctx.clearRect(0, 0, W, H);
      recAnalyser.getFloatTimeDomainData(data);
      let peak = 0; for (let i = 0; i < data.length; i++) { const a = Math.abs(data[i]); if (a > peak) peak = a; }
      const db = peak > 0.0001 ? Math.round(20 * Math.log10(peak)) : -99;
      $("recPeakDbTxt").textContent = db > -90 ? (db + " dB" + (db >= -1 ? " ⚠️" : "")) : "-∞ dB";
      if (!isRecPaused) $("recTimerTxt").textContent = fmtTime((performance.now() - recStartWall - recPausedAccumMs) / 1000);
      const grad = ctx.createLinearGradient(0, 0, W, 0);
      grad.addColorStop(0, "rgba(16,185,129,0.28)"); grad.addColorStop(0.75, "rgba(224,190,116,0.34)"); grad.addColorStop(1, "rgba(239,68,68,0.45)");
      ctx.fillStyle = grad; ctx.fillRect(0, 0, Math.min(W, peak * W * 1.15), H);
      ctx.strokeStyle = isRecPaused ? "#e0be74" : "#34d399"; ctx.lineWidth = 1.8 * dpr; ctx.beginPath();
      const step = Math.max(1, Math.floor(data.length / 180));
      let x = 0, dx = W / (data.length / step);
      for (let i = 0; i < data.length; i += step) { const y = H / 2 + data[i] * H * 0.44; if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); x += dx; }
      ctx.stroke();
    };
    draw();
  }

  function stopLiveVuMeter() {
    cancelAnimationFrame(recRaf); recRaf = null;
    if (recSrcNode) { try { recSrcNode.disconnect(); } catch {} recSrcNode = null; }
    recAnalyser = null;
  }

  async function startMicRecording() {
    if (isRecording) return;
    stopPlayback(); stopAmbientSoloPreview();
    try {
      if (actx.state === "suspended") await actx.resume();
      const devId = $("micDeviceSelect")?.value || "", ns = Boolean($("optMicNoiseSuppress")?.checked);
      recStream = await navigator.mediaDevices.getUserMedia({ audio: { deviceId: devId ? { exact: devId } : undefined, noiseSuppression: ns, echoCancellation: ns, autoGainControl: false } });
      populateMicDevices();
      if ($("optRecCountdown")?.checked) {
        const ov = $("recCountdownOverlay"); ov.classList.remove("hidden");
        for (const n of ["3", "2", "1"]) { ov.textContent = n; await new Promise((r) => setTimeout(r, 650)); }
        ov.classList.add("hidden");
      }
      const mime = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find((t) => MediaRecorder.isTypeSupported(t)) || "";
      mediaRecorder = mime ? new MediaRecorder(recStream, { mimeType: mime }) : new MediaRecorder(recStream);
      recChunks = [];
      mediaRecorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) recChunks.push(e.data); };
      mediaRecorder.onstop = async () => {
        stopLiveVuMeter();
        if (recStream) { recStream.getTracks().forEach((t) => t.stop()); recStream = null; }
        isRecording = false; isRecPaused = false;
        $("btnStartRec").classList.remove("hidden"); $("btnPauseRec").classList.add("hidden"); $("btnStopRec").classList.add("hidden");
        $("recStateBadge").textContent = "تم التسجيل ✓";
        const blob = new Blob(recChunks, { type: mediaRecorder.mimeType || "audio/webm" });
        if (blob.size < 400) return showToast("التسجيل فارغ أو قصير جداً.");
        try {
          const dec = await actx.decodeAudioData(await blob.arrayBuffer());
          const chs = []; for (let c = 0; c < dec.numberOfChannels; c++) chs.push(new Float32Array(dec.getChannelData(c)));
          detachLoadedVideo();
          loadNewPcmIntoStudio({ sampleRate: dec.sampleRate, length: dec.length, duration: dec.duration, channels: chs }, "تسجيل_" + new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }).replace(":", ""), true);
          switchStudioTab("master");
          showToast("🎙️ تسجيلك جاهز! جرّب «✨ صوت فل الفل» أو أضف المطر من تبويب «🌧️ المطر والأجواء» ✓");
        } catch { showToast("تعذر فك تشفير التسجيل."); }
      };
      mediaRecorder.start(250);
      isRecording = true; isRecPaused = false; recStartWall = performance.now(); recPausedAccumMs = 0;
      $("btnStartRec").classList.add("hidden"); $("btnPauseRec").classList.remove("hidden"); $("btnPauseRec").textContent = "⏸ إيقاف مؤقت";
      $("btnStopRec").classList.remove("hidden"); $("recStateBadge").textContent = "🔴 جاري التسجيل...";
      startLiveVuMeter(recStream);
    } catch { showToast("تعذر الوصول للميكروفون — اسمح بإذن المايك للمتصفح."); }
  }

  function detachLoadedVideo() {
    loadedVideoFile = null;
    if (loadedVideoUrl) { try { URL.revokeObjectURL(loadedVideoUrl); } catch {} loadedVideoUrl = ""; }
    const vid = $("loadedVideoPreview");
    if (vid) { vid.pause(); vid.removeAttribute("src"); vid.load(); }
    $("loadedVideoBar")?.classList.add("hidden");
    $("btnExportMergedVideo")?.classList.add("hidden");
  }

  async function importMediaFile(file) {
    if (!file) return;
    stopPlayback(); stopAmbientSoloPreview();
    setProgress(true, 35, "⏳ جاري فك تشفير الملف واستخراج الموجة الصوتية...");
    try {
      if (actx.state === "suspended") await actx.resume();
      const dec = await actx.decodeAudioData(await file.arrayBuffer());
      const chs = []; for (let c = 0; c < dec.numberOfChannels; c++) chs.push(new Float32Array(dec.getChannelData(c)));
      if (file.type.startsWith("video/")) {
        detachLoadedVideo(); loadedVideoFile = file; loadedVideoUrl = URL.createObjectURL(file);
        $("loadedVideoPreview").src = loadedVideoUrl; $("loadedVideoPreview").load();
        $("loadedVideoTitle").textContent = file.name;
        $("loadedVideoBar").classList.remove("hidden"); $("btnExportMergedVideo").classList.remove("hidden");
      } else detachLoadedVideo();
      const cleanName = file.name.replace(/\.[^.]+$/, "");
      loadNewPcmIntoStudio({ sampleRate: dec.sampleRate, length: dec.length, duration: dec.duration, channels: chs }, cleanName, true);
      setProgress(false);
      switchStudioTab("master");
      showToast("✅ تم تحميل «" + cleanName + "» (" + fmtTime(dec.duration) + ") ✓");
    } catch { setProgress(false); showToast("تعذر قراءة هذا الملف — جرّب MP3 أو WAV أو MP4."); }
  }

  function removePcmRange(sSec, eSec) {
    if (!pcm) return showToast("حمّل ملفاً أو سجّل صوتك أولاً.");
    const sr = pcm.sampleRate, s0 = Math.max(0, Math.min(pcm.length, Math.floor(sSec * sr))), s1 = Math.max(s0, Math.min(pcm.length, Math.floor(eSec * sr)));
    const remLen = s1 - s0;
    if (remLen < Math.floor(sr * 0.08)) return showToast("حدّد جزءاً أكبر من 0.1ث.");
    const newLen = pcm.length - remLen;
    if (newLen < Math.floor(sr * 0.25)) return showToast("لا يمكن حذف كامل الصوت.");
    pushUndo();
    const xfade = Math.min(Math.floor(sr * 0.015), s0, pcm.length - s1);
    const chs = pcm.channels.map((ch) => {
      const out = new Float32Array(newLen);
      if (s0 > 0) out.set(ch.subarray(0, s0), 0);
      if (s1 < ch.length) out.set(ch.subarray(s1), s0);
      if (xfade > 4 && s0 >= xfade && s1 + xfade <= ch.length) {
        for (let i = 0; i < xfade; i++) { const p = i / xfade; out[s0 - Math.floor(xfade / 2) + Math.floor(i / 2)] = ch[s0 - xfade + i] * (1 - p) + ch[s1 + i] * p; }
      }
      return out;
    });
    waveCursorSec = Math.max(0, Math.min(newLen / sr, s0 / sr));
    loadNewPcmIntoStudio({ sampleRate: sr, length: newLen, duration: newLen / sr, channels: chs }, sourceTitle, false);
    showToast("✂️ تم حذف " + (remLen / sr).toFixed(1) + "ث بسلاسة ✓");
  }

  function keepOnlyRange(sSec, eSec) {
    if (!pcm) return showToast("حمّل ملفاً أو سجّل صوتك أولاً.");
    const sr = pcm.sampleRate, s0 = Math.max(0, Math.min(pcm.length, Math.floor(sSec * sr))), s1 = Math.max(s0, Math.min(pcm.length, Math.floor(eSec * sr)));
    const newLen = s1 - s0;
    if (newLen < Math.floor(sr * 0.25)) return showToast("الجزء المحدد قصير جداً.");
    pushUndo();
    const chs = pcm.channels.map((ch) => new Float32Array(ch.subarray(s0, s1)));
    waveCursorSec = 0;
    loadNewPcmIntoStudio({ sampleRate: sr, length: newLen, duration: newLen / sr, channels: chs }, sourceTitle, false);
    showToast("🎯 تم الإبقاء على المحدد فقط (" + fmtTime(newLen / sr) + ") ✓");
  }

  // ================= 7. المعالجة الأوفلاين (مع جميع طبقات المطر والأجواء والـ Auto-Ducking!) + MP3 + WAV + Video =================
  async function renderFullMasteredAudioBuffer() {
    if (!pcm) throw new Error("NO_AUDIO");
    const fx = getFxState();
    const sr = pcm.sampleRate;
    const preBuf = buildProcessedInputBuffer(actx, pcm, 0, pcm.duration, fx, false);
    const rate = Math.max(0.5, Math.min(2, fx.speed || 1));
    const hasTail = fx.reverbMix > 0 || fx.outsideMosque > 5 || fx.echoMix > 5;
    const tailSec = hasTail ? Math.min(3.0, Math.max(fx.reverbDecay * 0.55, fx.outsideMosque > 5 ? 1.8 : 0.6)) : 0.05;
    const totalDur = (pcm.duration / rate) + tailSec;
    const outFrames = Math.max(sr, Math.ceil(totalDur * sr));

    const offCtx = new OfflineAudioContext(2, outFrames, sr);
    const src = offCtx.createBufferSource();
    src.buffer = preBuf; src.playbackRate.value = rate;
    if (src.detune) src.detune.value = fx.pitch || 0;
    const dsp = buildDspChain(offCtx, offCtx.destination, fx, false);
    src.connect(dsp.input);
    src.start(0);

    // دمج كل طبقات المطر والأجواء + الخلفية المخصصة مع الخفض الذكي Auto-Ducking وتلاشي نهاية ناعم!
    const duckAmt = Math.max(0, Math.min(0.88, (fx.autoDuck || 0) / 100));
    const layers = getActiveAmbientLayers();
    layers.forEach((ly) => {
      const aBuf = createNatureLayerBuffer(offCtx, ly.key, Math.min(totalDur + 0.5, ly.key === "thunder" ? 18 : 10));
      const aSrc = offCtx.createBufferSource();
      aSrc.buffer = aBuf; aSrc.loop = true;
      const aG = offCtx.createGain();
      applyAutoDuckingCurve(aG.gain, pcm, 0, pcm.duration, ly.vol, duckAmt, 0, rate);
      try { aG.gain.linearRampToValueAtTime(0.0001, totalDur); } catch {}
      aSrc.connect(aG); aG.connect(offCtx.destination);
      aSrc.start(0); aSrc.stop(totalDur);
    });
    if (customAmbBuffer) {
      const cVol = Math.max(0.01, Number($("customAmbVolSlider")?.value || 22) / 100);
      const cSrc = offCtx.createBufferSource();
      cSrc.buffer = customAmbBuffer; cSrc.loop = true;
      const cG = offCtx.createGain();
      applyAutoDuckingCurve(cG.gain, pcm, 0, pcm.duration, cVol, duckAmt, 0, rate);
      try { cG.gain.linearRampToValueAtTime(0.0001, totalDur); } catch {}
      cSrc.connect(cG); cG.connect(offCtx.destination);
      cSrc.start(0); cSrc.stop(totalDur);
    }

    return await offCtx.startRendering();
  }

  let lameLoadPromise = null;
  function ensureLameJsLoaded() {
    if (window.lamejs && typeof window.lamejs.Mp3Encoder === "function") return Promise.resolve(true);
    if (lameLoadPromise) return lameLoadPromise;
    lameLoadPromise = new Promise(async (resolve) => {
      const urls = [
        "https://cdn.jsdelivr.net/npm/lamejs@1.2.1/lame.min.js",
        "https://unpkg.com/lamejs@1.2.1/lame.min.js",
        "https://cdnjs.cloudflare.com/ajax/libs/lamejs/1.2.1/lame.min.js"
      ];
      for (const u of urls) {
        try {
          let jsText = "";
          if ("caches" in window) {
            try {
              const c = await caches.open("tilawat-mushaf-fonts-v1");
              let hit = await c.match(u);
              if (!hit) { const fr = await fetch(u, { mode: "cors" }); if (fr.ok) { c.put(u, fr.clone()); hit = fr; } }
              if (hit) jsText = await hit.text();
            } catch {}
          }
          if (jsText && jsText.length > 20000) {
            const sc = document.createElement("script"); sc.textContent = jsText; document.head.appendChild(sc);
            if (window.lamejs?.Mp3Encoder) return resolve(true);
          }
          await new Promise((res, rej) => { const sc = document.createElement("script"); sc.src = u; sc.async = true; sc.onload = res; sc.onerror = rej; document.head.appendChild(sc); });
          if (window.lamejs?.Mp3Encoder) return resolve(true);
        } catch {}
      }
      resolve(false);
    });
    return lameLoadPromise;
  }

  async function encodeAudioBufferToMp3Blob(audioBuf, kbps = 192, onProgress = null) {
    const ok = await ensureLameJsLoaded();
    if (!ok || !window.lamejs?.Mp3Encoder) throw new Error("MP3_LIB_UNAVAILABLE");
    const numCh = Math.min(2, audioBuf.numberOfChannels), sr = audioBuf.sampleRate, len = audioBuf.length;
    const fL = audioBuf.getChannelData(0), fR = numCh > 1 ? audioBuf.getChannelData(1) : fL;
    const enc = new window.lamejs.Mp3Encoder(numCh, sr, kbps), mp3Data = [], blockSize = 1152;
    const i16L = new Int16Array(blockSize), i16R = new Int16Array(blockSize);
    let cc = 0;
    for (let off = 0; off < len; off += blockSize) {
      const n = Math.min(blockSize, len - off);
      for (let i = 0; i < n; i++) {
        let sL = fL[off + i]; if (sL > 1) sL = 1; else if (sL < -1) sL = -1;
        i16L[i] = sL < 0 ? sL * 0x8000 : sL * 0x7FFF;
        if (numCh > 1) { let sR = fR[off + i]; if (sR > 1) sR = 1; else if (sR < -1) sR = -1; i16R[i] = sR < 0 ? sR * 0x8000 : sR * 0x7FFF; }
      }
      const mp3buf = numCh > 1 ? enc.encodeBuffer(n === blockSize ? i16L : i16L.subarray(0, n), n === blockSize ? i16R : i16R.subarray(0, n)) : enc.encodeBuffer(n === blockSize ? i16L : i16L.subarray(0, n));
      if (mp3buf && mp3buf.length > 0) mp3Data.push(mp3buf);
      cc++;
      if (cc % 45 === 0) { if (onProgress) onProgress(off / len); await new Promise((r) => setTimeout(r, 0)); }
    }
    const endBuf = enc.flush();
    if (endBuf && endBuf.length > 0) mp3Data.push(endBuf);
    return new Blob(mp3Data, { type: "audio/mpeg" });
  }

  function encodeAudioBufferToWav(audioBuf) {
    const numCh = Math.min(2, audioBuf.numberOfChannels), sr = audioBuf.sampleRate, len = audioBuf.length, chData = [];
    for (let c = 0; c < numCh; c++) chData.push(audioBuf.getChannelData(c));
    const dataSize = len * numCh * 2, ab = new ArrayBuffer(44 + dataSize), dv = new DataView(ab);
    const wr = (off, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(off + i, s.charCodeAt(i)); };
    wr(0, "RIFF"); dv.setUint32(4, 36 + dataSize, true); wr(8, "WAVE");
    wr(12, "fmt "); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true);
    dv.setUint16(22, numCh, true); dv.setUint32(24, sr, true);
    dv.setUint32(28, sr * numCh * 2, true); dv.setUint16(32, numCh * 2, true); dv.setUint16(34, 16, true);
    wr(36, "data"); dv.setUint32(40, dataSize, true);
    let pos = 44;
    for (let i = 0; i < len; i++) {
      for (let c = 0; c < numCh; c++) { let s = chData[c][i] || 0; if (s > 1) s = 1; else if (s < -1) s = -1; dv.setInt16(pos, s < 0 ? s * 0x8000 : s * 0x7FFF, true); pos += 2; }
    }
    return new Blob([ab], { type: "audio/wav" });
  }

  function getExportBaseName() {
    const raw = ($("exportFileNameInput")?.value || sourceTitle || "tilawat_audio").trim();
    return raw.replace(/[\\/:*?"<>|]+/g, "_").slice(0, 60) || "tilawat_audio";
  }

  function triggerDownloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  async function exportMergedVideoWithEnhancedAudio() {
    if (!pcm || !loadedVideoFile || !loadedVideoUrl) return showToast("ارفع فيديو أولاً.");
    stopPlayback(); stopAmbientSoloPreview();
    setProgress(true, 15, "🎛️ تجهيز الصوت المحسّن والأجواء للدمج مع الفيديو...");
    try {
      const masteredBuf = await renderFullMasteredAudioBuffer();
      setProgress(true, 35, "🎥 جاري دمج الصوت الجديد مع الفيديو...");
      if (actx.state === "suspended") await actx.resume();
      const vid = document.createElement("video");
      vid.src = loadedVideoUrl; vid.muted = true; vid.playsInline = true;
      await new Promise((res, rej) => { vid.onloadedmetadata = res; vid.onerror = rej; setTimeout(res, 5000); });
      const vw = Math.min(1280, vid.videoWidth || 720), vh = Math.round(((vid.videoHeight || 1280) / (vid.videoWidth || 720)) * vw);
      const cv = document.createElement("canvas");
      cv.width = vw % 2 === 0 ? vw : vw - 1; cv.height = vh % 2 === 0 ? vh : vh - 1;
      const ctx = cv.getContext("2d");
      const dest = actx.createMediaStreamDestination(), aSrc = actx.createBufferSource();
      aSrc.buffer = masteredBuf; aSrc.connect(dest);
      const stream = new MediaStream([...cv.captureStream(30).getVideoTracks(), ...dest.stream.getAudioTracks()]);
      const mime = ["video/mp4;codecs=avc1,mp4a.40.2", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"].find((t) => MediaRecorder.isTypeSupported(t)) || "video/webm";
      const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 5_000_000 });
      const chunks = []; rec.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunks.push(e.data); };
      const targetDur = Math.min(vid.duration || masteredBuf.duration, masteredBuf.duration);
      vid.currentTime = 0; vid.playbackRate = getFxState().speed || 1;
      await vid.play(); aSrc.start(); rec.start(500);
      const t0 = performance.now();
      await new Promise((resolve) => {
        let done = false;
        const step = () => {
          if (done) return;
          ctx.drawImage(vid, 0, 0, cv.width, cv.height);
          const el = (performance.now() - t0) / 1000;
          setProgress(true, Math.min(98, 35 + (el / Math.max(0.5, targetDur)) * 63), "🎥 دمج الفيديو (" + fmtTime(el) + " / " + fmtTime(targetDur) + ")...");
          if (el >= targetDur || vid.ended) { done = true; try { vid.pause(); aSrc.stop(); rec.stop(); } catch {} return; }
          requestAnimationFrame(step);
        };
        rec.onstop = resolve; requestAnimationFrame(step);
      });
      triggerDownloadBlob(new Blob(chunks, { type: mime }), getExportBaseName() + "_enhanced." + (mime.includes("mp4") ? "mp4" : "webm"));
      setProgress(true, 100, "✅ تم تنزيل الفيديو بالصوت المحسّن ✓");
      showToast("🎥 تم تنزيل الفيديو بالصوت المحسّن بنجاح ✓");
      setTimeout(() => setProgress(false), 1800);
    } catch { setProgress(false); showToast("تعذر دمج الفيديو — يمكنك تنزيل الصوت MP3 أو WAV."); }
  }

  const DB_NAME = "tilawat-audio-studio-db-v1";
  function openStudioDb() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains("takes")) req.result.createObjectStore("takes", { keyPath: "id" });
        if (!req.result.objectStoreNames.contains("handoff")) req.result.createObjectStore("handoff");
      };
      req.onsuccess = () => resolve(req.result); req.onerror = () => reject(req.error);
    });
  }

  async function sendCurrentToReels() {
    if (!pcm) return showToast("سجّل صوتاً أو ارفع ملفاً أولاً.");
    stopAmbientSoloPreview();
    setProgress(true, 35, "🎬 جاري تجهيز الصوت المحسّن (مع المطر والمؤثرات) لصانع الريلز...");
    try {
      const rendered = await renderFullMasteredAudioBuffer();
      const wav = encodeAudioBufferToWav(rendered);
      const db = await openStudioDb();
      await new Promise((res, rej) => {
        const tx = db.transaction("handoff", "readwrite");
        tx.objectStore("handoff").put({ blob: wav, name: getExportBaseName() + "_mastered.wav", ts: Date.now() }, "latest_reels_audio");
        tx.oncomplete = res; tx.onerror = () => rej(tx.error);
      });
      setProgress(true, 100, "✅ جاري فتح صانع الريلز...");
      window.location.href = "reels-pro-studio.html?fromAudioStudio=1";
    } catch { setProgress(false); showToast("تعذر الإرسال — يمكنك التنزيل MP3 أو WAV."); }
  }

  async function renderSavedTakesList() {
    try {
      const db = await openStudioDb();
      const items = await new Promise((resolve) => {
        const tx = db.transaction("takes", "readonly"), req = tx.objectStore("takes").getAll();
        req.onsuccess = () => resolve((req.result || []).sort((a, b) => (b.ts || 0) - (a.ts || 0)));
        req.onerror = () => resolve([]);
      });
      $("savedTakesCount").textContent = items.length + " تسجيل";
      const box = $("savedTakesList");
      if (!items.length) { box.innerHTML = '<div style="font-size:0.8rem;color:var(--muted);">لم تحفظ أي تسجيل بعد.</div>'; return; }
      box.innerHTML = items.map((it) =>
        '<div class="as-saved-item">' +
          '<div style="display:flex;justify-content:space-between;gap:6px;align-items:center;">' +
            '<strong style="font-size:0.82rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + it.name + '</strong>' +
            '<span class="as-track-pill">' + fmtTime(it.duration) + '</span>' +
          '</div>' +
          '<div style="font-size:0.71rem;color:var(--muted);">' + new Date(it.ts).toLocaleString("ar-EG") + '</div>' +
          '<div style="display:flex;gap:6px;">' +
            '<button type="button" class="as-btn sm gold" data-load-take="' + it.id + '" style="flex:1;">فتح</button>' +
            '<button type="button" class="as-btn sm" data-dl-take="' + it.id + '">⬇️</button>' +
            '<button type="button" class="as-btn sm danger" data-del-take="' + it.id + '">🗑️</button>' +
          '</div>' +
        '</div>'
      ).join("");
      box.querySelectorAll("[data-load-take]").forEach((b) => { b.onclick = () => { const it = items.find((x) => x.id === b.dataset.loadTake); if (it?.blob) importMediaFile(new File([it.blob], it.name + ".wav", { type: "audio/wav" })); }; });
      box.querySelectorAll("[data-dl-take]").forEach((b) => { b.onclick = () => { const it = items.find((x) => x.id === b.dataset.dlTake); if (it?.blob) triggerDownloadBlob(it.blob, it.name + ".wav"); }; });
      box.querySelectorAll("[data-del-take]").forEach((b) => { b.onclick = async () => { const db2 = await openStudioDb(), tx = db2.transaction("takes", "readwrite"); tx.objectStore("takes").delete(b.dataset.delTake); tx.oncomplete = () => { renderSavedTakesList(); showToast("تم حذف التسجيل."); }; }; });
    } catch {}
  }

  // ================= 8. ربط كل الأزرار والأحداث =================
  function switchStudioTab(tabName) {
    document.querySelectorAll("#studioTabsBar [data-st-tab]").forEach((b) => b.classList.toggle("active", b.dataset.stTab === tabName));
    document.querySelectorAll(".as-pane").forEach((p) => p.classList.toggle("active", p.id === "pane-" + tabName));
  }
  document.querySelectorAll("#studioTabsBar [data-st-tab]").forEach((b) => b.addEventListener("click", () => switchStudioTab(b.dataset.stTab)));

  $("btnToggleTheme").addEventListener("click", () => {
    const order = ["dark", "amoled", "light"], cur = document.documentElement.getAttribute("data-theme") || "dark";
    const next = order[(order.indexOf(cur) + 1) % order.length];
    document.documentElement.setAttribute("data-theme", next); localStorage.setItem("site_theme", next);
  });

  $("btnStartRec").addEventListener("click", startMicRecording);
  $("btnPauseRec").addEventListener("click", () => {
    if (!mediaRecorder || !isRecording) return;
    if (!isRecPaused && mediaRecorder.state === "recording") { mediaRecorder.pause(); isRecPaused = true; recPauseWall = performance.now(); $("btnPauseRec").textContent = "▶ استكمال"; $("recStateBadge").textContent = "⏸ متوقف"; }
    else if (isRecPaused && mediaRecorder.state === "paused") { recPausedAccumMs += (performance.now() - recPauseWall); mediaRecorder.resume(); isRecPaused = false; $("btnPauseRec").textContent = "⏸ إيقاف مؤقت"; $("recStateBadge").textContent = "🔴 جاري التسجيل..."; }
  });
  $("btnStopRec").addEventListener("click", () => { if (mediaRecorder && isRecording) try { mediaRecorder.stop(); } catch {} });

  const dropzone = $("studioDropzone"), fileInp = $("studioMediaFileInput");
  dropzone.addEventListener("click", () => fileInp.click());
  fileInp.addEventListener("change", (e) => { const f = e.target.files?.[0]; if (f) importMediaFile(f); fileInp.value = ""; });
  dropzone.addEventListener("dragover", (e) => { e.preventDefault(); dropzone.classList.add("dragover"); });
  dropzone.addEventListener("dragleave", () => dropzone.classList.remove("dragover"));
  dropzone.addEventListener("drop", (e) => { e.preventDefault(); dropzone.classList.remove("dragover"); const f = e.dataTransfer?.files?.[0]; if (f) importMediaFile(f); });
  $("btnDetachVideo").addEventListener("click", () => { detachLoadedVideo(); showToast("تم فصل الفيديو."); });

  $("btnPlayToggle").addEventListener("click", () => {
    if (isPlaying) stopPlayback();
    else if (pcm) startPlayback(waveCursorSec >= pcm.duration - 0.15 ? 0 : waveCursorSec, pcm.duration);
    else showToast("سجّل صوتاً أو ارفع ملفاً أولاً.");
  });
  $("btnSeekStart").addEventListener("click", () => { if (!pcm) return; stopPlayback(); waveCursorSec = 0; drawWaveform(); });
  $("btnSeekBack5").addEventListener("click", () => { if (!pcm) return; waveCursorSec = Math.max(0, waveCursorSec - 5); drawWaveform(); if (isPlaying) startPlayback(waveCursorSec, pcm.duration); });
  $("btnSeekFwd5").addEventListener("click", () => { if (!pcm) return; waveCursorSec = Math.min(pcm.duration, waveCursorSec + 5); drawWaveform(); if (isPlaying) startPlayback(waveCursorSec, pcm.duration); });
  $("btnPlaySelection").addEventListener("click", () => { if (!pcm || selB <= selA + 0.08) return showToast("حدّد [A←B] أولاً."); startPlayback(selA, selB); });
  $("btnLoopToggle").addEventListener("click", () => { loopEnabled = !loopEnabled; $("btnLoopToggle").classList.toggle("active", loopEnabled); showToast(loopEnabled ? "🔁 تم تفعيل التكرار المستمر" : "تم إيقاف التكرار"); });
  $("btnAddMarker").addEventListener("click", () => {
    if (!pcm) return showToast("حمّل الصوت أولاً لإضافة علامة.");
    waveMarkers.push({ sec: Number(waveCursorSec.toFixed(2)), label: "علامة " + (waveMarkers.length + 1) });
    waveMarkers.sort((a, b) => a.sec - b.sec);
    renderMarkersStrip(); drawWaveform();
    showToast("🔖 تم تثبيت علامة عند " + fmtTime(waveCursorSec));
  });
  $("btnWaveZoomIn").addEventListener("click", () => { waveZoomWindowSec = Math.max(4, waveZoomWindowSec * 0.65); drawWaveform(); });
  $("btnWaveZoomOut").addEventListener("click", () => { waveZoomWindowSec = Math.min(300, waveZoomWindowSec * 1.45); drawWaveform(); });

  const toggleAbMode = (wantOriginal) => {
    abBypass = wantOriginal;
    $("btnAbProcessed").classList.toggle("active", !abBypass);
    $("btnAbOriginal").classList.toggle("active", abBypass);
    drawWaveform();
    if (isPlaying) { const tgt = (abBypass && originalPcmBackup) ? originalPcmBackup : pcm; if (tgt) startPlayback(Math.min(waveCursorSec, tgt.duration - 0.15), tgt.duration); }
  };
  $("btnAbProcessed").addEventListener("click", () => toggleAbMode(false));
  $("btnAbOriginal").addEventListener("click", () => toggleAbMode(true));

  $("btnMarkA").addEventListener("click", () => { if (!pcm) return; selA = Number(waveCursorSec.toFixed(2)); if (selB <= selA + 0.05) selB = Math.min(pcm.duration, selA + 3); syncEditorButtons(); drawWaveform(); });
  $("btnMarkB").addEventListener("click", () => { if (!pcm) return; selB = Number(waveCursorSec.toFixed(2)); if (selB < selA) { const t = selA; selA = selB; selB = t; } syncEditorButtons(); drawWaveform(); });
  $("btnClearAB").addEventListener("click", () => { selA = 0; selB = 0; syncEditorButtons(); drawWaveform(); });
  $("btnTrimBefore").addEventListener("click", () => { if (pcm) removePcmRange(0, waveCursorSec); });
  $("btnTrimAfter").addEventListener("click", () => { if (pcm) removePcmRange(waveCursorSec, pcm.duration); });
  $("btnDeleteAB").addEventListener("click", () => { if (!pcm || selB <= selA + 0.08) return showToast("حدّد [A←B] أولاً."); removePcmRange(selA, selB); });
  $("btnKeepAB").addEventListener("click", () => { if (!pcm || selB <= selA + 0.25) return showToast("حدّد [A←B] أولاً."); keepOnlyRange(selA, selB); });
  $("btnSilenceAB").addEventListener("click", () => {
    if (!pcm || selB <= selA + 0.08) return showToast("حدّد [A←B] أولاً.");
    pushUndo();
    const sr = pcm.sampleRate, s0 = Math.floor(selA * sr), s1 = Math.floor(selB * sr), ramp = Math.min(Math.floor(sr * 0.015), Math.floor((s1 - s0) / 3));
    const chs = pcm.channels.map((ch) => { const out = new Float32Array(ch); for (let i = s0; i < s1; i++) { if (i - s0 < ramp) out[i] *= 1 - (i - s0) / Math.max(1, ramp); else if (s1 - i < ramp) out[i] *= 1 - (s1 - i) / Math.max(1, ramp); else out[i] = 0; } return out; });
    loadNewPcmIntoStudio({ sampleRate: sr, length: pcm.length, duration: pcm.duration, channels: chs }, sourceTitle, false);
    showToast("🔇 تم كتم المحدد ✓");
  });
  $("btnAutoTrimSilence").addEventListener("click", () => {
    if (!pcm) return;
    const ch = pcm.channels[0], sr = pcm.sampleRate, th = 0.014;
    let a = 0; while (a < ch.length && Math.abs(ch[a]) < th) a++;
    let b = ch.length - 1; while (b > a && Math.abs(ch[b]) < th) b--;
    const pad = Math.floor(sr * 0.08); a = Math.max(0, a - pad); b = Math.min(ch.length, b + pad);
    if (a < Math.floor(sr * 0.12) && (ch.length - b) < Math.floor(sr * 0.12)) return showToast("لا يوجد صمت زائد ✓");
    keepOnlyRange(a / sr, b / sr);
  });
  $("btnApplyFade").addEventListener("click", () => {
    if (!pcm) return;
    pushUndo();
    const sr = pcm.sampleRate, fi = Math.min(Math.floor(sr * 0.6), Math.floor(pcm.length * 0.2)), fo = Math.min(Math.floor(sr * 1.0), Math.floor(pcm.length * 0.25));
    const chs = pcm.channels.map((ch) => { const out = new Float32Array(ch); for (let i = 0; i < fi; i++) out[i] *= i / Math.max(1, fi); for (let i = 0; i < fo; i++) out[out.length - 1 - i] *= i / Math.max(1, fo); return out; });
    loadNewPcmIntoStudio({ sampleRate: sr, length: pcm.length, duration: pcm.duration, channels: chs }, sourceTitle, false);
    showToast("🎚️ تم تطبيق التلاشي الناعم ✓");
  });
  $("btnAutoNormalize").addEventListener("click", () => {
    if (!pcm) return;
    let peak = 0; for (const ch of pcm.channels) for (let i = 0; i < ch.length; i += 2) { const v = Math.abs(ch[i]); if (v > peak) peak = v; }
    if (peak < 0.001) return showToast("الملف صامت.");
    const mult = Math.min(5, 0.94 / peak);
    if (Math.abs(mult - 1) < 0.04) return showToast("الصوت متوازن بالفعل ✓");
    pushUndo();
    const chs = pcm.channels.map((ch) => { const out = new Float32Array(ch.length); for (let i = 0; i < ch.length; i++) out[i] = Math.max(-0.98, Math.min(0.98, ch[i] * mult)); return out; });
    loadNewPcmIntoStudio({ sampleRate: pcm.sampleRate, length: pcm.length, duration: pcm.duration, channels: chs }, sourceTitle, false);
    showToast("🔊 تمت موازنة الصوت تلقائياً ✓");
  });
  $("btnUndoEdit").addEventListener("click", () => { if (!undoStack.length) return; const prev = undoStack.pop(); waveCursorSec = prev.cursor; loadNewPcmIntoStudio(prev.pcm, sourceTitle, false); showToast("↩️ تم التراجع ✓"); });
  $("btnResetOriginal").addEventListener("click", () => { if (!originalPcmBackup) return; undoStack.length = 0; waveCursorSec = 0; loadNewPcmIntoStudio(clonePcm(originalPcmBackup), sourceTitle, false); showToast("↺ تم استرجاع الملف الأصلي ✓"); });

  // ميكسر المطر والأجواء متعددة الطبقات + مشاهد جاهزة + خلفية مخصصة من الجهاز
  const AMB_SCENES = {
    rain_thunder: { rain: 24, thunder: 18, courtyard: 10 },
    soft_rain: { rain: 22 },
    fajr_mosque: { breeze: 18, courtyard: 14 },
    calm_ocean: { ocean: 22, courtyard: 8 },
    cozy_fire: { fireplace: 20, rain: 12 }
  };

  document.querySelectorAll("[data-amb-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const k = btn.dataset.ambToggle;
      ambEnabled[k] = !ambEnabled[k];
      syncAmbientTilesUI();
      if (isPlaying && pcm && !abBypass) startPlayback(waveCursorSec, pcm.duration);
      else if (isAmbientSoloPreview) { stopAmbientSoloPreview(); toggleAmbientSoloPreview(); }
    });
  });

  AMB_KEYS.forEach((k) => {
    $("ambVol_" + k)?.addEventListener("input", () => {
      if (!ambEnabled[k]) {
        ambEnabled[k] = true;
        syncAmbientTilesUI();
        if (isPlaying && pcm && !abBypass) startPlayback(waveCursorSec, pcm.duration);
      } else {
        syncAmbientTilesUI();
        updateAmbientGainsLive();
      }
    });
  });

  document.querySelectorAll("#ambScenePresets [data-ambscene]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const sc = AMB_SCENES[btn.dataset.ambscene] || {};
      AMB_KEYS.forEach((k) => {
        if (sc[k]) { ambEnabled[k] = true; $("ambVol_" + k).value = String(sc[k]); }
        else ambEnabled[k] = false;
      });
      syncAmbientTilesUI();
      if (isPlaying && pcm && !abBypass) startPlayback(waveCursorSec, pcm.duration);
      else if (isAmbientSoloPreview) { stopAmbientSoloPreview(); toggleAmbientSoloPreview(); }
      showToast("🌧️ تم تفعيل مشهد: " + btn.textContent.trim());
    });
  });

  $("btnPreviewAmbientOnly").addEventListener("click", toggleAmbientSoloPreview);
  $("btnClearAllAmbient").addEventListener("click", () => {
    AMB_KEYS.forEach((k) => { ambEnabled[k] = false; });
    customAmbBuffer = null; customAmbName = "";
    $("customAmbBadge").textContent = "لا يوجد ملف";
    $("btnRemoveCustomAmb").classList.add("hidden");
    stopAmbientSoloPreview();
    syncAmbientTilesUI();
    if (isPlaying && pcm) startPlayback(waveCursorSec, pcm.duration);
    showToast("🔇 تم إيقاف كل أصوات المطر والأجواء ✓");
  });

  $("btnPickCustomAmb").addEventListener("click", () => $("customAmbFileInput").click());
  $("customAmbFileInput").addEventListener("change", async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    e.target.value = "";
    showToast("⏳ جاري تجهيز ملف الخلفية الصوتية...");
    try {
      if (actx.state === "suspended") await actx.resume();
      customAmbBuffer = await actx.decodeAudioData(await f.arrayBuffer());
      customAmbName = f.name.replace(/\.[^.]+$/, "");
      $("customAmbBadge").textContent = customAmbName.slice(0, 20) + " ✓";
      $("btnRemoveCustomAmb").classList.remove("hidden");
      if (isPlaying && pcm && !abBypass) startPlayback(waveCursorSec, pcm.duration);
      showToast("✅ تم دمج خلفيتك الخاصة «" + customAmbName + "» مع الصوت ✓");
    } catch { showToast("تعذر قراءة ملف الخلفية — جرّب MP3 أو WAV."); }
  });
  $("btnRemoveCustomAmb").addEventListener("click", () => {
    customAmbBuffer = null; customAmbName = "";
    $("customAmbBadge").textContent = "لا يوجد ملف";
    $("btnRemoveCustomAmb").classList.add("hidden");
    if (isPlaying && pcm) startPlayback(waveCursorSec, pcm.duration);
  });
  $("customAmbVolSlider")?.addEventListener("input", () => { syncAmbientTilesUI(); updateAmbientGainsLive(); });
  $("fxAutoDuck")?.addEventListener("input", syncAmbientTilesUI);
  $("fxAutoDuck")?.addEventListener("change", () => { if (isPlaying && pcm && !abBypass) startPlayback(waveCursorSec, pcm.duration); });

  // ربط محرك الاستوديو الحقيقي بضغطة واحدة (v196)
  document.querySelectorAll("#ocStudioModes [data-oc-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedOcStudioMode = btn.dataset.ocMode || "pure_studio";
      document.querySelectorAll("#ocStudioModes [data-oc-mode]").forEach((b) => b.classList.toggle("active", b === btn));
    });
  });
  $("ocStudioStrength")?.addEventListener("input", (e) => {
    if ($("valOcStrength")) $("valOcStrength").textContent = e.target.value + "%";
  });
  $("btnRunRealStudioOneClick")?.addEventListener("click", runRealStudioOneClickEnhance);
  $("btnOcQuickPlay")?.addEventListener("click", () => {
    if (!pcm) return;
    toggleAbMode(false);
    startPlayback(0, pcm.duration);
  });
  $("btnOcQuickCompare")?.addEventListener("click", () => {
    if (!pcm) return;
    toggleAbMode(!abBypass);
    if (!isPlaying) startPlayback(waveCursorSec >= pcm.duration - 0.15 ? 0 : waveCursorSec, pcm.duration);
    showToast(abBypass ? "🔊 تسمع الآن: الصوت الأصلي (قبل)" : "✨ تسمع الآن: صوت الاستوديو المحسّن (بعد)");
  });
  $("btnOcQuickMp3")?.addEventListener("click", () => {
    switchStudioTab("export");
    $("btnExportMp3")?.click();
  });

  // STFT + Silence Compactor + Magic Enhance
  $("btnRunStftVocalIso").addEventListener("click", runRealStftVocalIsolation);
  $("btnCaptureNoiseSample").addEventListener("click", () => {
    if (!pcm) return showToast("حمّل الصوت أولاً.");
    if (selB <= selA + 0.15) return showToast("حدّد ثانية صامتة فيها الوشّ على الموجة بـ [A] و [B] أولاً.");
    capturedNoiseProfile = estimateNoiseProfile(pcm.channels[0], pcm.sampleRate, selA, selB);
    $("noiseProfileStatus").textContent = "بصمة مخصصة ✓";
    showToast("🎯 تم التقاط بصمة الضوضاء — اضغط «🧹 نظّف الضوضاء الآن» ✓");
  });
  $("btnRunStftDenoise").addEventListener("click", () => runRealStftNoiseReduction(null));
  $("btnRunSilenceCompactor").addEventListener("click", runSmartSilenceCompactor);
  $("btnOneClickMagicEnhance").addEventListener("click", async () => {
    if (!pcm) return showToast("سجّل صوتاً أو ارفع ملفاً أولاً.");
    await runRealStftNoiseReduction(0.62);
    applyFxToUI(PRESETS.studio_master);
    document.querySelectorAll("#fxPresetsStrip [data-preset]").forEach((b) => b.classList.toggle("active", b.dataset.preset === "studio_master"));
    switchStudioTab("master");
    showToast("✨ تم التحسين الشامل (تنظيف طيفي + محسّن الصوت + دفء استوديو) ✓");
  });

  // القوالب وحفظ قوالبي
  document.querySelectorAll("#fxPresetsStrip [data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#fxPresetsStrip [data-preset]").forEach((b) => b.classList.toggle("active", b === btn));
      applyFxToUI(PRESETS[btn.dataset.preset] || PRESETS.flat);
      if (isPlaying && pcm && !abBypass) startPlayback(waveCursorSec, pcm.duration);
      showToast("🎛️ تم تطبيق: " + btn.textContent.trim());
    });
  });
  $("btnSaveUserPreset").addEventListener("click", () => {
    const nm = prompt("اكتب اسماً لهذا القالب (مثال: تلاوتي الفجرية مع مطر):");
    if (!nm || !nm.trim()) return;
    const list = loadUserPresets();
    list.unshift({ name: nm.trim().slice(0, 24), fx: getFxState() });
    saveUserPresets(list);
    renderUserPresets();
    showToast("⭐ تم حفظ قالب «" + nm.trim() + "» في استوديوك ✓");
  });
  $("btnResetFx").addEventListener("click", () => {
    document.querySelectorAll("#fxPresetsStrip [data-preset]").forEach((b) => b.classList.toggle("active", b.dataset.preset === "flat"));
    applyFxToUI(PRESETS.flat);
    if (isPlaying && pcm) startPlayback(waveCursorSec, pcm.duration);
  });
  $("btnEqFlat").addEventListener("click", () => {
    ["eq80", "eq250", "eq1000", "eq3500", "eq10000"].forEach((id) => { $(id).value = "0"; });
    syncFxLabels(); updateLiveGraphParams();
  });

  ["fxEnhancer", "fxWarmth", "fxAir", "fxMaximizer", "fxDoubler", "fxOutsideMosque", "fxEchoMix", "fxEchoTime", "stftVocalStrength", "stftBassCut", "stftNoiseStrength", "silenceMinDurSlider", "fxNoiseGate", "fxHighPass", "fxDeEsser", "fxGain", "fxComp", "fxSpeed", "fxPitch", "fxReverbMix", "fxReverbDecay", "fxWidth", "eq80", "eq250", "eq1000", "eq3500", "eq10000"].forEach((id) => {
    $(id)?.addEventListener("input", () => { syncFxLabels(); updateLiveGraphParams(); });
  });
  ["fxNoiseGate", "fxWidth", "fxReverbRoom"].forEach((id) => {
    $(id)?.addEventListener("change", () => { syncFxLabels(); if (isPlaying && pcm && !abBypass) startPlayback(waveCursorSec, pcm.duration); });
  });
  $("mp3BitrateSelect")?.addEventListener("change", updateEstimatedExportSizes);

  // تصدير MP3 و WAV والفيديو والريلز والحفظ
  $("btnExportMp3").addEventListener("click", async () => {
    if (!pcm) return showToast("سجّل صوتاً أو ارفع ملفاً أولاً.");
    stopAmbientSoloPreview();
    const kbps = Number($("mp3BitrateSelect")?.value || 192);
    setProgress(true, 10, "🎛️ جاري معالجة الصوت والمطر والمؤثرات بجودة الاستوديو...");
    try {
      const rendered = await renderFullMasteredAudioBuffer();
      setProgress(true, 32, "🎵 جاري تجهيز مشفّر MP3 (" + kbps + " kbps)...");
      const mp3Blob = await encodeAudioBufferToMp3Blob(rendered, kbps, (p) => {
        setProgress(true, 35 + p * 63, "🎵 جاري تشفير MP3 (" + kbps + " kbps • " + Math.round(p * 100) + "%)...");
      });
      triggerDownloadBlob(mp3Blob, getExportBaseName() + "_" + kbps + "kbps.mp3");
      setProgress(true, 100, "✅ تم تنزيل ملف MP3 بنجاح ✓");
      showToast("🎵 تم تنزيل الصوت المحسّن بصيغة MP3 (" + kbps + " kbps) بنجاح ✓");
      setTimeout(() => setProgress(false), 1800);
    } catch {
      setProgress(false);
      showToast("تعذر تحميل مشفّر MP3 بدون إنترنت — يمكنك التنزيل فوراً بصيغة WAV النقية.");
    }
  });

  $("btnExportWav").addEventListener("click", async () => {
    if (!pcm) return showToast("سجّل صوتاً أو ارفع ملفاً أولاً.");
    stopAmbientSoloPreview();
    setProgress(true, 30, "🎛️ جاري معالجة الصوت والمطر والمؤثرات بجودة الاستوديو...");
    try {
      const rendered = await renderFullMasteredAudioBuffer();
      setProgress(true, 80, "💾 ترميز ملف WAV...");
      triggerDownloadBlob(encodeAudioBufferToWav(rendered), getExportBaseName() + "_mastered.wav");
      setProgress(true, 100, "✅ تم تنزيل WAV بنجاح ✓");
      showToast("⬇️ تم تنزيل الصوت المحسّن (WAV) ✓");
      setTimeout(() => setProgress(false), 1600);
    } catch { setProgress(false); showToast("حدث خطأ أثناء التصدير."); }
  });

  $("btnSendToReels").addEventListener("click", sendCurrentToReels);
  $("btnTopSendReels").addEventListener("click", sendCurrentToReels);
  $("btnExportMergedVideo").addEventListener("click", exportMergedVideoWithEnhancedAudio);

  $("btnSaveLocalTake").addEventListener("click", async () => {
    if (!pcm) return showToast("سجّل صوتاً أو ارفع ملفاً أولاً.");
    stopAmbientSoloPreview();
    setProgress(true, 45, "📌 جاري الحفظ في مكتبة تسجيلاتك...");
    try {
      const rendered = await renderFullMasteredAudioBuffer();
      const wav = encodeAudioBufferToWav(rendered);
      const db = await openStudioDb();
      await new Promise((res, rej) => {
        const tx = db.transaction("takes", "readwrite");
        tx.objectStore("takes").put({ id: "take_" + Date.now(), name: getExportBaseName(), duration: rendered.duration, blob: wav, ts: Date.now() });
        tx.oncomplete = res; tx.onerror = () => rej(tx.error);
      });
      setProgress(false);
      renderSavedTakesList();
      showToast("📌 تم حفظ التسجيل المحسّن في مكتبتك أوفلاين ✓");
    } catch { setProgress(false); showToast("تعذر الحفظ."); }
  });

  document.addEventListener("keydown", (e) => {
    const tag = (e.target?.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select") return;
    if (e.code === "Space") { e.preventDefault(); $("btnPlayToggle")?.click(); }
    else if (e.key.toLowerCase() === "m") { e.preventDefault(); toggleAbMode(!abBypass); }
    else if (e.key.toLowerCase() === "l") { e.preventDefault(); $("btnLoopToggle")?.click(); }
    else if (e.key.toLowerCase() === "k") { e.preventDefault(); $("btnAddMarker")?.click(); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); $("btnUndoEdit")?.click(); }
  });

  window.addEventListener("resize", () => { drawWaveform(); if (!isPlaying) drawLiveSpectrumAndMeters(true); });
  syncFxLabels();
  syncAmbientTilesUI();
  renderUserPresets();
  drawWaveform();
  drawLiveSpectrumAndMeters(true);
  populateMicDevices();
  renderSavedTakesList();
})();
