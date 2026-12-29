package com.eneskaramanoglu.otukenyolu;

import android.app.Activity;
import android.content.BroadcastReceiver;
import android.content.SharedPreferences;
import android.content.pm.ActivityInfo;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.os.Build;
import android.os.PowerManager;
import android.view.HapticFeedbackConstants;
import android.webkit.WebView;

import androidx.annotation.RequiresApi;
import androidx.core.content.ContextCompat;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "OtukenCihaz")
public class OtukenCihaz extends Plugin {
    private static SharedPreferences display(Activity activity) {
        return activity.getSharedPreferences("ekran", Context.MODE_PRIVATE);
    }

    private static int orientation(String mode) {
        switch (mode) {
            case "dikey": return ActivityInfo.SCREEN_ORIENTATION_SENSOR_PORTRAIT;
            case "yatay": return ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE;
            default: return ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED;
        }
    }

    static void restoreOrientation(Activity activity) {
        String saved = display(activity).getString("yon", "oto");
        if (!"oto".equals(saved)) activity.setRequestedOrientation(orientation(saved));
    }

    @PluginMethod
    public void yon(PluginCall call) {
        Activity activity = getActivity();
        String mode = call.getString("mod");
        activity.runOnUiThread(() -> {
            SharedPreferences prefs = display(activity);
            if (mode != null) {
                if (!"oto".equals(mode) && !"dikey".equals(mode) && !"yatay".equals(mode)) {
                    call.reject("Geçersiz ekran yönü");
                    return;
                }
                try {
                    activity.setRequestedOrientation(orientation(mode));
                } catch (IllegalStateException e) {
                    call.reject("Bu pencerede ekran yönü değiştirilemiyor");
                    return;
                }
                prefs.edit().putString("yon", mode).apply();
            }
            JSObject result = new JSObject();
            result.put("mod", prefs.getString("yon", "oto"));
            call.resolve(result);
        });
    }

    private boolean immersive;

    private void applyFullscreen() {
        Activity activity = getActivity();
        WebView view = getBridge().getWebView();
        WindowInsetsControllerCompat bars = WindowCompat.getInsetsController(activity.getWindow(), view);
        if (immersive) {
            bars.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            bars.hide(WindowInsetsCompat.Type.systemBars());
        } else {
            bars.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_DEFAULT);
            bars.show(WindowInsetsCompat.Type.systemBars());
        }
        ViewCompat.requestApplyInsets(view);
    }

    @PluginMethod
    public void tamEkran(PluginCall call) {
        boolean enabled = Boolean.TRUE.equals(call.getBoolean("acik"));
        getActivity().runOnUiThread(() -> {
            immersive = enabled;
            applyFullscreen();
            call.resolve();
        });
    }

    @Override
    protected void handleOnResume() {
        if (immersive) applyFullscreen();
    }

    private PowerManager power;
    private boolean listening;
    private Runnable stopThermal;
    private final BroadcastReceiver receiver = new BroadcastReceiver() {
        @Override
        public void onReceive(Context context, Intent intent) {
            notifyListeners("guc", state());
        }
    };

    @Override
    public void load() {
        power = getContext().getSystemService(PowerManager.class);
    }

    private JSObject state() {
        JSObject data = new JSObject();
        data.put("tasarruf", power.isPowerSaveMode());
        data.put("sicak", Build.VERSION.SDK_INT >= 29 &&
                power.getCurrentThermalStatus() >= PowerManager.THERMAL_STATUS_MODERATE);
        return data;
    }

    @PluginMethod
    public void durum(PluginCall call) {
        call.resolve(state());
    }

    @RequiresApi(29)
    private void listenThermal() {
        PowerManager.OnThermalStatusChangedListener listener = status -> {
            if (listening) notifyListeners("guc", state());
        };
        power.addThermalStatusListener(listener);
        stopThermal = () -> power.removeThermalStatusListener(listener);
    }

    @Override
    protected void handleOnStart() {
        if (listening) return;
        ContextCompat.registerReceiver(getContext(), receiver,
                new IntentFilter(PowerManager.ACTION_POWER_SAVE_MODE_CHANGED),
                ContextCompat.RECEIVER_NOT_EXPORTED);
        listening = true;
        if (Build.VERSION.SDK_INT >= 29) listenThermal();
        notifyListeners("guc", state());
    }

    @Override
    protected void handleOnStop() {
        if (!listening) return;
        listening = false;
        getContext().unregisterReceiver(receiver);
        if (stopThermal != null) stopThermal.run();
        stopThermal = null;
    }

    @Override
    protected void handleOnDestroy() {
        handleOnStop();
    }

    @PluginMethod
    public void dokun(PluginCall call) {
        String type = call.getString("tur");
        int kind = "secim".equals(type) ? HapticFeedbackConstants.CLOCK_TICK
                : "savas".equals(type) ? HapticFeedbackConstants.LONG_PRESS
                : HapticFeedbackConstants.KEYBOARD_TAP;
        getActivity().runOnUiThread(() -> {
            WebView view = getBridge().getWebView();
            JSObject result = new JSObject();
            result.put("uygulandi", view.hasWindowFocus() && view.performHapticFeedback(kind));
            call.resolve(result);
        });
    }
}
