// channel-core.js — المحرك المشترك لقناة منصة تلاوات المباشرة (Tilawat TV)
// يربط بين شاشة البث (channel.html) وغرفة إخراج المشرف (channel-admin.html) عبر Firebase Firestore

import {
  db,
  auth,
  isAdminUser,
  loginWithGoogle,
  loginWithEmail,
  logoutUser,
  subscribeAuth
} from "../core/firebase.js";

import {
  doc,
  setDoc,
  getDoc,
  onSnapshot,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

export {
  db,
  auth,
  isAdminUser,
  loginWithGoogle,
  loginWithEmail,
  logoutUser,
  subscribeAuth
};

export const CHANNEL_DOC_PATH = ["settings", "tv_channel"];
export const DEFAULT_SITE_URL = "https://tilawat-quran-eight.vercel.app/";
export const CLOUDINARY_CLOUD_NAME = "ng39glhi";
export const CLOUDINARY_UPLOAD_PRESET = "tilawat";

// ================= 1. بيانات السور الـ 114 =================
export const SURAHS = [
  [1,"الفاتحة",7,"مكية",1],[2,"البقرة",286,"مدنية",1],[3,"آل عمران",200,"مدنية",3],[4,"النساء",176,"مدنية",4],
  [5,"المائدة",120,"مدنية",6],[6,"الأنعام",165,"مكية",7],[7,"الأعراف",206,"مكية",8],[8,"الأنفال",75,"مدنية",9],
  [9,"التوبة",129,"مدنية",10],[10,"يونس",109,"مكية",11],[11,"هود",123,"مكية",11],[12,"يوسف",111,"مكية",12],
  [13,"الرعد",43,"مدنية",13],[14,"إبراهيم",52,"مكية",13],[15,"الحجر",99,"مكية",14],[16,"النحل",128,"مكية",14],
  [17,"الإسراء",111,"مكية",15],[18,"الكهف",110,"مكية",15],[19,"مريم",98,"مكية",16],[20,"طه",135,"مكية",16],
  [21,"الأنبياء",112,"مكية",17],[22,"الحج",78,"مدنية",17],[23,"المؤمنون",118,"مكية",18],[24,"النور",64,"مدنية",18],
  [25,"الفرقان",77,"مكية",18],[26,"الشعراء",227,"مكية",19],[27,"النمل",93,"مكية",19],[28,"القصص",88,"مكية",20],
  [29,"العنكبوت",69,"مكية",20],[30,"الروم",60,"مكية",21],[31,"لقمان",34,"مكية",21],[32,"السجدة",30,"مكية",21],
  [33,"الأحزاب",73,"مدنية",21],[34,"سبأ",54,"مكية",22],[35,"فاطر",45,"مكية",22],[36,"يس",83,"مكية",22],
  [37,"الصافات",182,"مكية",23],[38,"ص",88,"مكية",23],[39,"الزمر",75,"مكية",23],[40,"غافر",85,"مكية",24],
  [41,"فصلت",54,"مكية",24],[42,"الشورى",53,"مكية",25],[43,"الزخرف",89,"مكية",25],[44,"الدخان",59,"مكية",25],
  [45,"الجاثية",37,"مكية",25],[46,"الأحقاف",35,"مكية",26],[47,"محمد",38,"مدنية",26],[48,"الفتح",29,"مدنية",26],
  [49,"الحجرات",18,"مدنية",26],[50,"ق",45,"مكية",26],[51,"الذاريات",60,"مكية",26],[52,"الطور",49,"مكية",27],
  [53,"النجم",62,"مكية",27],[54,"القمر",55,"مكية",27],[55,"الرحمن",78,"مدنية",27],[56,"الواقعة",96,"مكية",27],
  [57,"الحديد",29,"مدنية",27],[58,"المجادلة",22,"مدنية",28],[59,"الحشر",24,"مدنية",28],[60,"الممتحنة",13,"مدنية",28],
  [61,"الصف",14,"مدنية",28],[62,"الجمعة",11,"مدنية",28],[63,"المنافقون",11,"مدنية",28],[64,"التغابن",18,"مدنية",28],
  [65,"الطلاق",12,"مدنية",28],[66,"التحريم",12,"مدنية",28],[67,"الملك",30,"مكية",29],[68,"القلم",52,"مكية",29],
  [69,"الحاقة",52,"مكية",29],[70,"المعارج",44,"مكية",29],[71,"نوح",28,"مكية",29],[72,"الجن",28,"مكية",29],
  [73,"المزمل",20,"مكية",29],[74,"المدثر",56,"مكية",29],[75,"القيامة",40,"مكية",29],[76,"الإنسان",31,"مدنية",29],
  [77,"المرسلات",50,"مكية",29],[78,"النبأ",40,"مكية",30],[79,"النازعات",46,"مكية",30],[80,"عبس",42,"مكية",30],
  [81,"التكوير",29,"مكية",30],[82,"الانفطار",19,"مكية",30],[83,"المطففين",36,"مكية",30],[84,"الانشقاق",25,"مكية",30],
  [85,"البروج",22,"مكية",30],[86,"الطارق",17,"مكية",30],[87,"الأعلى",19,"مكية",30],[88,"الغاشية",26,"مكية",30],
  [89,"الفجر",30,"مكية",30],[90,"البلد",20,"مكية",30],[91,"الشمس",15,"مكية",30],[92,"الليل",21,"مكية",30],
  [93,"الضحى",11,"مكية",30],[94,"الشرح",8,"مكية",30],[95,"التين",8,"مكية",30],[96,"العلق",19,"مكية",30],
  [97,"القدر",5,"مكية",30],[98,"البينة",8,"مدنية",30],[99,"الزلزلة",8,"مدنية",30],[100,"العاديات",11,"مكية",30],
  [101,"القارعة",11,"مكية",30],[102,"التكاثر",8,"مكية",30],[103,"العصر",3,"مكية",30],[104,"الهمزة",9,"مكية",30],
  [105,"الفيل",5,"مكية",30],[106,"قريش",4,"مكية",30],[107,"الماعون",7,"مكية",30],[108,"الكوثر",3,"مكية",30],
  [109,"الكافرون",6,"مكية",30],[110,"النصر",3,"مدنية",30],[111,"المسد",5,"مكية",30],[112,"الإخلاص",4,"مكية",30],
  [113,"الفلق",5,"مكية",30],[114,"الناس",6,"مكية",30]
].map(([n, name, ayat, type, juz]) => ({ n, name, ayat, type, juz }));

export function getSurahInfo(surahNum) {
  return SURAHS.find((s) => s.n === Number(surahNum)) || SURAHS[0];
}

// ================= 2. القراء (آية بآية متزامنة 100% + قراء السور الكاملة) =================
export const CHANNEL_RECITERS = {
  // قراء آية بآية (تتزامن الآيات على الشاشة مع التلاوة بالمللي ثانية)
  husary:          { name: "الشيخ محمود خليل الحصري", everyAyah: "Husary_128kbps", mode: "ayah" },
  husary_mujawwad: { name: "الشيخ محمود خليل الحصري (المجود)", everyAyah: "Husary_128kbps_Mujawwad", mode: "ayah" },
  minsh:           { name: "الشيخ محمد صديق المنشاوي", everyAyah: "Minshawy_Murattal_128kbps", mode: "ayah" },
  minsh_mujawwad:  { name: "الشيخ محمد صديق المنشاوي (المجود)", everyAyah: "Minshawy_Mujawwad_192kbps", quranComPath: "Minshawi/Mujawwad/mp3", islamicNetEd: "64/ar.minshawimujawwad", mode: "ayah" },
  refat:           { name: "الشيخ محمد رفعت (تسجيلات نادرة)", mode: "surah", fullUrl: (s) => `https://server14.mp3quran.net/refat/${pad3(s)}.mp3` },
  basit:           { name: "الشيخ عبد الباسط عبد الصمد", everyAyah: "Abdul_Basit_Murattal_192kbps", mode: "ayah" },
  basit_mujawwad:  { name: "الشيخ عبد الباسط عبد الصمد (المجود)", everyAyah: "Abdul_Basit_Mujawwad_128kbps", mode: "ayah" },
  banna:           { name: "الشيخ محمود علي البنا", everyAyah: "mahmoud_ali_al_banna_32kbps", mode: "ayah" },
  mustafa:         { name: "الشيخ مصطفى إسماعيل", everyAyah: "Mustafa_Ismail_48kbps", mode: "ayah" },
  tablawi:         { name: "الشيخ محمد الطبلاوي", everyAyah: "Mohammad_al_Tablaway_128kbps", mode: "ayah" },
  afs:             { name: "الشيخ مشاري راشد العفاسي", everyAyah: "Alafasy_128kbps", mode: "ayah" },
  dosr:            { name: "الشيخ ياسر الدوسري", everyAyah: "Yasser_Ad-Dussary_128kbps", mode: "ayah" },
  maher:           { name: "الشيخ ماهر المعيقلي", everyAyah: "MaherAlMuaiqly128kbps", mode: "ayah" },
  sudais:          { name: "الشيخ عبد الرحمن السديس", everyAyah: "Abdurrahmaan_As-Sudais_192kbps", mode: "ayah" },
  shrim:           { name: "الشيخ سعود الشريم", everyAyah: "Saood_ash-Shuraym_128kbps", mode: "ayah" },
  qatami:          { name: "الشيخ ناصر القطامي", everyAyah: "Nasser_Alqatami_128kbps", mode: "ayah" },
  frs_a:           { name: "الشيخ فارس عباد", everyAyah: "Fares_Abbad_64kbps", mode: "ayah" },
  ayyub:           { name: "الشيخ محمد أيوب", everyAyah: "Muhammad_Ayyoub_128kbps", mode: "ayah" },
  ghamdi:          { name: "الشيخ سعد الغامدي", everyAyah: "Ghamadi_40kbps", mode: "ayah" },
  shatri:          { name: "الشيخ أبو بكر الشاطري", everyAyah: "Abu_Bakr_Ash-Shaatree_128kbps", mode: "ayah" },
  hudhaify:        { name: "الشيخ علي الحذيفي", everyAyah: "Hudhaify_128kbps", mode: "ayah" },
  tunaiji:         { name: "الشيخ خليفة الطنيجي", everyAyah: "khalefa_al_tunaiji_64kbps", mode: "ayah" },

  bukhatir:        { name: "الشيخ صلاح بو خاطر", everyAyah: "Salaah_AbdulRahman_Bukhatir_128kbps", mode: "ayah" },
  juhany:          { name: "الشيخ عبد الله عواد الجهني", everyAyah: "Abdullaah_3awwaad_Al-Juhaynee_128kbps", mode: "ayah" },
  qasim:           { name: "الشيخ عبد المحسن القاسم", everyAyah: "Muhsin_Al_Qasim_192kbps", mode: "ayah" },
kaseb:  { name: "القارئ أحمد كاسب", mode: "surah", fullUrl: (s) => getKasebSurahUrl(s) },
  // قراء السور الكاملة (تُعرض السورة بتقليب هادئ متزامن مع نسبة التقدم)
obada:  { name: "الشيخ محمد عبادة", mode: "surah", fullUrl: (s) => getObadaSurahUrl(s), fullUrls: (s) => getObadaSurahUrls(s) },
mandour: { name: "القارئ أحمد السعيد مندور", mode: "surah", fullUrl: (s) => getMandourSurahUrl(s) },
  jleel:  { name: "الشيخ خالد الجليل", mode: "surah", fullUrl: (s) => getMp3QuranDynamicUrl(["خالد الجليل", "الجليل"], s, "https://server10.mp3quran.net/jleel/") },
  islam:  { name: "القارئ إسلام صبحي", mode: "surah", fullUrl: (s) => getMp3QuranDynamicUrl(["إسلام صبحي", "صبحي"], s, "https://server14.mp3quran.net/islam/Rewayat-Hafs-A-n-Assem/") },
  abkr:   { name: "الشيخ إدريس أبكر", mode: "surah", fullUrl: (s) => getMp3QuranDynamicUrl(["إدريس أبكر", "أبكر"], s, "https://server6.mp3quran.net/abkr/") },
  hazza:  { name: "الشيخ هزاع البلوشي", mode: "surah", fullUrl: (s) => getMp3QuranDynamicUrl(["هزاع البلوشي", "البلوشي"], s, "https://server11.mp3quran.net/hazza/") },
  nufais: { name: "الشيخ أحمد النفيس", mode: "surah", fullUrl: (s) => getMp3QuranDynamicUrl(["أحمد النفيس", "النفيس"], s, "https://server16.mp3quran.net/nufais/Rewayat-Hafs-A-n-Assem/") },
  raad:   { name: "الشيخ رعد محمد الكردي", mode: "surah", fullUrl: (s) => getMp3QuranDynamicUrl(["رعد محمد الكردي", "الكردي"], s, "https://server6.mp3quran.net/kurdi/") },
  badr:   { name: "الشيخ بدر التركي", mode: "surah", fullUrl: (s) => getMp3QuranDynamicUrl(["بدر التركي", "التركي"], s, "https://server10.mp3quran.net/bader/Rewayat-Hafs-A-n-Assem/") },
  wadee:  { name: "الشيخ وديع اليمني", mode: "surah", fullUrl: (s) => getMp3QuranDynamicUrl(["وديع اليمني"], s, "https://server6.mp3quran.net/wdee3/") },
  qarafi: { name: "الشيخ عبد الله القرافي", mode: "surah", fullUrl: (s) => getMp3QuranDynamicUrl(["عبدالله القرافي", "القرافي"], s, "https://server16.mp3quran.net/download/a_alqrafi/Rewayat-Hafs-A-n-Assem/") }
};

export function pad3(n) {
  return String(Number(n) || 1).padStart(3, "0");
}

export function toArabicDigits(num) {
  return String(num).replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
}

let obadaMapCache = {};
try { obadaMapCache = JSON.parse(localStorage.getItem("obada_surahs_map_v1") || "{}"); } catch {}

let mp3QuranDynCache = {};
try { mp3QuranDynCache = JSON.parse(localStorage.getItem("tilawat_mp3q_dyn_servers_v1") || "{}"); } catch {}

export async function getMp3QuranDynamicUrl(nameKeywords, surahId, fallbackBase) {
  const n3 = pad3(surahId);
  const cacheKey = nameKeywords[0];
  if (!mp3QuranDynCache[cacheKey]) {
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 8000);
      const res = await fetch("https://www.mp3quran.net/api/v3/reciters?language=ar", { signal: ctrl.signal });
      clearTimeout(t);
      if (res.ok) {
        const json = await res.json();
        const norm = (s) => String(s || "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه");
        const found = (json.reciters || []).find((r) => {
          const rn = norm(r.name);
          return nameKeywords.some((kw) => rn.includes(norm(kw)));
        });
        const moshaf = found?.moshaf?.find((m) => norm(m.name).includes("حفص")) || found?.moshaf?.[0];
        if (moshaf?.server) {
          mp3QuranDynCache[cacheKey] = moshaf.server.endsWith("/") ? moshaf.server : moshaf.server + "/";
          localStorage.setItem("tilawat_mp3q_dyn_servers_v1", JSON.stringify(mp3QuranDynCache));
        }
      }
    } catch {}
  }
  const base = mp3QuranDynCache[cacheKey] || fallbackBase;
  return `${base}${n3}.mp3`;
}

export async function getObadaSurahUrls(surahId) {
  const id = Number(surahId) || 1;
  const n3 = pad3(id);
  const s = getSurahInfo(id);

  if (!obadaMapCache[id]) {
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 7000);
      const r = await fetch("https://archive.org/metadata/z02402xxxxxxxxxxx/files", { signal: ctrl.signal });
      clearTimeout(t);
      if (r.ok) {
        const j = await r.json();
        const files = (j.result || []).filter((f) => f.name && f.name.endsWith(".mp3"));
        for (let i = 1; i <= 114; i++) {
          const m = files.find((f) => f.name.includes(pad3(i)));
          if (m) obadaMapCache[i] = m.name;
        }
        localStorage.setItem("obada_surahs_map_v1", JSON.stringify(obadaMapCache));
      }
    } catch {}
  }

  const urls = [];
  if (obadaMapCache[id]) {
    urls.push(`https://archive.org/download/z02402xxxxxxxxxxx/${encodeURIComponent(obadaMapCache[id])}`);
  }
  urls.push(`https://archive.org/download/z02402xxxxxxxxxxx/${encodeURIComponent(`تلاوة محمد عبادة سورة ${n3}  ${s.name}  mp3.mp3`)}`);
  urls.push(`https://archive.org/download/z02402xxxxxxxxxxx/${n3}.mp3`);
  return [...new Set(urls)];
}
async function resolveVerifiedArchiveSurah(archiveIds, cacheKey, surahId) {
  const id = Number(surahId) || 1;
  const n3 = pad3(id);
  const norm = (str = "") => String(str)
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .trim();

  let map = {};
  try { map = JSON.parse(localStorage.getItem(cacheKey) || "{}"); } catch {}

  if (!map[id]) {
    for (const arcId of archiveIds) {
      try {
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), 8000);
        const r = await fetch(`https://archive.org/metadata/${arcId}/files`, { signal: ctrl.signal });
        clearTimeout(t);
        if (!r.ok) continue;
        const j = await r.json();
        const files = (j.result || []).filter((f) => f.name && /\.(mp3|ogg|m4a)$/i.test(f.name));
        if (!files.length) continue;

        const sorted = [...files].sort((a, b) => (a.name.toLowerCase().endsWith(".mp3") ? 0 : 1) - (b.name.toLowerCase().endsWith(".mp3") ? 0 : 1));
        for (let i = 1; i <= 114; i++) {
          if (map[i]) continue;
          const p3 = pad3(i);
          const sn = norm(getSurahInfo(i).name);
          const m =
            sorted.find((f) => new RegExp(`(^|\\D)${p3}(\\D|$)`).test(f.name)) ||
            sorted.find((f) => norm(f.name).includes("سوره " + sn) || norm(f.name).includes("سورة " + sn)) ||
            sorted.find((f) => sn.length >= 3 && norm(f.name).includes(sn));
          if (m) map[i] = `https://archive.org/download/${arcId}/${encodeURIComponent(m.name)}`;
        }
        if (map[id]) break;
      } catch {}
    }
    if (Object.keys(map).length) {
      try { localStorage.setItem(cacheKey, JSON.stringify(map)); } catch {}
    }
  }

  return map[id] || `https://archive.org/download/${archiveIds[0]}/${n3}.mp3`;
}

export async function getKasebSurahUrl(surahId) {
  return resolveVerifiedArchiveSurah(
    ["a250927aaaaaa", "20250118_20250118_1721", "112.1437271111111111111111111111111111111111111"],
    "kaseb_surahs_map_v2",
    surahId
  );
}

export async function getMandourSurahUrl(surahId) {
  return resolveVerifiedArchiveSurah(
    ["20230906_202309"],
    "mandour_surahs_map_v2",
    surahId
  );
}

export async function getObadaSurahUrl(surahId) {
  const list = await getObadaSurahUrls(surahId);
  return list[0];
}

export function getAyahAudioUrls(reciterKey, surahNum, ayahNum, globalNumber = null) {
  const rec = CHANNEL_RECITERS[reciterKey];
  if (!rec) return [];
  const urls = [];
  const s3a3 = `${pad3(surahNum)}${pad3(ayahNum)}`;
  if (rec.quranComPath) {
    urls.push(`https://verses.quran.foundation/${rec.quranComPath}/${s3a3}.mp3`);
  }
  if (rec.islamicNetEd && globalNumber) {
    urls.push(`https://cdn.islamic.network/quran/audio/${rec.islamicNetEd}/${globalNumber}.mp3`);
  }
  if (rec.everyAyah) {
    urls.push(`https://everyayah.com/data/${rec.everyAyah}/${s3a3}.mp3`);
  }
  return [...new Set(urls)];
}

export function getAyahAudioUrl(reciterKey, surahNum, ayahNum, globalNumber = null) {
  const list = getAyahAudioUrls(reciterKey, surahNum, ayahNum, globalNumber);
  return list[0] || null;
}

// ================= 3. الثيمات التلفزيونية (بنفس جمال القنوات الفضائية وهوية تلاوات) =================
export const CHANNEL_THEMES = {
  tilawat_emerald: {
    name: "زمردي منصة تلاوات (الرسمي)",
    bg1: "#0c4232", bg2: "#07261d", bg3: "#04140f",
    waveColor: "rgba(224, 190, 116, 0.12)",
    bannerBg: "#062c20", bannerBorder: "#e0be74", bannerText: "#fcf8ee",
    pillBg: "linear-gradient(135deg, #e0be74, #c59843)", pillText: "#061b14",
    ayahColor: "#fefbf2", ayahActive: "#f5d78e", ayahShadow: "rgba(0,0,0,0.45)",
    bismillahColor: "#f7e3b0",
    barBg: "rgba(4, 24, 18, 0.90)", barBorder: "rgba(224, 190, 116, 0.38)",
    wordKeyColor: "#f3d27a", wordValColor: "#f4f1e6",
    tickerBg: "#eceae2", tickerText: "#0b241c", clockBg: "#083024", clockText: "#f3d27a",
    silhouetteColor: "#02100b"
  },
  egypt_sky: {
    name: "سماوي فيروزي (ستايل قنوات القرآن)",
    bg1: "#3ea6c2", bg2: "#1b7899", bg3: "#125673",
    waveColor: "rgba(255, 255, 255, 0.16)",
    bannerBg: "#0b467a", bannerBorder: "#7dd3fc", bannerText: "#ffffff",
    pillBg: "linear-gradient(135deg, #e2b878, #c79652)", pillText: "#ffffff",
    ayahColor: "#fff4c9", ayahActive: "#ffffff", ayahShadow: "rgba(4,34,54,0.52)",
    bismillahColor: "#ffffff",
    barBg: "rgba(9, 55, 92, 0.88)", barBorder: "rgba(186, 230, 253, 0.42)",
    wordKeyColor: "#fde08d", wordValColor: "#f1f9ff",
    tickerBg: "#eef2f6", tickerText: "#0c3454", clockBg: "#0a4375", clockText: "#ffffff",
    silhouetteColor: "#062a3d"
  },
  haram_royal: {
    name: "كحلي الحرم الملكي",
    bg1: "#132952", bg2: "#0a1833", bg3: "#040a17",
    waveColor: "rgba(244, 211, 94, 0.10)",
    bannerBg: "#08142b", bannerBorder: "#f4d35e", bannerText: "#f8fafc",
    pillBg: "linear-gradient(135deg, #f4d35e, #c99d2e)", pillText: "#081326",
    ayahColor: "#f7f9fc", ayahActive: "#fde047", ayahShadow: "rgba(0,0,0,0.55)",
    bismillahColor: "#fde68a",
    barBg: "rgba(7, 17, 38, 0.90)", barBorder: "rgba(244, 211, 94, 0.35)",
    wordKeyColor: "#fde047", wordValColor: "#e2e8f0",
    tickerBg: "#f1f5f9", tickerText: "#0f172a", clockBg: "#0c2044", clockText: "#fde047",
    silhouetteColor: "#020712"
  },
  kaaba_gold: {
    name: "الذهب الأسود (فخامة الكعبة)",
    bg1: "#241b0f", bg2: "#120d07", bg3: "#060503",
    waveColor: "rgba(230, 195, 106, 0.11)",
    bannerBg: "#140e06", bannerBorder: "#e6c36a", bannerText: "#fcf6e3",
    pillBg: "linear-gradient(135deg, #e6c36a, #b8882c)", pillText: "#120d06",
    ayahColor: "#fcf8ec", ayahActive: "#f5d78e", ayahShadow: "rgba(0,0,0,0.65)",
    bismillahColor: "#f3d27a",
    barBg: "rgba(15, 11, 5, 0.92)", barBorder: "rgba(230, 195, 106, 0.42)",
    wordKeyColor: "#f3d27a", wordValColor: "#f5efe0",
    tickerBg: "#f7f3e8", tickerText: "#1c1408", clockBg: "#1b1307", clockText: "#f3d27a",
    silhouetteColor: "#000000"
  },
  fajr_calm: {
    name: "فجر السكينة الهادئ",
    bg1: "#29335c", bg2: "#3b2c4e", bg3: "#1c1528",
    waveColor: "rgba(253, 186, 116, 0.12)",
    bannerBg: "#1f1938", bannerBorder: "#fdba74", bannerText: "#fff7ed",
    pillBg: "linear-gradient(135deg, #fdba74, #d9823c)", pillText: "#1c1226",
    ayahColor: "#fff8f0", ayahActive: "#fed7aa", ayahShadow: "rgba(0,0,0,0.48)",
    bismillahColor: "#fed7aa",
    barBg: "rgba(22, 16, 36, 0.88)", barBorder: "rgba(253, 186, 116, 0.35)",
    wordKeyColor: "#fdba74", wordValColor: "#f8f4f0",
    tickerBg: "#f8f5f0", tickerText: "#1f1938", clockBg: "#251c42", clockText: "#fdba74",
    silhouetteColor: "#0e0917"
  },
  sand_mushaf: {
    name: "ورقي هادئ مريح للعين",
    bg1: "#efe4cc", bg2: "#e1cfa9", bg3: "#d2bc90",
    waveColor: "rgba(122, 86, 28, 0.10)",
    bannerBg: "#5d3f12", bannerBorder: "#c9a259", bannerText: "#fffaf0",
    pillBg: "linear-gradient(135deg, #7a561c, #5c3e10)", pillText: "#fffaf0",
    ayahColor: "#1d1208", ayahActive: "#7c470b", ayahShadow: "rgba(255,255,255,0.45)",
    bismillahColor: "#4a2e08",
    barBg: "rgba(62, 41, 12, 0.92)", barBorder: "rgba(201, 162, 89, 0.6)",
    wordKeyColor: "#f5d78e", wordValColor: "#fdf8ec",
    tickerBg: "#fcf8ee", tickerText: "#3b2509", clockBg: "#5d3f12", clockText: "#f5d78e",
    silhouetteColor: "#7a561c"
  }
};

// ================= 4. الإعدادات الافتراضية لقناة تلاوات =================
export const DEFAULT_CHANNEL_CONFIG = {
  channelName: "منصة تلاوات",
  channelSub: "TILAWAT QURAN TV",
  themeId: "tilawat_emerald",
  layoutId: "classic_tv",  // "classic_tv" | "mushaf_frame" | "cinema_minimal" | "split_studio" | "mihrab_arch"
  ambientFx: "fireflies",  // "none" | "fireflies" | "stars_meteors" | "doves" | "crescents" | "lanterns" | "petals" | "rain_soft" | "mandala_bg"
  fxIntensity: 0.7,
  // خلفيات الفيديو الحية (من الـ 10 فيديوهات الجاهزة أو رابط فيديو مخصص)
  bgVideoId: "none",          // "none" | "v1".."v10" | "custom"
  customBgVideoUrl: "",
  bgVideoOpacity: 0.34,
// إدارة القراء المخصصين المضافين بواسطة المشرف
  customReciters: [],

  // إدارة جدول رمضانيات تلاوات
  ramadaniyatEnabled: true,
  ramadaniyatHeadline: "انتظروا تلاوات رمضان 2027 (1448 هـ) الحصرية",
  ramadaniyatReciters: [
    { id: "rm_rec_refat", name: "الشيخ محمد رفعت", title: "قيثارة السماء • تسجيلات رمضانية نادرة", avatar: "" },
    { id: "rm_rec_kaseb", name: "القارئ أحمد كاسب", title: "تلاوات خاشعة وتراويح رمضانية", avatar: "" },
    { id: "rm_rec_mandour", name: "القارئ أحمد السعيد مندور", title: "نفحات إيمانية وتلاوات متقنة", avatar: "" },
    { id: "rm_rec_obada", name: "الشيخ محمد عبادة", title: "تلاوات ليلية هادئة لشهر رمضان", avatar: "" }
  ],
  ramadaniyatList: [
  {
    "id": "ramadan_1",
    "dayNum": 1,
    "day": 1,
    "category": "heritage",
    "hijriDate": "1 رمضان 1448 هـ",
    "gregDate": "الخميس 18 فبراير 2027",
    "gregorianDate": "الخميس 18 فبراير 2027",
    "releaseTime": "05:30 م",
    "reciterName": "الشيخ محمد رفعت",
    "surahName": "سورة مريم",
    "note": "افتتاحية الشهر الفضيل • تلاوة نادرة خاشعة من روائع الإذاعة المصرية.",
    "audioUrl": "https://server14.mp3quran.net/refat/019.mp3"
  },
  {
    "id": "ramadan_2",
    "dayNum": 2,
    "day": 2,
    "category": "khashia",
    "hijriDate": "2 رمضان 1448 هـ",
    "gregDate": "الجمعة 19 فبراير 2027",
    "gregorianDate": "الجمعة 19 فبراير 2027",
    "releaseTime": "05:30 م",
    "reciterName": "القارئ أحمد كاسب",
    "surahName": "سورة الكهف",
    "note": "تلاوة هادئة تملأ القلب سكينة في يوم الجمعة المبارك.",
    "audioUrl": "resolve:kaseb:18"
  },
  {
    "id": "ramadan_3",
    "dayNum": 3,
    "day": 3,
    "category": "khashia",
    "hijriDate": "3 رمضان 1448 هـ",
    "gregDate": "السبت 20 فبراير 2027",
    "gregorianDate": "السبت 20 فبراير 2027",
    "releaseTime": "05:30 م",
    "reciterName": "الشيخ محمد عبادة",
    "surahName": "سورة يوسف",
    "note": "أداء خاشع متقن من المصحف المرتل يروي قصص الصبر واليقين.",
    "audioUrl": "resolve:obada:12"
  },
  {
    "id": "ramadan_4",
    "dayNum": 4,
    "day": 4,
    "category": "heritage",
    "hijriDate": "4 رمضان 1448 هـ",
    "gregDate": "الأحد 21 فبراير 2027",
    "gregorianDate": "الأحد 21 فبراير 2027",
    "releaseTime": "05:30 م",
    "reciterName": "الشيخ محمد صديق المنشاوي",
    "surahName": "سورة طه",
    "note": "الصوت الباكي الخاشع في واحدة من أندى تلاوات الشهر الكريم.",
    "audioUrl": "https://server10.mp3quran.net/minsh/020.mp3"
  },
  {
    "id": "ramadan_5",
    "dayNum": 5,
    "day": 5,
    "category": "heritage",
    "hijriDate": "5 رمضان 1448 هـ",
    "gregDate": "الإثنين 22 فبراير 2027",
    "gregorianDate": "الإثنين 22 فبراير 2027",
    "releaseTime": "05:30 م",
    "reciterName": "الشيخ عبد الباسط عبد الصمد",
    "surahName": "سورة الرحمن",
    "note": "نبرة ذهبية خالدة تأسر القلوب في ليالي رمضان الهادئة.",
    "audioUrl": "https://server7.mp3quran.net/basit/055.mp3"
  },
  {
    "id": "ramadan_6",
    "dayNum": 6,
    "day": 6,
    "category": "heritage",
    "hijriDate": "6 رمضان 1448 هـ",
    "gregDate": "الثلاثاء 23 فبراير 2027",
    "gregorianDate": "الثلاثاء 23 فبراير 2027",
    "releaseTime": "05:30 م",
    "reciterName": "الشيخ محمود خليل الحصري",
    "surahName": "سورة يس",
    "note": "تلاوة متقنة الأحكام والمخارج بأسلوب شيخ المقارئ المصرية.",
    "audioUrl": "https://server13.mp3quran.net/husr/036.mp3"
  },
  {
    "id": "ramadan_7",
    "dayNum": 7,
    "day": 7,
    "category": "heritage",
    "hijriDate": "7 رمضان 1448 هـ",
    "gregDate": "الأربعاء 24 فبراير 2027",
    "gregorianDate": "الأربعاء 24 فبراير 2027",
    "releaseTime": "05:30 م",
    "reciterName": "الشيخ مصطفى إسماعيل",
    "surahName": "سورة لقمان",
    "note": "مقامات قرآنية رفيعة وإبداع لا يُضاهى من دولة التلاوة المصرية.",
    "audioUrl": "https://server8.mp3quran.net/mustafa/031.mp3"
  },
  {
    "id": "ramadan_8",
    "dayNum": 8,
    "day": 8,
    "category": "heritage",
    "hijriDate": "8 رمضان 1448 هـ",
    "gregDate": "الخميس 25 فبراير 2027",
    "gregorianDate": "الخميس 25 فبراير 2027",
    "releaseTime": "05:30 م",
    "reciterName": "الشيخ محمود علي البنا",
    "surahName": "سورة المؤمنون",
    "note": "أداء روحاني عذب يجمع بين الوقار والخشوع العميق.",
    "audioUrl": "https://server8.mp3quran.net/bna/023.mp3"
  },
  {
    "id": "ramadan_9",
    "dayNum": 9,
    "day": 9,
    "category": "taraweeh",
    "hijriDate": "9 رمضان 1448 هـ",
    "gregDate": "الجمعة 26 فبراير 2027",
    "gregorianDate": "الجمعة 26 فبراير 2027",
    "releaseTime": "05:30 م",
    "reciterName": "الشيخ ياسر الدوسري",
    "surahName": "سورة الفرقان",
    "note": "تلاوة مؤثرة بروحانية الحرم المكي في ليالي القيام.",
    "audioUrl": "https://server11.mp3quran.net/yasser/025.mp3"
  },
  {
    "id": "ramadan_10",
    "dayNum": 10,
    "day": 10,
    "category": "taraweeh",
    "hijriDate": "10 رمضان 1448 هـ",
    "gregDate": "السبت 27 فبراير 2027",
    "gregorianDate": "السبت 27 فبراير 2027",
    "releaseTime": "05:30 م",
    "reciterName": "الشيخ مشاري راشد العفاسي",
    "surahName": "سورة الواقعة",
    "note": "ترتيل عذب ومميز يضفي سكينة خاصة قبيل الإفطار.",
    "audioUrl": "https://server8.mp3quran.net/afs/056.mp3"
  },
  {
    "id": "ramadan_11",
    "dayNum": 11,
    "day": 11,
    "category": "taraweeh",
    "hijriDate": "11 رمضان 1448 هـ",
    "gregDate": "الأحد 28 فبراير 2027",
    "gregorianDate": "الأحد 28 فبراير 2027",
    "releaseTime": "05:30 م",
    "reciterName": "الشيخ ماهر المعيقلي",
    "surahName": "سورة الملك",
    "note": "ترتيل هادئ ونقي يبعث الطمأنينة قبل النوم وبعد التراويح.",
    "audioUrl": "https://server12.mp3quran.net/maher/067.mp3"
  },
  {
    "id": "ramadan_12",
    "dayNum": 12,
    "day": 12,
    "category": "khashia",
    "hijriDate": "12 رمضان 1448 هـ",
    "gregDate": "الإثنين 1 مارس 2027",
    "gregorianDate": "الإثنين 1 مارس 2027",
    "releaseTime": "05:30 م",
    "reciterName": "الشيخ ناصر القطامي",
    "surahName": "سورة الزمر",
    "note": "تلاوة خاشعة تهز الوجدان بآيات الرحمة والإنابة.",
    "audioUrl": "https://server6.mp3quran.net/qtm/039.mp3"
  },
  {
    "id": "ramadan_13",
    "dayNum": 13,
    "day": 13,
    "category": "taraweeh",
    "hijriDate": "13 رمضان 1448 هـ",
    "gregDate": "الثلاثاء 2 مارس 2027",
    "gregorianDate": "الثلاثاء 2 مارس 2027",
    "releaseTime": "05:30 م",
    "reciterName": "الشيخ محمد أيوب",
    "surahName": "سورة ق",
    "note": "من روائع محراب المسجد النبوي الشريف بنبرة حجازية أصيلة.",
    "audioUrl": "https://server8.mp3quran.net/ayyub/050.mp3"
  },
  {
    "id": "ramadan_14",
    "dayNum": 14,
    "day": 14,
    "category": "khashia",
    "hijriDate": "14 رمضان 1448 هـ",
    "gregDate": "الأربعاء 3 مارس 2027",
    "gregorianDate": "الأربعاء 3 مارس 2027",
    "releaseTime": "05:30 م",
    "reciterName": "القارئ إسلام صبحي",
    "surahName": "سورة الرعد",
    "note": "صوت شجي هادئ مناسب لجلسات التدبر والسكينة الليلية.",
    "audioUrl": "https://server14.mp3quran.net/islam/Rewayat-Hafs-A-n-Assem/013.mp3"
  },
  {
    "id": "ramadan_15",
    "dayNum": 15,
    "day": 15,
    "category": "last10",
    "hijriDate": "27 رمضان 1448 هـ",
    "gregDate": "الثلاثاء 16 مارس 2027",
    "gregorianDate": "الثلاثاء 16 مارس 2027",
    "releaseTime": "09:00 م",
    "reciterName": "الشيخ إدريس أبكر",
    "surahName": "سورة القدر والدخان",
    "note": "نفحات إيمانية خاصة لليالي الوتر والعشر الأواخر المباركة.",
    "audioUrl": "https://server6.mp3quran.net/abkr/044.mp3"
  }
],
  // البيانات القرآنية الإضافية (الرواية + رقم الصفحة + عداد الآيات)
  showRiwayah: true,
  riwayahLabel: "برواية حفص عن عاصم",
  showPageAndAyahCounter: true,

  // جدول القراء اليومي التلقائي حسب فترات اليوم
  dailyScheduleEnabled: false,
  dailySchedule: {
    fajr: "husary",
    dhuhr: "minsh",
    asr: "basit",
    maghrib: "afs",
    isha: "dosr"
  },

  // إعدادات حزمة البث الفضائي (channel-broadcast-pro.js)
  showPrayerCountdown: true,
  autoAdhanEnabled: true,
  adhanMuezzin: "makkah",     // "makkah" | "madinah" | "afasy" | "egypt" | "aqsa"
  customAdhanUrl: "",
  testAdhanTrigger: 0,
  showAdhkarCard: true,
  showHadithCard: true,
  cardsIntervalSec: 75,
  customCardNotes: [],
  seasonalBadge: "auto_friday",
  seasonalCustomText: "",
  showSajdahAlert: true,
  showUpNextBadge: true,
  showSurahProgress: true,
  customBgUrl: "",         // صورة خلفية مخصصة يرفعها المشرف (تظهر بشفافية ناعمة كصورة المسجد)
  bgImageOpacity: 0.24,    // شفافية صورة المسجد / الخلفية (0 إلى 0.65)
  showMosqueArt: true,     // إظهار خلفية المئذنة والقبة والزخارف الافتراضية لو مفيش صورة مخصصة

  // حالة البث الموحد
  broadcastMode: "live_sync", // "live_sync" | "autopilot"
  reciterKey: "husary",
  surahNum: 110,
  startAyah: 1,
  autoPilotEnabled: true,
  autoRotateReciters: true,
  rotationReciters: ["husary", "minsh", "basit", "afs", "dosr", "maher", "qatami"],
  allowViewerPersonalMode: true,
  showBumpers: true,       // فواصل تلفزيونية 5 ثواني بين السور

  // سويتشات الإظهار والإخفاء (تحكم كامل للمشرف)
  showLogo: true,
  showLiveDot: true,
  showSurahBanner: true,
  showMetaStrip: true,     // الجزء + القارئ + مكية/مدنية
  showBottomMeaningBar: true,
  meaningBarMode: "gharib", // "gharib" (معاني الكلمات الغريبة) | "tafsir" (التفسير) | "both"
  tafsirEdition: "ar.muyassar",
  showEnTrans: false,
  showQrBox: true,
  qrUrl: DEFAULT_SITE_URL,
  qrLabel: "تطبيق منصة تلاوات",
  showTicker: true,
  showClock: true,
  showPrayerTimes: true,
  prayerCity: "Cairo",
  prayerCountry: "Egypt",
  prayerCityLabel: "القاهرة",
  tickerMessages: [
    "مرحباً بكم في البث المباشر لمنصة تلاوات للقرآن الكريم",
    "قال ﷺ: خيركم من تعلم القرآن وعلمه",
    "تصفح المصحف الشريف واستوديو الريلز والتسميع عبر منصة تلاوات"
  ],
  ayahFontScale: 1.0,
  updatedAtMs: Date.now()
};
export const CHANNEL_LAYOUTS = {
  classic_tv:     { name: "📺 الفضائي الكلاسيكي", sub: "بانر علوي + آيات بالوسط + شريط سفلي" },
  mushaf_frame:   { name: "📜 إطار المصحف المذهّب", sub: "برواز مصحف مزدوج بزوايا إسلامية" },
  cinema_minimal: { name: "🕊️ السينمائي الهادئ", sub: "مساحة واسعة وخط ضخم وتفسير زجاجي عائم" },
  split_studio:   { name: "🎬 الاستوديو المقسوم", sub: "التفسير والقارئ يمين والآيات عملاقة يسار" },
  mihrab_arch:    { name: "🕌 المحراب الملكي", sub: "قوس محراب مضيء يحتضن الآيات" },
  glass_cards:    { name: "🪟 الكارت الزجاجي الملكي", sub: "بطاقة زجاجية عائمة بحواف مضيئة متوهجة" },
  haram_wide:     { name: "🕋 بانوراما الحرم", sub: "شريط آيات عريض من الحافة للحافة بحدود ذهبية" },
  royal_scroll:   { name: "🏛️ المخطوطة الأندلسية", sub: "شريطان ذهبيان علوي وسفلي بإحساس تراثي فاخر" },
  floating_tv:    { name: "✨ شاشة 4K العائمة", sub: "أشرطة عائمة بحواف مستديرة (ستايل Apple TV)" }
};

export const CHANNEL_FX_OPTIONS = {
  none:           "بدون مؤثرات طائرة",
  fireflies:      "✨ يراع وذرات نورانية صاعدة",
  stars_meteors:  "☄️ نجوم متلألئة وشهب خاطفة",
  doves:          "🕊️ طيور سلام نورانية تحلّق",
  butterflies:    "🦋 فراشات نورانية ترفرف",
  god_rays:       "☀️ أشعة نور سماوية متحركة",
  aurora_ribbons: "🌌 أمواج الشفق القطبي الهادئة",
  golden_dust:    "🌟 غبار ذهبي سابح بهدوء",
  snow_peace:     "❄️ ثلج السكينة الهادئ",
  floating_dhikr: "📿 أذكار وبركات نورانية عائمة",
  crescents:      "🌙 أهلة ونجوم إسلامية طائرة",
  lanterns:       "🏮 فوانيس رمضانية متأرجحة",
  petals:         "🌸 بتلات نور متساقطة",
  rain_soft:      "🌧️ مطر نوراني هادئ",
  mandala_bg:     "☸️ زخرفة ماندالا دوّارة بالخلفية"
};
export function mergeChannelConfig(raw) {
  if (!raw || typeof raw !== "object") return { ...DEFAULT_CHANNEL_CONFIG };
  return {
    ...DEFAULT_CHANNEL_CONFIG,
    ...raw,
    rotationReciters: Array.isArray(raw.rotationReciters) && raw.rotationReciters.length
      ? raw.rotationReciters
      : DEFAULT_CHANNEL_CONFIG.rotationReciters,
    tickerMessages: Array.isArray(raw.tickerMessages)
      ? raw.tickerMessages
      : DEFAULT_CHANNEL_CONFIG.tickerMessages,
    dailySchedule: { ...DEFAULT_CHANNEL_CONFIG.dailySchedule, ...(raw.dailySchedule || {}) },
    customCardNotes: Array.isArray(raw.customCardNotes) ? raw.customCardNotes : [],
    customReciters: Array.isArray(raw.customReciters) ? raw.customReciters : [],
    ramadaniyatEnabled: raw.ramadaniyatEnabled !== false,
    ramadaniyatList: Array.isArray(raw.ramadaniyatList) ? raw.ramadaniyatList : DEFAULT_CHANNEL_CONFIG.ramadaniyatList,
    ramadaniyatHeadline: raw.ramadaniyatHeadline || DEFAULT_CHANNEL_CONFIG.ramadaniyatHeadline,
    ramadaniyatReciters: Array.isArray(raw.ramadaniyatReciters) ? raw.ramadaniyatReciters : DEFAULT_CHANNEL_CONFIG.ramadaniyatReciters
  };
}

// ================= 5. دوال Firebase Firestore المباشرة =================
export function subscribeChannelConfig(callback) {
  const ref = doc(db, CHANNEL_DOC_PATH[0], CHANNEL_DOC_PATH[1]);
  return onSnapshot(
    ref,
    (snap) => callback(mergeChannelConfig(snap.exists() ? snap.data() : null)),
    () => callback({ ...DEFAULT_CHANNEL_CONFIG })
  );
}

export async function fetchChannelConfigOnce() {
  try {
    const snap = await getDoc(doc(db, CHANNEL_DOC_PATH[0], CHANNEL_DOC_PATH[1]));
    return mergeChannelConfig(snap.exists() ? snap.data() : null);
  } catch {
    return { ...DEFAULT_CHANNEL_CONFIG };
  }
}

export async function saveChannelConfig(partial) {
  const ref = doc(db, CHANNEL_DOC_PATH[0], CHANNEL_DOC_PATH[1]);
  return setDoc(ref, {
    ...partial,
    updatedAtMs: Date.now(),
    updatedAt: serverTimestamp()
  }, { merge: true });
}

// ================= 6. قاموس معاني غريب القرآن + محرك جلب الآيات والتفاسير =================
export const GHARIB_BUILTIN = {
  "1:2":  [["الْعَالَمِينَ", "كل ما سوى الله من الخلائق"]],
  "1:4":  [["يَوْمِ الدِّينِ", "يوم الجزاء والحساب"]],
  "1:7":  [["الْمَغْضُوبِ عَلَيْهِمْ", "من علموا الحق ولم يعملوا به"], ["الضَّالِّينَ", "من عملوا على غير علم"]],
  "105:1":[["أَصْحَابِ الْفِيلِ", "أبرهة وجيشه الذين قصدوا هدم الكعبة"]],
  "105:2":[["تَضْلِيلٍ", "ضياع وبطلان وخسارة"]],
  "105:3":[["أَبَابِيلَ", "جماعات متتابعة متفرقة"]],
  "105:4":[["سِجِّيلٍ", "طين متحجر مطبوخ بالنار"]],
  "105:5":[["كَعَصْفٍ مَّأْكُولٍ", "كورق زرع أكلته الدواب وداسته"]],
  "106:1":[["لِإِيلَافِ قُرَيْشٍ", "لأجل إلف قريش واجتماعهم وأمنهم"]],
  "107:1":[["يُكَذِّبُ بِالدِّينِ", "ينكر البعث والجزاء يوم القيامة"]],
  "107:2":[["يَدُعُّ الْيَتِيمَ", "يدفعه بعنف وشدة عن حقه"]],
  "107:7":[["الْمَاعُونَ", "ما يتعاطاه الناس بينهم كالإناء ونحوه"]],
  "108:1":[["الْكَوْثَرَ", "الخير الكثير، ومنه نهر الكوثر في الجنة"]],
  "108:2":[["وَانْحَرْ", "اذبح أضحيتك خالصاً لوجه الله"]],
  "108:3":[["شَانِئَكَ", "مبغضك وعدوك"], ["الْأَبْتَرُ", "المقطوع الأثر والذكر من كل خير"]],
  "109:2":[["لَا أَعْبُدُ مَا تَعْبُدُونَ", "لا أعبد أصنامكم وآلهتكم الباطلة"]],
  "109:4":[["وَلَا أَنَا عَابِدٌ", "في المستقبل"], ["مَّا عَبَدتُّمْ", "من الأصنام والآلهة الباطلة فيما مضى"]],
  "109:5":[["وَلَا أَنتُمْ عَابِدُونَ", "في الاستقبال"], ["مَا أَعْبُدُ", "علم الله منهم أنهم لا يؤمنون"]],
  "110:1":[["نَصْرُ اللَّهِ", "النصر على كفار قريش"], ["وَالْفَتْحُ", "فتح مكة المكرمة"]],
  "110:2":[["أَفْوَاجًا", "جماعات كثيرة متتابعة"]],
  "110:3":[["تَوَّابًا", "كثير القبول لتوبة عباده"]],
  "111:1":[["تَبَّتْ", "خسرت وهلكت"]],
  "111:4":[["حَمَّالَةَ الْحَطَبِ", "كانت تحمل الشوك وتلقيه في طريق النبي ﷺ"]],
  "111:5":[["جِيدِهَا", "عنقها"], ["مَّسَدٍ", "ليف مفتول شديد الخشونة"]],
  "112:2":[["الصَّمَدُ", "السيد المقصود في الحوائج المستغني عن كل أحد"]],
  "112:4":[["كُفُوًا", "مثيلاً ومكافئاً ونظيراً"]],
  "113:1":[["الْفَلَقِ", "الصبح الذي ينفلق عنه ظلام الليل"]],
  "113:3":[["غَاسِقٍ", "الليل إذا أقبل بظلامه"], ["وَقَبَ", "دخل واشتد ظلامه"]],
  "113:4":[["النَّفَّاثَاتِ فِي الْعُقَدِ", "الساحرات ينفثن في عقد الخيوط"]],
  "114:4":[["الْوَسْوَاسِ", "الشيطان المُلقي للشر في الصدور"], ["الْخَنَّاسِ", "المتواري المتأخر عند ذكر الله"]],
  "67:1": [["تَبَارَكَ", "تعاظم وكثر خيره وبركته"]],
  "67:3": [["طِبَاقًا", "متطابقة بعضها فوق بعض"], ["تَفَاوُتٍ", "اختلاف وعدم تناسب"], ["فُطُورٍ", "شقوق وصدوع"]],
  "67:4": [["خَاسِئًا", "ذليلاً صاغراً"], ["حَسِيرٌ", "كليل متعب منقطع النظر"]],
  "67:5": [["بِمَصَابِيحَ", "بالنجوم المضيئة"], ["رُجُومًا", "شهباً محرقة ترجم الشياطين"]],
  "36:2": [["الْحَكِيمِ", "ذو الحكمة البالغة المحكم في نظمه ومعانيه"]],
  "36:8": [["أَغْلَالًا", "أطواقاً من حديد في أعناقهم"], ["الْأَذْقَانِ", "مجامع اللحيين"], ["مُّقْمَحُونَ", "رافعو رؤوسهم غاضّو أبصارهم"]],
  "18:1": [["عِوَجَا", "اختلافاً وتناقضاً وميلاً عن الحق"]],
  "18:2": [["قَيِّمًا", "مستقيماً معتدلاً قيّماً بمصالح العباد"], ["بَأْسًا شَدِيدًا", "عذاباً أليماً عاجلاً أو آجلاً"]],
  "18:9": [["وَالرَّقِيمِ", "اللوح الذي كُتبت فيه أسماء أصحاب الكهف"]]
};

const surahBundleCache = new Map();

export async function fetchSurahBundle(surahNum, tafsirEdition = "ar.muyassar", includeEn = false) {
  const s = Number(surahNum) || 1;
  const ed = tafsirEdition || "ar.muyassar";
  const cacheKey = `${s}_${ed}_${includeEn ? 1 : 0}`;
  if (surahBundleCache.has(cacheKey)) return surahBundleCache.get(cacheKey);

  const reqs = [
    fetch(`https://api.alquran.cloud/v1/surah/${s}/quran-uthmani`).then((r) => r.ok ? r.json() : null).catch(() => null),
    fetch(`https://api.alquran.cloud/v1/surah/${s}/${ed}`).then((r) => r.ok ? r.json() : null).catch(() => null),
    includeEn
      ? fetch(`https://api.alquran.cloud/v1/surah/${s}/en.sahih`).then((r) => r.ok ? r.json() : null).catch(() => null)
      : Promise.resolve(null)
  ];

  const [uJson, tJson, eJson] = await Promise.all(reqs);
  const uthmani = uJson?.data?.ayahs || [];
  const tafsirMap = new Map((tJson?.data?.ayahs || []).map((a) => [a.numberInSurah, String(a.text || "").replace(/<[^>]+>/g, "").trim()]));
  const enMap = new Map((eJson?.data?.ayahs || []).map((a) => [a.numberInSurah, String(a.text || "").trim()]));

  const ayahs = uthmani.map((a) => {
    let txt = String(a.text || "").trim();
    if (s !== 1 && s !== 9 && a.numberInSurah === 1) {
      txt = txt.replace(/^ب[\u064B-\u065F\u0670]*س[\u064B-\u065F\u0670]*م[\u064B-\u065F\u0670]*\s+[اٱ]?ل[\u064B-\u065F\u0670]*ل[\u064B-\u065F\u0670]*ه[\u064B-\u065F\u0670]*\s+[اٱ]?ل[\u064B-\u065F\u0670]*ر[\u064B-\u065F\u0670]*ح[\u064B-\u065F\u0670]*م[\u064B-\u065F\u0670]*ن[\u064B-\u065F\u0670]*\s+[اٱ]?ل[\u064B-\u065F\u0670]*ر[\u064B-\u065F\u0670]*ح[\u064B-\u065F\u0670]*ي[\u064B-\u065F\u0670]*م[\u064B-\u065F\u0670]*\s*/u, "").trim();
    }
    const key = `${s}:${a.numberInSurah}`;
    return {
      surah: s,
      ayah: a.numberInSurah,
      globalNumber: a.number || null,
      key,
      juz: a.juz || getSurahInfo(s).juz,
      page: a.page || 1,
      text: txt,
      tafsir: tafsirMap.get(a.numberInSurah) || "",
      en: enMap.get(a.numberInSurah) || "",
      gharib: GHARIB_BUILTIN[key] || null
    };
  });

  const bundle = { surah: getSurahInfo(s), ayahs };
  if (ayahs.length) surahBundleCache.set(cacheKey, bundle);
  return bundle;
}

// استخراج معاني الكلمات الغريبة أو التفسير المختصر لمجموعة الآيات الظاهرة على الشاشة حالياً
export function buildMeaningBarItems(visibleAyahs, mode = "gharib", tafsirEdition = "ar.muyassar", activeAyahNum = null) {
  const activeObj = (activeAyahNum && visibleAyahs.find((a) => a.ayah === activeAyahNum)) || visibleAyahs[0];
  const items = [];

  if (mode === "gharib" || mode === "both") {
    for (const a of visibleAyahs) {
      if (Array.isArray(a.gharib) && a.gharib.length) {
        a.gharib.forEach(([word, meaning]) => items.push({ key: word, val: meaning }));
      }
    }
  }
  if (items.length && mode === "gharib") return items;

  const labelMap = {
    "ar.muyassar": "الميسر",
    "ar.jalalayn": "الجلالين",
    "ar.waseet": "الوسيط",
    "ar.baghawi": "البغوي",
    "ar.qurtubi": "القرطبي"
  };
  const edName = labelMap[tafsirEdition] || "التفسير";
  if (activeObj && activeObj.tafsir) {
    items.push({ key: `آية ${toArabicDigits(activeObj.ayah)} (${edName})`, val: activeObj.tafsir });
  }
  return items;
}

// ================= 7. مواقيت الصلاة + التاريخ الهجري والميلادي + العد التنازلي =================
const PRAYER_AR = [
  ["Fajr", "الفجر"],
  ["Sunrise", "الشروق"],
  ["Dhuhr", "الظهر"],
  ["Asr", "العصر"],
  ["Maghrib", "المغرب"],
  ["Isha", "العشاء"]
];

export async function fetchPrayerAndDateInfo(city = "Cairo", country = "Egypt") {
  const cacheKey = `tilawat_tv_prayer_${city}_${new Date().toDateString()}`;
  try {
    const cached = JSON.parse(localStorage.getItem(cacheKey) || "null");
    if (cached && cached.timings) return cached;
  } catch {}

  try {
    const url = `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(city)}&country=${encodeURIComponent(country)}&method=5`;
    const r = await fetch(url);
    if (r.ok) {
      const j = await r.json();
      const d = j?.data;
      if (d?.timings) {
        const cleanTime = (s) => String(s || "").split(" ")[0];
        const timings = {};
        PRAYER_AR.forEach(([k]) => { timings[k] = cleanTime(d.timings[k]); });
        const hijri = d.date?.hijri
          ? `${d.date.hijri.day} من ${d.date.hijri.month?.ar || ""} ${d.date.hijri.year} هجرياً`
          : "";
        const info = { timings, hijri };
        try { localStorage.setItem(cacheKey, JSON.stringify(info)); } catch {}
        return info;
      }
    }
  } catch {}

  return {
    timings: { Fajr: "05:03", Sunrise: "06:35", Dhuhr: "11:45", Asr: "14:36", Maghrib: "16:55", Isha: "18:17" },
    hijri: ""
  };
}

export function formatPrayerTickerSegment(prayerInfo, cityLabel = "القاهرة") {
  const now = new Date();
  const greg = now.toLocaleDateString("ar-EG", { weekday: "long", day: "2-digit", month: "long", year: "numeric" });
  const hijriStr = prayerInfo?.hijri || new Intl.DateTimeFormat("ar-SA-u-ca-islamic", { day: "numeric", month: "long", year: "numeric" }).format(now);
  const t = prayerInfo?.timings || {};

  const timesList = PRAYER_AR
    .filter(([k]) => t[k])
    .map(([k, ar]) => `${ar} ${t[k]}`)
    .join("  •  ");

  const nowMin = now.getHours() * 60 + now.getMinutes();
  let nextPrayerTxt = "";
  for (const [k, ar] of PRAYER_AR) {
    if (k === "Sunrise" || !t[k]) continue;
    const [hh, mm] = t[k].split(":").map(Number);
    if (!isFinite(hh)) continue;
    const pMin = hh * 60 + mm;
    if (pMin > nowMin) {
      const diff = pMin - nowMin;
      const h = Math.floor(diff / 60);
      const m = diff % 60;
      nextPrayerTxt = h > 0
        ? `⏳ المتبقي على صلاة ${ar}: ${h} ساعة و ${m} دقيقة`
        : `⏳ المتبقي على صلاة ${ar}: ${m} دقيقة`;
      break;
    }
  }

  return [
    `مواقيت الصلاة (${cityLabel}) ليوم ${greg} ميلادياً الموافق ${hijriStr}: ${timesList}`,
    nextPrayerTxt
  ].filter(Boolean);
}

// ================= 8. رابط QR نظيف + رفع صورة الخلفية على Cloudinary =================
export function buildQrImageUrl(url = DEFAULT_SITE_URL, size = 180) {
  const target = (url || DEFAULT_SITE_URL).trim();
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&margin=4&color=08241b&bgcolor=ffffff&data=${encodeURIComponent(target)}`;
}

export function uploadChannelImageToCloudinary(file, onProgress = () => {}) {
  return new Promise((resolve, reject) => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      let res = null;
      try { res = JSON.parse(xhr.responseText); } catch {}
      if (xhr.status >= 200 && xhr.status < 300 && res?.secure_url) resolve(res.secure_url);
      else reject(new Error(res?.error?.message || `HTTP ${xhr.status}`));
    };
    xhr.onerror = () => reject(new Error("تعذر الاتصال بـ Cloudinary"));
    xhr.send(fd);
  });
}

// تقسيم آيات السورة إلى «شرائح شاشة تلفزيونية» متناسقة (1 إلى 3 آيات في الشاشة حسب الطول)
export function groupAyahsIntoSlides(ayahs, maxCharsPerSlide = 175) {
  const slides = [];
  let cur = [];
  let curLen = 0;

  for (const a of ayahs) {
    const len = a.text.length;
    if (cur.length > 0 && (curLen + len > maxCharsPerSlide || cur.length >= 3)) {
      slides.push(cur);
      cur = [a];
      curLen = len;
    } else {
      cur.push(a);
      curLen += len;
    }
  }
  if (cur.length) slides.push(cur);
  return slides;
}
// ================= 9. خلفيات الفيديو الحية (الـ 10 فيديوهات الجاهزة) + المؤذنون + الجدول اليومي =================
export const CHANNEL_BG_VIDEOS = {
  none: { label: "بدون فيديو (استخدام الثيم أو الصورة)", url: "" },
  v1:   { label: "🎬 1. شلال ومياه جارية", url: "https://res.cloudinary.com/ng39glhi/video/upload/w_720,q_auto:eco,ac_none,f_mp4/v1796373831/j1yxlwgs70cclte8mqmz.mp4" },
  v2:   { label: "🎬 2. بحر وغروب هادئ",   url: "https://res.cloudinary.com/ng39glhi/video/upload/w_720,q_auto:eco,ac_none,f_mp4/v1796373835/xykpkyjv2tkduxp5viby.mp4" },
  v3:   { label: "🎬 3. مطر حقيقي وسكينة", url: "https://res.cloudinary.com/ng39glhi/video/upload/w_720,q_auto:eco,ac_none,f_mp4/v1796373842/uuy6mmuwdhuyhe6ttcex.mp4" },
  v4:   { label: "🎬 4. سحاب وسماء صافية", url: "https://res.cloudinary.com/ng39glhi/video/upload/w_720,q_auto:eco,ac_none,f_mp4/v1796373848/yfjt2ns2vavnkgcbgexq.mp4" },
  v5:   { label: "🎬 5. غابة وأشجار",      url: "https://res.cloudinary.com/ng39glhi/video/upload/w_720,q_auto:eco,ac_none,f_mp4/v1796373852/ohcknmg9ety7fugvemv1.mp4" },
  v6:   { label: "🎬 6. ليل ونجوم",        url: "https://res.cloudinary.com/ng39glhi/video/upload/w_720,q_auto:eco,ac_none,f_mp4/v1796373861/y0nhmdlp9wdiumtebzmc.mp4" },
  v7:   { label: "🎬 7. جبال وضباب",       url: "https://res.cloudinary.com/ng39glhi/video/upload/w_720,q_auto:eco,ac_none,f_mp4/v1796373870/allr5u8dkxvfmcbaja25.mp4" },
  v8:   { label: "🎬 8. صحراء وغسق",       url: "https://res.cloudinary.com/ng39glhi/video/upload/w_720,q_auto:eco,ac_none,f_mp4/v1796373875/a5kwkcpxcukcb6olvcnc.mp4" },
  v9:   { label: "🎬 9. خريف وأوراق",      url: "https://res.cloudinary.com/ng39glhi/video/upload/w_720,q_auto:eco,ac_none,f_mp4/v1796373881/m9ydy4qrschjv5p66nfo.mp4" },
  v10:  { label: "🎬 10. أجواء هادئة",     url: "https://res.cloudinary.com/ng39glhi/video/upload/w_720,q_auto:eco,ac_none,f_mp4/v1796373887/s2pqng8kz2gwsgvc3ax4.mp4" },
  custom: { label: "☁️ فيديو مخصص يرفعه المشرف", url: "" }
};

export const ADHAN_MUEZZINS = {
  makkah:  "أذان المسجد الحرام (مكة المكرمة)",
  madinah: "أذان المسجد النبوي (المدينة المنورة)",
  afasy:   "أذان الشيخ مشاري العفاسي",
  egypt:   "الأذان المصري الخاشع",
  aqsa:    "أذان المسجد الأقصى المبارك"
};

export const SEASONAL_BADGE_OPTIONS = {
  auto_friday: "تلقائي (جمعة مباركة كل يوم جمعة)",
  none:        "مخفي",
  "رمضان كريم 🌙 • تقبّل الله طاعتكم": "رمضان كريم 🌙",
  "عشر ذي الحجة ✨ • أكثروا من التكبير": "عشر ذي الحجة ✨",
  "عيد مبارك 🤍 • كل عام وأنتم بخير": "عيد مبارك 🤍",
  "ليلة القدر خير من ألف شهر ✨": "العشر الأواخر ✨",
  custom:      "نص مخصص يكتبه المشرف"
};

export function getScheduledReciterForNow(cfg) {
  const sched = cfg?.dailySchedule || DEFAULT_CHANNEL_CONFIG.dailySchedule;
  const h = new Date().getHours();
  let slot = "isha";
  if (h >= 3 && h < 12) slot = "fajr";
  else if (h >= 12 && h < 15) slot = "dhuhr";
  else if (h >= 15 && h < 18) slot = "asr";
  else if (h >= 18 && h < 21) slot = "maghrib";
  const picked = sched[slot];
  return CHANNEL_RECITERS[picked] ? picked : (cfg?.reciterKey || "husary");
}

export function uploadChannelMediaToCloudinary(file, onProgress = () => {}) {
  return new Promise((resolve, reject) => {
    const isVideo = file.type.startsWith("video/");
    const fd = new FormData();
    fd.append("file", file);
    fd.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/auto/upload`);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      let res = null;
      try { res = JSON.parse(xhr.responseText); } catch {}
      if (xhr.status >= 200 && xhr.status < 300 && res?.secure_url) {
        let url = res.secure_url;
        if (isVideo) {
          url = url
            .replace("/video/upload/", "/video/upload/w_720,q_auto:eco,ac_none,f_mp4/")
            .replace(/\.(mov|webm|mkv|avi)$/i, ".mp4");
        }
        resolve(url);
      } else {
        reject(new Error(res?.error?.message || `HTTP ${xhr.status}`));
      }
    };
    xhr.onerror = () => reject(new Error("تعذر الاتصال بـ Cloudinary"));
    xhr.send(fd);
  });
}
// دمج القراء الأساسيين مع القراء الذين أضافهم المشرف من لوحة التحكم
export function getAllAvailableReciters(cfg = {}) {
  const all = { ...CHANNEL_RECITERS };
  const customList = Array.isArray(cfg?.customReciters) ? cfg.customReciters : [];

  customList.forEach((r) => {
    if (!r.id || !r.name) return;
    all[r.id] = {
      name: r.name,
      mode: r.mode || "surah",
      isCustom: true,
      fullUrl: async (surahNum) => {
        const n3 = pad3(surahNum);
        const template = r.urlPattern || r.audioUrl || "";
        return template.replace("{surah3}", n3).replace("{surah}", String(surahNum));
      }
    };
  });
  return all;
}
