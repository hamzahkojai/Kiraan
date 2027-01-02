package app.kiraangold.android;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.PowerManager;
import android.util.Log;

/** Dikejutkan oleh alarm Jaga, dan selepas phone restart, app dikemas kini, atau jam phone ditukar (alarm lama hilang). */
public class JagaReceiver extends BroadcastReceiver {

    @Override
    public void onReceive(Context ctx, Intent intent) {
        final Context c = ctx.getApplicationContext();
        final PendingResult siap = goAsync();
        final PowerManager pm = (PowerManager) c.getSystemService(Context.POWER_SERVICE);
        final PowerManager.WakeLock wl = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "kiraangold:jaga");
        wl.acquire(50000);
        new Thread(() -> {
            try {
                Jaga.jalan(c, System.currentTimeMillis());
            } catch (RuntimeException e) {
                Log.e("KGJaga", "jalan", e);
            } finally {
                if (wl.isHeld()) wl.release();
                if (siap != null) siap.finish();
            }
        }, "kg-jaga").start();
    }
}
