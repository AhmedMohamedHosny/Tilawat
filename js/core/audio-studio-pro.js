// js/core/audio-studio-pro.js — استوديو الهندسة الصوتية الاحترافي v193 (مع محرك STFT FFT حقيقي لعزل الموسيقى وتنظيف الضوضاء أوفلاين!)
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
    toastTimer = setTimeout(() => el.classList.add("hidden"), 3500);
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
  let capturedNoiseProfile = null; // Float32Array(N/2+1) لبصمة الضوضاء الطيفية
  const undoStack = [];
  let sourceTitle = "تسجيل_استوديو";

  let loadedVideoFile = null;
  let loadedVideoUrl = "";

  let waveCursorSec = 0;
  let waveZoomWindowSec = 30;
  let selA = 0;
  let selB = 0;
  let abBypass = false;

  let playSource = null;
  let playGraph = null;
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

  // ================= 1. محرك Radix-2 FFT + STFT الحقيقي (يعمل أوفلاين 100% بسرعة فائقة!) =================
  function buildFftTables(N) {
    const cosT = new Float32Array(N / 2);
    const sinT = new Float32Array(N / 2);
    for (let i = 0; i < N / 2; i++) {
      const ang = (-2 * Math.PI * i) / N;
      cosT[i] = Math.cos(ang);
      sinT[i] = Math.sin(ang);
    }
    const rev = new Uint32Array(N);
    const bits = Math.round(Math.log2(N));
    for (let i = 0; i < N; i++) {
      let x = i, r = 0;
      for (let b = 0; b < bits; b++) { r = (r << 1) | (x & 1); x >>= 1; }
      rev[i] = r;
    }
    const hann = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      hann[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (N - 1)));
    }
    return { N, cosT, sinT, rev, hann };
  }

  const FFT_2048 = buildFftTables(2048);

  function fftInPlace(re, im, tbl, inverse = false) {
    const N = tbl.N;
    const rev = tbl.rev;
    for (let i = 0; i < N; i++) {
      const j = rev[i];
      if (j > i) {
        let tr = re[i]; re[i] = re[j]; re[j] = tr;
        let ti = im[i]; im[i] = im[j]; im[j] = ti;
      }
    }
    const cosT = tbl.cosT, sinT = tbl.sinT;
    const sign = inverse ? -1 : 1;
    for (let len = 2; len <= N; len <<= 1) {
      const half = len >> 1;
      const step = N / len;
      for (let i = 0; i < N; i += len) {
        for (let k = 0; k < half; k++) {
          const idx = k * step;
          const wr = cosT[idx];
          const wi = sign * sinT[idx];
          const u = i + k;
          const v = u + half;
          const vr = re[v] * wr - im[v] * wi;
          const vi = re[v] * wi + im[v] * wr;
          re[v] = re[u] - vr;
          im[v] = im[u] - vi;
          re[u] += vr;
          im[u] += vi;
        }
      }
    }
    if (inverse) {
      const invN = 1 / N;
      for (let i = 0; i < N; i++) { re[i] *= invN; im[i] *= invN; }
    }
  }

  // استخراج بصمة الضوضاء الطيفية (Noise Spectrum Profile) إما من منطقة محددة [A←B] أو تلقائياً من أهدأ 12% من الإطارات
  function estimateNoiseProfile(leftCh, sr, fromSec = -1, toSec = -1) {
    const tbl = FFT_2048;
    const N = tbl.N;
    const hop = N >> 2; // 512
    const bins = (N >> 1) + 1;
    const re = new Float32Array(N);
    const im = new Float32Array(N);
    const profile = new Float32Array(bins);

    if (fromSec >= 0 && toSec > fromSec + 0.12) {
      const s0 = Math.max(0, Math.floor(fromSec * sr));
      const s1 = Math.min(leftCh.length - N, Math.floor(toSec * sr));
      let frames = 0;
      for (let pos = s0; pos <= s1; pos += hop) {
        for (let i = 0; i < N; i++) { re[i] = leftCh[pos + i] * tbl.hann[i]; im[i] = 0; }
        fftInPlace(re, im, tbl, false);
        for (let k = 0; k < bins; k++) profile[k] += Math.hypot(re[k], im[k]);
        frames++;
      }
      if (frames > 0) {
        for (let k = 0; k < bins; k++) profile[k] /= frames;
        return profile;
      }
    }

    // تقدير تلقائي ذكي من أهدأ 12% من إطارات الصوت
    const frameStarts = [];
    const energies = [];
    for (let pos = 0; pos + N <= leftCh.length; pos += hop * 2) {
      let e = 0;
      for (let i = 0; i < N; i += 8) e += leftCh[pos + i] * leftCh[pos + i];
      if (e > 1e-10) {
        frameStarts.push(pos);
        energies.push(e);
      }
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

  // ================= 2. المعالج الطيفي الفعلي لعزل الصوت البشري وإضعاف الموسيقى (STFT Coherence + Speech Formants + Background Attenuation) =================
  async function runRealStftVocalIsolation() {
    if (!pcm) return showToast("سجّل صوتاً أو ارفع ملف صوت/فيديو أولاً.");
    stopPlayback();

    const strength = Math.max(0.25, Math.min(1.0, Number($("stftVocalStrength")?.value || 80) / 100));
    const bassCutHz = Math.max(80, Math.min(260, Number($("stftBassCut")?.value || 135)));
    const sr = pcm.sampleRate;
    const len = pcm.length;
    const leftIn = pcm.channels[0];
    const rightIn = pcm.channels[1] || pcm.channels[0];

    // فحص هل الصوت ستيريو حقيقي أم مونو
    let diffEnergy = 0, sumEnergy = 1e-9;
    for (let i = 0; i < len; i += 32) {
      const d = leftIn[i] - rightIn[i];
      const s = leftIn[i] + rightIn[i];
      diffEnergy += d * d;
      sumEnergy += s * s;
    }
    const isRealStereo = (diffEnergy / sumEnergy) > 0.008;

    setProgress(true, 6, isRealStereo
      ? "🔇 تحليل طيفي ستيريو (L/R Phase Coherence + Speech Mask) لعزل الصوت البشري..."
      : "🔇 تحليل طيفي مونو (Speech Formant + Background Floor Attenuation) لإضعاف الموسيقى...");
    await new Promise((r) => setTimeout(r, 25));

    const tbl = FFT_2048;
    const N = tbl.N;
    const hop = N >> 2; // 512 (75% overlap for crystal-clear reconstruction)
    const bins = (N >> 1) + 1;
    const outArr = new Float32Array(len);
    const normArr = new Float32Array(len);

    const reL = new Float32Array(N), imL = new Float32Array(N);
    const reR = new Float32Array(N), imR = new Float32Array(N);
    const reM = new Float32Array(N), imM = new Float32Array(N);

    // تقدير أرضية الخلفية الموسيقية/الضوضاء
    const bgFloor = estimateNoiseProfile(leftIn, sr);
    const prevMask = new Float32Array(bins).fill(1);
    const runningFloor = new Float32Array(bgFloor);

    const lowBin = Math.floor((bassCutHz / sr) * N);
    const highBin = Math.floor((4800 / sr) * N);
    const topVoiceBin = Math.floor((7200 / sr) * N);
    const totalSteps = Math.max(1, Math.ceil((len - N) / hop));
    let step = 0;

    for (let pos = 0; pos + N <= len; pos += hop) {
      if (isRealStereo) {
        for (let i = 0; i < N; i++) {
          const w = tbl.hann[i];
          reL[i] = leftIn[pos + i] * w; imL[i] = 0;
          reR[i] = rightIn[pos + i] * w; imR[i] = 0;
        }
        fftInPlace(reL, imL, tbl, false);
        fftInPlace(reR, imR, tbl, false);
      } else {
        for (let i = 0; i < N; i++) {
          reL[i] = leftIn[pos + i] * tbl.hann[i]; imL[i] = 0;
        }
        fftInPlace(reL, imL, tbl, false);
      }

      for (let k = 0; k < bins; k++) {
        let mr, mi, stereoMask = 1.0;
        if (isRealStereo) {
          const lr = reL[k], li = imL[k];
          const rr = reR[k], ri = imR[k];
          mr = 0.5 * (lr + rr);
          mi = 0.5 * (li + ri);
          const sr2 = 0.5 * (lr - rr);
          const si2 = 0.5 * (li - ri);
          const midPow = mr * mr + mi * mi;
          const sidePow = sr2 * sr2 + si2 * si2;
          // قناع التماسك الطوري والستيريو (يعزل الصوت المتمركز ويضعّف الموسيقى المنتشرة بقوة!)
          const ratio = midPow / (midPow + sidePow * (1.2 + strength * 4.5) + 1e-12);
          stereoMask = Math.pow(Math.max(0, Math.min(1, ratio)), 0.75 + strength * 1.85);
        } else {
          mr = reL[k];
          mi = imL[k];
        }

        const mag = Math.hypot(mr, mi);
        // تحديث بطيء للأرضية الخلفية لالتقاط الموسيقى الثابتة وإضعافها حتى في المونو
        if (mag < runningFloor[k]) runningFloor[k] = runningFloor[k] * 0.85 + mag * 0.15;
        else runningFloor[k] = runningFloor[k] * 0.992 + mag * 0.008;

        const floorRef = Math.max(bgFloor[k] * 0.85, runningFloor[k]);
        const subGain = Math.max(0.06, 1 - (strength * 1.15 * floorRef) / (mag + 1e-9));

        // تصفية ترددات الطبول والبيس (<bassCutHz) والصنوج العالية (>4.8kHz) مع الحفاظ الكامل على وضوح الكلام والتلاوة
        let freqMask = 1.0;
        if (k < lowBin) {
          freqMask = Math.max(0.03, Math.pow(k / Math.max(1, lowBin), 2.4) * (1 - strength * 0.7));
        } else if (k > highBin) {
          const p = Math.min(1, (k - highBin) / Math.max(1, topVoiceBin - highBin));
          freqMask = Math.max(0.08, 1 - p * (0.55 + strength * 0.37));
        }

        const rawMask = Math.max(0.04, stereoMask * subGain * freqMask);
        // تنعيم زمني للقناع لمنع أي صوت معدني أو تقطيع
        const smoothMask = prevMask[k] * 0.32 + rawMask * 0.68;
        prevMask[k] = smoothMask;

        reM[k] = mr * smoothMask;
        imM[k] = mi * smoothMask;
        if (k > 0 && k < N - k) {
          reM[N - k] = reM[k];
          imM[N - k] = -imM[k];
        }
      }

      fftInPlace(reM, imM, tbl, true);
      for (let i = 0; i < N; i++) {
        const w = tbl.hann[i];
        outArr[pos + i] += reM[i] * w;
        normArr[pos + i] += w * w;
      }

      step++;
      if (step % 45 === 0) {
        setProgress(true, 8 + (step / totalSteps) * 86, "🔇 عزل الصوت البشري وإضعاف الموسيقى (" + Math.round((step / totalSteps) * 100) + "%)...");
        await new Promise((r) => setTimeout(r, 0));
      }
    }

    // موازنة إعادة البناء وتصحيح الذروة (Auto Gain Recovery)
    let peak = 0;
    for (let i = 0; i < len; i++) {
      const v = normArr[i] > 1e-6 ? (outArr[i] / normArr[i]) : leftIn[i];
      outArr[i] = v;
      const a = Math.abs(v);
      if (a > peak) peak = a;
    }
    if (peak > 0.01) {
      const gainRec = Math.min(3.0, 0.90 / peak);
      for (let i = 0; i < len; i++) outArr[i] = Math.max(-0.98, Math.min(0.98, outArr[i] * gainRec));
    }

    pushUndo();
    const outR = new Float32Array(outArr);
    loadNewPcmIntoStudio({ sampleRate: sr, length: len, duration: len / sr, channels: [outArr, outR] }, sourceTitle, false);
    setProgress(true, 100, "✅ تم عزل الصوت البشري وإضعاف الموسيقى على الموجة بنجاح ✓");
    showToast("✅ تم عزل الصوت وإضعاف الموسيقى — شغّل الآن وقارن بـ «الأصلي (قبل)» فوق الموجة ✓");
    setTimeout(() => setProgress(false), 1800);
  }

  // ================= 3. المعالج الطيفي الحقيقي لإزالة الضوضاء والوشّ (STFT Wiener Spectral Subtraction) =================
  async function runRealStftNoiseReduction(customStrength = null) {
    if (!pcm) return showToast("سجّل صوتاً أو ارفع ملفاً أولاً.");
    stopPlayback();

    const strength = customStrength !== null
      ? customStrength
      : Math.max(0.2, Math.min(1.0, Number($("stftNoiseStrength")?.value || 70) / 100));
    const sr = pcm.sampleRate;
    const len = pcm.length;
    const numCh = Math.min(2, pcm.channels.length);

    setProgress(true, 8, "🧹 تحليل بصمة الضوضاء والوشّ وإزالتها طيفياً (STFT Wiener)...");
    await new Promise((r) => setTimeout(r, 20));

    const tbl = FFT_2048;
    const N = tbl.N;
    const hop = N >> 2;
    const bins = (N >> 1) + 1;
    const noiseSpec = capturedNoiseProfile || estimateNoiseProfile(pcm.channels[0], sr);
    const alpha = 0.8 + strength * 2.1; // عامل الطرح الطيفي
    const floorMin = Math.max(0.03, 0.24 - strength * 0.19);

    const outChannels = [];
    const totalWork = numCh * Math.max(1, Math.ceil((len - N) / hop));
    let doneWork = 0;

    for (let c = 0; c < numCh; c++) {
      const inp = pcm.channels[c];
      const out = new Float32Array(len);
      const norm = new Float32Array(len);
      const re = new Float32Array(N), im = new Float32Array(N);
      const prevG = new Float32Array(bins).fill(1);

      for (let pos = 0; pos + N <= len; pos += hop) {
        for (let i = 0; i < N; i++) { re[i] = inp[pos + i] * tbl.hann[i]; im[i] = 0; }
        fftInPlace(re, im, tbl, false);

        for (let k = 0; k < bins; k++) {
          const mag = Math.hypot(re[k], im[k]);
          const nVal = noiseSpec[k] || 0;
          // Wiener gain with gentle oversubtraction + spectral floor
          const cleanMag = Math.max(mag * floorMin, mag - alpha * nVal);
          const rawG = mag > 1e-9 ? (cleanMag / mag) : floorMin;
          const g = prevG[k] * 0.35 + rawG * 0.65;
          prevG[k] = g;
          re[k] *= g;
          im[k] *= g;
          if (k > 0 && k < N - k) {
            re[N - k] = re[k];
            im[N - k] = -im[k];
          }
        }

        fftInPlace(re, im, tbl, true);
        for (let i = 0; i < N; i++) {
          const w = tbl.hann[i];
          out[pos + i] += re[i] * w;
          norm[pos + i] += w * w;
        }

        doneWork++;
        if (doneWork % 55 === 0) {
          setProgress(true, 10 + (doneWork / totalWork) * 86, "🧹 إزالة الضوضاء والهواء (" + Math.round((doneWork / totalWork) * 100) + "%)...");
          await new Promise((r) => setTimeout(r, 0));
        }
      }

      for (let i = 0; i < len; i++) {
        out[i] = norm[i] > 1e-6 ? Math.max(-0.99, Math.min(0.99, out[i] / norm[i])) : inp[i];
      }
      outChannels.push(out);
    }

    pushUndo();
    loadNewPcmIntoStudio({ sampleRate: sr, length: len, duration: len / sr, channels: outChannels }, sourceTitle, false);
    setProgress(true, 100, "✅ تم تنظيف الضوضاء والوشّ بنقاء تام ✓");
    showToast("🧹 تم تنظيف الضوضاء والهواء — شغّل وقارن بـ «الأصلي (قبل)» ✓");
    setTimeout(() => setProgress(false), 1600);
  }

  // ================= 4. القوالب وإعدادات المؤثرات الحية (DSP Rack) =================
  const PRESETS = {
    flat: { noiseGate: 0, highPass: 20, deEsser: 0, gain: 100, comp: 0, speed: 1, pitch: 0, room: "haram", reverbMix: 0, reverbDecay: 2.2, width: 100, eq: [0, 0, 0, 0, 0] },
    haram_makkah: { noiseGate: 18, highPass: 75, deEsser: 3.5, gain: 122, comp: 45, speed: 1, pitch: 0, room: "haram", reverbMix: 34, reverbDecay: 3.6, width: 130, eq: [2.5, 1.5, 0, 2.5, 2] },
    nabawi_madinah: { noiseGate: 18, highPass: 75, deEsser: 3, gain: 120, comp: 40, speed: 1, pitch: 0, room: "nabawi", reverbMix: 28, reverbDecay: 2.8, width: 125, eq: [2, 2, 0.5, 2, 1.5] },
    warm_studio: { noiseGate: 22, highPass: 85, deEsser: 4, gain: 128, comp: 55, speed: 1, pitch: 0, room: "studio", reverbMix: 14, reverbDecay: 1.2, width: 110, eq: [3, 2, -0.5, 3, 2] },
    broadcast: { noiseGate: 28, highPass: 95, deEsser: 4.5, gain: 135, comp: 70, speed: 1, pitch: 0, room: "studio", reverbMix: 6, reverbDecay: 0.8, width: 100, eq: [2.5, -1, 1.5, 4.5, 2.5] },
    clean_phone: { noiseGate: 40, highPass: 125, deEsser: 5.5, gain: 140, comp: 65, speed: 1, pitch: 0, room: "studio", reverbMix: 8, reverbDecay: 1.0, width: 100, eq: [-2, 1.5, 2, 4, -2] }
  };

  function getFxState() {
    return {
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
      ]
    };
  }

  function applyFxToUI(p) {
    if (!p) return;
    const setV = (id, v) => { const el = $(id); if (el) el.value = String(v); };
    setV("fxNoiseGate", p.noiseGate);
    setV("fxHighPass", p.highPass);
    setV("fxDeEsser", p.deEsser);
    setV("fxGain", p.gain);
    setV("fxComp", p.comp);
    setV("fxSpeed", p.speed);
    setV("fxPitch", p.pitch);
    setV("fxReverbRoom", p.room);
    setV("fxReverbMix", p.reverbMix);
    setV("fxReverbDecay", p.reverbDecay);
    setV("fxWidth", p.width);
    ["eq80", "eq250", "eq1000", "eq3500", "eq10000"].forEach((id, i) => setV(id, (p.eq || [0, 0, 0, 0, 0])[i]));
    syncFxLabels();
    updateLiveGraphParams();
  }

  function syncFxLabels() {
    const fx = getFxState();
    $("valStftVocalStr").textContent = ($("stftVocalStrength")?.value || 80) + "%";
    $("valStftBassCut").textContent = ($("stftBassCut")?.value || 135) + " Hz";
    $("valStftNoiseStr").textContent = ($("stftNoiseStrength")?.value || 70) + "%";
    $("valNoiseGate").textContent = fx.noiseGate + "%";
    $("valHighPass").textContent = fx.highPass + " Hz";
    $("valDeEsser").textContent = "-" + fx.deEsser + " dB";
    $("valGain").textContent = fx.gain + "%";
    $("valComp").textContent = fx.comp + "%";
    $("valSpeed").textContent = fx.speed.toFixed(2) + "x";
    $("valPitch").textContent = (fx.pitch > 0 ? "+" : "") + fx.pitch;
    $("valReverbMix").textContent = fx.reverbMix + "%";
    $("valReverbDecay").textContent = fx.reverbDecay.toFixed(1) + "s";
    $("valWidth").textContent = fx.width + "%";
    ["valEq80", "valEq250", "valEq1000", "valEq3500", "valEq10000"].forEach((id, i) => {
      const v = fx.eq[i];
      $(id).textContent = (v > 0 ? "+" : "") + v;
    });
  }

  function buildImpulseResponse(context, roomType, decaySec) {
    const key = context.sampleRate + "_" + roomType + "_" + decaySec.toFixed(1);
    if (irCache.has(key)) return irCache.get(key);
    const sr = context.sampleRate;
    const dur = Math.max(0.4, Math.min(5.0, decaySec));
    const len = Math.floor(sr * dur);
    const buf = context.createBuffer(2, len, sr);
    const preMs = roomType === "haram" ? 42 : (roomType === "nabawi" ? 30 : (roomType === "mosque" ? 18 : 8));
    const preN = Math.floor((preMs / 1000) * sr);
    const damp = roomType === "studio" ? 0.55 : (roomType === "haram" ? 0.25 : 0.35);

    for (let c = 0; c < 2; c++) {
      const ch = buf.getChannelData(c);
      let lp = 0;
      for (let i = preN; i < len; i++) {
        const t = (i - preN) / Math.max(1, len - preN);
        const env = Math.pow(1 - t, roomType === "haram" ? 2.1 : 2.8);
        lp = lp * (1 - damp) + (Math.random() * 2 - 1) * damp;
        ch[i] = lp * env * 0.72;
      }
      const taps = roomType === "haram" ? [0.028, 0.054, 0.089, 0.135] : [0.015, 0.032, 0.058];
      taps.forEach((sec, ti) => {
        const idx = Math.floor(sec * sr) + c * 37;
        if (idx < len) ch[idx] += (0.28 / (ti + 1));
      });
    }
    irCache.set(key, buf);
    return buf;
  }

  function buildProcessedInputBuffer(context, srcPcm, startSec, endSec, fx, bypass) {
    const sr = srcPcm.sampleRate;
    const s0 = Math.max(0, Math.floor(startSec * sr));
    const s1 = Math.min(srcPcm.length, Math.max(s0 + Math.floor(sr * 0.1), Math.floor(endSec * sr)));
    const len = s1 - s0;
    const out = context.createBuffer(2, len, sr);
    const leftIn = srcPcm.channels[0].subarray(s0, s1);
    const rightIn = (srcPcm.channels[1] || srcPcm.channels[0]).subarray(s0, s1);
    const outL = out.getChannelData(0);
    const outR = out.getChannelData(1);

    if (bypass) {
      outL.set(leftIn);
      outR.set(rightIn);
      return out;
    }

    const widthMul = Math.max(0, Math.min(1.6, (fx.width || 100) / 100));
    const gateAmt = Math.max(0, Math.min(1, (fx.noiseGate || 0) / 100));
    const gateThresh = gateAmt > 0 ? (0.004 + gateAmt * 0.042) : 0;

    for (let i = 0; i < len; i++) {
      const mid = (leftIn[i] + rightIn[i]) * 0.5;
      const side = (leftIn[i] - rightIn[i]) * 0.5;
      outL[i] = mid + side * widthMul;
      outR[i] = mid - side * widthMul;
    }

    if (gateThresh > 0) {
      const atk = 1 - Math.exp(-1 / (sr * 0.008));
      const rel = 1 - Math.exp(-1 / (sr * 0.085));
      let env = 0, gEnv = 1;
      for (let i = 0; i < len; i++) {
        const amp = Math.max(Math.abs(outL[i]), Math.abs(outR[i]));
        env = amp > env ? (env + (amp - env) * 0.25) : (env + (amp - env) * 0.003);
        const tgt = env >= gateThresh ? 1.0 : Math.max(0.03, (env / gateThresh) * 0.4);
        gEnv += (tgt - gEnv) * (tgt > gEnv ? atk : rel);
        outL[i] *= gEnv;
        outR[i] *= gEnv;
      }
    }
    return out;
  }

  function buildDspChain(context, destination, fx, bypass) {
    const input = context.createGain();
    if (bypass) {
      input.connect(destination);
      return { input, update: () => {} };
    }

    const hp = context.createBiquadFilter(); hp.type = "highpass";
    const eqFreqs = [80, 250, 1000, 3500, 10000];
    const eqTypes = ["lowshelf", "peaking", "peaking", "peaking", "highshelf"];
    const eqNodes = eqFreqs.map((f, i) => {
      const n = context.createBiquadFilter();
      n.type = eqTypes[i]; n.frequency.value = f; n.Q.value = 1.1;
      return n;
    });
    const deEsser = context.createBiquadFilter();
    deEsser.type = "peaking"; deEsser.frequency.value = 6500; deEsser.Q.value = 2.6;

    const comp = context.createDynamicsCompressor();
    const dryG = context.createGain();
    const wetG = context.createGain();
    const conv = context.createConvolver();
    const masterG = context.createGain();

    const limiter = context.createWaveShaper();
    const curve = new Float32Array(2048);
    for (let i = 0; i < 2048; i++) {
      const x = (i * 2) / 2048 - 1;
      curve[i] = Math.abs(x) < 0.85 ? x : Math.sign(x) * (0.85 + Math.tanh((Math.abs(x) - 0.85) * 3.2) * 0.13);
    }
    limiter.curve = curve; limiter.oversample = "2x";

    input.connect(hp);
    let cur = hp;
    eqNodes.forEach((n) => { cur.connect(n); cur = n; });
    cur.connect(deEsser);
    deEsser.connect(comp);
    comp.connect(dryG); dryG.connect(masterG);
    comp.connect(conv); conv.connect(wetG); wetG.connect(masterG);
    masterG.connect(limiter); limiter.connect(destination);

    let lastIrKey = "";
    const applyParams = (st) => {
      hp.frequency.value = st.highPass || 20;
      eqNodes.forEach((n, i) => { n.gain.value = (st.eq && st.eq[i]) || 0; });
      deEsser.gain.value = -(st.deEsser || 0);
      const cAmt = (st.comp || 0) / 100;
      comp.threshold.value = -6 - cAmt * 28; comp.knee.value = 18; comp.ratio.value = 1 + cAmt * 9;
      comp.attack.value = 0.008; comp.release.value = 0.18;

      const mix = (st.reverbMix || 0) / 100;
      dryG.gain.value = 1 - mix * 0.35;
      wetG.gain.value = mix;
      const irKey = st.room + "_" + st.reverbDecay.toFixed(1);
      if (irKey !== lastIrKey && mix > 0) {
        lastIrKey = irKey;
        conv.buffer = buildImpulseResponse(context, st.room, st.reverbDecay);
      }
      masterG.gain.value = Math.max(0.2, Math.min(3.2, (st.gain || 100) / 100));
    };

    applyParams(fx);
    return { input, update: applyParams };
  }

  function updateLiveGraphParams() {
    const fx = getFxState();
    if (playGraph && !abBypass) playGraph.update(fx);
    if (playSource && !abBypass) {
      try {
        playSource.playbackRate.value = fx.speed;
        if (playSource.detune) playSource.detune.value = fx.pitch;
      } catch {}
    }
  }

  // ================= 5. الموجة والتشغيل الحي (مع مقارنة أصلية حقيقية قبل STFT وبعد STFT!) =================
  function buildPeaks(obj, pRate = 50) {
    const ch = obj.channels[0];
    const total = Math.max(1, Math.floor(obj.duration * pRate));
    const step = Math.max(1, Math.floor(ch.length / total));
    const peaks = new Float32Array(total);
    for (let i = 0; i < total; i++) {
      let m = 0;
      const base = i * step;
      const lim = Math.min(ch.length, base + step);
      for (let k = base; k < lim; k += 6) {
        const v = Math.abs(ch[k] || 0);
        if (v > m) m = v;
      }
      peaks[i] = Math.min(1, m);
    }
    obj.peaks = peaks;
    obj.peaksRate = pRate;
  }

  function clonePcm(obj) {
    if (!obj || !obj.channels) return null;
    return {
      sampleRate: obj.sampleRate,
      length: obj.length,
      duration: obj.duration,
      channels: obj.channels.map((c) => new Float32Array(c))
    };
  }

  function pushUndo() {
    if (!pcm) return;
    undoStack.push({ pcm: clonePcm(pcm), cursor: waveCursorSec });
    if (undoStack.length > 8) undoStack.shift();
    syncEditorButtons();
  }

  function syncEditorButtons() {
    $("btnUndoEdit").disabled = undoStack.length === 0;
    $("btnResetOriginal").disabled = !originalPcmBackup || undoStack.length === 0;
    $("waveDurationBadge").textContent = pcm ? fmtTime(pcm.duration) : "00:00.0";
    $("selectionInfoTxt").textContent = (selB > selA + 0.05)
      ? ("المحدد: " + fmtTime(selA) + " ← " + fmtTime(selB) + " (" + (selB - selA).toFixed(1) + "ث)")
      : "اسحب الموجة أو حدّد [A ← B]";
  }

  function loadNewPcmIntoStudio(newPcm, titleLabel, resetHistory = true) {
    stopPlayback();
    pcm = newPcm;
    buildPeaks(pcm, 50);
    if (resetHistory) {
      originalPcmBackup = clonePcm(pcm);
      capturedNoiseProfile = null;
      if ($("noiseProfileStatus")) $("noiseProfileStatus").textContent = "تلقائي ذكي";
      undoStack.length = 0;
      sourceTitle = titleLabel || "ملف_صوتي";
      waveCursorSec = 0;
      waveZoomWindowSec = Math.max(8, Math.min(180, Math.ceil(pcm.duration * 1.05)));
    }
    selA = 0; selB = 0;
    waveCursorSec = Math.max(0, Math.min(pcm.duration, waveCursorSec));
    $("loadedSourceBadge").textContent = sourceTitle.slice(0, 26);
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
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.fillRect(0, H / 2, W, 1);

    const activeViewPcm = (abBypass && originalPcmBackup) ? originalPcmBackup : pcm;
    if (!activeViewPcm || !activeViewPcm.peaks) {
      if (activeViewPcm && !activeViewPcm.peaks) buildPeaks(activeViewPcm, 50);
      else {
        ctx.fillStyle = "rgba(245,241,232,0.5)";
        ctx.font = Math.round(13.5 * dpr) + "px 'IBM Plex Sans Arabic', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("سجّل بالمايك أو ارفع ملف صوت/فيديو من التبويب بالأسفل لعرض الموجة هنا", W / 2, H / 2 - 4);
        $("waveCursorTime").textContent = "00:00.0";
        return;
      }
    }

    const dur = activeViewPcm.duration;
    const win = waveZoomWindowSec;
    const minT = waveCursorSec - win / 2;
    const toX = (sec) => ((sec - minT) / win) * W;

    if (selB > selA + 0.04) {
      const rx1 = Math.max(0, toX(selA)), rx2 = Math.min(W, toX(selB));
      if (rx2 > rx1) {
        ctx.fillStyle = "rgba(239, 68, 68, 0.25)";
        ctx.fillRect(rx1, 0, rx2 - rx1, H);
      }
    }

    const bars = Math.floor(W / (3.4 * dpr));
    const bw = (W / bars) * 0.64;
    const pRate = activeViewPcm.peaksRate || 50;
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

    if (selB > selA + 0.04) {
      const drawTag = (sec, ch) => {
        const tx = toX(sec);
        if (tx < -16 * dpr || tx > W + 16 * dpr) return;
        ctx.fillStyle = "#ef4444";
        ctx.fillRect(tx - 1.5 * dpr, 0, 3 * dpr, H);
        const s = 19 * dpr;
        ctx.beginPath(); ctx.roundRect?.(tx - s / 2, 6 * dpr, s, s, 5 * dpr); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.font = "bold " + Math.round(10.5 * dpr) + "px sans-serif";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(ch, tx, 6 * dpr + s / 2);
        ctx.textBaseline = "alphabetic";
      };
      drawTag(selA, "A"); drawTag(selB, "B");
    }

    ctx.fillStyle = "#ef4444";
    ctx.fillRect(W / 2 - dpr, 0, 2.2 * dpr, H);
    $("waveCursorTime").textContent = fmtTime(waveCursorSec);
  }

  let dragging = false, dragMode = "cursor", dragX0 = 0, dragT0 = 0;
  const waveCv = $("studioWaveCanvas");
  waveCv.addEventListener("pointerdown", (e) => {
    if (!pcm) return;
    stopPlayback();
    const rect = waveCv.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const cw = rect.width || 320;
    const minT = waveCursorSec - waveZoomWindowSec / 2;
    const secToX = (s) => ((s - minT) / waveZoomWindowSec) * cw;
    dragMode = "cursor"; dragT0 = waveCursorSec;
    if (selB > selA + 0.04) {
      const dA = Math.abs(px - secToX(selA)), dB = Math.abs(px - secToX(selB));
      if (dA <= 18 && dA <= dB) { dragMode = "a"; dragT0 = selA; }
      else if (dB <= 18) { dragMode = "b"; dragT0 = selB; }
    }
    dragging = true; dragX0 = e.clientX;
    waveCv.setPointerCapture?.(e.pointerId);
  });
  waveCv.addEventListener("pointermove", (e) => {
    if (!dragging || !pcm) return;
    const cw = waveCv.clientWidth || 320;
    const dt = ((e.clientX - dragX0) / cw) * waveZoomWindowSec;
    if (dragMode === "cursor") waveCursorSec = Math.max(0, Math.min(pcm.duration, dragT0 - dt));
    else if (dragMode === "a") { selA = Math.max(0, Math.min(selB - 0.1, dragT0 + dt)); syncEditorButtons(); }
    else { selB = Math.max(selA + 0.1, Math.min(pcm.duration, dragT0 + dt)); syncEditorButtons(); }
    drawWaveform();
  });
  const endDrag = (e) => { if (!dragging) return; dragging = false; try { waveCv.releasePointerCapture?.(e.pointerId); } catch {} };
  waveCv.addEventListener("pointerup", endDrag);
  waveCv.addEventListener("pointercancel", endDrag);

  function syncPlayIcon() {
    $("btnPlayToggle").innerHTML = isPlaying
      ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>'
      : '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.14v14l11-7-11-7z"/></svg>';
  }

  function stopPlayback() {
    isPlaying = false;
    if (playSource) { try { playSource.stop(); playSource.disconnect(); } catch {} playSource = null; }
    playGraph = null;
    cancelAnimationFrame(playRaf); playRaf = null;
    const vid = $("loadedVideoPreview");
    if (vid && !vid.paused) { try { vid.pause(); } catch {} }
    syncPlayIcon();
  }

  async function startPlayback(startSec, endSec) {
    const srcPcm = (abBypass && originalPcmBackup) ? originalPcmBackup : pcm;
    if (!srcPcm) return showToast("سجّل صوتاً أو ارفع ملفاً أولاً.");
    stopPlayback();
    if (actx.state === "suspended") await actx.resume();

    const safeS = Math.max(0, Math.min(srcPcm.duration - 0.1, startSec));
    const safeE = Math.max(safeS + 0.15, Math.min(srcPcm.duration, endSec));
    const fx = getFxState();
    const buf = buildProcessedInputBuffer(actx, srcPcm, safeS, safeE, fx, abBypass);

    const src = actx.createBufferSource();
    src.buffer = buf;
    const rate = abBypass ? 1 : fx.speed;
    src.playbackRate.value = rate;
    if (src.detune) src.detune.value = abBypass ? 0 : fx.pitch;

    playGraph = buildDspChain(actx, actx.destination, fx, abBypass);
    src.connect(playGraph.input);
    src.start();

    playSource = src;
    isPlaying = true;
    playStartWall = performance.now();
    playOriginSec = safeS;
    playStopSec = safeE;
    playRateUsed = rate;
    syncPlayIcon();

    const vid = $("loadedVideoPreview");
    if (loadedVideoFile && vid && vid.readyState >= 2) {
      try { vid.currentTime = Math.min(vid.duration || safeS, safeS); vid.playbackRate = rate; vid.play().catch(() => {}); } catch {}
    }
    src.onended = () => { if (playSource === src) stopPlayback(); };

    const tick = () => {
      if (!isPlaying || playSource !== src) return;
      const cur = playOriginSec + ((performance.now() - playStartWall) / 1000) * playRateUsed;
      waveCursorSec = Math.min(srcPcm.duration, cur);
      drawWaveform();
      if (cur >= playStopSec - 0.03) { stopPlayback(); return; }
      playRaf = requestAnimationFrame(tick);
    };
    playRaf = requestAnimationFrame(tick);
  }

  // ================= 6. التسجيل + الاستيراد + القص + التصدير =================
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
    const cv = $("recLiveCanvas");
    if (!cv) return;
    const ctx = cv.getContext("2d");
    recSrcNode = actx.createMediaStreamSource(stream);
    recAnalyser = actx.createAnalyser();
    recAnalyser.fftSize = 1024;
    recSrcNode.connect(recAnalyser);
    const data = new Float32Array(recAnalyser.fftSize);

    const draw = () => {
      if (!isRecording) return;
      recRaf = requestAnimationFrame(draw);
      const dpr = window.devicePixelRatio || 1;
      const W = (cv.width = Math.max(240, Math.floor(cv.clientWidth * dpr)));
      const H = (cv.height = Math.max(46, Math.floor(cv.clientHeight * dpr)));
      ctx.clearRect(0, 0, W, H);
      recAnalyser.getFloatTimeDomainData(data);
      let peak = 0;
      for (let i = 0; i < data.length; i++) { const a = Math.abs(data[i]); if (a > peak) peak = a; }
      const db = peak > 0.0001 ? Math.round(20 * Math.log10(peak)) : -99;
      $("recPeakDbTxt").textContent = db > -90 ? (db + " dB" + (db >= -1 ? " ⚠️" : "")) : "-∞ dB";
      if (!isRecPaused) $("recTimerTxt").textContent = fmtTime((performance.now() - recStartWall - recPausedAccumMs) / 1000);

      const meterW = Math.min(W, peak * W * 1.15);
      const grad = ctx.createLinearGradient(0, 0, W, 0);
      grad.addColorStop(0, "rgba(16,185,129,0.28)");
      grad.addColorStop(0.75, "rgba(224,190,116,0.34)");
      grad.addColorStop(1, "rgba(239,68,68,0.45)");
      ctx.fillStyle = grad; ctx.fillRect(0, 0, meterW, H);

      ctx.strokeStyle = isRecPaused ? "#e0be74" : "#34d399";
      ctx.lineWidth = 1.8 * dpr; ctx.beginPath();
      const step = Math.max(1, Math.floor(data.length / 180));
      let x = 0, dx = W / (data.length / step);
      for (let i = 0; i < data.length; i += step) {
        const y = H / 2 + data[i] * H * 0.44;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        x += dx;
      }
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
    stopPlayback();
    try {
      if (actx.state === "suspended") await actx.resume();
      const devId = $("micDeviceSelect")?.value || "";
      const ns = Boolean($("optMicNoiseSuppress")?.checked);
      recStream = await navigator.mediaDevices.getUserMedia({
        audio: { deviceId: devId ? { exact: devId } : undefined, noiseSuppression: ns, echoCancellation: ns, autoGainControl: false }
      });
      populateMicDevices();
      if ($("optRecCountdown")?.checked) {
        const ov = $("recCountdownOverlay");
        ov.classList.remove("hidden");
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
        $("btnStartRec").classList.remove("hidden");
        $("btnPauseRec").classList.add("hidden");
        $("btnStopRec").classList.add("hidden");
        $("recStateBadge").textContent = "تم التسجيل ✓";

        const blob = new Blob(recChunks, { type: mediaRecorder.mimeType || "audio/webm" });
        if (blob.size < 400) return showToast("التسجيل فارغ أو قصير جداً.");
        try {
          const dec = await actx.decodeAudioData(await blob.arrayBuffer());
          const chs = [];
          for (let c = 0; c < dec.numberOfChannels; c++) chs.push(new Float32Array(dec.getChannelData(c)));
          detachLoadedVideo();
          loadNewPcmIntoStudio({ sampleRate: dec.sampleRate, length: dec.length, duration: dec.duration, channels: chs }, "تسجيل_" + new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }).replace(":", ""), true);
          switchStudioTab("clean");
          showToast("🎙️ تسجيلك جاهز! يمكنك الآن تنظيفه أو إضافة صدى الحرمين ✓");
        } catch { showToast("تعذر فك تشفير التسجيل."); }
      };

      mediaRecorder.start(250);
      isRecording = true; isRecPaused = false;
      recStartWall = performance.now(); recPausedAccumMs = 0;
      $("btnStartRec").classList.add("hidden");
      $("btnPauseRec").classList.remove("hidden");
      $("btnPauseRec").textContent = "⏸ إيقاف مؤقت";
      $("btnStopRec").classList.remove("hidden");
      $("recStateBadge").textContent = "🔴 جاري التسجيل...";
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
    stopPlayback();
    setProgress(true, 35, "⏳ جاري فك تشفير الملف واستخراج الموجة الصوتية...");
    try {
      if (actx.state === "suspended") await actx.resume();
      const dec = await actx.decodeAudioData(await file.arrayBuffer());
      const chs = [];
      for (let c = 0; c < dec.numberOfChannels; c++) chs.push(new Float32Array(dec.getChannelData(c)));

      if (file.type.startsWith("video/")) {
        detachLoadedVideo();
        loadedVideoFile = file;
        loadedVideoUrl = URL.createObjectURL(file);
        $("loadedVideoPreview").src = loadedVideoUrl;
        $("loadedVideoPreview").load();
        $("loadedVideoTitle").textContent = file.name;
        $("loadedVideoBar").classList.remove("hidden");
        $("btnExportMergedVideo").classList.remove("hidden");
      } else {
        detachLoadedVideo();
      }
      const cleanName = file.name.replace(/\.[^.]+$/, "");
      loadNewPcmIntoStudio({ sampleRate: dec.sampleRate, length: dec.length, duration: dec.duration, channels: chs }, cleanName, true);
      setProgress(false);
      switchStudioTab("clean");
      showToast("✅ تم تحميل «" + cleanName + "» (" + fmtTime(dec.duration) + ") — اختر العزل أو التنظيف الآن ✓");
    } catch {
      setProgress(false);
      showToast("تعذر قراءة هذا الملف — جرّب MP3 أو WAV أو MP4.");
    }
  }

  function removePcmRange(sSec, eSec) {
    if (!pcm) return showToast("حمّل ملفاً أو سجّل صوتك أولاً.");
    const sr = pcm.sampleRate;
    const s0 = Math.max(0, Math.min(pcm.length, Math.floor(sSec * sr)));
    const s1 = Math.max(s0, Math.min(pcm.length, Math.floor(eSec * sr)));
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
        for (let i = 0; i < xfade; i++) {
          const p = i / xfade;
          out[s0 - Math.floor(xfade / 2) + Math.floor(i / 2)] = ch[s0 - xfade + i] * (1 - p) + ch[s1 + i] * p;
        }
      }
      return out;
    });
    waveCursorSec = Math.max(0, Math.min(newLen / sr, s0 / sr));
    loadNewPcmIntoStudio({ sampleRate: sr, length: newLen, duration: newLen / sr, channels: chs }, sourceTitle, false);
    showToast("✂️ تم حذف " + (remLen / sr).toFixed(1) + "ث بسلاسة ✓");
  }

  function keepOnlyRange(sSec, eSec) {
    if (!pcm) return showToast("حمّل ملفاً أو سجّل صوتك أولاً.");
    const sr = pcm.sampleRate;
    const s0 = Math.max(0, Math.min(pcm.length, Math.floor(sSec * sr)));
    const s1 = Math.max(s0, Math.min(pcm.length, Math.floor(eSec * sr)));
    const newLen = s1 - s0;
    if (newLen < Math.floor(sr * 0.25)) return showToast("الجزء المحدد قصير جداً.");
    pushUndo();
    const chs = pcm.channels.map((ch) => new Float32Array(ch.subarray(s0, s1)));
    waveCursorSec = 0;
    loadNewPcmIntoStudio({ sampleRate: sr, length: newLen, duration: newLen / sr, channels: chs }, sourceTitle, false);
    showToast("🎯 تم الإبقاء على المحدد فقط (" + fmtTime(newLen / sr) + ") ✓");
  }

  async function renderFullMasteredAudioBuffer() {
    if (!pcm) throw new Error("NO_AUDIO");
    const fx = getFxState();
    const sr = pcm.sampleRate;
    const preBuf = buildProcessedInputBuffer(actx, pcm, 0, pcm.duration, fx, false);
    const rate = Math.max(0.5, Math.min(2, fx.speed || 1));
    const tailSec = fx.reverbMix > 0 ? Math.min(2.2, fx.reverbDecay * 0.55) : 0.05;
    const outFrames = Math.max(sr, Math.ceil(((pcm.duration / rate) + tailSec) * sr));

    const offCtx = new OfflineAudioContext(2, outFrames, sr);
    const src = offCtx.createBufferSource();
    src.buffer = preBuf;
    src.playbackRate.value = rate;
    if (src.detune) src.detune.value = fx.pitch || 0;
    const dsp = buildDspChain(offCtx, offCtx.destination, fx, false);
    src.connect(dsp.input);
    src.start(0);
    return await offCtx.startRendering();
  }

  function encodeAudioBufferToWav(audioBuf) {
    const numCh = Math.min(2, audioBuf.numberOfChannels);
    const sr = audioBuf.sampleRate;
    const len = audioBuf.length;
    const chData = [];
    for (let c = 0; c < numCh; c++) chData.push(audioBuf.getChannelData(c));
    const dataSize = len * numCh * 2;
    const ab = new ArrayBuffer(44 + dataSize);
    const dv = new DataView(ab);
    const wr = (off, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(off + i, s.charCodeAt(i)); };
    wr(0, "RIFF"); dv.setUint32(4, 36 + dataSize, true); wr(8, "WAVE");
    wr(12, "fmt "); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true);
    dv.setUint16(22, numCh, true); dv.setUint32(24, sr, true);
    dv.setUint32(28, sr * numCh * 2, true); dv.setUint16(32, numCh * 2, true); dv.setUint16(34, 16, true);
    wr(36, "data"); dv.setUint32(40, dataSize, true);
    let pos = 44;
    for (let i = 0; i < len; i++) {
      for (let c = 0; c < numCh; c++) {
        let s = chData[c][i] || 0;
        if (s > 1) s = 1; else if (s < -1) s = -1;
        dv.setInt16(pos, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
        pos += 2;
      }
    }
    return new Blob([ab], { type: "audio/wav" });
  }

  function triggerDownloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  async function exportMergedVideoWithEnhancedAudio() {
    if (!pcm || !loadedVideoFile || !loadedVideoUrl) return showToast("ارفع فيديو أولاً.");
    stopPlayback();
    setProgress(true, 15, "🎛️ تجهيز الصوت المحسّن للدمج مع الفيديو...");
    try {
      const masteredBuf = await renderFullMasteredAudioBuffer();
      setProgress(true, 35, "🎥 جاري دمج الصوت الجديد مع الفيديو...");
      if (actx.state === "suspended") await actx.resume();
      const vid = document.createElement("video");
      vid.src = loadedVideoUrl; vid.muted = true; vid.playsInline = true;
      await new Promise((res, rej) => { vid.onloadedmetadata = res; vid.onerror = rej; setTimeout(res, 5000); });
      const vw = Math.min(1280, vid.videoWidth || 720);
      const vh = Math.round(((vid.videoHeight || 1280) / (vid.videoWidth || 720)) * vw);
      const cv = document.createElement("canvas");
      cv.width = vw % 2 === 0 ? vw : vw - 1; cv.height = vh % 2 === 0 ? vh : vh - 1;
      const ctx = cv.getContext("2d");

      const dest = actx.createMediaStreamDestination();
      const aSrc = actx.createBufferSource(); aSrc.buffer = masteredBuf; aSrc.connect(dest);
      const stream = new MediaStream([...cv.captureStream(30).getVideoTracks(), ...dest.stream.getAudioTracks()]);
      const mime = ["video/mp4;codecs=avc1,mp4a.40.2", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"].find((t) => MediaRecorder.isTypeSupported(t)) || "video/webm";
      const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 5_000_000 });
      const chunks = [];
      rec.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunks.push(e.data); };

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
        rec.onstop = resolve;
        requestAnimationFrame(step);
      });

      const ext = mime.includes("mp4") ? "mp4" : "webm";
      triggerDownloadBlob(new Blob(chunks, { type: mime }), sourceTitle + "_enhanced." + ext);
      setProgress(true, 100, "✅ تم تنزيل الفيديو بالصوت المحسّن ✓");
      showToast("🎥 تم تنزيل الفيديو بالصوت المحسّن بنجاح ✓");
      setTimeout(() => setProgress(false), 1800);
    } catch {
      setProgress(false);
      showToast("تعذر دمج الفيديو — يمكنك تنزيل الصوت WAV.");
    }
  }

  // IndexedDB
  const DB_NAME = "tilawat-audio-studio-db-v1";
  function openStudioDb() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains("takes")) req.result.createObjectStore("takes", { keyPath: "id" });
        if (!req.result.objectStoreNames.contains("handoff")) req.result.createObjectStore("handoff");
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function sendCurrentToReels() {
    if (!pcm) return showToast("سجّل صوتاً أو ارفع ملفاً أولاً.");
    setProgress(true, 35, "🎬 جاري تجهيز الصوت المحسّن لإرساله لصانع الريلز الحر...");
    try {
      const rendered = await renderFullMasteredAudioBuffer();
      const wav = encodeAudioBufferToWav(rendered);
      const db = await openStudioDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction("handoff", "readwrite");
        tx.objectStore("handoff").put({ blob: wav, name: sourceTitle + "_mastered.wav", ts: Date.now() }, "latest_reels_audio");
        tx.oncomplete = resolve; tx.onerror = () => reject(tx.error);
      });
      setProgress(true, 100, "✅ جاري فتح صانع الريلز...");
      window.location.href = "reels-pro-studio.html?fromAudioStudio=1";
    } catch {
      setProgress(false);
      showToast("تعذر الإرسال — يمكنك تنزيل الصوت WAV ورفعه يدوياً.");
    }
  }

  async function renderSavedTakesList() {
    try {
      const db = await openStudioDb();
      const items = await new Promise((resolve) => {
        const tx = db.transaction("takes", "readonly");
        const req = tx.objectStore("takes").getAll();
        req.onsuccess = () => resolve((req.result || []).sort((a, b) => (b.ts || 0) - (a.ts || 0)));
        req.onerror = () => resolve([]);
      });
      $("savedTakesCount").textContent = items.length + " تسجيل";
      const box = $("savedTakesList");
      if (!items.length) {
        box.innerHTML = '<div style="font-size:0.8rem;color:var(--muted);">لم تحفظ أي تسجيل بعد.</div>';
        return;
      }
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
      box.querySelectorAll("[data-load-take]").forEach((b) => {
        b.onclick = () => {
          const it = items.find((x) => x.id === b.dataset.loadTake);
          if (it?.blob) importMediaFile(new File([it.blob], it.name + ".wav", { type: "audio/wav" }));
        };
      });
      box.querySelectorAll("[data-dl-take]").forEach((b) => {
        b.onclick = () => { const it = items.find((x) => x.id === b.dataset.dlTake); if (it?.blob) triggerDownloadBlob(it.blob, it.name + ".wav"); };
      });
      box.querySelectorAll("[data-del-take]").forEach((b) => {
        b.onclick = async () => {
          const db2 = await openStudioDb();
          const tx = db2.transaction("takes", "readwrite");
          tx.objectStore("takes").delete(b.dataset.delTake);
          tx.oncomplete = () => { renderSavedTakesList(); showToast("تم حذف التسجيل."); };
        };
      });
    } catch {}
  }

  // ================= 7. التبويبات وربط جميع الأزرار =================
  function switchStudioTab(tabName) {
    document.querySelectorAll("#studioTabsBar [data-st-tab]").forEach((b) => {
      b.classList.toggle("active", b.dataset.stTab === tabName);
    });
    document.querySelectorAll(".as-pane").forEach((p) => {
      p.classList.toggle("active", p.id === "pane-" + tabName);
    });
  }
  document.querySelectorAll("#studioTabsBar [data-st-tab]").forEach((b) => {
    b.addEventListener("click", () => switchStudioTab(b.dataset.stTab));
  });

  $("btnToggleTheme").addEventListener("click", () => {
    const order = ["dark", "amoled", "light"];
    const cur = document.documentElement.getAttribute("data-theme") || "dark";
    const next = order[(order.indexOf(cur) + 1) % order.length];
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("site_theme", next);
  });

  $("btnStartRec").addEventListener("click", startMicRecording);
  $("btnPauseRec").addEventListener("click", () => {
    if (!mediaRecorder || !isRecording) return;
    if (!isRecPaused && mediaRecorder.state === "recording") {
      mediaRecorder.pause(); isRecPaused = true; recPauseWall = performance.now();
      $("btnPauseRec").textContent = "▶ استكمال"; $("recStateBadge").textContent = "⏸ متوقف";
    } else if (isRecPaused && mediaRecorder.state === "paused") {
      recPausedAccumMs += (performance.now() - recPauseWall);
      mediaRecorder.resume(); isRecPaused = false;
      $("btnPauseRec").textContent = "⏸ إيقاف مؤقت"; $("recStateBadge").textContent = "🔴 جاري التسجيل...";
    }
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
  $("btnPlaySelection").addEventListener("click", () => {
    if (!pcm || selB <= selA + 0.08) return showToast("حدّد [A←B] أولاً.");
    startPlayback(selA, selB);
  });
  $("btnWaveZoomIn").addEventListener("click", () => { waveZoomWindowSec = Math.max(4, waveZoomWindowSec * 0.65); drawWaveform(); });
  $("btnWaveZoomOut").addEventListener("click", () => { waveZoomWindowSec = Math.min(300, waveZoomWindowSec * 1.45); drawWaveform(); });

  $("btnAbProcessed").addEventListener("click", () => {
    abBypass = false;
    $("btnAbProcessed").classList.add("active"); $("btnAbOriginal").classList.remove("active");
    drawWaveform();
    if (isPlaying && pcm) startPlayback(waveCursorSec, pcm.duration);
  });
  $("btnAbOriginal").addEventListener("click", () => {
    abBypass = true;
    $("btnAbOriginal").classList.add("active"); $("btnAbProcessed").classList.remove("active");
    drawWaveform();
    if (isPlaying && originalPcmBackup) startPlayback(waveCursorSec, originalPcmBackup.duration);
  });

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
    const sr = pcm.sampleRate, s0 = Math.floor(selA * sr), s1 = Math.floor(selB * sr);
    const ramp = Math.min(Math.floor(sr * 0.015), Math.floor((s1 - s0) / 3));
    const chs = pcm.channels.map((ch) => {
      const out = new Float32Array(ch);
      for (let i = s0; i < s1; i++) {
        if (i - s0 < ramp) out[i] *= 1 - (i - s0) / Math.max(1, ramp);
        else if (s1 - i < ramp) out[i] *= 1 - (s1 - i) / Math.max(1, ramp);
        else out[i] = 0;
      }
      return out;
    });
    loadNewPcmIntoStudio({ sampleRate: sr, length: pcm.length, duration: pcm.duration, channels: chs }, sourceTitle, false);
    showToast("🔇 تم كتم المحدد ✓");
  });
  $("btnAutoTrimSilence").addEventListener("click", () => {
    if (!pcm) return;
    const ch = pcm.channels[0], sr = pcm.sampleRate, th = 0.014;
    let a = 0; while (a < ch.length && Math.abs(ch[a]) < th) a++;
    let b = ch.length - 1; while (b > a && Math.abs(ch[b]) < th) b--;
    const pad = Math.floor(sr * 0.08);
    a = Math.max(0, a - pad); b = Math.min(ch.length, b + pad);
    if (a < Math.floor(sr * 0.12) && (ch.length - b) < Math.floor(sr * 0.12)) return showToast("لا يوجد صمت زائد ✓");
    keepOnlyRange(a / sr, b / sr);
  });
  $("btnApplyFade").addEventListener("click", () => {
    if (!pcm) return;
    pushUndo();
    const sr = pcm.sampleRate;
    const fi = Math.min(Math.floor(sr * 0.6), Math.floor(pcm.length * 0.2));
    const fo = Math.min(Math.floor(sr * 1.0), Math.floor(pcm.length * 0.25));
    const chs = pcm.channels.map((ch) => {
      const out = new Float32Array(ch);
      for (let i = 0; i < fi; i++) out[i] *= i / Math.max(1, fi);
      for (let i = 0; i < fo; i++) out[out.length - 1 - i] *= i / Math.max(1, fo);
      return out;
    });
    loadNewPcmIntoStudio({ sampleRate: sr, length: pcm.length, duration: pcm.duration, channels: chs }, sourceTitle, false);
    showToast("🎚️ تم تطبيق التلاشي الناعم ✓");
  });
  $("btnAutoNormalize").addEventListener("click", () => {
    if (!pcm) return;
    let peak = 0;
    for (const ch of pcm.channels) for (let i = 0; i < ch.length; i += 2) { const v = Math.abs(ch[i]); if (v > peak) peak = v; }
    if (peak < 0.001) return showToast("الملف صامت.");
    const mult = Math.min(5, 0.94 / peak);
    if (Math.abs(mult - 1) < 0.04) return showToast("الصوت متوازن بالفعل ✓");
    pushUndo();
    const chs = pcm.channels.map((ch) => {
      const out = new Float32Array(ch.length);
      for (let i = 0; i < ch.length; i++) out[i] = Math.max(-0.98, Math.min(0.98, ch[i] * mult));
      return out;
    });
    loadNewPcmIntoStudio({ sampleRate: pcm.sampleRate, length: pcm.length, duration: pcm.duration, channels: chs }, sourceTitle, false);
    showToast("🔊 تمت موازنة الصوت تلقائياً ✓");
  });
  $("btnUndoEdit").addEventListener("click", () => {
    if (!undoStack.length) return;
    const prev = undoStack.pop();
    waveCursorSec = prev.cursor;
    loadNewPcmIntoStudio(prev.pcm, sourceTitle, false);
    showToast("↩️ تم التراجع عن آخر تعديل ✓");
  });
  $("btnResetOriginal").addEventListener("click", () => {
    if (!originalPcmBackup) return;
    undoStack.length = 0; waveCursorSec = 0;
    loadNewPcmIntoStudio(clonePcm(originalPcmBackup), sourceTitle, false);
    showToast("↺ تم استرجاع الملف الأصلي بالكامل ✓");
  });

  // أزرار محرك STFT الحقيقي لعزل الموسيقى والضوضاء + Magic Enhance
  $("btnRunStftVocalIso").addEventListener("click", runRealStftVocalIsolation);
  $("btnCaptureNoiseSample").addEventListener("click", () => {
    if (!pcm) return showToast("حمّل الصوت أولاً.");
    if (selB <= selA + 0.15) return showToast("حدّد ثانية صامتة فيها الوشّ على الموجة بـ [A] و [B] أولاً.");
    capturedNoiseProfile = estimateNoiseProfile(pcm.channels[0], pcm.sampleRate, selA, selB);
    $("noiseProfileStatus").textContent = "بصمة مخصصة ✓";
    showToast("🎯 تم التقاط بصمة الضوضاء بنجاح — اضغط الآن «🧹 نظّف الضوضاء» ✓");
  });
  $("btnRunStftDenoise").addEventListener("click", () => runRealStftNoiseReduction(null));
  $("btnOneClickMagicEnhance").addEventListener("click", async () => {
    if (!pcm) return showToast("سجّل صوتاً أو ارفع ملفاً أولاً.");
    await runRealStftNoiseReduction(0.65);
    applyFxToUI(PRESETS.warm_studio);
    document.querySelectorAll("#fxPresetsStrip [data-preset]").forEach((b) => b.classList.toggle("active", b.dataset.preset === "warm_studio"));
    showToast("✨ تم التحسين الشامل (تنظيف طيفي + دفء استوديو + موازنة) — اضغط تشغيل للاستماع ✓");
  });

  document.querySelectorAll("#fxPresetsStrip [data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#fxPresetsStrip [data-preset]").forEach((b) => b.classList.toggle("active", b === btn));
      applyFxToUI(PRESETS[btn.dataset.preset] || PRESETS.flat);
      if (isPlaying && pcm && !abBypass) startPlayback(waveCursorSec, pcm.duration);
      showToast("🎛️ تم تطبيق: " + btn.textContent.trim());
    });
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

  ["stftVocalStrength", "stftBassCut", "stftNoiseStrength", "fxNoiseGate", "fxHighPass", "fxDeEsser", "fxGain", "fxComp", "fxSpeed", "fxPitch", "fxReverbMix", "fxReverbDecay", "fxWidth", "eq80", "eq250", "eq1000", "eq3500", "eq10000"].forEach((id) => {
    $(id)?.addEventListener("input", () => { syncFxLabels(); updateLiveGraphParams(); });
  });
  ["fxNoiseGate", "fxWidth", "fxReverbRoom"].forEach((id) => {
    $(id)?.addEventListener("change", () => { if (isPlaying && pcm && !abBypass) startPlayback(waveCursorSec, pcm.duration); });
  });

  $("btnExportWav").addEventListener("click", async () => {
    if (!pcm) return showToast("سجّل صوتاً أو ارفع ملفاً أولاً.");
    setProgress(true, 30, "🎛️ جاري تصدير الصوت المحسّن بجودة الاستوديو...");
    try {
      const rendered = await renderFullMasteredAudioBuffer();
      setProgress(true, 80, "💾 ترميز WAV...");
      triggerDownloadBlob(encodeAudioBufferToWav(rendered), sourceTitle + "_mastered.wav");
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
    setProgress(true, 45, "📌 جاري الحفظ في مكتبة تسجيلاتك...");
    try {
      const rendered = await renderFullMasteredAudioBuffer();
      const wav = encodeAudioBufferToWav(rendered);
      const db = await openStudioDb();
      await new Promise((res, rej) => {
        const tx = db.transaction("takes", "readwrite");
        tx.objectStore("takes").put({ id: "take_" + Date.now(), name: sourceTitle, duration: rendered.duration, blob: wav, ts: Date.now() });
        tx.oncomplete = res; tx.onerror = () => rej(tx.error);
      });
      setProgress(false);
      renderSavedTakesList();
      showToast("📌 تم حفظ التسجيل المحسّن في مكتبتك أوفلاين ✓");
    } catch { setProgress(false); showToast("تعذر الحفظ."); }
  });

  window.addEventListener("resize", drawWaveform);
  syncFxLabels();
  drawWaveform();
  populateMicDevices();
  renderSavedTakesList();
})();
