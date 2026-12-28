package com.eneskaramanoglu.otukenyolu;

import android.Manifest;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Build;

import com.google.firebase.messaging.FirebaseMessagingService;
import com.google.firebase.messaging.RemoteMessage;
import java.util.Map;

public class OtukenMesaj extends FirebaseMessagingService {
    static final String AC = "com.eneskaramanoglu.otukenyolu.BILDIRIM_AC";
    static SharedPreferences ayar(Context c) {
        return c.getSharedPreferences("otuken_bildirim", MODE_PRIVATE);
    }
    static void kanallar(Context c) {
        NotificationManager n = c.getSystemService(NotificationManager.class);
        n.createNotificationChannel(new NotificationChannel("istek", "Arkadaşlık istekleri", NotificationManager.IMPORTANCE_DEFAULT));
        n.createNotificationChannel(new NotificationChannel("davet", "Maç davetleri", NotificationManager.IMPORTANCE_HIGH));
        n.createNotificationChannel(new NotificationChannel("lig", "Turnuva eşleşmeleri ve davetleri", NotificationManager.IMPORTANCE_DEFAULT));
    }
    @Override
    public void onNewToken(String token) {
        // Yeni adresi diske yazma. Oturum açıksa köprü güncel adresi FCM'den alır.
        ayar(this).edit().putLong("adresDegisimi", System.currentTimeMillis()).apply();
    }
    @Override
    public void onMessageReceived(RemoteMessage message) {
        Map<String,String> m = message.getData();
        String tur = m.get("tur"), hedef = m.get("hedef"), no = m.get("no");
        if (!("istek".equals(tur) || "davet".equals(tur) || "lig".equals(tur)) ||
            hedef == null || no == null || m.get("baslik") == null || m.get("metin") == null) return;
        SharedPreferences a = ayar(this);
        if (!hedef.equals(a.getString("hesap", "")) || !a.getBoolean(tur, false)) return;
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)
                != PackageManager.PERMISSION_GRANTED) return;
        long kalan = message.getSentTime() + message.getTtl() * 1000L - System.currentTimeMillis();
        if (kalan <= 0) return;
        kanallar(this);
        // Aynı davet başka bir bildirimin hedefini değiştiremez.
        int id = (tur + no).hashCode();
        Intent intent = new Intent(this, MainActivity.class).setAction(AC)
            .addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP)
            .putExtra("tur", tur).putExtra("hedef", hedef).putExtra("lig", m.get("lig"));
        PendingIntent ac = PendingIntent.getActivity(this, id, intent,
            PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        Notification n = new Notification.Builder(this, tur)
            .setContentTitle(m.get("baslik")).setContentText(m.get("metin"))
            .setStyle(new Notification.BigTextStyle().bigText(m.get("metin")))
            .setSmallIcon(R.drawable.ic_bildirim).setColor(0xff116b6f)
            .setContentIntent(ac).setVisibility(Notification.VISIBILITY_PRIVATE)
            .setAutoCancel(true).setOnlyAlertOnce(true).setTimeoutAfter(kalan).build();
        getSystemService(NotificationManager.class).notify(id, n);
    }
}
