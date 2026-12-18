export interface Tujuan {
  id: number;
  teks: string;
  materi: number;
}

export const TUJUAN: Tujuan[] = [
  { id: 1, materi: 1, teks: "Memahami perkembangan teori dan struktur atom." },
  { id: 2, materi: 2, teks: "Mengidentifikasi partikel penyusun atom." },
  { id: 3, materi: 3, teks: "Memahami konsep ion, isotop, isobar, dan isoton." },
  { id: 4, materi: 4, teks: "Menentukan konfigurasi elektron dan elektron valensi." },
  { id: 5, materi: 5, teks: "Menentukan letak unsur dalam tabel periodik." },
  { id: 6, materi: 6, teks: "Menganalisis sifat keperiodikan unsur." },
];

export const TIPS_LOADING = [
  "Tahukah kamu? Atom hampir seluruhnya berisi ruang kosong!",
  "Jika inti atom sebesar kelereng, atomnya selebar lapangan sepak bola.",
  "Nama 'atom' berasal dari bahasa Yunani, atomos, yang berarti tidak dapat dibagi.",
  "Warna kembang api berasal dari elektron yang berpindah kulit dan memancarkan cahaya.",
  "Tubuhmu tersusun dari sekitar 7 × 10²⁷ atom!",
  "Karbon-14 dapat dipakai untuk mengetahui umur fosil.",
  "Elektron jauh lebih ringan daripada proton, kira-kira 1/1836 kalinya.",
];
