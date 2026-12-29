package app.kiraangold.android;

import android.graphics.Color;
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
        super.onCreate(savedInstanceState);
        // Bar status & navigasi gelap/lutsinar dengan ikon cerah (sesuai tema Soft Gelap)
        EdgeToEdge.enable(this,
            SystemBarStyle.dark(Color.TRANSPARENT),
            SystemBarStyle.dark(Color.parseColor("#0B0E0D")));
    }
}
