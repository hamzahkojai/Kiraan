# Sumber ikon 3D KIRAAN GOLD
Semua ikon, ikon app dan animasi pembuka dirender sendiri dalam Blender (`pip install bpy shapely pillow`, Python 3.13).
1. `ikon.py 288 56 <nama,...> out/f` dan `ikon2.py`: ikon dalam app
2. `hero3.py penuh | lapis | pusing | tajuk`: ikon app dan bahagian animasi
3. `atlas.py`: jadikan `www/i3/ikon.webp` + `www/ikon3d.css` (jangan sunting css tu dengan tangan, ubah `ikon3d.tpl.css`)
4. `sprait.py`: aset animasi + HTML dari `splash.tpl.html`; `logo.py`: ikon app lama + `logo-mark*.png` (logo dalam app)
5. Ikon app sekarang (syiling atas oren): `contoh.py B 768 48` kemudian `logo_syiling.py`. Jangan jalankan `logo.py` penuh, ia menindih ikon ni dengan yang lama.
   Bila icon app ditukar: guna nama fail `ikon_*` yang baru dan nama alias baru dalam AndroidManifest.xml. Phone boleh simpan icon lama ikut nama.
Laluan fail dalam skrip merujuk /home/claude, tukar ikut tempat kerja.
