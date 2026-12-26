package com.sdn1209.toktokplay;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.ActivityManager;
import android.content.Context;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.util.Log;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.ConsoleMessage;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import androidx.webkit.WebViewAssetLoader;

/**
 * 톡톡 놀이폰 — 오프라인 WebView 래퍼.
 * - assets/ 안의 사이트를 https://appassets.androidplatform.net/assets/ 로 로컬 서빙 (인터넷 불필요)
 * - 전체화면 몰입 모드 (상태바/내비바 숨김, 스와이프로만 잠깐 표시)
 * - 뒤로가기는 앱을 닫지 않고 웹 안에서 처리
 * - JS 브리지 window.ToktokAndroid.startLockTask() / stopLockTask() → 화면 고정(앱 고정)
 */
public class MainActivity extends Activity {
    private static final String TAG = "ToktokPlay";
    private static final String APP_HOST = "appassets.androidplatform.net";
    private static final String START_URL = "https://" + APP_HOST + "/assets/index.html";

    private WebView webView;

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // 놀이폰은 아기가 쓰는 화면이라 화면이 꺼지지 않게 유지
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            WindowManager.LayoutParams lp = getWindow().getAttributes();
            lp.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(lp);
        }

        webView = new WebView(this);
        webView.setBackgroundColor(Color.parseColor("#FFE9C6"));
        setContentView(webView);

        WebSettings ws = webView.getSettings();
        ws.setJavaScriptEnabled(true);
        ws.setDomStorageEnabled(true);
        ws.setMediaPlaybackRequiresUserGesture(false);
        ws.setAllowFileAccess(false);
        ws.setAllowContentAccess(false);
        ws.setSupportZoom(false);
        ws.setBuiltInZoomControls(false);
        ws.setDisplayZoomControls(false);
        ws.setTextZoom(100);
        ws.setCacheMode(WebSettings.LOAD_DEFAULT);

        final WebViewAssetLoader assetLoader = new WebViewAssetLoader.Builder()
                .setDomain(APP_HOST)
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return assetLoader.shouldInterceptRequest(request.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                return uri == null || !APP_HOST.equals(uri.getHost());
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onConsoleMessage(ConsoleMessage m) {
                Log.d(TAG, m.message() + " @" + m.lineNumber());
                return true;
            }
        });

        webView.addJavascriptInterface(new Bridge(), "ToktokAndroid");
        webView.loadUrl(START_URL);
    }

    /** 실행 중인 화면 고정(lock task / 화면 고정) 상태인지 */
    private boolean isLockTaskOn() {
        try {
            ActivityManager am = (ActivityManager) getSystemService(Context.ACTIVITY_SERVICE);
            return am != null && am.getLockTaskModeState() != ActivityManager.LOCK_TASK_MODE_NONE;
        } catch (Exception e) {
            return false;
        }
    }

    private void requestScreenPin() {
        try {
            if (!isLockTaskOn()) startLockTask();
        } catch (Exception e) {
            Log.w(TAG, "startLockTask failed", e);
        }
    }

    private void releaseScreenPin() {
        try {
            if (isLockTaskOn()) stopLockTask();
        } catch (Exception e) {
            Log.w(TAG, "stopLockTask failed", e);
        }
    }

    /** 웹 페이지에 노출되는 브리지: window.ToktokAndroid.* */
    public class Bridge {
        @JavascriptInterface
        public boolean isNative() {
            return true;
        }

        @JavascriptInterface
        public boolean isLockTaskActive() {
            return isLockTaskOn();
        }

        @JavascriptInterface
        public void startLockTask() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    requestScreenPin();
                }
            });
        }

        @JavascriptInterface
        public void stopLockTask() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    releaseScreenPin();
                }
            });
        }

        @JavascriptInterface
        public void toast(final String msg) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    Toast.makeText(MainActivity.this, msg, Toast.LENGTH_SHORT).show();
                }
            });
        }
    }

    /** 상태바·내비게이션바 숨김 (몰입 모드) */
    private void hideSystemBars() {
        Window w = getWindow();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            w.setDecorFitsSystemWindows(false);
            WindowInsetsController c = w.getInsetsController();
            if (c != null) {
                c.hide(WindowInsets.Type.systemBars());
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            w.getDecorView().setSystemUiVisibility(
                    View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                            | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                            | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                            | View.SYSTEM_UI_FLAG_FULLSCREEN);
        }
        w.setStatusBarColor(Color.TRANSPARENT);
        w.setNavigationBarColor(Color.TRANSPARENT);
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (webView != null) webView.onResume();
        hideSystemBars();
    }

    @Override
    protected void onPause() {
        if (webView != null) webView.onPause();
        super.onPause();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideSystemBars();
    }

    /** 하드웨어/제스처 뒤로가기: 앱을 닫지 않고 웹 안에서만 처리 */
    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() {
        if (webView == null) return;
        if (webView.canGoBack()) {
            webView.goBack();
        } else {
            // 페이지의 popstate 처리기(놀이 닫기 / 홈 안내 토스트)를 그대로 태운다
            webView.evaluateJavascript("window.dispatchEvent(new PopStateEvent('popstate'))", null);
        }
    }

    @Override
    protected void onDestroy() {
        if (webView != null) {
            webView.removeJavascriptInterface("ToktokAndroid");
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }
}
