const fs = require("fs");

const WF_PATH = ".github/workflows/build-offline-apk.yml";
let wf = fs.readFileSync(WF_PATH, "utf8");

// 1) إضافة Imports و تسجيل الإضافتين الجديدتين (TilawatSpeech + TilawatOta) واعتراض OTA في MainActivity.java
if (!wf.includes("TilawatOtaPlugin.class")) {
  wf = wf.replace(
    "          import android.webkit.PermissionRequest;\n          import android.webkit.WebView;",
    [
      "          import android.net.Uri;",
      "          import android.webkit.PermissionRequest;",
      "          import android.webkit.WebResourceRequest;",
      "          import android.webkit.WebResourceResponse;",
      "          import android.webkit.WebView;",
      "          import com.getcapacitor.BridgeWebViewClient;",
      "          import java.io.File;",
      "          import java.io.FileInputStream;",
      "          import java.util.HashMap;",
      "          import java.util.Map;"
    ].join("\n")
  );

  wf = wf.replace(
    "                  registerPlugin(TilawatMediaPlugin.class);",
    [
      "                  registerPlugin(TilawatMediaPlugin.class);",
      "                  registerPlugin(TilawatSpeechPlugin.class);",
      "                  registerPlugin(TilawatOtaPlugin.class);"
    ].join("\n")
  );

  wf = wf.replace(
    "                  setupMicEnabledWebChromeClient();",
    "                  setupMicEnabledWebChromeClient();\n                  setupOtaWebViewClient();"
  );

  const otaClientMethod = String.raw`
              private void setupOtaWebViewClient() {
                  try {
                      if (getBridge() == null || getBridge().getWebView() == null) return;
                      getBridge().getWebView().setWebViewClient(new BridgeWebViewClient(getBridge()) {
                          @Override
                          public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                              try {
                                  Uri u = request != null ? request.getUrl() : null;
                                  if (u != null && "GET".equalsIgnoreCase(request.getMethod())) {
                                      String host = u.getHost();
                                      if ("localhost".equals(host) || "127.0.0.1".equals(host)) {
                                          File otaFile = TilawatOtaPlugin.getOtaFileIfExists(MainActivity.this, u.getPath());
                                          if (otaFile != null) {
                                              Map<String, String> headers = new HashMap<>();
                                              headers.put("Cache-Control", "no-store");
                                              headers.put("Access-Control-Allow-Origin", "*");
                                              return new WebResourceResponse(guessOtaMime(otaFile.getName()), "UTF-8", 200, "OK", headers, new FileInputStream(otaFile));
                                          }
                                      }
                                  }
                              } catch (Exception ignored) {}
                              return super.shouldInterceptRequest(view, request);
                          }
                      });
                  } catch (Exception ignored) {}
              }

              private String guessOtaMime(String name) {
                  String n = name != null ? name.toLowerCase() : "";
                  if (n.endsWith(".html") || n.endsWith(".htm")) return "text/html";
                  if (n.endsWith(".js") || n.endsWith(".mjs")) return "application/javascript";
                  if (n.endsWith(".css")) return "text/css";
                  if (n.endsWith(".json")) return "application/json";
                  if (n.endsWith(".svg")) return "image/svg+xml";
                  if (n.endsWith(".png")) return "image/png";
                  if (n.endsWith(".jpg") || n.endsWith(".jpeg")) return "image/jpeg";
                  return "text/plain";
              }
`;

  wf = wf.replace(
    "              private void setupMicEnabledWebChromeClient() {",
    otaClientMethod + "\n              private void setupMicEnabledWebChromeClient() {"
  );
}

// 2) إضافة ملفي TilawatSpeechPlugin.java و TilawatOtaPlugin.java قبل خطوة تعديل AndroidManifest.xml
if (!wf.includes('"$JAVA_DIR/TilawatSpeechPlugin.java"')) {
  const newPluginsBlock = String.raw`          # 7B) TilawatSpeechPlugin (محرك التعرّف الصوتي الأصلي لأندرويد — يحل رعشة WebView نهائياً)
          cat << 'EOF' > "$JAVA_DIR/TilawatSpeechPlugin.java"
          package app.tilawat.quran;

          import android.Manifest;
          import android.content.Intent;
          import android.content.pm.PackageManager;
          import android.os.Bundle;
          import android.os.Handler;
          import android.os.Looper;
          import android.speech.RecognitionListener;
          import android.speech.RecognizerIntent;
          import android.speech.SpeechRecognizer;
          import androidx.core.app.ActivityCompat;
          import androidx.core.content.ContextCompat;
          import com.getcapacitor.*;
          import com.getcapacitor.annotation.CapacitorPlugin;
          import org.json.JSONArray;
          import org.json.JSONObject;
          import java.util.ArrayList;

          @CapacitorPlugin(name = "TilawatSpeech")
          public class TilawatSpeechPlugin extends Plugin {
              private SpeechRecognizer recognizer;
              private boolean active = false;
              private String currentLang = "ar-SA";
              private int consecutiveErrors = 0;
              private final Handler mainHandler = new Handler(Looper.getMainLooper());
              private final Runnable restartTask = () -> {
                  if (active) startInternal();
              };

              private void emitToWeb(String type, ArrayList<String> alts, float rms, int errCode) {
                  MainActivity act = MainActivity.currentInstance;
                  if (act == null) return;
                  try {
                      JSONObject obj = new JSONObject();
                      obj.put("type", type);
                      if (alts != null) {
                          JSONArray arr = new JSONArray();
                          for (String s : alts) if (s != null && !s.trim().isEmpty()) arr.put(s.trim());
                          obj.put("alternatives", arr);
                      }
                      if ("rms".equals(type)) obj.put("rms", rms);
                      if (errCode >= 0) obj.put("code", errCode);
                      act.evalJsSafe("window.dispatchEvent(new CustomEvent('tilawat-native-speech',{detail:" + obj.toString() + "}));");
                  } catch (Exception ignored) {}
              }

              @PluginMethod
              public void isAvailable(PluginCall call) {
                  JSObject r = new JSObject();
                  r.put("available", SpeechRecognizer.isRecognitionAvailable(getContext()));
                  r.put("permission", ContextCompat.checkSelfPermission(getContext(), Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED);
                  call.resolve(r);
              }

              @PluginMethod
              public void start(PluginCall call) {
                  currentLang = call.getString("lang", "ar-SA");
                  if (ContextCompat.checkSelfPermission(getContext(), Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                      if (getActivity() != null) {
                          ActivityCompat.requestPermissions(getActivity(), new String[]{Manifest.permission.RECORD_AUDIO}, 4022);
                      }
                      JSObject r = new JSObject();
                      r.put("started", false);
                      r.put("reason", "permission_required");
                      call.resolve(r);
                      return;
                  }
                  if (!SpeechRecognizer.isRecognitionAvailable(getContext())) {
                      JSObject r = new JSObject();
                      r.put("started", false);
                      r.put("reason", "unavailable");
                      call.resolve(r);
                      return;
                  }
                  active = true;
                  consecutiveErrors = 0;
                  mainHandler.removeCallbacks(restartTask);
                  mainHandler.post(this::startInternal);
                  JSObject r = new JSObject();
                  r.put("started", true);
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

              private void startInternal() {
                  if (!active) return;
                  destroyRecognizer();
                  try {
                      recognizer = SpeechRecognizer.createSpeechRecognizer(getContext());
                      recognizer.setRecognitionListener(new RecognitionListener() {
                          @Override public void onReadyForSpeech(Bundle params) {
                              consecutiveErrors = 0;
                              emitToWeb("start", null, 0f, -1);
                          }
                          @Override public void onBeginningOfSpeech() {
                              emitToWeb("speech_start", null, 0f, -1);
                          }
                          @Override public void onRmsChanged(float rmsdB) {
                              emitToWeb("rms", null, rmsdB, -1);
                          }
                          @Override public void onBufferReceived(byte[] buffer) {}
                          @Override public void onEndOfSpeech() {
                              emitToWeb("speech_end", null, 0f, -1);
                          }
                          @Override public void onError(int error) {
                              if (!active) return;
                              if (error == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS) {
                                  active = false;
                                  emitToWeb("error", null, 0f, error);
                                  return;
                              }
                              if (error == SpeechRecognizer.ERROR_NO_MATCH || error == SpeechRecognizer.ERROR_SPEECH_TIMEOUT) {
                                  scheduleRestart(240);
                                  return;
                              }
                              consecutiveErrors++;
                              if (consecutiveErrors >= 5) {
                                  active = false;
                                  emitToWeb("error", null, 0f, error);
                                  return;
                              }
                              long delay = (error == SpeechRecognizer.ERROR_RECOGNIZER_BUSY) ? 1000L : (450L * consecutiveErrors);
                              scheduleRestart(delay);
                          }
                          @Override public void onResults(Bundle results) {
                              consecutiveErrors = 0;
                              ArrayList<String> matches = results != null ? results.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION) : null;
                              if (matches != null && !matches.isEmpty()) emitToWeb("final", matches, 0f, -1);
                              if (active) scheduleRestart(160);
                          }
                          @Override public void onPartialResults(Bundle partialResults) {
                              ArrayList<String> matches = partialResults != null ? partialResults.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION) : null;
                              if (matches != null && !matches.isEmpty()) emitToWeb("partial", matches, 0f, -1);
                          }
                          @Override public void onEvent(int eventType, Bundle params) {}
                      });

                      Intent it = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
                      it.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
                      it.putExtra(RecognizerIntent.EXTRA_LANGUAGE, currentLang);
                      it.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, currentLang);
                      it.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
                      it.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 5);
                      it.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, 6000L);
                      it.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS, 4500L);
                      it.putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, getContext().getPackageName());
                      recognizer.startListening(it);
                  } catch (Exception e) {
                      consecutiveErrors++;
                      if (consecutiveErrors < 4) scheduleRestart(700);
                      else { active = false; emitToWeb("error", null, 0f, 99); }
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

          # 7C) TilawatOtaPlugin (تطبيق وتخزين التحديثات الحية OTA فعلياً داخل ذاكرة الـ APK)
          cat << 'EOF' > "$JAVA_DIR/TilawatOtaPlugin.java"
          package app.tilawat.quran;

          import android.content.Context;
          import android.content.SharedPreferences;
          import android.webkit.WebView;
          import com.getcapacitor.*;
          import com.getcapacitor.annotation.CapacitorPlugin;
          import java.io.File;
          import java.io.FileOutputStream;
          import java.nio.charset.StandardCharsets;

          @CapacitorPlugin(name = "TilawatOta")
          public class TilawatOtaPlugin extends Plugin {
              public static final String OTA_PREFS = "TilawatOtaPrefs";
              public static final String OTA_DIR_NAME = "tilawat_ota_live";

              public static File getOtaFileIfExists(Context ctx, String rawPath) {
                  if (ctx == null || rawPath == null) return null;
                  String clean = rawPath.replaceFirst("^/+", "");
                  if (clean.isEmpty()) clean = "index.html";
                  if (clean.contains("..") || clean.startsWith("offline-bundle/")) return null;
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
  const manifestAnchor = "          # 8) حقن جميع الصلاحيات والخدمات داخل AndroidManifest.xml";
  if (!wf.includes(manifestAnchor)) throw new Error("لم يتم العثور على قسم AndroidManifest في build-offline-apk.yml");
  wf = wf.replace(manifestAnchor, newPluginsBlock + manifestAnchor);
}

// 3) إضافة <queries> لخدمة التعرّف الصوتي لأندرويد 11+ داخل AndroidManifest.xml
if (!wf.includes("android.speech.RecognitionService")) {
  wf = wf.replace(
    '              "<uses-permission android:name=\\"android.permission.ACCESS_COARSE_LOCATION\\" />"',
    '              "<uses-permission android:name=\\"android.permission.ACCESS_COARSE_LOCATION\\" />",\n              "<queries><intent><action android:name=\\"android.speech.RecognitionService\\" /></intent></queries>"'
  );
}

fs.writeFileSync(WF_PATH, wf, "utf8");
console.log("✅ تم تنفيذ الجزء 1/2 (v70): إضافة Native Android SpeechRecognizer + Native OTA Engine في build-offline-apk.yml بنجاح!");