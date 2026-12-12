// firebase.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-analytics.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  setDoc,
  getDoc,
query,
  orderBy,
  limit,
  serverTimestamp,
  updateDoc,
  increment,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBa4zlsj5kSAB9BShoTQ70vjUo___jX5fM",
  authDomain: "tilawat-quran-2e16b.firebaseapp.com",
  projectId: "tilawat-quran-2e16b",
  storageBucket: "tilawat-quran-2e16b.firebasestorage.app",
  messagingSenderId: "427427767992",
  appId: "1:427427767992:web:68876345eddd2eb0e3764d",
  measurementId: "G-3R03WZ9WXH"
};

// أضف بريدك الإلكتروني هنا لتفعيل صلاحية الأدمن وظهور لوحة التحكم
export const ADMIN_EMAILS = [
  "tlawtkhashhhhh123@gmail.com"
];

const app = initializeApp(firebaseConfig);
getAnalytics(app);

export const auth = getAuth(app);
export const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

export const isAdminUser = (user) => {
  return Boolean(user && user.email && ADMIN_EMAILS.includes(user.email.trim().toLowerCase()));
};

// --- Authentication ---
export const loginWithGoogle = () => signInWithPopup(auth, googleProvider);
export const loginWithEmail = (email, password) => signInWithEmailAndPassword(auth, email, password);
export async function registerWithEmailAndName(email, password, displayName) {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  if (displayName && userCredential.user) {
    await updateProfile(userCredential.user, { displayName });
    await saveUserProfileData(userCredential.user.uid, { displayName, email });
  }
  return userCredential;
}
export const logoutUser = () => signOut(auth);
export const subscribeAuth = (callback) => onAuthStateChanged(auth, callback);

// --- Khashia Recitations (التلاوات الخاشعة) ---
export async function fetchKhashiaList() {
  const q = query(collection(db, "khashia"), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function addKhashiaItem(data) {
  return addDoc(collection(db, "khashia"), {
    ...data,
    createdAt: serverTimestamp()
  });
}

export async function deleteKhashiaItem(id) {
  return deleteDoc(doc(db, "khashia", id));
}

// --- Reels Videos (الريلز) ---
export async function fetchReelsList() {
  const q = query(collection(db, "reels"), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function addReelItem(data) {
  return addDoc(collection(db, "reels"), {
    ...data,
    createdAt: serverTimestamp()
  });
}

export async function deleteReelItem(id) {
  return deleteDoc(doc(db, "reels", id));
}

// --- User Favorites (المفضلة) ---
export async function getUserFavorites(uid) {
  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);
  return snap.exists() ? (snap.data().favorites || []) : [];
}

export async function saveUserFavorites(uid, favorites) {
  const ref = doc(db, "users", uid);
  return setDoc(ref, { favorites }, { merge: true });
}
// --- Extended User Profile Data (قراء مفضلين، متابعة، علامات مرجعية) ---
export async function getUserProfileData(uid) {
  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);
  return snap.exists() ? snap.data() : {};
}

export async function saveUserProfileData(uid, partialData) {
  const ref = doc(db, "users", uid);
  return setDoc(ref, partialData, { merge: true });
}
export async function updateUserDisplayName(newName) {
  if (!auth.currentUser) return;
  await updateProfile(auth.currentUser, { displayName: newName });
  await saveUserProfileData(auth.currentUser.uid, { displayName: newName });
}
// --- Reels Interactive Hearts & Live Comments ---
export async function incrementReelHearts(reelId, delta = 1) {
  const ref = doc(db, "reels", reelId);
  return setDoc(ref, { hearts: increment(delta) }, { merge: true });
}

export function subscribeReelsRealtime(callback) {
  const q = query(collection(db, "reels"), orderBy("createdAt", "desc"));
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  });
}

export function subscribeReelComments(reelId, callback) {
  const q = query(
    collection(db, "reels", reelId, "comments"),
    orderBy("createdAt", "desc"),
    limit(60)
  );
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  });
}

export async function addReelComment(reelId, { authorName, text }) {
  await addDoc(collection(db, "reels", reelId, "comments"), {
    authorName: authorName || "زائر",
    text,
    createdAt: serverTimestamp()
  });
  await setDoc(doc(db, "reels", reelId), { commentsCount: increment(1) }, { merge: true });
}
// --- Custom Reciters (القراء المضافون من لوحة المشرف) ---
export async function fetchCustomReciters() {
  const q = query(collection(db, "reciters"), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: "custom_" + d.id, docId: d.id, ...d.data() }));
}

export async function addCustomReciter(data) {
  return addDoc(collection(db, "reciters"), {
    ...data,
    createdAt: serverTimestamp()
  });
}

export async function deleteCustomReciter(docId) {
  return deleteDoc(doc(db, "reciters", docId));
}
// --- دوال لوحة التحكم الشاملة ---
export async function updateKhashiaItem(id, data) {
  await updateDoc(doc(db, "khashia", id), data);
}

export async function updateReelItem(id, data) {
  await updateDoc(doc(db, "reels", id), data);
}

export async function fetchReelCommentsOnce(reelId) {
  const q = query(
    collection(db, "reels", reelId, "comments"),
    orderBy("createdAt", "desc"),
    limit(60)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, reelId, ...d.data() }));
}

export async function deleteReelComment(reelId, commentId) {
  await deleteDoc(doc(db, "reels", reelId, "comments", commentId));
  await updateDoc(doc(db, "reels", reelId), { commentsCount: increment(-1) }).catch(() => {});
}

export async function saveSiteBanner(data) {
  await setDoc(doc(db, "settings", "banner"), { ...data, updatedAt: serverTimestamp() }, { merge: true });
}

export function subscribeSiteBanner(callback) {
  return onSnapshot(doc(db, "settings", "banner"), (snap) => {
    callback(snap.exists() ? snap.data() : null);
  }, () => callback(null));
}
// --- الختمة الجماعية (تحديث لحظي عبر Firestore) ---
export async function createGroupKhatmah({ title, niyyah = "", creatorName = "مشارك" }) {
  const ref = await addDoc(collection(db, "group_khatmahs"), {
    title,
    niyyah,
    creatorName,
    parts: {},
    createdAt: serverTimestamp()
  });
  return ref.id;
}

export function subscribeGroupKhatmah(khatmahId, callback) {
  return onSnapshot(
    doc(db, "group_khatmahs", khatmahId),
    (snap) => callback(snap.exists() ? { id: snap.id, ...snap.data() } : null),
    () => callback(null)
  );
}

export async function updateGroupKhatmahPart(khatmahId, juzNum, partData) {
  return updateDoc(doc(db, "group_khatmahs", khatmahId), {
    [`parts.${juzNum}`]: partData
  });
}
// --- إعدادات وأصوات الأذان السحابية للمشرف (تتزامن تلقائياً لجميع المستخدمين) ---
export async function fetchCloudAdhanConfig() {
  try {
    const snap = await getDoc(doc(db, "settings", "adhan_muezzins"));
    return snap.exists() ? snap.data() : null;
  } catch {
    return null;
  }
}

export async function saveCloudAdhanConfig(data) {
  await setDoc(doc(db, "settings", "adhan_muezzins"), { ...data, updatedAt: serverTimestamp() }, { merge: true });
}

export function subscribeCloudAdhanConfig(callback) {
  return onSnapshot(
    doc(db, "settings", "adhan_muezzins"),
    (snap) => callback(snap.exists() ? snap.data() : null),
    () => {}
  );
}

// --- نبض الأمة اليومي (عداد ذِكر عالمي مشترك عبر Firestore) ---
export function subscribeUmmahPulse(dateKey, callback) {
  return onSnapshot(
    doc(db, "settings", "ummah_pulse_" + dateKey),
    (snap) => callback(snap.exists() ? snap.data() : { count: 0 }),
    () => callback({ count: 0 })
  );
}

export async function incrementUmmahPulse(dateKey, delta = 1, meta = {}) {
  await setDoc(
    doc(db, "settings", "ummah_pulse_" + dateKey),
    { ...meta, count: increment(delta), updatedAt: serverTimestamp() },
    { merge: true }
  );
}

// --- حملات الصدقة الجارية بالذكر والصلاة على النبي والقرآن (v88) ---
export async function createSadaqahCampaign(payload) {
  const ref = await addDoc(collection(db, "group_khatmahs"), {
    ...payload,
    count: 0,
    createdAt: serverTimestamp()
  });
  return ref.id;
}

export function subscribeSadaqahCampaign(id, callback) {
  return onSnapshot(
    doc(db, "group_khatmahs", id),
    (snap) => callback(snap.exists() ? { id: snap.id, ...snap.data() } : null),
    () => callback(null)
  );
}

export async function incrementSadaqahCampaign(id, delta = 1) {
  await setDoc(
    doc(db, "group_khatmahs", id),
    { count: increment(delta), updatedAt: serverTimestamp() },
    { merge: true }
  );
}

// --- دوال لوحة التحكم الشاملة للمشرف (v90: الصدقة الجارية • الخشوع اليومي • نبض الأمة • الفتاوى) ---
export async function fetchAllGroupKhatmahs() {
  try {
    const q = query(collection(db, "group_khatmahs"), orderBy("createdAt", "desc"), limit(80));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch {
    const snap = await getDocs(collection(db, "group_khatmahs"));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }
}

export async function deleteGroupKhatmahItem(id) {
  return deleteDoc(doc(db, "group_khatmahs", id));
}

export function subscribeDailyKhashiaConfig(callback) {
  return onSnapshot(
    doc(db, "settings", "daily_khashia_config"),
    (snap) => callback(snap.exists() ? snap.data() : { mode: "auto", pick1: "", pick2: "", hidden: false }),
    () => callback({ mode: "auto", pick1: "", pick2: "", hidden: false })
  );
}

export async function saveDailyKhashiaConfig(data) {
  await setDoc(doc(db, "settings", "daily_khashia_config"), { ...data, updatedAt: serverTimestamp() }, { merge: true });
}

export function subscribeUmmahPulseConfig(callback) {
  return onSnapshot(
    doc(db, "settings", "ummah_pulse_config"),
    (snap) => callback(snap.exists() ? snap.data() : { useCustom: false, hidden: false }),
    () => callback({ useCustom: false, hidden: false })
  );
}

export async function saveUmmahPulseConfig(data) {
  await setDoc(doc(db, "settings", "ummah_pulse_config"), { ...data, updatedAt: serverTimestamp() }, { merge: true });
}

export async function setUmmahPulseCount(dateKey, countVal, meta = {}) {
  await setDoc(doc(db, "settings", "ummah_pulse_" + dateKey), { ...meta, count: Number(countVal) || 0, updatedAt: serverTimestamp() }, { merge: true });
}

export function subscribeFatwaAdminOverrides(callback) {
  return onSnapshot(
    doc(db, "settings", "fatwa_admin_overrides"),
    (snap) => callback(snap.exists() ? snap.data() : { customFatwas: [], hiddenQuestions: [] }),
    () => callback({ customFatwas: [], hiddenQuestions: [] })
  );
}

export async function saveFatwaAdminOverrides(data) {
  await setDoc(doc(db, "settings", "fatwa_admin_overrides"), { ...data, updatedAt: serverTimestamp() }, { merge: true });
}

// --- صور القراء المرفوعة من المشرف (مزامنة لحظية عبر Firestore v97) ---
export function subscribeReciterAvatars(callback) {
  return onSnapshot(
    doc(db, "settings", "reciter_avatars"),
    (snap) => callback(snap.exists() ? (snap.data()?.avatars || {}) : {}),
    () => callback({})
  );
}

export async function saveReciterAvatarOverride(reciterId, avatarUrl) {
  await setDoc(
    doc(db, "settings", "reciter_avatars"),
    { avatars: { [reciterId]: avatarUrl }, updatedAt: serverTimestamp() },
    { merge: true }
  );
}

// --- قسم أحبّاؤنا الراحلون (صدقة جارية • عدادات استغفار وترحم لحظية v100) ---
export function subscribeMemorials(callback) {
  const q = query(collection(db, "memorials"), orderBy("createdAt", "desc"));
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  }, () => callback([]));
}

export async function createMemorialItem(data) {
  await addDoc(collection(db, "memorials"), {
    ...data,
    status: data.status === "pending" ? "pending" : "approved",
    istighfarCount: 0,
    rahmaCount: 0,
    fatihaCount: 0,
    createdAt: serverTimestamp()
  });
}

export async function updateMemorialItem(id, data) {
  await updateDoc(doc(db, "memorials", id), { ...data, updatedAt: serverTimestamp() });
}

export async function deleteMemorialItem(id) {
  await deleteDoc(doc(db, "memorials", id));
}

export async function incrementMemorialStat(id, fieldName) {
  if (!["istighfarCount", "rahmaCount", "fatihaCount"].includes(fieldName)) return;
  await updateDoc(doc(db, "memorials", id), { [fieldName]: increment(1) });
}

// --- رسائل ومقترحات ومشاكل المستخدمين للمشرف (نص + صوت v104) ---
export async function submitUserFeedback(data) {
  await addDoc(collection(db, "user_feedback"), {
    ...data,
    status: "new",
    createdAt: serverTimestamp()
  });
}

export function subscribeUserFeedback(callback) {
  const q = query(collection(db, "user_feedback"), orderBy("createdAt", "desc"), limit(100));
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  }, () => callback([]));
}

export async function updateFeedbackStatus(id, status) {
  await updateDoc(doc(db, "user_feedback", id), { status, updatedAt: serverTimestamp() });
}

export async function deleteFeedbackItem(id) {
  await deleteDoc(doc(db, "user_feedback", id));
}

// --- تلاوات وألبومات القراء المخصصة من المشرف (مزامنة لحظية v108) ---
export function subscribeReciterAudioOverrides(callback) {
  return onSnapshot(
    doc(db, "settings", "reciter_audio_overrides"),
    (snap) => callback(snap.exists() ? (snap.data()?.items || {}) : {}),
    () => callback({})
  );
}

export async function saveReciterAudioOverride(reciterId, payload) {
  await setDoc(
    doc(db, "settings", "reciter_audio_overrides"),
    { items: { [reciterId]: payload }, updatedAt: serverTimestamp() },
    { merge: true }
  );
}

// --- مجلدات وبودكاستات يوتيوب المخصصة من المشرف (مزامنة لحظية v115) ---
export function subscribePodcastsCatalog(callback) {
  return onSnapshot(
    doc(db, "settings", "podcasts_catalog"),
    (snap) => callback(snap.exists() ? snap.data() : { folders: null, items: [] }),
    () => callback({ folders: null, items: [] })
  );
}

export async function savePodcastsCatalog(payload) {
  await setDoc(
    doc(db, "settings", "podcasts_catalog"),
    { folders: payload.folders || [], items: payload.items || [], hiddenKeys: payload.hiddenKeys || [], hiddenMeta: payload.hiddenMeta || {}, removedDefaultIds: payload.removedDefaultIds || [], updatedAt: serverTimestamp() },
    { merge: true }
  );
}

// --- القارئ المبرز للجميع من المشرف (مزامنة لحظية v116) ---
export function subscribeFeaturedReciter(callback) {
  return onSnapshot(
    doc(db, "settings", "featured_reciter"),
    (snap) => callback(snap.exists() ? snap.data() : { reciterId: "", note: "" }),
    () => callback({ reciterId: "", note: "" })
  );
}

export async function saveFeaturedReciter(reciterId, note = "") {
  await setDoc(
    doc(db, "settings", "featured_reciter"),
    { reciterId: String(reciterId || "").trim(), note: String(note || "").trim(), updatedAt: serverTimestamp() },
    { merge: true }
  );
}

// --- نغمات المنبّه وأصوات الإشعارات المرفوعة والمحذوفة من المشرف (مزامنة لحظية v132) ---
export function subscribeAlarmSounds(callback) {
  return onSnapshot(
    doc(db, "settings", "alarm_sounds"),
    (snap) => {
      if (!snap.exists()) return callback({ items: [], disabledBuiltinIds: [] });
      const d = snap.data() || {};
      callback({
        items: Array.isArray(d.items) ? d.items : [],
        disabledBuiltinIds: Array.isArray(d.disabledBuiltinIds) ? d.disabledBuiltinIds : []
      });
    },
    () => callback({ items: [], disabledBuiltinIds: [] })
  );
}

export async function saveAlarmSounds(payload) {
  const isArr = Array.isArray(payload);
  const items = isArr ? payload : (Array.isArray(payload?.items) ? payload.items : []);
  const disabledBuiltinIds = isArr ? [] : (Array.isArray(payload?.disabledBuiltinIds) ? payload.disabledBuiltinIds : []);
  await setDoc(
    doc(db, "settings", "alarm_sounds"),
    { items, disabledBuiltinIds, updatedAt: serverTimestamp() },
    { merge: true }
  );
}

// --- كوكيز يوتيوب للمشرف (لفتح التحميل المباشر من يوتيوب على خادم Vercel v147) ---
export async function saveYouTubeAdminCookies(cookieHeader) {
  await setDoc(
    doc(db, "settings", "yt_downloader_cookies"),
    { cookieHeader: String(cookieHeader || "").trim(), updatedAt: serverTimestamp() },
    { merge: true }
  );
}

export async function fetchYouTubeAdminCookiesStatus() {
  try {
    const snap = await getDoc(doc(db, "settings", "yt_downloader_cookies"));
    if (!snap.exists()) return { has: false, length: 0 };
    const val = String(snap.data()?.cookieHeader || "").trim();
    return { has: val.length > 20, length: val.length };
  } catch {
    return { has: false, length: 0 };
  }
}
