package com.eneskaramanoglu.otukenyolu;

import android.Manifest;
import android.app.NotificationManager;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import com.google.firebase.messaging.FirebaseMessaging;

@CapacitorPlugin(name="OtukenBildirim", permissions={
    @Permission(alias="bildirim", strings={Manifest.permission.POST_NOTIFICATIONS})
})
public class OtukenBildirim extends Plugin {
    private static final String[] TURLER = {"istek","davet","lig"};
    private boolean izinli() {
        return getContext().getSystemService(NotificationManager.class).areNotificationsEnabled();
    }
    @PluginMethod
    public void durum(PluginCall call) {
        SharedPreferences a = OtukenMesaj.ayar(getContext());
        JSObject r = new JSObject();
        r.put("izin", izinli());
        r.put("hesap", a.getString("hesap",""));
        for (String tur : TURLER) r.put(tur, a.getBoolean(tur,false));
        call.resolve(r);
    }
    @PluginMethod
    public void etkinlestir(PluginCall call) {
        OtukenMesaj.kanallar(getContext());
        if (Build.VERSION.SDK_INT >= 33 && getPermissionState("bildirim") != PermissionState.GRANTED) {
            requestPermissionForAlias("bildirim",call,"izinSonucu");
        } else izinSonucu(call);
    }
    @PermissionCallback
    private void izinSonucu(PluginCall call) {
        if (!izinli()) { call.reject("Android bildirim izni kapalı.", "IZIN"); return; }
        FirebaseMessaging.getInstance().getToken().addOnCompleteListener(task -> {
            if (!task.isSuccessful()) {
                call.reject("Cihaz kaydedilemedi. İnternet bağlantısını ve Google Play Hizmetleri’ni kontrol et.");
                return;
            }
            JSObject r = new JSObject();
            r.put("adres",task.getResult());
            call.resolve(r);
        });
    }
    @PluginMethod
    public void kaydet(PluginCall call) {
        String hesap = call.getString("hesap","");
        SharedPreferences a = OtukenMesaj.ayar(getContext());
        if (!hesap.equals(a.getString("hesap","")) || hesap.isEmpty())
            getContext().getSystemService(NotificationManager.class).cancelAll();
        SharedPreferences.Editor e = a.edit().putString("hesap",hesap);
        for (String tur : TURLER) e.putBoolean(tur, call.getBoolean(tur,false));
        e.apply();
        FirebaseMessaging.getInstance().setAutoInitEnabled(!hesap.isEmpty());
        call.resolve();
    }
    @PluginMethod
    public void ayarlar(PluginCall call) {
        Intent intent = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS)
            .putExtra(Settings.EXTRA_APP_PACKAGE,getContext().getPackageName());
        getActivity().startActivity(intent);
        call.resolve();
    }
    private void yonlendir(Intent intent) {
        if (intent == null || !OtukenMesaj.AC.equals(intent.getAction())) return;
        JSObject r = new JSObject();
        for (String alan : new String[]{"hedef","tur","lig"}) r.put(alan,intent.getStringExtra(alan));
        intent.setAction(null);
        notifyListeners("ac",r,true);
    }
    private final SharedPreferences.OnSharedPreferenceChangeListener tokenListener = (prefs, key) -> {
        if ("adresDegisimi".equals(key) && !prefs.getString("hesap","").isEmpty())
            notifyListeners("adresDegisti", new JSObject());
    };
    @Override public void load() {
        OtukenMesaj.ayar(getContext()).registerOnSharedPreferenceChangeListener(tokenListener);
        yonlendir(getActivity().getIntent());
    }
    @Override protected void handleOnDestroy() {
        OtukenMesaj.ayar(getContext()).unregisterOnSharedPreferenceChangeListener(tokenListener);
        super.handleOnDestroy();
    }
    @Override protected void handleOnNewIntent(Intent intent) { yonlendir(intent); }
}
