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
import type { AuthProfile } from "../core/types";
import { DEFAULT_PENGATURAN, type KelasDoc } from "./firestore";

const INTENT_KEY = "atomquest.auth.intent";

export type LoginIntent = "siswa" | "guru";
export type UserRole = "admin" | "guru" | "siswa";

const DEV_ADMIN_EMAILS = new Set([
  "25112104035@mhs.unesa.ac.id",
  "25112104039@mhs.unesa.ac.id",
  "25112104041@mhs.unesa.ac.id",
  "25112104056@mhs.unesa.ac.id",
  "25112104059@mhs.unesa.ac.id",
]);

export function normalizeEmail(email: string | null | undefined): string {
  return (email ?? "").trim().toLowerCase();
}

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
    email: normalizeEmail(u.email),
    displayName: u.displayName || "Siswa",
    lastLoginAt: Date.now(),
    mode: "firebase",
  };
}

/**
 * Login Google resmi (popup, dengan cadangan redirect bila popup diblokir).
 * Tidak ada mode demo, tamu, atau profil lokal pengganti.
 */
async function signInGoogleWithIntent(intent: LoginIntent): Promise<{ user?: User; redirected?: boolean }> {
  if (!isFirebaseConfigured || !auth) {
    throw new Error("Firebase belum dikonfigurasi. Lengkapi berkas .env terlebih dahulu.");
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
  const res = await signInGoogleWithIntent("siswa");
  if (res.redirected || !res.user) return { redirected: true };
  return { profile: toAuthProfile(res.user) };
}

/**
 * Menentukan peran akun dari Firestore berdasarkan email (trim().toLowerCase()):
 * 1. Koleksi `admin/{email}` ada -> "admin" (otomatis boleh membuat kelas & kelola guru)
 * 2. Koleksi `guru/{email}` ada dengan `active: true` -> "guru"
 * 3. Lainnya -> "siswa"
 */
export async function resolveUserRole(email: string | null | undefined): Promise<{ role: UserRole; nama?: string }> {
  const emailKey = normalizeEmail(email);
  if (!emailKey) return { role: "siswa" };
  if (DEV_ADMIN_EMAILS.has(emailKey)) return { role: "admin" };
  if (!isFirebaseConfigured || !db) return { role: "siswa" };

  try {
    const adminSnap = await getDoc(doc(db, "admin", emailKey));
    if (adminSnap.exists()) {
      const data = adminSnap.data() as { nama?: string };
      return { role: "admin", nama: data?.nama };
    }
  } catch {
    // lanjut cek guru
  }

  try {
    const guruSnap = await getDoc(doc(db, "guru", emailKey));
    if (guruSnap.exists()) {
      const data = guruSnap.data() as { active?: boolean; nama?: string };
      if (data?.active === true) {
        return { role: "guru", nama: data.nama };
      }
    }
  } catch {
    // bukan guru
  }

  return { role: "siswa" };
}

export interface GuruSignInResult {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  nama?: string;
  redirected?: boolean;
}

/**
 * Login Google untuk jalur Guru/Admin.
 * Jika akun belum disetujui (role === "siswa"), sesi Google tetap aktif agar pengguna
 * dapat mengirim pengajuan guru ke koleksi `pengajuanGuru`.
 */
export async function loginGuruWithGoogle(): Promise<GuruSignInResult> {
  const res = await signInGoogleWithIntent("guru");
  if (res.redirected || !res.user) {
    return { uid: "", email: "", displayName: "", role: "siswa", redirected: true };
  }
  const email = normalizeEmail(res.user.email);
  const { role, nama } = await resolveUserRole(email);
  return {
    uid: res.user.uid,
    email,
    displayName: res.user.displayName || "",
    role,
    nama: nama || res.user.displayName || undefined,
  };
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

export const OPEN_CLASS_CODE = "KMA-E5UV";

export const OPEN_CLASS_DOC: KelasDoc = {
  kodeKelas: OPEN_CLASS_CODE,
  nama: "Kelas Terbuka · Kimia X",
  guruId: "open-class",
  arsip: false,
  createdAt: 0,
  pengaturan: { ...DEFAULT_PENGATURAN },
};

export async function verifyClassCode(rawCode: string): Promise<{ ok: true; kelas: KelasDoc } | { ok: false; message: string }> {
  const kode = normalizeClassCode(rawCode);
  const fmtErr = validateClassCodeFormat(kode);
  if (fmtErr) return { ok: false, message: fmtErr };

  if (!isFirebaseConfigured || !db) {
    if (kode === OPEN_CLASS_CODE) return { ok: true, kelas: OPEN_CLASS_DOC };
    return { ok: false, message: "Firebase belum dikonfigurasi." };
  }

  try {
    const snap = await getDoc(doc(db, "kelas", kode));
    if (!snap.exists()) {
      if (kode === OPEN_CLASS_CODE) return { ok: true, kelas: OPEN_CLASS_DOC };
      return { ok: false, message: "Kode kelas tidak ditemukan. Minta kode kelas ke gurumu." };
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
    if (kode === OPEN_CLASS_CODE) return { ok: true, kelas: OPEN_CLASS_DOC };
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
