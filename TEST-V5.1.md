# Pengujian Jalan Ronin V5.1

Pengujian memakai Chrome headless dengan WebGL perangkat lunak. Skrip pengujian berada di workspace pengembangan dalam `checks/v51`. Skrip tidak dimuat game.

| Pemeriksaan | Hasil |
|---|---|
| Klip dan root motion | Lulus. Urutan Idle → Walk → WalkToRun → Run → RunToIdle → Unsheathe → CombatReady. Pergeseran maju lokal pinggul selama pengujian perjalanan kurang dari 0,000002 unit. |
| Katana | Lulus. Parent mesh sesuai pemilik saat draw. Setelah blade_clear katana mengikuti HandR. Setelah blade_seated katana kembali ke Sheath. Saat kelompok terakhir dikosongkan di uji terkontrol, Sheathe dilanjutkan Idle. |
| Lock-on | Lulus. Empat arah diuji masing-masing 600 langkah simulasi 5 ms dengan kamera dan target bergerak. Deviasi melintang di bawah 0,00001 unit pada lintasan bebas. Pergantian target, kematian target, dan pelepasan manual diuji. |
| Navigasi gamepad | Lulus. Menu utama, toko, empat tab termasuk lokasi, pratinjau, pengaturan, dropdown A/B, volume, tutorial, jeda, hasil kalah dan Endless. Diuji juga drift kecil, tahan tab, jeda input, pemulihan fokus dan isolasi tombol serangan saat jeda. |
| Kontrol permainan | Lulus. R3, RB, RT, LB dan B diperiksa melalui simulasi Gamepad API standar. Trek kaki arah tersedia. Keyboard, klik mouse dan sentuhan diuji di browser. |
| Penyimpanan grafis | Lulus. Tinggi, Sedang, Rendah tersimpan. Rendah masih terpilih setelah reload. |
| Tampilan | Simulasi desktop 1280×720, portrait 390×844 dan landscape 844×390. Pengujian tambahan di halaman asli tanpa probe memakai desktop 1050×640 serta layar sentuh landscape 844×390. |
| Pemuatan | Lulus lewat file lokal dengan pack.js dan server HTTP lokal dengan GLB langsung, akses HTTPS eksternal diblokir saat pengujian. |

`test.cjs` menjalankan simulasi terkontrol dengan waktu dan kondisi musuh yang diatur. `live.cjs` menjalankan halaman game asli. Pengujian ini belum mencakup Xbox fisik, HP fisik, seluruh gelombang dalam satu permainan penuh, atau penilaian subjektif setiap frame. Batas arena dan benturan dapat membatasi lintasan pemain.
