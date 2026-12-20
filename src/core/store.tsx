import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { AccessStage, AccountDraft, AuthProfile, Character, PetType, Settings, Soal, UserData } from "./types";
import {
  clearScopedProgress,
  clearScopedProgressForUid,
  clearUser,
  getAccountByUid,
  getUnlinkedLegacyUser,
  loadScopedProgress,
  loadSettings,
  markLegacyHandled,
  removeAccountByUid,
  saveScopedProgress,
  saveSettings,
  setActiveAccountUid,
  upsertAccount,
} from "./storage";
import { applyDecay, cleanName, computeBadges, createUser, defaultPetName, levelFromXp, petStage, STAGE_NAME } from "./gamification";
import { configureAudio, sfx } from "./audio";
import { getLencana } from "../data/lencana";
import { BANK } from "../data/soal";
import {
  consumeGoogleRedirect,
  loginGuruWithGoogle as firebaseLoginGuru,
  loginWithGoogle,
  logoutFirebase,
  normalizeEmail,
  OPEN_CLASS_CODE,
  resolveUserRole,
  subscribeAuth,
  userToAuthProfile,
} from "../firebase/auth";
import { isFirebaseConfigured } from "../firebase/client";
import { setCompanionPrefs } from "./petBus";
import {
  claimClassAndAbsen,
  DEFAULT_PENGATURAN,
  deleteStudentAccountDocs,
  fetchBankSoal,
  fetchCatatanSiswa,
  fetchKelasSettings,
  loadSiswaDoc,
  loadUserClassPointer,
  recordPercobaan,
  saveSiswaDoc,
  type KelasDoc,
  type PengaturanKelas,
} from "../firebase/firestore";

export interface Toast {
  id: number;
  kind: "ok" | "bad" | "info" | "reward";
  text: string;
}
export interface Celebration {
  id: number;
  title: string;
  text: string;
  emoji: string;
}

export interface StudentSession {
  mode: "firebase";
  uid?: string;
  kodeKelas?: string;
  absen?: number;
}

export interface GuruSession {
  uid: string;
  email: string;
  nama?: string;
  role: "admin" | "guru";
}

export interface PendingGuruAuth {
  uid: string;
  email: string;
  displayName: string;
}

const GURU_KEY = "atomquest.guru.v1";
const DAILY_KEY = "atomquest.daily.v1";
const OPEN_CLASS_CONFIRMED_KEY = "atomquest.openclass.confirmed.v1";

function isOpenClassConfirmedFor(uid: string): boolean {
  try {
    return sessionStorage.getItem(OPEN_CLASS_CONFIRMED_KEY) === uid;
  } catch {
    return false;
  }
}

function markOpenClassConfirmed(uid: string | null) {
  try {
    if (uid) sessionStorage.setItem(OPEN_CLASS_CONFIRMED_KEY, uid);
    else sessionStorage.removeItem(OPEN_CLASS_CONFIRMED_KEY);
  } catch {
    // abaikan
  }
}

export interface DailyMission {
  date: string;
  concept: boolean;
  lab: boolean;
  game: boolean;
}

export interface PetReaction {
  id: number;
  kind: "correct" | "wrong" | "levelup";
}

const todayStr = () => new Date().toISOString().slice(0, 10);

function dailyKeyForUid(uid?: string): string {
  return uid ? `atomquest.daily.v2::${uid}` : DAILY_KEY;
}

function loadDailyMission(uid?: string): DailyMission {
  const today = todayStr();
  try {
    const raw = localStorage.getItem(dailyKeyForUid(uid));
    if (raw) {
      const parsed = JSON.parse(raw) as DailyMission;
      if (parsed.date === today) return parsed;
    }
  } catch {
    // abaikan
  }
  return { date: today, concept: false, lab: false, game: false };
}

interface Ctx {
  data: UserData | null;
  account: AccountDraft | null;
  accessStage: AccessStage;
  legacyCandidate: UserData | null;
  settings: Settings;
  session: StudentSession | null;
  kelasConfig: PengaturanKelas;
  gamifikasiOn: boolean;
  dailyMission: DailyMission;
  petReaction: PetReaction | null;
  catatanGuru: string;
  percobaanTambahan: Record<string, number>;
  activeSoalBank: Soal[];
  guru: GuruSession | null;
  pendingGuruAuth: PendingGuruAuth | null;
  guruRejectedMsg: string;
  clearGuruRejectedMsg: () => void;
  authReady: boolean;
  toasts: Toast[];
  celebrations: Celebration[];
  update: (fn: (d: UserData) => UserData) => void;
  reward: (xp: number, coins: number, label?: string) => void;
  notify: (kind: Toast["kind"], text: string) => void;
  triggerPetReact: (kind: PetReaction["kind"]) => void;
  markMission: (key: "concept" | "lab" | "game") => void;
  dismissCelebration: () => void;
  loginStudentWithGoogle: () => Promise<AccessStage | "redirect">;
  loginTeacherWithGoogle: () => Promise<"ok" | "pending" | "redirect">;
  logoutStudent: () => Promise<void>;
  completeClassStep: (kodeKelas: string, absen: number, kelasDoc: KelasDoc) => Promise<AccessStage>;
  selectCharacterStep: (character: Character, displayName?: string) => void;
  goBackOnboardingStep: (target: "login" | "kelas_terverifikasi") => void;
  completeNamaPetStep: (displayName: string, petType: PetType, petName: string) => void;
  openClassResume: AccountDraft | null;
  resumeOpenClassSession: () => void;
  restartOpenClassSession: () => Promise<void>;
  resetOpenClassToOnboarding: () => Promise<void>;
  dismissOpenClassResume: () => void;
  switchStudentClass: (kodeKelas: string, absen: number, kelasDoc: KelasDoc) => Promise<void>;
  resetActiveProgress: () => Promise<void>;
  deleteAccountData: () => Promise<void>;
  linkLegacyProgress: () => void;
  dismissLegacyPrompt: () => void;
  logQuizAttempt: (entry: { kuisId: string; jawaban: { soalId: string; materi: number; benar: boolean }[]; skor: number; lulus: boolean }) => Promise<void>;
  resetAll: () => void;
  setSettings: (p: Partial<Settings>) => void;
  setGuruSession: (g: GuruSession | null) => void;
  logoutAll: () => Promise<void>;
  refreshKelasAndSoal: () => Promise<void>;
}

const AppCtx = createContext<Ctx | null>(null);
let uid = 1;

export function AppProvider({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState<AccountDraft | null>(null);
  const accountRef = useRef<AccountDraft | null>(account);
  accountRef.current = account;

  const data = account?.userData ?? null;
  const dataRef = useRef<UserData | null>(data);
  dataRef.current = data;

  const accessStage: AccessStage = account?.stage ?? "anonim";
  const session: StudentSession | null = account
    ? { mode: "firebase", uid: account.auth.uid, kodeKelas: account.kodeKelas, absen: account.absen }
    : null;

  const [legacyCandidate, setLegacyCandidate] = useState<UserData | null>(null);
  const [settings, setSettingsState] = useState<Settings>(() => loadSettings());
  const [kelasConfig, setKelasConfig] = useState<PengaturanKelas>(DEFAULT_PENGATURAN);
  const [catatanGuru, setCatatanGuru] = useState("");
  const [percobaanTambahan, setPercobaanTambahan] = useState<Record<string, number>>({});
  const [activeSoalBank, setActiveSoalBank] = useState<Soal[]>(BANK);
  const [guru, setGuruState] = useState<GuruSession | null>(null);
  const [pendingGuruAuth, setPendingGuruAuth] = useState<PendingGuruAuth | null>(null);
  const [guruRejectedMsg, setGuruRejectedMsg] = useState("");
  const [openClassResume, setOpenClassResume] = useState<AccountDraft | null>(null);
  const openClassResumeRef = useRef<AccountDraft | null>(null);
  openClassResumeRef.current = openClassResume;
  const studentLoginInFlightRef = useRef(false);
  const [authReady, setAuthReady] = useState(!isFirebaseConfigured);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [celebrations, setCelebrations] = useState<Celebration[]>([]);
  const [petReaction, setPetReaction] = useState<PetReaction | null>(null);
  const [dailyMission, setDailyMission] = useState<DailyMission>(() => ({
    date: todayStr(),
    concept: false,
    lab: false,
    game: false,
  }));
  const gamifikasiOn = kelasConfig.gamifikasiAktif !== false;

  useEffect(() => {
    setDailyMission(loadDailyMission(account?.auth.uid));
  }, [account?.auth.uid]);

  const clearGuruRejectedMsg = useCallback(() => setGuruRejectedMsg(""), []);

  const setGuruSession = useCallback((g: GuruSession | null) => {
    setGuruState(g);
    try {
      if (g) sessionStorage.setItem(GURU_KEY, JSON.stringify(g));
      else sessionStorage.removeItem(GURU_KEY);
    } catch {
      // abaikan
    }
  }, []);

  const persistAccount = useCallback((next: AccountDraft | null) => {
    accountRef.current = next;
    dataRef.current = next?.userData ?? null;
    setAccount(next);
    if (next) {
      upsertAccount(next, true);
      setLegacyCandidate(getUnlinkedLegacyUser(next.auth.uid));
    } else {
      setActiveAccountUid(null);
      setLegacyCandidate(null);
    }
  }, []);

  // Rekonstruksi AccountDraft saat login Google siswa (memuat ulang data kelas + progres dari Firestore)
  const resolveSignedInProfile = useCallback(async (authProfile: AuthProfile): Promise<AccountDraft> => {
    const existing = getAccountByUid(authProfile.uid);
    let draft: AccountDraft = existing
      ? {
          ...existing,
          auth: { ...existing.auth, ...authProfile, lastLoginAt: Date.now() },
          userData: existing.userData ? applyDecay(existing.userData) : undefined,
        }
      : { auth: authProfile, stage: "login" };

    try {
      const ptr = await loadUserClassPointer(authProfile.uid);
      if (!ptr) {
        // Pointer kelas tidak ada di Firestore (akun baru atau baru saja dihapus):
        // bersihkan sisa cache lokal scoped userId agar login ulang selalu bersih tanpa "Pilih Sesi Belajarmu" lama.
        removeAccountByUid(authProfile.uid);
        return { auth: authProfile, stage: "login" };
      }

      const kode = ptr.kodeKelas;
      const sDoc = await loadSiswaDoc(kode, authProfile.uid);
      if (sDoc) {
        const charPick: Character = ptr.character || draft.character || "boy";
        const petPick: PetType = ptr.petType || draft.petType || "fox";
        const petNick = ptr.petName || draft.petName || defaultPetName(petPick);

        const base = createUser({
          name: sDoc.nama,
          character: charPick,
          petType: petPick,
          petName: petNick,
          absen: sDoc.absen,
          kodeKelas: kode,
          uid: authProfile.uid,
          lastLoginAt: authProfile.lastLoginAt,
        });
        const sameLocalClass = draft.userData?.profile.kodeKelas === kode;
        const mergedUser: UserData =
          sameLocalClass && draft.userData
            ? {
                ...draft.userData,
                profile: {
                  ...draft.userData.profile,
                  name: sDoc.nama,
                  kodeKelas: kode,
                  absen: sDoc.absen,
                  uid: authProfile.uid,
                },
                stats: {
                  xp: sDoc.xp,
                  coins: sDoc.koin,
                },
                progress: sDoc.progres || draft.userData.progress,
              }
            : {
                ...base,
                stats: { xp: sDoc.xp, coins: sDoc.koin },
                progress: sDoc.progres || base.progress,
              };
        mergedUser.badges = computeBadges(mergedUser);
        draft = {
          auth: authProfile,
          stage: "siap",
          kodeKelas: kode,
          absen: sDoc.absen,
          character: mergedUser.profile.character,
          petType: mergedUser.pet.type,
          petName: mergedUser.pet.name,
          userData: mergedUser,
        };
        if (sDoc.percobaanTambahan) setPercobaanTambahan(sDoc.percobaanTambahan);
      } else if (kode === OPEN_CLASS_CODE) {
        // Kelas Terbuka (KMA-E5UV): gunakan progres lokal scoped userId + KMA-E5UV jika benar-benar masih ada
        const scopedOpen =
          loadScopedProgress(authProfile.uid, OPEN_CLASS_CODE) ??
          (draft.kodeKelas === OPEN_CLASS_CODE ? draft.userData : undefined);
        if (scopedOpen) {
          const hydrated = applyDecay(scopedOpen);
          hydrated.badges = computeBadges(hydrated);
          draft = {
            auth: authProfile,
            stage: "siap",
            kodeKelas: OPEN_CLASS_CODE,
            absen: hydrated.profile.absen ?? ptr.absen ?? draft.absen ?? 1,
            character: hydrated.profile.character,
            petType: hydrated.pet.type,
            petName: hydrated.pet.name,
            userData: hydrated,
          };
        } else {
          // Tidak ada progres tersimpan di cloud maupun cache lokal -> bersihkan pointer menggantung & mulai bersih
          void deleteStudentAccountDocs(authProfile.uid, OPEN_CLASS_CODE, ptr.absen).catch(() => {});
          removeAccountByUid(authProfile.uid);
          draft = { auth: authProfile, stage: "login" };
        }
      } else {
        // Dokumen siswa di kelas guru tidak ditemukan (misal di-reset oleh guru) -> ulangi onboarding kelas secara bersih
        clearScopedProgressForUid(authProfile.uid);
        draft = { auth: authProfile, stage: "login" };
      }
    } catch {
      // Cache offline / Firestore gagal -> pakai salinan lokal scoped per UID
      const fallbackKode = draft.kodeKelas;
      if (fallbackKode) {
        const scoped = loadScopedProgress(authProfile.uid, fallbackKode);
        if (scoped && !draft.userData) {
          draft = {
            ...draft,
            stage: "siap",
            character: scoped.profile.character,
            petType: scoped.pet.type,
            petName: scoped.pet.name,
            userData: applyDecay(scoped),
          };
        }
      }
    }

    return draft;
  }, []);

  const clearSessionState = useCallback(() => {
    // Bersihkan state sesi aktif di memori saja — JANGAN menghapus progres tersimpan (termasuk scoped userId + KMA-E5UV)
    markOpenClassConfirmed(null);
    openClassResumeRef.current = null;
    setGuruSession(null);
    setPendingGuruAuth(null);
    setOpenClassResume(null);
    setCatatanGuru("");
    setPercobaanTambahan({});
    setKelasConfig(DEFAULT_PENGATURAN);
    setGuruRejectedMsg("");
    setCompanionPrefs({ corner: "br", hidden: false, small: false, quiet: false, lastSeen: 0 });
    setDailyMission({ date: todayStr(), concept: false, lab: false, game: false });
    persistAccount(null);
  }, [persistAccount, setGuruSession]);

  // Terapkan AccountDraft hasil resolusi: jika kelas terakhir KMA-E5UV dan sesi belum dikonfirmasi
  // pada tab/login ini, tahan di /kode-kelas dengan kartu "Pilih Sesi Belajarmu" (cegah auto-skip ke /home).
  const applyResolvedStudentDraft = useCallback(
    (draft: AccountDraft, forceOpenClassPrompt = false): AccessStage => {
      const uid = draft.auth.uid;
      if (
        draft.stage === "siap" &&
        draft.kodeKelas === OPEN_CLASS_CODE &&
        draft.userData &&
        (forceOpenClassPrompt || !isOpenClassConfirmedFor(uid))
      ) {
        openClassResumeRef.current = draft;
        setOpenClassResume(draft);
        const choiceDraft: AccountDraft = {
          auth: draft.auth,
          stage: "login",
          kodeKelas: OPEN_CLASS_CODE,
          absen: draft.absen,
          character: draft.character,
          petType: draft.petType,
          petName: draft.petName,
        };
        accountRef.current = choiceDraft;
        dataRef.current = null;
        setAccount(choiceDraft);
        return "login";
      }
      openClassResumeRef.current = null;
      setOpenClassResume(null);
      persistAccount(draft);
      return draft.stage;
    },
    [persistAccount]
  );

  // Pantau status auth Firebase & tangani redirect Google sebelum UI dirender
  useEffect(() => {
    if (!isFirebaseConfigured) {
      setAuthReady(true);
      return;
    }

    let cancelled = false;
    let redirectHandled = false;

    const handleRedirect = async () => {
      const redir = await consumeGoogleRedirect();
      if (!redir || cancelled) return;
      if (redir.intent === "guru") {
        const email = normalizeEmail(redir.user.email);
        const { role, nama } = await resolveUserRole(email);
        if (cancelled) return;
        if (role === "admin" || role === "guru") {
          setPendingGuruAuth(null);
          setGuruSession({
            uid: redir.user.uid,
            email,
            nama: nama || redir.user.displayName || undefined,
            role,
          });
        } else {
          redirectHandled = true;
          setGuruSession(null);
          setPendingGuruAuth({
            uid: redir.user.uid,
            email,
            displayName: redir.user.displayName || "",
          });
        }
      }
    };

    void handleRedirect().then(() => {
      if (cancelled) return;
      const unsub = subscribeAuth(async (user) => {
        if (cancelled) return;
        if (!user) {
          clearSessionState();
          setAuthReady(true);
          return;
        }

        const prevUid = accountRef.current?.auth.uid;
        if (prevUid && prevUid !== user.uid) {
          // Ganti akun Google -> bersihkan seluruh state sesi lama
          clearSessionState();
        }

        const email = normalizeEmail(user.email);
        const { role, nama } = await resolveUserRole(email);
        if (cancelled) return;

        if (role === "admin" || role === "guru") {
          setPendingGuruAuth(null);
          setGuruSession({
            uid: user.uid,
            email,
            nama: nama || user.displayName || undefined,
            role,
          });
        } else {
          setGuruSession(null);
        }

        if (!redirectHandled) {
          // Guard anti race condition: saat popup login siswa sedang berlangsung, biar loginStudentWithGoogle yang menentukan state.
          if (studentLoginInFlightRef.current) {
            if (!cancelled) setAuthReady(true);
            return;
          }
          // Bila kartu pilihan "Pilih Sesi Belajarmu" sudah aktif untuk UID ini, tahan dan jangan timpa!
          if (openClassResumeRef.current && openClassResumeRef.current.auth.uid === user.uid) {
            if (!cancelled) setAuthReady(true);
            return;
          }
          const draft = await resolveSignedInProfile(userToAuthProfile(user));
          if (!cancelled && !studentLoginInFlightRef.current) {
            // Cek ulang kalau popup login selesai selama resolveSignedInProfile berjalan
            if (openClassResumeRef.current && openClassResumeRef.current.auth.uid === user.uid) {
              setAuthReady(true);
              return;
            }
            applyResolvedStudentDraft(draft, false);
          }
        }
        if (!cancelled) setAuthReady(true);
      });

      if (cancelled) unsub();
      return unsub;
    });

    return () => {
      cancelled = true;
    };
  }, [applyResolvedStudentDraft, clearSessionState, resolveSignedInProfile, setGuruSession]);

  const refreshKelasAndSoal = useCallback(async () => {
    const acc = accountRef.current;
    if (!acc?.kodeKelas) return;
    try {
      const kDoc = await fetchKelasSettings(acc.kodeKelas);
      if (kDoc) setKelasConfig(kDoc.pengaturan);
      const [cat, sDoc] = await Promise.all([
        fetchCatatanSiswa(acc.kodeKelas, acc.auth.uid),
        loadSiswaDoc(acc.kodeKelas, acc.auth.uid),
      ]);
      if (cat) setCatatanGuru(cat.teks);
      if (sDoc?.percobaanTambahan) setPercobaanTambahan(sDoc.percobaanTambahan);
    } catch {
      // Offline cache dipakai otomatis bila tersedia
    }
    try {
      const remoteSoal = await fetchBankSoal();
      if (remoteSoal.length > 0) {
        const map = new Map<string, Soal>();
        BANK.forEach((b) => map.set(b.id, b));
        remoteSoal.forEach((r) => {
          if (!r.aktif) {
            map.delete(r.id);
            return;
          }
          if (r.tipe === "pg" && Array.isArray(r.opsi)) {
            map.set(r.id, { id: r.id, materi: r.materi, tipe: "pg", tanya: r.pertanyaan, opsi: r.opsi, kunci: Number(r.kunci), bahas: r.pembahasan });
          } else if (r.tipe === "bs") {
            map.set(r.id, { id: r.id, materi: r.materi, tipe: "bs", tanya: r.pertanyaan, kunci: Boolean(r.kunci), bahas: r.pembahasan });
          } else if (r.tipe === "isian" && Array.isArray(r.kunci)) {
            map.set(r.id, { id: r.id, materi: r.materi, tipe: "isian", tanya: r.pertanyaan, kunci: r.kunci as string[], petunjuk: r.petunjuk, bahas: r.pembahasan });
          } else if (r.tipe === "jodoh" && Array.isArray(r.pasangan)) {
            map.set(r.id, { id: r.id, materi: r.materi, tipe: "jodoh", tanya: r.pertanyaan, pasangan: r.pasangan, bahas: r.pembahasan });
          }
        });
        setActiveSoalBank([...map.values()]);
      }
    } catch {
      // Gunakan bank soal default
    }
  }, []);

  useEffect(() => {
    refreshKelasAndSoal();
  }, [refreshKelasAndSoal, account?.kodeKelas, account?.auth.uid]);

  useEffect(() => {
    configureAudio(settings);
    document.documentElement.style.fontSize = "";
    document.documentElement.style.setProperty("font-size", `${settings.fontScale * 100}%`);
    const pref = settings.theme ?? "auto";
    const resolved = pref === "auto" ? (window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light") : pref;
    document.documentElement.dataset.theme = resolved;
  }, [settings]);

  const notify = useCallback((kind: Toast["kind"], text: string) => {
    const id = uid++;
    setToasts((t) => [...t.filter((x) => x.text !== text || x.kind !== kind).slice(-2), { id, kind, text }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  }, []);

  const celebrate = useCallback((title: string, text: string, emoji: string) => {
    setCelebrations((c) => [...c, { id: uid++, title, text, emoji }]);
  }, []);

  const triggerPetReact = useCallback((kind: PetReaction["kind"]) => {
    const id = uid++;
    setPetReaction({ id, kind });
    window.setTimeout(() => {
      setPetReaction((cur) => (cur?.id === id ? null : cur));
    }, 1500);
  }, []);

  const markMission = useCallback((key: "concept" | "lab" | "game") => {
    setDailyMission((cur) => {
      const today = todayStr();
      const base = cur.date === today ? cur : { date: today, concept: false, lab: false, game: false };
      if (base[key]) return base;
      const next = { ...base, [key]: true };
      try {
        localStorage.setItem(dailyKeyForUid(accountRef.current?.auth.uid), JSON.stringify(next));
      } catch {
        // abaikan
      }
      return next;
    });
  }, []);

  const commit = useCallback(
    (next: UserData, prev: UserData | null) => {
      const curAcc = accountRef.current;
      if (!curAcc) return;
      const updatedAcc: AccountDraft = {
        ...curAcc,
        stage: "siap",
        kodeKelas: next.profile.kodeKelas ?? curAcc.kodeKelas,
        absen: next.profile.absen ?? curAcc.absen,
        character: next.profile.character,
        petType: next.pet.type,
        petName: next.pet.name,
        userData: next,
      };
      persistAccount(updatedAcc);
      if (updatedAcc.kodeKelas === OPEN_CLASS_CODE) {
        markOpenClassConfirmed(curAcc.auth.uid);
      }

      if (updatedAcc.kodeKelas) {
        saveScopedProgress(curAcc.auth.uid, updatedAcc.kodeKelas, next);
      }
      if (updatedAcc.kodeKelas && updatedAcc.absen) {
        saveSiswaDoc(updatedAcc.kodeKelas, curAcc.auth.uid, updatedAcc.absen, next).catch(() => {});
      }
      if (!prev) return;
      if (levelFromXp(next.stats.xp) > levelFromXp(prev.stats.xp)) {
        sfx("pet_levelup");
        triggerPetReact("levelup");
        celebrate("Level Naik!", `Keren! Kamu sekarang Level ${levelFromXp(next.stats.xp)}.`, "🎉");
      }
      const newBadges = next.badges.filter((b) => !prev.badges.includes(b));
      newBadges.forEach((b) => {
        const l = getLencana(b);
        if (l) {
          sfx("pet_levelup");
          triggerPetReact("levelup");
          celebrate("Lencana Baru!", `${l.nama}: ${l.syarat}`, l.emoji);
        }
      });
      if (petStage(next) > petStage(prev)) {
        sfx("pet_levelup");
        triggerPetReact("levelup");
        celebrate(
          petStage(next) === 1 ? "Petmu Menetas!" : "Petmu Berkembang!",
          `${next.pet.name} sekarang berada di tahap ${STAGE_NAME[petStage(next)]}.`,
          "🥚"
        );
      }
    },
    [celebrate, persistAccount, triggerPetReact]
  );

  const update = useCallback(
    (fn: (d: UserData) => UserData) => {
      const prev = accountRef.current?.userData ?? dataRef.current;
      if (!prev) return;
      let next = fn(prev);
      const earned = computeBadges(next).filter((b) => !next.badges.includes(b));
      if (earned.length) next = { ...next, badges: [...next.badges, ...earned] };
      commit(next, prev);
    },
    [commit]
  );

  const reward = useCallback(
    (xp: number, coins: number, label?: string) => {
      update((d) => ({ ...d, stats: { xp: d.stats.xp + xp, coins: d.stats.coins + coins } }));
      notify("reward", `${label ? label + " " : ""}+${xp} XP  +${coins} koin`);
    },
    [update, notify]
  );

  const loginStudentWithGoogle = useCallback(async (): Promise<AccessStage | "redirect"> => {
    studentLoginInFlightRef.current = true;
    try {
      const res = await loginWithGoogle();
      if (res.redirected || !res.profile) return "redirect";
      const draft = await resolveSignedInProfile(res.profile);
      return applyResolvedStudentDraft(draft, true);
    } finally {
      studentLoginInFlightRef.current = false;
    }
  }, [applyResolvedStudentDraft, resolveSignedInProfile]);

  const loginTeacherWithGoogle = useCallback(async (): Promise<"ok" | "pending" | "redirect"> => {
    setGuruRejectedMsg("");
    const res = await firebaseLoginGuru();
    if (res.redirected) return "redirect";
    if (res.role === "admin" || res.role === "guru") {
      setPendingGuruAuth(null);
      setGuruSession({ uid: res.uid, email: res.email, nama: res.nama, role: res.role });
      return "ok";
    }
    setGuruSession(null);
    setPendingGuruAuth({ uid: res.uid, email: res.email, displayName: res.displayName });
    return "pending";
  }, [setGuruSession]);

  const logoutStudent = useCallback(async () => {
    await logoutFirebase().catch(() => {});
    clearSessionState();
  }, [clearSessionState]);

  const completeClassStep = useCallback(
    async (kodeKelas: string, absen: number, kelasDoc: KelasDoc): Promise<AccessStage> => {
      const curAcc = accountRef.current;
      if (!curAcc) throw new Error("Silakan login dengan Google terlebih dahulu.");

      // Cek & kunci nomor absen agar satu nomor absen tidak dipakai dua akun di kelas yang sama
      await claimClassAndAbsen(kodeKelas, curAcc.auth.uid, absen, curAcc.kodeKelas, curAcc.absen);
      setKelasConfig(kelasDoc.pengaturan);

      try {
        const ptr = await loadUserClassPointer(curAcc.auth.uid);
        const sDoc = await loadSiswaDoc(kodeKelas, curAcc.auth.uid);
        if (sDoc) {
          const charPick: Character = ptr?.character || curAcc.character || "boy";
          const petPick: PetType = ptr?.petType || curAcc.petType || "fox";
          const petNick = ptr?.petName || curAcc.petName || defaultPetName(petPick);
          const base = createUser({
            name: sDoc.nama,
            character: charPick,
            petType: petPick,
            petName: petNick,
            absen,
            kodeKelas,
            uid: curAcc.auth.uid,
            lastLoginAt: curAcc.auth.lastLoginAt,
          });
          const hydrated: UserData = {
            ...base,
            stats: { xp: sDoc.xp, coins: sDoc.koin },
            progress: sDoc.progres || base.progress,
          };
          hydrated.badges = computeBadges(hydrated);
          const readyAcc: AccountDraft = {
            auth: curAcc.auth,
            stage: "siap",
            kodeKelas,
            absen,
            character: hydrated.profile.character,
            petType: hydrated.pet.type,
            petName: hydrated.pet.name,
            userData: hydrated,
          };
          persistAccount(readyAcc);
          if (kodeKelas === OPEN_CLASS_CODE) markOpenClassConfirmed(curAcc.auth.uid);
          saveSiswaDoc(kodeKelas, curAcc.auth.uid, absen, hydrated).catch(() => {});
          return "siap";
        }
      } catch {
        // Abaikan jika gagal membaca dokumen lama
      }

      if (curAcc.userData) {
        const nextUser: UserData = {
          ...curAcc.userData,
          profile: { ...curAcc.userData.profile, kodeKelas, absen },
        };
        commit(nextUser, null);
        return "siap";
      }

      const nextStage: AccessStage = curAcc.character ? "karakter_dipilih" : "kelas_terverifikasi";
      persistAccount({ ...curAcc, kodeKelas, absen, stage: nextStage });
      return nextStage;
    },
    [commit, persistAccount]
  );

  const selectCharacterStep = useCallback(
    (character: Character, displayName?: string) => {
      const curAcc = accountRef.current;
      if (!curAcc) return;
      const cleanedName = displayName ? cleanName(displayName, 20) : "";
      const nextAuth = cleanedName
        ? { ...curAcc.auth, displayName: cleanedName }
        : curAcc.auth;
      const nextStage: AccessStage = curAcc.stage === "siap" ? "siap" : "karakter_dipilih";
      const updatedUser = curAcc.userData
        ? {
            ...curAcc.userData,
            profile: {
              ...curAcc.userData.profile,
              character,
              ...(cleanedName ? { name: cleanedName } : {}),
            },
          }
        : undefined;
      persistAccount({
        ...curAcc,
        auth: nextAuth,
        character,
        stage: nextStage,
        userData: updatedUser,
      });
    },
    [persistAccount]
  );

  const goBackOnboardingStep = useCallback(
    (target: "login" | "kelas_terverifikasi") => {
      const curAcc = accountRef.current;
      if (!curAcc || curAcc.stage === "siap") return;
      if (target === "login") {
        persistAccount({
          ...curAcc,
          stage: "login",
          character: undefined,
          petType: undefined,
          petName: undefined,
        });
      } else {
        persistAccount({
          ...curAcc,
          stage: "kelas_terverifikasi",
          petType: undefined,
          petName: undefined,
        });
      }
    },
    [persistAccount]
  );

  const completeNamaPetStep = useCallback(
    (displayName: string, petType: PetType, petName: string) => {
      const curAcc = accountRef.current;
      if (!curAcc || !curAcc.character || !curAcc.kodeKelas || !curAcc.absen) return;
      const u = createUser({
        name: cleanName(displayName) || curAcc.auth.displayName,
        character: curAcc.character,
        petType,
        petName: cleanName(petName) || defaultPetName(petType),
        absen: curAcc.absen,
        kodeKelas: curAcc.kodeKelas,
        uid: curAcc.auth.uid,
        lastLoginAt: curAcc.auth.lastLoginAt,
      });
      commit(u, null);
    },
    [commit]
  );

  const linkLegacyProgress = useCallback(() => {
    const curAcc = accountRef.current;
    if (!curAcc) return;
    const legacy = getUnlinkedLegacyUser(curAcc.auth.uid);
    if (!legacy) return;
    const nextUser: UserData = {
      ...legacy,
      profile: {
        ...legacy.profile,
        name: curAcc.userData?.profile.name || legacy.profile.name || curAcc.auth.displayName,
        character: curAcc.character || legacy.profile.character,
        kodeKelas: curAcc.kodeKelas ?? legacy.profile.kodeKelas,
        absen: curAcc.absen ?? legacy.profile.absen,
        uid: curAcc.auth.uid,
      },
    };
    markLegacyHandled(curAcc.auth.uid);
    if (curAcc.kodeKelas && curAcc.absen) {
      commit(nextUser, null);
      notify("ok", `Progres lama (${legacy.profile.name}) berhasil ditautkan.`);
    } else {
      persistAccount({
        ...curAcc,
        character: nextUser.profile.character,
        petType: nextUser.pet.type,
        petName: nextUser.pet.name,
        userData: nextUser,
      });
      notify("ok", "Progres lama disiapkan dan akan aktif setelah kode kelas diisi.");
    }
  }, [commit, notify, persistAccount]);

  const dismissLegacyPrompt = useCallback(() => {
    const curAcc = accountRef.current;
    if (!curAcc) return;
    markLegacyHandled(curAcc.auth.uid);
    setLegacyCandidate(null);
  }, []);

  const logQuizAttempt = useCallback(
    async (entry: { kuisId: string; jawaban: { soalId: string; materi: number; benar: boolean }[]; skor: number; lulus: boolean }) => {
      const curAcc = accountRef.current;
      if (curAcc?.kodeKelas) {
        await recordPercobaan(curAcc.kodeKelas, curAcc.auth.uid, { ...entry, waktu: Date.now() }).catch(() => {});
      }
    },
    []
  );

  const resumeOpenClassSession = useCallback(() => {
    const saved = openClassResumeRef.current;
    if (!saved) return;
    markOpenClassConfirmed(saved.auth.uid);
    openClassResumeRef.current = null;
    setOpenClassResume(null);
    persistAccount(saved);
  }, [persistAccount]);

  const restartOpenClassSession = useCallback(async () => {
    const saved = openClassResumeRef.current;
    const curAcc = saved ?? accountRef.current;
    if (!curAcc) return;
    markOpenClassConfirmed(curAcc.auth.uid);
    openClassResumeRef.current = null;
    setOpenClassResume(null);
    clearScopedProgress(curAcc.auth.uid, OPEN_CLASS_CODE);
    const freshUser = createUser({
      name: curAcc.userData?.profile.name || curAcc.auth.displayName,
      character: curAcc.character || "boy",
      petType: curAcc.petType || "fox",
      petName: curAcc.petName || defaultPetName(curAcc.petType || "fox"),
      absen: curAcc.absen ?? 1,
      kodeKelas: OPEN_CLASS_CODE,
      uid: curAcc.auth.uid,
      lastLoginAt: Date.now(),
    });
    const nextAcc: AccountDraft = {
      auth: curAcc.auth,
      stage: "siap",
      kodeKelas: OPEN_CLASS_CODE,
      absen: freshUser.profile.absen,
      character: freshUser.profile.character,
      petType: freshUser.pet.type,
      petName: freshUser.pet.name,
      userData: freshUser,
    };
    persistAccount(nextAcc);
    saveScopedProgress(curAcc.auth.uid, OPEN_CLASS_CODE, freshUser);
    await saveSiswaDoc(OPEN_CLASS_CODE, curAcc.auth.uid, freshUser.profile.absen ?? 1, freshUser).catch(() => {});
  }, [persistAccount]);

  const dismissOpenClassResume = useCallback(() => {
    openClassResumeRef.current = null;
    setOpenClassResume(null);
    const curAcc = accountRef.current;
    if (curAcc && curAcc.stage !== "siap") {
      const cleanDraft: AccountDraft = {
        auth: curAcc.auth,
        stage: "login",
      };
      accountRef.current = cleanDraft;
      setAccount(cleanDraft);
    }
  }, []);

  const resetOpenClassToOnboarding = useCallback(async () => {
    const saved = openClassResumeRef.current;
    const curAcc = saved ?? accountRef.current;
    if (!curAcc) return;
    const uid = curAcc.auth.uid;
    const absen = curAcc.userData?.profile.absen ?? curAcc.absen;
    markOpenClassConfirmed(null);
    openClassResumeRef.current = null;
    setOpenClassResume(null);
    await deleteStudentAccountDocs(uid, OPEN_CLASS_CODE, absen).catch(() => {});
    removeAccountByUid(uid);
    const cleanDraft: AccountDraft = {
      auth: curAcc.auth,
      stage: "login",
    };
    accountRef.current = cleanDraft;
    dataRef.current = null;
    setAccount(cleanDraft);
  }, []);

  const switchStudentClass = useCallback(
    async (kodeKelas: string, absen: number, kelasDoc: KelasDoc) => {
      const curAcc = accountRef.current;
      const curData = curAcc?.userData ?? dataRef.current;
      if (!curAcc || !curData) throw new Error("Sesi siswa tidak ditemukan.");
      await claimClassAndAbsen(kodeKelas, curAcc.auth.uid, absen, curAcc.kodeKelas, curAcc.absen);
      setKelasConfig(kelasDoc.pengaturan);
      const nextUser: UserData = {
        ...curData,
        profile: { ...curData.profile, kodeKelas, absen },
      };
      commit(nextUser, null);
      await saveSiswaDoc(kodeKelas, curAcc.auth.uid, absen, nextUser).catch(() => {});
    },
    [commit]
  );

  const resetActiveProgress = useCallback(async () => {
    const curAcc = accountRef.current;
    const curData = curAcc?.userData ?? dataRef.current;
    if (!curAcc || !curData) return;
    const kode = curData.profile.kodeKelas || curAcc.kodeKelas || OPEN_CLASS_CODE;
    const absen = curData.profile.absen ?? curAcc.absen ?? 1;
    clearScopedProgress(curAcc.auth.uid, kode);
    const freshUser = createUser({
      name: curData.profile.name,
      character: curData.profile.character,
      petType: curData.pet.type,
      petName: curData.pet.name,
      absen,
      kodeKelas: kode,
      uid: curAcc.auth.uid,
      lastLoginAt: Date.now(),
    });
    commit(freshUser, null);
    await saveSiswaDoc(kode, curAcc.auth.uid, absen, freshUser).catch(() => {});
  }, [commit]);

  const deleteAccountData = useCallback(async () => {
    const curAcc = accountRef.current;
    const curData = dataRef.current;
    const uid = curAcc?.auth.uid || curData?.profile.uid;
    const kodeKelas = curData?.profile.kodeKelas || curAcc?.kodeKelas;
    const absen = curData?.profile.absen ?? curAcc?.absen;

    // Bersihkan dokumen pointer kelas (`users/{uid}`), absen, dan progres siswa di Firestore SEBELUM logout
    if (uid) {
      await deleteStudentAccountDocs(uid, kodeKelas, absen).catch(() => {});
      removeAccountByUid(uid);
    } else {
      clearUser();
    }
    try {
      localStorage.removeItem(DAILY_KEY);
    } catch {
      // abaikan
    }
    markOpenClassConfirmed(null);
    await logoutFirebase().catch(() => {});
    clearSessionState();
  }, [clearSessionState]);

  const resetAll = useCallback(() => {
    const curAcc = accountRef.current;
    if (!curAcc) {
      clearUser();
      return;
    }
    const resetAcc: AccountDraft = {
      auth: curAcc.auth,
      stage: "login",
    };
    persistAccount(resetAcc);
    clearUser();
  }, [persistAccount]);

  const logoutAll = useCallback(async () => {
    await logoutFirebase().catch(() => {});
    clearSessionState();
  }, [clearSessionState]);

  const setSettings = useCallback((p: Partial<Settings>) => {
    setSettingsState((s) => {
      const n = { ...s, ...p };
      saveSettings(n);
      return n;
    });
  }, []);

  useEffect(() => {
    const t = window.setInterval(() => {
      const d = dataRef.current;
      if (d) commit(applyDecay(d), null);
    }, 60000);
    return () => window.clearInterval(t);
  }, [commit]);

  const dismissCelebration = useCallback(() => setCelebrations((c) => c.slice(1)), []);

  const value: Ctx = {
    data,
    account,
    accessStage,
    legacyCandidate,
    settings,
    session,
    kelasConfig,
    gamifikasiOn,
    dailyMission,
    petReaction,
    catatanGuru,
    percobaanTambahan,
    activeSoalBank,
    guru,
    pendingGuruAuth,
    guruRejectedMsg,
    clearGuruRejectedMsg,
    authReady,
    toasts,
    celebrations,
    update,
    reward,
    notify,
    triggerPetReact,
    markMission,
    dismissCelebration,
    loginStudentWithGoogle,
    loginTeacherWithGoogle,
    logoutStudent,
    completeClassStep,
    selectCharacterStep,
    goBackOnboardingStep,
    completeNamaPetStep,
    openClassResume,
    resumeOpenClassSession,
    restartOpenClassSession,
    resetOpenClassToOnboarding,
    dismissOpenClassResume,
    switchStudentClass,
    resetActiveProgress,
    deleteAccountData,
    linkLegacyProgress,
    dismissLegacyPrompt,
    logQuizAttempt,
    resetAll,
    setSettings,
    setGuruSession,
    logoutAll,
    refreshKelasAndSoal,
  };
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

export function useApp(): Ctx {
  const c = useContext(AppCtx);
  if (!c) throw new Error("useApp di luar AppProvider");
  return c;
}

export function useUser(): UserData {
  const { data } = useApp();
  if (!data) throw new Error("Belum ada data pengguna");
  return data;
}
