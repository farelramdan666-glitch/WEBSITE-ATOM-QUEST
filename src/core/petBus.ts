import { useCallback, useSyncExternalStore } from "react";

/**
 * Bus kejadian + konteks Hint Kuis + preferensi pet pendamping (floating).
 */

export type PetEventKind =
  | "materi_selesai"
  | "materi_baru"
  | "level_naik"
  | "menetas"
  | "kuis_benar"
  | "kuis_streak"
  | "kuis_salah"
  | "kuis_lulus"
  | "kuis_belum"
  | "koin"
  | "kembali"
  | "mengantuk"
  | "game_bagus"
  | "game_biasa"
  | "lab_ok"
  | "tahap"
  | "minigame";

type Listener = (kind: PetEventKind) => void;
const eventListeners = new Set<Listener>();

export function emitPetEvent(kind: PetEventKind) {
  eventListeners.forEach((fn) => fn(kind));
}

export function onPetEvent(fn: Listener): () => void {
  eventListeners.add(fn);
  return () => eventListeners.delete(fn);
}

/* ---------------- Konteks Hint Kuis Aktif ---------------- */

export interface ActiveQuizContext {
  sessionId: string;
  soalId: string;
  materi: number;
  hint: string;
}

let activeQuiz: ActiveQuizContext | null = null;
const quizListeners = new Set<() => void>();

export function setActiveQuizContext(ctx: ActiveQuizContext | null) {
  activeQuiz = ctx;
  quizListeners.forEach((fn) => fn());
}

export function useActiveQuizContext(): ActiveQuizContext | null {
  return useSyncExternalStore(
    (fn) => {
      quizListeners.add(fn);
      return () => quizListeners.delete(fn);
    },
    () => activeQuiz,
    () => null
  );
}

/* ---------------- Preferensi pendamping ---------------- */

export type Corner = "br" | "bl" | "tr" | "tl";
export const CORNER_ORDER: Corner[] = ["br", "bl", "tl", "tr"];

export interface CompanionPrefs {
  corner: Corner;
  hidden: boolean;
  small: boolean;
  quiet: boolean;
  lastSeen: number;
}

const KEY = "atomquest.pet.companion.v1";
const DEFAULTS: CompanionPrefs = { corner: "br", hidden: false, small: false, quiet: false, lastSeen: 0 };

function load(): CompanionPrefs {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULTS;
    const p = JSON.parse(raw) as Partial<CompanionPrefs>;
    return {
      corner: CORNER_ORDER.includes(p.corner as Corner) ? (p.corner as Corner) : DEFAULTS.corner,
      hidden: p.hidden === true,
      small: p.small === true,
      quiet: p.quiet === true,
      lastSeen: typeof p.lastSeen === "number" ? p.lastSeen : 0,
    };
  } catch {
    return DEFAULTS;
  }
}

let prefs: CompanionPrefs = load();
const prefListeners = new Set<() => void>();

export function getCompanionPrefs(): CompanionPrefs {
  return prefs;
}

export function setCompanionPrefs(patch: Partial<CompanionPrefs>) {
  prefs = { ...prefs, ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(prefs));
  } catch {
    // abaikan
  }
  prefListeners.forEach((fn) => fn());
}

function subscribePrefs(fn: () => void) {
  prefListeners.add(fn);
  return () => prefListeners.delete(fn);
}

export function useCompanionPrefs(): [CompanionPrefs, (p: Partial<CompanionPrefs>) => void] {
  const p = useSyncExternalStore(subscribePrefs, getCompanionPrefs, getCompanionPrefs);
  const set = useCallback((patch: Partial<CompanionPrefs>) => setCompanionPrefs(patch), []);
  return [p, set];
}
