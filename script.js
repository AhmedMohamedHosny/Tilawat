// script.js
import {
  auth,
  isAdminUser,
  loginWithGoogle,
  loginWithEmail,
  registerWithEmail,
  logoutUser,
  subscribeAuth,
  fetchKhashiaList,
  fetchReelsList,
  getUserFavorites,
  saveUserFavorites
} from "./firebase.js";
import { initDashboard } from "./dashboard.js";

// قائمة المشايخ الـ 6 (المصحف المرتل الكامل)
const RECITERS = [
  { id: "yasser", name: "الشيخ ياسر الدوسري", short: "ياسر الدوسري", style: "المصحف المرتل", server: "https://server11.mp3quran.net/yasser/" },
  { id: "minsh", name: "الشيخ محمد صديق المنشاوي", short: "المنشاوي", style: "المصحف المرتل", server: "https://server10.mp3quran.net/minsh/" },
  { id: "husr", name: "الشيخ محمود خليل الحصري", short: "الحصري", style: "المصحف المرتل", server: "https://server13.mp3quran.net/husr/" },
  { id: "bna", name: "الشيخ محمود علي البنا", short: "محمود البنا", style: "المصحف المرتل", server: "https://server8.mp3quran.net/bna/" },
  { id: "basit", name: "الشيخ عبد الباسط عبد الصمد", short: "عبد الباسط", style: "المصحف المرتل", server: "https://server7.mp3quran.net/basit/" },
  { id: "mustafa", name: "الشيخ مصطفى إسماعيل", short: "مصطفى إسماعيل", style: "المصحف المرتل", server: "https://server8.mp3quran.net/mustafa/" }
];

let selectedReciterId = localStorage.getItem("selected_reciter") || "yasser";
const getActiveReciter = () => RECITERS.find((r) => r.id === selectedReciterId) || RECITERS[0];
const getSurahAudioUrl = (surahId, reciter = getActiveReciter()) =>
  `${reciter.server}${String(surahId).padStart(3, "0")}.mp3`;

// قائمة السور الـ 114 كاملة
const SURAHS = [
  [1,"الفاتحة",7,"مكية"],[2,"البقرة",286,"مدنية"],[3,"آل عمران",200,"مدنية"],[4,"النساء",176,"مدنية"],
  [5,"المائدة",120,"مدنية"],[6,"الأنعام",165,"مكية"],[7,"الأعراف",206,"مكية"],[8,"الأنفال",75,"مدنية"],
  [9,"التوبة",129,"مدنية"],[10,"يونس",109,"مكية"],[11,"هود",123,"مكية"],[12,"يوسف",111,"مكية"],
  [13,"الرعد",43,"مدنية"],[14,"إبراهيم",52,"مكية"],[15,"الحجر",99,"مكية"],[16,"النحل",128,"مكية"],
  [17,"الإسراء",111,"مكية"],[18,"الكهف",110,"مكية"],[19,"مريم",98,"مكية"],[20,"طه",135,"مكية"],
  [21,"الأنبياء",112,"مكية"],[22,"الحج",78,"مدنية"],[23,"المؤمنون",118,"مكية"],[24,"النور",64,"مدنية"],
  [25,"الفرقان",77,"مكية"],[26,"الشعراء",227,"مكية"],[27,"النمل",93,"مكية"],[28,"القصص",88,"مكية"],
  [29,"العنكبوت",69,"مكية"],[30,"الروم",60,"مكية"],[31,"لقمان",34,"مكية"],[32,"السجدة",30,"مكية"],
  [33,"الأحزاب",73,"مدنية"],[34,"سبأ",54,"مكية"],[35,"فاطر",45,"مكية"],[36,"يس",83,"مكية"],
  [37,"الصافات",182,"مكية"],[38,"ص",88,"مكية"],[39,"الزمر",75,"مكية"],[40,"غافر",85,"مكية"],
  [41,"فصلت",54,"مكية"],[42,"الشورى",53,"مكية"],[43,"الزخرف",89,"مكية"],[44,"الدخان",59,"مكية"],
  [45,"الجاثية",37,"مكية"],[46,"الأحقاف",35,"مكية"],[47,"محمد",38,"مدنية"],[48,"الفتح",29,"مدنية"],
  [49,"الحجرات",18,"مدنية"],[50,"ق",45,"مكية"],[51,"الذاريات",60,"مكية"],[52,"الطور",49,"مكية"],
  [53,"النجم",62,"مكية"],[54,"القمر",55,"مكية"],[55,"الرحمن",78,"مدنية"],[56,"الواقعة",96,"مكية"],
  [57,"الحديد",29,"مدنية"],[58,"المجادلة",22,"مدنية"],[59,"الحشر",24,"مدنية"],[60,"الممتحنة",13,"مدنية"],
  [61,"الصف",14,"مدنية"],[62,"الجمعة",11,"مدنية"],[63,"المنافقون",11,"مدنية"],[64,"التغابن",18,"مدنية"],
  [65,"الطلاق",12,"مدنية"],[66,"التحريم",12,"مدنية"],[67,"الملك",30,"مكية"],[68,"القلم",52,"مكية"],
  [69,"الحاقة",52,"مكية"],[70,"المعارج",44,"مكية"],[71,"نوح",28,"مكية"],[72,"الجن",28,"مكية"],
  [73,"المزمل",20,"مكية"],[74,"المدثر",56,"مكية"],[75,"القيامة",40,"مكية"],[76,"الإنسان",31,"مدنية"],
  [77,"المرسلات",50,"مكية"],[78,"النبأ",40,"مكية"],[79,"النازعات",46,"مكية"],[80,"عبس",42,"مكية"],
  [81,"التكوير",29,"مكية"],[82,"الانفطار",19,"مكية"],[83,"المطففين",36,"مكية"],[84,"الانشقاق",25,"مكية"],
  [85,"البروج",22,"مكية"],[86,"الطارق",17,"مكية"],[87,"الأعلى",19,"مكية"],[88,"الغاشية",26,"مكية"],
  [89,"الفجر",30,"مكية"],[90,"البلد",20,"مكية"],[91,"الشمس",15,"مكية"],[92,"الليل",21,"مكية"],
  [93,"الضحى",11,"مكية"],[94,"الشرح",8,"مكية"],[95,"التين",8,"مكية"],[96,"العلق",19,"مكية"],
  [97,"القدر",5,"مكية"],[98,"البينة",8,"مدنية"],[99,"الزلزلة",8,"مدنية"],[100,"العاديات",11,"مكية"],
  [101,"القارعة",11,"مكية"],[102,"التكاثر",8,"مكية"],[103,"العصر",3,"مكية"],[104,"الهمزة",9,"مكية"],
  [105,"الفيل",5,"مكية"],[106,"قريش",4,"مكية"],[107,"الماعون",7,"مكية"],[108,"الكوثر",3,"مكية"],
  [109,"الكافرون",6,"مكية"],[110,"النصر",3,"مدنية"],[111,"المسد",5,"مكية"],[112,"الإخلاص",4,"مكية"],
  [113,"الفلق",5,"مكية"],[114,"الناس",6,"مكية"]
].map(([id, name, ayahs, type]) => ({ id, name, ayahs, type }));

// --- App State ---
let currentUser = null;
let favorites = [];
let khashiaList = [];
let reelsList = [];
let currentFilter = "all";
let searchQuery = "";
let isRegisterMode = false;

// Player State
let currentPlaylist = [];
let currentTrackIndex = -1;
let isRepeating = false;
const SPEEDS = [0.75, 1, 1.25, 1.5];
let speedIndex = 1;
let sleepTimeout = null;

// DOM Elements
const audioEl = document.getElementById("audioElement");
const playerBar = document.getElementById("audioPlayerBar");
const playPauseBtn = document.getElementById("playPauseBtn");
const seekBar = document.getElementById("seekBar");
const currentTimeEl = document.getElementById("currentTime");
const totalDurationEl = document.getElementById("totalDuration");

// ================= 1. THEME (Auto / Light / Dark) =================
const THEMES = [
  { key: "auto", label: "تلقائي", icon: "◐" },
  { key: "light", label: "نهاري", icon: "☀" },
  { key: "dark", label: "ليلي", icon: "☾" }
];

function applyTheme(mode) {
  document.documentElement.setAttribute("data-theme", mode);
  localStorage.setItem("site_theme", mode);
  const found = THEMES.find((t) => t.key === mode) || THEMES[0];
  document.getElementById("themeIcon").textContent = found.icon;
  document.getElementById("themeLabel").textContent = found.label;
}

const savedTheme = localStorage.getItem("site_theme") || "auto";
applyTheme(savedTheme);

document.getElementById("themeBtn").addEventListener("click", () => {
  const current = localStorage.getItem("site_theme") || "auto";
  const nextIndex = (THEMES.findIndex((t) => t.key === current) + 1) % THEMES.length;
  applyTheme(THEMES[nextIndex].key);
});

// ================= 2. NAVIGATION TABS =================
document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".tab-section").forEach((s) => s.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(`tab-${btn.dataset.tab}`).classList.add("active");
  });
});

// ================= 3. TOAST HELPER =================
let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add("hidden"), 3200);
}

// ================= 4. AUTHENTICATION =================
const authModal = document.getElementById("authModal");
const authBtn = document.getElementById("authBtn");
const adminNavBtn = document.getElementById("adminNavBtn");

function openAuthModal(customNote) {
  if (customNote) {
    document.getElementById("authModalNote").textContent = customNote;
  }
  authModal.classList.remove("hidden");
}

function closeAuthModal() {
  authModal.classList.add("hidden");
}

authBtn.addEventListener("click", async () => {
  if (currentUser) {
    if (confirm(`هل تريد تسجيل الخروج من (${currentUser.email})؟`)) {
      await logoutUser();
      showToast("تم تسجيل الخروج.");
    }
  } else {
    openAuthModal("الاستماع متاح للجميع، وتسجيل الدخول مطلوب للتحميل وحفظ المفضلة.");
  }
});

document.getElementById("closeAuthModal").addEventListener("click", closeAuthModal);
authModal.addEventListener("click", (e) => {
  if (e.target === authModal) closeAuthModal();
});

document.getElementById("toggleAuthMode").addEventListener("click", () => {
  isRegisterMode = !isRegisterMode;
  document.getElementById("authModalTitle").textContent = isRegisterMode ? "إنشاء حساب جديد" : "تسجيل الدخول";
  document.getElementById("emailAuthSubmit").textContent = isRegisterMode ? "إنشاء الحساب" : "دخول";
  document.getElementById("toggleAuthMode").textContent = isRegisterMode
    ? "لديك حساب بالفعل؟ تسجيل الدخول"
    : "ليس لديك حساب؟ إنشاء حساب جديد";
});

document.getElementById("googleLoginBtn").addEventListener("click", async () => {
  try {
    await loginWithGoogle();
    closeAuthModal();
    showToast("أهلاً بك، تم تسجيل الدخول بنجاح.");
  } catch (err) {
    showToast("تعذر تسجيل الدخول عبر Google.");
  }
});

document.getElementById("emailAuthForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = document.getElementById("authEmail").value.trim();
  const password = document.getElementById("authPassword").value;

  try {
    if (isRegisterMode) {
      await registerWithEmail(email, password);
      showToast("تم إنشاء حسابك بنجاح.");
    } else {
      await loginWithEmail(email, password);
      showToast("تم تسجيل الدخول بنجاح.");
    }
    e.target.reset();
    closeAuthModal();
  } catch (err) {
    showToast("تأكد من البريد الإلكتروني وكلمة المرور.");
  }
});

subscribeAuth(async (user) => {
  currentUser = user;
  if (user) {
    const shortName = user.displayName || user.email.split("@")[0];
    authBtn.textContent = `${shortName} (خروج)`;
    favorites = await getUserFavorites(user.uid);

    if (isAdminUser(user)) {
      adminNavBtn.classList.remove("hidden");
      initDashboard({ showToast, onContentUpdated: loadDynamicContent });
    } else {
      adminNavBtn.classList.add("hidden");
    }
  } else {
    authBtn.textContent = "تسجيل الدخول";
    adminNavBtn.classList.add("hidden");
    favorites = [];
  }
  renderSurahs();
  renderFavorites();
});

// ================= 5. DOWNLOAD HANDLER (Login Required) =================
async function handleProtectedDownload(url, filename) {
  if (!currentUser) {
    openAuthModal("سجّل دخولك أولاً لتتمكن من تحميل التلاوات والمقاطع على جهازك.");
    return;
  }

  showToast("جاري تجهيز التحميل...");
  try {
    const response = await fetch(url);
    const blob = await response.blob();
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = blobUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(blobUrl), 4000);
  } catch {
    // في حال منع الخادم CORS نفتح الملف مباشرة للتحميل
    const a = document.createElement("a");
    a.href = url;
    a.target = "_blank";
    a.download = filename;
    a.click();
  }
}
// ================= RECITERS & RESUME =================
function renderReciters() {
  const bar = document.getElementById("recitersBar");
  const active = getActiveReciter();
  document.getElementById("activeReciterSubtitle").textContent = `${active.name} • ${active.style}`;

  bar.innerHTML = RECITERS.map(
    (r) => `
    <button class="reciter-chip ${r.id === selectedReciterId ? "active" : ""}" data-reciter="${r.id}">
      <span class="reciter-name">${r.short}</span>
      <span class="reciter-style">${r.style}</span>
    </button>`
  ).join("");

  bar.querySelectorAll("[data-reciter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedReciterId = btn.dataset.reciter;
      localStorage.setItem("selected_reciter", selectedReciterId);
      renderReciters();
      renderSurahs();
      renderFavorites();
      showToast(`تم اختيار ${getActiveReciter().name}`);
    });
  });
}

function renderResumeBar() {
  const raw = localStorage.getItem("last_played_track");
  const bar = document.getElementById("resumeBar");
  if (!raw) return bar.classList.add("hidden");

  try {
    const saved = JSON.parse(raw);
    document.getElementById("resumeTitle").textContent = saved.title;
    document.getElementById("resumeMeta").textContent = `${saved.reciterName || ""} • عند ${formatTime(saved.time || 0)}`;
    bar.classList.remove("hidden");

    document.getElementById("resumePlayBtn").onclick = () => {
      if (saved.reciterId) {
        selectedReciterId = saved.reciterId;
        localStorage.setItem("selected_reciter", selectedReciterId);
        renderReciters();
      }
      playQueue([saved], 0, saved.time || 0);
    };
  } catch {
    bar.classList.add("hidden");
  }
}
// ================= 6. RENDER QURAN SURAHS =================
function renderSurahs() {
  const grid = document.getElementById("surahGrid");
  const filtered = SURAHS.filter((s) => {
    const matchesFilter = currentFilter === "all" || s.type === currentFilter;
    const matchesSearch =
      !searchQuery ||
      s.name.includes(searchQuery) ||
      String(s.id) === searchQuery;
    return matchesFilter && matchesSearch;
  });

  if (!filtered.length) {
    grid.innerHTML = `<p class="empty-state">لا توجد سورة مطابقة للبحث.</p>`;
    return;
  }

  const activeTrack = currentPlaylist[currentTrackIndex];

  grid.innerHTML = filtered
    .map((s) => {
      const isFav = favorites.includes(s.id);
const isPlaying = activeTrack && activeTrack.trackKey === `surah-${selectedReciterId}-${s.id}`;
      return `
      <div class="surah-card ${isPlaying ? "playing" : ""}">
        <div class="surah-main" data-play-surah="${s.id}">
          <div class="surah-num">${s.id}</div>
          <div>
            <div class="surah-name">سورة ${s.name}</div>
            <div class="surah-meta">${s.type} • ${s.ayahs} آية</div>
          </div>
        </div>
        <div class="card-actions">
          <button class="mini-btn ${isFav ? "fav-active" : ""}" data-fav-surah="${s.id}" title="حفظ في المفضلة">
            ${isFav ? "♥" : "♡"}
          </button>
          <button class="mini-btn" data-dl-surah="${s.id}" title="تحميل على الجهاز">↓</button>
        </div>
      </div>`;
    })
    .join("");

  bindSurahCardEvents(grid);
}

function renderFavorites() {
  const grid = document.getElementById("favoritesGrid");
  if (!currentUser) {
    grid.innerHTML = `<p class="empty-state">سجّل دخولك لحفظ السور المفضلة ومزامنتها.</p>`;
    return;
  }

  const favSurahs = SURAHS.filter((s) => favorites.includes(s.id));
  if (!favSurahs.length) {
    grid.innerHTML = `<p class="empty-state">قائمة المفضلة فارغة حالياً.</p>`;
    return;
  }

  grid.innerHTML = favSurahs
    .map(
      (s) => `
      <div class="surah-card">
        <div class="surah-main" data-play-surah="${s.id}">
          <div class="surah-num">${s.id}</div>
          <div>
            <div class="surah-name">سورة ${s.name}</div>
            <div class="surah-meta">${s.type} • ${s.ayahs} آية</div>
          </div>
        </div>
        <div class="card-actions">
          <button class="mini-btn fav-active" data-fav-surah="${s.id}" title="إزالة من المفضلة">♥</button>
          <button class="mini-btn" data-dl-surah="${s.id}" title="تحميل">↓</button>
        </div>
      </div>`
    )
    .join("");

  bindSurahCardEvents(grid);
}

function bindSurahCardEvents(container) {
container.querySelectorAll("[data-play-surah]").forEach((el) => {
    el.addEventListener("click", () => {
      const id = Number(el.dataset.playSurah);
      const reciter = getActiveReciter();
      const quranQueue = SURAHS.map((s) => ({
        trackKey: `surah-${reciter.id}-${s.id}`,
        reciterId: reciter.id,
        reciterName: reciter.name,
        title: `سورة ${s.name}`,
        subtitle: `${reciter.style} • ${reciter.name}`,
        audioUrl: getSurahAudioUrl(s.id, reciter),
        filename: `${reciter.short}_سورة_${s.name}.mp3`
      }));
      const index = quranQueue.findIndex((t) => t.trackKey === `surah-${reciter.id}-${id}`);
      playQueue(quranQueue, index);
    });
  });

  container.querySelectorAll("[data-fav-surah]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!currentUser) {
        openAuthModal("سجّل دخولك أولاً لحفظ السور في المفضلة.");
        return;
      }
      const id = Number(btn.dataset.favSurah);
      if (favorites.includes(id)) {
        favorites = favorites.filter((f) => f !== id);
      } else {
        favorites.push(id);
      }
      await saveUserFavorites(currentUser.uid, favorites);
      renderSurahs();
      renderFavorites();
    });
  });

container.querySelectorAll("[data-dl-surah]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const reciter = getActiveReciter();
      const s = SURAHS.find((item) => item.id === Number(btn.dataset.dlSurah));
      if (s) handleProtectedDownload(getSurahAudioUrl(s.id, reciter), `سورة_${s.name}_${reciter.short}.mp3`);
    });
  });
}

// Search & Filter Listeners
document.getElementById("surahSearch").addEventListener("input", (e) => {
  searchQuery = e.target.value.trim();
  renderSurahs();
});

document.querySelectorAll(".pill").forEach((pill) => {
  pill.addEventListener("click", () => {
    document.querySelectorAll(".pill").forEach((p) => p.classList.remove("active"));
    pill.classList.add("active");
    currentFilter = pill.dataset.filter;
    renderSurahs();
  });
});

// ================= 7. DYNAMIC CONTENT (Khashia & Reels) =================
async function loadDynamicContent() {
  try {
    [khashiaList, reelsList] = await Promise.all([
      fetchKhashiaList(),
      fetchReelsList()
    ]);
    renderKhashia();
    renderReels();
  } catch (err) {
    document.getElementById("khashiaGrid").innerHTML = `<p class="empty-state">تأكد من تفعيل Firestore وقواعد القراءة.</p>`;
    document.getElementById("reelsGrid").innerHTML = `<p class="empty-state">تأكد من تفعيل Firestore وقواعد القراءة.</p>`;
  }
}

function renderKhashia() {
  const grid = document.getElementById("khashiaGrid");
  if (!khashiaList.length) {
    grid.innerHTML = `<p class="empty-state">لم يتم إضافة تلاوات خاشعة بعد.</p>`;
    return;
  }

  grid.innerHTML = khashiaList
    .map(
      (item, idx) => `
      <article class="khashia-card">
        <img class="khashia-cover" src="${item.coverUrl}" alt="${item.title}" loading="lazy" />
        <div class="khashia-body">
          <div>
            <div class="surah-name">${item.title}</div>
            <div class="surah-meta">${item.subtitle || "تلاوة خاشعة"}</div>
          </div>
          <div class="khashia-actions">
            <button class="btn-primary" data-play-khashia="${idx}">استماع ▶</button>
            <button class="btn-outline" data-dl-khashia="${idx}">تحميل ↓</button>
          </div>
        </div>
      </article>`
    )
    .join("");

  grid.querySelectorAll("[data-play-khashia]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const queue = khashiaList.map((k) => ({
        trackKey: `khashia-${k.id}`,
        title: k.title,
        subtitle: k.subtitle || "تلاوة خاشعة",
        audioUrl: k.audioUrl,
        filename: `${k.title}.mp3`
      }));
      playQueue(queue, Number(btn.dataset.playKhashia));
    });
  });

  grid.querySelectorAll("[data-dl-khashia]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const k = khashiaList[Number(btn.dataset.dlKhashia)];
      handleProtectedDownload(k.audioUrl, `${k.title}.mp3`);
    });
  });
}

function renderReels() {
  const grid = document.getElementById("reelsGrid");
  if (!reelsList.length) {
    grid.innerHTML = `<p class="empty-state">لم يتم إضافة فيديوهات ريلز بعد.</p>`;
    return;
  }

  grid.innerHTML = reelsList
    .map(
      (item, idx) => `
      <article class="reel-card">
        <video class="reel-video" src="${item.videoUrl}" controls playsinline preload="metadata"></video>
        <div class="reel-footer">
          <span class="reel-title">${item.title}</span>
          <button class="chip-btn" data-dl-reel="${idx}">تحميل ↓</button>
        </div>
      </article>`
    )
    .join("");

  // إيقاف باقي الفيديوهات والصوت تلقائياً عند تشغيل أي ريلز
  const videos = grid.querySelectorAll("video");
  videos.forEach((vid) => {
    vid.addEventListener("play", () => {
      audioEl.pause();
      videos.forEach((other) => {
        if (other !== vid) other.pause();
      });
    });
  });

  grid.querySelectorAll("[data-dl-reel]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const r = reelsList[Number(btn.dataset.dlReel)];
      handleProtectedDownload(r.videoUrl, `${r.title}.mp4`);
    });
  });
}

function playQueue(queue, index, startTime = 0) {
  currentPlaylist = queue;
  currentTrackIndex = index;
  loadAndPlayTrack(startTime);
}

function loadAndPlayTrack(startTime = 0) {
  const track = currentPlaylist[currentTrackIndex];
  if (!track) return;

  playerBar.classList.remove("hidden");
  document.getElementById("playerTitle").textContent = track.title;
  document.getElementById("playerSub").textContent = track.subtitle;

  audioEl.src = track.audioUrl;
  audioEl.playbackRate = SPEEDS[speedIndex];

  if (startTime > 0) {
    audioEl.addEventListener(
      "loadedmetadata",
      () => {
        audioEl.currentTime = Math.min(startTime, audioEl.duration || startTime);
      },
      { once: true }
    );
  }

  audioEl.play().catch(() => showToast("اضغط تشغيل لبدء الصوت."));

  if ("mediaSession" in navigator) {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: track.title,
      artist: track.reciterName || "منصة تلاوات",
      album: track.subtitle
    });
  }

  renderSurahs();
}

playPauseBtn.addEventListener("click", () => {
  if (audioEl.paused) audioEl.play();
  else audioEl.pause();
});

audioEl.addEventListener("play", () => (playPauseBtn.textContent = "⏸"));
audioEl.addEventListener("pause", () => (playPauseBtn.textContent = "▶"));

document.getElementById("nextBtn").addEventListener("click", () => {
  if (currentTrackIndex < currentPlaylist.length - 1) {
    currentTrackIndex++;
    loadAndPlayTrack();
  }
});

document.getElementById("prevBtn").addEventListener("click", () => {
  if (currentTrackIndex > 0) {
    currentTrackIndex--;
    loadAndPlayTrack();
  }
});

audioEl.addEventListener("ended", () => {
  if (isRepeating) {
    audioEl.currentTime = 0;
    audioEl.play();
  } else if (currentTrackIndex < currentPlaylist.length - 1) {
    currentTrackIndex++;
    loadAndPlayTrack();
  }
});

const repeatBtn = document.getElementById("repeatBtn");
repeatBtn.addEventListener("click", () => {
  isRepeating = !isRepeating;
  repeatBtn.classList.toggle("active", isRepeating);
  showToast(isRepeating ? "تم تفعيل تكرار المقطع الحالي." : "تم إيقاف التكرار.");
});

document.getElementById("speedBtn").addEventListener("click", (e) => {
  speedIndex = (speedIndex + 1) % SPEEDS.length;
  const speed = SPEEDS[speedIndex];
  audioEl.playbackRate = speed;
  e.target.textContent = `${speed}x`;
});

document.getElementById("sleepTimerSelect").addEventListener("change", (e) => {
  clearTimeout(sleepTimeout);
  const mins = Number(e.target.value);
  if (mins > 0) {
    sleepTimeout = setTimeout(() => {
      audioEl.pause();
      e.target.value = "0";
      showToast("تم إيقاف الصوت تلقائياً بواسطة مؤقت النوم.");
    }, mins * 60 * 1000);
    showToast(`سيتم إيقاف الصوت بعد ${mins} دقيقة.`);
  }
});

document.getElementById("playerDownloadBtn").addEventListener("click", () => {
  const track = currentPlaylist[currentTrackIndex];
  if (track) handleProtectedDownload(track.audioUrl, track.filename);
});

let lastSavedSec = -1;
audioEl.addEventListener("timeupdate", () => {
  if (!audioEl.duration) return;
  seekBar.value = (audioEl.currentTime / audioEl.duration) * 100;
  currentTimeEl.textContent = formatTime(audioEl.currentTime);
  totalDurationEl.textContent = formatTime(audioEl.duration);

  const sec = Math.floor(audioEl.currentTime);
  const track = currentPlaylist[currentTrackIndex];
  if (track && sec > 0 && sec % 5 === 0 && sec !== lastSavedSec) {
    lastSavedSec = sec;
    localStorage.setItem("last_played_track", JSON.stringify({ ...track, time: sec }));
  }
});

audioEl.addEventListener("error", () => {
  showToast("تعذر تحميل الصوت حالياً، جرب مرة أخرى أو اختر قارئاً آخر.");
});

seekBar.addEventListener("input", () => {
  if (audioEl.duration) {
    audioEl.currentTime = (seekBar.value / 100) * audioEl.duration;
  }
});

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

// Initial Render
renderReciters();
renderResumeBar();
renderSurahs();
loadDynamicContent();
