package app.kiraangold.android;

import static org.junit.Assert.*;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationManager;
import android.content.Context;
import android.service.notification.StatusBarNotification;
import androidx.test.core.app.ApplicationProvider;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.annotation.Config;
import org.robolectric.shadow.api.Shadow;
import org.robolectric.shadows.ShadowAlarmManager;

@RunWith(RobolectricTestRunner.class)
@Config(sdk = 34, application = android.app.Application.class)
public class JagaTest {

    static final long MIN = 60000L;
    Context c;
    long kini;
    JSONArray C;
    String log;
    boolean putus;
    List<String> minta = new ArrayList<>();

    @Before public void mula() throws Exception {
        c = ApplicationProvider.getApplicationContext();
        kini = System.currentTimeMillis() / MIN * MIN;
        C = new JSONArray();
        candle(-30, 3600, 3602, 3598, 3601);
        candle(-15, 3601, 3603, 3599, 3600);
        log = "x({\"table\":{\"cols\":[{\"label\":\"Tarikh\"},{\"label\":\"High_PO1\"},{\"label\":\"High_PO2\"}],\"rows\":[]}});";
        Jaga.ambil = url -> {
            minta.add(url);
            if (putus) throw new IOException("putus");
            if (url.contains("docs.google.com")) return log;
            if (url.contains("files?q=")) return "{\"files\":[{\"id\":\"F1\"}]}";
            return "{\"t\":1,\"c\":" + C + "}";
        };
    }

    void candle(long minit, double o, double h, double l, double q) throws Exception {
        C.put(new JSONArray().put((kini + minit * MIN + Jaga.beza(kini)) / 1000).put(o).put(h).put(l).put(q));
    }
    JSONObject rancang(String on) throws Exception {
        final JSONObject o = new JSONObject();
        for (String k : on.split(",")) o.put(k, true);
        return new JSONObject().put("on", o).put("buka", new JSONArray().put(new JSONArray().put(kini - 60 * MIN).put(kini + 600 * MIN)));
    }
    List<String> tajuk() {
        final List<String> t = new ArrayList<>();
        for (StatusBarNotification n : c.getSystemService(NotificationManager.class).getActiveNotifications()) t.add(n.getNotification().extras.getString(Notification.EXTRA_TITLE));
        return t;
    }
    void kosong() { c.getSystemService(NotificationManager.class).cancelAll(); }
    long alarm() { final ShadowAlarmManager m = Shadow.extract(c.getSystemService(Context.ALARM_SERVICE)); final ShadowAlarmManager.ScheduledAlarm a = m.peekNextScheduledAlarm(); return a == null ? 0 : a.getTriggerAtMs(); }
    JSONObject level(String id, double l, boolean naik) throws Exception {
        final JSONArray z = C.getJSONArray(C.length() - 1);
        return new JSONObject().put("id", id).put("l", l).put("naik", naik).put("ct", z.getLong(0)).put("h", z.getDouble(2)).put("lo", z.getDouble(3));
    }

    @Test public void newsDanOpenIkutMasa() throws Exception {
        final long x = kini + 30 * MIN;
        final JSONObject r = rancang("news").put("buka", new JSONArray()).put("masa", new JSONArray()
            .put(new JSONObject().put("id", "n1").put("k", "news").put("t", kini).put("x", x).put("is", "NFP"))
            .put(new JSONObject().put("id", "o1").put("k", "open").put("t", kini).put("x", x).put("is", "Open"))
            .put(new JSONObject().put("id", "n2").put("k", "news").put("t", kini + 90 * MIN).put("x", kini + 120 * MIN).put("is", "CPI")));
        Jaga.setRancangan(c, r);
        Jaga.jalan(c, kini);
        assertEquals(List.of("News merah 30 minit lagi"), tajuk());   // open dimatikan
        assertEquals(kini + 90 * MIN, alarm());
        assertTrue(minta.isEmpty());
        kosong(); Jaga.jalan(c, kini + MIN);
        assertTrue(tajuk().isEmpty());                                // tak berulang
        Jaga.jalan(c, kini + 130 * MIN);
        assertTrue(tajuk().isEmpty());                                // dah terlepas: senyap
        assertEquals(0, Jaga.seterusnya(r, Jaga.keadaan(c), kini + 130 * MIN));
    }

    @Test public void laptopBerhentiSekaliDanHidupBalik() throws Exception {
        Jaga.setRancangan(c, rancang("henti"));
        Jaga.jalan(c, kini);
        assertTrue(tajuk().isEmpty());
        putus = true; Jaga.jalan(c, kini + 30 * MIN);
        assertTrue("phone tiada internet bukan laptop mati", tajuk().isEmpty());
        putus = false; Jaga.jalan(c, kini + 45 * MIN);
        assertEquals(List.of("Laptop berhenti hantar candle"), tajuk());
        kosong(); Jaga.jalan(c, kini + 60 * MIN);
        assertTrue(tajuk().isEmpty());
        candle(60, 3600, 3601, 3599, 3600); Jaga.jalan(c, kini + 75 * MIN);
        assertEquals(List.of("Laptop dah hidup balik"), tajuk());
    }

    @Test public void marketTutupSenyap() throws Exception {
        final JSONObject r = rancang("henti").put("buka", new JSONArray().put(new JSONArray().put(kini + 300 * MIN).put(kini + 900 * MIN)));
        Jaga.setRancangan(c, r);
        Jaga.jalan(c, kini + 100 * MIN);
        assertTrue(tajuk().isEmpty());
        assertTrue(minta.isEmpty());
        assertEquals(kini + 300 * MIN, alarm());
    }

    @Test public void hargaNaikDanTurun() throws Exception {
        // 3603 dah disentuh candle semasa SEBELUM level dibuat: jangan bunyi
        final JSONObject r = rancang("x").put("harga", new JSONArray().put(level("a", 3602.5, true)).put(level("b", 3590, false)));
        Jaga.setRancangan(c, r);
        Jaga.jalan(c, kini);
        assertTrue(tajuk().isEmpty());
        assertEquals(kini + MIN, Jaga.seterusnya(r, Jaga.keadaan(c), kini));
        candle(0, 3600, 3602.6, 3595, 3600); Jaga.jalan(c, kini + MIN);
        assertEquals(List.of("Gold sampai 3602.50"), tajuk());
        kosong(); candle(15, 3600, 3601, 3589.9, 3595); Jaga.jalan(c, kini + 16 * MIN);
        assertEquals(List.of("Gold sampai 3590.00"), tajuk());
        kosong(); Jaga.jalan(c, kini + 17 * MIN);
        assertTrue(tajuk().isEmpty());
        assertEquals(2, Jaga.keadaan(c).getJSONObject("kena").length());
        assertEquals(0, Jaga.seterusnya(r, Jaga.keadaan(c), kini + 17 * MIN));
        Jaga.setRancangan(c, rancang("x"));
        assertEquals(0, Jaga.keadaan(c).getJSONObject("kena").length());
    }

    @Test public void candleSamaPergiLebihJauh() throws Exception {
        final JSONObject a = level("a", 3605, true);
        C.getJSONArray(1).put(2, 3605.2);
        assertTrue(Jaga.sampai(C, a) > 0);
    }

    @Test public void robotSiapDanLewat() throws Exception {
        final JSONObject r = rancang("robot,henti").put("buka", new JSONArray()).put("robot", new JSONArray().put(new JSONObject().put("d", "2026-12-31").put("t", kini)));
        Jaga.setRancangan(c, r);
        Jaga.jalan(c, kini);
        assertTrue(tajuk().isEmpty());
        assertEquals(kini + MIN, Jaga.seterusnya(r, Jaga.keadaan(c), kini));
        Jaga.jalan(c, kini + 15 * MIN); Jaga.jalan(c, kini + 25 * MIN);
        assertEquals(List.of("Robot belum hantar kiraan hari ni"), tajuk());
        kosong();
        log = log.replace("\"rows\":[]", "\"rows\":[{\"c\":[{\"v\":\"2026-12-30\"},{\"v\":1},{\"v\":2}]},{\"c\":[{\"v\":\"2026-12-31\"},{\"v\":3567.84},{\"v\":3558.5}]}]");
        Jaga.jalan(c, kini + 35 * MIN);
        assertEquals(List.of("Beza hari ni 93.4"), tajuk());
        kosong(); Jaga.jalan(c, kini + 45 * MIN);
        assertTrue(tajuk().isEmpty());
        assertEquals(0, Jaga.seterusnya(r, Jaga.keadaan(c), kini + 45 * MIN));
    }

    @Test public void tarikhJenisDateDanFormulaBeza() throws Exception {
        final String t = log.replace("\"rows\":[]", "\"rows\":[{\"c\":[{\"v\":\"Date(2026,11,22)\"},{\"v\":3597.26},{\"v\":3585.95}]}]");
        final double[] h = Jaga.kiraan(t, "2026-12-22");
        assertEquals(11.31, Jaga.bezaRobot(h[0], h[1]), 1e-9);
        assertNull(Jaga.kiraan(t, "2026-12-23"));
    }

    @Test public void failLiveDitukar() throws Exception {
        final Jaga.Ambil asal = Jaga.ambil;
        Jaga.ambil = u -> { if (u.contains("LAMA")) throw new Jaga.Kod(404); return asal.teks(u); };
        final JSONObject s = new JSONObject().put("fail", "LAMA");
        assertEquals(2, Jaga.live(new JSONObject(), s).getJSONArray("c").length());
        assertEquals("F1", s.getString("fail"));
    }
}
