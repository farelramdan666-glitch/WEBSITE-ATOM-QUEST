import type { Character, Mood, PetType, UserData } from "./types";
import { LENCANA } from "../data/lencana";

export const KKM = 70;

export const REWARD = {
  materi: { xp: 50, coins: 20 },
  cek: { xp: 5, coins: 2 },
  lab: { xp: 40, coins: 15 },
  kuis: { xp: 60, coins: 25 },
  kuisAkhir: { xp: 150, coins: 60 },
};

// Level n dimulai dari XP = 25 (n-1)(n+2): L2 = 100, L3 = 250, L4 = 450, ...
export const xpForLevel = (n: number) => 25 * (n - 1) * (n + 2);
export function levelFromXp(xp: number): number {
  let n = 1;
  while (xp >= xpForLevel(n + 1)) n++;
  return n;
}
export function levelProgress(xp: number) {
  const level = levelFromXp(xp);
  const base = xpForLevel(level);
  const next = xpForLevel(level + 1);
  return { level, cur: xp - base, need: next - base, pct: Math.min(100, ((xp - base) / (next - base)) * 100) };
}

export function cleanName(s: string, max = 20) {
  // eslint-disable-next-line no-control-regex
  return s.replace(/[\u0000-\u001f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, max);
}

export function createUser(p: {
  name: string;
  character: Character;
  petType: PetType;
  petName: string;
  absen?: number;
  kodeKelas?: string;
  uid?: string;
  email?: string;
  photoURL?: string;
  lastLoginAt?: number;
}): UserData {
  return {
    version: 1,
    profile: {
      name: cleanName(p.name),
      character: p.character,
      absen: p.absen,
      kodeKelas: p.kodeKelas,
      uid: p.uid,
    },
    stats: { xp: 0, coins: 20 },
    progress: {
      materi: { "1": "berjalan", "2": "terkunci", "3": "terkunci", "4": "terkunci", "5": "terkunci", "6": "terkunci" },
      cekRewarded: [],
      lab: { e1: false, e2: false, e3: false },
      kuis: {},
      game: { g1: 0, g2: 0, g3: 0 },
      g3Level: 0,
    },
    pet: {
      type: p.petType,
      name: cleanName(p.petName) || defaultPetName(p.petType),
      hunger: 80,
      happy: 80,
      items: [],
      equipped: [],
      foods: { apel: 2 },
      lastTick: Date.now(),
      feedCount: 0,
      playCount: 0,
    },
    badges: [],
    createdAt: Date.now(),
  };
}

export const defaultPetName = (t: PetType) => ({ fox: "Foxy", bunny: "Bunny", cat: "Kitty", penguin: "Pingu" })[t];
export const PET_LABEL: Record<PetType, string> = { fox: "Rubah", bunny: "Kelinci", cat: "Kucing", penguin: "Pinguin" };

export const materiDone = (d: UserData) => Object.values(d.progress.materi).filter((s) => s === "selesai").length;

/**
 * Mengecek apakah akun benar-benar memiliki progres belajar tersimpan
 * (bukan state awal kosong dari createUser() dengan 0 materi & 0 XP).
 */
export function hasSavedLearningProgress(d: UserData): boolean {
  if (d.stats.xp > 0) return true;
  if (materiDone(d) > 0) return true;
  if ((d.progress.cekRewarded?.length ?? 0) > 0) return true;
  if (Object.values(d.progress.lab).some(Boolean)) return true;
  if (Object.values(d.progress.kuis).some((k) => k.lulus || (k.best ?? 0) > 0)) return true;
  if (Object.values(d.progress.game).some((g) => (g ?? 0) > 0)) return true;
  if (
    (d.progress.lastPos && Object.keys(d.progress.lastPos).length > 0) ||
    (d.progress.lastBagian && Object.keys(d.progress.lastBagian).length > 0)
  ) {
    return true;
  }
  if ((d.badges?.length ?? 0) > 0) return true;
  if ((d.pet.feedCount ?? 0) > 0 || (d.pet.playCount ?? 0) > 0 || (d.pet.items?.length ?? 0) > 0) return true;
  return false;
}

export type MateriDisplayState = "terkunci" | "belum_mulai" | "sedang" | "selesai";

/** Status materi tunggal yang konsisten di seluruh UI (beranda, daftar, peta, profil). */
export function getMateriDisplayState(d: UserData, id: number, closedByTeacher = false): MateriDisplayState {
  const st = d.progress.materi[id];
  if (closedByTeacher || st === "terkunci") return "terkunci";
  if (st === "selesai") return "selesai";
  const pos = d.progress.lastPos?.[id];
  const bag = d.progress.lastBagian?.[id];
  if ((pos && (pos.step > 0 || pos.bagian > 0)) || bag !== undefined) return "sedang";
  return "belum_mulai";
}

// 0 telur, 1 menetas, 2 tumbuh, 3 dewasa
export function petStage(d: UserData): 0 | 1 | 2 | 3 {
  const n = materiDone(d);
  if (d.progress.materi["1"] !== "selesai") return 0;
  if (n >= 6) return 3;
  if (n >= 3) return 2;
  return 1;
}
export const STAGE_NAME = ["Lv 1 · Telur", "Lv 2 · Bayi", "Lv 3 · Remaja", "Lv 4 · Dewasa"];

/** Bonus pasif Lv 4 (Dewasa): +10% Koin & XP di mini-game Pet. */
export function applyPetStageBonus(stage: 0 | 1 | 2 | 3, xp: number, coins: number) {
  if (stage < 3) return { xp, coins, bonus: false };
  return {
    xp: xp > 0 ? Math.ceil(xp * 1.1) : 0,
    coins: coins > 0 ? Math.ceil(coins * 1.1) : 0,
    bonus: true,
  };
}

export function petMood(d: UserData): Mood {
  const { hunger, happy } = d.pet;
  if (hunger < 30 || happy < 30) return "sad";
  if (hunger >= 65 && happy >= 65) return "happy";
  return "normal";
}

// Penurunan perlahan; tidak pernah jatuh terlalu rendah (tidak menghukum berlebihan).
export function applyDecay(d: UserData, now = Date.now()): UserData {
  const mins = Math.max(0, (now - d.pet.lastTick) / 60000);
  if (mins < 0.5) return d;
  const hunger = Math.max(20, d.pet.hunger - mins / 6);
  const happy = Math.max(20, d.pet.happy - mins / 10);
  return { ...d, pet: { ...d.pet, hunger: Math.min(hunger, d.pet.hunger), happy: Math.min(happy, d.pet.happy), lastTick: now } };
}

export const clamp = (n: number, a = 0, b = 100) => Math.max(a, Math.min(b, n));

export function computeBadges(d: UserData): string[] {
  return LENCANA.filter((l) => l.cek(d)).map((l) => l.id);
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
