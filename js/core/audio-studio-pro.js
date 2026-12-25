// js/core/audio-studio-pro.js — محرك استوديو الهندسة الصوتية وتسجيل التلاوات الاحترافي (v192)
(function () {
  "use strict";

  // تطبيق ثيم المنصة المحفوظ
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
    toastTimer = setTimeout(() => el.classList.add("hidden"), 3400);
  }

  function fmtTime(sec) {
    const s = Math.max(0, Number(sec) || 0);
    const m = Math.floor(s / 60);
    const r = (s % 60).toFixed(1).padStart(4, "0");
    return String(m).padStart(2, "0") + ":" + r;
  }

  // ================= الحالة الرئيسية للمشروع الصوتي =================
  let pcm = null; // { sampleRate, length, duration, channels: Float32Array[], peaks: Float32Array, peaksRate: 50 }
  let originalPcmBackup = null;
  const undoStack = [];
  let sourceTitle = "تسجيل_استوديو";

  // حالة الفيديو المرفق (لو المستخدم رفع فيديو عشان نرجّع عليه الصوت المحسّن!)
  let loadedVideoFile = null;
  let loadedVideoUrl = "";

  // حالة الموجة والتحديد [A <- B]
  let waveCursorSec = 0;
  let waveZoomWindowSec = 30;
  let selA = 0;
  let selB = 0;
  let abBypass = false; // false = الصوت المحسّن, true = الأصلي قبل التعديل

  // حالة التشغيل المباشر بالـ Web Audio Graph
  let playSource = null;
  let playGraph = null;
  let playStartWall = 0;
  let playOriginSec = 0;
  let playStopSec = 0;
  let playRateUsed = 1;
  let playRaf = null;
  let isPlaying = false;

  // حالة التسجيل من المايك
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

  // كاش استجابة الصدى (Reverb Impulse Response)
  const irCache = new Map();

  // ================= 1. إعدادات المؤثرات والقوالب الجاهزة =================
  const PRESETS = {
    flat: { vocalIso: 0, noiseGate: 0, highPass: 20, deEsser: 0, gain: 100, comp: 0, speed: 1, pitch: 0, room: "haram", reverbMix: 0, reverbDecay: 2.2, width: 100, eq: [0, 0, 0, 0, 0] },
    haram_makkah: { vocalIso: 0, noiseGate: 18, highPass: 75, deEsser: 3.5, gain: 120, comp: 45, speed: 1, pitch: 0, room: "haram", reverbMix: 34, reverbDecay: 3.6, width: 130, eq: [2.5, 1.5, 0, 2.5, 2] },
    nabawi_madinah: { vocalIso: 0, noiseGate: 18, highPass: 75, deEsser: 3, gain: 118, comp: 40, speed: 1, pitch: 0, room: "nabawi", reverbMix: 28, reverbDecay: 2.8, width: 125, eq: [2, 2, 0.5, 2, 1.5] },
    warm_studio: { vocalIso: 0, noiseGate: 22, highPass: 85, deEsser: 4, gain: 125, comp: 55, speed: 1, pitch: 0, room: "studio", reverbMix: 14, reverbDecay: 1.2, width: 110, eq: [3, 2, -0.5, 3, 2] },
    broadcast: { vocalIso: 0, noiseGate: 28, highPass: 95, deEsser: 4.5, gain: 135, comp: 70, speed: 1, pitch: 0, room: "studio", reverbMix: 6, reverbDecay: 0.8, width: 100, eq: [2.5, -1, 1.5, 4.5, 2.5] },
    clean_phone: { vocalIso: 15, noiseGate: 42, highPass: 130, deEsser: 6, gain: 140, comp: 65, speed: 1, pitch: 0, room: "studio", reverbMix: 8, reverbDecay: 1.0, width: 100, eq: [-2, 1.5, 2, 4, -2] },
    vocal_isolate: { vocalIso: 92, noiseGate: 36, highPass: 140, deEsser: 3, gain: 145, comp: 55, speed: 1, pitch: 0, room: "studio", reverbMix: 6, reverbDecay: 0.9, width: 65, eq: [-5, 1, 3.5, 4.5, -4] }
  };

  function getFxState() {
    return {
      vocalIso: Number($("fxVocalIso")?.value || 0),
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
    setV("fxVocalIso", p.vocalIso);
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
    const eqIds = ["eq80", "eq250", "eq1000", "eq3500", "eq10000"];
    (p.eq || [0, 0, 0, 0, 0]).forEach((v, i) => setV(eqIds[i], v));
    syncFxLabels();
    updateLiveGraphParams();
  }

  function syncFxLabels() {
    const fx = getFxState();
    $("valVocalIso").textContent = fx.vocalIso + "%";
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
    const eqValIds = ["valEq80", "valEq250", "valEq1000", "valEq3500", "valEq10000"];
    fx.eq.forEach((v, i) => {
      $(eqValIds[i]).textContent = (v > 0 ? "+" : "") + v + " dB";
    });
  }

  // ================= 2. توليد استجابة صدى المساجد والاستوديو (Convolution IR) أوفلاين =================
  function buildImpulseResponse(context, roomType, decaySec) {
    const key = context.sampleRate + "_" + roomType + "_" + decaySec.toFixed(1);
    if (irCache.has(key)) return irCache.get(key);
    const sr = context.sampleRate;
    const dur = Math.max(0.4, Math.min(5.0, decaySec));
    const len = Math.floor(sr * dur);
    const buf = context.createBuffer(2, len, sr);
    const preDelayMs = roomType === "haram" ? 42 : (roomType === "nabawi" ? 30 : (roomType === "mosque" ? 18 : 8));
    const preSamples = Math.floor((preDelayMs / 1000) * sr);
    const dampCoeff = roomType === "studio" ? 0.55 : (roomType === "haram" ? 0.25 : 0.35);

    for (let c = 0; c < 2; c++) {
      const ch = buf.getChannelData(c);
      let lp = 0;
      for (let i = preSamples; i < len; i++) {
        const t = (i - preSamples) / Math.max(1, len - preSamples);
        const env = Math.pow(1 - t, roomType === "haram" ? 2.1 : 2.8);
        const white = (Math.random() * 2 - 1);
        lp = lp * (1 - dampCoeff) + white * dampCoeff;
        ch[i] = lp * env * 0.72;
      }
      // انعكاسات مبكرة لقبة المسجد لإحساس واقعي فخم
      const taps = roomType === "haram" ? [0.028, 0.054, 0.089, 0.135] : [0.015, 0.032, 0.058];
      taps.forEach((sec, ti) => {
        const idx = Math.floor(sec * sr) + c * 37;
        if (idx < len) ch[idx] += (0.28 / (ti + 1));
      });
    }
    irCache.set(key, buf);
    return buf;
  }

  // ================= 3. معالج العزل البشري وبوابة الضوضاء (PCM Pre-Processing) =================
  // يطبّق Mid/Side Center Extraction لتقليل الموسيقى الستيريو + بوابة الضوضاء الناعمة في السكتات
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

    const iso = Math.max(0, Math.min(1, (fx.vocalIso || 0) / 100));
    const widthMul = Math.max(0, Math.min(1.6, (fx.width || 100) / 100));
    const gateAmt = Math.max(0, Math.min(1, (fx.noiseGate || 0) / 100));
    const gateThresh = gateAmt > 0 ? (0.004 + gateAmt * 0.042) : 0;

    // 1) Mid/Side Stereo Vocal Isolation & Width
    for (let i = 0; i < len; i++) {
      const L = leftIn[i];
      const R = rightIn[i];
      const mid = (L + R) * 0.5;
      const side = (L - R) * 0.5;
      // عند تفعيل عزل الصوت البشري نُضعف قناة الجوانب (الموسيقى الستيريو) ونركز الصوت في المنتصف
      const sideGain = widthMul * (1 - iso * 0.94);
      outL[i] = mid + side * sideGain;
      outR[i] = mid - side * sideGain;
    }

    // 2) Smooth Envelope Noise Gate (إزالة وشّ المايك والهواء في سكتات النفس)
    if (gateThresh > 0) {
      const attack = 1 - Math.exp(-1 / (sr * 0.008));
      const release = 1 - Math.exp(-1 / (sr * 0.085));
      let env = 0;
      let gainEnv = 1;
      for (let i = 0; i < len; i++) {
        const amp = Math.max(Math.abs(outL[i]), Math.abs(outR[i]));
        env = amp > env ? (env + (amp - env) * 0.25) : (env + (amp - env) * 0.003);
        const target = env >= gateThresh ? 1.0 : Math.max(0.04, (env / gateThresh) * 0.45);
        const coeff = target > gainEnv ? attack : release;
        gainEnv += (target - gainEnv) * coeff;
        outL[i] *= gainEnv;
        outR[i] *= gainEnv;
      }
    }

    return out;
  }

  // بناء سلسلة Web Audio DSP كاملة (تُستخدم في التشغيل المباشر وفي التصدير الأوفلاين بدقة 100% متطابقة)
  function buildDspChain(context, destination, fx, bypass) {
    const input = context.createGain();
    if (bypass) {
      input.connect(destination);
      return { input, update: () => {} };
    }

    const hp = context.createBiquadFilter();
    hp.type = "highpass";

    const vocalLp = context.createBiquadFilter();
    vocalLp.type = "lowpass";

    const eqFreqs = [80, 250, 1000, 3500, 10000];
    const eqTypes = ["lowshelf", "peaking", "peaking", "peaking", "highshelf"];
    const eqNodes = eqFreqs.map((f, i) => {
      const n = context.createBiquadFilter();
      n.type = eqTypes[i];
      n.frequency.value = f;
      n.Q.value = 1.1;
      return n;
    });

    const deEsser = context.createBiquadFilter();
    deEsser.type = "peaking";
    deEsser.frequency.value = 6500;
    deEsser.Q.value = 2.6;

    const comp = context.createDynamicsCompressor();
    const dryGain = context.createGain();
    const wetGain = context.createGain();
    const convolver = context.createConvolver();
    const masterGain = context.createGain();

    // Soft Clipper / Limiter لحماية الصوت من أي طقطقة عند التضخيم العالي
    const limiter = context.createWaveShaper();
    const curve = new Float32Array(2048);
    for (let i = 0; i < 2048; i++) {
      const x = (i * 2) / 2048 - 1;
      curve[i] = Math.abs(x) < 0.85 ? x : Math.sign(x) * (0.85 + Math.tanh((Math.abs(x) - 0.85) * 3.2) * 0.13);
    }
    limiter.curve = curve;
    limiter.oversample = "2x";

    // توصيل السلسلة
    input.connect(hp);
    hp.connect(vocalLp);
    let cur = vocalLp;
    eqNodes.forEach((n) => { cur.connect(n); cur = n; });
    cur.connect(deEsser);
    deEsser.connect(comp);

    comp.connect(dryGain);
    dryGain.connect(masterGain);

    comp.connect(convolver);
    convolver.connect(wetGain);
    wetGain.connect(masterGain);

    masterGain.connect(limiter);
    limiter.connect(destination);

    let lastIrKey = "";
    const applyParams = (st) => {
      const iso = Math.max(0, Math.min(1, (st.vocalIso || 0) / 100));
      hp.frequency.value = Math.max(st.highPass || 20, iso > 0.35 ? (85 + iso * 85) : (st.highPass || 20));
      vocalLp.frequency.value = iso > 0.35 ? (15000 - iso * 6200) : 20000;
      eqNodes.forEach((n, i) => { n.gain.value = (st.eq && st.eq[i]) || 0; });
      deEsser.gain.value = -(st.deEsser || 0);

      const cAmt = (st.comp || 0) / 100;
      comp.threshold.value = -6 - cAmt * 28;
      comp.knee.value = 18;
      comp.ratio.value = 1 + cAmt * 9;
      comp.attack.value = 0.008;
      comp.release.value = 0.18;

      const mix = (st.reverbMix || 0) / 100;
      dryGain.gain.value = 1 - mix * 0.35;
      wetGain.gain.value = mix;
      const irKey = st.room + "_" + st.reverbDecay.toFixed(1);
      if (irKey !== lastIrKey && mix > 0) {
        lastIrKey = irKey;
        convolver.buffer = buildImpulseResponse(context, st.room, st.reverbDecay);
      }
      masterGain.gain.value = Math.max(0.2, Math.min(3.2, (st.gain || 100) / 100));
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

  // ================= 4. بناء الموجة ورسمها والتفاعل معها =================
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
    $("waveDurationBadge").textContent = pcm ? ("المدة: " + fmtTime(pcm.duration)) : "المدة: 00:00.0";
    $("selectionInfoTxt").textContent = (selB > selA + 0.05)
      ? ("المحدد: " + fmtTime(selA) + " ← " + fmtTime(selB) + " (" + (selB - selA).toFixed(1) + "ث)")
      : "اسحب الموجة أو اضغط [A] و [B] لتحديد جزء";
  }

  function loadNewPcmIntoStudio(newPcm, titleLabel, resetHistory = true) {
    stopPlayback();
    pcm = newPcm;
    buildPeaks(pcm, 50);
    if (resetHistory) {
      originalPcmBackup = clonePcm(pcm);
      undoStack.length = 0;
      sourceTitle = titleLabel || "ملف_صوتي";
      waveCursorSec = 0;
      waveZoomWindowSec = Math.max(8, Math.min(180, Math.ceil(pcm.duration * 1.05)));
    }
    selA = 0;
    selB = 0;
    waveCursorSec = Math.max(0, Math.min(pcm.duration, waveCursorSec));
    $("loadedSourceBadge").textContent = sourceTitle.slice(0, 22) + " • " + fmtTime(pcm.duration);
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

    // خط المنتصف الخفيف
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.fillRect(0, H / 2, W, 1);

    if (!pcm || !pcm.peaks) {
      ctx.fillStyle = "rgba(245,241,232,0.52)";
      ctx.font = Math.round(13.5 * dpr) + "px 'IBM Plex Sans Arabic', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("سجّل صوتك بالمايك أو ارفع ملف صوت/فيديو لعرض الموجة وتحسينه هنا", W / 2, H / 2 - 4);
      $("waveCursorTime").textContent = "00:00.0";
      return;
    }

    const dur = pcm.duration;
    const win = waveZoomWindowSec;
    const minT = waveCursorSec - win / 2;
    const toX = (sec) => ((sec - minT) / win) * W;

    // تظليل منطقة التحديد [A <- B]
    if (selB > selA + 0.04) {
      const rx1 = Math.max(0, toX(selA));
      const rx2 = Math.min(W, toX(selB));
      if (rx2 > rx1) {
        ctx.fillStyle = "rgba(239, 68, 68, 0.25)";
        ctx.fillRect(rx1, 0, rx2 - rx1, H);
      }
    }

    // رسم الأعمدة الصوتية
    const bars = Math.floor(W / (3.4 * dpr));
    const bw = (W / bars) * 0.64;
    const pRate = pcm.peaksRate || 50;
    for (let i = 0; i < bars; i++) {
      const bt = minT + (i / bars) * win;
      if (bt < 0 || bt > dur) continue;
      const pv = pcm.peaks[Math.floor(bt * pRate)] || 0.03;
      const bh = Math.max(3 * dpr, pv * H * 0.84);
      const bx = (i / bars) * W;
      const inSel = selB > selA + 0.04 && bt >= selA && bt <= selB;
      ctx.fillStyle = inSel ? "#f87171" : (bt <= waveCursorSec ? "#e0be74" : "#10b981");
      ctx.fillRect(bx, (H - bh) / 2, bw, bh);
    }

    // مقابض A و B
    if (selB > selA + 0.04) {
      const drawTag = (sec, ch) => {
        const tx = toX(sec);
        if (tx < -16 * dpr || tx > W + 16 * dpr) return;
        ctx.fillStyle = "#ef4444";
        ctx.fillRect(tx - 1.5 * dpr, 0, 3 * dpr, H);
        const s = 19 * dpr;
        ctx.beginPath();
        ctx.roundRect?.(tx - s / 2, 6 * dpr, s, s, 5 * dpr);
        ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.font = "bold " + Math.round(10.5 * dpr) + "px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(ch, tx, 6 * dpr + s / 2);
        ctx.textBaseline = "alphabetic";
      };
      drawTag(selA, "A");
      drawTag(selB, "B");
    }

    // الإبرة الحمراء في المنتصف
    ctx.fillStyle = "#ef4444";
    ctx.fillRect(W / 2 - dpr, 0, 2.2 * dpr, H);
    $("waveCursorTime").textContent = fmtTime(waveCursorSec);
  }

  // سحب الموجة ومقابض A و B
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

    dragMode = "cursor";
    dragT0 = waveCursorSec;
    if (selB > selA + 0.04) {
      const dA = Math.abs(px - secToX(selA));
      const dB = Math.abs(px - secToX(selB));
      if (dA <= 18 && dA <= dB) { dragMode = "a"; dragT0 = selA; }
      else if (dB <= 18) { dragMode = "b"; dragT0 = selB; }
    }
    dragging = true;
    dragX0 = e.clientX;
    waveCv.setPointerCapture?.(e.pointerId);
  });
  waveCv.addEventListener("pointermove", (e) => {
    if (!dragging || !pcm) return;
    const cw = waveCv.clientWidth || 320;
    const dt = ((e.clientX - dragX0) / cw) * waveZoomWindowSec;
    if (dragMode === "cursor") {
      waveCursorSec = Math.max(0, Math.min(pcm.duration, dragT0 - dt));
    } else if (dragMode === "a") {
      selA = Math.max(0, Math.min(selB - 0.1, dragT0 + dt));
      syncEditorButtons();
    } else {
      selB = Math.max(selA + 0.1, Math.min(pcm.duration, dragT0 + dt));
      syncEditorButtons();
    }
    drawWaveform();
  });
  const endDrag = (e) => {
    if (!dragging) return;
    dragging = false;
    try { waveCv.releasePointerCapture?.(e.pointerId); } catch {}
  };
  waveCv.addEventListener("pointerup", endDrag);
  waveCv.addEventListener("pointercancel", endDrag);

  // ================= 5. التشغيل الحي بالمؤثرات + زر المقارنة A/B =================
  function stopPlayback() {
    isPlaying = false;
    if (playSource) { try { playSource.stop(); playSource.disconnect(); } catch {} playSource = null; }
    playGraph = null;
    cancelAnimationFrame(playRaf);
    playRaf = null;
    const vid = $("loadedVideoPreview");
    if (vid && !vid.paused) { try { vid.pause(); } catch {} }
    $("btnPlayToggle").textContent = "▶ تشغيل";
  }

  async function startPlayback(startSec, endSec) {
    if (!pcm) return showToast("سجّل صوتاً أو ارفع ملفاً أولاً.");
    stopPlayback();
    if (actx.state === "suspended") await actx.resume();

    const safeS = Math.max(0, Math.min(pcm.duration - 0.1, startSec));
    const safeE = Math.max(safeS + 0.15, Math.min(pcm.duration, endSec));
    const fx = getFxState();
    const buf = buildProcessedInputBuffer(actx, pcm, safeS, safeE, fx, abBypass);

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
    $("btnPlayToggle").textContent = "⏸ إيقاف";

    // مزامنة معاينة الفيديو المرفق إن وجد
    const vid = $("loadedVideoPreview");
    if (loadedVideoFile && vid && vid.readyState >= 2) {
      try {
        vid.currentTime = Math.min(vid.duration || safeS, safeS);
        vid.playbackRate = rate;
        vid.play().catch(() => {});
      } catch {}
    }

    src.onended = () => {
      if (playSource === src) stopPlayback();
    };

    const tick = () => {
      if (!isPlaying || playSource !== src) return;
      const cur = playOriginSec + ((performance.now() - playStartWall) / 1000) * playRateUsed;
      waveCursorSec = Math.min(pcm.duration, cur);
      drawWaveform();
      if (cur >= playStopSec - 0.03) {
        stopPlayback();
        return;
      }
      playRaf = requestAnimationFrame(tick);
    };
    playRaf = requestAnimationFrame(tick);
  }

  // ================= 6. التسجيل الاحترافي من المايك + عدّاد 3-2-1 + VU Meter =================
  async function populateMicDevices() {
    try {
      if (!navigator.mediaDevices?.enumerateDevices) return;
      const devs = await navigator.mediaDevices.enumerateDevices();
      const mics = devs.filter((d) => d.kind === "audioinput");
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
      for (let i = 0; i < data.length; i++) {
        const a = Math.abs(data[i]);
        if (a > peak) peak = a;
      }
      const db = peak > 0.0001 ? Math.round(20 * Math.log10(peak)) : -99;
      $("recPeakDbTxt").textContent = db > -90 ? (db + " dB" + (db >= -1 ? " ⚠️" : "")) : "-∞ dB";

      if (!isRecPaused) {
        const elapsedSec = (performance.now() - recStartWall - recPausedAccumMs) / 1000;
        $("recTimerTxt").textContent = fmtTime(elapsedSec);
      }

      // رسم شريط المستوى وموجة حية
      const meterW = Math.min(W, peak * W * 1.15);
      const grad = ctx.createLinearGradient(0, 0, W, 0);
      grad.addColorStop(0, "rgba(16,185,129,0.28)");
      grad.addColorStop(0.75, "rgba(224,190,116,0.34)");
      grad.addColorStop(1, "rgba(239,68,68,0.45)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, meterW, H);

      ctx.strokeStyle = isRecPaused ? "#e0be74" : "#34d399";
      ctx.lineWidth = 1.8 * dpr;
      ctx.beginPath();
      const step = Math.max(1, Math.floor(data.length / 180));
      let x = 0;
      const dx = W / (data.length / step);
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
    cancelAnimationFrame(recRaf);
    recRaf = null;
    if (recSrcNode) { try { recSrcNode.disconnect(); } catch {} recSrcNode = null; }
    recAnalyser = null;
  }

  async function runCountdownIfEnabled() {
    if (!$("optRecCountdown")?.checked) return;
    const ov = $("recCountdownOverlay");
    ov.classList.remove("hidden");
    for (const n of ["3", "2", "1"]) {
      ov.textContent = n;
      await new Promise((r) => setTimeout(r, 700));
    }
    ov.classList.add("hidden");
  }

  async function startMicRecording() {
    if (isRecording) return;
    stopPlayback();
    try {
      if (actx.state === "suspended") await actx.resume();
      const devId = $("micDeviceSelect")?.value || "";
      const ns = Boolean($("optMicNoiseSuppress")?.checked);
      const constraints = {
        audio: {
          deviceId: devId ? { exact: devId } : undefined,
          noiseSuppression: ns,
          echoCancellation: ns,
          autoGainControl: false
        }
      };
      recStream = await navigator.mediaDevices.getUserMedia(constraints);
      populateMicDevices();
      await runCountdownIfEnabled();

      const mime = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find((t) => MediaRecorder.isTypeSupported(t)) || "";
      mediaRecorder = mime ? new MediaRecorder(recStream, { mimeType: mime }) : new MediaRecorder(recStream);
      recChunks = [];
      mediaRecorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) recChunks.push(e.data); };
      mediaRecorder.onstop = async () => {
        stopLiveVuMeter();
        if (recStream) { recStream.getTracks().forEach((t) => t.stop()); recStream = null; }
        isRecording = false;
        isRecPaused = false;
        $("btnStartRec").classList.remove("rec-live", "hidden");
        $("btnPauseRec").classList.add("hidden");
        $("btnStopRec").classList.add("hidden");
        $("recStateBadge").textContent = "تم التسجيل ✓";

        const blob = new Blob(recChunks, { type: mediaRecorder.mimeType || "audio/webm" });
        if (blob.size < 400) return showToast("التسجيل فارغ أو قصير جداً.");
        try {
          const ab = await blob.arrayBuffer();
          const dec = await actx.decodeAudioData(ab);
          const chs = [];
          for (let c = 0; c < dec.numberOfChannels; c++) chs.push(new Float32Array(dec.getChannelData(c)));
          detachLoadedVideo();
          loadNewPcmIntoStudio({ sampleRate: dec.sampleRate, length: dec.length, duration: dec.duration, channels: chs }, "تسجيل_مايك_" + new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }).replace(":", ""), true);
          showToast("🎙️ تم نقل تسجيلك إلى الاستوديو — يمكنك الآن تضخيمه وإضافة الصدى والقص ✓");
        } catch {
          showToast("تعذر فك تشفير التسجيل على هذا المتصفح.");
        }
      };

      mediaRecorder.start(250);
      isRecording = true;
      isRecPaused = false;
      recStartWall = performance.now();
      recPausedAccumMs = 0;
      $("btnStartRec").classList.add("hidden");
      $("btnPauseRec").classList.remove("hidden");
      $("btnPauseRec").textContent = "⏸ إيقاف مؤقت";
      $("btnStopRec").classList.remove("hidden");
      $("recStateBadge").textContent = "🔴 جاري التسجيل...";
      startLiveVuMeter(recStream);
    } catch {
      showToast("تعذر الوصول للميكروفون — تأكد من منح إذن المايك للمتصفح.");
    }
  }

  // ================= 7. استيراد ملف صوت أو فيديو =================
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
    showToast("⏳ جاري فك تشفير الملف واستخراج الموجة الصوتية...");
    try {
      if (actx.state === "suspended") await actx.resume();
      const ab = await file.arrayBuffer();
      const dec = await actx.decodeAudioData(ab);
      const chs = [];
      for (let c = 0; c < dec.numberOfChannels; c++) chs.push(new Float32Array(dec.getChannelData(c)));

      if (file.type.startsWith("video/")) {
        detachLoadedVideo();
        loadedVideoFile = file;
        loadedVideoUrl = URL.createObjectURL(file);
        const vid = $("loadedVideoPreview");
        vid.src = loadedVideoUrl;
        vid.load();
        $("loadedVideoTitle").textContent = file.name;
        $("loadedVideoBar").classList.remove("hidden");
        $("btnExportMergedVideo").classList.remove("hidden");
      } else {
        detachLoadedVideo();
      }

      const cleanName = file.name.replace(/\.[^.]+$/, "");
      loadNewPcmIntoStudio({ sampleRate: dec.sampleRate, length: dec.length, duration: dec.duration, channels: chs }, cleanName, true);
      showToast("✅ تم تحميل «" + cleanName + "» (" + fmtTime(dec.duration) + ") بنجاح ✓");
    } catch {
      showToast("تعذر قراءة هذا الملف — جرّب صيغة MP3 أو WAV أو MP4.");
    }
  }

  // ================= 8. أدوات القص والمونتاج (مع Crossfade ناعم 15ms) =================
  function removePcmRange(sSec, eSec) {
    if (!pcm) return showToast("حمّل ملفاً أو سجّل صوتك أولاً.");
    const sr = pcm.sampleRate;
    const s0 = Math.max(0, Math.min(pcm.length, Math.floor(sSec * sr)));
    const s1 = Math.max(s0, Math.min(pcm.length, Math.floor(eSec * sr)));
    const remLen = s1 - s0;
    if (remLen < Math.floor(sr * 0.08)) return showToast("حدّد جزءاً أكبر من 0.1 ثانية أولاً.");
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
    showToast("✂️ تم حذف " + (remLen / sr).toFixed(1) + "ث بسلاسة بدون طقطقة ✓");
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
    showToast("🎯 تم الإبقاء على الجزء المحدد فقط (" + fmtTime(newLen / sr) + ") ✓");
  }

  // ================= 9. المعالجة الأوفلاين الكاملة (Offline Render) + WAV + دمج الفيديو + إرسال للريلز =================
  function setExportProgress(show, pct = 0, msg = "") {
    $("exportProgWrap").classList.toggle("hidden", !show);
    $("exportProgFill").style.width = pct + "%";
    $("exportProgPct").textContent = Math.round(pct) + "%";
    if (msg) $("exportProgTxt").textContent = msg;
  }

  async function renderFullMasteredAudioBuffer() {
    if (!pcm) throw new Error("NO_AUDIO");
    const fx = getFxState();
    const sr = pcm.sampleRate;
    const preBuf = buildProcessedInputBuffer(actx, pcm, 0, pcm.duration, fx, false);
    const rate = Math.max(0.5, Math.min(2, fx.speed || 1));
    const tailSec = fx.reverbMix > 0 ? Math.min(2.2, fx.reverbDecay * 0.55) : 0.05;
    const outDur = (pcm.duration / rate) + tailSec;
    const outFrames = Math.max(sr, Math.ceil(outDur * sr));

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
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  // إعادة دمج الصوت المحسّن على الفيديو المرفق وتنزيله
  async function exportMergedVideoWithEnhancedAudio() {
    if (!pcm || !loadedVideoFile || !loadedVideoUrl) return showToast("ارفع ملف فيديو أولاً.");
    stopPlayback();
    setExportProgress(true, 15, "🎛️ جاري معالجة الصوت المحسّن قبل دمجه مع الفيديو...");
    try {
      const masteredBuf = await renderFullMasteredAudioBuffer();
      setExportProgress(35, 35, "🎥 جاري دمج الصوت الجديد مع الفيديو (يرجى إبقاء الصفحة مفتوحة)...");

      if (actx.state === "suspended") await actx.resume();
      const vid = document.createElement("video");
      vid.src = loadedVideoUrl;
      vid.muted = true;
      vid.playsInline = true;
      await new Promise((res, rej) => {
        vid.onloadedmetadata = res;
        vid.onerror = rej;
        setTimeout(res, 5000);
      });

      const vw = Math.min(1280, vid.videoWidth || 720);
      const vh = Math.round(((vid.videoHeight || 1280) / (vid.videoWidth || 720)) * vw);
      const cv = document.createElement("canvas");
      cv.width = vw % 2 === 0 ? vw : vw - 1;
      cv.height = vh % 2 === 0 ? vh : vh - 1;
      const ctx = cv.getContext("2d");

      const dest = actx.createMediaStreamDestination();
      const aSrc = actx.createBufferSource();
      aSrc.buffer = masteredBuf;
      aSrc.connect(dest);

      const stream = new MediaStream([...cv.captureStream(30).getVideoTracks(), ...dest.stream.getAudioTracks()]);
      const mime = ["video/mp4;codecs=avc1,mp4a.40.2", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"].find((t) => MediaRecorder.isTypeSupported(t)) || "video/webm";
      const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 5_000_000 });
      const chunks = [];
      rec.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunks.push(e.data); };

      const targetDur = Math.min(vid.duration || masteredBuf.duration, masteredBuf.duration);
      vid.currentTime = 0;
      vid.playbackRate = getFxState().speed || 1;
      await vid.play();
      aSrc.start();
      rec.start(500);

      const t0 = performance.now();
      await new Promise((resolve) => {
        let done = false;
        const drawStep = () => {
          if (done) return;
          ctx.drawImage(vid, 0, 0, cv.width, cv.height);
          const el = (performance.now() - t0) / 1000;
          setExportProgress(true, Math.min(98, 35 + (el / Math.max(0.5, targetDur)) * 63), "🎥 دمج الفيديو بالصوت المحسّن (" + fmtTime(el) + " / " + fmtTime(targetDur) + ")...");
          if (el >= targetDur || vid.ended) {
            done = true;
            try { vid.pause(); aSrc.stop(); rec.stop(); } catch {}
            return;
          }
          requestAnimationFrame(drawStep);
        };
        rec.onstop = resolve;
        requestAnimationFrame(drawStep);
      });

      const ext = mime.includes("mp4") ? "mp4" : "webm";
      const outBlob = new Blob(chunks, { type: mime });
      triggerDownloadBlob(outBlob, sourceTitle + "_enhanced." + ext);
      setExportProgress(true, 100, "✅ تم تنزيل الفيديو بالصوت المحسّن بنجاح ✓");
      showToast("🎥 تم تنزيل الفيديو بالصوت المحسّن بنجاح ✓");
      setTimeout(() => setExportProgress(false), 1800);
    } catch (err) {
      console.error(err);
      setExportProgress(false);
      showToast("تعذر دمج الفيديو — يمكنك تنزيل الصوت المحسّن (WAV) مباشرة.");
    }
  }

  // ================= 10. قاعدة IndexedDB لحفظ التسجيلات + التسليم الفوري لصانع الريلز =================
  const DB_NAME = "tilawat-audio-studio-db-v1";
  function openStudioDb() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains("takes")) db.createObjectStore("takes", { keyPath: "id" });
        if (!db.objectStoreNames.contains("handoff")) db.createObjectStore("handoff");
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function saveReelsHandoffWav(wavBlob, titleName) {
    const db = await openStudioDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("handoff", "readwrite");
      tx.objectStore("handoff").put({ blob: wavBlob, name: titleName + ".wav", ts: Date.now() }, "latest_reels_audio");
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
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
        box.innerHTML = '<div style="font-size:0.8rem;color:var(--muted);">لم تحفظ أي تسجيل بعد — سجّل أو حسّن صوتاً ثم اضغط «📌 حفظ في تسجيلاتي».</div>';
        return;
      }
      box.innerHTML = items.map((it) =>
        '<div class="as-saved-item">' +
          '<div style="display:flex;justify-content:space-between;gap:6px;align-items:center;">' +
            '<strong style="font-size:0.83rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + it.name + '</strong>' +
            '<span class="as-badge">' + fmtTime(it.duration) + '</span>' +
          '</div>' +
          '<div style="font-size:0.71rem;color:var(--muted);">' + new Date(it.ts).toLocaleString("ar-EG") + '</div>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
            '<button type="button" class="as-btn gold" data-load-take="' + it.id + '" style="flex:1;padding:6px 9px;font-size:0.74rem;">فتح للتحرير</button>' +
            '<button type="button" class="as-btn" data-dl-take="' + it.id + '" style="padding:6px 9px;font-size:0.74rem;">⬇️</button>' +
            '<button type="button" class="as-btn danger" data-del-take="' + it.id + '" style="padding:6px 9px;font-size:0.74rem;">🗑️</button>' +
          '</div>' +
        '</div>'
      ).join("");

      box.querySelectorAll("[data-load-take]").forEach((b) => {
        b.onclick = async () => {
          const it = items.find((x) => x.id === b.dataset.loadTake);
          if (!it?.blob) return;
          const f = new File([it.blob], it.name + ".wav", { type: "audio/wav" });
          importMediaFile(f);
        };
      });
      box.querySelectorAll("[data-dl-take]").forEach((b) => {
        b.onclick = () => {
          const it = items.find((x) => x.id === b.dataset.dlTake);
          if (it?.blob) triggerDownloadBlob(it.blob, it.name + ".wav");
        };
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

  // ================= 11. ربط كل أزرار وأحداث الواجهة =================
  $("btnToggleTheme").addEventListener("click", () => {
    const order = ["dark", "amoled", "light"];
    const cur = document.documentElement.getAttribute("data-theme") || "dark";
    const next = order[(order.indexOf(cur) + 1) % order.length];
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("site_theme", next);
    showToast(next === "amoled" ? "تم تفعيل أسود AMOLED" : (next === "light" ? "تم تفعيل المظهر النهاري" : "تم تفعيل الزمردي الملكي"));
  });

  $("btnStartRec").addEventListener("click", startMicRecording);
  $("btnPauseRec").addEventListener("click", () => {
    if (!mediaRecorder || !isRecording) return;
    if (!isRecPaused && mediaRecorder.state === "recording") {
      mediaRecorder.pause();
      isRecPaused = true;
      recPauseWall = performance.now();
      $("btnPauseRec").textContent = "▶ استكمال";
      $("recStateBadge").textContent = "⏸ متوقف مؤقتاً";
    } else if (isRecPaused && mediaRecorder.state === "paused") {
      recPausedAccumMs += (performance.now() - recPauseWall);
      mediaRecorder.resume();
      isRecPaused = false;
      $("btnPauseRec").textContent = "⏸ إيقاف مؤقت";
      $("recStateBadge").textContent = "🔴 جاري التسجيل...";
    }
  });
  $("btnStopRec").addEventListener("click", () => {
    if (mediaRecorder && isRecording) {
      try { mediaRecorder.stop(); } catch {}
    }
  });

  const dropzone = $("studioDropzone");
  const fileInp = $("studioMediaFileInput");
  dropzone.addEventListener("click", () => fileInp.click());
  fileInp.addEventListener("change", (e) => {
    const f = e.target.files?.[0];
    if (f) importMediaFile(f);
    fileInp.value = "";
  });
  dropzone.addEventListener("dragover", (e) => { e.preventDefault(); dropzone.classList.add("dragover"); });
  dropzone.addEventListener("dragleave", () => dropzone.classList.remove("dragover"));
  dropzone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropzone.classList.remove("dragover");
    const f = e.dataTransfer?.files?.[0];
    if (f) importMediaFile(f);
  });
  $("btnDetachVideo").addEventListener("click", () => { detachLoadedVideo(); showToast("تم فصل الفيديو والاحتفاظ بالصوت فقط."); });

  $("btnPlayToggle").addEventListener("click", () => {
    if (isPlaying) stopPlayback();
    else if (pcm) startPlayback(waveCursorSec >= pcm.duration - 0.15 ? 0 : waveCursorSec, pcm.duration);
    else showToast("سجّل صوتاً أو ارفع ملفاً أولاً.");
  });
  $("btnSeekStart").addEventListener("click", () => { if (!pcm) return; stopPlayback(); waveCursorSec = 0; drawWaveform(); });
  $("btnSeekBack5").addEventListener("click", () => { if (!pcm) return; waveCursorSec = Math.max(0, waveCursorSec - 5); drawWaveform(); if (isPlaying) startPlayback(waveCursorSec, pcm.duration); });
  $("btnSeekFwd5").addEventListener("click", () => { if (!pcm) return; waveCursorSec = Math.min(pcm.duration, waveCursorSec + 5); drawWaveform(); if (isPlaying) startPlayback(waveCursorSec, pcm.duration); });
  $("btnPlaySelection").addEventListener("click", () => {
    if (!pcm || selB <= selA + 0.08) return showToast("حدّد الجزء بالزرين [A] و [B] أولاً.");
    startPlayback(selA, selB);
  });
  $("btnWaveZoomIn").addEventListener("click", () => { waveZoomWindowSec = Math.max(4, waveZoomWindowSec * 0.65); drawWaveform(); });
  $("btnWaveZoomOut").addEventListener("click", () => { waveZoomWindowSec = Math.min(300, waveZoomWindowSec * 1.45); drawWaveform(); });

  $("btnAbProcessed").addEventListener("click", () => {
    abBypass = false;
    $("btnAbProcessed").classList.add("active");
    $("btnAbOriginal").classList.remove("active");
    if (isPlaying && pcm) startPlayback(waveCursorSec, pcm.duration);
  });
  $("btnAbOriginal").addEventListener("click", () => {
    abBypass = true;
    $("btnAbOriginal").classList.add("active");
    $("btnAbProcessed").classList.remove("active");
    if (isPlaying && pcm) startPlayback(waveCursorSec, pcm.duration);
  });

  $("btnMarkA").addEventListener("click", () => {
    if (!pcm) return;
    selA = Number(waveCursorSec.toFixed(2));
    if (selB <= selA + 0.05) selB = Math.min(pcm.duration, selA + 3);
    syncEditorButtons(); drawWaveform();
  });
  $("btnMarkB").addEventListener("click", () => {
    if (!pcm) return;
    selB = Number(waveCursorSec.toFixed(2));
    if (selB < selA) { const tmp = selA; selA = selB; selB = tmp; }
    syncEditorButtons(); drawWaveform();
  });
  $("btnClearAB").addEventListener("click", () => { selA = 0; selB = 0; syncEditorButtons(); drawWaveform(); });
  $("btnTrimBefore").addEventListener("click", () => { if (pcm) removePcmRange(0, waveCursorSec); });
  $("btnTrimAfter").addEventListener("click", () => { if (pcm) removePcmRange(waveCursorSec, pcm.duration); });
  $("btnDeleteAB").addEventListener("click", () => {
    if (!pcm || selB <= selA + 0.08) return showToast("حدّد الجزء [A←B] أولاً.");
    removePcmRange(selA, selB);
  });
  $("btnKeepAB").addEventListener("click", () => {
    if (!pcm || selB <= selA + 0.25) return showToast("حدّد الجزء [A←B] أولاً.");
    keepOnlyRange(selA, selB);
  });
  $("btnSilenceAB").addEventListener("click", () => {
    if (!pcm || selB <= selA + 0.08) return showToast("حدّد الجزء [A←B] لكتمه.");
    pushUndo();
    const sr = pcm.sampleRate;
    const s0 = Math.floor(selA * sr), s1 = Math.floor(selB * sr);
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
    showToast("🔇 تم كتم المنطقة المحددة ✓");
  });
  $("btnAutoTrimSilence").addEventListener("click", () => {
    if (!pcm) return;
    const ch = pcm.channels[0], sr = pcm.sampleRate, th = 0.014;
    let a = 0; while (a < ch.length && Math.abs(ch[a]) < th) a++;
    let b = ch.length - 1; while (b > a && Math.abs(ch[b]) < th) b--;
    const pad = Math.floor(sr * 0.08);
    a = Math.max(0, a - pad); b = Math.min(ch.length, b + pad);
    if (a < Math.floor(sr * 0.12) && (ch.length - b) < Math.floor(sr * 0.12)) return showToast("لا يوجد صمت زائد في الأطراف ✓");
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
    showToast("🎚️ تم تطبيق التلاشي الناعم (Fade In/Out) ✓");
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
    showToast("🔊 تمت موازنة الصوت تلقائياً (×" + mult.toFixed(2) + ") ✓");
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
    undoStack.length = 0;
    waveCursorSec = 0;
    loadNewPcmIntoStudio(clonePcm(originalPcmBackup), sourceTitle, false);
    showToast("↺ تم استرجاع الملف الصوتي الأصلي بالكامل ✓");
  });

  // قوالب المؤثرات والسلايدرات
  document.querySelectorAll("#fxPresetsStrip [data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.preset;
      document.querySelectorAll("#fxPresetsStrip [data-preset]").forEach((b) => b.classList.toggle("active", b === btn));
      applyFxToUI(PRESETS[key] || PRESETS.flat);
      if (isPlaying && pcm && !abBypass) startPlayback(waveCursorSec, pcm.duration);
      showToast("🎛️ تم تطبيق قالب: " + btn.textContent.trim());
    });
  });

  $("btnResetFx").addEventListener("click", () => {
    document.querySelectorAll("#fxPresetsStrip [data-preset]").forEach((b) => b.classList.toggle("active", b.dataset.preset === "flat"));
    applyFxToUI(PRESETS.flat);
    if (isPlaying && pcm) startPlayback(waveCursorSec, pcm.duration);
    showToast("تم تصفير جميع المؤثرات ✓");
  });

  $("btnEqFlat").addEventListener("click", () => {
    ["eq80", "eq250", "eq1000", "eq3500", "eq10000"].forEach((id) => { $(id).value = "0"; });
    syncFxLabels(); updateLiveGraphParams();
  });

  ["fxVocalIso", "fxNoiseGate", "fxHighPass", "fxDeEsser", "fxGain", "fxComp", "fxSpeed", "fxPitch", "fxReverbMix", "fxReverbDecay", "fxWidth", "eq80", "eq250", "eq1000", "eq3500", "eq10000"].forEach((id) => {
    $(id)?.addEventListener("input", () => {
      syncFxLabels();
      updateLiveGraphParams();
    });
  });
  // عند تغيير عزل الصوت أو بوابة الضوضاء نعيد تشغيل المعاينة بسلاسة لتسمع النتيجة فوراً
  ["fxVocalIso", "fxNoiseGate", "fxWidth", "fxReverbRoom"].forEach((id) => {
    $(id)?.addEventListener("change", () => {
      syncFxLabels();
      if (isPlaying && pcm && !abBypass) startPlayback(waveCursorSec, pcm.duration);
    });
  });

  // أزرار التصدير والإرسال للريلز والحفظ المحلي
  $("btnExportWav").addEventListener("click", async () => {
    if (!pcm) return showToast("سجّل صوتاً أو ارفع ملفاً أولاً.");
    setExportProgress(true, 30, "🎛️ جاري تطبيق جميع المؤثرات والفلاتر بجودة الاستوديو...");
    try {
      const rendered = await renderFullMasteredAudioBuffer();
      setExportProgress(true, 80, "💾 جاري ترميز ملف WAV عالي النقاء...");
      const wav = encodeAudioBufferToWav(rendered);
      triggerDownloadBlob(wav, sourceTitle + "_mastered.wav");
      setExportProgress(true, 100, "✅ تم تنزيل الملف الصوتي المحسّن بنجاح ✓");
      showToast("⬇️ تم تنزيل الصوت المحسّن (WAV) بنجاح ✓");
      setTimeout(() => setExportProgress(false), 1600);
    } catch {
      setExportProgress(false);
      showToast("حدث خطأ أثناء معالجة الصوت.");
    }
  });

  $("btnSendToReels").addEventListener("click", async () => {
    if (!pcm) return showToast("سجّل صوتاً أو ارفع ملفاً أولاً.");
    setExportProgress(true, 35, "🎬 جاري تجهيز الصوت المحسّن لإرساله لصانع الريلز الحر...");
    try {
      const rendered = await renderFullMasteredAudioBuffer();
      const wav = encodeAudioBufferToWav(rendered);
      await saveReelsHandoffWav(wav, sourceTitle + "_mastered");
      setExportProgress(true, 100, "✅ جاري فتح صانع الريلز بالصوت المحسّن...");
      window.location.href = "reels-pro-studio.html?fromAudioStudio=1";
    } catch {
      setExportProgress(false);
      showToast("تعذر حفظ الصوت للانتقال — يمكنك تنزيله WAV ورفعه يدوياً.");
    }
  });

  $("btnExportMergedVideo").addEventListener("click", exportMergedVideoWithEnhancedAudio);

  $("btnSaveLocalTake").addEventListener("click", async () => {
    if (!pcm) return showToast("سجّل صوتاً أو ارفع ملفاً أولاً.");
    setExportProgress(true, 45, "📌 جاري حفظ الصوت المحسّن في مكتبة تسجيلاتك...");
    try {
      const rendered = await renderFullMasteredAudioBuffer();
      const wav = encodeAudioBufferToWav(rendered);
      const db = await openStudioDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction("takes", "readwrite");
        tx.objectStore("takes").put({
          id: "take_" + Date.now(),
          name: sourceTitle,
          duration: rendered.duration,
          blob: wav,
          ts: Date.now()
        });
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
      });
      setExportProgress(false);
      renderSavedTakesList();
      showToast("📌 تم حفظ التسجيل المحسّن في مكتبتك أوفلاين ✓");
    } catch {
      setExportProgress(false);
      showToast("تعذر حفظ التسجيل حالياً.");
    }
  });

  window.addEventListener("resize", drawWaveform);
  syncFxLabels();
  drawWaveform();
  populateMicDevices();
  renderSavedTakesList();
})();
