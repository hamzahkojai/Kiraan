package app.kiraangold.android;

import android.app.ActivityManager;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.drawable.Drawable;
import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import androidx.activity.SystemBarStyle;
import androidx.core.splashscreen.SplashScreen;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // Splash Android 12+: latar gelap, ikon lutsinar (lihat res/values*/styles.xml)
        SplashScreen.installSplashScreen(this);
        registerPlugin(SkrinPlugin.class); // tangkap chart semasa untuk gambar banding (mesti sebelum super.onCreate)
        registerPlugin(KemasPlugin.class); // update app dari dalam app
        registerPlugin(NotisPlugin.class); // notification, termasuk masa app tertutup (Jaga.java)
        super.onCreate(savedInstanceState);
        ikonRecents();
        // Bar status & navigasi gelap/lutsinar dengan ikon cerah (sesuai tema Soft Gelap)
        EdgeToEdge.enable(this,
            SystemBarStyle.dark(Color.TRANSPARENT),
            SystemBarStyle.dark(Color.parseColor("#0B0E0D")));
    }

    /** Skrin Recents: beri icon terus dari app, supaya tak ikut salinan lama yang disimpan phone */
    @SuppressWarnings("deprecation")
    private void ikonRecents() {
        final Drawable d = getDrawable(R.drawable.ikon_syiling);
        if (d == null) return;
        // Launcher hanya baca gambar bitmap di sini (icon resource diabaikan)
        final Bitmap b = Bitmap.createBitmap(192, 192, Bitmap.Config.ARGB_8888);
        d.setBounds(0, 0, 192, 192);
        d.draw(new Canvas(b));
        setTaskDescription(new ActivityManager.TaskDescription(getString(R.string.app_name), b));
    }
}
