# Slot pose pet

Taruh gambar pose di folder ini (PNG atau WebP transparan, ukuran sama, satu gaya).
Aplikasi mendeteksi otomatis, **tanpa mengubah kode**.

Format nama berkas: `{pet}-{pose}.png` (atau `.webp`)

| pet | pose |
|---|---|
| `rubah`, `kelinci`, `kucing`, `pinguin` | `idle`, `senang`, `mikir`, `makan`, `tidur` |

Contoh: `rubah-senang.png`, `kucing-tidur.webp`.

Pose yang berkasnya belum ada memakai gambar dasar pet (`public/aset-asli/pet-*.png`)
dan ekspresinya dibuat lewat gerak (memantul, miring, kilau, ikon di atas kepala).
Pose berlaku untuk tahap menetas (Lv 2 sampai Lv 4); telur tetap memakai gambar telur.
