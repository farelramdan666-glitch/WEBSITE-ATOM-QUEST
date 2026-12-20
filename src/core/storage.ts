import type { AccountDraft, Settings, UserData } from "./types";

// Satu pintu penyimpanan: hanya berkas ini yang menyentuh localStorage untuk data akun & progres.
const KEY = "atomquest.data.v1";
const ACCOUNTS_KEY = "atomquest.accounts.v2";
const SCOPED_KEY = "atomquest.scoped.v1";
const SKEY = "atomquest.settings.v1";
const memory: Record<string, string> = {};

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return memory[key] ?? null;
  }
}
function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    memory[key] = value;
  }
}
function remove(key: string) {
  try {
    localStorage.removeItem(key);
  } catch {
    delete memory[key];
  }
}

export type LoadResult = { status: "none" | "ok" | "corrupt"; data: UserData | null };

function valid(p: unknown): p is UserData {
  const d = p as UserData;
  return (
    !!d &&
    d.version === 1 &&
    typeof d.profile?.name === "string" &&
    (d.profile.character === "boy" || d.profile.character === "girl") &&
    typeof d.stats?.xp === "number" &&
    typeof d.stats?.coins === "number" &&
    typeof d.progress?.materi === "object" &&
    typeof d.progress?.lab === "object" &&
    typeof d.progress?.kuis === "object" &&
    typeof d.progress?.game === "object" &&
    typeof d.pet?.type === "string" &&
    Array.isArray(d.badges)
  );
}

export function loadUser(): LoadResult {
  const raw = read(KEY);
  if (!raw) return { status: "none", data: null };
  try {
    const parsed = JSON.parse(raw);
    if (!valid(parsed)) return { status: "corrupt", data: null };
    return { status: "ok", data: parsed };
  } catch {
    return { status: "corrupt", data: null };
  }
}

export function saveUser(data: UserData) {
  write(KEY, JSON.stringify(data));
}

export function clearUser() {
  remove(KEY);
}

/** Hapus semua akun & progres uji coba lokal (dipakai saat keluar di mode tanpa Firebase). */
export function clearLocalTrialAccounts() {
  remove(KEY);
  remove(ACCOUNTS_KEY);
}

/* ---------- Penyimpanan Akun v2 (terpisah per UID Google / Demo) ---------- */

export interface AccountsStoreV2 {
  version: 2;
  activeUid: string | null;
  accounts: Record<string, AccountDraft>;
  legacyHandledUids: string[];
}

function emptyStore(): AccountsStoreV2 {
  return { version: 2, activeUid: null, accounts: {}, legacyHandledUids: [] };
}

export function loadAccountsStore(): AccountsStoreV2 {
  const raw = read(ACCOUNTS_KEY);
  if (!raw) return emptyStore();
  try {
    const parsed = JSON.parse(raw) as Partial<AccountsStoreV2>;
    if (parsed.version !== 2 || typeof parsed.accounts !== "object" || !parsed.accounts) {
      return emptyStore();
    }
    return {
      version: 2,
      activeUid: typeof parsed.activeUid === "string" ? parsed.activeUid : null,
      accounts: parsed.accounts,
      legacyHandledUids: Array.isArray(parsed.legacyHandledUids) ? parsed.legacyHandledUids : [],
    };
  } catch {
    return emptyStore();
  }
}

export function saveAccountsStore(store: AccountsStoreV2) {
  write(ACCOUNTS_KEY, JSON.stringify(store));
}

export function getActiveAccount(): AccountDraft | null {
  const s = loadAccountsStore();
  if (!s.activeUid) return null;
  return s.accounts[s.activeUid] ?? null;
}

export function getAccountByUid(uid: string): AccountDraft | null {
  return loadAccountsStore().accounts[uid] ?? null;
}

export function setActiveAccountUid(uid: string | null) {
  const s = loadAccountsStore();
  s.activeUid = uid;
  saveAccountsStore(s);
}

export function upsertAccount(draft: AccountDraft, makeActive = true): AccountsStoreV2 {
  const s = loadAccountsStore();
  s.accounts[draft.auth.uid] = draft;
  if (makeActive) s.activeUid = draft.auth.uid;
  if (draft.userData) saveUser(draft.userData);
  saveAccountsStore(s);
  return s;
}

export function removeAccountByUid(uid: string) {
  const s = loadAccountsStore();
  delete s.accounts[uid];
  if (s.activeUid === uid) s.activeUid = null;
  s.legacyHandledUids = s.legacyHandledUids.filter((id) => id !== uid);
  saveAccountsStore(s);
  clearScopedProgressForUid(uid);
  // Hapus juga snapshot legacy lokal & misi harian scoped userId agar tidak membangkitkan sisa state lama
  clearUser();
  remove("atomquest.daily.v1");
  remove(`atomquest.daily.v2::${uid}`);
}

/* ---------- Penyimpanan Progres Scoped (userId + kodeKelas, termasuk KMA-E5UV) ---------- */

function scopedMap(): Record<string, UserData> {
  const raw = read(SCOPED_KEY);
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as Record<string, UserData>;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function scopedId(uid: string, kodeKelas: string): string {
  return `${uid}::${kodeKelas.trim().toUpperCase()}`;
}

export function saveScopedProgress(uid: string, kodeKelas: string, data: UserData) {
  if (!uid || !kodeKelas) return;
  const map = scopedMap();
  map[scopedId(uid, kodeKelas)] = data;
  write(SCOPED_KEY, JSON.stringify(map));
}

export function loadScopedProgress(uid: string, kodeKelas: string): UserData | null {
  if (!uid || !kodeKelas) return null;
  const entry = scopedMap()[scopedId(uid, kodeKelas)];
  return entry && valid(entry) ? entry : null;
}

export function clearScopedProgress(uid: string, kodeKelas: string) {
  if (!uid || !kodeKelas) return;
  const map = scopedMap();
  delete map[scopedId(uid, kodeKelas)];
  write(SCOPED_KEY, JSON.stringify(map));
}

export function clearScopedProgressForUid(uid: string) {
  if (!uid) return;
  const map = scopedMap();
  const prefix = `${uid}::`;
  let changed = false;
  for (const k of Object.keys(map)) {
    if (k.startsWith(prefix)) {
      delete map[k];
      changed = true;
    }
  }
  if (changed) write(SCOPED_KEY, JSON.stringify(map));
}

export function getUnlinkedLegacyUser(currentUid: string): UserData | null {
  const s = loadAccountsStore();
  if (s.legacyHandledUids.includes(currentUid)) return null;
  const legacy = loadUser();
  if (legacy.status !== "ok" || !legacy.data) return null;
  // Jangan tawarkan tautan jika snapshot v1 tersebut memang milik UID lain yang sudah ada di accounts v2
  if (legacy.data.profile.uid && legacy.data.profile.uid !== currentUid && s.accounts[legacy.data.profile.uid]) {
    return null;
  }
  if (legacy.data.profile.uid === currentUid) return null;
  const hasProgress =
    legacy.data.stats.xp > 0 ||
    Object.values(legacy.data.progress.materi).some((v) => v === "selesai") ||
    legacy.data.badges.length > 0;
  return hasProgress ? legacy.data : null;
}

export function markLegacyHandled(uid: string) {
  const s = loadAccountsStore();
  if (!s.legacyHandledUids.includes(uid)) {
    s.legacyHandledUids.push(uid);
    saveAccountsStore(s);
  }
}

export const DEFAULT_FONT_SCALE = 1.2;

export const defaultSettings: Settings = { music: false, sfx: false, fontScale: DEFAULT_FONT_SCALE, theme: "auto", tim: "", dosen: "" };

/**
 * Deteksi perangkat HP untuk menetapkan default Ukuran Teks (90% di HP, 120% di desktop/laptop)
 * bila pengguna belum pernah menyimpan pilihan manual di localStorage.
 */
export function isMobilePhoneDevice(): boolean {
  if (typeof window === "undefined") return false;
  const coarseNarrow =
    Boolean(window.matchMedia?.("(hover: none) and (pointer: coarse)")?.matches) &&
    Boolean(window.matchMedia?.("(max-width: 768px)")?.matches);
  const nav = navigator as Navigator & { userAgentData?: { mobile?: boolean } };
  const uaMobile = nav.userAgentData?.mobile === true;
  const uaRegex = /Android|iPhone|iPod/i.test(navigator.userAgent || "");
  return Boolean(coarseNarrow || uaMobile || uaRegex);
}

export function getDefaultFontScale(): number {
  return isMobilePhoneDevice() ? 0.9 : DEFAULT_FONT_SCALE;
}

export function loadSettings(): Settings {
  const base: Settings = { ...defaultSettings, fontScale: getDefaultFontScale() };
  const raw = read(SKEY);
  if (!raw) return base;
  try {
    const parsed = JSON.parse(raw) as Partial<Settings>;
    const hasManual = parsed.fontScaleManual === true && typeof parsed.fontScale === "number" && Number.isFinite(parsed.fontScale);
    return {
      ...base,
      ...parsed,
      // Audio dimulai nonaktif pada setiap muatan awal agar tombol suara jelas mencerminkan status mati
      // dan langsung menyala pada 1 klik sesuai kebijakan autoplay browser.
      music: false,
      sfx: false,
      fontScale: hasManual ? parsed.fontScale! : base.fontScale,
    };
  } catch {
    return base;
  }
}

export function saveSettings(s: Settings) {
  write(SKEY, JSON.stringify(s));
}
