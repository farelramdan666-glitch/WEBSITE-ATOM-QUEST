export type Character = "boy" | "girl";
export type PetType = "fox" | "bunny" | "cat" | "penguin";
export type MateriStatus = "terkunci" | "berjalan" | "selesai";
export type Mood = "normal" | "happy" | "sad" | "think";

/**
 * State machine alur akses siswa:
 * anonim -> login -> kelas_terverifikasi -> karakter_dipilih -> siap
 */
export type AccessStage =
  | "anonim"
  | "login"
  | "kelas_terverifikasi"
  | "karakter_dipilih"
  | "siap";

export interface AuthProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  lastLoginAt: number;
  mode: "firebase";
}

export interface KuisRec {
  best: number | null;
  lulus: boolean;
}

export interface UserData {
  version: 1;
  profile: {
    name: string;
    character: Character;
    absen?: number;
    kodeKelas?: string;
    uid?: string;
  };
  stats: { xp: number; coins: number };
  progress: {
    materi: Record<string, MateriStatus>;
    cekRewarded: string[];
    lab: { e1: boolean; e2: boolean; e3: boolean };
    kuis: Record<string, KuisRec>;
    game: { g1: number; g2: number; g3: number };
    g3Level: number;
    lastBagian?: Record<string, number>;
    lastPos?: Record<string, { step: number; bagian: number }>;
    materiCompletedAt?: Record<string, number>;
  };
  pet: {
    type: PetType;
    name: string;
    hunger: number;
    happy: number;
    items: string[];
    equipped: string[];
    foods: Record<string, number>;
    lastTick: number;
    feedCount: number;
    playCount: number;
  };
  badges: string[];
  createdAt: number;
}

export interface AccountDraft {
  auth: AuthProfile;
  stage: AccessStage;
  kodeKelas?: string;
  absen?: number;
  character?: Character;
  petType?: PetType;
  petName?: string;
  userData?: UserData;
}

export type ThemeMode = "auto" | "light" | "dark";

export interface Settings {
  music: boolean;
  sfx: boolean;
  fontScale: number;
  fontScaleManual?: boolean;
  theme?: ThemeMode;
  tim: string;
  dosen: string;
}

export type Soal =
  | { id: string; materi: number; tipe: "pg"; tanya: string; opsi: string[]; kunci: number; bahas: string; isNew?: boolean }
  | { id: string; materi: number; tipe: "bs"; tanya: string; kunci: boolean; bahas: string; isNew?: boolean }
  | { id: string; materi: number; tipe: "isian"; tanya: string; kunci: string[]; bahas: string; petunjuk?: string; isNew?: boolean }
  | { id: string; materi: number; tipe: "jodoh"; tanya: string; pasangan: [string, string][]; bahas: string; isNew?: boolean };
