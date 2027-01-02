package app.kiraangold.android;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.media.AudioAttributes;
import android.os.Build;
import android.provider.Settings;
import android.util.Log;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Iterator;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Enjin notification. Jalan masa app tertutup melalui SATU alarm Android yang sentiasa menunjuk ke kerja seterusnya.
 *
 * www/notis.js kira jadual (waktu market, kiraan robot, news) dan hantar sebagai "rancangan"; di sini cuma ikut rancangan tu,
 * supaya peraturan cuti dan musim ada di satu tempat sahaja (waktu.js, carta.js).
 *
 * rancangan: {on:{henti,robot,news,open}, fid, akey, sid,
 *   masa:[{id,k,t,x,is}]   t = bila bunyi, x = bila benda tu jadi (lepas x tak bunyi lagi)
 *   buka:[[dari,hingga]]   masa candle sepatutnya sentiasa baru
 *   robot:[{d,t}]          tarikh server, dan bila kiraan patut dah ada dalam Sheet
 *   harga:[{id,l,naik,ct,h,lo}]  level; ct/h/lo = candle terakhir masa level dibuat}
 */
final class Jaga {

    static final long MIN = 60000L, JAM = 60 * MIN;
    static final String BUKA = "kg_buka";
    private static final String TAG = "KGJaga", FAIL = "KIRAAN_LIVE_M15.json";
    private static final long BASI = 40 * MIN, ROBOT_LEWAT = 15 * MIN, ROBOT_HAD = 8 * JAM;

    /** Ambil teks dari internet. Boleh ditukar dalam ujian. */
    interface Ambil { String teks(String url) throws IOException; }
    static Ambil ambil = Jaga::http;

    static final class Kod extends IOException {
        final int kod;
        Kod(int k) { super("HTTP " + k); kod = k; }
    }

    private Jaga() {}

    // ---------- simpanan ----------
    private static SharedPreferences simpan(Context c) { return c.getSharedPreferences("kg_jaga", Context.MODE_PRIVATE); }

    private static JSONObject baca(Context c, String k) {
        try { return new JSONObject(simpan(c).getString(k, "{}")); } catch (JSONException e) { return new JSONObject(); }
    }

    static synchronized void setRancangan(Context c, JSONObject r) {
        simpan(c).edit().putString("rancangan", r.toString()).commit();
        final JSONObject s = keadaan(c);
        // level yang dah dibuang: lupakan catatannya
        final JSONObject kena = s.optJSONObject("kena");
        if (kena != null) {
            for (Iterator<String> it = kena.keys(); it.hasNext(); ) if (cariHarga(r, it.next()) == null) it.remove();
        }
        if (!on(r, "henti")) { s.remove("henti"); NotificationManagerCompat.from(c).cancel("henti", 1); }
        tulis(c, s);
        pasang(c, System.currentTimeMillis());
    }

    static JSONObject keadaan(Context c) { return baca(c, "keadaan"); }
    private static void tulis(Context c, JSONObject s) { simpan(c).edit().putString("keadaan", s.toString()).commit(); }

    private static boolean on(JSONObject r, String k) { final JSONObject o = r.optJSONObject("on"); return o != null && o.optBoolean(k); }
    private static JSONArray senarai(JSONObject r, String k) { final JSONArray a = r.optJSONArray(k); return a == null ? new JSONArray() : a; }
    private static JSONObject cariHarga(JSONObject r, String id) {
        final JSONArray a = senarai(r, "harga");
        for (int i = 0; i < a.length(); i++) { final JSONObject o = a.optJSONObject(i); if (o != null && id.equals(o.optString("id"))) return o; }
        return null;
    }
    private static boolean sudah(JSONObject s, String id) { final JSONObject o = s.optJSONObject("sudah"); return o != null && o.has(id); }
    private static void tandaSudah(JSONObject s, String id, long kini) throws JSONException {
        JSONObject o = s.optJSONObject("sudah");
        if (o == null) s.put("sudah", o = new JSONObject());
        o.put(id, kini);
        for (Iterator<String> it = o.keys(); it.hasNext(); ) if (kini - o.optLong(it.next()) > 20 * 24 * JAM) it.remove();
    }

    // ---------- bila kerja seterusnya ----------
    private static boolean adaHarga(JSONObject r, JSONObject s) {
        final JSONArray a = senarai(r, "harga");
        final JSONObject kena = s.optJSONObject("kena");
        for (int i = 0; i < a.length(); i++) { final JSONObject o = a.optJSONObject(i); if (o != null && (kena == null || !kena.has(o.optString("id")))) return true; }
        return false;
    }

    /** Tetingkap market yang tengah buka, atau yang seterusnya; null kalau rancangan dah habis. */
    private static long[] tetingkap(JSONObject r, long kini) {
        final JSONArray a = senarai(r, "buka");
        for (int i = 0; i < a.length(); i++) { final JSONArray w = a.optJSONArray(i); if (w != null && w.optLong(1) > kini) return new long[] { w.optLong(0), w.optLong(1) }; }
        return null;
    }

    /** 0 = tiada apa nak ditunggu. */
    static long seterusnya(JSONObject r, JSONObject s, long kini) {
        long n = Long.MAX_VALUE;
        final JSONArray m = senarai(r, "masa");
        for (int i = 0; i < m.length(); i++) {
            final JSONObject o = m.optJSONObject(i);
            if (o == null || !on(r, o.optString("k")) || o.optLong("t") <= kini || sudah(s, o.optString("id"))) continue;
            n = Math.min(n, o.optLong("t"));
        }
        final long[] w = tetingkap(r, kini);
        final boolean harga = adaHarga(r, s);
        if (w != null && (harga || on(r, "henti"))) n = Math.min(n, w[0] > kini ? w[0] : kini + (harga ? MIN : 15 * MIN));
        if (on(r, "robot") || on(r, "henti")) {
            final JSONArray b = senarai(r, "robot");
            for (int i = 0; i < b.length(); i++) {
                final JSONObject o = b.optJSONObject(i);
                if (o == null || sudah(s, "robot" + o.optString("d"))) continue;
                final long t = o.optLong("t");
                if (kini >= t + ROBOT_HAD) continue;
                n = Math.min(n, kini < t ? t : kini + (kini < t + ROBOT_LEWAT ? MIN : 10 * MIN));
            }
        }
        return n == Long.MAX_VALUE ? 0 : n;
    }

    /** Pasang (atau batalkan) alarm untuk kerja seterusnya. */
    static void pasang(Context c, long kini) {
        final AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        final PendingIntent pi = PendingIntent.getBroadcast(c, 7, new Intent(c, JagaReceiver.class).setAction("app.kiraangold.android.JAGA"),
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        final long t = seterusnya(baca(c, "rancangan"), keadaan(c), kini);
        if (t == 0) { am.cancel(pi); return; }
        try {
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S || am.canScheduleExactAlarms()) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, pi);
            else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, pi);
        } catch (SecurityException e) {
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, pi);
        }
    }

    // ---------- kerja ----------
    static synchronized void jalan(Context c, long kini) {
        pasang(c, kini);   // kalau Android matikan kita di tengah jalan, alarm seterusnya dah ada
        final JSONObject r = baca(c, "rancangan"), s = keadaan(c);
        try {
            masa(c, r, s, kini);   // yang ikut jam dulu: tak perlukan internet
            tulis(c, s);
            final long[] w = tetingkap(r, kini);
            final boolean buka = w != null && w[0] <= kini, harga = adaHarga(r, s);
            final boolean henti = on(r, "henti") && buka && kini - s.optLong("hentiPada") >= 14 * MIN;
            if (buka && (harga || henti)) try { candle(c, r, s, kini, harga, henti); } catch (IOException | JSONException e) { Log.w(TAG, "candle " + e.getMessage()); }
            tulis(c, s);
            if (on(r, "robot") || on(r, "henti")) try { robot(c, r, s, kini); } catch (IOException | JSONException e) { Log.w(TAG, "robot " + e.getMessage()); }
        } catch (JSONException e) {
            Log.w(TAG, e);
        } finally {
            tulis(c, s);
            pasang(c, Math.max(kini, System.currentTimeMillis()));
        }
    }

    private static void masa(Context c, JSONObject r, JSONObject s, long kini) throws JSONException {
        final JSONArray m = senarai(r, "masa");
        for (int i = 0; i < m.length(); i++) {
            final JSONObject o = m.optJSONObject(i);
            if (o == null || o.optLong("t") > kini || o.optLong("x") <= kini) continue;
            final String k = o.optString("k"), id = o.optString("id");
            if (!on(r, k) || sudah(s, id)) continue;
            tandaSudah(s, id, kini);
            final long lagi = Math.max(1, Math.round((o.optLong("x") - kini) / (double) MIN));
            tunjuk(c, k, id, ("news".equals(k) ? "News merah " : "Market open ") + lagi + " minit lagi", o.optString("is"), k);
        }
    }

    /** Candle live dari laptop (fail dalam Drive). */
    static JSONObject live(JSONObject r, JSONObject s) throws IOException, JSONException {
        final String kunci = "&key=" + enc(r.optString("akey"));
        for (int cuba = 0; ; cuba++) {
            String id = s.optString("fail");
            if (id.isEmpty()) {
                final JSONArray f = new JSONObject(ambil.teks("https://www.googleapis.com/drive/v3/files?q="
                    + enc("'" + r.optString("fid") + "' in parents and name='" + FAIL + "' and trashed=false") + "&fields=files(id)" + kunci)).optJSONArray("files");
                if (f == null || f.length() == 0) throw new IOException("fail candle tiada");
                s.put("fail", id = f.getJSONObject(0).getString("id"));
            }
            try {
                return new JSONObject(ambil.teks("https://www.googleapis.com/drive/v3/files/" + enc(id) + "?alt=media" + kunci));
            } catch (Kod e) {
                if (e.kod != 404 || cuba > 0) throw e;
                s.remove("fail");
            }
        }
    }

    private static void candle(Context c, JSONObject r, JSONObject s, long kini, boolean harga, boolean henti) throws IOException, JSONException {
        final JSONArray C = live(r, s).getJSONArray("c"), akhir = C.getJSONArray(C.length() - 1);
        final long server = kini + beza(kini);
        if (harga) {
            final JSONArray L = senarai(r, "harga");
            JSONObject kena = s.optJSONObject("kena");
            if (kena == null) s.put("kena", kena = new JSONObject());
            for (int i = 0; i < L.length(); i++) {
                final JSONObject o = L.optJSONObject(i);
                if (o == null || kena.has(o.optString("id"))) continue;
                final long t = sampai(C, o);
                if (t == 0) continue;
                kena.put(o.optString("id"), new JSONObject().put("t", kini).put("ct", t));
                final boolean naik = o.optBoolean("naik");
                tunjuk(c, "harga", o.optString("id"), "Gold sampai " + duit(o.optDouble("l")),
                    (naik ? "Harga naik ke level kau." : "Harga turun ke level kau.") + " Sekarang " + duit(akhir.getDouble(4))
                        + (server - t * 1000 > 30 * MIN ? ". Kena pada candle " + jam(t) + " server" : ""), "harga");
            }
        }
        if (henti) {
            s.put("hentiPada", kini);
            final boolean mati = server - akhir.getLong(0) * 1000 > BASI;
            if (mati && !s.has("henti")) {
                s.put("henti", kini);
                tunjuk(c, "henti", "henti", "Laptop berhenti hantar candle", "Candle terakhir " + jam(akhir.getLong(0)) + " server. Semak laptop, internet dan MT5.", "henti");
            } else if (!mati && s.has("henti")) {
                s.remove("henti");
                tunjuk(c, "henti", "henti", "Laptop dah hidup balik", "Candle masuk semula. Harga " + duit(akhir.getDouble(4)) + ".", "henti");
            }
        }
    }

    /** Masa candle pertama yang sentuh level selepas level dibuat; 0 = belum. */
    static long sampai(JSONArray C, JSONObject o) throws JSONException {
        final double l = o.getDouble("l");
        final long ct = o.optLong("ct");
        final boolean naik = o.optBoolean("naik");
        for (int i = 0; i < C.length(); i++) {
            final JSONArray q = C.getJSONArray(i);
            final long t = q.getLong(0);
            if (t < ct) continue;
            final double v = q.getDouble(naik ? 2 : 3);
            // candle masa level dibuat: kira cuma kalau dia pergi lebih jauh lepas tu
            if (t == ct && (naik ? v <= o.optDouble("h") : v >= o.optDouble("lo"))) continue;
            if (naik ? v >= l : v <= l) return t;
        }
        return 0;
    }

    private static void robot(Context c, JSONObject r, JSONObject s, long kini) throws IOException, JSONException {
        final JSONArray b = senarai(r, "robot");
        for (int i = 0; i < b.length(); i++) {
            final JSONObject o = b.optJSONObject(i);
            if (o == null) continue;
            final String d = o.optString("d"), id = "robot" + d;
            final long t = o.optLong("t");
            if (kini < t || kini >= t + ROBOT_HAD || sudah(s, id)) continue;
            final double[] h = kiraan(ambil.teks("https://docs.google.com/spreadsheets/d/" + enc(r.optString("sid")) + "/gviz/tq?tqx=out:json&headers=1&sheet=Log%20EA"), d);
            if (h != null) {
                tandaSudah(s, id, kini);
                if (on(r, "robot")) tunjuk(c, "robot", "robot", "Beza hari ni " + String.format(Locale.US, "%.1f", bezaRobot(h[0], h[1])),
                    "High " + duit(h[0]) + " dan " + duit(h[1]) + ". Tekan untuk tengok gambar yang sama beza.", "robot|" + d);
            } else if (on(r, "henti") && kini >= t + ROBOT_LEWAT && !sudah(s, id + "lewat")) {
                tandaSudah(s, id + "lewat", kini);
                tunjuk(c, "henti", "robotlewat", "Robot belum hantar kiraan hari ni", "Dah lepas waktu biasa. Semak MT5 dan laptop.", "henti");
            }
        }
    }

    /** Dua High dari tab "Log EA" untuk tarikh d; null = belum ada. Baris paling bawah menang. */
    static double[] kiraan(String tx, String d) throws JSONException {
        final int a = tx.indexOf('{'), z = tx.lastIndexOf('}');
        if (a < 0 || z < a) throw new JSONException("Log EA bukan jadual");
        final JSONObject tb = new JSONObject(tx.substring(a, z + 1)).getJSONObject("table");
        final JSONArray cols = tb.getJSONArray("cols"), rows = tb.getJSONArray("rows");
        int it = -1, i1 = -1, i2 = -1;
        for (int i = 0; i < cols.length(); i++) {
            final String n = cols.getJSONObject(i).optString("label").trim();
            if (n.equals("Tarikh")) it = i; else if (n.equals("High_PO1")) i1 = i; else if (n.equals("High_PO2")) i2 = i;
        }
        if (it < 0 || i1 < 0 || i2 < 0) throw new JSONException("Log EA: kolum tiada");
        for (int i = rows.length() - 1; i >= 0; i--) {
            final JSONArray q = rows.getJSONObject(i).optJSONArray("c");
            if (q == null || !d.equals(tarikh(sel(q, it)))) continue;
            final double x = nombor(sel(q, i1)), y = nombor(sel(q, i2));
            if (x > 0 && y > 0) return new double[] { x, y };
        }
        return null;
    }

    private static Object sel(JSONArray q, int i) { final JSONObject o = q.optJSONObject(i); return o == null ? null : o.opt("v"); }
    private static double nombor(Object v) { return v instanceof Number ? ((Number) v).doubleValue() : 0; }
    private static final Pattern GV = Pattern.compile("^Date\\((\\d+),(\\d+),(\\d+)"), ISO = Pattern.compile("(\\d{4})[-./](\\d{2})[-./](\\d{2})");
    private static String tarikh(Object v) {
        final String x = String.valueOf(v);
        Matcher m = GV.matcher(x);
        if (m.find()) return String.format(Locale.US, "%s-%02d-%02d", m.group(1), Integer.parseInt(m.group(2)) + 1, Integer.parseInt(m.group(3)));
        m = ISO.matcher(x);
        return m.find() ? m.group(1) + "-" + m.group(2) + "-" + m.group(3) : "";
    }

    /** Sama dengan kolum Beza dalam Sheet "Kira Beza": bawah 10 didarab 10. */
    static double bezaRobot(double a, double b) { final double x = Math.round(Math.abs(a - b) * 100) / 100.0; return x < 10 ? x * 10 : x; }

    // ---------- bantuan ----------
    static long beza(long t) { return java.util.TimeZone.getTimeZone("Europe/Athens").getOffset(t); }   // masa server MT5
    private static String jam(long t) { return String.format(Locale.US, "%02d:%02d", t / 3600 % 24, t / 60 % 60); }
    private static String duit(double x) { return String.format(Locale.US, "%.2f", x); }
    private static String enc(String x) throws IOException { return URLEncoder.encode(x, "UTF-8"); }

    private static String http(String url) throws IOException {
        final HttpURLConnection k = (HttpURLConnection) new URL(url).openConnection();
        try {
            k.setConnectTimeout(9000);
            k.setReadTimeout(12000);
            k.setUseCaches(false);
            k.setRequestProperty("User-Agent", "KIRAAN-GOLD");
            final int kod = k.getResponseCode();
            if (kod != 200) throw new Kod(kod);
            final ByteArrayOutputStream out = new ByteArrayOutputStream();
            try (InputStream in = k.getInputStream()) {
                final byte[] b = new byte[16384];
                for (int n; (n = in.read(b)) > 0; ) { out.write(b, 0, n); if (out.size() > 4 << 20) throw new IOException("terlalu besar"); }
            }
            return new String(out.toByteArray(), StandardCharsets.UTF_8);
        } finally {
            k.disconnect();
        }
    }

    // ---------- notification ----------
    private static final String[][] SALURAN = {
        { "henti", "Laptop atau robot berhenti" }, { "robot", "Kiraan robot siap" }, { "news", "News merah USD" }, { "open", "Market nak open" }, { "harga", "Alert harga" } };
    // getaran lain-lain, supaya kau kenal tanpa tengok skrin
    private static final long[][] GETAR = { { 0, 500, 200, 500 }, { 0, 120, 90, 120 }, { 0, 250, 120, 250, 120, 250 }, { 0, 200 }, { 0, 180, 80, 180, 80, 180, 80, 600 } };

    static void saluran(Context c) {
        final NotificationManager nm = c.getSystemService(NotificationManager.class);
        final AudioAttributes at = new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION).build();
        for (int i = 0; i < SALURAN.length; i++) {
            final NotificationChannel ch = new NotificationChannel(SALURAN[i][0], SALURAN[i][1], NotificationManager.IMPORTANCE_HIGH);
            ch.enableVibration(true);
            ch.setVibrationPattern(GETAR[i]);
            ch.setSound(Settings.System.DEFAULT_NOTIFICATION_URI, at);
            ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            nm.createNotificationChannel(ch);
        }
    }

    static void tunjuk(Context c, String ch, String tag, String tajuk, String isi, String buka) {
        saluran(c);
        final Intent in = new Intent(c, MainActivity.class).setAction("app.kiraangold.android.BUKA." + tag).putExtra(BUKA, buka)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        final Notification n = new NotificationCompat.Builder(c, ch)
            .setSmallIcon(R.drawable.ic_notis).setColor(0xFFF0B93D).setContentTitle(tajuk).setContentText(isi)
            .setStyle(new NotificationCompat.BigTextStyle().bigText(isi)).setAutoCancel(true)
            .setPriority(NotificationCompat.PRIORITY_HIGH).setCategory("harga".equals(ch) ? NotificationCompat.CATEGORY_ALARM : NotificationCompat.CATEGORY_REMINDER)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setContentIntent(PendingIntent.getActivity(c, 0, in, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE)).build();
        try { NotificationManagerCompat.from(c).notify(tag, 1, n); } catch (SecurityException e) { Log.w(TAG, "tiada izin notification"); }
    }
}
