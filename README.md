# KIRAAN GOLD — App Android

App Android sebenar untuk KIRAAN GOLD (dibina dengan [Capacitor](https://capacitorjs.com), MIT, percuma).
Web app dalam folder `www/` dibalut jadi APK — tiada bar URL, tiada ikon splash Android,
butang back native (popup "Keluar?" → **Ya** terus tutup app).

## Download APK
Pergi ke **Releases** repo ni → ambil `KIRAAN-GOLD.apk` paling atas → buka dari phone → Install.
APK baru boleh install terus atas yang lama (kunci tandatangan sama, data kekal).

## Macam mana APK dibina
Setiap kali ada perubahan dalam branch `android-app`, GitHub Actions (`.github/workflows/build-apk.yml`)
build APK secara automatik (lebih kurang 5–8 minit) dan terbitkan ke Releases.
Boleh juga tekan **Actions → Build APK KIRAAN GOLD → Run workflow**.

## Struktur
- `www/` — web app KIRAAN GOLD (sama macam versi Netlify)
- `android/` — projek Android (tema gelap, splash tanpa ikon, ikon app, kunci tandatangan)
- `capacitor.config.json` — tetapan app (ID: `app.kiraangold.android`)

> Kunci tandatangan (`android/app/kiraan-release.jks`) ada dalam repo supaya build automatik boleh jalan.
> Sebab tu repo ni lebih selamat dijadikan **private** (Settings → Change visibility).
