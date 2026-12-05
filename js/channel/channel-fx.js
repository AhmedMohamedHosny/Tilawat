// channel-fx.js — محرك الـ 14 مؤثر حركي وكائنات طائرة + بركات الأذكار العائمة لقناة تلاوات
(function () {
  "use strict";

  const canvas = document.getElementById("tvFxCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  let fxType = "fireflies";
  let intensity = 0.7;
  let accentColor = "#e0be74";
  let rafId = null;
  let W = 1280, H = 720;

  const DHIKR_WORDS = ["سبحان الله", "الحمد لله", "لا إله إلا الله", "الله أكبر", "أستغفر الله", "صلِّ على النبي ﷺ"];
  const SEEDS = Array.from({ length: 64 }, (_, i) => ({
    rx: ((i * 73 + 19) % 100) / 100,
    ry: ((i * 41 + 23) % 100) / 100,
    size: 2.2 + (i % 5) * 1.4,
    speed: 0.35 + (i % 6) * 0.18,
    phase: i * 1.37
  }));

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = Math.max(320, Math.floor(window.innerWidth * dpr));
    H = Math.max(240, Math.floor(window.innerHeight * dpr));
    canvas.width = W;
    canvas.height = H;
  }
  resize();
  window.addEventListener("resize", resize);

  function drawFrame(nowMs) {
    rafId = requestAnimationFrame(drawFrame);
    ctx.clearRect(0, 0, W, H);
    if (!fxType || fxType === "none" || intensity <= 0.05) return;

    const t = nowMs / 1000;
    const count = Math.max(8, Math.round(SEEDS.length * Math.min(1, intensity)));
    ctx.save();

    if (fxType === "fireflies") {
      for (let i = 0; i < Math.min(count, 44); i++) {
        const s = SEEDS[i];
        const x = (W * s.rx + Math.sin(t * s.speed + s.phase) * 65 + W) % W;
        const y = ((H * s.ry - t * (22 + s.speed * 28)) % H + H) % H;
        const glow = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * 2.6 + s.phase));
        const r = s.size * 3.8;
        const g = ctx.createRadialGradient(x, y, 0.5, x, y, r);
        g.addColorStop(0, accentColor); g.addColorStop(1, "transparent");
        ctx.globalAlpha = glow * 0.75 * intensity;
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
    } else if (fxType === "stars_meteors") {
      for (let i = 0; i < count; i++) {
        const s = SEEDS[i];
        const tw = 0.2 + 0.8 * (0.5 + 0.5 * Math.sin(t * 2.4 + s.phase));
        ctx.globalAlpha = tw * 0.65 * intensity;
        ctx.fillStyle = accentColor;
        ctx.beginPath(); ctx.arc(W * s.rx, H * s.ry * 0.78, s.size * 0.65, 0, Math.PI * 2); ctx.fill();
      }
      for (let k = 0; k < 3; k++) {
        const cyc = (t + k * 2.4) % 6.2;
        if (cyc < 0.9) {
          const p = cyc / 0.9;
          const sx = W * (0.92 - k * 0.22) - p * W * 0.52;
          const sy = H * (0.08 + k * 0.14) + p * H * 0.24;
          const mg = ctx.createLinearGradient(sx + 130, sy - 54, sx, sy);
          mg.addColorStop(0, "transparent"); mg.addColorStop(1, accentColor);
          ctx.globalAlpha = Math.sin(p * Math.PI) * 0.85 * intensity;
          ctx.strokeStyle = mg; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.moveTo(sx + 130, sy - 54); ctx.lineTo(sx, sy); ctx.stroke();
        }
      }
    } else if (fxType === "doves") {
      const birds = Math.max(4, Math.round(9 * intensity));
      for (let i = 0; i < birds; i++) {
        const s = SEEDS[i * 3];
        const x = ((W * s.rx - t * (34 + s.speed * 42)) % (W + 140) + (W + 140)) % (W + 140) - 70;
        const y = H * (0.14 + (i % 5) * 0.13) + Math.sin(t * 1.4 + s.phase) * 24;
        const flap = Math.sin(t * 6.2 + s.phase) * 9;
        const sc = 0.75 + (i % 3) * 0.28;
        ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
        ctx.globalAlpha = 0.52 * intensity;
        ctx.strokeStyle = accentColor; ctx.lineWidth = 2.6; ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-20, -3 + flap);
        ctx.quadraticCurveTo(-8, -14 - flap * 0.4, 0, 0);
        ctx.quadraticCurveTo(8, -14 - flap * 0.4, 20, -3 + flap);
        ctx.stroke(); ctx.restore();
      }
    } else if (fxType === "butterflies") {
      const n = Math.max(5, Math.round(11 * intensity));
      for (let i = 0; i < n; i++) {
        const s = SEEDS[i * 4];
        const x = (W * s.rx + Math.sin(t * (0.5 + s.speed * 0.4) + s.phase) * 140 + W) % W;
        const y = ((H * s.ry - t * (16 + s.speed * 20)) % (H + 80) + (H + 80)) % (H + 80) - 40;
        const flap = 0.35 + 0.65 * Math.abs(Math.sin(t * 7.5 + s.phase));
        ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t + s.phase) * 0.25);
        ctx.globalAlpha = 0.48 * intensity;
        [-1, 1].forEach((dir) => {
          ctx.save(); ctx.scale(dir * flap, 1);
          ctx.fillStyle = accentColor;
          ctx.beginPath(); ctx.ellipse(9, -5, 10, 6.5, -0.3, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.ellipse(7, 5, 7, 4.5, 0.35, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        });
        ctx.restore();
      }
    } else if (fxType === "god_rays") {
      for (let i = 0; i < 5; i++) {
        const sway = Math.sin(t * 0.35 + i * 1.4) * 90;
        const topX = W * (0.12 + i * 0.19) + sway * 0.3;
        const botX = W * (0.04 + i * 0.23) - sway;
        const grad = ctx.createLinearGradient(topX, 0, botX, H * 0.92);
        grad.addColorStop(0, accentColor); grad.addColorStop(1, "transparent");
        ctx.globalAlpha = 0.08 * intensity;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(topX - 42, 0); ctx.lineTo(topX + 42, 0);
        ctx.lineTo(botX + 145, H * 0.95); ctx.lineTo(botX - 145, H * 0.95);
        ctx.closePath(); ctx.fill();
      }
    } else if (fxType === "aurora_ribbons") {
      for (let b = 0; b < 3; b++) {
        const baseY = H * (0.14 + b * 0.11);
        ctx.beginPath(); ctx.moveTo(0, baseY);
        for (let x = 0; x <= W; x += 48) {
          ctx.lineTo(x, baseY + Math.sin(x * 0.004 + t * (0.7 + b * 0.22) + b) * 44);
        }
        ctx.lineTo(W, baseY + 170); ctx.lineTo(0, baseY + 170); ctx.closePath();
        const ag = ctx.createLinearGradient(0, baseY - 20, 0, baseY + 170);
        ag.addColorStop(0, accentColor); ag.addColorStop(1, "transparent");
        ctx.globalAlpha = 0.14 * intensity;
        ctx.fillStyle = ag; ctx.fill();
      }
    } else if (fxType === "golden_dust") {
      for (let i = 0; i < count; i++) {
        const s = SEEDS[i];
        const x = ((W * s.rx + t * (8 + s.speed * 14)) % W + W) % W;
        const y = (H * s.ry + Math.sin(t * 0.6 + s.phase) * 35 + H) % H;
        ctx.globalAlpha = (0.15 + 0.45 * (0.5 + 0.5 * Math.sin(t * 1.9 + s.phase))) * intensity;
        ctx.fillStyle = accentColor;
        ctx.beginPath(); ctx.arc(x, y, s.size * 0.55, 0, Math.PI * 2); ctx.fill();
      }
    } else if (fxType === "snow_peace") {
      for (let i = 0; i < count; i++) {
        const s = SEEDS[i];
        const x = (W * s.rx + Math.sin(t * 0.9 + s.phase) * 40 + W) % W;
        const y = ((H * s.ry + t * (28 + s.speed * 38)) % (H + 20)) - 10;
        ctx.globalAlpha = (0.2 + (i % 4) * 0.12) * intensity;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(x, y, 1.8 + (i % 3) * 1.4, 0, Math.PI * 2); ctx.fill();
      }
    } else if (fxType === "floating_dhikr") {
      ctx.font = `700 ${Math.round(Math.max(18, W * 0.017))}px 'Amiri', serif`;
      ctx.textAlign = "center";
      ctx.direction = "rtl";
      const n = Math.min(8, Math.max(4, Math.round(8 * intensity)));
      for (let i = 0; i < n; i++) {
        const s = SEEDS[i * 5];
        const x = W * (0.12 + ((i * 0.19) % 0.78)) + Math.sin(t * 0.4 + s.phase) * 35;
        const y = ((H * s.ry - t * (14 + (i % 3) * 6)) % (H + 80) + (H + 80)) % (H + 80) - 40;
        const fadeEdge = Math.sin(Math.max(0, Math.min(1, y / H)) * Math.PI);
        ctx.globalAlpha = 0.16 * fadeEdge * intensity;
        ctx.fillStyle = accentColor;
        ctx.fillText(DHIKR_WORDS[i % DHIKR_WORDS.length], x, y);
      }
    } else if (fxType === "crescents") {
      const n = Math.min(22, Math.round(24 * intensity));
      for (let i = 0; i < n; i++) {
        const s = SEEDS[i];
        const x = (W * s.rx + Math.sin(t * 0.7 + s.phase) * 40 + W) % W;
        const y = ((H * s.ry - t * (20 + s.speed * 22)) % (H + 60) + (H + 60)) % (H + 60) - 30;
        ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 0.9 + s.phase) * 0.25);
        ctx.globalAlpha = 0.34 * intensity; ctx.fillStyle = accentColor;
        if (i % 2 === 0) {
          const r = 8 + (i % 4) * 3;
          ctx.beginPath(); ctx.arc(0, 0, r, 0.4, Math.PI * 1.75);
          ctx.arc(r * 0.36, -r * 0.15, r * 0.76, Math.PI * 1.7, 0.45, true); ctx.fill();
        } else {
          const r = 5 + (i % 3) * 2;
          ctx.fillRect(-r, -r, r * 2, r * 2); ctx.rotate(Math.PI / 4); ctx.fillRect(-r, -r, r * 2, r * 2);
        }
        ctx.restore();
      }
    } else if (fxType === "lanterns") {
      [[W * 0.10, 115, 0], [W * 0.19, 78, 1.3], [W * 0.81, 86, 2.2], [W * 0.90, 128, 0.8]].forEach(([lx, len, ph]) => {
        const ang = Math.sin(t * 1.2 + ph) * 0.085;
        ctx.save(); ctx.translate(lx, 0); ctx.rotate(ang);
        ctx.globalAlpha = 0.65 * intensity; ctx.strokeStyle = accentColor; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, len); ctx.stroke();
        const lg = ctx.createRadialGradient(0, len + 20, 4, 0, len + 20, 72);
        lg.addColorStop(0, accentColor); lg.addColorStop(1, "transparent");
        ctx.globalAlpha = 0.38 * intensity; ctx.fillStyle = lg;
        ctx.beginPath(); ctx.arc(0, len + 20, 72, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 0.75 * intensity; ctx.fillStyle = accentColor;
        ctx.beginPath(); ctx.moveTo(0, len); ctx.lineTo(13, len + 16); ctx.lineTo(8, len + 36);
        ctx.lineTo(-8, len + 36); ctx.lineTo(-13, len + 16); ctx.closePath(); ctx.fill();
        ctx.restore();
      });
    } else if (fxType === "petals") {
      const n = Math.min(34, Math.round(38 * intensity));
      for (let i = 0; i < n; i++) {
        const s = SEEDS[i];
        const x = (W * s.rx + Math.sin(t * 1.1 + s.phase) * 75 + W) % W;
        const y = ((H * s.ry + t * (40 + s.speed * 32)) % (H + 40)) - 20;
        ctx.save(); ctx.translate(x, y); ctx.rotate(t * 1.1 + s.phase);
        ctx.globalAlpha = 0.36 * intensity; ctx.fillStyle = accentColor;
        ctx.beginPath(); ctx.ellipse(0, 0, 5 + s.size, 2.8 + s.size * 0.4, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    } else if (fxType === "rain_soft") {
      ctx.strokeStyle = accentColor; ctx.lineWidth = 1.6; ctx.lineCap = "round";
      for (let i = 0; i < count; i++) {
        const s = SEEDS[i];
        const x = W * s.rx;
        const y = ((H * s.ry + t * 420 * s.speed) % (H + 60)) - 30;
        ctx.globalAlpha = 0.25 * intensity;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 18 + s.size * 2.5); ctx.stroke();
      }
    } else if (fxType === "mandala_bg") {
      ctx.translate(W / 2, H * 0.48); ctx.rotate(t * 0.06);
      ctx.strokeStyle = accentColor; ctx.globalAlpha = 0.14 * intensity; ctx.lineWidth = 2;
      const r = Math.min(W, H) * 0.38;
      for (let k = 0; k < 4; k++) { ctx.rotate(Math.PI / 4); ctx.strokeRect(-r / 1.41, -r / 1.41, (r / 1.41) * 2, (r / 1.41) * 2); }
      ctx.beginPath(); ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, r * 0.64, 0, Math.PI * 2); ctx.stroke();
    }

    ctx.restore();
  }

  function startLoop() {
    if (!rafId) rafId = requestAnimationFrame(drawFrame);
  }

  window.TilawatChannelFx = {
    setConfig(type, level = 0.7, color = "#e0be74") {
      fxType = type || "none";
      intensity = Math.max(0, Math.min(1, Number(level ?? 0.7)));
      accentColor = color || "#e0be74";
      if (fxType === "none" || intensity <= 0.05) {
        if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
        ctx.clearRect(0, 0, W, H);
      } else {
        startLoop();
      }
    }
  };
})();