// js/core/friday-sunnah-hub.js — وضع الجمعة التلقائي v104 (يظهر تلقائياً من مغرب الخميس حتى مغرب الجمعة فقط)
(function () {
  "use strict";
  if (window.__TILAWAT_FRIDAY_HUB_V104__) return;
  window.__TILAWAT_FRIDAY_HUB_V104__ = true;

  const STATE_KEY = "tilawat_friday_hub_state_v1";
  const COORDS_KEY = "user_coords_v1";
  const KAHF_START_PAGE = 293;
  const KAHF_END_PAGE = 304;
  const KAHF_PAGES = 12;

  const SUNNAH_ITEMS = [
    { id: "ghusl", label: "الاغتسال ليوم الجمعة" },
    { id: "siwak", label: "السواك والتطيّب ولبس أحسن الثياب" },
    { id: "early", label: "التبكير إلى المسجد والمشي بسكينة" },
    { id: "kahf", label: "قراءة سورة الكهف كاملة" },
    { id: "salawat", label: "الإكثار من الصلاة على النبي ﷺ" },
    { id: "khutbah", label: "الإنصات للخطبة وعدم اللغو" },
    { id: "dua_hour", label: "تحرّي ساعة الإجابة قبل المغرب" }
  ];

  const FRIDAY_DUAS = [
    "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْهُدَى وَالتُّقَى وَالْعَفَافَ وَالْغِنَى.",
    "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ.",
    "اللَّهُمَّ اغْفِرْ لِي وَلِوَالِدَيَّ وَلِلْمُؤْمِنِينَ وَالْمُؤْمِنَاتِ يَوْمَ يَقُومُ الْحِسَابُ.",
    "يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ."
  ];

  const SVG = {
    moonStar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/><path d="M19 3v4M21 5h-4"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H11a3 3 0 0 1 3 3v14a2 2 0 0 0-2-2H4.5A2.5 2.5 0 0 1 2 15.5z"/><path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H13a3 3 0 0 0-3 3v14a2 2 0 0 1 2-2h7.5a2.5 2.5 0 0 0 2.5-2.5z"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.14v14l11-7-11-7z"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>'
  };

  let tickTimer = null;
  let forcePreview = false;

  // حساب وقت غروب الشمس (أذان المغرب) فلكياً بدقة لإحداثيات المستخدم أوفلاين
  function computeMaghribDate(baseDate) {
    let lat = 30.0444, lng = 31.2357;
    try {
      const c = JSON.parse(localStorage.getItem(COORDS_KEY) || "null");
      if (c && isFinite(c.lat) && isFinite(c.lng)) { lat = Number(c.lat); lng = Number(c.lng); }
    } catch {}
    const y = baseDate.getFullYear();
    const m = baseDate.getMonth() + 1;
    const d = baseDate.getDate();
    let Y = y, M = m;
    if (M <= 2) { Y -= 1; M += 12; }
    const A = Math.floor(Y / 100);
    const B = 2 - A + Math.floor(A / 4);
    const jd = Math.floor(365.25 * (Y + 4716)) + Math.floor(30.6001 * (M + 1)) + d + B - 1524.5 - (lng / 360);
    const D = jd - 2451545.0;
    const g = (357.529 + 0.98560028 * D) % 360;
    const q = (280.459 + 0.98564736 * D) % 360;
    const L = (q + 1.915 * Math.sin(g * Math.PI / 180) + 0.020 * Math.sin(2 * g * Math.PI / 180)) % 360;
    const e = 23.439 - 0.00000036 * D;
    const RA = Math.atan2(Math.cos(e * Math.PI / 180) * Math.sin(L * Math.PI / 180), Math.cos(L * Math.PI / 180)) * 180 / Math.PI / 15;
    const decl = Math.asin(Math.sin(e * Math.PI / 180) * Math.sin(L * Math.PI / 180));
    const eqt = (q / 15) - ((RA + 24) % 24);
    const tz = -baseDate.getTimezoneOffset() / 60;
    const dhuhrH = 12 + tz - (lng / 15) - eqt;
    const latR = lat * Math.PI / 180;
    const cosH = (-Math.sin(0.833 * Math.PI / 180) - Math.sin(latR) * Math.sin(decl)) / (Math.cos(latR) * Math.cos(decl));
    const clamped = Math.max(-0.99, Math.min(0.99, cosH));
    const ha = Math.acos(clamped) * 180 / Math.PI / 15;
    const maghribH = dhuhrH + ha;
    const hh = Math.floor(maghribH);
    const mm = Math.floor((maghribH - hh) * 60);
    const out = new Date(y, m - 1, d, hh, mm, 0, 0);
    return out;
  }

  function getFridayWindowStatus(now = new Date()) {
    const day = now.getDay(); // 4 = Thursday, 5 = Friday
    if (day === 4) {
      const thuMaghrib = computeMaghribDate(now);
      if (now >= thuMaghrib) {
        const friDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
        const friMaghrib = computeMaghribDate(friDate);
        return { active: true, isNight: true, friMaghrib, weekKey: friDate.getFullYear() + "-" + (friDate.getMonth() + 1) + "-" + friDate.getDate() };
      }
      return { active: false };
    }
    if (day === 5) {
      const friMaghrib = computeMaghribDate(now);
      if (now < friMaghrib) {
        return { active: true, isNight: false, friMaghrib, weekKey: now.getFullYear() + "-" + (now.getMonth() + 1) + "-" + now.getDate() };
      }
      return { active: false };
    }
    if (forcePreview) {
      const fakeMaghrib = new Date(now.getTime() + 52 * 60000);
      return { active: true, isNight: false, friMaghrib: fakeMaghrib, weekKey: "preview_" + now.getDate() };
    }
    return { active: false };
  }

  function loadState(weekKey) {
    try {
      const s = JSON.parse(localStorage.getItem(STATE_KEY) || "null");
      if (s && s.weekKey === weekKey) return s;
    } catch {}
    return { weekKey, salawat: 0, kahfPage: KAHF_START_PAGE - 1, kahfDone: false, checks: {} };
  }

  function saveState(st) {
    try { localStorage.setItem(STATE_KEY, JSON.stringify(st)); } catch {}
  }

  function syncKahfProgressFromMushaf(st) {
    const mp = Number(localStorage.getItem("tilawat_mushaf_page") || 0);
    if (mp >= KAHF_START_PAGE && mp <= KAHF_END_PAGE) {
      if (mp > (st.kahfPage || 0)) {
        st.kahfPage = mp;
        if (mp >= KAHF_END_PAGE) {
          st.kahfDone = true;
          st.checks.kahf = true;
        }
        saveState(st);
      }
    }
    return st;
  }

  function fmtCountdown(sec) {
    const s = Math.max(0, Math.floor(sec));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0") + ":" + String(r).padStart(2, "0");
  }

  function injectStyles() {
    if (document.getElementById("tilawatFridayHubCss")) return;
    const css = [
      ".fsh-card {",
      "  margin: 0 0 18px; padding: 17px 16px; border-radius: 22px; direction: rtl; position: relative; overflow: hidden;",
      "  background: radial-gradient(circle at top left, rgba(224,190,116,0.22), transparent 56%), linear-gradient(155deg, color-mix(in srgb, var(--surface) 86%, #0a2a1e), var(--surface));",
      "  border: 1.5px solid color-mix(in srgb, var(--gold, #d4af64) 55%, var(--border));",
      "  box-shadow: 0 14px 36px rgba(0,0,0,0.28);",
      "  display: flex; flex-direction: column; gap: 13px;",
      "}",
      ".fsh-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }",
      ".fsh-title-grp { display: flex; align-items: center; gap: 10px; }",
      ".fsh-orb {",
      "  width: 42px; height: 42px; border-radius: 14px; flex-shrink: 0;",
      "  background: linear-gradient(135deg, #f0d48d, #b88b3a); color: #061b14;",
      "  display: grid; place-items: center; box-shadow: 0 6px 18px rgba(212,175,100,0.34);",
      "}",
      ".fsh-orb svg { width: 22px; height: 22px; }",
      ".fsh-title-grp h3 { margin: 0; font-family: 'Amiri', serif; font-size: 1.24rem; color: var(--gold, #e0be74); line-height: 1.2; }",
      ".fsh-title-grp small { display: block; font-size: 0.76rem; color: var(--muted); }",
      ".fsh-badge {",
      "  padding: 4px 11px; border-radius: 999px; font-size: 0.73rem; font-weight: 800;",
      "  background: rgba(16,185,129,0.18); color: #34d399; border: 1px solid rgba(16,185,129,0.38);",
      "}",
      "[data-theme='light'] .fsh-badge { color: #047857; }",
      "",
      ".fsh-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 11px; }",
      "@media (max-width: 680px) { .fsh-grid { grid-template-columns: 1fr; } }",
      ".fsh-box {",
      "  padding: 13px; border-radius: 16px;",
      "  background: color-mix(in srgb, var(--bg) 54%, var(--surface));",
      "  border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 28%, var(--border));",
      "  display: flex; flex-direction: column; gap: 9px;",
      "}",
      ".fsh-box-hd { display: flex; align-items: center; justify-content: space-between; gap: 6px; }",
      ".fsh-box-hd strong { font-size: 0.9rem; color: var(--gold, #e0be74); display: inline-flex; align-items: center; gap: 6px; }",
      ".fsh-box-hd strong svg { width: 16px; height: 16px; }",
      ".fsh-prog-track { width: 100%; height: 8px; border-radius: 999px; background: color-mix(in srgb, var(--border) 85%, transparent); overflow: hidden; }",
      ".fsh-prog-fill { height: 100%; border-radius: 999px; background: linear-gradient(90deg, #10b981, #eccd82); transition: width 0.3s ease; }",
      ".fsh-row { display: flex; gap: 7px; flex-wrap: wrap; align-items: center; }",
      ".fsh-btn {",
      "  min-height: 36px; padding: 7px 12px; border-radius: 11px; font-family: inherit; font-size: 0.79rem; font-weight: 800;",
      "  cursor: pointer; text-decoration: none; display: inline-flex; align-items: center; justify-content: center; gap: 5px;",
      "  border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 36%, var(--border));",
      "  background: color-mix(in srgb, var(--bg) 44%, var(--surface)); color: var(--text);",
      "  transition: transform 0.12s ease;",
      "}",
      ".fsh-btn:active { transform: scale(0.94); }",
      ".fsh-btn svg { width: 14px; height: 14px; }",
      ".fsh-btn.gold { background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14; border-color: transparent; }",
      ".fsh-btn.emerald { background: linear-gradient(135deg, #10b981, #047857); color: #fff; border-color: transparent; }",
      "",
      "/* عداد الصلاة على النبي ﷺ */",
      ".fsh-salawat-num { font-size: 1.85rem; font-weight: 900; color: var(--gold, #e0be74); text-align: center; font-variant-numeric: tabular-nums; line-height: 1.1; }",
      ".fsh-salawat-formula { font-family: 'Amiri', serif; font-size: 0.96rem; color: var(--text); text-align: center; opacity: 0.9; }",
      "",
      "/* قائمة سنن الجمعة */",
      ".fsh-sunnah-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(195px, 1fr)); gap: 7px; }",
      ".fsh-check-item {",
      "  display: flex; align-items: center; gap: 8px; padding: 8px 10px; border-radius: 11px; cursor: pointer;",
      "  background: color-mix(in srgb, var(--bg) 50%, var(--surface)); border: 1px solid var(--border);",
      "  font-size: 0.79rem; font-weight: 700; color: var(--text); transition: all 0.15s ease;",
      "}",
      ".fsh-check-item.done { border-color: rgba(16,185,129,0.5); background: rgba(16,185,129,0.12); color: #34d399; }",
      "[data-theme='light'] .fsh-check-item.done { color: #047857; }",
      ".fsh-check-item input { width: 16px; height: 16px; accent-color: #10b981; flex-shrink: 0; }",
      "",
      "/* ساعة الإجابة قبل المغرب بنصف ساعة */",
      ".fsh-hour-banner {",
      "  padding: 12px 14px; border-radius: 15px;",
      "  background: linear-gradient(135deg, rgba(224,190,116,0.14), rgba(16,185,129,0.1));",
      "  border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 44%, var(--border));",
      "  display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;",
      "}",
      ".fsh-hour-banner.is-now {",
      "  background: linear-gradient(135deg, rgba(16,185,129,0.24), rgba(224,190,116,0.18));",
      "  border-color: #34d399; box-shadow: 0 0 22px rgba(16,185,129,0.22);",
      "}",
      ".fsh-hour-clk { font-size: 1.25rem; font-weight: 900; color: var(--gold, #e0be74); font-variant-numeric: tabular-nums; direction: ltr; }"
    ].join("\n");
    const st = document.createElement("style");
    st.id = "tilawatFridayHubCss";
    st.textContent = css;
    document.head.appendChild(st);
  }

  function updateAnswerHourClock(status) {
    const clkEl = document.getElementById("fshAnswerClock");
    const lblEl = document.getElementById("fshAnswerLabel");
    const subEl = document.getElementById("fshAnswerSub");
    const boxEl = document.getElementById("fshAnswerBanner");
    if (!clkEl || !status || !status.friMaghrib) return;

    const nowMs = Date.now();
    const maghribMs = status.friMaghrib.getTime();
    const answerStartMs = maghribMs - 30 * 60000;

    if (nowMs >= maghribMs) {
      // انتهى وقت الجمعة عند أذان المغرب -> إخفاء البطاقة تلقائياً!
      if (!forcePreview) {
        document.getElementById("fridaySunnahHubCard")?.remove();
        if (tickTimer) { clearInterval(tickTimer); tickTimer = null; }
      }
      return;
    }

    if (nowMs >= answerStartMs) {
      const remSec = Math.max(0, Math.floor((maghribMs - nowMs) / 1000));
      boxEl?.classList.add("is-now");
      if (lblEl) lblEl.textContent = "✨ ساعة الإجابة الآن — قبل المغرب بنصف ساعة!";
      if (subEl) subEl.textContent = FRIDAY_DUAS[Math.floor((nowMs / 15000) % FRIDAY_DUAS.length)];
      clkEl.textContent = fmtCountdown(remSec);
    } else {
      const remSec = Math.max(0, Math.floor((answerStartMs - nowMs) / 1000));
      boxEl?.classList.remove("is-now");
      if (lblEl) lblEl.textContent = "عدّاد ساعة الإجابة (آخر 30 دقيقة قبل المغرب)";
      const magStr = status.friMaghrib.toLocaleTimeString("ar-EG", { hour: "numeric", minute: "2-digit" });
      if (subEl) subEl.textContent = "تبدأ ساعة الإجابة قبل أذان المغرب (" + magStr + ") بنصف ساعة بإذن الله";
      clkEl.textContent = fmtCountdown(remSec);
    }
  }

  function renderFridayHub() {
    const status = getFridayWindowStatus();
    const existing = document.getElementById("fridaySunnahHubCard");
    if (!status.active) {
      if (existing) existing.remove();
      if (tickTimer) { clearInterval(tickTimer); tickTimer = null; }
      return;
    }

    const tabHome = document.getElementById("tab-home");
    if (!tabHome) return;

    injectStyles();
    const st = syncKahfProgressFromMushaf(loadState(status.weekKey));

    let card = existing;
    if (!card) {
      const anchor = document.getElementById("homeQuickHub") || tabHome.querySelector(".home-hero");
      if (!anchor) return;
      card = document.createElement("section");
      card.id = "fridaySunnahHubCard";
      card.className = "fsh-card";
      anchor.insertAdjacentElement("afterend", card);
    }

    const kahfReadPages = st.kahfDone ? KAHF_PAGES : Math.max(0, Math.min(KAHF_PAGES, (st.kahfPage || (KAHF_START_PAGE - 1)) - KAHF_START_PAGE + 1));
    const kahfPct = Math.round((kahfReadPages / KAHF_PAGES) * 100);
    const kahfOpenPage = st.kahfDone ? KAHF_START_PAGE : Math.max(KAHF_START_PAGE, Math.min(KAHF_END_PAGE, (st.kahfPage || (KAHF_START_PAGE - 1)) + (kahfReadPages > 0 ? 0 : 1)));

    const salawatTarget = st.salawat < 100 ? 100 : (st.salawat < 300 ? 300 : (st.salawat < 1000 ? 1000 : 1000));
    const salawatPct = Math.min(100, Math.round((st.salawat / salawatTarget) * 100));

    const doneSunnahs = SUNNAH_ITEMS.filter((it) => Boolean(st.checks[it.id])).length;

    card.innerHTML = [
      '<div class="fsh-head">',
      '  <div class="fsh-title-grp">',
      '    <span class="fsh-orb">' + SVG.moonStar + '</span>',
      '    <div><h3>' + (status.isNight ? "ليلة الجمعة المباركة ✨" : "جمعة مباركة • سنن يوم الجمعة") + '</h3><small>بطاقة تلقائية تظهر من مغرب الخميس حتى مغرب الجمعة</small></div>',
      '  </div>',
      '  <span class="fsh-badge">' + doneSunnahs + ' / ' + SUNNAH_ITEMS.length + ' سنن مُنجزة</span>',
      '</div>',

      '<div class="fsh-grid">',
      // 1) سورة الكهف + شريط التقدم
      '  <div class="fsh-box">',
      '    <div class="fsh-box-hd">',
      '      <strong>' + SVG.book + '<span>سورة الكهف (نور ما بين الجمعتين)</span></strong>',
      '      <span style="font-size:0.74rem;font-weight:800;color:#34d399;">' + kahfPct + '%</span>',
      '    </div>',
      '    <div class="fsh-prog-track"><div class="fsh-prog-fill" style="width:' + kahfPct + '%;"></div></div>',
      '    <div style="font-size:0.75rem;color:var(--muted);display:flex;justify-content:space-between;">',
      '      <span>' + (st.kahfDone ? "أتممت قراءة سورة الكهف بحمد الله ✓" : ("قرأت " + kahfReadPages + " من " + KAHF_PAGES + " صفحة (ص 293–304)")) + '</span>',
      '    </div>',
      '    <div class="fsh-row">',
      '      <a class="fsh-btn gold" href="mushaf.html?page=' + kahfOpenPage + '" style="flex:1;">' + SVG.book + '<span>' + (kahfReadPages > 0 && !st.kahfDone ? ("متابعة الكهف (ص " + kahfOpenPage + ")") : "افتح سورة الكهف") + '</span></a>',
      '      <button type="button" class="fsh-btn" id="fshListenKahfBtn">' + SVG.play + '<span>استماع</span></button>',
      '      <button type="button" class="fsh-btn ' + (st.kahfDone ? "emerald" : "") + '" id="fshToggleKahfDoneBtn" title="تحديد كـ مكتملة">' + SVG.check + '</button>',
      '    </div>',
      '  </div>',

      // 2) عداد الصلاة على النبي ﷺ
      '  <div class="fsh-box">',
      '    <div class="fsh-box-hd">',
      '      <strong><span>عداد الصلاة على النبي ﷺ</span></strong>',
      '      <span style="font-size:0.73rem;color:var(--muted);">الهدف: ' + salawatTarget + '</span>',
      '    </div>',
      '    <div class="fsh-salawat-formula">اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ ﷺ</div>',
      '    <div class="fsh-salawat-num" id="fshSalawatNum">' + Number(st.salawat || 0).toLocaleString("ar-EG") + '</div>',
      '    <div class="fsh-prog-track"><div class="fsh-prog-fill" style="width:' + salawatPct + '%;"></div></div>',
      '    <div class="fsh-row" style="justify-content:center;">',
      '      <button type="button" class="fsh-btn gold" data-fsh-salawat="1" style="flex:1;">+1 صلاة ﷺ</button>',
      '      <button type="button" class="fsh-btn" data-fsh-salawat="10">+10</button>',
      '      <button type="button" class="fsh-btn" data-fsh-salawat="100">+100</button>',
      '    </div>',
      '  </div>',
      '</div>',

      // 3) قائمة سنن الجمعة
      '<div class="fsh-sunnah-grid">' +
        SUNNAH_ITEMS.map((it) => {
          const checked = Boolean(st.checks[it.id]);
          return '<label class="fsh-check-item ' + (checked ? "done" : "") + '">' +
            '<input type="checkbox" data-fsh-chk="' + it.id + '" ' + (checked ? "checked" : "") + ' />' +
            '<span>' + it.label + '</span>' +
          '</label>';
        }).join("") +
      '</div>',

      // 4) عدّاد ساعة الإجابة قبل المغرب بنصف ساعة
      '<div class="fsh-hour-banner" id="fshAnswerBanner">',
      '  <div style="flex:1;min-width:190px;">',
      '    <strong id="fshAnswerLabel" style="display:flex;align-items:center;gap:6px;font-size:0.86rem;color:var(--gold);">' + SVG.clock + '<span>عدّاد ساعة الإجابة قبل المغرب بنصف ساعة</span></strong>',
      '    <div id="fshAnswerSub" style="font-size:0.76rem;color:var(--muted);margin-top:3px;line-height:1.55;"></div>',
      '  </div>',
      '  <div class="fsh-hour-clk" id="fshAnswerClock">--:--:--</div>',
      '</div>'
    ].join("\n");

    // ربط الأزرار
    document.getElementById("fshToggleKahfDoneBtn").onclick = () => {
      st.kahfDone = !st.kahfDone;
      st.kahfPage = st.kahfDone ? KAHF_END_PAGE : (KAHF_START_PAGE - 1);
      st.checks.kahf = st.kahfDone;
      saveState(st);
      renderFridayHub();
      if (typeof window.showToast === "function") {
        window.showToast(st.kahfDone ? "تقبل الله! أتممت سورة الكهف لهذا الأسبوع ✓" : "تم إلغاء تحديد سورة الكهف");
      }
    };

    document.getElementById("fshListenKahfBtn").onclick = () => {
      const b = window.__TILAWAT_KHATMAH_BRIDGE__;
      if (b && typeof b.playListeningKhatmah === "function") {
        const recId = localStorage.getItem("selected_reciter") || "yasser";
        b.playListeningKhatmah(recId, 18, 0, "forward");
        if (typeof window.showToast === "function") window.showToast("🎧 جاري تشغيل سورة الكهف...");
      }
    };

    card.querySelectorAll("[data-fsh-salawat]").forEach((btn) => {
      btn.onclick = () => {
        const add = Number(btn.dataset.fshSalawat || 1);
        st.salawat = Number(st.salawat || 0) + add;
        if (st.salawat >= 100) st.checks.salawat = true;
        saveState(st);
        if (navigator.vibrate) navigator.vibrate(12);
        renderFridayHub();
      };
    });

    card.querySelectorAll("[data-fsh-chk]").forEach((chk) => {
      chk.onchange = () => {
        st.checks[chk.dataset.fshChk] = chk.checked;
        if (chk.dataset.fshChk === "kahf") {
          st.kahfDone = chk.checked;
          if (chk.checked) st.kahfPage = KAHF_END_PAGE;
        }
        saveState(st);
        renderFridayHub();
      };
    });

    updateAnswerHourClock(status);
    if (tickTimer) clearInterval(tickTimer);
    tickTimer = setInterval(() => updateAnswerHourClock(status), 1000);
  }

  window.toggleFridayHubPreview = () => {
    forcePreview = !forcePreview;
    renderFridayHub();
  };

  function bootFridayHub() {
    renderFridayHub();
    // إعادة الفحص كل 5 دقائق لظهورها التلقائي فور أذان مغرب الخميس وإخفائها عند مغرب الجمعة
    setInterval(renderFridayHub, 300000);
    window.addEventListener("focus", renderFridayHub);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(bootFridayHub, 220));
  } else {
    setTimeout(bootFridayHub, 220);
  }
})();
