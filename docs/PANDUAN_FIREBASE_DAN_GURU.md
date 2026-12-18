# Panduan Setup Firebase, Deploy Hosting, & Mode Guru — ATOM QUEST

## A. Langkah Membuat Project Firebase (Gratis / Spark Plan)

1. **Buat Project di Firebase Console**
   - Buka https://console.firebase.google.com/ dan klik **Add project** (Tambahkan project).
   - Beri nama project, misalnya `atom-quest-kimia`, lalu lanjutkan hingga selesai.

2. **Aktifkan Authentication (Email/Password)**
   - Di menu kiri, pilih **Build → Authentication → Get started**.
   - Pada tab **Sign-in method**, klik **Email/Password**, aktifkan (**Enable**), lalu klik **Save**.
   - **Tambah akun Guru:** buka tab **Users → Add user**, masukkan email & password guru (contoh: `guru@sekolah.sch.id`). **Salin UID** akun guru tersebut.

3. **Aktifkan Firestore Database & Daftarkan UID Guru**
   - Pilih **Build → Firestore Database → Create database**.
   - Pilih lokasi terdekat (misal `asia-southeast2` / Jakarta), mulai dalam **Production mode**.
   - **Daftarkan UID Guru (wajib, diisi manual):**
     - Di tab **Data**, klik **Start collection** → beri ID koleksi `guru`.
     - Pada **Document ID**, tempel **UID guru** yang disalin pada langkah 2.
     - Tambahkan field `nama` (string, misal `"Ibu Sari"`) dan `email` (string), lalu **Save**.
     - *Catatan keamanan:* Hanya UID yang ada di koleksi `guru/{uid}` yang diizinkan masuk ke Mode Guru.

4. **Pasang Firestore Security Rules**
   - Buka tab **Rules** di Firestore Database, lalu salin seluruh isi file [`firestore.rules`](../firestore.rules) ke editor Rules dan klik **Publish** (atau deploy via CLI `firebase deploy --only firestore:rules`).

5. **Ambil & Tempel Konfigurasi Web App**
   - Klik ikon gerigi (**Project settings**) → bagian **Your apps** → klik ikon Web (`</>`).
   - Daftarkan app dengan nama `atom-quest-web` (centang juga Firebase Hosting jika ingin).
   - Salin objek `firebaseConfig` (`apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`).
   - Tempelkan ke file **`src/firebase/config.ts`** pada variabel `firebaseConfig`:
     ```ts
     export const firebaseConfig = {
       apiKey: "AIza...",
       authDomain: "atom-quest-kimia.firebaseapp.com",
       projectId: "atom-quest-kimia",
       storageBucket: "atom-quest-kimia.firebasestorage.app",
       messagingSenderId: "1234567890",
       appId: "1:1234567890:web:abc...",
     };
     ```

---

## B. Deploy ke Firebase Hosting

1. Build aplikasi produksi:
   ```bash
   npm run build
   ```
   (Hasil build berada di folder `dist/` sesuai konfigurasi `firebase.json`.)
2. Install Firebase CLI (jika belum ada) dan login:
   ```bash
   npm install -g firebase-tools
   firebase login
   ```
3. Hubungkan folder project dengan project Firebase Anda:
   ```bash
   firebase use --add
   ```
   (Pilih project `atom-quest-kimia` yang baru dibuat.)
4. Deploy Hosting & Security Rules:
   ```bash
   firebase deploy --only hosting,firestore:rules
   ```
5. Selesai! URL live aplikasi (`https://<project-id>.web.app`) siap dibagikan ke siswa dan guru.

---

## C. Panduan Singkat untuk Guru

1. **Masuk ke Dashboard Guru**
   - Di halaman awal Atom Quest, klik tautan kecil **"Masuk sebagai Guru"** di bawah tombol **START**.
   - Login dengan email & password yang sudah didaftarkan di Firebase Authentication + koleksi `guru`.
2. **Membuat Kelas & Membagikan Kode**
   - Buka menu **Kelas**, isi nama kelas (mis. `X IPA 1`) dan kode kelas (mis. `XIPA1`), lalu klik **Buat Kelas**.
   - Salin **Kode Kelas** dan bagikan kepada siswa beserta nomor absen masing-masing.
   - Siswa masuk lewat tombol **START → Masuk Siswa** menggunakan **Kode Kelas + Nomor Absen + PIN 6 digit** pilihan mereka sendiri.
3. **Jika Siswa Lupa PIN**
   - Pemilik project membuka **Firebase Console → Authentication → Users**, cari email siswa (`siswa_<KODE>_<ABSEN>@atomquest.local`), lalu **Delete user**.
   - Siswa kemudian mendaftar ulang dengan Kode Kelas & Nomor Absen yang sama serta PIN baru; data nilai/progres di Firestore tetap dapat ditautkan.
4. **Mengatur KKM, Timer, & Kunci Materi/Kuis**
   - Buka menu **Pengaturan**: ubah KKM (default `70`), batas percobaan (`0` = bebas), timer per soal, materi/kuis yang dibuka atau dikunci, serta tulis **Pengumuman Kelas**.
5. **Memantau Nilai, Progres, Analisis Soal, & Remedial**
   - **Beranda:** ringkasan jumlah siswa, rata-rata nilai, ketuntasan, dan daftar siswa di bawah KKM.
   - **Nilai:** tabel lengkap Q1–Q6 + Evaluasi Akhir + tombol **Unduh CSV** (dapat langsung dibuka di Microsoft Excel / Google Sheets).
   - **Progres:** cek bab materi & eksperimen lab yang sudah diselesaikan serta waktu terakhir aktif.
   - **Detail Siswa:** lihat riwayat percobaan per soal (✓/✗) dan tulis **Catatan Umpan Balik** yang akan muncul di akun siswa.
   - **Analisis Soal & Bank Soal:** lihat soal tersulit, tambah/edit/nonaktifkan soal kuis.
   - **Remedial:** berikan **+1 Percobaan Tambahan** bagi siswa di bawah KKM jika batas percobaan diaktifkan.
