import type { Soal } from "../core/types";

export type Blok =
  | { t: "p"; s: string }
  | { t: "ul"; items: string[] }
  | { t: "tabel"; head: string[]; rows: string[][] }
  | { t: "info"; s: string };

export type KunciInteraksi = "hotspot" | "timeline" | "materi3" | "kulit" | "orbital" | "keperiodikan";

export interface Materi {
  id: number;
  judul: string;
  ringkas: string;
  emoji: string;
  pembuka: string[];
  bagian: { judul: string; isi: Blok[] }[];
  interaksi: { kunci: KunciInteraksi; judul: string; petunjuk: string };
  contoh: { soal: string; langkah: string[]; jawab: string }[];
  cek: Soal[];
  rangkuman: string[];
}

export const MATERI: Materi[] = [
  {
    id: 1,
    judul: "Perkembangan Model Atom",
    ringkas: "Democritus, Dalton, Thomson, Rutherford, Bohr, hingga Mekanika Kuantum.",
    emoji: "🕰️",
    pembuka: [
      "Hei, Petualang! Selamat datang di Laboratorium Atom!",
      "Tidak ada yang pernah melihat atom secara langsung. Lalu, bagaimana para ilmuwan menebak bentuknya?",
      "Lewat pemikiran dan eksperimen! Ayo telusuri evolusi model atom dari masa ke masa.",
    ],
    bagian: [
      {
        judul: "1. Democritus (± 400 SM)",
        isi: [
          { t: "p", s: "Materi tersusun dari partikel sangat kecil yang tak dapat dibagi lagi bernama atomos." },
          { t: "ul", items: ["Gagasan filosofis awal tentang atom.", "Belum didasari eksperimen laboratorium."] },
        ],
      },
      {
        judul: "2. John Dalton (1803)",
        isi: [
          { t: "p", s: "Atom berbentuk bola pejal identik untuk setiap unsur yang menjadi dasar teori atom modern." },
          {
            t: "ul",
            items: [
              "Atom unsur sejenis memiliki massa dan sifat sama.",
              "Senyawa terbentuk dari gabungan atom berbanding bilangan bulat sederhana.",
            ],
          },
        ],
      },
      {
        judul: "3. J.J. Thomson (1904)",
        isi: [
          { t: "p", s: "Thomson menemukan elektron (1897) lewat percobaan tabung sinar katoda dan mengajukan model roti kismis." },
          {
            t: "ul",
            items: [
              "Atom berupa bola bermuatan positif.",
              "Elektron (−) tersebar merata di dalamnya seperti kismis.",
            ],
          },
        ],
      },
      {
        judul: "4. Ernest Rutherford (1911)",
        isi: [
          { t: "p", s: "Berdasarkan percobaan hamburan partikel alfa pada lempeng emas tipis, atom tersusun atas:" },
          {
            t: "ul",
            items: [
              "Inti atom kecil, padat, dan bermuatan positif di pusat.",
              "Sebagian besar volume atom berupa ruang kosong tempat elektron bergerak.",
            ],
          },
          { t: "info", s: "Kelemahan: menurut fisika klasik, elektron yang mengorbit seharusnya kehilangan energi dan jatuh ke inti." },
        ],
      },
      {
        judul: "5. Niels Bohr (1913)",
        isi: [
          { t: "p", s: "Elektron bergerak mengelilingi inti pada lintasan/kulit berenergi tetap tanpa memancarkan energi." },
          {
            t: "ul",
            items: [
              "Elektron berpindah kulit dengan menyerap atau melepas energi.",
              "Berhasil menjelaskan spektrum garis atom hidrogen.",
            ],
          },
        ],
      },
      {
        judul: "6. Mekanika Kuantum (1925–1926)",
        isi: [
          { t: "p", s: "Dikembangkan antara lain oleh Schrödinger, Heisenberg, dan de Broglie." },
          {
            t: "ul",
            items: [
              "Posisi elektron tidak berada pada lintasan pasti, melainkan berupa peluang.",
              "Daerah dengan peluang terbesar menemukan elektron disebut orbital.",
            ],
          },
        ],
      },
    ],
    interaksi: { kunci: "timeline", judul: "Linimasa dan perbandingan model atom", petunjuk: "Klik tahun pada linimasa, bandingkan dua model, lalu urutkan model sesuai waktunya." },
    contoh: [
      {
        soal: "Dalam percobaan hamburan sinar alfa, sebagian besar sinar menembus lempeng emas, sedikit dibelokkan, dan sangat sedikit dipantulkan balik. Apa kesimpulannya?",
        langkah: [
          "Sebagian besar sinar menembus: sebagian besar ruang atom adalah ruang kosong.",
          "Sebagian kecil dibelokkan: ada muatan positif yang menolak sinar alfa (bermuatan positif).",
          "Sangat sedikit dipantulkan balik: muatan positif terpusat pada inti atom yang sangat kecil dan padat.",
        ],
        jawab: "Atom memiliki inti yang kecil, padat, dan bermuatan positif, dikelilingi ruang kosong tempat elektron bergerak.",
      },
    ],
    cek: [
      { id: "c1-1", materi: 1, tipe: "pg", tanya: "Ilmuwan yang menemukan elektron melalui tabung sinar katoda adalah ...", opsi: ["Dalton", "Thomson", "Rutherford", "Bohr"], kunci: 1, bahas: "J.J. Thomson menemukan elektron pada tahun 1897." },
      { id: "c1-2", materi: 1, tipe: "pg", tanya: "Eksperimen yang melahirkan model atom Rutherford adalah ...", opsi: ["Tabung sinar katoda", "Hamburan partikel alfa pada lempeng emas", "Uji nyala", "Penimbangan reaksi kimia"], kunci: 1, bahas: "Hamburan partikel alfa pada lempeng emas membuktikan adanya inti atom." },
      { id: "c1-3", materi: 1, tipe: "bs", tanya: "Pada model mekanika kuantum, daerah dengan peluang terbesar menemukan elektron disebut orbital.", kunci: true, bahas: "Posisi elektron tidak pasti; peluang terbesarnya berada di orbital." },
    ],
    rangkuman: [
      "Democritus & Dalton: partikel terkecil berbentuk bola pejal.",
      "Thomson: roti kismis (menemukan elektron). Rutherford: inti kecil padat positif dan ruang kosong.",
      "Bohr: elektron berada pada kulit/lintasan berenergi tertentu.",
      "Mekanika Kuantum (Schrödinger, Heisenberg, de Broglie): posisi elektron berupa peluang di dalam orbital.",
    ],
  },
  {
    id: 2,
    judul: "Partikel Penyusun Atom",
    ringkas: "Mengenal proton, neutron, dan elektron: muatan, massa relatif, dan letaknya.",
    emoji: "⚛️",
    pembuka: [
      "Wah, kamu sudah mengenal evolusi model atom!",
      "Sekarang kita bedah bagian dalam atom: apa saja partikel subatom penyusunnya?",
      "Ayo kenali proton, neutron, dan elektron!",
    ],
    bagian: [
      {
        judul: "Tiga Partikel Subatom Utama",
        isi: [
          { t: "p", s: "Atom tersusun atas tiga partikel dasar: proton (+1) dan neutron (0) di inti, serta elektron (−1) yang mengorbit inti." },
          {
            t: "tabel",
            head: ["Partikel", "Lambang", "Muatan relatif", "Massa relatif", "Letak"],
            rows: [
              ["Proton", "p", "+1", "1 sma", "Inti atom"],
              ["Neutron", "n", "0", "1 sma", "Inti atom"],
              ["Elektron", "e", "−1", "1/1836 sma (≈ 0)", "Mengelilingi inti"],
            ],
          },
        ],
      },
      {
        judul: "Peran Masing-Masing Partikel",
        isi: [
          {
            t: "ul",
            items: [
              "Jumlah proton menentukan nomor atom sekaligus identitas suatu unsur.",
              "Jumlah proton dan neutron menentukan nomor massa atom; neutron memengaruhi kestabilan inti atom.",
              "Elektron, khususnya pada kulit terluar, berperan penting dalam menentukan sifat kimia dan pembentukan ikatan antaratom.",
              "Pada atom netral, jumlah proton sama dengan jumlah elektron.",
            ],
          },
        ],
      },
    ],
    interaksi: { kunci: "hotspot", judul: "Jelajahi bagian atom", petunjuk: "Klik bagian-bagian atom untuk melihat informasi proton, neutron, elektron, dan inti atom." },
    contoh: [
      {
        soal: "Sebuah atom memiliki 6 proton, 6 neutron, dan 6 elektron. Berapakah muatan total atom itu dan di mana letak masing-masing partikel?",
        langkah: [
          "Muatan proton = 6 × (+1) = +6.",
          "Muatan elektron = 6 × (−1) = −6.",
          "Neutron tidak bermuatan = 0, sehingga total muatan = +6 − 6 + 0 = 0 (atom netral).",
          "Proton dan neutron berada di inti atom, sedangkan elektron mengelilingi inti.",
        ],
        jawab: "Muatan total 0 (netral). Proton dan neutron di inti, elektron di sekitar inti.",
      },
    ],
    cek: [
      { id: "c2-1", materi: 2, tipe: "pg", tanya: "Dua partikel yang menyusun inti atom adalah ...", opsi: ["Proton dan elektron", "Neutron dan elektron", "Proton dan neutron", "Elektron dan foton"], kunci: 2, bahas: "Inti atom tersusun dari proton dan neutron (nukleon)." },
      { id: "c2-2", materi: 2, tipe: "bs", tanya: "Massa sebuah elektron kira-kira sama dengan massa sebuah proton.", kunci: false, bahas: "Massa elektron hanya sekitar 1/1836 massa proton." },
      { id: "c2-3", materi: 2, tipe: "pg", tanya: "Atom netral memiliki 11 proton. Jumlah elektronnya adalah ...", opsi: ["0", "11", "22", "12"], kunci: 1, bahas: "Pada atom netral, jumlah elektron sama dengan jumlah proton = 11." },
    ],
    rangkuman: [
      "Atom tersusun dari proton (+1), neutron (0), dan elektron (−1).",
      "Proton dan neutron berada di inti atom; elektron mengelilingi inti.",
      "Massa atom terpusat di inti; massa elektron sekitar 1/1836 sma.",
      "Atom netral memiliki jumlah proton = jumlah elektron.",
    ],
  },
  {
    id: 3,
    judul: "Lambang Unsur, Ion, Isotop, Isobar, dan Isoton",
    ringkas: "Membaca notasi ᴬ_Z X, menghitung partikel ion, serta membedakan isotop/isobar/isoton.",
    emoji: "🔢",
    pembuka: [
      "Setiap unsur punya lambang unik seperti KTP!",
      "Bagaimana cara membaca nomor massa, nomor atom, dan muatan ion hanya dari lambangnya?",
      "Yuk kuasai notasi atom, ion, serta isotop, isobar, dan isoton!",
    ],
    bagian: [
      {
        judul: "Lambang Unsur (Notasi Atom)",
        isi: [
          { t: "p", s: "Unsur ditulis dengan notasi ᴬ_Z X:" },
          {
            t: "ul",
            items: [
              "X = lambang unsur.",
              "Z = nomor atom = jumlah proton (pada atom netral = elektron).",
              "A = nomor massa = proton + neutron, sehingga neutron = A − Z.",
            ],
          },
          {
            t: "info",
            s: "Contoh ²³₁₁Na: Z = 11 (11 p, 11 e) dan A = 23 → neutron = 23 − 11 = 12.",
          },
        ],
      },
      {
        judul: "Ion (Kation dan Anion)",
        isi: [
          { t: "p", s: "Ion adalah atom bermuatan listrik karena melepas atau menerima elektron (jumlah proton tetap)." },
          {
            t: "tabel",
            head: ["Jenis Ion", "Proses", "Jumlah Elektron", "Contoh"],
            rows: [
              ["Kation (+)", "Melepas elektron", "e = Z − muatan", "⁵⁶₂₆Fe³⁺: 26 − 3 = 23 e"],
              ["Anion (−)", "Menerima elektron", "e = Z + muatan", "³²₁₆S²⁻: 16 + 2 = 18 e"],
            ],
          },
        ],
      },
      {
        judul: "Isotop, Isobar, dan Isoton",
        isi: [
          {
            t: "tabel",
            head: ["Istilah", "Ciri Utama", "Contoh"],
            rows: [
              ["Isotop", "Nomor atom (Z) sama, nomor massa (A) berbeda", "¹²₆C dan ¹⁴₆C"],
              ["Isobar", "Nomor massa (A) sama, nomor atom (Z) berbeda", "¹⁴₆C dan ¹⁴₇N"],
              ["Isoton", "Jumlah neutron (n) sama, nomor atom berbeda", "³⁹₁₉K (n=20) dan ⁴⁰₂₀Ca (n=20)"],
            ],
          },
        ],
      },
    ],
    interaksi: { kunci: "materi3", judul: "Kalkulator Atom & Klasifikasi Isotop/Isobar/Isoton", petunjuk: "Hitung partikel pada atom/ion, lalu uji pemahaman dengan klasifikasi pasangan atom!" },
    contoh: [
      {
        soal: "Tentukan jumlah proton, neutron, dan elektron pada ion ⁵⁶₂₆Fe³⁺.",
        langkah: [
          "Nomor atom Z = 26, sehingga jumlah proton = 26.",
          "Nomor massa A = 56, sehingga neutron = 56 − 26 = 30.",
          "Muatan 3+ berarti melepas 3 elektron: elektron = 26 − 3 = 23.",
        ],
        jawab: "26 proton, 30 neutron, dan 23 elektron.",
      },
    ],
    cek: [
      { id: "c3-1", materi: 3, tipe: "pg", tanya: "Atom ³⁵₁₇Cl memiliki neutron sebanyak ...", opsi: ["17", "18", "35", "52"], kunci: 1, bahas: "n = A − Z = 35 − 17 = 18." },
      { id: "c3-2", materi: 3, tipe: "pg", tanya: "Pasangan ³⁹₁₉K dan ⁴⁰₂₀Ca termasuk contoh ...", opsi: ["Isotop", "Isobar", "Isoton", "Isoelektron"], kunci: 2, bahas: "Neutron K = 39 − 19 = 20 dan neutron Ca = 40 − 20 = 20 → isoton." },
      { id: "c3-3", materi: 3, tipe: "isian", tanya: "Ion Ca²⁺ (Z = 20) memiliki jumlah elektron sebanyak ...", kunci: ["18"], petunjuk: "Angka", bahas: "Melepas 2 elektron: 20 − 2 = 18." },
    ],
    rangkuman: [
      "Notasi atom ᴬ_Z X: Z = proton, A = proton + neutron, n = A − Z.",
      "Kation (+) melepas elektron (e = Z − muatan); anion (−) menerima elektron (e = Z + muatan).",
      "Isotop: Z sama; Isobar: A sama; Isoton: jumlah neutron sama.",
    ],
  },
  {
    id: 4,
    judul: "Konfigurasi Elektron",
    ringkas: "Susunan elektron pada kulit (K, L, M, N), subkulit (Aufbau, Pauli, Hund), dan elektron valensi.",
    emoji: "🧅",
    pembuka: [
      "Elektron tersusun rapi mengelilingi inti atom sesuai tingkat energinya!",
      "Bagaimana aturan pengisian elektron pada kulit maupun subkulit (orbital)?",
      "Ayo pelajari konfigurasi elektron dan cara menemukan elektron valensi!",
    ],
    bagian: [
      {
        judul: "Konfigurasi Kulit dan Subkulit",
        isi: [
          { t: "p", s: "Susunan elektron mengikuti kulit (K, L, M, N, batas 2n²) dan subkulit: s (2), p (6), d (10), f (14)." },
          {
            t: "tabel",
            head: ["Kulit", "n", "Maks. Elektron (2n²)"],
            rows: [["K", "1", "2"], ["L", "2", "8"], ["M", "3", "18"], ["N", "4", "32"]],
          },
        ],
      },
      {
        judul: "Aturan Aufbau, Larangan Pauli, dan Kaidah Hund",
        isi: [
          {
            t: "ul",
            items: [
              "Prinsip Aufbau: elektron mengisi orbital dengan tingkat energi lebih rendah terlebih dahulu (1s 2s 2p 3s 3p 4s 3d 4p ...).",
              "Larangan Pauli: satu orbital maksimal ditempati dua elektron dengan spin berlawanan.",
              "Kaidah Hund: orbital-orbital dengan tingkat energi sama diisi satu elektron terlebih dahulu sebelum berpasangan.",
            ],
          },
        ],
      },
      {
        judul: "Elektron Valensi",
        isi: [
          { t: "p", s: "Elektron valensi adalah elektron di kulit terluar yang menentukan sifat kimia dan ikatan antaratom." },
          {
            t: "ul",
            items: [
              "Golongan utama (A): dihitung dari elektron pada kulit terluar.",
              "Golongan transisi (blok d): dihitung dari subkulit ns dan (n−1)d.",
            ],
          },
          {
            t: "info",
            s: "Contoh ₂₅Mn ([Ar] 4s² 3d⁵): elektron valensi = 2 + 5 = 7 elektron valensi.",
          },
        ],
      },
    ],
    interaksi: { kunci: "kulit", judul: "Simulasi pengisian kulit elektron", petunjuk: "Pilih unsur (Z = 1–20), tambahkan elektron per kulit, dan amati elektron valensinya." },
    contoh: [
      {
        soal: "Tentukan konfigurasi elektron dan jumlah elektron valensi dari unsur Mangan (₂₅Mn).",
        langkah: [
          "Nomor atom Mn = 25 (jumlah elektron = 25).",
          "Susun menurut Aufbau: 1s² 2s² 2p⁶ 3s² 3p⁶ 4s² 3d⁵ atau [Ar] 4s² 3d⁵.",
          "Elektron valensi unsur blok d dihitung dari subkulit 4s dan 3d: 2 + 5 = 7.",
        ],
        jawab: "[Ar] 4s² 3d⁵ dengan 7 elektron valensi.",
      },
    ],
    cek: [
      { id: "c4-1", materi: 4, tipe: "pg", tanya: "Konfigurasi elektron ₁₃Al per kulit adalah ...", opsi: ["2 8 3", "2 3 8", "2 8 8", "13"], kunci: 0, bahas: "13 elektron: K = 2, L = 8, M = 3 → 2 8 3." },
      { id: "c4-2", materi: 4, tipe: "pg", tanya: "Setelah subkulit 3p, subkulit berikutnya yang terisi menurut Aufbau adalah ...", opsi: ["3d", "4s", "4p", "4d"], kunci: 1, bahas: "Subkulit 4s berenergi lebih rendah daripada 3d." },
      { id: "c4-3", materi: 4, tipe: "bs", tanya: "Satu orbital maksimal ditempati dua elektron dengan arah spin berlawanan.", kunci: true, bahas: "Sesuai asas Larangan Pauli." },
    ],
    rangkuman: [
      "Kulit K, L, M, N menampung maksimal 2n² elektron.",
      "Pengisian orbital mengikuti Aufbau, Larangan Pauli, dan Kaidah Hund.",
      "Elektron valensi menentukan sifat kimia dan ikatan atom.",
    ],
  },
  {
    id: 5,
    judul: "Sistem Periodik Unsur",
    ringkas: "Pengertian SPU, 18 golongan, 7 periode, pengelompokan logam/nonlogam/metaloid, dan tabel interaktif.",
    emoji: "📊",
    pembuka: [
      "Kenapa tabel periodik berbentuk bertingkat dan berkelompok?",
      "Susunannya berhubungan langsung dengan nomor atom dan konfigurasi elektron!",
      "Ayo kenali golongan, periode, dan pengelompokan unsur di Sistem Periodik Unsur (SPU)!",
    ],
    bagian: [
      {
        judul: "Pengertian SPU, Golongan, dan Periode",
        isi: [
          { t: "p", s: "SPU modern menyusun unsur berdasarkan kenaikan nomor atom dan kemiripan sifat, terdiri dari 18 golongan (kolom) dan 7 periode (baris)." },
          {
            t: "ul",
            items: [
              "Golongan: kemiripan sifat kimia (golongan utama = jumlah elektron valensi).",
              "Periode: jumlah kulit elektron yang terisi.",
            ],
          },
        ],
      },
      {
        judul: "Pengelompokan Unsur",
        isi: [
          {
            t: "ul",
            items: [
              "Logam: mengilap, dapat ditempa, konduktor listrik baik (contoh golongan alkali IA & alkali tanah IIA).",
              "Nonlogam: tidak mengilap, konduktor buruk (contoh halogen VIIA & gas mulia VIIIA).",
              "Metaloid: sifat peralihan antara logam dan nonlogam.",
            ],
          },
          {
            t: "info",
            s: "Unsur 113, 115, 117, 118 bernama resmi Nihonium (Nh), Moskovium (Mc), Tenesin (Ts), dan Oganeson (Og).",
          },
        ],
      },
    ],
    interaksi: { kunci: "orbital", judul: "Tabel Periodik Interaktif & Diagram Orbital", petunjuk: "Klik unsur apa saja pada tabel periodik untuk melihat nomor atom, massa, konfigurasi, golongan, dan periodenya." },
    contoh: [
      {
        soal: "Unsur ₃₅Br memiliki konfigurasi [Ar] 4s² 3d¹⁰ 4p⁵. Di golongan dan periode manakah Bromin berada?",
        langkah: [
          "Kulit terluar yang terisi adalah n = 4 → periode 4.",
          "Elektron terakhir mengisi subkulit p → golongan utama (A).",
          "Elektron valensi pada kulit ke-4 adalah 4s² 4p⁵ = 7 → golongan VIIA (Halogen).",
        ],
        jawab: "Golongan VIIA, periode 4.",
      },
    ],
    cek: [
      { id: "c5-1", materi: 5, tipe: "pg", tanya: "Jumlah golongan dan periode pada tabel periodik modern adalah ...", opsi: ["7 golongan dan 18 periode", "18 golongan dan 7 periode", "8 golongan dan 8 periode", "10 golongan dan 7 periode"], kunci: 1, bahas: "SPU modern terdiri atas 18 kolom vertikal (golongan) dan 7 baris horizontal (periode)." },
      { id: "c5-2", materi: 5, tipe: "pg", tanya: "Unsur dengan konfigurasi [Ne] 3s² 3p⁴ terletak pada ...", opsi: ["Golongan IVA, periode 3", "Golongan VIA, periode 3", "Golongan VIA, periode 2", "Golongan IVB, periode 3"], kunci: 1, bahas: "Kulit terluar n = 3 (periode 3) dan elektron valensi 2 + 4 = 6 (VIA)." },
      { id: "c5-3", materi: 5, tipe: "bs", tanya: "Unsur pada golongan yang sama umumnya memiliki kemiripan sifat kimia.", kunci: true, bahas: "Kemiripan elektron valensi dalam satu golongan menyebabkan kemiripan sifat kimia." },
    ],
    rangkuman: [
      "SPU disusun berdasarkan kenaikan nomor atom dan kemiripan sifat.",
      "Terdiri atas 18 golongan (kolom) dan 7 periode (baris).",
      "Periode = jumlah kulit terisi; Golongan utama = jumlah elektron valensi.",
      "Unsur dibagi menjadi logam, nonlogam, dan metaloid.",
    ],
  },
  {
    id: 6,
    judul: "Sifat Keperiodikan Unsur",
    ringkas: "Jari-jari atom, energi ionisasi, afinitas elektron, dan keelektronegatifan.",
    emoji: "📈",
    pembuka: [
      "Kamu sudah sampai bab terakhir. Hebat!",
      "Bagaimana sifat ukuran atom dan kekuatan tarikan elektron berubah di dalam tabel periodik?",
      "Yuk analisis 4 sifat keperiodikan unsur: jari-jari atom, energi ionisasi, afinitas elektron, dan keelektronegatifan!",
    ],
    bagian: [
      {
        judul: "Pengertian & Jari-Jari Atom",
        isi: [
          { t: "p", s: "Sifat keperiodikan adalah perubahan teratur sifat unsur seiring kenaikan nomor atom, dipengaruhi tarikan inti dan jumlah kulit." },
          {
            t: "ul",
            items: [
              "Dalam 1 golongan (atas → bawah): jari-jari membesar karena jumlah kulit bertambah.",
              "Dalam 1 periode (kiri → kanan): jari-jari mengecil karena muatan inti makin kuat menarik elektron.",
            ],
          },
        ],
      },
      {
        judul: "Energi Ionisasi, Afinitas Elektron, dan Keelektronegatifan",
        isi: [
          {
            t: "tabel",
            head: ["Sifat Keperiodikan", "Pengertian", "Dalam 1 Periode (Kiri → Kanan)", "Dalam 1 Golongan (Atas → Bawah)"],
            rows: [
              ["Jari-jari atom", "Jarak inti ke kulit terluar", "Mengecil", "Membesar"],
              ["Energi ionisasi", "Energi melepas 1 elektron atom gas", "Cenderung meningkat", "Cenderung menurun"],
              ["Afinitas elektron", "Perubahan energi saat menerima 1 elektron", "Kecenderungan makin besar", "Tidak selalu teratur (cenderung turun)"],
              ["Keelektronegatifan", "Kemampuan menarik pasangan elektron ikatan", "Meningkat (F tertinggi)", "Menurun"],
            ],
          },
          {
            t: "info",
            s: "Energi ionisasi meningkat dari kiri ke kanan dalam satu periode karena muatan inti makin kuat menarik elektron valensi. Fluorin (F) memiliki keelektronegatifan tertinggi.",
          },
        ],
      },
    ],
    interaksi: { kunci: "keperiodikan", judul: "Simulasi Tren Sifat Keperiodikan", petunjuk: "Pilih salah satu sifat keperiodikan dan klik unsur untuk membandingkan tren dalam satu periode dan satu golongan." },
    contoh: [
      {
        soal: "Mengapa energi ionisasi cenderung meningkat dari kiri ke kanan dalam satu periode?",
        langkah: [
          "Dalam satu periode, jumlah kulit atom sama.",
          "Dari kiri ke kanan, nomor atom (jumlah proton) bertambah sehingga muatan inti efektif meningkat.",
          "Muatan inti makin kuat menarik elektron valensi, sehingga butuh energi lebih besar untuk melepaskan elektron.",
        ],
        jawab: "Karena muatan inti makin kuat menarik elektron valensi.",
      },
    ],
    cek: [
      { id: "c6-1", materi: 6, tipe: "pg", tanya: "Dalam satu golongan dari atas ke bawah, jari-jari atom cenderung ...", opsi: ["Mengecil karena muatan inti melemah", "Membesar karena jumlah kulit atom bertambah", "Tetap sama", "Hilang elektron valensinya"], kunci: 1, bahas: "Bertambahnya jumlah kulit membuat jarak elektron terluar dari inti makin besar." },
      { id: "c6-2", materi: 6, tipe: "pg", tanya: "Unsur yang memiliki keelektronegatifan tertinggi di tabel periodik adalah ...", opsi: ["Litium (Li)", "Oksigen (O)", "Fluorin (F)", "Natrium (Na)"], kunci: 2, bahas: "Fluorin (F) adalah unsur paling elektronegatif." },
      { id: "c6-3", materi: 6, tipe: "bs", tanya: "Energi ionisasi adalah energi yang diperlukan untuk melepaskan satu elektron dari atom netral dalam wujud gas.", kunci: true, bahas: "Definisi tepat energi ionisasi." },
    ],
    rangkuman: [
      "Jari-jari atom: kiri → kanan mengecil; atas → bawah membesar.",
      "Energi ionisasi, afinitas elektron, dan keelektronegatifan: kiri → kanan cenderung meningkat; atas → bawah cenderung menurun.",
      "Fluorin (F) memiliki keelektronegatifan tertinggi.",
    ],
  },
];

export const getMateri = (id: number) => MATERI.find((m) => m.id === id);
