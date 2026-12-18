/* Data statis: pet, unsur, materi, bank soal */
window.AQ = window.AQ || {};

AQ.PETS = [
  { id: "fox",     label: "Rubah",   egg: "egg-fox",     grown: "pet-fox",      name: "Foxy" },
  { id: "bunny",   label: "Kelinci", egg: "egg-bunny",   grown: "pet-bunny",    name: "Bunny" },
  { id: "cat",     label: "Kucing",  egg: "egg-cat",     grown: "pet-catshark", name: "Mimo" },
  { id: "penguin", label: "Pinguin", egg: "egg-penguin", grown: "pet-penguin",  name: "Pingu" }
];
AQ.petById = function (id) { return AQ.PETS.filter(function (p) { return p.id === id; })[0] || AQ.PETS[0]; };
AQ.petImg = function (id, hatched) {
  var p = AQ.petById(id);
  return "img/" + (hatched ? "mascot/" + p.grown : "pets/" + p.egg) + ".webp";
};

/* Unsur 1-20 */
AQ.EL = ["", "H:Hidrogen", "He:Helium", "Li:Litium", "Be:Berilium", "B:Boron", "C:Karbon", "N:Nitrogen", "O:Oksigen", "F:Fluor", "Ne:Neon",
  "Na:Natrium", "Mg:Magnesium", "Al:Aluminium", "Si:Silikon", "P:Fosforus", "S:Belerang", "Cl:Klor", "Ar:Argon", "K:Kalium", "Ca:Kalsium"]
  .map(function (s) { if (!s) return null; var a = s.split(":"); return { sym: a[0], name: a[1] }; });

/* Konfigurasi Bohr untuk Z <= 20 (kulit 2, 8, 8, 2) */
AQ.bohr = function (e) {
  var caps = [2, 8, 8, 8], out = [];
  for (var i = 0; i < caps.length && e > 0; i++) { var t = Math.min(caps[i], e); out.push(t); e -= t; }
  return out;
};
/* Konfigurasi kuantum */
AQ.quantum = function (e) {
  var order = [["1s", 2], ["2s", 2], ["2p", 6], ["3s", 2], ["3p", 6], ["4s", 2], ["3d", 10], ["4p", 6]], out = [];
  var sup = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
  order.forEach(function (o) { if (e <= 0) return; var t = Math.min(o[1], e); e -= t; out.push(o[0] + String(t).split("").map(function (c) { return sup[c]; }).join("")); });
  return out.join(" ");
};

/* ---------------- MATERI ---------------- */
AQ.MATERI = [
  { id: 1, title: "Partikel Penyusun Atom", short: "Partikel subatom", concepts: [
    { h: "Atom punya bagian yang lebih kecil", b: ["Atom bukan partikel terkecil", "Tersusun dari proton, neutron, dan elektron", "Disebut partikel subatom"], viz: { t: "atom", p: 6, n: 6, e: 6, cap: "Atom karbon: 6 proton, 6 neutron, 6 elektron" } },
    { h: "Proton: bermuatan positif", b: ["Muatan +1, massa 1 sma", "Berada di inti atom", "Ditemukan Goldstein (1886)"], viz: { t: "formula", v: "p⁺", cap: "Proton" } },
    { h: "Neutron: tidak bermuatan", b: ["Muatan 0, massa 1 sma", "Berada di inti bersama proton", "Ditemukan Chadwick (1932)"], viz: { t: "formula", v: "n⁰", cap: "Neutron" } },
    { h: "Elektron: bermuatan negatif", b: ["Muatan −1, massa sekitar 1/1840 sma", "Bergerak mengelilingi inti pada kulit atom", "Ditemukan J.J. Thomson (1897)"], viz: { t: "formula", v: "e⁻", cap: "Elektron" } }
  ], check: [
    { q: "Partikel bermuatan positif di dalam inti atom adalah…", o: ["Proton", "Neutron", "Elektron", "Positron"], e: "Proton bermuatan +1 dan berada di inti." },
    { q: "Neutron ditemukan oleh…", o: ["Chadwick", "Thomson", "Goldstein", "Rutherford"], e: "James Chadwick menemukan neutron pada 1932." },
    { q: "Partikel dengan massa paling kecil adalah…", o: ["Elektron", "Proton", "Neutron", "Inti atom"], e: "Massa elektron sekitar 1/1840 massa proton." }
  ] },
  { id: 2, title: "Perkembangan Model Atom", short: "Model atom", concepts: [
    { h: "Dalton: bola pejal", b: ["Atom tak dapat dibagi lagi", "Atom unsur sama, identik", "Seperti bola biliar"], viz: { t: "formula", v: "●", cap: "Model Dalton (1803)" } },
    { h: "Thomson: roti kismis", b: ["Atom bola positif", "Elektron tersebar di dalamnya", "Berawal dari penemuan elektron"], viz: { t: "formula", v: "◍", cap: "Model Thomson (1897)" } },
    { h: "Rutherford: ada inti atom", b: ["Percobaan sinar alfa pada lempeng emas", "Hampir seluruh massa ada di inti yang kecil dan positif", "Elektron mengelilingi inti"], viz: { t: "atom", p: 2, n: 2, e: 2, cap: "Model Rutherford (1911)" } },
    { h: "Bohr: elektron di kulit", b: ["Elektron mengelilingi inti pada tingkat energi tertentu", "Berpindah kulit dengan menyerap atau melepas energi", "Cocok untuk atom hidrogen"], viz: { t: "atom", p: 11, n: 12, e: 11, cap: "Model Bohr (1913), contoh Na" } },
    { h: "Mekanika kuantum: orbital", b: ["Elektron tidak punya lintasan pasti", "Yang ada: kebolehjadian di orbital", "Dikembangkan Schrödinger dan Heisenberg"], viz: { t: "formula", v: "ψ", cap: "Model kuantum (1926)" } }
  ], check: [
    { q: "Model atom “roti kismis” dikemukakan oleh…", o: ["Thomson", "Dalton", "Bohr", "Rutherford"], e: "Thomson menggambarkan elektron tersebar dalam bola positif." },
    { q: "Percobaan hamburan sinar alfa pada lempeng emas menyimpulkan bahwa…", o: ["Atom punya inti kecil, padat, dan positif", "Atom berupa bola pejal", "Elektron tersebar merata", "Elektron berada di orbital"], e: "Sebagian besar sinar alfa lurus, sebagian kecil terpantul: ada inti." },
    { q: "Elektron mengelilingi inti pada tingkat energi tertentu menurut model…", o: ["Bohr", "Dalton", "Thomson", "Rutherford"], e: "Bohr memperkenalkan kulit atau tingkat energi." }
  ] },
  { id: 3, title: "Nomor Atom dan Nomor Massa", short: "Nomor atom dan massa", concepts: [
    { h: "Nomor atom (Z)", b: ["Z = jumlah proton", "Menjadi identitas unsur", "Atom netral: elektron = proton"], viz: { t: "formula", v: "Z = p", cap: "Nomor atom" } },
    { h: "Nomor massa (A)", b: ["A = proton + neutron", "Neutron = A − Z", "Satuannya sma"], viz: { t: "formula", v: "A = p + n", cap: "Nomor massa" } },
    { h: "Notasi atom", b: ["Ditulis ᴬ_Z X", "Contoh ²³₁₁Na: p = 11, n = 12, e = 11", "A di kiri atas, Z di kiri bawah"], viz: { t: "atom", p: 11, n: 12, e: 11, cap: "²³₁₁Na" } },
    { h: "Ion", b: ["Kation (+): melepas elektron", "Anion (−): menerima elektron", "Elektron = Z − muatan"], viz: { t: "atom", p: 12, n: 12, e: 10, cap: "Mg²⁺ : 12 proton, 10 elektron" } }
  ], check: [
    { q: "Nomor atom menyatakan jumlah…", o: ["Proton", "Neutron", "Proton + neutron", "Elektron valensi"], e: "Z = jumlah proton." },
    { q: "Atom ²³₁₁Na memiliki neutron sebanyak…", o: ["12", "11", "23", "34"], e: "n = A − Z = 23 − 11 = 12." },
    { q: "Ion Mg²⁺ (Z = 12) memiliki elektron sebanyak…", o: ["10", "12", "14", "24"], e: "Elektron = 12 − 2 = 10." }
  ] },
  { id: 4, title: "Isotop, Isobar, dan Isoton", short: "Isotop, isobar, isoton", concepts: [
    { h: "Isotop: Z sama", b: ["Nomor atom sama, nomor massa beda", "Contoh ¹²₆C dan ¹⁴₆C", "Sifat kimia sama"], viz: { t: "formula", v: "¹²C ¹⁴C", cap: "Isotop karbon" } },
    { h: "Isobar: A sama", b: ["Nomor massa sama, nomor atom beda", "Contoh ¹⁴₆C dan ¹⁴₇N", "Sifat kimia berbeda"], viz: { t: "formula", v: "¹⁴C ¹⁴N", cap: "Isobar" } },
    { h: "Isoton: neutron sama", b: ["Jumlah neutron sama", "Contoh ³¹₁₅P dan ³²₁₆S (n = 16)", "Hitung n = A − Z"], viz: { t: "formula", v: "n = 16", cap: "Isoton P dan S" } }
  ], check: [
    { q: "¹²₆C dan ¹⁴₆C adalah pasangan…", o: ["Isotop", "Isobar", "Isoton", "Isomer"], e: "Z sama (6), A berbeda." },
    { q: "¹⁴₆C dan ¹⁴₇N adalah pasangan…", o: ["Isobar", "Isotop", "Isoton", "Isoelektron"], e: "A sama (14), Z berbeda." },
    { q: "³¹₁₅P dan ³²₁₆S adalah pasangan…", o: ["Isoton", "Isotop", "Isobar", "Bukan ketiganya"], e: "Neutron P = 16, S = 16." }
  ] },
  { id: 5, title: "Konfigurasi Elektron Model Bohr", short: "Konfigurasi Bohr", concepts: [
    { h: "Kulit atom", b: ["Kulit K, L, M, N untuk n = 1, 2, 3, 4", "Elektron mengisi dari kulit terdalam", "Sebelum ke kulit berikutnya, kulit harus penuh"], viz: { t: "atom", p: 8, n: 8, e: 8, cap: "Oksigen: 2, 6" } },
    { h: "Daya tampung kulit", b: ["Maksimum 2n² elektron", "K = 2, L = 8, M = 18, N = 32", "Kulit terluar maksimum 8"], viz: { t: "formula", v: "2n²", cap: "Maksimum elektron per kulit" } },
    { h: "Elektron valensi", b: ["Elektron di kulit terluar", "Na: 2, 8, 1 → valensi 1", "Cl: 2, 8, 7 → valensi 7"], viz: { t: "atom", p: 17, n: 18, e: 17, cap: "Klor: 2, 8, 7" } }
  ], check: [
    { q: "Elektron maksimum pada kulit M (n = 3) adalah…", o: ["18", "8", "32", "2"], e: "2n² = 2 × 9 = 18." },
    { q: "Konfigurasi elektron Na (Z = 11) adalah…", o: ["2, 8, 1", "2, 8, 8", "2, 9", "2, 7, 2"], e: "K = 2, L = 8, sisa 1 di M." },
    { q: "Elektron valensi atom Cl (Z = 17) adalah…", o: ["7", "17", "8", "1"], e: "Konfigurasi 2, 8, 7 → valensi 7." }
  ] },
  { id: 6, title: "Konfigurasi Elektron Model Kuantum", short: "Konfigurasi kuantum", concepts: [
    { h: "Bilangan kuantum", b: ["n: kulit utama", "l: subkulit (s, p, d, f)", "m dan s: orbital dan spin"], viz: { t: "formula", v: "n l m s", cap: "Empat bilangan kuantum" } },
    { h: "Subkulit dan orbital", b: ["s: 1 orbital (maks 2 e)", "p: 3 orbital (maks 6 e)", "d: 5 orbital (maks 10 e)"], viz: { t: "formula", v: "s p d f", cap: "Subkulit" } },
    { h: "Tiga aturan pengisian", b: ["Aufbau: dari energi terendah", "Pauli: tak ada 4 bilangan kuantum sama", "Hund: isi orbital sejenis satu-satu dulu"], viz: { t: "formula", v: "1s 2s 2p 3s 3p 4s 3d", cap: "Urutan pengisian" } },
    { h: "Contoh penulisan", b: ["₁₇Cl: 1s² 2s² 2p⁶ 3s² 3p⁵", "₂₀Ca: 1s² 2s² 2p⁶ 3s² 3p⁶ 4s²", "Jumlah pangkat = jumlah elektron"], viz: { t: "formula", v: "1s² 2s² 2p⁶ …", cap: "Konfigurasi kuantum" } }
  ], check: [
    { q: "Subkulit yang ada pada kulit n = 2 adalah…", o: ["s dan p", "hanya s", "s, p, dan d", "s, p, d, dan f"], e: "Kulit ke-n punya n subkulit: 2s dan 2p." },
    { q: "Konfigurasi elektron ₁₇Cl adalah…", o: ["1s² 2s² 2p⁶ 3s² 3p⁵", "1s² 2s² 2p⁶ 3s² 3p⁶", "1s² 2s² 2p⁶ 3s⁷", "1s² 2s² 2p⁵ 3s² 3p⁶"], e: "Total 17 elektron; 3p terisi 5." },
    { q: "Aturan pengisian elektron mulai dari subkulit berenergi paling rendah disebut…", o: ["Aufbau", "Pauli", "Hund", "Dalton"], e: "Prinsip Aufbau." }
  ] }
];

/* Bank soal kuis akhir (semua soal cek pemahaman, id = m{materi}q{no}) */
AQ.BANK = [];
AQ.MATERI.forEach(function (m) {
  m.check.forEach(function (c, i) { AQ.BANK.push({ id: "m" + m.id + "q" + (i + 1), mat: m.id, q: c.q, o: c.o, e: c.e }); });
});

/* Badge */
AQ.BADGES = [
  { id: "explorer", name: "Penjelajah Atom", how: "Selesaikan Materi 1" },
  { id: "scientist", name: "Ilmuwan Cilik", how: "Bangun atom di Lab" },
  { id: "gamer", name: "Jago Kilat", how: "Skor 7+ di salah satu game" },
  { id: "buddy", name: "Sahabat Pet", how: "Beri makan pet 3 kali" },
  { id: "master", name: "Master Atom", how: "Lulus kuis akhir" }
];
