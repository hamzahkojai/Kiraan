package app.kiraanbacktest.android;

import android.graphics.Bitmap;
import android.graphics.Rect;
import android.os.Handler;
import android.os.Looper;
import android.util.Base64;
import android.view.PixelCopy;
import android.view.View;
import android.view.Window;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.ByteArrayOutputStream;

/**
 * Tangkap sebahagian skrin app sendiri (contoh: chart TradingView), sebab isi iframe
 * tak boleh dibaca dari JavaScript. Kawasan x, y, w, h dalam piksel CSS; vw = innerWidth.
 * Hanya tetingkap app ini yang ditangkap, bukan skrin app lain, jadi tiada izin diperlukan.
 */
@CapacitorPlugin(name = "Skrin")
public class SkrinPlugin extends Plugin {

    @PluginMethod
    public void tangkap(final PluginCall call) {
        final double x = call.getDouble("x", 0d);
        final double y = call.getDouble("y", 0d);
        final double w = call.getDouble("w", 0d);
        final double h = call.getDouble("h", 0d);
        final double vw = call.getDouble("vw", 0d);
        if (w < 1 || h < 1 || vw < 1) {
            call.reject("Kawasan tak sah");
            return;
        }
        getActivity().runOnUiThread(() -> {
            try {
                final View web = getBridge().getWebView();
                final Window win = getActivity().getWindow();
                final int[] at = new int[2];
                web.getLocationInWindow(at);
                final int left = at[0] + web.getPaddingLeft();
                final int top = at[1] + web.getPaddingTop();
                final double k = (web.getWidth() - web.getPaddingLeft() - web.getPaddingRight()) / vw;
                final Rect r = new Rect(
                    left + (int) Math.round(x * k),
                    top + (int) Math.round(y * k),
                    left + (int) Math.round((x + w) * k),
                    top + (int) Math.round((y + h) * k)
                );
                final View decor = win.getDecorView();
                if (!r.intersect(0, 0, decor.getWidth(), decor.getHeight()) || r.isEmpty()) {
                    call.reject("Kawasan di luar skrin");
                    return;
                }
                final Bitmap bmp = Bitmap.createBitmap(r.width(), r.height(), Bitmap.Config.ARGB_8888);
                PixelCopy.request(win, r, bmp, result -> {
                    if (result != PixelCopy.SUCCESS) {
                        bmp.recycle();
                        call.reject("Tangkapan gagal (" + result + ")");
                        return;
                    }
                    new Thread(() -> hantar(call, bmp)).start();
                }, new Handler(Looper.getMainLooper()));
            } catch (Exception e) {
                call.reject("Tangkapan gagal: " + e.getMessage());
            }
        });
    }

    private void hantar(PluginCall call, Bitmap bmp) {
        try {
            final ByteArrayOutputStream out = new ByteArrayOutputStream();
            bmp.compress(Bitmap.CompressFormat.PNG, 100, out);
            final JSObject o = new JSObject();
            o.put("data", Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP));
            o.put("w", bmp.getWidth());
            o.put("h", bmp.getHeight());
            call.resolve(o);
        } catch (Throwable e) {
            call.reject("Tangkapan gagal: " + e.getMessage());
        } finally {
            bmp.recycle();
        }
    }
}
