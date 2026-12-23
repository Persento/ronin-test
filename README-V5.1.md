# Jalan Ronin V5.1

## Menjalankan game

1. Ekstrak ZIP sepenuhnya. Pertahankan folder `assets` di sebelah `index.html`.
2. Di Windows buka `RUN-LOCAL.bat` atau buka `index.html` langsung di Chrome atau Edge dengan WebGL. Mode file lokal memakai salinan Three.js dan aset offline.
3. Untuk HP, sajikan isi folder melalui server web statis di jaringan tepercaya. Buka alamat server tersebut di browser HP. Misalnya, jika Python sudah tersedia, jalankan `python -m http.server 8000` dari folder hasil ekstraksi dan buka alamat IP lokal PC pada port 8000. Hentikan server dengan Ctrl+C setelah selesai.
4. Pilih Mulai lalu Bertarung. Perjalanan awal setiap gelombang berjalan otomatis. Kendali tempur aktif setelah ronin mencabut pedang.

Gunakan browser dan alamat yang sama untuk melanjutkan progres. Data file lokal dan server web dapat tersimpan terpisah. Preset Rendah, Sedang dan Tinggi tersedia di Pengaturan.

## Kontrol

| Aksi | Xbox standar | PC | Sentuh |
|---|---|---|---|
| Gerak | Stik kiri | WASD atau panah | Joystick |
| Kamera | Stik kanan | Otomatis | Otomatis |
| Kunci atau lepas | R3 | Q | Ketuk Kunci atau Lepas |
| Ganti musuh saat terkunci | D-pad kiri atau kanan | E | Geser tombol Lepas ke kiri atau kanan |
| Light / Heavy | RB / RT | J / L atau klik kiri / tengah | Light / Heavy |
| Tangkis atau tahan blok | LB | K atau klik kanan | Tangkis |
| Dodge | B | Spasi | Dodge |
| Finisher | X | F | Finish |
| Jeda | Menu | Esc | Ⅱ |

Saat terkunci, tahan arah samping untuk bergerak lurus sambil menghadap musuh. Lepas stik atau tombol lalu tekan lagi untuk mengambil arah kamera terbaru. Maju dan mundur mengikuti garis menuju target saat gerakan dimulai.

Di menu gunakan stik kiri atau D-pad. Gunakan kiri/kanan untuk tab atau volume, atas/bawah untuk baris, A untuk memilih, B untuk kembali. Pada preset, A membuka pilihan, atas/bawah menyorot, A menyimpan dan B membatalkan. Di toko pilih item untuk pratinjau, lalu pilih Beli & Pakai atau Pakai. Jika controller belum dikenali, tekan satu tombol dan pastikan perangkat terdeteksi sebagai gamepad standar.

Lihat [perubahan](CHANGELOG-V5.1.md) dan [hasil pengujian](TEST-V5.1.md).
