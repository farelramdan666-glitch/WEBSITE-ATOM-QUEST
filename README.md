# Atom Quest: Petualangan Struktur Atom

Media pembelajaran Kimia interaktif (SMA kelas X, Fase E — sasaran SMAN 1 Maospati) berbasis web dengan pendekatan *game-based learning*, simulasi laboratorium virtual, dan *virtual pet*.

## Alur Akses & Fitur Utama
- **Beranda Publik (`/`)**: informasi materi, tujuan pembelajaran, fitur terkunci sebelum login, tautan Pengembang, dan dua pilihan masuk via akun **Google**: **Masuk sebagai Siswa** dan **Masuk sebagai Guru**.
- **Alur Wajib Siswa**: Login Google → Verifikasi Kode Kelas + Nomor Absen (unik per kelas) → Pilih Karakter → Nama Panggilan & Pilih Pet → Beranda Pembelajaran (`WebShell`).
- **Mode Guru (`/guru`)**: hanya dapat diakses oleh akun Google yang email-nya terdaftar pada koleksi Firestore `guruTerdaftar`. Guru membuat kelas (nama kelas, KKM, kode unik), melihat rekap siswa (absen, nama, progres materi, skor kuis & evaluasi akhir, ekspor CSV), mengelola soal, remedial, dan catatan.
- **Fitur Belajar**: 6 materi berurutan (Mode Bertahap & Materi Lengkap), Laboratorium Virtual, 3 mini-game, Kuis & Evaluasi Akhir berwaktu, dan Pet Pendamping.

## Cara Menjalankan (Jangan dibuka lewat `file://`)
Login Google membutuhkan server HTTP (`http://localhost` atau HTTPS).

```bash
# Pengembangan (Vite dev server di http://localhost:5173)
npm install
npm run dev      # di Windows PowerShell: npm.cmd run dev

# Build produksi (hasil di folder dist/)
npm run build
```

## Menghubungkan Firebase (.env)
1. Buat project di [Firebase Console](https://console.firebase.google.com/).
2. Buka **Authentication → Sign-in method**, aktifkan provider **Google**.
3. Di **Project settings → Your apps → Web**, salin konfigurasi aplikasi Web.
4. Salin berkas **`.env.example`** menjadi **`.env`** di root proyek, lalu isi semua variabel `VITE_FIREBASE_*` (jangan commit `.env` ke Git).
5. Pastikan `localhost` (dan domain hosting jika di-deploy) ada di **Authentication → Settings → Authorized domains**.
6. Buka **Firestore Database**, buat database, lalu deploy atau tempel isi **`firestore.rules`** ke tab **Rules**.

## Menambah Email Guru ke Daftar Putih (`guruTerdaftar`)
Hanya pemilik project melalui Firebase Console yang bisa mengelola daftar guru:
1. Buka **Firebase Console → Firestore Database → Data**.
2. Klik **Start collection** (atau buka koleksi) dengan ID tepat **`guruTerdaftar`**.
3. Klik **Add document**:
   - **Document ID**: isi email Google guru dalam **huruf kecil semua**, contoh `namaguru@belajar.id`.
   - Tambahkan field:
     - `nama` *(string)*: nama tampilan guru (opsional), misalnya `"Bu Rina"`
     - `aktif` *(boolean)*: `true`
4. Klik **Save**. Email tersebut kini dapat masuk lewat **Masuk sebagai Guru** menggunakan akun Google-nya. Untuk mencabut akses tanpa menghapus dokumen, ubah `aktif` menjadi `false`.

## Uji Aturan Keamanan Firestore (`firestore.rules`)
Skenario uji otomatis tersedia di `tests/firestore-rules.test.mjs` (memerlukan Firebase CLI & Java untuk emulator):
```bash
firebase emulators:exec --only firestore "node tests/firestore-rules.test.mjs"
```
