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
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.widget.FrameLayout;
import java.io.ByteArrayInputStream;
import java.io.FilterInputStream;
import java.io.IOException;
import java.util.HashMap;
import java.util.Map;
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
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        // Pinch zoom for players who need bigger text; no on-screen zoom buttons.
        settings.setSupportZoom(true);
        settings.setBuiltInZoomControls(true);
        settings.setDisplayZoomControls(false);
        webView.setVisibility(WebView.INVISIBLE);
        checkSaves();
    }

    private void startGame() {
        webView.addJavascriptInterface(new SaveBridge(), "AndroidSave");
        speech = new TextToSpeech(this, status -> {
            speechReady = status == TextToSpeech.SUCCESS && chooseLocalReader();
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
                return assetResponse(request);
            }
            // API 23 has only the String overload, without a reliable gesture signal.
            @Override public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return !AppAssets.page(url);
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (AppAssets.page(uri.toString())) return false;
                if (request.isForMainFrame() && request.hasGesture() && "https".equals(uri.getScheme())
                        && uri.getHost() != null && !AppAssets.HOST.equalsIgnoreCase(uri.getHost())) {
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
        webView.clearHistory();
        webView.setVisibility(WebView.VISIBLE);
        webView.loadUrl(AppAssets.ROOT + "index.html");
        warnOldWebView();
    }
    // Both direct APK builders compile this single source. Keep all responses local,
    // including misses. No loopback listener, network permission or third-party bridge.
    static final class AppAssets {
        static final String HOST = "appassets.androidplatform.net";
        static final String ROOT = "https://" + HOST + "/game/";
        static final String CSP = "default-src 'self'; base-uri 'none'; object-src 'none'; form-action 'none'; "
            + "script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; "
            + "img-src 'self' data: blob:; media-src 'self' blob: data:; connect-src 'self' blob: data:; "
            // Chromium applies worker-src to this module worker's static imports too.
            + "worker-src " + ROOT + "stem/genesis/";
        static String path(String url) {
            if (url == null || !url.startsWith(ROOT)) return null;
            String path = url.substring(ROOT.length()).split("[?#]", 2)[0];
            if (path.length() > 512 || !path.matches("[a-zA-Z0-9_./-]+") || path.equals("sw.js")) return null;
            for (String part : path.split("/", -1)) if (part.isEmpty() || part.startsWith(".")) return null;
            return path;
        }
        static boolean page(String url) {
            String path = path(url);
            return path != null && path.matches("(index|learn|realm|voyage|support|privacy|genesis/index)\\.html");
        }
        static String type(String path) {
            switch (path.substring(path.lastIndexOf('.') + 1)) {
                case "html": return "text/html";
                case "js": case "mjs": return "text/javascript";
                case "css": return "text/css";
                case "json": return "application/json";
                case "webmanifest": return "application/manifest+json";
                case "wasm": return "application/wasm";
                case "zip": return "application/zip";
                case "glb": return "model/gltf-binary";
                case "woff2": return "font/woff2";
                case "svg": return "image/svg+xml";
                case "webp": return "image/webp";
                case "png": return "image/png";
                case "jpg": return "image/jpeg";
                case "mp4": return "video/mp4";
                case "m4a": return "audio/mp4";
                case "mp3": return "audio/mpeg";
                case "txt": case "md": return "text/plain";
                default: return null;
            }
        }

        // A single inclusive byte interval. Reject malformed, unsatisfiable or multipart ranges.
        static long[] range(String value, long size) {
            if (size <= 0 || value.length() > 80) return null;
            Matcher m = Pattern.compile("bytes=([0-9]*)-([0-9]*)", Pattern.CASE_INSENSITIVE).matcher(value.trim());
            if (!m.matches()) return null;
            try {
                if (m.group(1).isEmpty()) {
                    long suffix = Long.parseLong(m.group(2));
                    return suffix > 0 ? new long[]{Math.max(0, size - suffix), size - 1} : null;
                }
                long start = Long.parseLong(m.group(1));
                long end = m.group(2).isEmpty() ? size - 1 : Math.min(size - 1, Long.parseLong(m.group(2)));
                return start <= end ? new long[]{start, end} : null;
            } catch (NumberFormatException invalid) { return null; }
        }
        static InputStream slice(InputStream source, long start, long count) throws IOException {
            // WebView's InputStreamReader computes the bounds from available() and
            // skips the prefix itself. A consumer that reads directly still starts
            // at the requested offset. Never seek twice or stream past the end.
            return new FilterInputStream(source) {
                private long prefix = start, left = count;
                private boolean positioned;
                private void position() throws IOException {
                    while (prefix > 0) if (skip(prefix) <= 0) throw new IOException("Cannot seek");
                    positioned = true;
                }
                @Override public int read() throws IOException {
                    position();
                    if (left == 0) return -1;
                    int b = super.read();
                    if (b >= 0) left--;
                    return b;
                }
                @Override public int read(byte[] bytes, int off, int len) throws IOException {
                    if (len == 0) return 0;
                    position();
                    if (left == 0) return -1;
                    int n = super.read(bytes, off, (int)Math.min(left, len));
                    if (n > 0) left -= n;
                    return n;
                }
                @Override public long skip(long n) throws IOException {
                    if (n <= 0) return 0;
                    if (prefix > 0) {
                        long skipped = super.skip(Math.min(prefix, n));
                        prefix -= skipped;
                        positioned = prefix == 0;
                        return skipped;
                    }
                    long skipped = super.skip(Math.min(left, n));
                    left -= skipped;
                    return skipped;
                }
                @Override public int available() throws IOException {
                    return positioned ? (int)Math.min(left, super.available()) : super.available();
                }
            };
        }
    }

    private static WebResourceResponse denied() {
        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
            new HashMap<>(), new ByteArrayInputStream(new byte[0]));
    }
    private WebResourceResponse assetResponse(WebResourceRequest request) {
        String url = request.getUrl().toString(), path = AppAssets.path(url);
        boolean head = "HEAD".equals(request.getMethod());
        if (path == null || (!head && !"GET".equals(request.getMethod()))
                || (request.isForMainFrame() && !AppAssets.page(url))) return denied();
        String mime = AppAssets.type(path);
        if (mime == null || ("text/html".equals(mime) && !AppAssets.page(url))) return denied();
        String range = null;
        for (Map.Entry<String,String> h : request.getRequestHeaders().entrySet()) {
            if ("Range".equalsIgnoreCase(h.getKey()) && !head) range = h.getValue();
        }
        InputStream input = null;
        try {
            input = getAssets().open("game/" + path);
            // AssetManager.AssetInputStream reports the remaining asset length, even for compressed entries.
            long size = input.available(), start = 0, count = size;
            Map<String,String> headers = new HashMap<>();
            headers.put("Cache-Control", "no-store");
            headers.put("X-Content-Type-Options", "nosniff");
            headers.put("Accept-Ranges", "bytes");
            if ("text/html".equals(mime)) headers.put("Content-Security-Policy", AppAssets.CSP);
            if (range != null) {
                long[] span = AppAssets.range(range, size);
                if (span == null) {
                    headers.put("Content-Range", "bytes */" + size);
                    return new WebResourceResponse("text/plain", "UTF-8", 416, "Range Not Satisfiable",
                        headers, new ByteArrayInputStream(new byte[0]));
                }
                start = span[0];
                count = span[1] - start + 1;
                headers.put("Content-Range", "bytes " + start + "-" + span[1] + "/" + size);
            }
            headers.put("Content-Length", Long.toString(count));
            String encoding = mime.startsWith("text/") || mime.endsWith("json") ? "UTF-8" : null;
            InputStream body = head ? new ByteArrayInputStream(new byte[0])
                : range == null ? input : AppAssets.slice(input, start, count);
            WebResourceResponse response = new WebResourceResponse(mime, encoding, range == null ? 200 : 206,
                range == null ? "OK" : "Partial Content", headers, body);
            if (!head) input = null; // WebView owns the stream until playback ends.
            return response;
        } catch (IOException missing) { return denied(); }
        finally { if (input != null) try { input.close(); } catch (IOException ignored) { } }
    }

    // Read the old page at its exact URL, with its scripts disabled during parsing
    // and without native interfaces. The old store remains an untouched fallback.
    // Only a blank, app-owned HTTPS page ever receives the copy, as quoted JSON.
    static final class SaveTransfer {
        static final String LEGACY = "file:///android_asset/game/index.html";
        static final String TARGET = AppAssets.ROOT + "storage-check.html";
        static final String READ = "(function(){if(location.href!=='" + LEGACY + "')return null;"
            + "const s=localStorage,n=s.length,rows=[];"
            + "for(let i=0;i<n;i++){const k=s.key(i),v=s.getItem(k);if(k===null||v===null)return null;rows.push([k,v])}"
            + "return n===s.length?rows:null})()";
        static final String BEGIN = "(function(rows){if(location.href!=='" + TARGET + "')return false;"
            + "const s=localStorage,key='mira.android.file-upgrade.v1',state=s.getItem(key);"
            + "if(state==='done'||(state===null&&s.length>0))return true;"
            + "if(state!==null&&state!=='copying')return false;"
            + "if(rows===null)return 0;"
            + "if(!Array.isArray(rows))return false;"
            + "const seen=new Set();for(const row of rows){"
            + "if(!Array.isArray(row)||row.length!==2||row.some(x=>typeof x!=='string'))return false;"
            + "const [k,v]=row;if(k===key||seen.has(k))return false;seen.add(k);"
            + "const old=s.getItem(k);if(old!==null&&old!==v)return false}"
            + "for(let i=0;i<s.length;i++){const k=s.key(i);if(k!==key&&!seen.has(k))return false}"
            + "if(state===null)s.setItem(key,'copying');"
            + "for(const [k,v] of rows){if(s.getItem(k)===null)s.setItem(k,v)}"
            + "if(s.length!==rows.length+1||!rows.every(([k,v])=>s.getItem(k)===v))return false;"
            + "s.setItem(key,'done');return s.getItem(key)==='done'})(";
        static final String CHECK = BEGIN + "null)";
        static String apply(String snapshot) {
            return BEGIN + "JSON.parse(" + JSONObject.quote(snapshot) + "))";
        }
    }

    private void checkSaves() {
        storagePage(SaveTransfer.TARGET, SaveTransfer.CHECK, result -> {
            if ("true".equals(result)) { startGame(); return; }
            if (!"0".equals(result)) { saveCheckFailed(); return; }
            storagePage(SaveTransfer.LEGACY, SaveTransfer.READ, snapshot -> {
                if (snapshot == null || !snapshot.startsWith("[")) { saveCheckFailed(); return; }
                storagePage(SaveTransfer.TARGET, SaveTransfer.apply(snapshot), copied -> {
                    if ("true".equals(copied)) startGame();
                    else saveCheckFailed();
                });
            });
        });
    }
    private void storagePage(String page, String script, ValueCallback<String> next) {
        webView.getSettings().setJavaScriptEnabled(!SaveTransfer.LEGACY.equals(page));
        webView.setWebViewClient(new WebViewClient() {
            private boolean finished;
            @Override public boolean shouldOverrideUrlLoading(WebView view, String url) { return true; }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                if (SaveTransfer.TARGET.equals(request.getUrl().toString()) && request.isForMainFrame()) {
                    return new WebResourceResponse("text/html", "UTF-8",
                        new ByteArrayInputStream("<!doctype html><title>Opening Mira</title>".getBytes(java.nio.charset.StandardCharsets.UTF_8)));
                }
                return denied();
            }
            @Override public void onPageFinished(WebView view, String url) {
                if (finished || isDestroyed() || isFinishing() || !page.equals(url)) return;
                finished = true;
                view.getSettings().setJavaScriptEnabled(true);
                view.evaluateJavascript(script, result -> {
                    if (!isDestroyed() && !isFinishing()) next.onReceiveValue(result);
                });
            }
            @Override public void onReceivedError(WebView view, WebResourceRequest request, android.webkit.WebResourceError error) {
                if (request.isForMainFrame() && !finished) { finished = true; saveCheckFailed(); }
            }
        });
        webView.loadUrl(page);
    }
    private void saveCheckFailed() {
        if (isDestroyed() || isFinishing()) return;
        new AlertDialog.Builder(this)
            .setTitle("Couldn’t verify your progress")
            .setMessage("Your previous save is still on this device. Free some space if needed and try again. Keep the app installed and do not clear its data.")
            .setPositiveButton("Try again", (d, w) -> checkSaves())
            .setNegativeButton("Close", (d, w) -> finish())
            .setOnCancelListener(d -> finish()).show();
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
    // Only the explicit "Read with device voice" accessibility action uses
    // this bridge. Prefer the learner's installed voice and never stream text.
    private boolean installedReader(android.speech.tts.Voice voice) {
        return voice != null && !voice.isNetworkConnectionRequired()
            && voice.getLocale() != null && "en".equals(voice.getLocale().getLanguage())
            && (voice.getFeatures() == null ||
                !voice.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED));
    }
    private boolean chooseLocalReader() {
        try {
            android.speech.tts.Voice local = speech.getDefaultVoice();
            if (!installedReader(local)) {
                local = null;
                java.util.Set<android.speech.tts.Voice> all = speech.getVoices();
                if (all != null) for (android.speech.tts.Voice candidate : all) {
                    if (installedReader(candidate)) { local = candidate; break; }
                }
            }
            return local != null && speech.setVoice(local) == TextToSpeech.SUCCESS
                && installedReader(speech.getVoice());
        } catch (RuntimeException unavailable) { return false; }
    }
    // An old completion can arrive after Stop, a new mission or a replay.
    // Only use the numeric request ID we generated on this device in the WebView.
    private int activeSpeech;
    private void speechState(String id, boolean talking, boolean failed) {
        runOnUiThread(() -> {
            if (isDestroyed() || activeSpeech == 0 || !Integer.toString(activeSpeech).equals(id)) return;
            if (!talking) {
                String js = "window.MCMiraSpeechDone && window.MCMiraSpeechDone(" + activeSpeech + "," + failed + ");";
                activeSpeech = 0;
                webView.evaluateJavascript(js, null);
            }
        });
    }
    private class SpeechBridge {
        private int sequence;
        @JavascriptInterface public int speak(String text) {
            final int token = ++sequence;
            runOnUiThread(() -> {
                activeSpeech = token;
                String id = Integer.toString(token);
                if (!speechReady || !installedReader(speech.getVoice()) || speech.speak(text, TextToSpeech.QUEUE_FLUSH, null, id) == TextToSpeech.ERROR) {
                    speechState(id, false, true);
                    Toast.makeText(MainActivity.this, "Speech is not available on this device", Toast.LENGTH_LONG).show();
                }
            });
            return token;
        }
        @JavascriptInterface public void stop() { runOnUiThread(() -> { activeSpeech = 0; if (speech != null) speech.stop(); }); }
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
