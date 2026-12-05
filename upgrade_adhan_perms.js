const fs = require("fs");

function patchFile(filePath, mutator) {
  let content = fs.readFileSync(filePath, "utf8");
  const updated = mutator(content);
  fs.writeFileSync(filePath, updated, "utf8");
  console.log("✅ تم تحديث:", filePath);
}

// ============================================================================
// 1. إضافة قسم وأزرار الصلاحيات الذكية داخل مودال الإعدادات في js/core/prayer-adhan-pro.js
// ============================================================================
patchFile("js/core/prayer-adhan-pro.js", (code) => {
  if (code.includes("tpAndroidPermsBox")) {
    console.log("ℹ️ قسم صلاحيات الشاشة الكاملة مضاف مسبقاً في prayer-adhan-pro.js");
    return code;
  }

  const permsBoxHtml = `          <div id="tpAndroidPermsBox" style="display:flex; flex-direction:column; gap:8px; padding:12px; border-radius:14px; background:linear-gradient(145deg, rgba(224,190,116,0.11), rgba(6,22,17,0.85)); border:1px solid rgba(224,190,116,0.38);">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
              <strong style="font-size:12.5px; color:#f4d88c; display:inline-flex; align-items:center; gap:6px;">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>
                <span>صلاحيات ظهور الأذان فوق شاشة القفل</span>
              </strong>
              <span id="tpPermsSummaryBadge" style="font-size:10.5px; padding:3px 9px; border-radius:999px; background:rgba(255,255,255,0.08); color:#e7c980; font-weight:800;">جاري الفحص...</span>
            </div>
            <div style="font-size:11px; color:rgba(247,243,232,0.75); line-height:1.55;">
              لضمان فتح شاشة الأذان السينمائية تلقائياً فوق القفل ودقة التوقيت في أندرويد، تأكد من تفعيل الصلاحيات التالية بضغطة واحدة:
            </div>
            <div style="display:flex; flex-direction:column; gap:6px;">
              <button type="button" class="tp-mini-btn" data-open-perm="fullscreen" style="display:flex; align-items:center; justify-content:space-between; width:100%; padding:9px 11px; border-radius:11px; text-align:right;">
                <span style="display:inline-flex; align-items:center; gap:7px; font-weight:700;">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M9 3v18M3 9h18"/></svg>
                  <span>الشاشة الكاملة فوق القفل</span>
                </span>
                <span id="tpPermStatusFullscreen" style="font-size:11px; font-weight:800; color:#f4d88c;">فتح الإعداد ↗</span>
              </button>
              <button type="button" class="tp-mini-btn" data-open-perm="exact_alarm" style="display:flex; align-items:center; justify-content:space-between; width:100%; padding:9px 11px; border-radius:11px; text-align:right;">
                <span style="display:inline-flex; align-items:center; gap:7px; font-weight:700;">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.5"/><path d="M5 3 2 6M22 6l-3-3"/></svg>
                  <span>المنبهات والتذكيرات الدقيقة</span>
                </span>
                <span id="tpPermStatusExact" style="font-size:11px; font-weight:800; color:#f4d88c;">فتح الإعداد ↗</span>
              </button>
              <button type="button" class="tp-mini-btn" data-open-perm="battery" style="display:flex; align-items:center; justify-content:space-between; width:100%; padding:9px 11px; border-radius:11px; text-align:right;">
                <span style="display:inline-flex; align-items:center; gap:7px; font-weight:700;">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="18" height="10" rx="2"/><line x1="22" y1="11" x2="22" y2="13"/><path d="m11 10-2 2h4l-2 2"/></svg>
                  <span>استثناء تحسين البطارية بالخلفية</span>
                </span>
                <span id="tpPermStatusBattery" style="font-size:11px; font-weight:800; color:#f4d88c;">فتح الإعداد ↗</span>
              </button>
            </div>
          </div>

          <button type="button" class="tp-action-chip gold" id="tpSaveScheduleBtn"`;

  const saveBtnAnchor = '          <button type="button" class="tp-action-chip gold" id="tpSaveScheduleBtn"';
  if (!code.includes(saveBtnAnchor)) throw new Error("لم يتم العثور على زر tpSaveScheduleBtn في prayer-adhan-pro.js");
  code = code.replace(saveBtnAnchor, permsBoxHtml);

  const bindPermsListeners = `      modal.querySelectorAll("[data-open-perm]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const target = btn.dataset.openPerm;
          const plugin = getNativePlugin();
          if (plugin && typeof plugin.openPermissionSettings === "function") {
            try {
              await plugin.openPermissionSettings({ target });
              setTimeout(refreshNativePermsStatusUI, 1200);
            } catch {
              toast("افتح إعدادات التطبيق في الموبايل لتفعيل هذه الصلاحية.");
            }
          } else {
            toast("هذه الصلاحية خاصة بتطبيق أندرويد (APK) وتُفعّل منه تلقائياً.");
          }
        });
      });

      document.getElementById("tpSaveScheduleBtn")?.addEventListener("click", async () => {`;

  const saveListenerAnchor = '      document.getElementById("tpSaveScheduleBtn")?.addEventListener("click", async () => {';
  if (!code.includes(saveListenerAnchor)) throw new Error("لم يتم العثور على مستمع tpSaveScheduleBtn في prayer-adhan-pro.js");
  code = code.replace(saveListenerAnchor, bindPermsListeners);

  const permsHelperFn = `  async function refreshNativePermsStatusUI() {
    const sumEl = document.getElementById("tpPermsSummaryBadge");
    const fsEl = document.getElementById("tpPermStatusFullscreen");
    const exEl = document.getElementById("tpPermStatusExact");
    const btEl = document.getElementById("tpPermStatusBattery");
    if (!sumEl) return;

    const plugin = getNativePlugin();
    if (!plugin || typeof plugin.getPermissionsStatus !== "function") {
      sumEl.textContent = "متاحة في نسخة APK";
      sumEl.style.color = "#a7c0b5";
      return;
    }

    try {
      const st = await plugin.getPermissionsStatus();
      const setTag = (el, ok) => {
        if (!el) return;
        el.textContent = ok ? "مفعّلة ✓" : "تفعيل الآن ↗";
        el.style.color = ok ? "#6ee7b7" : "#fbbf24";
      };
      setTag(fsEl, Boolean(st.fullScreenIntent));
      setTag(exEl, Boolean(st.exactAlarm));
      setTag(btEl, Boolean(st.batteryUnrestricted));

      const allOk = st.fullScreenIntent && st.exactAlarm && st.batteryUnrestricted;
      sumEl.textContent = allOk ? "كل الصلاحيات جاهزة ✓" : "تحتاج تفعيل";
      sumEl.style.background = allOk ? "rgba(16,185,129,0.22)" : "rgba(245,158,11,0.22)";
      sumEl.style.color = allOk ? "#6ee7b7" : "#fcd34d";
    } catch {
      sumEl.textContent = "اضغط للتحقق";
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && !document.getElementById("tpSettingsModal")?.classList.contains("hidden")) {
      refreshNativePermsStatusUI();
    }
  });

  function syncModalState() {`;

  const syncAnchor = "  function syncModalState() {";
  if (!code.includes(syncAnchor)) throw new Error("لم يتم العثور على syncModalState في prayer-adhan-pro.js");
  code = code.replace(syncAnchor, permsHelperFn);

  const syncListAnchor = '    const list = document.getElementById("tpMuezzinsList");';
  if (!code.includes(syncListAnchor)) throw new Error("لم يتم العثور على tpMuezzinsList في syncModalState");
  code = code.replace(syncListAnchor, '    refreshNativePermsStatusUI();\n    const list = document.getElementById("tpMuezzinsList");');

  return code;
});

// ============================================================================
// 2. ترقية TilawatAdhanPlugin.java والصلاحيات داخل .github/workflows/build-offline-apk.yml
// ============================================================================
patchFile(".github/workflows/build-offline-apk.yml", (yml) => {
  const sIdx = yml.indexOf("          # 2) TilawatAdhanPlugin");
  const eIdx = yml.indexOf("          # 3) AdhanAlarmReceiver");
  if (sIdx === -1 || eIdx === -1) throw new Error("لم يتم العثور على بلوك TilawatAdhanPlugin في build-offline-apk.yml");

  const upgradedPlugin = `          # 2) TilawatAdhanPlugin (جدولة الأذان + فتح صفحات الصلاحيات مباشرة + حالة الأذان النشط)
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
              public void getPermissionsStatus(PluginCall call) {
                  Context ctx = getContext();
                  String pkg = ctx.getPackageName();
                  boolean notifOk = Build.VERSION.SDK_INT < 33 || ContextCompat.checkSelfPermission(ctx, Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED;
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
                  r.put("fullScreenIntent", fullScreenOk);
                  r.put("exactAlarm", exactOk);
                  r.put("batteryUnrestricted", batteryOk);
                  r.put("sdkInt", Build.VERSION.SDK_INT);
                  call.resolve(r);
              }

              @PluginMethod
              public void openPermissionSettings(PluginCall call) {
                  String target = call.getString("target", "fullscreen");
                  Context ctx = getContext();
                  String pkg = ctx.getPackageName();
                  Uri pkgUri = Uri.parse("package:" + pkg);
                  Intent intent = null;

                  if ("fullscreen".equals(target)) {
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
                      if (intent == null) {
                          intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, pkgUri);
                      }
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
                  if (!p.isEmpty() && getActivity() != null) ActivityCompat.requestPermissions(getActivity(), p.toArray(new String[0]), 4021);
                  JSObject r = new JSObject(); r.put("requested", true); call.resolve(r);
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
                          PendingIntent pi = PendingIntent.getBroadcast(ctx, id, new Intent(ctx, AdhanAlarmReceiver.class), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
                          am.cancel(pi);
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

`;

  let nextYml = yml.slice(0, sIdx) + upgradedPlugin + yml.slice(eIdx);

  if (!nextYml.includes("REQUEST_IGNORE_BATTERY_OPTIMIZATIONS")) {
    nextYml = nextYml.replace(
      '<uses-permission android:name="android.permission.USE_FULL_SCREEN_INTENT" />',
      '<uses-permission android:name="android.permission.USE_FULL_SCREEN_INTENT" />\n              <uses-permission android:name="android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS" />'
    );
  }
  return nextYml;
});

// ============================================================================
// 3. رفع إصدار الكاش إلى v46
// ============================================================================
patchFile("sw.js", (code) => code.replace(/tilawat-app-shell-v\d+/, "tilawat-app-shell-v46"));
patchFile("ota/version.json", (code) => {
  const vj = JSON.parse(code);
  vj.version = "v46";
  vj.notes = "إضافة لوحة تفعيل صلاحيات الشاشة الكاملة والمنبهات والبطارية بضغطة واحدة داخل إعدادات الأذان";
  return JSON.stringify(vj, null, 2) + "\n";
});

console.log("🎉 تمت إضافة أزرار صلاحيات الأذان فوق شاشة القفل (v46) بنجاح!");