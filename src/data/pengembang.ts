export interface AnggotaTim {
  nama: string;
  nim: string;
}

export const PENGEMBANG_INFO = {
  namaProyek: "ATOM QUEST: Petualangan Struktur Atom",
  tagline: "Media pembelajaran interaktif Kimia Kelas X (Fase E) — SMAN 1 Maospati.",
  tujuanSingkat:
    "Membantu peserta didik memahami perkembangan model atom, partikel subatomik, lambang unsur, konfigurasi elektron, sistem periodik unsur, serta sifat keperiodikan unsur secara aktif dan menyenangkan.",
  sasaranPengguna: "Kimia Kelas X (Fase E), SMAN 1 Maospati",
  identitasAkademik: {
    prodi: "S1 Teknologi Pendidikan",
    fakultas: "FIP UNESA",
    mataKuliah: "Pengembangan Multimedia Interaktif",
    dosenPengampu: "",
  },
  versi: "v2.1.0",
  tanggalPembaruan: "12 Desember 2026",
  kontak: {
    email: "",
    institusi: "S1 Teknologi Pendidikan, FIP UNESA",
  },
  anggota: [
    { nama: "Mazraatun Naimah", nim: "25112104035" },
    { nama: "Irvan Agus Riyanto", nim: "25112104039" },
    { nama: "Shinta Berliana Fatmawati", nim: "25112104041" },
    { nama: "Farel Ramadani", nim: "25112104056" },
    { nama: "Wanda Ani Nizar Auliya", nim: "25112104059" },
  ] as AnggotaTim[],
  teknologi: [
    "React 19 dan TypeScript",
    "Vite 7 dan Tailwind CSS v4",
    "Lucide React",
    "Firebase Authentication (Google) dan Cloud Firestore",
    "Web Audio API",
    "PWA",
  ],
  sumberAsetDanLisensi: [
    "Karakter dan pet oleh kelompok MMI TITUT",
    "Font Fredoka dan Nunito Variable",
    "118 unsur IUPAC",
    "Buku Kimia SMA/MA Kelas X Kurikulum Merdeka",
  ],
};
