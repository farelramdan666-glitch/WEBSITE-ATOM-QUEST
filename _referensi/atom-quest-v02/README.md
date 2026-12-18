# Atom Quest v0.2 (prototipe web hibrida)

Buka `index.html` di browser (Chrome/Edge). Tidak perlu server atau instalasi.
Untuk uji PWA (bisa di-install, offline), jalankan server lokal: `python3 -m http.server 8000` lalu buka http://localhost:8000.

## Alur Siswa
Start → Pilih Karakter → Nama → Pilih Telur Pet → Beranda (ketuk telur 3x untuk menetas)
→ Materi 1–6 (baca konsep, cek pemahaman) → Lab Atom Builder → 3 Game → Kuis Akhir → unduh hasil (.json).

## Alur Guru
Start → "Masuk sebagai Guru" → buat PIN (4–8 angka, simpan kode pemulihan)
→ Kode Kelas (KKM, urutan materi, jumlah soal, gamifikasi on/off) → Rekap Nilai (impor .json siswa, analisis soal, ekspor CSV) → Bank Soal.
Catatan: PIN hanya pembatas akses di perangkat ini, bukan keamanan penuh (semua data di browser).

## Struktur
- index.html — shell (navbar, pet melayang, tab bawah HP)
- js/data.js — pet, materi, bank soal | js/core.js — state, XP, router, kode kelas
- js/pet.js — animasi dan perawatan pet | js/views.js — layar siswa | js/guru.js — mode guru
- css/app.css | sw.js + manifest.webmanifest — PWA | img/ — aset dari PDF desain

## Belum ada
Pet Shop (aksesori), suara/musik, Perangkat Ajar, server untuk kirim hasil otomatis.
