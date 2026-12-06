const fs = require("fs");

const WF_PATH = ".github/workflows/build-offline-apk.yml";
let wf = fs.readFileSync(WF_PATH, "utf8").replace(/\r\n/g, "\n");

// 1) توحيد روابط المؤذنين الموثّقة 100% بالاسم الصحيح + إضافة الشيخ ناصر القطامي
const ADHAN_EXACT_BLOCK = String.raw`          # توحيد روابط المؤذنين 100% بالاسم الصحيح (مطابقة حرفياً لـ prayer-adhan-pro.js)
          fetch_valid_adhan www/assets/adhan/adhan_makkah.mp3 \
            "https://cdn.aladhan.com/audio/adhans/a1.mp3" \
            "https://www.islamcan.com/audio/adhan/azan1.mp3" || true

          fetch_valid_adhan www/assets/adhan/adhan_madinah.mp3 \
            "https://cdn.aladhan.com/audio/adhans/a2.mp3" \
            "https://www.islamcan.com/audio/adhan/azan2.mp3" || true

          fetch_valid_adhan www/assets/adhan/adhan_afasy.mp3 \
            "https://cdn.aladhan.com/audio/adhans/a9.mp3" \
            "https://www.islamcan.com/audio/adhan/azan19.mp3" || true

          fetch_valid_adhan www/assets/adhan/adhan_qatami.mp3 \
            "https://www.islamcan.com/audio/adhan/azan20.mp3" || true

          fetch_valid_adhan www/assets/adhan/adhan_egypt.mp3 \
            "https://cdn.aladhan.com/audio/adhans/a4.mp3" || true

          fetch_valid_adhan www/assets/adhan/adhan_aqsa.mp3 \
            "https://cdn.aladhan.com/audio/adhans/a7.mp3" || true

          fetch_valid_adhan www/assets/adhan/adhan_tilawat_calm.mp3 \
            "https://cdn.aladhan.com/audio/adhans/a3.mp3" || true

          ls -lh www/assets/adhan/`;

const aStart = wf.indexOf("          fetch_valid_adhan www/assets/adhan/adhan_makkah.mp3");
const aEnd = wf.indexOf("          ls -lh www/assets/adhan/");
if (aStart === -1 || aEnd === -1 || aEnd <= aStart) {
  throw new Error("لم يتم العثور على قسم تحميل ملفات الأذان في build-offline-apk.yml");
}
wf = wf.slice(0, aStart) + ADHAN_EXACT_BLOCK + wf.slice(aEnd + "          ls -lh www/assets/adhan/".length);

// 2) إضافة نوع MIME لملفات PDF في MainActivity.guessOtaMime لخدمة الكتب الأوفلاين
if (!wf.includes('if (n.endsWith(".pdf")) return "application/pdf";')) {
  wf = wf.replace(
    '                  if (n.endsWith(".json")) return "application/json";',
    '                  if (n.endsWith(".json")) return "application/json";\n                  if (n.endsWith(".pdf")) return "application/pdf";'
  );
}

// 3) ترقية TilawatSpeechPlugin.java (تحديد خدمة جوجل الصريحة + notifyListeners + منع خنق RMS + مايك جوجل البديل)
//    + ترقية TilawatOtaPlugin.java (إضافة downloadPdf / listLocalPdfs / deleteLocalPdf بدون CORS)
const PLUGINS_V72_BLOCK = String.raw`          # 7B) TilawatSpeechPlugin v72 (تحديد خدمة جوجل الصريحة + notifyListeners + نافذة مايك جوجل البديلة)
          cat << 'EOF' > "$JAVA_DIR/TilawatSpeechPlugin.java"
          package app.tilawat.quran;

          import android.Manifest;
          import android.app.Activity;
          import android.content.ComponentName;
          import android.content.Context;
          import android.content.Intent;
          import android.content.pm.PackageManager;
          import android.content.pm.ResolveInfo;
          import android.os.Bundle;
          import android.os.Handler;
          import android.os.Looper;
          import android.speech.RecognitionListener;
          import android.speech.RecognitionService;
          import android.speech.RecognizerIntent;
          import android.speech.SpeechRecognizer;
          import androidx.activity.result.ActivityResult;
          import androidx.core.app.ActivityCompat;
          import androidx.core.content.ContextCompat;
          import com.getcapacitor.*;
          import com.getcapacitor.annotation.ActivityCallback;
          import com.getcapacitor.annotation.CapacitorPlugin;
          import java.util.ArrayList;
          import java.util.List;

          @CapacitorPlugin(name = "TilawatSpeech")
          public class TilawatSpeechPlugin extends Plugin {
              private SpeechRecognizer recognizer;
              private boolean active = false;
              private String currentLang = "ar-SA";
              private int consecutiveErrors = 0;
              private boolean triedDefaultFallback = false;
              private long lastRmsEmitMs = 0L;
              private final Handler mainHandler = new Handler(Looper.getMainLooper());
              private final Runnable restartTask = () -> {
                  if (active) startInternal();
              };

              private void emitSpeech(String type, ArrayList<String> alts, float rms, int errCode, String msg) {
                  try {
                      JSObject obj = new JSObject();
                      obj.put("type", type);
                      if (alts != null) {
                          JSArray arr = new JSArray();
                          for (String s : alts) {
                              if (s != null && !s.trim().isEmpty()) arr.put(s.trim());
                          }
                          obj.put("alternatives", arr);
                      }
                      if ("rms".equals(type)) obj.put("rms", Math.round(rms * 10.0) / 10.0);
                      if (errCode >= 0) obj.put("code", errCode);
                      if (msg != null && !msg.isEmpty()) obj.put("message", msg);
                      notifyListeners("speech", obj);
                      if (!"rms".equals(type)) {
                          MainActivity act = MainActivity.currentInstance;
                          if (act != null) {
                              act.evalJsSafe("window.dispatchEvent(new CustomEvent('tilawat-native-speech',{detail:" + obj.toString() + "}));");
                          }
                      }
                  } catch (Exception ignored) {}
              }

              private ComponentName resolveBestRecognitionService(Context ctx) {
                  try {
                      PackageManager pm = ctx.getPackageManager();
                      List<ResolveInfo> list = pm.queryIntentServices(new Intent(RecognitionService.SERVICE_INTERFACE), 0);
                      if (list == null || list.isEmpty()) return null;
                      String[] preferred = new String[]{
                          "com.google.android.tts",
                          "com.google.android.as",
                          "com.google.android.googlequicksearchbox"
                      };
                      for (String pkg : preferred) {
                          for (ResolveInfo ri : list) {
                              if (ri.serviceInfo != null && pkg.equals(ri.serviceInfo.packageName)) {
                                  return new ComponentName(ri.serviceInfo.packageName, ri.serviceInfo.name);
                              }
                          }
                      }
                      ResolveInfo first = list.get(0);
                      if (first.serviceInfo != null) {
                          return new ComponentName(first.serviceInfo.packageName, first.serviceInfo.name);
                      }
                  } catch (Exception ignored) {}
                  return null;
              }

              @PluginMethod
              public void isAvailable(PluginCall call) {
                  Context ctx = getActivity() != null ? getActivity() : getContext();
                  JSObject r = new JSObject();
                  r.put("available", SpeechRecognizer.isRecognitionAvailable(ctx) || resolveBestRecognitionService(ctx) != null);
                  r.put("permission", ContextCompat.checkSelfPermission(ctx, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED);
                  call.resolve(r);
              }

              @PluginMethod
              public void start(PluginCall call) {
                  currentLang = call.getString("lang", "ar-SA");
                  Context ctx = getActivity() != null ? getActivity() : getContext();
                  if (ContextCompat.checkSelfPermission(ctx, Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                      if (getActivity() != null) {
                          ActivityCompat.requestPermissions(getActivity(), new String[]{Manifest.permission.RECORD_AUDIO}, 4022);
                      }
                      JSObject r = new JSObject();
                      r.put("started", false);
                      r.put("reason", "permission_required");
                      call.resolve(r);
                      return;
                  }
                  active = true;
                  consecutiveErrors = 0;
                  triedDefaultFallback = false;
                  mainHandler.removeCallbacks(restartTask);
                  mainHandler.post(this::startInternal);
                  JSObject r = new JSObject();
                  r.put("started", true);
                  call.resolve(r);
              }

              @PluginMethod
              public void startDialog(PluginCall call) {
                  String lang = call.getString("lang", "ar-SA");
                  Context ctx = getActivity() != null ? getActivity() : getContext();
                  if (ContextCompat.checkSelfPermission(ctx, Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                      if (getActivity() != null) {
                          ActivityCompat.requestPermissions(getActivity(), new String[]{Manifest.permission.RECORD_AUDIO}, 4022);
                      }
                      call.reject("permission_required");
                      return;
                  }
                  active = false;
                  mainHandler.removeCallbacks(restartTask);
                  mainHandler.post(this::destroyRecognizer);
                  try {
                      Intent it = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
                      it.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
                      it.putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang);
                      it.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, lang);
                      it.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 5);
                      it.putExtra(RecognizerIntent.EXTRA_PROMPT, "اقرأ الآيات بصوت واضح...");
                      startActivityForResult(call, it, "onSpeechDialogResult");
                  } catch (Exception e) {
                      call.reject("dialog_unavailable: " + e.getMessage());
                  }
              }

              @ActivityCallback
              private void onSpeechDialogResult(PluginCall call, ActivityResult result) {
                  if (call == null) return;
                  JSObject r = new JSObject();
                  JSArray arr = new JSArray();
                  if (result != null && result.getResultCode() == Activity.RESULT_OK && result.getData() != null) {
                      ArrayList<String> matches = result.getData().getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
                      if (matches != null) {
                          for (String s : matches) if (s != null && !s.trim().isEmpty()) arr.put(s.trim());
                          if (!matches.isEmpty()) emitSpeech("final", matches, 0f, -1, "");
                      }
                  }
                  r.put("alternatives", arr);
                  call.resolve(r);
              }

              @PluginMethod
              public void stop(PluginCall call) {
                  active = false;
                  consecutiveErrors = 0;
                  mainHandler.removeCallbacks(restartTask);
                  mainHandler.post(this::destroyRecognizer);
                  call.resolve();
              }

              private void destroyRecognizer() {
                  if (recognizer != null) {
                      try { recognizer.cancel(); } catch (Exception ignored) {}
                      try { recognizer.destroy(); } catch (Exception ignored) {}
                      recognizer = null;
                  }
              }

              private void scheduleRestart(long delayMs) {
                  if (!active) return;
                  mainHandler.removeCallbacks(restartTask);
                  mainHandler.postDelayed(restartTask, delayMs);
              }

              private String mapErrorArabic(int code) {
                  switch (code) {
                      case SpeechRecognizer.ERROR_NETWORK:
                      case SpeechRecognizer.ERROR_NETWORK_TIMEOUT:
                          return "تأكد من الاتصال بالإنترنت للتعرف الصوتي";
                      case SpeechRecognizer.ERROR_AUDIO:
                          return "مشكلة في التقاط الصوت من المايك";
                      case SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS:
                          return "صلاحية المايكروفون غير مفعّلة";
                      case SpeechRecognizer.ERROR_RECOGNIZER_BUSY:
                          return "المايك مشغول — جاري إعادة المحاولة...";
                      case SpeechRecognizer.ERROR_SERVER:
                          return "خدمة التعرّف الصوتي غير متاحة حالياً";
                      default:
                          return "تعذر ربط المايك الخلفي — جرّب زر «🎙️ مايك جوجل»";
                  }
              }

              private void startInternal() {
                  if (!active) return;
                  destroyRecognizer();
                  try {
                      Context ctx = getActivity() != null ? getActivity() : getContext();
                      ComponentName comp = !triedDefaultFallback ? resolveBestRecognitionService(ctx) : null;
                      if (comp != null) {
                          recognizer = SpeechRecognizer.createSpeechRecognizer(ctx, comp);
                      } else {
                          recognizer = SpeechRecognizer.createSpeechRecognizer(ctx);
                      }
                      recognizer.setRecognitionListener(new RecognitionListener() {
                          @Override public void onReadyForSpeech(Bundle params) {
                              consecutiveErrors = 0;
                              emitSpeech("start", null, 0f, -1, "");
                          }
                          @Override public void onBeginningOfSpeech() {
                              emitSpeech("speech_start", null, 0f, -1, "");
                          }
                          @Override public void onRmsChanged(float rmsdB) {
                              long now = System.currentTimeMillis();
                              if (now - lastRmsEmitMs >= 180L) {
                                  lastRmsEmitMs = now;
                                  emitSpeech("rms", null, rmsdB, -1, "");
                              }
                          }
                          @Override public void onBufferReceived(byte[] buffer) {}
                          @Override public void onEndOfSpeech() {
                              emitSpeech("speech_end", null, 0f, -1, "");
                          }
                          @Override public void onError(int error) {
                              if (!active) return;
                              if (error == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS) {
                                  active = false;
                                  emitSpeech("error", null, 0f, error, mapErrorArabic(error));
                                  return;
                              }
                              if (error == SpeechRecognizer.ERROR_NO_MATCH || error == SpeechRecognizer.ERROR_SPEECH_TIMEOUT) {
                                  scheduleRestart(260);
                                  return;
                              }
                              consecutiveErrors++;
                              if (!triedDefaultFallback && (error == SpeechRecognizer.ERROR_CLIENT || error == SpeechRecognizer.ERROR_SERVER)) {
                                  triedDefaultFallback = true;
                                  scheduleRestart(350);
                                  return;
                              }
                              if (consecutiveErrors >= 4) {
                                  active = false;
                                  emitSpeech("error", null, 0f, error, mapErrorArabic(error));
                                  return;
                              }
                              long delay = (error == SpeechRecognizer.ERROR_RECOGNIZER_BUSY) ? 1000L : (500L * consecutiveErrors);
                              scheduleRestart(delay);
                          }
                          @Override public void onResults(Bundle results) {
                              consecutiveErrors = 0;
                              ArrayList<String> matches = results != null ? results.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION) : null;
                              if (matches != null && !matches.isEmpty()) emitSpeech("final", matches, 0f, -1, "");
                              if (active) scheduleRestart(180);
                          }
                          @Override public void onPartialResults(Bundle partialResults) {
                              ArrayList<String> matches = partialResults != null ? partialResults.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION) : null;
                              if (matches != null && !matches.isEmpty()) emitSpeech("partial", matches, 0f, -1, "");
                          }
                          @Override public void onEvent(int eventType, Bundle params) {}
                      });

                      Intent it = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
                      it.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
                      it.putExtra(RecognizerIntent.EXTRA_LANGUAGE, currentLang);
                      it.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, currentLang);
                      it.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
                      it.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 5);
                      it.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, 6000);
                      it.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS, 4500);
                      recognizer.startListening(it);
                  } catch (Exception e) {
                      consecutiveErrors++;
                      if (consecutiveErrors < 3) {
                          triedDefaultFallback = true;
                          scheduleRestart(700);
                      } else {
                          active = false;
                          emitSpeech("error", null, 0f, 99, "تعذر تشغيل المايك الخلفي — جرّب زر «🎙️ مايك جوجل»");
                      }
                  }
              }

              @Override
              protected void handleOnDestroy() {
                  active = false;
                  mainHandler.removeCallbacks(restartTask);
                  mainHandler.post(this::destroyRecognizer);
                  super.handleOnDestroy();
              }
          }
          EOF

          # 7C) TilawatOtaPlugin v72 (تحديثات OTA الحية + تحميل وحفظ كتب PDF أوفلاين بدون CORS)
          cat << 'EOF' > "$JAVA_DIR/TilawatOtaPlugin.java"
          package app.tilawat.quran;

          import android.content.Context;
          import android.content.SharedPreferences;
          import android.webkit.WebView;
          import com.getcapacitor.*;
          import com.getcapacitor.annotation.CapacitorPlugin;
          import java.io.File;
          import java.io.FileOutputStream;
          import java.io.InputStream;
          import java.net.HttpURLConnection;
          import java.net.URL;
          import java.nio.charset.StandardCharsets;

          @CapacitorPlugin(name = "TilawatOta")
          public class TilawatOtaPlugin extends Plugin {
              public static final String OTA_PREFS = "TilawatOtaPrefs";
              public static final String OTA_DIR_NAME = "tilawat_ota_live";
              public static final String PDF_DIR_NAME = "tilawat_pdfs";

              public static File getOtaFileIfExists(Context ctx, String rawPath) {
                  if (ctx == null || rawPath == null) return null;
                  String clean = rawPath.replaceFirst("^/+", "");
                  if (clean.isEmpty()) clean = "index.html";
                  if (clean.contains("..")) return null;
                  if (clean.startsWith("__local_pdf__/")) {
                      String safeName = clean.substring("__local_pdf__/".length()).replaceAll("[^a-zA-Z0-9._-]", "");
                      if (safeName.isEmpty()) return null;
                      File pf = new File(new File(ctx.getFilesDir(), PDF_DIR_NAME), safeName);
                      return (pf.exists() && pf.isFile() && pf.length() > 100) ? pf : null;
                  }
                  if (clean.startsWith("offline-bundle/")) return null;
                  File f = new File(new File(ctx.getFilesDir(), OTA_DIR_NAME), clean);
                  return (f.exists() && f.isFile() && f.length() > 0) ? f : null;
              }

              @PluginMethod
              public void getVersion(PluginCall call) {
                  SharedPreferences sp = getContext().getSharedPreferences(OTA_PREFS, Context.MODE_PRIVATE);
                  JSObject r = new JSObject();
                  r.put("version", sp.getString("version", ""));
                  call.resolve(r);
              }

              @PluginMethod
              public void saveFile(PluginCall call) {
                  String relPath = call.getString("path", "");
                  String content = call.getString("content", null);
                  if (relPath == null || content == null) { call.reject("Missing path or content"); return; }
                  String clean = relPath.replaceFirst("^\\.?/+", "");
                  if (clean.isEmpty() || clean.contains("..") || clean.startsWith("offline-bundle/")) {
                      call.reject("Invalid path");
                      return;
                  }
                  try {
                      File baseDir = new File(getContext().getFilesDir(), OTA_DIR_NAME);
                      File target = new File(baseDir, clean);
                      File parent = target.getParentFile();
                      if (parent != null && !parent.exists()) parent.mkdirs();
                      FileOutputStream fos = new FileOutputStream(target, false);
                      fos.write(content.getBytes(StandardCharsets.UTF_8));
                      fos.flush();
                      fos.close();
                      JSObject r = new JSObject();
                      r.put("saved", true);
                      r.put("bytes", target.length());
                      call.resolve(r);
                  } catch (Exception e) {
                      call.reject("Save failed: " + e.getMessage());
                  }
              }

              @PluginMethod
              public void setVersion(PluginCall call) {
                  String ver = call.getString("version", "");
                  getContext().getSharedPreferences(OTA_PREFS, Context.MODE_PRIVATE).edit().putString("version", ver).apply();
                  JSObject r = new JSObject();
                  r.put("version", ver);
                  call.resolve(r);
              }

              @PluginMethod
              public void downloadPdf(PluginCall call) {
                  final String bookId = call.getString("bookId", "").replaceAll("[^a-zA-Z0-9_-]", "");
                  final String urlStr = call.getString("url", "");
                  if (bookId.isEmpty() || urlStr == null || urlStr.isEmpty()) {
                      call.reject("Missing bookId or url");
                      return;
                  }
                  new Thread(() -> {
                      HttpURLConnection conn = null;
                      try {
                          String currentUrl = urlStr;
                          int redirects = 0;
                          while (redirects < 6) {
                              conn = (HttpURLConnection) new URL(currentUrl).openConnection();
                              conn.setInstanceFollowRedirects(true);
                              conn.setConnectTimeout(20000);
                              conn.setReadTimeout(60000);
                              conn.setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android 14)");
                              int code = conn.getResponseCode();
                              if (code >= 300 && code < 400) {
                                  String loc = conn.getHeaderField("Location");
                                  conn.disconnect();
                                  if (loc == null || loc.isEmpty()) throw new Exception("Empty redirect");
                                  currentUrl = new URL(new URL(currentUrl), loc).toString();
                                  redirects++;
                                  continue;
                              }
                              if (code < 200 || code >= 300) throw new Exception("HTTP " + code);
                              break;
                          }
                          File dir = new File(getContext().getFilesDir(), PDF_DIR_NAME);
                          if (!dir.exists()) dir.mkdirs();
                          File outFile = new File(dir, bookId + ".pdf");
                          InputStream in = conn.getInputStream();
                          FileOutputStream out = new FileOutputStream(outFile, false);
                          byte[] buf = new byte[16384];
                          int n;
                          long total = 0;
                          while ((n = in.read(buf)) != -1) {
                              out.write(buf, 0, n);
                              total += n;
                          }
                          out.flush();
                          out.close();
                          in.close();
                          if (total < 1000) {
                              outFile.delete();
                              throw new Exception("الملف المحمّل غير صالح");
                          }
                          JSObject r = new JSObject();
                          r.put("saved", true);
                          r.put("bytes", total);
                          r.put("localUrl", "https://localhost/__local_pdf__/" + bookId + ".pdf");
                          call.resolve(r);
                      } catch (Exception e) {
                          call.reject("Download failed: " + e.getMessage());
                      } finally {
                          if (conn != null) conn.disconnect();
                      }
                  }).start();
              }

              @PluginMethod
              public void listLocalPdfs(PluginCall call) {
                  JSArray ids = new JSArray();
                  File dir = new File(getContext().getFilesDir(), PDF_DIR_NAME);
                  if (dir.exists() && dir.isDirectory()) {
                      File[] files = dir.listFiles();
                      if (files != null) {
                          for (File f : files) {
                              if (f.isFile() && f.getName().endsWith(".pdf") && f.length() > 1000) {
                                  ids.put(f.getName().replace(".pdf", ""));
                              }
                          }
                      }
                  }
                  JSObject r = new JSObject();
                  r.put("ids", ids);
                  call.resolve(r);
              }

              @PluginMethod
              public void deleteLocalPdf(PluginCall call) {
                  String bookId = call.getString("bookId", "").replaceAll("[^a-zA-Z0-9_-]", "");
                  File f = new File(new File(getContext().getFilesDir(), PDF_DIR_NAME), bookId + ".pdf");
                  if (f.exists()) f.delete();
                  call.resolve();
              }

              @PluginMethod
              public void reloadApp(PluginCall call) {
                  MainActivity act = MainActivity.currentInstance;
                  if (act != null) {
                      act.runOnUiThread(() -> {
                          try {
                              WebView wv = act.getBridge() != null ? act.getBridge().getWebView() : null;
                              if (wv != null) {
                                  wv.clearCache(true);
                                  wv.reload();
                              }
                          } catch (Exception ignored) {}
                      });
                  }
                  call.resolve();
              }
          }
          EOF

`;

const pStart = wf.indexOf("          # 7B) TilawatSpeechPlugin");
const pEnd = wf.indexOf("          # 8) حقن جميع الصلاحيات والخدمات داخل AndroidManifest.xml");
if (pStart === -1 || pEnd === -1 || pEnd <= pStart) {
  throw new Error("لم يتم العثور على TilawatSpeechPlugin / TilawatOtaPlugin في build-offline-apk.yml");
}
wf = wf.slice(0, pStart) + PLUGINS_V72_BLOCK + wf.slice(pEnd);

fs.writeFileSync(WF_PATH, wf, "utf8");
console.log("✅ تم تنفيذ الجزء 1/2 (v72): تحديث TilawatSpeechPlugin + تحميل PDF الأوفلاين + توحيد المؤذنين في build-offline-apk.yml!");