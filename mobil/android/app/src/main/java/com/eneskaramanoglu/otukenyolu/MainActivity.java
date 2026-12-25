package com.eneskaramanoglu.otukenyolu;

import android.os.Bundle;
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
        getWindow().setBackgroundDrawableResource(R.color.ic_launcher_background);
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
