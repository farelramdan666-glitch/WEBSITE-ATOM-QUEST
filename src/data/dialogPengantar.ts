/**
 * Naskah dialog pengantar bertahap untuk Materi 1–6 (Poin 7).
 * Urutan tiap materi: 1) Sapaan, 2) Tujuan belajar, 3) Konteks/Mengapa penting, 4) Arahan aktivitas.
 */
export interface DialogMateri {
  materiId: number;
  pembicara: "pet" | "karakter";
  tujuan: string;
  baris: {
    tahap: "Sapaan" | "Tujuan" | "Konteks" | "Arahan";
    teks: string;
  }[];
  tombolMulai: string;
}

export const DIALOG_PENGANTAR: Record<number, DialogMateri> = {
  1: {
    materiId: 1,
    pembicara: "pet",
    tujuan: "Memahami perkembangan teori dan struktur atom dari Democritus hingga Mekanika Kuantum.",
    baris: [
      { tahap: "Sapaan", teks: "Halo, Petualang! Selamat datang di misi pertamamu mengenal atom." },
      { tahap: "Tujuan", teks: "Di bab ini, kamu akan memahami perkembangan teori atom dari masa ke masa." },
      { tahap: "Konteks", teks: "Atom terlalu kecil untuk dilihat mata telanjang, jadi para ilmuwan merangkai bukti eksperimen demi menyusun modelnya." },
      { tahap: "Arahan", teks: "Baca 6 model atom, jelajahi linimasa interaktif, pelajari contohnya, lalu selesaikan Cek Pemahaman." },
    ],
    tombolMulai: "Mulai Materi 1",
  },
  2: {
    materiId: 2,
    pembicara: "karakter",
    tujuan: "Mengidentifikasi proton, neutron, dan elektron beserta muatan, massa relatif, dan letaknya.",
    baris: [
      { tahap: "Sapaan", teks: "Keren, misi model atom sudah beres! Sekarang mari masuk lebih dalam ke inti atom." },
      { tahap: "Tujuan", teks: "Tujuanmu kali ini adalah mengidentifikasi tiga partikel penyusun atom." },
      { tahap: "Konteks", teks: "Sifat benda di sekitarmu—mulai dari besi hingga oksigen—ditentukan oleh jumlah proton, neutron, dan elektronnya." },
      { tahap: "Arahan", teks: "Baca 2 bagian konsep, klik bagian atom interaktif, lalu uji pemahamanmu di akhir materi." },
    ],
    tombolMulai: "Mulai Materi 2",
  },
  3: {
    materiId: 3,
    pembicara: "pet",
    tujuan: "Memahami lambang unsur, pembentukan ion, serta membedakan isotop, isobar, dan isoton.",
    baris: [
      { tahap: "Sapaan", teks: "Hai lagi! Siap membaca kode rahasia setiap unsur kimia?" },
      { tahap: "Tujuan", teks: "Kamu akan belajar membaca notasi atom serta memahami konsep ion, isotop, isobar, dan isoton." },
      { tahap: "Konteks", teks: "Dari karbon penentu umur fosil hingga ion garam di tubuh kita, semuanya dijelaskan lewat notasi nomor massa dan nomor atom." },
      { tahap: "Arahan", teks: "Pelajari 3 konsep inti, coba kalkulator atom interaktif, dan kerjakan Cek Pemahaman." },
    ],
    tombolMulai: "Mulai Materi 3",
  },
  4: {
    materiId: 4,
    pembicara: "karakter",
    tujuan: "Menentukan konfigurasi elektron per kulit maupun subkulit serta menghitung elektron valensi.",
    baris: [
      { tahap: "Sapaan", teks: "Setengah jalan terlewati! Sekarang kita atur tempat duduk para elektron." },
      { tahap: "Tujuan", teks: "Di materi ini, kamu akan menentukan konfigurasi elektron dan jumlah elektron valensinya." },
      { tahap: "Konteks", teks: "Cara elektron mengisi kulit terluar menentukan apakah suatu atom mudah bereaksi atau justru stabil seperti gas mulia." },
      { tahap: "Arahan", teks: "Baca 3 bagian konsep, susun elektron di simulasi kulit, lalu tuntaskan soal cek pemahaman." },
    ],
    tombolMulai: "Mulai Materi 4",
  },
  5: {
    materiId: 5,
    pembicara: "pet",
    tujuan: "Menentukan letak unsur (golongan dan periode) serta pengelompokan logam, nonlogam, dan metaloid.",
    baris: [
      { tahap: "Sapaan", teks: "Selamat datang di peta besar para ahli kimia: Sistem Periodik Unsur!" },
      { tahap: "Tujuan", teks: "Tujuanmu adalah menentukan letak unsur berdasarkan golongan, periode, dan sifat logam-nonlogamnya." },
      { tahap: "Konteks", teks: "Dengan tabel periodik, kamu bisa memprediksi sifat unsur baru bahkan sebelum menyentuhnya di laboratorium." },
      { tahap: "Arahan", teks: "Pahami 2 konsep utama, klik unsur di tabel interaktif, pelajari contoh, dan jawab cek pemahaman." },
    ],
    tombolMulai: "Mulai Materi 5",
  },
  6: {
    materiId: 6,
    pembicara: "karakter",
    tujuan: "Menganalisis kecenderungan sifat keperiodikan unsur (jari-jari, energi ionisasi, afinitas, keelektronegatifan).",
    baris: [
      { tahap: "Sapaan", teks: "Bab terakhir! Kamu sudah jauh berkembang sejak hari pertama." },
      { tahap: "Tujuan", teks: "Di bab ini, kamu akan menganalisis empat sifat keperiodikan unsur dalam satu golongan dan satu periode." },
      { tahap: "Konteks", teks: "Pola ukuran atom dan tarikan elektron menjelaskan mengapa natrium mudah meledak di air sedangkan fluorin sangat reaktif." },
      { tahap: "Arahan", teks: "Baca 2 konsep tren periodik, bandingkan unsur di widget simulasi, dan selesaikan bab terakhir ini!" },
    ],
    tombolMulai: "Mulai Materi 6",
  },
};
