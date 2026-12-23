# Jalan Ronin v5

Semua jalur berikut relatif terhadap folder proyek. Semua aset visual dan suara game dibuat lewat kode. Foto dan video dalam paket referensi hanya dipakai sebagai acuan.

| Berkas | Fungsi |
|---|---|
| index.html | Game, konfigurasi, antarmuka, arena prosedural, shader dan fisika |
| assets/characters/ronin-v5.glb | Pemain aktif, 25 tulang. Mesh tubuh, katana dan saya dipisah. Jubah, topi dan bilah mendukung warna toko. |
| assets/animations/ronin-v5.glb | Delapan klip skeletal dan waktu marker dalam detik, termasuk blade_clear dan blade_seated. |
| AnimationLab/V5/Jalan-Ronin-V5.blend | Proyek Blender dengan delapan Action dan penanda pose |
| AnimationLab/V5/Jalan-Ronin-V5.glb | Model lengkap dengan animasi untuk impor terpisah |
| assets/characters/ronin.glb | Model v4, disimpan untuk kompatibilitas dan arsip |
| assets/characters/bandit.glb | Bandit dengan ikat kepala dan katana |
| assets/characters/archer.glb | Pemanah dengan busur dan tabung panah |
| assets/characters/samurai.glb | Samurai berzirah |
| assets/characters/boss.glb | Panglima bertanduk dengan pedang panjang |
| assets/animations/movement.glb | 16 klip gerak, termasuk empat arah dodge |
| assets/animations/combat.glb | 21 klip serangan, pertahanan, reaksi, jatuh dan bangkit |
| assets/animations/execution.glb | Lima pasang klip frontal, belakang, elite, panglima dan cadangan |
| assets/library.js | Pembaca GLB untuk struktur hasil ekspor game dan pemuatan cadangan |
| assets/pack.js | Salinan biner sepuluh GLB untuk file lokal dan kegagalan jaringan |
| assets/audio/synth.js | Sintesis Web Audio, angin, langkah, senjata, perkusi dan isyarat menu |
| assets/textures/soft.js | Tekstur gradien radial Canvas untuk cahaya dan bayangan |
| assets/source/forge.cjs | Generator v4 yang dipertahankan. Jalankan pada salinan kerja karena akan menulis ulang aset dan pack.js versi lama. |
| assets/ASSET-MANIFEST.md | Salinan daftar aset ini |

Ketergantungan grafis menggunakan Three.js r160 dengan salinan lokal dan tautan CDN yang dipatok. Fisika menggunakan Cannon.js 0.6.2 dari versi sebelumnya. Keduanya disertakan di index.html beserta keterangan lisensi MIT. Tidak ada dependensi WASM. Pemain v5 memakai Blender 4.5.3 LTS. Empat karakter lawan dan animasi combat berasal dari pipeline v4. Penanda serta sumber gerakan v5 dijelaskan di AnimationLab/V5/README.md.

Klip memakai nama tulang yang sama pada semua model. Marker disimpan pada extras.markers setiap animasi aksi. Game memakai gerak in-place, perpindahan dari controller, penyesuaian pijakan dan penyelarasan posisi saat eksekusi. Bidang pemisah rendah poligon berada di sabuk. Versi Rendah memakai animasi kematian dan membatasi efek darah. Berkas GLB disediakan untuk pemakaian terpisah. Impor ke Unity atau Godot belum diuji.
