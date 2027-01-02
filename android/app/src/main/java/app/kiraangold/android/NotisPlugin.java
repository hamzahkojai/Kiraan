package app.kiraangold.android;

import android.Manifest;
import android.annotation.SuppressLint;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.PowerManager;
import android.provider.Settings;
import androidx.activity.result.ActivityResult;
import androidx.core.app.NotificationManagerCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import org.json.JSONArray;
import org.json.JSONObject;

/** Jambatan www/notis.js ke enjin Jaga. */
@CapacitorPlugin(name = "Notis", permissions = @Permission(alias = "notis", strings = { Manifest.permission.POST_NOTIFICATIONS }))
public class NotisPlugin extends Plugin {

    private String buka = "";

    @Override
    public void load() {
        Jaga.saluran(getContext());
        ambilBuka(getActivity().getIntent());
    }

    @Override
    protected void handleOnNewIntent(Intent in) {
        super.handleOnNewIntent(in);
        ambilBuka(in);
        if (!buka.isEmpty()) notifyListeners("buka", new JSObject());
    }

    /** Notification yang ditekan. Dibuka semula dari Recents tak dikira. */
    private void ambilBuka(Intent in) {
        if (in == null || (in.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0) return;
        final String b = in.getStringExtra(Jaga.BUKA);
        if (b == null) return;
        in.removeExtra(Jaga.BUKA);
        buka = b;
    }

    @PluginMethod
    public void dibuka(PluginCall call) {
        final JSObject o = new JSObject();
        o.put("ke", buka);
        buka = "";
        call.resolve(o);
    }

    @PluginMethod
    public void rancang(PluginCall call) {
        final JSObject r = call.getObject("r");
        if (r == null) { call.reject("rancangan kosong"); return; }
        Jaga.setRancangan(getContext(), r);
        call.resolve(status());
    }

    @PluginMethod
    public void status(PluginCall call) { call.resolve(status()); }

    private JSObject status() {
        final Context c = getContext();
        final JSObject o = new JSObject();
        o.put("izin", NotificationManagerCompat.from(c).areNotificationsEnabled());
        o.put("bateri", ((PowerManager) c.getSystemService(Context.POWER_SERVICE)).isIgnoringBatteryOptimizations(c.getPackageName()));
        final JSONObject s = Jaga.keadaan(c);
        o.put("henti", s.has("henti"));
        o.put("kena", s.optJSONObject("kena") == null ? new JSONObject() : s.optJSONObject("kena"));
        return o;
    }

    // ---------- izin ----------
    @PluginMethod
    public void izin(PluginCall call) {
        if (Build.VERSION.SDK_INT >= 33 && getPermissionState("notis") != PermissionState.GRANTED && getPermissionState("notis") != PermissionState.DENIED) {
            requestPermissionForAlias("notis", call, "balikIzin");
        } else if (!NotificationManagerCompat.from(getContext()).areNotificationsEnabled()) {
            // dah pernah ditolak, atau dimatikan dalam tetapan: Android tak tanya lagi
            startActivityForResult(call, new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getContext().getPackageName()), "balik");
        } else call.resolve(status());
    }

    @PermissionCallback
    private void balikIzin(PluginCall call) { if (call != null) call.resolve(status()); }

    @ActivityCallback
    private void balik(PluginCall call, ActivityResult r) { if (call != null) call.resolve(status()); }

    @SuppressLint("BatteryLife")
    @PluginMethod
    public void bateri(PluginCall call) {
        try {
            startActivityForResult(call, new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:" + getContext().getPackageName())), "balik");
        } catch (ActivityNotFoundException e) {
            call.reject("Tetapan bateri tak dapat dibuka");
        }
    }

    @PluginMethod
    public void uji(PluginCall call) {
        Jaga.tunjuk(getContext(), "harga", "uji", "Notification dah jalan", "Macam ni lah rupa dan getaran bila harga sampai level kau.", "harga");
        call.resolve(status());
    }

    /** Candle terakhir dari laptop, untuk tunjuk harga semasa dan jadi titik mula level baru. */
    @PluginMethod
    public void harga(final PluginCall call) {
        final JSObject r = new JSObject();
        r.put("fid", call.getString("fid", ""));
        r.put("akey", call.getString("akey", ""));
        new Thread(() -> {
            try {
                final JSONObject j = Jaga.live(r, new JSONObject());
                final JSONArray c = j.getJSONArray("c");
                final JSObject o = new JSObject();
                o.put("t", j.optLong("t"));
                o.put("c", c.getJSONArray(c.length() - 1));
                call.resolve(o);
            } catch (Exception e) {
                call.reject("Harga tak dapat diambil");
            }
        }).start();
    }
}
