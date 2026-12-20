export interface AnggotaTim {
  nama: string;
  nim: string;
  email: string;
}

export interface FiturUtamaItem {
  id: "materi" | "lab" | "kuis" | "pet";
  judul: string;
  deskripsi: string;
}

export interface SumberAsetItem {
  label: string;
  detail: string;
}

export const PENGEMBANG_INFO = {
  namaProyek: "ATOM QUEST: Petualangan Struktur Atom",
  tagline: "Media pembelajaran interaktif Kimia Kelas X (Fase E) — SMA / MA.",
  tujuanSingkat:
    "Membantu peserta didik memahami perkembangan model atom, partikel subatomik, lambang unsur, konfigurasi elektron, sistem periodik unsur, serta sifat keperiodikan unsur secara aktif dan menyenangkan.",
  sasaranPengguna: "Kimia Kelas X (Fase E), SMA / MA",
  fokusKompetensi:
    "Memahami perkembangan model atom, partikel subatomik, lambang unsur, konfigurasi elektron, serta penentuan periode, golongan, dan sifat keperiodikan unsur.",
  identitasAkademik: {
    prodi: "S1 Teknologi Pendidikan — Universitas Negeri Surabaya (PSDKU Kampus 5 Magetan)",
    mataKuliah: "Pengembangan Multimedia Interaktif",
    dosenPengampu: "",
  },
  versi: "v2.2.0",
  tanggalPembaruan: "20 Desember 2026",
  kontak: {
    email: "",
  },
  fiturUtama: [
    {
      id: "materi",
      judul: "Materi Interaktif",
      deskripsi: "Penjelasan terstruktur dan visualisasi konsep Struktur Atom & Sistem Periodik.",
    },
    {
      id: "lab",
      judul: "Laboratorium Virtual",
      deskripsi: "Simulasi interaktif penyusunan atom, orbital s/p/d/f, dan konfigurasi elektron.",
    },
    {
      id: "kuis",
      judul: "Evaluasi & Misi",
      deskripsi: "Kuis/latihan dengan umpan balik langsung dan rekap progres kelas.",
    },
    {
      id: "pet",
      judul: "Pendamping Belajar (Virtual Pet)",
      deskripsi: "Tetaskan dan rawat pendamping untuk menjaga motivasi eksplorasi.",
    },
  ] as FiturUtamaItem[],
  anggota: [
    { nama: "Nabilla Aulia Putri", nim: "25112104010", email: "25112104010@mhs.unesa.ac.id" },
    { nama: "Mazraatun Naimah", nim: "25112104035", email: "25112104035@mhs.unesa.ac.id" },
    { nama: "Irvan Agus Riyanto", nim: "25112104039", email: "25112104039@mhs.unesa.ac.id" },
    { nama: "Shinta Berliana Fatmawati", nim: "25112104041", email: "25112104041@mhs.unesa.ac.id" },
    { nama: "Farel Ramadani", nim: "25112104056", email: "25112104056@mhs.unesa.ac.id" },
    { nama: "Wanda Ani Nizar Auliya", nim: "25112104059", email: "25112104059@mhs.unesa.ac.id" },
  ] as AnggotaTim[],
  teknologi: [
    "React 19 & TypeScript",
    "Vite 7 & Tailwind CSS v4",
    "Lucide React",
    "Firebase Authentication & Cloud Firestore",
    "Web Audio API & PWA",
  ],
  sumberAsetDanLisensi: [
    {
      label: "Visual & Karakter",
      detail: "Ilustrasi karakter, virtual pet, dan aset antarmuka orisinal tim pengembang.",
    },
    {
      label: "Tipografi",
      detail: "Fredoka & Nunito Variable.",
    },
    {
      label: "Audio & Efek Suara",
      detail: "BGM orisinal nuansa hybrid-orkestral & sintesis Web Audio API.",
    },
    {
      label: "Referensi Materi",
      detail: "Data 118 Unsur IUPAC & Buku Kimia SMA/MA Kelas X Kurikulum Merdeka.",
    },
  ] as SumberAsetItem[],
  catatanFooter:
    "Platform media pembelajaran interaktif Kimia SMA/MA Kelas X yang dirancang untuk eksplorasi konsep struktur atom, laboratorium virtual, dan pelacakan progres kelas.",
};
