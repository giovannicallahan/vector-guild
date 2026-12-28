package com.vectorguild.app;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.os.Build;
import android.graphics.Insets;
import android.view.WindowInsets;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.view.HapticFeedbackConstants;
import java.util.Locale;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.widget.FrameLayout;
import java.io.ByteArrayInputStream;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.ByteArrayOutputStream;
import java.io.OutputStream;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.json.JSONObject;

public class MainActivity extends Activity {
    private static final int OPEN_FILE = 1, SAVE_FILE = 2;
    private WebView webView;
    private ValueCallback<Uri[]> fileCallback;
    private byte[] pendingSave;
    private TextToSpeech speech;
    private boolean speechReady;
    /* A save picked for import after Android restarted this activity while the file picker was open: the page that
       asked for it is gone, so the new page gets the file's text once it has loaded (see deliverImport). */
    private String pendingImport;
    private boolean pageReady;
    private static final int MAX_IMPORT_BYTES = 8 * 1024 * 1024;
    /* The game uses optional chaining (Chrome 80+); an older Android System WebView cannot run it. */
    private static final int MIN_WEBVIEW = 80;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        webView = new WebView(this);
        FrameLayout container = new FrameLayout(this);
        container.addView(webView, new FrameLayout.LayoutParams(-1, -1));
        // Android 15+ enforces edge-to-edge for apps targeting API 35 or later.
        // Inset the WebView so its controls remain clear of system bars and cutouts.
        if (Build.VERSION.SDK_INT >= 35) {
            getWindow().setDecorFitsSystemWindows(false);
            container.setOnApplyWindowInsetsListener((view, windowInsets) -> {
                Insets safe = windowInsets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                view.setPadding(safe.left, safe.top, safe.right, safe.bottom);
                return windowInsets;
            });
        }
        setContentView(container);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        // The game asks for sound on launch. The bridge flight outlasts
        // WebView's gesture window before the local Mira video begins.
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(true);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        // Pinch zoom for players who need bigger text; no on-screen zoom buttons.
        settings.setSupportZoom(true);
        settings.setBuiltInZoomControls(true);
        settings.setDisplayZoomControls(false);
        webView.addJavascriptInterface(new SaveBridge(), "AndroidSave");
        speech = new TextToSpeech(this, status -> {
            speechReady = status == TextToSpeech.SUCCESS;
            if (speechReady) { speech.setLanguage(Locale.US); chooseMiraVoice(); }
        });
        speech.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override public void onStart(String id) { speechState(id, true, false); }
            @Override public void onDone(String id) { speechState(id, false, false); }
            @Override public void onError(String id) { speechState(id, false, true); }
            @Override public void onStop(String id, boolean interrupted) { speechState(id, false, false); }
        });
        webView.addJavascriptInterface(new SpeechBridge(), "AndroidSpeech");
        webView.addJavascriptInterface(new FeelBridge(), "AndroidFeel");
        webView.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                String url = request.getUrl().toString();
                if (url.startsWith("file:///android_asset/game/")) return null;
                return new WebResourceResponse("text/plain", "UTF-8", new ByteArrayInputStream(new byte[0]));
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (uri.toString().startsWith("file:///android_asset/game/")) return false;
                if ("https".equalsIgnoreCase(uri.getScheme()) && request.hasGesture()) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, uri)); }
                    catch (Exception e) { Toast.makeText(MainActivity.this, "No browser available", Toast.LENGTH_SHORT).show(); }
                }
                return true;
            }
            @Override public void onPageStarted(WebView view, String url, android.graphics.Bitmap favicon) { pageReady = false; }
            @Override public void onPageFinished(WebView view, String url) {
                pageReady = true;
                deliverImport();
                // Intercept the game's Blob download and let the system save picker write it.
                view.evaluateJavascript("(function(){if(window.__vgSaveHook)return;window.__vgSaveHook=true;var old=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){if(this.download&&this.href.startsWith('blob:')){fetch(this.href).then(r=>r.blob()).then(b=>{var f=new FileReader();f.onload=()=>AndroidSave.exportFile(this.download||'mathcosmos-save.json',f.result.split(',')[1]);f.readAsDataURL(b)});return}return old.call(this)}})()", null);
            }
        });
        webView.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = callback;
                // Any file type: many pickers grey out a .json backup when asked for application/json. The page reads
                // the file and refuses anything that is not a MathCosmos save.
                Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
                try { startActivityForResult(intent, OPEN_FILE); }
                catch (Exception e) { fileCallback.onReceiveValue(null); fileCallback = null; return false; }
                return true;
            }
            @Override public boolean onJsAlert(WebView view, String url, String message, android.webkit.JsResult result) {
                new AlertDialog.Builder(MainActivity.this).setMessage(message).setPositiveButton("OK", (d,w)->result.confirm()).setOnCancelListener(d->result.cancel()).show(); return true;
            }
            @Override public boolean onJsConfirm(WebView view, String url, String message, android.webkit.JsResult result) {
                new AlertDialog.Builder(MainActivity.this).setMessage(message).setPositiveButton("OK", (d,w)->result.confirm()).setNegativeButton("Cancel", (d,w)->result.cancel()).setOnCancelListener(d->result.cancel()).show(); return true;
            }
        });
        webView.loadUrl("file:///android_asset/game/index.html");
        warnOldWebView();
    }
    /* The major Chrome version of the system WebView, from its user agent ("... Chrome/79.0.3945.136 ..."); 0 if unknown. */
    static int webViewMajor(String userAgent) {
        if (userAgent == null) return 0;
        Matcher m = Pattern.compile("Chrome/(\\d+)").matcher(userAgent);
        return m.find() ? Integer.parseInt(m.group(1)) : 0;
    }
    private void warnOldWebView() {
        int major = 0;
        try { major = webViewMajor(WebSettings.getDefaultUserAgent(this)); } catch (Exception ignored) { }
        if (major == 0 || major >= MIN_WEBVIEW) return;
        new AlertDialog.Builder(this)
            .setTitle("Please update Android System WebView")
            .setMessage("Mira’s Cosmos needs a newer version of Android System WebView to run. Update it in the Play Store, then open the game again.")
            .setPositiveButton("Open Play Store", (d, w) -> {
                try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=com.google.android.webview"))); }
                catch (Exception e) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("https://play.google.com/store/apps/details?id=com.google.android.webview"))); }
                    catch (Exception ignored) { Toast.makeText(this, "Open the Play Store and update Android System WebView", Toast.LENGTH_LONG).show(); }
                }
            })
            .setNegativeButton("Not now", null)
            .show();
    }
    /* Hands a save picked before a restart to the home page: the same checks and words as the page's own Restore. */
    private void deliverImport() {
        if (pendingImport == null || !pageReady || isDestroyed()) return;
        String text = pendingImport;
        pendingImport = null;
        webView.evaluateJavascript("(function(t){if(window.STEMRoutes||window.StatisticsPlanet){"
            + "alert('Android restarted the activity. No data was changed. Reopen the original History, Notebook or project import and choose the file again.');return}"
            + "var S=window.VGSave;if(!S||typeof S.importAny!=='function')return;"
            + "var o;try{o=JSON.parse(t)}catch(e){alert('That file is not a MathCosmos save.');return}"
            + "if(!confirm('Restore this backup? It replaces the progress saved on this device.'))return;"
            + "var r;try{r=S.importAny(o)||{}}catch(e){r={ok:false,error:String(e&&e.message||e)}}"
            + "if(r.ok){alert(r.message||'Save restored.');location.reload()}else alert('Not restored: '+(r.error||'the file was not accepted.'))})("
            + JSONObject.quote(text) + ")", null);
    }
    private String readText(Uri uri) throws Exception {
        try (InputStream in = getContentResolver().openInputStream(uri)) {
            if (in == null) throw new Exception("Cannot open file");
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buf = new byte[16384];
            int n, total = 0;
            while ((n = in.read(buf)) > 0) {
                total += n;
                if (total > MAX_IMPORT_BYTES) throw new Exception("File too large");
                out.write(buf, 0, n);
            }
            return new String(out.toByteArray(), "UTF-8");
        }
    }
    /* An export waiting for the save picker is also written to the app's cache, so it survives a restart. */
    private File pendingExportFile() { return new File(getCacheDir(), "pending-export.json"); }
    private void keepPendingSave(byte[] data) {
        try (OutputStream out = new FileOutputStream(pendingExportFile())) { out.write(data); } catch (Exception ignored) { }
    }
    private byte[] restorePendingSave() {
        File f = pendingExportFile();
        if (!f.isFile() || f.length() > MAX_IMPORT_BYTES) return null;
        try (InputStream in = new FileInputStream(f)) {
            byte[] data = new byte[(int) f.length()];
            int off = 0, n;
            while (off < data.length && (n = in.read(data, off, data.length - off)) > 0) off += n;
            return off == data.length ? data : null;
        } catch (Exception e) { return null; }
    }
    /* Mira is a woman with a gentle voice. The engine's default voice is often male or flat, so pick the best
       installed English female voice (works offline), then soften pitch and pace. Names follow Google and Samsung
       engines; an unknown engine keeps its default voice with the softer pitch and pace. */
    private static int miraScore(android.speech.tts.Voice v) {
        String n = v.getName().toLowerCase(Locale.US);
        Locale l = v.getLocale();
        if (l == null || !"en".equals(l.getLanguage())) return -1;
        int s = 0;
        if (n.contains("female") || n.contains("-sfg") || n.contains("-tpf") || n.contains("-tpc") || n.contains("-iob") || n.contains("-iog")
            || n.contains("-gba") || n.contains("-gbc") || n.contains("-fis") || n.contains("smtf") || n.contains("-aua") || n.contains("-auc")) s += 100;
        if (n.contains("male") && !n.contains("female") || n.contains("-iol") || n.contains("-iom") || n.contains("-tpd") || n.contains("smtm")
            || n.contains("-gbb") || n.contains("-gbd") || n.contains("-rjs") || n.contains("-aub") || n.contains("-aud")) s -= 100;
        if ("US".equals(l.getCountry())) s += 20;
        if (!v.isNetworkConnectionRequired()) s += 30;
        s += v.getQuality() / 20;
        if (n.contains("-sfg")) s += 5;
        return s;
    }
    private void chooseMiraVoice() {
        try {
            android.speech.tts.Voice best = null; int top = 0;
            java.util.Set<android.speech.tts.Voice> all = speech.getVoices();
            if (all != null) for (android.speech.tts.Voice v : all) {
                if (v.getFeatures() != null && v.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)) continue;
                int sc = miraScore(v); if (sc > top) { top = sc; best = v; }
            }
            if (best != null && top >= 100) speech.setVoice(best);
            android.util.Log.i("MathCosmos", "Mira voice: " + (best != null && top >= 100 ? best.getName() : "engine default") + " of " + (all == null ? 0 : all.size()));
        } catch (Exception ignored) { }
        speech.setPitch(1.08f);
        speech.setSpeechRate(0.92f);
    }
    // An old completion can arrive after Stop, a new mission or a replay.
    // Only use the numeric request ID we generated on this device in the WebView.
    private int activeSpeech;
    private void speechState(String id, boolean talking, boolean failed) {
        runOnUiThread(() -> {
            if (isDestroyed() || activeSpeech == 0 || !Integer.toString(activeSpeech).equals(id)) return;
            String js = "window.VGRadio && window.VGRadio.duck(" + talking + ");";
            if (!talking) {
                js += "window.MCMiraSpeechDone && window.MCMiraSpeechDone(" + activeSpeech + "," + failed + ");";
                activeSpeech = 0;
            }
            webView.evaluateJavascript(js, null);
        });
    }
    private class SpeechBridge {
        private int sequence;
        @JavascriptInterface public int speak(String text) {
            final int token = ++sequence;
            runOnUiThread(() -> {
                activeSpeech = token;
                String id = Integer.toString(token);
                if (!speechReady || speech.speak(text, TextToSpeech.QUEUE_FLUSH, null, id) == TextToSpeech.ERROR) {
                    speechState(id, false, true);
                    Toast.makeText(MainActivity.this, "Speech is not available on this device", Toast.LENGTH_LONG).show();
                }
            });
            return token;
        }
        @JavascriptInterface public void stop() { runOnUiThread(() -> { if (speech != null) speech.stop(); }); }
    }
    /* Vibration for answers (game/feel.js). It asks for the phone's own touch feedback, which needs no permission and
       stays silent when the player has turned touch feedback off in Android's settings. */
    private class FeelBridge {
        @JavascriptInterface public void buzz(String name) {
            runOnUiThread(() -> {
                if ("miss".equals(name)) { pulse(Build.VERSION.SDK_INT >= 30 ? HapticFeedbackConstants.REJECT : HapticFeedbackConstants.LONG_PRESS, 0); return; }
                int tick = Build.VERSION.SDK_INT >= 30 ? HapticFeedbackConstants.CONFIRM : HapticFeedbackConstants.VIRTUAL_KEY;
                int times = "combo".equals(name) || "level".equals(name) ? 3 : 1;
                for (int i = 0; i < times; i++) pulse(tick, i * 130L);
            });
        }
        private void pulse(int kind, long after) { webView.postDelayed(() -> webView.performHapticFeedback(kind), after); }
    }
    private class SaveBridge {
        @JavascriptInterface public void exportFile(String name, String encoded) {
            try {
                byte[] data = Base64.decode(encoded, Base64.DEFAULT);
                runOnUiThread(() -> {
                    pendingSave = data;
                    keepPendingSave(data);
                    String title = name == null ? "" : name.replaceAll("[\\\\/:*?\"<>|\\p{Cntrl}]", "").trim();
                    final boolean studyTable = "study.csv".equals(title) || "observations.csv".equals(title);
                    if (!studyTable && (title.isEmpty() || title.length() > 80 || !title.endsWith(".json"))) title = "mathcosmos-save.json";
                    Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(studyTable ? "text/csv" : "application/json").putExtra(Intent.EXTRA_TITLE, title);
                    try { startActivityForResult(intent, SAVE_FILE); }
                    catch (Exception e) { pendingSave = null; pendingExportFile().delete(); Toast.makeText(MainActivity.this, "No app available to save the file", Toast.LENGTH_LONG).show(); }
                });
            } catch (Exception e) { runOnUiThread(() -> Toast.makeText(MainActivity.this, "Could not export save", Toast.LENGTH_LONG).show()); }
        }
    }
    @Override protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (request == OPEN_FILE && fileCallback != null) {
            fileCallback.onReceiveValue(result == RESULT_OK && data != null && data.getData() != null ? new Uri[]{data.getData()} : null);
            fileCallback = null;
        } else if (request == OPEN_FILE) {
            // Android restarted the activity while the picker was open: the page's file input is gone.
            if (result == RESULT_OK && data != null && data.getData() != null) {
                try { pendingImport = readText(data.getData()); deliverImport(); }
                catch (Exception e) { Toast.makeText(this, "Could not read that file", Toast.LENGTH_LONG).show(); }
            }
        } else if (request == SAVE_FILE) {
            if (pendingSave == null) pendingSave = restorePendingSave();
            if (result == RESULT_OK && data != null && data.getData() != null && pendingSave != null) {
                try (OutputStream out = getContentResolver().openOutputStream(data.getData())) {
                    if (out == null) throw new Exception("Cannot open destination");
                    out.write(pendingSave);
                    Toast.makeText(this, "Save exported", Toast.LENGTH_SHORT).show();
                } catch (Exception e) { Toast.makeText(this, "Could not export save", Toast.LENGTH_LONG).show(); }
            }
            pendingSave = null;
            pendingExportFile().delete();
        }
    }
    @Override public void onBackPressed() {
        // The page handles Back first: close an open dialog, else return to the campaign tab.
        // It answers false only on the campaign with nothing open; then the host leaves the app.
        webView.evaluateJavascript("(function(){if(typeof window.VectorGuildBack==='function')return !!window.VectorGuildBack();var d=document.querySelector('dialog[open]');if(d){d.close();return true}return false})()", result -> {
            if (!"true".equals(result)) {
                finish();
            }
        });
    }
    @Override protected void onPause() {
        if (speech != null) speech.stop();
        webView.evaluateJavascript("window.VGRadio && window.VGRadio.pause()", null);
        webView.onPause();
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        webView.onResume();
        webView.evaluateJavascript("window.VGRadio && window.VGRadio.resume()", null);
    }
    @Override protected void onDestroy() {
        if (speech != null) { speech.stop(); speech.shutdown(); }
        if (fileCallback != null) { fileCallback.onReceiveValue(null); fileCallback = null; }
        webView.destroy();
        super.onDestroy();
    }
}
