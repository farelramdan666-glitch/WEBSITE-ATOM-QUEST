import {
  browserLocalPersistence,
  getRedirectResult,
  GoogleAuthProvider,
  onAuthStateChanged,
  setPersistence,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User,
} from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db, isFirebaseConfigured } from "./client";
import { normalizeClassCode, validateClassCodeFormat } from "./classCode";
import { localVerifyClassCode } from "./localFallback";
import type { AuthProfile } from "../core/types";
import { DEFAULT_PENGATURAN, type KelasDoc } from "./firestore";

const INTENT_KEY = "atomquest.auth.intent";

export type LoginIntent = "siswa" | "guru";

export function setPendingLoginIntent(intent: LoginIntent) {
  try {
    sessionStorage.setItem(INTENT_KEY, intent);
  } catch {
    // abaikan
  }
}

export function consumePendingLoginIntent(): LoginIntent | null {
  try {
    const val = sessionStorage.getItem(INTENT_KEY);
    sessionStorage.removeItem(INTENT_KEY);
    return val === "guru" || val === "siswa" ? val : null;
  } catch {
    return null;
  }
}

function toAuthProfile(u: User): AuthProfile {
  return {
    uid: u.uid,
    email: u.email || "",
    displayName: u.displayName || "Petualang Atom",
    lastLoginAt: Date.now(),
    mode: "firebase",
  };
}

/**
 * Login Google resmi (popup, dengan cadangan redirect bila popup diblokir).
 */
async function signInGoogleWithIntent(intent: LoginIntent): Promise<{ user?: User; redirected?: boolean }> {
  if (!isFirebaseConfigured || !auth) {
    throw new Error("Firebase belum dikonfigurasi.");
  }

  await setPersistence(auth, browserLocalPersistence);
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });

  try {
    const cred = await signInWithPopup(auth, provider);
    return { user: cred.user };
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code ?? "";
    if (code === "auth/popup-blocked") {
      setPendingLoginIntent(intent);
      await signInWithRedirect(auth, provider);
      return { redirected: true };
    }
    if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") {
      throw new Error("Login dibatalkan. Klik tombol masuk lagi untuk melanjutkan.");
    }
    if (code === "auth/network-request-failed") {
      throw new Error("Tidak ada koneksi internet. Periksa jaringanmu lalu coba lagi.");
    }
    throw new Error((err as Error)?.message || "Gagal login dengan Google.");
  }
}

export async function loginWithGoogle(): Promise<{ profile?: AuthProfile; redirected?: boolean }> {
  if (!isFirebaseConfigured || !auth) {
    return {
      profile: {
        uid: "local-siswa-1",
        email: "siswa@lokal",
        displayName: "Siswa Atom Quest",
        lastLoginAt: Date.now(),
        mode: "firebase",
      },
    };
  }
  const res = await signInGoogleWithIntent("siswa");
  if (res.redirected || !res.user) return { redirected: true };
  return { profile: toAuthProfile(res.user) };
}

/**
 * Login Guru memakai akun Google dan diverifikasi terhadap koleksi Firestore `guruTerdaftar`.
 * Saat .env Firebase belum diisi, langsung masuk memakai profil guru lokal agar pengaturan dalam aplikasi bisa diuji.
 */
export async function loginGuruWithGoogle(): Promise<{
  uid: string;
  email: string;
  nama?: string;
  redirected?: boolean;
}> {
  if (!isFirebaseConfigured || !auth || !db) {
    return {
      uid: "local-guru",
      email: "guru@lokal",
      nama: "Guru Atom Quest",
    };
  }
  const res = await signInGoogleWithIntent("guru");
  if (res.redirected || !res.user) {
    return { uid: "", email: "", redirected: true };
  }
  const check = await verifyGuruWhitelist(res.user.email);
  if (!check.allowed) {
    await signOut(auth).catch(() => {});
    throw new Error("Akun Google ini belum terdaftar sebagai guru.");
  }
  return {
    uid: res.user.uid,
    email: res.user.email || "",
    nama: check.nama || res.user.displayName || undefined,
  };
}

export async function verifyGuruWhitelist(email: string | null | undefined): Promise<{ allowed: boolean; nama?: string }> {
  if (!db || !email) return { allowed: false };
  const emailKey = email.trim().toLowerCase();
  if (!emailKey) return { allowed: false };
  try {
    const snap = await getDoc(doc(db, "guruTerdaftar", emailKey));
    if (!snap.exists()) return { allowed: false };
    const data = snap.data() as { aktif?: boolean; nama?: string };
    if (data.aktif === false) return { allowed: false };
    return { allowed: true, nama: data.nama };
  } catch {
    return { allowed: false };
  }
}

export async function consumeGoogleRedirect(): Promise<{ user: User; intent: LoginIntent | null } | null> {
  if (!isFirebaseConfigured || !auth) return null;
  try {
    const res = await getRedirectResult(auth);
    if (!res?.user) return null;
    return { user: res.user, intent: consumePendingLoginIntent() };
  } catch {
    return null;
  }
}

export async function verifyClassCode(rawCode: string): Promise<{ ok: true; kelas: KelasDoc } | { ok: false; message: string }> {
  if (!isFirebaseConfigured || !db) {
    return localVerifyClassCode(rawCode);
  }
  const kode = normalizeClassCode(rawCode);
  const fmtErr = validateClassCodeFormat(kode);
  if (fmtErr) return { ok: false, message: fmtErr };

  try {
    const snap = await getDoc(doc(db, "kelas", kode));
    if (!snap.exists()) {
      return { ok: false, message: "Kode kelas tidak ditemukan." };
    }
    const raw = snap.data() as Omit<KelasDoc, "kodeKelas">;
    if (raw.arsip) {
      return { ok: false, message: "Kelas ini sedang dinonaktifkan oleh guru." };
    }
    return {
      ok: true,
      kelas: {
        kodeKelas: snap.id,
        ...raw,
        pengaturan: { ...DEFAULT_PENGATURAN, ...(raw.pengaturan || {}) },
      },
    };
  } catch (err: unknown) {
    const msg = (err as Error)?.message || "";
    if (msg.toLowerCase().includes("offline") || msg.toLowerCase().includes("network")) {
      return { ok: false, message: "Jaringan sedang offline. Periksa koneksi internetmu." };
    }
    return { ok: false, message: "Gagal memeriksa kode kelas." };
  }
}

export async function logoutFirebase(): Promise<void> {
  if (auth) await signOut(auth);
}

export function subscribeAuth(cb: (user: User | null) => void) {
  if (!auth) {
    cb(null);
    return () => {};
  }
  return onAuthStateChanged(auth, cb);
}

export function userToAuthProfile(u: User): AuthProfile {
  return toAuthProfile(u);
}
