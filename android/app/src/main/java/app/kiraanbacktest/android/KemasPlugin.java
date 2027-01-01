package app.kiraanbacktest.android;

import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.provider.Settings;
import androidx.activity.result.ActivityResult;
import androidx.core.content.FileProvider;
import androidx.core.content.pm.PackageInfoCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Locale;

/**
 * Update app dari dalam app: muat turun APK terbitan rasmi (Releases repo ini sahaja), semak, lalu buka pemasang Android.
 * Android sendiri menolak APK yang tak ditandatangani dengan kunci yang sama, dan tetap minta pengguna tekan "Update".
 */
@CapacitorPlugin(name = "Kemas")
public class KemasPlugin extends Plugin {

    private static final String ASAL = "https://github.com/hamzahkojai/Kiraan/";
    private static final long HAD = 80L * 1024 * 1024;

    private volatile int giliran = 0;
    private volatile HttpURLConnection talian;
    private volatile File sedia;

    private File folder() {
        return new File(getContext().getCacheDir(), "kemas");
    }

    private PackageInfo diri() throws PackageManager.NameNotFoundException {
        return getContext().getPackageManager().getPackageInfo(getContext().getPackageName(), 0);
    }

    @PluginMethod
    public void info(PluginCall call) {
        try {
            final PackageInfo p = diri();
            final JSObject o = new JSObject();
            o.put("versi", p.versionName);
            o.put("kod", PackageInfoCompat.getLongVersionCode(p));
            call.resolve(o);
        } catch (Exception e) {
            call.reject("Versi tak dapat dibaca");
        }
    }

    // ---------- izin "Install unknown apps" untuk app ini ----------
    private JSObject statusIzin() {
        final JSObject o = new JSObject();
        o.put("ok", getContext().getPackageManager().canRequestPackageInstalls());
        return o;
    }

    @PluginMethod
    public void izin(PluginCall call) {
        call.resolve(statusIzin());
    }

    @PluginMethod
    public void bukaIzin(PluginCall call) {
        try {
            startActivityForResult(
                call,
                new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getContext().getPackageName())),
                "balikIzin"
            );
        } catch (ActivityNotFoundException e) {
            call.reject("Tetapan izin tak dapat dibuka");
        }
    }

    @ActivityCallback
    private void balikIzin(PluginCall call, ActivityResult result) {
        if (call != null) call.resolve(statusIzin());
    }

    // ---------- rangkaian ----------
    private HttpURLConnection sambung(String url) throws IOException {
        if (url == null || !url.startsWith(ASAL)) throw new IOException("Alamat tak dibenarkan");
        final HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(20000);
        c.setReadTimeout(30000);
        c.setUseCaches(false);
        c.setRequestProperty("User-Agent", "KIRAAN-BACKTEST");
        final int kod = c.getResponseCode();
        if (kod != 200) {
            c.disconnect();
            throw new IOException("Server jawab " + kod);
        }
        return c;
    }

    @PluginMethod
    public void teks(final PluginCall call) {
        final String url = call.getString("url");
        new Thread(() -> {
            HttpURLConnection c = null;
            try {
                c = sambung(url);
                final ByteArrayOutputStream out = new ByteArrayOutputStream();
                try (InputStream in = c.getInputStream()) {
                    final byte[] b = new byte[16384];
                    int n;
                    while ((n = in.read(b)) > 0 && out.size() < 1024 * 1024) out.write(b, 0, n);
                }
                final JSObject o = new JSObject();
                o.put("teks", new String(out.toByteArray(), StandardCharsets.UTF_8));
                call.resolve(o);
            } catch (Exception e) {
                call.reject(mesej(e));
            } finally {
                if (c != null) c.disconnect();
            }
        }).start();
    }

    @PluginMethod
    public void muat(final PluginCall call) {
        final String url = call.getString("url");
        final String versi = call.getString("versi", "");
        final String sha = call.getString("sha", "");
        if (versi == null || !versi.matches("[0-9.]{1,20}")) {
            call.reject("Versi tak sah");
            return;
        }
        final int g = ++giliran;
        sedia = null;
        new Thread(() -> {
            final File apk = new File(folder(), "KIRAAN-BACKTEST-" + versi + ".apk");
            final File separuh = new File(folder(), "separuh-" + g + ".tmp");
            try {
                final File[] lama = folder().listFiles();
                if (lama != null) for (File f : lama) if (!f.equals(apk)) f.delete();
                if (!folder().isDirectory() && !folder().mkdirs()) throw new IOException("Storan tak dapat dibuka");
                if (!apk.exists() || !sah(apk, sha)) {
                    apk.delete();
                    turun(url, separuh, g);
                    if (g != giliran) throw new IOException("Dibatalkan");
                    if (!sah(separuh, sha)) throw new IOException("Fail update rosak. Cuba lagi.");
                    if (!separuh.renameTo(apk)) throw new IOException("Fail update tak dapat disimpan");
                }
                if (g != giliran) throw new IOException("Dibatalkan");
                sedia = apk;
                final JSObject o = new JSObject();
                o.put("saiz", apk.length());
                call.resolve(o);
            } catch (Exception e) {
                call.reject(mesej(e));
            } finally {
                separuh.delete();
            }
        }).start();
    }

    private void turun(String url, File ke, int g) throws IOException {
        final HttpURLConnection c = sambung(url);
        talian = c;
        try (InputStream in = c.getInputStream(); FileOutputStream out = new FileOutputStream(ke)) {
            final long jumlah = c.getContentLengthLong();
            final byte[] b = new byte[65536];
            long dapat = 0, lapor = 0;
            int n;
            while ((n = in.read(b)) > 0) {
                if (g != giliran) return;
                out.write(b, 0, n);
                dapat += n;
                if (dapat > HAD) throw new IOException("Fail terlalu besar");
                final long kini = System.currentTimeMillis();
                if (kini - lapor > 120) {
                    lapor = kini;
                    maju(dapat, jumlah);
                }
            }
            if (jumlah > 0 && dapat != jumlah) throw new IOException("Muat turun terputus, sambungan lemah");
            maju(dapat, jumlah);
        } finally {
            talian = null;
            c.disconnect();
        }
    }

    private void maju(long dapat, long jumlah) {
        final JSObject o = new JSObject();
        o.put("dapat", dapat);
        o.put("jumlah", jumlah);
        notifyListeners("maju", o);
    }

    /** Cap jari sama (kalau GitHub bagi), app yang sama, dan versi lebih baru dari yang tengah dipakai. */
    private boolean sah(File f, String sha) throws Exception {
        if (sha != null && !sha.isEmpty()) {
            final MessageDigest d = MessageDigest.getInstance("SHA-256");
            try (InputStream in = new java.io.FileInputStream(f)) {
                final byte[] b = new byte[65536];
                int n;
                while ((n = in.read(b)) > 0) d.update(b, 0, n);
            }
            final StringBuilder s = new StringBuilder();
            for (byte x : d.digest()) s.append(String.format(Locale.ROOT, "%02x", x));
            if (!s.toString().equalsIgnoreCase(sha)) return false;
        }
        final PackageInfo p = getContext().getPackageManager().getPackageArchiveInfo(f.getPath(), 0);
        return p != null
            && getContext().getPackageName().equals(p.packageName)
            && PackageInfoCompat.getLongVersionCode(p) > PackageInfoCompat.getLongVersionCode(diri());
    }

    @PluginMethod
    public void batal(PluginCall call) {
        giliran++;
        final HttpURLConnection c = talian;
        if (c != null) new Thread(c::disconnect).start();
        call.resolve();
    }

    @PluginMethod
    public void pasang(PluginCall call) {
        final File f = sedia;
        if (f == null || !f.exists()) {
            call.reject("Fail update dah tiada. Cuba lagi.");
            return;
        }
        try {
            final Uri u = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", f);
            final Intent i = new Intent(Intent.ACTION_VIEW);
            i.setDataAndType(u, "application/vnd.android.package-archive");
            i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            getActivity().startActivity(i);
            call.resolve();
        } catch (Exception e) {
            call.reject("Pemasang Android tak dapat dibuka");
        }
    }

    private static String mesej(Exception e) {
        if (e instanceof java.net.UnknownHostException || e instanceof java.net.SocketException || e instanceof java.net.SocketTimeoutException) return "Sambungan internet terputus";
        return e.getMessage() == null ? "Ralat tak dijangka" : e.getMessage();
    }
}
