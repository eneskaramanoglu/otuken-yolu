package com.eneskaramanoglu.otukenyolu;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.os.Build;
import android.os.PowerManager;
import android.view.HapticFeedbackConstants;
import android.webkit.WebView;

import androidx.annotation.RequiresApi;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "OtukenCihaz")
public class OtukenCihaz extends Plugin {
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
