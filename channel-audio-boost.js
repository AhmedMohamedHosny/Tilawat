// channel-audio-boost.js — مضخم الصوت الخارق (حتى 500%) + نقاء التلاوة + صدى المسجد لقناة تلاوات
(function () {
  "use strict";

  const audioEl = document.getElementById("tvAudio");
  const hud = document.getElementById("viewerHud");
  if (!audioEl || !hud) return;

  const STORAGE_KEY = "tilawat_tv_audio_boost_v1";
  let state = { boost: 1.0, clarity: false, reverb: false };
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (saved) {
      if (isFinite(saved.boost)) state.boost = Math.max(0.5, Math.min(5.0, Number(saved.boost)));
      state.clarity = Boolean(saved.clarity);
      state.reverb = Boolean(saved.reverb);
    }
  } catch {}

  let actx = null;
  let sourceNode = null;
  let gainNode = null;
  let clarityNode = null;
  let lowCutNode = null;
  let compressorNode = null;
  let convolverNode = null;
  let dryGain = null;
  let wetGain = null;
  let graphReady = false;

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
  }

  function createSoftMosqueImpulse(ctx) {
    const sr = ctx.sampleRate;
    const len = Math.floor(sr * 1.45);
    const buf = ctx.createBuffer(2, len, sr);
    for (let c = 0; c < 2; c++) {
      const data = buf.getChannelData(c);
      for (let i = 0; i < len; i++) {
        const decay = Math.pow(1 - i / len, 2.6);
        data[i] = (Math.random() * 2 - 1) * decay * 0.45;
      }
    }
    return buf;
  }

  function ensureAudioGraph() {
    if (graphReady) {
      if (actx && actx.state === "suspended") actx.resume().catch(() => {});
      return true;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      actx = new AC();
      sourceNode = actx.createMediaElementSource(audioEl);

      lowCutNode = actx.createBiquadFilter();
      lowCutNode.type = "highpass";
      lowCutNode.frequency.value = 75;

      clarityNode = actx.createBiquadFilter();
      clarityNode.type = "peaking";
      clarityNode.frequency.value = 2600;
      clarityNode.Q.value = 1.1;
      clarityNode.gain.value = 0;

      gainNode = actx.createGain();
      gainNode.gain.value = 1.0;

      // ضاغط ديناميكي ذكي (Limiter) يمنع التشويش حتى عند 500%
      compressorNode = actx.createDynamicsCompressor();
      compressorNode.threshold.value = -10;
      compressorNode.knee.value = 18;
      compressorNode.ratio.value = 12;
      compressorNode.attack.value = 0.004;
      compressorNode.release.value = 0.14;

      convolverNode = actx.createConvolver();
      convolverNode.buffer = createSoftMosqueImpulse(actx);
      dryGain = actx.createGain();
      wetGain = actx.createGain();
      dryGain.gain.value = 1.0;
      wetGain.gain.value = 0.0;

      sourceNode.connect(lowCutNode);
      lowCutNode.connect(clarityNode);
      clarityNode.connect(gainNode);

      gainNode.connect(dryGain);
      dryGain.connect(compressorNode);

      gainNode.connect(convolverNode);
      convolverNode.connect(wetGain);
      wetGain.connect(compressorNode);

      compressorNode.connect(actx.destination);

      if (actx.state === "suspended") actx.resume().catch(() => {});
      graphReady = true;
      return true;
    } catch (err) {
      console.warn("Audio Booster init failed:", err);
      return false;
    }
  }

  function applyAudioSettings(initIfNeeded = true) {
    const needsGraph = state.boost !== 1.0 || state.clarity || state.reverb;
    // لا نوصل Web Audio API إلا إذا كان الرابط يدعم CORS حتى لا ينكتم صوت قراء mp3quran و archive.org
    if (!graphReady && audioEl.crossOrigin !== "anonymous") {
      initIfNeeded = false;
    }
    if (needsGraph && initIfNeeded) ensureAudioGraph();

    if (graphReady && actx) {
      const now = actx.currentTime;
      if (actx.state === "suspended") actx.resume().catch(() => {});
      gainNode.gain.setTargetAtTime(state.boost, now, 0.04);
      clarityNode.gain.setTargetAtTime(state.clarity ? 5.5 : 0, now, 0.05);
      wetGain.gain.setTargetAtTime(state.reverb ? 0.24 : 0, now, 0.06);
      dryGain.gain.setTargetAtTime(state.reverb ? 0.92 : 1.0, now, 0.06);
    }

    const pct = Math.round(state.boost * 100);
    const lbl = document.getElementById("hudBoostLabel");
    const btn = document.getElementById("hudBoostBtn");
    if (lbl) lbl.textContent = `${pct}%`;
    if (btn) {
      btn.style.borderColor = pct > 100 ? "#34d399" : "";
      btn.style.color = pct > 100 ? "#6ee7b7" : "";
    }
    const valEl = document.getElementById("boostPctReadout");
    const slider = document.getElementById("boostSliderInp");
    if (valEl) valEl.textContent = `${pct}%`;
    if (slider) slider.value = String(state.boost);
    document.querySelectorAll("[data-boost-preset]").forEach((b) => {
      b.classList.toggle("gold", Math.abs(Number(b.dataset.boostPreset) - state.boost) < 0.05);
    });
  }

  function mountBoostUI() {
    if (document.getElementById("hudBoostBtn")) return;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "hudBoostBtn";
    btn.className = "hud-btn";
    btn.title = "مضخم الصوت الخارق (حتى 500%)";
    btn.innerHTML = `<svg class="hud-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg><span id="hudBoostLabel">${Math.round(state.boost * 100)}%</span>`;

    const muteBtn = document.getElementById("hudMuteBtn");
    if (muteBtn) muteBtn.after(btn);
    else hud.appendChild(btn);

    const modal = document.createElement("div");
    modal.id = "tvBoostModal";
    modal.className = "personal-modal hidden";
    modal.innerHTML = `
      <div class="personal-card" style="max-width:420px;">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <h3>🔊 مضخم الصوت الخارق (حتى 500%)</h3>
          <button type="button" class="hud-btn" id="closeTvBoostBtn">✕</button>
        </div>
        <p style="font-size:12px; color:rgba(247,243,232,0.75); line-height:1.6;">
          يقوّي صوت التلاوة لأضعاف للأجهزة والتلفزيونات ذات الصوت الضعيف مع مانع تشويش تلقائي (Smart Limiter).
        </p>

        <div style="background:rgba(0,0,0,0.34); border:1px solid rgba(224,190,116,0.3); border-radius:14px; padding:12px; display:flex; flex-direction:column; gap:10px;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span style="font-size:12.5px; color:#e0be74; font-weight:700;">قوة الصوت الحالية:</span>
            <strong id="boostPctReadout" style="font-family:monospace; font-size:20px; color:#6ee7b7;">${Math.round(state.boost * 100)}%</strong>
          </div>
          <input type="range" id="boostSliderInp" min="0.5" max="5" step="0.1" value="${state.boost}" style="width:100%; accent-color:#10b981; cursor:pointer;" />
          <div style="display:grid; grid-template-columns:repeat(5, 1fr); gap:5px;">
            <button type="button" class="hud-btn" data-boost-preset="1" style="justify-content:center; padding:6px 2px;">100%</button>
            <button type="button" class="hud-btn" data-boost-preset="2" style="justify-content:center; padding:6px 2px;">200%</button>
            <button type="button" class="hud-btn" data-boost-preset="3" style="justify-content:center; padding:6px 2px;">300%</button>
            <button type="button" class="hud-btn" data-boost-preset="4" style="justify-content:center; padding:6px 2px;">400%</button>
            <button type="button" class="hud-btn" data-boost-preset="5" style="justify-content:center; padding:6px 2px;">500%</button>
          </div>
        </div>

        <label style="display:flex; align-items:center; justify-content:space-between; gap:8px; padding:9px 11px; border-radius:11px; background:rgba(0,0,0,0.28); border:1px solid rgba(255,255,255,0.1); font-size:12.5px; cursor:pointer;">
          <span>✨ نقاء ووضوح صوت الشيخ (Voice Clarity)</span>
          <input type="checkbox" id="boostClarityChk" ${state.clarity ? "checked" : ""} style="width:18px; height:18px; accent-color:#10b981;" />
        </label>

        <label style="display:flex; align-items:center; justify-content:space-between; gap:8px; padding:9px 11px; border-radius:11px; background:rgba(0,0,0,0.28); border:1px solid rgba(255,255,255,0.1); font-size:12.5px; cursor:pointer;">
          <span>🕌 صدى مسجد هادئ وخفيف (Mosque Reverb)</span>
          <input type="checkbox" id="boostReverbChk" ${state.reverb ? "checked" : ""} style="width:18px; height:18px; accent-color:#10b981;" />
        </label>
      </div>
    `;
    document.body.appendChild(modal);

    btn.addEventListener("click", () => {
      applyAudioSettings(true);
      modal.classList.remove("hidden");
    });
    document.getElementById("closeTvBoostBtn").addEventListener("click", () => modal.classList.add("hidden"));
    modal.addEventListener("click", (e) => { if (e.target === modal) modal.classList.add("hidden"); });

    document.getElementById("boostSliderInp").addEventListener("input", (e) => {
      state.boost = Number(e.target.value) || 1;
      saveState();
      applyAudioSettings(true);
    });

    modal.querySelectorAll("[data-boost-preset]").forEach((pBtn) => {
      pBtn.addEventListener("click", () => {
        state.boost = Number(pBtn.dataset.boostPreset) || 1;
        saveState();
        applyAudioSettings(true);
        window.TilawatChannelBridge?.notify(`🔊 تم ضبط قوة الصوت على ${Math.round(state.boost * 100)}%`);
      });
    });

    document.getElementById("boostClarityChk").addEventListener("change", (e) => {
      state.clarity = Boolean(e.target.checked);
      saveState();
      applyAudioSettings(true);
    });

    document.getElementById("boostReverbChk").addEventListener("change", (e) => {
      state.reverb = Boolean(e.target.checked);
      saveState();
      applyAudioSettings(true);
    });

    audioEl.addEventListener("play", () => {
      if (state.boost !== 1.0 || state.clarity || state.reverb) applyAudioSettings(true);
    });

    applyAudioSettings(false);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountBoostUI);
  } else {
    mountBoostUI();
  }
})();