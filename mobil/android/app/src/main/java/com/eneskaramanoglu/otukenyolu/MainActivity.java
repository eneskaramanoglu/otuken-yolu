package com.eneskaramanoglu.otukenyolu;

import android.os.Bundle;
import android.view.View;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebViewClient;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(OtukenCihaz.class);
        registerPlugin(OtukenBildirim.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        if (bridge == null) return;
        OtukenCihaz.restoreOrientation(this);
        View content = findViewById(android.R.id.content);
        content.setBackgroundResource(R.color.masa_kenari);
        WindowInsetsControllerCompat controller = WindowCompat.getInsetsController(getWindow(), content);
        controller.setAppearanceLightStatusBars(false);
        controller.setAppearanceLightNavigationBars(false);
        ViewCompat.setOnApplyWindowInsetsListener(content, (view, insets) -> {
            // Her kenarda en büyük payı al. Klavye ve hareket çubuğu üst üste gelebilir.
            int bars = WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout();
            // Çubuklar gizlense de kamera yuvası için ayrılan alanı koru.
            Insets safe = Insets.max(insets.getInsetsIgnoringVisibility(WindowInsetsCompat.Type.displayCutout()),
                    insets.getInsets(bars | WindowInsetsCompat.Type.ime()));
            int bottom = Math.max(safe.bottom, insets.getInsets(WindowInsetsCompat.Type.systemGestures()).bottom);
            view.setPadding(safe.left, safe.top, safe.right, bottom);
            // WebView aynı boşlukları CSS ve klavye için ikinci defa uygulamasın.
            return new WindowInsetsCompat.Builder(insets)
                    .setInsets(bars | WindowInsetsCompat.Type.ime(), Insets.NONE)
                    .setVisible(WindowInsetsCompat.Type.ime(), false)
                    .setDisplayCutout(null).build();
        });
        ViewCompat.requestApplyInsets(content);
        getWindow().setBackgroundDrawableResource(R.color.masa_kenari);
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                bridge.getWebView().evaluateJavascript(
                    "typeof window.otukenGeri === 'function' && window.otukenGeri()",
                    handled -> {
                        if ("false".equals(handled)) moveTaskToBack(true);
                    }
                );
            }
        });

        // Oyun paketten açılır. WebView yalnız oyun API'sine yapılan POST
        // isteklerinde HTTPS ve HttpOnly oturum çerezini kendisi yönetir.
        final String api = bridge.getLocalUrl() + "/api/oda";
        bridge.setWebViewClient(new BridgeWebViewClient(bridge) {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                if (!request.isForMainFrame() && "POST".equals(request.getMethod())
                        && api.equals(request.getUrl().toString())) {
                    return null;
                }
                return super.shouldInterceptRequest(view, request);
            }
        });
    }
}
