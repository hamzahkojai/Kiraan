# KIRAAN VOL 75 — App Android

App Android sebenar untuk KIRAAN VOL 75 (dibina dengan [Capacitor](https://capacitorjs.com), MIT, percuma).
Web app dalam folder `www/` dibalut jadi APK — tiada bar URL, tiada ikon splash Android,
butang back native (popup "Keluar?" → **Ya** terus tutup app).

## Download APK
Pergi ke **Releases** repo ni → cari tag `vol75-…` paling atas, ambil `KIRAAN-VOL75.apk` → buka dari phone → Install.
APK baru boleh install terus atas yang lama (kunci tandatangan sama, data kekal).

## Macam mana APK dibina
Setiap kali ada perubahan dalam branch `android-vol75`, GitHub Actions (`.github/workflows/build-apk-vol75.yml`)
build APK secara automatik (lebih kurang 5–8 minit) dan terbitkan ke Releases.
Boleh juga tekan **Actions → Build APK KIRAAN VOL 75 → Run workflow**.

## Struktur
- `www/` — web app KIRAAN VOL 75 (sama macam folder `kiraan-vol75/` dalam branch `main`)
- `android/` — projek Android (tema gelap, splash tanpa ikon, ikon app, kunci tandatangan)
- `capacitor.config.json` — tetapan app (ID: `app.kiraanvol75.android`)

> Kunci tandatangan (`android/app/kiraan-release.jks`) ada dalam repo supaya build automatik boleh jalan.
> Sebab tu repo ni lebih selamat dijadikan **private** (Settings → Change visibility).
