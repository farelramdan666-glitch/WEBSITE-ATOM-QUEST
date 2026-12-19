export interface AnggotaTim {
  nama: string;
  nim: string;
  email: string;
  peran: string;
}

export const PENGEMBANG_INFO = {
  namaProyek: "ATOM QUEST: Petualangan Struktur Atom",
  tagline: "Media pembelajaran interaktif Kimia Kelas X (Fase E) — SMA / MA.",
  tujuanSingkat:
    "Membantu peserta didik memahami perkembangan model atom, partikel subatomik, lambang unsur, konfigurasi elektron, sistem periodik unsur, serta sifat keperiodikan unsur secara aktif dan menyenangkan.",
  sasaranPengguna: "Kimia Kelas X (Fase E), SMA / MA",
  identitasAkademik: {
    prodi: "S1 Teknologi Pendidikan",
    fakultas: "Universitas Negeri Surabaya — PSDKU Kampus 5 Magetan",
    mataKuliah: "Pengembangan Multimedia Interaktif",
    dosenPengampu: "",
  },
  versi: "v2.1.0",
  tanggalPembaruan: "12 Desember 2026",
  kontak: {
    email: "",
    institusi: "S1 Teknologi Pendidikan, Universitas Negeri Surabaya — PSDKU Kampus 5 Magetan",
  },
  anggota: [
    {
      nama: "Nabilla Aulia Putri",
      nim: "25112104010",
      email: "nabilla.25112104010@mhs.unesa.ac.id",
      peran: "Rekan S1 Teknologi Pendidikan UNESA PSDKU Kampus 5 Magetan (catatan hak khusus belum tercatat).",
    },
    {
      nama: "Mazraatun Naimah",
      nim: "25112104035",
      email: "mazraatun.25112104035@mhs.unesa.ac.id",
      peran: "Rekan S1 Teknologi Pendidikan UNESA PSDKU Kampus 5 Magetan (kompilasi NIM/email).",
    },
    {
      nama: "Irvan Agus Riyanto",
      nim: "25112104039",
      email: "irvan.25112104039@mhs.unesa.ac.id",
      peran: "Rekan S1 Teknologi Pendidikan UNESA PSDKU Kampus 5 Magetan (kompilasi NIM/email).",
    },
    {
      nama: "Shinta Berliana Fatmawati",
      nim: "25112104041",
      email: "shinta.25112104041@mhs.unesa.ac.id",
      peran: "Rekan S1 Teknologi Pendidikan UNESA PSDKU Kampus 5 Magetan (kompilasi NIM/email).",
    },
    {
      nama: "Farel Ramadani",
      nim: "25112104056",
      email: "farel.25112104056@mhs.unesa.ac.id",
      peran:
        "Mahasiswa S1 Teknologi Pendidikan UNESA PSDKU Kampus 5 Magetan, anggota Divisi Minat dan Bakat HIMA Teknologi Pendidikan, PJ Media Foto pameran, peserta SEAMOLEC & Liga PKM × PIMNESA 2026.",
    },
    {
      nama: "Wanda Ani Nizar Auliya",
      nim: "25112104059",
      email: "wanda.25112104059@mhs.unesa.ac.id",
      peran: "Rekan S1 Teknologi Pendidikan UNESA PSDKU Kampus 5 Magetan (kompilasi NIM/email).",
    },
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
