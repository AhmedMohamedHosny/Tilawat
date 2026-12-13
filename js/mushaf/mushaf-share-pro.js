// js/mushaf/mushaf-share-pro.js — v169: نافذة مشاركة آيات المصحف الاحترافية (بأسلوب وحي — صورة مصحف واحدة طويلة لعدة آيات من آية كذا إلى آية كذا مع إطار السورة وعلامة «منصة تلاوات» المائية، أو نص منسّق قابل للنسخ والمشاركة)
(function () {
  "use strict";
  if (window.__TILAWAT_MUSHAF_SHARE_PRO__) return;
  window.__TILAWAT_MUSHAF_SHARE_PRO__ = true;

  const SURAHS_LIST = [[1,"الفاتحة",7],[2,"البقرة",286],[3,"آل عمران",200],[4,"النساء",176],[5,"المائدة",120],[6,"الأنعام",165],[7,"الأعراف",206],[8,"الأنفال",75],[9,"التوبة",129],[10,"يونس",109],[11,"هود",123],[12,"يوسف",111],[13,"الرعد",43],[14,"إبراهيم",52],[15,"الحجر",99],[16,"النحل",128],[17,"الإسراء",111],[18,"الكهف",110],[19,"مريم",98],[20,"طه",135],[21,"الأنبياء",112],[22,"الحج",78],[23,"المؤمنون",118],[24,"النور",64],[25,"الفرقان",77],[26,"الشعراء",227],[27,"النمل",93],[28,"القصص",88],[29,"العنكبوت",69],[30,"الروم",60],[31,"لقمان",34],[32,"السجدة",30],[33,"الأحزاب",73],[34,"سبأ",54],[35,"فاطر",45],[36,"يس",83],[37,"الصافات",182],[38,"ص",88],[39,"الزمر",75],[40,"غافر",85],[41,"فصلت",54],[42,"الشورى",53],[43,"الزخرف",89],[44,"الدخان",59],[45,"الجاثية",37],[46,"الأحقاف",35],[47,"محمد",38],[48,"الفتح",29],[49,"الحجرات",18],[50,"ق",45],[51,"الذاريات",60],[52,"الطور",49],[53,"النجم",62],[54,"القمر",55],[55,"الرحمن",78],[56,"الواقعة",96],[57,"الحديد",29],[58,"المجادلة",22],[59,"الحشر",24],[60,"الممتحنة",13],[61,"الصف",14],[62,"الجمعة",11],[63,"المنافقون",11],[64,"التغابن",18],[65,"الطلاق",12],[66,"التحريم",12],[67,"الملك",30],[68,"القلم",52],[69,"الحاقة",52],[70,"المعارج",44],[71,"نوح",28],[72,"الجن",28],[73,"المزمل",20],[74,"المدثر",56],[75,"القيامة",40],[76,"الإنسان",31],[77,"المرسلات",50],[78,"النبأ",40],[79,"النازعات",46],[80,"عبس",42],[81,"التكوير",29],[82,"الانفطار",19],[83,"المطففين",36],[84,"الانشقاق",25],[85,"البروج",22],[86,"الطارق",17],[87,"الأعلى",19],[88,"الغاشية",26],[89,"الفجر",30],[90,"البلد",20],[91,"الشمس",15],[92,"الليل",21],[93,"الضحى",11],[94,"الشرح",8],[95,"التين",8],[96,"العلق",19],[97,"القدر",5],[98,"البينة",8],[99,"الزلزلة",8],[100,"العاديات",11],[101,"القارعة",11],[102,"التكاثر",8],[103,"العصر",3],[104,"الهمزة",9],[105,"الفيل",5],[106,"قريش",4],[107,"الماعون",7],[108,"الكوثر",3],[109,"الكافرون",6],[110,"النصر",3],[111,"المسد",5],[112,"الإخلاص",4],[113,"الفلق",5],[114,"الناس",6]];

  const surahCache = new Map();
  const tafsirCache = new Map();

  const THEMES = [
    { id: "obsidian", name: "ليلي أسود (وحي)", bg: "#050606", cardTop: "#0a0c0b", text: "#f4f2ec", numCol: "#4ade80", numRing: "#2d6a4f", bannerBg1: "#0c2219", bannerBg2: "#123426", bannerStroke: "#5c9e78", bannerOrn: "#8f3d58", muted: "#9aa59f" },
    { id: "emerald",  name: "زمردي تلاوات",    bg: "#051912", cardTop: "#09241b", text: "#f7f3e8", numCol: "#eccd82", numRing: "#b88b3a", bannerBg1: "#0c3526", bannerBg2: "#072017", bannerStroke: "#d4af64", bannerOrn: "#10b981", muted: "#9db8ad" },
    { id: "cream",    name: "ورق مصحف كريمي",  bg: "#fbf5e6", cardTop: "#f5ebd4", text: "#1e160d", numCol: "#8a5a14", numRing: "#c49a45", bannerBg1: "#f0e1bf", bannerBg2: "#e6d2a4", bannerStroke: "#9e7021", bannerOrn: "#0f6b4b", muted: "#6b5a45" },
    { id: "white",    name: "أبيض نقي",         bg: "#ffffff", cardTop: "#f4f6f5", text: "#111815", numCol: "#047857", numRing: "#34d399", bannerBg1: "#eaf5f0", bannerBg2: "#d8ece3", bannerStroke: "#0d7a57", bannerOrn: "#b88b3a", muted: "#586862" }
  ];

  let st = {
    open: false,
    mode: "image",
    surah: 2,
    fromAyah: 1,
    toAyah: 1,
    themeIdx: 0,
    fontSizeIdx: 1,
    align: "center",
    tafsirEd: "none",
    withHarakat: true,
    showWatermark: true,
    loading: false,
    pickerOpen: null,
    pickerSearch: ""
  };

  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }
  function toast(msg) {
    if (typeof window.showToast === "function") window.showToast(msg);
  }
  function toArDigits(n) {
    return String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]);
  }
  function stripHarakat(s) {
    return String(s || "").replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, "");
  }
  function getSurahMeta(n) {
    return SURAHS_LIST.find((x) => x[0] === Number(n)) || SURAHS_LIST[0];
  }

  async function ensureSurahLoaded(surahNum) {
    const s = Number(surahNum) || 1;
    if (surahCache.has(s)) return surahCache.get(s);
    try {
      const res = await fetch("https://api.alquran.cloud/v1/surah/" + s + "/quran-uthmani");
      if (res.ok) {
        const j = await res.json();
        const arr = (j?.data?.ayahs || []).map((a) => {
          let txt = String(a.text || "").trim();
          if (s !== 1 && s !== 9 && a.numberInSurah === 1) {
            txt = txt.replace(/^بِسْمِ\s+اللَّهِ\s+الرَّحْمَٰنِ\s+الرَّحِيمِ\s*/u, "").replace(/^بِسۡمِ\s+ٱللَّهِ\s+ٱلرَّحۡمَـٰنِ\s+ٱلرَّحِیمِ\s*/u, "").trim();
          }
          return { ayah: Number(a.numberInSurah), text: txt };
        });
        if (arr.length) {
          surahCache.set(s, arr);
          return arr;
        }
      }
    } catch {}
    const fallback = [];
    if (typeof window.__TILAWAT_GET_VERSE_TEXT__ === "function") {
      const meta = getSurahMeta(s);
      for (let a = 1; a <= meta[2]; a++) {
        const t = window.__TILAWAT_GET_VERSE_TEXT__(s, a);
        if (t) fallback.push({ ayah: a, text: t });
      }
    }
    if (fallback.length) return fallback;
    return [];
  }

  async function ensureTafsirLoaded(surahNum, ed) {
    if (!ed || ed === "none") return null;
    const key = surahNum + ":" + ed;
    if (tafsirCache.has(key)) return tafsirCache.get(key);
    try {
      const res = await fetch("https://api.alquran.cloud/v1/surah/" + surahNum + "/" + encodeURIComponent(ed));
      if (res.ok) {
        const j = await res.json();
        const mp = new Map();
        (j?.data?.ayahs || []).forEach((a) => mp.set(Number(a.numberInSurah), String(a.text || "").trim()));
        tafsirCache.set(key, mp);
        return mp;
      }
    } catch {}
    return null;
  }

  function getSelectedAyatList() {
    const arr = surahCache.get(st.surah) || [];
    const a1 = Math.min(st.fromAyah, st.toAyah);
    const a2 = Math.max(st.fromAyah, st.toAyah);
    const filtered = arr.filter((x) => x.ayah >= a1 && x.ayah <= a2);
    if (filtered.length) return filtered;
    if (typeof window.__TILAWAT_GET_VERSE_TEXT__ === "function") {
      const t = window.__TILAWAT_GET_VERSE_TEXT__(st.surah, a1);
      if (t) return [{ ayah: a1, text: t }];
    }
    return [];
  }

  function buildSharePlainText() {
    const meta = getSurahMeta(st.surah);
    const list = getSelectedAyatList();
    if (!list.length) return "";
    const joined = list.map((it) => {
      const body = st.withHarakat ? it.text : stripHarakat(it.text);
      return body + (list.length > 1 ? (" (" + toArDigits(it.ayah) + ")") : "");
    }).join(" ");
    const rangeLbl = st.fromAyah === st.toAyah
      ? toArDigits(st.fromAyah)
      : (toArDigits(st.fromAyah) + "–" + toArDigits(st.toAyah));
    const lines = [
      "﴿ " + joined + " ﴾",
      "[سورة " + meta[1] + ": " + rangeLbl + "]"
    ];
    if (st.tafsirEd !== "none") {
      const tMap = tafsirCache.get(st.surah + ":" + st.tafsirEd);
      if (tMap) {
        const tTexts = list.map((it) => tMap.get(it.ayah)).filter(Boolean);
        if (tTexts.length) lines.push("\nالتفسير الميسّر:\n" + tTexts.join(" "));
      }
    }
    if (st.showWatermark) lines.push("\nبواسطة منصة تلاوات");
    return lines.join("\n");
  }

  function drawRosette(ctx, cx, cy, r, strokeCol, fillCol) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = strokeCol;
    ctx.fillStyle = fillCol;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const ang = (i * Math.PI) / 8;
      const rad = i % 2 === 0 ? r : r * 0.62;
      if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
    }
    ctx.closePath();
    ctx.globalAlpha = 0.25; ctx.fill();
    ctx.globalAlpha = 0.85; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2);
    ctx.fillStyle = strokeCol; ctx.globalAlpha = 0.7; ctx.fill();
    ctx.restore();
  }

  let mspSurahFontReady = false;
  async function ensureSurahNamesFontLoaded() {
    if (mspSurahFontReady) return true;
    try {
      if (document.fonts && document.fonts.check("48px SurahNamesV1")) {
        mspSurahFontReady = true;
        return true;
      }
      const fontUrl = "https://verses.quran.foundation/fonts/quran/surah-names/v1/sura_names.woff2";
      let fontRes = null;
      if (window.isSecureContext && "caches" in window) {
        try {
          const cache = await caches.open("tilawat-mushaf-fonts-v1");
          fontRes = await cache.match(fontUrl);
          if (!fontRes) {
            const fetched = await fetch(fontUrl);
            if (fetched.ok) { cache.put(fontUrl, fetched.clone()); fontRes = fetched; }
          }
        } catch {}
      }
      const face = fontRes
        ? new FontFace("SurahNamesV1", await fontRes.arrayBuffer())
        : new FontFace("SurahNamesV1", "url(" + fontUrl + ")");
      await Promise.race([face.load(), new Promise((_, rej) => setTimeout(() => rej(new Error("t")), 7000))]);
      document.fonts.add(face);
      mspSurahFontReady = true;
      return true;
    } catch {
      return false;
    }
  }

  function drawSurahHeaderBanner(ctx, x, y, w, h, surahName, th, surahNum) {
    ctx.save();
    const bg = ctx.createLinearGradient(x, y, x + w, y);
    bg.addColorStop(0, th.bannerBg1);
    bg.addColorStop(0.5, th.bannerBg2);
    bg.addColorStop(1, th.bannerBg1);
    ctx.fillStyle = bg;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, 14); else ctx.rect(x, y, w, h);
    ctx.fill();

    ctx.strokeStyle = th.bannerStroke;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.lineWidth = 1.4;
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x + 8, y + 8, w - 16, h - 16, 10); else ctx.rect(x + 8, y + 8, w - 16, h - 16);
    ctx.stroke();
    ctx.globalAlpha = 1;

    const cy = y + h / 2;
    drawRosette(ctx, x + 56, cy, 24, th.bannerStroke, th.bannerOrn);
    drawRosette(ctx, x + 132, cy, 20, th.bannerStroke, th.bannerOrn);
    drawRosette(ctx, x + w - 56, cy, 24, th.bannerStroke, th.bannerOrn);
    drawRosette(ctx, x + w - 132, cy, 20, th.bannerStroke, th.bannerOrn);

    const midW = Math.min(400, w * 0.44);
    const midX = x + (w - midW) / 2;
    ctx.fillStyle = th.bg;
    ctx.strokeStyle = th.bannerStroke;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(midX, y + 11, midW, h - 22, 36); else ctx.rect(midX, y + 11, midW, h - 22);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = th.text;
    ctx.textBaseline = "middle";
    const hasSurahFont = mspSurahFontReady || (document.fonts && document.fonts.check("48px SurahNamesV1"));
    if (hasSurahFont && surahNum) {
      // خط أسماء السور الأصلي للمصحف الشريف (SurahNamesV1): "surah" يمين + "002" شمال
      const sid = String(surahNum).padStart(3, "0");
      ctx.font = "400 58px 'SurahNamesV1'";
      ctx.direction = "ltr";
      ctx.textAlign = "center";
      const wWord = ctx.measureText("surah").width;
      const wName = ctx.measureText(sid).width;
      const gap = 10;
      const tot = wWord + gap + wName;
      const cxMid = x + w / 2;
      ctx.fillText("surah", cxMid + tot / 2 - wWord / 2, cy + 3);
      ctx.fillText(sid, cxMid - tot / 2 + wName / 2, cy + 3);
    } else {
      ctx.font = "700 42px 'Amiri Quran', 'Amiri', serif";
      ctx.textAlign = "center";
      ctx.direction = "rtl";
      ctx.fillText("سُورَةُ " + surahName, x + w / 2, cy + 2);
    }
    ctx.restore();
  }

  // دائرة رقم الآية الأصلية بأسلوب مصحف المدينة المنورة (حلقة مزدوجة مزخرفة ببتلات ناعمة وتاج علوي وسفلي)
  function drawAyahMedallion(ctx, cx, cy, numStr, r, th) {
    ctx.save();
    ctx.translate(cx, cy);
    const R = r * 1.12;
    const petals = 12;

    // 1) الإكليل الخارجي الناعم ببتلات مقوّسة (Scalloped Rosette) بدون أي زوايا حادة
    ctx.fillStyle = th.bannerBg1;
    ctx.strokeStyle = th.bannerStroke;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    for (let i = 0; i < petals; i++) {
      const a0 = (i / petals) * Math.PI * 2 - Math.PI / 2;
      const aMid = ((i + 0.5) / petals) * Math.PI * 2 - Math.PI / 2;
      const a1 = ((i + 1) / petals) * Math.PI * 2 - Math.PI / 2;
      const x0 = Math.cos(a0) * (R * 0.88), y0 = Math.sin(a0) * (R * 0.92);
      const xC = Math.cos(aMid) * (R * 1.14), yC = Math.sin(aMid) * (R * 1.18);
      const x1 = Math.cos(a1) * (R * 0.88), y1 = Math.sin(a1) * (R * 0.92);
      if (i === 0) ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(xC, yC, x1, y1);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 2) تاج صغير علوي وسفلي مميز لمصحف المدينة المنورة
    ctx.fillStyle = th.bannerStroke;
    ctx.beginPath();
    ctx.moveTo(0, -R * 1.24);
    ctx.quadraticCurveTo(R * 0.2, -R * 1.04, 0, -R * 0.94);
    ctx.quadraticCurveTo(-R * 0.2, -R * 1.04, 0, -R * 1.24);
    ctx.moveTo(0, R * 1.24);
    ctx.quadraticCurveTo(R * 0.2, R * 1.04, 0, R * 0.94);
    ctx.quadraticCurveTo(-R * 0.2, R * 1.04, 0, R * 1.24);
    ctx.fill();

    // 3) الحلقة الدائرية الداخلية النظيفة
    ctx.fillStyle = th.bg;
    ctx.strokeStyle = th.numCol;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, 0, R * 0.72, R * 0.76, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 4) رقم الآية بالأرقام العربية الشرقية بخط المصحف
    const digitsLen = String(numStr || "").length;
    const numSz = Math.round(R * (digitsLen >= 3 ? 0.66 : (digitsLen === 2 ? 0.82 : 0.94)));
    ctx.fillStyle = th.text;
    ctx.font = "700 " + numSz + "px 'Amiri', 'Amiri Quran', serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(numStr, 0, 1);
    ctx.restore();
  }

  function drawTilawatWatermark(ctx, W, y, th) {
    ctx.save();
    const cx = W / 2;
    const r = 24;
    const g = ctx.createLinearGradient(cx - r, y - r, cx + r, y + r);
    g.addColorStop(0, "#10b981");
    g.addColorStop(1, "#064e3b");
    ctx.fillStyle = g;
    ctx.strokeStyle = th.numCol;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(cx - r, y - r, r * 2, r * 2, 13); else ctx.arc(cx, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#f5dc93";
    ctx.font = "700 24px 'Amiri', serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("ت", cx, y + 2);

    ctx.fillStyle = th.muted;
    ctx.font = "700 22px 'IBM Plex Sans Arabic', sans-serif";
    ctx.direction = "rtl";
    ctx.fillText("بواسطة منصة تلاوات", cx, y + 46);
    ctx.restore();
  }

  function buildTokensForVerses(list) {
    const tokens = [];
    list.forEach((v) => {
      const words = String(v.text || "").trim().split(/\s+/).filter(Boolean);
      words.forEach((w) => tokens.push({ type: "word", txt: w }));
      tokens.push({ type: "num", txt: toArDigits(v.ayah) });
    });
    return tokens;
  }

  function wrapVerseTokens(ctx, tokens, maxW, numSlotW) {
    const lines = [];
    const spW = ctx.measureText(" ").width;
    let cur = [];
    let curW = 0;
    for (let i = 0; i < tokens.length; i++) {
      const tk = tokens[i];
      const w = tk.type === "num" ? numSlotW : ctx.measureText(tk.txt).width;
      const nextW = cur.length ? (curW + spW + w) : w;
      if (nextW > maxW && cur.length) {
        lines.push({ toks: cur, w: curW });
        cur = [tk];
        curW = w;
      } else {
        cur.push(tk);
        curW = nextW;
      }
    }
    if (cur.length) lines.push({ toks: cur, w: curW });
    return lines;
  }

  function wrapPlain(ctx, txt, maxW) {
    const words = String(txt || "").trim().split(/\s+/).filter(Boolean);
    const lines = [];
    let cur = "";
    for (let i = 0; i < words.length; i++) {
      const t = cur ? (cur + " " + words[i]) : words[i];
      if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = words[i]; }
      else cur = t;
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function renderMushafShareCanvas(canvas, fullRes) {
    if (!canvas) return;
    const th = THEMES[st.themeIdx] || THEMES[0];
    const meta = getSurahMeta(st.surah);
    const list = getSelectedAyatList();

    const W = 1080;
    const padX = 64;
    const maxTW = W - padX * 2;
    const fontSz = [42, 50, 58][st.fontSizeIdx] || 50;
    const lineH = Math.round(fontSz * 2.02);
    const numR = Math.round(fontSz * 0.43);
    const numSlotW = Math.round(numR * 2.55) + 14;

    const mCtx = canvas.getContext("2d");
    mCtx.font = "400 " + fontSz + "px 'Amiri Quran', 'Amiri', serif";
    const tokens = buildTokensForVerses(list);
    const lines = wrapVerseTokens(mCtx, tokens, maxTW, numSlotW);

    let tafsirLines = [];
    if (st.tafsirEd !== "none") {
      const tMap = tafsirCache.get(st.surah + ":" + st.tafsirEd);
      if (tMap) {
        const joinedT = list.map((it) => tMap.get(it.ayah)).filter(Boolean).join(" ");
        if (joinedT) {
          mCtx.font = "500 27px 'IBM Plex Sans Arabic', sans-serif";
          tafsirLines = wrapPlain(mCtx, joinedT, maxTW - 36);
        }
      }
    }

    const bannerTop = 44;
    const bannerH = 96;
    const bodyTop = bannerTop + bannerH + 62;
    const bodyH = Math.max(lineH, lines.length * lineH);
    const tafsirH = tafsirLines.length ? (tafsirLines.length * 42 + 78) : 0;
    const wmH = st.showWatermark ? 128 : 42;
    const H = Math.max(540, bodyTop + bodyH + tafsirH + wmH + 26);

    const sc = fullRes ? 1.0 : 0.65;
    canvas.width = Math.round(W * sc);
    canvas.height = Math.round(H * sc);
    const ctx = canvas.getContext("2d");
    ctx.save();
    ctx.scale(sc, sc);

    ctx.fillStyle = th.bg;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = th.bannerStroke;
    ctx.globalAlpha = 0.22;
    ctx.lineWidth = 2;
    ctx.strokeRect(18, 18, W - 36, H - 36);
    ctx.globalAlpha = 1;

    drawSurahHeaderBanner(ctx, padX - 18, bannerTop, W - (padX - 18) * 2, bannerH, meta[1], th, meta[0]);

    ctx.font = "400 " + fontSz + "px 'Amiri Quran', 'Amiri', serif";
    ctx.textBaseline = "middle";
    ctx.direction = "rtl";
    const spW = ctx.measureText(" ").width;

    for (let li = 0; li < lines.length; li++) {
      const row = lines[li];
      const y = bodyTop + li * lineH;
      let rightX = st.align === "right" ? (W - padX) : (W / 2 + row.w / 2);

      for (let ti = 0; ti < row.toks.length; ti++) {
        const tk = row.toks[ti];
        if (tk.type === "num") {
          const cx = rightX - numSlotW / 2;
          drawAyahMedallion(ctx, cx, y + 4, tk.txt, numR, th);
          rightX -= (numSlotW + spW);
        } else {
          const ww = ctx.measureText(tk.txt).width;
          ctx.fillStyle = th.text;
          ctx.textAlign = "right";
          ctx.fillText(tk.txt, rightX, y);
          rightX -= (ww + spW);
        }
      }
    }

    if (tafsirLines.length) {
      const ty = bodyTop + bodyH + 14;
      const thBox = tafsirLines.length * 42 + 64;
      ctx.save();
      ctx.fillStyle = th.cardTop;
      ctx.strokeStyle = th.bannerStroke;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(padX, ty, maxTW, thBox, 18); else ctx.rect(padX, ty, maxTW, thBox);
      ctx.fill();
      ctx.globalAlpha = 0.4; ctx.stroke(); ctx.globalAlpha = 1;
      ctx.fillStyle = th.numCol;
      ctx.font = "800 24px 'IBM Plex Sans Arabic', sans-serif";
      ctx.textAlign = "right"; ctx.direction = "rtl";
      ctx.fillText("📖 التفسير الميسّر:", W - padX - 20, ty + 32);
      ctx.fillStyle = th.muted;
      ctx.font = "500 27px 'IBM Plex Sans Arabic', sans-serif";
      tafsirLines.forEach((ln, idx) => {
        ctx.fillText(ln, W - padX - 20, ty + 72 + idx * 42);
      });
      ctx.restore();
    }

    if (st.showWatermark) {
      drawTilawatWatermark(ctx, W, H - 84, th);
    }

    ctx.restore();
  }

  async function canvasToPngBlob(cv) {
    let dataUrl = "";
    try { dataUrl = cv.toDataURL("image/png"); } catch {}
    let blob = await new Promise((res) => { try { cv.toBlob((b) => res(b), "image/png"); } catch { res(null); } });
    if ((!blob || blob.size < 100) && dataUrl) {
      const parts = dataUrl.split(",");
      const bin = atob(parts[1] || "");
      const arr = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      blob = new Blob([arr], { type: "image/png" });
    }
    return { blob, dataUrl };
  }

  async function doShareOrSaveImage(action) {
    const hd = document.createElement("canvas");
    renderMushafShareCanvas(hd, true);
    const { blob } = await canvasToPngBlob(hd);
    if (!blob || blob.size < 100) return toast("❌ تعذر تجهيز الصورة.");

    const fname = "tilawat_s" + st.surah + "_" + st.fromAyah + "_" + st.toAyah + "_" + Date.now().toString(36).slice(-3) + ".png";
    const inApk = Boolean(window.TilawatNativeSave && typeof window.TilawatNativeSave.beginSave === "function");

    if (action === "share") {
      if (inApk && typeof window.tilawatShareBlobNative === "function") {
        const sr = await window.tilawatShareBlobNative(blob, fname, "image/png", "آيات من القرآن الكريم • منصة تلاوات");
        if (sr && sr.ok) { toast("✅ تم فتح المشاركة الفورية ✓"); return; }
      }
      try {
        const f = new File([blob], fname, { type: "image/png" });
        if (navigator.canShare && navigator.canShare({ files: [f] })) {
          await navigator.share({ files: [f], title: "آيات من القرآن الكريم • منصة تلاوات" });
          return;
        }
      } catch {}
    }

    if (inApk && typeof window.tilawatSaveBlobNative === "function") {
      const r = await window.tilawatSaveBlobNative(blob, fname, "image/png");
      if (r && r.ok) { toast("✅ تم حفظ الصورة في المعرض (" + (r.folder || "Pictures/Tilawat") + ") ✓"); return; }
    }
    const a = document.createElement("a");
    const u = URL.createObjectURL(blob);
    a.href = u; a.download = fname;
    document.body.appendChild(a); a.click();
    setTimeout(() => { a.remove(); URL.revokeObjectURL(u); }, 4000);
    toast("✅ تم تنزيل صورة الآيات بدقة عالية ✓");
  }

  async function doShareOrCopyText(action) {
    const txt = buildSharePlainText();
    if (!txt) return;
    if (action === "share" && navigator.share) {
      try { await navigator.share({ title: "آيات من القرآن الكريم • منصة تلاوات", text: txt }); return; } catch {}
    }
    try {
      await navigator.clipboard.writeText(txt);
      toast("📋 تم نسخ الآيات بنجاح ✓");
    } catch {
      const ta = document.createElement("textarea");
      ta.value = txt; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); toast("📋 تم نسخ الآيات ✓"); } catch {}
      ta.remove();
    }
  }

  function injectStyles() {
    if (document.getElementById("tilawatMushafShareProCss")) return;
    const css = [
      ".msp-bg { position: fixed; inset: 0; z-index: 99990; background: rgba(2,10,8,0.82); backdrop-filter: blur(8px); display: flex; align-items: center; justify-content: center; padding: 12px; direction: rtl; font-family: 'IBM Plex Sans Arabic', sans-serif; }",
      ".msp-bg.hidden { display: none !important; }",
      ".msp-card { width: min(440px, 100%); max-height: 92vh; border-radius: 22px; background: #141917; border: 1px solid rgba(255,255,255,0.12); box-shadow: 0 24px 64px rgba(0,0,0,0.72); display: flex; flex-direction: column; overflow: hidden; color: #f4f3ee; }",
      ".msp-head { background: linear-gradient(135deg, #2d7a4f, #1f5c3a); padding: 12px 14px; display: flex; align-items: center; justify-content: space-between; }",
      ".msp-head strong { font-size: 16px; font-weight: 800; color: #fff; flex: 1; text-align: center; margin-right: 26px; }",
      ".msp-x { width: 28px; height: 28px; border-radius: 50%; border: none; background: rgba(0,0,0,0.22); color: #fff; font-size: 15px; cursor: pointer; display: grid; place-items: center; }",
      ".msp-body { padding: 12px; display: flex; flex-direction: column; gap: 10px; overflow-y: auto; }",
      ".msp-seg { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }",
      ".msp-seg-btn { padding: 9px 10px; border-radius: 13px; border: 1px solid rgba(255,255,255,0.1); background: #0c0f0e; color: #cbd5d0; font-family: inherit; font-size: 13.5px; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 7px; transition: all 0.16s ease; }",
      ".msp-seg-btn.active { background: #3b8859; color: #fff; border-color: #52a673; box-shadow: 0 4px 14px rgba(59,136,89,0.35); }",
      ".msp-range-row { display: grid; grid-template-columns: 1.75fr 0.85fr 0.85fr; gap: 7px; }",
      ".msp-box { background: #0c0f0e; border: 1px solid rgba(255,255,255,0.1); border-radius: 13px; overflow: hidden; display: flex; flex-direction: column; }",
      ".msp-box-lbl { background: rgba(255,255,255,0.04); text-align: center; font-size: 11px; font-weight: 800; color: #b7c4bd; padding: 4px 0; border-bottom: 1px solid rgba(255,255,255,0.06); }",
      ".msp-box-btn { border: none; background: transparent; color: #fff; font-family: inherit; font-size: 13px; font-weight: 800; padding: 9px 6px; cursor: pointer; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }",
      ".msp-box-btn:hover { background: rgba(255,255,255,0.06); }",
      ".msp-tools { display: flex; align-items: center; gap: 6px; flex-wrap: nowrap; }",
      ".msp-tbtn { height: 36px; padding: 0 10px; border-radius: 11px; border: 1px solid rgba(255,255,255,0.11); background: #0c0f0e; color: #e2e8e5; font-family: inherit; font-size: 12.5px; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 5px; flex-shrink: 0; }",
      ".msp-tbtn.on { border-color: #52a673; color: #6ee7b7; background: rgba(59,136,89,0.2); }",
      ".msp-tsel { flex: 1; min-width: 0; height: 36px; padding: 0 8px; border-radius: 11px; border: 1px solid rgba(255,255,255,0.11); background: #0c0f0e; color: #e2e8e5; font-family: inherit; font-size: 12px; font-weight: 700; outline: none; }",
      ".msp-stage { background: #070908; border: 1px solid rgba(255,255,255,0.1); border-radius: 15px; max-height: 44vh; overflow-y: auto; padding: 8px; position: relative; }",
      ".msp-stage canvas { width: 100%; height: auto; border-radius: 10px; display: block; }",
      ".msp-text-preview { padding: 14px; font-family: 'Amiri Quran', 'Amiri', serif; font-size: 1.26rem; line-height: 2.15; color: #f6f4ee; white-space: pre-wrap; text-align: right; }",
      ".msp-copy-float { position: sticky; top: 4px; float: left; width: 34px; height: 34px; border-radius: 10px; border: 1px solid rgba(82,166,115,0.5); background: rgba(15,24,20,0.9); color: #6ee7b7; cursor: pointer; display: grid; place-items: center; font-size: 15px; }",
      ".msp-foot { display: flex; gap: 8px; padding: 10px 12px 12px; border-top: 1px solid rgba(255,255,255,0.08); background: #0e1311; }",
      ".msp-cta { flex: 1; padding: 11px 12px; border-radius: 13px; border: none; font-family: inherit; font-size: 13.5px; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 7px; }",
      ".msp-cta.primary { background: linear-gradient(135deg, #2d7a4f, #1d5b38); color: #fff; }",
      ".msp-cta.gold { background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14; }",
      ".msp-pick-overlay { position: fixed; inset: 0; z-index: 99995; background: rgba(0,0,0,0.75); display: flex; align-items: center; justify-content: center; padding: 16px; direction: rtl; }",
      ".msp-pick-box { width: min(390px, 100%); max-height: 78vh; border-radius: 20px; background: #171c1a; border: 1px solid rgba(255,255,255,0.14); display: flex; flex-direction: column; overflow: hidden; }",
      ".msp-pick-head { background: #3b8859; padding: 11px 14px; display: flex; align-items: center; justify-content: space-between; color: #fff; font-weight: 800; font-size: 14.5px; }",
      ".msp-pick-search { margin: 10px; padding: 9px 12px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.14); background: #0c0f0e; color: #fff; font-family: inherit; font-size: 13px; outline: none; }",
      ".msp-pick-list { overflow-y: auto; padding: 0 10px 12px; display: flex; flex-direction: column; gap: 6px; }",
      ".msp-pick-item { width: 100%; padding: 9px 10px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.08); background: rgba(255,255,255,0.04); color: #f3f1eb; font-family: 'Amiri', serif; font-size: 1.05rem; cursor: pointer; display: flex; align-items: center; gap: 10px; text-align: right; }",
      ".msp-pick-item.active { background: rgba(59,136,89,0.28); border-color: #52a673; }",
      ".msp-star-num { width: 32px; height: 32px; border-radius: 9px; background: #2d7a4f; color: #fff; font-family: 'IBM Plex Sans Arabic', sans-serif; font-size: 12px; font-weight: 800; display: grid; place-items: center; flex-shrink: 0; }"
    ].join("\n");
    const el = document.createElement("style");
    el.id = "tilawatMushafShareProCss";
    el.textContent = css;
    document.head.appendChild(el);
  }

  function ensureModalDom() {
    if (document.getElementById("tilawatMushafShareProBg")) return;
    document.body.insertAdjacentHTML("beforeend", '<div class="msp-bg hidden" id="tilawatMushafShareProBg"></div>');
    const bg = document.getElementById("tilawatMushafShareProBg");
    bg.addEventListener("click", (e) => { if (e.target === bg) closeShareModal(); });
  }

  function closeShareModal() {
    st.open = false;
    st.pickerOpen = null;
    document.getElementById("tilawatMushafShareProBg")?.classList.add("hidden");
  }

  async function refreshAndRender() {
    st.loading = true;
    renderModal();
    await Promise.all([ensureSurahLoaded(st.surah), ensureSurahNamesFontLoaded()]);
    if (st.tafsirEd !== "none") await ensureTafsirLoaded(st.surah, st.tafsirEd);
    st.loading = false;
    renderModal();
  }

  function renderPickerOverlayHtml() {
    if (!st.pickerOpen) return "";
    const q = st.pickerSearch.trim().toLowerCase();
    const isSurah = st.pickerOpen === "surah";
    const title = isSurah ? "اختر السورة" : (st.pickerOpen === "from" ? "اختر بداية النطاق (من آية)" : "اختر نهاية النطاق (إلى آية)");

    let itemsHtml = "";
    if (isSurah) {
      const filtered = SURAHS_LIST.filter((s) => !q || s[1].includes(q) || String(s[0]) === q);
      itemsHtml = filtered.map((s) =>
        '<button type="button" class="msp-pick-item ' + (s[0] === st.surah ? "active" : "") + '" data-msp-ps="' + s[0] + '">' +
          '<span class="msp-star-num">' + toArDigits(s[0]) + '</span>' +
          '<span style="flex:1;">سورة ' + esc(s[1]) + '</span>' +
          '<small style="font-family:\'IBM Plex Sans Arabic\',sans-serif;font-size:11px;color:#9aa59f;">' + s[2] + ' آية</small>' +
        '</button>'
      ).join("");
    } else {
      const arr = surahCache.get(st.surah) || [];
      const minA = st.pickerOpen === "to" ? st.fromAyah : 1;
      const curSelected = st.pickerOpen === "from" ? st.fromAyah : st.toAyah;
      const filtered = arr.filter((it) => {
        if (it.ayah < minA) return false;
        if (!q) return true;
        return String(it.ayah).includes(q) || toArDigits(it.ayah).includes(q) || stripHarakat(it.text).includes(stripHarakat(q));
      });
      itemsHtml = filtered.map((it) =>
        '<button type="button" class="msp-pick-item ' + (it.ayah === curSelected ? "active" : "") + '" data-msp-pa="' + it.ayah + '">' +
          '<span class="msp-star-num">' + toArDigits(it.ayah) + '</span>' +
          '<span style="flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(it.text.slice(0, 56)) + (it.text.length > 56 ? "..." : "") + '</span>' +
        '</button>'
      ).join("");
    }

    return '<div class="msp-pick-overlay" id="mspPickOverlay">' +
      '<div class="msp-pick-box">' +
        '<div class="msp-pick-head"><span>' + title + '</span><button type="button" class="msp-x" id="mspPickCloseBtn">✕</button></div>' +
        '<input type="search" class="msp-pick-search" id="mspPickSearchInp" value="' + esc(st.pickerSearch) + '" placeholder="' + (isSurah ? "ابحث باسم السورة أو رقمها..." : "ابحث برقم الآية أو كلمة منها...") + '" autocomplete="off" />' +
        '<div class="msp-pick-list">' + (itemsHtml || '<div style="text-align:center;color:#9aa59f;padding:16px;">لا توجد نتائج</div>') + '</div>' +
      '</div>' +
    '</div>';
  }

  function renderModal() {
    const bg = document.getElementById("tilawatMushafShareProBg");
    if (!bg || !st.open) return;
    const meta = getSurahMeta(st.surah);
    const szLbl = ["صغير", "متوسط", "كبير"][st.fontSizeIdx] || "متوسط";

    bg.innerHTML = [
      '<div class="msp-card">',
      '  <div class="msp-head">',
      '    <strong>مشاركة</strong>',
      '    <button type="button" class="msp-x" id="mspCloseBtn">✕</button>',
      '  </div>',

      '  <div class="msp-body">',
      '    <div class="msp-seg">',
      '      <button type="button" class="msp-seg-btn ' + (st.mode === "text" ? "active" : "") + '" data-msp-mode="text">📄 نص</button>',
      '      <button type="button" class="msp-seg-btn ' + (st.mode === "image" ? "active" : "") + '" data-msp-mode="image">🖼️ صورة</button>',
      '    </div>',

      '    <div class="msp-range-row">',
      '      <div class="msp-box"><div class="msp-box-lbl">سورة</div><button type="button" class="msp-box-btn" id="mspPickSurahBtn">' + meta[0] + '. ' + esc(meta[1]) + '</button></div>',
      '      <div class="msp-box"><div class="msp-box-lbl">من</div><button type="button" class="msp-box-btn" id="mspPickFromBtn">' + st.fromAyah + '</button></div>',
      '      <div class="msp-box"><div class="msp-box-lbl">إلى</div><button type="button" class="msp-box-btn" id="mspPickToBtn">' + st.toAyah + '</button></div>',
      '    </div>',

      '    <div class="msp-tools">',
      (st.mode === "image"
        ? '<button type="button" class="msp-tbtn" id="mspFontBtn" title="حجم الخط">TT <small style="font-size:10px;opacity:0.75;">' + szLbl + '</small></button>' +
          '<button type="button" class="msp-tbtn" id="mspThemeBtn" title="تغيير لون البطاقة">🎨</button>' +
          '<button type="button" class="msp-tbtn" id="mspAlignBtn" title="المحاذاة">' + (st.align === "center" ? "≡ وسط" : "≣ يمين") + '</button>'
        : '<button type="button" class="msp-tbtn ' + (st.withHarakat ? "on" : "") + '" id="mspHarakatBtn" title="إظهار/إخفاء التشكيل">عَ تشكيل</button>'),
      '      <select class="msp-tsel" id="mspTafsirSel">',
      '        <option value="none"' + (st.tafsirEd === "none" ? " selected" : "") + '>📖 بدون تفسير</option>',
      '        <option value="ar.muyassar"' + (st.tafsirEd === "ar.muyassar" ? " selected" : "") + '>📖 + التفسير الميسّر</option>',
      '      </select>',
      '      <button type="button" class="msp-tbtn ' + (st.showWatermark ? "on" : "") + '" id="mspWmBtn" title="علامة منصة تلاوات">تلاوات</button>',
      '    </div>',

      '    <div class="msp-stage" id="mspStage">',
      (st.loading
        ? '<div style="padding:36px;text-align:center;color:#9aa59f;font-size:13px;">⏳ جاري تجهيز الآيات...</div>'
        : (st.mode === "image"
            ? '<canvas id="mspPreviewCanvas"></canvas>'
            : '<button type="button" class="msp-copy-float" id="mspQuickCopyBtn" title="نسخ النص">📋</button><div class="msp-text-preview">' + esc(buildSharePlainText()) + '</div>')),
      '    </div>',
      '  </div>',

      '  <div class="msp-foot">',
      (st.mode === "image"
        ? '<button type="button" class="msp-cta primary" id="mspShareImgBtn">📤 مشاركة الصورة</button>' +
          '<button type="button" class="msp-cta gold" id="mspSaveImgBtn">⬇️ حفظ في المعرض</button>'
        : '<button type="button" class="msp-cta primary" id="mspShareTxtBtn">📤 مشاركة</button>' +
          '<button type="button" class="msp-cta gold" id="mspCopyTxtBtn">📋 نسخ النص</button>'),
      '  </div>',
      '</div>',
      renderPickerOverlayHtml()
    ].join("\n");

    document.getElementById("mspCloseBtn")?.addEventListener("click", closeShareModal);
    bg.querySelectorAll("[data-msp-mode]").forEach((b) => {
      b.onclick = () => { st.mode = b.dataset.mspMode; renderModal(); };
    });

    document.getElementById("mspPickSurahBtn")?.addEventListener("click", () => { st.pickerOpen = "surah"; st.pickerSearch = ""; renderModal(); });
    document.getElementById("mspPickFromBtn")?.addEventListener("click", () => { st.pickerOpen = "from"; st.pickerSearch = ""; renderModal(); });
    document.getElementById("mspPickToBtn")?.addEventListener("click", () => { st.pickerOpen = "to"; st.pickerSearch = ""; renderModal(); });

    document.getElementById("mspFontBtn")?.addEventListener("click", () => { st.fontSizeIdx = (st.fontSizeIdx + 1) % 3; renderModal(); });
    document.getElementById("mspThemeBtn")?.addEventListener("click", () => {
      st.themeIdx = (st.themeIdx + 1) % THEMES.length;
      toast("🎨 ثيم البطاقة: " + THEMES[st.themeIdx].name);
      renderModal();
    });
    document.getElementById("mspAlignBtn")?.addEventListener("click", () => { st.align = st.align === "center" ? "right" : "center"; renderModal(); });
    document.getElementById("mspHarakatBtn")?.addEventListener("click", () => { st.withHarakat = !st.withHarakat; renderModal(); });
    document.getElementById("mspWmBtn")?.addEventListener("click", () => { st.showWatermark = !st.showWatermark; renderModal(); });
    document.getElementById("mspTafsirSel")?.addEventListener("change", (e) => { st.tafsirEd = e.target.value; refreshAndRender(); });

    document.getElementById("mspShareImgBtn")?.addEventListener("click", () => doShareOrSaveImage("share"));
    document.getElementById("mspSaveImgBtn")?.addEventListener("click", () => doShareOrSaveImage("save"));
    document.getElementById("mspShareTxtBtn")?.addEventListener("click", () => doShareOrCopyText("share"));
    document.getElementById("mspCopyTxtBtn")?.addEventListener("click", () => doShareOrCopyText("copy"));
    document.getElementById("mspQuickCopyBtn")?.addEventListener("click", () => doShareOrCopyText("copy"));

    const po = document.getElementById("mspPickOverlay");
    if (po) {
      po.addEventListener("click", (e) => { if (e.target === po) { st.pickerOpen = null; renderModal(); } });
      document.getElementById("mspPickCloseBtn")?.addEventListener("click", () => { st.pickerOpen = null; renderModal(); });
      const sInp = document.getElementById("mspPickSearchInp");
      if (sInp) {
        sInp.addEventListener("input", (e) => {
          st.pickerSearch = e.target.value || "";
          renderModal();
          const el2 = document.getElementById("mspPickSearchInp");
          if (el2) { el2.focus(); el2.setSelectionRange(el2.value.length, el2.value.length); }
        });
      }
      po.querySelectorAll("[data-msp-ps]").forEach((b) => {
        b.onclick = () => {
          st.surah = Number(b.dataset.mspPs) || 1;
          st.fromAyah = 1;
          st.toAyah = 1;
          st.pickerOpen = null;
          refreshAndRender();
        };
      });
      po.querySelectorAll("[data-msp-pa]").forEach((b) => {
        b.onclick = () => {
          const num = Number(b.dataset.mspPa) || 1;
          if (st.pickerOpen === "from") {
            st.fromAyah = num;
            if (st.toAyah < st.fromAyah) st.toAyah = st.fromAyah;
            if (st.toAyah - st.fromAyah > 24) st.toAyah = st.fromAyah + 24;
          } else {
            st.toAyah = Math.max(st.fromAyah, Math.min(st.fromAyah + 24, num));
          }
          st.pickerOpen = null;
          renderModal();
        };
      });
    }

    if (!st.loading && st.mode === "image") {
      const cv = document.getElementById("mspPreviewCanvas");
      if (cv) {
        renderMushafShareCanvas(cv, false);
        if (document.fonts && document.fonts.ready) {
          document.fonts.ready.then(() => {
            const c2 = document.getElementById("mspPreviewCanvas");
            if (c2 && st.open && st.mode === "image") renderMushafShareCanvas(c2, false);
          }).catch(() => {});
        }
      }
    }
  }

  window.openTilawatMushafShareModal = function (surahNum, ayahNum, initialMode) {
    injectStyles();
    ensureModalDom();
    const meta = getSurahMeta(surahNum || 1);
    st.surah = meta[0];
    st.fromAyah = Math.max(1, Math.min(meta[2], Number(ayahNum) || 1));
    st.toAyah = st.fromAyah;
    st.mode = initialMode === "text" ? "text" : "image";
    st.pickerOpen = null;
    st.open = true;
    document.getElementById("tilawatMushafShareProBg")?.classList.remove("hidden");
    refreshAndRender();
  };
})();
