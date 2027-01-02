# KIRAAN BACKTEST

App baru: Kiraan Gold + Backtest Gold dalam satu. https://hamzahkojai.github.io/Kiraan/kiraan-backtest/

Dua app asal (`../kiraan-gold/`, APK di branch `android-app`, dan repo Backtest) **cuma dibaca**. Jangan ubah mereka dari sini.

## Susunan
- `index.html` + `app.js`: cangkerang. Dua iframe (`kiraan/`, `replay/`), tukar skrin, butang back, pasang app, update.
- `kiraan/`, `replay/`, `sw.js`: **dijana**. Jangan edit dengan tangan.
- `alat/tambah/`: kod sambungan. `pra.js` asingkan simpanan (awalan `kbt_k_` dan `kbt_r_`), `kiraan-tambah.*` butang Replay, `replay-tambah.*` beza ikut Sheet, senarai hari sama beza, panel chart ikut.
- `alat/bina.py`: salin dua app asal dan tampal sambungan. Berhenti dengan ralat kalau app asal dah berubah di tempat yang ditampal.

## Kelancaran Replay
Chart cuma pegang 3000 ke 6000 candle sekitar replay (`w0` = indeks `bars[]` untuk candle pertama dalam chart), sebab Lightweight Charts proses semula semua titik setiap candle baru. Kedudukan logik chart = indeks `bars[]` - `w0`; guna `pandang()` untuk simpan atau pulihkan pandangan. Tarik ke belakang = candle lama ditambah sendiri.

`kiraan/` mesti dimuat oleh `app.js`, bukan `src` dalam `index.html`: kalau iframe siap dulu daripada `window.KBT`, semua butang Replay mati.

## Panel atas Replay
Dari Kiraan, gambar MT5 yang tengah dibuka dibawa sekali (`KBX.gmb`) dan duduk di atas chart; butang Candle/Gambar keluar bila candle tarikh tu ada (data bermula 5 Jul 2018). Anak panah ikut galeri asal, dan langkau gambar yang terlalu dekat dengan hari replay. Dari "Hari sama beza", panel mula dengan candle.

## Rupa skrin Replay
`alat/tambah/replay-ui.*`: bar atas cuma tunjuk floating (tekan atau tarik ke bawah = akaun, harga, beza, tarikh), SL/TP/lot dalam satu kad yang keluar bila tekan nombor lot. Elemen asal dialihkan, id kekal. Ikon 3D dijana oleh `alat/ikon3d/ikon.py` jadi `ikon-replay.webp`; jangan sunting gambar tu dengan tangan.

## Warna chart
`alat/tambah/warna.*` (Replay > Lagi > Warna background dan candle): background, candle naik, candle turun. Asal hitam pekat. Disimpan dalam `kbt_warna` milik cangkerang, jadi chart market dalam Kiraan ikut sekali. Apa-apa lukisan baru atas chart mesti boleh dibaca pada background cerah (`KBW.cerah()`).

## Keluarkan versi baru
1. Ubah `alat/tambah/` atau `alat/bina.py`, naikkan `alat/VERSI`.
2. `python3 alat/bina.py <folder repo Backtest>` (kemas kini dari Kiraan Gold / Backtest Gold pun guna arahan sama).
3. Push ke `main`. Nama cache ikut kandungan, jadi update sampai sendiri.

## Peraturan
- Tiada intai: beza disorok sampai candle kiraan tutup (10:15; 12:15 untuk musim sejuk sejak 2026), hari dalam senarai mesti tamat (D sampai D+2) sebelum hari replay, dan panel ikut dipotong pada awal hari replay.
- Sync online (Apps Script) dimatikan supaya data tak bercampur dengan app Kiraan Gold. Pindah data guna Export/Import.
- API key Google tak disimpan dalam kod. Kosong = app baca yang pernah diisi dalam Kiraan Gold web di phone sama.

## APK Android
Branch `android-backtest` (pakej `app.kiraanbacktest.android`, tag `backtest-v1.0.N`, tak pernah jadi "latest"). Push ke branch tu = bina APK dari folder ni dalam `main`. Jadi: merge ke `main` dulu, lepas tu push ke `android-backtest`.
Plugin Capacitor cuma menjawab bingkai utama; `pra.js` pinjam jambatan cangkerang untuk dua iframe.
