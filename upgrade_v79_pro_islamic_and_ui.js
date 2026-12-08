const fs = require("fs");

function patchFile(filePath, mutator) {
  const raw = fs.readFileSync(filePath, "utf8");
  const normalized = raw.replace(/\r\n/g, "\n");
  const updated = mutator(normalized);
  fs.writeFileSync(filePath, updated, "utf8");
  console.log("✅ تم تحديث:", filePath);
}

// ============================================================================
// 1. ترقية index.html: اختصارات سريعة + آية اليوم + بوصلة القبلة الاحترافية + أقرب مسجد المطوّر
// ============================================================================
const HOME_QUICK_WIDGETS_HTML = String.raw`        <div class="hero-resume-card" id="homeLastPlayedCard"></div>
      </div>

      <!-- شريط الاختصارات الإسلامية السريعة (v79) -->
      <div class="home-quick-hub" id="homeQuickHub">
        <a class="qh-tile" href="mushaf.html" style="text-decoration:none;">
          <span class="qh-ico">📖</span>
          <strong>المصحف</strong>
          <small>604 صفحة</small>
        </a>
        <button type="button" class="qh-tile" data-qh-islamic="qibla">
          <span class="qh-ico">🧭</span>
          <strong>القبلة</strong>
          <small>بوصلة حية</small>
        </button>
        <button type="button" class="qh-tile" data-qh-islamic="mosque">
          <span class="qh-ico">🕌</span>
          <strong>أقرب مسجد</strong>
          <small>بالخريطة</small>
        </button>
        <button type="button" class="qh-tile" data-qh-islamic="livetv">
          <span class="qh-ico">🕋</span>
          <strong>بث الحرمين</strong>
          <small>مكة والمدينة</small>
        </button>
        <button type="button" class="qh-tile" data-go-tab="adhkar">
          <span class="qh-ico">🤲</span>
          <strong>الأذكار</strong>
          <small>والمسبحة</small>
        </button>
        <a class="qh-tile" href="hadith.html" style="text-decoration:none;">
          <span class="qh-ico">📚</span>
          <strong>المكتبة</strong>
          <small>37 كتاباً</small>
        </a>
      </div>

      <!-- بطاقة آية وهدى اليوم المتجددة أوفلاين (v79) -->
      <div class="card daily-ayah-spotlight" id="homeDailyAyahCard">
        <div class="das-head">
          <span class="das-badge">✨ آية وهداية اليوم</span>
          <div class="das-actions">
            <button type="button" class="chip-btn" id="dasNextBtn" title="آية أخرى">آية أخرى ↻</button>
            <button type="button" class="chip-btn" id="dasCopyBtn" title="نسخ">نسخ</button>
            <button type="button" class="chip-btn" id="dasShareBtn" title="مشاركة">مشاركة</button>
          </div>
        </div>
        <p class="das-ayah" id="dasAyahText"></p>
        <div class="das-ref" id="dasAyahRef"></div>
        <div class="das-tafsir" id="dasAyahTafsir"></div>
      </div>`;

const PRO_QIBLA_AND_MOSQUE_HTML = String.raw`      <!-- 3. اتجاه القبلة الاحترافي (v79) -->
      <div class="islamic-pane hidden" id="ipane-qibla">
        <div class="card qibla-card qibla-pro-card" id="qiblaProCard">
          <div class="qibla-pro-head">
            <div>
              <h3>🧭 اتجاه القبلة نحو الكعبة المشرفة</h3>
              <p class="muted" id="qiblaStatusText">اضغط «تفعيل البوصلة» وحدّد موقعك لتوجيهك خطوة بخطوة</p>
            </div>
            <button type="button" class="chip-btn" id="qiblaCalibrateBtn" title="طريقة معايرة البوصلة">معايرة ∞</button>
          </div>

          <!-- شريط التوجيه اللحظي (لف لليمين / لف لليسار / تم الضبط) -->
          <div class="qibla-guidance-banner" id="qiblaGuidanceBanner">
            <span class="qgb-arrow" id="qiblaGuideArrow">🧭</span>
            <span class="qgb-text" id="qiblaGuideText">فعّل البوصلة الحية لبدء التوجيه والاهتزاز عند القبلة</span>
          </div>

          <!-- قرص البوصلة SVG الاحترافي 360° + ميزان التسطيح -->
          <div class="qibla-compass-wrap qibla-pro-wrap">
            <div class="qibla-aim-pointer" aria-hidden="true">▼</div>
            <div class="qibla-ring-glow" id="qiblaRingGlow">
              <div class="qibla-dial qibla-pro-dial" id="qiblaCompassDial">
                <svg class="qibla-ticks-svg" id="qiblaTicksSvg" viewBox="0 0 260 260" aria-hidden="true"></svg>
                <span class="compass-dir n">ش</span>
                <span class="compass-dir s">ج</span>
                <span class="compass-dir e">شر</span>
                <span class="compass-dir w">غ</span>
                <div class="qibla-needle qibla-pro-needle" id="qiblaCompassNeedle">
                  <div class="qibla-kaaba-icon">🕋</div>
                  <div class="qibla-arrow-beam"></div>
                </div>
              </div>
              <!-- ميزان تسطيح الهاتف في المنتصف -->
              <div class="qibla-level-well" title="ميزان استواء الهاتف">
                <div class="qibla-level-bubble" id="qiblaLevelBubble"></div>
              </div>
            </div>
          </div>

          <div class="qibla-metrics qibla-pro-metrics">
            <div class="kpi-card">
              <span class="kpi-label">زاوية القبلة</span>
              <span class="kpi-value" id="qiblaAngleValue">—°</span>
            </div>
            <div class="kpi-card">
              <span class="kpi-label">اتجاه هاتفك</span>
              <span class="kpi-value" id="qiblaHeadingValue">—°</span>
            </div>
            <div class="kpi-card">
              <span class="kpi-label">المسافة لمكة</span>
              <span class="kpi-value" id="qiblaDistanceValue">— كم</span>
            </div>
          </div>

          <div class="qibla-controls-row">
            <button type="button" class="btn-primary" id="enableCompassBtn">🧭 تفعيل البوصلة والموقع الحي</button>
            <label class="qibla-vib-toggle">
              <input type="checkbox" id="qiblaVibToggle" checked />
              <span>اهتزاز وصوت عند القبلة</span>
            </label>
          </div>

          <!-- تجربة يدوية عند فتح التطبيق من الكمبيوتر بدون حساس جيروسكوب -->
          <div class="qibla-sim-wrap" id="qiblaSimWrap">
            <span class="surah-meta">معاينة يدوية للبوصلة (للكمبيوتر):</span>
            <input type="range" id="qiblaSimSlider" min="0" max="359" value="0" aria-label="تدوير البوصلة يدوياً" />
          </div>
        </div>
      </div>

      <!-- 4. أقرب مسجد المطوّر بالخريطة التفاعلية (v79) -->
      <div class="islamic-pane hidden" id="ipane-mosque">
        <div class="card mosque-head-card mosque-pro-head">
          <div style="flex:1; min-width:200px;">
            <h3>🕌 أقرب المساجد حولك</h3>
            <p class="muted" id="mosqueStatusSub">يعرض أقرب المساجد لموقعك مع الخريطة ووقت المشي والاتجاه المباشر</p>
          </div>
          <div class="mosque-head-actions">
            <button type="button" class="btn-primary" id="findMosquesBtn">📍 ابحث حولي الآن</button>
            <button type="button" class="btn-outline" id="openMapsMosquesBtn">خرائط جوجل ↗</button>
          </div>
          <div class="mosque-radius-bar" id="mosqueRadiusBar">
            <span class="surah-meta">نطاق البحث:</span>
            <button type="button" class="chip-btn" data-mradius="1000">1 كم</button>
            <button type="button" class="chip-btn active" data-mradius="2500">2.5 كم</button>
            <button type="button" class="chip-btn" data-mradius="5000">5 كم</button>
            <button type="button" class="chip-btn" data-mradius="10000">10 كم</button>
          </div>
        </div>

        <!-- خريطة حية مدمجة للمسجد المحدد أو موقعك -->
        <div class="card mosque-map-card hidden" id="mosqueMapCard">
          <div class="mosque-map-head">
            <strong id="mosqueMapTitle">🗺️ موقعك والمساجد القريبة</strong>
            <a id="mosqueMapDirLink" class="chip-btn" href="#" target="_blank" rel="noopener" style="text-decoration:none;">توجيه مباشر ↗</a>
          </div>
          <iframe id="mosqueMapIframe" class="mosque-map-iframe" title="خريطة المساجد القريبة" loading="lazy"></iframe>
        </div>

        <div class="mosque-pro-list" id="mosquesList">
          <p class="empty-state">اضغط «📍 ابحث حولي الآن» لتحديد أقرب المساجد مع المسافة ووقت المشي والخريطة.</p>
        </div>
      </div>
    </section>`;

patchFile("index.html", (html) => {
  if (!html.includes('id="homeQuickHub"')) {
    html = html.replace(
      '        <div class="hero-resume-card" id="homeLastPlayedCard"></div>\n      </div>',
      HOME_QUICK_WIDGETS_HTML
    );
  }
  const qStart = html.indexOf("      <!-- 3. اتجاه القبلة -->\n      <div class=\"islamic-pane hidden\" id=\"ipane-qibla\">");
  const qEnd = html.indexOf("        <div class=\"admin-list\" id=\"mosquesList\">\n          <p class=\"empty-state\">اضغط «البحث عن أقرب مسجد» لتحديد المساجد القريبة منك.</p>\n        </div>\n      </div>\n    </section>");
  if (qStart === -1 || qEnd === -1 || qEnd <= qStart) {
    throw new Error("لم يتم العثور على قسم القبلة وأقرب مسجد في index.html");
  }
  const endLen = "        <div class=\"admin-list\" id=\"mosquesList\">\n          <p class=\"empty-state\">اضغط «البحث عن أقرب مسجد» لتحديد المساجد القريبة منك.</p>\n        </div>\n      </div>\n    </section>".length;
  html = html.slice(0, qStart) + PRO_QIBLA_AND_MOSQUE_HTML + html.slice(qEnd + endLen);
  return html;
});

// ============================================================================
// 2. ترقية js/core/script.js (محرك القبلة الاحترافي بالاهتزاز + أقرب مسجد المطوّر + آية اليوم + الاختصارات)
// ============================================================================
const PRO_QIBLA_MOSQUE_AND_HOME_JS = String.raw`// ================= 25. PRO QIBLA COMPASS (توجيه حي + اهتزاز + ميزان تسطيح + تنعيم فلكي v79) =================
let qiblaBearingDeg = 136;
let qiblaCompassActive = false;
let qiblaSmoothedHeading = null;
let qiblaAlignedState = false;
let qiblaLastVibMs = 0;
let qiblaOrientationBound = false;

function buildQiblaCompassTicksSvg() {
  const svg = document.getElementById("qiblaTicksSvg");
  if (!svg || svg.dataset.built === "1") return;
  svg.dataset.built = "1";
  let parts = '<circle cx="130" cy="130" r="122" fill="none" stroke="rgba(224,190,116,0.22)" stroke-width="1.5"/>';
  parts += '<circle cx="130" cy="130" r="92" fill="none" stroke="rgba(255,255,255,0.08)" stroke-dasharray="3 5" stroke-width="1"/>';
  for (let deg = 0; deg < 360; deg += 5) {
    const isMajor = deg % 30 === 0;
    const isMed = deg % 15 === 0;
    const len = isMajor ? 13 : (isMed ? 8 : 4);
    const rOut = 122;
    const rIn = rOut - len;
    const rad = ((deg - 90) * Math.PI) / 180;
    const x1 = (130 + rOut * Math.cos(rad)).toFixed(1);
    const y1 = (130 + rOut * Math.sin(rad)).toFixed(1);
    const x2 = (130 + rIn * Math.cos(rad)).toFixed(1);
    const y2 = (130 + rIn * Math.sin(rad)).toFixed(1);
    const stroke = isMajor ? "rgba(224,190,116,0.85)" : "rgba(255,255,255,0.25)";
    const sw = isMajor ? "2" : "1";
    parts += '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + stroke + '" stroke-width="' + sw + '"/>';
  }
  svg.innerHTML = parts;
}

function playQiblaAlignedChime() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(587.33, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.14);
    g.gain.setValueAtTime(0.08, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.32);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.34);
    setTimeout(() => { try { ctx.close(); } catch {} }, 450);
  } catch {}
}

function computeQiblaBearing(lat, lng) {
  const rad = Math.PI / 180;
  const phi1 = lat * rad;
  const phi2 = 21.422487 * rad;
  const dLambda = (39.826206 - lng) * rad;
  const y = Math.sin(dLambda);
  const x = Math.cos(phi1) * Math.tan(phi2) - Math.sin(phi1) * Math.cos(dLambda);
  const brng = (Math.atan2(y, x) / rad + 360) % 360;

  const R = 6371;
  const dLat = phi2 - phi1;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(phi1) * Math.cos(phi2) * Math.sin(dLambda / 2) ** 2;
  const distKm = Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  return { brng: Math.round(brng), distKm };
}

function updateQiblaVisualHeading(headingDeg) {
  if (typeof headingDeg !== "number" || isNaN(headingDeg)) return;
  const normH = ((headingDeg % 360) + 360) % 360;
  if (qiblaSmoothedHeading === null) {
    qiblaSmoothedHeading = normH;
  } else {
    let diff = normH - qiblaSmoothedHeading;
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;
    if (Math.abs(diff) > 0.6) {
      qiblaSmoothedHeading = (qiblaSmoothedHeading + diff * 0.22 + 360) % 360;
    }
  }

  const smoothH = qiblaSmoothedHeading;
  const dial = document.getElementById("qiblaCompassDial");
  if (dial) dial.style.transform = "rotate(" + (-smoothH).toFixed(1) + "deg)";

  const hVal = document.getElementById("qiblaHeadingValue");
  if (hVal) hVal.textContent = Math.round(smoothH) + "°";

  // حساب الفرق الموقّع: موجب = لف لليمين، سالب = لف لليسار
  const delta = ((qiblaBearingDeg - smoothH + 540) % 360) - 180;
  const absDelta = Math.abs(delta);
  const isAlignedNow = absDelta <= 5.5;
  const isCloseNow = absDelta <= 16;

  const card = document.getElementById("qiblaProCard");
  const ring = document.getElementById("qiblaRingGlow");
  const banner = document.getElementById("qiblaGuidanceBanner");
  const arrowEl = document.getElementById("qiblaGuideArrow");
  const txtEl = document.getElementById("qiblaGuideText");

  card?.classList.toggle("is-qibla-aligned", isAlignedNow);
  ring?.classList.toggle("is-aligned", isAlignedNow);
  ring?.classList.toggle("is-close", !isAlignedNow && isCloseNow);
  banner?.classList.toggle("aligned", isAlignedNow);

  if (isAlignedNow) {
    if (arrowEl) arrowEl.textContent = "✅";
    if (txtEl) txtEl.textContent = "ممتاز! أنت الآن متجه نحو الكعبة المشرفة تماماً 🕋";
    if (!qiblaAlignedState) {
      qiblaAlignedState = true;
      const vibOn = document.getElementById("qiblaVibToggle")?.checked !== false;
      const now = Date.now();
      if (vibOn && now - qiblaLastVibMs > 1800) {
        qiblaLastVibMs = now;
        try { if (navigator.vibrate) navigator.vibrate([55, 50, 90]); } catch {}
        playQiblaAlignedChime();
      }
    }
  } else {
    if (absDelta > 8.5) qiblaAlignedState = false;
    const degInt = Math.round(absDelta);
    if (delta > 0) {
      if (arrowEl) arrowEl.textContent = "↪️";
      if (txtEl) txtEl.textContent = "لف التليفون لليمين (" + degInt + "°) نحو الكعبة";
    } else {
      if (arrowEl) arrowEl.textContent = "↩️";
      if (txtEl) txtEl.textContent = "لف التليفون لليسار (" + degInt + "°) نحو الكعبة";
    }
  }
}

function handleCompassMove(e) {
  let heading = null;
  if (typeof e.webkitCompassHeading === "number" && !isNaN(e.webkitCompassHeading)) {
    heading = e.webkitCompassHeading;
  } else if (typeof e.alpha === "number" && !isNaN(e.alpha)) {
    // في أندرويد: deviceorientationabsolute يعطي زاوية حقيقية مقارنة بالشمال المغناطيسي
    heading = (360 - e.alpha) % 360;
  }

  // تحديث ميزان تسطيح الهاتف (Spirit Level)
  const bubble = document.getElementById("qiblaLevelBubble");
  if (bubble && typeof e.beta === "number" && typeof e.gamma === "number") {
    const bx = Math.max(-14, Math.min(14, (e.gamma || 0) * 0.45));
    const by = Math.max(-14, Math.min(14, (e.beta || 0) * 0.45));
    bubble.style.transform = "translate(" + bx.toFixed(1) + "px, " + by.toFixed(1) + "px)";
    const isFlat = Math.abs(e.beta) < 18 && Math.abs(e.gamma) < 18;
    bubble.classList.toggle("is-flat", isFlat);
  }

  if (heading === null) return;
  qiblaCompassActive = true;
  const simWrap = document.getElementById("qiblaSimWrap");
  if (simWrap) simWrap.style.display = "none";
  updateQiblaVisualHeading(heading);
}

function initQiblaBearing() {
  buildQiblaCompassTicksSvg();
  const { brng, distKm } = computeQiblaBearing(userCoords.lat, userCoords.lng);
  qiblaBearingDeg = brng;
  const angEl = document.getElementById("qiblaAngleValue");
  const distEl = document.getElementById("qiblaDistanceValue");
  if (angEl) angEl.textContent = brng + "°";
  if (distEl) distEl.textContent = distKm + " كم";
  const needle = document.getElementById("qiblaCompassNeedle");
  if (needle) needle.style.transform = "rotate(" + brng + "deg)";
  const stEl = document.getElementById("qiblaStatusText");
  if (stEl) stEl.textContent = "موقعك: " + userCoords.label + " • ضع الهاتف أفقياً ولفّه حتى يهتز عند القبلة";
}

document.getElementById("enableCompassBtn")?.addEventListener("click", async () => {
  const btn = document.getElementById("enableCompassBtn");
  if (btn) btn.textContent = "⏳ جاري تحديد الموقع وتفعيل البوصلة...";
  await requestUserLocation();
  initQiblaBearing();

  const startOrientation = () => {
    if (!qiblaOrientationBound) {
      qiblaOrientationBound = true;
      window.addEventListener("deviceorientationabsolute", handleCompassMove, true);
      window.addEventListener("deviceorientation", handleCompassMove, true);
    }
    const stEl = document.getElementById("qiblaStatusText");
    if (stEl) stEl.textContent = "✅ البوصلة الحية مفعّلة — لف التليفون ببطء وسيهتز عند القبلة";
    if (btn) btn.textContent = "🔄 تحديث الموقع والبوصلة";
    if (typeof showToast === "function") showToast("🧭 البوصلة الحية شغّالة — لف الهاتف نحو الكعبة");
  };

  if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function") {
    try {
      const state = await DeviceOrientationEvent.requestPermission();
      if (state === "granted") startOrientation();
      else showToast("يرجى السماح بصلاحية حساسات الاتجاه في المتصفح.");
    } catch {
      showToast("اسمح بالوصول لحساسات الحركة لتفعيل البوصلة.");
    }
  } else {
    startOrientation();
  }
});

document.getElementById("qiblaCalibrateBtn")?.addEventListener("click", () => {
  showToast("💡 لمعايرة البوصلة: حرّك هاتفك في الهواء على شكل رقم (8) بالإنجليزية مرتين بعيداً عن المعادن والمغناطيس.");
});

document.getElementById("qiblaSimSlider")?.addEventListener("input", (e) => {
  qiblaSmoothedHeading = null;
  updateQiblaVisualHeading(Number(e.target.value) || 0);
});

// ================= 26. NEAREST MOSQUES PRO (خريطة مدمجة + نطاق بحث + 3 سيرفرات + وقت المشي v79) =================
let activeMosqueRadius = 2500;

function getCardinalDirAr(fromLat, fromLng, toLat, toLng) {
  const rad = Math.PI / 180;
  const dLng = (toLng - fromLng) * rad;
  const y = Math.sin(dLng) * Math.cos(toLat * rad);
  const x = Math.cos(fromLat * rad) * Math.sin(toLat * rad) - Math.sin(fromLat * rad) * Math.cos(toLat * rad) * Math.cos(dLng);
  const brng = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
  const dirs = ["⬆ شمال", "↗ شمال شرق", "➡ شرق", "↘ جنوب شرق", "⬇ جنوب", "↙ جنوب غرب", "⬅ غرب", "↖ شمال غرب"];
  return dirs[Math.round(brng / 45) % 8];
}

function updateMosqueEmbeddedMap(lat, lng, label) {
  const card = document.getElementById("mosqueMapCard");
  const ifr = document.getElementById("mosqueMapIframe");
  const ttl = document.getElementById("mosqueMapTitle");
  const dirLink = document.getElementById("mosqueMapDirLink");
  if (!card || !ifr) return;
  const delta = 0.008;
  const bbox = [lng - delta, lat - delta, lng + delta, lat + delta].map((v) => v.toFixed(5)).join("%2C");
  ifr.src = "https://www.openstreetmap.org/export/embed.html?bbox=" + bbox + "&layer=mapnik&marker=" + lat.toFixed(6) + "%2C" + lng.toFixed(6);
  if (ttl) ttl.textContent = "🗺️ " + (label || "الموقع على الخريطة");
  if (dirLink) dirLink.href = "https://www.google.com/maps/dir/?api=1&destination=" + lat + "," + lng;
  card.classList.remove("hidden");
}

async function fetchMosquesWithMirrors(lat, lng, radiusMeters) {
  const queryStr =
    "[out:json][timeout:14];(" +
    'node["amenity"="place_of_worship"]["religion"="muslim"](around:' + radiusMeters + "," + lat + "," + lng + ");" +
    'way["amenity"="place_of_worship"]["religion"="muslim"](around:' + radiusMeters + "," + lat + "," + lng + ");" +
    'node["building"="mosque"](around:' + radiusMeters + "," + lat + "," + lng + ");" +
    ");out center 35;";
  const mirrors = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
    "https://maps.mail.ru/osm/tools/overpass/api/interpreter"
  ];
  for (const endpoint of mirrors) {
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 9500);
      const res = await fetch(endpoint + "?data=" + encodeURIComponent(queryStr), { signal: ctrl.signal });
      clearTimeout(t);
      if (!res.ok) continue;
      const json = await res.json();
      if (json && Array.isArray(json.elements)) return json.elements;
    } catch {}
  }
  throw new Error("All Overpass mirrors unavailable");
}

async function runMosqueSearch() {
  const listEl = document.getElementById("mosquesList");
  const subEl = document.getElementById("mosqueStatusSub");
  if (!listEl) return;
  listEl.innerHTML = '<p class="empty-state">⏳ جاري تحديد موقعك والبحث عن أقرب المساجد في نطاق ' + (activeMosqueRadius / 1000) + ' كم...</p>';
  await requestUserLocation();
  updateMosqueEmbeddedMap(userCoords.lat, userCoords.lng, "موقعك الحالي (" + userCoords.label + ")");

  try {
    const rawEls = await fetchMosquesWithMirrors(userCoords.lat, userCoords.lng, activeMosqueRadius);
    const seen = new Set();
    const items = rawEls
      .map((el) => {
        const lat = el.lat ?? el.center?.lat;
        const lng = el.lon ?? el.center?.lon;
        if (!lat || !lng) return null;
        const name = el.tags?.["name:ar"] || el.tags?.name || "مسجد قريب";
        const key = name + "_" + lat.toFixed(4) + "_" + lng.toFixed(4);
        if (seen.has(key)) return null;
        seen.add(key);
        const dLat = (lat - userCoords.lat) * 111320;
        const dLng = (lng - userCoords.lng) * 111320 * Math.cos((userCoords.lat * Math.PI) / 180);
        const distM = Math.round(Math.hypot(dLat, dLng));
        const walkMin = Math.max(1, Math.round(distM / 78));
        const driveMin = Math.max(1, Math.round(distM / 450));
        const dirTxt = getCardinalDirAr(userCoords.lat, userCoords.lng, lat, lng);
        return { name, lat, lng, distM, walkMin, driveMin, dirTxt };
      })
      .filter(Boolean)
      .sort((a, b) => a.distM - b.distM)
      .slice(0, 20);

    if (!items.length) {
      if (subEl) subEl.textContent = "لم تظهر مساجد مسجلة في نطاق " + (activeMosqueRadius / 1000) + " كم — جرّب توسيع النطاق أو افتح خرائط جوجل";
      listEl.innerHTML = '<p class="empty-state">لم نجد مساجد في هذا النطاق — جرّب «5 كم» أو «10 كم» أو اضغط «خرائط جوجل ↗».</p>';
      return;
    }

    if (subEl) subEl.textContent = "✅ تم العثور على " + items.length + " مسجداً حول " + userCoords.label;
    updateMosqueEmbeddedMap(items[0].lat, items[0].lng, "⭐ الأقرب: " + items[0].name);

    listEl.innerHTML = items
      .map((m, idx) => {
        const distLabel = m.distM < 1000 ? (m.distM + " متر") : ((m.distM / 1000).toFixed(1) + " كم");
        return (
          '<div class="mosque-item-card ' + (idx === 0 ? "is-closest" : "") + '">' +
            '<div class="mosque-item-main">' +
              '<div class="mosque-title-row">' +
                '<strong>🕌 ' + escapeSafe(m.name) + '</strong>' +
                (idx === 0 ? '<span class="mosque-closest-badge">⭐ الأقرب إليك</span>' : '') +
              '</div>' +
              '<div class="mosque-meta-pills">' +
                '<span>📏 ' + distLabel + '</span>' +
                '<span>🚶 ' + m.walkMin + ' د مشياً</span>' +
                '<span>🚗 ' + m.driveMin + ' د بالسيارة</span>' +
                '<span>' + m.dirTxt + '</span>' +
              '</div>' +
            '</div>' +
            '<div class="mosque-item-actions">' +
              '<button type="button" class="chip-btn" data-mfocus-lat="' + m.lat + '" data-mfocus-lng="' + m.lng + '" data-mfocus-name="' + escapeSafe(m.name) + '">🗺️ خريطة</button>' +
              '<a class="chip-btn mosque-go-btn" href="https://www.google.com/maps/dir/?api=1&travelmode=walking&destination=' + m.lat + "," + m.lng + '" target="_blank" rel="noopener" style="text-decoration:none;">التوجيه ↗</a>' +
            '</div>' +
          '</div>'
        );
      })
      .join("");

    listEl.querySelectorAll("[data-mfocus-lat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        updateMosqueEmbeddedMap(Number(btn.dataset.mfocusLat), Number(btn.dataset.mfocusLng), btn.dataset.mfocusName);
        document.getElementById("mosqueMapCard")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    });
  } catch {
    listEl.innerHTML = '<p class="empty-state">تعذر الاتصال بخدمة الخرائط الآن — اضغط زر «خرائط جوجل ↗» بالأعلى لعرض جميع المساجد فوراً.</p>';
  }
}

document.getElementById("openMapsMosquesBtn")?.addEventListener("click", async () => {
  await requestUserLocation();
  window.open("https://www.google.com/maps/search/مسجد/@" + userCoords.lat + "," + userCoords.lng + ",15z", "_blank");
});
document.getElementById("findMosquesBtn")?.addEventListener("click", runMosqueSearch);
document.querySelectorAll("#mosqueRadiusBar [data-mradius]").forEach((btn) => {
  btn.addEventListener("click", () => {
    activeMosqueRadius = Number(btn.dataset.mradius) || 2500;
    document.querySelectorAll("#mosqueRadiusBar [data-mradius]").forEach((b) => b.classList.toggle("active", b === btn));
    runMosqueSearch();
  });
});

// ================= 26B. اختصارات الرئيسية + بطاقة آية وهدى اليوم أوفلاين (v79) =================
const DAILY_AYAHS_CURATED = [
  { t: "أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ", ref: "سورة الرعد • آية ٢٨", exp: "سكون القلب الحقيقي وراحته لا تكون إلا بذكر الله والأنس بقربه والرضا بقضائه." },
  { t: "وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مَخْرَجًا ۝ وَيَرْزُقْهُ مِنْ حَيْثُ لَا يَحْتَسِبُ", ref: "سورة الطلاق • آية ٢-٣", exp: "التقوى مفتاح الفرج في كل ضيق، وسبب للرزق المبارك من أبواب لم تكن في الحسبان." },
  { t: "فَإِنَّ مَعَ الْعُسْرِ يُسْرًا ۝ إِنَّ مَعَ الْعُسْرِ يُسْرًا", ref: "سورة الشرح • آية ٥-٦", exp: "كل شدة محاطة بيسرين؛ فلا يدوم ضيق على عبد أحسن الظن بربه وصبر." },
  { t: "وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ ۖ أُجِيبُ دَعْوَةَ الدَّاعِ إِذَا دَعَانِ", ref: "سورة البقرة • آية ١٨٦", exp: "أقرب ما يكون العبد من ربه حين يرفع يديه بصدق ويقين؛ بلا حجاب ولا واسطة." },
  { t: "وَلَسَوْفَ يُعْطِيكَ رَبُّكَ فَتَرْضَىٰ", ref: "سورة الضحى • آية ٥", exp: "وعد كريم بالعوض والرضا لكل مؤمن صبر واحتسب وثبت على طاعة ربه." },
  { t: "مَنْ عَمِلَ صَالِحًا مِّن ذَكَرٍ أَوْ أُنثَىٰ وَهُوَ مُؤْمِنٌ فَلَنُحْيِيَنَّهُ حَيَاةً طَيِّبَةً", ref: "سورة النحل • آية ٩٧", exp: "الحياة الطيبة هي القناعة والسكينة وبركة الرزق، مع الأجر العظيم في الآخرة." },
  { t: "فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ", ref: "سورة البقرة • آية ١٥٢", exp: "شرف عظيم أن يذكرك الله في الملأ الأعلى كلما تحرّك لسانك وقلبك بذكره." },
  { t: "وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ", ref: "سورة الطلاق • آية ٣", exp: "من فوّض أمره لله صادقاً مع الأخذ بالأسباب، كفاه الله كل ما أهمّه وأصلح شأنه." },
  { t: "وَالَّذِينَ جَاهَدُوا فِينَا لَنَهْدِيَنَّهُمْ سُبُلَنَا ۚ وَإِنَّ اللَّهَ لَمَعَ الْمُحْسِنِينَ", ref: "سورة العنكبوت • آية ٦٩", exp: "كل خطوة تجاهد فيها نفسك وهواك لله، يفتح الله لك بها أبواب الهداية والثبات." },
  { t: "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ", ref: "سورة البقرة • آية ٢٠١", exp: "أكثر دعاء النبي ﷺ؛ يجمع خيري الدنيا والآخرة في كلمات مباركة." },
  { t: "قُلْ يَا عِبَادِيَ الَّذِينَ أَسْرَفُوا عَلَىٰ أَنفُسِهِمْ لَا تَقْنَطُوا مِن رَّحْمَةِ اللَّهِ", ref: "سورة الزمر • آية ٥٣", exp: "باب التوبة مفتوح دائماً؛ رحمة الله أوسع من كل ذنب لمن أقبل تائباً صادقاً." },
  { t: "وَقُل رَّبِّ زِدْنِي عِلْمًا", ref: "سورة طه • آية ١١٤", exp: "لم يأمر الله نبيه بطلب الزيادة من شيء في القرآن إلا من العلم النافع." }
];

let dailyAyahCursor = (new Date().getDate() + new Date().getMonth()) % DAILY_AYAHS_CURATED.length;
function renderHomeDailyAyah() {
  const item = DAILY_AYAHS_CURATED[dailyAyahCursor] || DAILY_AYAHS_CURATED[0];
  const tEl = document.getElementById("dasAyahText");
  const rEl = document.getElementById("dasAyahRef");
  const eEl = document.getElementById("dasAyahTafsir");
  if (tEl) tEl.textContent = "﴿ " + item.t + " ﴾";
  if (rEl) rEl.textContent = item.ref;
  if (eEl) eEl.textContent = item.exp;
}
renderHomeDailyAyah();

document.getElementById("dasNextBtn")?.addEventListener("click", () => {
  dailyAyahCursor = (dailyAyahCursor + 1) % DAILY_AYAHS_CURATED.length;
  renderHomeDailyAyah();
});
document.getElementById("dasCopyBtn")?.addEventListener("click", async () => {
  const item = DAILY_AYAHS_CURATED[dailyAyahCursor];
  try { await navigator.clipboard.writeText("﴿ " + item.t + " ﴾\n[" + item.ref + "]\n" + item.exp); showToast("تم نسخ الآية ✓"); } catch {}
});
document.getElementById("dasShareBtn")?.addEventListener("click", async () => {
  const item = DAILY_AYAHS_CURATED[dailyAyahCursor];
  const full = "﴿ " + item.t + " ﴾\n[" + item.ref + "]\n" + item.exp + "\n— منصة تلاوات";
  if (navigator.share) { try { await navigator.share({ title: "آية اليوم", text: full }); return; } catch {} }
  try { await navigator.clipboard.writeText(full); showToast("تم نسخ الآية للمشاركة ✓"); } catch {}
});

document.querySelectorAll("[data-qh-islamic]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const sub = btn.dataset.qhIslamic;
    switchTab("islamic");
    setTimeout(() => {
      const targetSubBtn = document.querySelector('#islamicSubNav [data-isub="' + sub + '"]');
      if (targetSubBtn) targetSubBtn.click();
      else if (typeof switchIslamicSubTab === "function") switchIslamicSubTab(sub);
    }, 60);
  });
});

// ================= WEB AUDIO API VOLUME BOOSTER + EQ PRESETS (PRO ENGINE) =================`;

patchFile("js/core/script.js", (code) => {
  const s = code.indexOf("// ================= 25. QIBLA COMPASS =================");
  const e = code.indexOf("// ================= WEB AUDIO API VOLUME BOOSTER + EQ PRESETS (PRO ENGINE) =================");
  if (s === -1 || e === -1 || e <= s) throw new Error("لم يتم العثور على قسم القبلة وأقرب مسجد في js/core/script.js");
  code = code.slice(0, s) + PRO_QIBLA_MOSQUE_AND_HOME_JS + code.slice(e + "// ================= WEB AUDIO API VOLUME BOOSTER + EQ PRESETS (PRO ENGINE) =================".length);
  return code;
});

// ============================================================================
// 3. إصلاح بث الحرمين (مكة) والسنة النبوية (المدينة) بالكامل في js/reels/islamic-live-addons.js
//    (محرك HLS مستقر بلا WebWorker + تبديل سيرفرات تلقائي + بث صوتي حي بديل + رابط يوتيوب مباشر)
// ============================================================================
const HARAM_LIVE_ENGINE_V79 = String.raw`  // ================= 2. محرك بث الحرمين الشريفين متعدد المصادر (v79) =================
  const HARAM_CHANNELS_CONFIG = [
    {
      key: "makkah",
      name: "قناة القرآن الكريم • المسجد الحرام (مكة)",
      short: "بث مكة المكرمة 🕋",
      badge: "مكة المكرمة",
      icon: "🕋",
      hlsUrls: [
        "https://win.holol.com/live/quran/playlist.m3u8",
        "https://shls-live-ak.akamaized.net/out/v1/018298e68416455eb1a6369454e1d089/index.m3u8",
        "https://live.kwikmotion.com/sbaquranlive/sbaquran.smil/playlist.m3u8"
      ],
      radioUrl: "https://backup.qurango.net/radio/tarateel",
      youtubeWatch: "https://www.youtube.com/results?search_query=%D8%A8%D8%AB+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1+%D9%82%D9%86%D8%A7%D8%A9+%D8%A7%D9%84%D9%82%D8%B1%D8%A2%D9%86+%D8%A7%D9%84%D9%83%D8%B1%D9%8A%D9%85+%D9%85%D9%83%D8%A9&sp=EgJAAQ%253D%253D"
    },
    {
      key: "madinah",
      name: "قناة السنة النبوية • المسجد النبوي (المدينة)",
      short: "بث المدينة المنورة 🕌",
      badge: "المدينة المنورة",
      icon: "🕌",
      hlsUrls: [
        "https://win.holol.com/live/sunnah/playlist.m3u8",
        "https://shls-live-ak.akamaized.net/out/v1/8394847a3f154a988172b9b24e386d42/index.m3u8",
        "https://live.kwikmotion.com/sbasunnahlive/sbasunnah.smil/playlist.m3u8"
      ],
      radioUrl: "https://backup.qurango.net/radio/mixed",
      youtubeWatch: "https://www.youtube.com/results?search_query=%D8%A8%D8%AB+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1+%D9%82%D9%86%D8%A7%D8%A9+%D8%A7%D9%84%D8%B3%D9%86%D8%A9+%D8%A7%D9%84%D9%86%D8%A8%D9%88%D9%8A%D8%A9+%D8%A7%D9%84%D9%85%D8%AF%D9%8A%D9%86%D8%A9&sp=EgJAAQ%253D%253D"
    }
  ];

  let activeHaramChannelKey = "makkah";
  let activeHaramSourceIdx = 0;
  let haramPlayTimeout = null;
  let haramAudioBackupEl = null;

  function ensureHlsJs() {
    if (window.Hls) return Promise.resolve(true);
    if (hlsLoadedPromise) return hlsLoadedPromise;
    hlsLoadedPromise = new Promise((resolve) => {
      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/hls.js@1.5.15/dist/hls.min.js";
      s.onload = () => resolve(Boolean(window.Hls));
      s.onerror = () => resolve(false);
      document.head.appendChild(s);
    });
    return hlsLoadedPromise;
  }

  function stopHaramTv() {
    clearTimeout(haramPlayTimeout);
    const vid = document.getElementById("haramLiveVideoEl");
    if (activeHlsInstance) {
      try { activeHlsInstance.destroy(); } catch {}
      activeHlsInstance = null;
    }
    if (vid) {
      vid.pause();
      vid.removeAttribute("src");
      vid.load();
    }
    if (haramAudioBackupEl) {
      try { haramAudioBackupEl.pause(); haramAudioBackupEl.removeAttribute("src"); } catch {}
    }
    document.getElementById("haramAudioFallbackOverlay")?.classList.add("hidden");
  }

  function startHaramRadioFallback(ch) {
    const status = document.getElementById("haramTvNowLabel");
    const ov = document.getElementById("haramAudioFallbackOverlay");
    const ovTitle = document.getElementById("haramAudioFallbackTitle");
    if (!haramAudioBackupEl) haramAudioBackupEl = new Audio();
    haramAudioBackupEl.src = ch.radioUrl;
    haramAudioBackupEl.play().catch(() => {});
    if (ovTitle) ovTitle.textContent = ch.icon + " البث الصوتي الحي — " + ch.badge;
    if (ov) ov.classList.remove("hidden");
    if (status) status.textContent = "🎙️ يعمل الآن بالبث الصوتي الحي (" + ch.badge + ") — يمكنك فتح الفيديو المباشر على يوتيوب";
  }

  async function playHaramChannel(chKey, forcedSourceIdx = 0) {
    const ch = HARAM_CHANNELS_CONFIG.find((c) => c.key === chKey) || HARAM_CHANNELS_CONFIG[0];
    const vid = document.getElementById("haramLiveVideoEl");
    const status = document.getElementById("haramTvNowLabel");
    const ytLink = document.getElementById("haramYoutubeDirectBtn");
    if (!vid || !ch) return;

    activeHaramChannelKey = ch.key;
    activeHaramSourceIdx = forcedSourceIdx;
    if (ytLink) ytLink.href = ch.youtubeWatch;

    document.getElementById("atafsirAudioEl")?.pause();
    stopHaramTv();

    const urls = ch.hlsUrls.filter(Boolean);
    if (forcedSourceIdx >= urls.length) {
      startHaramRadioFallback(ch);
      return;
    }

    const url = urls[forcedSourceIdx];
    const serverLabel = "سيرفر " + (forcedSourceIdx + 1) + "/" + urls.length;
    if (status) status.textContent = "⏳ جاري الاتصال بـ " + ch.short + " (" + serverLabel + ")...";

    const tryNextServer = () => {
      clearTimeout(haramPlayTimeout);
      if (activeHaramChannelKey !== ch.key) return;
      if (forcedSourceIdx + 1 < urls.length) {
        playHaramChannel(ch.key, forcedSourceIdx + 1);
      } else {
        startHaramRadioFallback(ch);
      }
    };

    // مؤقت أمان 7 ثوانٍ للانتقال التلقائي للسيرفر التالي إذا تأخر البث
    haramPlayTimeout = setTimeout(() => {
      if (activeHaramChannelKey === ch.key && vid.readyState < 2) {
        tryNextServer();
      }
    }, 7000);

    vid.onplaying = () => {
      clearTimeout(haramPlayTimeout);
      if (status) status.textContent = "📺 بث مباشر الآن: " + ch.name;
    };

    if (vid.canPlayType("application/vnd.apple.mpegurl")) {
      vid.src = url;
      vid.onerror = tryNextServer;
      vid.play().catch(() => {
        if (status) status.textContent = "📺 " + ch.short + " جاهز — اضغط زر التشغيل ▶";
      });
      return;
    }

    const ok = await ensureHlsJs();
    if (ok && window.Hls && window.Hls.isSupported()) {
      // enableWorker: false ضروري جداً ليعمل HLS بنجاح داخل Android WebView بدون أي خطأ!
      const hls = new window.Hls({
        enableWorker: false,
        lowLatencyMode: false,
        maxBufferLength: 16,
        manifestLoadingTimeOut: 6500
      });
      activeHlsInstance = hls;
      hls.loadSource(url);
      hls.attachMedia(vid);
      hls.on(window.Hls.Events.MANIFEST_PARSED, () => {
        clearTimeout(haramPlayTimeout);
        vid.play().then(() => {
          if (status) status.textContent = "📺 بث مباشر الآن: " + ch.name;
        }).catch(() => {
          if (status) status.textContent = "📺 " + ch.short + " جاهز — اضغط زر التشغيل ▶";
        });
      });
      hls.on(window.Hls.Events.ERROR, (_, data) => {
        if (!data?.fatal) return;
        if (data.type === window.Hls.ErrorTypes.MEDIA_ERROR) {
          try { hls.recoverMediaError(); return; } catch {}
        }
        tryNextServer();
      });
    } else {
      vid.src = url;
      vid.onerror = tryNextServer;
      vid.play().catch(() => tryNextServer());
    }
  }

  async function loadHaramLiveChannels() {
    const grid = document.getElementById("haramTvChannelsGrid");
    if (!grid) return;

    if (!tvChannelsLoaded) {
      tvChannelsLoaded = true;
      // دمج أحدث روابط mp3quran.net/api/v3/live-tv في مقدمة سيرفرات مكة والمدينة
      try {
        const res = await fetch(LIVE_TV_API);
        if (res.ok) {
          const json = await res.json();
          const apiList = Array.isArray(json.livetv) ? json.livetv : [];
          apiList.forEach((item) => {
            if (!item?.url) return;
            const n = String(item.name || "");
            if (n.includes("القرآن") || n.includes("مكة")) {
              if (!HARAM_CHANNELS_CONFIG[0].hlsUrls.includes(item.url)) HARAM_CHANNELS_CONFIG[0].hlsUrls.unshift(item.url);
            } else if (n.includes("السنة") || n.includes("المدينة")) {
              if (!HARAM_CHANNELS_CONFIG[1].hlsUrls.includes(item.url)) HARAM_CHANNELS_CONFIG[1].hlsUrls.unshift(item.url);
            }
          });
        }
      } catch {}
    }

    grid.innerHTML = HARAM_CHANNELS_CONFIG.map((ch) =>
      '<button type="button" class="haram-ch-btn ' + (ch.key === activeHaramChannelKey ? "active" : "") + '" data-tv-key="' + ch.key + '">' +
        '<div>' +
          '<strong style="display:block; font-size:14px; color:#e0be74;">' + ch.icon + ' ' + safeEsc(ch.name) + '</strong>' +
          '<span style="font-size:11.5px; opacity:0.78;">بث مباشر 24 ساعة • تبديل سيرفرات تلقائي + بديل صوتي</span>' +
        '</div>' +
        '<span style="font-size:12px; font-weight:800; color:#34d399;">تشغيل ▶</span>' +
      '</button>'
    ).join("");

    grid.querySelectorAll("[data-tv-key]").forEach((btn) => {
      btn.addEventListener("click", () => {
        grid.querySelectorAll("[data-tv-key]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        playHaramChannel(btn.dataset.tvKey, 0);
      });
    });

    document.getElementById("haramSwitchServerBtn")?.addEventListener("click", () => {
      const ch = HARAM_CHANNELS_CONFIG.find((c) => c.key === activeHaramChannelKey) || HARAM_CHANNELS_CONFIG[0];
      const nextIdx = (activeHaramSourceIdx + 1) % (ch.hlsUrls.length + 1);
      playHaramChannel(ch.key, nextIdx);
    });

    playHaramChannel(activeHaramChannelKey, 0);
  }

  // ================= 3. AUDIO TAFSIR (الخلاصة من تفسير الطبري) =================`;

const HARAM_TV_PANE_V79 = String.raw`        <!-- 5. البث المباشر من الحرمين الشريفين (مكة والمدينة — v79 متعدد السيرفرات) -->
        <div class="islamic-pane hidden" id="ipane-livetv">
          <div class="haram-tv-stage">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
              <div>
                <h3 style="margin:0; color:#e0be74; font-size:17px;">🕋 البث المباشر من المسجد الحرام والمسجد النبوي</h3>
                <div id="haramTvNowLabel" style="font-size:12px; opacity:0.82; margin-top:3px;">اختر قناة مكة أو المدينة للمشاهدة الحية 24/7</div>
              </div>
              <div style="display:flex; gap:6px; flex-wrap:wrap;">
                <button type="button" class="radio-cat-pill" id="haramSwitchServerBtn">📡 سيرفر بديل</button>
                <a id="haramYoutubeDirectBtn" href="https://www.youtube.com/results?search_query=مباشر+قناة+القرآن+الكريم" target="_blank" rel="noopener" class="radio-cat-pill" style="text-decoration:none; border-color:rgba(248,113,113,0.55); color:#fca5a5;">▶️ يوتيوب مباشر ↗</a>
                <button type="button" class="radio-cat-pill" id="btnStopHaramTv" style="border-color:rgba(248,113,113,0.45); color:#fca5a5;">⏹ إيقاف</button>
              </div>
            </div>
            <div class="haram-tv-video-wrap">
              <span class="haram-live-dot">مباشر LIVE</span>
              <video id="haramLiveVideoEl" controls playsinline></video>
              <div id="haramAudioFallbackOverlay" class="hidden" style="position:absolute; inset:0; background:radial-gradient(circle at center, rgba(14,52,38,0.96), rgba(5,16,12,0.98)); display:flex; flex-direction:column; align-items:center; justify-content:center; gap:10px; text-align:center; padding:18px; z-index:4;">
                <div style="font-size:42px;">🕋</div>
                <strong id="haramAudioFallbackTitle" style="color:#f4d88c; font-size:16px;">البث الصوتي الحي من الحرمين</strong>
                <div style="font-size:12px; color:rgba(247,243,232,0.8); max-width:340px;">سيرفرات الفيديو محجوبة مؤقتاً على شبكتك — يعمل الآن البث الصوتي المباشر، أو اضغط «يوتيوب مباشر ↗» بالأعلى لمشاهدة الفيديو HD.</div>
              </div>
            </div>
            <div class="haram-tv-channels" id="haramTvChannelsGrid">
              <p style="opacity:0.7; font-size:13px;">جاري تحميل قنوات البث الحي...</p>
            </div>
          </div>
        </div>

        <!-- 6. التفسير الصوتي المسموع (الخلاصة من تفسير الطبري) -->`;

patchFile("js/reels/islamic-live-addons.js", (code) => {
  const s = code.indexOf("  // ================= 2. HLS.JS LOADER FOR HARAMAIN LIVE TV =================");
  const e = code.indexOf("  // ================= 3. AUDIO TAFSIR (الخلاصة من تفسير الطبري) =================");
  if (s === -1 || e === -1 || e <= s) throw new Error("لم يتم العثور على قسم HLS في islamic-live-addons.js");
  code = code.slice(0, s) + HARAM_LIVE_ENGINE_V79 + code.slice(e + "  // ================= 3. AUDIO TAFSIR (الخلاصة من تفسير الطبري) =================".length);

  const pS = code.indexOf("        <!-- 5. البث المباشر من الحرمين الشريفين (مكة والمدينة) -->");
  const pE = code.indexOf("        <!-- 6. التفسير الصوتي المسموع (الخلاصة من تفسير الطبري) -->");
  if (pS === -1 || pE === -1 || pE <= pS) throw new Error("لم يتم العثور على HTML بث الحرمين في islamic-live-addons.js");
  code = code.slice(0, pS) + HARAM_TV_PANE_V79 + code.slice(pE + "        <!-- 6. التفسير الصوتي المسموع (الخلاصة من تفسير الطبري) -->".length);
  return code;
});

// ============================================================================
// 4. تجميل الشكل العام + CSS بوصلة القبلة الاحترافية + أقرب مسجد + اختصارات الرئيسية وآية اليوم
//    css/style.css
// ============================================================================
const PRO_UI_AND_ISLAMIC_CSS = String.raw`
/* ================= V79 PRO ISLAMIC SUITE (QIBLA + MOSQUES + HOME HUB + POLISH) ================= */
.home-quick-hub {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 10px;
  margin: 16px 0 18px;
}
@media (max-width: 768px) {
  .home-quick-hub {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8px;
  }
}
.qh-tile {
  background: linear-gradient(155deg, color-mix(in srgb, var(--surface) 88%, var(--gold-soft)), var(--surface));
  border: 1px solid color-mix(in srgb, var(--gold) 28%, var(--border));
  border-radius: 16px;
  padding: 12px 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  text-align: center;
  color: var(--text);
  cursor: pointer;
  font-family: inherit;
  transition: transform 0.16s ease, border-color 0.2s ease, box-shadow 0.2s ease;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.14);
}
.qh-tile:hover, .qh-tile:active {
  transform: translateY(-2px);
  border-color: var(--gold);
  box-shadow: 0 8px 20px rgba(212, 175, 55, 0.16);
}
.qh-ico { font-size: 1.45rem; line-height: 1.2; }
.qh-tile strong { font-size: 0.84rem; font-weight: 800; color: var(--text); }
.qh-tile small { font-size: 0.68rem; color: var(--muted); }

/* بطاقة آية وهداية اليوم */
.daily-ayah-spotlight {
  margin-bottom: 18px;
  padding: 16px 18px;
  border-radius: 18px;
  border: 1px solid color-mix(in srgb, var(--gold) 38%, var(--border));
  border-right: 4px solid var(--gold);
  background: linear-gradient(155deg, color-mix(in srgb, var(--gold-soft) 45%, var(--surface)), var(--surface));
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.das-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.das-badge {
  font-size: 0.8rem;
  font-weight: 800;
  color: var(--gold);
  background: color-mix(in srgb, var(--gold-soft) 75%, transparent);
  padding: 4px 12px;
  border-radius: 999px;
}
.das-actions { display: flex; gap: 6px; flex-wrap: wrap; }
.das-ayah {
  font-family: "Amiri Quran", "Amiri", serif;
  font-size: 1.38rem;
  line-height: 2.15;
  color: var(--text);
  margin: 0;
  text-align: center;
}
.das-ref {
  font-size: 0.78rem;
  font-weight: 800;
  color: var(--gold);
  text-align: left;
}
.das-tafsir {
  font-size: 0.86rem;
  line-height: 1.75;
  color: var(--text);
  opacity: 0.88;
  padding: 9px 12px;
  border-radius: 11px;
  background: color-mix(in srgb, var(--bg) 55%, transparent);
}

/* بوصلة القبلة الاحترافية */
.qibla-pro-card {
  max-width: 560px !important;
  padding: 18px !important;
  border: 1px solid color-mix(in srgb, var(--gold) 35%, var(--border));
  transition: border-color 0.25s ease, box-shadow 0.25s ease;
}
.qibla-pro-card.is-qibla-aligned {
  border-color: #10b981 !important;
  box-shadow: 0 0 32px rgba(16, 185, 129, 0.28) !important;
}
.qibla-pro-head {
  width: 100%;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  text-align: right;
}
.qibla-guidance-banner {
  width: 100%;
  padding: 11px 14px;
  border-radius: 14px;
  background: color-mix(in srgb, var(--gold-soft) 55%, var(--surface));
  border: 1px solid color-mix(in srgb, var(--gold) 45%, var(--border));
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  font-size: 0.92rem;
  font-weight: 800;
  color: var(--text);
  transition: all 0.22s ease;
}
.qibla-guidance-banner.aligned {
  background: rgba(16, 185, 129, 0.2);
  border-color: #34d399;
  color: #6ee7b7;
}
.qgb-arrow { font-size: 1.25rem; }

.qibla-pro-wrap {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 10px 0 6px !important;
}
.qibla-aim-pointer {
  font-size: 1.05rem;
  color: var(--gold);
  margin-bottom: -4px;
  z-index: 6;
  text-shadow: 0 0 10px rgba(224, 190, 116, 0.7);
}
.qibla-ring-glow {
  position: relative;
  padding: 8px;
  border-radius: 50%;
  border: 2.5px solid color-mix(in srgb, var(--gold) 45%, transparent);
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}
.qibla-ring-glow.is-close {
  border-color: #fbbf24;
  box-shadow: 0 0 22px rgba(251, 191, 36, 0.32);
}
.qibla-ring-glow.is-aligned {
  border-color: #10b981;
  box-shadow: 0 0 34px rgba(16, 185, 129, 0.65);
}
.qibla-pro-dial {
  width: 256px !important;
  height: 256px !important;
  transition: transform 0.08s linear !important;
}
.qibla-ticks-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.qibla-pro-needle::before {
  display: none !important;
}
.qibla-arrow-beam {
  width: 5px;
  height: 82px;
  border-radius: 99px;
  margin-top: 28px;
  background: linear-gradient(180deg, #eccd82 0%, rgba(16, 185, 129, 0.7) 75%, transparent 100%);
  box-shadow: 0 0 12px rgba(224, 190, 116, 0.55);
}
.qibla-ring-glow.is-aligned .qibla-arrow-beam {
  background: linear-gradient(180deg, #34d399 0%, #10b981 75%, transparent 100%);
  box-shadow: 0 0 18px rgba(52, 211, 153, 0.85);
}
.qibla-level-well {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 1.5px solid rgba(224, 190, 116, 0.45);
  background: rgba(5, 18, 13, 0.72);
  display: grid;
  place-items: center;
  z-index: 5;
}
.qibla-level-bubble {
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: #fbbf24;
  transition: transform 0.1s linear, background 0.2s ease;
}
.qibla-level-bubble.is-flat {
  background: #34d399;
  box-shadow: 0 0 8px #34d399;
}
.qibla-pro-metrics {
  grid-template-columns: repeat(3, 1fr) !important;
}
.qibla-controls-row {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}
.qibla-vib-toggle {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 0.82rem;
  color: var(--muted);
  cursor: pointer;
}
.qibla-vib-toggle input { accent-color: var(--gold); width: 16px; height: 16px; }
.qibla-sim-wrap {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding-top: 8px;
  border-top: 1px dashed var(--border);
}
.qibla-sim-wrap input { flex: 1; accent-color: var(--gold); }

/* أقرب مسجد المطوّر */
.mosque-pro-head {
  flex-direction: column !important;
  align-items: stretch !important;
}
.mosque-head-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.mosque-radius-bar {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  padding-top: 8px;
  border-top: 1px solid color-mix(in srgb, var(--border) 70%, transparent);
}
.mosque-radius-bar .chip-btn.active {
  background: var(--gold);
  color: #071510;
  border-color: transparent;
  font-weight: 800;
}
.mosque-map-card {
  margin-bottom: 14px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.mosque-map-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  font-size: 0.9rem;
  color: var(--gold);
}
.mosque-map-iframe {
  width: 100%;
  height: 230px;
  border: 1px solid color-mix(in srgb, var(--gold) 28%, var(--border));
  border-radius: 13px;
  background: #0b1f18;
}
.mosque-pro-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-bottom: 40px;
}
.mosque-item-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 13px 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  transition: border-color 0.2s ease, transform 0.16s ease;
}
.mosque-item-card.is-closest {
  border-color: color-mix(in srgb, var(--gold) 65%, var(--border));
  background: linear-gradient(145deg, color-mix(in srgb, var(--gold-soft) 50%, var(--surface)), var(--surface));
}
.mosque-item-main { flex: 1; min-width: 210px; display: flex; flex-direction: column; gap: 6px; }
.mosque-title-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.mosque-closest-badge {
  font-size: 0.72rem;
  font-weight: 800;
  padding: 2px 9px;
  border-radius: 999px;
  background: rgba(16, 185, 129, 0.2);
  color: #34d399;
  border: 1px solid rgba(52, 211, 153, 0.4);
}
.mosque-meta-pills {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  font-size: 0.78rem;
  color: var(--muted);
}
.mosque-item-actions { display: flex; gap: 6px; flex-shrink: 0; }
.mosque-go-btn {
  background: linear-gradient(135deg, #eccd82, #c19442) !important;
  color: #071510 !important;
  border-color: transparent !important;
  font-weight: 800 !important;
}
`;

patchFile("css/style.css", (css) => {
  if (!css.includes("V79 PRO ISLAMIC SUITE")) {
    css = css + "\n" + PRO_UI_AND_ISLAMIC_CSS;
  }
  return css;
});

// ============================================================================
// 5. رفع الإصدار إلى v79 (يصل تلقائياً للويب والـ APK عبر OTA)
// ============================================================================
patchFile("sw.js", (code) => code.replace(/tilawat-app-shell-v\d+/, "tilawat-app-shell-v79"));
patchFile("ota/version.json", (code) => {
  const vj = JSON.parse(code);
  vj.version = "v79";
  vj.notes = "تطوير بوصلة القبلة الاحترافية بالتوجيه اللحظي والاهتزاز وميزان التسطيح + تطوير أقرب مسجد بالخريطة ووقت المشي + إصلاح بث الحرمين متعدد السيرفرات + اختصارات الرئيسية وآية اليوم";
  return JSON.stringify(vj, null, 2) + "\n";
});

console.log("🎉 تم تنفيذ التحديث الشامل v79 بنجاح 100%!");