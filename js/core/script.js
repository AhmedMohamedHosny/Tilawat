// script.js
import {
  auth,
  isAdminUser,
  loginWithGoogle,
  loginWithEmail,
registerWithEmailAndName,
  logoutUser,
  subscribeAuth,
  fetchKhashiaList,
fetchReelsList,
  deleteReelItem,
  fetchCustomReciters,
  subscribeReelsRealtime,
  incrementReelHearts,
  subscribeReelComments,
  addReelComment,
getUserFavorites,
  saveUserFavorites,
getUserProfileData,
  saveUserProfileData,
  createGroupKhatmah,
  subscribeGroupKhatmah,
  updateGroupKhatmahPart,
  subscribeSiteBanner,
  updateUserDisplayName,
  subscribeUmmahPulse,
  incrementUmmahPulse,
  createSadaqahCampaign,
  subscribeSadaqahCampaign,
  incrementSadaqahCampaign,
  fetchAllGroupKhatmahs,
  deleteGroupKhatmahItem,
  subscribeDailyKhashiaConfig,
  saveDailyKhashiaConfig,
  subscribeUmmahPulseConfig,
  saveUmmahPulseConfig,
  setUmmahPulseCount,
  subscribeFatwaAdminOverrides,
  saveFatwaAdminOverrides,
  subscribeReciterAvatars,
  saveReciterAvatarOverride,
  subscribeMemorials,
  createMemorialItem,
  updateMemorialItem,
  deleteMemorialItem,
  incrementMemorialStat,
  submitUserFeedback,
  subscribeUserFeedback,
  updateFeedbackStatus,
  deleteFeedbackItem,
  subscribeReciterAudioOverrides,
  saveReciterAudioOverride,
  subscribePodcastsCatalog,
  savePodcastsCatalog,
  subscribeFeaturedReciter,
  saveFeaturedReciter,
  subscribeAlarmSounds,
  saveAlarmSounds,
  fetchCloudAdhanConfig,
  saveCloudAdhanConfig,
  subscribeCloudAdhanConfig
,
  saveYouTubeAdminCookies,
  fetchYouTubeAdminCookiesStatus
} from "./firebase.js";
import { initDashboard } from "./dashboard.js";

const RECITERS = [
{
    id: "yasser",
    name: "الشيخ ياسر الدوسري",
    short: "ياسر الدوسري",
    style: "المصحف المرتل",
    school: "حجازية",
    country: "المملكة العربية السعودية",
    avatar: "https://tse3.mm.bing.net/th/id/OIP.hsjmlz7iiMdSEgTmKeyVRwHaHa?r=0&pid=Api&h=220&P=0",
    initials: "يد",
    bio: "إمام وخطيب المسجد الحرام بمكة المكرمة منذ عام 1441هـ. يتميز بالصوت الرخيم الخاشع والأداء المؤثر في صلوات التراويح والتهجد.",
    server: "https://server11.mp3quran.net/yasser/"
  },
  {
    id: "minsh",
    name: "الشيخ محمد صديق المنشاوي",
    short: "المنشاوي",
    style: "المصحف المرتل",
    school: "مصرية",
    country: "مصر",
    avatar: "https://tse4.mm.bing.net/th/id/OIP.Iu6LMMs4batNfDLmigF0JQHaFj?r=0&pid=Api&h=220&P=0",
    initials: "مم",
    bio: "من أعلام التلاوة في العالم الإسلامي، لُقّب بالصوت الباكي لما اتسم به أداؤه من خشوع فريد وروحانية عميقة.",
    server: "https://server10.mp3quran.net/minsh/"
  },
  {
    id: "husr",
    name: "الشيخ محمود خليل الحصري",
    short: "الحصري",
    style: "المصحف المرتل",
    school: "مصرية",
    country: "مصر",
    avatar: "https://tse4.mm.bing.net/th/id/OIP.oud0gZ0LluLq32YlAN8vMwHaE7?r=0&pid=Api&h=220&P=0",
    initials: "مح",
    bio: "شيخ عموم المقارئ المصرية الأسبق، وأول من سجل المصحف المرتل صوتياً، والمرجع الأول في إتقان أحكام التجويد.",
    server: "https://server13.mp3quran.net/husr/"
  },
  {
    id: "bna",
    name: "الشيخ محمود علي البنا",
    short: "محمود البنا",
    style: "المصحف المرتل",
    school: "مصرية",
    country: "مصر",
    avatar: "https://gate.ahram.org.eg/Media/News/2023/6/29/2023-638236529594353916-435.jpg",
    initials: "مب",
    bio: "أحد عمالقة دولة التلاوة المصرية، اشتهر بعذوبة صوته وهدوئه الرائع وجمال الوقف والابتداء.",
    server: "https://server8.mp3quran.net/bna/"
  },
  {
    id: "basit",
    name: "الشيخ عبد الباسط عبد الصمد",
    short: "عبد الباسط",
    style: "المصحف المرتل",
    school: "مصرية",
    country: "مصر",
    avatar: "https://mediaaws-live.almasryalyoum.com/AMAYLivePictures/portalimages/news/original/2021/05/06/1529648_0.jpeg",
    initials: "عب",
    bio: "صوت مكة والحنجرة الذهبية، حقق انتشاراً عالمياً واسعاً بقوة نفسه وجمال تصويره للمعاني القرآنية.",
    server: "https://server7.mp3quran.net/basit/"
  },
  {
    id: "mustafa",
    name: "الشيخ مصطفى إسماعيل",
    short: "مصطفى إسماعيل",
    style: "المصحف المرتل",
    school: "مصرية",
    country: "مصر",
    avatar: "https://amrkhaled.net/uploads/04-2022/ee72d2f4959d94df2ab67bcf78f6fbc20bed4ef4.jpg",
    initials: "مإ",
    bio: "قارئ الملوك والأزهر الشريف، تميز بتنقله الموسيقي المتقن بين المقامات بما يخدم معاني الآيات بخشوع.",
    server: "https://server8.mp3quran.net/mustafa/"
  },
  {
    id: "minsh_muallim",
    name: "الشيخ المنشاوي (المصحف المعلم)",
    short: "المنشاوي المعلم",
    style: "المصحف المعلم",
    school: "معلم",
    country: "مصر • تعليم وحفظ",
    avatar: "https://tse4.mm.bing.net/th/id/OIP.Iu6LMMs4batNfDLmigF0JQHaFj?r=0&pid=Api&h=220&P=0",
    initials: "مع",
    bio: "المصحف المعلم بصوت الشيخ محمد صديق المنشاوي مع ترديد الأطفال، مثالي للحفظ ومراجعة مخارج الحروف للصغار والكبار.",
    server: "https://server10.mp3quran.net/minsh/Almusshaf-Al-Mo-lim/"
  },
{
    id: "husr_muallim",
    name: "الشيخ الحصري (المصحف المعلم)",
    short: "الحصري المعلم",
    style: "المصحف المعلم",
    school: "معلم",
    country: "مصر • تعليم وتجويد",
    avatar: "https://tse4.mm.bing.net/th/id/OIP.oud0gZ0LluLq32YlAN8vMwHaE7?r=0&pid=Api&h=220&P=0",
    initials: "حم",
    bio: "المصحف المعلم بصوت الشيخ محمود خليل الحصري مع وقفات تعليمية متقنة لضبط أحكام التجويد والترديد خلف الشيخ.",
server: "",
    qdcId: 12
  },
  {
    id: "afs",
    name: "الشيخ مشاري راشد العفاسي",
    short: "العفاسي",
    style: "المصحف المرتل",
    school: "حجازية",
    country: "الكويت",
    avatar: "https://up.yimg.com/ib/th/id/OIP.mVWphpdzpULtkIidYC2wsQHaEK?pid=Api&rs=1&c=1&qlt=95&w=194&h=109",
    initials: "مع",
    bio: "إمام المسجد الكبير بالكويت، يتميز بصوت نديّ وعذب يُعد من الأكثر استماعاً في العالم الإسلامي.",
    server: "https://server8.mp3quran.net/afs/",
    apiMatch: "مشاري العفاسي"
  },
  {
    id: "ayyub",
    name: "الشيخ محمد أيوب",
    short: "محمد أيوب",
    style: "المصحف المرتل",
    school: "حجازية",
    country: "المملكة العربية السعودية",
    avatar: "https://up.yimg.com/ib/th/id/OIP.d5M4s3lT1hLFPpXG5CTi3wHaHa?pid=Api&rs=1&c=1&qlt=95&w=111&h=111",
    initials: "مأ",
    bio: "إمام المسجد النبوي الشريف سابقاً، اشتهر بترتيله الحجازي الهادئ وصوته الخاشع المتقن.",
    server: "https://server8.mp3quran.net/ayyub/",
    apiMatch: "محمد أيوب"
  },
  {
    id: "maher",
    name: "الشيخ ماهر المعيقلي",
    short: "ماهر المعيقلي",
    style: "المصحف المرتل",
    school: "حجازية",
    country: "المملكة العربية السعودية",
    avatar: "https://tse4.mm.bing.net/th/id/OIP.jvX_YFM8GE02C3arfM_1OgHaHa?r=0&pid=Api&h=220&P=0",
    initials: "مم",
    bio: "إمام وخطيب المسجد الحرام بمكة المكرمة، يجمع بين العذوبة وسلاسة التلاوة والخشوع.",
    server: "https://server12.mp3quran.net/maher/",
    apiMatch: "ماهر المعيقلي"
  },
  {
    id: "s_gmd",
    name: "الشيخ سعد الغامدي",
    short: "سعد الغامدي",
    style: "المصحف المرتل",
    school: "حجازية",
    country: "المملكة العربية السعودية",
    avatar: "https://tse3.mm.bing.net/th/id/OIP.eyW64RVz9DrxEF5gln82IAHaI5?r=0&pid=Api&h=220&P=0",
    initials: "سغ",
    bio: "من أشهر قراء العالم الإسلامي، تميز بدقة الأداء ووضوح المخارج والسكينة في التلاوة.",
    server: "https://server7.mp3quran.net/s_gmd/",
    apiMatch: "سعد الغامدي"
  },
  {
    id: "qtm",
    name: "الشيخ ناصر القطامي",
    short: "ناصر القطامي",
    style: "المصحف المرتل",
    school: "حجازية",
    country: "المملكة العربية السعودية",
    avatar: "https://up.yimg.com/ib/th/id/OIP.rO3sFC5t5isXYK9oEpt_FgHaHa?pid=Api&rs=1&c=1&qlt=95&w=108&h=108",
    initials: "نق",
    bio: "من أبرز القراء المعاصرين في المملكة، يُعرف بصوته المؤثر وتدبره العميق للآيات.",
    server: "https://server6.mp3quran.net/qtm/",
    apiMatch: "ناصر القطامي"
  },
  {
    id: "islam",
    name: "القارئ إسلام صبحي",
    short: "إسلام صبحي",
    style: "المصحف المرتل",
    school: "مصرية",
    country: "مصر",
    avatar: "https://tse4.mm.bing.net/th/id/OIP.hCuiPx0UfNpsNEoNA826pQAAAA?r=0&pid=Api&h=220&P=0",
    initials: "إص",
    bio: "قارئ مصري شاب نالت تلاواته الخاشعة انتشاراً واسعاً لهدوئها وروحانيتها العالية.",
    server: "https://server14.mp3quran.net/islam/Rewayat-Hafs-A-n-Assem/",
    apiMatch: "إسلام صبحي"
  },
  {
    id: "frs_a",
    name: "الشيخ فارس عباد",
    short: "فارس عباد",
    style: "المصحف المرتل",
    school: "حجازية",
    country: "اليمن",
    avatar: "https://tse2.mm.bing.net/th/id/OIP.XdZVl_m3CSBuqhDsQn62PwHaH4?r=0&pid=Api&h=220&P=0",
    initials: "فع",
    bio: "قارئ يمني متميز بنبرته الشجية وأدائه الخاشع الذي يلامس القلوب.",
    server: "https://server8.mp3quran.net/frs_a/",
    apiMatch: "فارس عباد"
  },
  {
    id: "abkr",
    name: "الشيخ إدريس أبكر",
    short: "إدريس أبكر",
    style: "المصحف المرتل",
    school: "حجازية",
    country: "المملكة العربية السعودية",
    avatar: "https://tse2.mm.bing.net/th/id/OIP.7ID7s2_gm1q-R91RKACdCQHaHa?r=0&pid=Api&h=220&P=0",
    initials: "إأ",
    bio: "إمام جامع الشيخ زايد الكبير سابقاً، اشتهر بالصوت القوي والأداء الخاشع المؤثر.",
    server: "https://server6.mp3quran.net/abkr/",
    apiMatch: "إدريس أبكر"
  },
  {
    id: "sds",
    name: "الشيخ عبد الرحمن السديس",
    short: "السديس",
    style: "المصحف المرتل",
    school: "حجازية",
    country: "المملكة العربية السعودية",
    avatar: "https://tse4.mm.bing.net/th/id/OIP.L-9JvDzIP9wsMbzccOflwwHaIM?r=0&pid=Api&h=220&P=0",
    initials: "عس",
    bio: "إمام وخطيب المسجد الحرام ورئيس الشؤون الدينية، من أشهر الأصوات القرآنية عالمياً.",
    server: "https://server11.mp3quran.net/sds/",
    apiMatch: "عبدالرحمن السديس"
  },
  {
    id: "shur",
    name: "الشيخ سعود الشريم",
    short: "الشريم",
    style: "المصحف المرتل",
    school: "حجازية",
    country: "المملكة العربية السعودية",
    avatar: "https://up.yimg.com/ib/th/id/OIP.PrHosYDsgWugcIZ8wVDZ8QHaHa?pid=Api&rs=1&c=1&qlt=95&w=114&h=114",
    initials: "سش",
    bio: "إمام وخطيب المسجد الحرام سابقاً، تميز بترتيله المتزن وصوته المهيب.",
    server: "https://server7.mp3quran.net/shur/",
    apiMatch: "سعود الشريم"
  },
  {
    id: "jleel",
    name: "الشيخ خالد الجليل",
    short: "خالد الجليل",
    style: "المصحف المرتل",
    school: "حجازية",
    country: "المملكة العربية السعودية",
    avatar: "https://up.yimg.com/ib/th/id/OIP.aAh5zYHvO2u6ChqRo_YqNAAAAA?pid=Api&rs=1&c=1&qlt=95&w=103&h=103",
    initials: "خج",
    bio: "إمام جامع الملك خالد بالرياض، يتميز بنبرة مؤثرة تجمع بين القوة والخشوع.",
    server: "https://server10.mp3quran.net/jleel/",
    apiMatch: "خالد الجليل"
  },
  {
    id: "ajm",
    name: "الشيخ أحمد العجمي",
    short: "أحمد العجمي",
    style: "المصحف المرتل",
    school: "حجازية",
    country: "المملكة العربية السعودية",
    avatar: "https://tse3.mm.bing.net/th/id/OIP.q8WVleqH0e9EyJLLWGnanQHaHa?r=0&pid=Api&h=220&P=0",
    initials: "أع",
    bio: "من أعلام التلاوة في الخليج، عُرف بصوته العذب وتلاواته المؤثرة في المحافل.",
    server: "https://server10.mp3quran.net/ajm/",
    apiMatch: "أحمد بن علي العجمي"
  },
  {
    id: "hazza",
    name: "الشيخ هزاع البلوشي",
    short: "هزاع البلوشي",
    style: "المصحف المرتل",
    school: "حجازية",
    country: "سلطنة عُمان",
    avatar: "https://tse3.mm.bing.net/th/id/OIP.nJFLpDE9XBH0kCx4-NGORgHaHa?r=0&pid=Api&h=220&P=0",
    initials: "هب",
    bio: "قارئ عُماني شاب يتميز بصوت هادئ مريح للنفس وانتشار واسع بين الشباب.",
    server: "https://server11.mp3quran.net/hazza/",
    apiMatch: "هزاع البلوشي"
  },
{
    id: "obada",
    name: "الشيخ محمد عبادة",
    short: "محمد عبادة",
    style: "المصحف المرتل",
    school: "مصرية",
    country: "مصر",
    avatar: "https://tse2.mm.bing.net/th/id/OIP.-xjNBJnR2TWA9GJej91FhwHaHa?r=0&pid=Api&h=220&P=0",
    initials: "مع",
    bio: "قارئ مصري متميز بالتلاوات الخاشعة والأداء المؤثر، المصحف المرتل كاملاً.",
    server: "https://archive.org/download/z02402xxxxxxxxxxx/",
    archiveId: "z02402xxxxxxxxxxx"
  },
  {
    id: "kaseb",
    name: "القارئ أحمد كاسب",
    short: "أحمد كاسب",
    style: "تلاوات خاشعة ومرتلة",
    school: "مصرية",
    country: "مصر",
    avatar: "",
    initials: "أك",
    bio: "قارئ مصري متميز بصوت هادئ خاشع وتلاوات تراويح نادرة مؤثرة.",
    server: "https://archive.org/download/a250927aaaaaa/",
    archiveIds: ["a250927aaaaaa", "20250118_20250118_1721", "112.1437271111111111111111111111111111111111111"]
  },
  {
    id: "mandour",
    name: "القارئ أحمد السعيد مندور",
    short: "أحمد السعيد مندور",
    style: "المصحف المرتل",
    school: "مصرية",
    country: "مصر",
    avatar: "",
    initials: "أم",
    bio: "قارئ مصري متقن عذب الصوت يتميز بالأداء الخاشع وإتقان أحكام التلاوة.",
    server: "https://archive.org/download/ahmed-al-saeed-mandour/",
    archiveIds: ["ahmed-al-saeed-mandour"]
  },
  {"id":"alasfour","name":"الشيخ ناصر العصفور","short":"ناصر العصفور","style":"المصحف المرتل","school":"حجازية","country":"المملكة العربية السعودية","avatar":"","initials":"نع","bio":"إمام جامع الجوهرة البابطين بشمال الرياض؛ صوت نديّ خاشع ومتميز في التلاوة المرتلة برواية حفص عن عاصم (114 سورة كاملة).","server":"https://server6.mp3quran.net/alosfor/","apiMatch":["ناصر العصفور","ناصر بن سعد العصفور","العصفور"]},
  {"id":"haitham","name":"القارئ هيثم الدخين","short":"هيثم الدخين","style":"تلاوة هادئة خاشعة","school":"نادرة","country":"المملكة العربية السعودية","avatar":"","initials":"هد","bio":"صوت شبابي هادئ ونادر يتميز بنبرة حانية تبعث الطمأنينة والخشوع العميق في النفس.","server":"https://server16.mp3quran.net/h_dukhain/Rewayat-Hafs-A-n-Assem/","apiMatch":["هيثم الدخين","الدخين"]},
  {"id":"peshawa","name":"القارئ بيشه وا قادر الكردي","short":"بيشه وا الكردي","style":"تلاوة خاشعة نادرة","school":"نادرة","country":"العراق • كردستان","avatar":"","initials":"بك","bio":"من أرقى الأصوات الشابة الهادئة؛ تلاوة ندية مؤثرة تجمع بين جمال المقام وصفاء المخارج.","server":"https://server16.mp3quran.net/peshawa/Rewayat-Hafs-A-n-Assem/","apiMatch":["بيشه وا","بيشوا"]},
  {"id":"nufais","name":"الشيخ أحمد النفيس","short":"أحمد النفيس","style":"المصحف المرتل","school":"نادرة","country":"الكويت","avatar":"","initials":"أن","bio":"قارئ كويتي متقن يشتهر بصوت عذب وهادئ جداً يناسب التدبر والمذاكرة والسكينة.","server":"https://server16.mp3quran.net/nufais/Rewayat-Hafs-A-n-Assem/","apiMatch":["أحمد النفيس","احمد النفيس"]},
  {"id":"raad","name":"الشيخ رعد محمد الكردي","short":"رعد الكردي","style":"المصحف المرتل","school":"نادرة","country":"العراق • كردستان","avatar":"","initials":"رك","bio":"صوت نديّ شجيّ حاز محبة الملايين بجمال أدائه وخشوعه المميز في التلاوة.","server":"https://server6.mp3quran.net/kurdi/","apiMatch":["رعد محمد الكردي","رعد الكردي"]},
  {"id":"wadee","name":"الشيخ وديع اليمني","short":"وديع اليمني","style":"المصحف المرتل","school":"نادرة","country":"اليمن","avatar":"","initials":"وي","bio":"قارئ يمني عذب الصوت يتميز بالهدوء والدقة والسكينة، رائع للاستماع اليومي.","server":"https://server6.mp3quran.net/wdee3/","apiMatch":["وديع اليمني","وديع حمادي"]},
  {"id":"badr","name":"الشيخ بدر التركي","short":"بدر التركي","style":"المصحف المرتل","school":"نادرة","country":"المملكة العربية السعودية","avatar":"","initials":"بت","bio":"قارئ سعودي متقن ذو صوت قوي متزن يجمع بين الوقار والخشوع والوضوح.","server":"https://server10.mp3quran.net/bader/Rewayat-Hafs-A-n-Assem/","apiMatch":["بدر التركي"]},
  {"id":"kamel","name":"الشيخ عبد الله كامل","short":"عبد الله كامل","style":"تلاوة خاشعة مؤثرة","school":"نادرة","country":"مصر","avatar":"","initials":"عك","bio":"رحمه الله؛ أحد أندى الأصوات الباكية الخاشعة في مصر والعالم الإسلامي.","server":"https://server16.mp3quran.net/kamel/Rewayat-Hafs-A-n-Assem/","apiMatch":["عبدالله كامل","عبد الله كامل"]},
  {"id":"sherif","name":"القارئ شريف مصطفى","short":"شريف مصطفى","style":"تلاوة هادئة","school":"نادرة","country":"مصر","avatar":"","initials":"شم","bio":"قارئ مصري شاب يمتاز بهدوء فريد ونغمة مريحة للقلب في التلاوات الليلية.","server":"https://server16.mp3quran.net/sh_mustafa/Rewayat-Hafs-A-n-Assem/","apiMatch":["شريف مصطفى"]},
  {"id":"daoub","name":"الشيخ طارق عبد الغني دعوب","short":"طارق دعوب","style":"المصحف المرتل","school":"نادرة","country":"ليبيا","avatar":"","initials":"طد","bio":"من أجمل الكنوز القرآنية غير المشهورة؛ صوت ليبي دافئ خاشع فائق الجمال.","server":"https://server10.mp3quran.net/tareq/","apiMatch":["طارق دعوب","طارق عبد الغني"]},
  {"id":"omar_d","name":"القارئ عمر الدريويز","short":"عمر الدريويز","style":"تلاوة ندية خاشعة","school":"نادرة","country":"المملكة العربية السعودية","avatar":"","initials":"عد","bio":"صوت شبابي شجي ونقيّ يمتاز بالهدوء وتصوير المعاني بخشوع مؤثر.","server":"https://server16.mp3quran.net/o_aldriweez/Rewayat-Hafs-A-n-Assem/","apiMatch":["عمر الدريويز","الدريويز"]},
  {"id":"qarafi","name":"الشيخ عبد الله القرافي","short":"عبد الله القرافي","style":"المصحف المرتل","school":"نادرة","country":"المملكة العربية السعودية","avatar":"","initials":"عق","bio":"إمام مسجد قباء بالمدينة المنورة، يمتاز بالصوت الهادئ الخاشع والترتيل الحجازي العذب.","server":"https://server16.mp3quran.net/download/a_alqrafi/Rewayat-Hafs-A-n-Assem/","apiMatch":["عبدالله القرافي","عبد الله القرافي","القرافي"]},
  {"id":"khalaf","name":"الشيخ عبد الله الخلف","short":"عبد الله الخلف","style":"المصحف المرتل","school":"نادرة","country":"المملكة العربية السعودية","avatar":"","initials":"عخ","bio":"صوت هادئ نادر يجمع بين النبرة الدافئة والخشوع الصادق بلا تكلف.","server":"https://server14.mp3quran.net/khalf/","apiMatch":["عبدالله الخلف","عبد الله الخلف"]},
  {"id":"mansour","name":"الشيخ منصور السالمي","short":"منصور السالمي","style":"تلاوات خاشعة","school":"نادرة","country":"المملكة العربية السعودية","avatar":"","initials":"مس","bio":"صوت مؤثر فريد يلامس القلوب بتدبره ونبرته الحانية الخاشعة.","server":"https://server14.mp3quran.net/mansor/","apiMatch":["منصور السالمي"]},
  {"id":"salman","name":"الشيخ سلمان العتيبي","short":"سلمان العتيبي","style":"تلاوة رقيقة خاشعة","school":"نادرة","country":"المملكة العربية السعودية","avatar":"","initials":"سع","bio":"صوت نادر رقيق وعذب جداً، يُعرف بخشوعه الشديد في التلاوات الليلية.","server":"https://server11.mp3quran.net/salman/","apiMatch":["سلمان العتيبي"]},
  {"id":"zahrani","name":"الشيخ عبد العزيز الزهراني","short":"عبد العزيز الزهراني","style":"تلاوة حجازية خاشعة","school":"نادرة","country":"المملكة العربية السعودية","avatar":"","initials":"عز","bio":"من أعذب الأصوات الحجازية المعاصرة، يتميز بجمال النغمة والخشوع.","server":"https://server9.mp3quran.net/zahrani/","apiMatch":["عبدالعزيز الزهراني","عبد العزيز الزهراني"]},
  {"id":"naif","name":"الشيخ نايف الفيصل","short":"نايف الفيصل","style":"تلاوة متدبرة","school":"نادرة","country":"المملكة العربية السعودية","avatar":"","initials":"نف","bio":"صوت نادر هادئ متدبر يشد المستمع لمعاني الآيات بهدوء وسكينة.","server":"https://server6.mp3quran.net/naif/","apiMatch":["نايف الفيصل"]},
  {"id":"zamel","name":"الشيخ ماجد الزامل","short":"ماجد الزامل","style":"المصحف المرتل","school":"نادرة","country":"المملكة العربية السعودية","avatar":"","initials":"مز","bio":"صوت عذب هادئ جداً من أجمل التلاوات التي تريح القلب وتعين على التدبر.","server":"https://server9.mp3quran.net/zaml/","apiMatch":["ماجد الزامل"]},
  {"id":"mousa","name":"الشيخ عبد الله الموسى","short":"عبد الله الموسى","style":"المصحف المرتل","school":"نادرة","country":"المملكة العربية السعودية","avatar":"","initials":"عم","bio":"قارئ متقن بصوت هادئ نقيّ من الأصوات المميزة غير المنتشرة بكثرة.","server":"https://server14.mp3quran.net/mousa/Rewayat-Hafs-A-n-Assem/","apiMatch":["عبدالله الموسى","عبد الله الموسى"]},
  {"id":"ausi","name":"الشيخ عبد الرحمن العوسي","short":"عبد الرحمن العوسي","style":"المصحف المرتل","school":"نادرة","country":"المملكة العربية السعودية","avatar":"","initials":"عع","bio":"صوت عذب شجيّ يجمع بين القوة واللين والخشوع المؤثر.","server":"https://server6.mp3quran.net/aloosi/","apiMatch":["عبدالرحمن العوسي","عبد الرحمن العوسي"]},
  {"id":"noreen","name":"الشيخ نورين محمد صديق","short":"نورين محمد صديق","style":"تلاوة سودانية شجية","school":"نادرة","country":"السودان","avatar":"","initials":"نم","bio":"رحمه الله؛ من أروع الأصوات السودانية الخاشعة بنبرة فريدة تسكن القلوب.","server":"https://server16.mp3quran.net/nourin_siddig/Rewayat-Aldori-A-n-Abi-Amr/","apiMatch":["نورين محمد صديق","نورين"]},
  {"id":"zain","name":"الشيخ الزين محمد أحمد","short":"الزين محمد أحمد","style":"المصحف المرتل","school":"نادرة","country":"السودان","avatar":"","initials":"زم","bio":"قارئ سوداني عريق يمتاز بالصوت الشجيّ الخاشع والأداء المميز المتفرد.","server":"https://server9.mp3quran.net/alzain/","apiMatch":["الزين محمد أحمد","الزين محمد احمد"]},
  {"id":"koshi","name":"الشيخ العيون الكوشي","short":"العيون الكوشي","style":"تلاوة مغربية عذبة","school":"نادرة","country":"المغرب","avatar":"","initials":"عك","bio":"من أعذب وأهدأ أصوات المغرب العربي، تلاوة مريحة جداً للقلب والأعصاب.","server":"https://server11.mp3quran.net/koshi/","apiMatch":["العيون الكوشي"]},
  {"id":"qazabri","name":"الشيخ عمر القزابري","short":"عمر القزابري","style":"تلاوة مغربية فخمة","school":"نادرة","country":"المغرب","avatar":"","initials":"عق","bio":"إمام مسجد الحسن الثاني بالدار البيضاء، يتميز بصوت شجيّ مهيب ومؤثر.","server":"https://server9.mp3quran.net/omar_warsh/","apiMatch":["عمر القزابري"]},
  {"id":"sofi","name":"الشيخ عبد الرشيد صوفي","short":"عبد الرشيد صوفي","style":"المصحف المرتل","school":"نادرة","country":"الصومال • قطر","avatar":"","initials":"عص","bio":"عالم قراءات بارز يتميز بالصوت الرخيم الوقور والإتقان التام لمخارج الحروف.","server":"https://server16.mp3quran.net/soufi/Rewayat-Hafs-A-n-Assem/","apiMatch":["عبدالرشيد صوفي","عبد الرشيد صوفي"]},
  {"id":"yousef_abkr","name":"القارئ يوسف أبكر","short":"يوسف أبكر","style":"تلاوة شجية","school":"نادرة","country":"المملكة العربية السعودية","avatar":"","initials":"يأ","bio":"صوت نادر عذب وهادئ يشبه في جمال نبرته كبار قراء التلاوات الخاشعة.","server":"https://server16.mp3quran.net/y_abkr/Rewayat-Hafs-A-n-Assem/","apiMatch":["يوسف أبكر","يوسف ابكر"]},
  {"id":"muhanna","name":"الشيخ خالد المهنا","short":"خالد المهنا","style":"المصحف المرتل","school":"نادرة","country":"المملكة العربية السعودية","avatar":"","initials":"خم","bio":"إمام المسجد النبوي الشريف، يتميز بصوت هادئ مؤثر يفيض بالسكينة والوقار.","server":"https://server11.mp3quran.net/mohna/","apiMatch":["خالد المهنا"]},
  {"id":"diban","name":"القارئ أحمد ديبان","short":"أحمد ديبان","style":"المصحف المرتل","school":"نادرة","country":"المملكة العربية السعودية","avatar":"","initials":"أد","bio":"قارئ متقن ذو صوت عذب متوازن ونبرة خاشعة جميلة غير منتشرة بكثرة.","server":"https://server16.mp3quran.net/deban/Rewayat-Hafs-A-n-Assem/","apiMatch":["أحمد ديبان","احمد ديبان"]},
  {"id":"barrak","name":"الشيخ محمد البراك","short":"محمد البراك","style":"تلاوات خاشعة","school":"نادرة","country":"الكويت","avatar":"","initials":"مب","bio":"صوت نديّ نقيّ اشتهر بخشوعه وعذوبته النادرة منذ صغره.","server":"https://server13.mp3quran.net/braak/","apiMatch":["محمد البراك"]},
  {"id":"imadi","name":"القارئ أنس العمادي","short":"أنس العمادي","style":"المصحف المرتل","school":"نادرة","country":"البحرين","avatar":"","initials":"أع","bio":"صوت بحريني شجي هادئ من أجمل الأصوات الخليجية الهادئة للتدبر.","server":"https://server16.mp3quran.net/a_alemadi/Rewayat-Hafs-A-n-Assem/","apiMatch":["أنس العمادي","انس العمادي"]},
  {"id":"kalo","name":"القارئ يوسف كالو علي","short":"يوسف كالو","style":"تلاوة عذبة نادرة","school":"نادرة","country":"العراق","avatar":"","initials":"يك","bio":"صوت عراقي نقي وعذب جداً يتميز بالهدوء وجمال الترتيل.","server":"https://server8.mp3quran.net/y_kalo/","apiMatch":["يوسف كالو"]},
  {"id":"luhaidan","name":"الشيخ محمد اللحيدان","short":"محمد اللحيدان","style":"المصحف المرتل","school":"حجازية","country":"المملكة العربية السعودية","avatar":"","initials":"مل","bio":"قارئ سعودي متفرد بنبرته الحزينة الخاشعة التي تهز القلوب وتعين على التدبر.","server":"https://server8.mp3quran.net/lhdan/","apiMatch":["محمد اللحيدان"]},
  {"id":"baleela","name":"الشيخ بندر بليلة","short":"بندر بليلة","style":"المصحف المرتل","school":"حجازية","country":"المملكة العربية السعودية","avatar":"","initials":"بب","bio":"إمام وخطيب المسجد الحرام بمكة المكرمة، يمتاز بصوت رخيم مؤثر وأداء راقٍ.","server":"https://server6.mp3quran.net/balilah/","apiMatch":["بندر بليلة","بندر بليله"]},
  {"id":"taleb","name":"الشيخ أحمد طالب بن حميد","short":"أحمد بن حميد","style":"المصحف المرتل","school":"حجازية","country":"المملكة العربية السعودية","avatar":"","initials":"أط","bio":"إمام وخطيب المسجد النبوي الشريف، يتميز بترتيل فريد عذب هادئ.","server":"https://server16.mp3quran.net/a_binhameed/Rewayat-Hafs-A-n-Assem/","apiMatch":["أحمد طالب","احمد طالب"]},
  {"id":"shatri","name":"الشيخ أبو بكر الشاطري","short":"أبو بكر الشاطري","style":"المصحف المرتل","school":"حجازية","country":"المملكة العربية السعودية","avatar":"","initials":"أش","bio":"من أعذب القراء المعاصرين؛ صوت رخيم دافئ وتجويد متقن يبعث الطمأنينة.","server":"https://server11.mp3quran.net/shatri/","apiMatch":["أبو بكر الشاطري","ابو بكر الشاطري"]},
  {"id":"ali_jaber","name":"الشيخ علي جابر","short":"علي جابر","style":"المصحف المرتل","school":"حجازية","country":"المملكة العربية السعودية","avatar":"","initials":"عج","bio":"رحمه الله؛ إمام المسجد الحرام الأسبق وصاحب التلاوة الحجازية الخالدة.","server":"https://server11.mp3quran.net/a_jbr/","apiMatch":["علي جابر"]},
  {"id":"hudhaify","name":"الشيخ علي الحذيفي","short":"علي الحذيفي","style":"المصحف المرتل","school":"حجازية","country":"المملكة العربية السعودية","avatar":"","initials":"عح","bio":"إمام وخطيب المسجد النبوي الشريف، يجمع بين الرصانة وإتقان القراءات والتجويد.","server":"https://server9.mp3quran.net/hthfi/","apiMatch":["علي الحذيفي"]},
  {"id":"qasim","name":"الشيخ عبد المحسن القاسم","short":"عبد المحسن القاسم","style":"المصحف المرتل","school":"حجازية","country":"المملكة العربية السعودية","avatar":"","initials":"عق","bio":"إمام وخطيب المسجد النبوي الشريف، تلاوة هادئة متقنة تفيض بالخشوع.","server":"https://server8.mp3quran.net/qasm/","apiMatch":["عبدالمحسن القاسم","عبد المحسن القاسم"]},
  {"id":"juhany","name":"الشيخ عبد الله عواد الجهني","short":"عبد الله الجهني","style":"المصحف المرتل","school":"حجازية","country":"المملكة العربية السعودية","avatar":"","initials":"عج","bio":"إمام وخطيب المسجد الحرام بمكة المكرمة، يتميز بالقوة والوضوح والهيبة.","server":"https://server13.mp3quran.net/jhn/","apiMatch":["عبدالله عواد الجهني","الجهني"]},
  {"id":"qahtani","name":"الشيخ خالد القحطاني","short":"خالد القحطاني","style":"المصحف المرتل","school":"حجازية","country":"المملكة العربية السعودية","avatar":"","initials":"خق","bio":"قارئ سعودي متميز بنبرة حنونة مؤثرة جداً في صلوات التراويح.","server":"https://server10.mp3quran.net/qht/","apiMatch":["خالد القحطاني"]},
  {"id":"hani","name":"الشيخ هاني الرفاعي","short":"هاني الرفاعي","style":"المصحف المرتل","school":"حجازية","country":"المملكة العربية السعودية","avatar":"","initials":"هر","bio":"يشتهر بالصوت الباكي المؤثر والخشوع العميق في التلاوة والدعاء.","server":"https://server8.mp3quran.net/hani/","apiMatch":["هاني الرفاعي"]},
  {"id":"tunaiji","name":"الشيخ خليفة الطنيجي","short":"خليفة الطنيجي","style":"المصحف المرتل","school":"حجازية","country":"الإمارات","avatar":"","initials":"خط","bio":"قارئ إماراتي متقن يتميز بصوت عذب ووضوح رائع ومناسب جداً للحفظ.","server":"https://server12.mp3quran.net/tnjy/","apiMatch":["خليفة الطنيجي","خليفه الطنيجي"]},
  {"id":"bukhatir","name":"الشيخ صلاح بو خاطر","short":"صلاح بو خاطر","style":"المصحف المرتل","school":"حجازية","country":"الإمارات","avatar":"","initials":"صب","bio":"صوت إماراتي عذب وهادئ جداً يُعد من أكثر الأصوات المحببة للقلوب.","server":"https://server8.mp3quran.net/bu_khtr/","apiMatch":["صلاح بو خاطر","صلاح بوخاطر"]},
  {"id":"sayegh","name":"الشيخ توفيق الصايغ","short":"توفيق الصايغ","style":"المصحف المرتل","school":"حجازية","country":"المملكة العربية السعودية","avatar":"","initials":"تص","bio":"صوت مؤثر حنون يُعرف بجمال الترتيل والتدبر في التلاوات الليلية.","server":"https://server6.mp3quran.net/twfeeq/","apiMatch":["توفيق الصايغ"]},
  {"id":"basfar","name":"الشيخ عبد الله بصفر","short":"عبد الله بصفر","style":"المصحف المرتل","school":"حجازية","country":"المملكة العربية السعودية","avatar":"","initials":"عب","bio":"قارئ سعودي متقن يجمع بين الهدوء وصفاء الصوت ودقة التجويد.","server":"https://server6.mp3quran.net/bsfr/","apiMatch":["عبدالله بصفر","عبد الله بصفر"]},
  {"id":"kalbani","name":"الشيخ عادل الكلباني","short":"عادل الكلباني","style":"المصحف المرتل","school":"حجازية","country":"المملكة العربية السعودية","avatar":"","initials":"عك","bio":"صوت جهوري عميق خاشع يتميز بقوة الأداء وتصوير معاني الآيات.","server":"https://server8.mp3quran.net/a_klb/","apiMatch":["عادل الكلباني"]},
  {"id":"jibreel","name":"الشيخ محمد جبريل","short":"محمد جبريل","style":"المصحف المرتل","school":"مصرية","country":"مصر","avatar":"","initials":"مج","bio":"من أشهر قراء مصر والعالم الإسلامي، يتميز بالصوت المهيب والخشوع العميق.","server":"https://server8.mp3quran.net/jbrl/","apiMatch":["محمد جبريل"]},
  {"id":"tablawi","name":"الشيخ محمد محمود الطبلاوي","short":"الطبلاوي","style":"المصحف المرتل","school":"مصرية","country":"مصر","avatar":"","initials":"مط","bio":"رحمه الله؛ نقيب القراء الأسبق وأحد عمالقة دولة التلاوة المصرية.","server":"https://server12.mp3quran.net/tblawi/","apiMatch":["الطبلاوي"]},
  {"id":"neana","name":"الشيخ أحمد نعينع","short":"أحمد نعينع","style":"المصحف المرتل","school":"مصرية","country":"مصر","avatar":"","initials":"أن","bio":"طبيب القراء المصريين؛ أداء مصري أصيل يجمع بين الرصانة والعذوبة.","server":"https://server11.mp3quran.net/ahmad_nu/","apiMatch":["أحمد نعينع","احمد نعينع"]},
  {"id":"salama","name":"الشيخ ياسر سلامة","short":"ياسر سلامة","style":"مصحف الحدر للمراجعة","school":"مصرية","country":"مصر","avatar":"","initials":"يس","bio":"مصحف الحدر المتقن السريع؛ مثالي لحفاظ القرآن في المراجعة اليومية السريعة.","server":"https://server12.mp3quran.net/salamah/Rewayat-Hafs-A-n-Assem/","apiMatch":["ياسر سلامة","ياسر سلامه"]},
  {"id":"alaqmi","name":"الشيخ أكرم العلاقمي","short":"أكرم العلاقمي","style":"المصحف المرتل","school":"مصرية","country":"مصر","avatar":"","initials":"أع","bio":"صوت مصري هادئ ونديّ من الأصوات المتقنة غير المشهورة بكثرة.","server":"https://server9.mp3quran.net/akrm/","apiMatch":["أكرم العلاقمي","اكرم العلاقمي"]},
  {"id":"hasan_saleh","name":"الشيخ حسن صالح","short":"حسن صالح","style":"المصحف المرتل","school":"مصرية","country":"مصر","avatar":"","initials":"حص","bio":"قارئ مصري أزهري من البحيرة، يتميز بصوت شجيّ دافئ وهادئ يفيض بالخشوع والطمأنينة.","server":"https://server16.mp3quran.net/h_saleh/Rewayat-Hafs-A-n-Assem/","apiMatch":["حسن صالح","حسن محمد صالح"]},
  {"id":"ahmed_amer","name":"الشيخ أحمد عامر","short":"أحمد عامر","style":"المصحف المرتل","school":"مصرية","country":"مصر","avatar":"","initials":"أع","bio":"رحمه الله؛ من أعذب الأصوات المصرية الهادئة المتزنة، ترتيله مريح جداً للاستماع والختمات.","server":"https://server10.mp3quran.net/Aamer/","apiMatch":["أحمد عامر","احمد عامر"]},
  {"id":"suwaisi","name":"الشيخ علي حجاج السويسي","short":"علي السويسي","style":"المصحف المرتل","school":"مصرية","country":"مصر","avatar":"","initials":"عس","bio":"قارئ مصري متقن للتجويد نقي الصوت وواضح المخارج من الكنوز المصرية الهادئة.","server":"https://server9.mp3quran.net/hajjaj/","apiMatch":["علي حجاج السويسي","السويسي"]},
  {"id":"lahoni","name":"الشيخ مصطفى اللاهوني","short":"مصطفى اللاهوني","style":"المصحف المرتل","school":"مصرية","country":"مصر","avatar":"","initials":"مل","bio":"قارئ مصري متقن بنبرة وقورة هادئة ومخارج حروف منضبطة تعين على التدبر والحفظ.","server":"https://server6.mp3quran.net/lahoni/","apiMatch":["مصطفى اللاهوني","اللاهوني"]},
  {"id":"abdulhakam","name":"الشيخ محمود عبد الحكم","short":"محمود عبد الحكم","style":"المصحف المرتل","school":"مصرية","country":"مصر","avatar":"","initials":"مع","bio":"من أعلام الجيل الذهبي المصري؛ صوت وقور خاشع يجمع بين الهيبة والسكينة.","server":"https://server11.mp3quran.net/m_abdelhakam/","apiMatch":["محمود عبد الحكم","محمود عبدالحكم"]},
  {"id":"mahmoud_minsh","name":"الشيخ محمود صديق المنشاوي","short":"محمود المنشاوي","style":"المصحف المرتل","school":"مصرية","country":"مصر","avatar":"","initials":"مم","bio":"شقيق الشيخ محمد صديق المنشاوي؛ صوت نديّ خاشع يحمل عبق المدرسة المنشاوية الأصيلة.","server":"https://server10.mp3quran.net/m_minsh/","apiMatch":["محمود صديق المنشاوي"]},
  {"id":"saeed_abdullah","name":"الشيخ محمد عبد الحكيم سعيد العبد الله","short":"محمد العبد الله","style":"المصحف المرتل","school":"مصرية","country":"مصر","avatar":"","initials":"مع","bio":"عالم قراءات مصري متقن، يتميز بالترتيل المنضبط الواضح المثالي للمراجعة والتثبيت.","server":"https://server9.mp3quran.net/abdullah/","apiMatch":["محمد عبدالحكيم سعيد","سعيد العبدالله","العبدالله"]},
  {"id":"hamdi_zamel","name":"الشيخ حمدي الزامل","short":"حمدي الزامل","style":"تلاوات مصرية نادرة","school":"مصرية","country":"مصر","avatar":"","initials":"حز","bio":"رحمه الله؛ من أجمل الأصوات النادرة في تاريخ مصر، يجمع بين شجن المنشاوي وعذوبة مصطفى إسماعيل.","server":"","apiMatch":["حمدي الزامل","الزامل"],"archiveQuery":"حمدي الزامل"},
  {"id":"bahtimi","name":"الشيخ كامل يوسف البهتيمي","short":"البهتيمي","style":"تلاوات مصرية عريقة","school":"مصرية","country":"مصر","avatar":"","initials":"كب","bio":"رحمه الله؛ حنجرة ذهبية قوية ونادرة في الخشوع والتصوير الصوتي لمعاني القرآن.","server":"","apiMatch":["كامل يوسف البهتيمي","البهتيمي"],"archiveQuery":"كامل يوسف البهتيمي"},
  {"id":"sayed_saeed","name":"الشيخ سيد سعيد","short":"سيد سعيد","style":"سلطان قراء سورة يوسف","school":"مصرية","country":"مصر","avatar":"","initials":"سس","bio":"من أعظم قراء المحافل في مصر، لُقّب بسلطان القراء بأسلوبه الفريد المؤثر.","server":"","apiMatch":["سيد سعيد"],"archiveQuery":"الشيخ سيد سعيد"},
  {"id":"shuaisha","name":"الشيخ أبو العينين شعيشع","short":"شعيشع","style":"دولة التلاوة المصرية","school":"مصرية","country":"مصر","avatar":"","initials":"أش","bio":"رحمه الله؛ من عمالقة الجيل الأول ونقيب القراء الأسبق، اشتهر بصوته الشجي المهيب.","server":"","apiMatch":["أبو العينين شعيشع","ابو العينين شعيشع","شعيشع"],"archiveQuery":"أبو العينين شعيشع"},
  {"id":"refaat","name":"الشيخ محمد رفعت","short":"محمد رفعت","style":"قيثارة السماء","school":"مصرية","country":"مصر","avatar":"","initials":"مر","bio":"رحمه الله؛ قيثارة السماء وأول من صدح بالقرآن عبر الإذاعة المصرية بروحانية لا تُضاهى.","server":"https://server14.mp3quran.net/refat/","apiMatch":["محمد رفعت"],"archiveQuery":"الشيخ محمد رفعت"},
  {"id":"tantawi","name":"الشيخ محمد عبد الوهاب الطنطاوي","short":"الطنطاوي","style":"تلاوات مصرية خاشعة","school":"مصرية","country":"مصر","avatar":"","initials":"مط","bio":"رحمه الله؛ أداء مصري عذب وحنون قريب جداً من القلب يفيض بالخشوع والتدبر.","server":"","apiMatch":["محمد عبد الوهاب الطنطاوي","الطنطاوي"],"archiveQuery":"محمد عبد الوهاب الطنطاوي"},
  {"id":"sayyad","name":"الشيخ شعبان الصياد","short":"شعبان الصياد","style":"دولة التلاوة المصرية","school":"مصرية","country":"مصر","avatar":"","initials":"شص","bio":"رحمه الله؛ صوت جهوري دافئ ومؤثر جداً من أبرز أعلام إذاعة القرآن الكريم بمصر.","server":"","apiMatch":["شعبان الصياد","الصياد"],"archiveQuery":"شعبان الصياد"},
  {"id":"ghalwash","name":"الشيخ راغب مصطفى غلوش","short":"راغب غلوش","style":"المرتل والمجود","school":"مصرية","country":"مصر","avatar":"","initials":"رغ","bio":"رحمه الله؛ صوت متزن وهادئ وعذب من عمالقة القراء المصريين في الإذاعة والمحافل.","server":"","apiMatch":["راغب مصطفى غلوش","غلوش"],"archiveQuery":"راغب مصطفى غلوش"},
  {"id":"shahat","name":"الشيخ الشحات محمد أنور","short":"الشحات أنور","style":"دولة التلاوة المصرية","school":"مصرية","country":"مصر","avatar":"","initials":"شأ","bio":"رحمه الله؛ أحد أركان المدرسة المصرية في طول النفس وجمال الوقف والابتداء.","server":"","apiMatch":["الشحات محمد أنور","الشحات أنور"],"archiveQuery":"الشحات محمد أنور"},
  {"id":"mahmoud_shahat","name":"الشيخ محمود الشحات أنور","short":"محمود الشحات","style":"تلاوات مصرية مميزة","school":"مصرية","country":"مصر","isYouth":true,"avatar":"","initials":"مش","bio":"نجل الشيخ الشحات أنور؛ يتميز بحنجرة قوية وإبداع متفرد في المقامات والوقف والابتداء.","server":"","apiMatch":["محمود الشحات أنور","محمود الشحات"],"archiveQuery":"محمود الشحات أنور"},
  {"id":"anwar_shahat","name":"الشيخ أنور الشحات أنور","short":"أنور الشحات","style":"تلاوات مصرية مميزة","school":"مصرية","country":"مصر","isYouth":true,"avatar":"","initials":"أش","bio":"امتداد أصيل لمدرسة الشحات أنور بنبرة عذبة وقوية ومؤثرة في المحافل.","server":"","apiMatch":["أنور الشحات أنور","أنور الشحات"],"archiveQuery":"أنور الشحات أنور"},
  {"id":"laithi","name":"الشيخ محمد الليثي","short":"محمد الليثي","style":"دولة التلاوة المصرية","school":"مصرية","country":"مصر","avatar":"","initials":"مل","bio":"رحمه الله؛ عُرف ببراعته الفائقة في التنقل بين المقامات والخشوع في التلاوات المحفلية.","server":"","apiMatch":["محمد الليثي","الليثي"],"archiveQuery":"الشيخ محمد الليثي"},
  {"id":"tarouti","name":"الشيخ عبد الفتاح الطاروطي","short":"الطاروطي","style":"تلاوة مصرية إذاعية","school":"مصرية","country":"مصر","avatar":"","initials":"عط","bio":"من أبرز قراء الإذاعة المصرية المعاصرين، يجمع بين القوة والصفاء وإتقان التجويد.","server":"","apiMatch":["عبد الفتاح الطاروطي","عبدالفتاح الطاروطي","الطاروطي"],"archiveQuery":"عبد الفتاح الطاروطي"},
  {"id":"shabib","name":"الشيخ محمد أحمد شبيب","short":"محمد شبيب","style":"دولة التلاوة المصرية","school":"مصرية","country":"مصر","avatar":"","initials":"مش","bio":"رحمه الله؛ من أعلام المدرسة المصرية الأصيلة ذوي الصوت الرخيم المؤثر.","server":"","apiMatch":["محمد أحمد شبيب","شبيب"],"archiveQuery":"محمد أحمد شبيب"},
  {"id":"abdulrahman_mossad","name":"القارئ عبد الرحمن مسعد","short":"عبد الرحمن مسعد","style":"تلاوة شبابية هادئة","school":"مصرية","country":"مصر","isYouth":true,"avatar":"","initials":"عم","bio":"من أرقّ وأهدأ الأصوات الشابة المصرية؛ تلاواته مريحة جداً للقلب قبل النوم وأثناء المذاكرة.","server":"https://server16.mp3quran.net/a_mosad/Rewayat-Hafs-A-n-Assem/","apiMatch":["عبدالرحمن مسعد","عبد الرحمن مسعد"],"archiveQuery":"عبد الرحمن مسعد"},
  {"id":"mohamed_tarek","name":"القارئ محمد طارق","short":"محمد طارق","style":"تلاوة شبابية خاشعة","school":"مصرية","country":"مصر","isYouth":true,"avatar":"","initials":"مط","bio":"قارئ مصري شاب بنبرة ناعمة هادئة ومؤثرة محبوبة جداً بين الشباب.","server":"","apiMatch":["محمد طارق"],"archiveQuery":"القارئ محمد طارق قرآن"},
  {"id":"mohamed_hisham","name":"القارئ محمد هشام","short":"محمد هشام","style":"تلاوة شبابية ندية","school":"مصرية","country":"مصر","isYouth":true,"avatar":"","initials":"مه","bio":"صوت مصري شاب نقي وخاشع من الكنوز الشبابية الهادئة التي تريح القلوب.","server":"","apiMatch":["محمد هشام"],"archiveQuery":"القارئ محمد هشام قرآن"},
  {"id":"mamdouh_amer","name":"القارئ ممدوح عامر","short":"ممدوح عامر","style":"تلاوة مصرية شجية","school":"مصرية","country":"مصر","isYouth":true,"avatar":"","initials":"مع","bio":"صوت مصري شجي جداً ومتمكن من النغمة المصرية الأصيلة والأداء الخاشع.","server":"","apiMatch":["ممدوح عامر"],"archiveQuery":"الشيخ ممدوح عامر قرآن"},
  {"id":"ahmed_abdelrazek_nasr","name":"الشيخ أحمد عبد الرازق نصر","short":"أحمد عبد الرازق نصر","style":"سور وتلاوات خاشعة","school":"مصرية","country":"مصر","isYouth":true,"avatar":"","initials":"أن","bio":"قارئ مصري متقن وصاحب صوت خاشع عذب، إمام مسجد النور بالشارقة، يتميز بأداء روحاني مؤثر برواية حفص عن عاصم.","server":"","apiMatch":["أحمد عبد الرازق نصر","احمد عبدالرازق نصر","أحمد عبدالرازق نصر","أحمد نصر"]},
  {"id":"omar_diaa","name":"القارئ عمر بن ضياء الدين","short":"عمر بن ضياء الدين","style":"تلاوة شبابية خاشعة","school":"مصرية","country":"مصر","isYouth":true,"avatar":"","initials":"عض","bio":"قارئ مصري شاب اشتهر بصوته النديّ العذب وأدائه الخاشع الهادئ الذي يلامس القلوب.","server":""},
  {"id":"omar_hisham","name":"القارئ عمر هشام العربي","short":"عمر هشام العربي","style":"تلاوة شبابية هادئة","school":"مصرية","country":"مصر","isYouth":true,"avatar":"","initials":"عه","bio":"قارئ مصري شاب ذو شهرة واسعة بتلاواته الهادئة المريحة للقلب وصوته الصافي في السور والتلاوات الخاشعة.","server":""},
  {"id":"ahmed_khedr","name":"القارئ أحمد خضر","short":"أحمد خضر","style":"تلاوة شبابية ندية","school":"مصرية","country":"مصر","isYouth":true,"avatar":"","initials":"أخ","bio":"قارئ مصري شاب يتميز بنبرة هادئة شجية وتلاوات مؤثرة محبوبة بين الشباب.","server":""},
  {"id":"yasser_sharqawi","name":"الشيخ ياسر الشرقاوي","short":"ياسر الشرقاوي","style":"تلاوة مصرية إذاعية","school":"مصرية","country":"مصر","isYouth":true,"avatar":"","initials":"يش","bio":"أصغر قارئ مصري اعتُمد في تاريخ إذاعة القرآن الكريم بمصر، يجمع بين إتقان المقامات المصرية الأصيلة وجمال الصوت.","server":""},
  {"id":"mahmoud_qazzaz","name":"الشيخ محمود القزاز","short":"محمود القزاز","style":"تلاوة مصرية شجية","school":"مصرية","country":"مصر","isYouth":true,"avatar":"","initials":"مق","bio":"قارئ مصري شاب بارز في المحافل والإذاعة، يتميز بحنجرة قوية وأداء خاشع متمكن.","server":""}
];

let DEFAULT_RECITERS_COUNT = RECITERS.length;

// ================= v108: إرجاع القراء الـ 16 بألبومات Archive.org موثّقة + لوحة إدارة تلاوات القارئ للمشرف =================
const SCHOOL_FIX_V108 = {
  sherif: "مصرية", abdulrahman_mossad: "مصرية", mahmoud_minsh: "مصرية",
  mahmoud_shahat: "مصرية", anwar_shahat: "مصرية", shabib: "مصرية",
  mohamed_tarek: "مصرية", mohamed_hisham: "مصرية", mamdouh_amer: "مصرية",
  hamdi_zamel: "مصرية", bahtimi: "مصرية", ghalwash: "مصرية", laithi: "مصرية", shuaisha: "مصرية",
  omar_diaa: "مصرية", omar_hisham: "مصرية", ahmed_khedr: "مصرية", yasser_sharqawi: "مصرية", mahmoud_qazzaz: "مصرية",
  kamel: "مصرية",
  naif: "حجازية", yousef_abkr: "حجازية", haitham: "حجازية", nufais: "حجازية",
  wadee: "حجازية", badr: "حجازية", omar_d: "حجازية", qarafi: "حجازية",
  khalaf: "حجازية", mansour: "حجازية", salman: "حجازية", zahrani: "حجازية",
  zamel: "حجازية", mousa: "حجازية", ausi: "حجازية", muhanna: "حجازية",
  diban: "حجازية", barrak: "حجازية", imadi: "حجازية",
  kalo: "عربية", peshawa: "عربية", raad: "عربية", daoub: "عربية",
  noreen: "عربية", zain: "عربية", koshi: "عربية", qazabri: "عربية", sofi: "عربية"
};
const ARCHIVE_PRO_IDS_V108 = new Set([
  "sherif", "abdulrahman_mossad", "naif", "kalo", "yousef_abkr",
  "mahmoud_shahat", "anwar_shahat", "shabib", "mohamed_hisham", "mamdouh_amer",
  "hamdi_zamel", "bahtimi", "ghalwash", "laithi", "shuaisha",
  "omar_diaa", "omar_hisham", "ahmed_khedr", "yasser_sharqawi", "mahmoud_qazzaz"
]);
RECITERS.forEach((r) => {
  if (SCHOOL_FIX_V108[r.id]) r.school = SCHOOL_FIX_V108[r.id];
  if (ARCHIVE_PRO_IDS_V108.has(r.id)) {
    // منع MP3Quran أو البحث العشوائي من استبدال سيرفر القارئ المربوط بأرشيف موثّق
    delete r.apiMatch;
    delete r.archiveQuery;
    r.server = "";
    r.isPartialArchive = true;
  }
});
window.addEventListener("tilawat-reciter-archive-ready", (ev) => {
  const rid = ev?.detail?.reciterId;
  try { renderRecitersDirectory(); } catch {}
  try { if (rid === "*" || selectedReciterId === rid) renderSurahs(); } catch {}
  try { if (rid === "*" || activeProfileReciterId === rid) openReciterProfile(activeProfileReciterId, false); } catch {}
});


// ================= v107: إصلاح تدقيق القراء (82 قارئاً موثّقاً 100% • تصنيفات موحّدة • عداد السور الحقيقي) =================
const REMOVED_BROKEN_RECITERS_V107 = new Set(["mahmoud_minsh", "mohamed_tarek"]);

const REGIONAL_SCHOOL_FIX_V107 = {
  kamel: "مصرية",
  haitham: "حجازية", nufais: "حجازية", wadee: "حجازية", badr: "حجازية",
  omar_d: "حجازية", qarafi: "حجازية", khalaf: "حجازية", mansour: "حجازية",
  salman: "حجازية", zahrani: "حجازية", zamel: "حجازية", mousa: "حجازية",
  ausi: "حجازية", muhanna: "حجازية", diban: "حجازية", barrak: "حجازية", imadi: "حجازية",
  peshawa: "عربية", raad: "عربية", daoub: "عربية", noreen: "عربية",
  zain: "عربية", koshi: "عربية", qazabri: "عربية", sofi: "عربية"
};

const RARE_RECITER_IDS_V107 = new Set([
  "haitham", "peshawa", "nufais", "raad", "wadee", "badr", "kamel", "daoub",
  "omar_d", "qarafi", "khalaf", "mansour", "salman", "zahrani", "zamel",
  "mousa", "ausi", "noreen", "zain", "koshi", "qazabri", "sofi", "muhanna",
  "diban", "barrak", "imadi", "alaqmi", "hasan_saleh", "suwaisi", "lahoni"
]);

const STRICT_APIMATCH_FIX_V107 = {
  sayed_saeed: ["سيد سعيد"],
  tantawi: ["محمد عبد الوهاب الطنطاوي", "محمد عبدالوهاب الطنطاوي"],
  sayyad: ["شعبان الصياد"],
  shahat: ["الشحات محمد أنور", "الشحات محمد انور"],
  tarouti: ["عبد الفتاح الطاروطي", "عبدالفتاح الطاروطي"],
  refaat: ["محمد رفعت"]
};

// تنظيف مصفوفة القراء فوراً عند التشغيل: إزالة الـ 17 قارئاً المعطوبين، توحيد المدارس الجغرافية، إزالة archiveQuery العشوائي، وضبط عدد سور مندور
(function normalizeRecitersAuditV107() {
  for (let i = RECITERS.length - 1; i >= 0; i--) {
    const r = RECITERS[i];
    if (!r || REMOVED_BROKEN_RECITERS_V107.has(r.id)) {
      RECITERS.splice(i, 1);
      continue;
    }
    if (REGIONAL_SCHOOL_FIX_V107[r.id]) r.school = REGIONAL_SCHOOL_FIX_V107[r.id];
    if (STRICT_APIMATCH_FIX_V107[r.id]) r.apiMatch = STRICT_APIMATCH_FIX_V107[r.id];
    if (r.archiveQuery) delete r.archiveQuery;
    if (r.id === "mandour") { r.surahCount = 56; try { localStorage.removeItem("mandour_surahs_map_v2"); } catch {} }
    if (r.id === "shabib") { r.style = "تلاوات مختارة"; r.isSelectedOnly = true; r.surahCount = 4; }
    if (r.id === "laithi") { r.style = "تلاوات مختارة"; r.isSelectedOnly = true; }
  }
  DEFAULT_RECITERS_COUNT = RECITERS.length;
  // استرجاع الكاش المحدّث للسيرفرات وعدد السور من MP3Quran v4
  try {
    const c4 = JSON.parse(localStorage.getItem("tilawat_mp3q_servers_v4") || "{}");
    RECITERS.forEach((r) => {
      const entry = c4[r.id];
      if (!entry) return;
      if (entry.server) r.server = entry.server;
      if (Array.isArray(entry.surahs) && entry.surahs.length > 0 && entry.surahs.length < 114) {
        r.availableSurahs = entry.surahs;
        r.surahCount = entry.surahs.length;
      }
    });
  } catch {}
  // حماية الاختيار المثبّت أو المختار لو كان أحد القراء المحذوفين
  try {
    const savedPin = localStorage.getItem("pinned_reciter");
    if (savedPin && REMOVED_BROKEN_RECITERS_V107.has(savedPin)) {
      localStorage.removeItem("pinned_reciter");
    }
    const savedSel = localStorage.getItem("selected_reciter");
    if (savedSel && REMOVED_BROKEN_RECITERS_V107.has(savedSel)) {
      localStorage.setItem("selected_reciter", "yasser");
    }
  } catch {}
})();

function isRareReciter(r) {
  return Boolean(r && (r.isRare || RARE_RECITER_IDS_V107.has(r.id)));
}

function getReciterAvailableSurahsSet(reciter) {
  if (!reciter) return null;
  if (window.TilawatArchivePro?.isManagedArchiveReciter?.(reciter.id)) {
    const mp = window.TilawatArchivePro.getCombinedSurahMapSync(reciter.id);
    const keys = Object.keys(mp).map(Number).filter((n) => n >= 1 && n <= 114);
    if (keys.length > 0 && keys.length < 114) return new Set(keys);
    if (keys.length === 0 && reciter.isPartialArchive) return new Set();
  }
  if (typeof archiveReciterMaps !== "undefined" && (reciter.id === "mandour" || reciter.id === "kaseb")) {
    const mp = archiveReciterMaps[reciter.id];
    const keys = mp ? Object.keys(mp).map(Number).filter((n) => n >= 1 && n <= 114) : [];
    if (keys.length >= 10 && keys.length < 114) return new Set(keys);
  }
  if (Array.isArray(reciter.availableSurahs) && reciter.availableSurahs.length > 0 && reciter.availableSurahs.length < 114) {
    return new Set(reciter.availableSurahs.map(Number));
  }
  return null;
}

function getReciterSurahCount(reciter) {
  if (!reciter) return 114;
  const set = getReciterAvailableSurahsSet(reciter);
  if (set) return set.size;
  if (Number(reciter.surahCount) > 0 && Number(reciter.surahCount) <= 114) return Number(reciter.surahCount);
  return 114;
}

function isSurahAvailableForReciter(reciter, surahId) {
  const set = getReciterAvailableSurahsSet(reciter);
  if (!set) return true;
  return set.has(Number(surahId));
}


// ================= v99: نظام صور القراء للمشرف + القراء الشباب + زر المزيد (معرّف أعلى الملف قبل Initial Render منعاً لأي TDZ) =================
const RECITER_AVATARS_CACHE_KEY = "tilawat_reciter_avatars_v1";
const MP3Q_SERVERS_CACHE_KEY = "tilawat_mp3q_servers_v3";
let reciterAvatarOverrides = {};
try { reciterAvatarOverrides = JSON.parse(localStorage.getItem(RECITER_AVATARS_CACHE_KEY) || "{}"); } catch { reciterAvatarOverrides = {}; }

let homeRecitersVisibleCount = 8;
let dirRecitersVisibleCount = 24;
let homeReciterQuickFilter = "all";

const YOUTH_RECITER_IDS = new Set([
  "obada", "islam", "kaseb", "mandour", "abdulrahman_mossad", "sherif",
  "mohamed_hisham", "mamdouh_amer", "mahmoud_shahat", "anwar_shahat",
  "haitham", "peshawa", "hazza", "raad", "nufais", "omar_d", "mansour",
  "yousef_abkr", "imadi", "kalo", "wadee", "badr", "salman", "diban", "kamel"
]);

function isYouthReciter(r) {
  return Boolean(r && (r.isYouth || YOUTH_RECITER_IDS.has(r.id)));
}

function applyCachedReciterOverrides() {
  try {
    const srvCache = JSON.parse(localStorage.getItem(MP3Q_SERVERS_CACHE_KEY) || "{}");
    RECITERS.forEach((r) => {
      if (reciterAvatarOverrides[r.id]) r.avatar = reciterAvatarOverrides[r.id];
      if (srvCache[r.id]) r.server = srvCache[r.id];
    });
  } catch {}
}
applyCachedReciterOverrides();

const CAMERA_BTN_SVG = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>';

function isReciterPhotoAdmin() {
  return Boolean(window.__TILAWAT_IS_ADMIN__);
}

function injectReciterPhotoAdminStyles() {
  if (document.getElementById("tilawatReciterAdminPhotoCss")) return;
  const st = document.createElement("style");
  st.id = "tilawatReciterAdminPhotoCss";
  st.textContent = [
    ".home-reciter-card { position: relative; }",
    ".adm-avatar-fab {",
    "  position: absolute; top: 8px; left: 8px; z-index: 4;",
    "  width: 28px; height: 28px; border-radius: 50%;",
    "  border: 1px solid rgba(224,190,116,0.65); background: rgba(7,26,20,0.88);",
    "  color: #f3d58e; display: inline-flex; align-items: center; justify-content: center;",
    "  cursor: pointer; backdrop-filter: blur(8px); transition: transform 0.14s ease;",
    "}",
    ".adm-avatar-fab:hover { background: #d4af64; color: #061b14; }",
    ".adm-avatar-fab:active { transform: scale(0.9); }",
    ".adm-avatar-inline-btn {",
    "  border: 1px solid rgba(224,190,116,0.52); background: rgba(224,190,116,0.14);",
    "  color: #f3d58e; border-radius: 10px; padding: 6px 10px; font-family: inherit;",
    "  font-size: 0.76rem; font-weight: 800; cursor: pointer;",
    "  display: inline-flex; align-items: center; gap: 5px;",
    "}",
    "[data-theme='light'] .adm-avatar-inline-btn { color: #8c6514; background: rgba(180,130,35,0.12); }",
    ".adm-chip-cam-btn {",
    "  width: 24px; height: 24px; border-radius: 50%; border: 1px solid rgba(224,190,116,0.45);",
    "  background: rgba(224,190,116,0.14); color: #f3d58e; display: inline-flex;",
    "  align-items: center; justify-content: center; cursor: pointer; flex-shrink: 0;",
    "}",
    ".home-reciters-more-bar {",
    "  display: flex; align-items: center; justify-content: center; gap: 9px; flex-wrap: wrap;",
    "  margin-top: 14px;",
    "}",
    ".home-more-btn {",
    "  padding: 10px 22px; border-radius: 999px; font-family: inherit; font-size: 0.86rem; font-weight: 800;",
    "  border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 50%, var(--border));",
    "  background: linear-gradient(135deg, color-mix(in srgb, var(--gold-soft, rgba(212,175,100,0.16)) 85%, var(--surface)), var(--surface));",
    "  color: var(--gold, #e0be74); cursor: pointer; transition: transform 0.14s ease, border-color 0.18s ease;",
    "  display: inline-flex; align-items: center; gap: 6px;",
    "}",
    ".home-more-btn:hover { border-color: var(--gold, #d4af64); transform: translateY(-1px); }",
    ".home-more-btn.secondary { background: var(--surface); color: var(--text); border-color: var(--border); }"
  ].join("\n");
  document.head.appendChild(st);
}
injectReciterPhotoAdminStyles();

function uploadImageToCloudinary(file, onProgress) {
  return new Promise((resolve, reject) => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("upload_preset", "tilawat");
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "https://api.cloudinary.com/v1_1/ng39glhi/image/upload");
    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable && typeof onProgress === "function") {
        onProgress(Math.round((ev.loaded / ev.total) * 100));
      }
    };
    xhr.onload = () => {
      try {
        const j = JSON.parse(xhr.responseText || "{}");
        if (xhr.status >= 200 && xhr.status < 300 && j.secure_url) {
          const optUrl = j.secure_url.replace("/image/upload/", "/image/upload/w_320,h_320,c_fill,g_face,q_auto,f_auto/");
          resolve(optUrl);
        } else {
          reject(new Error(j?.error?.message || "فشل رفع الصورة"));
        }
      } catch { reject(new Error("استجابة غير صالحة")); }
    };
    xhr.onerror = () => reject(new Error("تعذر الاتصال بالإنترنت أثناء الرفع"));
    xhr.send(fd);
  });
}

function triggerAdminUploadReciterPhoto(reciterId) {
  if (!isReciterPhotoAdmin()) {
    showToast("هذه الميزة متاحة لحساب المشرف فقط.");
    return;
  }
  const rec = RECITERS.find((r) => r.id === reciterId);
  if (!rec) return;

  let inp = document.getElementById("tilawatAdminReciterPhotoInp");
  if (!inp) {
    inp = document.createElement("input");
    inp.type = "file";
    inp.accept = "image/*";
    inp.id = "tilawatAdminReciterPhotoInp";
    inp.style.display = "none";
    document.body.appendChild(inp);
  }
  inp.onchange = async (ev) => {
    const file = ev.target.files?.[0];
    inp.value = "";
    if (!file) return;
    showToast("⏳ جاري رفع صورة " + rec.short + " 0%...");
    try {
      const url = await uploadImageToCloudinary(file, (pct) => {
        if (pct % 25 === 0 || pct === 100) showToast("⏳ جاري رفع صورة " + rec.short + " " + pct + "%...");
      });
      await saveReciterAvatarOverride(rec.id, url);
      reciterAvatarOverrides[rec.id] = url;
      rec.avatar = url;
      try { localStorage.setItem(RECITER_AVATARS_CACHE_KEY, JSON.stringify(reciterAvatarOverrides)); } catch {}
      renderReciters();
      renderHomePage();
      renderRecitersDirectory();
      if (activeProfileReciterId === rec.id) openReciterProfile(rec.id, false);
      showToast("✅ تم حفظ صورة " + rec.short + " وظهورها لجميع المستخدمين ✓");
    } catch (err) {
      showToast("❌ تعذر رفع الصورة: " + (err?.message || "تأكد من الإنترنت وصلاحيات المشرف"));
    }
  };
  inp.click();
}
window.triggerAdminUploadReciterPhoto = triggerAdminUploadReciterPhoto;

function mountHomeRecitersFilterPills() {
  const recGrid = document.getElementById("homeRecitersGrid");
  if (!recGrid) return;
  let bar = document.getElementById("homeRecitersFilterPills");
  if (!bar) {
    bar = document.createElement("div");
    bar.id = "homeRecitersFilterPills";
    bar.className = "filter-group";
    bar.style.cssText = "margin-bottom:12px; display:flex; gap:7px; flex-wrap:wrap;";
    bar.innerHTML = [
      '<button type="button" class="pill active" data-hrec-f="all">الكل (' + RECITERS.length + ')</button>',
      '<button type="button" class="pill" data-hrec-f="شباب">القراء الشباب ✨</button>',
      '<button type="button" class="pill" data-hrec-f="مصرية">المدرسة المصرية</button>',
      '<button type="button" class="pill" data-hrec-f="حجازية">الخليج والجزيرة</button>',
      '<button type="button" class="pill" data-hrec-f="عربية">المغرب والسودان والعراق</button>',
      '<button type="button" class="pill" data-hrec-f="نادرة">أصوات هادئة ومختارة</button>'
    ].join("");
    recGrid.insertAdjacentElement("beforebegin", bar);
    bar.querySelectorAll("[data-hrec-f]").forEach((btn) => {
      btn.addEventListener("click", () => {
        homeReciterQuickFilter = btn.dataset.hrecF || "all";
        homeRecitersVisibleCount = 8;
        bar.querySelectorAll("[data-hrec-f]").forEach((b) => b.classList.toggle("active", b === btn));
        renderHomePage();
      });
    });
  } else {
    const allBtn = bar.querySelector('[data-hrec-f="all"]');
    if (allBtn) allBtn.textContent = "الكل (" + RECITERS.length + ")";
    bar.querySelectorAll("[data-hrec-f]").forEach((b) => b.classList.toggle("active", b.dataset.hrecF === homeReciterQuickFilter));
  }
}

function getFilteredHomeReciters() {
  const ordered = getOrderedReciters();
  if (homeReciterQuickFilter === "all") return ordered;
  if (homeReciterQuickFilter === "شباب") return ordered.filter(isYouthReciter);
  if (homeReciterQuickFilter === "نادرة") return ordered.filter(isRareReciter);
  return ordered.filter((r) => r.school === homeReciterQuickFilter);
}

const dynamicArchiveCache = JSON.parse(localStorage.getItem("tilawat_dyn_archive_v1") || "{}");
async function resolveDynamicArchiveSurah(reciter, surahId) {
  if (!reciter || !reciter.archiveQuery) return "";
  const map = dynamicArchiveCache[reciter.id] || (dynamicArchiveCache[reciter.id] = {});
  if (map[surahId]) return map[surahId];
  try {
    const q = encodeURIComponent(`title:("${reciter.archiveQuery}") AND mediatype:audio`);
    const sRes = await fetch(`https://archive.org/advancedsearch.php?q=${q}&fl[]=identifier&rows=6&output=json`);
    if (!sRes.ok) return "";
    const sJson = await sRes.json();
    const docs = sJson?.response?.docs || [];
    const pad = String(surahId).padStart(3, "0");
    const sObj = SURAHS.find((x) => x.id === Number(surahId));
    const norm = (str = "") => String(str).replace(/[\u064B-\u065F\u0670]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").trim();
    const sName = sObj ? norm(sObj.name) : "";

    for (const d of docs) {
      if (!d.identifier) continue;
      const fRes = await fetch(`https://archive.org/metadata/${d.identifier}/files`);
      if (!fRes.ok) continue;
      const fJson = await fRes.json();
      const files = (fJson.result || []).filter((f) => f.name && /\.(mp3|m4a|ogg)$/i.test(f.name));
      const hit = files.find((f) => f.name.includes(pad) || (sName && norm(f.name).includes(sName)));
      if (hit) {
        const url = `https://archive.org/download/${d.identifier}/${encodeURIComponent(hit.name)}`;
        map[surahId] = url;
        try { localStorage.setItem("tilawat_dyn_archive_v1", JSON.stringify(dynamicArchiveCache)); } catch {}
        return url;
      }
    }
  } catch {}
  return "";
}

// مزامنة صور القراء المرفوعة من المشرف لحظياً لجميع المستخدمين (بعد اكتمال التهيئة الأولية)
setTimeout(() => {
  try {
    subscribeReciterAvatars((avatarsMap) => {
      if (!avatarsMap || typeof avatarsMap !== "object") return;
      reciterAvatarOverrides = { ...reciterAvatarOverrides, ...avatarsMap };
      try { localStorage.setItem(RECITER_AVATARS_CACHE_KEY, JSON.stringify(reciterAvatarOverrides)); } catch {}
      RECITERS.forEach((r) => {
        if (reciterAvatarOverrides[r.id]) r.avatar = reciterAvatarOverrides[r.id];
      });
      renderReciters();
      renderHomePage();
      renderRecitersDirectory();
      if (activeProfileReciterId) openReciterProfile(activeProfileReciterId, false);
    });
  } catch {}
}, 0);

window.addEventListener("tilawat-admin-changed", () => {
  setTimeout(() => {
    renderFeaturedReciterSpotlight();
    renderReciters();
    renderHomePage();
    renderRecitersDirectory();
    if (activeProfileReciterId) openReciterProfile(activeProfileReciterId, false);
  }, 80);
});

const FEATURED_RECITER_CACHE_KEY = "tilawat_featured_reciter_v1";
let adminFeaturedReciterId = "";
let adminFeaturedReciterNote = "";
try {
  const _fc = JSON.parse(localStorage.getItem(FEATURED_RECITER_CACHE_KEY) || "null");
  if (_fc && typeof _fc === "object") {
    adminFeaturedReciterId = String(_fc.reciterId || "").trim();
    adminFeaturedReciterNote = String(_fc.note || "").trim();
  }
} catch {}
let pinnedReciterId = localStorage.getItem("pinned_reciter") || null;
let selectedReciterId = pinnedReciterId || localStorage.getItem("selected_reciter") || "yasser";

function getOrderedReciters() {
  const lead = [];
  const used = new Set();
  if (pinnedReciterId) {
    const p = RECITERS.find((r) => r.id === pinnedReciterId);
    if (p) { lead.push(p); used.add(p.id); }
  }
  if (typeof adminFeaturedReciterId === "string" && adminFeaturedReciterId && !used.has(adminFeaturedReciterId)) {
    const f = RECITERS.find((r) => r.id === adminFeaturedReciterId);
    if (f) { lead.push(f); used.add(f.id); }
  }
  if (!lead.length) return RECITERS;
  return [...lead, ...RECITERS.filter((r) => !used.has(r.id))];
}

async function togglePinReciter(id) {
  const rec = RECITERS.find((r) => r.id === id);
  if (!rec) return;
  if (pinnedReciterId === id) {
    pinnedReciterId = null;
    localStorage.removeItem("pinned_reciter");
    showToast(`تم إلغاء تثبيت ${rec.short}.`);
  } else {
    pinnedReciterId = id;
    selectedReciterId = id;
    localStorage.setItem("pinned_reciter", id);
    localStorage.setItem("selected_reciter", id);
    showToast(`تم تثبيت ${rec.short} كقارئك الأول والمفضل 📌`);
  }
  if (currentUser) {
    saveUserProfileData(currentUser.uid, { pinnedReciterId }).catch(() => {});
  }
  if (typeof triggerHaptic === "function") triggerHaptic(18);
  renderReciters();
  renderSurahs();
  renderHomePage();
  renderRecitersDirectory();
  if (activeProfileReciterId) openReciterProfile(activeProfileReciterId, false);
  if (activeDetailSurahId) openSurahDetail(activeDetailSurahId);
}
const getActiveReciter = () => RECITERS.find((r) => r.id === selectedReciterId) || RECITERS[0];
const getSurahAudioUrl = (surahId, reciter = getActiveReciter()) => {
  const proUrl = window.TilawatArchivePro?.getSurahUrlSync?.(reciter.id, surahId);
  if (proUrl) return proUrl;
  if (reciter.id === "obada") {
    return getObadaSurahUrlSync(surahId);
  }
  if (reciter.id === "kaseb") {
    return getArchiveReciterUrlSync("kaseb", surahId);
  }
  if (reciter.id === "mandour") {
    return getArchiveReciterUrlSync("mandour", surahId);
  }
  return `${reciter.server}${String(surahId).padStart(3, "0")}.mp3`;
};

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
window.TILAWAT_RECITERS = RECITERS;
window.TILAWAT_SURAHS = SURAHS;
// مصفوفات الصفحة الرئيسية في الأعلى لتفادي أخطاء التحميل
const CURATED_PLAYLISTS = [
  {
    "id": "c1_fajr",
    "badge": "سكينة الفجر",
    "mood": "linear-gradient(145deg, rgba(14,59,44,0.88), rgba(6,22,17,0.96))",
    "title": "تلاوات الفجر الهادئة",
    "desc": "ق، الواقعة، الرحمن، والفجر بصوت خاشع",
    "reciterId": "yasser",
    "surahIds": [
      50,
      55,
      56,
      89
    ]
  },
  {
    "id": "c1_friday",
    "badge": "نور الجمعة",
    "mood": "linear-gradient(145deg, rgba(84,60,18,0.85), rgba(10,24,18,0.96))",
    "title": "أوراد يوم الجمعة",
    "desc": "الكهف، الجمعة، المنافقون، والأعلى",
    "reciterId": "basit",
    "surahIds": [
      18,
      62,
      63,
      87
    ]
  },
  {
    "id": "c1_sakinah",
    "badge": "طمأنينة القلب",
    "mood": "linear-gradient(145deg, rgba(16,66,58,0.88), rgba(6,20,17,0.96))",
    "title": "آيات السكينة والانشراح",
    "desc": "مريم، طه، الفتح، والشرح بصوت المنشاوي",
    "reciterId": "minsh",
    "surahIds": [
      19,
      20,
      48,
      94
    ]
  },
  {
    "id": "c1_sleep",
    "badge": "قبل النوم",
    "mood": "linear-gradient(145deg, rgba(18,34,62,0.9), rgba(6,14,26,0.96))",
    "title": "تلاوات هادئة قبل النوم",
    "desc": "الملك، السجدة، الإخلاص، والمعوذتان",
    "reciterId": "husr",
    "surahIds": [
      67,
      32,
      112,
      113,
      114
    ]
  },
  {
    "id": "c2_faraj",
    "badge": "تفريج الهموم",
    "mood": "linear-gradient(145deg, rgba(20,74,56,0.88), rgba(7,22,18,0.96))",
    "title": "سور الفرج واليقين بالله",
    "desc": "يوسف، الشرح، الضحى، والطلاق",
    "reciterId": "obada",
    "surahIds": [
      12,
      94,
      93,
      65
    ]
  },
  {
    "id": "c2_focus",
    "badge": "للمذاكرة والعمل",
    "mood": "linear-gradient(145deg, rgba(26,54,72,0.88), rgba(8,18,26,0.96))",
    "title": "ترتيل هادئ يصفّي الذهن",
    "desc": "لقمان، يس، الحجرات، والنجم",
    "reciterId": "nufais",
    "surahIds": [
      31,
      36,
      49,
      53
    ]
  },
  {
    "id": "c2_ruqyah",
    "badge": "التحصين والبركة",
    "mood": "linear-gradient(145deg, rgba(72,48,20,0.88), rgba(14,18,14,0.96))",
    "title": "سور الحفظ والبركة في البيت",
    "desc": "الفاتحة، البقرة، الإخلاص، والفلق والناس",
    "reciterId": "maher",
    "surahIds": [
      1,
      2,
      112,
      113,
      114
    ]
  },
  {
    "id": "c2_night",
    "badge": "خشوع الليل",
    "mood": "linear-gradient(145deg, rgba(32,24,58,0.88), rgba(8,12,24,0.96))",
    "title": "مناجاة الليل والتهجد",
    "desc": "المزمل، الإنسان، الفجر، والقيامة",
    "reciterId": "islam",
    "surahIds": [
      73,
      76,
      89,
      75
    ]
  },
  {
    "id": "c3_jannah",
    "badge": "شوقاً للجنة",
    "mood": "linear-gradient(145deg, rgba(16,76,54,0.88), rgba(6,22,16,0.96))",
    "title": "سور وصف الجنة والنعيم",
    "desc": "الرحمن، الواقعة، الإنسان، والمطففين",
    "reciterId": "afs",
    "surahIds": [
      55,
      56,
      76,
      83
    ]
  },
  {
    "id": "c3_egypt",
    "badge": "المدرسة المصرية",
    "mood": "linear-gradient(145deg, rgba(88,58,18,0.86), rgba(14,18,14,0.96))",
    "title": "روائع دولة التلاوة المصرية",
    "desc": "إبراهيم، الحجر، الإسراء، والزمر",
    "reciterId": "bna",
    "surahIds": [
      14,
      15,
      17,
      39
    ]
  },
  {
    "id": "c3_hope",
    "badge": "الرجاء والتوبة",
    "mood": "linear-gradient(145deg, rgba(18,62,76,0.88), rgba(6,18,24,0.96))",
    "title": "أبواب الرحمة والمغفرة",
    "desc": "الزمر، غافر، الحديد، والنصر",
    "reciterId": "qtm",
    "surahIds": [
      39,
      40,
      57,
      110
    ]
  },
  {
    "id": "c3_drive",
    "badge": "في الطريق والسفر",
    "mood": "linear-gradient(145deg, rgba(24,58,46,0.88), rgba(7,20,16,0.96))",
    "title": "رفيق الطريق والسكينة",
    "desc": "المؤمنون، الفرقان، النمل، والعنكبوت",
    "reciterId": "s_gmd",
    "surahIds": [
      23,
      25,
      27,
      29
    ]
  },
  {
    "id": "c4_stories",
    "badge": "قصص وعبر",
    "mood": "linear-gradient(145deg, rgba(78,52,22,0.86), rgba(12,18,15,0.96))",
    "title": "أروع سور القصص القرآني",
    "desc": "القصص، الأنبياء، هود، ونوح",
    "reciterId": "jleel",
    "surahIds": [
      28,
      21,
      11,
      71
    ]
  },
  {
    "id": "c4_youth",
    "badge": "أصوات شابة ندية",
    "mood": "linear-gradient(145deg, rgba(14,68,62,0.88), rgba(6,20,19,0.96))",
    "title": "تلاوات شابة تلامس القلوب",
    "desc": "فصلت، الشورى، ق، والطور",
    "reciterId": "haitham",
    "surahIds": [
      41,
      42,
      50,
      52
    ]
  },
  {
    "id": "c4_tazkiyah",
    "badge": "تزكية النفس",
    "mood": "linear-gradient(145deg, rgba(46,32,68,0.88), rgba(10,14,24,0.96))",
    "title": "سور تهذيب القلب والأخلاق",
    "desc": "الحجرات، النور، الشمس، والبلد",
    "reciterId": "ayyub",
    "surahIds": [
      49,
      24,
      91,
      90
    ]
  },
  {
    "id": "c4_juz30",
    "badge": "قصار السور",
    "mood": "linear-gradient(145deg, rgba(18,70,48,0.88), rgba(6,20,14,0.96))",
    "title": "جولة خاشعة في جزء عمّ",
    "desc": "النبأ، النازعات، الأعلى، الغاشية، والفجر",
    "reciterId": "abkr",
    "surahIds": [
      78,
      79,
      87,
      88,
      89
    ]
  }
];

const DAILY_PICKS_POOL = [
  { surahId: 18, reciterId: "yasser", note: "تلاوة خاشعة مريحة للنفس" },
  { surahId: 19, reciterId: "minsh", note: "أداء مؤثر من المدرسة المصرية" },
  { surahId: 55, reciterId: "basit", note: "عذوبة وصفاء صوتي نادر" },
  { surahId: 36, reciterId: "husr", note: "ترتيل متقن ومخارج واضحة" },
  { surahId: 50, reciterId: "yasser", note: "مناسبة للتدبر والهدوء" },
  { surahId: 67, reciterId: "bna", note: "المانعة من عذاب القبر" },
  { surahId: 12, reciterId: "mustafa", note: "أحسن القصص بأداء فريد" },
  { surahId: 56, reciterId: "yasser", note: "تلاوة روحانية رائعة" },
  { surahId: 40, reciterId: "minsh", note: "موعظة وخشوع عميق" }
];

// --- App State ---
let currentUser = null;
let favorites = [];
let khashiaList = [];
let reelsList = [];
let currentFilter = "all";
let searchQuery = "";
let isRegisterMode = false;
// Reciters Profile, Bookmarks & Reader State
let favoriteReciters = JSON.parse(localStorage.getItem("fav_reciters") || "[]");
let followedReciters = JSON.parse(localStorage.getItem("followed_reciters") || "[]");
let bookmarks = JSON.parse(localStorage.getItem("quran_bookmarks") || "[]");
let reciterListens = JSON.parse(localStorage.getItem("reciter_listens") || "{}");
let reciterDirFilter = "all";
let reciterDirSearch = "";
let activeProfileReciterId = null;
let profileSurahSearchQuery = "";
let activeReelFilter = "all";
const surahTextCache = new Map();
let openReaderSurahId = null;
let openReaderAyahs = [];
let readerFontSize = Number(localStorage.getItem("reader_font_size") || 1.55);
// Phase 2 State: Khatmah, Playlists, Stats, Advanced Sleep
const JUZ_START_SURAH = [
  1, 2, 2, 3, 4, 4, 5, 6, 7, 8,
  9, 11, 12, 15, 17, 18, 21, 23, 25, 27,
  29, 33, 36, 39, 41, 46, 51, 58, 67, 78
];

let khatmahPlan = JSON.parse(localStorage.getItem("khatmah_plan") || "null");
let userPlaylists = JSON.parse(localStorage.getItem("user_playlists") || "[]");
let activePlaylistId = null;
let pendingTrackForPlaylist = null;

let listeningStats = JSON.parse(
  localStorage.getItem("listening_stats") ||
    JSON.stringify({ totalSeconds: 0, reciterSeconds: {}, surahCounts: {}, activityLog: [] })
);

let sleepInterval = null;
let sleepRemainingSec = 0;
let sleepEndOfTrack = false;
// Phase 2 Redesign State: Library View/Sort/Hide/Progress + Pro Player
let surahViewMode = localStorage.getItem("surah_view_mode") || "grid";
let surahSortMode = localStorage.getItem("surah_sort_mode") || "mushaf";
let hiddenSurahs = JSON.parse(localStorage.getItem("hidden_surahs") || "[]");
let surahProgressMap = JSON.parse(localStorage.getItem("surah_progress_map") || "{}");
let activeDetailSurahId = null;
let isKhashiaMode = false;
let abPointA = null;
let abPointB = null;
let isPlayerCollapsed = false;
let savedVolume = Number(localStorage.getItem("player_volume") ?? 1);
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

// ================= 1. MULTI-THEMES & APP PREFERENCES =================
const appPrefs = JSON.parse(
  localStorage.getItem("app_prefs") || JSON.stringify({ autoPlayNext: true, haptics: true })
);

function saveAppPrefs() {
  localStorage.setItem("app_prefs", JSON.stringify(appPrefs));
}

function triggerHaptic(ms = 14) {
  if (appPrefs.haptics && navigator.vibrate) navigator.vibrate(ms);
}

function applyTheme(mode) {
  document.documentElement.setAttribute("data-theme", mode);
  localStorage.setItem("site_theme", mode);
  document.querySelectorAll("[data-theme-pick]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.themePick === mode);
  });
}

applyTheme(localStorage.getItem("site_theme") || "auto");

// ================= 2. NAVIGATION TABS =================
document.querySelectorAll(".nav-btn[data-tab]").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (!btn.dataset.tab) return;
    switchTab(btn.dataset.tab);
    if (btn.dataset.tab === "home") renderHomePage();
  });
});

// ================= 3. TOAST HELPER =================
let toastTimer = null;
window.showToast = showToast;
function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add("hidden"), 3200);
}
// نافذة تأكيد بتصميم التطبيق (بدون رسالة المتصفح)
function appConfirm(message, title = "تأكيد", okLabel = "نعم") {
  return new Promise((resolve) => {
    const modal = document.getElementById("appConfirmModal");
    if (!modal) return resolve(false);

    document.getElementById("appConfirmTitle").textContent = title;
    document.getElementById("appConfirmMessage").textContent = message;
    const okBtn = document.getElementById("appConfirmOkBtn");
    const cancelBtn = document.getElementById("appConfirmCancelBtn");
    okBtn.textContent = okLabel;
    modal.classList.remove("hidden");

    const cleanup = (result) => {
      modal.classList.add("hidden");
      okBtn.onclick = null;
      cancelBtn.onclick = null;
      modal.onclick = null;
      resolve(result);
    };

    okBtn.onclick = () => cleanup(true);
    cancelBtn.onclick = () => cleanup(false);
    modal.onclick = (e) => { if (e.target === modal) cleanup(false); };
  });
}
window.appConfirm = appConfirm;
// ================= 4. AUTHENTICATION =================
const authModal = document.getElementById("authModal");
const authBtn = document.getElementById("authBtn");
const adminNavBtn = document.getElementById("adminNavBtn");
const mobileAdminNavBtn = document.getElementById("mobileAdminNavBtn");
function openAuthModal(customNote) {
  if (customNote) {
    document.getElementById("authModalNote").textContent = customNote;
  }
  authModal.classList.remove("hidden");
}

function closeAuthModal() {
  authModal.classList.add("hidden");
}



document.getElementById("closeAuthModal").addEventListener("click", closeAuthModal);
authModal.addEventListener("click", (e) => {
  if (e.target === authModal) closeAuthModal();
});

document.getElementById("toggleAuthMode").addEventListener("click", () => {
  isRegisterMode = !isRegisterMode;
  document.getElementById("authModalTitle").textContent = isRegisterMode ? "إنشاء حساب جديد" : "تسجيل الدخول";
  document.getElementById("emailAuthSubmit").textContent = isRegisterMode ? "إنشاء الحساب" : "دخول";
  document.getElementById("authNameGroup").classList.toggle("hidden", !isRegisterMode);
  document.getElementById("authName").required = isRegisterMode;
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
  const name = document.getElementById("authName").value.trim();

  try {
    if (isRegisterMode) {
      if (!name) return showToast("يرجى كتابة الاسم الكامل.");
      await registerWithEmailAndName(email, password, name);
      showToast(`أهلاً بك يا ${name}، تم إنشاء حسابك بنجاح.`);
    } else {
      await loginWithEmail(email, password);
      showToast("تم تسجيل الدخول بنجاح.");
    }
    e.target.reset();
    closeAuthModal();
  } catch (err) {
    showToast(err.message?.includes("already-in-use") ? "البريد الإلكتروني مسجل بالفعل." : "تأكد من البريد الإلكتروني وكلمة المرور.");
  }
});

subscribeAuth(async (user) => {
  currentUser = user;
  if (user) {
    // 1. تفعيل زر لوحة التحكم فوراً للأدمن (كمبيوتر وموبايل)
    const admin = isAdminUser(user);
    window.__TILAWAT_IS_ADMIN__ = admin;
    window.dispatchEvent(new CustomEvent("tilawat-admin-changed", { detail: { admin } }));
    adminNavBtn?.classList.toggle("hidden", !admin);
    mobileAdminNavBtn?.classList.toggle("hidden", !admin);
    if (admin) {
      initDashboard({ showToast, onContentUpdated: loadDynamicContent });
    }

    let profileData = {};
    try {
      profileData = await getUserProfileData(user.uid);
    } catch (err) {
      console.warn("Firestore profile fetch warning:", err);
    }

    const resolvedName = user.displayName || profileData.displayName || user.email.split("@")[0];
updateSettingsAccountUI(user, resolvedName, admin);
    favorites = profileData.favorites || [];

    if (profileData.favoriteReciters) {
      favoriteReciters = profileData.favoriteReciters;
      localStorage.setItem("fav_reciters", JSON.stringify(favoriteReciters));
    }
    if (profileData.followedReciters) {
      followedReciters = profileData.followedReciters;
      localStorage.setItem("followed_reciters", JSON.stringify(followedReciters));
    }
    if (profileData.pinnedReciterId) {
   pinnedReciterId = profileData.pinnedReciterId;
   selectedReciterId = pinnedReciterId;
   localStorage.setItem("pinned_reciter", pinnedReciterId);
   localStorage.setItem("selected_reciter", selectedReciterId);
   renderReciters();
 }
 if (Array.isArray(profileData.adhkarLog)) {
   adhkarLog = profileData.adhkarLog;
   localStorage.setItem("adhkar_log_v1", JSON.stringify(adhkarLog));
 }
 // مزامنة جدول الطاعة والمهام اليومية مع السحابة
    const localSchUpdated = Number(localStorage.getItem("tilawat_schedule_updated_v1") || 0);
    const cloudSch = profileData.scheduleData || null;
    if (cloudSch && (cloudSch.updatedAt || 0) > localSchUpdated) {
      if (typeof window.tilawatApplyCloudSchedule === "function") {
        window.tilawatApplyCloudSchedule(cloudSch);
      } else {
        if (cloudSch.config) localStorage.setItem("tilawat_schedule_config_v1", JSON.stringify(cloudSch.config));
        if (cloudSch.logs) localStorage.setItem("tilawat_schedule_logs_v1", JSON.stringify(cloudSch.logs));
        localStorage.setItem("tilawat_schedule_updated_v1", String(cloudSch.updatedAt || Date.now()));
      }
    } else if (localSchUpdated > 0 && (!cloudSch || localSchUpdated > (cloudSch.updatedAt || 0))) {
      try {
        const localCfg = JSON.parse(localStorage.getItem("tilawat_schedule_config_v1") || "null");
        const localLogs = JSON.parse(localStorage.getItem("tilawat_schedule_logs_v1") || "{}");
        if (localCfg) {
          saveUserProfileData(user.uid, {
            scheduleData: { config: localCfg, logs: localLogs, updatedAt: localSchUpdated }
          }).catch(() => {});
        }
      } catch {}
    }
 // مزامنة آخر وقوف في المصحف بين الجهاز وحساب المستخدم في Firestore
    const localBm = JSON.parse(localStorage.getItem("tilawat_mushaf_bookmark") || "null");
    const cloudBm = profileData.mushafBookmark || null;
    if (cloudBm && (!localBm || (cloudBm.savedAt || 0) > (localBm.savedAt || 0))) {
      localStorage.setItem("tilawat_mushaf_bookmark", JSON.stringify(cloudBm));
    } else if (localBm && (!cloudBm || (localBm.savedAt || 0) > (cloudBm.savedAt || 0))) {
      saveUserProfileData(user.uid, { mushafBookmark: localBm }).catch(() => {});
    }
    if (profileData.bookmarks) {
      bookmarks = profileData.bookmarks;
      localStorage.setItem("quran_bookmarks", JSON.stringify(bookmarks));
    }
    if (profileData.khatmahPlan) {
      khatmahPlan = profileData.khatmahPlan;
      localStorage.setItem("khatmah_plan", JSON.stringify(khatmahPlan));
    }
    if (profileData.userPlaylists) {
      userPlaylists = profileData.userPlaylists;
      localStorage.setItem("user_playlists", JSON.stringify(userPlaylists));
    }
    if (profileData.listeningStats) {
      listeningStats = {
        totalSeconds: Math.max(listeningStats.totalSeconds || 0, profileData.listeningStats.totalSeconds || 0),
        reciterSeconds: { ...listeningStats.reciterSeconds, ...(profileData.listeningStats.reciterSeconds || {}) },
        surahCounts: { ...listeningStats.surahCounts, ...(profileData.listeningStats.surahCounts || {}) },
        activityLog: (profileData.listeningStats.activityLog && profileData.listeningStats.activityLog.length)
          ? profileData.listeningStats.activityLog
          : listeningStats.activityLog
      };
      localStorage.setItem("listening_stats", JSON.stringify(listeningStats));
    }
  } else {
updateSettingsAccountUI(null, "", false);
    window.__TILAWAT_IS_ADMIN__ = false;
    window.dispatchEvent(new CustomEvent("tilawat-admin-changed", { detail: { admin: false } }));
    adminNavBtn?.classList.add("hidden");
    mobileAdminNavBtn?.classList.add("hidden");
    favorites = [];
  }

  renderSurahs();
  renderFavorites();
  renderBookmarks();
  renderKhatmah();
  renderPlaylists();
  renderStats();
  renderHomePage();
  renderRecitersDirectory();
  if (activeProfileReciterId) openReciterProfile(activeProfileReciterId, false);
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
const TILAWAT_SVG_RADIO_AVATAR = '<svg class="svg-avatar-art svg-radio-art" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><radialGradient id="tlRadBg" cx="35%" cy="28%" r="72%"><stop offset="0%" stop-color="#194d3c"/><stop offset="65%" stop-color="#0a241b"/><stop offset="100%" stop-color="#04110c"/></radialGradient><linearGradient id="tlRadGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff0bc"/><stop offset="50%" stop-color="#e0be74"/><stop offset="100%" stop-color="#a87c2a"/></linearGradient></defs><rect width="120" height="120" rx="60" fill="url(#tlRadBg)"/><circle cx="60" cy="60" r="54" fill="none" stroke="url(#tlRadGold)" stroke-opacity="0.35" stroke-width="1.4" stroke-dasharray="4 4"/><g fill="none" stroke="url(#tlRadGold)" stroke-linecap="round" stroke-width="2.6"><path class="rad-wave w1" d="M35 42 A34 34 0 0 0 35 78" opacity="0.9"/><path class="rad-wave w2" d="M25 32 A48 48 0 0 0 25 88" opacity="0.5"/><path class="rad-wave w1" d="M85 42 A34 34 0 0 1 85 78" opacity="0.9"/><path class="rad-wave w2" d="M95 32 A48 48 0 0 1 95 88" opacity="0.5"/></g><path d="M46 78 C46 58, 54 48, 60 40 C66 48, 74 58, 74 78 Z" fill="url(#tlRadGold)" fill-opacity="0.22" stroke="url(#tlRadGold)" stroke-width="2"/><line x1="60" y1="30" x2="60" y2="41" stroke="url(#tlRadGold)" stroke-width="2"/><circle cx="60" cy="27" r="3.4" fill="#fff0bc"/><rect x="42" y="77" width="36" height="6" rx="3" fill="url(#tlRadGold)"/></svg>';
const TILAWAT_SVG_RECITER_EMBLEM = '<svg class="svg-avatar-art svg-reciter-art" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><radialGradient id="tlRecBg" cx="30%" cy="25%" r="75%"><stop offset="0%" stop-color="#174536"/><stop offset="65%" stop-color="#091f17"/><stop offset="100%" stop-color="#040e0a"/></radialGradient><linearGradient id="tlRecGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fdf1c6"/><stop offset="55%" stop-color="#e0be74"/><stop offset="100%" stop-color="#9c7124"/></linearGradient></defs><rect width="120" height="120" rx="60" fill="url(#tlRecBg)"/><g transform="translate(60 60)" fill="none" stroke="url(#tlRecGold)" stroke-width="1.5" opacity="0.55"><rect x="-32" y="-32" width="64" height="64" rx="5"/><rect x="-32" y="-32" width="64" height="64" rx="5" transform="rotate(45)"/></g><path d="M36 74 C44 69, 53 69, 60 74 C67 69, 76 69, 84 74 L84 47 C76 42, 67 42, 60 47 C53 42, 44 42, 36 47 Z" fill="url(#tlRecGold)" fill-opacity="0.18" stroke="url(#tlRecGold)" stroke-width="2.2" stroke-linejoin="round"/><line x1="60" y1="47" x2="60" y2="74" stroke="url(#tlRecGold)" stroke-width="2"/><path d="M56 30 A7 7 0 1 0 65 38 A5.5 5.5 0 1 1 56 30 Z" fill="#fdf1c6"/></svg>';
const TILAWAT_SVG_MOSQUE_FULL_BG = '<svg class="full-mosque-svg" viewBox="0 0 900 700" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><radialGradient id="fpGlowTop" cx="50%" cy="18%" r="52%"><stop offset="0%" stop-color="#e7c980" stop-opacity="0.28"/><stop offset="50%" stop-color="#10b981" stop-opacity="0.10"/><stop offset="100%" stop-color="#04100b" stop-opacity="0"/></radialGradient><linearGradient id="fpArchGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e7c980" stop-opacity="0.26"/><stop offset="65%" stop-color="#0f3d2e" stop-opacity="0.24"/><stop offset="100%" stop-color="#04100b" stop-opacity="0.72"/></linearGradient><linearGradient id="fpGoldLine" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#e0be74" stop-opacity="0"/><stop offset="50%" stop-color="#f3d999" stop-opacity="0.5"/><stop offset="100%" stop-color="#e0be74" stop-opacity="0"/></linearGradient></defs><rect width="900" height="700" fill="url(#fpGlowTop)"/><g class="fp-stars" fill="#f7e3ab"><circle cx="120" cy="92" r="1.8" opacity="0.75"/><circle cx="245" cy="64" r="1.3" opacity="0.55"/><circle cx="340" cy="118" r="1.5" opacity="0.65"/><circle cx="580" cy="78" r="1.4" opacity="0.6"/><circle cx="710" cy="110" r="1.9" opacity="0.8"/><circle cx="805" cy="68" r="1.3" opacity="0.5"/><path d="M168 62 A24 24 0 1 0 192 94 A18 18 0 1 1 168 62 Z" opacity="0.68"/></g><g fill="none" stroke="#e0be74" stroke-opacity="0.12" stroke-width="1.2"><path d="M110 700 L110 290 C110 155, 290 70, 450 28 C610 70, 790 155, 790 290 L790 700"/><path d="M148 700 L148 308 C148 192, 305 112, 450 72 C595 112, 752 192, 752 308 L752 700"/></g><g fill="url(#fpArchGrad)" stroke="#e0be74" stroke-opacity="0.26" stroke-width="1.3"><rect x="76" y="345" width="24" height="355"/><path d="M70 345 L88 286 L106 345 Z"/><line x1="88" y1="264" x2="88" y2="286"/><circle cx="88" cy="260" r="3.5" fill="#f3d999" fill-opacity="0.6"/><rect x="800" y="345" width="24" height="355"/><path d="M794 345 L812 286 L830 345 Z"/><line x1="812" y1="264" x2="812" y2="286"/><circle cx="812" cy="260" r="3.5" fill="#f3d999" fill-opacity="0.6"/><path d="M150 545 C150 455, 215 422, 260 398 C305 422, 370 455, 370 545 Z" opacity="0.82"/><path d="M530 545 C530 455, 595 422, 640 398 C685 422, 750 455, 750 545 Z" opacity="0.82"/><path d="M270 545 C270 402, 378 348, 450 295 C522 348, 630 402, 630 545 Z"/><line x1="450" y1="265" x2="450" y2="296"/><path d="M446 254 A8 8 0 1 0 456 264 A6.5 6.5 0 1 1 446 254 Z" fill="#f7e3ab" stroke="none"/><rect x="0" y="545" width="900" height="155" fill="#04100b" fill-opacity="0.72" stroke="none"/><line x1="60" y1="545" x2="840" y2="545" stroke="url(#fpGoldLine)" stroke-width="1.5"/></g></svg>';
const TILAWAT_SVG_PLAY_MINI = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.14v14l11-7-11-7z"/></svg>';
const TILAWAT_SVG_PAUSE_MINI = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4.2" height="14" rx="1.4"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.4"/></svg>';
function svgToDataUri(svgStr) { return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgStr); }
function buildAvatarHtml(reciter, sizeClass = "", options = {}) {
  const isRadio = Boolean(options.isRadio || reciter?.isRadio);
  if (isRadio) {
    return `<div class="avatar-circle avatar-svg-radio ${sizeClass}">${TILAWAT_SVG_RADIO_AVATAR}</div>`;
  }
  const safeAvatar = reciter?.avatar && reciter.avatar !== "ahm.jpg" ? reciter.avatar : "";
  const safeName = escapeSafe(reciter?.name || "منصة تلاوات");
  return `
    <div class="avatar-circle ${sizeClass}">
      ${safeAvatar ? `<img src="${safeAvatar}" alt="${safeName}" onerror="this.remove()" />` : ""}
      <span class="avatar-svg-fallback" aria-hidden="true">${TILAWAT_SVG_RECITER_EMBLEM}</span>
    </div>`;
}
function renderReciters() {
  const bar = document.getElementById("recitersBar");
  const active = getActiveReciter();
  document.getElementById("activeReciterSubtitle").textContent = `${active.name} • ${active.style}`;

  bar.innerHTML = getOrderedReciters()
    .map((r) => {
      const isPinned = r.id === pinnedReciterId;
      const isAdmFeat = r.id === adminFeaturedReciterId;
      return `
      <div class="reciter-chip ${r.id === selectedReciterId ? "active" : ""} ${isPinned ? "is-pinned" : ""} ${isAdmFeat ? "is-admin-featured" : ""}" data-reciter="${r.id}" role="button" tabindex="0">
        ${buildAvatarHtml(r, "avatar-sm")}
        <div>
          <div class="reciter-name">${isAdmFeat ? "⭐ " : ""}${r.short}</div>
          <div class="reciter-style">${r.style}</div>
        </div>
        ${isReciterPhotoAdmin() ? `<button type="button" class="adm-chip-cam-btn" data-admin-upload-avatar="${r.id}" title="رفع صورة لـ ${r.short}">${CAMERA_BTN_SVG}</button>` : ""}
        <button class="pin-chip-btn ${isPinned ? "pinned" : ""}" data-pin-reciter="${r.id}" title="${isPinned ? "إلغاء التثبيت" : "تثبيت كقارئ أول"}">📌</button>
      </div>`;
    })
    .join("");

  bar.querySelectorAll("[data-admin-upload-avatar]").forEach((camBtn) => {
    camBtn.addEventListener("click", (e) => { e.stopPropagation(); triggerAdminUploadReciterPhoto(camBtn.dataset.adminUploadAvatar); });
  });

  bar.querySelectorAll("[data-pin-reciter]").forEach((pinBtn) => {
    pinBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      togglePinReciter(pinBtn.dataset.pinReciter);
    });
  });

  bar.querySelectorAll("[data-reciter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedReciterId = btn.dataset.reciter;
      localStorage.setItem("selected_reciter", selectedReciterId);
      renderReciters();
      if (isKhashiaMode) {
        renderKhashia();
      } else {
        renderSurahs();
        renderFavorites();
      }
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
  grid.classList.toggle("list-view", surahViewMode === "list");

  // شريط السور المخفية مؤقتاً
  const hiddenBar = document.getElementById("hiddenSurahsBar");
  if (hiddenBar) {
    if (hiddenSurahs.length) {
      hiddenBar.classList.remove("hidden");
      document.getElementById("hiddenSurahsText").textContent = `تم إخفاء ${hiddenSurahs.length} سورة مؤقتاً`;
    } else {
      hiddenBar.classList.add("hidden");
    }
  }

  const activeRecForSurahs = getActiveReciter();
  let filtered = SURAHS.filter((s) => {
    if (hiddenSurahs.includes(s.id)) return false;
    if (!isSurahAvailableForReciter(activeRecForSurahs, s.id)) return false;
    const matchesFilter = currentFilter === "all" || s.type === currentFilter;
    const matchesSearch =
      !searchQuery ||
      s.name.includes(searchQuery) ||
      String(s.id) === searchQuery;
    return matchesFilter && matchesSearch;
  });

  if (surahSortMode === "alpha") {
    filtered = [...filtered].sort((a, b) => a.name.localeCompare(b.name, "ar"));
  } else {
    filtered = [...filtered].sort((a, b) => a.id - b.id);
  }

  if (!filtered.length) {
    grid.innerHTML = `<p class="empty-state">لا توجد سورة مطابقة للبحث أو الفلتر الحالي.</p>`;
    return;
  }

  const activeTrack = currentPlaylist[currentTrackIndex];
grid.innerHTML = filtered
    .map((s) => {
      const isFav = favorites.includes(s.id);
      const isOffline = Boolean(offlineTracksMap[`surah-${selectedReciterId}-${s.id}`]);
      const isPlaying = activeTrack && activeTrack.trackKey === `surah-${selectedReciterId}-${s.id}`;
      const prog = surahProgressMap[s.id];
      const pct = prog && prog.percent ? Math.min(100, Math.round(prog.percent)) : 0;
      const typeIcon = s.type === "مكية" ? "مكية" : "مدنية";

      return `
      <div class="surah-card ${isPlaying ? "playing" : ""}">
        <div class="surah-card-top">
          <div class="surah-main" data-open-surah-detail="${s.id}" title="اضغط لعرض معلومات السورة وجميع القراء">
            <div class="surah-emblem">
              <span class="surah-emblem-num">${s.id}</span>
              <span class="surah-emblem-type">${typeIcon}</span>
            </div>
            <div>
              <div class="surah-name">سورة ${s.name}</div>
              <div class="surah-meta">${s.ayahs} آية • اضغط لكل القراء</div>
            </div>
          </div>

          <div class="card-actions">
            <button class="surah-action-play" data-play-surah="${s.id}" title="تشغيل فوري">▶ تشغيل</button>
            <button class="mini-btn" data-read-surah="${s.id}" title="قراءة">📖</button>
            <button class="mini-btn ${isFav ? "fav-active" : ""}" data-fav-surah="${s.id}" title="المفضلة">${isFav ? "♥" : "♡"}</button>
            <button class="mini-btn" data-add-pl-surah="${s.id}" title="إضافة لقائمة">+</button>
            <button class="mini-btn ${isOffline ? "offline-saved" : ""}" data-dl-surah="${s.id}" title="${isOffline ? "محفوظة أوفلاين ✓" : "حفظ للتشغيل أوفلاين"}">${isOffline ? "✓" : "↓"}</button>
            <button class="mini-btn hide-btn" data-hide-surah="${s.id}" title="إخفاء مؤقت">✕</button>
          </div>
        </div>

        ${
          pct > 0
            ? `<div class="surah-progress-wrap">
                 <div class="surah-progress-track">
                   <div class="surah-progress-fill" data-surah-prog="${s.id}" style="width:${pct}%"></div>
                 </div>
                 <span class="surah-progress-label">${pct}%</span>
               </div>`
            : ""
        }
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

function bindSurahCardEvents(container, customReciter = null) {
  container.querySelectorAll("[data-play-surah]").forEach((el) => {
    el.addEventListener("click", () => {
      const id = Number(el.dataset.playSurah);
const reciter = customReciter || getActiveReciter();
      const quranQueue = SURAHS.map((s) => ({
        trackKey: `surah-${reciter.id}-${s.id}`,
        reciterId: reciter.id,
        reciterName: reciter.name,
        surahId: s.id,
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
    btn.addEventListener("click", async () => {
      const reciter = customReciter || getActiveReciter();
      const s = SURAHS.find((item) => item.id === Number(btn.dataset.dlSurah));
      if (!s) return;
      const track = buildSurahTrack(s.id, reciter);
      if (track) await saveTrackOffline(track, btn);
    });
  });
  container.querySelectorAll("[data-read-surah]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.readSurah);
      openSurahReader(id, customReciter || getActiveReciter());
    });
  });
  container.querySelectorAll("[data-add-pl-surah]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.addPlSurah);
      const s = SURAHS.find((item) => item.id === id);
      const reciter = customReciter || getActiveReciter();
      if (!s) return;
      openAddToPlaylistModal({
        trackKey: `surah-${reciter.id}-${s.id}`,
        surahId: s.id,
        reciterId: reciter.id,
        reciterName: reciter.name,
        title: `سورة ${s.name}`,
        subtitle: `${reciter.style} • ${reciter.name}`,
        audioUrl: getSurahAudioUrl(s.id, reciter),
        filename: `${reciter.short}_سورة_${s.name}.mp3`
      });
    });
  });
  container.querySelectorAll("[data-open-surah-detail]").forEach((el) => {
    el.addEventListener("click", () => openSurahDetail(Number(el.dataset.openSurahDetail)));
  });

  container.querySelectorAll("[data-hide-surah]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.hideSurah);
      if (!hiddenSurahs.includes(id)) {
        hiddenSurahs.push(id);
        localStorage.setItem("hidden_surahs", JSON.stringify(hiddenSurahs));
        renderSurahs();
        showToast("تم إخفاء السورة مؤقتاً، يمكنك إظهارها في أي وقت.");
      }
    });
  });
}

// Search & Filter Listeners
document.getElementById("surahSearch").addEventListener("input", (e) => {
  searchQuery = e.target.value.trim();
  renderSurahs();
});

document.querySelectorAll("#quranTypeFilters .pill").forEach((pill) => {
  pill.addEventListener("click", () => {
    document.querySelectorAll("#quranTypeFilters .pill").forEach((p) => p.classList.remove("active"));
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
    try {
      const customRecs = await fetchCustomReciters();
      if (RECITERS.length > DEFAULT_RECITERS_COUNT) RECITERS.length = DEFAULT_RECITERS_COUNT;
      (customRecs || []).forEach((cr) => {
        if (cr && cr.id && !RECITERS.some((r) => r && r.id === cr.id)) RECITERS.push(cr);
      });
      syncCustomRecitersUI();
    } catch (e) {
      console.warn("Custom reciters load warning:", e);
    }
    window.__TILAWAT_SYNC_KHASHIA_POOL__ = function syncGlobalKhashiaPool(notifyEvent = true) {
      const arcAll = window.TilawatKhashiaArchive?.getAllLoadedItems?.(RECITERS) || [];
      const seen = new Set();
      const merged = [];
      (khashiaList || []).forEach((k) => {
        if (k && k.audioUrl && !seen.has(k.audioUrl)) { seen.add(k.audioUrl); merged.push(k); }
      });
      arcAll.forEach((k) => {
        if (k && k.audioUrl && !seen.has(k.audioUrl)) { seen.add(k.audioUrl); merged.push(k); }
      });
      window.__TILAWAT_KHASHIA_LIST__ = merged;
      if (notifyEvent) {
        window.dispatchEvent(new CustomEvent("tilawat-khashia-ready", { detail: { list: merged } }));
      }
      return merged;
    };
    window.__TILAWAT_SYNC_KHASHIA_POOL__(true);
    setTimeout(() => { window.TilawatKhashiaArchive?.preloadAllInBackground?.(RECITERS); }, 450);
    renderKhashia();
    renderReels();
    renderHomePage();
if (window._pendingDirectReels && reelsList.length) {
      window._pendingDirectReels = false;
      launchReelsDirectly("random");
    }
    if (!window._reelsRealtimeBound) {
      window._reelsRealtimeBound = true;
      subscribeReelsRealtime((liveReels) => {
        reelsList = liveReels;
        if (reelsViewerModal?.classList.contains("hidden")) {
          renderReels();
        }
        syncOpenReelsViewerCounts();
        if (window._pendingDirectReels && reelsList.length) {
          window._pendingDirectReels = false;
          launchReelsDirectly("random");
        }
      });
    }
  } catch (err) {
    document.getElementById("khashiaGrid").innerHTML = `<p class="empty-state">تأكد من تفعيل Firestore وقواعد القراءة.</p>`;
    document.getElementById("reelsGrid").innerHTML = `<p class="empty-state">تأكد من تفعيل Firestore وقواعد القراءة.</p>`;
  }
}

function setKhashiaMode(active) {
  isKhashiaMode = active;
  const controls = document.querySelector("#quranLibraryView .library-controls");
  const resumeBar = document.getElementById("resumeBar");
  const hiddenBar = document.getElementById("hiddenSurahsBar");
  const surahGrid = document.getElementById("surahGrid");
  const khashiaView = document.getElementById("quranKhashiaView");

  controls?.classList.toggle("hidden", active);
  surahGrid?.classList.toggle("hidden", active);
  khashiaView?.classList.toggle("hidden", !active);

  if (active) {
    resumeBar?.classList.add("hidden");
    hiddenBar?.classList.add("hidden");
    renderKhashia();
  } else {
    renderResumeBar();
    renderSurahs();
  }
}

document.getElementById("toggleKhashiaModeBtn")?.addEventListener("click", () => setKhashiaMode(true));
document.getElementById("backToMushafBtn")?.addEventListener("click", () => setKhashiaMode(false));

let khashiaArchiveSearch = "";
let khashiaVisibleLimit = 24;
let khashiaLastReciterId = "";

function renderKhashia() {
  const grid = document.getElementById("khashiaGrid");
  if (!grid) return;

  const reciter = getActiveReciter();
  if (khashiaLastReciterId !== reciter.id) {
    khashiaLastReciterId = reciter.id;
    khashiaVisibleLimit = 24;
    khashiaArchiveSearch = "";
  }

  // جلب أرشيف التلاوات الخاشعة الحقيقي لهذا القارئ من Archive.org تلقائياً عند الطلب
  const khArc = window.TilawatKhashiaArchive;
  const hasArc = Boolean(khArc?.hasArchive?.(reciter.id));
  if (hasArc && !(khArc.getSync(reciter).length)) {
    khArc.ensureLoaded(reciter).catch(() => {});
  }
  const loadingArc = Boolean(hasArc && khArc?.isLoading?.(reciter.id));

  // شريط التبديل السريع بين قراء التلاوات الخاشعة الـ 24 + بحث فوري
  const khView = document.getElementById("quranKhashiaView");
  let toolbar = document.getElementById("khashiaArchiveToolbar");
  if (khView && !toolbar) {
    toolbar = document.createElement("div");
    toolbar.id = "khashiaArchiveToolbar";
    toolbar.style.cssText = "display:flex;flex-direction:column;gap:8px;margin-bottom:12px;";
    grid.parentNode.insertBefore(toolbar, grid);
  }
  if (toolbar && khArc) {
    const supIds = khArc.getSupportedReciterIds ? khArc.getSupportedReciterIds() : [];
    const supRecs = supIds.map((id) => RECITERS.find((r) => r.id === id)).filter(Boolean);
    toolbar.innerHTML =
      '<div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:4px;scrollbar-width:none;">' +
        supRecs.map((r) =>
          `<button type="button" class="chip-btn ${r.id === reciter.id ? "active" : ""}" data-kh-switch-rec="${r.id}" style="flex-shrink:0;white-space:nowrap;font-size:12px;padding:6px 11px;">🎙️ ${escapeSafe(r.short || r.name)}</button>`
        ).join("") +
      '</div>' +
      '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">' +
        `<input type="search" id="khashiaSearchInp" class="input-search" style="flex:1;min-width:180px;" value="${escapeSafe(khashiaArchiveSearch)}" placeholder="ابحث باسم السورة أو التلاوة الخاشعة..." autocomplete="off" />` +
        (hasArc ? '<button type="button" class="btn-outline" id="khashiaRefreshArcBtn" style="white-space:nowrap;padding:8px 12px;font-size:12px;">↻ تحديث الأرشيف</button>' : '') +
      '</div>';

    toolbar.querySelectorAll("[data-kh-switch-rec]").forEach((b) => {
      b.onclick = () => {
        const rid = b.dataset.khSwitchRec;
        if (rid && rid !== selectedReciterId) {
          selectedReciterId = rid;
          localStorage.setItem("selected_reciter_v1", rid);
          renderReciterChips?.();
        }
        renderKhashia();
      };
    });
    const sInp = document.getElementById("khashiaSearchInp");
    if (sInp) {
      sInp.oninput = (e) => {
        khashiaArchiveSearch = e.target.value;
        khashiaVisibleLimit = 24;
        const pos = sInp.selectionStart || khashiaArchiveSearch.length;
        renderKhashia();
        const fresh = document.getElementById("khashiaSearchInp");
        if (fresh) { fresh.focus(); try { fresh.setSelectionRange(pos, pos); } catch {} }
      };
    }
    document.getElementById("khashiaRefreshArcBtn")?.addEventListener("click", () => {
      khArc.ensureLoaded(reciter, true).catch(() => {});
      renderKhashia();
    });
  }

  const allForReciter = getReciterKhashia(reciter);
  const qL = khashiaArchiveSearch.trim().toLowerCase();
  const filtered = qL
    ? allForReciter.filter((k) => ((k.title || "") + " " + (k.subtitle || "")).toLowerCase().includes(qL))
    : allForReciter;

  const heading = document.getElementById("khashiaReciterHeading");
  const sub = document.getElementById("khashiaReciterSub");
  if (heading) heading.textContent = `تلاوات خاشعة • ${reciter.name}`;
  if (sub) {
    sub.textContent = filtered.length
      ? `${filtered.length} تلاوة خاشعة متاحة (تشغيل مباشر + تحميل أوفلاين)`
      : (loadingArc ? `⏳ جاري جلب التلاوات الخاشعة لـ ${reciter.name} من الأرشيف...` : "اختر قارئاً من الشريط بالأعلى أو أضف تلاوات من لوحة التحكم");
  }

  if (!filtered.length) {
    grid.innerHTML = loadingArc
      ? `<p class="empty-state" style="color:var(--gold);">⏳ جاري تحميل التلاوات الخاشعة لـ ${escapeSafe(reciter.name)} من Archive.org...</p>`
      : `<p class="empty-state">لا توجد تلاوات خاشعة مطابقة لـ ${escapeSafe(reciter.name)} حالياً — اختر أي قارئ من شريط «قراء التلاوات الخاشعة» بالأعلى (24 قارئاً جاهزاً).</p>`;
    return;
  }

  const shown = filtered.slice(0, khashiaVisibleLimit);
  const fallbackImg = reciter.avatar || "./assets/icon-192.png";

  grid.innerHTML = shown
    .map(
      (item, idx) => `
      <article class="khashia-card">
        <img class="khashia-cover" src="${escapeSafe(item.coverUrl || fallbackImg)}" onerror="this.onerror=null;this.src='./assets/icon-192.png';" alt="${escapeSafe(item.title)}" loading="lazy" />
        <div class="khashia-body">
          <div>
            <div class="surah-name">${escapeSafe(item.title)}</div>
            <div class="surah-meta">${escapeSafe(item.subtitle || reciter.name)}</div>
          </div>
          <div class="khashia-actions">
            <button class="btn-primary" data-play-khashia="${idx}">استماع ▶</button>
            <button class="btn-outline" data-dl-khashia="${idx}">تحميل ↓</button>
            <button class="btn-outline" data-add-pl-khashia="${idx}" title="إضافة لقائمة تشغيل">+</button>
          </div>
        </div>
      </article>`
    )
    .join("") + (filtered.length > shown.length
      ? `<div style="grid-column:1/-1;text-align:center;padding:12px 0;"><button type="button" class="btn-primary" id="btnLoadMoreKhashia" style="padding:10px 24px;">عرض المزيد من التلاوات (${shown.length} / ${filtered.length}) ↓</button></div>`
      : "");

  document.getElementById("btnLoadMoreKhashia")?.addEventListener("click", () => {
    khashiaVisibleLimit += 30;
    renderKhashia();
  });

  grid.querySelectorAll("[data-play-khashia]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const queue = shown.map((k) => ({
        trackKey: `khashia-${k.id}`,
        reciterId: reciter.id,
        reciterName: reciter.name,
        title: k.title,
        subtitle: k.subtitle || reciter.name,
        audioUrl: k.audioUrl,
        filename: `${k.title}.mp3`
      }));
      playQueue(queue, Number(btn.dataset.playKhashia));
    });
  });

  grid.querySelectorAll("[data-dl-khashia]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const k = shown[Number(btn.dataset.dlKhashia)];
      saveTrackOffline({
        trackKey: `khashia-${k.id}`,
        reciterId: reciter.id,
        reciterName: reciter.name,
        title: k.title,
        subtitle: k.subtitle || reciter.name,
        audioUrl: k.audioUrl,
        filename: `${k.title}.mp3`
      }, btn);
    });
  });

  grid.querySelectorAll("[data-add-pl-khashia]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const k = shown[Number(btn.dataset.addPlKhashia)];
      openAddToPlaylistModal({
        trackKey: `khashia-${k.id}`,
        reciterId: reciter.id,
        reciterName: reciter.name,
        title: k.title,
        subtitle: k.subtitle || reciter.name,
        audioUrl: k.audioUrl,
        filename: `${k.title}.mp3`
      });
    });
  });
}

window.addEventListener("tilawat-khashia-archive-ready", (ev) => {
  const rid = ev?.detail?.reciterId;
  try { if (typeof window.__TILAWAT_SYNC_KHASHIA_POOL__ === "function") window.__TILAWAT_SYNC_KHASHIA_POOL__(true); } catch {}
  try { if (isKhashiaMode && (!rid || rid === "*" || selectedReciterId === rid)) renderKhashia(); } catch {}
  try { if (rid && typeof activeProfileReciterId !== "undefined" && (rid === "*" || activeProfileReciterId === rid)) openReciterProfile(activeProfileReciterId, false); } catch {}
  try { renderRecitersDirectory(); } catch {}
});

let displayedReels = [];
let activeViewerReelId = null;
let reelCommentsUnsub = null;
const pendingHeartsMap = new Map();
const heartFlushTimers = new Map();

// تخزين إعجابات المستخدم العادي محلياً
let userLikedReels = JSON.parse(localStorage.getItem("user_liked_reels_v1") || "[]");

function isReelLiked(reelId) {
  return userLikedReels.includes(reelId);
}

function sendHeartDelta(reelId, delta) {
  pendingHeartsMap.set(reelId, (pendingHeartsMap.get(reelId) || 0) + delta);
  clearTimeout(heartFlushTimers.get(reelId));
  heartFlushTimers.set(
    reelId,
    setTimeout(async () => {
      const d = pendingHeartsMap.get(reelId) || 0;
      if (d === 0) return;
      pendingHeartsMap.set(reelId, 0);
      try {
        await incrementReelHearts(reelId, d);
      } catch (e) {
        console.warn("Heart sync error:", e);
      }
    }, 450)
  );
}

function queueHeartIncrement(reelId, heartBtn, slideEl, tapX, tapY) {
  const isAdmin = isAdminUser(currentUser);
  const target = reelsList.find((r) => r.id === reelId);

  // 1. حساب المشرف فقط (Admin): ضغط متواصل لا نهائي وقلوب طائرة متفجرة
  if (isAdmin) {
    if (target) target.hearts = (target.hearts || 0) + 1;
    document.querySelectorAll(`[data-heart-count="${reelId}"]`).forEach((el) => {
      el.textContent = target ? target.hearts : Number(el.textContent || 0) + 1;
    });

    if (heartBtn) {
      heartBtn.classList.add("is-liked", "heart-pop");
      clearTimeout(heartBtn._popT);
      heartBtn._popT = setTimeout(() => heartBtn.classList.remove("heart-pop"), 200);
    }
    if (slideEl) spawnFloatingHeart(slideEl, tapX, tapY);
    if (typeof triggerHaptic === "function") triggerHaptic(12);
    sendHeartDelta(reelId, 1);
    return;
  }

  // 2. المستخدم العادي: ضغطة واحدة فقط (أبيض <-> أحمر)
  const alreadyLiked = isReelLiked(reelId);

  if (alreadyLiked) {
    // إلغاء الإعجاب
    userLikedReels = userLikedReels.filter((id) => id !== reelId);
    localStorage.setItem("user_liked_reels_v1", JSON.stringify(userLikedReels));

    if (target) target.hearts = Math.max(0, (target.hearts || 1) - 1);
    document.querySelectorAll(`[data-heart-count="${reelId}"]`).forEach((el) => {
      el.textContent = target ? target.hearts : Math.max(0, Number(el.textContent || 1) - 1);
    });

    document.querySelectorAll(`[data-rv-heart="${reelId}"]`).forEach((btn) => {
      btn.classList.remove("is-liked");
    });
    if (typeof triggerHaptic === "function") triggerHaptic(8);
    sendHeartDelta(reelId, -1);
  } else {
    // تسجيل إعجاب جديد
    userLikedReels.push(reelId);
    localStorage.setItem("user_liked_reels_v1", JSON.stringify(userLikedReels));

    if (target) target.hearts = (target.hearts || 0) + 1;
    document.querySelectorAll(`[data-heart-count="${reelId}"]`).forEach((el) => {
      el.textContent = target ? target.hearts : Number(el.textContent || 0) + 1;
    });

    document.querySelectorAll(`[data-rv-heart="${reelId}"]`).forEach((btn) => {
      btn.classList.add("is-liked", "heart-pop");
      setTimeout(() => btn.classList.remove("heart-pop"), 220);
    });

    if (slideEl) spawnFloatingHeart(slideEl, tapX, tapY);
    if (typeof triggerHaptic === "function") triggerHaptic(18);
    sendHeartDelta(reelId, 1);
  }
}

function spawnFloatingHeart(container, x, y) {
  const h = document.createElement("span");
  h.className = "floating-heart";
  h.textContent = "❤";
  const rect = container.getBoundingClientRect();
  const posX = x !== undefined ? x - rect.left : rect.width * (0.35 + Math.random() * 0.3);
  const posY = y !== undefined ? y - rect.top : rect.height * 0.62;
  h.style.left = `${posX}px`;
  h.style.top = `${posY}px`;
  h.style.setProperty("--rot", `${Math.round((Math.random() - 0.5) * 34)}deg`);
  h.style.setProperty("--drift", `${Math.round((Math.random() - 0.5) * 90)}px`);
  container.appendChild(h);
  setTimeout(() => h.remove(), 980);
}

function syncOpenReelsViewerCounts() {
  reelsList.forEach((r) => {
    document.querySelectorAll(`[data-heart-count="${r.id}"]`).forEach((el) => {
      el.textContent = r.hearts || 0;
    });
    document.querySelectorAll(`[data-comment-count="${r.id}"]`).forEach((el) => {
      el.textContent = r.commentsCount || 0;
    });
  });
}

async function shareReelAsFile(reel, triggerBtn = null) {
  if (!reel || !reel.videoUrl) return;
  const cache = (window._reelFileCache ||= new Map());

  if (cache.has(reel.videoUrl)) {
    const cachedFile = cache.get(reel.videoUrl);
    if (navigator.canShare && navigator.canShare({ files: [cachedFile] })) {
      try {
        await navigator.share({ files: [cachedFile] });
      } catch (err) {
        if (err.name !== "AbortError") showToast("تعذرت المشاركة، جرب مرة أخرى.");
      }
    } else {
      showToast("مشاركة الفيديو المباشرة تعمل على الموبايل، استخدم التنزيل على الكمبيوتر.");
    }
    return;
  }

  showToast("جاري تجهيز الفيديو للمشاركة...");
  if (triggerBtn) triggerBtn.disabled = true;
  try {
    const optimizedUrl =
      reel.videoUrl.includes("res.cloudinary.com") && reel.videoUrl.includes("/video/upload/")
        ? reel.videoUrl.replace("/video/upload/", "/video/upload/f_mp4,vc_h264,ac_aac,q_auto:good,w_720/")
        : reel.videoUrl;
    let res = await fetch(optimizedUrl, { mode: "cors" });
    if (!res.ok) res = await fetch(reel.videoUrl, { mode: "cors" });
    const blob = await res.blob();
    const file = new File([blob], "tilawat_reel.mp4", { type: "video/mp4" });
    cache.set(reel.videoUrl, file);

    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
      } catch (e) {
        if (e.name !== "AbortError") showToast("الفيديو جاهز! اضغط مشاركة مرة أخرى الآن.");
      }
    } else {
      showToast("المشاركة المباشرة كفيديو مدعومة على الموبايل فقط.");
    }
  } catch {
    showToast("تعذر تجهيز الفيديو.");
  } finally {
    if (triggerBtn) triggerBtn.disabled = false;
  }
}

function renderReels() {
  const grid = document.getElementById("reelsGrid");
  if (!grid) return;
  if (!reelsList.length) {
    grid.innerHTML = `<p class="empty-state">لم يتم إضافة فيديوهات ريلز بعد.</p>`;
    return;
  }

  let displayed = [...reelsList];
  if (activeReelFilter === "random") {
    displayed = displayed.sort(() => Math.random() - 0.5);
  } else if (activeReelFilter !== "all") {
    displayed = displayed.filter(
      (r) => r.reciter === activeReelFilter || (r.title && r.title.includes(activeReelFilter))
    );
  }
  displayedReels = displayed;

  if (!displayed.length) {
    grid.innerHTML = `<p class="empty-state">لا توجد فيديوهات ريلز لهذا القارئ حالياً.</p>`;
    return;
  }

  grid.innerHTML = displayed
    .map(
      (item, idx) => `
      <article class="reel-card" data-open-reel="${idx}">
        <div class="reel-thumb-wrap">
          <video class="reel-video" src="${item.videoUrl}" muted playsinline preload="metadata"></video>
          <div class="reel-play-badge"><span>▶</span></div>
          <div class="reel-card-stats">
            <span class="reel-stat-chip">❤ <b data-heart-count="${item.id}">${item.hearts || 0}</b></span>
            <span class="reel-stat-chip">💬 <b data-comment-count="${item.id}">${item.commentsCount || 0}</b></span>
          </div>
        </div>
        <div class="reel-footer">
          <div>
            <div class="reel-title">${escapeSafe(item.title)}</div>
            <div class="surah-meta">${escapeSafe(item.reciter || "تلاوة مختارة")}</div>
          </div>
          <button class="icon-btn round-icon-btn" data-card-reel-opts="${idx}" title="خيارات">⋮</button>
        </div>
      </article>`
    )
    .join("");

  grid.querySelectorAll("[data-open-reel]").forEach((card) => {
    card.addEventListener("click", (e) => {
      if (e.target.closest("[data-card-reel-opts]")) return;
      openReelsViewer(Number(card.dataset.openReel));
    });
  });
grid.querySelectorAll("video.reel-video").forEach((vid) => {
    const applyRatio = () => {
      if (!vid.videoWidth || !vid.videoHeight) return;
      vid.style.aspectRatio = `${vid.videoWidth} / ${vid.videoHeight}`;
    };
    if (vid.readyState >= 1) applyRatio();
    else vid.addEventListener("loadedmetadata", applyRatio, { once: true });
  });
  grid.querySelectorAll("[data-card-reel-opts]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const reel = displayedReels[Number(btn.dataset.cardReelOpts)];
      if (reel) openReelOptions(reel);
    });
  });
}

// --- Fullscreen TikTok-Style Reels Viewer ---
const reelsViewerModal = document.getElementById("reelsViewerModal");
const reelsSnapFeed = document.getElementById("reelsSnapFeed");
let reelsObserver = null;

function openReelsViewer(startIndex = 0) {
  if (!displayedReels.length || !reelsViewerModal || !reelsSnapFeed) return;
  audioEl.pause();
  document.body.style.overflow = "hidden";
  reelsViewerModal.classList.remove("hidden");

  reelsSnapFeed.innerHTML = displayedReels
    .map(
      (item, idx) => `
      <div class="rv-slide" data-rv-idx="${idx}" data-rv-id="${item.id}">
        <video class="rv-video" src="${item.videoUrl}" loop playsinline preload="metadata"></video>
        <div class="rv-pause-indicator">▶</div>
        <div class="rv-gradient-bottom"></div>

        <div class="rv-meta">
          <span class="rv-meta-reciter">${escapeSafe(item.reciter || "تلاوة مختارة")}</span>
          <div class="rv-meta-title">${escapeSafe(item.title)}</div>
        </div>

        <div class="rv-actions">
<button class="rv-action-btn ${isReelLiked(item.id) ? "is-liked" : ""}" data-rv-heart="${item.id}" title="إعجاب">
            <span class="rv-action-circle">
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
            </span>
            <span data-heart-count="${item.id}">${item.hearts || 0}</span>
          </button>

          <button class="rv-action-btn" data-rv-comments="${item.id}" title="التعليقات">
            <span class="rv-action-circle">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
            </span>
            <span data-comment-count="${item.id}">${item.commentsCount || 0}</span>
          </button>

          <button class="rv-action-btn" data-rv-share="${idx}" title="مشاركة">
            <span class="rv-action-circle">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
            </span>
            <span>مشاركة</span>
          </button>

          <button class="rv-action-btn" data-rv-more="${idx}" title="المزيد">
            <span class="rv-action-circle">
              <svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="12" cy="19" r="1.9"/></svg>
            </span>
          </button>
        </div>
      </div>`
    )
    .join("");

  // ربط أحداث كل شريحة (ضغطة للإيقاف/التشغيل + ضغطتين لقلب طائر)
reelsSnapFeed.querySelectorAll(".rv-slide").forEach((slide) => {
    const vid = slide.querySelector("video");
    const reelId = slide.dataset.rvId;
    let lastTap = 0;

    const detectOrientation = () => {
      if (!vid.videoWidth || !vid.videoHeight) return;
      const isLandscape = vid.videoWidth > vid.videoHeight;
      slide.classList.toggle("is-landscape", isLandscape);
      slide.classList.toggle("is-portrait", !isLandscape);
    };
    if (vid.readyState >= 1) detectOrientation();
    else vid.addEventListener("loadedmetadata", detectOrientation, { once: true });

    vid.addEventListener("click", (e) => {
      const now = Date.now();
      if (now - lastTap < 280) {
        const heartBtn = slide.querySelector(`[data-rv-heart="${reelId}"]`);
        queueHeartIncrement(reelId, heartBtn, slide, e.clientX, e.clientY);
      } else {
        if (vid.paused) {
          vid.play().catch(() => {});
          slide.classList.remove("is-paused");
        } else {
          vid.pause();
          slide.classList.add("is-paused");
        }
      }
      lastTap = now;
    });
  });

  reelsSnapFeed.querySelectorAll("[data-rv-heart]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const slide = btn.closest(".rv-slide");
      queueHeartIncrement(btn.dataset.rvHeart, btn, slide);
    });
  });

  reelsSnapFeed.querySelectorAll("[data-rv-comments]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      openReelComments(btn.dataset.rvComments);
    });
  });

  reelsSnapFeed.querySelectorAll("[data-rv-share]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      shareReelAsFile(displayedReels[Number(btn.dataset.rvShare)], btn);
    });
  });

  reelsSnapFeed.querySelectorAll("[data-rv-more]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const slide = btn.closest(".rv-slide");
      openReelOptions(displayedReels[Number(btn.dataset.rvMore)], slide?.querySelector("video"));
    });
  });

  // تشغيل تلقائي للمقطع الظاهر فقط عند التبديل الرأسي
  if (reelsObserver) reelsObserver.disconnect();
  reelsObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const slide = entry.target;
        const vid = slide.querySelector("video");
        if (entry.isIntersecting && entry.intersectionRatio >= 0.65) {
          activeViewerReelId = slide.dataset.rvId;
          vid.play().catch(() => {});
          slide.classList.remove("is-paused");
        } else {
          vid.pause();
        }
      });
    },
    { root: reelsSnapFeed, threshold: 0.65 }
  );

  const slides = reelsSnapFeed.querySelectorAll(".rv-slide");
  slides.forEach((s) => reelsObserver.observe(s));
if (slides[startIndex]) {
    slides[startIndex].scrollIntoView({ behavior: "instant" });
    const firstVid = slides[startIndex].querySelector("video");
    if (firstVid) {
      firstVid.currentTime = 0;
      firstVid.play().catch(() => {});
    }
  }
}

function closeReelsViewer() {
  if (!reelsViewerModal) return;
  reelsSnapFeed?.querySelectorAll("video").forEach((v) => v.pause());
  if (reelsObserver) reelsObserver.disconnect();
  reelsViewerModal.classList.add("hidden");
  document.body.style.overflow = "";
  const backTab = window._lastNonReelsTab || "home";
  document.querySelectorAll(".nav-btn, .bottom-nav-item").forEach((b) => {
    b.classList.toggle("active", Boolean(b.dataset.tab) && b.dataset.tab === backTab);
  });
}

document.getElementById("closeReelsViewerBtn")?.addEventListener("click", closeReelsViewer);
document.getElementById("rvNextBtn")?.addEventListener("click", () => {
  reelsSnapFeed?.scrollBy({ top: window.innerHeight, behavior: "smooth" });
});
document.getElementById("rvPrevBtn")?.addEventListener("click", () => {
  reelsSnapFeed?.scrollBy({ top: -window.innerHeight, behavior: "smooth" });
});

// --- درج التعليقات ---
const reelCommentsModal = document.getElementById("reelCommentsModal");
let commentsTargetReelId = null;

function openReelComments(reelId) {
  commentsTargetReelId = reelId;
  const reel = reelsList.find((r) => r.id === reelId);
  document.getElementById("reelCommentsTitle").textContent = `التعليقات (${reel?.commentsCount || 0})`;
  const listEl = document.getElementById("reelCommentsList");
  listEl.innerHTML = `<p class="empty-state">جاري تحميل التعليقات...</p>`;
  reelCommentsModal?.classList.remove("hidden");

  if (reelCommentsUnsub) reelCommentsUnsub();
  reelCommentsUnsub = subscribeReelComments(reelId, (comments) => {
    document.getElementById("reelCommentsTitle").textContent = `التعليقات (${comments.length})`;
    if (!comments.length) {
      listEl.innerHTML = `<p class="empty-state">لا توجد تعليقات بعد، اكتب أول تعليق.</p>`;
      return;
    }
    listEl.innerHTML = comments
      .map((c) => {
        const dt = c.createdAt?.toDate
          ? c.createdAt.toDate().toLocaleString("ar-EG", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })
          : "الآن";
        return `
        <div class="comment-row">
          <div class="comment-head">
            <span class="comment-author">${escapeSafe(c.authorName || "زائر")}</span>
            <span class="muted">${dt}</span>
          </div>
          <div class="comment-body">${escapeSafe(c.text)}</div>
        </div>`;
      })
      .join("");
  });
}

function closeReelComments() {
  reelCommentsModal?.classList.add("hidden");
  if (reelCommentsUnsub) {
    reelCommentsUnsub();
    reelCommentsUnsub = null;
  }
}

document.getElementById("closeReelCommentsBtn")?.addEventListener("click", closeReelComments);
reelCommentsModal?.addEventListener("click", (e) => { if (e.target === reelCommentsModal) closeReelComments(); });

document.getElementById("reelCommentForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const input = document.getElementById("reelCommentInput");
  const text = input.value.trim();
  if (!text || !commentsTargetReelId) return;
  const authorName = currentUser?.displayName || currentUser?.email?.split("@")[0] || "مستمع";
  input.value = "";
  try {
    await addReelComment(commentsTargetReelId, { authorName, text });
  } catch {
    showToast("تعذر إرسال التعليق، تأكد من صلاحيات Firestore.");
  }
});

// --- قائمة الثلاث نقاط للريلز ---
const reelOptionsModal = document.getElementById("reelOptionsModal");
let optionsTargetReel = null;
let optionsTargetVideo = null;

function openReelOptions(reel, videoEl = null) {
  optionsTargetReel = reel;
  optionsTargetVideo = videoEl;
  document.getElementById("reelOptionsTitle").textContent = reel.title || "خيارات الريلز";
  const muteTxt = document.getElementById("roMuteText");
  if (muteTxt && videoEl) {
    muteTxt.textContent = videoEl.muted ? "تشغيل الصوت" : "كتم الصوت";
  }
  document.getElementById("roDeleteReelBtn")?.classList.toggle("hidden", !isAdminUser(currentUser));
  reelOptionsModal?.classList.remove("hidden");
}

function closeReelOptions() {
  reelOptionsModal?.classList.add("hidden");
}

document.getElementById("closeReelOptionsBtn")?.addEventListener("click", closeReelOptions);
reelOptionsModal?.addEventListener("click", (e) => { if (e.target === reelOptionsModal) closeReelOptions(); });

document.getElementById("roShareBtn")?.addEventListener("click", () => {
  closeReelOptions();
  if (optionsTargetReel) shareReelAsFile(optionsTargetReel);
});
document.getElementById("roDownloadBtn")?.addEventListener("click", () => {
  closeReelOptions();
  if (optionsTargetReel) handleProtectedDownload(optionsTargetReel.videoUrl, `${optionsTargetReel.title || "reel"}.mp4`);
});
document.getElementById("roMuteBtn")?.addEventListener("click", () => {
  if (optionsTargetVideo) {
    optionsTargetVideo.muted = !optionsTargetVideo.muted;
    showToast(optionsTargetVideo.muted ? "تم كتم صوت الفيديو." : "تم تشغيل الصوت.");
  }
  closeReelOptions();
});
document.getElementById("roCopyLinkBtn")?.addEventListener("click", async () => {
  closeReelOptions();
  if (optionsTargetReel?.videoUrl) {
    await navigator.clipboard.writeText(optionsTargetReel.videoUrl);
    showToast("تم نسخ رابط الفيديو.");
  }
});
document.getElementById("roDeleteReelBtn")?.addEventListener("click", async () => {
  if (!optionsTargetReel || !isAdminUser(currentUser)) return;
  closeReelOptions();
  if (!(await appConfirm(`هل تريد حذف هذا الريلز "${optionsTargetReel.title}" نهائياً؟`, "حذف الريلز", "حذف"))) return;
  try {
    await deleteReelItem(optionsTargetReel.id);
    closeReelsViewer();
    showToast("تم حذف الريلز بنجاح.");
  } catch {
    showToast("تعذر حذف الريلز، تأكد من صلاحيات Firestore.");
  }
});
// مستمع فلتر الريلز
document.querySelectorAll("#reelsFilterBar .pill").forEach((pill) => {
  pill.addEventListener("click", () => {
    document.querySelectorAll("#reelsFilterBar .pill").forEach((p) => p.classList.remove("active"));
    pill.classList.add("active");
    activeReelFilter = pill.dataset.reelFilter;
    renderReels();
  });
});
// خوارزمية الخلط العشوائي النقي
function shuffleReels(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// دالة الدخول المباشر على الريلز مع الخلط العشوائي والفلترة
// دالة الدخول المباشر على الريلز مع منع تكرار نفس البداية نهائياً
function launchReelsDirectly(filterType = "random", reciterName = "") {
  if (!reelsList.length) {
    window._pendingDirectReels = true;
    showToast("جاري فتح الريلز...");
    return;
  }

  let filtered = [...reelsList];
  if (filterType === "general") {
    filtered = filtered.filter(
      (r) => !r.reciter || r.reciter.includes("عام") || (r.category && r.category === "عام")
    );
    if (!filtered.length) filtered = [...reelsList];
  } else if (filterType === "reciter" && reciterName) {
    filtered = filtered.filter(
      (r) => r.reciter === reciterName || (r.title && r.title.includes(reciterName))
    );
  }

  if (!filtered.length) {
    showToast("لا توجد مقاطع ريلز لهذا القارئ حالياً.");
    return;
  }

  // ترتيب ذكي: المقاطع غير المشاهَدة أولاً، مع ضمان عدم البدء بنفس آخر مقطع أبداً
  let seenIds = [];
  try { seenIds = JSON.parse(localStorage.getItem("tilawat_seen_reels_v1") || "[]"); } catch {}
  const lastId = localStorage.getItem("tilawat_last_reel_id") || "";

  let unseen = filtered.filter((r) => !seenIds.includes(r.id));
  let seen = filtered.filter((r) => seenIds.includes(r.id));

  if (!unseen.length) {
    seenIds = [];
    unseen = filtered;
    seen = [];
  }

  let ordered = [...shuffleReels(unseen), ...shuffleReels(seen)];
  if (ordered.length > 1 && ordered[0].id === lastId) {
    const swapIdx = 1 + Math.floor(Math.random() * (ordered.length - 1));
    [ordered[0], ordered[swapIdx]] = [ordered[swapIdx], ordered[0]];
  }

  const firstId = ordered[0].id;
  localStorage.setItem("tilawat_last_reel_id", firstId);
  if (!seenIds.includes(firstId)) seenIds.push(firstId);
  localStorage.setItem("tilawat_seen_reels_v1", JSON.stringify(seenIds.slice(-60)));

  displayedReels = ordered;
  openReelsViewer(0);
  populateReelsFilterReciters();
}

// تعبئة قائمة القراء تلقائياً في شريط الفلترة العلوي
function populateReelsFilterReciters() {
  const sel = document.getElementById("rvReciterSelect");
  if (!sel || sel.children.length > 1) return;
  const uniqueReciters = Array.from(new Set(reelsList.map((r) => r.reciter).filter(Boolean)));
  uniqueReciters.forEach((name) => {
    const opt = document.createElement("option");
    opt.value = name;
    opt.textContent = name;
    sel.appendChild(opt);
  });
}

// ربط أزرار الفلترة العلوية في شاشة الريلز
document.querySelectorAll(".rv-filter-pill").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".rv-filter-pill").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const sel = document.getElementById("rvReciterSelect");
    if (sel) sel.value = "";
    launchReelsDirectly(btn.dataset.rvFilter);
  });
});

document.getElementById("rvReciterSelect")?.addEventListener("change", (e) => {
  const val = e.target.value;
  if (!val) return;
  document.querySelectorAll(".rv-filter-pill").forEach((b) => b.classList.remove("active"));
  launchReelsDirectly("reciter", val);
});
// --- محرك جلب سور أرشيف الموثق للقارئ أحمد كاسب والشيخ أحمد السعيد مندور ---
const VERIFIED_ARCHIVE_RECITERS = {
  kaseb: {
    cacheKey: "kaseb_surahs_map_v2",
    archiveIds: ["a250927aaaaaa", "20250118_20250118_1721", "112.1437271111111111111111111111111111111111111"]
  },
  mandour: {
    cacheKey: "mandour_surahs_map_v3",
    archiveIds: ["ahmed-al-saeed-mandour"]
  }
};
const archiveReciterMaps = {
  kaseb: JSON.parse(localStorage.getItem("kaseb_surahs_map_v2") || "{}"),
  mandour: JSON.parse(localStorage.getItem("mandour_surahs_map_v3") || "{}")
};

function getArchiveReciterUrlSync(recKey, surahId) {
  const cfg = VERIFIED_ARCHIVE_RECITERS[recKey];
  const map = archiveReciterMaps[recKey] || {};
  const pad = String(surahId).padStart(3, "0");
  if (map[surahId]) return map[surahId];
  return `https://archive.org/download/${cfg.archiveIds[0]}/${pad}.mp3`;
}

async function resolveArchiveReciterSurah(recKey, surahId) {
  const cfg = VERIFIED_ARCHIVE_RECITERS[recKey];
  if (!cfg) return "";
  const map = archiveReciterMaps[recKey] || (archiveReciterMaps[recKey] = {});
  if (map[surahId]) return map[surahId];

  const norm = (str = "") => String(str)
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .trim();

  for (const arcId of cfg.archiveIds) {
    try {
      const res = await fetch(`https://archive.org/metadata/${arcId}/files`);
      if (!res.ok) continue;
      const json = await res.json();
      const files = (json.result || []).filter((f) => f.name && /\.(mp3|ogg|m4a)$/i.test(f.name));
      if (!files.length) continue;
      const sorted = [...files].sort((a, b) => (a.name.toLowerCase().endsWith(".mp3") ? 0 : 1) - (b.name.toLowerCase().endsWith(".mp3") ? 0 : 1));
      for (let i = 1; i <= 114; i++) {
        if (map[i]) continue;
        const p3 = String(i).padStart(3, "0");
        const sObj = SURAHS.find((item) => item.id === i);
        const sn = norm(sObj ? sObj.name : "");
        const m =
          sorted.find((f) => new RegExp(`(^|\\D)${p3}(\\D|$)`).test(f.name)) ||
          sorted.find((f) => sn && (norm(f.name).includes("سوره " + sn) || norm(f.name).includes("سورة " + sn))) ||
          sorted.find((f) => sn.length >= 3 && norm(f.name).includes(sn));
        if (m) map[i] = `https://archive.org/download/${arcId}/${encodeURIComponent(m.name)}`;
      }
      if (map[surahId]) break;
    } catch {}
  }
  if (Object.keys(map).length) {
    try { localStorage.setItem(cfg.cacheKey, JSON.stringify(map)); } catch {}
    const rObj = RECITERS.find((x) => x && x.id === recKey);
    const availIds = Object.keys(map).map(Number).filter((n) => n >= 1 && n <= 114);
    if (rObj && availIds.length) {
      rObj.surahCount = availIds.length;
      if (availIds.length < 114) rObj.availableSurahs = availIds;
      try { renderRecitersDirectory(); } catch {}
      try { if (selectedReciterId === recKey) renderSurahs(); } catch {}
      try { if (activeProfileReciterId === recKey) openReciterProfile(recKey, false); } catch {}
    }
  }
  return getArchiveReciterUrlSync(recKey, surahId);
}
setTimeout(()=>{resolveArchiveReciterSurah("kaseb", 1);resolveArchiveReciterSurah("mandour", 1);},1200);

function playQueue(queue, index, startTime = 0) {
  currentPlaylist = queue;
  currentTrackIndex = index;
  loadAndPlayTrack(startTime);
}

async function loadAndPlayTrack(startTime = 0) {
  const track = currentPlaylist[currentTrackIndex];
  if (!track) return;
  window.__TILAWAT_NEEDS_FRESH_LOAD__ = false;
  try { localStorage.setItem("last_played_track", JSON.stringify({ ...track, time: Math.floor(startTime || 0), updatedAt: Date.now() })); } catch {}
  if (typeof boosterCtx !== "undefined" && boosterCtx && boosterCtx.state === "suspended") { try { boosterCtx.resume(); } catch {} }
if (track.reciterId) {
    reciterListens[track.reciterId] = (reciterListens[track.reciterId] || 0) + 1;
    localStorage.setItem("reciter_listens", JSON.stringify(reciterListens));
  }
  try { recordTrackPlayStat(track); } catch (e) { console.warn(e); }
  playerBar.classList.remove("hidden");
  document.getElementById("playerTitle").textContent = track.title;
  document.getElementById("playerSub").textContent = track.subtitle;
// جلب الرابط الرسمي للمصحف المعلم (الحصري وغيره) من QDC API عند الحاجة
  const recObj = RECITERS.find((r) => r.id === track.reciterId);
  const derivedSurahId = track.surahId || (track.trackKey?.startsWith("surah-") ? Number(track.trackKey.split("-").pop()) : null);
  if (recObj?.qdcId && derivedSurahId) {
    try {
      const qdcUrl = await getQdcSurahUrl(recObj.qdcId, derivedSurahId);
      if (qdcUrl) track.audioUrl = qdcUrl;
    } catch {
      showToast("جاري تجربة السيرفر البديل...");
    }
  }
if (track.reciterId === "obada" && derivedSurahId) {
    if (!obadaSurahsMap[derivedSurahId]) {
      await resolveObadaArchiveFiles();


    }
    track.audioUrl = getObadaSurahUrlSync(derivedSurahId);
  }
  if (window.TilawatArchivePro?.isManagedArchiveReciter?.(track.reciterId) && derivedSurahId) {
    const proMap = await window.TilawatArchivePro.resolveVerifiedReciterArchive(track.reciterId);
    if (proMap[derivedSurahId]) track.audioUrl = proMap[derivedSurahId];
    else { showToast("هذه السورة غير متوفرة حالياً بصوت " + (recObj?.short || "القارئ") + "."); return; }
  } else if ((track.reciterId === "kaseb" || track.reciterId === "mandour") && derivedSurahId) {
    track.audioUrl = await resolveArchiveReciterSurah(track.reciterId, derivedSurahId);
  } else if (recObj && derivedSurahId && !isSurahAvailableForReciter(recObj, derivedSurahId)) {
    showToast("هذه السورة غير متوفرة حالياً بصوت " + recObj.short + ".");
    return;
  }
  // تعطيل crossorigin تلقائياً للبث الإذاعي المباشر لأن سيرفرات Radiojar/Icecast ترفضه وتمنع التشغيل
  if (track.isRadio || track.trackKey?.startsWith("rad")) {
    audioEl.removeAttribute("crossorigin");
  }
  // فحص هل السورة محفوظة أوفلاين داخل التطبيق وتشغيلها بدون إنترنت
  const offlineBlobUrl = await getOfflineTrackBlobUrl(track.trackKey);
  if (offlineBlobUrl) {
    if (window._activeOfflineObjUrl) URL.revokeObjectURL(window._activeOfflineObjUrl);
    window._activeOfflineObjUrl = offlineBlobUrl;
    audioEl.src = offlineBlobUrl;
  } else {
    const savedMeta = offlineTracksMap[track.trackKey];
    audioEl.src = (savedMeta && savedMeta.audioUrl) ? savedMeta.audioUrl : track.audioUrl;
  }
 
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
    const isRadMeta = Boolean(track.isRadio || track.trackKey?.startsWith("rad") || track.reciterName === "إذاعة مباشرة");
    const recMeta = track.reciterId ? RECITERS.find((r) => r.id === track.reciterId) : null;
    const artSrc = isRadMeta
      ? svgToDataUri(TILAWAT_SVG_RADIO_AVATAR)
      : (recMeta?.avatar || track.avatar || svgToDataUri(TILAWAT_SVG_RECITER_EMBLEM));
    navigator.mediaSession.metadata = new MediaMetadata({
      title: track.title,
      artist: track.reciterName || (isRadMeta ? "بث إذاعي مباشر" : "منصة تلاوات"),
      album: track.subtitle || "منصة تلاوات",
      artwork: [{ src: artSrc, sizes: "512x512", type: artSrc.startsWith("data:image/svg") ? "image/svg+xml" : "image/jpeg" }]
    });
  }
resetABRepeat(false);
  updateProPlayerTrackUI(track);
  if (activeDetailSurahId) openSurahDetail(activeDetailSurahId);
  renderSurahs();
}

playPauseBtn.addEventListener("click", async () => {
  if (typeof boosterCtx !== "undefined" && boosterCtx && boosterCtx.state === "suspended") {
    try { await boosterCtx.resume(); } catch {}
  }
  if (audioEl.paused) {
    const needsFresh = Boolean(window.__TILAWAT_NEEDS_FRESH_LOAD__ || !audioEl.src || audioEl.error || audioEl.readyState === 0);
    if (needsFresh && currentPlaylist.length && currentPlaylist[currentTrackIndex]) {
      const resumeSec = Number(window.__TILAWAT_RESTORED_SEC__ || audioEl.currentTime || 0);
      window.__TILAWAT_RESTORED_SEC__ = 0;
      await loadAndPlayTrack(resumeSec);
      return;
    }
    audioEl.play().catch(async () => {
      if (currentPlaylist.length && currentPlaylist[currentTrackIndex]) {
        await loadAndPlayTrack(audioEl.currentTime || 0);
      }
    });
  } else {
    audioEl.pause();
  }
});
window.__TILAWAT_RESUME_FRESH__ = (sec = 0) => {
  if (currentPlaylist.length && currentPlaylist[currentTrackIndex]) {
    window.__TILAWAT_RESTORED_SEC__ = 0;
    return loadAndPlayTrack(sec);
  }
};

audioEl.addEventListener("play", () => syncPlayingStateUI(true));
audioEl.addEventListener("pause", () => {
  syncPlayingStateUI(false);
  saveCurrentSurahProgress();
});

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



function toggleRepeatMode() {
  isRepeating = !isRepeating;
  document.getElementById("repeatBtn")?.classList.toggle("active", isRepeating);
  document.getElementById("fullRepeatBtn")?.classList.toggle("active", isRepeating);
  showToast(isRepeating ? "تم تفعيل تكرار المقطع الحالي." : "تم إيقاف التكرار.");
}
document.getElementById("repeatBtn")?.addEventListener("click", toggleRepeatMode);

document.getElementById("speedBtn").addEventListener("click", (e) => {
  speedIndex = (speedIndex + 1) % SPEEDS.length;
  const speed = SPEEDS[speedIndex];
  audioEl.playbackRate = speed;
  e.target.textContent = `${speed}x`;
});

audioEl.addEventListener("ended", () => {
  const _endTrack = currentPlaylist[currentTrackIndex];
  if (_endTrack && typeof window.__tilawatOnAudioProgress === "function") { window.__tilawatOnAudioProgress({ reciterId: _endTrack.reciterId, surahId: _endTrack.surahId, currentSec: audioEl.duration || 0, durationSec: audioEl.duration || 0, isEnded: true, isListeningKhatmah: Boolean(_endTrack.isListeningKhatmah) }); }
  if (sleepEndOfTrack) {
    cancelSleepTimer(false);
    showToast("تم إيقاف التلاوة تلقائياً مع نهاية السورة.");
    return;
  }
  if (isRepeating) {
    audioEl.currentTime = 0;
    audioEl.play();
} else if (appPrefs.autoPlayNext && currentTrackIndex < currentPlaylist.length - 1) {
      currentTrackIndex++;
    loadAndPlayTrack();
  }
});

function handleDownloadCurrent() {
  const track = currentPlaylist[currentTrackIndex];
  if (track) saveTrackOffline(track);
}
document.getElementById("playerDownloadBtn")?.addEventListener("click", handleDownloadCurrent);
document.getElementById("fullDownloadBtn")?.addEventListener("click", handleDownloadCurrent);

let lastSavedSec = -1;
audioEl.addEventListener("timeupdate", () => {
const isLive = audioEl.duration === Infinity;
  if (!audioEl.duration && !isLive) return;
  seekBar.value = isLive ? 100 : (audioEl.currentTime / audioEl.duration) * 100;
  currentTimeEl.textContent = formatTime(audioEl.currentTime);
  totalDurationEl.textContent = isLive ? "مباشر" : formatTime(audioEl.duration);

  const sec = Math.floor(audioEl.currentTime);
  const track = currentPlaylist[currentTrackIndex];
  if (track && sec > 0 && sec % 5 === 0 && sec !== lastSavedSec) {
    lastSavedSec = sec;
    localStorage.setItem("last_played_track", JSON.stringify({ ...track, time: sec }));
    if (typeof window.__tilawatOnAudioProgress === "function") { window.__tilawatOnAudioProgress({ reciterId: track.reciterId, surahId: track.surahId, currentSec: sec, durationSec: audioEl.duration || 0, isEnded: false, isListeningKhatmah: Boolean(track.isListeningKhatmah) }); }
  }
  syncActiveAyah();
  handleABRepeatTick();
  updateWaveformsProgress();
  if (sec > 0 && sec % 5 === 0) saveCurrentSurahProgress();
});

audioEl.addEventListener("error", () => {
  const curTrack = currentPlaylist[currentTrackIndex];
  if (curTrack && Array.isArray(curTrack.fallbackUrls) && curTrack.fallbackUrls.length > 1) {
    const nextIdx = Number(curTrack._fbIdx || 0) + 1;
    if (nextIdx < curTrack.fallbackUrls.length) {
      curTrack._fbIdx = nextIdx;
      curTrack.audioUrl = curTrack.fallbackUrls[nextIdx];
      audioEl.removeAttribute("crossorigin");
      audioEl.src = curTrack.audioUrl;
      audioEl.play().catch(() => {});
      showToast("جاري التحويل للسيرفر البديل للبث المباشر...");
      return;
    }
  }
  showToast("تعذر تحميل الصوت حالياً، جرب مرة أخرى أو اختر قارئاً آخر.");
});

seekBar.addEventListener("input", () => {
  if (audioEl.duration) {
    audioEl.currentTime = (seekBar.value / 100) * audioEl.duration;
  }
});

function formatTime(sec) {
  if (sec === Infinity) return "مباشر";
  if (!isFinite(sec) || isNaN(sec) || sec < 0) return "00:00";
const m = Math.floor(sec / 60);
const s = Math.floor(sec % 60);
return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}
// ================= 9. RECITERS DIRECTORY & PROFILE =================
function switchTab(tabName, subTab = null) {
  if (!tabName) return;
  // تحويل الأقسام القديمة إلى تبويباتها الفرعية داخل مكتبتي تلقائياً
  const legacyToLibrarySubtabs = {
    favorites: "favorites",
    khatmah: "khatmah",
    offline: "offline",
    playlists: "playlists",
    khashia: "khashia",
    stats: "stats"
  };

  let targetTab = tabName;
  let targetSubTab = subTab;

  if (legacyToLibrarySubtabs[tabName]) {
    targetTab = "library";
    targetSubTab = legacyToLibrarySubtabs[tabName];
  }
if (tabName === "radio" || tabName === "prayer" || tabName === "qibla" || tabName === "mosque") {
    targetTab = "islamic";
    targetSubTab = tabName;
  }
  // تحديث أزرار الهيدر (فقط أزرار التبويبات التي لها data-tab حتى لا تتلوّن الروابط الخارجية!)
  document.querySelectorAll(".nav-btn").forEach((b) => {
    b.classList.toggle("active", Boolean(b.dataset.tab) && b.dataset.tab === targetTab);
  });

  // تحديث أزرار الشريط السفلي للهواتف
  document.querySelectorAll(".bottom-nav-item").forEach((b) => {
    b.classList.toggle("active", Boolean(b.dataset.tab) && b.dataset.tab === targetTab);
  });

// فتح الريلز مباشرة بملء الشاشة بدون إظهار شاشة الكروت الخلفية
  if (targetTab === "reels") {
    launchReelsDirectly("random");
    return;
  }

  window._lastNonReelsTab = targetTab;

  // إظهار القسم المطلوب
  document.querySelectorAll(".tab-section").forEach((s) => {
    s.classList.toggle("active", s.id === `tab-${targetTab}`);
  });
  // إذا تم فتح "مكتبتي"، تفعيل التبويب الداخلي المناسب
  if (targetTab === "library" && targetSubTab) {
    switchLibrarySubTab(targetSubTab);
  }
if (targetTab === "islamic") {
    switchIslamicSubTab(targetSubTab || "radio");
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function switchLibrarySubTab(subTabKey) {
  document.querySelectorAll(".lib-sub-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.subtab === subTabKey);
  });
  document.querySelectorAll(".lib-pane").forEach((pane) => {
    pane.classList.toggle("active", pane.id === `pane-${subTabKey}`);
    pane.classList.toggle("hidden", pane.id !== `pane-${subTabKey}`);
  });
}

// تفعيل ضغط أزرار التبويب الفرعي في مكتبتي
document.querySelectorAll(".lib-sub-btn").forEach((btn) => {
  btn.addEventListener("click", () => switchLibrarySubTab(btn.dataset.subtab));
});

// تفعيل أزرار الشريط السفلي للموبايل
document.querySelectorAll(".bottom-nav-item[data-tab]").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (!btn.dataset.tab) return;
    switchTab(btn.dataset.tab);
    if (btn.dataset.tab === "home") renderHomePage();
  });
});

function getReciterKhashia(reciter) {
  if (!reciter) return [];
  const rName = (reciter.name || "").trim();
  const rShort = (reciter.short || "").trim();
  const rId = reciter.id;

  const manual = khashiaList.filter((k) => {
    if (k.reciterId && k.reciterId === rId) return true;
    const kRec = (k.reciter || "").trim();
    const kSub = (k.subtitle || "").trim();
    if (kRec && (kRec === rName || kRec === rShort || kRec.includes(rShort) || rName.includes(kRec))) return true;
    if (kSub && (kSub.includes(rShort) || kSub.includes(rName))) return true;
    return false;
  });

  const arcItems = window.TilawatKhashiaArchive?.getSync?.(reciter) || [];
  if (!arcItems.length) return manual;

  const seenUrls = new Set(manual.map((x) => x.audioUrl));
  const combined = manual.slice();
  for (let i = 0; i < arcItems.length; i++) {
    if (!seenUrls.has(arcItems[i].audioUrl)) {
      seenUrls.add(arcItems[i].audioUrl);
      combined.push(arcItems[i]);
    }
  }
  return combined;
}

function renderRecitersDirectory() {
  const grid = document.getElementById("recitersDirectoryGrid");
  if (!grid) return;

 const filtered = getOrderedReciters().filter((r) => {
    const matchSearch =
      !reciterDirSearch ||
      r.name.includes(reciterDirSearch) ||
      r.short.includes(reciterDirSearch) ||
      r.country.includes(reciterDirSearch);

    if (!matchSearch) return false;
    if (reciterDirFilter === "all") return true;
    if (reciterDirFilter === "fav") return favoriteReciters.includes(r.id);
    if (reciterDirFilter === "followed") return followedReciters.includes(r.id);
    if (reciterDirFilter === "شباب") return isYouthReciter(r);
    if (reciterDirFilter === "نادرة") return isRareReciter(r);
    return r.school === reciterDirFilter;
  });

  if (!filtered.length) {
    grid.innerHTML = `<p class="empty-state">لا يوجد قراء مطابقون لهذا البحث أو التصنيف.</p>`;
    return;
  }

  const showList = reciterDirSearch ? filtered : filtered.slice(0, dirRecitersVisibleCount);
  const admOn = isReciterPhotoAdmin();
  grid.innerHTML = showList
    .map((r) => {
      const isFav = favoriteReciters.includes(r.id);
      const isPinned = r.id === pinnedReciterId;
      const isAdmFeat = r.id === adminFeaturedReciterId;
      const listens = reciterListens[r.id] || 0;
      const khCount = getReciterKhashia(r).length;
      return `
      <article class="reciter-dir-card ${isAdmFeat ? "is-admin-featured" : ""}">
        <div class="reciter-dir-top" data-open-profile="${r.id}">
          ${buildAvatarHtml(r)}
          <div>
            <div class="surah-name" style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;"><span>${r.name}</span>${isAdmFeat ? `<span class="feat-pill-badge">⭐ مبرز للجميع</span>` : ""}</div>
            <div class="surah-meta">${r.country} • ${r.style}</div>
          </div>
        </div>
        <p class="reciter-dir-bio">${r.bio}</p>
        <div class="reciter-dir-stats">
          <span>${r.isSelectedOnly ? (getReciterSurahCount(r) + " تلاوات مختارة") : (getReciterSurahCount(r) + " سورة")}</span>
          <span>• ${khCount} تلاوة خاشعة</span>
          <span>• ${listens} استماع</span>
        </div>
        <div class="reciter-dir-actions">
          <button class="btn-primary" data-open-profile="${r.id}">عرض البروفايل</button>
          ${admOn ? `<button type="button" class="adm-feat-inline-btn ${isAdmFeat ? "is-on" : ""}" data-admin-feature-reciter="${r.id}" title="${isAdmFeat ? "إلغاء إبراز القارئ للجميع" : "إبراز هذا القارئ للجميع في الرئيسية ودليل القراء"}">${isAdmFeat ? "⭐ مبرز ✓" : "⭐ إبراز"}</button>` : ""}
          ${admOn ? `<button type="button" class="adm-avatar-inline-btn" data-admin-upload-avatar="${r.id}" title="رفع صورة القارئ">${CAMERA_BTN_SVG}<span>صورة</span></button>` : ""}
          <button class="mini-btn ${isPinned ? "pin-active" : ""}" data-pin-reciter="${r.id}" title="${isPinned ? "إلغاء التثبيت" : "تثبيت كقارئ أول"}">📌</button>
          <button class="mini-btn ${isFav ? "fav-active" : ""}" data-fav-reciter="${r.id}" title="إضافة للمفضلة">${isFav ? "♥" : "♡"}</button>
          <button class="mini-btn" data-share-reciter="${r.id}" title="مشاركة صفحة القارئ">↗</button>
        </div>
      </article>`;
    })
    .join("");

  let dirMoreBar = document.getElementById("dirRecitersMoreBar");
  if (!dirMoreBar) {
    dirMoreBar = document.createElement("div");
    dirMoreBar.id = "dirRecitersMoreBar";
    dirMoreBar.className = "home-reciters-more-bar";
    grid.insertAdjacentElement("afterend", dirMoreBar);
  }
  const remDir = filtered.length - showList.length;
  if (!reciterDirSearch && remDir > 0) {
    dirMoreBar.innerHTML = `<button type="button" class="home-more-btn" id="dirRecitersMoreBtn">عرض المزيد من القراء (+${remDir} قارئ) ▾</button>`;
    document.getElementById("dirRecitersMoreBtn").onclick = () => {
      dirRecitersVisibleCount += 24;
      renderRecitersDirectory();
    };
  } else {
    dirMoreBar.innerHTML = "";
  }

  grid.querySelectorAll("[data-admin-feature-reciter]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleAdminFeaturedReciter(btn.dataset.adminFeatureReciter, false);
    });
  });

  grid.querySelectorAll("[data-admin-upload-avatar]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      triggerAdminUploadReciterPhoto(btn.dataset.adminUploadAvatar);
    });
  });

  grid.querySelectorAll("[data-open-profile]").forEach((el) => {
    el.addEventListener("click", () => openReciterProfile(el.dataset.openProfile));
  });

  grid.querySelectorAll("[data-fav-reciter]").forEach((btn) => {
    btn.addEventListener("click", () => toggleFavoriteReciter(btn.dataset.favReciter));
  });

  grid.querySelectorAll("[data-share-reciter]").forEach((btn) => {
    btn.addEventListener("click", () => shareReciterProfile(btn.dataset.shareReciter));
  });
  grid.querySelectorAll("[data-pin-reciter]").forEach((btn) => {
  btn.addEventListener("click", () => togglePinReciter(btn.dataset.pinReciter));
});
}

function openReciterProfile(reciterId, updateUrl = true) {
  const reciter = RECITERS.find((r) => r.id === reciterId);
  if (!reciter) return;

  activeProfileReciterId = reciterId;
  document.getElementById("recitersDirectoryView").classList.add("hidden");
  document.getElementById("reciterProfileView").classList.remove("hidden");

  if (updateUrl) {
    const url = new URL(window.location);
    url.searchParams.set("reciter", reciterId);
    window.history.replaceState({}, "", url);
  }

  const isFav = favoriteReciters.includes(reciter.id);
  const isPinned = reciter.id === pinnedReciterId;
  const isFollowed = followedReciters.includes(reciter.id);
  const listens = reciterListens[reciter.id] || 0;
  const reciterKhashia = getReciterKhashia(reciter);

  document.getElementById("profileHeroCard").innerHTML = `
    ${buildAvatarHtml(reciter, "avatar-lg")}
    <div class="profile-hero-info">
      <div class="profile-name-row">
        <h2>${reciter.name}</h2>
        ${reciter.id === adminFeaturedReciterId ? `<span class="feat-pill-badge">⭐ القارئ المبرز للجميع</span>` : ""}
        <span class="badge-soft">${reciter.country}</span>
        <span class="badge-soft">${reciter.style}</span>
      </div>
      <p class="profile-bio">${reciter.bio}</p>
      <div class="profile-stats-row">
        <span><strong>${getReciterSurahCount(reciter)}</strong> ${reciter.isSelectedOnly ? "تلاوات مختارة" : (getReciterSurahCount(reciter) >= 114 ? "سورة كاملة" : "سورة متوفرة")}</span>
        <span><strong>${reciterKhashia.length}</strong> تلاوة خاشعة</span>
        <span><strong>${listens}</strong> مرة استماع</span>
      </div>
      <div class="profile-actions-row">
        <button class="btn-outline ${isFav ? "active-state" : ""}" id="profileFavBtn">
          ${isFav ? "♥ في المفضلة" : "♡ إضافة للمفضلة"}
        </button>

        <button class="btn-outline ${isFollowed ? "active-state" : ""}" id="profileFollowBtn">
          ${isFollowed ? "✓ متابَع لآخر التلاوات" : "+ متابعة آخر تلاواته"}
        </button>
<button class="btn-outline ${isPinned ? "active-state" : ""}" id="profilePinBtn">
  ${isPinned ? "📌 مثبّت في المقدمة" : "📌 تثبيت كقارئ أول"}
</button>
        ${isReciterPhotoAdmin() ? `<button type="button" class="adm-avatar-inline-btn" id="profileAdminPhotoBtn">${CAMERA_BTN_SVG}<span>رفع / تغيير صورة القارئ</span></button>` : ""}
        ${isReciterPhotoAdmin() ? `<button type="button" class="adm-feat-inline-btn ${reciter.id === adminFeaturedReciterId ? "is-on" : ""}" id="profileAdminFeatureBtn">${reciter.id === adminFeaturedReciterId ? "⭐ مبرز للجميع ✓ (إلغاء)" : "⭐ إبراز القارئ للجميع"}</button>` : ""}
        ${isReciterPhotoAdmin() ? `<button type="button" class="adm-avatar-inline-btn" id="profileAdminAudioMgrBtn">🎙️ إدارة تلاوات القارئ</button>` : ""}
        <button class="btn-outline" id="profileShareBtn">مشاركة الصفحة ↗</button>
        
      </div>
    </div>`;

  document.getElementById("profileFavBtn").onclick = () => toggleFavoriteReciter(reciter.id);
  document.getElementById("profilePinBtn").onclick = () => togglePinReciter(reciter.id);
  document.getElementById("profileFollowBtn").onclick = () => toggleFollowReciter(reciter.id);
  document.getElementById("profileShareBtn").onclick = () => shareReciterProfile(reciter.id);
  document.getElementById("profileAdminAudioMgrBtn")?.addEventListener("click", () => window.TilawatArchivePro?.openAdminReciterAudioModal?.(reciter.id));
  document.getElementById("profileAdminFeatureBtn")?.addEventListener("click", () => toggleAdminFeaturedReciter(reciter.id, false));
  document.getElementById("profileAdminPhotoBtn")?.addEventListener("click", () => triggerAdminUploadReciterPhoto(reciter.id));

  // آخر تلاوات القارئ (دمج تلاوات المشرف + أرشيف Archive.org التلقائي)
  const khWrap = document.getElementById("profileKhashiaWrap");
  const khGrid = document.getElementById("profileKhashiaGrid");
  if (window.TilawatKhashiaArchive?.hasArchive?.(reciter.id) && !reciterKhashia.length) {
    window.TilawatKhashiaArchive.ensureLoaded(reciter).catch(() => {});
  }
  const profKhShown = reciterKhashia.slice(0, 12);
  if (!profKhShown.length) {
    const isArcLoad = Boolean(window.TilawatKhashiaArchive?.isLoading?.(reciter.id));
    khGrid.innerHTML = isArcLoad
      ? `<p class="muted" style="color:var(--gold);">⏳ جاري جلب التلاوات الخاشعة لـ ${escapeSafe(reciter.name)} من الأرشيف...</p>`
      : `<p class="muted">لا توجد تلاوات خاشعة مضافة لهذا القارئ حالياً.</p>`;
  } else {
    const fbCov = reciter.avatar || "./assets/icon-192.png";
    khGrid.innerHTML = profKhShown
      .map(
        (item, idx) => `
        <article class="khashia-card">
          <img class="khashia-cover" src="${escapeSafe(item.coverUrl || fbCov)}" onerror="this.onerror=null;this.src='./assets/icon-192.png';" alt="${escapeSafe(item.title)}" loading="lazy" />
          <div class="khashia-body">
            <div class="surah-name">${escapeSafe(item.title)}</div>
            <div class="khashia-actions">
              <button class="btn-primary" data-prof-kh="${idx}">استماع ▶</button>
              <button class="btn-outline" data-prof-kh-dl="${idx}">تحميل ↓</button>
            </div>
          </div>
        </article>`
      )
      .join("") + (reciterKhashia.length > profKhShown.length
        ? `<div style="grid-column:1/-1;text-align:center;padding-top:8px;"><button type="button" class="btn-outline" id="btnOpenAllProfKhashia">عرض كل التلاوات الخاشعة (${reciterKhashia.length}) ←</button></div>`
        : "");
    document.getElementById("btnOpenAllProfKhashia")?.addEventListener("click", () => {
      selectedReciterId = reciter.id;
      document.querySelector('.nav-btn[data-tab="quran"]')?.click();
      setTimeout(() => setKhashiaMode(true), 80);
    });

    khGrid.querySelectorAll("[data-prof-kh]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const queue = reciterKhashia.map((k) => ({
          trackKey: `khashia-${k.id}`,
          reciterId: reciter.id,
          reciterName: reciter.name,
          title: k.title,
          subtitle: k.subtitle || reciter.name,
          audioUrl: k.audioUrl,
          filename: `${k.title}.mp3`
        }));
        playQueue(queue, Number(btn.dataset.profKh));
      });
    });

    khGrid.querySelectorAll("[data-prof-kh-dl]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const k = reciterKhashia[Number(btn.dataset.profKhDl)];
       saveTrackOffline({
       trackKey: `khashia-${k.id}`,
       reciterId: reciter.id,
       reciterName: reciter.name,
       title: k.title,
       subtitle: k.subtitle || reciter.name,
       audioUrl: k.audioUrl,
       filename: `${k.title}.mp3`
     }, btn);
      });
    });
  }
  khWrap.classList.remove("hidden");

  if (window.TilawatArchivePro?.isManagedArchiveReciter?.(reciter.id)) { window.TilawatArchivePro.resolveVerifiedReciterArchive(reciter.id); }
  renderProfileSurahs(reciter);
}

function renderProfileSurahs(reciter) {
  const grid = document.getElementById("profileSurahGrid");
  const pCnt = getReciterSurahCount(reciter);
  const secH3 = document.querySelector("#reciterProfileView .section-toolbar h3");
  if (secH3) {
    secH3.textContent = pCnt >= 114
      ? "المصحف المرتل الكامل (114 سورة)"
      : `السور المتوفرة (${pCnt} سورة)`;
  }
  const filtered = SURAHS.filter(
    (s) =>
      isSurahAvailableForReciter(reciter, s.id) &&
      (!profileSurahSearchQuery ||
        s.name.includes(profileSurahSearchQuery) ||
        String(s.id) === profileSurahSearchQuery)
  );

  if (!filtered.length) {
    const isManaged = window.TilawatArchivePro?.isManagedArchiveReciter?.(reciter.id);
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;padding:24px;">${isManaged ? "⏳ جاري تحميل التلاوات المتوفرة أو يمكنك إضافة تلاوات لهذا القارئ من لوحة المشرف..." : "لا توجد سور مطابقة للبحث."}${isReciterPhotoAdmin() ? `<div style="margin-top:10px;"><button type="button" class="btn-primary" id="ramEmptyOpenMgrBtn">🎙️ رفع تلاوات أو ربط أرشيف لهذا القارئ</button></div>` : ""}</div>`;
    document.getElementById("ramEmptyOpenMgrBtn")?.addEventListener("click", () => window.TilawatArchivePro?.openAdminReciterAudioModal?.(reciter.id));
    return;
  }
  const toolbar = document.querySelector("#reciterProfileView .section-toolbar");
  if (toolbar) {
    let batchBtn = document.getElementById("profileBatchOfflineBtn");
    if (!batchBtn) {
      batchBtn = document.createElement("button");
      batchBtn.type = "button";
      batchBtn.id = "profileBatchOfflineBtn";
      batchBtn.className = "btn-outline";
      batchBtn.style.cssText = "white-space:nowrap;font-size:0.8rem;padding:7px 12px;";
      toolbar.appendChild(batchBtn);
    }
    const unsavedList = filtered.filter((s) => !offlineTracksMap[`surah-${reciter.id}-${s.id}`]);
    if (window.__tilawatBatchOfflineRunning === reciter.id) {
      batchBtn.textContent = "✕ إيقاف التحميل الجماعي";
    } else if (!unsavedList.length && filtered.length) {
      batchBtn.textContent = "✓ كل السور محفوظة أوفلاين";
    } else {
      batchBtn.textContent = `⬇️ حفظ الكل أوفلاين (${unsavedList.length})`;
    }
    batchBtn.onclick = async () => {
      if (window.__tilawatBatchOfflineRunning === reciter.id) {
        window.__tilawatBatchOfflineCancel = true;
        return;
      }
      if (!unsavedList.length) {
        showToast("جميع سور هذا القارئ محفوظة بالفعل وتعمل أوفلاين ✓");
        return;
      }
      window.__tilawatBatchOfflineRunning = reciter.id;
      window.__tilawatBatchOfflineCancel = false;
      batchBtn.textContent = "✕ إيقاف التحميل الجماعي";
      let doneCnt = 0;
      for (const sItem of unsavedList) {
        if (window.__tilawatBatchOfflineCancel) break;
        const tr = buildSurahTrack(sItem.id, reciter);
        if (tr) {
          batchBtn.textContent = `⏳ جاري الحفظ (${doneCnt + 1}/${unsavedList.length}) • إيقاف ✕`;
          await saveTrackOffline(tr, null);
          doneCnt++;
        }
      }
      window.__tilawatBatchOfflineRunning = "";
      window.__tilawatBatchOfflineCancel = false;
      renderProfileSurahs(reciter);
      showToast(doneCnt ? `تم حفظ ${doneCnt} سورة أوفلاين للشيخ ${reciter.short} ✓` : "تم إيقاف التحميل.");
    };
  }

  grid.innerHTML = filtered
    .map((s) => {
      const isFav = favorites.includes(s.id);
      const isOffline = Boolean(offlineTracksMap[`surah-${reciter.id}-${s.id}`]);
      return `
      <div class="surah-card">
        <div class="surah-main" data-play-surah="${s.id}">
          <div class="surah-num">${s.id}</div>
          <div>
            <div class="surah-name">سورة ${s.name}</div>
            <div class="surah-meta">${s.type} • ${s.ayahs} آية${isOffline ? " • محفوظة أوفلاين ✓" : ""}</div>
          </div>
        </div>
        <div class="card-actions">
          <button class="mini-btn" data-read-surah="${s.id}" title="قراءة واستماع">📖</button>
          <button class="mini-btn" data-add-pl-surah="${s.id}" title="إضافة لقائمة تشغيل">+</button>
          <button class="mini-btn ${isFav ? "fav-active" : ""}" data-fav-surah="${s.id}" title="المفضلة">${isFav ? "♥" : "♡"}</button>
          <button class="mini-btn ${isOffline ? "offline-saved" : ""}" data-dl-surah="${s.id}" title="${isOffline ? "محفوظة أوفلاين ✓" : "حفظ للتشغيل أوفلاين"}">${isOffline ? "✓" : "↓"}</button>
        </div>
      </div>`;
    })
    .join("");

  bindSurahCardEvents(grid, reciter);
}

async function toggleFavoriteReciter(id) {
  favoriteReciters = favoriteReciters.includes(id)
    ? favoriteReciters.filter((r) => r !== id)
    : [...favoriteReciters, id];
  localStorage.setItem("fav_reciters", JSON.stringify(favoriteReciters));
  if (currentUser) await saveUserProfileData(currentUser.uid, { favoriteReciters });
  renderRecitersDirectory();
  if (activeProfileReciterId === id) openReciterProfile(id, false);
}

async function toggleFollowReciter(id) {
  const added = !followedReciters.includes(id);
  followedReciters = added
    ? [...followedReciters, id]
    : followedReciters.filter((r) => r !== id);
  localStorage.setItem("followed_reciters", JSON.stringify(followedReciters));
  if (currentUser) await saveUserProfileData(currentUser.uid, { followedReciters });
  showToast(added ? "تمت متابعة آخر تلاوات القارئ." : "تم إلغاء المتابعة.");
  renderRecitersDirectory();
  if (activeProfileReciterId === id) openReciterProfile(id, false);
}

async function shareReciterProfile(id) {
  const reciter = RECITERS.find((r) => r.id === id);
  if (!reciter) return;
  const shareUrl = `${window.location.origin}${window.location.pathname}?reciter=${id}`;
  try {
    if (navigator.share) {
      await navigator.share({ title: reciter.name, text: `استمع إلى ${reciter.name} على منصة تلاوات`, url: shareUrl });
    } else {
      await navigator.clipboard.writeText(shareUrl);
      showToast("تم نسخ رابط صفحة القارئ.");
    }
  } catch {
    showToast("تم تجهيز الرابط: " + shareUrl);
  }
}

document.getElementById("backToRecitersBtn").addEventListener("click", () => {
  activeProfileReciterId = null;
  document.getElementById("reciterProfileView").classList.add("hidden");
  document.getElementById("recitersDirectoryView").classList.remove("hidden");
  const url = new URL(window.location);
  url.searchParams.delete("reciter");
  window.history.replaceState({}, "", url);
});

document.getElementById("reciterSearch").addEventListener("input", (e) => {
  reciterDirSearch = e.target.value.trim();
  renderRecitersDirectory();
});

document.getElementById("reciterFilters").querySelectorAll(".pill").forEach((pill) => {
  pill.addEventListener("click", () => {
    document.getElementById("reciterFilters").querySelectorAll(".pill").forEach((p) => p.classList.remove("active"));
    pill.classList.add("active");
    reciterDirFilter = pill.dataset.rfilter;
    renderRecitersDirectory();
  });
});

document.getElementById("profileSurahSearch").addEventListener("input", (e) => {
  profileSurahSearchQuery = e.target.value.trim();
  const reciter = RECITERS.find((r) => r.id === activeProfileReciterId);
  if (reciter) renderProfileSurahs(reciter);
});

// ================= 10. READ & LISTEN MODE =================
const readerModal = document.getElementById("readerModal");
const readerBody = document.getElementById("readerBody");

function applyReaderFont() {
  readerBody.style.setProperty("--reader-font", `${readerFontSize}rem`);
  localStorage.setItem("reader_font_size", String(readerFontSize));
}

async function openSurahReader(surahId, reciter = getActiveReciter(), highlightAyahNum = null) {
  const surah = SURAHS.find((s) => s.id === surahId);
  if (!surah) return;

  openReaderSurahId = surahId;
  readerModal.classList.remove("hidden");
  document.getElementById("readerSurahTitle").textContent = `سورة ${surah.name}`;
  document.getElementById("readerSurahMeta").textContent = `${reciter.name} • ${surah.type} • ${surah.ayahs} آية`;
  applyReaderFont();

  document.getElementById("readerPlayBtn").onclick = () => {
    const queue = SURAHS.map((s) => ({
      trackKey: `surah-${reciter.id}-${s.id}`,
      surahId: s.id,
      reciterId: reciter.id,
      reciterName: reciter.name,
      title: `سورة ${s.name}`,
      subtitle: `${reciter.style} • ${reciter.name}`,
      audioUrl: getSurahAudioUrl(s.id, reciter),
      filename: `${reciter.short}_سورة_${s.name}.mp3`
    }));
    const idx = queue.findIndex((t) => t.surahId === surahId);
    playQueue(queue, idx);
  };

  readerBody.innerHTML = `<p class="empty-state">جاري تحميل آيات سورة ${surah.name}...</p>`;

  try {
    let ayahs = surahTextCache.get(surahId);
    if (!ayahs) {
      const res = await fetch(`https://api.alquran.cloud/v1/surah/${surahId}`);
      const json = await res.json();
      ayahs = json.data.ayahs.map((a) => ({
        numberInSurah: a.numberInSurah,
        text: a.text
      }));
      surahTextCache.set(surahId, ayahs);
    }

    openReaderAyahs = ayahs;
    const bismillahHtml = surahId !== 1 && surahId !== 9
      ? `<div class="bismillah">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>`
      : "";
readerBody.innerHTML =
      bismillahHtml +
      ayahs
        .map(
          (a) => `
        <div class="ayah-row" data-ayah="${a.numberInSurah}">
          <div class="ayah-text">${a.text} <span class="ayah-num">${a.numberInSurah}</span></div>
          <div class="ayah-actions-bar">
            <button class="ayah-pill-btn tafsir-cta" data-tafsir-ayah="${a.numberInSurah}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
              <span>التفسير</span>
            </button>
            <button class="ayah-pill-btn" data-bm-ayah="${a.numberInSurah}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
              <span>حفظ علامة</span>
            </button>
            <button class="ayah-pill-btn" data-copy-ayah="${a.numberInSurah}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
              <span>نسخ</span>
            </button>
          </div>
        </div>`
        )
        .join("");

    readerBody.querySelectorAll("[data-bm-ayah]").forEach((btn) => {
      btn.addEventListener("click", () => {
        saveBookmark({
          surahId,
          surahName: surah.name,
          ayahNumber: Number(btn.dataset.bmAyah),
          reciterId: reciter.id,
          reciterName: reciter.name,
          time: Math.floor(audioEl.currentTime || 0)
        });
      });
    });

    readerBody.querySelectorAll("[data-copy-ayah]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const num = Number(btn.dataset.copyAyah);
        const ayahObj = openReaderAyahs.find((x) => x.numberInSurah === num);
        if (!ayahObj) return;
        await navigator.clipboard.writeText(`﴿${ayahObj.text}﴾ [سورة ${surah.name}: ${num}]`);
        showToast("تم نسخ الآية.");
      });
    });

    readerBody.querySelectorAll("[data-tafsir-ayah]").forEach((btn) => {
      btn.addEventListener("click", () => openTafsirSheet(surahId, Number(btn.dataset.tafsirAyah)));
    });

    if (highlightAyahNum) {
      const target = readerBody.querySelector(`[data-ayah="${highlightAyahNum}"]`);
      if (target) {
        target.classList.add("active-ayah");
        target.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  } catch {
    readerBody.innerHTML = `<p class="empty-state">تعذر تحميل نص السورة حالياً، تأكد من الاتصال بالإنترنت.</p>`;
  }
}

function syncActiveAyah() {
  if (readerModal.classList.contains("hidden") || !openReaderAyahs.length || !audioEl.duration) return;
  const track = currentPlaylist[currentTrackIndex];
  if (!track || track.surahId !== openReaderSurahId) return;

  const totalChars = openReaderAyahs.reduce((sum, a) => sum + a.text.length, 0);
  const progress = audioEl.currentTime / audioEl.duration;
  const targetChar = progress * totalChars;

  let acc = 0;
  let activeNum = openReaderAyahs[0].numberInSurah;
  for (const a of openReaderAyahs) {
    acc += a.text.length;
    if (acc >= targetChar) {
      activeNum = a.numberInSurah;
      break;
    }
  }

  const prev = readerBody.querySelector(".ayah-row.active-ayah");
  const next = readerBody.querySelector(`[data-ayah="${activeNum}"]`);
  if (next && prev !== next) {
    if (prev) prev.classList.remove("active-ayah");
    next.classList.add("active-ayah");
    next.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
}

document.getElementById("openReaderBtn").addEventListener("click", () => {
  const track = currentPlaylist[currentTrackIndex];
  if (!track || !track.surahId) {
    showToast("شغّل أي سورة من المصحف لفتح وضع القراءة والاستماع.");
    return;
  }
  const reciter = RECITERS.find((r) => r.id === track.reciterId) || getActiveReciter();
  openSurahReader(track.surahId, reciter);
});

document.getElementById("closeReaderModal").addEventListener("click", () => readerModal.classList.add("hidden"));
readerModal.addEventListener("click", (e) => {
  if (e.target === readerModal) readerModal.classList.add("hidden");
});
document.getElementById("readerFontInc").addEventListener("click", () => {
  readerFontSize = Math.min(2.4, +(readerFontSize + 0.15).toFixed(2));
  applyReaderFont();
});
document.getElementById("readerFontDec").addEventListener("click", () => {
  readerFontSize = Math.max(1.1, +(readerFontSize - 0.15).toFixed(2));
  applyReaderFont();
});

// ================= 11. BOOKMARKS =================
async function saveBookmark(entry) {
  const newItem = { id: Date.now().toString(), ...entry };
  bookmarks = [newItem, ...bookmarks].slice(0, 40);
  localStorage.setItem("quran_bookmarks", JSON.stringify(bookmarks));
  if (currentUser) await saveUserProfileData(currentUser.uid, { bookmarks });
  renderBookmarks();
  showToast(`تم حفظ العلامة: سورة ${entry.surahName}${entry.ayahNumber ? ` • آية ${entry.ayahNumber}` : ""}`);
}

async function deleteBookmark(id) {
  bookmarks = bookmarks.filter((b) => b.id !== id);
  localStorage.setItem("quran_bookmarks", JSON.stringify(bookmarks));
  if (currentUser) await saveUserProfileData(currentUser.uid, { bookmarks });
  renderBookmarks();
}

function renderBookmarks() {
  const grid = document.getElementById("bookmarksGrid");
  if (!grid) return;

  if (!bookmarks.length) {
    grid.innerHTML = `<p class="empty-state">لا توجد علامات مرجعية محفوظة بعد.</p>`;
    return;
  }

  grid.innerHTML = bookmarks
    .map(
      (b) => `
      <div class="bookmark-card">
        <div class="bookmark-main" data-open-bm="${b.id}">
          <div class="surah-name">سورة ${b.surahName} ${b.ayahNumber ? `(آية ${b.ayahNumber})` : ""}</div>
          <div class="surah-meta">${b.reciterName} • عند ${formatTime(b.time || 0)}</div>
        </div>
        <button class="btn-danger" data-del-bm="${b.id}">حذف</button>
      </div>`
    )
    .join("");

  grid.querySelectorAll("[data-open-bm]").forEach((el) => {
    el.addEventListener("click", () => {
      const bm = bookmarks.find((x) => x.id === el.dataset.openBm);
      if (!bm) return;
      const reciter = RECITERS.find((r) => r.id === bm.reciterId) || getActiveReciter();
      const track = {
        trackKey: `surah-${reciter.id}-${bm.surahId}`,
        surahId: bm.surahId,
        reciterId: reciter.id,
        reciterName: reciter.name,
        title: `سورة ${bm.surahName}`,
        subtitle: `${reciter.style} • ${reciter.name}`,
        audioUrl: getSurahAudioUrl(bm.surahId, reciter),
        filename: `${reciter.short}_سورة_${bm.surahName}.mp3`
      };
      playQueue([track], 0, bm.time || 0);
      if (bm.ayahNumber) openSurahReader(bm.surahId, reciter, bm.ayahNumber);
    });
  });

  grid.querySelectorAll("[data-del-bm]").forEach((btn) => {
    btn.addEventListener("click", () => deleteBookmark(btn.dataset.delBm));
  });
}

function saveCurrentTrackBookmark() {
  const track = currentPlaylist[currentTrackIndex];
  if (!track || !track.surahId) {
    showToast("شغّل سورة أولاً لحفظ علامة مرجعية.");
    return;
  }
  const surah = SURAHS.find((s) => s.id === track.surahId);
  saveBookmark({
    surahId: track.surahId,
    surahName: surah ? surah.name : track.title,
    ayahNumber: null,
    reciterId: track.reciterId || selectedReciterId,
    reciterName: track.reciterName || getActiveReciter().name,
    time: Math.floor(audioEl.currentTime || 0)
  });
}

document.getElementById("saveBookmarkBtn")?.addEventListener("click", saveCurrentTrackBookmark);
document.getElementById("fullBookmarkBtn")?.addEventListener("click", saveCurrentTrackBookmark);

function checkReciterUrlParam() {
  const params = new URLSearchParams(window.location.search);
  const reciterId = params.get("reciter");
  if (reciterId && RECITERS.some((r) => r.id === reciterId)) {
    switchTab("reciters");
    openReciterProfile(reciterId, false);
  }
}
// ================= 12. KHATMAH PLAN =================
function buildKhatmahSchedule(days) {
  const schedule = [];
  const base = Math.floor(30 / days);
  let extra = 30 % days;
  let cursor = 1;
  for (let d = 1; d <= days; d++) {
    const count = base + (extra > 0 ? 1 : 0);
    if (extra > 0) extra--;
    const fromJuz = cursor;
    const toJuz = cursor + count - 1;
    cursor = toJuz + 1;
    schedule.push({
      day: d,
      fromJuz,
      toJuz,
      startSurahId: JUZ_START_SURAH[fromJuz - 1]
    });
  }
  return schedule;
}

async function saveKhatmahState() {
  localStorage.setItem("khatmah_plan", JSON.stringify(khatmahPlan));
  if (currentUser) await saveUserProfileData(currentUser.uid, { khatmahPlan });
}

function renderKhatmah() {
  return; // تم استبدال الختمة البسيطة بمركز الختمات الشامل v178 (js/core/khatmah-pro-suite.js)
  const setupView = document.getElementById("khatmahSetupView");
  const activeView = document.getElementById("khatmahActiveView");
  if (!setupView || !activeView) return;

  if (!khatmahPlan) {
    setupView.classList.remove("hidden");
    activeView.classList.add("hidden");
    return;
  }

  setupView.classList.add("hidden");
  activeView.classList.remove("hidden");

  const schedule = buildKhatmahSchedule(khatmahPlan.days);
  const completed = khatmahPlan.completedDays || [];
  const percent = Math.round((completed.length / khatmahPlan.days) * 100);

  document.getElementById("khatmahTitle").textContent = `خطة ختمة ${khatmahPlan.days} يوماً`;
  document.getElementById("khatmahSubtitle").textContent = `أتممت ${completed.length} من ${khatmahPlan.days} ورداً يومياً`;
  document.getElementById("khatmahProgressFill").style.width = `${percent}%`;
  document.getElementById("khatmahPercentText").textContent =
    percent === 100 ? "مبارك! أتممت الختمة كاملة 🎉" : `${percent}% مكتمل`;

  const grid = document.getElementById("khatmahDaysGrid");
  grid.innerHTML = schedule
    .map((item) => {
      const isDone = completed.includes(item.day);
      const startSurah = SURAHS.find((s) => s.id === item.startSurahId);
      const juzText = item.fromJuz === item.toJuz
        ? `الجزء ${item.fromJuz}`
        : `من الجزء ${item.fromJuz} إلى ${item.toJuz}`;
      return `
      <div class="khatmah-day-card ${isDone ? "done" : ""}">
        <div class="khatmah-day-head">
          <strong>اليوم ${item.day}</strong>
          <span class="badge-soft">${juzText}</span>
        </div>
        <div class="surah-meta">يبدأ من: سورة ${startSurah ? startSurah.name : "—"}</div>
        <div class="khatmah-day-actions">
          <button class="${isDone ? "btn-primary" : "btn-outline"}" data-toggle-kday="${item.day}">
            ${isDone ? "✓ تم الإتمام" : "إتمام الورد"}
          </button>
          <button class="btn-outline" data-read-kday="${item.startSurahId}" title="قراءة واستماع">قراءة 📖</button>
        </div>
      </div>`;
    })
    .join("");

  grid.querySelectorAll("[data-toggle-kday]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const day = Number(btn.dataset.toggleKday);
      const done = khatmahPlan.completedDays || [];
      khatmahPlan.completedDays = done.includes(day)
        ? done.filter((d) => d !== day)
        : [...done, day];
      await saveKhatmahState();
      renderKhatmah();
    });
  });

  grid.querySelectorAll("[data-read-kday]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openSurahReader(Number(btn.dataset.readKday), getActiveReciter());
    });
  });
}

document.querySelectorAll("[data-start-khatmah]").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const days = Number(btn.dataset.startKhatmah);
    khatmahPlan = { days, startedAt: Date.now(), completedDays: [] };
    await saveKhatmahState();
    renderKhatmah();
    showToast(`تم إنشاء خطة ختمة ${days} يوماً، تقبّل الله منك.`);
  });
});

document.getElementById("resetKhatmahBtn").addEventListener("click", async () => {
if (!(await appConfirm("هل تريد إلغاء الخطة الحالية واختيار خطة جديدة؟", "تغيير الخطة", "تغيير"))) return;
  khatmahPlan = null;
  await saveKhatmahState();
  renderKhatmah();
});

// ================= 13. PERSONAL PLAYLISTS =================
function escapeSafe(str = "") {
  return String(str).replace(/[&<>"']/g, (m) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[m]));
}

async function savePlaylistsState() {
  localStorage.setItem("user_playlists", JSON.stringify(userPlaylists));
  if (currentUser) await saveUserProfileData(currentUser.uid, { userPlaylists });
}

function renderPlaylists() {
  const grid = document.getElementById("playlistsGrid");
  const detailCard = document.getElementById("playlistDetailCard");
  if (!grid) return;

  if (!userPlaylists.length) {
    grid.innerHTML = `<p class="empty-state">لم تنشئ أي قائمة تشغيل بعد. اكتب اسم القائمة بالأعلى للبدء.</p>`;
    detailCard.classList.add("hidden");
    return;
  }

  grid.innerHTML = userPlaylists
    .map(
      (pl) => `
      <div class="playlist-card ${pl.id === activePlaylistId ? "active" : ""}" data-select-pl="${pl.id}">
        <div>
          <div class="surah-name">${escapeSafe(pl.name)}</div>
          <div class="surah-meta">${pl.items.length} مقطع</div>
        </div>
        <button class="mini-btn" data-quick-play-pl="${pl.id}" title="تشغيل القائمة">▶</button>
      </div>`
    )
    .join("");

  grid.querySelectorAll("[data-select-pl]").forEach((card) => {
    card.addEventListener("click", (e) => {
      if (e.target.closest("[data-quick-play-pl]")) return;
      activePlaylistId = card.dataset.selectPl;
      renderPlaylists();
    });
  });

  grid.querySelectorAll("[data-quick-play-pl]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const pl = userPlaylists.find((p) => p.id === btn.dataset.quickPlayPl);
      if (!pl || !pl.items.length) return showToast("هذه القائمة فارغة حالياً.");
      playQueue(pl.items, 0);
    });
  });

  const activePl = userPlaylists.find((p) => p.id === activePlaylistId) || userPlaylists[0];
  activePlaylistId = activePl.id;
  detailCard.classList.remove("hidden");
  document.getElementById("playlistDetailTitle").textContent = activePl.name;
  document.getElementById("playlistDetailCount").textContent = `${activePl.items.length} مقطع`;

  const itemsList = document.getElementById("playlistItemsList");
  itemsList.innerHTML = activePl.items.length
    ? activePl.items
        .map(
          (t, idx) => `
        <div class="admin-row">
          <div style="cursor:pointer; flex:1;" data-play-pl-item="${idx}">
            <strong>${escapeSafe(t.title)}</strong>
            <div class="surah-meta">${escapeSafe(t.subtitle || "")}</div>
          </div>
          <button class="btn-danger" data-remove-pl-item="${idx}">إزالة</button>
        </div>`
        )
        .join("")
    : `<p class="muted">القائمة فارغة — اضغط زر (+) بجانب أي سورة أو تلاوة لإضافتها هنا.</p>`;

  itemsList.querySelectorAll("[data-play-pl-item]").forEach((el) => {
    el.addEventListener("click", () => playQueue(activePl.items, Number(el.dataset.playPlItem)));
  });

  itemsList.querySelectorAll("[data-remove-pl-item]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      activePl.items.splice(Number(btn.dataset.removePlItem), 1);
      await savePlaylistsState();
      renderPlaylists();
    });
  });

  document.getElementById("playWholePlaylistBtn").onclick = () => {
    if (!activePl.items.length) return showToast("القائمة فارغة حالياً.");
    playQueue(activePl.items, 0);
  };

  document.getElementById("deleteCurrentPlaylistBtn").onclick = async () => {
if (!(await appConfirm(`هل تريد حذف قائمة "${activePl.name}"؟`, "حذف القائمة", "حذف"))) return;
    userPlaylists = userPlaylists.filter((p) => p.id !== activePl.id);
    activePlaylistId = userPlaylists[0]?.id || null;
    await savePlaylistsState();
    renderPlaylists();
    showToast("تم حذف القائمة.");
  };
}

document.getElementById("createPlaylistForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const input = document.getElementById("newPlaylistName");
  const name = input.value.trim();
  if (!name) return;
  const newPl = { id: "pl_" + Date.now(), name, items: [] };
  userPlaylists = [newPl, ...userPlaylists];
  activePlaylistId = newPl.id;
  input.value = "";
  await savePlaylistsState();
  renderPlaylists();
  showToast(`تم إنشاء قائمة "${name}".`);
});

// Add-to-Playlist Modal
const playlistModal = document.getElementById("playlistModal");

function openAddToPlaylistModal(track) {
  pendingTrackForPlaylist = track;
  document.getElementById("playlistModalTrackTitle").textContent = `${track.title} — ${track.reciterName || ""}`;
  const listEl = document.getElementById("playlistModalList");

  listEl.innerHTML = userPlaylists.length
    ? userPlaylists
        .map(
          (pl) => `
        <div class="admin-row">
          <span>${escapeSafe(pl.name)} (${pl.items.length})</span>
          <button class="chip-btn" data-pick-pl="${pl.id}">+ إضافة</button>
        </div>`
        )
        .join("")
    : `<p class="muted">لا توجد قوائم بعد — أنشئ قائمة بالأسفل وسيتم الإضافة إليها مباشرة.</p>`;

  listEl.querySelectorAll("[data-pick-pl]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const pl = userPlaylists.find((p) => p.id === btn.dataset.pickPl);
      if (!pl || !pendingTrackForPlaylist) return;
      if (pl.items.some((x) => x.trackKey === pendingTrackForPlaylist.trackKey)) {
        showToast("المقطع موجود بالفعل في هذه القائمة.");
      } else {
        pl.items.push(pendingTrackForPlaylist);
        await savePlaylistsState();
        renderPlaylists();
        showToast(`تمت الإضافة إلى "${pl.name}".`);
      }
      playlistModal.classList.add("hidden");
    });
  });

  playlistModal.classList.remove("hidden");
}

document.getElementById("quickPlaylistForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const input = document.getElementById("quickPlaylistName");
  const name = input.value.trim();
  if (!name || !pendingTrackForPlaylist) return;

  const newPl = { id: "pl_" + Date.now(), name, items: [pendingTrackForPlaylist] };
  userPlaylists = [newPl, ...userPlaylists];
  activePlaylistId = newPl.id;
  input.value = "";
  await savePlaylistsState();
  renderPlaylists();
  playlistModal.classList.add("hidden");
  showToast(`تم إنشاء "${name}" وإضافة المقطع إليها.`);
});

document.getElementById("closePlaylistModal").addEventListener("click", () => playlistModal.classList.add("hidden"));
playlistModal.addEventListener("click", (e) => {
  if (e.target === playlistModal) playlistModal.classList.add("hidden");
});

function handleAddCurrentToPlaylist() {
  const track = currentPlaylist[currentTrackIndex];
  if (!track) return showToast("شغّل تلاوة أولاً لإضافتها لقائمة تشغيل.");
  openAddToPlaylistModal(track);
}
document.getElementById("playerAddPlaylistBtn")?.addEventListener("click", handleAddCurrentToPlaylist);
document.getElementById("fullAddPlBtn")?.addEventListener("click", handleAddCurrentToPlaylist);

// ================= 14. LISTENING STATISTICS =================
function persistStats(syncCloud = false) {
  localStorage.setItem("listening_stats", JSON.stringify(listeningStats));
  if (syncCloud && currentUser) {
    saveUserProfileData(currentUser.uid, { listeningStats }).catch(() => {});
  }
}

function recordTrackPlayStat(track) {
  if (track.surahId) {
    listeningStats.surahCounts[track.surahId] = (listeningStats.surahCounts[track.surahId] || 0) + 1;
  }
  const entry = {
    title: track.title,
    reciterName: track.reciterName || "منصة تلاوات",
    track,
    at: Date.now()
  };
  listeningStats.activityLog = [entry, ...(listeningStats.activityLog || [])].slice(0, 20);
  persistStats(true);
  renderStats();
  renderHomePage();
}

// عداد ثواني الاستماع الفعلي (دقيق ولا يتأثر بتقديم الشريط)
let statTickCounter = 0;
setInterval(() => {
  if (!audioEl.paused && !audioEl.ended && audioEl.currentTime > 0) {
    listeningStats.totalSeconds = (listeningStats.totalSeconds || 0) + 1;
    const track = currentPlaylist[currentTrackIndex];
    if (track && track.reciterId) {
      listeningStats.reciterSeconds[track.reciterId] =
        (listeningStats.reciterSeconds[track.reciterId] || 0) + 1;
    }
    statTickCounter++;
    if (statTickCounter % 15 === 0) {
      persistStats(true);
      renderStats();
    } else if (statTickCounter % 5 === 0) {
      persistStats(false);
    }
  }
}, 1000);

function formatHoursMinutes(totalSec = 0) {
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  if (hrs > 0) return `${hrs} س ${mins} د`;
  return `${mins} دقيقة`;
}

function renderStats() {
  const kpiGrid = document.getElementById("statsKpiGrid");
  if (!kpiGrid) return;

  const recEntries = Object.entries(listeningStats.reciterSeconds || {}).sort((a, b) => b[1] - a[1]);
  const surahEntries = Object.entries(listeningStats.surahCounts || {}).sort((a, b) => b[1] - a[1]);
  const topRec = recEntries.length ? RECITERS.find((r) => r.id === recEntries[0][0]) : null;
  const topSurah = surahEntries.length ? SURAHS.find((s) => s.id === Number(surahEntries[0][0])) : null;
  const totalPlays = (listeningStats.activityLog || []).length;

  kpiGrid.innerHTML = `
    <div class="kpi-card">
      <span class="kpi-label">إجمالي وقت الاستماع</span>
      <span class="kpi-value">${formatHoursMinutes(listeningStats.totalSeconds)}</span>
    </div>
    <div class="kpi-card">
      <span class="kpi-label">أكثر قارئ استماعاً</span>
      <span class="kpi-value">${topRec ? topRec.short : "—"}</span>
    </div>
    <div class="kpi-card">
      <span class="kpi-label">السورة الأكثر تكراراً</span>
      <span class="kpi-value">${topSurah ? `سورة ${topSurah.name}` : "—"}</span>
    </div>
    <div class="kpi-card">
      <span class="kpi-label">عمليات التشغيل المسجلة</span>
      <span class="kpi-value">${totalPlays}</span>
    </div>`;

  // Top Reciters Bars
  const recWrap = document.getElementById("statsTopReciters");
  const maxRecSec = recEntries[0]?.[1] || 1;
  recWrap.innerHTML = recEntries.length
    ? recEntries.slice(0, 6).map(([rid, sec]) => {
        const r = RECITERS.find((x) => x && x.id === rid);
        const pct = Math.max(6, Math.round((sec / maxRecSec) * 100));
        return `
        <div class="stat-bar-item">
          <div class="stat-bar-label">
            <span>${r ? r.name : rid}</span>
            <span class="muted">${formatHoursMinutes(sec)}</span>
          </div>
          <div class="stat-bar-track"><div class="stat-bar-fill" style="width:${pct}%"></div></div>
        </div>`;
      }).join("")
    : `<p class="muted">ابدأ الاستماع لتظهر إحصائيات القراء هنا.</p>`;

  // Top Surahs Bars
  const surahWrap = document.getElementById("statsTopSurahs");
  const maxSurahCount = surahEntries[0]?.[1] || 1;
  surahWrap.innerHTML = surahEntries.length
    ? surahEntries.slice(0, 6).map(([sid, count]) => {
        const s = SURAHS.find((x) => x.id === Number(sid));
        const pct = Math.max(8, Math.round((count / maxSurahCount) * 100));
        return `
        <div class="stat-bar-item">
          <div class="stat-bar-label">
            <span>سورة ${s ? s.name : sid}</span>
            <span class="muted">${count} مرة</span>
          </div>
          <div class="stat-bar-track"><div class="stat-bar-fill" style="width:${pct}%"></div></div>
        </div>`;
      }).join("")
    : `<p class="muted">لا توجد سور مسجلة بعد.</p>`;

  // Activity Log
  const logWrap = document.getElementById("statsActivityLog");
  const logs = listeningStats.activityLog || [];
  logWrap.innerHTML = logs.length
    ? logs.map((item, idx) => {
        const dateStr = new Date(item.at).toLocaleString("ar-EG", {
          month: "short", day: "numeric", hour: "2-digit", minute: "2-digit"
        });
        return `
        <div class="admin-row">
          <div>
            <strong>${escapeSafe(item.title)}</strong>
            <div class="surah-meta">${escapeSafe(item.reciterName)} • ${dateStr}</div>
          </div>
          <button class="chip-btn" data-replay-log="${idx}">تشغيل ▶</button>
        </div>`;
      }).join("")
    : `<p class="muted">سجل النشاط فارغ حالياً.</p>`;

  logWrap.querySelectorAll("[data-replay-log]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const entry = logs[Number(btn.dataset.replayLog)];
      if (entry && entry.track) playQueue([entry.track], 0);
    });
  });
}

document.getElementById("clearStatsBtn").addEventListener("click", async () => {
  if (!(await appConfirm("هل تريد تصفير جميع إحصائيات الاستماع وسجل النشاط؟", "تصفير الإحصائيات", "تصفير"))) return;
  listeningStats = { totalSeconds: 0, reciterSeconds: {}, surahCounts: {}, activityLog: [] };
  persistStats(true);
  renderStats();
  showToast("تم تصفير الإحصائيات.");
});

// ================= 15. ADVANCED SLEEP MODE =================
const sleepModal = document.getElementById("sleepModal");
const sleepModalBtn = document.getElementById("sleepModalBtn");
const cancelSleepBtn = document.getElementById("cancelSleepBtn");
const sleepStatusNote = document.getElementById("sleepStatusNote");
const sleepFadeCheckbox = document.getElementById("sleepFadeCheckbox");

function updateSleepUi() {
  const statusEl = document.getElementById("fullSleepStatus");
  if (sleepEndOfTrack) {
    if (statusEl) { statusEl.textContent = "نهاية السورة"; statusEl.classList.add("sleep-active"); }
    if (sleepStatusNote) sleepStatusNote.textContent = "سيتوقف الصوت تلقائياً عند انتهاء السورة الحالية.";
    cancelSleepBtn?.classList.remove("hidden");
  } else if (sleepRemainingSec > 0) {
    if (statusEl) { statusEl.textContent = formatTime(sleepRemainingSec); statusEl.classList.add("sleep-active"); }
    if (sleepStatusNote) sleepStatusNote.textContent = `الوقت المتبقي قبل الإيقاف: ${formatTime(sleepRemainingSec)}`;
    cancelSleepBtn?.classList.remove("hidden");
  } else {
    if (statusEl) { statusEl.textContent = "إيقاف"; statusEl.classList.remove("sleep-active"); }
    if (sleepStatusNote) sleepStatusNote.textContent = "اختر وقت إيقاف التلاوة تلقائياً";
    cancelSleepBtn?.classList.add("hidden");
  }
}

function startSleepMinutes(mins) {
  cancelSleepTimer(false);
  sleepRemainingSec = mins * 60;
  updateSleepUi();
  showToast(`سيتم إيقاف التلاوة تلقائياً بعد ${mins} دقيقة.`);

  sleepInterval = setInterval(() => {
    sleepRemainingSec--;
    if (sleepFadeCheckbox.checked && sleepRemainingSec <= 10 && sleepRemainingSec > 0) {
      audioEl.volume = Math.max(0.05, sleepRemainingSec / 10);
    }
    if (sleepRemainingSec <= 0) {
      audioEl.pause();
      audioEl.volume = 1;
      cancelSleepTimer(false);
      showToast("تم إيقاف التلاوة تلقائياً بواسطة وضع النوم.");
    } else {
      updateSleepUi();
    }
  }, 1000);
}

function cancelSleepTimer(notify = true) {
  clearInterval(sleepInterval);
  sleepInterval = null;
  sleepRemainingSec = 0;
  sleepEndOfTrack = false;
  audioEl.volume = 1;
  updateSleepUi();
  if (notify) showToast("تم إلغاء مؤقت النوم.");
}

function handleOpenSleepModal() {
  updateSleepUi();
  sleepModal?.classList.remove("hidden");
}
sleepModalBtn?.addEventListener("click", handleOpenSleepModal);
document.getElementById("fullSleepBtn")?.addEventListener("click", handleOpenSleepModal);
document.getElementById("closeSleepModal").addEventListener("click", () => sleepModal.classList.add("hidden"));
sleepModal.addEventListener("click", (e) => {
  if (e.target === sleepModal) sleepModal.classList.add("hidden");
});

sleepModal.querySelectorAll("[data-sleep-mins]").forEach((btn) => {
  btn.addEventListener("click", () => {
    startSleepMinutes(Number(btn.dataset.sleepMins));
    sleepModal.classList.add("hidden");
  });
});

document.getElementById("sleepEndOfTrackBtn").addEventListener("click", () => {
  cancelSleepTimer(false);
  sleepEndOfTrack = true;
  updateSleepUi();
  sleepModal.classList.add("hidden");
  showToast("سيتوقف الصوت مع نهاية السورة الحالية.");
});

cancelSleepBtn.addEventListener("click", () => {
  cancelSleepTimer(true);
  sleepModal.classList.add("hidden");
});



function buildSurahTrack(surahId, reciter = getActiveReciter()) {
  const s = SURAHS.find((item) => item.id === surahId);
  if (!s) return null;
  return {
    trackKey: `surah-${reciter.id}-${s.id}`,
    surahId: s.id,
    reciterId: reciter.id,
    reciterName: reciter.name,
    title: `سورة ${s.name}`,
    subtitle: `${reciter.style} • ${reciter.name}`,
    audioUrl: getSurahAudioUrl(s.id, reciter),
    filename: `${reciter.short}_سورة_${s.name}.mp3`
  };
}

function getTimeGreeting() {
  const hr = new Date().getHours();
  if (hr >= 4 && hr < 12) return "صباح الخير • أهلاً بك في منصة تلاوات";
  if (hr >= 12 && hr < 17) return "طاب يومك • أهلاً بك في منصة تلاوات";
  return "مساء الخير والسكينة • أهلاً بك في منصة تلاوات";
}

function renderHomePage() {
  const greetingEl = document.getElementById("homeGreeting");
  if (!greetingEl) return;
  greetingEl.textContent = getTimeGreeting();

  // --- 2 & 3: آخر تلاوة + زر متابعة الاستماع ---
  const lastCard = document.getElementById("homeLastPlayedCard");
  let savedTrack = null;
  try {
    savedTrack = JSON.parse(localStorage.getItem("last_played_track") || "null");
  } catch {
    savedTrack = null;
  }

  if (savedTrack) {
    const rec = RECITERS.find((r) => r.id === savedTrack.reciterId) || getActiveReciter();
    lastCard.innerHTML = `
      <div>
        <span class="hero-resume-tag">آخر تلاوة استمعت إليها</span>
        <div class="hero-resume-top" style="margin-top:10px;">
          ${buildAvatarHtml(rec)}
          <div>
            <div class="hero-resume-title">${escapeSafe(savedTrack.title)}</div>
            <div class="surah-meta">${escapeSafe(savedTrack.reciterName || rec.name)} • توقفت عند ${formatTime(savedTrack.time || 0)}</div>
          </div>
        </div>
      </div>
      <button class="btn-primary" id="homeContinueBtn">متابعة الاستماع ▶</button>
    `;
    document.getElementById("homeContinueBtn").onclick = () => {
      playQueue([savedTrack], 0, savedTrack.time || 0);
    };
  } else {
    const defRec = RECITERS[0];
    lastCard.innerHTML = `
      <div>
        <span class="hero-resume-tag">ابدأ استماعك الآن</span>
        <div class="hero-resume-top" style="margin-top:10px;">
          ${buildAvatarHtml(defRec)}
          <div>
            <div class="hero-resume-title">سورة الفاتحة</div>
            <div class="surah-meta">${defRec.name} • المصحف المرتل</div>
          </div>
        </div>
      </div>
      <button class="btn-primary" id="homeStartDefaultBtn">بدء الاستماع ▶</button>
    `;
    document.getElementById("homeStartDefaultBtn").onclick = () => {
      const t = buildSurahTrack(1, defRec);
      if (t) playQueue([t], 0);
    };
  }

  // --- 10: ملخص إحصائيات الاستماع الشخصية ---
  const recEntries = Object.entries(listeningStats.reciterSeconds || {}).sort((a, b) => b[1] - a[1]);
  const topRec = recEntries.length ? RECITERS.find((r) => r.id === recEntries[0][0]) : null;
  const khatmahPct = khatmahPlan
    ? `${Math.round(((khatmahPlan.completedDays || []).length / khatmahPlan.days) * 100)}%`
    : "لم تبدأ";
  const uniqueSurahsCount = Object.keys(listeningStats.surahCounts || {}).length;

  document.getElementById("homeStatsStrip").innerHTML = `
    <div class="kpi-card">
      <span class="kpi-label">إجمالي وقت الاستماع</span>
      <span class="kpi-value">${formatHoursMinutes(listeningStats.totalSeconds)}</span>
    </div>
    <div class="kpi-card">
      <span class="kpi-label">أكثر قارئ استماعاً</span>
      <span class="kpi-value">${topRec ? topRec.short : "—"}</span>
    </div>
    <div class="kpi-card">
      <span class="kpi-label">سور استمعت لها</span>
      <span class="kpi-value">${uniqueSurahsCount} / 114</span>
    </div>
    <div class="kpi-card">
      <span class="kpi-label">تقدم خطة الختمة</span>
      <span class="kpi-value">${khatmahPct}</span>
    </div>`;

  // --- 4: القراء المميزون والأصوات النادرة مع زر «عرض المزيد» + زر رفع الصورة للمشرف ---
  renderFeaturedReciterSpotlight();
  const recGrid = document.getElementById("homeRecitersGrid");
  mountHomeRecitersFilterPills();
  const allOrderedRecs = getFilteredHomeReciters();
  const visibleHomeRecs = allOrderedRecs.slice(0, homeRecitersVisibleCount);
  const isHomeAdm = isReciterPhotoAdmin();

  recGrid.innerHTML = visibleHomeRecs.map((r) => {
    const listens = reciterListens[r.id] || 0;
    return `
      <div class="home-reciter-card ${r.id === adminFeaturedReciterId ? "is-admin-featured" : ""}" data-home-reciter="${r.id}">
        ${r.id === adminFeaturedReciterId ? `<span class="home-feat-badge" title="اختيار إدارة تلاوات">⭐ مبرز</span>` : (r.id === pinnedReciterId ? `<span class="home-pin-badge" title="القارئ المثبّت">📌</span>` : "")}
        ${isHomeAdm ? `<button type="button" class="adm-feat-fab ${r.id === adminFeaturedReciterId ? "is-on" : ""}" data-admin-feature-reciter="${r.id}" title="${r.id === adminFeaturedReciterId ? "إلغاء الإبراز" : "إبراز القارئ للجميع"}">⭐</button>` : ""}
        ${isHomeAdm ? `<button type="button" class="adm-avatar-fab" data-admin-upload-avatar="${r.id}" title="رفع صورة لـ ${r.short}">${CAMERA_BTN_SVG}</button>` : ""}
        ${buildAvatarHtml(r)}
        <div class="surah-name">${r.short}</div>
        <div class="surah-meta">${listens > 0 ? `${listens} استماع` : r.country}</div>
      </div>`;
  }).join("");

  recGrid.querySelectorAll("[data-admin-feature-reciter]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleAdminFeaturedReciter(btn.dataset.adminFeatureReciter, false);
    });
  });

  recGrid.querySelectorAll("[data-admin-upload-avatar]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      triggerAdminUploadReciterPhoto(btn.dataset.adminUploadAvatar);
    });
  });

  recGrid.querySelectorAll("[data-home-reciter]").forEach((card) => {
    card.addEventListener("click", () => {
      switchTab("reciters");
      openReciterProfile(card.dataset.homeReciter);
    });
  });

  let homeMoreBar = document.getElementById("homeRecitersMoreBar");
  if (!homeMoreBar) {
    homeMoreBar = document.createElement("div");
    homeMoreBar.id = "homeRecitersMoreBar";
    homeMoreBar.className = "home-reciters-more-bar";
    recGrid.insertAdjacentElement("afterend", homeMoreBar);
  }
  const remHome = allOrderedRecs.length - visibleHomeRecs.length;
  if (remHome > 0) {
    homeMoreBar.innerHTML = `
      <button type="button" class="home-more-btn" id="homeRecitersMoreBtn">عرض المزيد من القراء (+${remHome} قارئ) ▾</button>
      ${homeRecitersVisibleCount > 8 ? `<button type="button" class="home-more-btn secondary" id="homeRecitersLessBtn">عرض أقل ▴</button>` : ""}
      <button type="button" class="home-more-btn secondary" id="homeRecitersAllTabBtn">البحث والدليل الكامل ←</button>
    `;
    document.getElementById("homeRecitersMoreBtn").onclick = () => {
      homeRecitersVisibleCount = Math.min(allOrderedRecs.length, homeRecitersVisibleCount + 16);
      renderHomePage();
    };
  } else if (allOrderedRecs.length > 8) {
    homeMoreBar.innerHTML = `
      <button type="button" class="home-more-btn secondary" id="homeRecitersLessBtn">عرض أقل ▴</button>
      <button type="button" class="home-more-btn" id="homeRecitersAllTabBtn">البحث في كل القراء (${allOrderedRecs.length}) ←</button>
    `;
  } else {
    homeMoreBar.innerHTML = "";
  }
  document.getElementById("homeRecitersLessBtn")?.addEventListener("click", () => {
    homeRecitersVisibleCount = 8;
    renderHomePage();
    recGrid.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
  document.getElementById("homeRecitersAllTabBtn")?.addEventListener("click", () => switchTab("reciters"));

  // --- 9: التلاوات المختارة يومياً (تتجدد تلقائياً كل يوم) ---
  const today = new Date();
  document.getElementById("homeDailyDateBadge").textContent = today.toLocaleDateString("ar-EG", {
    weekday: "long", day: "numeric", month: "long"
  });

  const daySeed = Math.floor(today.getTime() / 86400000);
  const dailyItems = [];
  for (let i = 0; i < 3; i++) {
    const pick = DAILY_PICKS_POOL[(daySeed + i * 2) % DAILY_PICKS_POOL.length];
    const rec = RECITERS.find((r) => r.id === pick.reciterId) || RECITERS[0];
    const s = SURAHS.find((x) => x.id === pick.surahId);
    if (s) {
      dailyItems.push({
        title: `سورة ${s.name}`,
        subtitle: `${rec.short} • ${pick.note}`,
        reciter: rec,
        track: buildSurahTrack(s.id, rec)
      });
    }
  }
  if (khashiaList.length) {
    const k = khashiaList[daySeed % khashiaList.length];
    dailyItems[2] = {
      title: k.title,
      subtitle: k.subtitle || "تلاوة خاشعة مختارة",
      reciter: RECITERS[0],
      coverUrl: k.coverUrl,
      track: {
        trackKey: `khashia-${k.id}`,
        reciterName: k.reciter || "تلاوة خاشعة",
        title: k.title,
        subtitle: k.subtitle || "تلاوة خاشعة",
        audioUrl: k.audioUrl,
        filename: `${k.title}.mp3`
      }
    };
  }

  const dailyGrid = document.getElementById("homeDailyGrid");
  dailyGrid.innerHTML = dailyItems
    .map(
      (item, idx) => `
      <div class="home-daily-card">
        <div class="home-daily-info">
          ${item.coverUrl
            ? `<div class="avatar-circle"><img src="${item.coverUrl}" alt="" /></div>`
            : buildAvatarHtml(item.reciter)}
          <div>
            <div class="surah-name">${escapeSafe(item.title)}</div>
            <div class="surah-meta">${escapeSafe(item.subtitle)}</div>
          </div>
        </div>
        <button class="mini-btn" data-play-daily="${idx}" title="تشغيل">▶</button>
      </div>`
    )
    .join("");

  dailyGrid.querySelectorAll("[data-play-daily]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = dailyItems[Number(btn.dataset.playDaily)];
      if (item && item.track) playQueue([item.track], 0);
    });
  });

  // --- 6: قوائم تشغيل مميزة (16 قائمة فاخرة تتجدد تلقائياً كل 3 أيام) ---
  const plGrid = document.getElementById("homeFeaturedPlaylistsGrid");
  if (plGrid) {
    const CYCLE_DAYS = 3;
    const batchCount = Math.max(1, Math.ceil(CURATED_PLAYLISTS.length / 4));
    const autoCycleIdx = Math.floor(Date.now() / (CYCLE_DAYS * 86400000));
    const manualShift = Number(window.__tilawatCuratedShift || 0);
    const activeBatch = (autoCycleIdx + manualShift) % batchCount;
    const remDays = CYCLE_DAYS - (Math.floor(Date.now() / 86400000) % CYCLE_DAYS);
    const activePlaylists = CURATED_PLAYLISTS.slice(activeBatch * 4, activeBatch * 4 + 4);

    // إضافة شارة التجديد وزر تبديل المجموعة بجانب عنوان القسم
    const plHead = plGrid.previousElementSibling;
    if (plHead && !document.getElementById("curatedCycleMetaWrap")) {
      const wrap = document.createElement("div");
      wrap.id = "curatedCycleMetaWrap";
      wrap.style.cssText = "display:inline-flex;align-items:center;gap:7px;flex-wrap:wrap;";
      wrap.innerHTML =
        '<span class="badge-soft" id="curatedCycleBadge" style="font-size:0.74rem;">تتجدد كل 3 أيام • مجموعة ' + (activeBatch + 1) + '/' + batchCount + '</span>' +
        '<button type="button" class="chip-btn" id="curatedNextBatchBtn" style="font-size:0.75rem;padding:4px 10px;">مجموعة أخرى ↻</button>';
      plHead.insertBefore(wrap, plHead.lastElementChild);
      document.getElementById("curatedNextBatchBtn").onclick = () => {
        window.__tilawatCuratedShift = (Number(window.__tilawatCuratedShift || 0) + 1) % batchCount;
        renderHomePage();
      };
    } else {
      const bEl = document.getElementById("curatedCycleBadge");
      if (bEl) bEl.textContent = "تتجدد كل " + CYCLE_DAYS + " أيام (متبقي " + remDays + " ي) • " + (activeBatch + 1) + "/" + batchCount;
    }

    plGrid.style.gridTemplateColumns = "repeat(auto-fit, minmax(230px, 1fr))";
    plGrid.innerHTML = activePlaylists.map((pl) => {
      const rec = RECITERS.find((r) => r.id === pl.reciterId) || getActiveReciter();
      return `
      <div class="home-pl-card" style="background:${pl.mood || "var(--surface)"}; color:#f8f5ec; border-color:rgba(224,190,116,0.34); position:relative; overflow:hidden;">
        <div style="display:flex;flex-direction:column;gap:7px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
            <span class="home-pl-badge" style="background:rgba(224,190,116,0.18);color:#f4d88c;padding:3px 9px;border-radius:999px;font-weight:800;">${pl.badge}</span>
            <span style="font-size:0.72rem;color:rgba(248,245,236,0.72);font-weight:700;">${pl.surahIds.length} سور</span>
          </div>
          <div class="surah-name" style="color:#fffaf0;font-size:1.02rem;line-height:1.35;">${pl.title}</div>
          <div class="surah-meta" style="color:rgba(248,245,236,0.78);font-size:0.8rem;line-height:1.55;">${pl.desc}</div>
        </div>
        <div class="home-pl-footer" style="margin-top:8px;padding-top:9px;border-top:1px solid rgba(255,255,255,0.1);display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div style="display:flex;align-items:center;gap:7px;min-width:0;">
            ${buildAvatarHtml(rec, "avatar-sm")}
            <span style="font-size:0.76rem;color:#e7d5a5;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${rec.short}</span>
          </div>
          <button class="btn-primary" style="padding:6px 13px;font-size:0.8rem;background:linear-gradient(135deg,#eccd82,#b88b3a);color:#061b14;border:none;flex-shrink:0;" data-play-curated-id="${pl.id}">تشغيل ▶</button>
        </div>
      </div>`;
    }).join("");

    plGrid.querySelectorAll("[data-play-curated-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pl = CURATED_PLAYLISTS.find((x) => x.id === btn.dataset.playCuratedId);
        if (!pl) return;
        const rec = RECITERS.find((r) => r.id === pl.reciterId) || getActiveReciter();
        const queue = pl.surahIds.map((sid) => buildSurahTrack(sid, rec)).filter(Boolean);
        if (queue.length) {
          playQueue(queue, 0);
          showToast(`🎧 جاري تشغيل "${pl.title}" بصوت ${rec.short}`);
        }
      });
    });
  }

  // --- 5: السور الأكثر استماعاً ---
  const mostWrap = document.getElementById("homeMostListenedList");
  const sortedMost = Object.entries(listeningStats.surahCounts || {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const mostDisplay = sortedMost.length
    ? sortedMost.map(([sid, cnt]) => ({ surah: SURAHS.find((s) => s.id === Number(sid)), meta: `${cnt} مرة استماع` }))
    : [18, 2, 36, 55, 67].map((sid) => ({ surah: SURAHS.find((s) => s.id === sid), meta: "مقترحة للاستماع" }));

  mostWrap.innerHTML = mostDisplay
    .filter((x) => x.surah)
    .map(
      ({ surah, meta }) => `
      <div class="home-compact-row" data-home-play-surah="${surah.id}">
        <div>
          <div class="surah-name">سورة ${surah.name}</div>
          <div class="surah-meta">${meta} • ${surah.ayahs} آية</div>
        </div>
        <span class="mini-btn">▶</span>
      </div>`
    )
    .join("");

  mostWrap.querySelectorAll("[data-home-play-surah]").forEach((row) => {
    row.addEventListener("click", () => {
      const t = buildSurahTrack(Number(row.dataset.homePlaySurah), getActiveReciter());
      if (t) playQueue([t], 0);
    });
  });

  // --- 8: السور التي استمع إليها مؤخراً ---
  const recentWrap = document.getElementById("homeRecentList");
  const recentLogs = (listeningStats.activityLog || []).slice(0, 5);
  recentWrap.innerHTML = recentLogs.length
    ? recentLogs
        .map(
          (item, idx) => `
        <div class="home-compact-row" data-home-replay="${idx}">
          <div>
            <div class="surah-name">${escapeSafe(item.title)}</div>
            <div class="surah-meta">${escapeSafe(item.reciterName)}</div>
          </div>
          <span class="mini-btn">▶</span>
        </div>`
        )
        .join("")
    : `<p class="muted" style="padding:10px 0;">ابدأ بتشغيل أي سورة ليظهر سجل استماعك الأخير هنا.</p>`;

  recentWrap.querySelectorAll("[data-home-replay]").forEach((row) => {
    row.addEventListener("click", () => {
      const entry = recentLogs[Number(row.dataset.homeReplay)];
      if (entry && entry.track) playQueue([entry.track], 0);
    });
  });

  // --- 7: المفضلة السريعة ---
  const favWrap = document.getElementById("homeFavoritesGrid");
  const favSurahs = SURAHS.filter((s) => favorites.includes(s.id)).slice(0, 6);
  if (!favSurahs.length) {
    favWrap.innerHTML = `<p class="muted">اضغط على أيقونة القلب (♡) بجانب أي سورة لحفظها هنا والوصول إليها بسرعة.</p>`;
  } else {
    favWrap.innerHTML = favSurahs
      .map(
        (s) => `
        <div class="home-compact-row" data-home-fav-play="${s.id}">
          <div>
            <div class="surah-name">سورة ${s.name}</div>
            <div class="surah-meta">${s.type} • ${s.ayahs} آية</div>
          </div>
          <span class="mini-btn">▶</span>
        </div>`
      )
      .join("");

    favWrap.querySelectorAll("[data-home-fav-play]").forEach((row) => {
      row.addEventListener("click", () => {
        const t = buildSurahTrack(Number(row.dataset.homeFavPlay), getActiveReciter());
        if (t) playQueue([t], 0);
      });
    });
  }
  renderHomeMushafCard();
}
function renderHomeMushafCard() {
  const wrap = document.getElementById("homeMushafCard");
  if (!wrap) return;

  let bm = null;
  let lastRead = null;
  try { bm = JSON.parse(localStorage.getItem("tilawat_mushaf_bookmark") || "null"); } catch {}
  try { lastRead = JSON.parse(localStorage.getItem("tilawat_mushaf_last_read") || "null"); } catch {}

  if (bm && bm.page && bm.key) {
    const resumeHref = `mushaf.html?page=${bm.page}&ayah=${encodeURIComponent(bm.key)}`;
    const lastBtn =
      lastRead && lastRead.page && Number(lastRead.page) !== Number(bm.page)
        ? `<a class="btn-outline" href="mushaf.html?page=${lastRead.page}">آخر صفحة (${lastRead.page})</a>`
        : "";

    wrap.innerHTML = `
      <div class="home-mushaf-ribbon is-bookmark" title="علامة الوقف المحفوظة"></div>
      <div class="home-mushaf-info">
        <div class="home-mushaf-tags">
          <span class="hero-eyebrow">آخر وقوف في المصحف</span>
          <span class="badge-soft">صفحة ${bm.page}</span>
          <span class="badge-soft">سورة ${escapeSafe(bm.surahName || "")} • آية ${bm.ayah}</span>
        </div>
        ${bm.text ? `<div class="home-mushaf-ayah">﴿ ${escapeSafe(bm.text)} ﴾</div>` : ""}
      </div>
      <div class="home-mushaf-actions">
        <a class="btn-primary" href="${resumeHref}">استكمال من العلامة ←</a>
        ${lastBtn}
      </div>`;
  } else if (lastRead && lastRead.page) {
    wrap.innerHTML = `
      <div class="home-mushaf-ribbon"></div>
      <div class="home-mushaf-info">
        <div class="home-mushaf-tags">
          <span class="hero-eyebrow">آخر صفحة قرأتها</span>
          <span class="badge-soft">صفحة ${lastRead.page}</span>
        </div>
        <div class="hero-resume-title">سورة ${escapeSafe(lastRead.surahName || "الفاتحة")}</div>
        <div class="surah-meta">${escapeSafe(lastRead.juzHeader || "اضغط مطولاً على أي آية داخل المصحف لحفظ علامة الوقف")}</div>
      </div>
      <div class="home-mushaf-actions">
        <a class="btn-primary" href="mushaf.html?page=${lastRead.page}">متابعة القراءة ←</a>
      </div>`;
  } else {
    wrap.innerHTML = `
      <div class="home-mushaf-ribbon"></div>
      <div class="home-mushaf-info">
        <div class="home-mushaf-tags">
          <span class="hero-eyebrow">مصحف المدينة المنورة</span>
          <span class="badge-soft">604 صفحة • بالرسم العثماني</span>
        </div>
        <div class="hero-resume-title">ابدأ وردك اليومي من المصحف الشريف</div>
        <div class="surah-meta">قراءة آية بآية، تكرار للحفظ، 5 تفاسير، و8 ثيمات ورقية مريحة للعين.</div>
      </div>
      <div class="home-mushaf-actions">
        <a class="btn-primary" href="mushaf.html">فتح المصحف الآن ←</a>
      </div>`;
  }
}

// تحديث الكارت تلقائياً فور الرجوع من صفحة المصحف دون الحاجة لعمل Refresh
window.addEventListener("focus", renderHomeMushafCard);
window.addEventListener("pageshow", renderHomeMushafCard);
// أزرار التنقل السريع في الرئيسية واللوجو
document.getElementById("brandHomeBtn").addEventListener("click", () => {
  switchTab("home");
  renderHomePage();
});
document.getElementById("heroBrowseQuranBtn").addEventListener("click", () => switchTab("quran"));
document.getElementById("heroOpenKhatmahBtn").addEventListener("click", () => switchTab("khatmah"));
document.querySelectorAll("[data-go-tab]").forEach((btn) => {
  btn.addEventListener("click", () => switchTab(btn.dataset.goTab));
});
// ================= 17. SURAH DETAIL PAGE & LIBRARY CONTROLS =================
function openSurahDetail(surahId) {
  const surah = SURAHS.find((s) => s.id === surahId);
  if (!surah) return;

  activeDetailSurahId = surahId;
  switchTab("quran");
  document.getElementById("quranLibraryView").classList.add("hidden");
  document.getElementById("surahDetailView").classList.remove("hidden");

  const isFav = favorites.includes(surah.id);
  const prog = surahProgressMap[surah.id];
  const progPct = prog && prog.percent ? Math.round(prog.percent) : 0;

  document.getElementById("surahDetailHero").innerHTML = `
    <div class="surah-detail-main">
      <div class="surah-detail-badge">${surah.id}</div>
      <div>
        <h2 style="font-family:'Amiri',serif; font-size:1.75rem;">سورة ${surah.name}</h2>
        <div class="surah-meta">${surah.type} • ${surah.ayahs} آية • ترتيب المصحف ${surah.id}</div>
        ${
          progPct > 0
            ? `<div class="surah-progress-wrap" style="margin-top:8px; max-width:260px;">
                 <div class="surah-progress-track"><div class="surah-progress-fill" style="width:${progPct}%"></div></div>
                 <span class="surah-progress-label">وصلت إلى ${progPct}%</span>
               </div>`
            : ""
        }
      </div>
    </div>
    <div class="profile-actions-row">
      <button class="btn-primary" id="detailReadBtn">قراءة الآيات 📖</button>
      <a class="btn-outline" href="mushaf.html?surah=${surah.id}" style="text-decoration:none;">المصحف الورقي</a>
      <button class="btn-outline ${isFav ? "active-state" : ""}" id="detailFavBtn">
        ${isFav ? "♥ في المفضلة" : "♡ للمفضلة"}
      </button>
    </div>`;

  document.getElementById("detailReadBtn").onclick = () => openSurahReader(surah.id, getActiveReciter());
  document.getElementById("detailFavBtn").onclick = async () => {
    if (!currentUser) return openAuthModal("سجّل دخولك أولاً لحفظ السور في المفضلة.");
    favorites = favorites.includes(surah.id)
      ? favorites.filter((f) => f !== surah.id)
      : [...favorites, surah.id];
    await saveUserFavorites(currentUser.uid, favorites);
    renderSurahs();
    renderFavorites();
    openSurahDetail(surah.id);
  };

  document.getElementById("surahRecitersHeading").textContent = `جميع القراء المتاحين لسورة ${surah.name}`;
  const activeTrack = currentPlaylist[currentTrackIndex];
  const listEl = document.getElementById("surahRecitersList");

  listEl.innerHTML = getOrderedReciters().map((r) => {
    const isThisPlaying = activeTrack && activeTrack.trackKey === `surah-${r.id}-${surah.id}`;
    return `
      <div class="surah-reciter-row ${isThisPlaying ? "playing" : ""}">
        <div class="surah-reciter-info" data-detail-reciter-profile="${r.id}">
          ${buildAvatarHtml(r)}
          <div>
            <div class="surah-name">${r.name}</div>
            <div class="surah-meta">${r.country} • ${r.style}</div>
          </div>
        </div>
        <div class="card-actions">
          <button class="mini-btn" data-detail-play="${r.id}" title="تشغيل بصوت القارئ">▶</button>
          <button class="mini-btn" data-detail-read="${r.id}" title="قراءة مع القارئ">📖</button>
          <button class="mini-btn" data-detail-pl="${r.id}" title="إضافة لقائمة">+</button>
          <button class="mini-btn" data-detail-dl="${r.id}" title="تحميل">↓</button>
        </div>
      </div>`;
  }).join("");

  listEl.querySelectorAll("[data-detail-reciter-profile]").forEach((el) => {
    el.addEventListener("click", () => {
      switchTab("reciters");
      openReciterProfile(el.dataset.detailReciterProfile);
    });
  });

  listEl.querySelectorAll("[data-detail-play]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const rec = RECITERS.find((r) => r.id === btn.dataset.detailPlay);
      if (!rec) return;
      const queue = SURAHS.map((s) => buildSurahTrack(s.id, rec));
      const idx = queue.findIndex((t) => t.surahId === surah.id);
      playQueue(queue, idx);
    });
  });

  listEl.querySelectorAll("[data-detail-read]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const rec = RECITERS.find((r) => r.id === btn.dataset.detailRead);
      if (rec) openSurahReader(surah.id, rec);
    });
  });

  listEl.querySelectorAll("[data-detail-pl]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const rec = RECITERS.find((r) => r.id === btn.dataset.detailPl);
      const t = rec && buildSurahTrack(surah.id, rec);
      if (t) openAddToPlaylistModal(t);
    });
  });

  listEl.querySelectorAll("[data-detail-dl]").forEach((btn) => {
    btn.addEventListener("click", () => {
const rec = RECITERS.find((r) => r.id === btn.dataset.detailDl);
   const t = rec && buildSurahTrack(surah.id, rec);
   if (t) saveTrackOffline(t, btn);
    });
  });
}

document.getElementById("backToLibraryBtn").addEventListener("click", () => {
  activeDetailSurahId = null;
  document.getElementById("surahDetailView").classList.add("hidden");
  document.getElementById("quranLibraryView").classList.remove("hidden");
  renderSurahs();
});

// أدوات الترتيب + Grid/List + استعادة المخفي
const surahSortSelect = document.getElementById("surahSortSelect");
const viewGridBtn = document.getElementById("viewGridBtn");
const viewListBtn = document.getElementById("viewListBtn");

function syncLibraryControlsUI() {
  if (surahSortSelect) surahSortSelect.value = surahSortMode;
  if (viewGridBtn) viewGridBtn.classList.toggle("active", surahViewMode === "grid");
  if (viewListBtn) viewListBtn.classList.toggle("active", surahViewMode === "list");
}

surahSortSelect.addEventListener("change", (e) => {
  surahSortMode = e.target.value;
  localStorage.setItem("surah_sort_mode", surahSortMode);
  renderSurahs();
});

viewGridBtn.addEventListener("click", () => {
  surahViewMode = "grid";
  localStorage.setItem("surah_view_mode", "grid");
  syncLibraryControlsUI();
  renderSurahs();
});

viewListBtn.addEventListener("click", () => {
  surahViewMode = "list";
  localStorage.setItem("surah_view_mode", "list");
  syncLibraryControlsUI();
  renderSurahs();
});

document.getElementById("restoreHiddenSurahsBtn").addEventListener("click", () => {
  hiddenSurahs = [];
  localStorage.setItem("hidden_surahs", "[]");
  renderSurahs();
  showToast("تم إظهار جميع السور مجدداً.");
});

function saveCurrentSurahProgress() {
  const track = currentPlaylist[currentTrackIndex];
  if (!track || !audioEl.duration) return;
  const sec = Math.floor(audioEl.currentTime);
  localStorage.setItem("last_played_track", JSON.stringify({ ...track, time: sec }));

  if (track.surahId) {
    const percent = Math.min(100, (audioEl.currentTime / audioEl.duration) * 100);
    surahProgressMap[track.surahId] = {
      time: sec,
      duration: Math.floor(audioEl.duration),
      percent,
      reciterId: track.reciterId
    };
    localStorage.setItem("surah_progress_map", JSON.stringify(surahProgressMap));

    const barEl = document.querySelector(`[data-surah-prog="${track.surahId}"]`);
    if (barEl) barEl.style.width = `${Math.round(percent)}%`;
  }
}

// ================= 18. PRO AUDIO PLAYER (WAVEFORM, A-B, QUEUE, FULL, VOLUME, KEYS) =================
const miniWaveformEl = document.getElementById("miniWaveform");
const fullWaveformEl = document.getElementById("fullWaveform");
const fullPlayerModal = document.getElementById("fullPlayerModal");
const showPlayerFab = document.getElementById("showPlayerFab");
const queueModal = document.getElementById("queueModal");
const shortcutsModal = document.getElementById("shortcutsModal");
const volumeSlider = document.getElementById("volumeSlider");
const muteBtn = document.getElementById("muteBtn");

function buildWaveformBars(container, count) {
  if (!container) return;
  const bars = [];
  for (let i = 0; i < count; i++) {
    const h = Math.round(28 + Math.abs(Math.sin(i * 0.65) * 44 + Math.cos(i * 1.3) * 24));
    bars.push(`<span class="wave-bar" style="height:${Math.min(100, h)}%"></span>`);
  }
  container.innerHTML = bars.join("");
}

function attachWaveformSeek(container) {
  if (!container) return;
  container.addEventListener("click", (e) => {
    if (!audioEl.duration) return;
    const rect = container.getBoundingClientRect();
    // الصفحة RTL: التقدم من اليمين إلى اليسار
    const ratio = Math.max(0, Math.min(1, (rect.right - e.clientX) / rect.width));
    audioEl.currentTime = ratio * audioEl.duration;
    updateWaveformsProgress();
  });
}

function updateWaveformsProgress() {
const isLive = audioEl.duration === Infinity;
  const dur = isLive ? Infinity : (audioEl.duration || 0);
  const ratio = isLive ? 1 : (dur ? audioEl.currentTime / dur : 0);
  const aRatio = dur && abPointA !== null ? abPointA / dur : null;
  const bRatio = dur && abPointB !== null ? abPointB / dur : null;

  [miniWaveformEl, fullWaveformEl].forEach((wf) => {
    if (!wf) return;
    const bars = wf.children;
    const total = bars.length;
    for (let i = 0; i < total; i++) {
      const pos = i / total;
      const inAb = aRatio !== null && bRatio !== null && pos >= aRatio && pos <= bRatio;
      bars[i].classList.toggle("in-ab", inAb);
      bars[i].classList.toggle("played", !inAb && pos <= ratio);
    }
  });

  document.getElementById("fullCurrentTime").textContent = formatTime(audioEl.currentTime || 0);
  document.getElementById("fullTotalDuration").textContent = formatTime(dur);
}

function updateProPlayerTrackUI(track) {
  const isRadioTrack = Boolean(track.isRadio || track.trackKey?.startsWith("rad") || track.reciterName === "إذاعة مباشرة");
  const matchedRec = track.reciterId ? RECITERS.find((r) => r.id === track.reciterId) : null;
  const displayRec = isRadioTrack
    ? { name: track.title || "إذاعة مباشرة", avatar: "", isRadio: true }
    : (matchedRec || { name: track.reciterName || "منصة تلاوات", avatar: track.avatar || "" });
  const miniWrap = document.getElementById("playerAvatarWrap");
  const fullWrap = document.getElementById("fullPlayerAvatarWrap");
  if (miniWrap) miniWrap.innerHTML = buildAvatarHtml(displayRec, "", { isRadio: isRadioTrack });
  if (fullWrap) fullWrap.innerHTML = buildAvatarHtml(displayRec, "avatar-lg", { isRadio: isRadioTrack });
  const fpTitleEl = document.getElementById("fullPlayerTitle");
  const fpSubEl = document.getElementById("fullPlayerSub");
  const fabTitleEl = document.getElementById("showPlayerFabTitle");
  if (fpTitleEl) fpTitleEl.textContent = track.title;
  if (fpSubEl) fpSubEl.textContent = track.subtitle || displayRec.name;
  if (fabTitleEl) fabTitleEl.textContent = track.title;
  const ambientEl = document.getElementById("fullAmbientBg");
  if (ambientEl) {
    ambientEl.style.backgroundImage = "none";
    ambientEl.classList.add("has-mosque-svg");
    ambientEl.dataset.mode = isRadioTrack ? "radio" : "reciter";
    if (!ambientEl.querySelector(".full-mosque-svg")) {
      ambientEl.innerHTML = TILAWAT_SVG_MOSQUE_FULL_BG;
    }
  }
  if (isPlayerCollapsed && showPlayerFab) showPlayerFab.classList.remove("hidden");
  if (!queueModal.classList.contains("hidden")) renderQueueModal();
}

const SVG_PLAY = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.14v14l11-7-11-7z"/></svg>`;
const SVG_PAUSE = `<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4.2" height="14" rx="1.4"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.4"/></svg>`;

function syncPlayingStateUI(playing) {
  const svg = playing ? SVG_PAUSE : SVG_PLAY;
  playPauseBtn.innerHTML = svg;
  const fullBtn = document.getElementById("fullPlayPauseBtn");
  if (fullBtn) fullBtn.innerHTML = svg;
  playerBar.classList.toggle("is-playing", playing);
  fullPlayerModal.classList.toggle("is-playing", playing);
  if (showPlayerFab) if (showPlayerFab) showPlayerFab.classList.toggle("is-playing", playing);
}

// --- A-B Repeat ---
function updateABUi() {
  const miniBtn = document.getElementById("abRepeatBtn");
  const fullBtn = document.getElementById("fullAbRepeatBtn");
  const statusPill = document.getElementById("abStatusPill");

  let label = "A-B";
  let active = false;
  if (abPointA !== null && abPointB === null) {
    label = "A ✓";
    active = true;
    statusPill.textContent = `بداية المقطع A عند ${formatTime(abPointA)} — اضغط ثانية لتحديد B`;
    statusPill.classList.remove("hidden");
  } else if (abPointA !== null && abPointB !== null) {
    label = "A-B ✓";
    active = true;
    statusPill.textContent = `تكرار المقطع: ${formatTime(abPointA)} ← ${formatTime(abPointB)}`;
    statusPill.classList.remove("hidden");
  } else {
    statusPill.classList.add("hidden");
  }

  [miniBtn, fullBtn].forEach((b) => {
    if (!b) return;
    b.textContent = label;
    b.classList.toggle("active", active);
  });
  updateWaveformsProgress();
}

function resetABRepeat(notify = false) {
  abPointA = null;
  abPointB = null;
  updateABUi();
  if (notify) showToast("تم إلغاء تكرار المقطع A-B.");
}

function cycleABRepeat() {
  if (!audioEl.duration) return showToast("شغّل تلاوة أولاً لاستخدام تكرار المقطع A-B.");
  if (abPointA === null) {
    abPointA = audioEl.currentTime;
    updateABUi();
    showToast(`تم تحديد بداية المقطع A عند ${formatTime(abPointA)}.`);
  } else if (abPointB === null) {
    if (audioEl.currentTime <= abPointA + 1) {
      return showToast("انتظر ثانية على الأقل بعد النقطة A لتحديد نهاية المقطع B.");
    }
    abPointB = audioEl.currentTime;
    updateABUi();
    showToast(`تم تفعيل تكرار المقطع (${formatTime(abPointA)} - ${formatTime(abPointB)}).`);
  } else {
    resetABRepeat(true);
  }
}

function handleABRepeatTick() {
  if (abPointA !== null && abPointB !== null && audioEl.currentTime >= abPointB) {
    audioEl.currentTime = abPointA;
  }
}

document.getElementById("abRepeatBtn").addEventListener("click", cycleABRepeat);
document.getElementById("fullAbRepeatBtn").addEventListener("click", cycleABRepeat);

function applyVolume(val) {
  const v = Math.max(0, Math.min(1, Number(val)));
  audioEl.volume = v;
  volumeSlider.value = v;
  localStorage.setItem("player_volume", String(v));
  if (v === 0) {
    muteBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`;
  } else if (v < 0.5) {
    muteBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>`;
  } else {
    muteBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
  }
}
applyVolume(savedVolume);

volumeSlider.addEventListener("input", (e) => applyVolume(e.target.value));
muteBtn.addEventListener("click", () => {
  if (audioEl.volume > 0) {
    savedVolume = audioEl.volume;
    applyVolume(0);
  } else {
    applyVolume(savedVolume || 1);
  }
});

// --- Hide / Show Mini Player ---
// --- Ambient Micro Widget & OS Picture-in-Picture Engine ---
const ambientWidget = document.getElementById("ambientMicroWidget");
const pipCanvas = document.getElementById("pipCanvas");
const pipVideo = document.getElementById("pipVideo");
let pipStreamStarted = false;

function syncAmbientWidgetUI() {
  const track = currentPlaylist[currentTrackIndex];
  if (!track || !ambientWidget) return;
  const rec = RECITERS.find((r) => r.id === track.reciterId) || getActiveReciter();
  document.getElementById("amwTitle").textContent = track.title;
  document.getElementById("amwSub").textContent = rec.short || "منصة تلاوات";
  document.getElementById("amwAvatar").innerHTML = rec.avatar
    ? `<img src="${rec.avatar}" alt="" />`
    : `<span>${rec.initials || "م"}</span>`;

  const isPlayingNow = !audioEl.paused && !audioEl.ended;
  document.getElementById("amwPlayPauseBtn").innerHTML = isPlayingNow ? SVG_PAUSE : SVG_PLAY;
  drawPipCanvasFrame(track, rec);
}

function setPlayerCollapsed(collapsed) {
  isPlayerCollapsed = collapsed;
  playerBar.classList.toggle("collapsed", collapsed);
  if (collapsed && currentPlaylist.length) {
    ambientWidget?.classList.remove("hidden");
    syncAmbientWidgetUI();
  } else {
    ambientWidget?.classList.add("hidden");
  }
}

document.getElementById("hidePlayerBtn")?.addEventListener("click", () => setPlayerCollapsed(true));
document.getElementById("amwExpandBtn")?.addEventListener("click", () => setPlayerCollapsed(false));
document.getElementById("amwInfoClick")?.addEventListener("click", openFullPlayer);
document.getElementById("amwPlayPauseBtn")?.addEventListener("click", () => playPauseBtn.click());

// ================= FLOATING PIP: CIRCULAR AVATAR & LIVE AUDIO EQUALIZER =================
let pipAnimationId = null;
let cachedPipImg = null;
let cachedPipImgUrl = "";
let pipImgLoaded = false;

// تحميل صورة الشيخ مسبقاً بشكل آمن دون حجب الكانفاس
function loadPipAvatarImage(url) {
  if (!url) {
    cachedPipImg = null;
    cachedPipImgUrl = "";
    pipImgLoaded = false;
    return;
  }
  if (cachedPipImgUrl === url && pipImgLoaded) return;
  cachedPipImgUrl = url;
  pipImgLoaded = false;
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    cachedPipImg = img;
    pipImgLoaded = true;
  };
  img.onerror = () => {
    cachedPipImg = null;
    pipImgLoaded = false;
  };
  img.src = url;
}

// محرك رسم الكانفاس الدائري مع إشارات الصوت الصاعدة والهابطة
function drawPipCanvasFrame() {
  if (!pipCanvas) return;
  const ctx = pipCanvas.getContext("2d");
  const track = currentPlaylist[currentTrackIndex];
  const rec = RECITERS.find((r) => r.id === track?.reciterId) || getActiveReciter();
  const isPlaying = !audioEl.paused && !audioEl.ended;
  const timeSec = performance.now() / 1000;

  if (rec?.avatar && cachedPipImgUrl !== rec.avatar) {
    loadPipAvatarImage(rec.avatar);
  }

  // 1. مسح الكانفاس وخلفية داكنة فخمة بدون أي إطار مربع
  ctx.fillStyle = "#040d09";
  ctx.fillRect(0, 0, 512, 512);

  // هالة زمردية ناعمة متوهجة في المنتصف
  const radialGlow = ctx.createRadialGradient(256, 195, 20, 256, 195, 220);
  radialGlow.addColorStop(0, "rgba(16, 185, 129, 0.22)");
  radialGlow.addColorStop(1, "rgba(4, 13, 9, 0)");
  ctx.fillStyle = radialGlow;
  ctx.fillRect(0, 0, 512, 512);

  const cx = 256, cy = 195, r = 115;

  // 2. حلقة نبض مضيئة تدور وتكبر حول دائرة الشيخ أثناء التلاوة
  if (isPlaying) {
    const pulseR = r + 7 + Math.sin(timeSec * 4.5) * 4;
    ctx.strokeStyle = "rgba(224, 190, 116, 0.35)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, pulseR, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 3. رسم صورة الشيخ داخل دائرة نقية تماماً
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  if (pipImgLoaded && cachedPipImg) {
    ctx.drawImage(cachedPipImg, cx - r, cy - r, r * 2, r * 2);
  } else {
    // ختم زمردي مذهب بديل يحمل حروف الشيخ إذا كانت الصورة قيد التحميل
    const sealGrad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    sealGrad.addColorStop(0, "#0e3b2c");
    sealGrad.addColorStop(1, "#051810");
    ctx.fillStyle = sealGrad;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    ctx.fillStyle = "#e0be74";
    ctx.font = "bold 62px 'Amiri', serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(rec?.initials || "تلاوة", cx, cy);
  }
  ctx.restore();

  // إطار ذهبي بارز حول دائرة الشيخ
  ctx.strokeStyle = "#e0be74";
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  // 4. نصوص مختصرة ومرتبة تحت الدائرة
  ctx.textAlign = "center";
  ctx.direction = "rtl";
  ctx.textBaseline = "alphabetic";

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 23px 'IBM Plex Sans Arabic', sans-serif";
  const safeTitle = (track?.title || "القرآن الكريم").slice(0, 26);
  ctx.fillText(safeTitle, 256, 350);

  ctx.fillStyle = "#e0be74";
  ctx.font = "500 17px 'IBM Plex Sans Arabic', sans-serif";
  ctx.fillText(rec?.short || rec?.name || "منصة تلاوات", 256, 380);

  // 5. إشارات الصوت الحية (Equalizer Spectrum) التي تصعد وتهبط مع التلاوة
  const barsCount = 23;
  const barWidth = 7;
  const barGap = 6;
  const totalW = barsCount * barWidth + (barsCount - 1) * barGap;
  const startX = 256 - totalW / 2;
  const baseY = 465;

  for (let i = 0; i < barsCount; i++) {
    const bx = startX + i * (barWidth + barGap);
    let barH = 5;

    if (isPlaying) {
      // محاكاة إشارات صوتية طبيعية ومتموجة في الوقت الفعلي
      const waveA = Math.sin(timeSec * 7 + i * 0.45);
      const waveB = Math.cos(timeSec * 4.2 + i * 0.8);
      const waveC = Math.sin(timeSec * 11 + i * 0.25);
      const combined = Math.abs(waveA * 0.5 + waveB * 0.35 + waveC * 0.15);
      barH = Math.max(5, Math.min(56, Math.round(combined * 54)));
    }

    const barGrad = ctx.createLinearGradient(0, baseY - barH, 0, baseY);
    barGrad.addColorStop(0, "#e0be74");
    barGrad.addColorStop(1, "#10b981");

    ctx.fillStyle = barGrad;
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(bx, baseY - barH, barWidth, barH, 3.5);
    } else {
      ctx.rect(bx, baseY - barH, barWidth, barH);
    }
    ctx.fill();
  }
}

// تشغيل حلقة الرسوم المتحركة لضمان حركة الإشارات بسلاسة 30 إطاراً في الثانية
function startPipRenderLoop() {
  if (pipAnimationId) return;
  const loop = () => {
    if (document.pictureInPictureElement === pipVideo) {
      drawPipCanvasFrame();
      pipAnimationId = requestAnimationFrame(loop);
    } else {
      stopPipRenderLoop();
    }
  };
  pipAnimationId = requestAnimationFrame(loop);
}

function stopPipRenderLoop() {
  if (pipAnimationId) {
    cancelAnimationFrame(pipAnimationId);
    pipAnimationId = null;
  }
}

// زر فتح وإغلاق النافذة العائمة
document.getElementById("amwPipBtn")?.addEventListener("click", async () => {
  if (!("pictureInPictureEnabled" in document)) {
    return showToast("متصفحك لا يدعم النافذة العائمة Picture-in-Picture.");
  }
  try {
    if (document.pictureInPictureElement) {
      await document.exitPictureInPicture();
    } else {
      const track = currentPlaylist[currentTrackIndex];
      const rec = RECITERS.find((r) => r.id === track?.reciterId) || getActiveReciter();
      if (rec?.avatar) loadPipAvatarImage(rec.avatar);

      drawPipCanvasFrame();

      if (!pipStreamStarted) {
        const stream = pipCanvas.captureStream(30);
        pipVideo.srcObject = stream;
        await pipVideo.play();
        pipStreamStarted = true;
      }

      await pipVideo.requestPictureInPicture();
      startPipRenderLoop();
      showToast("تم تفعيل النافذة العائمة الذكية ✓");
    }
  } catch (err) {
    showToast("تعذر تفعيل النافذة العائمة، تأكد من إعطاء الصلاحية للمتصفح.");
  }
});

pipVideo?.addEventListener("leavepictureinpicture", stopPipRenderLoop);
pipVideo?.addEventListener("enterpictureinpicture", startPipRenderLoop);

["play", "pause", "timeupdate"].forEach((ev) => audioEl.addEventListener(ev, syncAmbientWidgetUI));



function closeFullPlayer() {
  fullPlayerModal.classList.add("hidden");
  document.body.style.overflow = "";
}

document.getElementById("openFullPlayerBtn").addEventListener("click", openFullPlayer);
document.getElementById("playerOpenFullTrigger").addEventListener("click", openFullPlayer);
document.getElementById("closeFullPlayerBtn").addEventListener("click", closeFullPlayer);

document.getElementById("fullPlayPauseBtn").addEventListener("click", () => playPauseBtn.click());
document.getElementById("fullNextBtn").addEventListener("click", () => document.getElementById("nextBtn").click());
document.getElementById("fullPrevBtn").addEventListener("click", () => document.getElementById("prevBtn").click());
document.getElementById("fullRepeatBtn")?.addEventListener("click", toggleRepeatMode);
const playerOptionsModal = document.getElementById("playerOptionsModal");

function openFullPlayer() {
  if (!currentPlaylist.length) return;
  fullPlayerModal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
  const speedValEl = document.getElementById("fullSpeedValue");
  if (speedValEl) speedValEl.textContent = `${SPEEDS[speedIndex]}x`;
  document.getElementById("fullRepeatBtn")?.classList.toggle("active", isRepeating);
  updateSleepUi();
  updateWaveformsProgress();
}

function openPlayerOptions() {
  const track = currentPlaylist[currentTrackIndex];
  if (track) {
    document.getElementById("optionsTrackTitle").textContent = track.title;
  }
  const speedValEl = document.getElementById("fullSpeedValue");
  if (speedValEl) speedValEl.textContent = `${SPEEDS[speedIndex]}x`;
  updateSleepUi();
  playerOptionsModal?.classList.remove("hidden");
}

function closePlayerOptions() {
  playerOptionsModal?.classList.add("hidden");
}

document.getElementById("playerMoreBtn")?.addEventListener("click", openPlayerOptions);
document.getElementById("closePlayerOptionsBtn")?.addEventListener("click", closePlayerOptions);
playerOptionsModal?.addEventListener("click", (e) => {
  if (e.target === playerOptionsModal) closePlayerOptions();
});

// إغلاق قائمة الثلاث نقاط تلقائياً عند اختيار أي خاصية (ما عدا السرعة للتبديل السريع)
["fullReaderBtn", "fullSleepBtn", "fullQueueBtn", "fullAddPlBtn", "fullBookmarkBtn", "fullDownloadBtn", "shortcutsHintBtn"].forEach((id) => {
  document.getElementById(id)?.addEventListener("click", closePlayerOptions);
});

document.getElementById("fullSpeedBtn")?.addEventListener("click", () => {
  document.getElementById("speedBtn")?.click();
  const speedValEl = document.getElementById("fullSpeedValue");
  if (speedValEl) speedValEl.textContent = `${SPEEDS[speedIndex]}x`;
});
document.getElementById("fullReaderBtn").addEventListener("click", () => {
  closeFullPlayer();
  document.getElementById("openReaderBtn").click();
});


// --- Queue Modal ---
function renderQueueModal() {
  const container = document.getElementById("queueListContainer");
  document.getElementById("queueCountText").textContent = `${currentPlaylist.length} مقطع في قائمة التشغيل`;

  if (!currentPlaylist.length) {
    container.innerHTML = `<p class="muted">قائمة التشغيل فارغة حالياً.</p>`;
    return;
  }

  container.innerHTML = currentPlaylist
    .map(
      (t, idx) => `
      <div class="admin-row ${idx === currentTrackIndex ? "queue-row-active" : ""}">
        <div style="cursor:pointer; flex:1;" data-jump-queue="${idx}">
          <strong>${idx === currentTrackIndex ? "▶ " : ""}${escapeSafe(t.title)}</strong>
          <div class="surah-meta">${escapeSafe(t.reciterName || t.subtitle || "")}</div>
        </div>
        ${
          idx !== currentTrackIndex
            ? `<button class="btn-danger" data-del-queue="${idx}">إزالة</button>`
            : `<span class="badge-soft">يعمل الآن</span>`
        }
      </div>`
    )
    .join("");

  container.querySelectorAll("[data-jump-queue]").forEach((el) => {
    el.addEventListener("click", () => {
      currentTrackIndex = Number(el.dataset.jumpQueue);
      loadAndPlayTrack();
      renderQueueModal();
    });
  });

  container.querySelectorAll("[data-del-queue]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.delQueue);
      currentPlaylist.splice(idx, 1);
      if (idx < currentTrackIndex) currentTrackIndex--;
      renderQueueModal();
    });
  });
}

function openQueueModal() {
  renderQueueModal();
  queueModal.classList.remove("hidden");
}

document.getElementById("queueModalBtn")?.addEventListener("click", openQueueModal);
document.getElementById("fullQueueBtn")?.addEventListener("click", openQueueModal);
document.getElementById("closeQueueModal").addEventListener("click", () => queueModal.classList.add("hidden"));
queueModal.addEventListener("click", (e) => { if (e.target === queueModal) queueModal.classList.add("hidden"); });

// --- Shortcuts Modal & Keyboard Listeners ---
document.getElementById("shortcutsHintBtn").addEventListener("click", () => shortcutsModal.classList.remove("hidden"));
document.getElementById("closeShortcutsModal").addEventListener("click", () => shortcutsModal.classList.add("hidden"));
shortcutsModal.addEventListener("click", (e) => { if (e.target === shortcutsModal) shortcutsModal.classList.add("hidden"); });

document.addEventListener("keydown", (e) => {
  const tag = document.activeElement?.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || document.activeElement?.isContentEditable) return;

  if (e.key === "Escape") {
[settingsModal, playerOptionsModal, fullPlayerModal, queueModal, shortcutsModal, readerModal, sleepModal, playlistModal, authModal].forEach((m) =>
        m && m.classList.add("hidden")
    );
    return;
  }

  if (!currentPlaylist.length) return;

if (!e.key) return;
  const k = e.key.toLowerCase();
  if (e.code === "Space") {
    e.preventDefault();
    playPauseBtn.click();
  } else if (e.key === "ArrowRight") {
    e.preventDefault();
    audioEl.currentTime = Math.min(audioEl.duration || 0, audioEl.currentTime + 5);
  } else if (e.key === "ArrowLeft") {
    e.preventDefault();
    audioEl.currentTime = Math.max(0, audioEl.currentTime - 5);
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    applyVolume(audioEl.volume + 0.1);
  } else if (e.key === "ArrowDown") {
    e.preventDefault();
    applyVolume(audioEl.volume - 0.1);
  } else if (k === "m") {
    muteBtn.click();
} else if (k === "r") {
    toggleRepeatMode();
  } else if (k === "b") {
    cycleABRepeat();
  } else if (k === "f") {
    if (fullPlayerModal.classList.contains("hidden")) openFullPlayer();
    else closeFullPlayer();
  } else if (k === "q") {
    if (queueModal.classList.contains("hidden")) openQueueModal();
    else queueModal.classList.add("hidden");
  }
});

// --- استعادة آخر موضع استماع تلقائياً عند تحديث الصفحة ---
async function restoreLastPlayerState() {
  let saved = null;
  let gSaved = null;
  try { saved = JSON.parse(localStorage.getItem("last_played_track") || "null"); } catch {}
  try { gSaved = JSON.parse(localStorage.getItem("tilawat_global_audio_state_v1") || "null"); } catch {}
  if ((!saved || !saved.audioUrl) && gSaved && gSaved.url) {
    saved = {
      trackKey: "restored-" + Date.now(),
      title: gSaved.title || "تلاوة قرآنية",
      subtitle: gSaved.artist || "منصة تلاوات",
      reciterName: gSaved.artist || "منصة تلاوات",
      audioUrl: gSaved.url,
      time: Number(gSaved.currentSec || 0)
    };
  } else if (saved && gSaved && gSaved.url && (gSaved.updatedAt || 0) > (saved.updatedAt || 0)) {
    saved.audioUrl = gSaved.url;
    saved.title = gSaved.title || saved.title;
    saved.subtitle = gSaved.artist || saved.subtitle;
    saved.time = Number(gSaved.currentSec || saved.time || 0);
  }
  if (!saved || !saved.audioUrl) return;

  currentPlaylist = [saved];
  currentTrackIndex = 0;
  window.__TILAWAT_NEEDS_FRESH_LOAD__ = true;
  window.__TILAWAT_RESTORED_SEC__ = Number(saved.time || 0);
  playerBar.classList.remove("hidden");
  document.getElementById("playerTitle").textContent = saved.title;
  document.getElementById("playerSub").textContent = saved.subtitle || saved.reciterName || "منصة تلاوات";
  updateProPlayerTrackUI(saved);

  let resolvedSrc = saved.audioUrl;
  try {
    if (saved.trackKey) {
      const offlineBlob = await getOfflineTrackBlobUrl(saved.trackKey);
      if (offlineBlob) resolvedSrc = offlineBlob;
    }
  } catch {}
  audioEl.src = resolvedSrc;
  try { audioEl.load(); } catch {}
  audioEl.addEventListener("loadedmetadata", () => {
    if (saved.time && audioEl.duration) {
      audioEl.currentTime = Math.min(saved.time, Math.max(0, audioEl.duration - 1));
    }
    seekBar.value = audioEl.duration ? (audioEl.currentTime / audioEl.duration) * 100 : 0;
    currentTimeEl.textContent = formatTime(audioEl.currentTime);
    totalDurationEl.textContent = formatTime(audioEl.duration || 0);
    updateWaveformsProgress();
  }, { once: true });
}
// ================= 19. LIVE TOUCH SWIPE GESTURES =================
function initPlayerSwipeGestures() {
  const miniBar = document.getElementById("audioPlayerBar");
  const fullSheet = document.getElementById("fullPlayerSheet");
  const backdrop = document.getElementById("fullPlayerModal");

  // 1. سحب الكبسولة المصغرة للأعلى مع حركة حية
  let miniStartY = 0;
  let miniDeltaY = 0;

  miniBar?.addEventListener("touchstart", (e) => {
    if (e.target.closest("button") || e.target.closest("input")) return;
    miniStartY = e.touches[0].clientY;
    miniDeltaY = 0;
    miniBar.classList.add("is-dragging");
  }, { passive: true });

  miniBar?.addEventListener("touchmove", (e) => {
    if (!miniStartY) return;
    const diff = miniStartY - e.touches[0].clientY;
    if (diff > 0) {
      miniDeltaY = Math.min(diff * 0.45, 42);
      miniBar.style.transform = window.innerWidth <= 768
        ? `translateY(-${miniDeltaY}px)`
        : `translateX(-50%) translateY(-${miniDeltaY}px)`;
    }
  }, { passive: true });

  miniBar?.addEventListener("touchend", () => {
    if (!miniStartY) return;
    miniBar.classList.remove("is-dragging");
    miniBar.style.transform = "";
    if (miniDeltaY > 18) {
      if (navigator.vibrate) navigator.vibrate(14);
      openFullPlayer();
    }
    miniStartY = 0;
    miniDeltaY = 0;
  }, { passive: true });

  // 2. سحب المشغل الكامل للأسفل مع تتبع الإصبع وتلاشي الخلفية
  let sheetStartY = 0;
  let sheetDeltaY = 0;

  fullSheet?.addEventListener("touchstart", (e) => {
    if (fullSheet.scrollTop <= 5 || e.target.closest("#fullSheetDragHandle")) {
      sheetStartY = e.touches[0].clientY;
      sheetDeltaY = 0;
      fullSheet.classList.add("is-dragging");
    }
  }, { passive: true });

  fullSheet?.addEventListener("touchmove", (e) => {
    if (!sheetStartY) return;
    const diff = e.touches[0].clientY - sheetStartY;
    if (diff > 0) {
      sheetDeltaY = diff;
      fullSheet.style.transform = `translateY(${diff}px)`;
      if (backdrop) {
        backdrop.style.backgroundColor = `rgba(0, 0, 0, ${Math.max(0.15, 0.65 - diff / 500)})`;
      }
    }
  }, { passive: true });

  fullSheet?.addEventListener("touchend", () => {
    if (!sheetStartY) return;
    fullSheet.classList.remove("is-dragging");
    if (sheetDeltaY > 85) {
      if (navigator.vibrate) navigator.vibrate(14);
      fullSheet.style.transform = "translateY(100%)";
      setTimeout(() => {
        closeFullPlayer();
        fullSheet.style.transform = "";
        if (backdrop) backdrop.style.backgroundColor = "";
      }, 220);
    } else {
      fullSheet.style.transform = "";
      if (backdrop) backdrop.style.backgroundColor = "";
    }
    sheetStartY = 0;
    sheetDeltaY = 0;
  }, { passive: true });
}
// ================= 20. SETTINGS MODAL & MUALLIM SERVERS =================
const settingsModal = document.getElementById("settingsModal");

function openSettingsModal() {
  document.getElementById("prefAutoPlayNext").checked = appPrefs.autoPlayNext !== false;
  document.getElementById("prefHaptics").checked = appPrefs.haptics !== false;
  const fontSlider = document.getElementById("prefReaderFont");
  if (fontSlider) {
    fontSlider.value = readerFontSize;
    document.getElementById("prefFontVal").textContent = `${readerFontSize}x`;
  }
  applyTheme(localStorage.getItem("site_theme") || "auto");
  settingsModal?.classList.remove("hidden");
}

function closeSettingsModal() {
  settingsModal?.classList.add("hidden");
}

function updateSettingsAccountUI(user, resolvedName = "", isAdmin = false) {
  const guestCard = document.getElementById("settingsGuestCard");
  const userCard = document.getElementById("settingsUserCard");
  const dot = document.getElementById("settingsUserDot");
  const label = document.getElementById("settingsBtnLabel");
  const adminBadge = document.getElementById("settingsAdminBadge");
  const openAdminBtn = document.getElementById("settingsOpenAdminBtn");

  if (user) {
    guestCard?.classList.add("hidden");
    userCard?.classList.remove("hidden");
    dot?.classList.remove("hidden");
    if (label) label.textContent = resolvedName.split(" ")[0] || "الإعدادات";

    document.getElementById("settingsUserName").textContent = resolvedName;
    document.getElementById("settingsUserEmail").textContent = user.email || "";
    document.getElementById("settingsUserAvatar").innerHTML = `<span>${(resolvedName || "م").charAt(0)}</span>`;
    document.getElementById("settingsNameInput").value = resolvedName;

    adminBadge?.classList.toggle("hidden", !isAdmin);
    openAdminBtn?.classList.toggle("hidden", !isAdmin);
  } else {
    guestCard?.classList.remove("hidden");
    userCard?.classList.add("hidden");
    dot?.classList.add("hidden");
    if (label) label.textContent = "الإعدادات";
    adminBadge?.classList.add("hidden");
    openAdminBtn?.classList.add("hidden");
  }
}

document.getElementById("openSettingsBtn")?.addEventListener("click", openSettingsModal);
document.getElementById("closeSettingsModal")?.addEventListener("click", closeSettingsModal);
settingsModal?.addEventListener("click", (e) => { if (e.target === settingsModal) closeSettingsModal(); });

document.getElementById("settingsLoginBtn")?.addEventListener("click", () => {
  closeSettingsModal();
  openAuthModal("الاستماع متاح للجميع، وتسجيل الدخول مطلوب للتحميل وحفظ بياناتك ومزامنتها.");
});

document.getElementById("settingsOpenAdminBtn")?.addEventListener("click", () => {
  closeSettingsModal();
  switchTab("dashboard");
});

document.getElementById("settingsEditNameForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const newName = document.getElementById("settingsNameInput").value.trim();
  if (!newName || !currentUser) return;
  try {
    await updateUserDisplayName(newName);
    updateSettingsAccountUI(currentUser, newName, isAdminUser(currentUser));
    showToast("تم تحديث الاسم بنجاح.");
  } catch {
    showToast("تعذر تحديث الاسم حالياً.");
  }
});

document.getElementById("settingsLogoutBtn")?.addEventListener("click", async () => {
  if (!currentUser) return;
  if (await appConfirm(`هل تريد تسجيل الخروج من حسابك (${currentUser.email})؟`, "تسجيل الخروج", "خروج")) {
    await logoutUser();
    closeSettingsModal();
    showToast("تم تسجيل الخروج.");
  }
});

// اختيار الثيمات الـ 6
document.querySelectorAll("[data-theme-pick]").forEach((btn) => {
  btn.addEventListener("click", () => {
    triggerHaptic(10);
    applyTheme(btn.dataset.themePick);
  });
});

// التفضيلات
document.getElementById("prefAutoPlayNext")?.addEventListener("change", (e) => {
  appPrefs.autoPlayNext = e.target.checked;
  saveAppPrefs();
});

document.getElementById("prefHaptics")?.addEventListener("change", (e) => {
  appPrefs.haptics = e.target.checked;
  saveAppPrefs();
});
const prefDefaultReciter = document.getElementById("prefDefaultReciter");
if (prefDefaultReciter) {
  prefDefaultReciter.innerHTML = RECITERS.map(
    (r) => `<option value="${r.id}">${r.name}</option>`
  ).join("");
  prefDefaultReciter.value = selectedReciterId;
  prefDefaultReciter.addEventListener("change", (e) => {
    selectedReciterId = e.target.value;
    localStorage.setItem("selected_reciter", selectedReciterId);
    renderReciters();
    renderSurahs();
    showToast(`تم تعيين القارئ الافتراضي: ${getActiveReciter().short}`);
  });
}

const prefClickSound = document.getElementById("prefClickSound");
if (prefClickSound) {
  prefClickSound.checked = appPrefs.clickSound !== false;
  prefClickSound.addEventListener("change", (e) => {
    appPrefs.clickSound = e.target.checked;
    saveAppPrefs();
  });
}

document.getElementById("settingsImportDataBtn")?.addEventListener("click", () => {
  document.getElementById("settingsImportFile")?.click();
});

document.getElementById("settingsImportFile")?.addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (Array.isArray(data.favorites)) favorites = data.favorites;
    if (Array.isArray(data.bookmarks)) { bookmarks = data.bookmarks; localStorage.setItem("quran_bookmarks", JSON.stringify(bookmarks)); }
    if (data.khatmahPlan) { khatmahPlan = data.khatmahPlan; localStorage.setItem("khatmah_plan", JSON.stringify(khatmahPlan)); }
    if (Array.isArray(data.userPlaylists)) { userPlaylists = data.userPlaylists; localStorage.setItem("user_playlists", JSON.stringify(userPlaylists)); }
    if (Array.isArray(data.adhkarLog)) { adhkarLog = data.adhkarLog; localStorage.setItem("adhkar_log_v1", JSON.stringify(adhkarLog)); }
    if (data.listeningStats) { listeningStats = data.listeningStats; localStorage.setItem("listening_stats", JSON.stringify(listeningStats)); }
    renderSurahs(); renderFavorites(); renderBookmarks(); renderKhatmah(); renderPlaylists(); renderStats(); renderHomePage();
    showToast("تم استيراد النسخة الاحتياطية بنجاح.");
  } catch {
    showToast("ملف النسخة الاحتياطية غير صالح.");
  } finally {
    e.target.value = "";
  }
});

document.getElementById("prefReaderFont")?.addEventListener("input", (e) => {
  readerFontSize = Number(e.target.value);
  document.getElementById("prefFontVal").textContent = `${readerFontSize}x`;
  applyReaderFont();
});

// البيانات والتطبيق
document.getElementById("settingsExportDataBtn")?.addEventListener("click", () => {
  const backup = {
    exportedAt: new Date().toISOString(),
    favorites,
    favoriteReciters,
    followedReciters,
    bookmarks,
    khatmahPlan,
    userPlaylists,
    listeningStats
  };
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "tilawat-backup.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
  showToast("تم تنزيل نسخة احتياطية من بياناتك.");
});

document.getElementById("settingsRestoreSurahsBtn")?.addEventListener("click", () => {
  hiddenSurahs = [];
  localStorage.setItem("hidden_surahs", "[]");
  renderSurahs();
  showToast("تم إظهار جميع السور.");
});

document.getElementById("settingsRefreshCacheBtn")?.addEventListener("click", async () => {
  try {
    if ("caches" in window) {
      const keys = await caches.keys();
     await Promise.all(keys.map((k) => (k !== OFFLINE_AUDIO_CACHE ? caches.delete(k) : null)));
    }
    if ("serviceWorker" in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.unregister()));
    }
    localStorage.removeItem("muallim_servers_v1");
  } finally {
    window.location.reload();
  }
});

const qdcAudioCache = new Map();

async function getQdcSurahUrl(recitationId, surahId) {
  const key = `${recitationId}-${surahId}`;
  if (qdcAudioCache.has(key)) return qdcAudioCache.get(key);
  const res = await fetch(`https://api.quran.com/api/v4/chapter_recitations/${recitationId}/${surahId}`);
  const json = await res.json();
  const url = json?.audio_file?.audio_url;
  if (url) qdcAudioCache.set(key, url);
  return url;
}
// --- محرك جلب سور أرشيف للشيخ محمد عبادة ---
let obadaSurahsMap = JSON.parse(localStorage.getItem("obada_surahs_map_v1") || "{}");

function getObadaSurahUrlSync(surahId) {
  const pad = String(surahId).padStart(3, "0");
  if (obadaSurahsMap[surahId]) {
    return `https://archive.org/download/z02402xxxxxxxxxxx/${encodeURIComponent(obadaSurahsMap[surahId])}`;
  }
  const s = SURAHS.find((item) => item.id === surahId);
  const fallbackName = `تلاوة محمد عبادة سورة ${pad}  ${s ? s.name : ""}  mp3.mp3`;
  return `https://archive.org/download/z02402xxxxxxxxxxx/${encodeURIComponent(fallbackName)}`;
}

async function resolveObadaArchiveFiles() {
  if (Object.keys(obadaSurahsMap).length >= 114) return;
  try {
    const res = await fetch("https://archive.org/metadata/z02402xxxxxxxxxxx/files");
    const json = await res.json();
    const files = (json.result || []).filter((f) => f.name && f.name.endsWith(".mp3"));
    const map = {};
    for (let i = 1; i <= 114; i++) {
      const pad = String(i).padStart(3, "0");
      const match = files.find((f) => f.name.includes(pad));
      if (match) {
        map[i] = match.name;
      }
    }
    if (Object.keys(map).length > 0) {
      obadaSurahsMap = { ...obadaSurahsMap, ...map };
      localStorage.setItem("obada_surahs_map_v1", JSON.stringify(obadaSurahsMap));
    }
  } catch (err) {
    console.warn("Archive.org files lookup skipped", err);
  }
}
resolveObadaArchiveFiles();
async function resolveMuallimServers() {
  localStorage.removeItem("muallim_servers_v1");
  try {
    const res = await fetch("https://www.mp3quran.net/api/v3/reciters?language=ar");
    const json = await res.json();
    const list = json.reciters || [];

    const minshList = list.filter((x) => x.name.includes("المنشاوي"));
    for (const r of minshList) {
      const m = r.moshaf?.find((x) => x.name.includes("معلم"));
      if (m?.server) {
        const target = RECITERS.find((x) => x.id === "minsh_muallim");
        if (target) target.server = m.server.endsWith("/") ? m.server : m.server + "/";
        break;
      }
    }

    const husrList = list.filter((x) => x.name.includes("الحصري"));
    for (const r of husrList) {
      const m = r.moshaf?.find((x) => x.name.includes("معلم"));
      if (m?.server) {
        const target = RECITERS.find((x) => x.id === "husr_muallim");
        if (target) target.server = m.server.endsWith("/") ? m.server : m.server + "/";
        break;
      }
    }
    // التحقق التلقائي الذكي من سيرفرات جميع القراء من MP3Quran API مع تطبيع الحروف وحفظ الكاش
    const normAr = (t) => String(t || "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/\s+/g, " ").trim();
    const srvCache = {};
    RECITERS.forEach((rec) => {
      if (!rec.apiMatch) return;
      const keys = Array.isArray(rec.apiMatch) ? rec.apiMatch : [rec.apiMatch];
      const found = list.find((x) => {
        const xn = normAr(x.name);
        return keys.some((k) => xn.includes(normAr(k)));
      });
      if (!found || !Array.isArray(found.moshaf) || !found.moshaf.length) return;
      const moshaf =
        found.moshaf.find((m) => normAr(m.name).includes("حفص") && Number(m.surah_total) >= 114) ||
        found.moshaf.find((m) => Number(m.surah_total) >= 114) ||
        found.moshaf.find((m) => normAr(m.name).includes("حفص")) ||
        found.moshaf[0];
      if (moshaf?.server) {
        const cleanSrv = moshaf.server.endsWith("/") ? moshaf.server : (moshaf.server + "/");
        rec.server = cleanSrv;
        srvCache[rec.id] = cleanSrv;
      }
    });
    try { localStorage.setItem(MP3Q_SERVERS_CACHE_KEY, JSON.stringify(srvCache)); } catch {}
  } catch (e) {
    console.warn("MP3Quran lookup skipped, QDC fallback ready", e);
  }
}
resolveMuallimServers();
// صوت نقرة هادئ عبر Web Audio API (بدون ملفات خارجية)
let audioCtx = null;
function playSoftTick(accent = false) {
  if (appPrefs.clickSound === false) return;
  try {
    audioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(accent ? 660 : 440, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + (accent ? 0.14 : 0.06));
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + (accent ? 0.15 : 0.07));
  } catch {}
}

const ADHKAR_DATA = {
  "morning": {
    "title": "أذكار الصباح",
    "audioUrl": "https://archive.org/download/1434-mishari-alafasy-azkar-sabah-1434-a-h/%23%D9%85%D8%B4%D8%A7%D8%B1%D9%8A_%D8%B1%D8%A7%D8%B4%D8%AF_%D8%A7%D9%84%D8%B9%D9%81%D8%A7%D8%B3%D9%8A%20%D8%A3%D8%B0%D9%83%D8%A7%D8%B1%20%D8%A7%D9%84%D8%B5%D8%A8%D8%A7%D8%AD%20%D9%84%D8%B9%D8%A7%D9%85%201434%D9%87%D9%80%20-%20Mishari%20Alafasy%20Azkar%20Sabah%201434A%20H.mp3",
    "items": [
      {
        "title": "آية الكرسي (البقرة: ٢٥٥)",
        "isQuran": true,
        "text": "اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ",
        "count": 1,
        "note": "من قرأها حين يصبح أُجير من الجن حتى يمسي.",
        "source": "رواه الحاكم والنسائي في الكبرى"
      },
      {
        "title": "سورة الإخلاص",
        "isQuran": true,
        "text": "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\nقُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ ۝",
        "count": 3,
        "note": "من قرأ المعوذات والإخلاص ثلاث مرات صباحاً ومساءً كفته من كل شيء.",
        "source": "رواه أبو داود والترمذي"
      },
      {
        "title": "سورة الفلق",
        "isQuran": true,
        "text": "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\nقُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِن شَرِّ مَا خَلَقَ ۝ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ ۝",
        "count": 3,
        "note": "حفظ وتحصين من شر المخلوقات والحسد والسحر.",
        "source": "رواه أبو داود والترمذي"
      },
      {
        "title": "سورة الناس",
        "isQuran": true,
        "text": "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\nقُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ ۝",
        "count": 3,
        "note": "تعوّذ كامل من وساوس الشيطان من الجنة والناس.",
        "source": "رواه أبو داود والترمذي"
      },
      {
        "title": "أصبحنا وأصبح الملك لله",
        "text": "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَٰذَا الْيَوْمِ وَخَيْرَ مَا بَعْدَهُ، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَٰذَا الْيَوْمِ وَشَرِّ مَا بَعْدَهُ، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ.",
        "count": 1,
        "note": "من أجمع أذكار استفتاح اليوم بالتوحيد وطلب الخير.",
        "source": "رواه مسلم"
      },
      {
        "title": "دعاء الصباح",
        "text": "اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ.",
        "count": 1,
        "note": "كان النبي ﷺ يعلّمه أصحابه إذا أصبحوا.",
        "source": "رواه الترمذي وأبو داود"
      },
      {
        "title": "سيد الاستغفار",
        "text": "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَىٰ عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ.",
        "count": 1,
        "note": "من قاله صباحاً موقناً به فمات من يومه دخل الجنة.",
        "source": "رواه البخاري"
      },
      {
        "title": "شهادة التوحيد صباحاً",
        "text": "اللَّهُمَّ إِنِّي أَصْبَحْتُ أُشْهِدُكَ، وَأُشْهِدُ حَمَلَةَ عَرْشِكَ، وَمَلَائِكَتَكَ، وَجَمِيعَ خَلْقِكَ، أَنَّكَ أَنْتَ اللَّهُ لَا إِلَٰهَ إِلَّا أَنْتَ وَحْدَكَ لَا شَرِيكَ لَكَ، وَأَنَّ مُحَمَّدًا عَبْدُكَ وَرَسُولُكَ.",
        "count": 4,
        "note": "من قالها أربع مرات أعتقه الله من النار.",
        "source": "رواه أبو داود"
      },
      {
        "title": "شكر نعم اليوم",
        "text": "اللَّهُمَّ مَا أَصْبَحَ بِي مِنْ نِعْمَةٍ أَوْ بِأَحَدٍ مِنْ خَلْقِكَ فَمِنْكَ وَحْدَكَ لَا شَرِيكَ لَكَ، فَلَكَ الْحَمْدُ وَلَكَ الشُّكْرُ.",
        "count": 1,
        "note": "من قالها صباحاً فقد أدّى شكر يومه.",
        "source": "رواه أبو داود"
      },
      {
        "title": "سؤال العافية في البدن",
        "text": "اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لَا إِلَٰهَ إِلَّا أَنْتَ. اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْكُفْرِ وَالْفَقْرِ، وَأَعُوذُ بِكَ مِنْ عَذَابِ الْقَبْرِ، لَا إِلَٰهَ إِلَّا أَنْتَ.",
        "count": 3,
        "note": "يُقال ثلاث مرات صباحاً ومساءً.",
        "source": "رواه أبو داود وأحمد"
      },
      {
        "title": "بسم الله الذي لا يضر مع اسمه شيء",
        "text": "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ.",
        "count": 3,
        "note": "من قالها ثلاثاً لم يضرّه شيء بإذن الله.",
        "source": "رواه أبو داود والترمذي"
      },
      {
        "title": "الرضا بالله وبالإسلام",
        "text": "رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ ﷺ نَبِيًّا.",
        "count": 3,
        "note": "من قالها ثلاثاً كان حقاً على الله أن يُرضيه يوم القيامة.",
        "source": "رواه أحمد والترمذي"
      },
      {
        "title": "دعاء العفو والعافية والستر",
        "text": "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي دِينِي وَدُنْيَايَ وَأَهْلِي وَمَالِي، اللَّهُمَّ اسْتُرْ عَوْرَاتِي وَآمِنْ رَوْعَاتِي، اللَّهُمَّ احْفَظْنِي مِنْ بَيْنِ يَدَيَّ وَمِنْ خَلْفِي وَعَنْ يَمِينِي وَعَنْ شِمَالِي وَمِنْ فَوْقِي، وَأَعُوذُ بِعَظَمَتِكَ أَنْ أُغْتَالَ مِنْ تَحْتِي.",
        "count": 1,
        "note": "لم يكن النبي ﷺ يدع هؤلاء الدعوات صباحاً ولا مساءً.",
        "source": "رواه أبو داود وابن ماجه"
      },
      {
        "title": "يا حي يا قيوم برحمتك أستغيث",
        "text": "يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلَا تَكِلْنِي إِلَىٰ نَفْسِي طَرْفَةَ عَيْنٍ.",
        "count": 1,
        "note": "دعاء الاستعانة والتفويض الكامل لله.",
        "source": "رواه النسائي والحاكم"
      },
      {
        "title": "أصبحنا على فطرة الإسلام",
        "text": "أَصْبَحْنَا عَلَىٰ فِطْرَةِ الْإِسْلَامِ، وَعَلَىٰ كَلِمَةِ الْإِخْلَاصِ، وَعَلَىٰ دِينِ نَبِيِّنَا مُحَمَّدٍ ﷺ، وَعَلَىٰ مِلَّةِ أَبِينَا إِبْرَاهِيمَ حَنِيفًا مُسْلِمًا وَمَا كَانَ مِنَ الْمُشْرِكِينَ.",
        "count": 1,
        "note": "تجديد العهد على الفطرة والتوحيد.",
        "source": "رواه أحمد"
      },
      {
        "title": "حسبي الله لا إله إلا هو",
        "text": "حَسْبِيَ اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ.",
        "count": 7,
        "note": "من قالها سبع مرات صباحاً ومساءً كفاه الله ما أهمه.",
        "source": "رواه أبو داود"
      },
      {
        "title": "دعاء العلم والرزق والعمل",
        "text": "اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا.",
        "count": 1,
        "note": "يُقال بعد السلام من صلاة الفجر.",
        "source": "رواه ابن ماجه"
      },
      {
        "title": "تسبيح مضاعف الأجر",
        "text": "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ، وَمِدَادَ كَلِمَاتِهِ.",
        "count": 3,
        "note": "كلمات يسيرة تعدل ساعات من الذكر.",
        "source": "رواه مسلم"
      },
      {
        "title": "التهليل عشر مرات",
        "text": "لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ.",
        "count": 10,
        "note": "تُكتب له مئة حسنة وتُمحى مئة سيئة وتكون حرزاً من الشيطان.",
        "source": "رواه البخاري ومسلم"
      },
      {
        "title": "الصلاة على النبي ﷺ",
        "text": "اللَّهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلَىٰ نَبِيِّنَا مُحَمَّدٍ.",
        "count": 10,
        "note": "من صلى على النبي ﷺ عشراً أدركته شفاعته يوم القيامة.",
        "source": "رواه الطبراني"
      },
      {
        "title": "سبحان الله وبحمده",
        "text": "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ.",
        "count": 100,
        "note": "من قالها مئة مرة لم يأتِ أحد يوم القيامة بأفضل مما جاء به إلا من زاد.",
        "source": "رواه مسلم"
      },
      {
        "title": "الاستغفار والتوبة",
        "text": "أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ.",
        "count": 100,
        "note": "كان النبي ﷺ يستغفر الله ويتوب إليه في اليوم مئة مرة.",
        "source": "رواه البخاري ومسلم"
      }
    ]
  },
  "evening": {
    "title": "أذكار المساء",
    "audioUrl": "https://archive.org/download/1434-mishari-alafasy-azkar-sabah-1434-a-h/%23%D9%85%D8%B4%D8%A7%D8%B1%D9%8A_%D8%B1%D8%A7%D8%B4%D8%AF_%D8%A7%D9%84%D8%B9%D9%81%D8%A7%D8%B3%D9%8A%20%D8%A3%D8%B0%D9%83%D8%A7%D8%B1%20%D8%A7%D9%84%D9%85%D8%B3%D8%A7%D8%A1%20%D9%84%D8%B9%D8%A7%D9%85%201434%D9%87%D9%80%20-%20Mishari%20Alafasy%20Azkar%20Almasa%27%201434A%20H.mp3",
    "items": [
      {
        "title": "آية الكرسي (البقرة: ٢٥٥)",
        "isQuran": true,
        "text": "اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ",
        "count": 1,
        "note": "من قرأها حين يمسي أُجير من الجن حتى يصبح.",
        "source": "رواه الحاكم والنسائي"
      },
      {
        "title": "سورة الإخلاص",
        "isQuran": true,
        "text": "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\nقُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ ۝",
        "count": 3,
        "note": "من قرأها مع المعوذتين ثلاثاً مساءً كفته من كل شيء.",
        "source": "رواه أبو داود والترمذي"
      },
      {
        "title": "سورة الفلق",
        "isQuran": true,
        "text": "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\nقُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِن شَرِّ مَا خَلَقَ ۝ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ ۝",
        "count": 3,
        "note": "حصن من شر الليل إذا أقبل ومن الحاسدين.",
        "source": "رواه أبو داود والترمذي"
      },
      {
        "title": "سورة الناس",
        "isQuran": true,
        "text": "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\nقُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ ۝",
        "count": 3,
        "note": "حفظ للقلب من وساوس الشيطان.",
        "source": "رواه أبو داود والترمذي"
      },
      {
        "title": "أمسينا وأمسى الملك لله",
        "text": "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَٰذِهِ اللَّيْلَةِ وَخَيْرَ مَا بَعْدَهَا، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَٰذِهِ اللَّيْلَةِ وَشَرِّ مَا بَعْدَهَا.",
        "count": 1,
        "note": "استفتاح الليل بحمد الله وطلب خيره.",
        "source": "رواه مسلم"
      },
      {
        "title": "دعاء المساء",
        "text": "اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ.",
        "count": 1,
        "note": "دعاء نبوي ثابت عند المساء.",
        "source": "رواه الترمذي"
      },
      {
        "title": "سيد الاستغفار",
        "text": "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَىٰ عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ.",
        "count": 1,
        "note": "من قاله مساءً موقناً به فمات من ليلته دخل الجنة.",
        "source": "رواه البخاري"
      },
      {
        "title": "أعوذ بكلمات الله التامات",
        "text": "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ.",
        "count": 3,
        "note": "من قالها ثلاثاً حين يمسي لم تضره هوام تلك الليلة.",
        "source": "رواه مسلم"
      },
      {
        "title": "بسم الله الذي لا يضر مع اسمه شيء",
        "text": "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ.",
        "count": 3,
        "note": "حفظ وأمان حتى الصباح.",
        "source": "رواه أبو داود والترمذي"
      },
      {
        "title": "شكر نعم الليلة",
        "text": "اللَّهُمَّ مَا أَمْسَىٰ بِي مِنْ نِعْمَةٍ أَوْ بِأَحَدٍ مِنْ خَلْقِكَ فَمِنْكَ وَحْدَكَ لَا شَرِيكَ لَكَ، فَلَكَ الْحَمْدُ وَلَكَ الشُّكْرُ.",
        "count": 1,
        "note": "من قالها مساءً فقد أدّى شكر ليلته.",
        "source": "رواه أبو داود"
      },
      {
        "title": "سؤال العافية في البدن",
        "text": "اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لَا إِلَٰهَ إِلَّا أَنْتَ.",
        "count": 3,
        "note": "تُقال ثلاث مرات مساءً.",
        "source": "رواه أبو داود"
      },
      {
        "title": "الرضا بالله وبالإسلام",
        "text": "رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ ﷺ نَبِيًّا.",
        "count": 3,
        "note": "سبب لرضا الله يوم القيامة.",
        "source": "رواه أحمد وأبو داود"
      },
      {
        "title": "دعاء العفو والعافية والستر",
        "text": "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي دِينِي وَدُنْيَايَ وَأَهْلِي وَمَالِي، اللَّهُمَّ اسْتُرْ عَوْرَاتِي وَآمِنْ رَوْعَاتِي.",
        "count": 1,
        "note": "دعاء الأمان والحفظ الشامل.",
        "source": "رواه أبو داود"
      },
      {
        "title": "يا حي يا قيوم",
        "text": "يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلَا تَكِلْنِي إِلَىٰ نَفْسِي طَرْفَةَ عَيْنٍ.",
        "count": 1,
        "note": "التجاء كامل لرحمة الله.",
        "source": "رواه الحاكم"
      },
      {
        "title": "حسبي الله لا إله إلا هو",
        "text": "حَسْبِيَ اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ.",
        "count": 7,
        "note": "كفاية من هموم الدنيا والآخرة.",
        "source": "رواه أبو داود"
      },
      {
        "title": "التهليل عشر مرات",
        "text": "لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ.",
        "count": 10,
        "note": "حرز عظيم ومضاعفة للحسنات.",
        "source": "رواه النسائي"
      },
      {
        "title": "الصلاة على النبي ﷺ",
        "text": "اللَّهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلَىٰ نَبِيِّنَا مُحَمَّدٍ.",
        "count": 10,
        "note": "أولى الناس بالنبي ﷺ أكثرهم عليه صلاة.",
        "source": "رواه مسلم والترمذي"
      },
      {
        "title": "سبحان الله وبحمده",
        "text": "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ.",
        "count": 100,
        "note": "تُحط بها الخطايا وإن كانت مثل زبد البحر.",
        "source": "رواه البخاري ومسلم"
      }
    ]
  },
  "sleep": {
    "title": "أذكار النوم",
    "items": [
      {
        "title": "آية الكرسي (البقرة: ٢٥٥)",
        "isQuran": true,
        "text": "اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ",
        "count": 1,
        "note": "لا يزال عليك من الله حافظ ولا يقربك شيطان حتى تصبح.",
        "source": "رواه البخاري"
      },
      {
        "title": "الآيتان الأخيرتان من سورة البقرة (٢٨٥-٢٨٦)",
        "isQuran": true,
        "text": "آمَنَ الرَّسُولُ بِمَا أُنزِلَ إِلَيْهِ مِن رَّبِّهِ وَالْمُؤْمِنُونَ ۚ كُلٌّ آمَنَ بِاللَّهِ وَمَلَائِكَتِهِ وَكُتُبِهِ وَرُسُلِهِ لَا نُفَرِّقُ بَيْنَ أَحَدٍ مِّن رُّسُلِهِ ۚ وَقَالُوا سَمِعْنَا وَأَطَعْنَا ۖ غُفْرَانَكَ رَبَّنَا وَإِلَيْكَ الْمَصِيرُ ۝ لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا ۚ لَهَا مَا كَسَبَتْ وَعَلَيْهَا مَا اكْتَسَبَتْ ۗ رَبَّنَا لَا تُؤَاخِذْنَا إِن نَّسِينَا أَوْ أَخْطَأْنَا ۚ رَبَّنَا وَلَا تَحْمِلْ عَلَيْنَا إِصْرًا كَمَا حَمَلْتَهُ عَلَى الَّذِينَ مِن قَبْلِنَا ۚ رَبَّنَا وَلَا تُحَمِّلْنَا مَا لَا طَاقَةَ لَنَا بِهِ ۖ وَاعْفُ عَنَّا وَاغْفِرْ لَنَا وَارْحَمْنَا ۚ أَنتَ مَوْلَانَا فَانصُرْنَا عَلَى الْقَوْمِ الْكَافِرِينَ",
        "count": 1,
        "note": "من قرأ بهما في ليلة كفتاه من كل شر وآفة.",
        "source": "رواه البخاري ومسلم"
      },
      {
        "title": "سورة الإخلاص (مع النفث في الكفين والمسح)",
        "isQuran": true,
        "text": "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\nقُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ ۝",
        "count": 3,
        "note": "يجمع كفيه وينفث فيهما ويقرأ الإخلاص والفلق والناس ويمسح جسده.",
        "source": "رواه البخاري"
      },
      {
        "title": "سورة الفلق (مع المسح على الجسد)",
        "isQuran": true,
        "text": "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\nقُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِن شَرِّ مَا خَلَقَ ۝ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ ۝",
        "count": 3,
        "note": "سنة نبوية ثابتة كل ليلة عند النوم.",
        "source": "رواه البخاري"
      },
      {
        "title": "سورة الناس (مع المسح على الجسد)",
        "isQuran": true,
        "text": "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\nقُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ ۝",
        "count": 3,
        "note": "تحصين كامل للجسد والقلب طوال النوم.",
        "source": "رواه البخاري"
      },
      {
        "title": "باسمك اللهم أموت وأحيا",
        "text": "بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا.",
        "count": 1,
        "note": "كان النبي ﷺ يقولها إذا أوى إلى فراشه.",
        "source": "رواه البخاري"
      },
      {
        "title": "باسمك ربي وضعت جنبي",
        "text": "بِاسْمِكَ رَبِّي وَضَعْتُ جَنْبِي، وَبِكَ أَرْفَعُهُ، فَإِنْ أَمْسَكْتَ نَفْسِي فَارْحَمْهَا، وَإِنْ أَرْسَلْتَهَا فَاحْفَظْهَا بِمَا تَحْفَظُ بِهِ عِبَادَكَ الصَّالِحِينَ.",
        "count": 1,
        "note": "يُقال بعد نفض الفراش والاضطجاع.",
        "source": "رواه البخاري ومسلم"
      },
      {
        "title": "اللهم قني عذابك",
        "text": "اللَّهُمَّ قِنِي عَذَابَكَ يَوْمَ تَبْعَثُ عِبَادَكَ.",
        "count": 3,
        "note": "كان النبي ﷺ يضع يده اليمنى تحت خده ويقولها ثلاثاً.",
        "source": "رواه أبو داود"
      },
      {
        "title": "الحمد لله الذي أطعمنا وسقانا",
        "text": "الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنَا وَسَقَانَا، وَكَفَانَا وَآوَانَا، فَكَمْ مِمَّنْ لَا كَافِيَ لَهُ وَلَا مُؤْوِيَ.",
        "count": 1,
        "note": "استشعار نعم الله قبل المنام.",
        "source": "رواه مسلم"
      },
      {
        "title": "اللهم أسلمت نفسي إليك",
        "text": "اللَّهُمَّ أَسْلَمْتُ نَفْسِي إِلَيْكَ، وَفَوَّضْتُ أَمْرِي إِلَيْكَ، وَوَجَّهْتُ وَجْهِي إِلَيْكَ، وَأَلْجَأْتُ ظَهْرِي إِلَيْكَ، رَغْبَةً وَرَهْبَةً إِلَيْكَ، لَا مَلْجَأَ وَلَا مَنْجَا مِنْكَ إِلَّا إِلَيْكَ، آمَنْتُ بِكِتَابِكَ الَّذِي أَنْزَلْتَ، وَبِنَبِيِّكَ الَّذِي أَرْسَلْتَ.",
        "count": 1,
        "note": "اجعلهن آخر ما تتكلم به؛ فإن متّ من ليلتك متّ على الفطرة.",
        "source": "رواه البخاري ومسلم"
      },
      {
        "title": "التسبيح قبل النوم",
        "text": "سُبْحَانَ اللَّهِ.",
        "count": 33,
        "note": "وصية النبي ﷺ لعلي وفاطمة رضي الله عنهما: هي خير لكما من خادم.",
        "source": "رواه البخاري ومسلم"
      },
      {
        "title": "التحميد قبل النوم",
        "text": "الْحَمْدُ لِلَّهِ.",
        "count": 33,
        "note": "ثلاث وثلاثون تحميدة.",
        "source": "رواه البخاري ومسلم"
      },
      {
        "title": "التكبير قبل النوم",
        "text": "اللَّهُ أَكْبَرُ.",
        "count": 34,
        "note": "أربع وثلاثون تكبيرة لتمام المئة.",
        "source": "رواه البخاري ومسلم"
      }
    ]
  },
  "wakeup": {
    "title": "أذكار الاستيقاظ",
    "items": [
      {
        "title": "الحمد لله الذي أحيانا",
        "text": "الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ.",
        "count": 1,
        "note": "أول ما كان يقوله النبي ﷺ حين يستيقظ من نومه.",
        "source": "رواه البخاري"
      },
      {
        "title": "الحمد لله الذي عافاني في جسدي",
        "text": "الْحَمْدُ لِلَّهِ الَّذِي عَافَانِي فِي جَسَدِي، وَرَدَّ عَلَيَّ رُوحِي، وَأَذِنَ لِي بِذِكْرِهِ.",
        "count": 1,
        "note": "شكر الله على تجدد العافية والحياة.",
        "source": "رواه الترمذي"
      },
      {
        "title": "دعاء من تعارّ من الليل",
        "text": "لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ، الْحَمْدُ لِلَّهِ، وَسُبْحَانَ اللَّهِ، وَلَا إِلَٰهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ، اللَّهُمَّ اغْفِرْ لِي.",
        "count": 1,
        "note": "من قاله ثم دعا استُجيب له، فإن توضأ وصلى قُبلت صلاته.",
        "source": "رواه البخاري"
      },
      {
        "title": "آية الكرسي (البقرة: ٢٥٥)",
        "isQuran": true,
        "text": "اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ",
        "count": 1,
        "note": "حصن ومفتاح بركة وحفظ في بداية اليوم.",
        "source": "رواه الحاكم والنسائي"
      },
      {
        "title": "العشر الأواخر من سورة آل عمران (١٩٠-٢٠٠)",
        "isQuran": true,
        "text": "إِنَّ فِي خَلْقِ السَّمَاوَاتِ وَالْأَرْضِ وَاخْتِلَافِ اللَّيْلِ وَالنَّهَارِ لَآيَاتٍ لِّأُولِي الْأَلْبَابِ ۝ الَّذِينَ يَذْكُرُونَ اللَّهَ قِيَامًا وَقُعُودًا وَعَلَىٰ جُنُوبِهِمْ وَيَتَفَكَّرُونَ فِي خَلْقِ السَّمَاوَاتِ وَالْأَرْضِ رَبَّنَا مَا خَلَقْتَ هَٰذَا بَاطِلًا سُبْحَانَكَ فَقِنَا عَذَابَ النَّارِ ۝ رَبَّنَا إِنَّكَ مَن تُدْخِلِ النَّارَ فَقَدْ أَخْزَيْتَهُ ۖ وَمَا لِلظَّالِمِينَ مِنْ أَنصَارٍ ۝ رَبَّنَا إِنَّنَا سَمِعْنَا مُنَادِيًا يُنَادِي لِلْإِيمَانِ أَنْ آمِنُوا بِرَبِّكُمْ فَآمَنَّا ۚ رَبَّنَا فَاغْفِرْ لَنَا ذُنُوبَنَا وَكَفِّرْ عَنَّا سَيِّئَاتِنَا وَتَوَفَّنَا مَعَ الْأَبْرَارِ ۝ رَبَّنَا وَآتِنَا مَا وَعَدتَّنَا عَلَىٰ رُسُلِكَ وَلَا تُخْزِنَا يَوْمَ الْقِيَامَةِ ۗ إِنَّكَ لَا تُخْلِفُ الْمِيعَادَ ۝ فَاسْتَجَابَ لَهُمْ رَبُّهُمْ أَنِّي لَا أُضِيعُ عَمَلَ عَامِلٍ مِّنكُم مِّن ذَكَرٍ أَوْ أُنثَىٰ ۖ بَعْضُكُم مِّن بَعْضٍ ۖ فَالَّذِينَ هَاجَرُوا وَأُخْرِجُوا مِن دِيَارِهِمْ وَأُوذُوا فِي سَبِيلِي وَقَاتَلُوا وَقُتِلُوا لَأُكَفِّرَنَّ عَنْهُمْ سَيِّئَاتِهِمْ وَلَأُدْخِلَنَّهُمْ جَنَّاتٍ تَجْرِي مِن تَحْتِهَا الْأَنْهَارُ ثَوَابًا مِّنْ عِندِ اللَّهِ ۗ وَاللَّهُ عِندَهُ حُسْنُ الثَّوَابِ ۝ لَا يَغُرَّنَّكَ تَقَلُّبُ الَّذِينَ كَفَرُوا فِي الْبِلَادِ ۝ مَتَاعٌ قَلِيلٌ ثُمَّ مَأْوَاهُمْ جَهَنَّمُ ۚ وَبِئْسَ الْمِهَادُ ۝ لَٰكِنِ الَّذِينَ اتَّقَوْا رَبَّهُمْ لَهُمْ جَنَّاتٍ تَجْرِي مِن تَحْتِهَا الْأَنْهَارُ خَالِدِينَ فِيهَا نُزُلًا مِّنْ عِندِ اللَّهِ ۗ وَمَا عِندَ اللَّهِ خَيْرٌ لِّلْأَبْرَارِ ۝ وَإِنَّ مِنْ أَهْلِ الْكِتَابِ لَمَن يُؤْمِنُ بِاللَّهِ وَمَا أُنزِلَ إِلَيْكُمْ وَمَا أُنزِلَ إِلَيْهِمْ خَاشِعِينَ لِلَّهِ لَا يَشْتَرُونَ بِآيَاتِ اللَّهِ ثَمَنًا قَلِيلًا ۗ أُولَٰئِكَ لَهُمْ أَجْرُهُمْ عِندَ رَبِّهِمْ ۗ إِنَّ اللَّهَ سَرِيعُ الْحِسَابِ ۝ يَا أَيُّهَا الَّذِينَ آمَنُوا اصْبِرُوا وَصَابِرُوا وَرَابِطُوا وَاتَّقُوا اللَّهَ لَعَلَّكُمْ تُفْلِحُونَ",
        "count": 1,
        "note": "كان النبي ﷺ إذا استيقظ ليلاً مسح النوم عن وجهه وتلا هذه الآيات العشر.",
        "source": "رواه البخاري ومسلم"
      }
    ]
  },
  "prayer": {
    "title": "أذكار بعد الصلاة",
    "items": [
      {
        "title": "الاستغفار بعد السلام",
        "text": "أَسْتَغْفِرُ اللَّهَ.",
        "count": 3,
        "note": "كان النبي ﷺ إذا انصرف من صلاته استغفر ثلاثاً.",
        "source": "رواه مسلم"
      },
      {
        "title": "اللهم أنت السلام",
        "text": "اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ.",
        "count": 1,
        "note": "يُقال مباشرة بعد الاستغفار ثلاثاً.",
        "source": "رواه مسلم"
      },
      {
        "title": "التهليل دبر الفريضة",
        "text": "لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ، اللَّهُمَّ لَا مَانِعَ لِمَا أَعْطَيْتَ وَلَا مُعْطِيَ لِمَا مَنَعْتَ وَلَا يَنْفَعُ ذَا الْجَدِّ مِنْكَ الْجَدُّ.",
        "count": 1,
        "note": "إقرار بتفرد الله بالعطاء والمنع.",
        "source": "رواه البخاري ومسلم"
      },
      {
        "title": "التهليل والثناء الحسن",
        "text": "لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ، لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَلَا نَعْبُدُ إِلَّا إِيَّاهُ، لَهُ النِّعْمَةُ وَلَهُ الْفَضْلُ وَلَهُ الثَّنَاءُ الْحَسَنُ.",
        "count": 1,
        "note": "كان ابن الزبير يقول: كان رسول الله ﷺ يهلّل بهن دبر كل صلاة.",
        "source": "رواه مسلم"
      },
      {
        "title": "وصية النبي ﷺ لمعاذ",
        "text": "اللَّهُمَّ أَعِنِّي عَلَىٰ ذِكْرِكَ، وَشُكْرِكَ، وَحُسْنِ عِبَادَتِكَ.",
        "count": 1,
        "note": "أوصى النبي ﷺ معاذ بن جبل ألا يدعه دبر كل صلاة.",
        "source": "رواه أبو داود والنسائي"
      },
      {
        "title": "آية الكرسي (البقرة: ٢٥٥)",
        "isQuran": true,
        "text": "اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ",
        "count": 1,
        "note": "من قرأها دبر كل صلاة مكتوبة لم يمنعه من دخول الجنة إلا أن يموت.",
        "source": "رواه النسائي"
      },
      {
        "title": "سورة الإخلاص",
        "isQuran": true,
        "text": "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\nقُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ ۝",
        "count": 1,
        "note": "تُقرأ مرة بعد كل صلاة (وثلاثاً بعد الفجر والمغرب).",
        "source": "رواه أبو داود والترمذي"
      },
      {
        "title": "سورة الفلق",
        "isQuran": true,
        "text": "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\nقُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِن شَرِّ مَا خَلَقَ ۝ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ ۝",
        "count": 1,
        "note": "تُقرأ مرة بعد كل صلاة (وثلاثاً بعد الفجر والمغرب).",
        "source": "رواه أبو داود والترمذي"
      },
      {
        "title": "سورة الناس",
        "isQuran": true,
        "text": "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\nقُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ ۝",
        "count": 1,
        "note": "تُقرأ مرة بعد كل صلاة (وثلاثاً بعد الفجر والمغرب).",
        "source": "رواه أبو داود والترمذي"
      },
      {
        "title": "التسبيح دبر الصلاة",
        "text": "سُبْحَانَ اللَّهِ.",
        "count": 33,
        "note": "ثلاثاً وثلاثين مرة.",
        "source": "رواه مسلم"
      },
      {
        "title": "التحميد دبر الصلاة",
        "text": "الْحَمْدُ لِلَّهِ.",
        "count": 33,
        "note": "ثلاثاً وثلاثين مرة.",
        "source": "رواه مسلم"
      },
      {
        "title": "التكبير دبر الصلاة",
        "text": "اللَّهُ أَكْبَرُ.",
        "count": 33,
        "note": "ثلاثاً وثلاثين مرة.",
        "source": "رواه مسلم"
      },
      {
        "title": "تمام المئة",
        "text": "لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ.",
        "count": 1,
        "note": "غُفرت خطاياه وإن كانت مثل زبد البحر.",
        "source": "رواه مسلم"
      }
    ]
  },
  "misc": {
    "title": "أذكار متفرقة (موسوعة حصن المسلم الموثّقة)",
    "items": [
      {
            "sub": "home",
            "title": "دعاء الخروج من المنزل",
            "text": "بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَىٰ اللَّهِ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ.",
            "count": 1,
            "note": "الدليل والفضل: يُقال له حينئذٍ: هُدِيتَ وكُفِيتَ ووُقِيتَ، وتنحّى عنه الشيطان.",
            "source": "رواه أبو داود (5095) والترمذي (3426) وصححه الألباني"
      },
      {
            "sub": "home",
            "title": "الاستعاذة عند الخروج من المنزل",
            "text": "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ أَنْ أَضِلَّ أَوْ أُضَلَّ، أَوْ أَزِلَّ أَوْ أُزَلَّ، أَوْ أَظْلِمَ أَوْ أُظْلَمَ، أَوْ أَجْهَلَ أَوْ يُجْهَلَ عَلَيَّ.",
            "count": 1,
            "note": "الدليل والفضل: ما خرج النبي ﷺ من بيته قط إلا رفع طرفه إلى السماء وقال هذا الدعاء.",
            "source": "رواه أبو داود (5094) والترمذي (3427) والنسائي وصححه الألباني"
      },
      {
            "sub": "home",
            "title": "دعاء دخول المنزل",
            "text": "بِسْمِ اللَّهِ وَلَجْنَا، وَبِسْمِ اللَّهِ خَرَجْنَا، وَعَلَىٰ اللَّهِ رَبِّنَا تَوَكَّلْنَا.",
            "count": 1,
            "note": "الدليل والفضل: ثم يسلّم على أهله؛ وإذا ذكر الله عند دخوله وعند طعامه قال الشيطان: لا مبيت لكم ولا عشاء.",
            "source": "رواه أبو داود (5096) وصحيح مسلم (2018) في ذكر الله عند الدخول"
      },
      {
            "sub": "home",
            "title": "دعاء دخول الخلاء (دورة المياه)",
            "text": "بِسْمِ اللَّهِ، اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْخُبُثِ وَالْخَبَائِثِ.",
            "count": 1,
            "note": "الدليل والفضل: يُقال قبل الدخول بالرجل اليسرى؛ و«بسم الله» سترٌ بين أعين الجن وعورات بني آدم.",
            "source": "متفق عليه: البخاري (142) ومسلم (375) والترمذي (606)"
      },
      {
            "sub": "home",
            "title": "دعاء الخروج من الخلاء",
            "text": "غُفْرَانَكَ.",
            "count": 1,
            "note": "الدليل والفضل: يُقدّم رجله اليمنى عند الخروج ويقولها؛ كان النبي ﷺ إذا خرج من الغائط قال: «غفرانك».",
            "source": "رواه أبو داود (30) والترمذي (7) وابن ماجه (300) وصححه الألباني"
      },
      {
            "sub": "home",
            "title": "الذكر قبل الطعام وعند نسيان التسمية",
            "text": "بِسْمِ اللَّهِ. (فإن نسي في أوله فليقل): بِسْمِ اللَّهِ فِي أَوَّلِهِ وَآخِرِهِ.",
            "count": 1,
            "note": "الدليل والفضل: إذا أكل أحدكم فليذكر اسم الله تعالى، فإن نسي أن يذكر اسم الله في أوله فليقل: بسم الله في أوله وآخره.",
            "source": "رواه أبو داود (3767) والترمذي (1858) وصححه الألباني"
      },
      {
            "sub": "home",
            "title": "الدعاء بعد الفراغ من الطعام",
            "text": "الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَٰذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ.",
            "count": 1,
            "note": "الدليل والفضل: من أكل طعاماً ثم قال هذا الدعاء غُفر له ما تقدّم من ذنبه.",
            "source": "رواه أبو داود (4023) والترمذي (3458) وحسّنه الألباني"
      },
      {
            "sub": "home",
            "title": "دعاء الضيف لأهل الطعام",
            "text": "اللَّهُمَّ بَارِكْ لَهُمْ فِيمَا رَزَقْتَهُمْ، وَاغْفِرْ لَهُمْ وَارْحَمْهُمْ.",
            "count": 1,
            "note": "الدليل والفضل: ويُسن أيضاً قول: «أفطر عندكم الصائمون، وأكل طعامكم الأبرار، وصلّت عليكم الملائكة».",
            "source": "رواه مسلم (2042) وأبو داود (3854)"
      },
      {
            "sub": "home",
            "title": "دعاء لبس الثوب",
            "text": "الْحَمْدُ لِلَّهِ الَّذِي كَسَانِي هَٰذَا الثَّوْبَ وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ.",
            "count": 1,
            "note": "الدليل والفضل: من لبس ثوباً فقال هذا الدعاء غُفر له ما تقدّم من ذنبه.",
            "source": "رواه أبو داود (4023) والترمذي (3458) وحسّنه الألباني"
      },
      {
            "sub": "home",
            "title": "دعاء لبس الثوب الجديد",
            "text": "اللَّهُمَّ لَكَ الْحَمْدُ أَنْتَ كَسَوْتَنِيهِ، أَسْأَلُكَ مِنْ خَيْرِهِ وَخَيْرِ مَا صُنِعَ لَهُ، وَأَعُوذُ بِكَ مِنْ شَرِّهِ وَشَرِّ مَا صُنِعَ لَهُ.",
            "count": 1,
            "note": "الدليل والفضل: كان النبي ﷺ إذا استجدّ ثوباً سمّاه باسمه (عمامةً أو قميصاً أو رداءً) ثم دعا بهذا الدعاء.",
            "source": "رواه أبو داود (4020) والترمذي (1767) وصححه الألباني"
      },
      {
            "sub": "home",
            "title": "الدعاء لمن لبس ثوباً جديداً",
            "text": "تُبْلِي وَيُخْلِفُ اللَّهُ تَعَالَىٰ.",
            "count": 1,
            "note": "الدليل والفضل: دعاء بالبركة وطول العمر في الطاعة، ويُقال أيضاً: «البَسْ جديداً، وعِشْ حميداً، ومُتْ شهيداً».",
            "source": "رواه أبو داود (4020) وابن ماجه (3558) وصححه الألباني"
      },
      {
            "sub": "home",
            "title": "الدعاء بعد شرب اللبن",
            "text": "اللَّهُمَّ بَارِكْ لَنَا فِيهِ وَزِدْنَا مِنْهُ.",
            "count": 1,
            "note": "الدليل والفضل: قال ﷺ: «فإنه ليس شيء يجزئ من الطعام والشراب إلا اللبن».",
            "source": "رواه الترمذي (3455) وأبو داود (3730) وحسّنه الألباني"
      },
      {
            "sub": "mosque",
            "title": "الذكر قبل الوضوء",
            "text": "بِسْمِ اللَّهِ.",
            "count": 1,
            "note": "الدليل والفضل: قال النبي ﷺ: «لا صلاة لمن لا وضوء له، ولا وضوء لمن لم يذكر اسم الله عليه».",
            "source": "رواه أبو داود (101) وابن ماجه (399) وحسّنه الألباني"
      },
      {
            "sub": "mosque",
            "title": "الذكر بعد الفراغ من الوضوء",
            "text": "أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ، اللَّهُمَّ اجْعَلْنِي مِنَ التَّوَّابِينَ وَاجْعَلْنِي مِنَ الْمُتَطَهِّرِينَ.",
            "count": 1,
            "note": "الدليل والفضل: من توضأ فأسبغ الوضوء ثم قال الشهادتين فُتحت له أبواب الجنة الثمانية يدخل من أيها شاء.",
            "source": "رواه مسلم (234) والزيادة عند الترمذي (55) وصححها الألباني"
      },
      {
            "sub": "mosque",
            "title": "دعاء الذهاب إلى المسجد",
            "text": "اللَّهُمَّ اجْعَلْ فِي قَلْبِي نُورًا، وَفِي لِسَانِي نُورًا، وَاجْعَلْ فِي سَمْعِي نُورًا، وَاجْعَلْ فِي بَصَرِي نُورًا، وَاجْعَلْ مِنْ خَلْفِي نُورًا، وَمِنْ أَمَامِي نُورًا، وَاجْعَلْ مِنْ فَوْقِي نُورًا، وَمِنْ تَحْتِي نُورًا، اللَّهُمَّ أَعْطِنِي نُورًا.",
            "count": 1,
            "note": "الدليل والفضل: كان النبي ﷺ يدعو بهذا الدعاء العظيم وهو خارج إلى صلاة الفجر في المسجد.",
            "source": "متفق عليه: البخاري (6316) ومسلم (763)"
      },
      {
            "sub": "mosque",
            "title": "دعاء دخول المسجد",
            "text": "أَعُوذُ بِاللَّهِ الْعَظِيمِ، وَبِوَجْهِهِ الْكَرِيمِ، وَسُلْطَانِهِ الْقَدِيمِ، مِنَ الشَّيْطَانِ الرَّجِيمِ. بِسْمِ اللَّهِ وَالصَّلَاةُ وَالسَّلَامُ عَلَىٰ رَسُولِ اللَّهِ، اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ.",
            "count": 1,
            "note": "الدليل والفضل: يُقدّم رجله اليمنى عند الدخول؛ وإذا قال الاستعاذة الأولى قال الشيطان: حُفظ مني سائر اليوم.",
            "source": "رواه مسلم (713) وأبو داود (466) وصححه الألباني"
      },
      {
            "sub": "mosque",
            "title": "دعاء الخروج من المسجد",
            "text": "بِسْمِ اللَّهِ وَالصَّلَاةُ وَالسَّلَامُ عَلَىٰ رَسُولِ اللَّهِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ، اللَّهُمَّ اعْصِمْنِي مِنَ الشَّيْطَانِ الرَّجِيمِ.",
            "count": 1,
            "note": "الدليل والفضل: يُقدّم رجله اليسرى عند الخروج، ويسأل الله الرزق الحلال والعصمة من الشيطان.",
            "source": "رواه مسلم (713) وابن ماجه (773) وصححه الألباني"
      },
      {
            "sub": "mosque",
            "title": "الذكر بعد الأذان (طلب الوسيلة)",
            "text": "اللَّهُمَّ رَبَّ هَٰذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلَاةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ.",
            "count": 1,
            "note": "الدليل والفضل: يقول مثل ما يقول المؤذن إلا في الحيعلتين فيقول «لا حول ولا قوة إلا بالله»، ثم يصلي على النبي ﷺ ويدعو بهذا؛ فحَلّت له شفاعة النبي ﷺ يوم القيامة.",
            "source": "رواه البخاري (614) ومسلم (384)"
      },
      {
            "sub": "mosque",
            "title": "دعاء الاستخارة",
            "text": "اللَّهُمَّ إِنِّي أَسْتَخِيرُكَ بِعِلْمِكَ، وَأَسْتَقْدِرُكَ بِقُدْرَتِكَ، وَأَسْأَلُكَ مِنْ فَضْلِكَ الْعَظِيمِ، فَإِنَّكَ تَقْدِرُ وَلَا أَقْدِرُ، وَتَعْلَمُ وَلَا أَعْلَمُ، وَأَنْتَ عَلَّامُ الْغُيُوبِ، اللَّهُمَّ إِنْ كُنْتَ تَعْلَمُ أَنَّ هَٰذَا الْأَمْرَ (ويسمّي حاجته) خَيْرٌ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي فَاقْدُرْهُ لِي وَيَسِّرْهُ لِي ثُمَّ بَارِكْ لِي فِيهِ، وَإِنْ كُنْتَ تَعْلَمُ أَنَّ هَٰذَا الْأَمْرَ شَرٌّ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي فَاصْرِفْهُ عَنِّي وَاصْرِفْنِي عَنْهُ وَاقْدُرْ لِيَ الْخَيْرَ حَيْثُ كَانَ ثُمَّ أَرْضِنِي بِهِ.",
            "count": 1,
            "note": "الدليل والفضل: كان النبي ﷺ يُعلّم أصحابه الاستخارة في الأمور كلها كما يُعلّمهم السورة من القرآن؛ تُصلّى ركعتين من غير الفريضة ثم يُدعى به.",
            "source": "رواه البخاري (1162)"
      },
      {
            "sub": "mosque",
            "title": "دعاء سجود التلاوة",
            "text": "سَجَدَ وَجْهِيَ لِلَّذِي خَلَقَهُ، وَشَقَّ سَمْعَهُ وَبَصَرَهُ بِحَوْلِهِ وَقُوَّتِهِ، فَتَبَارَكَ اللَّهُ أَحْسَنُ الْخَالِقِينَ.",
            "count": 1,
            "note": "الدليل والفضل: ويُسن أيضاً: «اللهم اكتب لي بها عندك أجراً، وضع عني بها وزراً، واجعلها لي عندك ذخراً، وتقبّلها مني كما تقبّلتها من عبدك داود».",
            "source": "رواه الترمذي (580 و3425) وأبو داود (1414) وصححه الألباني"
      },
      {
            "sub": "mosque",
            "title": "الذكر بعد صلاة الوتر",
            "text": "سُبْحَانَ الْمَلِكِ الْقُدُّوسِ (ثلاث مرات، ويمدّ صوته في الثالثة).",
            "count": 3,
            "note": "الدليل والفضل: كان رسول الله ﷺ إذا سلّم من الوتر قالها ثلاثاً، ويرفع بها صوته في الثالثة، وفي رواية زاد: «ربِّ الملائكةِ والروح».",
            "source": "رواه أبو داود (1430) والنسائي (1734) وصححه الألباني"
      },
      {
            "sub": "travel",
            "title": "دعاء ركوب السيارة أو الدابة",
            "text": "بِسْمِ اللَّهِ، الْحَمْدُ لِلَّهِ ﴿سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَٰذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ ۝ وَإِنَّا إِلَىٰ رَبِّنَا لَمُنقَلِبُونَ﴾، الْحَمْدُ لِلَّهِ (ثلاثاً)، اللَّهُ أَكْبَرُ (ثلاثاً)، سُبْحَانَكَ اللَّهُمَّ إِنِّي ظَلَمْتُ نَفْسِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ.",
            "count": 1,
            "note": "الدليل والفضل: يُقال عند ركوب كل وسيلة مواصلات (سيارة، طائرة، قطار) فيضحك الله تعالى لعبده المعترف بذنبه.",
            "source": "رواه أبو داود (2602) والترمذي (3446) وصححه الألباني"
      },
      {
            "sub": "travel",
            "title": "دعاء السفر الكامل",
            "text": "اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ، ﴿سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَٰذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ ۝ وَإِنَّا إِلَىٰ رَبِّنَا لَمُنقَلِبُونَ﴾، اللَّهُمَّ إِنَّا نَسْأَلُكَ فِي سَفَرِنَا هَٰذَا الْبِرَّ وَالتَّقْوَىٰ، وَمِنَ الْعَمَلِ مَا تَرْضَىٰ، اللَّهُمَّ هَوِّنْ عَلَيْنَا سَفَرَنَا هَٰذَا وَاطْوِ عَنَّا بُعْدَهُ، اللَّهُمَّ أَنْتَ الصَّاحِبُ فِي السَّفَرِ وَالْخَلِيفَةُ فِي الْأَهْلِ، اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ وَعْثَاءِ السَّفَرِ وَكَآبَةِ الْمَنْظَرِ وَسُوءِ الْمُنْقَلَبِ فِي الْمَالِ وَالْأَهْلِ.",
            "count": 1,
            "note": "الدليل والفضل: وعند الرجوع من السفر يقوله ويزيد: «آيبون تائبون عابدون لربنا حامدون».",
            "source": "رواه مسلم (1342)"
      },
      {
            "sub": "travel",
            "title": "دعاء المقيم للمسافر",
            "text": "أَسْتَوْدِعُ اللَّهَ دِينَكَ، وَأَمَانَتَكَ، وَخَوَاتِيمَ عَمَلِكَ.",
            "count": 1,
            "note": "الدليل والفضل: ويردّ المسافر على المقيم: «أستودعكم الله الذي لا تضيع ودائعه».",
            "source": "رواه الترمذي (3443) وأحمد (4522) وابن ماجه (2825) وصححه الألباني"
      },
      {
            "sub": "travel",
            "title": "دعاء نزول منزل أو مكان جديد",
            "text": "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ.",
            "count": 1,
            "note": "الدليل والفضل: من نزل منزلاً ثم قالها لم يضرّه شيء حتى يرتحل من منزله ذلك.",
            "source": "رواه مسلم (2708)"
      },
      {
            "sub": "travel",
            "title": "دعاء دخول القرية أو المدينة",
            "text": "اللَّهُمَّ رَبَّ السَّمَاوَاتِ السَّبْعِ وَمَا أَظْلَلْنَ، وَرَبَّ الْأَرَضِينَ السَّبْعِ وَمَا أَقْلَلْنَ، وَرَبَّ الشَّيَاطِينِ وَمَا أَضْلَلْنَ، وَرَبَّ الرِّيَاحِ وَمَا ذَرَيْنَ، أَسْأَلُكَ خَيْرَ هَٰذِهِ الْقَرْيَةِ وَخَيْرَ أَهْلِهَا وَخَيْرَ مَا فِيهَا، وَأَعُوذُ بِكَ مِنْ شَرِّهَا وَشَرِّ أَهْلِهَا وَشَرِّ مَا فِيهَا.",
            "count": 1,
            "note": "الدليل والفضل: كان النبي ﷺ إذا رأى قريةً أو بلدةً يريد دخولها دعا بهذا الدعاء المبارك.",
            "source": "رواه النسائي في الكبرى (8776) وابن حبان وصححه الألباني"
      },
      {
            "sub": "travel",
            "title": "دعاء هبوب الريح والعواصف",
            "text": "اللَّهُمَّ إِنِّي أَسْأَلُكَ خَيْرَهَا وَخَيْرَ مَا فِيهَا وَخَيْرَ مَا أُرْسِلَتْ بِهِ، وَأَعُوذُ بِكَ مِنْ شَرِّهَا وَشَرِّ مَا فِيهَا وَشَرِّ مَا أُرْسِلَتْ بِهِ.",
            "count": 1,
            "note": "الدليل والفضل: نهى النبي ﷺ عن سبّ الريح وأرشد إلى سؤال الله خيرها والاستعاذة من شرها.",
            "source": "رواه مسلم (899) والبخاري (3206)"
      },
      {
            "sub": "travel",
            "title": "الدعاء عند سماع الرعد",
            "text": "سُبْحَانَ الَّذِي يُسَبِّحُ الرَّعْدُ بِحَمْدِهِ وَالْمَلَائِكَةُ مِنْ خِيفَتِهِ.",
            "count": 1,
            "note": "الدليل والفضل: كان الصحابي الجليل عبد الله بن الزبير رضي الله عنهما إذا سمع الرعد ترك الحديث وقال هذا الذكر.",
            "source": "رواه مالك في الموطأ (3641) والبخاري في الأدب المفرد (723) بإسناد صحيح"
      },
      {
            "sub": "travel",
            "title": "الدعاء عند نزول المطر",
            "text": "اللَّهُمَّ صَيِّبًا نَافِعًا.",
            "count": 1,
            "note": "الدليل والفضل: وقت نزول المطر من أوقات استجابة الدعاء؛ وبعد توقفه يُقال: «مُطِرنا بفضل الله ورحمته».",
            "source": "رواه البخاري (1032) ومسلم (71)"
      },
      {
            "sub": "travel",
            "title": "الدعاء إذا اشتدّ المطر وخيف منه الضرر",
            "text": "اللَّهُمَّ حَوَالَيْنَا وَلَا عَلَيْنَا، اللَّهُمَّ عَلَى الْآكَامِ وَالظِّرَابِ، وَبُطُونِ الْأَوْدِيَةِ، وَمَنَابِتِ الشَّجَرِ.",
            "count": 1,
            "note": "الدليل والفضل: دعا به النبي ﷺ لما كثر المطر وتضررت البيوت فانجاب السحاب عن المدينة بإذن الله.",
            "source": "متفق عليه: البخاري (1014) ومسلم (897)"
      },
      {
            "sub": "travel",
            "title": "دعاء رؤية الهلال (أول الشهر الهجري)",
            "text": "اللَّهُ أَكْبَرُ، اللَّهُمَّ أَهِلَّهُ عَلَيْنَا بِالْأَمْنِ وَالْإِيمَانِ، وَالسَّلَامَةِ وَالْإِسْلَامِ، وَالتَّوْفِيقِ لِمَا تُحِبُّ رَبَّنَا وَتَرْضَىٰ، رَبُّنَا وَرَبُّكَ اللَّهُ.",
            "count": 1,
            "note": "الدليل والفضل: يُقال عند رؤية هلال رمضان أو سائر الشهور الهجرية طلباً للبركة والأمن والإيمان.",
            "source": "رواه الترمذي (3451) والدارمي (1697) وصححه الألباني"
      },
      {
            "sub": "distress",
            "title": "دعاء الكرب (دعوة ذي النون)",
            "text": "لَا إِلَٰهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ.",
            "count": 3,
            "note": "الدليل والفضل: قال ﷺ: «دعوة ذي النون إذ دعا وهو في بطن الحوت... لم يدعُ بها رجل مسلم في شيء قط إلا استجاب الله له».",
            "source": "رواه الترمذي (3505) وأحمد (1462) وصححه الألباني"
      },
      {
            "sub": "distress",
            "title": "دعاء الكرب العظيم",
            "text": "لَا إِلَٰهَ إِلَّا اللَّهُ الْعَظِيمُ الْحَلِيمُ، لَا إِلَٰهَ إِلَّا اللَّهُ رَبُّ الْعَرْشِ الْعَظِيمِ، لَا إِلَٰهَ إِلَّا اللَّهُ رَبُّ السَّمَاوَاتِ وَرَبُّ الْأَرْضِ وَرَبُّ الْعَرْشِ الْكَرِيمِ.",
            "count": 1,
            "note": "الدليل والفضل: كان رسول الله ﷺ يدعو بهذه الكلمات المباركات عند اشتداد الكرب.",
            "source": "متفق عليه: البخاري (6346) ومسلم (2730)"
      },
      {
            "sub": "distress",
            "title": "دعاء الهمّ والحزن (جلاء الأحزان)",
            "text": "اللَّهُمَّ إِنِّي عَبْدُكَ، وَابْنُ عَبْدِكَ، وَابْنُ أَمَتِكَ، نَاصِيَتِي بِيَدِكَ، مَاضٍ فِيَّ حُكْمُكَ، عَدْلٌ فِيَّ قَضَاؤُكَ، أَسْأَلُكَ بِكُلِّ اسْمٍ هُوَ لَكَ، سَمَّيْتَ بِهِ نَفْسَكَ، أَوْ أَنْزَلْتَهُ فِي كِتَابِكَ، أَوْ عَلَّمْتَهُ أَحَدًا مِنْ خَلْقِكَ، أَوِ اسْتَأْثَرْتَ بِهِ فِي عِلْمِ الْغَيْبِ عِنْدَكَ، أَنْ تَجْعَلَ الْقُرْآنَ رَبِيعَ قَلْبِي، وَنُورَ صَدْرِي، وَجَلَاءَ حُزْنِي، وَذَهَابَ هَمِّي.",
            "count": 1,
            "note": "الدليل والفضل: ما أصاب أحداً قط همٌّ ولا حزن فقاله إلا أذهب الله همّه وحزنه وأبدله مكانه فرحاً.",
            "source": "رواه أحمد (3712) وابن حبان وصححه الألباني في الصحيحة (199)"
      },
      {
            "sub": "distress",
            "title": "دعاء الهم والحزن والعجز والدين",
            "text": "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْبُخْلِ وَالْجُبْنِ، وَضَلَعِ الدَّيْنِ وَغَلَبَةِ الرِّجَالِ.",
            "count": 1,
            "note": "الدليل والفضل: كان النبي ﷺ يكثر من الاستعاذة من هذه الثمان، وعلّمها لأبي أمامة لقضاء دينه وإذهاب همه.",
            "source": "رواه البخاري (6369) وأبو داود (1555)"
      },
      {
            "sub": "distress",
            "title": "دعاء قضاء الدين وسعة الرزق",
            "text": "اللَّهُمَّ اكْفِنِي بِحَلَالِكَ عَنْ حَرَامِكَ، وَأَغْنِنِي بِفَضْلِكَ عَمَّنْ سِوَاكَ.",
            "count": 3,
            "note": "الدليل والفضل: علّمه النبي ﷺ لعليٍّ رضي الله عنه وقال: «لو كان عليك مثل جبل صير دَيناً أدّاه الله عنك».",
            "source": "رواه الترمذي (3563) وأحمد (1319) وحسّنه الألباني"
      },
      {
            "sub": "distress",
            "title": "دعاء تيسير الأمور الصعبة",
            "text": "اللَّهُمَّ لَا سَهْلَ إِلَّا مَا جَعَلْتَهُ سَهْلًا، وَأَنْتَ تَجْعَلُ الْحَزْنَ إِذَا شِئْتَ سَهْلًا.",
            "count": 1,
            "note": "الدليل والفضل: يُقال عند الشدائد والامتحانات والمهام الصعبة (الحَزْن: الأرض الغليظة الصعبة).",
            "source": "رواه ابن حبان (974) وابن السني وصححه الألباني في الصحيحة (2886)"
      },
      {
            "sub": "distress",
            "title": "دعاء المكروب واللجوء إلى رحمة الله",
            "text": "اللَّهُمَّ رَحْمَتَكَ أَرْجُو فَلَا تَكِلْنِي إِلَىٰ نَفْسِي طَرْفَةَ عَيْنٍ، وَأَصْلِحْ لِي شَأْنِي كُلَّهُ، لَا إِلَٰهَ إِلَّا أَنْتَ.",
            "count": 1,
            "note": "الدليل والفضل: قال النبي ﷺ: «دعوات المكروب: اللهم رحمتك أرجو...».",
            "source": "رواه أبو داود (5090) وأحمد (20430) وحسّنه الألباني"
      },
      {
            "sub": "distress",
            "title": "ما يقول عند الغضب ووسوسة الشيطان",
            "text": "أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ.",
            "count": 1,
            "note": "الدليل والفضل: استبّ رجلان عند النبي ﷺ فاحمرّ وجه أحدهما فقال ﷺ: «إني لأعلم كلمة لو قالها لذهب عنه ما يجد: أعوذ بالله من الشيطان الرجيم».",
            "source": "متفق عليه: البخاري (3282) ومسلم (2610)"
      },
      {
            "sub": "distress",
            "title": "ما يقوله من أصابه أمرٌ يكرهه أو غُلِب على أمره",
            "text": "قَدَرُ اللَّهِ وَمَا شَاءَ فَعَلَ.",
            "count": 1,
            "note": "الدليل والفضل: قال ﷺ: «وإن أصابك شيء فلا تقل لو أني فعلت كان كذا وكذا، ولكن قل: قدر الله وما شاء فعل، فإن (لو) تفتح عمل الشيطان».",
            "source": "رواه مسلم (2664)"
      },
      {
            "sub": "distress",
            "title": "ما يقوله عند الشك أو الوسوسة في الإيمان",
            "text": "آمَنْتُ بِاللَّهِ وَرُسُلِهِ، أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ.",
            "count": 1,
            "note": "الدليل والفضل: ثم ينتهي عن الاسترسال مع الوسواس ويقرأ: ﴿هُوَ الْأَوَّلُ وَالْآخِرُ وَالظَّاهِرُ وَالْبَاطِنُ ۖ وَهُوَ بِكُلِّ شَيْءٍ عَلِيمٌ﴾.",
            "source": "رواه مسلم (134) وأبو داود (5110)"
      },
      {
            "sub": "sick",
            "title": "الدعاء عند عيادة المريض (سبع مرات)",
            "text": "لَا بَأْسَ طَهُورٌ إِنْ شَاءَ اللَّهُ. وَيَقُولُ سَبْعَ مَرَّاتٍ: أَسْأَلُ اللَّهَ الْعَظِيمَ رَبَّ الْعَرْشِ الْعَظِيمِ أَنْ يَشْفِيَكَ.",
            "count": 7,
            "note": "الدليل والفضل: ما من عبد مسلم يعود مريضاً لم يحضر أجله فيقولها سبع مرات إلا عوفي بإذن الله.",
            "source": "رواه البخاري (3616) وأبو داود (3106) والترمذي (2083) وصححه الألباني"
      },
      {
            "sub": "sick",
            "title": "رقية موضع الألم من الجسد",
            "text": "بِسْمِ اللَّهِ (ثلاثاً)، ثم يقول سبعاً: أَعُوذُ بِاللَّهِ وَقُدْرَتِهِ مِنْ شَرِّ مَا أَجِدُ وَأُحَاذِرُ.",
            "count": 7,
            "note": "الدليل والفضل: يضع يده اليمنى على مكان الوجع من جسده ويقرؤها؛ وصفها النبي ﷺ لعثمان بن أبي العاص فذهب عنه الوجع.",
            "source": "رواه مسلم (2202)"
      },
      {
            "sub": "sick",
            "title": "دعاء من رأى مبتلى بمرض أو بلاء",
            "text": "الْحَمْدُ لِلَّهِ الَّذِي عَافَانِي مِمَّا ابْتَلَاكَ بِهِ، وَفَضَّلَنِي عَلَىٰ كَثِيرٍ مِمَّنْ خَلَقَ تَفْضِيلًا.",
            "count": 1,
            "note": "الدليل والفضل: يقولها سراً بينه وبين نفسه دون أن يُسمِع المبتلى حتى لا يجرح مشاعره؛ لم يصبه ذلك البلاء ما عاش.",
            "source": "رواه الترمذي (3432) وابن ماجه (3892) وحسّنه الألباني"
      },
      {
            "sub": "sick",
            "title": "دعاء المصيبة (الاسترجاع)",
            "text": "إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ، اللَّهُمَّ أْجُرْنِي فِي مُصِيبَتِي، وَأَخْلِفْ لِي خَيْرًا مِنْهَا.",
            "count": 1,
            "note": "الدليل والفضل: ما من مسلم تصيبه مصيبة فيقول هذا الدعاء إلا أجره الله في مصيبته وأخلف له خيراً منها.",
            "source": "رواه مسلم (918)"
      },
      {
            "sub": "sick",
            "title": "دعاء التعزية لأهل الميت",
            "text": "إِنَّ لِلَّهِ مَا أَخَذَ، وَلَهُ مَا أَعْطَىٰ، وَكُلُّ شَيْءٍ عِنْدَهُ بِأَجَلٍ مُسَمًّى، فَلْتَصْبِرْ وَلْتَحْتَسِبْ.",
            "count": 1,
            "note": "الدليل والفضل: ويُستحب أن يزيد: «أعظم الله أجرك، وأحسن عزاءك، وغفر لميتك».",
            "source": "متفق عليه: البخاري (1284) ومسلم (923)"
      },
      {
            "sub": "sick",
            "title": "الدعاء للميت في صلاة الجنازة وبعد الدفن",
            "text": "اللَّهُمَّ اغْفِرْ لَهُ وَارْحَمْهُ، وَعَافِهِ وَاعْفُ عَنْهُ، وَأَكْرِمْ نُزُلَهُ، وَوَسِّعْ مُدْخَلَهُ، وَاغْسِلْهُ بِالْمَاءِ وَالثَّلْجِ وَالْبَرَدِ، وَنَقِّهِ مِنَ الْخَطَايَا كَمَا نَقَّيْتَ الثَّوْبَ الْأَبْيَضَ مِنَ الدَّنَسِ.",
            "count": 1,
            "note": "الدليل والفضل: وعند الفراغ من دفن الميت كان ﷺ يقف ويقول: «استغفروا لأخيكم وسلوا له التثبيت فإنه الآن يُسأل».",
            "source": "رواه مسلم (963) وأبو داود (3221)"
      },
      {
            "sub": "sick",
            "title": "دعاء زيارة القبور",
            "text": "السَّلَامُ عَلَيْكُمْ أَهْلَ الدِّيَارِ مِنَ الْمُؤْمِنِينَ وَالْمُسْلِمِينَ، وَإِنَّا إِنْ شَاءَ اللَّهُ بِكُمْ لَاحِقُونَ، نَسْأَلُ اللَّهَ لَنَا وَلَكُمُ الْعَافِيَةَ.",
            "count": 1,
            "note": "الدليل والفضل: كان النبي ﷺ يعلّم أصحابه إذا زاروا المقابر أن يقولوا هذا السلام والدعاء.",
            "source": "رواه مسلم (975)"
      },
      {
            "sub": "sick",
            "title": "ما يقوله الصائم إذا أفطر",
            "text": "ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ، وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ.",
            "count": 1,
            "note": "الدليل والفضل: يُقال بعد الشروع في الإفطار، وللصائم عند فطره دعوة لا تُردّ فليكثر من الدعاء.",
            "source": "رواه أبو داود (2357) والدارقطني وحسّنه الألباني"
      },
      {
            "sub": "family",
            "title": "دعاء تهنئة المتزوج",
            "text": "بَارَكَ اللَّهُ لَكَ، وَبَارَكَ عَلَيْكَ، وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ.",
            "count": 1,
            "note": "الدليل والفضل: هذه هي الصيغة النبوية الثابتة لتهنئة العروسين وتُغني عن عبارات الجاهلية.",
            "source": "رواه أبو داود (2130) والترمذي (1091) وابن ماجه (1905) وصححه الألباني"
      },
      {
            "sub": "family",
            "title": "دعاء المتزوج ليلة الزفاف",
            "text": "اللَّهُمَّ إِنِّي أَسْأَلُكَ خَيْرَهَا وَخَيْرَ مَا جَبَلْتَهَا عَلَيْهِ، وَأَعُوذُ بِكَ مِنْ شَرِّهَا وَشَرِّ مَا جَبَلْتَهَا عَلَيْهِ.",
            "count": 1,
            "note": "الدليل والفضل: يضع الزوج يده على مقدّم رأس زوجته ويسمّي الله ويدعو بالبركة وبهذا الدعاء؛ ويُقال أيضاً عند شراء سيارة أو دابة جديدة.",
            "source": "رواه أبو داود (2160) وابن ماجه (1918) وحسّنه الألباني"
      },
      {
            "sub": "family",
            "title": "الذكر قبل إتيان الزوجة",
            "text": "بِسْمِ اللَّهِ، اللَّهُمَّ جَنِّبْنَا الشَّيْطَانَ، وَجَنِّبِ الشَّيْطَانَ مَا رَزَقْتَنَا.",
            "count": 1,
            "note": "الدليل والفضل: فإن قُدّر بينهما ولد في ذلك لم يضرّه شيطان أبداً.",
            "source": "متفق عليه: البخاري (141) ومسلم (1434)"
      },
      {
            "sub": "family",
            "title": "تعويذ الأولاد وتحصينهم",
            "text": "أُعِيذُكُمَا بِكَلِمَاتِ اللَّهِ التَّامَّةِ، مِنْ كُلِّ شَيْطَانٍ وَهَامَّةٍ، وَمِنْ كُلِّ عَيْنٍ لَامَّةٍ.",
            "count": 3,
            "note": "الدليل والفضل: كان النبي ﷺ يعوّذ بها الحسن والحسين ويقول: «إن أباكما إبراهيم كان يعوّذ بها إسماعيل وإسحاق» (وللمفرد: أعيذك).",
            "source": "رواه البخاري (3371)"
      },
      {
            "sub": "family",
            "title": "الدعاء لمن صنع لك معروفاً",
            "text": "جَزَاكَ اللَّهُ خَيْرًا.",
            "count": 1,
            "note": "الدليل والفضل: قال ﷺ: «من صُنع إليه معروف فقال لفاعله: جزاك الله خيراً، فقد أبلغ في الثناء».",
            "source": "رواه الترمذي (2035) والنسائي وصححه الألباني"
      },
      {
            "sub": "family",
            "title": "الرد على من قال: إني أحبك في الله",
            "text": "أَحَبَّكَ الَّذِي أَحْبَبْتَنِي لَهُ.",
            "count": 1,
            "note": "الدليل والفضل: من سنن التحابّ في الله التي تُورث ظلّ العرش يوم القيامة.",
            "source": "رواه أبو داود (5125) وأحمد وحسّنه الألباني"
      },
      {
            "sub": "family",
            "title": "تشميت العاطس والرد عليه",
            "text": "يقول العاطس: «الْحَمْدُ لِلَّهِ»، فيقول له أخوه: «يَرْحَمُكَ اللَّهُ»، فيردّ العاطس: «يَهْدِيكُمُ اللَّهُ وَيُصْلِحُ بَالَكُمْ».",
            "count": 1,
            "note": "الدليل والفضل: حقّ المسلم على المسلم إذا عطس فحمد الله أن يُشمّته.",
            "source": "رواه البخاري (6224)"
      },
      {
            "sub": "family",
            "title": "الدعاء للوالدين",
            "text": "﴿رَّبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا﴾، اللَّهُمَّ اغْفِرْ لِي وَلِوَالِدَيَّ وَارْحَمْهُمَا وَأَكْرِمْهُمَا فِي الدُّنْيَا وَالْآخِرَةِ.",
            "count": 1,
            "note": "الدليل والفضل: من أعظم البرّ المستمر بالوالدين في حياتهما وبعد وفاتهما.",
            "source": "سورة الإسراء (24) وصحيح مسلم (1631) في دعاء الولد الصالح"
      },
      {
            "sub": "life",
            "title": "دعاء كفارة المجلس",
            "text": "سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ، أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا أَنْتَ، أَسْتَغْفِرُكَ وَأَتُوبُ إِلَيْكَ.",
            "count": 1,
            "note": "الدليل والفضل: من جلس في مجلس فكثر فيه لغطه فقالها قبل أن يقوم غُفر له ما كان في مجلسه ذلك.",
            "source": "رواه الترمذي (3433) وأبو داود (4859) وصححه الألباني"
      },
      {
            "sub": "life",
            "title": "دعاء دخول السوق",
            "text": "لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، يُحْيِي وَيُمِيتُ، وَهُوَ حَيٌّ لَا يَمُوتُ، بِيَدِهِ الْخَيْرُ، وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ.",
            "count": 1,
            "note": "الدليل والفضل: من دخل السوق فقاله كُتب له أجرٌ عظيم ومُحيت عنه سيئات ورُفعت له درجات (وهو من أذكار الغفلة في مواطن الانشغال بالدنيا).",
            "source": "رواه الترمذي (3428) وابن ماجه (2235) وحسّنه الألباني"
      },
      {
            "sub": "life",
            "title": "دعاء الثبات على الدين",
            "text": "يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْبِي عَلَىٰ دِينِكَ.",
            "count": 3,
            "note": "الدليل والفضل: كان هذا أكثر دعاء النبي ﷺ؛ فسُئل عنه فقال: «إن قلوب بني آدم كلها بين إصبعين من أصابع الرحمن كقلب واحد يصرفه حيث يشاء».",
            "source": "رواه الترمذي (2140) ومسلم (2654) بنحوه وصححه الألباني"
      },
      {
            "sub": "life",
            "title": "جامع الدعاء (حسنة الدنيا والآخرة)",
            "text": "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ.",
            "count": 1,
            "note": "الدليل والفضل: كان أكثر دعاء النبي ﷺ شمولاً لخيري الدنيا والآخرة.",
            "source": "سورة البقرة (201) ومتفق عليه: البخاري (6389) ومسلم (2690)"
      },
      {
            "sub": "life",
            "title": "دعاء الهدى والتقى والعفاف والغنى",
            "text": "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْهُدَىٰ وَالتُّقَىٰ وَالْعَفَافَ وَالْغِنَىٰ.",
            "count": 1,
            "note": "الدليل والفضل: أربع كلمات جمعت صلاح الدين (الهدى والتقى) وصلاح النفس والدنيا (العفاف وغنى القلب).",
            "source": "رواه مسلم (2721)"
      },
      {
            "sub": "life",
            "title": "الاستعاذة من زوال النعمة وتحوّل العافية",
            "text": "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ زَوَالِ نِعْمَتِكَ، وَتَحَوُّلِ عَافِيَتِكَ، وَفُجَاءَةِ نِقْمَتِكَ، وَجَمِيعِ سَخَطِكَ.",
            "count": 1,
            "note": "الدليل والفضل: من أجمع أدعية النبي ﷺ لحفظ النعم والعافية والسلامة في الدين والدنيا.",
            "source": "رواه مسلم (2739)"
      },
      {
            "sub": "life",
            "title": "الدعاء عند رؤية ما يُسرّ وما يَسوؤك",
            "text": "عند السرور: «الْحَمْدُ لِلَّهِ الَّذِي بِنِعْمَتِهِ تَتِمُّ الصَّالِحَاتُ» • وعند المكروه: «الْحَمْدُ لِلَّهِ عَلَىٰ كُلِّ حَالٍ».",
            "count": 1,
            "note": "الدليل والفضل: كان النبي ﷺ إذا رأى ما يحب قال الأولى، وإذا رأى ما يكره قال الثانية.",
            "source": "رواه ابن ماجه (3803) والحاكم وصححه الألباني في الصحيحة (265)"
      },
      {
            "sub": "life",
            "title": "ما يُقال عند سماع صياح الديك أو نهيق الحمار",
            "text": "عند صياح الديك: «اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ» • وعند نهيق الحمار ونباح الكلب ليلاً: «أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ».",
            "count": 1,
            "note": "الدليل والفضل: فإن الديك يرى مَلَكاً، والحمار يرى شيطاناً.",
            "source": "متفق عليه: البخاري (3303) ومسلم (2729) وأبو داود (5103)"
      },
      {
            "sub": "life",
            "title": "الدعاء عند الخوف من الشرك (الخفي والظاهر)",
            "text": "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ أَنْ أُشْرِكَ بِكَ وَأَنَا أَعْلَمُ، وَأَسْتَغْفِرُكَ لِمَا لَا أَعْلَمُ.",
            "count": 3,
            "note": "الدليل والفضل: علّمه النبي ﷺ لأبي بكر الصديق رضي الله عنه للنجاة من الشرك والرياء الخفيّ الأخفى من دبيب النمل.",
            "source": "رواه البخاري في الأدب المفرد (716) وأحمد (19606) وصححه الألباني"
      },
      {
            "sub": "life",
            "title": "دعاء التوفيق لحسن العبادة والشكر",
            "text": "اللَّهُمَّ أَعِنِّي عَلَىٰ ذِكْرِكَ، وَشُكْرِكَ، وَحُسْنِ عِبَادَتِكَ.",
            "count": 1,
            "note": "الدليل والفضل: أوصى به النبي ﷺ معاذ بن جبل رضي الله عنه وقال: «يا معاذ والله إني لأحبك، فلا تدعنّ في دبر كل صلاة أن تقولها».",
            "source": "رواه أبو داود (1522) والنسائي (1303) وصححه الألباني"
      },
      {
            "sub": "life",
            "title": "دعاء جامع لكل خير في الدنيا والآخرة",
            "text": "اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنَ الْخَيْرِ كُلِّهِ عَاجِلِهِ وَآجِلِهِ مَا عَلِمْتُ مِنْهُ وَمَا لَمْ أَعْلَمْ، وَأَعُوذُ بِكَ مِنَ الشَّرِّ كُلِّهِ عَاجِلِهِ وَآجِلِهِ مَا عَلِمْتُ مِنْهُ وَمَا لَمْ أَعْلَمْ، اللَّهُمَّ إِنِّي أَسْأَلُكَ الْجَنَّةَ وَمَا قَرَّبَ إِلَيْهَا مِنْ قَوْلٍ أَوْ عَمَلٍ، وَأَعُوذُ بِكَ مِنَ النَّارِ وَمَا قَرَّبَ إِلَيْهَا مِنْ قَوْلٍ أَوْ عَمَلٍ.",
            "count": 1,
            "note": "الدليل والفضل: علّمه النبي ﷺ لأم المؤمنين عائشة رضي الله عنها وسمّاه «جوامع الدعاء وكوامله».",
            "source": "رواه ابن ماجه (3846) وأحمد (25019) وصححه الألباني"
      },
      {
            "sub": "life",
            "title": "دعاء العجب بالشيء ودفع العين",
            "text": "مَا شَاءَ اللَّهُ لَا قُوَّةَ إِلَّا بِاللَّهِ، اللَّهُمَّ بَارِكْ عَلَيْهِ.",
            "count": 1,
            "note": "الدليل والفضل: قال ﷺ: «إذا رأى أحدكم من أخيه أو من نفسه أو من ماله ما يعجبه فليدعُ له بالبركة، فإن العين حق».",
            "source": "سورة الكهف (39) ورواه أحمد وابن ماجه (3509) وصححه الألباني"
      }
]
  }
};
let activeAdhkarCat = "morning";
let adhkarProgress = JSON.parse(localStorage.getItem("adhkar_progress_v1") || "{}");

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

if (adhkarProgress._date !== getTodayKey()) {
  adhkarProgress = { _date: getTodayKey() };
  localStorage.setItem("adhkar_progress_v1", JSON.stringify(adhkarProgress));
}
let adhkarFontSize = Number(localStorage.getItem("adhkar_font_size") || 1.38);
let adhkarLog = JSON.parse(localStorage.getItem("adhkar_log_v1") || "[]");

function applyAdhkarFont() {
  document.documentElement.style.setProperty("--adhkar-font", `${adhkarFontSize}rem`);
  localStorage.setItem("adhkar_font_size", String(adhkarFontSize));
}
applyAdhkarFont();

async function recordAdhkarCompletion(catKey, catTitle, totalItems) {
  const entry = {
    id: Date.now().toString(),
    catKey,
    title: catTitle,
    totalItems,
    at: Date.now()
  };
  adhkarLog = [entry, ...adhkarLog].slice(0, 80);
  localStorage.setItem("adhkar_log_v1", JSON.stringify(adhkarLog));
  if (currentUser) {
    saveUserProfileData(currentUser.uid, { adhkarLog }).catch(() => {});
  }
  playSoftTick(true);
  document.getElementById("adhkarDoneTitle").textContent = `تقبّل الله طاعتك`;
  document.getElementById("adhkarDoneMsg").textContent = `أتممت «${catTitle}» بالكامل (${totalItems} ذكراً) وتم حفظ الإتمام في سجلك.`;
  document.getElementById("adhkarCompleteModal")?.classList.remove("hidden");
}

function renderAdhkarLogModal() {
  const statsEl = document.getElementById("adhkarLogStats");
  const listEl = document.getElementById("adhkarLogList");
  if (!listEl) return;

  const todayPrefix = getTodayKey();
  const todayCount = adhkarLog.filter((x) => new Date(x.at).toISOString().slice(0, 10) === todayPrefix).length;

  if (statsEl) {
    statsEl.innerHTML = `
      <div class="kpi-card"><span class="kpi-label">أذكار اليوم</span><span class="kpi-value">${todayCount}</span></div>
      <div class="kpi-card"><span class="kpi-label">إجمالي الإتمامات</span><span class="kpi-value">${adhkarLog.length}</span></div>`;
  }

  listEl.innerHTML = adhkarLog.length
    ? adhkarLog
        .map((item) => {
          const dt = new Date(item.at).toLocaleString("ar-EG", {
            weekday: "short", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit"
          });
          return `
          <div class="admin-row">
            <div>
              <strong>${escapeSafe(item.title)}</strong>
              <div class="surah-meta">${dt} • ${item.totalItems} ذكراً</div>
            </div>
            <span class="badge-soft">مكتمل ✓</span>
          </div>`;
        })
        .join("")
    : `<p class="empty-state">لم تُكمل أي قسم من الأذكار بعد — أتمّ أذكارك لتُحفظ هنا تلقائياً.</p>`;
}

let adhkarAudioEl = null;
let adhkarAudioPlayingCat = "";

function stopAdhkarVoiceBar() {
  if (adhkarAudioEl) {
    try { adhkarAudioEl.pause(); } catch {}
  }
  adhkarAudioPlayingCat = "";
  const btn = document.getElementById("adhkarAudioPlayBtn");
  const st = document.getElementById("adhkarAudioStatus");
  if (btn) btn.textContent = "▶";
  if (st) st.textContent = "اضغط للاستماع بصوت الشيخ مشاري العفاسي";
}

let activeMiscSubCat = "all";
let miscAdhkarSearch = "";
const MISC_SUB_CATS = [
  { key: "all", label: "✨ الكل" },
  { key: "home", label: "🏠 البيت والطعام واللباس" },
  { key: "mosque", label: "🕌 المسجد والوضوء والأذان" },
  { key: "travel", label: "✈️ السفر والمطر والرياح" },
  { key: "distress", label: "🤲 الكرب والهمّ والدين" },
  { key: "sick", label: "🩺 المرض والعيادة والجنائز" },
  { key: "family", label: "💍 الأسرة والزواج والتهنئة" },
  { key: "life", label: "🌿 المجالس والسوق والجوامع" }
];
const MISC_SUB_LABELS = Object.fromEntries(MISC_SUB_CATS.map((x) => [x.key, x.label]));

function ensureMiscFilterToolbar() {
  const listEl = document.getElementById("adhkarCardsList");
  if (!listEl) return;
  let bar = document.getElementById("adhkarMiscFilterBar");
  if (activeAdhkarCat !== "misc") {
    if (bar) bar.classList.add("hidden");
    return;
  }
  const items = (ADHKAR_DATA.misc && ADHKAR_DATA.misc.items) || [];
  if (!bar) {
    bar = document.createElement("div");
    bar.id = "adhkarMiscFilterBar";
    bar.className = "card";
    bar.style.cssText = "margin-bottom:12px;padding:12px;display:flex;flex-direction:column;gap:9px;";
    listEl.parentElement.insertBefore(bar, listEl);
  }
  bar.classList.remove("hidden");

  const counts = { all: items.length };
  items.forEach((it) => { const k = it.sub || "life"; counts[k] = (counts[k] || 0) + 1; });

  bar.innerHTML =
    '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
      '<input type="search" id="adhkarMiscSearchInp" class="input-search" value="' + escapeSafe(miscAdhkarSearch) + '" placeholder="🔎 ابحث في ' + items.length + ' ذكراً موثّقاً بالدليل (سفر، مطر، كرب، بيت، طعام، مرض، زواج)..." autocomplete="off" style="flex:1;min-width:210px;margin:0;" />' +
      (miscAdhkarSearch ? '<button type="button" class="chip-btn" id="adhkarMiscSearchClear">مسح ✕</button>' : '') +
    '</div>' +
    '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
      MISC_SUB_CATS.map((c) =>
        '<button type="button" class="pill ' + (activeMiscSubCat === c.key ? "active" : "") + '" data-misc-sub="' + c.key + '" style="font-size:0.78rem;padding:6px 11px;">' +
          c.label + ' (' + (counts[c.key] || 0) + ')' +
        '</button>'
      ).join("") +
    '</div>';

  const sInp = document.getElementById("adhkarMiscSearchInp");
  if (sInp) {
    sInp.addEventListener("input", (e) => {
      miscAdhkarSearch = e.target.value || "";
      renderAdhkarCardsOnly();
      const clr = document.getElementById("adhkarMiscSearchClear");
      if (!clr && miscAdhkarSearch) ensureMiscFilterToolbar();
    });
  }
  document.getElementById("adhkarMiscSearchClear")?.addEventListener("click", () => {
    miscAdhkarSearch = "";
    ensureMiscFilterToolbar();
    renderAdhkarCardsOnly();
  });
  bar.querySelectorAll("[data-misc-sub]").forEach((b) => {
    b.addEventListener("click", () => {
      activeMiscSubCat = b.dataset.miscSub || "all";
      ensureMiscFilterToolbar();
      renderAdhkarCardsOnly();
    });
  });
}

function normAdhkarSearchStr(s) {
  return String(s || "")
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .toLowerCase()
    .trim();
}

function renderAdhkarCardsOnly() {
  const listEl = document.getElementById("adhkarCardsList");
  if (!listEl) return;
  const cat = ADHKAR_DATA[activeAdhkarCat] || ADHKAR_DATA.morning;
  const catState = adhkarProgress[activeAdhkarCat] || {};

  let doneCount = 0;
  cat.items.forEach((item, idx) => {
    if ((catState[idx] || 0) >= item.count) doneCount++;
  });

  const qNorm = activeAdhkarCat === "misc" ? normAdhkarSearchStr(miscAdhkarSearch) : "";
  const visibleEntries = [];
  cat.items.forEach((item, idx) => {
    if (activeAdhkarCat === "misc") {
      if (activeMiscSubCat !== "all" && (item.sub || "life") !== activeMiscSubCat) return;
      if (qNorm) {
        const hay = normAdhkarSearchStr((item.title || "") + " " + (item.text || "") + " " + (item.note || "") + " " + (item.source || ""));
        if (!hay.includes(qNorm)) return;
      }
    }
    visibleEntries.push({ item, idx });
  });

  if (!visibleEntries.length) {
    listEl.innerHTML = '<div class="card" style="grid-column:1/-1;text-align:center;padding:24px;color:var(--muted);">لم يتم العثور على ذكر مطابق للبحث — جرّب كلمة أخرى أو اختر «الكل».</div>';
  } else {
    listEl.innerHTML = visibleEntries
      .map(({ item, idx }, visPos) => {
        const current = catState[idx] || 0;
        const remaining = Math.max(0, item.count - current);
        const isDone = remaining === 0;
        const itemPct = Math.round((current / item.count) * 100);
        const textCls = item.isQuran ? "dhikr-text is-quran" : "dhikr-text";
        const subBadge = (activeAdhkarCat === "misc" && item.sub && MISC_SUB_LABELS[item.sub])
          ? '<span style="font-size:0.68rem;font-weight:700;padding:2px 8px;border-radius:999px;background:rgba(16,185,129,0.12);color:#047857;border:1px solid rgba(16,185,129,0.28);">' + escapeSafe(MISC_SUB_LABELS[item.sub]) + '</span>'
          : '';

        return (
          '<article class="dhikr-card ' + (isDone ? "completed" : "") + '" data-dhikr-tap="' + idx + '">' +
            '<div class="dhikr-card-bar" style="width:' + itemPct + '%"></div>' +
            '<div class="dhikr-body-wrap">' +
              '<div class="dhikr-top-meta">' +
                '<div class="dhikr-title-group" style="flex-wrap:wrap;gap:5px;">' +
                  '<span class="dhikr-index-badge">ذكر ' + (visPos + 1) + '</span>' +
                  (item.title ? '<strong class="dhikr-card-title">' + escapeSafe(item.title) + '</strong>' : '') +
                  subBadge +
                '</div>' +
                (isDone
                  ? '<span class="dhikr-done-badge">تم بحمد الله ✓</span>'
                  : '<span class="dhikr-rem-tag">المتبقي: ' + remaining + '</span>') +
              '</div>' +
              '<p class="' + textCls + '">' + (item.isQuran && String(item.text || "").startsWith("بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\n") ? '<span class="dhikr-basmalah" style="display:block;text-align:center;color:var(--gold,#d4af64);font-size:0.92em;margin-bottom:8px;padding-bottom:6px;border-bottom:1px dashed color-mix(in srgb,var(--gold,#d4af64) 32%,transparent);">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</span>' + escapeSafe(item.text.slice("بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\n".length)) : escapeSafe(item.text)) + '</p>' +
              (item.note || item.source
                ? '<div class="dhikr-hadith-box">' +
                    (item.note ? '<div class="dhikr-hadith-txt">' + escapeSafe(item.note) + '</div>' : '') +
                    (item.source ? '<div class="dhikr-hadith-src">📚 الدليل والتخريج: ' + escapeSafe(item.source) + '</div>' : '') +
                  '</div>'
                : '') +
            '</div>' +
            '<div class="dhikr-footer">' +
              '<span class="dhikr-counter-pill">' + (isDone ? "مكتمل ✓" : (remaining + " / " + item.count)) + '</span>' +
              '<div class="dhikr-footer-btns">' +
                '<button type="button" class="chip-btn" data-dhikr-share="' + idx + '" title="مشاركة الذكر">مشاركة</button>' +
                '<button type="button" class="chip-btn" data-dhikr-copy="' + idx + '" title="نسخ الذكر">نسخ</button>' +
              '</div>' +
            '</div>' +
          '</article>'
        );
      })
      .join("");
  }

  const total = cat.items.length;
  const pct = total ? Math.round((doneCount / total) * 100) : 0;
  document.getElementById("adhkarProgressText").textContent = doneCount + " / " + total;
  document.getElementById("adhkarProgressFill").style.width = pct + "%";

  listEl.querySelectorAll("[data-dhikr-tap]").forEach((card) => {
    card.addEventListener("click", (e) => {
      if (e.target.closest("[data-dhikr-copy]") || e.target.closest("[data-dhikr-share]")) return;
      const idx = Number(card.dataset.dhikrTap);
      const item = cat.items[idx];
      adhkarProgress[activeAdhkarCat] ||= {};
      const cur = adhkarProgress[activeAdhkarCat][idx] || 0;
      if (cur < item.count) {
        const nextVal = cur + 1;
        adhkarProgress[activeAdhkarCat][idx] = nextVal;
        localStorage.setItem("adhkar_progress_v1", JSON.stringify(adhkarProgress));
        playSoftTick(nextVal === item.count);
        if (typeof triggerHaptic === "function") triggerHaptic(nextVal === item.count ? 28 : 10);

        const allDoneNow = cat.items.every((it, i) => (adhkarProgress[activeAdhkarCat][i] || 0) >= it.count);
        renderAdhkarCardsOnly();
        if (allDoneNow) {
          recordAdhkarCompletion(activeAdhkarCat, cat.title, cat.items.length);
        }
      }
    });
  });

  listEl.querySelectorAll("[data-dhikr-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const item = cat.items[Number(btn.dataset.dhikrCopy)];
      if (!item) return;
      const full = (item.title ? item.title + "\n" : "") + item.text + (item.note ? "\n• " + item.note : "") + (item.source ? "\n[" + item.source + "]" : "");
      try {
        await navigator.clipboard.writeText(full);
        showToast("تم نسخ الذكر بالدليل ✓");
      } catch {
        showToast("تعذر النسخ.");
      }
    });
  });

  listEl.querySelectorAll("[data-dhikr-share]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const item = cat.items[Number(btn.dataset.dhikrShare)];
      if (!item) return;
      const full = (item.title ? "📿 " + item.title + "\n\n" : "") + item.text + (item.note ? "\n\n• " + item.note : "") + (item.source ? "\n📚 (" + item.source + ")" : "") + "\n— منصة تلاوات";
      if (navigator.share) {
        try { await navigator.share({ title: item.title || "ذكر من منصة تلاوات", text: full }); return; } catch {}
      }
      try {
        await navigator.clipboard.writeText(full);
        showToast("تم نسخ الذكر للمشاركة ✓");
      } catch {}
    });
  });
}

function renderAdhkar() {
  const listEl = document.getElementById("adhkarCardsList");
  if (!listEl) return;

  const cat = ADHKAR_DATA[activeAdhkarCat] || ADHKAR_DATA.morning;
  document.getElementById("adhkarCatTitle").textContent = cat.title;

  const audioWrap = document.getElementById("adhkarVoiceAudioWrap");
  if (audioWrap) {
    if (cat.audioUrl) {
      audioWrap.classList.remove("hidden");
      const titleEl = document.getElementById("adhkarAudioTitle");
      if (titleEl) titleEl.textContent = "🎧 " + cat.title + " صوتياً (الشيخ مشاري العفاسي)";
      if (adhkarAudioPlayingCat && adhkarAudioPlayingCat !== activeAdhkarCat) {
        stopAdhkarVoiceBar();
      }
    } else {
      audioWrap.classList.add("hidden");
      stopAdhkarVoiceBar();
    }
  }

  ensureMiscFilterToolbar();
  renderAdhkarCardsOnly();
}
document.getElementById("adhkarAudioPlayBtn")?.addEventListener("click", () => {
  const cat = ADHKAR_DATA[activeAdhkarCat];
  if (!cat?.audioUrl) return;
  if (!adhkarAudioEl) {
    adhkarAudioEl = new Audio();
    adhkarAudioEl.addEventListener("ended", stopAdhkarVoiceBar);
  }
  const btn = document.getElementById("adhkarAudioPlayBtn");
  const st = document.getElementById("adhkarAudioStatus");
  if (!adhkarAudioEl.paused && adhkarAudioPlayingCat === activeAdhkarCat) {
    adhkarAudioEl.pause();
    if (btn) btn.textContent = "▶";
    if (st) st.textContent = "متوقف مؤقتاً";
    return;
  }
  try { audioEl.pause(); } catch {}
  if (adhkarAudioEl.src !== cat.audioUrl) adhkarAudioEl.src = cat.audioUrl;
  adhkarAudioPlayingCat = activeAdhkarCat;
  if (st) st.textContent = "جاري تشغيل الأذكار...";
  adhkarAudioEl.play().then(() => {
    if (btn) btn.textContent = "⏸";
    if (st) st.textContent = "يُشغّل الآن — كرّر مع الشيخ ✨";
  }).catch(() => {
    if (st) st.textContent = "تعذر التشغيل — تأكد من الإنترنت";
  });
});

// إغلاق وإخفاء المشغّل الصوتي العائم بالكامل (حتى لا يظل ثابتاً على الشاشة)
function dismissFloatingPlayerCompletely() {
  try { audioEl.pause(); audioEl.currentTime = 0; } catch {}
  try { window.Capacitor?.Plugins?.TilawatMedia?.stop?.().catch?.(() => {}); } catch {}
  localStorage.removeItem("last_played_track");
  localStorage.removeItem("tilawat_global_audio_state_v1");
  currentPlaylist = [];
  currentTrackIndex = 0;
  playerBar?.classList.add("hidden");
  playerBar?.classList.remove("collapsed", "is-playing");
  ambientWidget?.classList.add("hidden");
  if (typeof syncPlayingStateUI === "function") syncPlayingStateUI(false);
}
document.getElementById("closePlayerBarBtn")?.addEventListener("click", dismissFloatingPlayerCompletely);
document.getElementById("amwCloseBtn")?.addEventListener("click", dismissFloatingPlayerCompletely);

// أزرار خط الأذكار + السجل + نافذة التهنئة
document.getElementById("adhkarFontInc")?.addEventListener("click", () => {
  adhkarFontSize = Math.min(2.1, +(adhkarFontSize + 0.12).toFixed(2));
  applyAdhkarFont();
});
document.getElementById("adhkarFontDec")?.addEventListener("click", () => {
  adhkarFontSize = Math.max(1.05, +(adhkarFontSize - 0.12).toFixed(2));
  applyAdhkarFont();
});
document.getElementById("openAdhkarLogBtn")?.addEventListener("click", () => {
  renderAdhkarLogModal();
  document.getElementById("adhkarLogModal")?.classList.remove("hidden");
});
document.getElementById("closeAdhkarLogModal")?.addEventListener("click", () => {
  document.getElementById("adhkarLogModal")?.classList.add("hidden");
});
document.getElementById("adhkarLogModal")?.addEventListener("click", (e) => {
  if (e.target.id === "adhkarLogModal") e.target.classList.add("hidden");
});
document.getElementById("clearAdhkarLogBtn")?.addEventListener("click", async () => {
  if (!(await appConfirm("هل تريد مسح سجل الأذكار المكتملة؟", "مسح السجل", "مسح"))) return;
  adhkarLog = [];
  localStorage.setItem("adhkar_log_v1", "[]");
  if (currentUser) saveUserProfileData(currentUser.uid, { adhkarLog: [] }).catch(() => {});
  renderAdhkarLogModal();
  showToast("تم مسح السجل.");
});
document.getElementById("adhkarDoneCloseBtn")?.addEventListener("click", () => {
  document.getElementById("adhkarCompleteModal")?.classList.add("hidden");
});
document.getElementById("adhkarDoneOpenLogBtn")?.addEventListener("click", () => {
  document.getElementById("adhkarCompleteModal")?.classList.add("hidden");
  renderAdhkarLogModal();
  document.getElementById("adhkarLogModal")?.classList.remove("hidden");
});

// التبديل بين الأذكار والمسبحة
document.querySelectorAll(".adhkar-mode-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const mode = btn.dataset.amode;
    document.querySelectorAll(".adhkar-mode-btn").forEach((b) => b.classList.toggle("active", b === btn));
    document.getElementById("adhkarPane")?.classList.toggle("hidden", mode !== "adhkar");
    document.getElementById("tasbihPane")?.classList.toggle("hidden", mode !== "tasbih");
    if (mode === "tasbih") renderTasbih();
  });
});

// فئات الأذكار
document.querySelectorAll("#adhkarCatBar .pill").forEach((pill) => {
  pill.addEventListener("click", () => {
    document.querySelectorAll("#adhkarCatBar .pill").forEach((p) => p.classList.remove("active"));
    pill.classList.add("active");
    activeAdhkarCat = pill.dataset.acat;
    renderAdhkar();
  });
});

document.getElementById("resetAdhkarCatBtn")?.addEventListener("click", () => {
  adhkarProgress[activeAdhkarCat] = {};
  localStorage.setItem("adhkar_progress_v1", JSON.stringify(adhkarProgress));
  renderAdhkar();
  showToast("تمت إعادة عدادات هذا القسم.");
});

// ================= المسبحة الإلكترونية المتعددة الأشكال والألوان =================
let tasbihState = JSON.parse(
  localStorage.getItem("tasbih_state_v1") ||
    JSON.stringify({
      count: 0,
      target: 33,
      todayDate: getTodayKey(),
      todayTotal: 0,
      allTotal: 0,
      shape: "ring",
      color: "gold",
      phrase: "سبحان الله"
    })
);

if (tasbihState.todayDate !== getTodayKey()) {
  tasbihState.todayDate = getTodayKey();
  tasbihState.todayTotal = 0;
}

function saveTasbihState() {
  localStorage.setItem("tasbih_state_v1", JSON.stringify(tasbihState));
}

function incrementTasbih() {
  tasbihState.count += 1;
  tasbihState.todayTotal += 1;
  tasbihState.allTotal += 1;

  const hitTarget = tasbihState.target > 0 && tasbihState.count === tasbihState.target;
  playSoftTick(hitTarget);
  if (typeof triggerHaptic === "function") triggerHaptic(hitTarget ? 45 : 12);

  if (tasbihState.target > 0 && tasbihState.count > tasbihState.target) {
    tasbihState.count = 1;
  }

  saveTasbihState();
  renderTasbih(true);
  if (hitTarget) showToast(`أتممت ${tasbihState.target} تسبيحة، تقبّل الله منك.`);
}

function renderTasbih(justTapped = false) {
  const stage = document.getElementById("tasbihStage");
  if (!stage) return;

  stage.setAttribute("data-shape", tasbihState.shape);
  stage.setAttribute("data-color", tasbihState.color);
  document.getElementById("tasbihActivePhrase").textContent = tasbihState.phrase;
  document.getElementById("tasbihTodayTotal").textContent = tasbihState.todayTotal;
  document.getElementById("tasbihAllTotal").textContent = tasbihState.allTotal;

  const targetText = tasbihState.target > 0 ? `من ${tasbihState.target}` : "عد مفتوح";
  const pct = tasbihState.target > 0 ? Math.min(1, tasbihState.count / tasbihState.target) : 0;

  if (tasbihState.shape === "ring") {
    const circumference = 2 * Math.PI * 106;
    const offset = circumference * (1 - pct);
    stage.innerHTML = `
      <button class="tasbih-ring-btn" id="tasbihTapArea" aria-label="تسبيح">
        <svg class="tasbih-ring-svg" viewBox="0 0 228 228">
          <circle class="tasbih-ring-bg" cx="114" cy="114" r="106"></circle>
          <circle class="tasbih-ring-fg" cx="114" cy="114" r="106"
            stroke-dasharray="${circumference.toFixed(1)}"
            stroke-dashoffset="${offset.toFixed(1)}"></circle>
        </svg>
        <div style="text-align:center;">
          <div class="tasbih-count-big">${tasbihState.count}</div>
          <div class="tasbih-count-sub">${targetText}</div>
        </div>
      </button>`;
  } else if (tasbihState.shape === "beads") {
    stage.innerHTML = `
      <div class="tasbih-beads-wrap ${justTapped ? "pulse" : ""}" id="tasbihTapArea">
        <div class="beads-track">
          <span class="bead-item"></span>
          <span class="bead-item"></span>
          <span class="bead-item bead-center"></span>
          <span class="bead-item"></span>
          <span class="bead-item"></span>
        </div>
        <div style="text-align:center;">
          <div class="tasbih-count-big">${tasbihState.count}</div>
          <div class="surah-meta">${targetText}</div>
        </div>
        <button class="beads-tap-pill" type="button">اضغط للتسبيح</button>
      </div>`;
  } else if (tasbihState.shape === "digital") {
    const padded = String(tasbihState.count).padStart(4, "0");
    stage.innerHTML = `
      <div class="tasbih-digital-shell">
        <div class="digital-lcd">${padded}</div>
        <button class="digital-push-btn" id="tasbihTapArea" type="button">تسبيح</button>
        <span style="font-size:0.76rem; color:rgba(255,255,255,0.8);">${targetText}</span>
      </div>`;
  } else {
    stage.innerHTML = `
      <div class="tasbih-minimal-box" id="tasbihTapArea">
        <div class="tasbih-count-big">${tasbihState.count}</div>
        <div class="muted">${targetText} • اضغط في أي مكان داخل الإطار</div>
      </div>`;
  }

  document.getElementById("tasbihTapArea")?.addEventListener("click", incrementTasbih);

  // تحديث أزرار التخصيص النشطة
  document.querySelectorAll("[data-tshape]").forEach((b) =>
    b.classList.toggle("active", b.dataset.tshape === tasbihState.shape)
  );
  document.querySelectorAll("[data-tcolor]").forEach((b) =>
    b.classList.toggle("active", b.dataset.tcolor === tasbihState.color)
  );
  document.querySelectorAll("[data-ttarget]").forEach((b) =>
    b.classList.toggle("active", Number(b.dataset.ttarget) === tasbihState.target)
  );
}

document.getElementById("tasbihPhraseSelect")?.addEventListener("change", (e) => {
  const customInput = document.getElementById("tasbihCustomPhrase");
  if (e.target.value === "custom") {
    customInput?.classList.remove("hidden");
    customInput?.focus();
  } else {
    customInput?.classList.add("hidden");
    tasbihState.phrase = e.target.value;
    tasbihState.count = 0;
    saveTasbihState();
    renderTasbih();
  }
});

document.getElementById("tasbihCustomPhrase")?.addEventListener("input", (e) => {
  const val = e.target.value.trim();
  if (val) {
    tasbihState.phrase = val;
    saveTasbihState();
    document.getElementById("tasbihActivePhrase").textContent = val;
  }
});

document.querySelectorAll("[data-tshape]").forEach((btn) => {
  btn.addEventListener("click", () => {
    tasbihState.shape = btn.dataset.tshape;
    saveTasbihState();
    renderTasbih();
  });
});

document.querySelectorAll("[data-tcolor]").forEach((btn) => {
  btn.addEventListener("click", () => {
    tasbihState.color = btn.dataset.tcolor;
    saveTasbihState();
    renderTasbih();
  });
});

document.querySelectorAll("[data-ttarget]").forEach((btn) => {
  btn.addEventListener("click", () => {
    tasbihState.target = Number(btn.dataset.ttarget);
    tasbihState.count = 0;
    saveTasbihState();
    renderTasbih();
  });
});

document.getElementById("tasbihResetBtn")?.addEventListener("click", () => {
  tasbihState.count = 0;
  saveTasbihState();
  renderTasbih();
});
// ================= 22. INDEXEDDB OFFLINE ENGINE & PRO TAFSIR SHEET =================
const OFFLINE_AUDIO_CACHE = "tilawat-offline-audio-v1";
const IDB_NAME = "TilawatOfflineDB";
const IDB_STORE = "audioTracks";
let offlineTracksMap = {};
let idbPromise = null;

function openOfflineDB() {
  if (idbPromise) return idbPromise;
  idbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE, { keyPath: "trackKey" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return idbPromise;
}

async function idbPutTrack(record) {
  const db = await openOfflineDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, "readwrite");
    tx.objectStore(IDB_STORE).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function idbGetTrack(trackKey) {
  const db = await openOfflineDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, "readonly");
    const req = tx.objectStore(IDB_STORE).get(trackKey);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}

async function idbDeleteTrack(trackKey) {
  const db = await openOfflineDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, "readwrite");
    tx.objectStore(IDB_STORE).delete(trackKey);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function idbClearAll() {
  const db = await openOfflineDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, "readwrite");
    tx.objectStore(IDB_STORE).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function loadOfflineIndexFromIDB() {
  try {
    const db = await openOfflineDB();
    const all = await new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, "readonly");
      const req = tx.objectStore(IDB_STORE).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
    const map = {};
    all.forEach((item) => {
      const { blob, ...meta } = item;
      map[item.trackKey] = meta;
    });
    offlineTracksMap = map;
    renderSurahs();
    renderOfflineLibrary();
    if (typeof activeProfileReciterId !== "undefined" && activeProfileReciterId) { const _pr = RECITERS.find((x) => x && x.id === activeProfileReciterId); if (_pr) renderProfileSurahs(_pr); }
  } catch (err) {
    console.warn("IndexedDB load warning:", err);
  }
}

function formatBytesMB(bytes = 0) {
  if (!bytes) return "محفوظ أوفلاين";
  const mb = bytes / (1024 * 1024);
  return mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

async function fetchBlobWithProgress(url, onPct) {
  const res = await fetch(url, { mode: "cors" });
  if (!res.ok) throw new Error("CORS or HTTP error");
  const total = Number(res.headers.get("content-length") || 0);
  if (!res.body || !total) {
    return await res.blob();
  }
  const reader = res.body.getReader();
  const chunks = [];
  let loaded = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loaded += value.byteLength;
    if (onPct) onPct(Math.min(99, Math.round((loaded / total) * 100)));
  }
  return new Blob(chunks, { type: res.headers.get("content-type") || "audio/mpeg" });
}

async function saveTrackOffline(track, btnEl = null) {
  if (!track || !track.trackKey) return;
  if (offlineTracksMap[track.trackKey]) {
    showToast("هذه التلاوة محفوظة بالفعل وتعمل بدون إنترنت ✓");
    return;
  }

  let audioUrl = track.audioUrl;
  const recObj = RECITERS.find((r) => r.id === track.reciterId);
  if (recObj?.qdcId && track.surahId) {
    try {
      const qdcUrl = await getQdcSurahUrl(recObj.qdcId, track.surahId);
      if (qdcUrl) audioUrl = qdcUrl;
    } catch {}
  }
  if (track.reciterId === "obada" && track.surahId) {
    if (!obadaSurahsMap[track.surahId]) await resolveObadaArchiveFiles();
    audioUrl = getObadaSurahUrlSync(track.surahId);
  }
  if (window.TilawatArchivePro?.isManagedArchiveReciter?.(track.reciterId) && track.surahId) {
    const proMap = await window.TilawatArchivePro.resolveVerifiedReciterArchive(track.reciterId);
    if (proMap[track.surahId]) audioUrl = proMap[track.surahId];
  } else if ((track.reciterId === "kaseb" || track.reciterId === "mandour") && track.surahId) {
    audioUrl = await resolveArchiveReciterSurah(track.reciterId, track.surahId);
  }

  const origText = btnEl?.textContent;
  if (btnEl) {
    btnEl.disabled = true;
    btnEl.classList.add("is-downloading");
    btnEl.textContent = "0%";
  }
  showToast(`جاري حفظ ${track.title} داخل التطبيق...`);

  try {
    // المسار الأول: الحفظ الحقيقي داخل IndexedDB كـ Blob مع نسبة التقدم
    const blob = await fetchBlobWithProgress(audioUrl, (pct) => {
      if (btnEl) btnEl.textContent = `${pct}%`;
    });

    const record = {
      ...track,
      audioUrl,
      blob,
      size: blob.size,
      storageMode: "idb",
      savedAt: Date.now()
    };
    await idbPutTrack(record);
    const { blob: _b, ...meta } = record;
    offlineTracksMap[track.trackKey] = meta;
    renderSurahs();
    renderOfflineLibrary();
    if (typeof activeProfileReciterId !== "undefined" && activeProfileReciterId) { const _pr = RECITERS.find((x) => x && x.id === activeProfileReciterId); if (_pr) renderProfileSurahs(_pr); }
    showToast(`تم حفظ ${track.title} (${formatBytesMB(blob.size)}) داخل التطبيق ✓`);
  } catch {
    // المسار البديل للسيرفرات التي تمنع CORS: حفظ داخلي في كاش الأوفلاين + IndexedDB للمعلومات (بدون تنزيل لملفات الجهاز)
    try {
      if (btnEl) btnEl.textContent = "…";
      const opaqueRes = await fetch(audioUrl, { mode: "no-cors" });
      const cache = await caches.open(OFFLINE_AUDIO_CACHE);
      await cache.put(audioUrl, opaqueRes);

      const record = {
        ...track,
        audioUrl,
        blob: null,
        size: 0,
        storageMode: "sw-cache",
        savedAt: Date.now()
      };
      await idbPutTrack(record);
      offlineTracksMap[track.trackKey] = record;
      renderSurahs();
      renderOfflineLibrary();
      if (typeof activeProfileReciterId !== "undefined" && activeProfileReciterId) { const _pr = RECITERS.find((x) => x && x.id === activeProfileReciterId); if (_pr) renderProfileSurahs(_pr); }
      showToast(`تم حفظ ${track.title} داخل التطبيق للتشغيل أوفلاين ✓`);
    } catch {
      if (btnEl) btnEl.textContent = origText || "↓";
      showToast("تعذر حفظ السورة حالياً، تأكد من الاتصال بالإنترنت وحاول مجدداً.");
    }
  } finally {
    if (btnEl) {
      btnEl.disabled = false;
      btnEl.classList.remove("is-downloading");
    }
  }
}

async function getOfflineTrackBlobUrl(trackKey) {
  if (!trackKey) return null;
  try {
    const rec = await idbGetTrack(trackKey);
    if (rec && rec.blob instanceof Blob) {
      return URL.createObjectURL(rec.blob);
    }
    return null;
  } catch {
    return null;
  }
}

async function deleteOfflineTrack(trackKey) {
  const meta = offlineTracksMap[trackKey];
  if (meta?.audioUrl && "caches" in window) {
    try {
      const cache = await caches.open(OFFLINE_AUDIO_CACHE);
      await cache.delete(meta.audioUrl);
    } catch {}
  }
  await idbDeleteTrack(trackKey).catch(() => {});
  delete offlineTracksMap[trackKey];
  renderSurahs();
  renderOfflineLibrary();
  if (typeof activeProfileReciterId !== "undefined" && activeProfileReciterId) { const _pr = RECITERS.find((x) => x && x.id === activeProfileReciterId); if (_pr) renderProfileSurahs(_pr); }
  showToast("تم حذف التلاوة من التخزين الداخلي.");
}

function renderOfflineLibrary() {
  const grid = document.getElementById("offlineSurahsGrid");
  const metaEl = document.getElementById("offlineStorageMeta");
  if (!grid) return;

  const list = Object.values(offlineTracksMap).sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
  const totalBytes = list.reduce((sum, x) => sum + (x.size || 0), 0);

  if (metaEl) {
    metaEl.textContent = list.length
      ? `${list.length} تلاوة محفوظة داخل التطبيق${totalBytes ? ` • الحجم المستخدم: ${formatBytesMB(totalBytes)}` : ""} (تعمل بدون إنترنت)`
      : "التلاوات التي تحفظها من المصحف تتخزن داخل التطبيق وتعمل هنا بدون إنترنت";
  }

  if (!list.length) {
    grid.innerHTML = `<p class="empty-state">لم تحفظ أي سورة للتشغيل أوفلاين بعد. اضغط زر (↓) بجانب أي سورة في المصحف لحفظها داخل التطبيق.</p>`;
    return;
  }

  grid.innerHTML = list
    .map(
      (t, idx) => `
      <div class="surah-card">
        <div class="surah-card-top">
          <div class="surah-main" data-play-offline="${idx}">
            <div class="surah-emblem"><span class="surah-emblem-num">✓</span><span class="surah-emblem-type">أوفلاين</span></div>
            <div>
              <div class="surah-name">${escapeSafe(t.title)}</div>
              <div class="surah-meta">${escapeSafe(t.reciterName || t.subtitle)} • ${formatBytesMB(t.size)}</div>
            </div>
          </div>
          <div class="card-actions">
            <button class="surah-action-play" data-play-offline="${idx}">▶ تشغيل</button>
            <button class="btn-danger" data-del-offline="${t.trackKey}">حذف</button>
          </div>
        </div>
      </div>`
    )
    .join("");

  grid.querySelectorAll("[data-play-offline]").forEach((el) => {
    el.addEventListener("click", () => playQueue(list, Number(el.dataset.playOffline)));
  });

  grid.querySelectorAll("[data-del-offline]").forEach((btn) => {
    btn.addEventListener("click", () => deleteOfflineTrack(btn.dataset.delOffline));
  });
}

document.getElementById("clearAllOfflineBtn")?.addEventListener("click", async () => {
  if (!Object.keys(offlineTracksMap).length) return;
  if (!(await appConfirm("هل تريد حذف جميع السور المحفوظة داخل التطبيق؟", "مسح التحميلات", "مسح"))) return;
  await idbClearAll().catch(() => {});
  if ("caches" in window) await caches.delete(OFFLINE_AUDIO_CACHE).catch(() => {});
  offlineTracksMap = {};
  renderSurahs();
  renderOfflineLibrary();
  showToast("تم مسح جميع التحميلات الأوفلاين.");
});

// تحميل فهرس الأوفلاين من IndexedDB فور تشغيل التطبيق
loadOfflineIndexFromIDB();

// --- نافذة التفسير السفلية الاحترافية (Pro Tafsir Sheet) ---
const tafsirCache = new Map();
const TAFSIR_LABELS = {
  "ar.muyassar": "التفسير الميسر",
  "ar.jalalayn": "تفسير الجلالين",
  "ar.waseet": "التفسير الوسيط",
  "ar.baghawi": "تفسير البغوي",
  "ar.qurtubi": "تفسير القرطبي"
};
let selectedTafsirEdition = localStorage.getItem("selected_tafsir") || "ar.muyassar";
let activeTafsirSurahId = null;
let activeTafsirAyahNum = null;
const tafsirSheetModal = document.getElementById("tafsirSheetModal");

async function openTafsirSheet(surahId, ayahNum) {
  const surah = SURAHS.find((s) => s.id === surahId);
  if (!surah || !tafsirSheetModal) return;

  activeTafsirSurahId = surahId;
  activeTafsirAyahNum = ayahNum;
  tafsirSheetModal.classList.remove("hidden");

  document.getElementById("tafsirSheetTitle").textContent = `سورة ${surah.name} • آية ${ayahNum}`;
  document.getElementById("tafsirSheetSub").textContent = TAFSIR_LABELS[selectedTafsirEdition] || "التفسير";

  const ayahObj = openReaderAyahs.find((a) => a.numberInSurah === ayahNum);
  document.getElementById("tafsirAyahPreview").textContent = ayahObj ? `﴿${ayahObj.text}﴾` : "";

  // تحديث أزرار التفاسير والأزرار السابقة/التالية
  document.querySelectorAll("[data-tedition]").forEach((b) =>
    b.classList.toggle("active", b.dataset.tedition === selectedTafsirEdition)
  );
  const prevBtn = document.getElementById("tafsirPrevAyahBtn");
  const nextBtn = document.getElementById("tafsirNextAyahBtn");
  if (prevBtn) prevBtn.disabled = ayahNum <= 1;
  if (nextBtn) nextBtn.disabled = ayahNum >= surah.ayahs;

  const contentEl = document.getElementById("tafsirContentText");
  contentEl.innerHTML = `<span class="muted">جاري تحميل ${TAFSIR_LABELS[selectedTafsirEdition]}...</span>`;

  try {
    const cacheKey = `${selectedTafsirEdition}-${surahId}`;
    let map = tafsirCache.get(cacheKey);
    if (!map) {
      const res = await fetch(`https://api.alquran.cloud/v1/surah/${surahId}/${selectedTafsirEdition}`);
      const json = await res.json();
      map = new Map(json.data.ayahs.map((a) => [a.numberInSurah, a.text]));
      tafsirCache.set(cacheKey, map);
    }
    contentEl.textContent = map.get(ayahNum) || "لا يتوفر تفسير لهذه الآية في هذا الإصدار.";
  } catch {
    contentEl.innerHTML = `<span class="muted">تعذر تحميل التفسير حالياً، تأكد من الاتصال بالإنترنت.</span>`;
  }
}

function closeTafsirSheet() {
  tafsirSheetModal?.classList.add("hidden");
}

document.getElementById("closeTafsirSheetBtn")?.addEventListener("click", closeTafsirSheet);
tafsirSheetModal?.addEventListener("click", (e) => { if (e.target === tafsirSheetModal) closeTafsirSheet(); });

document.querySelectorAll("[data-tedition]").forEach((btn) => {
  btn.addEventListener("click", () => {
    selectedTafsirEdition = btn.dataset.tedition;
    localStorage.setItem("selected_tafsir", selectedTafsirEdition);
    if (activeTafsirSurahId && activeTafsirAyahNum) {
      openTafsirSheet(activeTafsirSurahId, activeTafsirAyahNum);
    }
  });
});

document.getElementById("tafsirPrevAyahBtn")?.addEventListener("click", () => {
  if (activeTafsirSurahId && activeTafsirAyahNum > 1) {
    openTafsirSheet(activeTafsirSurahId, activeTafsirAyahNum - 1);
  }
});

document.getElementById("tafsirNextAyahBtn")?.addEventListener("click", () => {
  const s = SURAHS.find((x) => x.id === activeTafsirSurahId);
  if (s && activeTafsirAyahNum < s.ayahs) {
    openTafsirSheet(activeTafsirSurahId, activeTafsirAyahNum + 1);
  }
});

document.getElementById("tafsirCopyBtn")?.addEventListener("click", async () => {
  const ayahTxt = document.getElementById("tafsirAyahPreview")?.textContent || "";
  const tafsirTxt = document.getElementById("tafsirContentText")?.textContent || "";
  const title = document.getElementById("tafsirSheetTitle")?.textContent || "";
  await navigator.clipboard.writeText(`${ayahTxt}\n\n${TAFSIR_LABELS[selectedTafsirEdition]} (${title}):\n${tafsirTxt}`);
  showToast("تم نسخ الآية والتفسير.");
});

// --- تحديث واجهات القراء بعد دمج القراء المضافين من المشرف ---
function syncCustomRecitersUI() {
  renderReciters();
  renderRecitersDirectory();
  renderHomePage();
  const defSelect = document.getElementById("prefDefaultReciter");
  if (defSelect) {
    defSelect.innerHTML = RECITERS.map((r) => `<option value="${r.id}">${r.name}</option>`).join("");
    defSelect.value = selectedReciterId;
  }
  ["khashiaReciter", "reelReciter"].forEach((id) => {
    const sel = document.getElementById(id);
    if (!sel) return;
    RECITERS.forEach((r) => {
      if (!Array.from(sel.options).some((o) => o.value === r.name)) {
        const opt = document.createElement("option");
        opt.value = r.name;
        opt.textContent = r.name;
        sel.appendChild(opt);
      }
    });
  });
}

// --- التبديل الداخلي في تبويب الإذاعات والعبادات ---
function switchIslamicSubTab(subKey) {
  document.querySelectorAll("[data-isub]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.isub === subKey);
  });
  document.querySelectorAll(".islamic-pane").forEach((pane) => {
    pane.classList.toggle("active", pane.id === `ipane-${subKey}`);
    pane.classList.toggle("hidden", pane.id !== `ipane-${subKey}`);
  });
  if (subKey === "radio" && !radiosLoaded) loadQuranRadios();
  if (subKey === "prayer" && !prayerTimings) loadPrayerTimes();
  if (subKey === "qibla") initQiblaBearing();
}

document.querySelectorAll("[data-isub]").forEach((btn) => {
  btn.addEventListener("click", () => switchIslamicSubTab(btn.dataset.isub));
});

// ================= 23. QURAN RADIOS (إذاعات القرآن المباشرة) =================
const PINNED_RADIOS = [
  {
    id: "rad_cairo",
    name: "إذاعة القرآن الكريم من القاهرة",
    url: "https://stream.radiojar.com/8s5u5tpdtwzuv",
    fallbackUrls: [
      "https://stream.radiojar.com/8s5u5tpdtwzuv",
      "https://n0a.radiojar.com/8s5u5tpdtwzuv",
      "https://n02.radiojar.com/8s5u5tpdtwzuv",
      "https://backup.qurango.net/radio/tarateel"
    ],
    badge: "القاهرة • بث مباشر"
  },
  {
    id: "rad_saudi",
    name: "إذاعة القرآن الكريم من السعودية",
    url: "https://stream.radiojar.com/0tpy1h0kxtzuv",
    fallbackUrls: [
      "https://stream.radiojar.com/0tpy1h0kxtzuv",
      "https://n0a.radiojar.com/0tpy1h0kxtzuv",
      "https://stream.radiojar.com/4wqre23fytzuv",
      "https://backup.qurango.net/radio/mixed"
    ],
    badge: "الرياض • بث مباشر"
  }
];
let allRadiosList = [...PINNED_RADIOS];
let radiosLoaded = false;
let radioSearchQuery = "";

async function loadQuranRadios() {
  radiosLoaded = true;
  renderRadios();
  try {
    const res = await fetch("https://www.mp3quran.net/api/v3/radios?language=ar");
    const json = await res.json();
    const apiRadios = (json.radios || []).map((r) => ({
      id: `rad_api_${r.id}`,
      name: r.name,
      url: r.url,
      fallbackUrls: [r.url],
      badge: "بث مباشر 24 ساعة"
    }));
    const cairoApi = apiRadios.find((x) => x.name && (x.name.includes("القاهرة") || x.name.includes("مصر")));
    const saudiApi = apiRadios.find((x) => x.name && (x.name.includes("السعودية") || x.name.includes("المملكة") || x.name.includes("الرياض")));
    const mixedApi = apiRadios.find((x) => x.name && (x.name.includes("العامة") || x.name.includes("تلاوات مختارة")));
    if (cairoApi?.url) {
      PINNED_RADIOS[0].url = cairoApi.url;
      PINNED_RADIOS[0].fallbackUrls = Array.from(new Set([cairoApi.url, ...(PINNED_RADIOS[0].fallbackUrls || [])]));
    }
    if (saudiApi?.url) {
      PINNED_RADIOS[1].url = saudiApi.url;
      PINNED_RADIOS[1].fallbackUrls = Array.from(new Set([saudiApi.url, ...(PINNED_RADIOS[1].fallbackUrls || [])]));
    } else if (mixedApi?.url) {
      PINNED_RADIOS[1].fallbackUrls = Array.from(new Set([...(PINNED_RADIOS[1].fallbackUrls || []), mixedApi.url]));
    }
    const asfourRad = apiRadios.find((x) => x.name && x.name.includes("العصفور"));
    const skipIds = new Set([asfourRad?.id, cairoApi?.id, saudiApi?.id].filter(Boolean));
    const restRads = apiRadios.filter((x) => !skipIds.has(x.id));
    allRadiosList = [...PINNED_RADIOS, ...(asfourRad ? [{ ...asfourRad, badge: "ناصر العصفور • بث مباشر" }] : []), ...restRads];
    renderRadios();
  } catch {
    renderRadios();
  }
}

function renderRadios() {
  const grid = document.getElementById("radioGrid");
  if (!grid) return;

  const filtered = allRadiosList.filter(
    (r) => !radioSearchQuery || r.name.includes(radioSearchQuery)
  );
  const activeTrack = currentPlaylist[currentTrackIndex];

  if (!filtered.length) {
    grid.innerHTML = `<p class="empty-state">لا توجد إذاعة مطابقة لهذا البحث.</p>`;
    return;
  }

  grid.innerHTML = filtered
    .slice(0, 60)
    .map((r, idx) => {
      const isPlaying = activeTrack && activeTrack.trackKey === r.id;
      return `
      <div class="radio-card ${isPlaying ? "playing" : ""}" data-play-radio="${idx}">
        <div class="radio-card-main">
          <div class="radio-card-icon-svg" aria-hidden="true">${TILAWAT_SVG_RADIO_AVATAR}</div>
          <div style="min-width:0;">
            <div class="radio-badge-live">${escapeSafe(r.badge)}</div>
            <div class="surah-name" style="margin-top:4px;">${escapeSafe(r.name)}</div>
          </div>
        </div>
        <span class="mini-btn" aria-hidden="true">${isPlaying ? TILAWAT_SVG_PAUSE_MINI : TILAWAT_SVG_PLAY_MINI}</span>
      </div>`;
    })
    .join("");

  grid.querySelectorAll("[data-play-radio]").forEach((card) => {
    card.addEventListener("click", () => {
      const r = filtered[Number(card.dataset.playRadio)];
      if (!r) return;
      playQueue(
        [{
          trackKey: r.id,
          isRadio: true,
          reciterId: null,
          reciterName: "إذاعة مباشرة",
          title: r.name,
          subtitle: "بث إذاعي مباشر • منصة تلاوات",
          audioUrl: r.url,
          fallbackUrls: Array.isArray(r.fallbackUrls) && r.fallbackUrls.length ? [...r.fallbackUrls] : [r.url],
          _fbIdx: 0,
          filename: `${r.name}.mp3`
        }],
        0
      );
      renderRadios();
    });
  });
}

document.getElementById("radioSearchInput")?.addEventListener("input", (e) => {
  radioSearchQuery = e.target.value.trim();
  renderRadios();
});

// ================= 24. PRAYER TIMES & ADHAN =================
let userCoords = JSON.parse(localStorage.getItem("user_coords_v1") || JSON.stringify({ lat: 30.0444, lng: 31.2357, label: "القاهرة، مصر" }));
let prayerTimings = null;
let prayerCountdownTimer = null;
let lastAdhanTriggeredKey = "";
const adhanAudio = new Audio("https://www.islamcan.com/audio/adhan/azan1.mp3");

const PRAYER_NAMES_AR = [
  { key: "Fajr", label: "الفجر" },
  { key: "Sunrise", label: "الشروق" },
  { key: "Dhuhr", label: "الظهر" },
  { key: "Asr", label: "العصر" },
  { key: "Maghrib", label: "المغرب" },
  { key: "Isha", label: "العشاء" }
];

function requestUserLocation() {
  return new Promise((resolve) => {
    if (!navigator.geolocation) return resolve(userCoords);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        userCoords = { lat: pos.coords.latitude, lng: pos.coords.longitude, label: "موقعك الحالي (GPS)" };
        localStorage.setItem("user_coords_v1", JSON.stringify(userCoords));
        resolve(userCoords);
      },
      () => resolve(userCoords),
      { enableHighAccuracy: true, timeout: 8000 }
    );
  });
}

async function loadPrayerTimes(forceGeo = false) {
  if (forceGeo) {
    showToast("جاري تحديد موقعك...");
    await requestUserLocation();
  }
  const locEl = document.getElementById("prayerLocationName");
  if (locEl) locEl.textContent = userCoords.label;

  try {
    const res = await fetch(`https://api.aladhan.com/v1/timings?latitude=${userCoords.lat}&longitude=${userCoords.lng}&method=5`);
    const json = await res.json();
    prayerTimings = json.data.timings;
    const hijri = json.data.date?.hijri;
    if (hijri && document.getElementById("prayerHijriDate")) {
      document.getElementById("prayerHijriDate").textContent = `${hijri.weekday?.ar || ""} ${hijri.day} ${hijri.month?.ar || ""} ${hijri.year} هـ`;
    }
    renderPrayerTimesUI();
    clearInterval(prayerCountdownTimer);
    prayerCountdownTimer = setInterval(updateNextPrayerCountdown, 1000);
    updateNextPrayerCountdown();
  } catch {
    showToast("تعذر جلب مواقيت الصلاة حالياً.");
  }
}

function to12HourAr(hhmm) {
  const [hStr, mStr] = hhmm.split(":");
  let h = Number(hStr);
  const period = h >= 12 ? "م" : "ص";
  h = h % 12 || 12;
  return `${h}:${mStr} ${period}`;
}

function getNextPrayerInfo() {
  if (!prayerTimings) return null;
  const now = new Date();
  for (const p of PRAYER_NAMES_AR) {
    const [h, m] = prayerTimings[p.key].split(":").map(Number);
    const d = new Date(now);
    d.setHours(h, m, 0, 0);
    if (d > now) return { ...p, targetDate: d };
  }
  const [fh, fm] = prayerTimings.Fajr.split(":").map(Number);
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(fh, fm, 0, 0);
  return { key: "Fajr", label: "الفجر", targetDate: tomorrow };
}

function renderPrayerTimesUI() {
  const grid = document.getElementById("prayerTimesGrid");
  if (!grid || !prayerTimings) return;
  const next = getNextPrayerInfo();

  grid.innerHTML = PRAYER_NAMES_AR.map(
    (p) => `
    <div class="prayer-time-tile ${next?.key === p.key ? "next-up" : ""}">
      <span class="muted">${p.label}</span>
      <strong class="time-mono">${to12HourAr(prayerTimings[p.key])}</strong>
    </div>`
  ).join("");
}

function updateNextPrayerCountdown() {
  const next = getNextPrayerInfo();
  if (!next) return;
  const diffSec = Math.max(0, Math.floor((next.targetDate - new Date()) / 1000));
  const h = String(Math.floor(diffSec / 3600)).padStart(2, "0");
  const m = String(Math.floor((diffSec % 3600) / 60)).padStart(2, "0");
  const s = String(diffSec % 60).padStart(2, "0");

  const nameEl = document.getElementById("nextPrayerName");
  const timerEl = document.getElementById("nextPrayerCountdown");
  if (nameEl) nameEl.textContent = `صلاة ${next.label}`;
  if (timerEl) timerEl.textContent = `${h}:${m}:${s}`;

  const triggerKey = `${getTodayKey()}-${next.key}`;
  if (diffSec === 0 && lastAdhanTriggeredKey !== triggerKey && next.key !== "Sunrise") {
    lastAdhanTriggeredKey = triggerKey;
    if (document.getElementById("adhanAudioToggle")?.checked) {
      audioEl.pause();
      adhanAudio.currentTime = 0;
      adhanAudio.play().catch(() => {});
      showToast(`حان الآن موعد أذان ${next.label}`);
    }
    renderPrayerTimesUI();
  }
}

document.getElementById("refreshPrayerLocBtn")?.addEventListener("click", () => loadPrayerTimes(true));
document.getElementById("testAdhanBtn")?.addEventListener("click", (e) => {
  if (!adhanAudio.paused) {
    adhanAudio.pause();
    adhanAudio.currentTime = 0;
    e.target.textContent = "سماع الأذان ▶";
  } else {
    audioEl.pause();
    adhanAudio.play().catch(() => showToast("تعذر تشغيل صوت الأذان حالياً."));
    e.target.textContent = "إيقاف الأذان ⏹";
  }
});

// ================= 25. PRO QIBLA COMPASS (بوصلة مغناطيسية دقيقة مع تعويض الميل وتنعيم دائري v90) =================
let qiblaBearingDeg = 136;
let qiblaCompassActive = false;
let qiblaAlignedState = false;
let qiblaLastVibMs = 0;
let qiblaOrientationBound = false;
let qiblaAbsoluteLocked = false;
let qiblaSinAvg = null;
let qiblaCosAvg = null;
let qiblaContinuousDialDeg = null;
let qiblaLatestHeading = null;
let qiblaRafPending = false;
let qiblaRelativeWarnTimer = null;

function buildQiblaCompassTicksSvg() {
  const svg = document.getElementById("qiblaTicksSvg");
  if (!svg || svg.dataset.built === "1") return;
  svg.dataset.built = "1";
  let parts = [];
  for (let deg = 0; deg < 360; deg += 5) {
    const isMajor = deg % 30 === 0;
    const isMid = deg % 15 === 0;
    const rad = (deg - 90) * (Math.PI / 180);
    const rOuter = 94;
    const rInner = isMajor ? 82 : (isMid ? 86 : 89);
    const x1 = (100 + rInner * Math.cos(rad)).toFixed(2);
    const y1 = (100 + rInner * Math.sin(rad)).toFixed(2);
    const x2 = (100 + rOuter * Math.cos(rad)).toFixed(2);
    const y2 = (100 + rOuter * Math.sin(rad)).toFixed(2);
    const sw = isMajor ? "1.8" : (isMid ? "1.1" : "0.7");
    const col = deg === 0 ? "#ef4444" : (isMajor ? "rgba(224,190,116,0.75)" : "rgba(255,255,255,0.28)");
    parts.push('<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + col + '" stroke-width="' + sw + '" stroke-linecap="round"/>');
  }
  svg.innerHTML = parts.join("");
}

function playQiblaAlignedChime() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(528, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(792, ctx.currentTime + 0.16);
    g.gain.setValueAtTime(0.08, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.34);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.36);
    setTimeout(() => { try { ctx.close(); } catch {} }, 480);
  } catch {}
}

function computeQiblaBearing(lat, lng) {
  const kaabaLat = 21.422487;
  const kaabaLng = 39.826206;
  const toRad = (d) => (d * Math.PI) / 180;
  const phi1 = toRad(lat);
  const phi2 = toRad(kaabaLat);
  const dLambda = toRad(kaabaLng - lng);
  const y = Math.sin(dLambda);
  const x = Math.cos(phi1) * Math.tan(phi2) - Math.sin(phi1) * Math.cos(dLambda);
  const brng = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;

  const R = 6371;
  const dLat = phi2 - phi1;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(phi1) * Math.cos(phi2) * Math.sin(dLambda / 2) ** 2;
  const distKm = Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  return { brng: Math.round(brng), distKm };
}

// حساب اتجاه البوصلة مع تعويض ميل الهاتف ثلاثي الأبعاد (W3C Tilt-Compensated Heading)
function computeTiltCompensatedHeading(alpha, beta, gamma) {
  const rad = Math.PI / 180;
  const a = alpha * rad;
  const b = (beta || 0) * rad;
  const g = (gamma || 0) * rad;

  // عندما يكون الهاتف شبه أفقي تماماً نستخدم المعادلة المباشرة فائقة الثبات
  if (Math.abs(beta || 0) < 12 && Math.abs(gamma || 0) < 12) {
    return (360 - alpha) % 360;
  }

  const cA = Math.cos(a), sA = Math.sin(a);
  const cB = Math.cos(b), sB = Math.sin(b);
  const cG = Math.cos(g), sG = Math.sin(g);

  // اتجاه محور Y العلوي للهاتف في الإحداثيات العالمية (شرق/شمال)
  const rVx = -cA * sG - sA * sB * cG;
  const rVy = -sA * sG + cA * sB * cG;
  let heading = Math.atan2(rVx, rVy) * (180 / Math.PI);
  if (isNaN(heading)) return (360 - alpha) % 360;
  return (heading + 360) % 360;
}

function renderQiblaFrame() {
  qiblaRafPending = false;
  if (qiblaLatestHeading === null) return;
  const smoothH = qiblaLatestHeading;

  const dial = document.getElementById("qiblaCompassDial");
  if (dial) {
    // منع قفزة 360° العكسية باستخدام زاوية دوران مستمرة بلا انقطاع
    const targetRot = -smoothH;
    if (qiblaContinuousDialDeg === null) {
      qiblaContinuousDialDeg = targetRot;
    } else {
      let step = ((targetRot - qiblaContinuousDialDeg) % 360 + 540) % 360 - 180;
      if (Math.abs(step) > 0.45) qiblaContinuousDialDeg += step;
    }
    dial.style.transition = "none";
    dial.style.transform = "rotate(" + qiblaContinuousDialDeg.toFixed(1) + "deg)";
  }

  const hVal = document.getElementById("qiblaHeadingValue");
  if (hVal) hVal.textContent = Math.round(smoothH) + "°";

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
      if (txtEl) txtEl.textContent = "لف الهاتف لليمين (" + degInt + "°) نحو الكعبة";
    } else {
      if (arrowEl) arrowEl.textContent = "↩️";
      if (txtEl) txtEl.textContent = "لف الهاتف لليسار (" + degInt + "°) نحو الكعبة";
    }
  }
}

function updateQiblaVisualHeading(headingDeg, instant = false) {
  if (typeof headingDeg !== "number" || isNaN(headingDeg)) return;
  const normH = ((headingDeg % 360) + 360) % 360;
  const rad = normH * (Math.PI / 180);
  const s = Math.sin(rad);
  const c = Math.cos(rad);

  if (instant || qiblaSinAvg === null || qiblaCosAvg === null) {
    qiblaSinAvg = s;
    qiblaCosAvg = c;
    if (instant) qiblaContinuousDialDeg = -normH;
  } else {
    // تنعيم دائري بفلتر Low-Pass ثابت يمنع الرعشة تماماً ويعبر 0°/360° بسلاسة
    const k = 0.14;
    qiblaSinAvg = qiblaSinAvg * (1 - k) + s * k;
    qiblaCosAvg = qiblaCosAvg * (1 - k) + c * k;
  }

  qiblaLatestHeading = ((Math.atan2(qiblaSinAvg, qiblaCosAvg) * 180) / Math.PI + 360) % 360;
  if (!qiblaRafPending) {
    qiblaRafPending = true;
    requestAnimationFrame(renderQiblaFrame);
  }
}

function handleCompassMove(e) {
  const hasWebkit = typeof e.webkitCompassHeading === "number" && !isNaN(e.webkitCompassHeading);
  const isAbsEvent = e.type === "deviceorientationabsolute" || e.absolute === true || hasWebkit;

  // الحل الجذري للرعشة: إذا استلمنا إشارة بوصلة مطلقة نرفض فوراً أحداث deviceorientation النسبية المتعارضة!
  if (isAbsEvent) {
    qiblaAbsoluteLocked = true;
    clearTimeout(qiblaRelativeWarnTimer);
  } else if (qiblaAbsoluteLocked) {
    return;
  }

  let heading = null;
  if (hasWebkit) {
    heading = e.webkitCompassHeading;
  } else if (typeof e.alpha === "number" && !isNaN(e.alpha)) {
    heading = computeTiltCompensatedHeading(e.alpha, e.beta, e.gamma);
  }

  // تعويض دوران الشاشة (Portrait / Landscape)
  if (heading !== null) {
    const scrAngle = (screen.orientation && typeof screen.orientation.angle === "number")
      ? screen.orientation.angle
      : (typeof window.orientation === "number" ? window.orientation : 0);
    heading = (heading + scrAngle + 360) % 360;
  }

  // تحديث ميزان تسطيح الهاتف (Spirit Level)
  const bubble = document.getElementById("qiblaLevelBubble");
  if (bubble && typeof e.beta === "number" && typeof e.gamma === "number") {
    const bx = Math.max(-14, Math.min(14, (e.gamma || 0) * 0.45));
    const by = Math.max(-14, Math.min(14, (e.beta || 0) * 0.45));
    bubble.style.transform = "translate(" + bx.toFixed(1) + "px, " + by.toFixed(1) + "px)";
    bubble.classList.toggle("is-flat", Math.abs(e.beta) < 18 && Math.abs(e.gamma) < 18);
  }

  if (heading === null) return;
  qiblaCompassActive = true;
  const simWrap = document.getElementById("qiblaSimWrap");
  if (simWrap && qiblaAbsoluteLocked) simWrap.style.display = "none";
  updateQiblaVisualHeading(heading, false);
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
  if (stEl) {
    stEl.textContent = "موقعك: " + userCoords.label + " • زاوية القبلة " + brng + "° (ضع الهاتف أفقياً بعيداً عن المعادن)";
  }
}

document.getElementById("enableCompassBtn")?.addEventListener("click", async () => {
  const btn = document.getElementById("enableCompassBtn");
  if (btn) btn.textContent = "⏳ جاري تحديد موقعك وتفعيل البوصلة...";
  await requestUserLocation();
  initQiblaBearing();

  const startOrientation = () => {
    qiblaSinAvg = null;
    qiblaCosAvg = null;
    qiblaContinuousDialDeg = null;
    qiblaAbsoluteLocked = false;
    if (!qiblaOrientationBound) {
      qiblaOrientationBound = true;
      if ("ondeviceorientationabsolute" in window) {
        window.addEventListener("deviceorientationabsolute", handleCompassMove, true);
      }
      window.addEventListener("deviceorientation", handleCompassMove, true);
    }
    const stEl = document.getElementById("qiblaStatusText");
    if (stEl) stEl.textContent = "✅ البوصلة المغناطيسية الحية مفعّلة — ضع الهاتف أفقياً ولفه ببطء";
    if (btn) btn.textContent = "🔄 إعادة ضبط الموقع والبوصلة";
    if (typeof showToast === "function") showToast("🧭 تم تفعيل البوصلة الدقيقة بنجاح ✓");

    // التحقق بعد ثانيتين هل الهاتف يحتوي على حساس مغناطيسي حقيقي أم لا
    clearTimeout(qiblaRelativeWarnTimer);
    qiblaRelativeWarnTimer = setTimeout(() => {
      if (!qiblaAbsoluteLocked && stEl) {
        stEl.textContent = "⚠️ هاتفك لا يرسل شمالاً مغناطيسياً مطلقاً للمتصفح — استخدم زاوية القبلة (" + qiblaBearingDeg + "° من الشمال) أو حرّك هاتفك على شكل 8 للمعايرة.";
      }
    }, 2400);
  };

  if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function") {
    try {
      const state = await DeviceOrientationEvent.requestPermission();
      if (state === "granted") startOrientation();
      else showToast("يرجى السماح بصلاحية حساسات الاتجاه.");
    } catch {
      showToast("اسمح بالوصول لحساسات الحركة لتفعيل البوصلة.");
    }
  } else {
    startOrientation();
  }
});

document.getElementById("qiblaCalibrateBtn")?.addEventListener("click", () => {
  qiblaSinAvg = null;
  qiblaCosAvg = null;
  qiblaContinuousDialDeg = null;
  showToast("💡 لمعايرة البوصلة: ابعد عن المعادن والجراب المغناطيسي وحرّك الهاتف في الهواء على شكل رقم (8) مرتين.");
});

document.getElementById("qiblaSimSlider")?.addEventListener("input", (e) => {
  updateQiblaVisualHeading(Number(e.target.value) || 0, true);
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

// ================= WEB AUDIO API VOLUME BOOSTER + EQ PRESETS (PRO ENGINE) =================
let boosterCtx = null;
let boosterSource = null;
let boosterGain = null;
let boosterCompressor = null;
let eqHighPass = null;
let eqLowShelf = null;
let eqPresence = null;
let eqHighShelf = null;
let reverbConvolver = null;
let dryGainNode = null;
let wetGainNode = null;

let currentBoostDb = Number(localStorage.getItem("tilawat_volume_boost_db") || 0);
let currentAudioPreset = localStorage.getItem("tilawat_audio_preset") || "normal";

const AUDIO_PRESET_LABELS = {
  normal: "طبيعي",
  vintage: "توضيح القديم",
  warm: "دافئ للنوم",
  mosque: "صدى المسجد"
};

// توليد استجابة صدى مسجد هادئة برمجياً (بدون ملفات خارجية)
function buildMosqueImpulse(ctx, seconds = 1.65, decay = 2.8) {
  const rate = ctx.sampleRate;
  const length = Math.floor(rate * seconds);
  const impulse = ctx.createBuffer(2, length, rate);
  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      const env = Math.pow(1 - i / length, decay);
      // تأخير خفيف في البداية (Pre-delay) لمحاكاة رحابة المسجد بدون طمس الحروف
      const preDelay = Math.floor(rate * 0.025);
      data[i] = i < preDelay ? 0 : (Math.random() * 2 - 1) * env * 0.6;
    }
  }
  return impulse;
}

function ensureAudioEngineGraph() {
  if (boosterGain) return true;
  try {
    const AudioCtxClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtxClass || !audioEl) return false;

    boosterCtx = new AudioCtxClass();
    boosterSource = boosterCtx.createMediaElementSource(audioEl);

    // 1) سلسلة الفلاتر (4-Band Mastering EQ)
    eqHighPass = boosterCtx.createBiquadFilter();
    eqHighPass.type = "highpass";
    eqHighPass.frequency.value = 20;

    eqLowShelf = boosterCtx.createBiquadFilter();
    eqLowShelf.type = "lowshelf";
    eqLowShelf.frequency.value = 180;
    eqLowShelf.gain.value = 0;

    eqPresence = boosterCtx.createBiquadFilter();
    eqPresence.type = "peaking";
    eqPresence.frequency.value = 2800;
    eqPresence.Q.value = 1.1;
    eqPresence.gain.value = 0;

    eqHighShelf = boosterCtx.createBiquadFilter();
    eqHighShelf.type = "highshelf";
    eqHighShelf.frequency.value = 5200;
    eqHighShelf.gain.value = 0;

    // 2) مضخم الصوت (Gain)
    boosterGain = boosterCtx.createGain();

    // 3) فرع الصدى الهادئ (Dry / Wet Mix)
    dryGainNode = boosterCtx.createGain();
    wetGainNode = boosterCtx.createGain();
    dryGainNode.gain.value = 1;
    wetGainNode.gain.value = 0;

    reverbConvolver = boosterCtx.createConvolver();
    reverbConvolver.buffer = buildMosqueImpulse(boosterCtx);

    // 4) مانع التشويش النهائي (Limiter)
    boosterCompressor = boosterCtx.createDynamicsCompressor();
    boosterCompressor.threshold.setValueAtTime(-6, boosterCtx.currentTime);
    boosterCompressor.knee.setValueAtTime(12, boosterCtx.currentTime);
    boosterCompressor.ratio.setValueAtTime(12, boosterCtx.currentTime);
    boosterCompressor.attack.setValueAtTime(0.003, boosterCtx.currentTime);
    boosterCompressor.release.setValueAtTime(0.15, boosterCtx.currentTime);

    // توصيل السلسلة
    boosterSource.connect(eqHighPass);
    eqHighPass.connect(eqLowShelf);
    eqLowShelf.connect(eqPresence);
    eqPresence.connect(eqHighShelf);
    eqHighShelf.connect(boosterGain);

    boosterGain.connect(dryGainNode);
    dryGainNode.connect(boosterCompressor);

    boosterGain.connect(reverbConvolver);
    reverbConvolver.connect(wetGainNode);
    wetGainNode.connect(boosterCompressor);

    boosterCompressor.connect(boosterCtx.destination);
    return true;
  } catch (err) {
    console.warn("Audio EQ Engine warning:", err);
    return false;
  }
}

function enableCorsForAudioProcessing() {
  if (!audioEl || audioEl.crossOrigin === "anonymous") return;
  const wasPlaying = !audioEl.paused;
  const savedTime = audioEl.currentTime || 0;
  const curSrc = audioEl.src;
  audioEl.crossOrigin = "anonymous";
  if (curSrc) {
    audioEl.src = curSrc;
    audioEl.addEventListener("loadedmetadata", () => {
      audioEl.currentTime = Math.min(savedTime, audioEl.duration || savedTime);
      if (wasPlaying) audioEl.play().catch(() => {});
    }, { once: true });
  }
}

function applyAudioEngineSettings(showMsg = false, customMsg = "") {
  const needsProcessing = currentBoostDb > 0 || currentAudioPreset !== "normal";
  if (needsProcessing) {
    enableCorsForAudioProcessing();
    ensureAudioEngineGraph();
  }

  const multiplier = Math.pow(10, currentBoostDb / 20);

  if (boosterCtx && boosterGain) {
    if (boosterCtx.state === "suspended") boosterCtx.resume().catch(() => {});
    const now = boosterCtx.currentTime;

    // تطبيق التضخيم
    boosterGain.gain.setTargetAtTime(multiplier, now, 0.04);

    // تطبيق المعادل حسب النمط المختار
    if (currentAudioPreset === "vintage") {
      // توضيح التسجيلات القديمة: قطع الهمهمة تحت 115Hz + تقليل الوش العالي + إبراز وضوح صوت القارئ
      eqHighPass.frequency.setTargetAtTime(115, now, 0.05);
      eqLowShelf.gain.setTargetAtTime(-2.5, now, 0.05);
      eqPresence.frequency.setTargetAtTime(2800, now, 0.05);
      eqPresence.gain.setTargetAtTime(5.2, now, 0.05);
      eqHighShelf.frequency.setTargetAtTime(6500, now, 0.05);
      eqHighShelf.gain.setTargetAtTime(-4.5, now, 0.05);
      dryGainNode.gain.setTargetAtTime(1, now, 0.05);
      wetGainNode.gain.setTargetAtTime(0, now, 0.05);
    } else if (currentAudioPreset === "warm") {
      // صوت دافئ قبل النوم: دفء خفيف في الترددات المنخفضة + تنعيم الحدة العالية
      eqHighPass.frequency.setTargetAtTime(30, now, 0.05);
      eqLowShelf.gain.setTargetAtTime(3.2, now, 0.05);
      eqPresence.frequency.setTargetAtTime(2400, now, 0.05);
      eqPresence.gain.setTargetAtTime(-1.8, now, 0.05);
      eqHighShelf.frequency.setTargetAtTime(4200, now, 0.05);
      eqHighShelf.gain.setTargetAtTime(-5.5, now, 0.05);
      dryGainNode.gain.setTargetAtTime(1, now, 0.05);
      wetGainNode.gain.setTargetAtTime(0, now, 0.05);
    } else if (currentAudioPreset === "mosque") {
      // صدى المسجد الهادئ: رحابة روحانية مع الحفاظ على وضوح مخارج الحروف
      eqHighPass.frequency.setTargetAtTime(75, now, 0.05);
      eqLowShelf.gain.setTargetAtTime(1.2, now, 0.05);
      eqPresence.frequency.setTargetAtTime(2600, now, 0.05);
      eqPresence.gain.setTargetAtTime(2.0, now, 0.05);
      eqHighShelf.frequency.setTargetAtTime(5500, now, 0.05);
      eqHighShelf.gain.setTargetAtTime(0.8, now, 0.05);
      dryGainNode.gain.setTargetAtTime(0.88, now, 0.06);
      wetGainNode.gain.setTargetAtTime(0.32, now, 0.06);
    } else {
      // النمط الطبيعي
      eqHighPass.frequency.setTargetAtTime(20, now, 0.05);
      eqLowShelf.gain.setTargetAtTime(0, now, 0.05);
      eqPresence.gain.setTargetAtTime(0, now, 0.05);
      eqHighShelf.gain.setTargetAtTime(0, now, 0.05);
      dryGainNode.gain.setTargetAtTime(1, now, 0.05);
      wetGainNode.gain.setTargetAtTime(0, now, 0.05);
    }
  }

  updateBoosterUI(currentBoostDb, multiplier, currentAudioPreset);
  if (showMsg) showToast(customMsg || "تم تحديث إعدادات الصوت ✓");
}

function setVolumeBoostDb(db, showMsg = true) {
  currentBoostDb = Number(db) || 0;
  localStorage.setItem("tilawat_volume_boost_db", String(currentBoostDb));
  const mult = Math.round(Math.pow(10, currentBoostDb / 20) * 100);
  applyAudioEngineSettings(
    showMsg,
    currentBoostDb > 0 ? `تم تضخيم الصوت إلى +${currentBoostDb} dB (${mult}%)` : "تمت استعادة مستوى الصوت الطبيعي (100%)"
  );
}

function setAudioPreset(preset, showMsg = true) {
  currentAudioPreset = AUDIO_PRESET_LABELS[preset] ? preset : "normal";
  localStorage.setItem("tilawat_audio_preset", currentAudioPreset);
  applyAudioEngineSettings(showMsg, `تم تفعيل نمط الصوت: ${AUDIO_PRESET_LABELS[currentAudioPreset]}`);
}

function updateBoosterUI(db, multiplier, preset = currentAudioPreset) {
  const displayVal = document.getElementById("boosterValueDisplay");
  const displayDesc = document.getElementById("boosterDescDisplay");
  const badge = document.getElementById("playerBoosterBadge");
  const mult = multiplier || Math.pow(10, db / 20);
  const presetLabel = AUDIO_PRESET_LABELS[preset] || "طبيعي";

  if (displayVal) displayVal.textContent = db > 0 ? `+${db} dB` : "0 dB";
  if (displayDesc) {
    displayDesc.textContent =
      db > 0
        ? `طاقة ${Math.round(mult * 100)}% • النمط: ${presetLabel}`
        : `الصوت الطبيعي (100%) • النمط: ${presetLabel}`;
  }
  if (badge) {
    if (db > 0 && preset !== "normal") badge.textContent = `+${db}dB • ${presetLabel}`;
    else if (db > 0) badge.textContent = `+${db}dB`;
    else if (preset !== "normal") badge.textContent = presetLabel;
    else badge.textContent = "0dB";
  }

  document.querySelectorAll(".booster-btn").forEach((btn) => {
    btn.classList.toggle("active", Number(btn.dataset.db) === db);
  });
  document.querySelectorAll("[data-eq-preset]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.eqPreset === preset);
  });
}

function openVolumeBoosterModal() {
  closePlayerOptions();
  updateBoosterUI(currentBoostDb, null, currentAudioPreset);
  document.getElementById("volumeBoosterModal")?.classList.remove("hidden");
}

function closeVolumeBoosterModal() {
  document.getElementById("volumeBoosterModal")?.classList.add("hidden");
}

// حماية تلقائية لو سيرفر معين لا يدعم CORS
audioEl.addEventListener("error", () => {
  if (audioEl.crossOrigin === "anonymous" && audioEl.src) {
    const curSrc = audioEl.src;
    audioEl.removeAttribute("crossorigin");
    currentBoostDb = 0;
    currentAudioPreset = "normal";
    localStorage.setItem("tilawat_volume_boost_db", "0");
    localStorage.setItem("tilawat_audio_preset", "normal");
    updateBoosterUI(0, 1, "normal");
    audioEl.src = curSrc;
    audioEl.play().catch(() => {});
    showToast("سيرفر هذا القارئ لا يدعم المعالج الصوتي، تم التشغيل بالصوت الطبيعي.");
  }
});

document.getElementById("closeBoosterModalBtn")?.addEventListener("click", closeVolumeBoosterModal);
document.getElementById("saveBoosterBtn")?.addEventListener("click", closeVolumeBoosterModal);
document.getElementById("volumeBoosterModal")?.addEventListener("click", (e) => {
  if (e.target.id === "volumeBoosterModal") closeVolumeBoosterModal();
});
document.getElementById("openBoosterFromPlayerBtn")?.addEventListener("click", openVolumeBoosterModal);

document.querySelectorAll(".booster-btn").forEach((btn) => {
  btn.addEventListener("click", () => setVolumeBoostDb(Number(btn.dataset.db), true));
});
document.querySelectorAll("[data-eq-preset]").forEach((btn) => {
  btn.addEventListener("click", () => setAudioPreset(btn.dataset.eqPreset, true));
});

updateBoosterUI(currentBoostDb, null, currentAudioPreset);

// شريط الإعلان والتذكير المباشر من لوحة المشرف
subscribeSiteBanner((banner) => {
  const bar = document.getElementById("siteAnnouncementBar");
  const txt = document.getElementById("siteBannerText");
  const link = document.getElementById("siteBannerLink");
  if (!bar || !txt) return;
  if (banner && banner.enabled && banner.text) {
    txt.textContent = banner.text;
    if (link) {
      if (banner.link) {
        link.href = banner.link;
        link.classList.remove("hidden");
      } else {
        link.classList.add("hidden");
      }
    }
    bar.classList.remove("hidden");
  } else {
    bar.classList.add("hidden");
  }
});
document.getElementById("closeSiteBannerBtn")?.addEventListener("click", () => {
  document.getElementById("siteAnnouncementBar")?.classList.add("hidden");
});
initPlayerSwipeGestures();
buildWaveformBars(miniWaveformEl, 46);
buildWaveformBars(fullWaveformEl, 64);
attachWaveformSeek(miniWaveformEl);
attachWaveformSeek(fullWaveformEl);
// Initial Render
renderReciters();
renderResumeBar();
renderSurahs();
loadDynamicContent();
renderRecitersDirectory();
renderBookmarks();
checkReciterUrlParam();
renderKhatmah();
renderPlaylists();
renderStats();
renderHomePage();
syncLibraryControlsUI();
restoreLastPlayerState();
renderAdhkar();
renderTasbih();
renderOfflineLibrary();
// ================= 27. CLOUD BRIDGE FOR SCHEDULE.JS =================
window.tilawatPushScheduleCloud = async (payload) => {
  if (!currentUser) return false;
  try {
    await saveUserProfileData(currentUser.uid, { scheduleData: payload });
    return true;
  } catch {
    return false;
  }
};

window.tilawatGetUserReportMeta = () => ({
  userName: currentUser?.displayName || currentUser?.email?.split("@")[0] || "",
  isLoggedIn: Boolean(currentUser),
  totalListeningSeconds: listeningStats?.totalSeconds || 0
});

// ================= 28. GROUP KHATMAH (الختمة الجماعية عبر رابط لحظياً) =================
const GK_RECENT_KEY = "tilawat_recent_gkhatmahs_v1";
const GK_GUEST_NAME_KEY = "tilawat_gk_reader_name";
let gkUnsub = null;
let activeGkId = null;
let activeGkData = null;

function getRecentGroupKhatmahs() {
  try { return JSON.parse(localStorage.getItem(GK_RECENT_KEY) || "[]"); } catch { return []; }
}

function saveRecentGroupKhatmah(id, title) {
  const list = getRecentGroupKhatmahs().filter((x) => x.id !== id);
  list.unshift({ id, title, at: Date.now() });
  localStorage.setItem(GK_RECENT_KEY, JSON.stringify(list.slice(0, 8)));
  renderRecentGroupKhatmahs();
}

function renderRecentGroupKhatmahs() {
  const wrap = document.getElementById("gkRecentWrap");
  const listEl = document.getElementById("gkRecentList");
  if (!wrap || !listEl) return;
  const list = getRecentGroupKhatmahs();
  if (!list.length) {
    wrap.classList.add("hidden");
    return;
  }
  wrap.classList.remove("hidden");
  listEl.innerHTML = list
    .map(
      (item) => `
      <div class="admin-row">
        <div style="cursor:pointer; flex:1;" data-open-gk="${escapeSafe(item.id)}">
          <strong>${escapeSafe(item.title || "ختمة جماعية")}</strong>
          <div class="surah-meta">كود: ${escapeSafe(item.id.slice(0, 8))}…</div>
        </div>
        <button type="button" class="chip-btn" data-open-gk="${escapeSafe(item.id)}">فتح ←</button>
      </div>`
    )
    .join("");

  listEl.querySelectorAll("[data-open-gk]").forEach((el) => {
    el.addEventListener("click", () => openGroupKhatmahRoom(el.dataset.openGk));
  });
}

function getGroupKhatmahShareUrl(id) {
  return `${window.location.origin}${window.location.pathname}?gkhatmah=${encodeURIComponent(id)}`;
}

function closeGroupKhatmahRoom() {
  if (gkUnsub) { gkUnsub(); gkUnsub = null; }
  activeGkId = null;
  activeGkData = null;
  document.getElementById("gkRoomView")?.classList.add("hidden");
  document.getElementById("gkBackToListBtn")?.classList.add("hidden");
  document.getElementById("gkLobbyView")?.classList.remove("hidden");
  const url = new URL(window.location);
  url.searchParams.delete("gkhatmah");
  window.history.replaceState({}, "", url);
  renderRecentGroupKhatmahs();
}

function openGroupKhatmahRoom(khatmahId, updateUrl = true) {
  if (!khatmahId) return;
  const cleanId = khatmahId.includes("gkhatmah=")
    ? new URL(khatmahId).searchParams.get("gkhatmah")
    : khatmahId.trim();
  if (!cleanId) return showToast("الرابط أو الكود غير صالح.");

  if (gkUnsub) gkUnsub();
  activeGkId = cleanId;

  document.getElementById("gkLobbyView")?.classList.add("hidden");
  document.getElementById("gkRoomView")?.classList.remove("hidden");
  document.getElementById("gkBackToListBtn")?.classList.remove("hidden");

  if (updateUrl) {
    const url = new URL(window.location);
    url.searchParams.set("gkhatmah", cleanId);
    window.history.replaceState({}, "", url);
  }

  const grid = document.getElementById("gkPartsGrid");
  if (grid) grid.innerHTML = `<p class="empty-state">جاري تحميل بيانات الختمة الجماعية...</p>`;

  gkUnsub = subscribeGroupKhatmah(cleanId, (data) => {
    if (!data) {
      showToast("لم يتم العثور على هذه الختمة الجماعية.");
      closeGroupKhatmahRoom();
      return;
    }
    activeGkData = data;
    saveRecentGroupKhatmah(data.id, data.title);
    renderGroupKhatmahRoom(data);
  });
}

function renderGroupKhatmahRoom(data) {
  document.getElementById("gkRoomTitle").textContent = data.title || "ختمة جماعية";
  document.getElementById("gkRoomNiyyah").textContent =
    data.niyyah || `أنشأها: ${data.creatorName || "مشارك"} • تحديث مباشر للجميع`;

  const parts = data.parts || {};
  let doneCount = 0;
  let reservedCount = 0;
  for (let i = 1; i <= 30; i++) {
    const p = parts[i];
    if (p?.status === "done") doneCount++;
    else if (p?.status === "reserved") reservedCount++;
  }
  const freeCount = 30 - doneCount - reservedCount;
  const pct = Math.round((doneCount / 30) * 100);

  document.getElementById("gkProgressCounts").textContent =
    `مكتمل ${doneCount} • محجوز ${reservedCount} • متاح ${freeCount}`;
  document.getElementById("gkProgressPct").textContent = pct === 100 ? "100% — تمت الختمة 🎉" : `${pct}%`;
  document.getElementById("gkProgressBar").style.width = `${pct}%`;

  const grid = document.getElementById("gkPartsGrid");
  if (!grid) return;

  const cards = [];
  for (let j = 1; j <= 30; j++) {
    const p = parts[j];
    const startSurahId = JUZ_START_SURAH[j - 1] || 1;
    const status = p?.status || "free";
    const statusLabel =
      status === "done"
        ? `أتمّه: ${escapeSafe(p.readerName || "قارئ")} ✓`
        : status === "reserved"
          ? `محجوز: ${escapeSafe(p.readerName || "قارئ")}`
          : "متاح للحجز";

    let actionBtns = "";
    if (status === "free") {
      actionBtns = `<button type="button" class="btn-primary" data-gk-reserve="${j}">حجز الجزء</button>`;
    } else if (status === "reserved") {
      actionBtns = `
        <button type="button" class="btn-primary" data-gk-done="${j}">أتممته ✓</button>
        <a class="btn-outline" href="mushaf.html?surah=${startSurahId}" style="text-decoration:none; text-align:center;">المصحف</a>
        <button type="button" class="btn-danger" data-gk-release="${j}" title="إلغاء الحجز">✕</button>`;
    } else {
      actionBtns = `
        <span class="gk-done-pill">مكتمل بحمد الله ✓</span>
        <button type="button" class="btn-danger" data-gk-release="${j}" title="تراجع">↺</button>`;
    }

    cards.push(`
      <div class="gk-part-card is-${status}">
        <div class="gk-part-head">
          <strong>الجزء ${j}</strong>
          <span class="gk-status-dot"></span>
        </div>
        <div class="surah-meta">${statusLabel}</div>
        <div class="gk-part-actions">${actionBtns}</div>
      </div>`);
  }
  grid.innerHTML = cards.join("");

  grid.querySelectorAll("[data-gk-reserve]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const juz = Number(btn.dataset.gkReserve);
      const defaultName =
        currentUser?.displayName ||
        localStorage.getItem(GK_GUEST_NAME_KEY) ||
        "";
      const name = prompt(`اكتب اسمك لحجز الجزء ${juz}:`, defaultName);
      if (!name || !name.trim()) return;
      const cleanName = name.trim().slice(0, 30);
      localStorage.setItem(GK_GUEST_NAME_KEY, cleanName);
      try {
        await updateGroupKhatmahPart(activeGkId, juz, {
          status: "reserved",
          readerName: cleanName,
          updatedAt: Date.now()
        });
        showToast(`تم حجز الجزء ${juz} باسم ${cleanName} ✓`);
      } catch {
        showToast("تعذر الحجز، تأكد من قواعد Firestore.");
      }
    });
  });

  grid.querySelectorAll("[data-gk-done]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const juz = Number(btn.dataset.gkDone);
      const existing = activeGkData?.parts?.[juz];
      try {
        await updateGroupKhatmahPart(activeGkId, juz, {
          status: "done",
          readerName: existing?.readerName || currentUser?.displayName || "قارئ",
          updatedAt: Date.now()
        });
        showToast(`تقبّل الله! تم تسجيل إتمام الجزء ${juz} ✓`);
      } catch {
        showToast("تعذر تحديث حالة الجزء.");
      }
    });
  });

  grid.querySelectorAll("[data-gk-release]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const juz = Number(btn.dataset.gkRelease);
      if (!(await appConfirm(`هل تريد إتاحة الجزء ${juz} للحجز مجدداً؟`, "إلغاء حجز الجزء", "نعم"))) return;
      try {
        await updateGroupKhatmahPart(activeGkId, juz, null);
        showToast(`أصبح الجزء ${juz} متاحاً للحجز.`);
      } catch {
        showToast("تعذر تعديل حالة الجزء.");
      }
    });
  });
}

document.getElementById("gkCreateForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const title = document.getElementById("gkTitleInput").value.trim();
  const niyyah = document.getElementById("gkNiyyahInput").value.trim();
  const btn = document.getElementById("gkCreateBtn");
  if (!title) return;

  btn.disabled = true;
  try {
    const creatorName = currentUser?.displayName || localStorage.getItem(GK_GUEST_NAME_KEY) || "مشارك";
    const id = await createGroupKhatmah({ title, niyyah, creatorName });
    e.target.reset();
    showToast("تم إنشاء الختمة الجماعية! شارك الرابط مع العائلة والأصدقاء ✓");
    openGroupKhatmahRoom(id);
  } catch {
    showToast("تعذر إنشاء الختمة، تأكد من قواعد Firestore لـ group_khatmahs.");
  } finally {
    btn.disabled = false;
  }
});

document.getElementById("gkJoinForm")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const val = document.getElementById("gkJoinCodeInput").value.trim();
  if (!val) return;
  openGroupKhatmahRoom(val);
  document.getElementById("gkJoinCodeInput").value = "";
});

document.getElementById("gkBackToListBtn")?.addEventListener("click", closeGroupKhatmahRoom);

document.getElementById("gkCopyLinkBtn")?.addEventListener("click", async () => {
  if (!activeGkId) return;
  await navigator.clipboard.writeText(getGroupKhatmahShareUrl(activeGkId));
  showToast("تم نسخ رابط الختمة الجماعية ✓");
});

document.getElementById("gkShareWaBtn")?.addEventListener("click", () => {
  if (!activeGkId || !activeGkData) return;
  const link = getGroupKhatmahShareUrl(activeGkId);
  const text = `شارك معنا في «${activeGkData.title}» على منصة تلاوات 🌿\n${activeGkData.niyyah ? activeGkData.niyyah + "\n" : ""}اختر الجزء الذي ستقرؤه من الرابط:\n${link}`;
  if (navigator.share) {
    navigator.share({ title: activeGkData.title, text, url: link }).catch(() => {});
  } else {
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
  }
});

renderRecentGroupKhatmahs();

// فتح الختمة الجماعية تلقائياً إذا جاء المستخدم من رابط مشاركة (?gkhatmah=...)
(() => {
  const gkParam = new URLSearchParams(window.location.search).get("gkhatmah");
  if (gkParam) {
    switchTab("library", "khatmah");
    openGroupKhatmahRoom(gkParam, false);
    setTimeout(() => {
      document.getElementById("groupKhatmahSection")?.scrollIntoView({ behavior: "smooth" });
    }, 250);
  }
})();

// ================= 29. DRIVE / FOCUS MODE (وضع القيادة والتركيز) =================
const driveModeModal = document.getElementById("driveModeModal");
let driveWakeLock = null;

async function requestDriveWakeLock() {
  try {
    if ("wakeLock" in navigator) {
      driveWakeLock = await navigator.wakeLock.request("screen");
    }
  } catch {}
}

function releaseDriveWakeLock() {
  try {
    if (driveWakeLock) {
      driveWakeLock.release();
      driveWakeLock = null;
    }
  } catch {}
}

function syncDriveModeUI() {
  if (!driveModeModal || driveModeModal.classList.contains("hidden")) return;
  const track = currentPlaylist[currentTrackIndex];
  document.getElementById("driveTrackTitle").textContent = track?.title || "لا توجد تلاوة نشطة";
  document.getElementById("driveReciterName").textContent = track?.reciterName || track?.subtitle || "منصة تلاوات";

  const isPlayingNow = !audioEl.paused && !audioEl.ended;
  const playIcon = isPlayingNow ? SVG_PAUSE : SVG_PLAY;
  const btn = document.getElementById("drivePlayPauseBtn");
  if (btn) btn.innerHTML = playIcon;

  const isLive = audioEl.duration === Infinity;
  const dur = isLive ? Infinity : (audioEl.duration || 0);
  const cur = audioEl.currentTime || 0;
  document.getElementById("driveCurrentTime").textContent = formatTime(cur);
  document.getElementById("driveTotalTime").textContent = formatTime(dur);
  const pct = isLive ? 100 : (dur > 0 ? Math.min(100, (cur / dur) * 100) : 0);
  const fill = document.getElementById("driveProgressFill");
  if (fill) fill.style.width = `${pct}%`;
}

function openDriveMode() {
  closePlayerOptions();
  closeFullPlayer();
  if (!currentPlaylist.length) {
    const defTrack = buildSurahTrack(1, getActiveReciter());
    if (defTrack) playQueue([defTrack], 0);
  }
  driveModeModal?.classList.remove("hidden");
  document.body.style.overflow = "hidden";
  requestDriveWakeLock();
  syncDriveModeUI();
}

function closeDriveMode() {
  driveModeModal?.classList.add("hidden");
  document.body.style.overflow = "";
  releaseDriveWakeLock();
}

document.getElementById("openDriveModeBtn")?.addEventListener("click", openDriveMode);
document.getElementById("closeDriveModeBtn")?.addEventListener("click", closeDriveMode);
document.getElementById("drivePlayPauseBtn")?.addEventListener("click", () => {
  triggerHaptic(16);
  playPauseBtn.click();
});
document.getElementById("driveBack15Btn")?.addEventListener("click", () => {
  triggerHaptic(12);
  audioEl.currentTime = Math.max(0, (audioEl.currentTime || 0) - 15);
  syncDriveModeUI();
});
document.getElementById("driveFwd15Btn")?.addEventListener("click", () => {
  triggerHaptic(12);
  if (isFinite(audioEl.duration)) {
    audioEl.currentTime = Math.min(audioEl.duration, (audioEl.currentTime || 0) + 15);
    syncDriveModeUI();
  }
});
document.getElementById("drivePrevTrackBtn")?.addEventListener("click", () => {
  triggerHaptic(16);
  document.getElementById("prevBtn")?.click();
  setTimeout(syncDriveModeUI, 120);
});
document.getElementById("driveNextTrackBtn")?.addEventListener("click", () => {
  triggerHaptic(16);
  document.getElementById("nextBtn")?.click();
  setTimeout(syncDriveModeUI, 120);
});

["play", "pause", "loadedmetadata", "timeupdate"].forEach((evt) => {
  audioEl.addEventListener(evt, syncDriveModeUI);
});

document.addEventListener("keydown", (e) => {
  const tag = document.activeElement?.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || document.activeElement?.isContentEditable) return;
  if (e.key === "Escape" && !driveModeModal?.classList.contains("hidden")) {
    closeDriveMode();
  } else if ((e.key || "").toLowerCase() === "d") {
    if (driveModeModal?.classList.contains("hidden")) openDriveMode();
    else closeDriveMode();
  }
});
// توجيه تلقائي لاختصارات الشاشة الرئيسية (App Shortcuts)
(() => {
  const p = new URLSearchParams(window.location.search);
  const targetTab = p.get("tab");
  const subTab = p.get("sub");
  if (targetTab) {
    setTimeout(() => {
      if (typeof switchTab === "function") switchTab(targetTab, subTab);
    }, 150);
  }
})(); 
// PWA Service Worker Registration
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./sw.js")
      .catch((err) => console.log("Service Worker registration failed:", err));
  });
}


// جسر رفع وحفظ أصوات الأذان للمشرف (Cloudinary + Firestore)
window.__TILAWAT_CLOUD_ADHAN__ = {
  load: () => fetchCloudAdhanConfig(),
  save: (data) => saveCloudAdhanConfig(data),
  subscribe: (cb) => subscribeCloudAdhanConfig(cb),
  uploadAudio: async (file, onProgress) => {
    return new Promise((resolve, reject) => {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("upload_preset", "tilawat");
      const xhr = new XMLHttpRequest();
      xhr.open("POST", "https://api.cloudinary.com/v1_1/ng39glhi/video/upload");
      xhr.upload.onprogress = (ev) => {
        if (ev.lengthComputable && typeof onProgress === "function") {
          onProgress(Math.round((ev.loaded / ev.total) * 100));
        }
      };
      xhr.onload = () => {
        try {
          const j = JSON.parse(xhr.responseText || "{}");
          if (xhr.status >= 200 && xhr.status < 300 && j.secure_url) resolve(j.secure_url);
          else reject(new Error(j?.error?.message || "فشل الرفع السحابي"));
        } catch { reject(new Error("استجابة غير صالحة")); }
      };
      xhr.onerror = () => reject(new Error("تعذر الاتصال بالإنترنت أثناء الرفع"));
      xhr.send(fd);
    });
  }
};

// جسر مختارات الخشوع ونبض الأمة وختمة الصدقة الجارية (v87)
window.__TILAWAT_PLAY_KHASHIA_ITEM__ = (k) => {
  if (!k || !k.audioUrl) return;
  const track = {
    trackKey: "khashia-" + k.id,
    reciterId: k.reciterId || "khashia",
    reciterName: k.reciter || "تلاوة خاشعة",
    title: k.title || "تلاوة خاشعة",
    subtitle: k.subtitle || k.reciter || "مختارات الخشوع اليومية",
    audioUrl: k.audioUrl,
    filename: (k.title || "khashia") + ".mp3"
  };
  playQueue([track], 0);
};
window.__TILAWAT_YT_COOKIES_BRIDGE__ = { save: (c) => saveYouTubeAdminCookies(c), status: () => fetchYouTubeAdminCookiesStatus() };
window.__TILAWAT_UMMAH_BRIDGE__ = {
  subscribeUmmahPulse,
  incrementUmmahPulse,
  createGroupKhatmah,
  subscribeGroupKhatmah,
  updateGroupKhatmahPart,
  openGroupKhatmahRoom
};

// جسر لوحة التحكم الشاملة للمشرف (v90)
window.__TILAWAT_ADMIN_SUPER_BRIDGE__ = {
  fetchKhashiaList,
  fetchAllGroupKhatmahs,
  deleteGroupKhatmahItem,
  subscribeDailyKhashiaConfig,
  saveDailyKhashiaConfig,
  subscribeUmmahPulseConfig,
  saveUmmahPulseConfig,
  subscribeUmmahPulse,
  setUmmahPulseCount,
  subscribeFatwaAdminOverrides,
  saveFatwaAdminOverrides
};

// جسر مركز الختمات الشامل (v92: ختمة السماع + ختمة القراءة + ختمة الحفظ والمراجعة)
window.__TILAWAT_KHATMAH_BRIDGE__ = {
  getReciters: () => RECITERS.slice(),
  openLibraryKhatmah: () => {
    switchTab("library", "khatmah");
  },
  playListeningKhatmah: (reciterId, startSurahId = 1, startTimeSec = 0, direction = "forward") => {
    const rec = RECITERS.find((r) => r.id === reciterId) || RECITERS[0];
    if (!rec) return;
    const ordered = direction === "reverse" ? [...SURAHS].reverse() : [...SURAHS];
    const startIdx = Math.max(0, ordered.findIndex((s) => s[0] === Number(startSurahId)));
    const queue = ordered.map((s) => ({
      trackKey: "surah-" + rec.id + "-" + s[0],
      reciterId: rec.id,
      reciterName: rec.name,
      surahId: s[0],
      title: "سورة " + s[1],
      subtitle: "ختمة السماع • " + rec.name,
      audioUrl: getSurahAudioUrl(s[0], rec),
      filename: rec.name + " - سورة " + s[1] + ".mp3",
      isListeningKhatmah: true
    }));
    playQueue(queue, startIdx, Number(startTimeSec) || 0);
  }
};

// جسر قسم أحبّاؤنا الراحلون (v100)
window.__TILAWAT_MEMORIALS_BRIDGE__ = {
  subscribeMemorials,
  createMemorialItem,
  updateMemorialItem,
  deleteMemorialItem,
  incrementMemorialStat
};

// جسر رسائل ومقترحات المستخدمين للمشرف (v104)
window.__TILAWAT_FEEDBACK_BRIDGE__ = {
  submitUserFeedback,
  subscribeUserFeedback,
  updateFeedbackStatus,
  deleteFeedbackItem
};

// جسر إدارة تلاوات وألبومات القراء للمشرف (v108)
window.__TILAWAT_RECITER_AUDIO_BRIDGE__ = {
  subscribeReciterAudioOverrides,
  saveReciterAudioOverride
};

// جسر تبويب البودكاستات ومجلدات المشرف (v115)
window.__TILAWAT_PODCASTS_BRIDGE__ = {
  subscribePodcastsCatalog,
  savePodcastsCatalog
};


// ================= v116: نظام إبراز القارئ للجميع من المشرف (مزامنة لحظية عبر Firestore) =================


function injectFeaturedReciterStyles() {
  if (document.getElementById("tilawatFeaturedReciterCss")) return;
  const st = document.createElement("style");
  st.id = "tilawatFeaturedReciterCss";
  st.textContent = [
    "/* === بطاقة القارئ المبرز من إدارة تلاوات في الصفحة الرئيسية === */",
    ".feat-rec-spotlight {",
    "  position: relative; overflow: hidden; margin: 14px 0 18px; padding: 18px 20px; border-radius: 22px;",
    "  background: radial-gradient(circle at top left, rgba(224,190,116,0.24), transparent 56%),",
    "    linear-gradient(148deg, color-mix(in srgb, var(--surface) 82%, #0b2d21), var(--surface));",
    "  border: 1.5px solid color-mix(in srgb, var(--gold, #e0be74) 68%, var(--border));",
    "  box-shadow: 0 16px 40px rgba(0,0,0,0.28), inset 0 1px 0 rgba(255,255,255,0.08);",
    "  display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap;",
    "}",
    ".feat-rec-spotlight.hidden { display: none !important; }",
    ".feat-rec-main { display: flex; align-items: center; gap: 15px; flex: 1; min-width: 240px; }",
    ".feat-rec-main .avatar-circle { box-shadow: 0 0 0 3px var(--gold, #e0be74), 0 8px 24px rgba(224,190,116,0.34); }",
    ".feat-rec-eyebrow {",
    "  display: inline-flex; align-items: center; gap: 6px; padding: 3px 11px; border-radius: 999px;",
    "  background: linear-gradient(135deg, #f3d78e, #c19442); color: #071b14;",
    "  font-size: 0.72rem; font-weight: 900; margin-bottom: 6px; box-shadow: 0 4px 12px rgba(224,190,116,0.28);",
    "}",
    ".feat-rec-name { margin: 0; font-family: 'Amiri', serif; font-size: clamp(1.28rem, 3vw, 1.65rem); color: var(--gold, #e0be74); line-height: 1.3; }",
    ".feat-rec-meta { font-size: 0.8rem; color: var(--muted); margin-top: 3px; }",
    ".feat-rec-note { margin: 7px 0 0; font-size: 0.84rem; color: var(--text); line-height: 1.65; max-width: 560px; }",
    ".feat-rec-actions { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }",
    ".feat-rec-play-btn {",
    "  min-height: 40px; padding: 8px 16px; border-radius: 13px; border: none; cursor: pointer;",
    "  background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14;",
    "  font-family: inherit; font-size: 0.84rem; font-weight: 900; display: inline-flex; align-items: center; gap: 6px;",
    "  box-shadow: 0 8px 20px rgba(224,190,116,0.3);",
    "}",
    ".feat-rec-play-btn:active { transform: scale(0.96); }",
    "/* === تمييز كارت القارئ المبرز في كل الصفحات === */",
    ".is-admin-featured {",
    "  border-color: var(--gold, #e0be74) !important;",
    "  box-shadow: 0 0 0 1.5px rgba(224,190,116,0.45), 0 10px 26px rgba(224,190,116,0.16) !important;",
    "  background: linear-gradient(155deg, color-mix(in srgb, var(--surface) 84%, rgba(224,190,116,0.18)), var(--surface)) !important;",
    "}",
    ".feat-pill-badge {",
    "  display: inline-flex; align-items: center; gap: 3px; padding: 2px 8px; border-radius: 999px;",
    "  background: linear-gradient(135deg, #f3d78e, #c19442); color: #061b14;",
    "  font-size: 0.67rem; font-weight: 900; white-space: nowrap;",
    "}",
    ".home-feat-badge {",
    "  position: absolute; top: 7px; right: 7px; z-index: 3; padding: 2px 7px; border-radius: 999px;",
    "  background: linear-gradient(135deg, #f3d78e, #c19442); color: #061b14;",
    "  font-size: 0.65rem; font-weight: 900; box-shadow: 0 4px 10px rgba(0,0,0,0.3);",
    "}",
    ".adm-feat-fab {",
    "  position: absolute; top: 7px; left: 39px; z-index: 4; width: 28px; height: 28px; border-radius: 50%;",
    "  border: 1px solid rgba(224,190,116,0.55); background: rgba(7,25,19,0.88); color: #e0be74;",
    "  font-size: 13px; display: grid; place-items: center; cursor: pointer; backdrop-filter: blur(6px);",
    "}",
    ".adm-feat-fab.is-on { background: linear-gradient(135deg, #f3d78e, #c19442); color: #061b14; border-color: transparent; }",
    ".adm-feat-inline-btn {",
    "  display: inline-flex; align-items: center; gap: 4px; padding: 5px 10px; border-radius: 10px; cursor: pointer;",
    "  font-family: inherit; font-size: 0.74rem; font-weight: 800;",
    "  border: 1px solid rgba(224,190,116,0.5); background: rgba(224,190,116,0.12); color: var(--gold, #e0be74);",
    "}",
    ".adm-feat-inline-btn.is-on { background: linear-gradient(135deg, #f3d78e, #c19442); color: #061b14; border-color: transparent; }"
  ].join("\n");
  document.head.appendChild(st);
}

async function toggleAdminFeaturedReciter(reciterId, editNoteOnly = false) {
  if (!isReciterPhotoAdmin()) return;
  const rec = RECITERS.find((r) => r.id === reciterId);
  if (!rec) return;

  try {
    if (editNoteOnly) {
      const nextNote = prompt("اكتب رسالة قصيرة تظهر للجميع تحت اسم القارئ المبرز (أو اتركها فارغة لاستخدام النبذة):", adminFeaturedReciterNote || "");
      if (nextNote === null) return;
      await saveFeaturedReciter(reciterId, nextNote.trim());
      adminFeaturedReciterId = reciterId;
      adminFeaturedReciterNote = nextNote.trim();
      try { localStorage.setItem(FEATURED_RECITER_CACHE_KEY, JSON.stringify({ reciterId: adminFeaturedReciterId, note: adminFeaturedReciterNote })); } catch {}
      showToast("تم تحديث عبارة إبراز القارئ للجميع ✓");
    } else if (adminFeaturedReciterId === reciterId) {
      await saveFeaturedReciter("", "");
      adminFeaturedReciterId = "";
      adminFeaturedReciterNote = "";
      try { localStorage.setItem(FEATURED_RECITER_CACHE_KEY, JSON.stringify({ reciterId: "", note: "" })); } catch {}
      showToast(`تم إلغاء إبراز ${rec.short} من الواجهة للجميع.`);
    } else {
      await saveFeaturedReciter(reciterId, "");
      adminFeaturedReciterId = reciterId;
      adminFeaturedReciterNote = "";
      try { localStorage.setItem(FEATURED_RECITER_CACHE_KEY, JSON.stringify({ reciterId: reciterId, note: "" })); } catch {}
      showToast(`⭐ تم إبراز ${rec.name} للجميع في الرئيسية ودليل القراء ✓`);
    }
    if (typeof triggerHaptic === "function") triggerHaptic(20);
    renderFeaturedReciterSpotlight();
    renderReciters();
    renderHomePage();
    renderRecitersDirectory();
    if (activeProfileReciterId) openReciterProfile(activeProfileReciterId, false);
  } catch (err) {
    showToast("تعذر حفظ إبراز القارئ — تأكد من تسجيل الدخول بحساب المشرف.");
  }
}
window.toggleAdminFeaturedReciter = toggleAdminFeaturedReciter;

function playFeaturedReciterNow(reciterId) {
  const rec = RECITERS.find((r) => r.id === reciterId);
  if (!rec) return;
  selectedReciterId = rec.id;
  localStorage.setItem("selected_reciter", rec.id);
  const firstSurah = SURAHS.find((s) => isSurahAvailableForReciter(rec, s.id)) || SURAHS[0];
  const availSurahs = SURAHS.filter((s) => isSurahAvailableForReciter(rec, s.id));
  const queueList = (availSurahs.length ? availSurahs : SURAHS).map((s) => ({
    trackKey: `surah-${rec.id}-${s.id}`,
    reciterId: rec.id,
    reciterName: rec.name,
    surahId: s.id,
    title: `سورة ${s.name}`,
    subtitle: `${rec.style} • ${rec.name}`,
    audioUrl: getSurahAudioUrl(s.id, rec),
    filename: `${rec.short}_سورة_${s.name}.mp3`
  }));
  const idx = Math.max(0, queueList.findIndex((t) => t.surahId === firstSurah.id));
  playQueue(queueList, idx);
  renderReciters();
}

function renderFeaturedReciterSpotlight() {
  injectFeaturedReciterStyles();
  const quickHub = document.getElementById("homeQuickHub");
  if (!quickHub) return;
  let box = document.getElementById("homeFeaturedReciterSpotlight");
  if (!box) {
    box = document.createElement("section");
    box.id = "homeFeaturedReciterSpotlight";
    box.className = "feat-rec-spotlight hidden";
    quickHub.insertAdjacentElement("afterend", box);
  }
  const rec = adminFeaturedReciterId ? RECITERS.find((r) => r.id === adminFeaturedReciterId) : null;
  if (!rec) {
    box.classList.add("hidden");
    box.innerHTML = "";
    return;
  }
  const admOn = isReciterPhotoAdmin();
  const noteTxt = adminFeaturedReciterNote || rec.bio || "";
  const sCnt = getReciterSurahCount(rec);

  box.classList.remove("hidden");
  box.innerHTML = `
    <div class="feat-rec-main">
      ${buildAvatarHtml(rec, "avatar-lg")}
      <div style="min-width:0;flex:1;">
        <span class="feat-rec-eyebrow">⭐ قارئ مبرز • اختيار إدارة تلاوات</span>
        <h3 class="feat-rec-name">${escapeSafe(rec.name)}</h3>
        <div class="feat-rec-meta">${escapeSafe(rec.country)} • ${escapeSafe(rec.style)} • ${sCnt >= 114 ? "114 سورة كاملة" : (sCnt + " سورة")}</div>
        ${noteTxt ? `<p class="feat-rec-note">${escapeSafe(noteTxt)}</p>` : ""}
      </div>
    </div>
    <div class="feat-rec-actions">
      <button type="button" class="feat-rec-play-btn" id="featSpotPlayBtn">▶ استمع الآن</button>
      <button type="button" class="btn-outline" id="featSpotProfileBtn">عرض التلاوات ←</button>
      ${admOn ? `<button type="button" class="adm-feat-inline-btn" id="featSpotEditNoteBtn" title="تعديل رسالة الإبراز">✏️ عبارة</button>` : ""}
      ${admOn ? `<button type="button" class="adm-feat-inline-btn" id="featSpotClearBtn" title="إلغاء إبراز هذا القارئ">✕ إلغاء الإبراز</button>` : ""}
    </div>`;

  document.getElementById("featSpotPlayBtn").onclick = () => playFeaturedReciterNow(rec.id);
  document.getElementById("featSpotProfileBtn").onclick = () => {
    switchTab("reciters");
    openReciterProfile(rec.id);
  };
  document.getElementById("featSpotEditNoteBtn")?.addEventListener("click", () => toggleAdminFeaturedReciter(rec.id, true));
  document.getElementById("featSpotClearBtn")?.addEventListener("click", () => toggleAdminFeaturedReciter(rec.id, false));
}

// مزامنة القارئ المبرز من المشرف لحظياً لجميع المستخدمين
setTimeout(() => {
  try {
    if (typeof subscribeFeaturedReciter === "function") {
      subscribeFeaturedReciter((data) => {
        adminFeaturedReciterId = String(data?.reciterId || "").trim();
        adminFeaturedReciterNote = String(data?.note || "").trim();
        try {
          localStorage.setItem(
            FEATURED_RECITER_CACHE_KEY,
            JSON.stringify({ reciterId: adminFeaturedReciterId, note: adminFeaturedReciterNote })
          );
        } catch {}
        renderFeaturedReciterSpotlight();
        renderReciters();
        renderHomePage();
        renderRecitersDirectory();
        if (activeProfileReciterId) openReciterProfile(activeProfileReciterId, false);
      });
    }
  } catch {}
}, 120);


// جسر تشغيل القوائم المخصصة (الأناشيد والابتهالات v179) داخل مشغّل تلاوات العائم
window.__TILAWAT_CUSTOM_PLAYER__ = { playQueue };

// جسر نغمات المنبّه وأصوات الإشعارات السحابية للمشرف (v131)
window.__TILAWAT_ALARM_SOUNDS_BRIDGE__ = {
  subscribeAlarmSounds,
  saveAlarmSounds
};
