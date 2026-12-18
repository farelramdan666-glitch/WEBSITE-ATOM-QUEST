import type { PetEventKind } from "../core/petBus";
import type { DailyMission } from "../core/store";

/** Ucapan & fun fact pet: singkat (1 baris), menyesuaikan tahap Lv 1–4. */

export const EVENT_LINE: Record<PetEventKind, string> = {
  materi_selesai: "Materi lengkap!",
  materi_baru: "Materi baru terbuka!",
  level_naik: "Hore, naik level!",
  menetas: "Aku menetas! Halo dunia!",
  kuis_benar: "Tepat sekali!",
  kuis_streak: "Wah, streak benar beruntun!",
  kuis_salah: "Gapapa, lanjut soal berikutnya!",
  kuis_lulus: "Keren, kamu lulus KKM!",
  kuis_belum: "Belum lulus KKM, yuk coba lagi!",
  koin: "Koinmu bertambah.",
  kembali: "Selamat datang kembali!",
  mengantuk: "Zzz…",
  game_bagus: "Mantap!",
  game_biasa: "Seru! Coba sekali lagi.",
  lab_ok: "Eksperimen berhasil!",
  tahap: "Lanjut, ya.",
  minigame: "Seru sekali!",
};

export const EVENT_HAPPY: PetEventKind[] = [
  "materi_selesai",
  "materi_baru",
  "level_naik",
  "menetas",
  "kuis_benar",
  "kuis_streak",
  "kuis_lulus",
  "kembali",
  "game_bagus",
  "lab_ok",
  "minigame",
];

export const EVENT_PRIORITY: Record<PetEventKind, number> = {
  menetas: 9,
  level_naik: 8,
  materi_selesai: 8,
  kuis_lulus: 8,
  kuis_belum: 8,
  kuis_streak: 7,
  kuis_benar: 6,
  kuis_salah: 6,
  materi_baru: 6,
  lab_ok: 6,
  game_bagus: 6,
  game_biasa: 6,
  minigame: 6,
  kembali: 5,
  tahap: 3,
  mengantuk: 2,
  koin: 1,
};

/** Fun fact singkat Struktur Atom (Kimia Kelas X) */
export const ATOM_FUN_FACTS: string[] = [
  "Fun fact: 99,9% isi atom sebenarnya ruang kosong!",
  "Fun fact: Nomor atom = jumlah proton di inti.",
  "Fun fact: Elektron 1.836x lebih ringan dari proton!",
  "Fun fact: Isotop punya proton sama, neutron beda.",
  "Fun fact: Kulit K cuma muat maks 2 elektron (2n²).",
  "Fun fact: Elektron valensi menentukan golongan unsur.",
  "Fun fact: Jumlah kulit elektron = nomor periode.",
  "Fun fact: Kation (+) melepas elektron, anion (−) menerima.",
];

/** Sapaan per tahap (Lv 2 Bayi = polos, Lv 3 Remaja = semangat, Lv 4 Dewasa = percaya diri) */
const GREET_BY_STAGE: Record<1 | 2 | 3, string[]> = {
  1: ["Halo kakak! Aku masih bayi, ayo belajar bareng!", "Hihi, atom itu kecil banget ya kak?", "Kakak semangat ya, aku temenin!"],
  2: ["Siap kuasai kimia hari ini? Hint Kuis sudah aktif!", "Fokus sedikit lagi, kamu pasti paham!", "Yuk kejar target belajar hari ini!"],
  3: ["Sebagai partner Dewasa, bonus +10% Koin & XP aktif!", "Struktur atom sudah di genggaman kita!", "Ayo pecahkan rekor nilai terbaikmu!"],
};

/** Dialog kegelian/salting saat spam tap (3–5x cepat) */
const TICKLE_BY_STAGE: Record<1 | 2 | 3, string[]> = {
  1: ["Hihihi geli kak! Jangan dicolek terus~", "Aduh aduh aku salting hihi!"],
  2: ["Hehe geli tauu! Stop dulu dong~", "Waduh, aku jadi salting nih!"],
  3: ["Haha geli! Mentang-mentang sudah akrab ya~", "Eh jangan digelitik terus, nanti makin sayang!"],
};

/** Dialog elus (long press) */
const PETTING_BY_STAGE: Record<1 | 2 | 3, string[]> = {
  1: ["Nyaa~ hangat banget dielus kakak!", "Hihi nyaman… sayang kakak!"],
  2: ["Asyik dielus! Semangatku langsung naik!", "Makasih ya sudah perhatian!"],
  3: ["Nyaman sekali! Ayo lanjut taklukkan kimia!", "Terima kasih, partner terbaik!"],
};

export const EGG_LINE = "Telur bergoyang hangat! Selesaikan Materi 1.";
export const HUNGRY_LINE = "Perutku keroncongan… kasih makan, yuk!";
export const BORED_LINE = "Ayo main sebentar!";

/** Pengingat konsep 1 kalimat per materi (tanpa membocorkan jawaban) untuk fitur Hint Kuis */
export const MATERI_HINT: Record<number, string[]> = {
  1: [
    "Ingat urutan model atom: Dalton (bola pejal) → Thomson (roti kismis) → Rutherford (inti) → Bohr (kulit) → Kuantum (orbital).",
    "Percobaan lempeng emas Rutherford membuktikan atom punya inti kecil bermuatan positif di pusat.",
  ],
  2: [
    "Proton (+) & neutron (0) ada di inti atom, sedangkan elektron (−) mengelilingi inti.",
    "Pada atom netral, jumlah proton selalu sama dengan jumlah elektron.",
  ],
  3: [
    "Nomor atom (Z) = jumlah proton; Nomor massa (A) = proton + neutron.",
    "Isotop = proton sama, Isobar = massa (A) sama, Isoton = neutron (A−Z) sama.",
  ],
  4: [
    "Kapasitas maksimum kulit ke-n adalah 2n² (K=2, L=8, M=18, N=32).",
    "Elektron valensi adalah elektron pada kulit terluar (maksimal 8 pada golongan utama).",
  ],
  5: [
    "Jumlah kulit menunjukkan nomor periode; elektron valensi menunjukkan nomor golongan (A).",
    "Golongan IA = alkali, IIA = alkali tanah, VIIA = halogen, VIIIA = gas mulia.",
  ],
  6: [
    "Dalam satu periode (kiri→kanan): jari-jari mengecil, energi ionisasi & keelektronegatifan membesar.",
    "Dalam satu golongan (atas→bawah): jumlah kulit bertambah sehingga jari-jari atom membesar.",
  ],
};

export function getQuizConceptHint(materi: number, seed = 0): string {
  const list = MATERI_HINT[materi] ?? MATERI_HINT[1];
  return list[Math.abs(seed) % list.length];
}

export function getTapDialog(stage: 0 | 1 | 2 | 3, mission: DailyMission | undefined, count: number): string {
  if (stage === 0) return EGG_LINE;
  const bucket = count % 3;
  if (bucket === 0) {
    const list = GREET_BY_STAGE[stage];
    return list[Math.floor(count / 3) % list.length];
  }
  if (bucket === 1) {
    return ATOM_FUN_FACTS[Math.floor(count / 3) % ATOM_FUN_FACTS.length];
  }
  if (mission) {
    if (!mission.concept) return "Misi harian: baca 1 konsep materi dulu, yuk!";
    if (!mission.lab) return "Misi harian: coba 1 eksperimen di Lab virtual!";
    if (!mission.game) return "Misi harian: mainkan 1 ronde Game, yuk!";
    return "Hebat! Semua misi harianmu hari ini sudah beres!";
  }
  return GREET_BY_STAGE[stage][0];
}

export function getTickleDialog(stage: 0 | 1 | 2 | 3, count: number): string {
  if (stage === 0) return EGG_LINE;
  const list = TICKLE_BY_STAGE[stage];
  return list[count % list.length];
}

export function getPettingDialog(stage: 0 | 1 | 2 | 3, count: number): string {
  if (stage === 0) return EGG_LINE;
  const list = PETTING_BY_STAGE[stage];
  return list[count % list.length];
}

const PAGE_LINES: { match: (p: string) => boolean; lines: string[] }[] = [
  { match: (p) => p.startsWith("/materi/"), lines: ["Pelan-pelan saja.", "Kamu pasti bisa!"] },
  { match: (p) => p.startsWith("/materi"), lines: ["Pilih materi, yuk!", "Satu langkah tiap hari."] },
  { match: (p) => p.startsWith("/lab"), lines: ["Ayo bereksperimen!", "Mencoba itu seru."] },
  { match: (p) => p.startsWith("/game"), lines: ["Pilih game, yuk!", "Santai dulu boleh."] },
  { match: (p) => p.startsWith("/kuis"), lines: ["Tarik napas dulu.", "Kamu sudah siap."] },
  { match: () => true, lines: ["Semangat belajar!", "Aku di sini."] },
];

export function pageLine(path: string, n: number): string {
  const set = PAGE_LINES.find((p) => p.match(path))!.lines;
  return set[n % set.length];
}
