<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover, user-scalable=no" />
  <meta name="theme-color" content="#0b241c" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
  <title>المصحف الشريف | منصة تلاوات</title>
  <link rel="icon" type="image/jpeg" href="ahm.jpg" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Amiri+Quran&family=Amiri:wght@400;700&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    :root {
      --ui-bg: #071510;
      --ui-bg2: #0d231b;
      --ui-glass: linear-gradient(135deg, rgba(11, 36, 28, 0.95) 0%, rgba(7, 21, 16, 0.97) 100%);
      --ui-card: rgba(255, 255, 255, 0.055);
      --ui-border: rgba(224, 190, 116, 0.26);
      --gold: #e0be74;
      --gold-deep: #b88b3a;
      --green: #6fbf73;
      --ui-text: #f7f3e8;
      --ui-muted: rgba(247, 243, 232, 0.64);
      --danger: #f87171;

      --mushaf-bg: #fbf6ea;
      --mushaf-bg-edge: #f0e4ca;
      --mushaf-text: #1a1008;
      --mushaf-border: #c9a259;
      --mushaf-accent: #7a561c;
      --mushaf-frame-bg: rgba(255, 253, 247, 0.56);
      --font-scale: 1;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      -webkit-tap-highlight-color: transparent;
    }

    /* Custom sleek dark-gold scrollbars across desktop & mobile */
    * {
      scrollbar-width: thin;
      scrollbar-color: rgba(224, 190, 116, 0.38) transparent;
    }
    ::-webkit-scrollbar {
      width: 6px;
      height: 6px;
    }
    ::-webkit-scrollbar-track {
      background: transparent;
    }
    ::-webkit-scrollbar-thumb {
      background: rgba(224, 190, 116, 0.34);
      border-radius: 999px;
    }
    ::-webkit-scrollbar-thumb:hover {
      background: rgba(224, 190, 116, 0.6);
    }

    html, body {
      width: 100%;
      height: 100%;
      overflow: hidden;
      font-family: "IBM Plex Sans Arabic", "Amiri", serif;
      background: var(--mushaf-bg);
      color: var(--ui-text);
      overscroll-behavior: none;
    }

    .hidden { display: none !important; }

    /* ================= FULLSCREEN MUSHAF SHELL ================= */
    .mushaf-app {
      position: fixed;
      inset: 0;
      display: flex;
      flex-direction: column;
      background: var(--mushaf-bg);
      overflow: hidden;
    }

    /* ================= FLOATING TOP GLASS BAR ================= */
    .mushaf-top-controls {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      z-index: 60;
      background: var(--ui-glass);
      backdrop-filter: blur(20px) saturate(160%);
      -webkit-backdrop-filter: blur(20px) saturate(160%);
      border-bottom: 1px solid var(--ui-border);
      box-shadow: 0 12px 34px rgba(0, 0, 0, 0.36);
      transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.25s ease;
      padding-top: env(safe-area-inset-top, 0px);
    }

    .controls-hidden .mushaf-top-controls {
      transform: translateY(-108%);
      opacity: 0;
      pointer-events: none;
    }

    .surah-header {
      max-width: 820px;
      margin: 0 auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 9px 14px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.07);
    }

    .header-title-wrap {
      flex: 1;
      text-align: center;
      min-width: 0;
      cursor: pointer;
      padding: 2px 8px;
      border-radius: 10px;
      transition: background 0.16s ease;
    }

    .header-title-wrap:hover {
      background: rgba(255, 255, 255, 0.06);
    }

    .header-title-wrap h1 {
      font-family: "Amiri", serif;
      font-size: 19px;
      font-weight: 700;
      color: var(--gold);
      line-height: 1.2;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .header-title-sub {
      font-size: 11px;
      color: var(--ui-muted);
      margin-top: 1px;
    }

    .ctrl-round-btn {
      width: 38px;
      height: 38px;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.12);
      background: rgba(255, 255, 255, 0.06);
      color: var(--ui-text);
      font-size: 15px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      text-decoration: none;
      transition: background 0.16s ease, border-color 0.16s ease, transform 0.12s ease, color 0.16s ease;
    }

    .ctrl-round-btn svg {
      width: 18px;
      height: 18px;
    }

    .ctrl-round-btn:hover {
      background: rgba(224, 190, 116, 0.16);
      border-color: var(--gold);
      color: var(--gold);
    }

    .ctrl-round-btn:active { transform: scale(0.92); }

    .ctrl-round-btn.has-bookmark {
      background: rgba(224, 190, 116, 0.18);
      border-color: rgba(224, 190, 116, 0.65);
      color: var(--gold);
    }

    /* AUDIO BAR */
    .audio-bar {
      max-width: 820px;
      margin: 0 auto;
      padding: 8px 14px 10px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .audio-bar-row {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .play-btn {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      border: none;
      background: linear-gradient(145deg, #eccd82 0%, #c19442 100%);
      color: #081913;
      cursor: pointer;
      display: inline-grid;
      place-items: center;
      flex-shrink: 0;
      box-shadow: 0 5px 16px rgba(212, 175, 100, 0.34);
      transition: transform 0.16s cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .play-btn svg {
      width: 18px;
      height: 18px;
    }

    .play-btn:active { transform: scale(0.9); }

    .audio-info {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .reciter-select {
      width: 100%;
      max-width: 260px;
      background: rgba(255, 255, 255, 0.07);
      color: var(--ui-text);
      border: 1px solid var(--ui-border);
      border-radius: 10px;
      padding: 5px 10px;
      font-family: inherit;
      font-size: 12px;
      font-weight: 500;
      outline: none;
    }

    .reciter-select option {
      background: #0d231b;
      color: #f7f3e8;
    }

    .audio-status {
      font-size: 11px;
      color: var(--ui-muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .seekbar-wrap {
      display: flex;
      align-items: center;
      gap: 8px;
      direction: ltr;
    }

    .time-txt {
      font-size: 10.5px;
      font-family: monospace;
      font-variant-numeric: tabular-nums;
      color: var(--ui-muted);
      min-width: 36px;
      text-align: center;
    }

    #audioSeekbar {
      flex: 1;
      accent-color: var(--gold);
      cursor: pointer;
      height: 4px;
    }

    /* ================= MUSHAF ILLUMINATED PAGES VIEWPORT ================= */
    .mushaf-pages-wrap {
      position: absolute;
      inset: 0;
      z-index: 1;
      overflow: hidden;
      background: radial-gradient(circle at center, var(--mushaf-bg) 45%, var(--mushaf-bg-edge) 100%);
    }

    .mushaf-slider {
      display: flex;
      flex-direction: row;
      overflow-x: auto;
      overflow-y: hidden;
      scroll-snap-type: x mandatory;
      -webkit-overflow-scrolling: touch;
      width: 100%;
      height: 100%;
      scrollbar-width: none;
    }

    .mushaf-slider::-webkit-scrollbar { display: none; }

    .mushaf-slider.vscroll-mode {
      flex-direction: column !important;
      overflow-x: hidden !important;
      overflow-y: auto !important;
      scroll-snap-type: none !important;
    }

    .mushaf-page {
      position: relative;
      flex: 0 0 100vw;
      width: 100vw;
      height: 100%;
      padding: calc(10px + env(safe-area-inset-top, 0px)) 10px calc(12px + env(safe-area-inset-bottom, 0px));
      display: flex;
      align-items: stretch;
      justify-content: center;
      overflow: hidden;
      scroll-snap-align: start;
      scroll-snap-stop: always;
      background: radial-gradient(circle at center, var(--mushaf-bg) 50%, var(--mushaf-bg-edge) 100%);
      color: var(--mushaf-text);
    }

    .mushaf-slider.vscroll-mode .mushaf-page {
      flex: 0 0 auto;
      width: 100%;
      height: auto;
      min-height: 94vh;
      padding-bottom: 18px;
    }

    /* ORNAMENTAL DOUBLE-BORDER MUSHAF FRAME */
    .mushaf-page-frame {
      position: relative;
      width: 100%;
      max-width: 650px;
      height: 100%;
      margin: 0 auto;
      padding: 8px 10px 30px;
      border-radius: 16px;
      border: 1.8px solid color-mix(in srgb, var(--mushaf-border) 78%, transparent);
      background: var(--mushaf-frame-bg);
      box-shadow:
        inset 0 0 0 4px transparent,
        inset 0 0 0 5px color-mix(in srgb, var(--mushaf-border) 34%, transparent),
        0 12px 34px rgba(0, 0, 0, 0.08);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
    }

    .frame-corner {
      position: absolute;
      width: 20px;
      height: 20px;
      pointer-events: none;
      color: var(--mushaf-border);
      opacity: 0.78;
    }
    .frame-corner.tl { top: 4px; left: 4px; }
    .frame-corner.tr { top: 4px; right: 4px; transform: scaleX(-1); }
    .frame-corner.bl { bottom: 4px; left: 4px; transform: scaleY(-1); }
    .frame-corner.br { bottom: 4px; right: 4px; transform: scale(-1); }

    .page-ribbon {
      position: absolute;
      top: 0;
      left: 24px;
      width: 20px;
      height: 36px;
      background: linear-gradient(180deg, #dc2626 0%, #991b1b 100%);
      clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 76%, 0 100%);
      box-shadow: 0 3px 10px rgba(185, 28, 28, 0.4);
      z-index: 5;
      pointer-events: none;
    }

    .page-top-meta {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 2px 12px 6px;
      font-family: "Amiri", serif;
      font-size: 13.5px;
      font-weight: 700;
      color: var(--mushaf-accent);
      border-bottom: 1px solid color-mix(in srgb, var(--mushaf-border) 42%, transparent);
      margin-bottom: 4px;
      flex-shrink: 0;
    }

    .page-lines-box {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      width: 100%;
      overflow: hidden;
      padding: 2px 2px 6px;
    }

    .page-lines-box.special-center {
      justify-content: center;
      gap: 8px;
    }

    .qcf-line-row {
      display: flex;
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      min-height: calc(100% / 15);
      padding: 0 4px;
      white-space: nowrap;
    }

    .qcf-line-row.center-line {
      justify-content: center;
      gap: 7px;
    }

    .qcf-word {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      border-radius: 5px;
      padding: 0 1px;
      color: var(--mushaf-text);
      line-height: 1.32;
      user-select: none;
      -webkit-user-select: none;
      text-rendering: optimizeLegibility;
      -webkit-font-smoothing: antialiased;
      transition: background 0.16s ease, box-shadow 0.16s ease;
    }

    .qcf-word.selected {
      background: rgba(76, 175, 80, 0.26) !important;
    }

    .qcf-word.playing {
      background: rgba(212, 175, 55, 0.42) !important;
      box-shadow: 0 0 0 1px rgba(212, 175, 55, 0.55);
    }

    .qcf-word.bookmarked {
      background: rgba(185, 28, 28, 0.16) !important;
      border-bottom: 2px solid #dc2626;
    }

    .qcf-word.flash {
      background: rgba(212, 175, 55, 0.52) !important;
      animation: ayahGlowPulse 0.85s ease-in-out 3;
    }

    @keyframes ayahGlowPulse {
      0%, 100% { background: rgba(212, 175, 55, 0.25); }
      50% { background: rgba(212, 175, 55, 0.62); }
    }

    /* ILLUMINATED SURAH HEADER BANNER */
    .surah-banner-wrap {
      position: relative;
      width: 100%;
      height: 44px;
      margin: 2px 0;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .surah-banner-svg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
    }

    .surah-banner-title {
      position: relative;
      z-index: 2;
      font-family: "Amiri Quran", "Amiri", serif;
      font-size: clamp(15px, 2.4vh, 19px);
      font-weight: 700;
      color: var(--mushaf-accent);
      padding: 0 18px;
    }

    .bismillah-line {
      text-align: center;
      font-family: "Amiri Quran", "Amiri", serif;
      font-size: clamp(18px, 3vh, 24px);
      color: var(--mushaf-accent);
      line-height: 1.3;
      margin: 2px 0 4px;
      flex-shrink: 0;
    }

    .page-bottom-badge {
      position: absolute;
      bottom: 5px;
      left: 0;
      right: 0;
      display: flex;
      justify-content: center;
      pointer-events: none;
    }

    .page-num-cartouche {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      padding: 2px 18px;
      border-radius: 999px;
      background: color-mix(in srgb, var(--mushaf-border) 16%, var(--mushaf-bg));
      border: 1px solid color-mix(in srgb, var(--mushaf-border) 72%, transparent);
      color: var(--mushaf-accent);
      font-size: 12px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
    }

    .page-num-cartouche svg {
      width: 11px;
      height: 11px;
      color: var(--mushaf-border);
    }


    .page-lines-box.fallback-text-mode {
      justify-content: flex-start;
      overflow-y: auto;
      gap: 6px;
      padding: 6px 8px;
    }
    .page-lines-box.fallback-text-mode .qcf-line-row {
      white-space: normal;
      flex-wrap: wrap;
      justify-content: flex-start;
      gap: 4px 5px;
      min-height: auto;
    }
    .page-lines-box.fallback-text-mode .qcf-word {
      line-height: 1.95;
    }

    .page-loading-box {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 10px;
      color: var(--mushaf-accent);
      font-family: "Amiri", serif;
      font-size: 17px;
    }

    /* ================= BOTTOM FLOATING GLASS DOCK ================= */
    .mushaf-jump-bar {
      position: absolute;
      bottom: 12px;
      left: 50%;
      transform: translateX(-50%);
      width: min(620px, calc(100% - 20px));
      z-index: 60;
      background: var(--ui-glass);
      backdrop-filter: blur(20px) saturate(160%);
      -webkit-backdrop-filter: blur(20px) saturate(160%);
      border: 1px solid var(--ui-border);
      border-radius: 22px;
      box-shadow: 0 16px 42px rgba(0, 0, 0, 0.45);
      padding: 10px 14px calc(10px + env(safe-area-inset-bottom, 0px));
      display: flex;
      flex-direction: column;
      gap: 8px;
      transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.25s ease;
    }

.controls-hidden .mushaf-jump-bar,
    .controls-hidden .autoscroll-bar,
    .controls-hidden .hifz-bar {
      transform: translateX(-50%) translateY(170%) !important;
      opacity: 0 !important;
      pointer-events: none !important;
    }

    /* زر عائم أنيق لإظهار أدوات التسميع أثناء ملء الشاشة */
    .hifz-floating-trigger {
      position: fixed;
      bottom: calc(14px + env(safe-area-inset-bottom, 0px));
      left: 50%;
      transform: translateX(-50%);
      z-index: 75;
      background: linear-gradient(135deg, #eccd82, #c19442);
      color: #081913;
      border: none;
      padding: 7px 18px;
      border-radius: 999px;
      font-family: inherit;
      font-size: 12px;
      font-weight: 700;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45);
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: transform 0.16s ease;
    }
    .hifz-floating-trigger:active { transform: translateX(-50%) scale(0.94); }

    .page-bubble {
      position: absolute;
      bottom: calc(100% + 10px);
      left: 50%;
      transform: translateX(-50%);
      background: linear-gradient(135deg, #eccd82, #c19442);
      color: #081913;
      padding: 6px 18px;
      border-radius: 999px;
      font-size: 13.5px;
      font-weight: 700;
      white-space: nowrap;
      box-shadow: 0 6px 20px rgba(0, 0, 0, 0.45);
    }

    .jump-slider-row {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .jump-edge-num {
      font-size: 11px;
      color: var(--ui-muted);
      font-variant-numeric: tabular-nums;
      min-width: 24px;
      text-align: center;
    }

    #mushafJumpSlider {
      flex: 1;
      accent-color: var(--gold);
      cursor: pointer;
      height: 5px;
    }

    .jump-actions-row {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 6px;
    }

    .jump-tool-btn {
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.1);
      color: var(--ui-text);
      padding: 7px 6px;
      border-radius: 12px;
      font-family: inherit;
      font-size: 11.5px;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      transition: background 0.16s ease, border-color 0.16s ease, color 0.16s ease;
    }

    .jump-tool-btn svg {
      width: 15px;
      height: 15px;
      color: var(--gold);
      flex-shrink: 0;
    }

    .jump-tool-btn:hover {
      background: rgba(224, 190, 116, 0.14);
      border-color: rgba(224, 190, 116, 0.45);
    }

    .jump-tool-btn.primary {
      background: rgba(224, 190, 116, 0.18);
      border-color: rgba(224, 190, 116, 0.55);
      color: var(--gold);
    }

    .clear-sel-btn {
      width: 100%;
      padding: 7px 14px;
      background: rgba(248, 113, 113, 0.16);
      border: 1px solid rgba(248, 113, 113, 0.65);
      color: #fca5a5;
      border-radius: 999px;
      font-family: inherit;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
    }

    .autoscroll-bar {
      position: absolute;
      bottom: calc(122px + env(safe-area-inset-bottom, 0px));
      left: 50%;
      transform: translateX(-50%);
      width: min(500px, calc(100% - 24px));
      z-index: 65;
      display: flex;
      align-items: center;
      gap: 10px;
      background: var(--ui-glass);
      border: 1px solid var(--gold);
      padding: 8px 14px;
      border-radius: 16px;
      backdrop-filter: blur(16px);
      box-shadow: 0 10px 28px rgba(0, 0, 0, 0.48);
      transition: transform 0.25s ease, opacity 0.25s ease;
    }

    .picking-banner {
      position: absolute;
      top: calc(124px + env(safe-area-inset-top, 0px));
      left: 12px;
      right: 12px;
      max-width: 480px;
      margin: 0 auto;
      z-index: 64;
      background: var(--ui-glass);
      border: 1px solid var(--gold);
      border-radius: 14px;
      padding: 10px 14px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      font-size: 12px;
      color: var(--gold);
      box-shadow: 0 10px 28px rgba(0, 0, 0, 0.48);
    }

    /* ================= MODALS & SHEETS ================= */
    .modal-backdrop {
      position: fixed;
      inset: 0;
      z-index: 200;
      background: rgba(4, 12, 9, 0.72);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      display: flex;
      align-items: flex-end;
      justify-content: center;
    }

    .modal-backdrop.center-modal {
      align-items: center;
      padding: 16px;
    }

    .sheet-card {
      width: 100%;
      max-width: 560px;
      max-height: 86vh;
      background: linear-gradient(165deg, #0f2920 0%, #071510 100%);
      border: 1px solid var(--ui-border);
      border-bottom: none;
      border-radius: 26px 26px 0 0;
      padding: 14px 16px calc(20px + env(safe-area-inset-bottom, 0px));
      display: flex;
      flex-direction: column;
      gap: 12px;
      overflow: hidden;
      box-shadow: 0 -16px 48px rgba(0, 0, 0, 0.55);
      animation: slideUp 0.24s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .center-modal .sheet-card {
      border-bottom: 1px solid var(--ui-border);
      border-radius: 22px;
      max-width: 440px;
    }

    @keyframes slideUp {
      from { transform: translateY(32px); opacity: 0; }
      to { transform: translateY(0); opacity: 1; }
    }

    .sheet-handle {
      width: 44px;
      height: 4px;
      border-radius: 99px;
      background: rgba(255, 255, 255, 0.22);
      margin: 0 auto;
    }

    .sheet-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding-bottom: 10px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }

    .sheet-head-title {
      display: flex;
      align-items: center;
      gap: 9px;
    }

    .sheet-head-title svg {
      width: 20px;
      height: 20px;
      color: var(--gold);
      flex-shrink: 0;
    }

    .sheet-head h3 {
      font-family: "Amiri", serif;
      font-size: 18px;
      color: var(--gold);
    }

    .sheet-scroll {
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding-left: 4px;
    }

    .ayah-preview-box {
      font-family: "Amiri Quran", "Amiri", serif;
      font-size: 19px;
      line-height: 2;
      text-align: center;
      color: var(--ui-text);
      background: rgba(0, 0, 0, 0.28);
      border: 1px solid rgba(224, 190, 116, 0.2);
      border-right: 3px solid var(--gold);
      border-radius: 14px;
      padding: 12px 14px;
      max-height: 118px;
      overflow-y: auto;
    }

    .sheet-action-btn {
      width: 100%;
      padding: 12px 14px;
      border-radius: 13px;
      border: 1px solid rgba(255, 255, 255, 0.08);
      background: rgba(255, 255, 255, 0.05);
      color: var(--ui-text);
      font-family: inherit;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 11px;
      text-align: right;
      transition: background 0.15s ease, border-color 0.15s ease;
    }

    .sheet-action-btn svg {
      width: 19px;
      height: 19px;
      color: var(--gold);
      flex-shrink: 0;
    }

    .sheet-action-btn:hover {
      background: rgba(224, 190, 116, 0.12);
      border-color: rgba(224, 190, 116, 0.35);
    }

    .sheet-action-btn.danger {
      color: var(--danger);
      border-color: rgba(248, 113, 113, 0.35);
      background: transparent;
      justify-content: center;
    }

    /* ================= PRO SEARCH & INDEX UI ================= */
    .search-input-wrap {
      position: relative;
      display: flex;
      align-items: center;
    }

    .search-input-icon {
      position: absolute;
      right: 13px;
      width: 17px;
      height: 17px;
      color: var(--gold);
      pointer-events: none;
    }

    .search-input {
      width: 100%;
      padding: 11px 40px 11px 38px;
      border-radius: 14px;
      border: 1px solid var(--ui-border);
      background: rgba(0, 0, 0, 0.32);
      color: var(--ui-text);
      font-family: inherit;
      font-size: 14px;
      outline: none;
      transition: border-color 0.16s ease, box-shadow 0.16s ease;
    }

    .search-input:focus {
      border-color: var(--gold);
      box-shadow: 0 0 0 3px rgba(224, 190, 116, 0.14);
    }

    .search-clear-btn {
      position: absolute;
      left: 8px;
      width: 26px;
      height: 26px;
      border-radius: 50%;
      border: none;
      background: rgba(255, 255, 255, 0.1);
      color: var(--ui-muted);
      cursor: pointer;
      display: inline-grid;
      place-items: center;
      font-size: 12px;
    }

    /* Clean 2-tab segmented switch (Surahs / Juz) */
    .segmented-switch {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 4px;
      padding: 4px;
      border-radius: 13px;
      background: rgba(0, 0, 0, 0.28);
      border: 1px solid rgba(255, 255, 255, 0.08);
    }

    .seg-tab-btn {
      border: none;
      border-radius: 10px;
      padding: 8px 10px;
      background: transparent;
      color: var(--ui-muted);
      font-family: inherit;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      transition: background 0.16s ease, color 0.16s ease;
    }

    .seg-tab-btn svg {
      width: 15px;
      height: 15px;
    }

    .seg-tab-btn.active {
      background: linear-gradient(135deg, #eccd82, #c19442);
      color: #081913;
    }

    .search-group-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 6px 4px 2px;
      font-size: 12px;
      font-weight: 700;
      color: var(--gold);
    }

    .search-count-pill {
      font-size: 11px;
      padding: 2px 10px;
      border-radius: 999px;
      background: rgba(224, 190, 116, 0.16);
      border: 1px solid rgba(224, 190, 116, 0.35);
      color: var(--gold);
    }

    .surah-row-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 12px;
      border-radius: 14px;
      border: 1px solid rgba(255, 255, 255, 0.07);
      background: rgba(255, 255, 255, 0.04);
      cursor: pointer;
      transition: border-color 0.15s ease, background 0.15s ease, transform 0.12s ease;
    }

    .surah-row-item:hover {
      border-color: rgba(224, 190, 116, 0.55);
      background: rgba(224, 190, 116, 0.08);
    }

    .surah-row-item:active { transform: scale(0.99); }

    /* Islamic 8-point star SVG medallion for Surah/Juz numbers */
    .rub-star-badge {
      position: relative;
      width: 40px;
      height: 40px;
      display: grid;
      place-items: center;
      flex-shrink: 0;
      color: var(--gold);
    }

    .rub-star-badge svg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
    }

    .rub-star-badge span {
      position: relative;
      z-index: 2;
      font-size: 12px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      color: var(--ui-text);
    }

    .surah-page-pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 4px 10px;
      border-radius: 999px;
      background: rgba(224, 190, 116, 0.12);
      border: 1px solid rgba(224, 190, 116, 0.28);
      color: var(--gold);
      font-size: 11.5px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }

    .surah-type-meta {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 11px;
      color: var(--ui-muted);
      margin-top: 2px;
    }

    .surah-type-meta svg {
      width: 13px;
      height: 13px;
      color: var(--gold);
      opacity: 0.8;
    }

    .ayah-search-card {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding: 13px 14px;
      border-radius: 14px;
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-right: 3px solid var(--gold);
      background: rgba(255, 255, 255, 0.04);
      cursor: pointer;
      transition: border-color 0.15s ease, background 0.15s ease;
    }

    .ayah-search-card:hover {
      background: rgba(224, 190, 116, 0.09);
      border-color: rgba(224, 190, 116, 0.5);
    }

    .ayah-search-text {
      font-family: "Amiri Quran", "Amiri", serif;
      font-size: 18px;
      line-height: 2;
      color: var(--ui-text);
    }

    .ayah-search-text mark {
      background: rgba(224, 190, 116, 0.28);
      color: #ffe39b;
      padding: 0 4px;
      border-radius: 5px;
    }

    .ayah-search-foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 11.5px;
      color: var(--gold);
    }

    .pills-row {
      display: flex;
      gap: 6px;
      overflow-x: auto;
      scrollbar-width: none;
      padding-bottom: 2px;
    }
    .pills-row::-webkit-scrollbar { display: none; }

    .pill-btn {
      flex-shrink: 0;
      padding: 6px 14px;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.12);
      background: rgba(255, 255, 255, 0.05);
      color: var(--ui-muted);
      font-family: inherit;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }

    .pill-btn.active {
      background: linear-gradient(135deg, #eccd82, #c19442);
      color: #081913;
      border-color: transparent;
    }

    .themes-grid-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
    }

    .theme-option-btn {
      width: 100%;
      padding: 11px 10px;
      border-radius: 14px;
      font-family: inherit;
      font-size: 12.5px;
      font-weight: 700;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 3px;
      text-align: right;
    }

    .scale-box {
      background: rgba(0, 0, 0, 0.24);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 14px;
      padding: 10px 12px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .tafsir-text-body {
      font-family: "Amiri", serif;
      font-size: 17.5px;
      line-height: 2.05;
      color: var(--ui-text);
      text-align: justify;
      padding: 6px 4px;
    }

    .sheet-footer-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding-top: 8px;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
    }

    .repeat-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 8px;
    }

    .repeat-chip {
      padding: 10px 6px;
      border-radius: 12px;
      border: 1px solid var(--ui-border);
      background: var(--ui-card);
      color: var(--ui-text);
      font-family: inherit;
      font-size: 14px;
      font-weight: 700;
      cursor: pointer;
      text-align: center;
    }

    .repeat-chip.active {
      background: linear-gradient(135deg, #eccd82, #c19442);
      color: #081913;
      border-color: transparent;
    }

    .primary-cta {
      width: 100%;
      padding: 12px;
      border: none;
      border-radius: 14px;
      background: linear-gradient(135deg, #eccd82, #c19442);
      color: #081913;
      font-family: inherit;
      font-size: 14px;
      font-weight: 700;
      cursor: pointer;
    }

    .toast {
      position: fixed;
      top: calc(16px + env(safe-area-inset-top, 0px));
      left: 50%;
      transform: translateX(-50%);
      z-index: 999;
      background: rgba(11, 36, 28, 0.96);
      color: var(--gold);
      border: 1px solid var(--gold);
      padding: 9px 18px;
      border-radius: 999px;
      font-size: 13px;
      font-weight: 600;
      box-shadow: 0 10px 28px rgba(0, 0, 0, 0.5);
      max-width: 90vw;
      text-align: center;
    }

    .offline-progress-track {
      width: 100%;
      height: 8px;
      border-radius: 99px;
      background: rgba(255, 255, 255, 0.1);
      overflow: hidden;
    }

    .offline-progress-fill {
      height: 100%;
      width: 0%;
      background: linear-gradient(90deg, #6fbf73, #e0be74);
      transition: width 0.2s ease;
    }

    @media (max-width: 520px) {
      .mushaf-page {
        padding: calc(6px + env(safe-area-inset-top, 0px)) 6px calc(8px + env(safe-area-inset-bottom, 0px));
      }
      .mushaf-page-frame {
        padding: 6px 7px 26px;
        border-radius: 12px;
      }
      .mushaf-jump-bar {
        bottom: 8px;
        width: calc(100% - 14px);
        border-radius: 18px;
      }
      .jump-tool-btn {
        font-size: 11px;
        padding: 7px 4px;
      }
    }
/* ================= WORD-BY-WORD AUDIO & TALQEEN ================= */
    .ctrl-round-btn.wbw-on {
      background: linear-gradient(135deg, #10b981, #047857) !important;
      border-color: #34d399 !important;
      color: #fff !important;
      box-shadow: 0 0 14px rgba(16, 185, 129, 0.45);
    }

    .qcf-word.word-playing {
      background: rgba(16, 185, 129, 0.35) !important;
      box-shadow: 0 0 0 2px #10b981, 0 4px 12px rgba(16, 185, 129, 0.3);
      transform: scale(1.08);
      z-index: 4;
    }
    /* ================= HIFZ / RECITATION TEST MODE ================= */
    .ctrl-round-btn.hifz-on {
      background: linear-gradient(135deg, #eccd82, #c19442);
      border-color: transparent;
      color: #081913;
      box-shadow: 0 0 14px rgba(224, 190, 116, 0.45);
    }

    .mushaf-app.hifz-active .qcf-word:not([data-wend="1"]) {
      color: transparent !important;
      background: color-mix(in srgb, var(--mushaf-border) 22%, transparent);
      border-bottom: 1.5px dashed color-mix(in srgb, var(--mushaf-border) 68%, transparent);
      border-radius: 6px;
      transition: color 0.22s ease, background 0.22s ease, border-color 0.22s ease;
    }

    .mushaf-app.hifz-active.hifz-keep-first .qcf-word[data-wfirst="1"] {
      color: var(--mushaf-text) !important;
      background: color-mix(in srgb, var(--mushaf-border) 14%, transparent);
      border-bottom: 1.5px solid color-mix(in srgb, var(--mushaf-border) 55%, transparent);
    }

    .mushaf-app.hifz-active .qcf-word[data-wend="1"] {
      opacity: 0.65;
    }

    .mushaf-app.hifz-active .qcf-word.hifz-revealed {
      color: var(--mushaf-text) !important;
      background: rgba(111, 191, 115, 0.2) !important;
      border-bottom: 1.5px solid rgba(111, 191, 115, 0.7) !important;
    }

    .qcf-word.hifz-mistake {
      color: var(--mushaf-text) !important;
      background: rgba(239, 68, 68, 0.24) !important;
      border-bottom: 2px solid #ef4444 !important;
      box-shadow: 0 0 0 1px rgba(239, 68, 68, 0.35);
    }

    /* Floating Hifz Control Bar */
    .hifz-bar {
      position: absolute;
      bottom: calc(116px + env(safe-area-inset-bottom, 0px));
      left: 50%;
      transform: translateX(-50%);
      width: min(620px, calc(100% - 20px));
      z-index: 66;
      background: var(--ui-glass);
      backdrop-filter: blur(20px) saturate(160%);
      -webkit-backdrop-filter: blur(20px) saturate(160%);
      border: 1px solid var(--gold);
      border-radius: 18px;
      padding: 10px 12px;
      box-shadow: 0 12px 34px rgba(0, 0, 0, 0.5);
      display: flex;
      flex-direction: column;
      gap: 8px;
      transition: transform 0.25s ease, opacity 0.25s ease;
    }

    .hifz-bar-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
    }

    .hifz-mode-pills {
      display: inline-flex;
      gap: 4px;
      background: rgba(0, 0, 0, 0.3);
      padding: 3px;
      border-radius: 10px;
      border: 1px solid rgba(255, 255, 255, 0.08);
    }

    .hifz-mode-pill {
      border: none;
      border-radius: 8px;
      padding: 5px 10px;
      background: transparent;
      color: var(--ui-muted);
      font-family: inherit;
      font-size: 11.5px;
      font-weight: 600;
      cursor: pointer;
    }

    .hifz-mode-pill.active {
      background: linear-gradient(135deg, #eccd82, #c19442);
      color: #081913;
    }

    .hifz-bar-actions {
      display: grid;
      grid-template-columns: 1.2fr 1fr 1.1fr;
      gap: 6px;
    }

    .hifz-hint {
      font-size: 11px;
      color: var(--ui-muted);
      text-align: center;
    }

    .mistake-row-card {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 11px 12px;
      border-radius: 13px;
      border: 1px solid rgba(239, 68, 68, 0.3);
      border-right: 3px solid #ef4444;
      background: rgba(239, 68, 68, 0.08);
    }

    .mistake-word-pill {
      font-family: "Amiri Quran", "Amiri", serif;
      font-size: 20px;
      color: #fca5a5;
      font-weight: 700;
    }
/* ================= INSTANT RECITER COMPARISON MODAL ================= */
    .compare-card {
      max-width: 580px !important;
      max-height: 90vh !important;
    }

    .compare-ayah-box {
      font-family: "Amiri Quran", "Amiri", serif;
      font-size: 21px;
      line-height: 2.1;
      text-align: center;
      color: var(--gold);
      background: rgba(0, 0, 0, 0.32);
      border: 1px solid rgba(224, 190, 116, 0.28);
      border-radius: 16px;
      padding: 14px 18px;
      max-height: 120px;
      overflow-y: auto;
    }

    .compare-master-cta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      background: linear-gradient(135deg, rgba(224, 190, 116, 0.18), rgba(111, 191, 115, 0.16));
      border: 1px solid var(--gold);
      border-radius: 14px;
      padding: 10px 14px;
    }

    .compare-reciters-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .compare-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      background: rgba(255, 255, 255, 0.05);
      border: 1.5px solid rgba(255, 255, 255, 0.08);
      border-radius: 16px;
      padding: 12px 14px;
      transition: all 0.2s ease;
    }

    .compare-row.is-active {
      background: rgba(224, 190, 116, 0.14);
      border-color: var(--gold);
      box-shadow: 0 4px 16px rgba(224, 190, 116, 0.2);
    }

    .compare-reciter-info {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .compare-reciter-name {
      font-weight: 700;
      font-size: 14.5px;
      color: var(--ui-text);
    }

    .compare-reciter-style {
      font-size: 11.5px;
      color: var(--gold);
    }

    .compare-track-bar {
      width: 100%;
      height: 4px;
      border-radius: 99px;
      background: rgba(255, 255, 255, 0.12);
      overflow: hidden;
      margin-top: 5px;
    }

    .compare-track-fill {
      height: 100%;
      width: 0%;
      background: var(--gold);
      transition: width 0.15s linear;
    }

    .compare-play-btn {
      width: 42px;
      height: 42px;
      border-radius: 50%;
      border: none;
      background: var(--ui-card);
      color: var(--ui-text);
      cursor: pointer;
      display: grid;
      place-items: center;
      flex-shrink: 0;
      transition: all 0.2s ease;
    }

    .compare-play-btn svg { width: 18px; height: 18px; }

    .compare-row.is-active .compare-play-btn {
      background: linear-gradient(135deg, #eccd82, #c19442);
      color: #081913;
      transform: scale(1.05);
    }

    /* زر ومؤشر استوديو الفيديو */
    .video-engine-box {
      border: 1px dashed rgba(224, 190, 116, 0.5);
      border-radius: 14px;
      padding: 12px;
      background: rgba(224, 190, 116, 0.06);
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .video-progress-track {
      width: 100%;
      height: 6px;
      border-radius: 99px;
      background: rgba(255, 255, 255, 0.12);
      overflow: hidden;
    }

    .video-progress-fill {
      height: 100%;
      width: 0%;
      background: linear-gradient(90deg, #10b981, #e0be74);
      transition: width 0.2s ease;
    }
    /* ================= AYAH CARD DESIGN STUDIO MODAL ================= */
    .studio-sheet {
      max-width: 560px !important;
      max-height: 92vh !important;
    }

    .studio-preview-stage {
      display: flex;
      justify-content: center;
      align-items: center;
      background: rgba(0, 0, 0, 0.36);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 16px;
      padding: 10px;
      min-height: 210px;
      max-height: 44vh;
      overflow: hidden;
    }

    #studioPreviewCanvas {
      max-width: 100%;
      max-height: 40vh;
      width: auto;
      height: auto;
      border-radius: 10px;
      box-shadow: 0 10px 28px rgba(0, 0, 0, 0.55);
    }

    .studio-controls-grid {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .studio-label {
      font-size: 11.5px;
      color: var(--gold);
      font-weight: 700;
      margin-bottom: 5px;
    }

    .studio-bg-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 6px;
    }

    .studio-bg-btn {
      padding: 8px 4px;
      border-radius: 11px;
      font-family: inherit;
      font-size: 11px;
      font-weight: 700;
      cursor: pointer;
      border: 2px solid transparent;
      text-align: center;
      transition: transform 0.14s ease, border-color 0.14s ease;
    }

    .studio-bg-btn.active {
      border-color: #e0be74 !important;
      transform: scale(1.03);
      box-shadow: 0 4px 12px rgba(224, 190, 116, 0.3);
    }

    .studio-toggle-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 9px 12px;
      border-radius: 12px;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.08);
      font-size: 12.5px;
      cursor: pointer;
    }

    .studio-toggle-row input {
      width: 18px;
      height: 18px;
      accent-color: var(--gold);
    }

    .studio-actions-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
    }

  </style>
</head>
<body>
  <div class="mushaf-app" id="mushafApp">
    <!-- TOP GLASS CONTROLS -->
    <div class="mushaf-top-controls" id="mushafTopControls">
      <div class="surah-header">
        <a class="ctrl-round-btn" href="index.html" title="العودة لمنصة تلاوات" aria-label="رجوع">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
        </a>

        <div class="header-title-wrap" id="openIndexHeaderBtn" title="اضغط لفتح الفهرس">
          <h1 id="surahScreenTitle">سورة الفاتحة</h1>
          <div class="header-title-sub" id="surahHeaderSub">صفحة 1 • الجزء الأول</div>
        </div>

        <div style="display:flex; align-items:center; gap:6px;">
          <button class="ctrl-round-btn hidden has-bookmark" id="bookmarkJumpBtn" title="الانتقال لعلامة الوقف" aria-label="علامة الوقف">
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
          </button>
<button class="ctrl-round-btn" id="wbwAudioModeBtn" title="وضع التلقين (نطق الكلمة بمفردها بصوت الحصري المعلم)" aria-label="نطق الكلمات">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 6v12M6 10v4M18 8v8M2 12h1M21 12h1"/>
            </svg>
          </button>
          <button class="ctrl-round-btn" id="hifzModeBtn" title="وضع التسميع واختبار الحفظ" aria-label="وضع التسميع">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
          </button>
          <button class="ctrl-round-btn" id="quickNightBtn" title="الوضع الليلي السريع" aria-label="الوضع الليلي">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
          </button>
          <button class="ctrl-round-btn" id="offlineManagerBtn" title="حفظ المصحف أوفلاين" aria-label="حفظ أوفلاين">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          </button>
        </div>
      </div>

      <div class="audio-bar">
        <div class="audio-bar-row">
          <button class="play-btn" id="playBtn" title="تشغيل / إيقاف" aria-label="تشغيل">
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.14v14l11-7-11-7z"/></svg>
          </button>
          <div class="audio-info">
            <select id="reciterSelect" class="reciter-select" aria-label="اختيار القارئ">
              <option value="minsh">الشيخ محمد صديق المنشاوي</option>
              <option value="minsh_muallim">المنشاوي (المصحف المعلم)</option>
              <option value="husary">الشيخ محمود خليل الحصري</option>
              <option value="husary_muallim">الحصري (المصحف المعلم)</option>
              <option value="afs">الشيخ مشاري راشد العفاسي</option>
              <option value="dosr">الشيخ ياسر الدوسري</option>
              <option value="basit">الشيخ عبد الباسط عبد الصمد</option>
              <option value="maher">الشيخ ماهر المعيقلي</option>
              <option value="frs_a">الشيخ فارس عباد</option>
              <option value="ajm">الشيخ أحمد العجمي</option>
              <option value="shrim">الشيخ سعود الشريم</option>
              <option value="ayyub">الشيخ محمد أيوب</option>
              <option value="ghamdi">الشيخ سعد الغامدي</option>
              <option value="qatami">الشيخ ناصر القطامي</option>
              <option value="qarafi">الشيخ عبد الله القرافي (سورة كاملة)</option>
            </select>
            <div class="audio-status" id="audioStatus">اضغط مطولاً على أي آية للتفسير، العلامة، أو التحديد</div>
          </div>
          <button class="ctrl-round-btn" id="downloadSurahBtn" title="حفظ السورة أوفلاين داخل التطبيق" aria-label="حفظ السورة">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v12"/><polyline points="7 11 12 16 17 11"/><path d="M5 20h14"/></svg>
          </button>
        </div>

        <div class="seekbar-wrap">
          <span class="time-txt" id="audioCurrentTime">00:00</span>
          <input type="range" id="audioSeekbar" value="0" min="0" max="100" step="0.1" aria-label="تقدم التلاوة" />
          <span class="time-txt" id="audioTotalTime">00:00</span>
        </div>
        <audio id="audioPlayer" preload="none"></audio>
      </div>
    </div>

    <!-- PICKING END AYAH BANNER -->
    <div class="picking-banner hidden" id="pickingBanner">
      <span id="pickingBannerText">اضغط ضغطة عادية على آية النهاية لتحديد النطاق</span>
      <button class="jump-tool-btn" id="cancelPickingBtn" style="color:#fca5a5; border-color:rgba(248,113,113,0.45); padding:5px 12px;">إلغاء</button>
    </div>

    <!-- MUSHAF PAGES VIEWPORT -->
    <div class="mushaf-pages-wrap" id="mushafPagesWrap">
      <div class="mushaf-slider" id="mushafSlider"></div>
    </div>

    <!-- AUTO-SCROLL FLOATING BAR -->
    <div class="autoscroll-bar hidden" id="autoScrollBar">
      <button class="play-btn" id="autoScrollPlayBtn" style="width:34px; height:34px;">
        <svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>
      </button>
      <span style="font-size:12px; color:var(--ui-muted);">السرعة:</span>
      <input type="range" min="5" max="90" value="28" id="autoScrollSpeedSlider" style="flex:1; accent-color:var(--gold);" />
      <span id="autoScrollSpeedLabel" style="color:var(--gold); font-size:13px; font-weight:700; min-width:26px; text-align:center;">28</span>
      <button class="ctrl-round-btn" id="closeAutoScrollBtn" style="width:30px; height:30px; font-size:14px; color:var(--danger);">✕</button>
    </div>


    <!-- HIFZ / RECITATION TEST FLOATING BAR -->
    <div class="hifz-bar hidden" id="hifzControlBar">
      <div class="hifz-bar-top">
        <div class="hifz-mode-pills">
          <button class="hifz-mode-pill active" id="hifzModeAllBtn" data-hmode="all">إخفاء الكل</button>
          <button class="hifz-mode-pill" id="hifzModeFirstBtn" data-hmode="first">إبقاء أول كلمة</button>
        </div>
<div style="display:flex; align-items:center; gap:6px;">
          <button type="button" class="jump-tool-btn" id="hifzHideControlsBtn" style="padding:4px 10px; font-size:11px;" title="رؤية المصحف كامل بملء الشاشة مع إبقاء الكلمات مخفية">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px;"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
            <span>شاشة كاملة</span>
          </button>
          <button class="ctrl-round-btn" id="closeHifzBarBtn" style="width:30px; height:30px; font-size:13px; color:var(--danger);" title="إنهاء وضع التسميع وإظهار الكلمات">✕</button>
        </div>
            </div>
      <div class="hifz-bar-actions">
        <button class="jump-tool-btn primary" id="hifzRevealNextBtn">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          <span>الكلمة التالية</span>
        </button>
        <button class="jump-tool-btn" id="hifzResetPageBtn">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>
          <span>إخفاء الصفحة</span>
        </button>
        <button class="jump-tool-btn" id="openHifzReviewBtn">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 9v4m0 4h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/></svg>
          <span>للمراجعة (<b id="hifzMistakesBadge">0</b>)</span>
        </button>
      </div>
      <div class="hifz-hint">المس أي كلمة مخفية لإظهارها • المسها مجدداً لتمييزها كخطأ في قائمة المراجعة</div>
    </div>
<!-- زر إظهار خيارات التسميع عند وضع ملء الشاشة -->
    <button type="button" class="hifz-floating-trigger hidden" id="hifzRestoreTriggerBtn">
      <span>أدوات التسميع</span>
      <span>▲</span>
    </button>
    <!-- BOTTOM FLOATING DOCK -->
    <div class="mushaf-jump-bar" id="mushafJumpBar">
      <div class="page-bubble hidden" id="mushafPageBubble">سورة الفاتحة — صفحة 1</div>
      <div class="jump-slider-row">
        <span class="jump-edge-num">1</span>
        <input type="range" id="mushafJumpSlider" min="1" max="604" value="1" step="1" aria-label="الانتقال بين الصفحات" />
        <span class="jump-edge-num">604</span>
      </div>
      <div class="jump-actions-row">
        <button class="jump-tool-btn" id="openSearchBtn">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <span>بحث</span>
        </button>
        <button class="jump-tool-btn primary" id="openIndexBtn">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
          <span>الفهرس</span>
        </button>
        <button class="jump-tool-btn" id="toggleAutoScrollBtn">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="7 13 12 18 17 13"/><polyline points="7 6 12 11 17 6"/></svg>
          <span>تمرير</span>
        </button>
        <button class="jump-tool-btn" id="openThemeModalBtn">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18 2.5 2.5 0 0 0 2.5-2.5c0-.6-.2-1.1-.6-1.5-.4-.4-.6-.9-.6-1.5a2.5 2.5 0 0 1 2.5-2.5H18a3 3 0 0 0 3-3c0-3.9-4-7-9-7z"/></svg>
          <span>المظهر</span>
        </button>
      </div>
      <div id="clearSelWrap" class="hidden">
        <button class="clear-sel-btn" id="clearSelBtn">✕ إيقاف وإلغاء تحديد الآيات</button>
      </div>
    </div>
  </div>

  <!-- 1. AYAH ACTION SHEET -->
  <div class="modal-backdrop hidden" id="ayahActionModal">
    <div class="sheet-card">
      <div class="sheet-handle"></div>
      <div class="sheet-head">
        <div class="sheet-head-title">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
          <h3 id="actionAyahTitle">خيارات الآية</h3>
        </div>
        <button class="ctrl-round-btn" id="closeActionModalBtn">✕</button>
      </div>
      <div class="ayah-preview-box" id="actionAyahPreview"></div>
      <div class="sheet-scroll">
        <button class="sheet-action-btn" id="actBookmarkBtn">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
          <span>وقفت هنا (حفظ علامة الوقف وإظهارها بالرئيسية)</span>
        </button>
        <button class="sheet-action-btn" id="actPlayFromHereBtn">
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.14v14l11-7-11-7z"/></svg>
          <span>تشغيل التلاوة من هذه الآية (آية بآية)</span>
        </button>
        <button class="sheet-action-btn" id="actCompareRecitersBtn">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
          </svg>
          <span>مقارنة تلاوات الآية بين كبار القراء (3 أصوات)</span>
        </button>
        <button class="sheet-action-btn" id="actSelectRangeBtn">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>
          <span>تحديد نطاق آيات وتكرارها (للحفظ والمراجعة)</span>
        </button>
        <button class="sheet-action-btn" id="actTafsirBtn">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
          <span>عرض التفاسير (الميسر، الجلالين، الوسيط...)</span>
        </button>
        <button class="sheet-action-btn" id="actShareImageBtn">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
          <span>مشاركة كبطاقة مصحف مصممة (صورة)</span>
        </button>
        <button class="sheet-action-btn" id="actShareTextBtn">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
          <span>نسخ أو مشاركة الآية كنص</span>
        </button>
        <button class="sheet-action-btn danger" id="actCancelBtn">إغلاق</button>
      </div>
    </div>
  </div>

  <!-- 2. REPEAT OPTIONS MODAL -->
  <div class="modal-backdrop center-modal hidden" id="repeatModal">
    <div class="sheet-card">
      <div class="sheet-head">
        <div class="sheet-head-title">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>
          <h3>إعدادات تكرار الآيات المحددة</h3>
        </div>
        <button class="ctrl-round-btn" id="closeRepeatModalBtn">✕</button>
      </div>
      <p id="repeatRangeSummary" style="font-size:13px; color:var(--ui-muted); text-align:center;"></p>

      <div>
        <div style="font-size:12px; color:var(--gold); margin-bottom:6px; font-weight:600;">نمط التكرار:</div>
        <div class="pills-row" id="repeatModeRow">
          <button class="pill-btn active" data-rmode="ayah">تكرار كل آية ثم الانتقال للتالية</button>
          <button class="pill-btn" data-rmode="range">تكرار المقطع كاملاً معاً</button>
        </div>
      </div>

      <div>
        <div style="font-size:12px; color:var(--gold); margin-bottom:6px; font-weight:600;">عدد مرات التكرار:</div>
        <div class="repeat-grid" id="repeatCountGrid">
          <button class="repeat-chip active" data-rcount="1">1</button>
          <button class="repeat-chip" data-rcount="2">2</button>
          <button class="repeat-chip" data-rcount="3">3</button>
          <button class="repeat-chip" data-rcount="5">5</button>
          <button class="repeat-chip" data-rcount="7">7</button>
          <button class="repeat-chip" data-rcount="10">10</button>
          <button class="repeat-chip" data-rcount="20">20</button>
          <button class="repeat-chip" data-rcount="0">∞</button>
        </div>
      </div>

      <button class="primary-cta" id="startRangePlayBtn">بدء التشغيل الآن</button>
    </div>
  </div>

  <!-- 3. TAFSIR BOTTOM SHEET -->
  <div class="modal-backdrop hidden" id="tafsirModal">
    <div class="sheet-card">
      <div class="sheet-handle"></div>
      <div class="sheet-head">
        <div class="sheet-head-title">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
          <div>
            <h3 id="tafsirTitle">تفسير الآية</h3>
            <div id="tafsirSub" style="font-size:11px; color:var(--ui-muted);">التفسير الميسر</div>
          </div>
        </div>
        <button class="ctrl-round-btn" id="closeTafsirBtn">✕</button>
      </div>

      <div class="pills-row" id="tafsirEditionsRow">
        <button class="pill-btn active" data-tedition="ar.muyassar">الميسر</button>
        <button class="pill-btn" data-tedition="ar.jalalayn">الجلالين</button>
        <button class="pill-btn" data-tedition="ar.waseet">الوسيط</button>
        <button class="pill-btn" data-tedition="ar.baghawi">البغوي</button>
        <button class="pill-btn" data-tedition="ar.qurtubi">القرطبي</button>
      </div>

      <div class="sheet-scroll" style="max-height:52vh;">
        <div class="ayah-preview-box" id="tafsirAyahBox"></div>
        <div class="tafsir-text-body" id="tafsirBodyText">جاري تحميل التفسير...</div>
      </div>

      <div class="sheet-footer-row">
        <button class="jump-tool-btn" id="tafsirPrevBtn" style="padding:7px 14px;">→ السابقة</button>
        <button class="jump-tool-btn" id="tafsirCopyBtn" style="padding:7px 14px;">نسخ التفسير</button>
        <button class="jump-tool-btn" id="tafsirNextBtn" style="padding:7px 14px;">التالية ←</button>
      </div>
    </div>
  </div>

  <!-- 4. UNIFIED PRO INDEX & SMART SEARCH MODAL -->
  <div class="modal-backdrop hidden" id="indexModal">
    <div class="sheet-card" style="height:85vh;">
      <div class="sheet-handle"></div>
      <div class="sheet-head">
        <div class="sheet-head-title">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
          <h3 id="indexModalTitle">فهرس المصحف والبحث الشامل</h3>
        </div>
        <button class="ctrl-round-btn" id="closeIndexModalBtn">✕</button>
      </div>

      <div class="search-input-wrap">
        <svg class="search-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input type="text" class="search-input" id="mushafSearchInput" placeholder="ابحث باسم السورة، رقم الصفحة (1-604)، أو كلمة من آية..." autocomplete="off" />
        <button class="search-clear-btn hidden" id="clearSearchInputBtn" aria-label="مسح البحث">✕</button>
      </div>

      <!-- 2-Tab Segmented Switch (hidden automatically while searching to show unified results!) -->
      <div class="segmented-switch" id="indexBrowseTabs">
        <button class="seg-tab-btn active" data-itab="surahs">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
          <span>السور (114)</span>
        </button>
        <button class="seg-tab-btn" data-itab="juz">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15 9 22 9 16.5 14 18.5 21 12 17 5.5 21 7.5 14 2 9 9 9 12 2"/></svg>
          <span>الأجزاء (30)</span>
        </button>
      </div>

      <div class="sheet-scroll" id="indexListContainer" style="flex:1;"></div>
    </div>
  </div>

  <!-- 5. MUSHAF 8 PAPER THEMES & DISPLAY MODAL -->
  <div class="modal-backdrop center-modal hidden" id="themeModal">
    <div class="sheet-card">
      <div class="sheet-head">
        <div class="sheet-head-title">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18 2.5 2.5 0 0 0 2.5-2.5c0-.6-.2-1.1-.6-1.5-.4-.4-.6-.9-.6-1.5a2.5 2.5 0 0 1 2.5-2.5H18a3 3 0 0 0 3-3c0-3.9-4-7-9-7z"/></svg>
          <h3>مظهر ولون المصحف</h3>
        </div>
        <button class="ctrl-round-btn" id="closeThemeModalBtn">✕</button>
      </div>

      <div class="scale-box">
        <div style="display:flex; justify-content:space-between; font-size:12px;">
          <span style="color:var(--gold); font-weight:600;">حجم خط المصحف</span>
          <span id="mushafScaleLabel" style="color:var(--ui-muted);">100%</span>
        </div>
        <input type="range" id="mushafScaleSlider" min="0.82" max="1.2" step="0.02" value="1" style="width:100%; accent-color:var(--gold);" />
      </div>

      <div class="themes-grid-2" id="mushafThemesList"></div>
    </div>
  </div>

  <!-- 6. OFFLINE MUSHAF & AUDIO DOWNLOAD MODAL -->
  <div class="modal-backdrop center-modal hidden" id="offlineModal">
    <div class="sheet-card">
      <div class="sheet-head">
        <div class="sheet-head-title">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          <h3>التحميل الأوفلاين (IndexedDB)</h3>
        </div>
        <button class="ctrl-round-btn" id="closeOfflineModalBtn">✕</button>
      </div>
      <p style="font-size:13px; color:var(--ui-muted); line-height:1.75;">
        يتم حفظ كل صفحة تقرؤها وفهرس البحث الشامل تلقائياً داخل قاعدة بيانات التطبيق. يمكنك أيضاً تنزيل صفحات وخطوط المصحف الـ 604 بالكامل للقراءة بدون إنترنت نهائياً.
      </p>
      <div style="display:flex; justify-content:space-between; font-size:12px; color:var(--gold);">
        <span id="offlinePagesStatus">جاري فحص الصفحات المحفوظة...</span>
        <span id="offlinePagesPct">0%</span>
      </div>
      <div class="offline-progress-track">
        <div class="offline-progress-fill" id="offlineProgressFill"></div>
      </div>
      <div style="display:flex; gap:8px;">
        <button class="primary-cta" id="startFullOfflineBtn">تنزيل المصحف كاملاً (604 صفحة)</button>
        <button class="sheet-action-btn danger hidden" id="stopFullOfflineBtn" style="width:auto; padding:10px 16px;">إيقاف</button>
      </div>
    </div>
  </div>


  <!-- 7. HIFZ REVIEW LIST MODAL (مواضع تحتاج مراجعة) -->
  <div class="modal-backdrop hidden" id="hifzReviewModal">
    <div class="sheet-card" style="height:80vh;">
      <div class="sheet-handle"></div>
      <div class="sheet-head">
        <div class="sheet-head-title">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 9v4m0 4h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/></svg>
          <div>
            <h3>مواضع تحتاج مراجعة</h3>
            <div id="hifzReviewSub" style="font-size:11px; color:var(--ui-muted);">الكلمات التي أخطأت بها أثناء التسميع</div>
          </div>
        </div>
        <button class="ctrl-round-btn" id="closeHifzReviewBtn">✕</button>
      </div>
      <div class="sheet-scroll" id="hifzReviewList" style="flex:1;"></div>
      <div class="sheet-footer-row">
        <button class="sheet-action-btn danger" id="clearAllMistakesBtn" style="padding:9px;">مسح كل مواضع المراجعة</button>
      </div>
    </div>
  </div>
<!-- 7B. INSTANT RECITER COMPARISON MODAL -->
  <div class="modal-backdrop hidden" id="ayahCompareModal">
    <div class="sheet-card compare-card">
      <div class="sheet-handle"></div>
      <div class="sheet-head">
        <div class="sheet-head-title">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/></svg>
          <div>
            <h3>مقارنة التلاوات للآية الواحدة</h3>
            <div id="compareModalSub" style="font-size:11px; color:var(--ui-muted);">استشعر الفروق الأدائية والمقامات بين كبار القراء</div>
          </div>
        </div>
        <button class="ctrl-round-btn" id="closeCompareModalBtn">✕</button>
      </div>

      <div class="compare-ayah-box" id="compareAyahPreview"></div>

      <div class="compare-master-cta">
        <div>
          <strong style="color:var(--gold); font-size:13px;">التشغيل المتتابع للمقارنة</strong>
          <div style="font-size:11px; color:var(--ui-muted);">تشغيل القراء الثلاثة تباعاً لنفس الآية تلقائياً</div>
        </div>
        <button type="button" class="primary-cta" id="startConsecutiveCompareBtn" style="width:auto; padding:8px 16px; font-size:12.5px;">
          تشغيل الكل ▶
        </button>
      </div>

      <div class="compare-reciters-list" id="compareRecitersContainer"></div>
    </div>
  </div>
  <!-- 8. AYAH CARD DESIGN STUDIO MODAL (استوديو بطاقات الآيات) -->
  <div class="modal-backdrop hidden" id="ayahStudioModal">
    <div class="sheet-card studio-sheet">
      <div class="sheet-handle"></div>
      <div class="sheet-head">
        <div class="sheet-head-title">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
          <div>
            <h3>استوديو تصميم بطاقة الآية</h3>
            <div id="studioAyahRef" style="font-size:11px; color:var(--ui-muted);">سورة الفاتحة — الآية 1</div>
          </div>
        </div>
        <button class="ctrl-round-btn" id="closeStudioModalBtn">✕</button>
      </div>

      <div class="studio-preview-stage">
        <canvas id="studioPreviewCanvas"></canvas>
      </div>

      <div class="studio-controls-grid">
        <div>
          <div class="studio-label">المقاس</div>
          <div class="segmented-switch" id="studioRatioRow">
            <button type="button" class="seg-tab-btn active" data-sratio="story">ستوري 9:16 (واتساب وإنستجرام)</button>
            <button type="button" class="seg-tab-btn" data-sratio="square">مربع 1:1 (بوست)</button>
          </div>
        </div>

        <div>
          <div class="studio-label">الخلفية والهوية</div>
          <div class="studio-bg-grid" id="studioBgRow">
            <button type="button" class="studio-bg-btn active" data-sbg="emerald" style="background:linear-gradient(135deg,#0f3a2c,#071a13); color:#e0be74;">زمردي مذهّب</button>
            <button type="button" class="studio-bg-btn" data-sbg="parchment" style="background:linear-gradient(135deg,#fbf5e6,#e7d4ae); color:#5a3b10;">ورق مصحف</button>
            <button type="button" class="studio-bg-btn" data-sbg="night" style="background:linear-gradient(135deg,#171a20,#050608); color:#f4f2eb;">ليلي هادئ</button>
            <button type="button" class="studio-bg-btn" data-sbg="midnight" style="background:linear-gradient(135deg,#102344,#060e1f); color:#f4d35e;">كحلي الحرم</button>
          </div>
        </div>

        <label class="studio-toggle-row">
          <span>إظهار التفسير الميسر المختصر أسفل الآية</span>
          <input type="checkbox" id="studioShowTafsir" />
        </label>

<div class="studio-actions-row">
          <button type="button" class="primary-cta" id="studioShareBtn">مشاركة البطاقة (صورة) ↗</button>
          <button type="button" class="jump-tool-btn primary" id="studioDownloadBtn" style="padding:11px; font-size:13.5px;">تنزيل PNG ⬇</button>
        </div>

        <!-- قسم توليد فيديو ستوري متحرك مع تلاوة الآية -->
        <div class="video-engine-box">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <div class="studio-label" style="margin:0;">توليد فيديو ستوري متحرك (مع الصوت)</div>
            <select id="studioReciterSelect" class="reciter-select" style="max-width:180px; padding:4px 8px; font-size:11.5px;">
              <option value="minsh">الشيخ محمد صديق المنشاوي</option>
              <option value="husary">الشيخ محمود خليل الحصري</option>
              <option value="basit">الشيخ عبد الباسط عبد الصمد</option>
              <option value="afs">الشيخ مشاري العفاسي</option>
              <option value="maher">الشيخ ماهر المعيقلي</option>
              <option value="dosr">الشيخ ياسر الدوسري</option>
            </select>
          </div>
          <div class="video-progress-track hidden" id="studioVideoProgTrack">
            <div class="video-progress-fill" id="studioVideoProgFill"></div>
          </div>
          <button type="button" class="primary-cta" id="studioRecordVideoBtn" style="background:linear-gradient(135deg, #10b981, #047857); color:#fff;">
            🎬 توليد وتنزيل فيديو ستوري للآية (MP4/WebM)
          </button>
        </div>
      </div>
    </div>
  </div>

  <div class="toast hidden" id="toast"></div>

  <script>
    // ================= 1. CORE DATA & SVG ASSETS =================
    const SVG_PLAY = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.14v14l11-7-11-7z"/></svg>`;
    const SVG_PAUSE = `<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4.2" height="14" rx="1.2"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.2"/></svg>`;
    const SVG_SUN = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`;
    const SVG_MOON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;

    const SVG_RUB_STAR = `
      <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <rect x="8" y="8" width="24" height="24" rx="3" fill="rgba(224,190,116,0.12)" stroke="currentColor" stroke-width="1.35"/>
        <rect x="8" y="8" width="24" height="24" rx="3" transform="rotate(45 20 20)" fill="rgba(224,190,116,0.08)" stroke="currentColor" stroke-width="1.35"/>
      </svg>`;

    const SVG_MAKKI = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 9l8-4 8 4v10l-8 3-8-3V9z"/><path d="M4 13l8 3 8-3"/></svg>`;
    const SVG_MADANI = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 3c-4 3-6 6-6 10h12c0-4-2-7-6-10z"/><path d="M4 21h16M6 13v8M18 13v8M10 21v-4a2 2 0 0 1 4 0v4"/></svg>`;
    const SVG_DIAMOND = `<svg viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><polygon points="6,1 11,6 6,11 1,6"/></svg>`;

    const SURAH_START_PAGES = [
      1,2,50,77,106,128,151,177,187,208,221,235,249,255,262,267,282,293,305,312,
      322,332,342,350,359,367,377,385,396,404,411,415,418,428,434,440,446,453,458,467,
      477,483,489,496,499,502,507,511,515,518,520,523,526,528,531,534,537,542,545,549,
      551,553,554,556,558,560,562,564,566,568,570,572,574,575,577,578,580,582,583,585,
      586,587,587,589,590,591,591,592,593,594,595,596,596,597,597,598,598,599,599,600,
      600,601,601,601,602,602,602,603,603,603,604,604,604,604
    ];

    const JUZ_START_PAGES = [
      1,22,42,62,82,102,121,142,162,182,201,222,242,262,282,
      302,322,342,362,382,402,422,442,462,482,502,522,542,562,582
    ];

    const JUZ_NAMES = [
      "", "الجزء الأول", "الجزء الثاني", "الجزء الثالث", "الجزء الرابع", "الجزء الخامس",
      "الجزء السادس", "الجزء السابع", "الجزء الثامن", "الجزء التاسع", "الجزء العاشر",
      "الجزء الحادي عشر", "الجزء الثاني عشر", "الجزء الثالث عشر", "الجزء الرابع عشر", "الجزء الخامس عشر",
      "الجزء السادس عشر", "الجزء السابع عشر", "الجزء الثامن عشر", "الجزء التاسع عشر", "الجزء العشرون",
      "الجزء الحادي والعشرون", "الجزء الثاني والعشرون", "الجزء الثالث والعشرون", "الجزء الرابع والعشرون", "الجزء الخامس والعشرون",
      "الجزء السادس والعشرون", "الجزء السابع والعشرون", "الجزء الثامن والعشرون", "الجزء التاسع والعشرون", "الجزء الثلاثون"
    ];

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
    ].map(([n, name, ayat, type]) => ({ n, name, ayat, type, startPage: SURAH_START_PAGES[n - 1] }));

    const MUSHAF_RECITERS = {
      minsh: { name: "الشيخ محمد صديق المنشاوي", fullUrl: (n3) => `https://server10.mp3quran.net/minsh/${n3}.mp3`, everyAyah: "Minshawy_Murattal_128kbps", cdnId: "ar.minshawi" },
      minsh_muallim: { name: "المنشاوي (المصحف المعلم)", fullUrl: (n3) => `https://server10.mp3quran.net/minsh/Almusshaf-Al-Mo-lim/${n3}.mp3`, everyAyah: "Minshawy_Teacher_128kbps", cdnId: "ar.minshawi" },
      husary: { name: "الشيخ محمود خليل الحصري", fullUrl: (n3) => `https://server13.mp3quran.net/husr/${n3}.mp3`, everyAyah: "Husary_128kbps", cdnId: "ar.husary" },
      husary_muallim: { name: "الحصري (المصحف المعلم)", fullUrl: (n3) => `https://server13.mp3quran.net/husr/Almusshaf-Al-Mo-lim/${n3}.mp3`, everyAyah: "Husary_Muallim_128kbps", cdnId: "ar.husarymujawwad" },
      afs: { name: "الشيخ مشاري راشد العفاسي", fullUrl: (n3) => `https://server8.mp3quran.net/afs/${n3}.mp3`, everyAyah: "Alafasy_128kbps", cdnId: "ar.alafasy" },
      dosr: { name: "الشيخ ياسر الدوسري", fullUrl: (n3) => `https://server11.mp3quran.net/yasser/${n3}.mp3`, everyAyah: "Yasser_Ad-Dussary_128kbps", cdnId: null },
      basit: { name: "الشيخ عبد الباسط عبد الصمد", fullUrl: (n3) => `https://server7.mp3quran.net/basit/${n3}.mp3`, everyAyah: "Abdul_Basit_Murattal_192kbps", cdnId: "ar.abdulbasitmurattal" },
      maher: { name: "الشيخ ماهر المعيقلي", fullUrl: (n3) => `https://server12.mp3quran.net/maher/${n3}.mp3`, everyAyah: "MaherAlMuaiqly128kbps", cdnId: "ar.mahermuaiqly" },
      frs_a: { name: "الشيخ فارس عباد", fullUrl: (n3) => `https://server8.mp3quran.net/frs_a/${n3}.mp3`, everyAyah: "Fares_Abbad_64kbps", cdnId: null },
      ajm: { name: "الشيخ أحمد العجمي", fullUrl: (n3) => `https://server10.mp3quran.net/ajm/${n3}.mp3`, everyAyah: "ahmed_ibn_ali_al_ajamy_128kbps", cdnId: "ar.ahmedajamy" },
      shrim: { name: "الشيخ سعود الشريم", fullUrl: (n3) => `https://server7.mp3quran.net/shur/${n3}.mp3`, everyAyah: "Saood_ash-Shuraym_128kbps", cdnId: null },
      ayyub: { name: "الشيخ محمد أيوب", fullUrl: (n3) => `https://server8.mp3quran.net/ayyub/${n3}.mp3`, everyAyah: "Muhammad_Ayyoub_128kbps", cdnId: null },
      ghamdi: { name: "الشيخ سعد الغامدي", fullUrl: (n3) => `https://server7.mp3quran.net/s_gmd/${n3}.mp3`, everyAyah: "Ghamadi_40kbps", cdnId: null },
      qatami: { name: "الشيخ ناصر القطامي", fullUrl: (n3) => `https://server6.mp3quran.net/qtm/${n3}.mp3`, everyAyah: "Nasser_Alqatami_128kbps", cdnId: null },
      qarafi: { name: "الشيخ عبد الله القرافي", fullUrl: (n3) => `https://server16.mp3quran.net/download/a_alqrafi/Rewayat-Hafs-A-n-Assem/${n3}.mp3`, everyAyah: null, cdnId: null, fullSurahOnly: true }
    };

    const MUSHAF_THEMES = [
      { id: "cream", label: "العاجي الملكي", sub: "ورق المصحف التقليدي", bg: "#fbf6ea", edge: "#efe3c7", text: "#1a1008", border: "#c9a259", accent: "#7a561c", frameBg: "rgba(255,253,247,0.58)" },
      { id: "night", label: "الزمردي الليلي", sub: "مريح جداً للعين ليلاً", bg: "#08140f", edge: "#040b08", text: "#f4f2eb", border: "#4d9165", accent: "#e0be74", frameBg: "rgba(13,30,23,0.68)" },
      { id: "beige", label: "بيج المخطوطات", sub: "دفء القراءة الطويلة", bg: "#f3e7cf", edge: "#e5d3b0", text: "#2b1d0c", border: "#9a732a", accent: "#6e4e10", frameBg: "rgba(250,242,225,0.55)" },
      { id: "midnight", label: "كحلي الحرم", sub: "هادئ ومنخفض السطوع", bg: "#081124", edge: "#040914", text: "#f0f4fb", border: "#deb866", accent: "#f4d35e", frameBg: "rgba(15,27,52,0.65)" },
      { id: "white", label: "الأبيض الناصع", sub: "للقراءة في الإضاءة القوية", bg: "#ffffff", edge: "#f2f0ea", text: "#111111", border: "#c0983b", accent: "#7a5b00", frameBg: "rgba(255,255,255,0.9)" },
      { id: "olive", label: "الزيتوني الهادئ", sub: "تباين طبيعي مريح", bg: "#edf2e6", edge: "#dfe7d5", text: "#1b2919", border: "#6b8e4e", accent: "#3f5d29", frameBg: "rgba(246,250,242,0.6)" },
      { id: "amoled", label: "الأسود الخالص", sub: "توفير البطارية ليلاً", bg: "#000000", edge: "#000000", text: "#f2f2f2", border: "#8f753a", accent: "#e0be74", frameBg: "rgba(12,13,15,0.8)" },
      { id: "sand", label: "الرملي الدافئ", sub: "درجة ورقية كلاسيكية", bg: "#e9d9b7", edge: "#dbc69c", text: "#36250f", border: "#a67920", accent: "#6b470c", frameBg: "rgba(244,232,206,0.5)" }
    ];

    const TAFSIR_LABELS = {
      "ar.muyassar": "التفسير الميسر",
      "ar.jalalayn": "تفسير الجلالين",
      "ar.waseet": "التفسير الوسيط",
      "ar.baghawi": "تفسير البغوي",
      "ar.qurtubi": "تفسير القرطبي"
    };

    function resolveInitialMushafTheme() {
      const saved = localStorage.getItem("tilawat_mushaf_theme");
      if (saved) return saved;
      const mainTheme = localStorage.getItem("site_theme") || "auto";
      if (mainTheme === "dark") return "night";
      if (mainTheme === "midnight") return "midnight";
      if (mainTheme === "amoled") return "amoled";
      if (mainTheme === "sepia") return "beige";
      if (mainTheme === "auto" && window.matchMedia?.("(prefers-color-scheme: dark)").matches) return "night";
      return "cream";
    }

    function resolveInitialReciter() {
      const saved = localStorage.getItem("tilawat_mushaf_reciter");
      if (saved && MUSHAF_RECITERS[saved]) return saved;
      const mainRec = localStorage.getItem("selected_reciter");
      const map = { yasser: "dosr", minsh: "minsh", husr: "husary", basit: "basit", minsh_muallim: "minsh_muallim", husr_muallim: "husary_muallim", afs: "afs", maher: "maher", ayyub: "ayyub", s_gmd: "ghamdi", qtm: "qatami", frs_a: "frs_a", shur: "shrim", ajm: "ajm" };
      return map[mainRec] || "minsh";
    }

    // ================= 2. APP STATE =================
    let currentPage = Math.max(1, Math.min(604, Number(localStorage.getItem("tilawat_mushaf_page")) || 1));
    let currentSurah = getSurahByPage(currentPage);
    let loadedPages = [];
    const versesByKey = new Map();
    const pageMetaMap = new Map();
    const loadedQcfFonts = new Set();

    let currentReciter = resolveInitialReciter();
    let mushafFontScale = Number(localStorage.getItem("tilawat_mushaf_scale") || 1);
    let isPlaying = false;
    let isPlayingQueue = false;
    let ayahQueue = [];
    let queueIdx = 0;
    let repeatMode = "ayah";
    let repeatTarget = 1;
    let currentRepeatIter = 1;

    let isPickingEndAyah = false;
    let startPickKey = null;
    let activeActionKey = null;
    let isExtending = false;
    let isDraggingJump = false;

    let autoScrollActive = false;
    let autoScrollPlaying = false;
    let autoScrollSpeed = 28;
    let autoScrollRaf = null;
    let lastRafTs = 0;

    const tafsirCache = new Map();
    let selectedTafsir = localStorage.getItem("selected_tafsir") || "ar.muyassar";
    let activeTafsirSurah = 1;
    let activeTafsirAyah = 1;

    let cancelFullOffline = false;
    let activeOfflineObjUrl = null;

    // Full-Quran Search Index (all 6,236 ayahs in Mushaf order 1 -> 114, cached in IndexedDB)
    let fullSearchIndex = null;
    let searchIndexPromise = null;

    // ================= 3. HELPERS =================
    function normalizeArabic(text = "") {
      return text
        .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
        .replace(/[أإآٱ]/g, "ا")
        .replace(/ى/g, "ي")
        .replace(/ة/g, "ه")
        .replace(/ؤ/g, "و")
        .replace(/ئ/g, "ي")
        .replace(/\s+/g, " ")
        .trim()
        .toLowerCase();
    }

    function getSurahByPage(pageNum) {
      const p = Math.max(1, Math.min(604, Number(pageNum) || 1));
      for (let i = SURAH_START_PAGES.length - 1; i >= 0; i--) {
        if (p >= SURAH_START_PAGES[i]) return SURAHS[i];
      }
      return SURAHS[0];
    }

    function formatClock(sec) {
      if (!isFinite(sec) || sec < 0) return "00:00";
      const m = Math.floor(sec / 60);
      const s = Math.floor(sec % 60);
      return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    }

    let toastTimer = null;
    function showToast(msg) {
      const el = document.getElementById("toast");
      el.textContent = msg;
      el.classList.remove("hidden");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => el.classList.add("hidden"), 3200);
    }

    function escapeHtml(str = "") {
      return String(str).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
    }

    function highlightMatchInArabic(originalText, rawQuery) {
      const safe = escapeHtml(originalText);
      const cleanQ = rawQuery.trim();
      if (!cleanQ) return safe;
      // Build a diacritic-tolerant regex matching the Arabic query letters
      const charMap = {
        "ا": "[اأإآٱ]", "أ": "[اأإآٱ]", "إ": "[اأإآٱ]", "آ": "[اأإآٱ]",
        "ه": "[هة]", "ة": "[هة]", "ي": "[يىئ]", "ى": "[يىئ]", "و": "[وؤ]"
      };
      const diacritics = "[\\u064B-\\u065F\\u0670\\u06D6-\\u06ED]*";
      const pattern = Array.from(cleanQ)
        .filter((ch) => !/[\u064B-\u065F\u0670]/.test(ch))
        .map((ch) => {
          if (/\s/.test(ch)) return "\\s+";
          const cls = charMap[ch] || ch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
          return cls + diacritics;
        })
        .join("");
      if (!pattern) return safe;
      try {
        return safe.replace(new RegExp(pattern, "gi"), (m) => `<mark>${m}</mark>`);
      } catch {
        return safe;
      }
    }

    // ================= 4. INDEXEDDB ENGINE (NON-BLOCKING & TIMEOUT-SAFE) =================
    let dbPromise = null;
    function openMushafDB() {
      if (dbPromise) return dbPromise;
      dbPromise = new Promise((resolve) => {
        if (!("indexedDB" in window)) return resolve(null);
        let settled = false;
        const finish = (val) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          if (!val) dbPromise = null;
          resolve(val);
        };
        // Prevent permanent hang if another tab holds an older DB version open or on restricted file://
        const timer = setTimeout(() => finish(null), 1400);
        try {
          const req = indexedDB.open("TilawatMushafDB", 2);
          req.onupgradeneeded = () => {
            const db = req.result;
            if (!db.objectStoreNames.contains("pages")) db.createObjectStore("pages");
            if (!db.objectStoreNames.contains("audio")) db.createObjectStore("audio");
            if (!db.objectStoreNames.contains("meta")) db.createObjectStore("meta");
          };
          req.onsuccess = () => {
            const db = req.result;
            db.onversionchange = () => {
              try { db.close(); } catch {}
              dbPromise = null;
            };
            finish(db);
          };
          req.onerror = () => finish(null);
          req.onblocked = () => finish(null);
        } catch {
          finish(null);
        }
      });
      return dbPromise;
    }

    async function dbGet(storeName, key) {
      try {
        const db = await openMushafDB();
        if (!db) return null;
        return await new Promise((res) => {
          const req = db.transaction(storeName, "readonly").objectStore(storeName).get(key);
          req.onsuccess = () => res(req.result ?? null);
          req.onerror = () => res(null);
        });
      } catch { return null; }
    }

    async function dbPut(storeName, key, val) {
      try {
        const db = await openMushafDB();
        if (!db) return;
        await new Promise((res, rej) => {
          const tx = db.transaction(storeName, "readwrite");
          tx.objectStore(storeName).put(val, key);
          tx.oncomplete = () => res();
          tx.onerror = () => rej(tx.error);
        });
      } catch {}
    }

    async function dbCount(storeName) {
      try {
        const db = await openMushafDB();
        if (!db) return 0;
        return await new Promise((res) => {
          const req = db.transaction(storeName, "readonly").objectStore(storeName).count();
          req.onsuccess = () => res(req.result || 0);
          req.onerror = () => res(0);
        });
      } catch { return 0; }
    }

    async function dbGetAll(storeName) {
      try {
        const db = await openMushafDB();
        if (!db) return [];
        return await new Promise((res) => {
          const req = db.transaction(storeName, "readonly").objectStore(storeName).getAll();
          req.onsuccess = () => res(req.result || []);
          req.onerror = () => res([]);
        });
      } catch { return []; }
    }

    // Load & cache the complete 6,236-ayah search index (sorted strictly Surah 1 -> 114)
    async function ensureFullSearchIndex() {
      if (fullSearchIndex) return fullSearchIndex;
      if (searchIndexPromise) return searchIndexPromise;

      searchIndexPromise = (async () => {
        const cached = await dbGet("meta", "full_quran_search_v1");
        if (Array.isArray(cached) && cached.length >= 6000) {
          fullSearchIndex = cached;
          return fullSearchIndex;
        }
        try {
          const res = await fetch("https://api.alquran.cloud/v1/quran/quran-simple-clean");
          if (!res.ok) throw new Error("Index fetch failed");
          const json = await res.json();
          const list = [];
          (json.data?.surahs || []).forEach((s) => {
            (s.ayahs || []).forEach((a) => {
              list.push({
                s: s.number,
                a: a.numberInSurah,
                p: Math.max(1, Number(a.page) || SURAH_START_PAGES[s.number - 1]),
                t: a.text,
                n: normalizeArabic(a.text)
              });
            });
          });
          // Guarantee exact Mushaf order: Surah 1..114 then Ayah 1..N
          list.sort((x, y) => (x.s - y.s) || (x.a - y.a));
          if (list.length >= 6000) {
            fullSearchIndex = list;
            await dbPut("meta", "full_quran_search_v1", list);
            return fullSearchIndex;
          }
        } catch (err) {
          console.warn("Full search index fetch warning:", err);
        }
        return null;
      })();

      const result = await searchIndexPromise;
      searchIndexPromise = null;
      return result;
    }

    // ================= 5. MUSHAF THEMES & FONT SCALE =================
    function applyMushafThemeById(themeId) {
      const t = MUSHAF_THEMES.find((x) => x.id === themeId) || MUSHAF_THEMES[0];
      const root = document.documentElement;
      root.style.setProperty("--mushaf-bg", t.bg);
      root.style.setProperty("--mushaf-bg-edge", t.edge);
      root.style.setProperty("--mushaf-text", t.text);
      root.style.setProperty("--mushaf-border", t.border);
      root.style.setProperty("--mushaf-accent", t.accent);
      root.style.setProperty("--mushaf-frame-bg", t.frameBg);
      localStorage.setItem("tilawat_mushaf_theme", t.id);

      const isDarkPaper = ["night", "midnight", "amoled"].includes(t.id);
      document.getElementById("quickNightBtn").innerHTML = isDarkPaper ? SVG_SUN : SVG_MOON;
    }

    function applyMushafFontScale(scale) {
      mushafFontScale = Math.max(0.82, Math.min(1.2, Number(scale) || 1));
      document.documentElement.style.setProperty("--font-scale", String(mushafFontScale));
      localStorage.setItem("tilawat_mushaf_scale", String(mushafFontScale));
      const lbl = document.getElementById("mushafScaleLabel");
      const sl = document.getElementById("mushafScaleSlider");
      if (lbl) lbl.textContent = `${Math.round(mushafFontScale * 100)}%`;
      if (sl) sl.value = String(mushafFontScale);
    }

    function renderThemesModal() {
      const currentId = localStorage.getItem("tilawat_mushaf_theme") || "cream";
      const list = document.getElementById("mushafThemesList");
      list.innerHTML = MUSHAF_THEMES.map(
        (t) => `
        <button class="theme-option-btn" data-pick-theme="${t.id}"
          style="background:${t.bg}; color:${t.text}; border:2px solid ${t.id === currentId ? "#e0be74" : t.border};">
          <span>${t.id === currentId ? "✓ " : ""}${t.label}</span>
          <span style="font-size:10.5px; opacity:0.75; font-weight:400;">${t.sub}</span>
        </button>`
      ).join("");

      list.querySelectorAll("[data-pick-theme]").forEach((btn) => {
        btn.addEventListener("click", () => {
          applyMushafThemeById(btn.dataset.pickTheme);
          renderThemesModal();
        });
      });
    }

    document.getElementById("quickNightBtn").addEventListener("click", () => {
      const cur = localStorage.getItem("tilawat_mushaf_theme") || "cream";
      applyMushafThemeById(["night", "midnight", "amoled"].includes(cur) ? "cream" : "night");
    });

    document.getElementById("mushafScaleSlider").addEventListener("input", (e) => {
      applyMushafFontScale(e.target.value);
    });

    // ================= 6. QCF V2 FONT & PAGE RENDERING (TIMEOUT + FALLBACK) =================
    async function fetchWithTimeout(url, ms = 10000) {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), ms);
      try {
        return await fetch(url, { signal: ctrl.signal });
      } finally {
        clearTimeout(t);
      }
    }

    async function loadQcfPageFont(pageNum) {
      if (loadedQcfFonts.has(pageNum)) return true;
      const fontName = `QCF_V2_P${pageNum}`;
      const fontUrl = `https://verses.quran.foundation/fonts/quran/hafs/v2/woff2/p${pageNum}.woff2`;
      try {
        let fontRes = null;
        if (window.isSecureContext && "caches" in window) {
          try {
            const cache = await caches.open("tilawat-mushaf-fonts-v1");
            fontRes = await cache.match(fontUrl);
            if (!fontRes) {
              const fetched = await fetchWithTimeout(fontUrl, 4500);
              if (fetched.ok) {
                cache.put(fontUrl, fetched.clone());
                fontRes = fetched;
              }
            }
          } catch {
            fontRes = null;
          }
        }
        const font = fontRes
          ? new FontFace(fontName, await fontRes.arrayBuffer())
          : new FontFace(fontName, `url(${fontUrl})`);
        await Promise.race([
          font.load(),
          new Promise((_, rej) => setTimeout(() => rej(new Error("font timeout")), 4500))
        ]);
        document.fonts.add(font);
        loadedQcfFonts.add(pageNum);
        return true;
      } catch {
        return false;
      }
    }

    async function fetchPageData(pageNum) {
      let cached = await dbGet("pages", `page_${pageNum}`);
      if (cached && cached.verses && cached.verses.length) return cached;

      // Primary: Quran.com v4 (exact 15-line QCF Mushaf mapping)
      try {
        const url = `https://api.quran.com/api/v4/verses/by_page/${pageNum}?per_page=300&words=true&word_fields=code_v2,line_number,page_number,text_uthmani,audio_url&fields=chapter_id,juz_number,rub_el_hizb_number`;
        const res = await fetchWithTimeout(url, 9000);
        if (res.ok) {
          const json = await res.json();
          if (json && json.verses && json.verses.length) {
            dbPut("pages", `page_${pageNum}`, json);
            return json;
          }
        }
      } catch {}

      // Secondary Fallback: AlQuran.cloud Uthmani page API (never leaves page blank)
      const fbRes = await fetchWithTimeout(`https://api.alquran.cloud/v1/page/${pageNum}/quran-uthmani`, 9000);
      if (!fbRes.ok) throw new Error("Network error");
      const fbJson = await fbRes.json();
      const ayahs = fbJson?.data?.ayahs || [];
      const verses = ayahs.map((a, idx) => ({
        id: a.number,
        verse_key: `${a.surah.number}:${a.numberInSurah}`,
        page_number: pageNum,
        juz_number: a.juz,
        rub_el_hizb_number: a.hizbQuarter,
        words: a.text.split(/\s+/).filter(Boolean).map((tok) => ({
          code_v2: "",
          text_uthmani: tok,
          line_number: idx + 1,
          page_number: pageNum
        })).concat([{
          code_v2: "",
          text_uthmani: `﴿${a.numberInSurah}﴾`,
          line_number: idx + 1,
          page_number: pageNum
        }])
      }));
      return { verses, _fallback: true };
    }

    function getJuzHeaderText(verses) {
      if (!verses || !verses.length) return "الجزء الأول";
      const v = verses[0];
      const juzText = JUZ_NAMES[v.juz_number] || `الجزء ${v.juz_number}`;
      const rub = v.rub_el_hizb_number;
      if (!rub) return juzText;
      const hizb = Math.ceil(rub / 4);
      const pos = (rub - 1) % 4;
      const rubLabel = pos === 0 ? `الحزب ${hizb}` : pos === 1 ? `ربع الحزب ${hizb}` : pos === 2 ? `نصف الحزب ${hizb}` : `ثلاثة أرباع الحزب ${hizb}`;
      return `${juzText} • ${rubLabel}`;
    }

    function buildCornerSvg(posClass) {
      return `<svg class="frame-corner ${posClass}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 12V4a2 2 0 0 1 2-2h8"/><path d="M2 7c3 0 5-2 5-5"/><circle cx="7.5" cy="7.5" r="1.3" fill="currentColor"/></svg>`;
    }

    function buildOrnamentalBannerSvg() {
      return `
        <svg class="surah-banner-svg" viewBox="0 0 600 48" preserveAspectRatio="none" aria-hidden="true">
          <rect x="6" y="4" width="588" height="40" rx="9" fill="color-mix(in srgb, var(--mushaf-border) 15%, transparent)" stroke="var(--mushaf-border)" stroke-width="1.6"/>
          <rect x="12" y="9" width="576" height="30" rx="6" fill="none" stroke="var(--mushaf-border)" stroke-width="0.9" stroke-dasharray="4 3" opacity="0.82"/>
          <polygon points="34,24 46,12 58,24 46,36" fill="color-mix(in srgb, var(--mushaf-border) 28%, transparent)" stroke="var(--mushaf-border)" stroke-width="1.2"/>
          <polygon points="542,24 554,12 566,24 554,36" fill="color-mix(in srgb, var(--mushaf-border) 28%, transparent)" stroke="var(--mushaf-border)" stroke-width="1.2"/>
          <circle cx="46" cy="24" r="3" fill="var(--mushaf-border)"/>
          <circle cx="554" cy="24" r="3" fill="var(--mushaf-border)"/>
        </svg>`;
    }

    function buildPageElement(pageNum, pageData, fontLoaded) {
      const safePage = Math.max(1, Math.min(604, Number(pageNum) || 1));
      const verses = pageData?.verses || [];
      const linesDict = {};

      verses.forEach((v) => {
        const [vSurah, vAyah] = v.verse_key.split(":").map(Number);
        const fullText = (v.words || []).map((w) => w.text_uthmani).join(" ").trim();
        versesByKey.set(v.verse_key, {
          key: v.verse_key,
          surah: vSurah,
          ayah: vAyah,
          id: v.id,
          page: safePage,
          juz: v.juz_number,
          rub: v.rub_el_hizb_number,
          text: fullText
        });
const vWordsArr = v.words || [];
        let spokenWordCounter = 0; // عداد الكلمات المنطوقة فقط دون علامات الوقف

        vWordsArr.forEach((w, wIdx) => {
          const ln = w.line_number || 1;
          if (!linesDict[ln]) linesDict[ln] = [];

          const rawText = (w.text_uthmani || "").trim();
          const isEnd = w.char_type_name === "end" || (vWordsArr.length > 1 && wIdx === vWordsArr.length - 1 && /^[٠-٩0-9﴿﴾()]+$/.test(rawText));
          const isPause = w.char_type_name === "pause" || ["ج", "صل", "صلى", "قل", "قلى", "م", "مـ", "لا", "ـلا", "ۖ", "ۗ", "ۘ", "ۙ", "ۚ", "ۛ", "ۜ"].includes(rawText);

          let waudioPath = "";
          if (!isEnd && !isPause) {
            spokenWordCounter++;
            const s3 = String(vSurah).padStart(3, "0");
            const a3 = String(vAyah).padStart(3, "0");
            const w3 = String(spokenWordCounter).padStart(3, "0");
            waudioPath = `wbw/${s3}_${a3}_${w3}.mp3`;
          }

          linesDict[ln].push({
            code: w.code_v2,
            text: w.text_uthmani,
            audioUrl: waudioPath,
            key: v.verse_key,
            vSurah,
            vAyah,
            wIdx,
            isFirst: spokenWordCounter === 1 && !isPause,
            isEnd,
            isPause
          });
        });
      });

      const isSpecial = safePage === 1 || safePage === 2;
      const pageSurah = getSurahByPage(safePage);
      const juzHeader = getJuzHeaderText(verses);
      pageMetaMap.set(safePage, { surah: pageSurah, juzHeader });

      let hasNewSurah = false;
      let hasBismillah = false;
      Object.values(linesDict).forEach((arr) => {
        if (arr[0]?.vAyah === 1) {
          hasNewSurah = true;
          if (arr[0].vSurah !== 1 && arr[0].vSurah !== 9) hasBismillah = true;
        }
      });

      const extraCount = (hasNewSurah ? 1 : 0) + (hasBismillah ? 1 : 0);
      const baseSize = isSpecial
        ? "clamp(21px, 4.9vw, 30px)"
        : extraCount > 0
          ? "clamp(15.5px, 4.7vw, 24px)"
          : "clamp(16.5px, 5.2vw, 26px)";

      const pageEl = document.createElement("div");
      pageEl.className = "mushaf-page";
      pageEl.id = `mpage_${safePage}`;
      pageEl.dataset.page = String(safePage);

      const lineNums = Object.keys(linesDict).map(Number).sort((a, b) => a - b);
      const renderedHeaders = new Set();
      let linesHtml = "";

      lineNums.forEach((ln) => {
        const words = linesDict[ln];
        const first = words[0];
        if (first && first.vAyah === 1 && !renderedHeaders.has(first.vSurah)) {
          renderedHeaders.add(first.vSurah);
          const sObj = SURAHS.find((s) => s.n === first.vSurah);
          linesHtml += `
            <div class="surah-banner-wrap">
              ${buildOrnamentalBannerSvg()}
              <span class="surah-banner-title">سُورَةُ ${sObj ? sObj.name : ""}</span>
            </div>`;
          if (first.vSurah !== 1 && first.vSurah !== 9) {
            linesHtml += `<div class="bismillah-line">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>`;
          }
        }

const useQcf = Boolean(fontLoaded && !pageData?._fallback);
        const rowClass = isSpecial || words.length <= 3 ? "qcf-line-row center-line" : "qcf-line-row";
        const wordFont = useQcf ? `'QCF_V2_P${safePage}', 'Amiri Quran', serif` : `'Amiri Quran', serif`;

        linesHtml += `<div class="${rowClass}">`;
        words.forEach((w) => {
          const displayGlyph = useQcf && w.code ? w.code : escapeHtml(w.text || "");
const wid = `${w.key}:${w.wIdx}`;
          const isNonAudio = w.isEnd || w.isPause;
          linesHtml += `<span class="qcf-word ${w.isPause ? "is-pause-mark" : ""}" data-vkey="${w.key}" data-wid="${wid}" data-widx="${w.wIdx}" data-wtext="${escapeHtml(w.text || "")}" data-waudio="${w.audioUrl || ""}" data-wfirst="${w.isFirst ? "1" : "0"}" data-wend="${isNonAudio ? "1" : "0"}" style="font-family:${wordFont}; font-size:calc(${baseSize} * var(--font-scale));">${displayGlyph}</span>`;
             });
        linesHtml += `</div>`;
      });

      const bm = getSavedBookmark();
      const ribbonHtml = bm && Number(bm.page) === safePage ? `<div class="page-ribbon" title="علامة الوقف المحفوظة"></div>` : "";

      pageEl.innerHTML = `
        <div class="mushaf-page-frame">
          ${ribbonHtml}
          ${buildCornerSvg("tl")}${buildCornerSvg("tr")}${buildCornerSvg("bl")}${buildCornerSvg("br")}
          <div class="page-top-meta">

            <span>${juzHeader}</span>
            <span>سُورَةُ ${pageSurah.name}</span>
          </div>
          <div class="page-lines-box ${isSpecial ? "special-center" : ""} ${(!fontLoaded || pageData?._fallback) ? "fallback-text-mode" : ""}">
            ${linesHtml || `<div class="page-loading-box">تعذر تحميل الصفحة — تأكد من الاتصال بالإنترنت</div>`}
          </div>
          <div class="page-bottom-badge">
            <span class="page-num-cartouche">${SVG_DIAMOND}<span>صفحة ${safePage}</span>${SVG_DIAMOND}</span>
          </div>
        </div>`;

      return pageEl;
    }

    // ================= 7. OPEN PAGE WINDOW & SEAMLESS EXTENDING =================
    let openReqCounter = 0;

    async function openMushafAtPage(targetPage, highlightKey = null) {
      const p = Math.max(1, Math.min(604, Number(targetPage) || 1));
      const reqId = ++openReqCounter;
      const slider = document.getElementById("mushafSlider");

      stopAudio();
      currentPage = p;
      currentSurah = getSurahByPage(p);
      updateHeaderMeta(p);

      slider.innerHTML = `<div class="mushaf-page"><div class="mushaf-page-frame"><div class="page-loading-box">جاري فتح صفحة ${p}...</div></div></div>`;

      try {
        // Load & display the requested page FIRST for instant startup
        const [mainData, mainFontOk] = await Promise.all([fetchPageData(p), loadQcfPageFont(p)]);
        if (reqId !== openReqCounter) return;

        slider.innerHTML = "";
        loadedPages = [p];
        slider.appendChild(buildPageElement(p, mainData, mainFontOk));

        applyAllHighlights();
        updateHeaderMeta(p);

        if (highlightKey) {
          setTimeout(() => flashVerse(highlightKey), 240);
        }

        // Preload next & previous pages silently in background
        (async () => {
          if (reqId !== openReqCounter) return;
          await extendPages(1);
          if (reqId !== openReqCounter) return;
          await extendPages(-1);
        })();
      } catch (err) {
        console.error(err);
        slider.innerHTML = `<div class="mushaf-page"><div class="mushaf-page-frame"><div class="page-loading-box">تعذر تحميل صفحة ${p}، تأكد من الاتصال بالإنترنت ثم أعد المحاولة</div></div></div>`;
      }
    }

    async function extendPages(direction) {
      if (isExtending || !loadedPages.length) return;
      const slider = document.getElementById("mushafSlider");
      const targetP = direction === 1 ? loadedPages[loadedPages.length - 1] + 1 : loadedPages[0] - 1;
      if (targetP < 1 || targetP > 604 || loadedPages.includes(targetP)) return;

      isExtending = true;
      try {
        const [data, fontOk] = await Promise.all([fetchPageData(targetP), loadQcfPageFont(targetP)]);
        if (loadedPages.includes(targetP)) return;
        const pageEl = buildPageElement(targetP, data, fontOk);

        if (direction === 1) {
          slider.appendChild(pageEl);
          loadedPages.push(targetP);
        } else {
          const isVertical = slider.classList.contains("vscroll-mode");
          const prevScrollLeft = slider.scrollLeft;
          const prevScrollTop = slider.scrollTop;
          const prevHeight = slider.scrollHeight;
          const pageW = slider.clientWidth || window.innerWidth;

          slider.style.scrollSnapType = "none";
          slider.insertBefore(pageEl, slider.firstChild);
          loadedPages.unshift(targetP);

          if (isVertical) {
            slider.scrollTop = prevScrollTop + (slider.scrollHeight - prevHeight);
          } else {
            const anchorEl = document.getElementById(`mpage_${currentPage}`);
            if (anchorEl) {
              anchorEl.scrollIntoView({ behavior: "instant", inline: "start", block: "start" });
            }
          }
          setTimeout(() => {
            if (!slider.classList.contains("vscroll-mode")) slider.style.scrollSnapType = "x mandatory";
          }, 40);
        }
        applyAllHighlights();
      } catch {} finally {
        isExtending = false;
      }
    }

    function updateHeaderMeta(pageNum) {
      const safePage = Math.max(1, Math.min(604, Number(pageNum) || 1));
      currentPage = safePage;
      localStorage.setItem("tilawat_mushaf_page", String(safePage));
      const surah = getSurahByPage(safePage);
      if (surah && (!currentSurah || currentSurah.n !== surah.n)) {
        currentSurah = surah;
        if (isPlaying && !isPlayingQueue) stopAudio();
      }
      const meta = pageMetaMap.get(safePage);
      document.getElementById("surahScreenTitle").textContent = `سورة ${currentSurah.name}`;
      document.getElementById("surahHeaderSub").textContent = `صفحة ${safePage} • ${meta ? meta.juzHeader : ""}`;

      localStorage.setItem("tilawat_mushaf_last_read", JSON.stringify({
        page: safePage,
        surah: currentSurah.n,
        surahName: currentSurah.name,
        juzHeader: meta ? meta.juzHeader : "",
        updatedAt: Date.now()
      }));

      if (!isDraggingJump) {
        document.getElementById("mushafJumpSlider").value = String(safePage);
      }

      const bm = getSavedBookmark();
      document.getElementById("bookmarkJumpBtn").classList.toggle("hidden", !bm);
    }

    const mushafSlider = document.getElementById("mushafSlider");
    let scrollSettleTimer = null;

    mushafSlider.addEventListener("scroll", () => {
      if (!loadedPages.length) return;
      let visiblePage = currentPage;

      if (mushafSlider.classList.contains("vscroll-mode")) {
        const midY = mushafSlider.scrollTop + mushafSlider.clientHeight * 0.4;
        const children = Array.from(mushafSlider.children);
        for (const ch of children) {
          if (ch.offsetTop <= midY && ch.offsetTop + ch.offsetHeight >= midY) {
            visiblePage = Number(ch.dataset.page);
            break;
          }
        }
      } else {
        const pageW = mushafSlider.clientWidth || window.innerWidth;
        const idx = Math.max(0, Math.min(loadedPages.length - 1, Math.round(Math.abs(mushafSlider.scrollLeft) / pageW)));
        visiblePage = loadedPages[idx];
      }

      if (visiblePage && visiblePage !== currentPage) {
        updateHeaderMeta(visiblePage);
      }

      clearTimeout(scrollSettleTimer);
      scrollSettleTimer = setTimeout(() => {
        const idx = loadedPages.indexOf(currentPage);
        if (idx >= loadedPages.length - 1) extendPages(1);
        if (idx <= 0) extendPages(-1);
      }, 140);
    }, { passive: true });

    // ================= 8. TOUCH / MOUSE INTERACTION =================
    let pressTimer = null;
    let pointerDownPos = { x: 0, y: 0 };
    let pointerMoved = false;
    let longPressTriggered = false;

    mushafSlider.addEventListener("pointerdown", (e) => {
      const word = e.target.closest(".qcf-word");
      pointerMoved = false;
      longPressTriggered = false;
      pointerDownPos = { x: e.clientX, y: e.clientY };

      if (word && e.button === 0) {
        const vkey = word.dataset.vkey;
        pressTimer = setTimeout(() => {
          if (!pointerMoved) {
            longPressTriggered = true;
            if (navigator.vibrate) navigator.vibrate(25);
            openAyahActionSheet(vkey);
          }
        }, 460);
      }
    });

    mushafSlider.addEventListener("pointermove", (e) => {
      if (Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y) > 12) {
        pointerMoved = true;
        clearTimeout(pressTimer);
      }
    });

    mushafSlider.addEventListener("pointerup", (e) => {
      clearTimeout(pressTimer);
      if (pointerMoved || longPressTriggered) return;

      const word = e.target.closest(".qcf-word");
      if (isPickingEndAyah && word) {
        finishPickingRange(word.dataset.vkey);
        return;
      }

      if (hifzActive && word && word.dataset.wend !== "1") {
        handleHifzWordTap(word);
        return;
      }
if (wbwAudioMode && word && word.dataset.wend !== "1") {
        playWordAudio(word);
        return;
      }
      document.getElementById("mushafApp").classList.toggle("controls-hidden");
    });

    mushafSlider.addEventListener("pointercancel", () => clearTimeout(pressTimer));

    mushafSlider.addEventListener("contextmenu", (e) => {
      const word = e.target.closest(".qcf-word");
      if (word) {
        e.preventDefault();
        openAyahActionSheet(word.dataset.vkey);
      }
    });

    mushafSlider.addEventListener("dblclick", (e) => {
      const word = e.target.closest(".qcf-word");
      if (word) {
        e.preventDefault();
        openAyahActionSheet(word.dataset.vkey);
      }
    });

    // ================= 9. HIGHLIGHTS, BOOKMARKS & RIBBON SYNC =================
    function getSavedBookmark() {
      try { return JSON.parse(localStorage.getItem("tilawat_mushaf_bookmark") || "null"); } catch { return null; }
    }

    function syncPageBookmarkRibbons() {
      document.querySelectorAll(".page-ribbon").forEach((el) => el.remove());
      const bm = getSavedBookmark();
      if (!bm?.page) return;
      const frame = document.querySelector(`#mpage_${bm.page} .mushaf-page-frame`);
      if (frame) {
        const rib = document.createElement("div");
        rib.className = "page-ribbon";
        rib.title = "علامة الوقف المحفوظة";
        frame.prepend(rib);
      }
    }

    function applyAllHighlights() {
      document.querySelectorAll(".qcf-word").forEach((el) => {
        el.classList.remove("selected", "playing", "bookmarked");
      });

      const bm = getSavedBookmark();
      if (bm?.key) {
        document.querySelectorAll(`.qcf-word[data-vkey="${bm.key}"]`).forEach((el) => el.classList.add("bookmarked"));
      }
      syncPageBookmarkRibbons();

      if (ayahQueue.length) {
        ayahQueue.forEach((k) => {
          document.querySelectorAll(`.qcf-word[data-vkey="${k}"]`).forEach((el) => el.classList.add("selected"));
        });
      }

      if (isPlayingQueue && ayahQueue[queueIdx]) {
        const playingKey = ayahQueue[queueIdx];
        document.querySelectorAll(`.qcf-word[data-vkey="${playingKey}"]`).forEach((el) => el.classList.add("playing"));
      }
      if (typeof syncHifzHighlights === "function") syncHifzHighlights();
    }

    function flashVerse(vkey) {
      const els = document.querySelectorAll(`.qcf-word[data-vkey="${vkey}"]`);
      if (!els.length) return;
      els.forEach((el) => el.classList.add("flash"));
      setTimeout(() => els.forEach((el) => el.classList.remove("flash")), 2700);
    }

    // ================= 10. AYAH ACTION SHEET & RANGE SELECTION =================
    const ayahActionModal = document.getElementById("ayahActionModal");

    function openAyahActionSheet(vkey) {
      const v = versesByKey.get(vkey);
      if (!v) return;
      activeActionKey = vkey;
      const sObj = SURAHS.find((s) => s.n === v.surah);
      document.getElementById("actionAyahTitle").textContent = `سورة ${sObj ? sObj.name : ""} — الآية ${v.ayah}`;
      document.getElementById("actionAyahPreview").textContent = `﴿ ${v.text} ﴾`;
      ayahActionModal.classList.remove("hidden");
    }

    function closeAyahActionSheet() {
      ayahActionModal.classList.add("hidden");
    }

    document.getElementById("closeActionModalBtn").addEventListener("click", closeAyahActionSheet);
    document.getElementById("actCancelBtn").addEventListener("click", closeAyahActionSheet);
    ayahActionModal.addEventListener("click", (e) => { if (e.target === ayahActionModal) closeAyahActionSheet(); });

    document.getElementById("actBookmarkBtn").addEventListener("click", () => {
      closeAyahActionSheet();
      const v = versesByKey.get(activeActionKey);
      if (!v) return;
      const sObj = SURAHS.find((s) => s.n === v.surah);
      const snippet = v.text.length > 95 ? v.text.slice(0, 95) + "..." : v.text;
      localStorage.setItem("tilawat_mushaf_bookmark", JSON.stringify({
        key: v.key,
        surah: v.surah,
        surahName: sObj ? sObj.name : "",
        ayah: v.ayah,
        page: v.page,
        juz: v.juz || 1,
        text: snippet,
        savedAt: Date.now()
      }));
      document.getElementById("bookmarkJumpBtn").classList.remove("hidden");
      applyAllHighlights();
      showToast(`تم حفظ علامة الوقف (سورة ${sObj ? sObj.name : ""} • آية ${v.ayah}) وستظهر في الرئيسية ✓`);
    });

    document.getElementById("bookmarkJumpBtn").addEventListener("click", () => {
      const bm = getSavedBookmark();
      if (!bm) return showToast("لا توجد علامة وقف محفوظة.");
      openMushafAtPage(bm.page, bm.key);
    });

    document.getElementById("actPlayFromHereBtn").addEventListener("click", () => {
      closeAyahActionSheet();
      const rec = MUSHAF_RECITERS[currentReciter];
      if (rec?.fullSurahOnly) {
        showToast("الشيخ عبد الله القرافي متاح بالسورة كاملة فقط، غيّر القارئ للتشغيل آية بآية.");
        return;
      }
      const v = versesByKey.get(activeActionKey);
      if (!v) return;
      const sObj = SURAHS.find((s) => s.n === v.surah);
      if (!sObj) return;

      ayahQueue = [];
      for (let a = v.ayah; a <= sObj.ayat; a++) ayahQueue.push(`${v.surah}:${a}`);
      repeatMode = "ayah";
      repeatTarget = 1;
      currentRepeatIter = 1;
      queueIdx = 0;
      isPlayingQueue = true;
      document.getElementById("clearSelWrap").classList.remove("hidden");
      applyAllHighlights();
      playCurrentQueueAyah();
    });

    document.getElementById("actSelectRangeBtn").addEventListener("click", () => {
      closeAyahActionSheet();
      const rec = MUSHAF_RECITERS[currentReciter];
      if (rec?.fullSurahOnly) {
        showToast("الشيخ عبد الله القرافي متاح بالسورة كاملة فقط، اختر قارئاً آخر أولاً.");
        return;
      }
      startPickKey = activeActionKey;
      isPickingEndAyah = true;
      ayahQueue = [startPickKey];
      applyAllHighlights();
      document.getElementById("pickingBanner").classList.remove("hidden");
      document.getElementById("clearSelWrap").classList.remove("hidden");
      document.getElementById("mushafApp").classList.remove("controls-hidden");
    });

    document.getElementById("cancelPickingBtn").addEventListener("click", clearSelection);

    function finishPickingRange(endKey) {
      isPickingEndAyah = false;
      document.getElementById("pickingBanner").classList.add("hidden");

      const [s1, a1] = startPickKey.split(":").map(Number);
      const [s2, a2] = endKey.split(":").map(Number);
      if (s1 !== s2) {
        showToast("يرجى اختيار آية النهاية داخل نفس السورة.");
        clearSelection();
        return;
      }

      const startA = Math.min(a1, a2);
      const endA = Math.max(a1, a2);
      ayahQueue = [];
      for (let a = startA; a <= endA; a++) ayahQueue.push(`${s1}:${a}`);
      applyAllHighlights();

      const sObj = SURAHS.find((s) => s.n === s1);
      document.getElementById("repeatRangeSummary").textContent =
        `سورة ${sObj ? sObj.name : ""} • من الآية ${startA} إلى الآية ${endA} (${ayahQueue.length} آيات)`;
      document.getElementById("repeatModal").classList.remove("hidden");
    }

    document.querySelectorAll("#repeatModeRow [data-rmode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#repeatModeRow [data-rmode]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        repeatMode = btn.dataset.rmode;
      });
    });

    document.querySelectorAll("#repeatCountGrid [data-rcount]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#repeatCountGrid [data-rcount]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        repeatTarget = Number(btn.dataset.rcount);
      });
    });

    document.getElementById("closeRepeatModalBtn").addEventListener("click", () => {
      document.getElementById("repeatModal").classList.add("hidden");
    });

    document.getElementById("startRangePlayBtn").addEventListener("click", () => {
      document.getElementById("repeatModal").classList.add("hidden");
      queueIdx = 0;
      currentRepeatIter = 1;
      isPlayingQueue = true;
      document.getElementById("clearSelWrap").classList.remove("hidden");
      playCurrentQueueAyah();
    });

    function clearSelection() {
      isPickingEndAyah = false;
      startPickKey = null;
      ayahQueue = [];
      queueIdx = 0;
      repeatTarget = 1;
      currentRepeatIter = 1;
      document.getElementById("pickingBanner").classList.add("hidden");
      document.getElementById("clearSelWrap").classList.add("hidden");
      if (isPlayingQueue) stopAudio();
      applyAllHighlights();
      document.getElementById("audioStatus").textContent = "اضغط مطولاً على أي آية للتفسير، العلامة، أو التحديد";
    }

    document.getElementById("clearSelBtn").addEventListener("click", clearSelection);

    document.getElementById("actTafsirBtn").addEventListener("click", () => {
      closeAyahActionSheet();
      const v = versesByKey.get(activeActionKey);
      if (v) openTafsirModal(v.surah, v.ayah);
    });

    document.getElementById("actShareTextBtn").addEventListener("click", async () => {
      closeAyahActionSheet();
      const v = versesByKey.get(activeActionKey);
      if (!v) return;
      const sObj = SURAHS.find((s) => s.n === v.surah);
      const txt = `﴿ ${v.text} ﴾\n[سورة ${sObj ? sObj.name : ""} : الآية ${v.ayah}]\n— منصة تلاوات`;
      if (navigator.share) {
        navigator.share({ title: "آية من القرآن الكريم", text: txt }).catch(() => {});
      } else {
        await navigator.clipboard.writeText(txt);
        showToast("تم نسخ الآية ✓");
      }
    });

    document.getElementById("actShareImageBtn").addEventListener("click", () => {
      closeAyahActionSheet();
      const v = versesByKey.get(activeActionKey);
      if (v) openAyahStudioModal(v);
    });
// فتح نافذة مقارنة التلاوات
    document.getElementById("actCompareRecitersBtn")?.addEventListener("click", () => {
      closeAyahActionSheet();
      const v = versesByKey.get(activeActionKey);
      if (v) openAyahCompareModal(v);
    });

    // ================= 10D. INSTANT RECITER COMPARISON ENGINE =================
    const ayahCompareModal = document.getElementById("ayahCompareModal");
    let compareVerse = null;
    let compareAudio = new Audio();
    let compareCurrentReciterKey = null;
    let compareConsecutiveMode = false;
    let compareConsecutiveIdx = 0;

    // القراء الثلاثة للمقارنة (يمكن التبديل بينهم)
    const DEFAULT_COMPARE_KEYS = ["minsh", "basit", "husary"];
    const COMPARE_RECITERS_CONFIG = [
      { key: "minsh", name: "الشيخ محمد صديق المنشاوي", style: "المدرسة المصرية • الصوت الباكي وخشوع المقامات" },
      { key: "basit", name: "الشيخ عبد الباسط عبد الصمد", style: "المدرسة المصرية • الحنجرة الذهبية وقوة النفس" },
      { key: "husary", name: "الشيخ محمود خليل الحصري", style: "المدرسة المصرية • شيخ المقارئ والإتقان التجويدي" },
      { key: "afs", name: "الشيخ مشاري راشد العفاسي", style: "المدرسة الحجازية • عذوبة الصوت والترتيل الهادئ" }
    ];

    function stopCompareAudio() {
      compareAudio.pause();
      compareAudio.currentTime = 0;
      compareAudio.removeAttribute("src");
      compareCurrentReciterKey = null;
      compareConsecutiveMode = false;
      document.querySelectorAll(".compare-row").forEach((r) => r.classList.remove("is-active"));
      document.querySelectorAll(".compare-play-btn").forEach((b) => b.innerHTML = SVG_PLAY);
      document.querySelectorAll(".compare-track-fill").forEach((f) => f.style.width = "0%");
      const masterBtn = document.getElementById("startConsecutiveCompareBtn");
      if (masterBtn) masterBtn.textContent = "تشغيل الكل ▶";
    }

    function openAyahCompareModal(v) {
      compareVerse = v;
      stopAudio();
      stopCompareAudio();
      const sObj = SURAHS.find((s) => s.n === v.surah);
      document.getElementById("compareModalSub").textContent = `سورة ${sObj ? sObj.name : ""} — الآية ${v.ayah}`;
      document.getElementById("compareAyahPreview").textContent = `﴿ ${v.text} ﴾`;

      const list = document.getElementById("compareRecitersContainer");
      list.innerHTML = DEFAULT_COMPARE_KEYS.map((key) => {
        const conf = COMPARE_RECITERS_CONFIG.find((x) => x.key === key) || MUSHAF_RECITERS[key];
        return `
          <div class="compare-row" id="compareRow_${key}">
            <div class="compare-reciter-info">
              <span class="compare-reciter-name">${conf.name}</span>
              <span class="compare-reciter-style">${conf.style || "المصحف المرتل"}</span>
              <div class="compare-track-bar">
                <div class="compare-track-fill" id="compareFill_${key}"></div>
              </div>
            </div>
            <button type="button" class="compare-play-btn" data-compare-play="${key}" title="استماع">
              ${SVG_PLAY}
            </button>
          </div>`;
      }).join("");

      list.querySelectorAll("[data-compare-play]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const key = btn.dataset.comparePlay;
          if (compareCurrentReciterKey === key && !compareAudio.paused) {
            compareAudio.pause();
            btn.innerHTML = SVG_PLAY;
            document.getElementById(`compareRow_${key}`)?.classList.remove("is-active");
          } else {
            playCompareReciter(key);
          }
        });
      });

      ayahCompareModal.classList.remove("hidden");
    }

    function playCompareReciter(key) {
      if (!compareVerse) return;
      const url = getAyahAudioUrl(key, compareVerse.surah, compareVerse.ayah);
      if (!url) return showToast("الصوت غير متاح لهذا القارئ.");

      document.querySelectorAll(".compare-row").forEach((r) => r.classList.remove("is-active"));
      document.querySelectorAll(".compare-play-btn").forEach((b) => b.innerHTML = SVG_PLAY);
      document.querySelectorAll(".compare-track-fill").forEach((f) => f.style.width = "0%");

      compareCurrentReciterKey = key;
      const row = document.getElementById(`compareRow_${key}`);
      const btn = row?.querySelector(".compare-play-btn");
      row?.classList.add("is-active");
      if (btn) btn.innerHTML = SVG_PAUSE;

      compareAudio.crossOrigin = "anonymous";
      compareAudio.src = url;
      compareAudio.play().catch(() => showToast("تعذر تشغيل الصوت."));
    }

    compareAudio.addEventListener("timeupdate", () => {
      if (!compareAudio.duration || !compareCurrentReciterKey) return;
      const pct = (compareAudio.currentTime / compareAudio.duration) * 100;
      const fill = document.getElementById(`compareFill_${compareCurrentReciterKey}`);
      if (fill) fill.style.width = `${pct}%`;
    });

    compareAudio.addEventListener("ended", () => {
      const row = document.getElementById(`compareRow_${compareCurrentReciterKey}`);
      const btn = row?.querySelector(".compare-play-btn");
      if (btn) btn.innerHTML = SVG_PLAY;
      row?.classList.remove("is-active");

      // الانتقال التلقائي للقارئ التالي عند تفعيل التشغيل المتتابع
      if (compareConsecutiveMode) {
        compareConsecutiveIdx++;
        if (compareConsecutiveIdx < DEFAULT_COMPARE_KEYS.length) {
          playCompareReciter(DEFAULT_COMPARE_KEYS[compareConsecutiveIdx]);
        } else {
          stopCompareAudio();
          showToast("اكتملت مقارنة التلاوات للآية المباركة ✓");
        }
      } else {
        compareCurrentReciterKey = null;
      }
    });

    document.getElementById("startConsecutiveCompareBtn")?.addEventListener("click", () => {
      if (compareConsecutiveMode && !compareAudio.paused) {
        stopCompareAudio();
      } else {
        compareConsecutiveMode = true;
        compareConsecutiveIdx = 0;
        const masterBtn = document.getElementById("startConsecutiveCompareBtn");
        if (masterBtn) masterBtn.textContent = "إيقاف ⏹";
        playCompareReciter(DEFAULT_COMPARE_KEYS[0]);
      }
    });

    document.getElementById("closeCompareModalBtn")?.addEventListener("click", () => {
      stopCompareAudio();
      ayahCompareModal.classList.add("hidden");
    });
    ayahCompareModal?.addEventListener("click", (e) => {
      if (e.target === ayahCompareModal) {
        stopCompareAudio();
        ayahCompareModal.classList.add("hidden");
      }
    });

    // ================= 10E. ANIMATED AYAH VIDEO GENERATOR =================
    let isRecordingVideo = false;

    document.getElementById("studioRecordVideoBtn")?.addEventListener("click", async () => {
      if (!studioVerse || isRecordingVideo) return;
      const reciterKey = document.getElementById("studioReciterSelect")?.value || "minsh";
      const audioUrl = getAyahAudioUrl(reciterKey, studioVerse.surah, studioVerse.ayah);
      if (!audioUrl) return showToast("الصوت غير متاح لهذا القارئ.");

      const btn = document.getElementById("studioRecordVideoBtn");
      const progTrack = document.getElementById("studioVideoProgTrack");
      const progFill = document.getElementById("studioVideoProgFill");

      isRecordingVideo = true;
      btn.disabled = true;
      btn.textContent = "جاري تحميل الصوت وتجهيز الرندر...";
      progTrack?.classList.remove("hidden");
      if (progFill) progFill.style.width = "10%";

      try {
        // 1) جلب ملف الصوت وفك تشفيره لحساب المدة بدقة
        const audioRes = await fetch(audioUrl, { mode: "cors" });
        if (!audioRes.ok) throw new Error("تعذر جلب ملف الصوت");
        const audioBlob = await audioRes.blob();
        const arrayBuf = await audioBlob.arrayBuffer();

        const actx = new (window.AudioContext || window.webkitAudioContext)();
        const audioBuffer = await actx.decodeAudioData(arrayBuf);
        const durationSec = Math.min(30, audioBuffer.duration);

        // 2) إنشاء مسار الصوت المتزامن للتسجيل
        const dest = actx.createMediaStreamDestination();
        const sourceNode = actx.createBufferSource();
        sourceNode.buffer = audioBuffer;
        sourceNode.connect(dest);
        sourceNode.connect(actx.destination); // لسماع الصوت أثناء التوليد

        // 3) دمج فيديو الكانفاس والصوت في ستريم واحد
        const canvasStream = studioCanvas.captureStream(30);
        const combinedStream = new MediaStream([
          ...canvasStream.getVideoTracks(),
          ...dest.stream.getAudioTracks()
        ]);

        const mimeType = MediaRecorder.isTypeSupported("video/mp4;codecs=avc1")
          ? "video/mp4;codecs=avc1"
          : MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
            ? "video/webm;codecs=vp9"
            : "video/webm";

        const recorder = new MediaRecorder(combinedStream, { mimeType, videoBitsPerSecond: 4500000 });
        const recordedChunks = [];
        recorder.ondataavailable = (e) => { if (e.data.size > 0) recordedChunks.push(e.data); };

        recorder.start();
        sourceNode.start();

        const startTime = performance.now();
        const totalMs = durationSec * 1000;

        // 4) حلقة رندر متحركة (أنيميشن ذبذبات ونبض ذهبي حول الآية أثناء التلاوة)
        const animLoop = () => {
          if (!isRecordingVideo) return;
          const elapsed = performance.now() - startTime;
          const progress = Math.min(1, elapsed / totalMs);

          if (progFill) progFill.style.width = `${Math.round(progress * 100)}%`;
          btn.textContent = `🎬 جاري التسجيل الحي للستوري (${Math.round(progress * 100)}%)...`;

          // إعادة رسم البطاقة مع حركة جزيئات ونبض حي
          renderStudioCard();

          // رسم تأثيرات حية متحركة فوق الكانفاس
          const ctx = studioCanvas.getContext("2d");
          const W = studioCanvas.width;
          const H = studioCanvas.height;

          // هالة نبض مذهبة حول الإطار
          const pulseAlpha = 0.25 + Math.sin(elapsed / 260) * 0.15;
          ctx.strokeStyle = `rgba(224, 190, 116, ${pulseAlpha})`;
          ctx.lineWidth = 3;
          ctx.strokeRect(48, 48, W - 96, H - 96);

          // شريط تقدم التلاوة أسفل الآية
          ctx.fillStyle = "rgba(224, 190, 116, 0.75)";
          ctx.fillRect(120, H - 120, (W - 240) * progress, 4);

          if (progress < 1) {
            requestAnimationFrame(animLoop);
          } else {
            recorder.stop();
            try { actx.close(); } catch {}
          }
        };

        requestAnimationFrame(animLoop);

        // 5) عند اكتمال التسجيل
        recorder.onstop = async () => {
          isRecordingVideo = false;
          btn.disabled = false;
          btn.textContent = "🎬 توليد وتنزيل فيديو ستوري للآية (MP4/WebM)";
          progTrack?.classList.add("hidden");

          const ext = mimeType.includes("mp4") ? "mp4" : "webm";
          const videoBlob = new Blob(recordedChunks, { type: mimeType });
          const file = new File([videoBlob], `tilawat_story_${studioVerse.surah}_${studioVerse.ayah}.${ext}`, { type: mimeType });

          // مشاركة مباشرة أو تنزيل فوري
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            try {
              await navigator.share({ files: [file], title: `تلاوة آية من سورة ${studioVerse.surah}` });
              return;
            } catch {}
          }

          const a = document.createElement("a");
          a.download = file.name;
          a.href = URL.createObjectURL(videoBlob);
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 4000);
          showToast("تم توليد وتنزيل فيديو الستوري بنجاح ✓");
        };

      } catch (err) {
        console.error(err);
        isRecordingVideo = false;
        btn.disabled = false;
        btn.textContent = "🎬 توليد وتنزيل فيديو ستوري للآية (MP4/WebM)";
        progTrack?.classList.add("hidden");
        showToast("تعذر توليد الفيديو، تأكد من اتصال الإنترنت.");
      }
    });
    // ================= 10B. HIFZ / RECITATION TEST ENGINE =================
    const HIFZ_MISTAKES_KEY = "tilawat_hifz_mistakes_v1";
    let hifzActive = false;
    let hifzMode = "all"; // "all" or "first"
    const hifzRevealedSet = new Set(); // wid: "surah:ayah:wordIdx"
    let hifzMistakes = [];
    try { hifzMistakes = JSON.parse(localStorage.getItem(HIFZ_MISTAKES_KEY) || "[]"); } catch { hifzMistakes = []; }

    function saveHifzMistakes() {
      localStorage.setItem(HIFZ_MISTAKES_KEY, JSON.stringify(hifzMistakes));
      const badge = document.getElementById("hifzMistakesBadge");
      if (badge) badge.textContent = String(hifzMistakes.length);
    }

    function syncHifzHighlights() {
      const mistakeIds = new Set(hifzMistakes.map((m) => m.wid));
      document.querySelectorAll(".qcf-word").forEach((el) => {
        const wid = el.dataset.wid;
        if (!wid) return;
        el.classList.toggle("hifz-revealed", hifzActive && hifzRevealedSet.has(wid));
        el.classList.toggle("hifz-mistake", mistakeIds.has(wid));
      });
      const badge = document.getElementById("hifzMistakesBadge");
      if (badge) badge.textContent = String(hifzMistakes.length);
    }

    function setHifzModeActive(active) {
      hifzActive = active;
      const appEl = document.getElementById("mushafApp");
      const btn = document.getElementById("hifzModeBtn");
      const bar = document.getElementById("hifzControlBar");

      appEl.classList.toggle("hifz-active", active);
      appEl.classList.toggle("hifz-keep-first", active && hifzMode === "first");
      btn?.classList.toggle("hifz-on", active);
      bar?.classList.toggle("hidden", !active);

      if (active) {
        appEl.classList.remove("controls-hidden");
        showToast("وضع التسميع مفعّل — المس الكلمات المخفية لإظهارها تدريجياً");
      } else {
        hifzRevealedSet.clear();
        showToast("تم إنهاء وضع التسميع");
      }
      document.getElementById("hifzRestoreTriggerBtn")?.classList.add("hidden");
      syncHifzHighlights();
    }

    function handleHifzWordTap(wordEl) {
      const wid = wordEl.dataset.wid;
      if (!wid) return;
      const isCueFirst = hifzMode === "first" && wordEl.dataset.wfirst === "1";
      const alreadyRevealed = isCueFirst || hifzRevealedSet.has(wid);

      if (!alreadyRevealed) {
        hifzRevealedSet.add(wid);
        wordEl.classList.add("hifz-revealed");
        if (navigator.vibrate) navigator.vibrate(10);
        return;
      }

      // الكلمة ظاهرة بالفعل: لمسة إضافية تعلّمها كخطأ يحتاج مراجعة أو تزيل العلامة
      const existingIdx = hifzMistakes.findIndex((m) => m.wid === wid);
      if (existingIdx >= 0) {
        hifzMistakes.splice(existingIdx, 1);
        wordEl.classList.remove("hifz-mistake");
        saveHifzMistakes();
        showToast("تمت إزالة علامة الخطأ من هذه الكلمة");
      } else {
        const vkey = wordEl.dataset.vkey || "1:1";
        const [sNum, aNum] = vkey.split(":").map(Number);
        const sObj = SURAHS.find((s) => s.n === sNum);
        const vObj = versesByKey.get(vkey);
        const pageNum = Number(wordEl.closest(".mushaf-page")?.dataset.page || currentPage);
        hifzMistakes.unshift({
          wid,
          vkey,
          surah: sNum,
          surahName: sObj ? sObj.name : "",
          ayah: aNum,
          page: pageNum,
          wordText: wordEl.dataset.wtext || "كلمة",
          ayahSnippet: vObj ? vObj.text.slice(0, 80) : "",
          at: Date.now()
        });
        wordEl.classList.add("hifz-mistake");
        saveHifzMistakes();
        if (navigator.vibrate) navigator.vibrate(25);
        showToast("تمت إضافة الموضع إلى قائمة «مواضع تحتاج مراجعة»");
      }
    }

    document.getElementById("hifzModeBtn")?.addEventListener("click", () => setHifzModeActive(!hifzActive));
    document.getElementById("closeHifzBarBtn")?.addEventListener("click", () => setHifzModeActive(false));
// زر شاشة كاملة: إخفاء الأشرطة ورؤية الصفحة كاملة والكلمات مخفية
    document.getElementById("hifzHideControlsBtn")?.addEventListener("click", () => {
      document.getElementById("mushafApp").classList.add("controls-hidden");
      document.getElementById("hifzRestoreTriggerBtn")?.classList.remove("hidden");
    });

    // استعادة الأشرطة عند الضغط على الزر العائم
    document.getElementById("hifzRestoreTriggerBtn")?.addEventListener("click", () => {
      document.getElementById("mushafApp").classList.remove("controls-hidden");
      document.getElementById("hifzRestoreTriggerBtn")?.classList.add("hidden");
    });
    document.querySelectorAll("[data-hmode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        hifzMode = btn.dataset.hmode;
        document.querySelectorAll("[data-hmode]").forEach((b) => b.classList.toggle("active", b === btn));
        document.getElementById("mushafApp").classList.toggle("hifz-keep-first", hifzActive && hifzMode === "first");
        syncHifzHighlights();
      });
    });

    document.getElementById("hifzRevealNextBtn")?.addEventListener("click", () => {
      const pageEl = document.getElementById(`mpage_${currentPage}`);
      if (!pageEl) return;
      const words = Array.from(pageEl.querySelectorAll('.qcf-word:not([data-wend="1"])'));
      const nextHidden = words.find((w) => {
        if (hifzMode === "first" && w.dataset.wfirst === "1") return false;
        return !hifzRevealedSet.has(w.dataset.wid);
      });
      if (nextHidden) {
        hifzRevealedSet.add(nextHidden.dataset.wid);
        nextHidden.classList.add("hifz-revealed");
        if (navigator.vibrate) navigator.vibrate(10);
      } else {
        showToast("ظهرت جميع كلمات هذه الصفحة ✓");
      }
    });

    document.getElementById("hifzResetPageBtn")?.addEventListener("click", () => {
      const pageEl = document.getElementById(`mpage_${currentPage}`);
      if (!pageEl) return;
      pageEl.querySelectorAll(".qcf-word").forEach((w) => {
        hifzRevealedSet.delete(w.dataset.wid);
        w.classList.remove("hifz-revealed");
      });
      showToast("تمت إعادة إخفاء كلمات الصفحة للاختبار مجدداً");
    });

    // قائمة «مواضع تحتاج مراجعة»
    const hifzReviewModal = document.getElementById("hifzReviewModal");
    function renderHifzReviewList() {
      const listEl = document.getElementById("hifzReviewList");
      const subEl = document.getElementById("hifzReviewSub");
      if (!listEl) return;
      if (subEl) subEl.textContent = `${hifzMistakes.length} موضع مسجّل للمراجعة`;

      if (!hifzMistakes.length) {
        listEl.innerHTML = `<p style="text-align:center; padding:32px 14px; color:var(--ui-muted); font-size:14px;">لا توجد مواضع مسجلة للمراجعة حالياً — ممتاز! أثناء التسميع المس أي كلمة ظاهرة لتمييزها هنا.</p>`;
        return;
      }

      listEl.innerHTML = hifzMistakes
        .map(
          (m) => `
          <div class="mistake-row-card">
            <div style="flex:1; min-width:0; cursor:pointer;" data-jump-mistake-pg="${m.page}" data-jump-mistake-key="${m.vkey}">
              <div class="mistake-word-pill">${escapeHtml(m.wordText)}</div>
              <div style="font-size:12px; color:var(--gold); margin-top:2px;">سورة ${escapeHtml(m.surahName)} • الآية ${m.ayah} • صفحة ${m.page}</div>
            </div>
            <div style="display:flex; gap:6px; flex-shrink:0;">
              <button class="jump-tool-btn primary" data-jump-mistake-pg="${m.page}" data-jump-mistake-key="${m.vkey}" style="padding:6px 10px;">فتح</button>
              <button class="jump-tool-btn" data-done-mistake="${escapeHtml(m.wid)}" style="padding:6px 10px; color:#4ade80; border-color:rgba(74,222,128,0.4);">أُتقنت ✓</button>
            </div>
          </div>`
        )
        .join("");

      listEl.querySelectorAll("[data-jump-mistake-pg]").forEach((el) => {
        el.addEventListener("click", () => {
          hifzReviewModal.classList.add("hidden");
          openMushafAtPage(Number(el.dataset.jumpMistakePg), el.dataset.jumpMistakeKey);
        });
      });

      listEl.querySelectorAll("[data-done-mistake]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const wid = btn.dataset.doneMistake;
          hifzMistakes = hifzMistakes.filter((x) => x.wid !== wid);
          saveHifzMistakes();
          syncHifzHighlights();
          renderHifzReviewList();
          showToast("تمت إزالة الموضع من قائمة المراجعة ✓");
        });
      });
    }

    document.getElementById("openHifzReviewBtn")?.addEventListener("click", () => {
      renderHifzReviewList();
      hifzReviewModal.classList.remove("hidden");
    });
    document.getElementById("closeHifzReviewBtn")?.addEventListener("click", () => hifzReviewModal.classList.add("hidden"));
    hifzReviewModal?.addEventListener("click", (e) => { if (e.target === hifzReviewModal) hifzReviewModal.classList.add("hidden"); });

    document.getElementById("clearAllMistakesBtn")?.addEventListener("click", () => {
      if (!hifzMistakes.length) return;
      hifzMistakes = [];
      saveHifzMistakes();
      syncHifzHighlights();
      renderHifzReviewList();
      showToast("تم مسح قائمة المراجعة.");
    });

    // ================= 10C. AYAH CARD DESIGN STUDIO (9:16 & 1:1 + 4 THEMES + TAFSIR) =================
    const ayahStudioModal = document.getElementById("ayahStudioModal");
    const studioCanvas = document.getElementById("studioPreviewCanvas");
    let studioVerse = null;
    let studioRatio = "story"; // "story" (1080x1920) | "square" (1080x1080)
    let studioBg = "emerald"; // "emerald" | "parchment" | "night" | "midnight"
    let studioTafsirText = "";

    const STUDIO_THEMES = {
      emerald: {
        bgTop: "#0e3b2c", bgBot: "#05140e",
        frame: "#e0be74", frameInner: "rgba(224,190,116,0.45)",
        text: "#f8f4ea", accent: "#e0be74",
        tafsirBg: "rgba(255,255,255,0.07)", tafsirText: "rgba(248,244,234,0.88)",
        patternColor: "rgba(224,190,116,0.07)"
      },
      parchment: {
        bgTop: "#fcf6e8", bgBot: "#e9d7b1",
        frame: "#b88b3a", frameInner: "rgba(184,139,58,0.45)",
        text: "#1d1208", accent: "#7c5518",
        tafsirBg: "rgba(124,85,24,0.08)", tafsirText: "#3a2811",
        patternColor: "rgba(184,139,58,0.08)"
      },
      night: {
        bgTop: "#13171d", bgBot: "#040507",
        frame: "#d4af64", frameInner: "rgba(212,175,100,0.38)",
        text: "#f4f4f6", accent: "#e0be74",
        tafsirBg: "rgba(255,255,255,0.06)", tafsirText: "rgba(240,240,245,0.84)",
        patternColor: "rgba(255,255,255,0.04)"
      },
      midnight: {
        bgTop: "#102549", bgBot: "#050c1b",
        frame: "#e5c16c", frameInner: "rgba(229,193,108,0.42)",
        text: "#f2f6fc", accent: "#f4d35e",
        tafsirBg: "rgba(255,255,255,0.07)", tafsirText: "rgba(236,242,252,0.88)",
        patternColor: "rgba(244,211,94,0.06)"
      }
    };

    async function fetchShortMuyassarTafsir(surahNum, ayahNum) {
      const key = `ar.muyassar_${surahNum}`;
      let map = tafsirCache.get(key);
      if (!map) {
        try {
          const res = await fetchWithTimeout(`https://api.alquran.cloud/v1/surah/${surahNum}/ar.muyassar`, 8000);
          const json = await res.json();
          map = new Map((json.data?.ayahs || []).map((a) => [a.numberInSurah, a.text]));
          tafsirCache.set(key, map);
        } catch {
          return "";
        }
      }
      return map.get(ayahNum) || "";
    }

    function wrapArabicLines(ctx, text, maxWidth) {
      const words = String(text || "").split(/\s+/).filter(Boolean);
      const lines = [];
      let line = "";
      for (const w of words) {
        const test = line ? `${line} ${w}` : w;
        if (ctx.measureText(test).width > maxWidth && line) {
          lines.push(line);
          line = w;
        } else {
          line = test;
        }
      }
      if (line) lines.push(line);
      return lines;
    }

async function renderStudioCard() {
      if (!studioVerse || !studioCanvas) return;
      const sObj = SURAHS.find((s) => s.n === studioVerse.surah);
      const theme = STUDIO_THEMES[studioBg] || STUDIO_THEMES.emerald;
      const showTafsir = Boolean(document.getElementById("studioShowTafsir")?.checked && studioTafsirText);

      const W = 1080;
      const H = studioRatio === "story" ? 1920 : 1080;
      studioCanvas.width = W;
      studioCanvas.height = H;
      const ctx = studioCanvas.getContext("2d");

      // 1) ضمان تحميل جميع الخطوط العربية الرسمية قبل بدء الرسم
      try { await document.fonts.ready; } catch {}

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";

      // 2) خلفية ملكية ناعمة ومتدرجة
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, theme.bgTop);
      grad.addColorStop(1, theme.bgBot);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      const radial = ctx.createRadialGradient(W / 2, H * 0.36, 80, W / 2, H * 0.42, W * 0.75);
      radial.addColorStop(0, theme.patternColor);
      radial.addColorStop(1, "transparent");
      ctx.fillStyle = radial;
      ctx.fillRect(0, 0, W, H);

      // 3) الزخارف الهندسية الإسلامية الخفيفة
      ctx.save();
      ctx.strokeStyle = theme.patternColor;
      ctx.lineWidth = 1.4;
      const step = 120;
      for (let gx = 60; gx < W; gx += step) {
        for (let gy = 60; gy < H; gy += step) {
          ctx.beginPath();
          ctx.moveTo(gx, gy - 24);
          ctx.lineTo(gx + 24, gy);
          ctx.lineTo(gx, gy + 24);
          ctx.lineTo(gx - 24, gy);
          ctx.closePath();
          ctx.stroke();
        }
      }
      ctx.restore();

      // 4) الإطار الذهبي المزدوج والميداليات الركنية
      ctx.strokeStyle = theme.frame;
      ctx.lineWidth = 4;
      ctx.strokeRect(40, 40, W - 80, H - 80);
      ctx.strokeStyle = theme.frameInner;
      ctx.lineWidth = 1.6;
      ctx.strokeRect(56, 56, W - 112, H - 112);

      [[56, 56], [W - 56, 56], [56, H - 56], [W - 56, H - 56]].forEach(([cx, cy]) => {
        ctx.fillStyle = theme.frame;
        ctx.beginPath();
        ctx.arc(cx, cy, 7.5, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.textAlign = "center";
      ctx.direction = "rtl";

      // 5) ترويسة القرآن الكريم في الأعلى
      const topHeaderY = studioRatio === "story" ? 155 : 118;
      ctx.fillStyle = theme.accent;
      ctx.font = "bold 32px 'Amiri', serif";
      ctx.fillText("﴾ القرآن الكريم ﴿", W / 2, topHeaderY);

      ctx.strokeStyle = theme.frameInner;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(W / 2 - 95, topHeaderY + 24);
      ctx.lineTo(W / 2 + 95, topHeaderY + 24);
      ctx.stroke();

      // 6) تحديد النطاق الآمن لمنع أي تداخل نهائياً مع التوقيع السفلي
      const footerY = H - (studioRatio === "story" ? 82 : 62);
      const contentTop = topHeaderY + 54;
      const contentBottom = footerY - 42; // الحد الأقصى الذي يستحيل أن يتجاوزه أي نص أو صندوق
      const maxAvailableH = contentBottom - contentTop;

      // تهيئة نص الآية وتنسيق الأقواس
      const cleanAyahText = studioVerse.text.replace(/[\uFD3E\uFD3F]/g, "").trim();
      const fullAyah = `﴿ ${cleanAyahText} ﴾`;
      const maxTextW = W - 190;

      // 7) حساب خط التفسير وأبعاده الموزونة
      let tafsirLines = [];
      let tafsirFont = studioRatio === "story" ? 23 : 19;
      let tafsirLineH = studioRatio === "story" ? 40 : 32;
      let tafsirBoxH = 0;

      if (showTafsir) {
        ctx.font = `500 ${tafsirFont}px 'IBM Plex Sans Arabic', sans-serif`;
        const rawTafsirLines = wrapArabicLines(ctx, studioTafsirText.trim(), W - 260);
        const maxLinesAllowed = studioRatio === "story" ? 7 : 3;
        tafsirLines = rawTafsirLines.slice(0, maxLinesAllowed);
        if (rawTafsirLines.length > maxLinesAllowed && tafsirLines.length > 0) {
          tafsirLines[tafsirLines.length - 1] += " ...";
        }
        tafsirBoxH = tafsirLines.length * tafsirLineH + (studioRatio === "story" ? 72 : 58);
      }

      // 8) الموازنة الديناميكية لخط الآية وتباعد التشكيل (Line-Height 2.2)
      const surahRefH = studioRatio === "story" ? 54 : 44;
      const betweenGaps = showTafsir ? (studioRatio === "story" ? 58 : 36) : 24;
      const targetAyahH = maxAvailableH - (showTafsir ? tafsirBoxH : 0) - surahRefH - betweenGaps;

      let ayahFontSize = studioRatio === "story" ? (showTafsir ? 46 : 56) : (showTafsir ? 34 : 46);
      let ayahLineH = Math.round(ayahFontSize * 2.2);
      let ayahLines = [];

      while (ayahFontSize >= 23) {
        ctx.font = `${ayahFontSize}px 'Amiri Quran', 'Amiri', serif`;
        ayahLines = wrapArabicLines(ctx, fullAyah, maxTextW);
        ayahLineH = Math.round(ayahFontSize * 2.2);
        if (ayahLines.length * ayahLineH <= targetAyahH) break;
        ayahFontSize -= 2;
      }

      const totalBlockH = (ayahLines.length * ayahLineH) + surahRefH + betweenGaps + (showTafsir ? tafsirBoxH : 0);
      // توسيط المحتوى رأسياً داخل المساحة الآمنة
      let currentY = contentTop + Math.max(0, (maxAvailableH - totalBlockH) / 2) + (ayahLineH * 0.58);

      // 9) رسم نص الآية الكريمة
      ctx.fillStyle = theme.text;
      ctx.font = `${ayahFontSize}px 'Amiri Quran', 'Amiri', serif`;
      ayahLines.forEach((line) => {
        ctx.fillText(line, W / 2, currentY);
        currentY += ayahLineH;
      });

      // 10) رسم اسم السورة ورقم الآية
      currentY += (studioRatio === "story" ? 14 : 8);
      ctx.fillStyle = theme.accent;
      ctx.font = `bold ${studioRatio === "story" ? 31 : 26}px 'Amiri', serif`;
      ctx.fillText(`سورة ${sObj ? sObj.name : ""} — الآية ${studioVerse.ayah}`, W / 2, currentY);

      // 11) رسم بطاقة التفسير الميسر داخل المساحة المحسوبة
      if (showTafsir && tafsirBoxH > 0) {
        const boxTop = currentY + (studioRatio === "story" ? 30 : 18);
        const boxX = 85;
        const boxW = W - 170;

        ctx.fillStyle = theme.tafsirBg;
        ctx.strokeStyle = theme.frameInner;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(boxX, boxTop, boxW, tafsirBoxH, 18);
        else ctx.rect(boxX, boxTop, boxW, tafsirBoxH);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = theme.accent;
        ctx.font = `bold ${studioRatio === "story" ? 22 : 18}px 'IBM Plex Sans Arabic', sans-serif`;
        ctx.fillText("التفسير الميسر", W / 2, boxTop + (studioRatio === "story" ? 34 : 26));

        ctx.fillStyle = theme.tafsirText;
        ctx.font = `500 ${tafsirFont}px 'IBM Plex Sans Arabic', sans-serif`;
        let ty = boxTop + (studioRatio === "story" ? 72 : 56);
        tafsirLines.forEach((tl) => {
          ctx.fillText(tl, W / 2, ty);
          ty += tafsirLineH;
        });
      }

      // 12) توقيع المنصة في الأسفل
      ctx.fillStyle = theme.accent;
      ctx.globalAlpha = 0.85;
      ctx.font = `600 ${studioRatio === "story" ? 24 : 20}px 'IBM Plex Sans Arabic', sans-serif`;
      ctx.fillText("منصة تلاوات • القرآن الكريم", W / 2, footerY);
      ctx.globalAlpha = 1;
    }

    async function openAyahStudioModal(v) {
      studioVerse = v;
      studioTafsirText = "";
      const sObj = SURAHS.find((s) => s.n === v.surah);
      document.getElementById("studioAyahRef").textContent = `سورة ${sObj ? sObj.name : ""} — الآية ${v.ayah}`;
      ayahStudioModal.classList.remove("hidden");

      if (document.getElementById("studioShowTafsir")?.checked) {
        studioTafsirText = await fetchShortMuyassarTafsir(v.surah, v.ayah);
      }
      renderStudioCard();
    }

    document.getElementById("closeStudioModalBtn")?.addEventListener("click", () => ayahStudioModal.classList.add("hidden"));
    ayahStudioModal?.addEventListener("click", (e) => { if (e.target === ayahStudioModal) ayahStudioModal.classList.add("hidden"); });

    document.querySelectorAll("#studioRatioRow [data-sratio]").forEach((btn) => {
      btn.addEventListener("click", () => {
        studioRatio = btn.dataset.sratio;
        document.querySelectorAll("#studioRatioRow [data-sratio]").forEach((b) => b.classList.toggle("active", b === btn));
        renderStudioCard();
      });
    });

    document.querySelectorAll("#studioBgRow [data-sbg]").forEach((btn) => {
      btn.addEventListener("click", () => {
        studioBg = btn.dataset.sbg;
        document.querySelectorAll("#studioBgRow [data-sbg]").forEach((b) => b.classList.toggle("active", b === btn));
        renderStudioCard();
      });
    });

    document.getElementById("studioShowTafsir")?.addEventListener("change", async (e) => {
      if (e.target.checked && studioVerse && !studioTafsirText) {
        showToast("جاري جلب التفسير الميسر...");
        studioTafsirText = await fetchShortMuyassarTafsir(studioVerse.surah, studioVerse.ayah);
      }
      renderStudioCard();
    });

    document.getElementById("studioDownloadBtn")?.addEventListener("click", () => {
      if (!studioVerse || !studioCanvas) return;
      studioCanvas.toBlob((blob) => {
        const a = document.createElement("a");
        a.download = `tilawat_${studioVerse.surah}_${studioVerse.ayah}_${studioRatio}.png`;
        a.href = URL.createObjectURL(blob);
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        showToast("تم تنزيل بطاقة الآية بجودة عالية ✓");
      }, "image/png");
    });

    document.getElementById("studioShareBtn")?.addEventListener("click", () => {
      if (!studioVerse || !studioCanvas) return;
      studioCanvas.toBlob(async (blob) => {
        const file = new File([blob], `tilawat_${studioVerse.surah}_${studioVerse.ayah}.png`, { type: "image/png" });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({ files: [file], title: "آية من القرآن الكريم" });
            return;
          } catch {}
        }
        const a = document.createElement("a");
        a.download = file.name;
        a.href = URL.createObjectURL(blob);
        a.click();
        showToast("تم حفظ الصورة لمشاركتها ✓");
      }, "image/png");
    });

    // ================= 11. AUDIO ENGINE =================
    const audioEl = document.getElementById("audioPlayer");
    const playBtn = document.getElementById("playBtn");
    const seekbar = document.getElementById("audioSeekbar");
    const reciterSelect = document.getElementById("reciterSelect");

    reciterSelect.value = currentReciter;
    reciterSelect.addEventListener("change", () => {
      const next = reciterSelect.value;
      if (MUSHAF_RECITERS[next]?.fullSurahOnly && ayahQueue.length > 0) {
        showToast("الشيخ عبد الله القرافي للسورة كاملة فقط، ألغِ تحديد الآيات أولاً.");
        reciterSelect.value = currentReciter;
        return;
      }
      currentReciter = next;
      localStorage.setItem("tilawat_mushaf_reciter", currentReciter);
      stopAudio();
    });

    function getAyahAudioUrl(reciterKey, surahNum, ayahNum) {
      const rec = MUSHAF_RECITERS[reciterKey] || MUSHAF_RECITERS.minsh;
      const s3 = String(surahNum).padStart(3, "0");
      const a3 = String(ayahNum).padStart(3, "0");
      return rec.everyAyah ? `https://everyayah.com/data/${rec.everyAyah}/${s3}${a3}.mp3` : null;
    }

    async function playCurrentQueueAyah() {
      if (queueIdx >= ayahQueue.length) {
        if (repeatMode === "range" && (repeatTarget === 0 || currentRepeatIter < repeatTarget)) {
          currentRepeatIter++;
          queueIdx = 0;
        } else {
          stopAudio();
          showToast("انتهت تلاوة الآيات المحددة ✓");
          return;
        }
      }

      const vkey = ayahQueue[queueIdx];
      const [sNum, aNum] = vkey.split(":").map(Number);
      const sObj = SURAHS.find((s) => s.n === sNum);
      const url = getAyahAudioUrl(currentReciter, sNum, aNum);
      if (!url) {
        stopAudio();
        showToast("التشغيل آية بآية غير متاح لهذا القارئ.");
        return;
      }

      const vObj = versesByKey.get(vkey);
      if (vObj && vObj.page && vObj.page !== currentPage) {
        document.getElementById(`mpage_${vObj.page}`)?.scrollIntoView({ behavior: "smooth", inline: "start", block: "start" });
      }

      applyAllHighlights();
      audioEl.src = url;
      const repInfo =
        repeatTarget === 0
          ? " • تكرار ∞"
          : repeatTarget > 1
            ? ` • تكرار ${currentRepeatIter}/${repeatTarget}`
            : "";

      try {
        await audioEl.play();
        isPlaying = true;
        playBtn.innerHTML = SVG_PAUSE;
        document.getElementById("audioStatus").textContent =
          `سورة ${sObj ? sObj.name : ""} • الآية ${aNum}${repInfo}`;
        updateMediaSession(`سورة ${sObj ? sObj.name : ""} — الآية ${aNum}`, MUSHAF_RECITERS[currentReciter]?.name);
      } catch {
        const rec = MUSHAF_RECITERS[currentReciter];
        if (rec?.cdnId && vObj?.id) {
          audioEl.src = `https://cdn.islamic.network/quran/audio/128/${rec.cdnId}/${vObj.id}.mp3`;
          audioEl.play().catch(() => showToast("تعذر تشغيل صوت هذه الآية."));
        } else {
          showToast("تعذر تشغيل صوت هذه الآية، جرب قارئاً آخر.");
        }
      }
    }

    async function toggleAudio() {
      if (isPlaying) {
        audioEl.pause();
        isPlaying = false;
        playBtn.innerHTML = SVG_PLAY;
        document.getElementById("audioStatus").textContent = "متوقف مؤقتاً";
        return;
      }

      if (ayahQueue.length > 0) {
        isPlayingQueue = true;
        if (audioEl.src && audioEl.currentTime > 0 && !audioEl.ended) {
          audioEl.play().then(() => { isPlaying = true; playBtn.innerHTML = SVG_PAUSE; }).catch(() => {});
        } else {
          playCurrentQueueAyah();
        }
        return;
      }

      isPlayingQueue = false;
      const sNum = currentSurah.n;
      const n3 = String(sNum).padStart(3, "0");
      const rec = MUSHAF_RECITERS[currentReciter] || MUSHAF_RECITERS.minsh;
      const audioKey = `surah_${currentReciter}_${sNum}`;

      if (audioEl.src && audioEl.dataset.key === audioKey && audioEl.currentTime > 0 && !audioEl.ended) {
        audioEl.play().then(() => { isPlaying = true; playBtn.innerHTML = SVG_PAUSE; }).catch(() => {});
        return;
      }

      const offlineRec = await dbGet("audio", audioKey);
      if (offlineRec && offlineRec.blob instanceof Blob) {
        if (activeOfflineObjUrl) URL.revokeObjectURL(activeOfflineObjUrl);
        activeOfflineObjUrl = URL.createObjectURL(offlineRec.blob);
        audioEl.src = activeOfflineObjUrl;
      } else {
        audioEl.src = rec.fullUrl(n3);
      }
      audioEl.dataset.key = audioKey;

      try {
        await audioEl.play();
        isPlaying = true;
        playBtn.innerHTML = SVG_PAUSE;
        document.getElementById("audioStatus").textContent =
          `يُشغّل سورة ${currentSurah.name} كاملة${offlineRec ? " (أوفلاين ✓)" : ""}`;
        updateMediaSession(`سورة ${currentSurah.name}`, rec.name);
      } catch {
        showToast("تعذر تحميل الصوت لهذا القارئ حالياً.");
      }
    }

    function stopAudio() {
      audioEl.pause();
      audioEl.currentTime = 0;
      audioEl.removeAttribute("src");
      audioEl.dataset.key = "";
      isPlaying = false;
      isPlayingQueue = false;
      playBtn.innerHTML = SVG_PLAY;
      seekbar.value = 0;
      document.getElementById("audioCurrentTime").textContent = "00:00";
      document.getElementById("audioTotalTime").textContent = "00:00";
      applyAllHighlights();
    }

    playBtn.addEventListener("click", toggleAudio);

    audioEl.addEventListener("ended", () => {
      if (isPlayingQueue) {
        if (repeatMode === "ayah" && (repeatTarget === 0 || currentRepeatIter < repeatTarget)) {
          currentRepeatIter++;
          audioEl.currentTime = 0;
          playCurrentQueueAyah();
        } else {
          if (repeatMode === "ayah") currentRepeatIter = 1;
          queueIdx++;
          playCurrentQueueAyah();
        }
      } else {
        isPlaying = false;
        playBtn.innerHTML = SVG_PLAY;
      }
    });

    audioEl.addEventListener("timeupdate", () => {
      if (!isFinite(audioEl.duration) || !audioEl.duration) return;
      seekbar.value = (audioEl.currentTime / audioEl.duration) * 100;
      document.getElementById("audioCurrentTime").textContent = formatClock(audioEl.currentTime);
      document.getElementById("audioTotalTime").textContent = formatClock(audioEl.duration);
    });

    seekbar.addEventListener("input", () => {
      if (isFinite(audioEl.duration) && audioEl.duration > 0) {
        audioEl.currentTime = (seekbar.value / 100) * audioEl.duration;
      }
    });

    function updateMediaSession(title, artist) {
      if (!("mediaSession" in navigator)) return;
      navigator.mediaSession.metadata = new MediaMetadata({
        title,
        artist: artist || "منصة تلاوات",
        album: "المصحف الشريف"
      });
      navigator.mediaSession.setActionHandler("play", () => { if (!isPlaying) toggleAudio(); });
      navigator.mediaSession.setActionHandler("pause", () => { if (isPlaying) toggleAudio(); });
    }

    document.getElementById("downloadSurahBtn").addEventListener("click", async () => {
      const btn = document.getElementById("downloadSurahBtn");
      const origHtml = btn.innerHTML;
      const sNum = currentSurah.n;
      const n3 = String(sNum).padStart(3, "0");
      const rec = MUSHAF_RECITERS[currentReciter] || MUSHAF_RECITERS.minsh;
      const audioKey = `surah_${currentReciter}_${sNum}`;

      const existing = await dbGet("audio", audioKey);
      if (existing) {
        showToast(`سورة ${currentSurah.name} محفوظة بالفعل أوفلاين ✓`);
        return;
      }

      btn.disabled = true;
      btn.textContent = "…";
      showToast(`جاري حفظ سورة ${currentSurah.name} داخل التطبيق...`);

      const url = rec.fullUrl(n3);
      try {
        const res = await fetch(url, { mode: "cors" });
        if (!res.ok) throw new Error("CORS/HTTP");
        const blob = await res.blob();
        await dbPut("audio", audioKey, { key: audioKey, surah: sNum, reciter: currentReciter, url, blob, savedAt: Date.now() });
        showToast(`تم حفظ سورة ${currentSurah.name} (${(blob.size / 1048576).toFixed(1)} MB) أوفلاين ✓`);
      } catch {
        try {
          const opaque = await fetch(url, { mode: "no-cors" });
          const cache = await caches.open("tilawat-offline-audio-v1");
          await cache.put(url, opaque);
          await dbPut("audio", audioKey, { key: audioKey, surah: sNum, reciter: currentReciter, url, blob: null, savedAt: Date.now() });
          showToast(`تم حفظ سورة ${currentSurah.name} في ذاكرة التطبيق أوفلاين ✓`);
        } catch {
          showToast("تعذر حفظ السورة حالياً، تأكد من الاتصال بالإنترنت.");
        }
      } finally {
        btn.disabled = false;
        btn.innerHTML = origHtml;
      }
    });

    // ================= 12. TAFSIR MODAL =================
    const tafsirModal = document.getElementById("tafsirModal");

    async function openTafsirModal(surahNum, ayahNum) {
      activeTafsirSurah = surahNum;
      activeTafsirAyah = ayahNum;
      const sObj = SURAHS.find((s) => s.n === surahNum);
      tafsirModal.classList.remove("hidden");

      document.getElementById("tafsirTitle").textContent = `سورة ${sObj ? sObj.name : ""} — الآية ${ayahNum}`;
      document.getElementById("tafsirSub").textContent = TAFSIR_LABELS[selectedTafsir] || "التفسير";
      const vObj = versesByKey.get(`${surahNum}:${ayahNum}`);
      document.getElementById("tafsirAyahBox").textContent = vObj ? `﴿ ${vObj.text} ﴾` : `الآية ${ayahNum}`;

      document.querySelectorAll("#tafsirEditionsRow [data-tedition]").forEach((b) =>
        b.classList.toggle("active", b.dataset.tedition === selectedTafsir)
      );
      document.getElementById("tafsirPrevBtn").disabled = ayahNum <= 1;
      document.getElementById("tafsirNextBtn").disabled = sObj ? ayahNum >= sObj.ayat : true;

      const bodyEl = document.getElementById("tafsirBodyText");
      bodyEl.textContent = `جاري تحميل ${TAFSIR_LABELS[selectedTafsir]}...`;

      try {
        const key = `${selectedTafsir}_${surahNum}`;
        let map = tafsirCache.get(key);
        if (!map) {
          const res = await fetch(`https://api.alquran.cloud/v1/surah/${surahNum}/${selectedTafsir}`);
          const json = await res.json();
          map = new Map((json.data?.ayahs || []).map((a) => [a.numberInSurah, a.text]));
          tafsirCache.set(key, map);
        }
        bodyEl.textContent = map.get(ayahNum) || "لا يتوفر تفسير لهذه الآية في هذا الإصدار.";
      } catch {
        bodyEl.textContent = "تعذر تحميل التفسير حالياً، تأكد من الاتصال بالإنترنت.";
      }
    }

    document.getElementById("closeTafsirBtn").addEventListener("click", () => tafsirModal.classList.add("hidden"));
    tafsirModal.addEventListener("click", (e) => { if (e.target === tafsirModal) tafsirModal.classList.add("hidden"); });

    document.querySelectorAll("#tafsirEditionsRow [data-tedition]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedTafsir = btn.dataset.tedition;
        localStorage.setItem("selected_tafsir", selectedTafsir);
        openTafsirModal(activeTafsirSurah, activeTafsirAyah);
      });
    });

    document.getElementById("tafsirPrevBtn").addEventListener("click", () => {
      if (activeTafsirAyah > 1) openTafsirModal(activeTafsirSurah, activeTafsirAyah - 1);
    });
    document.getElementById("tafsirNextBtn").addEventListener("click", () => {
      const sObj = SURAHS.find((s) => s.n === activeTafsirSurah);
      if (sObj && activeTafsirAyah < sObj.ayat) openTafsirModal(activeTafsirSurah, activeTafsirAyah + 1);
    });
    document.getElementById("tafsirCopyBtn").addEventListener("click", async () => {
      const ayah = document.getElementById("tafsirAyahBox").textContent;
      const body = document.getElementById("tafsirBodyText").textContent;
      const title = document.getElementById("tafsirTitle").textContent;
      await navigator.clipboard.writeText(`${ayah}\n\n${TAFSIR_LABELS[selectedTafsir]} (${title}):\n${body}`);
      showToast("تم نسخ التفسير ✓");
    });

    // ================= 13. PAGE JUMP SLIDER =================
    const jumpSlider = document.getElementById("mushafJumpSlider");
    const pageBubble = document.getElementById("mushafPageBubble");

    jumpSlider.addEventListener("input", () => {
      isDraggingJump = true;
      const pg = Math.max(1, Math.min(604, Number(jumpSlider.value) || 1));
      const sObj = getSurahByPage(pg);
      pageBubble.textContent = `سورة ${sObj.name} — صفحة ${pg}`;
      pageBubble.classList.remove("hidden");
    });

    jumpSlider.addEventListener("change", () => {
      isDraggingJump = false;
      pageBubble.classList.add("hidden");
      const pg = Math.max(1, Math.min(604, Number(jumpSlider.value) || 1));
      if (loadedPages.includes(pg)) {
        document.getElementById(`mpage_${pg}`)?.scrollIntoView({ behavior: "smooth", inline: "start", block: "start" });
      } else {
        openMushafAtPage(pg);
      }
    });

    // ================= 14. AUTO-SCROLL ENGINE =================
    function setAutoScrollOpen(open) {
      autoScrollActive = open;
      const bar = document.getElementById("autoScrollBar");
      bar.classList.toggle("hidden", !open);
      mushafSlider.classList.toggle("vscroll-mode", open);

      if (open) {
        autoScrollPlaying = true;
        document.getElementById("autoScrollPlayBtn").innerHTML = SVG_PAUSE;
        document.getElementById(`mpage_${currentPage}`)?.scrollIntoView({ behavior: "instant", block: "start" });
        lastRafTs = performance.now();
        runAutoScrollLoop();
      } else {
        autoScrollPlaying = false;
        cancelAnimationFrame(autoScrollRaf);
        document.getElementById(`mpage_${currentPage}`)?.scrollIntoView({ behavior: "instant", inline: "start" });
      }
    }

    function runAutoScrollLoop(ts = performance.now()) {
      if (!autoScrollActive || !autoScrollPlaying) return;
      const dt = Math.min(60, ts - lastRafTs) / 1000;
      lastRafTs = ts;
      mushafSlider.scrollTop += autoScrollSpeed * dt * 1.4;
      autoScrollRaf = requestAnimationFrame(runAutoScrollLoop);
    }

    document.getElementById("toggleAutoScrollBtn").addEventListener("click", () => setAutoScrollOpen(!autoScrollActive));
    document.getElementById("closeAutoScrollBtn").addEventListener("click", () => setAutoScrollOpen(false));
    document.getElementById("autoScrollPlayBtn").addEventListener("click", () => {
      autoScrollPlaying = !autoScrollPlaying;
      document.getElementById("autoScrollPlayBtn").innerHTML = autoScrollPlaying ? SVG_PAUSE : SVG_PLAY;
      if (autoScrollPlaying) {
        lastRafTs = performance.now();
        runAutoScrollLoop();
      } else {
        cancelAnimationFrame(autoScrollRaf);
      }
    });

    document.getElementById("autoScrollSpeedSlider").addEventListener("input", (e) => {
      autoScrollSpeed = Number(e.target.value);
      document.getElementById("autoScrollSpeedLabel").textContent = String(autoScrollSpeed);
    });

    // ================= 15. UNIFIED PRO INDEX & FULL-QURAN ORDERED SEARCH =================
    const indexModal = document.getElementById("indexModal");
    const indexList = document.getElementById("indexListContainer");
    const searchInput = document.getElementById("mushafSearchInput");
    const clearSearchBtn = document.getElementById("clearSearchInputBtn");
    const browseTabsEl = document.getElementById("indexBrowseTabs");
    let activeBrowseTab = "surahs";
    let searchDebounce = null;
    let searchRenderSeq = 0;

    function openIndexModal(focusSearch = false) {
      indexModal.classList.remove("hidden");
      // Pre-warm the 6,236-ayah search index silently in the background
      ensureFullSearchIndex();
      if (focusSearch) {
        searchInput.focus();
      } else {
        searchInput.value = "";
        clearSearchBtn.classList.add("hidden");
        activeBrowseTab = "surahs";
        syncBrowseTabsUI();
      }
      renderIndexOrUnifiedSearch();
    }

    function syncBrowseTabsUI() {
      document.querySelectorAll("#indexBrowseTabs [data-itab]").forEach((b) =>
        b.classList.toggle("active", b.dataset.itab === activeBrowseTab)
      );
    }

    function buildSurahRowHtml(s) {
      return `
        <div class="surah-row-item" data-jump-pg="${s.startPage}">
          <div class="rub-star-badge">${SVG_RUB_STAR}<span>${s.n}</span></div>
          <div style="flex:1; min-width:0;">
            <div style="font-family:'Amiri',serif; font-size:17px; font-weight:700; color:var(--ui-text);">سورة ${s.name}</div>
            <div class="surah-type-meta">
              ${s.type === "مكية" ? SVG_MAKKI : SVG_MADANI}
              <span>${s.type} • ${s.ayat} آية</span>
            </div>
          </div>
          <span class="surah-page-pill">صفحة ${s.startPage}</span>
        </div>`;
    }

    async function renderIndexOrUnifiedSearch() {
      const seq = ++searchRenderSeq;
      const rawQ = searchInput.value.trim();
      clearSearchBtn.classList.toggle("hidden", !rawQ);

      // A) Empty Search -> Clean Browse Mode (Surahs or Juz)
      if (!rawQ) {
        browseTabsEl.classList.remove("hidden");
        if (activeBrowseTab === "surahs") {
          indexList.innerHTML = SURAHS.map(buildSurahRowHtml).join("");
        } else {
          indexList.innerHTML = JUZ_START_PAGES.map((pg, i) => {
            const sObj = getSurahByPage(pg);
            return `
            <div class="surah-row-item" data-jump-pg="${pg}">
              <div class="rub-star-badge">${SVG_RUB_STAR}<span>${i + 1}</span></div>
              <div style="flex:1; min-width:0;">
                <div style="font-family:'Amiri',serif; font-size:17px; font-weight:700; color:var(--ui-text);">${JUZ_NAMES[i + 1]}</div>
                <div class="surah-type-meta">يبدأ من سورة ${sObj.name}</div>
              </div>
              <span class="surah-page-pill">صفحة ${pg}</span>
            </div>`;
          }).join("");
        }
        bindIndexClicks();
        return;
      }

      // B) Unified Live Search Mode -> Hide tabs, show Page / Surahs FIRST, then ALL Ayahs in strict Surah 1 -> 114 order!
      browseTabsEl.classList.add("hidden");
      const nq = normalizeArabic(rawQ);
      let htmlParts = [];

      // 1. Direct Page Jump if user typed a number 1..604
      if (/^\d+$/.test(rawQ)) {
        const num = Number(rawQ);
        if (num >= 1 && num <= 604) {
          const sObj = getSurahByPage(num);
          htmlParts.push(`
            <div class="search-group-header">
              <span>الانتقال المباشر للصفحة</span>
            </div>
            <div class="surah-row-item" data-jump-pg="${num}">
              <div class="rub-star-badge">${SVG_RUB_STAR}<span>${num}</span></div>
              <div style="flex:1;">
                <div style="font-weight:700; color:var(--gold);">فتح صفحة ${num}</div>
                <div class="surah-type-meta">سورة ${sObj.name}</div>
              </div>
              <span class="surah-page-pill">انتقال ←</span>
            </div>`);
        }
      }

      // 2. Matching Surahs FIRST (ordered 1 -> 114)
      const matchedSurahs = SURAHS.filter(
        (s) => normalizeArabic(s.name).includes(nq) || String(s.n) === rawQ
      );
      if (matchedSurahs.length) {
        htmlParts.push(`
          <div class="search-group-header">
            <span>السور المطابقة</span>
            <span class="search-count-pill">${matchedSurahs.length}</span>
          </div>
          ${matchedSurahs.map(buildSurahRowHtml).join("")}`);
      }

      // 3. ALL Matching Ayahs across the entire Quran (Al-Fatiha -> An-Nas)
      if (nq.length >= 2 && !/^\d+$/.test(rawQ)) {
        // Show surahs immediately while full ayah index finishes if first time
        if (!fullSearchIndex) {
          indexList.innerHTML =
            htmlParts.join("") +
            `<div class="search-group-header"><span>الآيات المطابقة</span></div>
             <p style="text-align:center; padding:22px; color:var(--gold); font-size:13px;">جاري تجهيز فهرس البحث الشامل لجميع آيات المصحف (مرة واحدة فقط)...</p>`;
          bindIndexClicks();
        }

        const idxData = await ensureFullSearchIndex();
        if (seq !== searchRenderSeq) return;

        let ayahMatches = [];
        if (idxData) {
          for (let i = 0; i < idxData.length; i++) {
            if (idxData[i].n.includes(nq)) {
              ayahMatches.push(idxData[i]);
            }
          }
        } else {
          // Fallback if offline and index wasn't downloaded yet: search cached pages sorted 1->114
          const cachedPages = await dbGetAll("pages");
          for (const pData of cachedPages) {
            for (const v of (pData?.verses || [])) {
              const txt = (v.words || []).map((w) => w.text_uthmani).join(" ");
              if (normalizeArabic(txt).includes(nq)) {
                const [sN, aN] = v.verse_key.split(":").map(Number);
                ayahMatches.push({ s: sN, a: aN, p: Math.max(1, Number(v.page_number) || SURAH_START_PAGES[sN - 1]), t: txt });
              }
            }
          }
          ayahMatches.sort((x, y) => (x.s - y.s) || (x.a - y.a));
        }

        if (ayahMatches.length) {
          const displayLimit = 120;
          const visibleMatches = ayahMatches.slice(0, displayLimit);
          htmlParts.push(`
            <div class="search-group-header" style="margin-top:6px;">
              <span>الآيات المطابقة (مرتبة من الفاتحة للناس)</span>
              <span class="search-count-pill">${ayahMatches.length} آية</span>
            </div>
            ${visibleMatches
              .map((m) => {
                const sObj = SURAHS[m.s - 1];
                return `
                <div class="ayah-search-card" data-jump-pg="${m.p}" data-jump-verse="${m.s}:${m.a}">
                  <div class="ayah-search-text">${highlightMatchInArabic(m.t, rawQ)}</div>
                  <div class="ayah-search-foot">
                    <span>سورة ${sObj ? sObj.name : ""} • الآية ${m.a}</span>
                    <span class="surah-page-pill">صفحة ${m.p}</span>
                  </div>
                </div>`;
              })
              .join("")}
            ${ayahMatches.length > displayLimit ? `<p style="text-align:center; padding:10px; font-size:12px; color:var(--ui-muted);">يتم عرض أول ${displayLimit} آية من أصل ${ayahMatches.length} — أضف كلمة أخرى لتضييق النتائج.</p>` : ""}`);
        }
      }

      if (!htmlParts.length) {
        indexList.innerHTML = `<p style="text-align:center; padding:32px 16px; color:var(--ui-muted); font-size:14px;">لا توجد سور أو آيات مطابقة لـ «${escapeHtml(rawQ)}».</p>`;
        return;
      }

      indexList.innerHTML = htmlParts.join("");
      bindIndexClicks();
    }

    function bindIndexClicks() {
      indexList.querySelectorAll("[data-jump-pg]").forEach((row) => {
        row.addEventListener("click", () => {
          indexModal.classList.add("hidden");
          const vkey = row.dataset.jumpVerse || null;
          const pg = Math.max(1, Math.min(604, Number(row.dataset.jumpPg) || 1));
          openMushafAtPage(pg, vkey);
        });
      });
    }

    document.getElementById("openIndexBtn").addEventListener("click", () => openIndexModal(false));
    document.getElementById("openIndexHeaderBtn").addEventListener("click", () => openIndexModal(false));
    document.getElementById("openSearchBtn").addEventListener("click", () => openIndexModal(true));
    document.getElementById("closeIndexModalBtn").addEventListener("click", () => indexModal.classList.add("hidden"));
    indexModal.addEventListener("click", (e) => { if (e.target === indexModal) indexModal.classList.add("hidden"); });

    document.querySelectorAll("#indexBrowseTabs [data-itab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeBrowseTab = btn.dataset.itab;
        syncBrowseTabsUI();
        renderIndexOrUnifiedSearch();
      });
    });

    clearSearchBtn.addEventListener("click", () => {
      searchInput.value = "";
      searchInput.focus();
      renderIndexOrUnifiedSearch();
    });

    searchInput.addEventListener("input", () => {
      clearTimeout(searchDebounce);
      searchDebounce = setTimeout(renderIndexOrUnifiedSearch, 200);
    });

    // ================= 16. THEME & OFFLINE FULL MUSHAF DOWNLOAD MODAL =================
    const themeModal = document.getElementById("themeModal");
    document.getElementById("openThemeModalBtn").addEventListener("click", () => {
      renderThemesModal();
      themeModal.classList.remove("hidden");
    });
    document.getElementById("closeThemeModalBtn").addEventListener("click", () => themeModal.classList.add("hidden"));
    themeModal.addEventListener("click", (e) => { if (e.target === themeModal) themeModal.classList.add("hidden"); });

    const offlineModal = document.getElementById("offlineModal");
    async function refreshOfflineModalStats() {
      const count = await dbCount("pages");
      const pct = Math.round((count / 604) * 100);
      document.getElementById("offlinePagesStatus").textContent = `الصفحات المحفوظة أوفلاين: ${count} من 604`;
      document.getElementById("offlinePagesPct").textContent = `${pct}%`;
      document.getElementById("offlineProgressFill").style.width = `${pct}%`;
    }

    document.getElementById("offlineManagerBtn").addEventListener("click", () => {
      offlineModal.classList.remove("hidden");
      refreshOfflineModalStats();
    });
    document.getElementById("closeOfflineModalBtn").addEventListener("click", () => offlineModal.classList.add("hidden"));
    offlineModal.addEventListener("click", (e) => { if (e.target === offlineModal) offlineModal.classList.add("hidden"); });

    document.getElementById("startFullOfflineBtn").addEventListener("click", async () => {
      const startBtn = document.getElementById("startFullOfflineBtn");
      const stopBtn = document.getElementById("stopFullOfflineBtn");
      cancelFullOffline = false;
      startBtn.disabled = true;
      stopBtn.classList.remove("hidden");

      // Also save the full 6,236-ayah offline search index
      ensureFullSearchIndex();

      const fontCache = "caches" in window ? await caches.open("tilawat-mushaf-fonts-v1") : null;

      for (let p = 1; p <= 604; p++) {
        if (cancelFullOffline) break;
        const existing = await dbGet("pages", `page_${p}`);
        if (!existing) {
          try { await fetchPageData(p); } catch {}
        }
        if (fontCache) {
          const fUrl = `https://verses.quran.foundation/fonts/quran/hafs/v2/woff2/p${p}.woff2`;
          const fMatch = await fontCache.match(fUrl);
          if (!fMatch) {
            try {
              const r = await fetch(fUrl);
              if (r.ok) await fontCache.put(fUrl, r);
            } catch {}
          }
        }
        const pct = Math.round((p / 604) * 100);
        document.getElementById("offlinePagesStatus").textContent = `جاري الحفظ: صفحة ${p} من 604`;
        document.getElementById("offlinePagesPct").textContent = `${pct}%`;
        document.getElementById("offlineProgressFill").style.width = `${pct}%`;
      }

      startBtn.disabled = false;
      stopBtn.classList.add("hidden");
      refreshOfflineModalStats();
      showToast(cancelFullOffline ? "تم إيقاف التحميل، تم حفظ ما نُزّل." : "تم تحميل المصحف الشريف وفهرس البحث كاملاً أوفلاين ✓");
    });

    document.getElementById("stopFullOfflineBtn").addEventListener("click", () => {
      cancelFullOffline = true;
    });

    // ================= 17. INIT & DEEP LINKING FROM TILAWAT =================
    applyMushafThemeById(resolveInitialMushafTheme());
    applyMushafFontScale(mushafFontScale);

    const params = new URLSearchParams(window.location.search);
    const paramSurah = Number(params.get("surah") || 0);
    const paramPage = Number(params.get("page") || 0);
    const paramAyah = params.get("ayah") || null;

    const startPage = paramPage >= 1 && paramPage <= 604
      ? paramPage
      : paramSurah >= 1 && paramSurah <= 114
        ? SURAH_START_PAGES[paramSurah - 1]
        : currentPage;
// محرك نطق الكلمة بمفردها (Sheikh Al-Husary Teacher - QDC Audio)
    let wbwAudioMode = localStorage.getItem("tilawat_wbw_mode") === "1";
    const wbwAudioPlayer = new Audio();
    wbwAudioPlayer.crossOrigin = "anonymous";

    function playWordAudio(wordEl) {
      const audioPath = wordEl.dataset.waudio;
      if (!audioPath) {
        showToast("الصوت غير متوفر لهذه الكلمة بمفردها.");
        return;
      }
      document.querySelectorAll(".qcf-word.word-playing").forEach((el) => el.classList.remove("word-playing"));
      wordEl.classList.add("word-playing");

      wbwAudioPlayer.pause();
      wbwAudioPlayer.src = `https://audio.qurancdn.com/${audioPath}`;
      wbwAudioPlayer.play().catch(() => showToast("تعذر تحميل نطق الكلمة."));

      wbwAudioPlayer.onended = () => wordEl.classList.remove("word-playing");
      wbwAudioPlayer.onerror = () => wordEl.classList.remove("word-playing");
    }

    const wbwBtn = document.getElementById("wbwAudioModeBtn");
    if (wbwBtn) {
      wbwBtn.classList.toggle("wbw-on", wbwAudioMode);
      wbwBtn.addEventListener("click", () => {
        wbwAudioMode = !wbwAudioMode;
        localStorage.setItem("tilawat_wbw_mode", wbwAudioMode ? "1" : "0");
        wbwBtn.classList.toggle("wbw-on", wbwAudioMode);
        if (wbwAudioMode && hifzActive) setHifzModeActive(false);
        showToast(wbwAudioMode ? "وضع التلقين مفعّل: المس أي كلمة للاستماع لنطقها بالترتيل 🔊" : "تم إيقاف وضع التلقين");
      });
    }
    openMushafAtPage(startPage, paramAyah);
  </script>
  <script src="protect.js"></script>
</body>
</html>
