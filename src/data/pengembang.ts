/**
 * Data Pengembang Website ATOM QUEST (Poin 12).
 * Seluruh data anggota tim, dosen pengampu, dan kontak berupa placeholder yang dapat langsung diisi pemilik proyek.
 */
export interface AnggotaTim {
  nama: string;
  nim: string;
  peran: string;
}

export const PENGEMBANG_INFO = {
  namaProyek: "ATOM QUEST: Petualangan Struktur Atom",
  tagline: "Media pembelajaran interaktif Kimia kelas X berbasis game-based learning, simulasi virtual lab, dan virtual pet.",
  tujuanSingkat:
    "Membantu peserta didik memahami perkembangan model atom, partikel subatomik, lambang unsur, konfigurasi elektron, sistem periodik unsur, serta sifat keperiodikan unsur secara aktif dan menyenangkan.",
  sasaranPengguna: "Peserta didik Kelas X SMA (SMAN 1 Maospati) — Mata Pelajaran Kimia (Fase E)",
  identitasAkademik: {
    prodi: "S1 Teknologi Pendidikan",
    universitas: "Universitas Negeri Surabaya (UNESA)",
    mataKuliah: "Pengembangan Multimedia Interaktif",
    dosenPengampu: "[Nama Dosen Pengampu]",
  },
  versi: "v2.1.0",
  tanggalPembaruan: "12 Desember 2026",
  kontak: {
    email: "[Email Resmi Proyek / Tim]",
    institusi: "Prodi S1 Teknologi Pendidikan, FIP UNESA",
  },
  anggota: [
    { nama: "[Nama Anggota 1]", nim: "[NIM Anggota 1]", peran: "Ketua Tim & Perancang Pembelajaran" },
    { nama: "[Nama Anggota 2]", nim: "[NIM Anggota 2]", peran: "Pengembang Antarmuka & Aset Visual" },
    { nama: "[Nama Anggota 3]", nim: "[NIM Anggota 3]", peran: "Materi Kimia & Evaluasi Soal" },
    { nama: "[Nama Anggota 4]", nim: "[NIM Anggota 4]", peran: "Simulasi Interaktif & Pengujian" },
  ] as AnggotaTim[],
  teknologi: [
    "React 19 & TypeScript",
    "Vite 7 & Tailwind CSS v4",
    "Lucide React Icons & SVG/Canvas 3D Interaktif",
    "Firebase Authentication (Google Sign-In) & Cloud Firestore Offline Cache",
    "Web Audio API Synthesizer (offline-ready)",
    "PWA (Manifest & Service Worker)",
  ],
  sumberAsetDanLisensi: [
    "Karakter Peneliti, Pet (Rubah, Kelinci, Kucing, Pinguin), & Latar: Aset desain orisinal kelompok MMI TITUT.",
    "Font: Fredoka & Nunito Variable (Fontsource / Open Font License).",
    "Data Unsur Periodik (118 unsur): IUPAC Standard Atomic Weights.",
    "Referensi Kurikulum: Buku Kimia SMA/MA Kelas X Kurikulum Merdeka (Kemendikbudristek).",
  ],
};
