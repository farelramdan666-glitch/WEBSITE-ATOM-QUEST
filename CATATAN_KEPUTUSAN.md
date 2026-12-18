# CATATAN KEPUTUSAN — ATOM QUEST

Dokumen ini mencatat keputusan desain dan teknis yang diambil selama penyelarasan website dengan `# ATOM QUEST: KONSEP, ATURAN, DAN SKENARIO UJI` (§1.2).

---

## 1. Penyelesaian Materi & Pembukaan Bab Berikutnya (§6.3)
- **Keputusan:** Membekukan status awal saat komponen `MateriDetail` pertama kali dipasang (`const [initialDone] = useState(() => d.progress.materi[id] === "selesai")`) dan memakai state lokal `justCompleted`.
- **Alasan:** Sebelumnya `isRepeatMode` dihitung secara reaktif dari `d.progress.materi[id] === "selesai"`, sehingga begitu tombol "Selesai" ditekan di langkah Rangkuman, tampilan langsung berubah menjadi mode ulang sebelum layar perayaan dan tombol **"Lanjut ke Materi berikutnya"** muncul.
- **Alternatif yang dipertimbangkan:** Menambah penundaan navigasi otomatis. Ditolak karena siswa perlu membaca ringkasan pencapaian dan menekan "Lanjut ke Materi {id+1}" secara sadar.

## 2. Format Status Materi Tunggal (`terkunci | belum_mulai | sedang | selesai`) (§6.2)
- **Keputusan:** Mempertahankan struktur penyimpanan lama di `localStorage` (`"berjalan" | "selesai" | "terkunci"`) dan menghitung status tampilan melalui fungsi tunggal `getMateriDisplayState()` di `src/core/gamification.ts`, yang menggabungkan progres tersimpan, `lastPos[id]`, dan kunci guru `kelasConfig.materiTerbuka`.
- **Alasan:** Menjamin data `localStorage` pengguna lama tetap terbaca tanpa merusak migrasi, sekaligus membuat status konsisten di Beranda, Daftar/Peta Materi, Penjaga Rute, dan Mode Guru.
- **Alternatif:** Mengubah tipe enum di `UserData.progress.materi`. Ditolak agar tidak berisiko memutus kompatibilitas data lama.

## 3. Simpan Posisi Materi Otomatis & Lanjutkan dari Konsep N (§6.1A & §5)
- **Keputusan:** Menambah `progress.lastPos[id] = { step, bagian }` yang tersimpan otomatis setiap pindah konsep atau langkah, dan kompatibel mundur dengan `lastBagian[id]`. Saat membuka kembali materi yang belum selesai dengan progres tersimpan, ditampilkan kartu **Lanjutkan dari Konsep N** sebagai aksi utama dan tombol kecil **Mulai dari awal** yang hanya membersihkan `lastPos[id]`. Bila siswa berhenti di tengah Cek Pemahaman (`step === 4`), posisi tersimpan di awal cek dan dimulai ulang dari soal ke-1 tanpa pengurangan XP/status.
- **Alasan:** Siswa bisa keluar kapan saja dari materi tanpa dialog konfirmasi maupun rasa takut kehilangan progres, dan langsung melanjutkan tepat di konsep terakhir.

## 4. Tampilan Materi Lengkap untuk Materi Selesai (§6.1B)
- **Keputusan:** Materi yang dibuka kembali dengan status `"selesai"` merender komponen khusus `MateriLengkapView`: satu halaman ber-scroll berisi Daftar Isi lompat-bagian, seluruh konsep beserta `MateriVisual` interaktifnya, simulasi `WidgetFrame`, seluruh contoh soal lengkap dengan langkah dan jawaban, rangkuman, serta bagian **Latihan lagi** opsional yang tidak menambah XP ganda maupun menurunkan status selesai.
- **Alasan:** Memenuhi fungsi bahan belajar lengkap siap ulang tanpa mengulang dialog pengantar atau cek pemahaman wajib.

## 5. Aturan Keluar & Reset Terbatas Hanya pada Kuis (§5 & §7.2)
- **Keputusan:** Menghapus `setFocusGuard` dari Laboratorium (`src/labs/Experiment.tsx`) dan Game (`src/games/common.tsx`). Penjaga fokus (`beforeunload`, pencegat tautan/navbar, dan `FocusExitDialog`) hanya aktif pada `KuisRun` selama fase bermain (`phase === "play"`).
- **Alasan:** Menegaskan perbedaan pengalaman belajar santai (Materi, Lab, Game: bebas keluar kapan saja) dan evaluasi serius (Kuis: berwaktu, keluar berarti reset).

## 6. Timer Kuis 20 Detik per Soal & Auto-Lanjut (§7.1)
- **Keputusan:** Mengubah `DEFAULT_SEC` dari 45 menjadi 20 detik per soal di `src/pages/Kuis.tsx`. Saat `left <= 5`, angka & bilah waktu berubah merah. Ketika waktu habis (`left === 0`), jawaban tercatat sebagai `(Waktu habis)` (salah) dan otomatis pindah ke soal berikutnya setelah 450 ms (atau menyelesaikan kuis bila berada di soal terakhir), menggunakan penghitungan `Date.now()` agar tetap akurat meski tab tidak aktif atau saat modal konfirmasi keluar terbuka ("Tetap Belajar" melanjutkan waktu soal).
- **Alasan:** Memberikan ritme evaluasi yang tegas tanpa penalti ketidaksinkronan `setInterval`, serta menjeda otomatis dicegah sesuai aturan.

## 7. Pintu Masuk Ganda Siswa & Guru + Isolasi Peran (§4)
- **Keputusan:** Menampilkan tombol **Masuk sebagai Siswa** dan **Masuk sebagai Guru** sejajar dan setara di Header dan Hero Beranda Publik (`/`). Tautan Mode Guru dihapus dari dropdown profil siswa (`WebShell.tsx`) dan halaman profil (`Info.tsx`).
- **Alasan:** Memudahkan pengujian Mode Guru saat pengembangan (`GURU_AKSES_TERBUKA = true`) sekaligus memisahkan alur siswa dan guru dengan bersih.

## 8. Token Mode Gelap & Terang Sistematis (§8)
- **Keputusan:** Memusatkan variabel warna (`--surface`, `--surface-soft`, `--text-main`, `--text-muted`, `--line`, `--accent`, `--accent-gold`, `--success`, `--danger`, `--bg-success-soft`, `--text-success-soft`, `--bg-danger-soft`, `--text-danger-soft`, `--bg-warn-soft`, `--text-warn-soft`, `--svg-stroke`, `--navy-ink`, dll.) di `src/index.css` untuk tema `light` dan `dark`. Gambar latar diberi scrim adaptif (`Backdrop.tsx`), sel tabel periodik pastel menggunakan `.pastel-ink`, dan komponen UI serta diagram SVG (`BohrDiagram`, `MateriVisual`, `widgets1/2`, `PeriodicTable`, `Home`, `Intro`, `Kuis`, `Materi`, `Lab`, `PetPage`, `PengembangPage`, `Info`, `GuruDashboard`) beralih ke variabel tema.
- **Alasan:** Menghindari komponen/grafis berwarna teks gelap di atas latar gelap atau kotak putih menyilaukan pada mode gelap.

## 9. Sistem Gaya Minimalis Modern & Galeri Komponen (`#/gaya`)
- **Arah visual:** Bersih, lega, tenang, datar dengan bayangan sangat tipis (tanpa sisi tebal/bevel 3D, tanpa kilau glossy pada tombol). Warna identitas dipertahankan (navy `#09206d`, biru `#0a6af0`, emas `#f5a623`), dipadukan latar gradasi biru muda–putih di Mode Terang dan navy–navy gelap di Mode Gelap.
- **Latar belakang atom bergerak (`src/components/art/MinimalAtomicBg.tsx`):** Elemen SVG + CSS `transform`/`opacity` berputar pelan & melayang di pinggir/sudut saja (`opacity` rendah), beda aksen tipis per menu (`home`, `materi`, `lab`, `game`, `kuis`, `pet`), jumlah elemen dikurangi di HP, berhenti otomatis saat tab tidak aktif (`visibilitychange`) maupun `prefers-reduced-motion`.
- **Penataan Materi baru (`src/pages/GayaPage.tsx`):** Stepper 6 tahap tipis (centang selesai, emas aktif, abu berikutnya) dan progress bar ringkas di HP; kartu lanjutkan progres ringkas; layout 2 kolom atom-penjelasan sejajar tinggi seimbang dengan satu indikator `"Konsep X/6"`, kontrol putar kecil, dan petunjuk singkat.
- **Temuan 2 Bug:**
  1. *Kartu `Eksperimen 2: Atom Builder` (`src/pages/Lab.tsx`):* wrapper `<Reveal>` & `<Tilt3D>` sebelumnya tidak memiliki `h-full` (sudah diperbaiki dan terverifikasi sejajar).
  2. *Kotak oranye di judul `"Materi 1"`:* aturan `:focus-visible { outline: 4px solid #f5a623 }` di `src/index.css` berada di luar `@layer` sehingga mengalahkan `focus:outline-none` pada `<h1 data-page-title tabIndex={-1}>`. Sudah diperbaiki dengan memindahkan `:focus-visible` ke `@layer base` serta menambah `[data-page-title]:focus { outline: none !important; }`.

## 10. Mode Guru & Siswa Produksi Penuh (Tanpa Mode Demo)
- **Penghapusan Mode Demo & Akses Terbuka:** Menghapus `src/demo/demoMode.ts`, kode `DEMO-2026`, `firebase-config.js`, `DEV_GURU_SESSION`, dan flag `GURU_AKSES_TERBUKA`. Konfigurasi Firebase kini dibaca dari `.env` (`VITE_FIREBASE_*`, templat di `.env.example`). Jika belum terisi, UI menampilkan pesan bahwa Firebase belum dikonfigurasi dan menolak masuk mode palsu.
- **Alasan memilih koleksi Firestore `guruTerdaftar/{emailLower}` (dibanding Custom Claims):**
  - **Sederhana & tanpa server tambahan:** Custom Claims membutuhkan backend Node/Admin SDK atau Firebase Cloud Functions (Blaze plan) untuk menetapkan claim, sedangkan `guruTerdaftar/{emailLower}` dapat langsung dikelola pemilik project dari Firebase Console (Gratis / Spark plan).
  - **Tetap aman di sisi server:** `firestore.rules` memverifikasi `request.auth.token.email_verified == true` dan keberadaan dokumen `guruTerdaftar/$(request.auth.token.email.lower())` dengan `aktif != false`, serta `allow list, write: if false` dari klien agar tidak bisa dimanipulasi dari browser.
- **Penguncian Nomor Absen Unik & Data Siswa Minimal:** Subkoleksi `kelas/{kodeKelas}/absenTerpakai/{absen}` menyimpan hanya `{ uid }` dan dikunci melalui `runTransaction` (`claimClassAndAbsen`) sehingga dua akun tidak dapat memakai nomor absen yang sama di kelas yang sama. Dokumen siswa hanya menyimpan `nama`, `absen`, `kodeKelas`, `xp`, `koin`, `progres`, dan `terakhirAktif`.
- **Cara Deploy & Menguji `firestore.rules`:**
  1. **Deploy via Firebase CLI:** jalankan `firebase login`, pastikan `firebase.json` menunjuk ke `firestore.rules`, lalu jalankan `firebase deploy --only firestore:rules` *(atau salin isi berkas `firestore.rules` ke Firebase Console → Firestore Database → Rules → Publish)*.
  2. **Uji otomatis dengan Emulator:** instal Firebase CLI + Java 11+, lalu jalankan `firebase emulators:exec --only firestore "node tests/firestore-rules.test.mjs"` untuk menguji skenario aturan keamanan (`tests/firestore-rules.test.mjs`).


---

## Pet: Halaman Pet & Pendamping (Tahap A)

**Gaya.** Halaman Pet dan pendamping memakai gaya datar (kelas `.pet-btn`, `.pet-surface`, `.pet-bubble` di `src/styles/pet.css`): bayangan lembut, tanpa sisi bawah tebal, tanpa kilau glossy. Ini sesuai rancangan Pet, tetapi berbeda dari gaya "Soft 3D" yang dipakai halaman lain. Gaya global tidak diubah. Bila ingin seragam, ganti `.pet-btn` dengan tombol global.

**Pet tidak menghukum.**
- Batas bawah Kenyang dan Senang dinaikkan menjadi 20% (`applyDecay` di `gamification.ts`; `play` di `petActions.ts`). Penurunan tetap lambat (Kenyang -1% per 6 menit, Senang -1% per 10 menit).
- Pet lapar atau kurang senang hanya tampak lesu: lebih pudar, gerak lebih lambat, sedikit miring. Tidak ada efek ke nilai atau progres.
- Titik merah "butuh perhatian" pada pendamping dihapus.

**Pendamping (`FloatingPet.tsx`).**
- Ukuran: laptop 108 px, HP 80 px. Mode kecil: 60 px dan 52 px.
- Titik tempel (snap): 4 sudut (`br`, `bl`, `tl`, `tr`). Seret lalu lepas, pet menempel ke sudut terdekat. Sudut dasar HP berjarak 88 px dari bawah (di atas tab bawah). Sudut atas berjarak 76 px dari atas (di bawah navbar). Alternatif tanpa seret: menu "Pindah sudut".
- Preferensi (sudut, sembunyi, kecil, Pet diam, terakhir aktif) disimpan per perangkat di `localStorage` kunci `atomquest.pet.companion.v1`.
- Satu tombol kecil "..." membuka menu: Pindah sudut, Kecilkan/Besarkan, Pet diam, Sembunyikan. Bila disembunyikan, tersisa satu tombol telapak kecil untuk menampilkan lagi.
- Pendamping tersembunyi otomatis di `/home` (pet hero sudah ada di sana), di `/pet`, dan saat ada modal (`[aria-modal="true"]`).
- Di `/lab/*` dan `/game/*`: pendamping tidak tampil saat aktivitas berjalan. Ia muncul sebentar hanya saat ada reaksi (eksperimen berhasil, game selesai), lalu hilang bersama balonnya.
- Di Kuis berwaktu (`useFocusGuardActive`): pet kecil, diam, tanpa balon dan tanpa tombol, tidak bisa diketuk (`inert`). Kejadian yang masuk menunggu di antrian dan tampil setelah hasil keluar.

**Aturan balon.**
- Jeda minimal: 3 detik untuk balon karena ketukan, 4 detik untuk balon kejadian.
- Balon hilang otomatis setelah 3,6 detik dan bisa ditutup dengan ketukan.
- Kejadian yang datang beruntun (dalam 1,2 detik) digabung: hanya yang paling penting tampil. Antrian maksimal 3 dan kejadian lebih tua dari 20 detik dibuang.
- Di halaman materi (bertahap), hanya kejadian penting yang tampil (tahap baru pertama kali dicapai, materi selesai, dll.).
- Mengantuk: setelah 90 detik tanpa aktivitas, pose tidur. Balon "Zzz" tidak muncul di Materi bertahap dan Kuis.
- "Kembali setelah lama": lebih dari 6 jam sejak terakhir aktif.
- "Pet diam": tidak ada balon, antrian dikosongkan, gerak spontan mati. Ketukan tetap memberi pantulan kecil.

**Kejadian yang diteruskan ke pet** (`emitPetEvent` di `core/petBus.ts`): kuis lulus/belum lulus (`Kuis.tsx`), game selesai (`games/common.tsx`), eksperimen berhasil (`labs/Experiment.tsx`), pindah tahap materi pertama kali (`Materi.tsx`). Diamati dari data: materi selesai, materi baru terbuka, naik level, menetas, koin bertambah. Logika materi, kuis, lab, dan game tidak diubah, hanya ditambah satu pemanggilan emit.

**Pose.** Slot pose: `src/assets/pet-pose/{rubah|kelinci|kucing|pinguin}-{idle|senang|mikir|makan|tidur}.png|webp`. Pose yang berkasnya belum ada memakai gambar dasar dengan gerak CSS dan ikon di atas kepala. Aset baru cukup dimasukkan ke folder tanpa mengubah kode (lihat `README.md` di folder itu). Tidak ada gambar yang dikarang.

**Tahap A belum mencakup.** Tombol "Bermain" di halaman Pet masih perilaku lama (langsung +12 Senang). Akan diganti membuka mini-game "Tangkap Partikel" di Tahap B.

**Bentrok konsep (diputuskan, bisa diubah).** Rancangan meminta pendamping lebih menonjol di Beranda. Beranda sudah punya pet besar di hero, jadi pendamping disembunyikan di sana agar tidak ada dua pet. Reaksi "kembali setelah lama" tidak tampil bila siswa mendarat di Beranda.
