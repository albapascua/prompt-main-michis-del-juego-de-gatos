package com.catopiaworld.game;

import android.app.Activity;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.IOException;

/** Una sola pantalla: el juego web dentro de un WebView, servido desde los archivos de la propia aplicación. */
public class MainActivity extends Activity {
    private static final String BASE = "https://catopia.invalid/", INICIO = BASE + "index.html";
    private WebView web;

    @Override protected void onCreate(Bundle guardado) {
        super.onCreate(guardado);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        web = new WebView(this);
        setContentView(web);
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return archivo(r.getUrl().toString()); }
            // El juego no sale a internet: cualquier otro enlace se ignora.
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return !r.getUrl().toString().startsWith(BASE);
            }
        });
        WebSettings a = web.getSettings();
        a.setJavaScriptEnabled(true);
        a.setDomStorageEnabled(true); // la partida se guarda en localStorage
        a.setMediaPlaybackRequiresUserGesture(false);
        a.setAllowFileAccess(false);
        a.setAllowContentAccess(false);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        if (guardado == null) web.loadUrl(INICIO); else web.restoreState(guardado);
        pantallaCompleta();
    }

    /** Sirve los archivos del juego desde la carpeta assets/juego; todo lo demás recibe un 404 y nunca sale a la red. */
    private WebResourceResponse archivo(String url) {
        String tipo = "application/octet-stream";
        try {
            if (!url.startsWith(BASE)) throw new IOException();
            String ruta = url.substring(BASE.length()); int q = ruta.indexOf('?'); if (q >= 0) ruta = ruta.substring(0, q);
            if (ruta.isEmpty() || ruta.contains("..")) throw new IOException();
            if (ruta.endsWith(".html")) tipo = "text/html"; else if (ruta.endsWith(".js")) tipo = "text/javascript";
            else if (ruta.endsWith(".css")) tipo = "text/css"; else if (ruta.endsWith(".woff2")) tipo = "font/woff2";
            return new WebResourceResponse(tipo, tipo.startsWith("text/") ? "utf-8" : null, getAssets().open("juego/" + ruta));
        } catch (IOException e) {
            return new WebResourceResponse("text/plain", "utf-8", 404, "No encontrado", null, new java.io.ByteArrayInputStream(new byte[0]));
        }
    }

    private void pantallaCompleta() {
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override public void onWindowFocusChanged(boolean foco) { super.onWindowFocusChanged(foco); if (foco) pantallaCompleta(); }
    @Override protected void onPause() { web.onPause(); super.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); web.saveState(b); }
    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }

    // Atrás: dentro de la partida hace lo mismo que el botón de salir del juego; en el menú, cierra la aplicación.
    @Override public void onBackPressed() {
        web.evaluateJavascript("(function(){var m=document.getElementById('menu'),s=document.getElementById('sal');"
                + "if(m&&s&&m.classList.contains('oculto')){s.click();return 1}return 0})()", r -> { if (!"1".equals(r)) finish(); });
    }
}
