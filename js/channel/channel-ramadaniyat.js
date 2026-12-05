// js/channel/channel-ramadaniyat.js — محرك سلسلة رمضانيات تلاوات اليومية
(function () {
  "use strict";

  // جدول تلاوات رمضان اليومية (يمكنك كتابة أي قارئ وأي رابط خارجي MP3 أو Cloudinary)
  const RAMADAN_SCHEDULE = [
    {
      dayNum: 1,
      hijriDate: "1 رمضان 1448 هـ",
      gregDate: "الخميس 18 فبراير 2027",
      releaseTime: "05:30 م", // وقت الإطلاق أو بعد العصر/المغرب
      reciterName: "الشيخ محمد رفعت",
      surahName: "سورة مريم والطارق",
      note: "افتتاحية الشهر الفضيل • تسجيل إذاعي نادر",
      audioUrl: "https://server14.mp3quran.net/refat/019.mp3"
    },
    {
      dayNum: 2,
      hijriDate: "2 رمضان 1448 هـ",
      gregDate: "الجمعة 19 فبراير 2027",
      releaseTime: "09:00 م",
      reciterName: "القارئ أحمد كاسب",
      surahName: "سورة الكهف كاملة",
      note: "ليلة الجمعة • خاشعة جداً",
      audioUrl: "https://archive.org/download/ahmed-kaseb-quran/018.mp3"
    },
    {
      dayNum: 3,
      hijriDate: "3 رمضان 1448 هـ",
      gregDate: "السبت 20 فبراير 2027",
      releaseTime: "08:30 م",
      reciterName: "الشيخ علي جابر",
      surahName: "سورة طه (تراويح الحرم المكي)",
      note: "نوادر الحرم المكي الشريف لعام 1407 هـ",
      audioUrl: "https://server11.mp3quran.net/a_jbr/020.mp3"
    },
    {
      dayNum: 4,
      hijriDate: "4 رمضان 1448 هـ",
      gregDate: "الأحد 21 فبراير 2027",
      releaseTime: "06:00 م",
      reciterName: "الشيخ محمد عبادة",
      surahName: "سورة الواقعة والرحمن",
      note: "سكينة ما قبل الإفطار",
      audioUrl: "https://archive.org/download/z02402xxxxxxxxxxx/056.mp3"
    }
    // يمكنك إضافة باقي أيام الشهر حتى اليوم 30 بنفس الطريقة
  ];

  function getTodayRamadanItem() {
    // جلب التلاوة المناسبة لليوم تلقائياً، أو إرجاع أول عنصر كنموذج
    const now = new Date();
    // يمكنك ربطها بحساب رقم يوم رمضان تلقائياً:
    return RAMADAN_SCHEDULE[0];
  }

  function injectRamadanStyles() {
    if (document.getElementById("ramadaniyatCss")) return;
    const st = document.createElement("style");
    st.id = "ramadaniyatCss";
    st.textContent = `
      .ramadan-card-banner {
        position: fixed;
        bottom: clamp(52px, 7vh, 70px);
        right: clamp(14px, 3vw, 32px);
        z-index: 35;
        width: min(340px, 86vw);
        background: linear-gradient(145deg, rgba(15, 38, 28, 0.95), rgba(6, 18, 13, 0.98));
        border: 1.5px solid #e0be74;
        border-radius: 18px;
        padding: 12px 14px;
        box-shadow: 0 14px 40px rgba(0, 0, 0, 0.65), 0 0 20px rgba(224, 190, 116, 0.2);
        backdrop-filter: blur(14px);
        display: flex;
        flex-direction: column;
        gap: 8px;
        animation: ramadanSlideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1);
      }
      @keyframes ramadanSlideUp {
        from { transform: translateY(30px); opacity: 0; }
        to   { transform: translateY(0); opacity: 1; }
      }
      .ramadan-top-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
      }
      .ramadan-badge {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 3px 10px;
        border-radius: 999px;
        background: linear-gradient(135deg, #eccd82, #c19442);
        color: #061811;
        font-size: 11px;
        font-weight: 800;
      }
      .ramadan-dates {
        font-size: 11px;
        color: #e0be74;
        line-height: 1.4;
      }
      .ramadan-meta-time {
        font-size: 10px;
        color: rgba(247, 243, 232, 0.7);
        direction: rtl;
      }
      .ramadan-reciter-title {
        font-family: "Amiri", serif;
        font-size: 17px;
        color: #fffdf5;
        font-weight: 700;
        line-height: 1.3;
      }
      .ramadan-surah-sub {
        font-size: 12px;
        color: #6ee7b7;
        font-weight: 600;
      }
      .ramadan-play-btn {
        width: 100%;
        padding: 8px;
        border: none;
        border-radius: 10px;
        background: linear-gradient(135deg, #10b981, #059669);
        color: #fff;
        font-family: inherit;
        font-size: 12.5px;
        font-weight: 700;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        transition: transform 0.15s ease;
      }
      .ramadan-play-btn:active { transform: scale(0.97); }
    `;
    document.head.appendChild(st);
  }

  function mountRamadanUI() {
    const item = getTodayRamadanItem();
    if (!item) return;
    injectRamadanStyles();

    if (document.getElementById("ramadanCardBanner")) return;
    const card = document.createElement("div");
    card.id = "ramadanCardBanner";
    card.className = "ramadan-card-banner";
    card.innerHTML = `
      <div class="ramadan-top-row">
        <span class="ramadan-badge">🌙 رمضانيات تلاوات</span>
        <button type="button" id="closeRamadanCard" style="background:none; border:none; color:rgba(247,243,232,0.6); cursor:pointer; font-size:14px;">✕</button>
      </div>

      <div class="ramadan-dates">
        <strong>${item.hijriDate}</strong> • <span>${item.gregDate}</span>
      </div>
      <div class="ramadan-meta-time">⏰ موعد النشر اليومي: ${item.releaseTime}</div>

      <div>
        <div class="ramadan-reciter-title">${item.reciterName}</div>
        <div class="ramadan-surah-sub">📖 ${item.surahName}</div>
        <div style="font-size:10.5px; color:rgba(247,243,232,0.65); margin-top:2px;">${item.note}</div>
      </div>

      <button type="button" class="ramadan-play-btn" id="btnPlayRamadanToday">
        ▶ استماع لتلاوة اليوم الرمضانية
      </button>
    `;

    document.body.appendChild(card);

    document.getElementById("closeRamadanCard").addEventListener("click", () => {
      card.classList.add("hidden");
    });

    document.getElementById("btnPlayRamadanToday").addEventListener("click", () => {
      const audioEl = document.getElementById("tvAudio") || new Audio();
      audioEl.src = item.audioUrl;
      audioEl.play().catch(() => {});
      window.TilawatChannelBridge?.notify?.(`🌙 جاري تشغيل تلاوة ${item.hijriDate} — ${item.reciterName}`);
    });
  }

  window.TilawatRamadaniyat = {
    getSchedule: () => RAMADAN_SCHEDULE,
    show: mountRamadanUI
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountRamadanUI);
  } else {
    mountRamadanUI();
  }
})();