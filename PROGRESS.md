# PROGRESS — ATOM QUEST

## Tahap 0: Menjalankan Project Awal (PROMPT 0) — SELESAI
- **Backup awal:** `.backups/stage-0-initial` (dan backup selesai tahap: `.backups/stage-0-done`).
- **Struktur & Teknologi:**
  - Stack: React 19 + TypeScript + Vite 7 + Tailwind CSS v4 (`@tailwindcss/vite`) + `lucide-react` + `@fontsource-variable/fredoka` & `@fontsource-variable/nunito` + `vite-plugin-singlefile`.
  - Modul aktif:
    - `src/core/`: `store.tsx`, `storage.ts`, `router.ts` (hash routing), `audio.ts` (Web Audio synthesizer), `gamification.ts`, `types.ts`.
    - `src/data/`: `materi.ts` (6 bab), `soal.ts` (42 soal: PG, B/S, Isian, Jodoh), `unsur.ts` (118 unsur), `tujuan.ts` (6 tujuan), `petItems.ts`, `lencana.ts`.
    - `src/pages/`: `Intro.tsx` (Start, Loading, Onboarding, End), `Home.tsx` (Dashboard), `Info.tsx` (Petunjuk, Tujuan, Profil), `Materi.tsx`, `Lab.tsx`, `Kuis.tsx`, `PetPage.tsx`.
    - `src/labs/`: `PeriodikLab.tsx`, `Rutherford.tsx`, `AtomBuilder.tsx`, `FlameTest.tsx`.
    - `src/games/`: `Game1.tsx`, `Game2.tsx`, `Game3.tsx`.
    - `src/materi/`: `widgets1.tsx`, `widgets2.tsx`.
    - `src/components/`: `ui.tsx`, `BohrDiagram.tsx`, `PeriodicTable.tsx`, `QuestionView.tsx`, `art/` (`AtomLogo.tsx`, `Backdrop.tsx`, `Characters.tsx`, `Mascot.tsx`, `Pets.tsx`).
- **Temuan & Perbaikan PROMPT 0:**
  - Folder `src/` dan `public/` awalnya berada di parent directory di luar workspace `New folder/`; sudah disalin ke dalam project agar Vite berjalan mandiri.
  - Dependensi terpasang (`npm install`), build produksi sukses (`vite build`).
  - Menghapus 15 file legacy tidak terpakai yang menimbulkan error TypeScript `TS6133` sehingga `tsc --noEmit` bersih tanpa error.
  - Uji browser (`http://localhost:5173`): 0 console error, 0 failed network request. Semua alur berjalan: Start -> Loading -> Onboarding -> Dashboard -> Petunjuk -> Tujuan -> Materi 1 (hingga menetas) -> Lab (Periodik, E1–E3, Game 1–3) -> Kuis 1 -> Pet (Status, Shop, Inventori).
- **Yang belum ada dibanding rancangan / prompt berikutnya:**
  - Belum memakai aset PNG asli dari desain (`aset-asli/`), masih SVG buatan (`Characters.tsx`, `Pets.tsx`, `Mascot.tsx`, `AtomLogo.tsx`).
  - Belum menggunakan stage 16:9 terukur & posisi persen sesuai PDF `MMI TITUT` (PROMPT 1).
  - Belum ada UI 3D/glass melayang, animasi parallax/tilt, dan peta petualangan materi (PROMPT 2).
  - Konten materi & kuis masih versi lama (belum disesuaikan urutan PDF, belum ada perbaikan teks Mekanika Kuantum, kunci Q1–Q6, evaluasi 10 soal, Lv 1–4 pet) (PROMPT 3).
  - Belum ada Mode Guru & integrasi Firebase Auth + Firestore (PROMPT 4).

## Tahap 1: Aset Asli & Layout Panggung 16:9 (PROMPT 1) — SELESAI (Build & Typecheck Terverifikasi)
- **Backup:** `.backups/stage-1-done.zip`
- **Aset yang dipasang di `public/aset-asli/`:**
  - Karakter: `cowok-full.png`, `cewek-full.png`, `cowok-lompat.png`, `cewek-lompat.png`, `cowok-avatar.png` (crop dari `cowok-full.png`), `cewek-avatar.png` (dibuat dari `cewek-full.png`).
  - Telur: `telur-rubah.png`, `telur-kelinci.png`, `telur-kucing.png`, `telur-pinguin.png`.
  - Pet: `pet-rubah.png`, `pet-kelinci.png`, `pet-kucing.png`, `pet-pinguin.png`.
  - Tombol asli: `btn-start.png`, `btn-exit.png`, `btn-pilih.png`, `btn-kiri.png`, `btn-kanan.png`, `btn-home.png`, `btn-setting.png`, `btn-gear.png`.
  - Tombol pengganti sementara (gaya senada PNG transparan, siap diganti ekspor Canva/Figma): `btn-profil.png`, `btn-pet.png`, `btn-shop.png`.
  - Aksesori pet: masih memakai layer SVG di `src/components/art/Pets.tsx` (belum ada PNG terpisah di folder aset).
  - Lainnya: `atom.png`, `background.png`, `bg-lab.png`.
- **Implementasi:**
  - Panggung `16:9` terukur (`src/components/Stage16x9.tsx`) dengan unit `cqw` dan responsif untuk HP portrait (`stage-responsive`).
  - START (`Intro.tsx`): posisi persen judul (50,12), EXIT (90,10), cowok x=17, atom (48,42), cewek x=81, START (49,78).
  - PILIH KARAKTER (`Intro.tsx`): 3 keadaan (awal cowok x=37 & cewek x=60; klik cowok membesar 1.3x di x=40 & cewek pudar 0.5 di x=59 + PILIH di 19,88; klik cewek di x=57 & cowok pudar di x=33 + PILIH di 80,84) dengan transisi halus 500ms.
  - NAMA (`Intro.tsx`): karakter di x=22, 3 bubble dialog di kanan (x 33–94, y 13–63), input nama di (62,74), panah lanjut di (91,88).
  - PILIH PET (`Intro.tsx`): karosel 3 telur (x=26, 50, 74), panah (10,59) dan (90,59), PILIH (50,90).
  - DASHBOARD (`Home.tsx`): header atas, 6 menu 3×2, maskot kucing kanan bawah tidak menutupi menu.
  - Perbaikan overflow kartu Pet Shop & tombol `Pasang`/`Lepas` Inventori di `PetPage.tsx`.
- **Status Uji:** `npx tsc --noEmit` & `vite build` lulus (0 error). Verifikasi visual browser tertunda karena Chrome `DevToolsActivePort` belum aktif setelah restart server.

## Tahap 2: UI Interaktif, Animasi, & Rasa 3D (PROMPT 2) — SELESAI (Build & Typecheck Terverifikasi)
- **Backup:** `.backups/stage-2-done.zip`
- **Peningkatan Utama:**
  - **Dashboard Bola Kaca 3D (`src/pages/Home.tsx`):** 6 menu diubah menjadi bola kaca melayang (`.orb-menu` + bayangan lantai) berikon besar (`BookOpen`, `Target`, `Atom`, `FlaskConical`, `CircleHelp`, `PawPrint`) tetap dalam susunan 3×2, dilengkapi `Tilt3D` mengikuti kursor.
  - **Peta Petualangan Materi & Visual Tanpa Bingkai (`src/pages/Materi.tsx`, `src/components/MateriVisual.tsx`):** Menu materi tampil sebagai peta petualangan 6 titik terhubung jalur SVG (`terkunci`/`berjalan`/`selesai`). Halaman penjelasan materi menampilkan model/ilustrasi besar tanpa bingkai di kiri dan satu panel kaca lembut (`.glass-soft`) di kanan.
  - **Kurangi Kotak-dalam-Kotak (`ui.tsx`, `Info.tsx`, `Lab.tsx`, `Kuis.tsx`, `PetPage.tsx`):** Panel dalam memakai `.glass-soft` atau permukaan transparan lembut tanpa border ganda.
  - **Tombol 3D & Kilau:** Aset tombol (`.btn-asset`) dan tombol CSS (`.btn`) memiliki bayangan bawah, hover naik `-4px` & skala `1.05`, tekan gepeng, kilau menyapu, dan bunyi klik.
  - **Gerak & Reaksi:**
    - Karakter bernapas pelan (`.animate-breathe`) dan loncat saat diklik (`interactive` -> pose lompat).
    - Pet bernapas/bergoyang, memantul saat diklik, dan memunculkan hati naik saat diberi makan di `PetPage.tsx`.
    - Telur bergoyang saat dipilih dan animasi menetas (getar → retak SVG → konfeti + pet muncul) di `CelebrationLayer`.
    - Maskot menampilkan tips berkala lewat bubble dan dapat diklik.
    - Paralaks latar/karakter/tombol di `Stage16x9`, `Tilt3D` CSS perspective, elektron benar-benar mengorbit di `AtomLogo.tsx`, transisi halaman zoom/fade 300ms, `prefers-reduced-motion`, dan tombol `MuteButton` di semua halaman.
- **Status Uji:** `npx tsc --noEmit` & `vite build` lulus (0 error).

## Tahap 3: Perbaikan Konten Kimia & Kuis (PROMPT 3) — SELESAI (Build & Typecheck Terverifikasi)
- **Backup:** `.backups/stage-3-done.zip`
- **Perbaikan Konten:**
  - Urutan materi di `src/data/materi.ts` diselaraskan mengikuti PDF: (1) Perkembangan model atom, (2) Partikel penyusun atom, (3) Lambang unsur, ion, isotop/isobar/isoton, (4) Konfigurasi elektron, (5) Sistem periodik unsur, (6) Sifat keperiodikan unsur.
  - 6 Tujuan Pembelajaran di `src/data/tujuan.ts` disesuaikan persis dengan PDF halaman 11.
  - Slide Mekanika Kuantum pada Materi 1 diperbarui menjadi teks Schrödinger, Heisenberg, de Broglie, peluang, dan orbital.
  - Tabel periodik dibangun dari data `src/data/unsur.json` (118 unsur: Z=3 `Li`, Z=81 `Tl`, Z=113 `Nh`, Z=115 `Mc`, Z=117 `Ts`, Z=118 `Og`).
  - Semua gambar berwatermark Canva diganti dengan SVG/CSS buatan sendiri di `src/components/MateriVisual.tsx` dan `PeriodicTable.tsx`.
  - Notasi atom ditulis dengan superskrip/subskrip Unicode & komponen `<Notasi />` (tanpa kode LaTeX mentah).
  - Ejaan diperbaiki (`Keperiodikan`, `Ionisasi`, `7 elektron valensi`), Petunjuk menyebut `6 tujuan pembelajaran`, Evaluasi Akhir diubah menjadi `10 soal`.
  - Kunci kuis diselaraskan di `src/data/soal.ts`: Q1=C, Q2=A, Q3=C, Q4=C, Q5=B, dan Q6 tentang sifat keperiodikan unsur (ditambah widget interaktif `KeperiodikanWidget` di Materi 6).
  - Tahap Pet diperbarui: `Lv 1 · Telur`, `Lv 2 · Tahap Tumbuh 1`, `Lv 3 · Tahap Tumbuh 2`, `Lv 4 · Tahap Tumbuh 3`.
- **Status Uji:** `npx tsc --noEmit` & `vite build` lulus (0 error).

## Tahap 4: Mode Guru & Integrasi Firebase (PROMPT 4) — SELESAI (Konfigurasi Firebase Siap Diisi)
- **Backup:** `.backups/stage-4-done.zip`
- **Firebase & Offline Persistence:**
  - Dependensi `firebase` terpasang.
  - Template konfigurasi kosong di `src/firebase/config.ts` (`isFirebaseConfigured` mendeteksi otomatis apakah sudah diisi).
  - `src/firebase/client.ts`: inisialisasi Auth & Firestore dengan `persistentLocalCache` (`persistentMultipleTabManager`) agar sinkron saat online & tetap jalan offline.
  - `src/firebase/auth.ts`:
    - Login Guru (`email + password`) dengan verifikasi wajib dokumen `guru/{uid}` di Firestore (jika tidak terdaftar, otomatis signOut & ditolak).
    - Login/Daftar Siswa (`kodeKelas + nomor absen + PIN 6 digit`) dipetakan ke akun email internal (`siswa_<KODE>_<ABSEN>@atomquest.local`), menangani akun belum ada → onboarding, akun sudah ada → muat progres, dan pesan lupa PIN.
  - `src/firebase/firestore.ts`: sinkronisasi `kelas/{kodeKelas}/siswa/{uid}`, `percobaan/{id}`, `catatan/{uid}`, `soal/{id}`, serta operasi kelas guru.
  - `firestore.rules` & `firebase.json`: Security Rules ketat (siswa hanya baca/tulis data sendiri; `percobaan` append-only tidak bisa diubah/dihapus siswa; guru hanya akses kelas miliknya; `guru/{uid}` read-only).
- **Mode Guru (9 Menu Lengkap di `src/pages/GuruDashboard.tsx`):**
  - Beranda, Kelas, Nilai (+ ekspor CSV/Excel), Progres, Detail Siswa (+ riwayat percobaan & catatan umpan balik), Analisis Soal, Bank Soal (CRUD + aktif/nonaktif), Pengaturan (KKM, batas percobaan, timer, buka/kunci materi & kuis, pengumuman), dan Remedial (+1 percobaan tambahan).
  - Proteksi route `/guru` di `src/App.tsx`: siswa atau pengguna tanpa UID koleksi `guru` langsung dialihkan keluar.
- **Panduan:** `docs/PANDUAN_FIREBASE_DAN_GURU.md`.
- **Status Uji:** `npx tsc --noEmit` & `vite build` lulus (0 error).

## Tahap 5: Pengecekan Akhir & Persiapan Deploy (PROMPT 5) — BUILD & KODE SIAP, UJI BROWSER TERTUNDA
- **Backup:** `.backups/stage-5-done.zip`
- **Yang sudah diverifikasi:**
  - `npx tsc --noEmit` & `npm run build` (`vite build`) lulus tanpa error (`dist/index.html`, `dist/aset-asli/`).
  - Seluruh 118 unsur di `src/data/unsur.json` valid (`Li`, `Tl`, `Nh`, `Mc`, `Ts`, `Og`).
  - Seluruh path aset `/aset-asli/...` yang direferensikan di kode tersedia di `public/aset-asli/` dan tersalin ke `dist/aset-asli/`.
  - `firebase.json` dan `firestore.rules` siap deploy ke Firebase Hosting & Firestore.
  - Panduan lengkap setup Firebase, deploy, dan panduan singkat guru tersedia di `docs/PANDUAN_FIREBASE_DAN_GURU.md`.
- **Yang BELUM teruji di browser pada tahap akhir:**
  - Uji interaktif browser pada `http://localhost:5173` (untuk perubahan PROMPT 1–5 di ukuran laptop & HP serta uji integrasi live Firebase Auth/Firestore) **belum dijalankan** karena subagent browser terhenti dengan error `PERMISSION_DENIED (403): Verify your account to continue`, dan konfigurasi `src/firebase/config.ts` masih kosong.

---

## Migrasi ke Tampilan Web Hibrida (`Rancangan_Perbaikan_Atom_Quest_Web.md`) — SELESAI (Build & Typecheck Terverifikasi)
- **Backup sebelum migrasi:** `.backups/before-hybrid-web.zip`
- **Referensi v0.2:** diekstrak ke `_referensi/atom-quest-v02/` (diabaikan pada Vite watch).
- **Tahap 0 (Audit):** Pemetaan SPA React + Hash Router, daftar halaman `Stage16x9` vs `AppShell`, state `localStorage`, audio WebAudio sintetis, serta rekomendasi **Opsi A** (satu kerangka persisten).
- **Tahap 1 — Kerangka Web (`src/components/WebShell.tsx`, `src/components/FloatingPet.tsx`, `src/core/petActions.ts`, `src/components/ui.tsx`, `src/App.tsx`):**
  - Navbar tetap (`sticky top-0`, 68px desktop / 60px HP): logo + teks "Atom Quest" (`<720px` teks tersembunyi), 6 tautan menu (`Beranda`, `Materi`, `Laboratorium`, `Game`, `Kuis`, `Pet`), chip `Lv + bar XP`, chip koin emas, tombol suara (`MuteButton`), serta menu dropdown avatar (`Profil`, `Pengaturan`, `Petunjuk`, `Tujuan Pembelajaran`, `Keluar` — menutup dengan `Esc` / klik luar).
  - Tab bawah 5 item untuk `<1024px` / HP (`Beranda`, `Materi`, `Lab`, `Kuis`, `Pet`).
  - Wadah konten `#view` (`max-w-[1180px]`), `AppShell` dengan breadcrumb sederhana + fokus aksesibilitas pada `<h1 data-page-title>` saat navigasi rute.
  - Halaman terkunci (`/materi/:id`, `/kuis/:id`) menampilkan `LockedView` yang jelas (bukan redirect diam / layar kosong).
  - Rute `/game` menampilkan `GameMenu` (`src/pages/Lab.tsx`).
  - `FloatingPet` persisten di kanan bawah (`92px` desktop, `70px` HP di atas tab bawah), tersembunyi di `/home`, `/pet*`, dan `/lab*`/`/game*` saat HP, memakai `usePetActions()` yang sama dengan `PetPage.tsx`, serta bereaksi (lompat/hati/bintang/getar) lewat `QuestionView` & `store.tsx`.
- **Tahap 2 — Beranda (`src/pages/Home.tsx`):**
  - Hero berlatar `bg-lab.png` dengan overlay gradasi putih, karakter + pet/telur interaktif + bubble ucapan, tombol utama glossy 3D **Mulai Belajar / Lanjutkan Belajar**, tombol sekunder **Lihat peta materi**.
  - Peta Petualangan 6 titik (selesai/sedang/terkunci; bisa digeser horizontal di HP) + 3 kartu fitur (`Laboratorium`, `Game`, `Kuis`).
  - Kartu **Misi hari ini** dan **Lencana** di kolom kanan.
- **Tahap 3 — Layar Merek Responsif (`src/pages/Intro.tsx`):**
  - `StartPage` responsif tanpa scroll horizontal & tanpa pesan "putar layar"; tombol **EXIT dihapus** dari Start; tetap mempertahankan tombol suara, START, pill sambutan, dan "Masuk sebagai Guru".
  - `OnboardingPage` (Pilih Karakter, Input Nama, Pilih Telur Pet — tetap 4 pet: rubah, kelinci, kucing, pinguin) responsif pada lebar layar sempit.
- **Tahap 4 & 5 — Halaman Lain, Mode Guru, & PWA (`src/index.css`, `src/pages/Info.tsx`, `src/pages/PetPage.tsx`, `src/pages/GuruDashboard.tsx`, `public/manifest.webmanifest`, `public/sw.js`):**
  - Teks dasar HP dipertahankan `16px`, kartu putih bersih (`.glass-soft`), `prefers-reduced-motion` aktif.
  - Penambahan opsi guru **"Aktifkan Gamifikasi"** di `PengaturanKelas` (`src/firebase/firestore.ts`, `GuruDashboard.tsx`) untuk menyembunyikan chip XP/koin, Pet Melayang, Misi/Lencana, dan Pet Page/Shop jika dimatikan.
  - Penambahan dukungan PWA (`public/manifest.webmanifest`, `public/sw.js`, `public/icons/icon-192.png`, `public/icons/icon-512.png`).
- **Backup selesai migrasi:** `.backups/hybrid-web-done.zip`.
- **Status Uji:**
  - `npx tsc --noEmit` lulus (0 error) dan `vite build` lulus (`dist/index.html 1,652.66 kB`, 2219 modul).
  - Dev server berjalan di `http://localhost:5173/`.
  - Uji interaktif browser untuk layout web hibrida (lebar 360/390/768/1024/1440 px) belum dijalankan lewat subagent browser, siap diuji langsung di tab browser.

---

## Revisi Menyeluruh — Tahap 1: Alur Akses, Login Google (+ Mode Demo), Kode Kelas, & Onboarding Ketat — SELESAI
- **Berkas baru:** `firebase-config.js` (placeholder konfigurasi Firebase), `src/demo/demoMode.ts` (modul Mode Demo terpisah, kode valid `DEMO-2026`).
- **Berkas diperbarui:** `src/core/types.ts`, `src/core/storage.ts`, `src/core/gamification.ts`, `src/core/store.tsx`, `src/firebase/config.ts`, `src/firebase/auth.ts`, `src/firebase/firestore.ts`, `firestore.rules`, `src/pages/Intro.tsx`, `src/pages/Info.tsx`, `src/components/WebShell.tsx`, `src/App.tsx`, `tsconfig.json`, `README.md`.
- **Hasil utama:**
  - Layar `/` diubah menjadi **Beranda Publik** (fitur belajar tampil terkunci sampai login, tombol resmi Google + spanduk Mode Demo, ringkasan 6 materi & tujuan, tautan Pengembang & Mode Guru; Start splash & EXIT dihapus).
  - PIN 6 digit & *"Belajar mandiri tanpa kode kelas"* dihapus; diganti **Login Google** (`signInWithPopup` + fallback redirect) atau **Mode Demo** → **Verifikasi Kode Kelas** (`DEMO-2026` di demo, rate limit 5x salah jeda 15 detik) + **Nomor Absen** angka (`1–999`) → **Pilih Karakter** (wajib klik) → **Nama Panggilan & Pilih Pet** (`selectedPet` awal `null`, wajib pilih 1) → **Beranda Belajar**.
  - State machine `anonim → login → kelas_terverifikasi → karakter_dipilih → siap` mencegat rute langsung, tombol Kembali, dan muat ulang di tiap langkah; progres tersimpan terpisah per UID (`atomquest.accounts.v2`) dan menjaga kompatibilitas/tautan `atomquest.data.v1`.
  - `firestore.rules` memberi komentar tegas `SEMENTARA, jangan dipakai untuk data siswa sungguhan` pada aturan guru longgar.

## Revisi Menyeluruh — Tahap 2 sampai 7 — SELESAI (Build & Data Terverifikasi)
- **Backup selesai revisi:** `.backups/revisi-final-done.zip`
- **Tahap 2 (Dialog Bertahap, Mode Ulang, & Konfirmasi Keluar):**
  - `src/data/dialogPengantar.ts`: naskah dialog bertahap (Sapaan → Tujuan → Konteks → Arahan + kartu Tujuan eksplisit) untuk Materi 1–6.
  - `src/pages/Materi.tsx`: pembuka tampil per 1 dialog dengan tombol **Lanjut** & penanda posisi; materi selesai membuka mode langsung (`Mode ulang` + tombol `Latihan lagi` tanpa XP ganda); materi belum selesai menyimpan posisi konsep terakhir (`lastBagian`).
  - `src/core/focusGuard.ts` & `src/core/router.ts` & `src/App.tsx`: dialog konfirmasi keluar (*"Tetap Belajar"* vs *"Keluar"*), mencegat tombol kembali browser, klik menu navbar, dan `beforeunload` di Kuis, Game, dan Laboratorium.
- **Tahap 3 (Kuis 10/25 & Game):**
  - `src/data/soal.ts`: ditambah 20 soal akurat bertanda `isNew: true` (hanya di field data, tidak tampil di UI) sehingga tepat 10 soal per materi (total 60 soal).
  - `src/pages/Kuis.tsx` & `src/components/QuestionView.tsx`: Kuis Materi = 10 soal, Evaluasi Akhir = 25 soal sebaran seimbang (4 soal/bab + 1 tambahan acak), pengacakan opsi PG, timer langsung berjalan berbasis selisih timestamp tanpa layar *"Siap?"*, pembahasan lengkap per soal setelah selesai.
  - `src/games/common.tsx`, `Game1.tsx`, `Game2.tsx`, `Game3.tsx`: masuk langsung ke arena permainan dengan focus guard, timer Game 1 berbasis timestamp 90 detik, skor clamped 0–100.
- **Tahap 4 (Tema Gelap/Terang & Sistem Animasi):**
  - `src/core/motion.ts` & `src/components/Reveal.tsx`: token durasi/easing terpusat & `IntersectionObserver` scroll reveal.
  - `index.html`, `src/index.css`, `src/components/ui.tsx`, `src/core/store.tsx`: CSS tokens mode terang/gelap (`html[data-theme="dark"]`), skrip anti-flash sebelum render pertama, `ThemeToggleButton` di navbar publik, `WebShell`, dan Pengaturan.
- **Tahap 5 (Karakter/Pet Hidup & Visual Materi 3D Interaktif):**
  - `src/components/Tilt3D.tsx`, `Characters.tsx`, `Mascot.tsx`, `Pets.tsx`: tilt cursor/sentuhan, kedipan berkala, klik melompat dengan bubble ucapan, reaksi emote benar/salah/level naik.
  - `src/components/MateriVisual.tsx`: visual 3D berperspektif dengan slider rotasi sudut 3D & bagian yang bisa diklik (Materi 1–6, slider Z pada Materi 4, highlight golongan Materi 5, toggle tren Materi 6).
- **Tahap 6 (Mode Guru Sementara & Halaman Pengembang):**
  - `src/firebase/config.ts`: bendera `GURU_AKSES_TERBUKA = true` dengan `TODO` jelas; `src/App.tsx` & `src/pages/GuruDashboard.tsx` membuka akses sementara dengan spanduk peringatan pengembang; seluruh 9 menu guru utuh + tombol generator kode unik `Acak` (tanpa O/0/I/1) + dukungan mode demo lokal di `src/demo/demoMode.ts`.
  - `src/data/pengembang.ts` & `src/pages/PengembangPage.tsx`: halaman Pengembang Website lengkap dengan data anggota/kontak berupa placeholder.
- **Status Uji Akhir:**
  - `src/data/soal.ts`: 60 soal terverifikasi (10 per materi, 20 `isNew: true`), `src/data/unsur.json`: 118 unsur valid, seluruh path `/aset-asli/` ditemukan (`0` hilang).
  - `npx tsc --noEmit` lulus (0 error) & `npm run build` lulus (`vite build`).
  - Uji interaktif manual di browser & integrasi live Google Sign-In/Firestore menunggu pengisian `firebase-config.js` dan verifikasi langsung di `http://localhost:5173/`.


## Revisi Konsep Final (§1–§11): Perbaikan Bug, Mode Lengkap, Timer 20s, & Uji 24 Skenario
- **Tanggal:** 2026-12-12
- **Ringkasan Perbaikan:**
  - `src/core/store.tsx`: Menemukan & memperbaiki akar masalah sinkronisasi `dataRef.current` di `persistAccount` (panggilan berurutan `update()` + `reward()` sebelumnya menimpa perubahan progres dengan referensi lama), serta `completeClassStep` agar akun lama (`linkLegacyProgress`) langsung masuk `/home` tanpa kehilangan XP/progres.
  - `src/pages/Materi.tsx` & `src/core/gamification.ts`: Memisahkan Mode Bertahap (simpan `lastPos[id]` otomatis + tombol utama *"Lanjutkan dari Konsep N"*) dan tampilan **Materi Lengkap** (`MateriLengkapView` berisi Daftar Isi, seluruh konsep + visual 3D, interaksi, contoh soal lengkap, rangkuman, dan latihan opsional tanpa XP ganda), serta `getMateriDisplayState()` sebagai sumber status tunggal.
  - `src/pages/Kuis.tsx`, `src/components/QuestionView.tsx`, `src/App.tsx`: Timer 20 detik/soal (`DEFAULT_SEC = 20`), merah di `<= 5` detik, lanjut otomatis saat habis waktu, dialog keluar hanya pada Kuis dengan teks §7.2 (Lab & Game keluar langsung).
  - `src/pages/Intro.tsx`, `src/components/WebShell.tsx`, `src/pages/Info.tsx`: Pintu masuk sejajar **Masuk sebagai Siswa** dan **Masuk sebagai Guru** di hero/navbar beranda publik, dan menghapus tautan Mode Guru dari menu siswa.
  - `src/pages/GuruDashboard.tsx`: Memperbaiki infinite render loop pada `activeGuru` inline object dan menstabilkan `loadKelasDetail`.
  - Tema Gelap/Terang sistematis: Mengganti hex hardcoded di komponen UI/SVG dengan token CSS (`src/index.css`), `.pastel-ink` di `PeriodicTable.tsx`, dan scrim adaptif di `Backdrop.tsx` (hex non-data turun dari `377` menjadi `155` yang tersisa murni pada warna spektrum/karya ilustrasi).
  - Dokumentasi keputusan di `CATATAN_KEPUTUSAN.md`.
- **Verifikasi:** `npx.cmd tsc --noEmit`, `npm.cmd run build`, audit `axe-core` WCAG AA (`color-contrast`), dan skrip Playwright terhadap Chrome (`verify-all.mjs`) lulus **24/24 skenario**, 0 console/page error, dan 0 overflow di `360/390/768/1024/1440`.

## UI Minimalis Modern + Latar Atom Bergerak + Mode Guru & Kelas Produksi Firebase
- **Penerapan UI Minimalis Modern:**
  - Mengganti gaya visual ke estetika modern bersih/datar lewat `src/styles/minimal.css` (soft-blue Light mode & layered Navy Dark mode) dan memperbarui `src/components/ui.tsx`, `src/components/WebShell.tsx`, `src/components/art/Backdrop.tsx`, `src/components/PeriodicTable.tsx`, `src/components/BohrDiagram.tsx`, `src/components/MateriVisual.tsx`, serta semua halaman utama.
  - Memasang komponen latar atom bergerak ringan `<MinimalAtomicBg />` (`src/components/art/MinimalAtomicBg.tsx`) pada shell aplikasi dengan pause tab tidak aktif dan `prefers-reduced-motion`.
  - Merapikan penataan halaman Materi (`src/pages/Materi.tsx`): stepper 6 tahap ringkas di desktop + bilah progres tipis di mobile, menghapus titik progres ganda, tata letak visual & kartu penjelasan seimbang, tombol navigasi bersih, serta kartu ringkas `"Lanjutkan belajarmu dari ..."`.
  - Memperbaiki dua bug layout/fokus: kartu `Eksperimen 2: Atom Builder` sejajar tinggi penuh (`h-full`) di `src/pages/Lab.tsx`, serta menghilangkan kotak fokus oranye nyangkut pada judul `[data-page-title]` saat pindah halaman via `@layer base` di `src/index.css`.
- **Mode Guru & Kelas Produksi (Tanpa Demo):**
  - Menghapus seluruh jalur mode demo (`src/demo/demoMode.ts`), kode `DEMO-2026`, `firebase-config.js`, dan flag `GURU_AKSES_TERBUKA`.
  - Menggunakan variabel lingkungan `VITE_FIREBASE_*` via `.env.example` dan `src/firebase/config.ts`, lengkap dengan pesan penanda jika Firebase belum dikonfigurasi.
  - Menerapkan login Google nyata untuk Siswa dan Guru (`src/firebase/auth.ts`), whitelist email guru pada koleksi Firestore `guruTerdaftar/{emailLower}`, pembuatan kelas milik guru (`guruId == uid`) + kode unik (`src/firebase/classCode.ts`), transaksi klaim `absenTerpakai/{absen}` agar nomor absen unik per kelas, penyimpanan profil siswa minimal (`src/firebase/firestore.ts`), serta `firestore.rules` ketat + `tests/firestore-rules.test.mjs`.
