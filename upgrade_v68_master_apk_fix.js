const fs = require("fs");

function patchFile(filePath, mutator) {
  const content = fs.readFileSync(filePath, "utf8");
  const updated = mutator(content);
  fs.writeFileSync(filePath, updated, "utf8");
  console.log("✅ تم تحديث:", filePath);
}

// ============================================================================
// 1. ترقية .github/workflows/build-offline-apk.yml
//    (صلاحية المايك + إصلاح صوت الأذان + الذكر الدوري + الرجوع الذكي + مشغل الخلفية وشاشة القفل)
// ============================================================================
const BUILD_APK_YML = String.raw`name: Build Full Offline Quran + Adhan APK

on:
  workflow_dispatch:

permissions:
  contents: write

jobs:
  build-apk:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: "20"

      - name: Setup Java 17
        uses: actions/setup-java@v4
        with:
          distribution: "temurin"
          java-version: "17"

      - name: Prepare web assets, Verified 6 Muezzin Adhans & 604 Mushaf offline bundle
        run: |
          set -e
          mkdir -p www/assets/adhan
          for d in css js ota assets icons images fonts data; do [ -d "$d" ] && cp -r "$d" www/; done
          cp -f *.html *.json sw.js www/ 2>/dev/null || true
          cp -rf assets css js ota www/ 2>/dev/null || true

          # دالة تنزيل موثوقة تتحقق من حجم ونوع ملف MP3 الفعلي (أكبر من 15KB وليس HTML)
          fetch_valid_adhan() {
            local out="$1"
            shift
            for url in "$@"; do
              rm -f "$out"
              if curl -fsSL --connect-timeout 15 --max-time 45 -A "Mozilla/5.0 (Linux; Android 14)" "$url" -o "$out"; then
                local sz
                sz=$(wc -c < "$out" 2>/dev/null || echo 0)
                if [ "$sz" -gt 15000 ] && ! head -c 256 "$out" | grep -qiE "<html|<!doctype"; then
                  echo "✅ Adhan OK: $out ($sz bytes) from $url"
                  return 0
                fi
              fi
              rm -f "$out"
            done
            echo "⚠️ Failed all URLs for $out"
            return 1
          }

          fetch_valid_adhan www/assets/adhan/adhan_makkah.mp3 \
            "https://www.islamcan.com/audio/adhan/azan1.mp3" \
            "https://cdn.aladhan.com/audio/adhans/a1.mp3" \
            "https://www.islamcan.com/audio/adhan/azan2.mp3" || true

          fetch_valid_adhan www/assets/adhan/adhan_madinah.mp3 \
            "https://www.islamcan.com/audio/adhan/azan2.mp3" \
            "https://cdn.aladhan.com/audio/adhans/a2.mp3" \
            "https://www.islamcan.com/audio/adhan/azan1.mp3" || true

          fetch_valid_adhan www/assets/adhan/adhan_egypt.mp3 \
            "https://www.islamcan.com/audio/adhan/azan3.mp3" \
            "https://cdn.aladhan.com/audio/adhans/a4.mp3" \
            "https://www.islamcan.com/audio/adhan/azan4.mp3" || true

          fetch_valid_adhan www/assets/adhan/adhan_afasy.mp3 \
            "https://www.islamcan.com/audio/adhan/azan19.mp3" \
            "https://www.islamcan.com/audio/adhan/azan20.mp3" \
            "https://cdn.aladhan.com/audio/adhans/a9.mp3" \
            "https://cdn.aladhan.com/audio/adhans/a3.mp3" || true

          fetch_valid_adhan www/assets/adhan/adhan_aqsa.mp3 \
            "https://www.islamcan.com/audio/adhan/azan6.mp3" \
            "https://cdn.aladhan.com/audio/adhans/a7.mp3" \
            "https://www.islamcan.com/audio/adhan/azan5.mp3" || true

          fetch_valid_adhan www/assets/adhan/adhan_tilawat_calm.mp3 \
            "https://www.islamcan.com/audio/adhan/azan4.mp3" \
            "https://cdn.aladhan.com/audio/adhans/a3.mp3" \
            "https://www.islamcan.com/audio/adhan/azan1.mp3" || true

          # ضمان عدم وجود أي ملف أذان ناقص بنسخ أول ملف سليم كبديل فوري
          FIRST_VALID=$(find www/assets/adhan -name "*.mp3" -size +15k | head -n 1 || true)
          for f in adhan_makkah.mp3 adhan_madinah.mp3 adhan_egypt.mp3 adhan_afasy.mp3 adhan_aqsa.mp3 adhan_tilawat_calm.mp3; do
            if [ ! -s "www/assets/adhan/$f" ] && [ -n "$FIRST_VALID" ]; then
              cp -f "$FIRST_VALID" "www/assets/adhan/$f"
            fi
          done
          ls -lh www/assets/adhan/

          cat << 'EOF' > build-bundle.js
          const fs = require("fs");
          const path = require("path");
          const OUT_DIR = path.join(__dirname, "www", "offline-bundle");
          const FONTS_DIR = path.join(OUT_DIR, "fonts");
          const PAGES_DIR = path.join(OUT_DIR, "pages");
          fs.mkdirSync(FONTS_DIR, { recursive: true });
          fs.mkdirSync(PAGES_DIR, { recursive: true });
          const HEADERS = { "User-Agent": "Mozilla/5.0 (TilawatBuilder/2.0)", "Accept": "*/*" };
          const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
          const normAr = (t = "") => String(t).replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي").replace(/\s+/g, " ").trim().toLowerCase();

          async function fetchRetry(url, bin = false, retries = 5) {
            for (let i = 0; i < retries; i++) {
              try {
                const r = await fetch(url, { headers: HEADERS });
                if (!r.ok) throw new Error("HTTP " + r.status);
                return bin ? Buffer.from(await r.arrayBuffer()) : await r.json();
              } catch (e) { if (i === retries - 1) throw e; await sleep(800 * (i + 1)); }
            }
          }

          async function main() {
            for (let s = 1; s <= 604; s += 20) {
              const b = [];
              for (let p = s; p < Math.min(605, s + 20); p++) {
                b.push(fetchRetry("https://verses.quran.foundation/fonts/quran/hafs/v2/woff2/p" + p + ".woff2", true).then((buf) => fs.writeFileSync(path.join(FONTS_DIR, "p" + p + ".woff2"), buf)));
              }
              await Promise.all(b);
            }
            const pagesMap = Array.from({ length: 605 }, () => []);
            for (let ch = 1; ch <= 114; ch++) {
              let pg = 1;
              while (pg <= 10) {
                const j = await fetchRetry("https://api.quran.com/api/v4/verses/by_chapter/" + ch + "?mushaf=1&words=true&word_fields=code_v2,line_number,page_number,v2_page,text_uthmani&fields=chapter_id,juz_number,rub_el_hizb_number&per_page=50&page=" + pg);
                for (const v of (j.verses || [])) {
                  const ps = new Set();
                  for (const w of (v.words || [])) { const vp = Number(w.v2_page || w.page_number || 0); if (vp >= 1 && vp <= 604) ps.add(vp); }
                  for (const vp of ps) pagesMap[vp].push(v);
                }
                if (!j.pagination?.next_page) break;
                pg = j.pagination.next_page;
              }
              if (ch % 15 === 0) await sleep(200);
            }
            for (let p = 1; p <= 604; p++) {
              pagesMap[p].sort((a, b) => { const [s1, a1] = a.verse_key.split(":").map(Number); const [s2, a2] = b.verse_key.split(":").map(Number); return (s1 - s2) || (a1 - a2); });
              fs.writeFileSync(path.join(PAGES_DIR, "p" + p + ".json"), JSON.stringify({ verses: pagesMap[p], _v2Complete: true }));
            }
            const sj = await fetchRetry("https://api.alquran.cloud/v1/quran/quran-simple-clean");
            const list = [];
            for (const s of (sj.data?.surahs || [])) for (const a of (s.ayahs || [])) list.push({ s: s.number, a: a.numberInSurah, p: Math.max(1, Number(a.page) || 1), t: a.text || "", n: normAr(a.text || "") });
            list.sort((x, y) => (x.s - y.s) || (x.a - y.a));
            fs.writeFileSync(path.join(OUT_DIR, "search-index.json"), JSON.stringify(list));
          }
          main().catch((e) => { console.error(e); process.exit(1); });
          EOF
          node build-bundle.js

      - name: Setup Capacitor Android + Native Adhan, Mic, Back Navigation & Media Notification Service
        run: |
          set -e
          rm -f package.json package-lock.json
          npm init -y
          npm install @capacitor/core@6 @capacitor/cli@6 @capacitor/android@6

          cat << 'EOF' > capacitor.config.json
          { "appId": "app.tilawat.quran", "appName": "Tilawat", "webDir": "www", "server": { "androidScheme": "https" } }
          EOF
          npx cap add android

          # إضافة مكتبة androidx.media لدعم MediaSession وإشعار التحكم بشاشة القفل
          node -e '
            const fs = require("fs");
            const gp = "android/app/build.gradle";
            let g = fs.readFileSync(gp, "utf8");
            if (!g.includes("androidx.media:media")) {
              g = g.replace("dependencies {", "dependencies {\n    implementation \"androidx.media:media:1.7.0\"");
              fs.writeFileSync(gp, g);
            }
          '

          # نسخ ملفات الأذان السليمة إلى res/raw لتشغيلها أوفلاين من الخلفية
          mkdir -p android/app/src/main/res/raw
          cp -f www/assets/adhan/*.mp3 android/app/src/main/res/raw/ 2>/dev/null || true
          ls -lh android/app/src/main/res/raw/

          # اسم التطبيق العربي
          cat << 'EOF' > android/app/src/main/res/values/strings.xml
          <?xml version='1.0' encoding='utf-8'?>
          <resources>
              <string name="app_name">منصة تلاوات</string>
              <string name="title_activity_main">منصة تلاوات</string>
              <string name="package_name">app.tilawat.quran</string>
              <string name="custom_url_scheme">app.tilawat.quran</string>
          </resources>
          EOF

          JAVA_DIR="android/app/src/main/java/app/tilawat/quran"

          # 1) MainActivity (صلاحية المايك في WebView + الرجوع الذكي بالسحب من الجنب + فتح فوق شاشة القفل)
          cat << 'EOF' > "$JAVA_DIR/MainActivity.java"
          package app.tilawat.quran;

          import android.Manifest;
          import android.content.Intent;
          import android.content.pm.PackageManager;
          import android.os.Build;
          import android.os.Bundle;
          import android.os.Handler;
          import android.os.Looper;
          import android.view.WindowManager;
          import android.webkit.PermissionRequest;
          import android.webkit.WebView;
          import android.widget.Toast;
          import androidx.activity.OnBackPressedCallback;
          import androidx.annotation.NonNull;
          import androidx.core.app.ActivityCompat;
          import androidx.core.content.ContextCompat;
          import androidx.core.view.WindowCompat;
          import androidx.core.view.WindowInsetsCompat;
          import androidx.core.view.WindowInsetsControllerCompat;
          import com.getcapacitor.BridgeActivity;
          import com.getcapacitor.BridgeWebChromeClient;
          import org.json.JSONObject;

          public class MainActivity extends BridgeActivity {
              public static volatile MainActivity currentInstance;
              private static final int REQ_WEB_MIC = 4055;
              private PermissionRequest pendingWebPermReq;
              private long lastBackPressMs = 0L;

              @Override
              protected void onCreate(Bundle savedInstanceState) {
                  registerPlugin(TilawatAdhanPlugin.class);
                  registerPlugin(TilawatMediaPlugin.class);
                  super.onCreate(savedInstanceState);
                  currentInstance = this;

                  applyLockScreenFlagsIfNeeded(getIntent());
                  getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                  WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
                  WindowInsetsControllerCompat c = new WindowInsetsControllerCompat(getWindow(), getWindow().getDecorView());
                  c.hide(WindowInsetsCompat.Type.statusBars());
                  c.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);

                  setupMicEnabledWebChromeClient();
                  setupSmartBackNavigation();
                  dispatchAdhanIntentToWeb(getIntent());
              }

              @Override
              public void onDestroy() {
                  if (currentInstance == this) currentInstance = null;
                  super.onDestroy();
              }

              @Override
              protected void onNewIntent(Intent intent) {
                  super.onNewIntent(intent);
                  setIntent(intent);
                  applyLockScreenFlagsIfNeeded(intent);
                  dispatchAdhanIntentToWeb(intent);
              }

              public void evalJsSafe(final String js) {
                  runOnUiThread(() -> {
                      try {
                          if (getBridge() != null && getBridge().getWebView() != null) {
                              getBridge().getWebView().evaluateJavascript(js, null);
                          }
                      } catch (Exception ignored) {}
                  });
              }

              private void setupMicEnabledWebChromeClient() {
                  try {
                      if (getBridge() == null || getBridge().getWebView() == null) return;
                      getBridge().getWebView().setWebChromeClient(new BridgeWebChromeClient(getBridge()) {
                          @Override
                          public void onPermissionRequest(final PermissionRequest request) {
                              runOnUiThread(() -> handleWebPermissionRequest(request));
                          }
                      });
                  } catch (Exception ignored) {}
              }

              private void handleWebPermissionRequest(PermissionRequest request) {
                  if (request == null) return;
                  boolean needsAudio = false;
                  for (String res : request.getResources()) {
                      if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(res)) {
                          needsAudio = true;
                          break;
                      }
                  }
                  if (needsAudio) {
                      if (ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
                          request.grant(request.getResources());
                      } else {
                          pendingWebPermReq = request;
                          ActivityCompat.requestPermissions(this, new String[]{Manifest.permission.RECORD_AUDIO}, REQ_WEB_MIC);
                      }
                  } else {
                      request.grant(request.getResources());
                  }
              }

              @Override
              public void onRequestPermissionsResult(int requestCode, @NonNull String[] permissions, @NonNull int[] grantResults) {
                  super.onRequestPermissionsResult(requestCode, permissions, grantResults);
                  if (requestCode == REQ_WEB_MIC && pendingWebPermReq != null) {
                      boolean granted = grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED;
                      try {
                          if (granted) pendingWebPermReq.grant(pendingWebPermReq.getResources());
                          else pendingWebPermReq.deny();
                      } catch (Exception ignored) {}
                      pendingWebPermReq = null;
                  }
              }

              private void setupSmartBackNavigation() {
                  getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
                      @Override
                      public void handleOnBackPressed() {
                          WebView wv = (getBridge() != null) ? getBridge().getWebView() : null;
                          if (wv == null) {
                              handleDoubleTapExit();
                              return;
                          }
                          wv.evaluateJavascript("(function(){try{return window.__tilawatHandleNativeBack ? window.__tilawatHandleNativeBack() : 'none';}catch(e){return 'none';}})()", val -> {
                              String res = val != null ? val.replace("\"", "").trim() : "none";
                              if ("handled".equals(res)) return;
                              if (wv.canGoBack()) {
                                  wv.goBack();
                                  return;
                              }
                              String curUrl = wv.getUrl() != null ? wv.getUrl() : "";
                              boolean onSubPage = curUrl.contains("mushaf.html") || curUrl.contains("hadith.html") || curUrl.contains("channel.html") || curUrl.contains("hifz-test.html") || curUrl.contains("reels-pro-studio.html");
                              if (onSubPage) {
                                  wv.loadUrl("https://localhost/index.html");
                                  return;
                              }
                              handleDoubleTapExit();
                          });
                      }
                  });
              }

              private void handleDoubleTapExit() {
                  long now = System.currentTimeMillis();
                  if (now - lastBackPressMs < 2200L) {
                      finish();
                  } else {
                      lastBackPressMs = now;
                      Toast.makeText(this, "اضغط مرة أخرى للخروج من منصة تلاوات", Toast.LENGTH_SHORT).show();
                  }
              }

              @SuppressWarnings("deprecation")
              private void applyLockScreenFlagsIfNeeded(Intent intent) {
                  if (intent == null || !intent.getBooleanExtra("open_adhan_stage", false)) return;
                  if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
                      setShowWhenLocked(true);
                      setTurnScreenOn(true);
                  } else {
                      getWindow().addFlags(
                          WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED |
                          WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON |
                          WindowManager.LayoutParams.FLAG_DISMISS_KEYGUARD
                      );
                  }
              }

              private void dispatchAdhanIntentToWeb(Intent intent) {
                  if (intent == null || !intent.getBooleanExtra("open_adhan_stage", false)) return;
                  final String pKey = intent.getStringExtra("prayerKey") != null ? intent.getStringExtra("prayerKey") : "Isha";
                  final String pLabel = intent.getStringExtra("prayerLabel") != null ? intent.getStringExtra("prayerLabel") : "";
                  final String sk = intent.getStringExtra("soundKey") != null ? intent.getStringExtra("soundKey") : "adhan_makkah";
                  TilawatAdhanPlugin.savePendingAdhan(this, pKey, pLabel, sk);
                  try {
                      JSONObject obj = new JSONObject();
                      obj.put("prayerKey", pKey);
                      obj.put("prayerLabel", pLabel);
                      obj.put("soundKey", sk);
                      final String js = "window.__TILAWAT_PENDING_ADHAN__=" + obj.toString() + ";window.dispatchEvent(new CustomEvent('tilawat-native-adhan',{detail:" + obj.toString() + "}));";
                      Handler h = new Handler(Looper.getMainLooper());
                      Runnable runJs = () -> evalJsSafe(js);
                      h.postDelayed(runJs, 450);
                      h.postDelayed(runJs, 1600);
                  } catch (Exception ignored) {}
              }
          }
          EOF

          # 2) TilawatAdhanPlugin (جدولة الأذان + الذكر الدوري المخصص + صلاحية المايك وكل الصلاحيات)
          cat << 'EOF' > "$JAVA_DIR/TilawatAdhanPlugin.java"
          package app.tilawat.quran;

          import android.Manifest;
          import android.app.AlarmManager;
          import android.app.NotificationManager;
          import android.app.PendingIntent;
          import android.content.Context;
          import android.content.Intent;
          import android.content.SharedPreferences;
          import android.content.pm.PackageManager;
          import android.net.Uri;
          import android.os.Build;
          import android.os.PowerManager;
          import android.provider.Settings;
          import androidx.core.app.ActivityCompat;
          import androidx.core.content.ContextCompat;
          import com.getcapacitor.*;
          import com.getcapacitor.annotation.CapacitorPlugin;
          import org.json.*;
          import java.util.*;

          @CapacitorPlugin(name = "TilawatAdhan")
          public class TilawatAdhanPlugin extends Plugin {
              public static final String PREFS_NAME = "TilawatAlarmsPrefs";
              public static final int PERIODIC_DHIKR_ID = 30999;

              public static void savePendingAdhan(Context ctx, String prayerKey, String prayerLabel, String soundKey) {
                  SharedPreferences sp = ctx.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
                  sp.edit()
                      .putBoolean("pending_adhan_active", true)
                      .putLong("pending_adhan_ts", System.currentTimeMillis())
                      .putString("pending_adhan_key", prayerKey != null ? prayerKey : "Isha")
                      .putString("pending_adhan_label", prayerLabel != null ? prayerLabel : "")
                      .putString("pending_adhan_sound", soundKey != null ? soundKey : "adhan_makkah")
                      .apply();
              }

              public static void clearPendingAdhan(Context ctx) {
                  SharedPreferences sp = ctx.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
                  sp.edit().putBoolean("pending_adhan_active", false).apply();
              }

              @PluginMethod
              public void getPendingAdhan(PluginCall call) {
                  SharedPreferences sp = getContext().getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
                  boolean active = sp.getBoolean("pending_adhan_active", false);
                  long ts = sp.getLong("pending_adhan_ts", 0);
                  JSObject r = new JSObject();
                  if (active && (System.currentTimeMillis() - ts) < 240000L) {
                      r.put("active", true);
                      r.put("prayerKey", sp.getString("pending_adhan_key", "Isha"));
                      r.put("prayerLabel", sp.getString("pending_adhan_label", ""));
                      r.put("soundKey", sp.getString("pending_adhan_sound", "adhan_makkah"));
                      clearPendingAdhan(getContext());
                  } else {
                      r.put("active", false);
                  }
                  call.resolve(r);
              }

              @PluginMethod
              public void isAdhanPlaying(PluginCall call) {
                  JSObject r = new JSObject();
                  r.put("playing", AdhanForegroundService.isPlayingNow);
                  call.resolve(r);
              }

              @PluginMethod
              public void playTestAdhan(PluginCall call) {
                  String sk = call.getString("soundKey", "adhan_makkah");
                  String pKey = call.getString("prayerKey", "Maghrib");
                  String pLabel = call.getString("prayerLabel", "تجربة الأذان");
                  Intent svc = new Intent(getContext(), AdhanForegroundService.class);
                  svc.setAction(AdhanForegroundService.ACTION_PLAY);
                  svc.putExtra("title", "تجربة صوت الأذان — منصة تلاوات");
                  svc.putExtra("body", "الله أكبر، حيّ على الصلاة");
                  svc.putExtra("soundKey", sk);
                  svc.putExtra("prayerKey", pKey);
                  svc.putExtra("prayerLabel", pLabel);
                  svc.putExtra("skipLaunchActivity", true);
                  ContextCompat.startForegroundService(getContext(), svc);
                  JSObject r = new JSObject();
                  r.put("started", true);
                  call.resolve(r);
              }

              @PluginMethod
              public void getPermissionsStatus(PluginCall call) {
                  Context ctx = getContext();
                  String pkg = ctx.getPackageName();
                  boolean notifOk = Build.VERSION.SDK_INT < 33 || ContextCompat.checkSelfPermission(ctx, Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED;
                  boolean micOk = ContextCompat.checkSelfPermission(ctx, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED;
                  boolean fullScreenOk = true;
                  if (Build.VERSION.SDK_INT >= 34) {
                      NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
                      fullScreenOk = nm != null && nm.canUseFullScreenIntent();
                  }
                  boolean exactOk = true;
                  if (Build.VERSION.SDK_INT >= 31) {
                      AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
                      exactOk = am != null && am.canScheduleExactAlarms();
                  }
                  boolean batteryOk = true;
                  if (Build.VERSION.SDK_INT >= 23) {
                      PowerManager pm = (PowerManager) ctx.getSystemService(Context.POWER_SERVICE);
                      batteryOk = pm != null && pm.isIgnoringBatteryOptimizations(pkg);
                  }
                  JSObject r = new JSObject();
                  r.put("notifications", notifOk);
                  r.put("microphone", micOk);
                  r.put("fullScreenIntent", fullScreenOk);
                  r.put("exactAlarm", exactOk);
                  r.put("batteryUnrestricted", batteryOk);
                  r.put("sdkInt", Build.VERSION.SDK_INT);
                  call.resolve(r);
              }

              @PluginMethod
              public void requestMicPermission(PluginCall call) {
                  boolean granted = ContextCompat.checkSelfPermission(getContext(), Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED;
                  if (!granted && getActivity() != null) {
                      ActivityCompat.requestPermissions(getActivity(), new String[]{Manifest.permission.RECORD_AUDIO}, 4022);
                  }
                  JSObject r = new JSObject();
                  r.put("granted", granted);
                  call.resolve(r);
              }

              @PluginMethod
              public void openPermissionSettings(PluginCall call) {
                  String target = call.getString("target", "fullscreen");
                  Context ctx = getContext();
                  String pkg = ctx.getPackageName();
                  Uri pkgUri = Uri.parse("package:" + pkg);
                  Intent intent = null;

                  if ("microphone".equals(target)) {
                      if (ContextCompat.checkSelfPermission(ctx, Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED && getActivity() != null) {
                          ActivityCompat.requestPermissions(getActivity(), new String[]{Manifest.permission.RECORD_AUDIO}, 4022);
                          JSObject r = new JSObject(); r.put("opened", true); call.resolve(r); return;
                      }
                      intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, pkgUri);
                  } else if ("fullscreen".equals(target)) {
                      if (Build.VERSION.SDK_INT >= 34) {
                          intent = new Intent("android.settings.MANAGE_APP_USE_FULL_SCREEN_INTENT", pkgUri);
                      } else if (Build.VERSION.SDK_INT >= 26) {
                          intent = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS);
                          intent.putExtra(Settings.EXTRA_APP_PACKAGE, pkg);
                      }
                  } else if ("exact_alarm".equals(target)) {
                      if (Build.VERSION.SDK_INT >= 31) {
                          intent = new Intent("android.settings.REQUEST_SCHEDULE_EXACT_ALARM", pkgUri);
                      }
                  } else if ("battery".equals(target)) {
                      if (Build.VERSION.SDK_INT >= 23) {
                          intent = new Intent("android.settings.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS", pkgUri);
                      }
                  } else if ("notifications".equals(target) && Build.VERSION.SDK_INT >= 26) {
                      intent = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS);
                      intent.putExtra(Settings.EXTRA_APP_PACKAGE, pkg);
                  }

                  try {
                      if (intent == null) intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, pkgUri);
                      intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                      ctx.startActivity(intent);
                  } catch (Exception e) {
                      try {
                          Intent fb = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, pkgUri);
                          fb.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                          ctx.startActivity(fb);
                      } catch (Exception ignored) {}
                  }

                  JSObject r = new JSObject();
                  r.put("opened", true);
                  call.resolve(r);
              }

              @PluginMethod
              public void requestPermissions(PluginCall call) {
                  List<String> p = new ArrayList<>();
                  if (Build.VERSION.SDK_INT >= 33 && ContextCompat.checkSelfPermission(getContext(), Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) p.add(Manifest.permission.POST_NOTIFICATIONS);
                  if (ContextCompat.checkSelfPermission(getContext(), Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED) p.add(Manifest.permission.ACCESS_FINE_LOCATION);
                  if (ContextCompat.checkSelfPermission(getContext(), Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) p.add(Manifest.permission.RECORD_AUDIO);
                  if (!p.isEmpty() && getActivity() != null) ActivityCompat.requestPermissions(getActivity(), p.toArray(new String[0]), 4021);
                  JSObject r = new JSObject(); r.put("requested", true); call.resolve(r);
              }

              @PluginMethod
              public void schedulePeriodicDhikr(PluginCall call) {
                  boolean enabled = Boolean.TRUE.equals(call.getBoolean("enabled", false));
                  int intervalMin = Math.max(1, call.getInt("intervalMinutes", 30));
                  JSArray items = call.getArray("items");
                  String itemsJson = items != null ? items.toString() : "[]";

                  Context ctx = getContext();
                  SharedPreferences sp = ctx.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
                  sp.edit()
                      .putBoolean("pd_enabled", enabled)
                      .putInt("pd_interval_min", intervalMin)
                      .putString("pd_items_json", itemsJson)
                      .apply();

                  cancelSingleAlarm(ctx, PERIODIC_DHIKR_ID);
                  boolean scheduled = false;
                  if (enabled) {
                      scheduled = scheduleNextPeriodicDhikr(ctx);
                  }
                  JSObject r = new JSObject();
                  r.put("scheduled", scheduled);
                  r.put("intervalMinutes", intervalMin);
                  call.resolve(r);
              }

              @PluginMethod
              public void testDhikrNow(PluginCall call) {
                  String text = call.getString("text", "سبحان الله وبحمده، سبحان الله العظيم");
                  AdhanAlarmReceiver.showDhikrNotification(getContext(), 31001, "📿 ذكر من منصة تلاوات", text);
                  JSObject r = new JSObject(); r.put("sent", true); call.resolve(r);
              }

              public static boolean scheduleNextPeriodicDhikr(Context ctx) {
                  try {
                      SharedPreferences sp = ctx.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
                      if (!sp.getBoolean("pd_enabled", false)) return false;
                      int intervalMin = Math.max(1, sp.getInt("pd_interval_min", 30));
                      JSONArray arr = new JSONArray(sp.getString("pd_items_json", "[]"));
                      if (arr.length() == 0) return false;
                      AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
                      if (am == null) return false;
                      long triggerAt = System.currentTimeMillis() + (intervalMin * 60000L);
                      scheduleSingleAlarm(ctx, am, PERIODIC_DHIKR_ID, triggerAt, "periodic_dhikr", "📿 ذكر من منصة تلاوات", "", "", "", "", false);
                      return true;
                  } catch (Exception e) {
                      return false;
                  }
              }

              public static void cancelSingleAlarm(Context ctx, int id) {
                  try {
                      AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
                      if (am == null) return;
                      PendingIntent pi = PendingIntent.getBroadcast(ctx, id, new Intent(ctx, AdhanAlarmReceiver.class), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
                      am.cancel(pi);
                  } catch (Exception ignored) {}
              }

              @PluginMethod
              public void scheduleAlarms(PluginCall call) {
                  String ns = call.getString("namespace", "prayers");
                  JSArray arr = call.getArray("alarms");
                  if (arr == null) { call.reject("Missing alarms"); return; }
                  try {
                      Context ctx = getContext();
                      SharedPreferences sp = ctx.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
                      cancelAlarmsFromJson(ctx, sp.getString("ns_" + ns, "[]"));
                      String js = arr.toString();
                      sp.edit().putString("ns_" + ns, js).apply();
                      int cnt = scheduleAlarmsFromJson(ctx, js);
                      JSObject r = new JSObject(); r.put("scheduled", cnt); call.resolve(r);
                  } catch (Exception e) { call.reject(e.getMessage()); }
              }

              @PluginMethod
              public void stopAdhan(PluginCall call) {
                  clearPendingAdhan(getContext());
                  Intent i = new Intent(getContext(), AdhanForegroundService.class);
                  i.setAction(AdhanForegroundService.ACTION_STOP);
                  getContext().startService(i);
                  call.resolve();
              }

              public static void cancelAlarmsFromJson(Context ctx, String js) {
                  try {
                      AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
                      if (am == null) return;
                      JSONArray a = new JSONArray(js);
                      for (int i = 0; i < a.length(); i++) {
                          int id = a.getJSONObject(i).optInt("id", 0);
                          cancelSingleAlarm(ctx, id);
                      }
                  } catch (Exception ignored) {}
              }

              public static int scheduleAlarmsFromJson(Context ctx, String js) {
                  int n = 0;
                  try {
                      AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
                      if (am == null) return 0;
                      long now = System.currentTimeMillis();
                      JSONArray a = new JSONArray(js);
                      for (int i = 0; i < a.length(); i++) {
                          JSONObject o = a.getJSONObject(i);
                          int id = o.optInt("id", 1000 + i);
                          long ms = o.optLong("triggerAtMs", 0);
                          boolean rep = o.optBoolean("repeatDaily", false);
                          while (rep && ms > 0 && ms <= now + 3000) ms += 86400000L;
                          if (ms <= now + 2000) continue;
                          scheduleSingleAlarm(
                              ctx, am, id, ms,
                              o.optString("type", "reminder"),
                              o.optString("title", "منصة تلاوات"),
                              o.optString("body", ""),
                              o.optString("soundKey", "adhan_makkah"),
                              o.optString("prayerKey", "Isha"),
                              o.optString("prayerLabel", ""),
                              rep
                          );
                          n++;
                      }
                  } catch (Exception ignored) {}
                  return n;
              }

              public static void scheduleSingleAlarm(Context ctx, AlarmManager am, int id, long ms, String type, String title, String body, String soundKey, String prayerKey, String prayerLabel, boolean rep) {
                  Intent it = new Intent(ctx, AdhanAlarmReceiver.class);
                  it.putExtra("id", id); it.putExtra("type", type); it.putExtra("title", title);
                  it.putExtra("body", body); it.putExtra("soundKey", soundKey);
                  it.putExtra("prayerKey", prayerKey); it.putExtra("prayerLabel", prayerLabel);
                  it.putExtra("repeatDaily", rep);
                  PendingIntent pi = PendingIntent.getBroadcast(ctx, id, it, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
                  try {
                      if ("adhan".equals(type) && Build.VERSION.SDK_INT >= 21) {
                          PendingIntent showPi = PendingIntent.getActivity(ctx, id, new Intent(ctx, MainActivity.class), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
                          am.setAlarmClock(new AlarmManager.AlarmClockInfo(ms, showPi), pi);
                      } else if (Build.VERSION.SDK_INT >= 23) {
                          am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, ms, pi);
                      } else { am.setExact(AlarmManager.RTC_WAKEUP, ms, pi); }
                  } catch (SecurityException se) {
                      if (Build.VERSION.SDK_INT >= 23) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, ms, pi);
                      else am.set(AlarmManager.RTC_WAKEUP, ms, pi);
                  }
              }
          }
          EOF

          # 3) AdhanAlarmReceiver (مستقبل الأذان + التذكيرات اليومية + الذكر الدوري المتنوع)
          cat << 'EOF' > "$JAVA_DIR/AdhanAlarmReceiver.java"
          package app.tilawat.quran;

          import android.app.*;
          import android.content.*;
          import android.media.RingtoneManager;
          import android.os.Build;
          import androidx.core.app.NotificationCompat;
          import androidx.core.content.ContextCompat;
          import org.json.JSONArray;

          public class AdhanAlarmReceiver extends BroadcastReceiver {
              public static void showDhikrNotification(Context ctx, int notifId, String title, String body) {
                  NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
                  if (nm == null) return;
                  if (Build.VERSION.SDK_INT >= 26) {
                      NotificationChannel ch = new NotificationChannel("tilawat_dhikr_ch", "الأذكار الدورية التلقائية", NotificationManager.IMPORTANCE_HIGH);
                      ch.enableVibration(true);
                      ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
                      nm.createNotificationChannel(ch);
                  }
                  Intent open = new Intent(ctx, MainActivity.class);
                  open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
                  PendingIntent pi = PendingIntent.getActivity(ctx, notifId, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
                  Notification n = new NotificationCompat.Builder(ctx, "tilawat_dhikr_ch")
                      .setSmallIcon(ctx.getApplicationInfo().icon)
                      .setContentTitle(title)
                      .setContentText(body)
                      .setStyle(new NotificationCompat.BigTextStyle().bigText(body))
                      .setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION))
                      .setPriority(NotificationCompat.PRIORITY_HIGH)
                      .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                      .setAutoCancel(true)
                      .setContentIntent(pi)
                      .build();
                  nm.notify(notifId, n);
              }

              @Override
              public void onReceive(Context ctx, Intent it) {
                  int id = it.getIntExtra("id", 1001);
                  String type = it.getStringExtra("type"); if (type == null) type = "reminder";
                  String title = it.getStringExtra("title"); if (title == null) title = "منصة تلاوات";
                  String body = it.getStringExtra("body"); if (body == null) body = "";
                  String sk = it.getStringExtra("soundKey"); if (sk == null) sk = "adhan_makkah";
                  String pKey = it.getStringExtra("prayerKey"); if (pKey == null) pKey = "Isha";
                  String pLabel = it.getStringExtra("prayerLabel"); if (pLabel == null) pLabel = "";
                  boolean rep = it.getBooleanExtra("repeatDaily", false);

                  if ("adhan".equals(type)) {
                      Intent svc = new Intent(ctx, AdhanForegroundService.class);
                      svc.setAction(AdhanForegroundService.ACTION_PLAY);
                      svc.putExtra("title", title); svc.putExtra("body", body); svc.putExtra("soundKey", sk);
                      svc.putExtra("prayerKey", pKey); svc.putExtra("prayerLabel", pLabel);
                      ContextCompat.startForegroundService(ctx, svc);
                  } else if ("periodic_dhikr".equals(type)) {
                      try {
                          SharedPreferences sp = ctx.getSharedPreferences(TilawatAdhanPlugin.PREFS_NAME, Context.MODE_PRIVATE);
                          if (!sp.getBoolean("pd_enabled", false)) return;
                          JSONArray arr = new JSONArray(sp.getString("pd_items_json", "[]"));
                          if (arr.length() > 0) {
                              int cursor = sp.getInt("pd_cursor", 0);
                              String dhikrText = arr.optString(cursor % arr.length(), "سبحان الله وبحمده، سبحان الله العظيم");
                              sp.edit().putInt("pd_cursor", (cursor + 1) % arr.length()).apply();
                              showDhikrNotification(ctx, 31000 + (cursor % 50), "📿 ذكر من منصة تلاوات", dhikrText);
                          }
                          TilawatAdhanPlugin.scheduleNextPeriodicDhikr(ctx);
                      } catch (Exception ignored) {}
                      return;
                  } else {
                      NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
                      if (nm != null) {
                          if (Build.VERSION.SDK_INT >= 26) {
                              NotificationChannel ch = new NotificationChannel("tilawat_rem_ch", "تذكيرات الصلاة والأذكار", NotificationManager.IMPORTANCE_HIGH);
                              ch.enableVibration(true); nm.createNotificationChannel(ch);
                          }
                          Intent open = new Intent(ctx, MainActivity.class);
                          open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
                          PendingIntent pi = PendingIntent.getActivity(ctx, id, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
                          Notification n = new NotificationCompat.Builder(ctx, "tilawat_rem_ch")
                              .setSmallIcon(ctx.getApplicationInfo().icon).setContentTitle(title).setContentText(body)
                              .setStyle(new NotificationCompat.BigTextStyle().bigText(body))
                              .setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION))
                              .setPriority(NotificationCompat.PRIORITY_HIGH).setAutoCancel(true).setContentIntent(pi).build();
                          nm.notify(id, n);
                      }
                  }
                  if (rep) {
                      AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
                      if (am != null) TilawatAdhanPlugin.scheduleSingleAlarm(ctx, am, id, System.currentTimeMillis() + 86400000L, type, title, body, sk, pKey, pLabel, true);
                  }
              }
          }
          EOF

          # 4) AdhanForegroundService (تشغيل صوت الأذان بضمان 100% عبر AssetFileDescriptor + AudioFocus + Fallback)
          cat << 'EOF' > "$JAVA_DIR/AdhanForegroundService.java"
          package app.tilawat.quran;

          import android.app.*;
          import android.content.*;
          import android.content.pm.ServiceInfo;
          import android.content.res.AssetFileDescriptor;
          import android.media.*;
          import android.net.Uri;
          import android.os.*;
          import androidx.core.app.NotificationCompat;

          public class AdhanForegroundService extends Service {
              public static final String ACTION_PLAY = "app.tilawat.quran.PLAY_ADHAN";
              public static final String ACTION_STOP = "app.tilawat.quran.STOP_ADHAN";
              public static volatile boolean isPlayingNow = false;

              private MediaPlayer mp;
              private PowerManager.WakeLock wl;
              private AudioManager am;
              private AudioFocusRequest focusRequest;
              private int prevAlarmVol = -1;

              @Override
              public int onStartCommand(Intent it, int flags, int startId) {
                  if (it != null && ACTION_STOP.equals(it.getAction())) { stopAll(); return START_NOT_STICKY; }
                  String title = (it != null && it.getStringExtra("title") != null) ? it.getStringExtra("title") : "حان الآن موعد الأذان";
                  String body = (it != null && it.getStringExtra("body") != null) ? it.getStringExtra("body") : "الله أكبر، حيّ على الصلاة";
                  String sk = (it != null && it.getStringExtra("soundKey") != null) ? it.getStringExtra("soundKey") : "adhan_makkah";
                  String pKey = (it != null && it.getStringExtra("prayerKey") != null) ? it.getStringExtra("prayerKey") : "Isha";
                  String pLabel = (it != null && it.getStringExtra("prayerLabel") != null) ? it.getStringExtra("prayerLabel") : "";
                  boolean skipLaunch = it != null && it.getBooleanExtra("skipLaunchActivity", false);

                  if (!skipLaunch) {
                      TilawatAdhanPlugin.savePendingAdhan(this, pKey, pLabel, sk);
                  }

                  try {
                      Intent pauseMedia = new Intent(this, TilawatMediaService.class);
                      pauseMedia.setAction(TilawatMediaService.ACTION_PAUSE);
                      startService(pauseMedia);
                  } catch (Exception ignored) {}

                  if (Build.VERSION.SDK_INT >= 26) {
                      NotificationChannel ch = new NotificationChannel("tilawat_adhan_ch", "أذان الصلاة المباشر", NotificationManager.IMPORTANCE_HIGH);
                      ch.setSound(null, null); ch.enableVibration(true);
                      ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
                      NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
                      if (nm != null) nm.createNotificationChannel(ch);
                  }

                  Intent open = new Intent(this, MainActivity.class);
                  open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
                  open.putExtra("open_adhan_stage", true);
                  open.putExtra("prayerKey", pKey);
                  open.putExtra("prayerLabel", pLabel);
                  open.putExtra("soundKey", sk);

                  PendingIntent fullScreenPi = PendingIntent.getActivity(this, 10, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
                  Intent stop = new Intent(this, AdhanForegroundService.class); stop.setAction(ACTION_STOP);
                  PendingIntent stopPi = PendingIntent.getService(this, 11, stop, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

                  NotificationCompat.Builder nb = new NotificationCompat.Builder(this, "tilawat_adhan_ch")
                      .setSmallIcon(getApplicationInfo().icon)
                      .setContentTitle(title)
                      .setContentText(body)
                      .setPriority(NotificationCompat.PRIORITY_MAX)
                      .setCategory(NotificationCompat.CATEGORY_ALARM)
                      .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                      .setOngoing(true)
                      .setContentIntent(fullScreenPi)
                      .addAction(0, "⏹ إيقاف الأذان", stopPi);

                  if (!skipLaunch) {
                      nb.setFullScreenIntent(fullScreenPi, true);
                  }

                  if (Build.VERSION.SDK_INT >= 34) startForeground(7771, nb.build(), ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
                  else startForeground(7771, nb.build());

                  if (!skipLaunch) {
                      try { startActivity(open); } catch (Exception ignored) {}
                  }

                  playRawReliable(sk);
                  return START_NOT_STICKY;
              }

              @SuppressWarnings("deprecation")
              private void ensureAudibleAlarmVolume() {
                  try {
                      am = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
                      if (am == null) return;
                      int maxAlarm = am.getStreamMaxVolume(AudioManager.STREAM_ALARM);
                      int curAlarm = am.getStreamVolume(AudioManager.STREAM_ALARM);
                      if (maxAlarm > 0 && curAlarm < Math.max(1, (int)(maxAlarm * 0.45))) {
                          prevAlarmVol = curAlarm;
                          am.setStreamVolume(AudioManager.STREAM_ALARM, Math.max(1, (int)(maxAlarm * 0.78)), 0);
                      }
                      if (Build.VERSION.SDK_INT >= 26) {
                          AudioAttributes attrs = new AudioAttributes.Builder()
                              .setUsage(AudioAttributes.USAGE_ALARM)
                              .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                              .build();
                          focusRequest = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT)
                              .setAudioAttributes(attrs)
                              .build();
                          am.requestAudioFocus(focusRequest);
                      } else {
                          am.requestAudioFocus(null, AudioManager.STREAM_ALARM, AudioManager.AUDIOFOCUS_GAIN_TRANSIENT);
                      }
                  } catch (Exception ignored) {}
              }

              @SuppressWarnings("deprecation")
              private void playRawReliable(String sk) {
                  releaseMp();
                  try {
                      PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
                      if (pm != null && wl == null) {
                          wl = pm.newWakeLock(PowerManager.SCREEN_BRIGHT_WAKE_LOCK | PowerManager.ACQUIRE_CAUSES_WAKEUP, "Tilawat::AdhanScreen");
                          wl.acquire(210000L);
                      }
                  } catch (Exception ignored) {}

                  ensureAudibleAlarmVolume();

                  int resId = getResources().getIdentifier(sk, "raw", getPackageName());
                  if (resId == 0) resId = getResources().getIdentifier("adhan_makkah", "raw", getPackageName());

                  if (resId != 0) {
                      if (tryStartRawWithUsage(resId, AudioAttributes.USAGE_ALARM)) return;
                      if (tryStartRawWithUsage(resId, AudioAttributes.USAGE_MEDIA)) return;
                  }

                  try {
                      Uri defUri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM);
                      if (defUri == null) defUri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);
                      if (defUri != null) {
                          mp = new MediaPlayer();
                          mp.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
                          mp.setDataSource(this, defUri);
                          mp.setVolume(1.0f, 1.0f);
                          mp.setOnCompletionListener(p -> stopAll());
                          mp.setOnErrorListener((p, w, e) -> { stopAll(); return true; });
                          mp.prepare();
                          mp.start();
                          isPlayingNow = true;
                          return;
                      }
                  } catch (Exception ignored) {}
                  stopAll();
              }

              private boolean tryStartRawWithUsage(int resId, int usage) {
                  AssetFileDescriptor afd = null;
                  try {
                      afd = getResources().openRawResourceFd(resId);
                      if (afd == null) return false;
                      mp = new MediaPlayer();
                      mp.setAudioAttributes(new AudioAttributes.Builder()
                          .setUsage(usage)
                          .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                          .build());
                      mp.setDataSource(afd.getFileDescriptor(), afd.getStartOffset(), afd.getLength());
                      afd.close();
                      afd = null;
                      mp.setVolume(1.0f, 1.0f);
                      mp.setOnCompletionListener(p -> stopAll());
                      mp.setOnErrorListener((p, w, e) -> { stopAll(); return true; });
                      mp.prepare();
                      mp.start();
                      isPlayingNow = true;
                      return true;
                  } catch (Exception e) {
                      if (afd != null) { try { afd.close(); } catch (Exception ignored) {} }
                      releaseMp();
                      return false;
                  }
              }

              @SuppressWarnings("deprecation")
              private void releaseMp() {
                  isPlayingNow = false;
                  if (mp != null) {
                      try { if (mp.isPlaying()) mp.stop(); mp.release(); } catch (Exception ignored) {}
                      mp = null;
                  }
                  if (am != null) {
                      try {
                          if (Build.VERSION.SDK_INT >= 26 && focusRequest != null) am.abandonAudioFocusRequest(focusRequest);
                          if (prevAlarmVol >= 0) {
                              am.setStreamVolume(AudioManager.STREAM_ALARM, prevAlarmVol, 0);
                              prevAlarmVol = -1;
                          }
                      } catch (Exception ignored) {}
                  }
              }

              private void stopAll() {
                  TilawatAdhanPlugin.clearPendingAdhan(this);
                  releaseMp();
                  if (wl != null && wl.isHeld()) { try { wl.release(); } catch (Exception ignored) {} wl = null; }
                  stopForeground(true);
                  stopSelf();
              }

              @Override public void onDestroy() { releaseMp(); super.onDestroy(); }
              @Override public IBinder onBind(Intent i) { return null; }
          }
          EOF

          # 5) AdhanBootReceiver (إعادة جدولة الأذان + التذكيرات + الذكر الدوري بعد إعادة التشغيل)
          cat << 'EOF' > "$JAVA_DIR/AdhanBootReceiver.java"
          package app.tilawat.quran;
          import android.content.*;
          public class AdhanBootReceiver extends BroadcastReceiver {
              @Override
              public void onReceive(Context ctx, Intent it) {
                  SharedPreferences sp = ctx.getSharedPreferences(TilawatAdhanPlugin.PREFS_NAME, Context.MODE_PRIVATE);
                  TilawatAdhanPlugin.scheduleAlarmsFromJson(ctx, sp.getString("ns_prayers", "[]"));
                  TilawatAdhanPlugin.scheduleAlarmsFromJson(ctx, sp.getString("ns_reminders", "[]"));
                  TilawatAdhanPlugin.scheduleNextPeriodicDhikr(ctx);
              }
          }
          EOF

          # 6) TilawatMediaService (تشغيل التلاوات الدائم بين الصفحات + إشعار شاشة القفل بـ MediaSession)
          cat << 'EOF' > "$JAVA_DIR/TilawatMediaService.java"
          package app.tilawat.quran;

          import android.app.*;
          import android.content.*;
          import android.content.pm.ServiceInfo;
          import android.graphics.Bitmap;
          import android.graphics.BitmapFactory;
          import android.media.*;
          import android.os.*;
          import android.support.v4.media.MediaMetadataCompat;
          import android.support.v4.media.session.MediaSessionCompat;
          import android.support.v4.media.session.PlaybackStateCompat;
          import androidx.core.app.NotificationCompat;

          public class TilawatMediaService extends Service {
              public static final String ACTION_PLAY = "app.tilawat.quran.MEDIA_PLAY";
              public static final String ACTION_PAUSE = "app.tilawat.quran.MEDIA_PAUSE";
              public static final String ACTION_RESUME = "app.tilawat.quran.MEDIA_RESUME";
              public static final String ACTION_TOGGLE = "app.tilawat.quran.MEDIA_TOGGLE";
              public static final String ACTION_NEXT = "app.tilawat.quran.MEDIA_NEXT";
              public static final String ACTION_PREV = "app.tilawat.quran.MEDIA_PREV";
              public static final String ACTION_STOP = "app.tilawat.quran.MEDIA_STOP";
              public static final String ACTION_SEEK = "app.tilawat.quran.MEDIA_SEEK";
              public static final String ACTION_RATE = "app.tilawat.quran.MEDIA_RATE";
              public static final String ACTION_META_ONLY = "app.tilawat.quran.MEDIA_META_ONLY";

              private static final String CH_ID = "tilawat_media_ch";
              private static final int NOTIF_ID = 7788;

              public static volatile boolean active = false;
              public static volatile boolean playing = false;
              public static volatile boolean metadataOnly = false;
              public static volatile String currentUrl = "";
              public static volatile String currentTitle = "منصة تلاوات";
              public static volatile String currentArtist = "القرآن الكريم";
              public static volatile String currentAlbum = "منصة تلاوات";
              public static volatile int currentPosMs = 0;
              public static volatile int currentDurMs = 0;

              private MediaPlayer mp;
              private MediaSessionCompat mediaSession;
              private PowerManager.WakeLock wakeLock;
              private Handler posHandler = new Handler(Looper.getMainLooper());
              private Runnable posTicker = new Runnable() {
                  @Override
                  public void run() {
                      if (mp != null && !metadataOnly) {
                          try {
                              if (mp.isPlaying()) {
                                  currentPosMs = mp.getCurrentPosition();
                                  int d = mp.getDuration();
                                  if (d > 0) currentDurMs = d;
                                  playing = true;
                              }
                          } catch (Exception ignored) {}
                      }
                      if (active) posHandler.postDelayed(this, 600);
                  }
              };

              @Override
              public void onCreate() {
                  super.onCreate();
                  if (Build.VERSION.SDK_INT >= 26) {
                      NotificationChannel ch = new NotificationChannel(CH_ID, "مشغل التلاوات بالخلفية", NotificationManager.IMPORTANCE_LOW);
                      ch.setShowBadge(false);
                      ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
                      NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
                      if (nm != null) nm.createNotificationChannel(ch);
                  }
                  mediaSession = new MediaSessionCompat(this, "TilawatMediaSession");
                  mediaSession.setCallback(new MediaSessionCompat.Callback() {
                      @Override public void onPlay() { handleToggleOrResume(true); }
                      @Override public void onPause() { handleToggleOrResume(false); }
                      @Override public void onSkipToNext() { emitMediaEventToWeb("next"); }
                      @Override public void onSkipToPrevious() { emitMediaEventToWeb("prev"); }
                      @Override public void onStop() { stopPlaybackFully(); }
                      @Override public void onSeekTo(long pos) { seekToMs((int) pos); }
                  });
                  mediaSession.setActive(true);
              }

              @Override
              public int onStartCommand(Intent it, int flags, int startId) {
                  if (it == null || it.getAction() == null) return START_NOT_STICKY;
                  String act = it.getAction();
                  if (ACTION_PLAY.equals(act)) {
                      String url = it.getStringExtra("url");
                      currentTitle = safeStr(it.getStringExtra("title"), "تلاوة قرآنية");
                      currentArtist = safeStr(it.getStringExtra("artist"), "منصة تلاوات");
                      currentAlbum = safeStr(it.getStringExtra("album"), "منصة تلاوات");
                      int startMs = it.getIntExtra("startMs", 0);
                      float rate = it.getFloatExtra("rate", 1.0f);
                      metadataOnly = false;
                      startNativeAudio(url, startMs, rate);
                  } else if (ACTION_META_ONLY.equals(act)) {
                      releasePlayer();
                      metadataOnly = true;
                      active = true;
                      currentTitle = safeStr(it.getStringExtra("title"), "تلاوة قرآنية");
                      currentArtist = safeStr(it.getStringExtra("artist"), "منصة تلاوات");
                      currentAlbum = safeStr(it.getStringExtra("album"), "منصة تلاوات");
                      playing = it.getBooleanExtra("playing", true);
                      updateMediaNotification();
                  } else if (ACTION_PAUSE.equals(act)) {
                      handleToggleOrResume(false);
                  } else if (ACTION_RESUME.equals(act)) {
                      handleToggleOrResume(true);
                  } else if (ACTION_TOGGLE.equals(act)) {
                      handleToggleOrResume(!playing);
                  } else if (ACTION_NEXT.equals(act)) {
                      emitMediaEventToWeb("next");
                  } else if (ACTION_PREV.equals(act)) {
                      emitMediaEventToWeb("prev");
                  } else if (ACTION_SEEK.equals(act)) {
                      seekToMs(it.getIntExtra("posMs", 0));
                  } else if (ACTION_RATE.equals(act)) {
                      setPlaybackRate(it.getFloatExtra("rate", 1.0f));
                  } else if (ACTION_STOP.equals(act)) {
                      stopPlaybackFully();
                  }
                  return START_NOT_STICKY;
              }

              private String safeStr(String s, String def) {
                  return (s != null && !s.trim().isEmpty()) ? s.trim() : def;
              }

              private void startNativeAudio(String url, final int startMs, final float rate) {
                  if (url == null || url.isEmpty()) return;
                  releasePlayer();
                  currentUrl = url;
                  currentPosMs = startMs;
                  currentDurMs = 0;
                  active = true;
                  playing = true;
                  updateMediaNotification();

                  try {
                      PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
                      if (pm != null && wakeLock == null) {
                          wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "Tilawat::MediaPlayback");
                          wakeLock.acquire(3600000L);
                      }
                      mp = new MediaPlayer();
                      mp.setAudioAttributes(new AudioAttributes.Builder()
                          .setUsage(AudioAttributes.USAGE_MEDIA)
                          .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                          .build());
                      mp.setDataSource(url);
                      mp.setOnPreparedListener(player -> {
                          try {
                              int d = player.getDuration();
                              if (d > 0) currentDurMs = d;
                              if (startMs > 0 && (d <= 0 || startMs < d - 500)) player.seekTo(startMs);
                              if (Build.VERSION.SDK_INT >= 23 && rate > 0.4f && rate <= 2.5f) {
                                  player.setPlaybackParams(player.getPlaybackParams().setSpeed(rate));
                              }
                              player.start();
                              playing = true;
                              updateMediaNotification();
                              posHandler.removeCallbacks(posTicker);
                              posHandler.postDelayed(posTicker, 400);
                              emitMediaEventToWeb("play");
                          } catch (Exception ignored) {}
                      });
                      mp.setOnCompletionListener(player -> {
                          playing = false;
                          updateMediaNotification();
                          emitMediaEventToWeb("ended");
                      });
                      mp.setOnErrorListener((player, what, extra) -> {
                          playing = false;
                          updateMediaNotification();
                          emitMediaEventToWeb("error");
                          return true;
                      });
                      mp.prepareAsync();
                  } catch (Exception e) {
                      playing = false;
                      updateMediaNotification();
                  }
              }

              private void handleToggleOrResume(boolean wantPlay) {
                  if (metadataOnly) {
                      playing = wantPlay;
                      updateMediaNotification();
                      emitMediaEventToWeb(wantPlay ? "play" : "pause");
                      return;
                  }
                  if (mp != null) {
                      try {
                          if (wantPlay && !mp.isPlaying()) {
                              mp.start();
                              playing = true;
                              emitMediaEventToWeb("play");
                          } else if (!wantPlay && mp.isPlaying()) {
                              mp.pause();
                              playing = false;
                              emitMediaEventToWeb("pause");
                          }
                      } catch (Exception ignored) {}
                  }
                  updateMediaNotification();
              }

              private void seekToMs(int ms) {
                  if (mp != null && !metadataOnly) {
                      try {
                          mp.seekTo(Math.max(0, ms));
                          currentPosMs = Math.max(0, ms);
                          updateMediaNotification();
                      } catch (Exception ignored) {}
                  }
              }

              private void setPlaybackRate(float rate) {
                  if (mp != null && !metadataOnly && Build.VERSION.SDK_INT >= 23) {
                      try {
                          boolean wasPlaying = mp.isPlaying();
                          mp.setPlaybackParams(mp.getPlaybackParams().setSpeed(Math.max(0.5f, Math.min(2.0f, rate))));
                          if (!wasPlaying && mp.isPlaying()) mp.pause();
                      } catch (Exception ignored) {}
                  }
              }

              private void updateMediaNotification() {
                  if (!active) return;
                  try {
                      Bitmap art = BitmapFactory.decodeResource(getResources(), getApplicationInfo().icon);
                      MediaMetadataCompat.Builder mb = new MediaMetadataCompat.Builder()
                          .putString(MediaMetadataCompat.METADATA_KEY_TITLE, currentTitle)
                          .putString(MediaMetadataCompat.METADATA_KEY_ARTIST, currentArtist)
                          .putString(MediaMetadataCompat.METADATA_KEY_ALBUM, currentAlbum)
                          .putLong(MediaMetadataCompat.METADATA_KEY_DURATION, currentDurMs > 0 ? currentDurMs : -1);
                      if (art != null) mb.putBitmap(MediaMetadataCompat.METADATA_KEY_ALBUM_ART, art);
                      mediaSession.setMetadata(mb.build());

                      long actions = PlaybackStateCompat.ACTION_PLAY | PlaybackStateCompat.ACTION_PAUSE |
                          PlaybackStateCompat.ACTION_PLAY_PAUSE | PlaybackStateCompat.ACTION_SKIP_TO_NEXT |
                          PlaybackStateCompat.ACTION_SKIP_TO_PREVIOUS | PlaybackStateCompat.ACTION_STOP |
                          PlaybackStateCompat.ACTION_SEEK_TO;
                      PlaybackStateCompat state = new PlaybackStateCompat.Builder()
                          .setActions(actions)
                          .setState(playing ? PlaybackStateCompat.STATE_PLAYING : PlaybackStateCompat.STATE_PAUSED, currentPosMs, 1.0f)
                          .build();
                      mediaSession.setPlaybackState(state);

                      Intent open = new Intent(this, MainActivity.class);
                      open.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
                      PendingIntent contentPi = PendingIntent.getActivity(this, 80, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

                      PendingIntent prevPi = makeActionPi(ACTION_PREV, 81);
                      PendingIntent togglePi = makeActionPi(ACTION_TOGGLE, 82);
                      PendingIntent nextPi = makeActionPi(ACTION_NEXT, 83);
                      PendingIntent stopPi = makeActionPi(ACTION_STOP, 84);

                      NotificationCompat.Builder nb = new NotificationCompat.Builder(this, CH_ID)
                          .setSmallIcon(getApplicationInfo().icon)
                          .setLargeIcon(art)
                          .setContentTitle(currentTitle)
                          .setContentText(currentArtist + " • منصة تلاوات")
                          .setSubText("منصة تلاوات")
                          .setContentIntent(contentPi)
                          .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                          .setOngoing(playing)
                          .setOnlyAlertOnce(true)
                          .addAction(android.R.drawable.ic_media_previous, "السابق", prevPi)
                          .addAction(playing ? android.R.drawable.ic_media_pause : android.R.drawable.ic_media_play, playing ? "إيقاف مؤقت" : "تشغيل", togglePi)
                          .addAction(android.R.drawable.ic_media_next, "التالي", nextPi)
                          .addAction(android.R.drawable.ic_menu_close_clear_cancel, "إغلاق", stopPi)
                          .setStyle(new androidx.media.app.NotificationCompat.MediaStyle()
                              .setMediaSession(mediaSession.getSessionToken())
                              .setShowActionsInCompactView(0, 1, 2));

                      if (Build.VERSION.SDK_INT >= 34) startForeground(NOTIF_ID, nb.build(), ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
                      else startForeground(NOTIF_ID, nb.build());
                  } catch (Exception ignored) {}
              }

              private PendingIntent makeActionPi(String action, int reqCode) {
                  Intent i = new Intent(this, TilawatMediaService.class);
                  i.setAction(action);
                  return PendingIntent.getService(this, reqCode, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
              }

              private void emitMediaEventToWeb(String evType) {
                  MainActivity act = MainActivity.currentInstance;
                  if (act != null) {
                      act.evalJsSafe("window.dispatchEvent(new CustomEvent('tilawat-native-media',{detail:{type:'" + evType + "',playing:" + playing + "}}));");
                  }
              }

              private void releasePlayer() {
                  posHandler.removeCallbacks(posTicker);
                  if (mp != null) {
                      try { if (mp.isPlaying()) mp.stop(); mp.release(); } catch (Exception ignored) {}
                      mp = null;
                  }
              }

              private void stopPlaybackFully() {
                  releasePlayer();
                  active = false;
                  playing = false;
                  metadataOnly = false;
                  currentUrl = "";
                  emitMediaEventToWeb("stop");
                  if (wakeLock != null && wakeLock.isHeld()) { try { wakeLock.release(); } catch (Exception ignored) {} wakeLock = null; }
                  stopForeground(true);
                  stopSelf();
              }

              @Override
              public void onDestroy() {
                  releasePlayer();
                  if (mediaSession != null) { try { mediaSession.release(); } catch (Exception ignored) {} }
                  if (wakeLock != null && wakeLock.isHeld()) { try { wakeLock.release(); } catch (Exception ignored) {} wakeLock = null; }
                  super.onDestroy();
              }

              @Override public IBinder onBind(Intent i) { return null; }
          }
          EOF

          # 7) TilawatMediaPlugin (جسر JavaScript للتحكم في مشغل الخلفية الدائم وإشعار شاشة القفل)
          cat << 'EOF' > "$JAVA_DIR/TilawatMediaPlugin.java"
          package app.tilawat.quran;

          import android.content.Intent;
          import androidx.core.content.ContextCompat;
          import com.getcapacitor.*;
          import com.getcapacitor.annotation.CapacitorPlugin;

          @CapacitorPlugin(name = "TilawatMedia")
          public class TilawatMediaPlugin extends Plugin {
              @PluginMethod
              public void play(PluginCall call) {
                  String url = call.getString("url", "");
                  if (url == null || url.isEmpty()) { call.reject("Missing url"); return; }
                  Intent i = new Intent(getContext(), TilawatMediaService.class);
                  i.setAction(TilawatMediaService.ACTION_PLAY);
                  i.putExtra("url", url);
                  i.putExtra("title", call.getString("title", "تلاوة قرآنية"));
                  i.putExtra("artist", call.getString("artist", "منصة تلاوات"));
                  i.putExtra("album", call.getString("album", "منصة تلاوات"));
                  i.putExtra("startMs", (int) (call.getDouble("startSec", 0.0) * 1000.0));
                  i.putExtra("rate", call.getFloat("rate", 1.0f));
                  ContextCompat.startForegroundService(getContext(), i);
                  call.resolve();
              }

              @PluginMethod
              public void showMetadataNotification(PluginCall call) {
                  Intent i = new Intent(getContext(), TilawatMediaService.class);
                  i.setAction(TilawatMediaService.ACTION_META_ONLY);
                  i.putExtra("title", call.getString("title", "تلاوة قرآنية"));
                  i.putExtra("artist", call.getString("artist", "منصة تلاوات"));
                  i.putExtra("album", call.getString("album", "منصة تلاوات"));
                  i.putExtra("playing", Boolean.TRUE.equals(call.getBoolean("playing", true)));
                  ContextCompat.startForegroundService(getContext(), i);
                  call.resolve();
              }

              @PluginMethod
              public void pause(PluginCall call) {
                  Intent i = new Intent(getContext(), TilawatMediaService.class);
                  i.setAction(TilawatMediaService.ACTION_PAUSE);
                  getContext().startService(i);
                  call.resolve();
              }

              @PluginMethod
              public void resume(PluginCall call) {
                  Intent i = new Intent(getContext(), TilawatMediaService.class);
                  i.setAction(TilawatMediaService.ACTION_RESUME);
                  getContext().startService(i);
                  call.resolve();
              }

              @PluginMethod
              public void stop(PluginCall call) {
                  Intent i = new Intent(getContext(), TilawatMediaService.class);
                  i.setAction(TilawatMediaService.ACTION_STOP);
                  getContext().startService(i);
                  call.resolve();
              }

              @PluginMethod
              public void seek(PluginCall call) {
                  Intent i = new Intent(getContext(), TilawatMediaService.class);
                  i.setAction(TilawatMediaService.ACTION_SEEK);
                  i.putExtra("posMs", (int) (call.getDouble("sec", 0.0) * 1000.0));
                  getContext().startService(i);
                  call.resolve();
              }

              @PluginMethod
              public void setRate(PluginCall call) {
                  Intent i = new Intent(getContext(), TilawatMediaService.class);
                  i.setAction(TilawatMediaService.ACTION_RATE);
                  i.putExtra("rate", call.getFloat("rate", 1.0f));
                  getContext().startService(i);
                  call.resolve();
              }

              @PluginMethod
              public void getState(PluginCall call) {
                  JSObject r = new JSObject();
                  r.put("active", TilawatMediaService.active);
                  r.put("playing", TilawatMediaService.playing);
                  r.put("metadataOnly", TilawatMediaService.metadataOnly);
                  r.put("url", TilawatMediaService.currentUrl);
                  r.put("title", TilawatMediaService.currentTitle);
                  r.put("artist", TilawatMediaService.currentArtist);
                  r.put("currentSec", TilawatMediaService.currentPosMs / 1000.0);
                  r.put("durationSec", TilawatMediaService.currentDurMs / 1000.0);
                  call.resolve(r);
              }
          }
          EOF

          # 8) حقن جميع الصلاحيات والخدمات داخل AndroidManifest.xml
          node -e '
            const fs = require("fs");
            const p = "android/app/src/main/AndroidManifest.xml";
            let xml = fs.readFileSync(p, "utf8");
            const comps = [
              "<receiver android:name=\".AdhanAlarmReceiver\" android:exported=\"false\" />",
              "<receiver android:name=\".AdhanBootReceiver\" android:exported=\"true\"><intent-filter><action android:name=\"android.intent.action.BOOT_COMPLETED\" /><action android:name=\"android.intent.action.LOCKED_BOOT_COMPLETED\" /><action android:name=\"android.intent.action.TIME_SET\" /><action android:name=\"android.intent.action.TIMEZONE_CHANGED\" /></intent-filter></receiver>",
              "<service android:name=\".AdhanForegroundService\" android:exported=\"false\" android:foregroundServiceType=\"mediaPlayback\" />",
              "<service android:name=\".TilawatMediaService\" android:exported=\"false\" android:foregroundServiceType=\"mediaPlayback\" />"
            ].join("\n");
            const perms = [
              "<uses-permission android:name=\"android.permission.INTERNET\" />",
              "<uses-permission android:name=\"android.permission.ACCESS_NETWORK_STATE\" />",
              "<uses-permission android:name=\"android.permission.RECORD_AUDIO\" />",
              "<uses-permission android:name=\"android.permission.MODIFY_AUDIO_SETTINGS\" />",
              "<uses-permission android:name=\"android.permission.POST_NOTIFICATIONS\" />",
              "<uses-permission android:name=\"android.permission.SCHEDULE_EXACT_ALARM\" />",
              "<uses-permission android:name=\"android.permission.USE_EXACT_ALARM\" />",
              "<uses-permission android:name=\"android.permission.USE_FULL_SCREEN_INTENT\" />",
              "<uses-permission android:name=\"android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS\" />",
              "<uses-permission android:name=\"android.permission.WAKE_LOCK\" />",
              "<uses-permission android:name=\"android.permission.DISABLE_KEYGUARD\" />",
              "<uses-permission android:name=\"android.permission.RECEIVE_BOOT_COMPLETED\" />",
              "<uses-permission android:name=\"android.permission.FOREGROUND_SERVICE\" />",
              "<uses-permission android:name=\"android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK\" />",
              "<uses-permission android:name=\"android.permission.VIBRATE\" />",
              "<uses-permission android:name=\"android.permission.ACCESS_FINE_LOCATION\" />",
              "<uses-permission android:name=\"android.permission.ACCESS_COARSE_LOCATION\" />"
            ].join("\n");
            xml = xml.replace(/(<activity[^>]*android:name="[^"]*MainActivity"[^>]*)(>)/, "$1 android:showWhenLocked=\"true\" android:turnScreenOn=\"true\"$2");
            xml = xml.replace("</application>", comps + "\n    </application>").replace("</manifest>", perms + "\n</manifest>");
            fs.writeFileSync(p, xml);
          '

          # تطبيق أيقونة التطبيق من مجلد assets/icon-512.png
          if [ -f "assets/icon-512.png" ]; then
            rm -rf android/app/src/main/res/mipmap-anydpi-v26
            for dir in android/app/src/main/res/mipmap-*; do
              [ -d "$dir" ] && cp -f assets/icon-512.png "$dir/ic_launcher.png" && cp -f assets/icon-512.png "$dir/ic_launcher_round.png" && cp -f assets/icon-512.png "$dir/ic_launcher_foreground.png"
            done
          fi

          npx cap sync android

      - name: Build and Sign Release APK
        run: |
          set -e
          cd android
          chmod +x gradlew
          ./gradlew assembleRelease --no-daemon
          cd ..

          UNSIGNED_APK=$(find android/app/build/outputs/apk/release -name "*.apk" | head -n 1)
          BUILD_TOOLS=$(ls -d "$ANDROID_HOME/build-tools/"* | sort -V | tail -n 1)
          "$BUILD_TOOLS/zipalign" -v -p 4 "$UNSIGNED_APK" tilawat-aligned.apk
          keytool -genkey -v -keystore tilawat.keystore -alias tilawat -keyalg RSA -keysize 2048 -validity 10000 -storepass tilawat123 -keypass tilawat123 -dname "CN=Tilawat, OU=Quran, O=Tilawat, L=Cairo, S=Cairo, C=EG"
          "$BUILD_TOOLS/apksigner" sign --ks tilawat.keystore --ks-pass pass:tilawat123 --key-pass pass:tilawat123 --out tilawat-offline.apk tilawat-aligned.apk
          ls -lh tilawat-offline.apk

      - name: Upload APK as Workflow Artifact
        uses: actions/upload-artifact@v4
        with:
          name: tilawat-offline-apk
          path: tilawat-offline.apk

      - name: Publish Offline APK to GitHub Releases
        uses: softprops/action-gh-release@v2
        with:
          tag_name: v2.1-adhan-offline
          name: تطبيق منصة تلاوات (المصحف الكامل + الأذان في الخلفية أوفلاين)
          body: نسخة شاملة تحتوي على المصحف الشريف كاملاً (604 صفحة) + 6 مؤذنين مدمجين أوفلاين + الأذان والتذكيرات والأذكار الدورية في الخلفية + صلاحية المايك للتسميع الصوتي + استمرار التلاوات بين الصفحات وإشعار شاشة القفل.
          files: tilawat-offline.apk
`;

fs.writeFileSync(".github/workflows/build-offline-apk.yml", BUILD_APK_YML, "utf8");
console.log("✅ تم تحديث: .github/workflows/build-offline-apk.yml");

// ============================================================================
// 2. إنشاء الجسر الشامل للصوت الدائم وإشعار شاشة القفل والرجوع الذكي
//    js/core/global-audio-bridge.js
// ============================================================================
const GLOBAL_BRIDGE_JS = String.raw`/* ============================================================================
 *  js/core/global-audio-bridge.js — الجسر الموحد للصوت الدائم بين الصفحات +
 *  إشعار شاشة القفل الرسمي + معالج السحب من الجنب وزر الرجوع الذكي (v68)
 * ============================================================================ */
(function () {
  "use strict";
  if (window.__TILAWAT_GLOBAL_BRIDGE_LOADED__) return;
  window.__TILAWAT_GLOBAL_BRIDGE_LOADED__ = true;

  const STATE_KEY = "tilawat_global_audio_state_v1";
  const getMediaPlugin = () => window.Capacitor?.Plugins?.TilawatMedia || null;
  const getAdhanPlugin = () => window.Capacitor?.Plugins?.TilawatAdhan || null;

  function loadSavedAudioState() {
    try { return JSON.parse(localStorage.getItem(STATE_KEY) || "null"); } catch { return null; }
  }
  function saveAudioState(obj) {
    try { localStorage.setItem(STATE_KEY, JSON.stringify({ ...obj, updatedAt: Date.now() })); } catch {}
  }
  function clearAudioState() {
    try { localStorage.removeItem(STATE_KEY); } catch {}
  }

  function fmtSec(sec) {
    if (!isFinite(sec) || sec < 0) return "00:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
  }

  function getAbsoluteIconUrl() {
    try { return new URL("assets/icon-512.png", window.location.href).href; } catch { return "assets/icon-512.png"; }
  }

  // ==================== 1. معالج زر الرجوع والسحب من الجنب ====================
  window.__tilawatHandleNativeBack = function () {
    // 1) إغلاق أي نافذة منبثقة (Modal / Overlay) مفتوحة حالياً
    const openModals = Array.from(document.querySelectorAll(
      ".modal-backdrop:not(.hidden), .tp-modal-backdrop:not(.hidden), .asbab-backdrop:not(.hidden), #tilawatCinematicAdhan:not(.hidden), #fullPlayerOverlay:not(.hidden), #driveModeOverlay:not(.hidden)"
    ));
    if (openModals.length) {
      const topModal = openModals[openModals.length - 1];
      if (topModal.id === "tilawatCinematicAdhan" && typeof window.closeTilawatAdhanStage === "function") {
        window.closeTilawatAdhanStage();
      } else {
        topModal.classList.add("hidden");
      }
      return "handled";
    }

    // 2) في الصفحة الرئيسية index.html: لو المستخدم في تبويب فرعي يرجع للرئيسية بدل الخروج
    const activeTab = document.querySelector(".tab-section.active");
    if (activeTab && activeTab.id && activeTab.id !== "tab-home") {
      const homeNavBtn = document.querySelector('[data-tab="home"], .nav-btn[data-tab="home"], .bottom-nav-item[data-tab="home"]');
      if (homeNavBtn) {
        homeNavBtn.click();
        return "handled";
      }
    }
    return "none";
  };

  // ==================== 2. تحديث MediaSession للمتصفح وشاشة القفل ====================
  function updateWebMediaSession(title, artist, album, playing, audioTarget) {
    if (!("mediaSession" in navigator)) return;
    try {
      const iconUrl = getAbsoluteIconUrl();
      navigator.mediaSession.metadata = new MediaMetadata({
        title: title || "تلاوة قرآنية",
        artist: (artist || "القرآن الكريم") + " • منصة تلاوات",
        album: album || "منصة تلاوات",
        artwork: [
          { src: iconUrl, sizes: "192x192", type: "image/png" },
          { src: iconUrl, sizes: "512x512", type: "image/png" }
        ]
      });
      navigator.mediaSession.playbackState = playing ? "playing" : "paused";

      navigator.mediaSession.setActionHandler("play", () => {
        if (audioTarget) audioTarget.play().catch(() => {});
        else document.getElementById("playPauseBtn")?.click();
      });
      navigator.mediaSession.setActionHandler("pause", () => {
        if (audioTarget) audioTarget.pause();
        else document.getElementById("playPauseBtn")?.click();
      });
      navigator.mediaSession.setActionHandler("previoustrack", () => {
        document.getElementById("prevBtn")?.click();
      });
      navigator.mediaSession.setActionHandler("nexttrack", () => {
        document.getElementById("nextBtn")?.click();
      });
      navigator.mediaSession.setActionHandler("seekto", (d) => {
        if (audioTarget && isFinite(d.seekTime)) audioTarget.currentTime = d.seekTime;
      });
    } catch {}
  }

  // ==================== 3. الشريط العائم لاستمرار الصوت في المصحف والكتب والحديث ====================
  let webRelayAudio = null;

  function ensureFloatingMiniPlayer() {
    let bar = document.getElementById("tilawatBgMiniBar");
    if (bar) return bar;
    const st = document.createElement("style");
    st.textContent = [
      "#tilawatBgMiniBar { position:fixed; bottom:calc(12px + env(safe-area-inset-bottom,0px)); left:50%; transform:translateX(-50%); width:min(420px, calc(100% - 20px)); z-index:480; display:flex; align-items:center; gap:9px; padding:8px 11px; border-radius:999px; background:rgba(8,29,22,0.95); backdrop-filter:blur(18px); border:1.5px solid rgba(224,190,116,0.55); box-shadow:0 14px 36px rgba(0,0,0,0.55); color:#f7f3e8; direction:rtl; }",
      "#tilawatBgMiniBar.hidden { display:none !important; }",
      ".tbm-btn { width:34px; height:34px; border-radius:50%; border:none; cursor:pointer; display:grid; place-items:center; flex-shrink:0; font-size:13px; font-weight:800; }",
      ".tbm-play { background:linear-gradient(135deg,#eccd82,#c19442); color:#071711; }",
      ".tbm-close { background:rgba(239,68,68,0.18); color:#fca5a5; border:1px solid rgba(239,68,68,0.4); }",
      ".tbm-info { flex:1; min-width:0; }",
      ".tbm-title { font-size:12.5px; font-weight:800; color:#f4d88c; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }",
      ".tbm-sub { font-size:10.5px; color:#a7c5b8; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }"
    ].join("\n");
    document.head.appendChild(st);

    bar = document.createElement("div");
    bar.id = "tilawatBgMiniBar";
    bar.className = "hidden";
    bar.innerHTML = [
      '<button type="button" class="tbm-btn tbm-play" id="tbmPlayBtn">⏸</button>',
      '<div class="tbm-info">',
      '  <div class="tbm-title" id="tbmTitle">تلاوة شغالة بالخلفية</div>',
      '  <div class="tbm-sub" id="tbmSub">منصة تلاوات</div>',
      '</div>',
      '<button type="button" class="tbm-btn tbm-close" id="tbmCloseBtn" title="إيقاف الصوت">✕</button>'
    ].join("");
    document.body.appendChild(bar);
    return bar;
  }

  // ==================== 4. التكامل في الصفحة الرئيسية (index.html) ====================
  function initIndexAudioBridge(audioEl) {
    const mediaPlugin = getMediaPlugin();
    let nativeProxyActive = false;
    let nativePollTimer = null;

    function readCurrentTrackMeta() {
      const title = document.getElementById("playerTitle")?.textContent?.trim() || "تلاوة قرآنية";
      const artist = document.getElementById("playerSubtitle")?.textContent?.trim() || "منصة تلاوات";
      return { title, artist };
    }

    function syncWebAndSavedState(playing) {
      const { title, artist } = readCurrentTrackMeta();
      const url = audioEl.currentSrc || audioEl.src || "";
      updateWebMediaSession(title, artist, "منصة تلاوات", playing, audioEl);
      if (url && !url.startsWith("blob:")) {
        saveAudioState({ url, title, artist, currentSec: audioEl.currentTime || 0, playing });
      }
      if (mediaPlugin && !nativeProxyActive && url) {
        mediaPlugin.showMetadataNotification({ title, artist, album: "منصة تلاوات", playing }).catch(() => {});
      }
    }

    // عند التشغيل في الـ APK لرابط إنترنت (http/https): نُسلّمه للخدمة الأصلية ليعمل في الخلفية وبين كل الصفحات!
    if (mediaPlugin) {
      const origPlay = audioEl.play.bind(audioEl);
      audioEl.play = function () {
        const src = audioEl.currentSrc || audioEl.src || "";
        if (src && /^https?:\/\//i.test(src)) {
          const { title, artist } = readCurrentTrackMeta();
          const startSec = isFinite(audioEl.currentTime) ? audioEl.currentTime : 0;
          const rate = audioEl.playbackRate || 1.0;
          nativeProxyActive = true;
          try { audioEl.pause(); } catch {}
          saveAudioState({ url: src, title, artist, currentSec: startSec, playing: true });
          mediaPlugin.play({ url: src, title, artist, album: "منصة تلاوات", startSec, rate }).catch(() => {
            nativeProxyActive = false;
            origPlay().catch(() => {});
          });
          document.getElementById("audioPlayerBar")?.classList.remove("hidden");
          const pp = document.getElementById("playPauseBtn");
          if (pp) pp.textContent = "⏸";
          startNativeStatePolling();
          return Promise.resolve();
        }
        nativeProxyActive = false;
        return origPlay();
      };

      const origPause = audioEl.pause.bind(audioEl);
      audioEl.pause = function () {
        if (nativeProxyActive) {
          mediaPlugin.pause().catch(() => {});
          const pp = document.getElementById("playPauseBtn");
          if (pp) pp.textContent = "▶";
          const st = loadSavedAudioState();
          if (st) saveAudioState({ ...st, playing: false });
          return;
        }
        return origPause();
      };

      // ربط شريط التمرير (SeekBar) والسرعة بالمشغل الأصلي
      const seekBar = document.getElementById("seekBar");
      seekBar?.addEventListener("input", () => {
        if (!nativeProxyActive) return;
        mediaPlugin.getState().then((st) => {
          if (st && st.durationSec > 0) {
            const target = (Number(seekBar.value) / 100) * st.durationSec;
            mediaPlugin.seek({ sec: target }).catch(() => {});
          }
        }).catch(() => {});
      });

      document.getElementById("playPauseBtn")?.addEventListener("click", (e) => {
        if (!nativeProxyActive) return;
        e.stopImmediatePropagation();
        mediaPlugin.getState().then((st) => {
          if (st && st.playing) {
            mediaPlugin.pause().catch(() => {});
            const pp = document.getElementById("playPauseBtn");
            if (pp) pp.textContent = "▶";
          } else {
            mediaPlugin.resume().catch(() => {});
            const pp = document.getElementById("playPauseBtn");
            if (pp) pp.textContent = "⏸";
          }
        }).catch(() => {});
      }, true);

      function startNativeStatePolling() {
        if (nativePollTimer) return;
        nativePollTimer = setInterval(async () => {
          if (!nativeProxyActive) return;
          try {
            const st = await mediaPlugin.getState();
            if (!st || !st.active) {
              nativeProxyActive = false;
              const pp = document.getElementById("playPauseBtn");
              if (pp) pp.textContent = "▶";
              return;
            }
            const curEl = document.getElementById("currentTime");
            const durEl = document.getElementById("totalDuration");
            const sb = document.getElementById("seekBar");
            const pp = document.getElementById("playPauseBtn");
            if (curEl) curEl.textContent = fmtSec(st.currentSec);
            if (durEl && st.durationSec > 0) durEl.textContent = fmtSec(st.durationSec);
            if (sb && st.durationSec > 0) sb.value = String((st.currentSec / st.durationSec) * 100);
            if (pp) pp.textContent = st.playing ? "⏸" : "▶";
            saveAudioState({
              url: st.url,
              title: st.title,
              artist: st.artist,
              currentSec: st.currentSec,
              playing: st.playing
            });
          } catch {}
        }, 700);
      }

      // الاستماع لأزرار إشعار شاشة القفل (التالي / السابق / انتهاء / إيقاف)
      window.addEventListener("tilawat-native-media", (ev) => {
        const t = ev?.detail?.type;
        if (t === "next") document.getElementById("nextBtn")?.click();
        else if (t === "prev") document.getElementById("prevBtn")?.click();
        else if (t === "ended") document.getElementById("nextBtn")?.click();
        else if (t === "stop") {
          nativeProxyActive = false;
          clearAudioState();
          const pp = document.getElementById("playPauseBtn");
          if (pp) pp.textContent = "▶";
        } else if (t === "play" || t === "pause") {
          if (!nativeProxyActive) {
            if (t === "play") origPlay().catch(() => {});
            else origPause();
          }
        }
      });

      // إذا عاد المستخدم لـ index.html وهناك تلاوة شغالة في الخلفية نُظهر شريطها تلقائياً
      mediaPlugin.getState().then((st) => {
        if (st && st.active && !st.metadataOnly) {
          nativeProxyActive = true;
          document.getElementById("audioPlayerBar")?.classList.remove("hidden");
          const pt = document.getElementById("playerTitle");
          const ps = document.getElementById("playerSubtitle");
          if (pt) pt.textContent = st.title || "تلاوة قرآنية";
          if (ps) ps.textContent = st.artist || "منصة تلاوات";
          startNativeStatePolling();
        }
      }).catch(() => {});
    }

    audioEl.addEventListener("play", () => syncWebAndSavedState(true));
    audioEl.addEventListener("pause", () => {
      if (!nativeProxyActive) syncWebAndSavedState(false);
    });
    audioEl.addEventListener("timeupdate", () => {
      if (nativeProxyActive || audioEl.paused) return;
      const url = audioEl.currentSrc || audioEl.src || "";
      if (url && !url.startsWith("blob:")) {
        const { title, artist } = readCurrentTrackMeta();
        saveAudioState({ url, title, artist, currentSec: audioEl.currentTime || 0, playing: true });
      }
    });
  }

  // ==================== 5. استمرار الصوت في الصفحات الفرعية (الكتب/الحديث/المصحف) ====================
  function initSubPageAudioBridge() {
    const mediaPlugin = getMediaPlugin();
    const localMushafAudio = document.getElementById("audioPlayer");

    // في المصحف: إذا شغّل المستخدم تلاوة من داخل المصحف، نوقف تلاوة الخلفية ونعرض إشعار تلاوة المصحف
    if (localMushafAudio) {
      localMushafAudio.addEventListener("play", () => {
        if (webRelayAudio) { try { webRelayAudio.pause(); } catch {} }
        document.getElementById("tilawatBgMiniBar")?.classList.add("hidden");
        const sTitle = document.getElementById("surahHeaderTitle")?.textContent?.trim() || "المصحف الشريف";
        const rSel = document.getElementById("reciterSelect");
        const rName = rSel && rSel.selectedOptions?.[0]?.textContent?.trim() || "تلاوة من المصحف";
        updateWebMediaSession(sTitle, rName, "منصة تلاوات • المصحف", true, localMushafAudio);
        if (mediaPlugin) {
          mediaPlugin.showMetadataNotification({ title: sTitle, artist: rName, album: "المصحف الشريف", playing: true }).catch(() => {});
        }
      });
      localMushafAudio.addEventListener("pause", () => {
        if (mediaPlugin) {
          const sTitle = document.getElementById("surahHeaderTitle")?.textContent?.trim() || "المصحف الشريف";
          mediaPlugin.showMetadataNotification({ title: sTitle, artist: "المصحف الشريف", album: "منصة تلاوات", playing: false }).catch(() => {});
        }
      });
    }

    // 1) في نسخة الـ APK: التحقق من الخدمة الأصلية (الصوت مستمر بالفعل بدون انقطاع!)
    if (mediaPlugin) {
      mediaPlugin.getState().then((st) => {
        if (!st || !st.active || st.metadataOnly) return;
        const bar = ensureFloatingMiniPlayer();
        const titleEl = document.getElementById("tbmTitle");
        const subEl = document.getElementById("tbmSub");
        const playBtn = document.getElementById("tbmPlayBtn");
        const closeBtn = document.getElementById("tbmCloseBtn");
        if (titleEl) titleEl.textContent = st.title || "تلاوة بالخلفية";
        if (subEl) subEl.textContent = (st.artist || "منصة تلاوات") + " • شغال بالخلفية";
        if (playBtn) playBtn.textContent = st.playing ? "⏸" : "▶";
        bar.classList.remove("hidden");

        let isPl = Boolean(st.playing);
        playBtn?.addEventListener("click", () => {
          if (isPl) {
            mediaPlugin.pause().catch(() => {});
            isPl = false;
            playBtn.textContent = "▶";
          } else {
            mediaPlugin.resume().catch(() => {});
            isPl = true;
            playBtn.textContent = "⏸";
          }
        });
        closeBtn?.addEventListener("click", () => {
          mediaPlugin.stop().catch(() => {});
          clearAudioState();
          bar.classList.add("hidden");
        });
      }).catch(() => {});
      return;
    }

    // 2) في الويب (خارج الـ APK): استكمال التلاوة التي كانت شغالة في index.html من نفس الثانية!
    const saved = loadSavedAudioState();
    if (!saved || !saved.playing || !saved.url || (Date.now() - (saved.updatedAt || 0)) > 600000) return;

    const bar = ensureFloatingMiniPlayer();
    const titleEl = document.getElementById("tbmTitle");
    const subEl = document.getElementById("tbmSub");
    const playBtn = document.getElementById("tbmPlayBtn");
    const closeBtn = document.getElementById("tbmCloseBtn");

    if (titleEl) titleEl.textContent = saved.title || "تلاوة قرآنية";
    if (subEl) subEl.textContent = saved.artist || "منصة تلاوات";
    bar.classList.remove("hidden");

    webRelayAudio = new Audio(saved.url);
    webRelayAudio.preload = "auto";
    webRelayAudio.addEventListener("loadedmetadata", () => {
      if (saved.currentSec > 0 && saved.currentSec < (webRelayAudio.duration || 99999)) {
        webRelayAudio.currentTime = saved.currentSec;
      }
    }, { once: true });

    const tryStart = () => {
      webRelayAudio.play().then(() => {
        if (playBtn) playBtn.textContent = "⏸";
        updateWebMediaSession(saved.title, saved.artist, "منصة تلاوات", true, webRelayAudio);
      }).catch(() => {
        if (playBtn) playBtn.textContent = "▶";
        if (subEl) subEl.textContent = (saved.artist || "") + " — اضغط ▶ لاستكمال الصوت";
      });
    };
    tryStart();

    webRelayAudio.addEventListener("timeupdate", () => {
      if (!webRelayAudio.paused) {
        saveAudioState({ ...saved, currentSec: webRelayAudio.currentTime || 0, playing: true });
      }
    });

    playBtn?.addEventListener("click", () => {
      if (webRelayAudio.paused) {
        tryStart();
      } else {
        webRelayAudio.pause();
        playBtn.textContent = "▶";
        saveAudioState({ ...saved, currentSec: webRelayAudio.currentTime || 0, playing: false });
      }
    });
    closeBtn?.addEventListener("click", () => {
      webRelayAudio.pause();
      clearAudioState();
      bar.classList.add("hidden");
    });
  }

  function bootGlobalBridge() {
// طلب الصلاحيات الأساسية مرة واحدة بهدوء داخل التطبيق
    const adhanPl = getAdhanPlugin();
    if (adhanPl && !localStorage.getItem("tilawat_perms_asked_v68")) {
      localStorage.setItem("tilawat_perms_asked_v68", "1");
      setTimeout(() => { adhanPl.requestPermissions().catch(() => {}); }, 1800);
    }

    const indexAudio = document.getElementById("audioElement");
    if (indexAudio) {
      initIndexAudioBridge(indexAudio);
    } else {
      initSubPageAudioBridge();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootGlobalBridge);
  } else {
    bootGlobalBridge();
  }
})();
`;

// تصحيح معرفات اسم القارئ والسورة لتطابق index.html (playerSub) و mushaf.html (surahScreenTitle)
const FIXED_GLOBAL_BRIDGE_JS = GLOBAL_BRIDGE_JS
  .replace(/getElementById\("playerSubtitle"\)/g, 'getElementById("playerSub")')
  .replace(/getElementById\("surahHeaderTitle"\)/g, 'getElementById("surahScreenTitle")');

fs.writeFileSync("js/core/global-audio-bridge.js", FIXED_GLOBAL_BRIDGE_JS, "utf8");
console.log("✅ تم إنشاء: js/core/global-audio-bridge.js");

// تصحيح مسافات YAML في build-offline-apk.yml (لتفادي خطأ لصق - name: في بداية السطر)
patchFile(".github/workflows/build-offline-apk.yml", (c) => {
  return c.replace(/^- name:/gm, "      - name:");
});

// ============================================================================
// 3. ترقية js/core/notifications-reminders.js
//    (الإشعارات اليومية + قسم الأذكار الدورية التلقائية المخصصة بالخلفية)
// ============================================================================
const REMINDERS_UPGRADED_JS = String.raw`/* ============================================================================
 *  js/core/notifications-reminders.js — الإشعارات اليومية + الذكر الدوري التلقائي (v68)
 *  1) تذكيرات يومية ثابتة ومخصصة (أذكار الصباح، المساء، الملك، الكهف، الصلاة على النبي ﷺ)
 *  2) ذكر دوري تلقائي كل مدة يختارها المستخدم (15د / 30د / ساعة / ساعتين / أو مدة مخصصة)
 *  3) 20 ذكراً متنوعاً + إضافة وحذف أذكار المستخدم الخاصة + جدولة في خلفية أندرويد
 * ============================================================================ */
(function () {
  "use strict";

  if (window.__TILAWAT_REMINDERS_LOADED__) return;
  window.__TILAWAT_REMINDERS_LOADED__ = true;

  const REM_STORAGE_KEY = "tilawat_daily_reminders_v1";
  const PD_STORAGE_KEY = "tilawat_periodic_dhikr_v68";

  const DEFAULT_REMINDERS = [
    { id: "rem_morning", title: "أذكار الصباح ☀️", body: "حصّن يومك بأذكار الصباح — بسم الله الذي لا يضر مع اسمه شيء", time: "07:00", enabled: true, builtin: true, weeklyDay: null },
    { id: "rem_evening", title: "أذكار المساء 🌇", body: "حان وقت أذكار المساء — أمسينا وأمسى الملك لله", time: "17:30", enabled: true, builtin: true, weeklyDay: null },
    { id: "rem_mulk", title: "سورة الملك قبل النوم 🌙", body: "اقرأ سورة تبارك فهي المنجية من عذاب القبر", time: "22:00", enabled: true, builtin: true, weeklyDay: null },
    { id: "rem_salawat", title: "الصلاة على النبي ﷺ 💚", body: "اللهم صلِّ وسلّم وبارك على نبينا محمد وعلى آله وصحبه أجمعين", time: "13:30", enabled: true, builtin: true, weeklyDay: null },
    { id: "rem_kahf", title: "سورة الكهف يوم الجمعة 📖", body: "نورٌ ما بين الجمعتين — لا تنسَ قراءة سورة الكهف وكثرة الصلاة على النبي ﷺ", time: "10:00", enabled: true, builtin: true, weeklyDay: 5 }
  ];

  const DEFAULT_PERIODIC_DHIKR_LIST = [
    "سبحان الله وبحمده، سبحان الله العظيم",
    "أستغفر الله العظيم الذي لا إله إلا هو الحي القيوم وأتوب إليه",
    "لا حول ولا قوة إلا بالله العلي العظيم",
    "اللهم صلِّ وسلّم وبارك على نبينا محمد وعلى آله وصحبه أجمعين",
    "لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير",
    "سبحان الله، والحمد لله، ولا إله إلا الله، والله أكبر",
    "لا إله إلا أنت سبحانك إني كنت من الظالمين",
    "حسبي الله لا إله إلا هو عليه توكلت وهو رب العرش العظيم",
    "اللهم إنك عفوٌ تحب العفو فاعفُ عنا",
    "يا حي يا قيوم برحمتك أستغيث أصلح لي شأني كله",
    "رضيت بالله رباً وبالإسلام ديناً وبمحمدٍ ﷺ نبياً ورسولاً",
    "اللهم أعنّي على ذكرك وشكرك وحسن عبادتك",
    "سبحان الله وبحمده عدد خلقه ورضا نفسه وزنة عرشه ومداد كلماته",
    "ربِّ اغفر لي ولوالديّ وللمؤمنين والمؤمنات يوم يقوم الحساب",
    "اللهم آتنا في الدنيا حسنة وفي الآخرة حسنة وقنا عذاب النار",
    "اللهم يا مقلّب القلوب ثبّت قلبي على دينك",
    "أستغفر الله العظيم وأتوب إليه (ردّدها 3 مرات)",
    "اللهم اجعل القرآن العظيم ربيع قلوبنا ونور صدورنا",
    "الحمد لله حمداً كثيراً طيباً مباركاً فيه",
    "اللهم بارك لنا في أوقاتنا وأرزاقنا ووفقنا لما تحب وترضى"
  ];

  function loadReminders() {
    try {
      const saved = JSON.parse(localStorage.getItem(REM_STORAGE_KEY) || "null");
      if (Array.isArray(saved) && saved.length) return saved;
    } catch {}
    return DEFAULT_REMINDERS.map((r) => ({ ...r }));
  }

  function loadPeriodicDhikr() {
    const def = {
      enabled: true,
      intervalMinutes: 30,
      customItems: [],
      useBuiltins: true
    };
    try {
      const saved = JSON.parse(localStorage.getItem(PD_STORAGE_KEY) || "null");
      if (saved && typeof saved === "object") {
        return {
          enabled: Boolean(saved.enabled),
          intervalMinutes: Math.max(1, Number(saved.intervalMinutes) || 30),
          customItems: Array.isArray(saved.customItems) ? saved.customItems : [],
          useBuiltins: saved.useBuiltins !== false
        };
      }
    } catch {}
    return def;
  }

  let reminders = loadReminders();
  let pdConfig = loadPeriodicDhikr();
  let webFiredSet = new Set();
  let webPdTimer = null;
  let webPdCursor = 0;

  function saveReminders() { localStorage.setItem(REM_STORAGE_KEY, JSON.stringify(reminders)); }
  function savePeriodicDhikr() { localStorage.setItem(PD_STORAGE_KEY, JSON.stringify(pdConfig)); }
  function getNativePlugin() { return window.Capacitor?.Plugins?.TilawatAdhan || null; }
  function toast(msg) { if (typeof window.showToast === "function") window.showToast(msg); }

  function escapeHtmlSafe(str) {
    return String(str || "").replace(/[&<>"']/g, function (m) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[m];
    });
  }

  function getActiveDhikrPool() {
    const list = [];
    pdConfig.customItems.forEach((x) => { if (x && x.trim()) list.push(x.trim()); });
    if (pdConfig.useBuiltins || !list.length) {
      DEFAULT_PERIODIC_DHIKR_LIST.forEach((x) => list.push(x));
    }
    return list;
  }

  function formatIntervalLabel(mins) {
    if (mins < 60) return "كل " + mins + " دقيقة";
    if (mins === 60) return "كل ساعة";
    if (mins === 120) return "كل ساعتين";
    if (mins % 60 === 0) return "كل " + (mins / 60) + " ساعات";
    return "كل " + Math.floor(mins / 60) + " س و " + (mins % 60) + " د";
  }

  function computeNextTriggerMs(hhmm, weeklyDay) {
    const parts = String(hhmm || "08:00").split(":").map(Number);
    const h = parts[0] || 0, m = parts[1] || 0;
    const now = new Date();
    const target = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m, 0, 0);

    if (weeklyDay !== null && weeklyDay !== undefined) {
      let diffDays = (weeklyDay - now.getDay() + 7) % 7;
      if (diffDays === 0 && target <= now) diffDays = 7;
      target.setDate(target.getDate() + diffDays);
    } else if (target <= now) {
      target.setDate(target.getDate() + 1);
    }
    return target.getTime();
  }

  function formatTime12(hhmm) {
    const parts = String(hhmm || "08:00").split(":").map(Number);
    const h = parts[0] || 0, m = parts[1] || 0;
    const p = h >= 12 ? "م" : "ص";
    return (h % 12 || 12) + ":" + String(m).padStart(2, "0") + " " + p;
  }

  async function syncNativePeriodicDhikr(showMsg) {
    const plugin = getNativePlugin();
    const pool = getActiveDhikrPool();

    if (webPdTimer) { clearInterval(webPdTimer); webPdTimer = null; }
    if (!plugin && pdConfig.enabled && pool.length) {
      webPdTimer = setInterval(function () {
        const txt = pool[webPdCursor % pool.length];
        webPdCursor++;
        toast("📿 " + txt);
        if ("Notification" in window && Notification.permission === "granted") {
          try { new Notification("📿 ذكر من منصة تلاوات", { body: txt, icon: "assets/icon-192.png" }); } catch {}
        }
      }, pdConfig.intervalMinutes * 60000);
    }

    if (!plugin || typeof plugin.schedulePeriodicDhikr !== "function") {
      if (showMsg) toast(pdConfig.enabled ? ("📿 تم تفعيل الذكر الدوري (" + formatIntervalLabel(pdConfig.intervalMinutes) + ") ✓") : "تم إيقاف الذكر الدوري");
      return;
    }

    try {
      await plugin.schedulePeriodicDhikr({
        enabled: pdConfig.enabled,
        intervalMinutes: pdConfig.intervalMinutes,
        items: pool
      });
      if (showMsg) {
        toast(pdConfig.enabled
          ? ("📿 تم جدولة الذكر الدوري بالخلفية (" + formatIntervalLabel(pdConfig.intervalMinutes) + ") ✓")
          : "تم إيقاف إشعار الذكر الدوري ✓");
      }
    } catch {}
  }

  async function syncNativeReminders(showMsg) {
    const plugin = getNativePlugin();
    if (!plugin) return;

    const alarms = [];
    reminders.forEach((r, idx) => {
      if (!r.enabled) return;
      alarms.push({
        id: 20000 + idx,
        triggerAtMs: computeNextTriggerMs(r.time, r.weeklyDay),
        type: "reminder",
        title: r.title,
        body: r.body || "تذكير يومي من منصة تلاوات",
        soundKey: "",
        repeatDaily: r.weeklyDay === null || r.weeklyDay === undefined
      });
    });

    try {
      await plugin.scheduleAlarms({ namespace: "reminders", alarms });
      if (showMsg) toast("🔔 تم تفعيل وجدولة " + alarms.length + " تذكير يومي في الخلفية ✓");
    } catch {}
  }

  function renderPeriodicDhikrUI() {
    const enChk = document.getElementById("pdEnableChk");
    const biChk = document.getElementById("pdUseBuiltinsChk");
    const badge = document.getElementById("pdIntervalBadge");
    if (enChk) enChk.checked = pdConfig.enabled;
    if (biChk) biChk.checked = pdConfig.useBuiltins;
    if (badge) badge.textContent = pdConfig.enabled ? formatIntervalLabel(pdConfig.intervalMinutes) : "متوقف";

    document.querySelectorAll("[data-pd-preset]").forEach((btn) => {
      const val = Number(btn.dataset.pdPreset);
      const isAct = val === pdConfig.intervalMinutes;
      btn.style.background = isAct ? "linear-gradient(135deg,#eccd82,#c19442)" : "rgba(255,255,255,0.06)";
      btn.style.color = isAct ? "#081913" : "#f7f3e8";
      btn.style.fontWeight = isAct ? "800" : "600";
    });

    const listEl = document.getElementById("pdCustomList");
    if (listEl) {
      if (!pdConfig.customItems.length) {
        listEl.innerHTML = '<div style="font-size:11px; color:rgba(247,243,232,0.55); text-align:center; padding:4px;">لا توجد أذكار مضافة يدوياً بعد — يتم التبديل تلقائياً بين 20 ذكراً مأثوراً.</div>';
      } else {
        listEl.innerHTML = pdConfig.customItems.map((txt, idx) =>
          '<div style="display:flex; align-items:center; justify-content:space-between; gap:8px; padding:7px 10px; border-radius:10px; background:rgba(255,255,255,0.05); border:1px solid rgba(224,190,116,0.22);">' +
          '<span style="font-size:12px; color:#f7f3e8; flex:1;">📿 ' + escapeHtmlSafe(txt) + '</span>' +
          '<button type="button" data-pd-del="' + idx + '" style="border:none; background:rgba(239,68,68,0.2); color:#fca5a5; border-radius:8px; padding:3px 8px; font-size:11px; cursor:pointer;">حذف</button>' +
          '</div>'
        ).join("");
        listEl.querySelectorAll("[data-pd-del]").forEach((b) => {
          b.addEventListener("click", () => {
            pdConfig.customItems.splice(Number(b.dataset.pdDel), 1);
            savePeriodicDhikr();
            renderPeriodicDhikrUI();
            syncNativePeriodicDhikr(false);
            toast("تم حذف الذكر ✓");
          });
        });
      }
    }
  }

  function openRemindersModal() {
    let modal = document.getElementById("tilawatRemindersModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "tilawatRemindersModal";
      modal.className = "tp-modal-backdrop hidden";
      modal.innerHTML = [
        '<div class="tp-modal-sheet">',
        '  <div class="tp-modal-head">',
        '    <h3>🔔 الإشعارات والأذكار الدورية</h3>',
        '    <button type="button" class="tp-mini-btn" id="remCloseModalBtn">✕ إغلاق</button>',
        '  </div>',

        '  <div style="display:flex; flex-direction:column; gap:9px; padding:12px; border-radius:16px; background:linear-gradient(145deg,rgba(16,185,129,0.13),rgba(224,190,116,0.08)); border:1.5px solid rgba(16,185,129,0.42);">',
        '    <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">',
        '      <strong style="font-size:13.5px; color:#6ee7b7;">📿 إشعار الذكر الدوري التلقائي</strong>',
        '      <span id="pdIntervalBadge" style="font-size:11px; padding:3px 9px; border-radius:999px; background:rgba(0,0,0,0.35); color:#e0be74; font-weight:700;">كل 30 دقيقة</span>',
        '    </div>',
        '    <label style="display:flex; align-items:center; justify-content:space-between; font-size:12px; color:#f7f3e8; cursor:pointer;">',
        '      <span>تفعيل إشعار ذكر متجدد تلقائياً بالخلفية</span>',
        '      <input type="checkbox" id="pdEnableChk" style="width:18px; height:18px; accent-color:#10b981;" />',
        '    </label>',
        '    <div style="display:grid; grid-template-columns:repeat(5,1fr); gap:5px;">',
        '      <button type="button" data-pd-preset="15" style="border:1px solid rgba(255,255,255,0.12); border-radius:9px; padding:6px 2px; font-family:inherit; font-size:11px; cursor:pointer;">15 د</button>',
        '      <button type="button" data-pd-preset="30" style="border:1px solid rgba(255,255,255,0.12); border-radius:9px; padding:6px 2px; font-family:inherit; font-size:11px; cursor:pointer;">30 د</button>',
        '      <button type="button" data-pd-preset="60" style="border:1px solid rgba(255,255,255,0.12); border-radius:9px; padding:6px 2px; font-family:inherit; font-size:11px; cursor:pointer;">ساعة</button>',
        '      <button type="button" data-pd-preset="120" style="border:1px solid rgba(255,255,255,0.12); border-radius:9px; padding:6px 2px; font-family:inherit; font-size:11px; cursor:pointer;">ساعتين</button>',
        '      <button type="button" data-pd-preset="180" style="border:1px solid rgba(255,255,255,0.12); border-radius:9px; padding:6px 2px; font-family:inherit; font-size:11px; cursor:pointer;">3 ساعات</button>',
        '    </div>',
        '    <div style="display:grid; grid-template-columns:1fr 1fr auto; gap:6px; align-items:center;">',
        '      <input type="number" id="pdCustomNum" min="1" max="720" placeholder="مدة مخصصة..." class="input-search" style="padding:7px 9px; font-size:12px;" />',
        '      <select id="pdCustomUnit" class="input-select" style="padding:7px 6px; font-size:12px;">',
        '        <option value="min">دقيقة</option>',
        '        <option value="hr">ساعة</option>',
        '      </select>',
        '      <button type="button" id="pdApplyCustomIntBtn" class="tp-mini-btn" style="padding:7px 11px;">تعيين</button>',
        '    </div>',
        '    <div style="display:flex; gap:6px;">',
        '      <input type="text" id="pdAddTextInput" class="input-search" maxlength="120" placeholder="أضف ذكراً خاصاً بك يظهر في الإشعارات..." style="flex:1; padding:7px 10px; font-size:12px;" />',
        '      <button type="button" id="pdAddTextBtn" class="tp-action-chip gold" style="padding:7px 12px; font-size:12px;">+ إضافة</button>',
        '    </div>',
        '    <label style="display:flex; align-items:center; gap:7px; font-size:11.5px; color:rgba(247,243,232,0.78); cursor:pointer;">',
        '      <input type="checkbox" id="pdUseBuiltinsChk" style="width:15px; height:15px; accent-color:#e0be74;" />',
        '      <span>دمج الـ 20 ذكراً المأثورة الجاهزة مع أذكاري الخاصة</span>',
        '    </label>',
        '    <div id="pdCustomList" style="display:flex; flex-direction:column; gap:5px; max-height:110px; overflow-y:auto;"></div>',
        '    <button type="button" id="pdTestNowBtn" class="tp-mini-btn" style="width:100%; padding:8px; text-align:center;">🔔 تجربة إشعار ذكر الآن</button>',
        '  </div>',

        '  <form id="remAddForm" style="display:flex; flex-direction:column; gap:8px; padding:12px; border-radius:15px; background:rgba(224,190,116,0.08); border:1px dashed rgba(224,190,116,0.4);">',
        '    <strong style="font-size:12.5px; color:#e0be74;">➕ أضف تذكيراً يومياً بموعد محدد</strong>',
        '    <div style="display:grid; grid-template-columns:1.5fr 1fr; gap:7px;">',
        '      <input type="text" id="remNewTitle" class="input-search" required maxlength="50" placeholder="مثال: ورد المراجعة / قيام الليل..." style="padding:8px 10px; font-size:12.5px;" />',
        '      <input type="time" id="remNewTime" class="input-search" required value="21:00" style="padding:8px 8px; font-size:12.5px; direction:ltr;" />',
        '    </div>',
        '    <input type="text" id="remNewBody" class="input-search" maxlength="90" placeholder="رسالة التذكير (اختياري)..." style="padding:7px 10px; font-size:12px;" />',
        '    <button type="submit" class="tp-action-chip gold" style="justify-content:center; padding:9px;">+ حفظ وتفعيل التذكير اليومي</button>',
        '  </form>',

        '  <div id="remListWrap" style="display:flex; flex-direction:column; gap:8px;"></div>',
        '</div>'
      ].join("");
      document.body.appendChild(modal);

      document.getElementById("remCloseModalBtn")?.addEventListener("click", () => modal.classList.add("hidden"));
      modal.addEventListener("click", (e) => { if (e.target === modal) modal.classList.add("hidden"); });

      document.getElementById("pdEnableChk")?.addEventListener("change", async (e) => {
        pdConfig.enabled = e.target.checked;
        savePeriodicDhikr();
        renderPeriodicDhikrUI();
        const pl = getNativePlugin();
        if (pdConfig.enabled && pl) await pl.requestPermissions().catch(() => {});
        await syncNativePeriodicDhikr(true);
      });

      document.getElementById("pdUseBuiltinsChk")?.addEventListener("change", (e) => {
        pdConfig.useBuiltins = e.target.checked;
        savePeriodicDhikr();
        syncNativePeriodicDhikr(false);
      });

      modal.querySelectorAll("[data-pd-preset]").forEach((btn) => {
        btn.addEventListener("click", () => {
          pdConfig.intervalMinutes = Number(btn.dataset.pdPreset);
          pdConfig.enabled = true;
          savePeriodicDhikr();
          renderPeriodicDhikrUI();
          syncNativePeriodicDhikr(true);
        });
      });

      document.getElementById("pdApplyCustomIntBtn")?.addEventListener("click", () => {
        const num = Number(document.getElementById("pdCustomNum")?.value || 0);
        const unit = document.getElementById("pdCustomUnit")?.value || "min";
        if (!num || num < 1) { toast("اكتب رقماً صحيحاً للمدة."); return; }
        pdConfig.intervalMinutes = Math.min(1440, unit === "hr" ? num * 60 : num);
        pdConfig.enabled = true;
        savePeriodicDhikr();
        renderPeriodicDhikrUI();
        syncNativePeriodicDhikr(true);
      });

      document.getElementById("pdAddTextBtn")?.addEventListener("click", () => {
        const inp = document.getElementById("pdAddTextInput");
        const val = (inp?.value || "").trim();
        if (!val) return;
        pdConfig.customItems.unshift(val);
        pdConfig.enabled = true;
        savePeriodicDhikr();
        if (inp) inp.value = "";
        renderPeriodicDhikrUI();
        syncNativePeriodicDhikr(true);
      });

      document.getElementById("pdTestNowBtn")?.addEventListener("click", async () => {
        const pool = getActiveDhikrPool();
        const sample = pool[Math.floor(Math.random() * pool.length)] || DEFAULT_PERIODIC_DHIKR_LIST[0];
        const pl = getNativePlugin();
        if (pl && typeof pl.testDhikrNow === "function") {
          await pl.requestPermissions().catch(() => {});
          await pl.testDhikrNow({ text: sample }).catch(() => {});
          toast("تم إرسال إشعار ذكر تجريبي لشريط الإشعارات ✓");
        } else {
          toast("📿 " + sample);
          if ("Notification" in window) {
            if (Notification.permission === "default") await Notification.requestPermission().catch(() => {});
            if (Notification.permission === "granted") {
              try { new Notification("📿 ذكر من منصة تلاوات", { body: sample, icon: "assets/icon-192.png" }); } catch {}
            }
          }
        }
      });

      document.getElementById("remAddForm")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const title = document.getElementById("remNewTitle").value.trim();
        const time = document.getElementById("remNewTime").value || "21:00";
        const body = document.getElementById("remNewBody").value.trim() || "تذكير يومي من منصة تلاوات";
        if (!title) return;

        reminders.unshift({
          id: "rem_user_" + Date.now(),
          title, body, time, enabled: true, builtin: false, weeklyDay: null
        });
        saveReminders();
        document.getElementById("remNewTitle").value = "";
        document.getElementById("remNewBody").value = "";
        renderRemindersList();

        const plugin = getNativePlugin();
        if (plugin) await plugin.requestPermissions().catch(() => {});
        await syncNativeReminders(true);
        if (!plugin) toast("🔔 تم حفظ تذكير «" + title + "» يومياً الساعة " + formatTime12(time) + " ✓");
      });
    }

    renderPeriodicDhikrUI();
    renderRemindersList();
    modal.classList.remove("hidden");
  }

  function renderRemindersList() {
    const wrap = document.getElementById("remListWrap");
    if (!wrap) return;

    wrap.innerHTML = reminders.map((r) =>
      '<div style="display:flex; align-items:center; justify-content:space-between; gap:10px; padding:11px 12px; border-radius:14px; background:rgba(255,255,255,0.045); border:1px solid ' + (r.enabled ? "rgba(16,185,129,0.38)" : "rgba(255,255,255,0.08)") + ';">' +
      '  <div style="flex:1; min-width:0;">' +
      '    <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">' +
      '      <strong style="font-size:13px; color:' + (r.enabled ? "#f7f3e8" : "rgba(247,243,232,0.5)") + ';">' + escapeHtmlSafe(r.title) + '</strong>' +
      '      <span style="font-size:10.5px; color:#e0be74; background:rgba(224,190,116,0.14); padding:2px 8px; border-radius:999px;">' + (r.weeklyDay === 5 ? "كل جمعة • " : "يومياً • ") + formatTime12(r.time) + '</span>' +
      '    </div>' +
      '    <div style="font-size:11.5px; color:rgba(247,243,232,0.62); margin-top:3px;">' + escapeHtmlSafe(r.body) + '</div>' +
      '  </div>' +
      '  <div style="display:flex; align-items:center; gap:7px; flex-shrink:0;">' +
      '    <input type="time" value="' + r.time + '" data-rem-time="' + r.id + '" style="background:rgba(0,0,0,0.32); color:#e0be74; border:1px solid rgba(224,190,116,0.3); border-radius:8px; padding:3px 5px; font-size:11px; direction:ltr;" title="تغيير الموعد" />' +
      '    <input type="checkbox" ' + (r.enabled ? "checked" : "") + ' data-rem-toggle="' + r.id + '" style="width:18px; height:18px; accent-color:#10b981; cursor:pointer;" />' +
      (r.builtin ? "" : '<button type="button" data-rem-del="' + r.id + '" style="border:none; background:rgba(239,68,68,0.18); color:#fca5a5; border-radius:8px; padding:4px 7px; cursor:pointer; font-size:11px;">حذف</button>') +
      '  </div>' +
      '</div>'
    ).join("");

    wrap.querySelectorAll("[data-rem-toggle]").forEach((chk) => {
      chk.addEventListener("change", () => {
        const item = reminders.find((x) => x.id === chk.dataset.remToggle);
        if (!item) return;
        item.enabled = chk.checked;
        saveReminders();
        renderRemindersList();
        syncNativeReminders(false);
      });
    });

    wrap.querySelectorAll("[data-rem-time]").forEach((inp) => {
      inp.addEventListener("change", () => {
        const item = reminders.find((x) => x.id === inp.dataset.remTime);
        if (!item || !inp.value) return;
        item.time = inp.value;
        saveReminders();
        renderRemindersList();
        syncNativeReminders(false);
        toast("تم تعديل موعد «" + item.title + "» إلى " + formatTime12(item.time) + " ✓");
      });
    });

    wrap.querySelectorAll("[data-rem-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        reminders = reminders.filter((x) => x.id !== btn.dataset.remDel);
        saveReminders();
        renderRemindersList();
        syncNativeReminders(false);
        toast("تم حذف التذكير ✓");
      });
    });
  }

  function checkWebRemindersLoop() {
    const now = new Date();
    const hhmm = String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
    const dayTag = now.getFullYear() + "-" + (now.getMonth() + 1) + "-" + now.getDate();
    reminders.forEach((r) => {
      if (!r.enabled || r.time !== hhmm) return;
      if (r.weeklyDay !== null && r.weeklyDay !== undefined && now.getDay() !== r.weeklyDay) return;
      const fireKey = dayTag + "_" + r.id;
      if (webFiredSet.has(fireKey)) return;
      webFiredSet.add(fireKey);
      if (!getNativePlugin()) {
        toast("🔔 " + r.title + ": " + r.body);
        if ("Notification" in window && Notification.permission === "granted") {
          try { new Notification(r.title, { body: r.body, icon: "assets/icon-192.png" }); } catch {}
        }
      }
    });
  }

  function initReminders() {
    setTimeout(() => {
      syncNativeReminders(false);
      syncNativePeriodicDhikr(false);
    }, 3200);
    setInterval(checkWebRemindersLoop, 20000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initReminders);
  } else {
    initReminders();
  }

  window.openTilawatRemindersModal = openRemindersModal;
  window.syncTilawatReminders = syncNativeReminders;
  window.syncTilawatPeriodicDhikr = syncNativePeriodicDhikr;
})();
`;

fs.writeFileSync("js/core/notifications-reminders.js", REMINDERS_UPGRADED_JS, "utf8");
console.log("✅ تم تحديث: js/core/notifications-reminders.js");

// ============================================================================
// 4. ترقية js/core/prayer-adhan-pro.js
//    (إضافة صف صلاحية المايكروفون + زر تجربة صوت الأذان الأصلي من نظام أندرويد)
// ============================================================================
patchFile("js/core/prayer-adhan-pro.js", (c) => {
  if (!c.includes("tpPermStatusMic")) {
    const micAndTestHtml = [
      '              <button type="button" class="tp-mini-btn" data-open-perm="microphone" style="display:flex; align-items:center; justify-content:space-between; width:100%; padding:9px 11px; border-radius:11px; text-align:right;">',
      '                <span style="display:inline-flex; align-items:center; gap:7px; font-weight:700;">🎙️ <span>صلاحية المايكروفون (للتسميع الصوتي)</span></span>',
      '                <span id="tpPermStatusMic" style="font-size:11px; font-weight:800; color:#f4d88c;">تفعيل الآن ↗</span>',
      '              </button>',
      '              <button type="button" class="tp-mini-btn" id="tpNativeAdhanSoundTestBtn" style="display:flex; align-items:center; justify-content:center; gap:7px; width:100%; padding:9px 11px; border-radius:11px; background:rgba(16,185,129,0.2); border-color:rgba(16,185,129,0.5); color:#6ee7b7; font-weight:800;">🔊 تجربة صوت الأذان الأصلي بالخلفية الآن</button>',
      '            </div>',
      '          </div>'
    ].join("\n");

    c = c.replace(
      '                <span id="tpPermStatusBattery" style="font-size:11px; font-weight:800; color:#f4d88c;">فتح الإعداد ↗</span>\n              </button>\n            </div>\n          </div>',
      '                <span id="tpPermStatusBattery" style="font-size:11px; font-weight:800; color:#f4d88c;">فتح الإعداد ↗</span>\n              </button>\n' + micAndTestHtml
    );
  }

  if (!c.includes("tpNativeAdhanSoundTestBtn")?.toString || !c.includes('getElementById("tpNativeAdhanSoundTestBtn")')) {
    const testBind = [
      '      document.getElementById("tpNativeAdhanSoundTestBtn")?.addEventListener("click", async () => {',
      '        const plugin = getNativePlugin();',
      '        if (plugin && typeof plugin.playTestAdhan === "function") {',
      '          try {',
      '            await plugin.playTestAdhan({ soundKey: settings.muezzinId, prayerKey: "Maghrib", prayerLabel: "تجربة الأذان" });',
      '            toast("🔊 جاري تشغيل الأذان الأصلي من خدمة أندرويد — يمكنك إيقافه من الإشعار ✓");',
      '          } catch { playMuezzinAudio(settings.muezzinId, true); }',
      '        } else {',
      '          playMuezzinAudio(settings.muezzinId, true);',
      '        }',
      '      });'
    ].join("\n");
    c = c.replace(
      '      document.getElementById("tpAdhanVideoEnableChk")?.addEventListener',
      testBind + '\n\n      document.getElementById("tpAdhanVideoEnableChk")?.addEventListener'
    );
  }

  if (!c.includes('const micEl = document.getElementById("tpPermStatusMic")')) {
    c = c.replace(
      '    const btEl = document.getElementById("tpPermStatusBattery");',
      '    const btEl = document.getElementById("tpPermStatusBattery");\n    const micEl = document.getElementById("tpPermStatusMic");'
    );
    c = c.replace(
      '      setTag(btEl, Boolean(st.batteryUnrestricted));',
      '      setTag(btEl, Boolean(st.batteryUnrestricted));\n      setTag(micEl, Boolean(st.microphone));'
    );
    c = c.replace(
      '      const allOk = st.fullScreenIntent && st.exactAlarm && st.batteryUnrestricted;',
      '      const allOk = st.fullScreenIntent && st.exactAlarm && st.batteryUnrestricted && st.microphone;'
    );
  }
  return c;
});

// ============================================================================
// 5. ترقية mushaf.html (تصفية شاملة لكل رموز الوقف والسجدة وربع الحزب)
// ============================================================================
patchFile("mushaf.html", (c) => {
  const oldPause = [
    '          const isPause = w.char_type_name === "pause" ||',
    '            ["ج", "صل", "صلى", "قل", "قلى", "م", "مـ", "لا", "ـلا", "ۖ", "ۗ", "ۘ", "ۙ", "ۚ", "ۛ", "ۜ", "۩"].includes(rawText) ||',
    '            /^[\\u06D6-\\u06DC\\u06E2]+$/.test(rawText);'
  ].join("\n");

  const newPause = [
    '          const isPause = w.char_type_name === "pause" ||',
    '            ["ج", "صل", "صلى", "صلے", "قل", "قلى", "قلے", "م", "مـ", "لا", "ـلا", "ط", "ز", "س", "ع", "قف", "ۖ", "ۗ", "ۘ", "ۙ", "ۚ", "ۛ", "ۜ", "۝", "۞", "۩"].includes(rawText) ||',
    '            /^[\\u06D6-\\u06ED\\s]+$/.test(rawText) ||',
    '            (rawText.includes("ے") && rawText.length <= 4);'
  ].join("\n");

  if (c.includes(oldPause)) c = c.replace(oldPause, newPause);
  return c;
});

// ============================================================================
// 6. ترقية js/mushaf/mushaf-voice-hifz.js
//    (تخطي كل رموز الوقف + مراقب منع التوقف Watchdog + مقياس الصوت + دليل التسميع + صلاحية المايك)
// ============================================================================
patchFile("js/mushaf/mushaf-voice-hifz.js", (c) => {
  // 6.1 توسيع قائمة رموز الوقف والسجدة غير المنطوقة
  const oldWaqf = '  const WAQF_NEVER_WORD = new Set(["ج", "م", "ط", "ز", "س", "ع", "قف", "وقف", "سكته", "سكت"]);';
  const newWaqf = '  const WAQF_NEVER_WORD = new Set(["ج", "م", "ط", "ز", "س", "ع", "قف", "وقف", "سكته", "سكت", "۞", "۩", "ۖ", "ۗ", "ۘ", "ۙ", "ۚ", "ۛ", "ۜ", "صلے", "قلے"]);';
  if (c.includes(oldWaqf)) c = c.replace(oldWaqf, newWaqf);

  const oldWaqfCheck = '    if (el.dataset.wend === "1" || el.dataset.wtype === "pause" || el.dataset.wtype === "end") return true;';
  const newWaqfCheck = [
    '    if (el.dataset.wend === "1" || el.dataset.wtype === "pause" || el.dataset.wtype === "end" || el.classList.contains("is-pause-mark")) return true;',
    '    const rawTxt0 = String(el.dataset.wtext || "").trim();',
    '    if (!rawTxt0 || /^[\\u06D6-\\u06ED\\u0640\\s]+$/.test(rawTxt0)) return true;'
  ].join("\n");
  if (c.includes(oldWaqfCheck) && !c.includes('classList.contains("is-pause-mark")')) {
    c = c.replace(oldWaqfCheck, newWaqfCheck);
  }

  // 6.2 إضافة شريط مقياس الصوت الحي وزر دليل التسميع داخل الكبسولة
  if (!c.includes("vhHelpGuideBtn")) {
    c = c.replace(
      "    '    <div class=\"vh-transcript-strip\" id=\"vhTranscriptStrip\">ابدأ التلاوة بصوت واضح...</div>',",
      "    '    <div class=\"vh-transcript-strip\" id=\"vhTranscriptStrip\">ابدأ التلاوة بصوت واضح...</div>',\n" +
      "    '    <div style=\"display:flex;align-items:center;gap:6px;margin-top:4px;\"><div style=\"flex:1;height:4px;border-radius:99px;background:rgba(255,255,255,0.14);overflow:hidden;\"><div id=\"vhMicLevelFill\" style=\"width:6%;height:100%;background:linear-gradient(90deg,#10b981,#eccd82);transition:width 0.1s linear;\"></div></div><span id=\"vhMicLevelHint\" style=\"font-size:9.5px;color:rgba(247,243,232,0.72);white-space:nowrap;\">🎙️ جاهز</span></div>',"
    );

    c = c.replace(
      "    '    <button type=\"button\" class=\"vh-icon-circle\" id=\"vhHintBtn\" title=\"تلميح الكلمة الحالية\">',",
      "    '    <button type=\"button\" class=\"vh-icon-circle\" id=\"vhHelpGuideBtn\" title=\"دليل التسميع الصوتي وتفعيل المايك\" style=\"font-size:14px;font-weight:800;\">💡</button>',\n" +
      "    '    <button type=\"button\" class=\"vh-icon-circle\" id=\"vhHintBtn\" title=\"تلميح الكلمة الحالية\">',"
    );
  }

  // 6.3 استعادة تلقائية في rec.onerror حتى لا يتوقف المايك على أندرويد أبداً
  const oldOnErr = [
    '      rec.onerror = (event) => {',
    '        const err = event.error;',
    '        if (err === "not-allowed" || err === "service-not-allowed") {',
    '          vhListening = false;',
    '          vhIsSpeaking = false;',
    '          syncDockHeaderUI();',
    '          showToast("يرجى السماح بصلاحية المايكروفون لتشغيل المراجعة الصوتية.");',
    '        }',
    '      };'
  ].join("\n");

  const newOnErr = [
    '      rec.onerror = (event) => {',
    '        const err = event.error;',
    '        if (err === "not-allowed" || err === "service-not-allowed") {',
    '          vhListening = false;',
    '          vhIsSpeaking = false;',
    '          syncDockHeaderUI();',
    '          if (typeof showToast === "function") showToast("يرجى السماح بصلاحية المايكروفون (اضغط 💡 للتفعيل المباشر).");',
    '          return;',
    '        }',
    '        if (vhActive && !vhPausedForAudio && !vhTransitioningPage) {',
    '          vhListening = false;',
    '          clearTimeout(vhRestartTimer);',
    '          vhRestartTimer = setTimeout(() => {',
    '            if (vhActive && !vhPausedForAudio && !vhTransitioningPage) startSpeechEngine();',
    '          }, 280);',
    '        }',
    '      };'
  ].join("\n");

  if (c.includes(oldOnErr)) c = c.replace(oldOnErr, newOnErr);

  // 6.4 تشغيل Watchdog + مقياس الصوت + طلب صلاحية المايك عند بدء الجلسة وإيقافهم عند الإنهاء
  if (!c.includes("startVhWatchdogAndMeter")) {
    const watchdogAndHelpBlock = [
      '  let vhWatchdogTimer = null;',
      '  let vhMicStream = null;',
      '  let vhMicAudioCtx = null;',
      '  let vhMicMeterRaf = null;',
      '  let vhQuietSince = 0;',
      '',
      '  function openVhHelpGuideModal() {',
      '    let m = document.getElementById("vhHelpGuideModal");',
      '    if (!m) {',
      '      m = document.createElement("div");',
      '      m.id = "vhHelpGuideModal";',
      '      m.className = "modal-backdrop center-modal hidden";',
      '      m.innerHTML = [',
      '        \'<div class="sheet-card" style="max-width:440px;">\',',
      '        \'  <div class="sheet-head"><div class="sheet-head-title"><h3>💡 دليل التسميع الصوتي السليم</h3></div><button type="button" class="ctrl-round-btn" id="closeVhHelpBtn">✕</button></div>\',',
      '        \'  <div style="display:flex;flex-direction:column;gap:8px;font-size:12.5px;line-height:1.7;color:var(--ui-text);">\',',
      '        \'    <div style="padding:9px 11px;border-radius:12px;background:rgba(255,255,255,0.05);">1️⃣ <strong>ارفع صوتك بوضوح:</strong> اجعل شريط الصوت أسفل الكبسولة يتحرك باللون الأخضر/الذهبي وأنت تقرأ، وتجنب الضوضاء الجانبية.</div>\',',
      '        \'    <div style="padding:9px 11px;border-radius:12px;background:rgba(255,255,255,0.05);">2️⃣ <strong>ابدأ بـ 3 كلمات متتالية:</strong> اقرأ من أي آية في المصحف وسيتعرّف المحرك على مكانك ويفتح الصفحة تلقائياً.</div>\',',
      '        \'    <div style="padding:9px 11px;border-radius:12px;background:rgba(255,255,255,0.05);">3️⃣ <strong>تخطي رموز الوقف تلقائياً:</strong> علامات (صل / ج / م / ۞ / ۩) يتم تخطيها تلقائياً دون توقف، والمراقب الذكي يمنع تجمد المايك.</div>\',',
      '        \'    <div style="padding:9px 11px;border-radius:12px;background:rgba(255,255,255,0.05);">4️⃣ <strong>عند أخذ النفس:</strong> توقف بثبات ثم أكمل القراءة، أو اضغط زر المايك لإيقاف الجلسة مؤقتاً.</div>\',',
      '        \'  </div>\',',
      '        \'  <button type="button" class="primary-cta" id="vhGrantMicDirectBtn" style="margin-top:4px;">🎙️ تفعيل صلاحية المايكروفون الآن</button>\',',
      '        \'</div>\'',
      '      ].join("");',
      '      document.body.appendChild(m);',
      '      document.getElementById("closeVhHelpBtn")?.addEventListener("click", () => m.classList.add("hidden"));',
      '      m.addEventListener("click", (e) => { if (e.target === m) m.classList.add("hidden"); });',
      '      document.getElementById("vhGrantMicDirectBtn")?.addEventListener("click", async () => {',
      '        const pl = window.Capacitor?.Plugins?.TilawatAdhan;',
      '        if (pl && typeof pl.requestMicPermission === "function") {',
      '          await pl.requestMicPermission().catch(() => {});',
      '        }',
      '        try {',
      '          const s = await navigator.mediaDevices.getUserMedia({ audio: true });',
      '          s.getTracks().forEach((t) => t.stop());',
      '          if (typeof showToast === "function") showToast("🎙️ صلاحية المايكروفون مفعّلة وجاهزة ✓");',
      '          m.classList.add("hidden");',
      '          if (vhActive) startSpeechEngine();',
      '        } catch {',
      '          if (pl && typeof pl.openPermissionSettings === "function") {',
      '            pl.openPermissionSettings({ target: "microphone" }).catch(() => {});',
      '          } else if (typeof showToast === "function") {',
      '            showToast("اسمح بالمايكروفون من إعدادات التطبيق في الموبايل.");',
      '          }',
      '        }',
      '      });',
      '    }',
      '    m.classList.remove("hidden");',
      '  }',
      '',
      '  document.getElementById("vhHelpGuideBtn")?.addEventListener("click", openVhHelpGuideModal);',
      '',
      '  function startVhWatchdogAndMeter() {',
      '    stopVhWatchdogAndMeter();',
      '    vhLastActivityTs = Date.now();',
      '    vhWatchdogTimer = setInterval(() => {',
      '      if (!vhActive || vhPausedForAudio || vhTransitioningPage) return;',
      '      const idleMs = Date.now() - (vhLastActivityTs || 0);',
      '      if (!vhListening || idleMs > 14000) {',
      '        vhLastActivityTs = Date.now();',
      '        startSpeechEngine();',
      '      }',
      '    }, 4000);',
      '',
      '    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {',
      '      navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {',
      '        if (!vhActive) { stream.getTracks().forEach((t) => t.stop()); return; }',
      '        vhMicStream = stream;',
      '        const AC = window.AudioContext || window.webkitAudioContext;',
      '        if (!AC) return;',
      '        vhMicAudioCtx = new AC();',
      '        const src = vhMicAudioCtx.createMediaStreamSource(stream);',
      '        const analyser = vhMicAudioCtx.createAnalyser();',
      '        analyser.fftSize = 256;',
      '        src.connect(analyser);',
      '        const data = new Uint8Array(analyser.frequencyBinCount);',
      '        vhQuietSince = Date.now();',
      '        const tick = () => {',
      '          if (!vhActive || !vhMicAudioCtx) return;',
      '          analyser.getByteTimeDomainData(data);',
      '          let sum = 0;',
      '          for (let i = 0; i < data.length; i++) { const v = (data[i] - 128) / 128; sum += v * v; }',
      '          const rms = Math.sqrt(sum / data.length);',
      '          const pct = Math.min(100, Math.max(5, Math.round(rms * 380)));',
      '          const fill = document.getElementById("vhMicLevelFill");',
      '          const hint = document.getElementById("vhMicLevelHint");',
      '          if (fill) fill.style.width = pct + "%";',
      '          if (rms > 0.025) {',
      '            vhQuietSince = Date.now();',
      '            if (hint) { hint.textContent = "🎙️ صوت واضح"; hint.style.color = "#6ee7b7"; }',
      '          } else if (Date.now() - vhQuietSince > 5000) {',
      '            if (hint) { hint.textContent = "🔊 ارفع صوتك قليلاً"; hint.style.color = "#fcd34d"; }',
      '          }',
      '          vhMicMeterRaf = requestAnimationFrame(tick);',
      '        };',
      '        vhMicMeterRaf = requestAnimationFrame(tick);',
      '      }).catch(() => {});',
      '    }',
      '  }',
      '',
      '  function stopVhWatchdogAndMeter() {',
      '    clearInterval(vhWatchdogTimer); vhWatchdogTimer = null;',
      '    if (vhMicMeterRaf) { cancelAnimationFrame(vhMicMeterRaf); vhMicMeterRaf = null; }',
      '    if (vhMicStream) { try { vhMicStream.getTracks().forEach((t) => t.stop()); } catch {} vhMicStream = null; }',
      '    if (vhMicAudioCtx) { try { vhMicAudioCtx.close(); } catch {} vhMicAudioCtx = null; }',
      '  }'
    ].join("\n");

    c = c.replace(
      '  function startVoiceHifzSession() {',
      watchdogAndHelpBlock + '\n\n  function startVoiceHifzSession() {\n    try { window.Capacitor?.Plugins?.TilawatAdhan?.requestMicPermission?.(); } catch {}'
    );

    c = c.replace(
      '    syncDockHeaderUI();\n    startSpeechEngine();',
      '    syncDockHeaderUI();\n    startSpeechEngine();\n    startVhWatchdogAndMeter();'
    );

    c = c.replace(
      '    stopSilenceMonitor();\n    releaseVhWakeLock();',
      '    stopSilenceMonitor();\n    stopVhWatchdogAndMeter();\n    releaseVhWakeLock();'
    );
  }
  return c;
});

// ============================================================================
// 7. ربط js/core/global-audio-bridge.js في جميع صفحات التطبيق
// ============================================================================
const HTML_PAGES = [
  "index.html",
  "mushaf.html",
  "hadith.html",
  "channel.html",
  "hifz-test.html",
  "reels-pro-studio.html"
];

HTML_PAGES.forEach((hp) => {
  if (!fs.existsSync(hp)) return;
  patchFile(hp, (c) => {
    if (c.includes("global-audio-bridge.js")) return c;
    return c.replace("</body>", '  <script src="js/core/global-audio-bridge.js"></script>\n</body>');
  });
});

// ============================================================================
// 8. تحديث sw.js و ota/version.json إلى الإصدار v68
// ============================================================================
patchFile("sw.js", (c) => {
  c = c.replace(/tilawat-app-shell-v\d+/, "tilawat-app-shell-v68");
  if (!c.includes("global-audio-bridge.js")) {
    c = c.replace(
      "'./js/core/firebase.js',",
      "'./js/core/firebase.js',\n  './js/core/global-audio-bridge.js',"
    );
  }
  return c;
});

patchFile("ota/version.json", (c) => {
  const j = JSON.parse(c);
  j.version = "v68";
  j.notes = "إصلاح صوت الأذان + صلاحية المايك + الذكر الدوري التلقائي + استمرار التلاوات بالخلفية وإشعار شاشة القفل + الرجوع الذكي";
  if (Array.isArray(j.files) && !j.files.includes("js/core/global-audio-bridge.js")) {
    j.files.push("js/core/global-audio-bridge.js");
    j.files.sort();
  }
  return JSON.stringify(j, null, 2) + "\n";
});

console.log("\n🎉 اكتمل التحديث الشامل v68 بنجاح! جاهز للرفع وبناء الـ APK الجديد.");