import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  runTransaction,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { db, isFirebaseConfigured } from "./client";
import { generateClassCode } from "./classCode";
import type { Character, PetType, Soal, UserData } from "../core/types";

function requireDb() {
  if (!isFirebaseConfigured || !db) {
    throw new Error("Firebase belum dikonfigurasi.");
  }
  return db;
}

export interface PengaturanKelas {
  kkm: number;
  batasPercobaan: number; // 0 = tak terbatas
  timerDetik: number; // 0 = nonaktif
  materiTerbuka: number[]; // [1,2,3,4,5,6]
  kuisTerbuka: string[]; // ["1","2","3","4","5","6","akhir"]
  pengumuman: string;
  gamifikasiAktif?: boolean; // default true
}

export const DEFAULT_PENGATURAN: PengaturanKelas = {
  kkm: 70,
  batasPercobaan: 0,
  timerDetik: 0,
  materiTerbuka: [1, 2, 3, 4, 5, 6],
  kuisTerbuka: ["1", "2", "3", "4", "5", "6", "akhir"],
  pengumuman: "",
  gamifikasiAktif: true,
};

export interface KelasDoc {
  kodeKelas: string;
  nama: string;
  guruId: string;
  arsip: boolean;
  pengaturan: PengaturanKelas;
  createdAt: number;
}

export interface SiswaDoc {
  uid: string;
  nama: string;
  absen: number;
  kodeKelas: string;
  xp: number;
  koin: number;
  progres: UserData["progress"];
  terakhirAktif: number;
  percobaanTambahan?: Record<string, number>;
  deleted?: boolean;
}

export interface UserPointerDoc {
  kodeKelas: string;
  absen?: number;
  character?: Character;
  petType?: PetType;
  petName?: string;
  updatedAt: number;
}

export interface PercobaanDoc {
  id: string;
  kuisId: string;
  jawaban: { soalId: string; materi: number; benar: boolean }[];
  skor: number;
  lulus: boolean;
  waktu: number;
}

export interface CatatanDoc {
  uid: string;
  teks: string;
  diperbarui: number;
  guruId: string;
}

export interface SoalDoc {
  id: string;
  materi: number;
  tipe: Soal["tipe"];
  pertanyaan: string;
  opsi?: string[];
  kunci: unknown;
  pembahasan: string;
  petunjuk?: string;
  pasangan?: [string, string][];
  aktif: boolean;
}

export type PengajuanStatus = "menunggu" | "disetujui" | "ditolak";

export interface PengajuanGuruDoc {
  email: string;
  uid: string;
  nama: string;
  sekolah: string;
  status: PengajuanStatus;
  createdAt: number;
  updatedAt: number;
}

export interface GuruDoc {
  email: string;
  nama: string;
  sekolah?: string;
  active: boolean;
  approvedAt?: number;
}

/* ==================== PENGAJUAN & KELOLA GURU ==================== */

export async function fetchMyPengajuanGuru(email: string): Promise<PengajuanGuruDoc | null> {
  const firestore = requireDb();
  const key = email.trim().toLowerCase();
  if (!key) return null;
  const snap = await getDoc(doc(firestore, "pengajuanGuru", key));
  if (!snap.exists()) return null;
  return { email: snap.id, ...(snap.data() as Omit<PengajuanGuruDoc, "email">) };
}

export async function submitPengajuanGuru(params: {
  email: string;
  uid: string;
  nama: string;
  sekolah: string;
}): Promise<PengajuanGuruDoc> {
  const firestore = requireDb();
  const key = params.email.trim().toLowerCase();
  const nama = params.nama.trim();
  const sekolah = params.sekolah.trim();
  if (!key) throw new Error("Email akun Google tidak ditemukan.");
  if (nama.length < 2) throw new Error("Nama minimal 2 karakter.");
  if (sekolah.length < 2) throw new Error("Nama sekolah minimal 2 karakter.");

  const now = Date.now();
  const payload: PengajuanGuruDoc = {
    email: key,
    uid: params.uid,
    nama,
    sekolah,
    status: "menunggu",
    createdAt: now,
    updatedAt: now,
  };
  await setDoc(doc(firestore, "pengajuanGuru", key), payload);
  return payload;
}

export async function fetchAllPengajuanGuru(): Promise<PengajuanGuruDoc[]> {
  const firestore = requireDb();
  const snaps = await getDocs(collection(firestore, "pengajuanGuru"));
  return snaps.docs
    .map((s) => ({ email: s.id, ...(s.data() as Omit<PengajuanGuruDoc, "email">) }))
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
}

export async function fetchAllGuru(): Promise<GuruDoc[]> {
  const firestore = requireDb();
  const snaps = await getDocs(collection(firestore, "guru"));
  return snaps.docs
    .map((s) => ({ email: s.id, ...(s.data() as Omit<GuruDoc, "email">) }))
    .sort((a, b) => a.email.localeCompare(b.email));
}

export async function approvePengajuanGuru(item: PengajuanGuruDoc): Promise<void> {
  const firestore = requireDb();
  const key = item.email.trim().toLowerCase();
  const now = Date.now();
  await Promise.all([
    setDoc(
      doc(firestore, "guru", key),
      {
        email: key,
        nama: item.nama,
        sekolah: item.sekolah,
        active: true,
        approvedAt: now,
      },
      { merge: true }
    ),
    updateDoc(doc(firestore, "pengajuanGuru", key), {
      status: "disetujui",
      updatedAt: now,
    }),
  ]);
}

export async function rejectPengajuanGuru(email: string): Promise<void> {
  const firestore = requireDb();
  const key = email.trim().toLowerCase();
  await updateDoc(doc(firestore, "pengajuanGuru", key), {
    status: "ditolak",
    updatedAt: Date.now(),
  });
}

export async function setGuruActive(email: string, active: boolean): Promise<void> {
  const firestore = requireDb();
  const key = email.trim().toLowerCase();
  await updateDoc(doc(firestore, "guru", key), { active });
}

/* ==================== SISWA SYNC ==================== */

export async function loadSiswaDoc(kodeKelas: string, uid: string): Promise<SiswaDoc | null> {
  const firestore = requireDb();
  const snap = await getDoc(doc(firestore, "kelas", kodeKelas, "siswa", uid));
  if (!snap.exists()) return null;
  const raw = snap.data() as Omit<SiswaDoc, "uid">;
  if (raw.deleted === true) return null;
  return { uid, ...raw };
}

export async function claimClassAndAbsen(
  kodeKelas: string,
  uid: string,
  absen: number,
  prevKode?: string,
  prevAbsen?: number
): Promise<void> {
  const firestore = requireDb();
  const absenKey = String(absen);
  const newClaimRef = doc(firestore, "kelas", kodeKelas, "absenTerpakai", absenKey);
  const userRef = doc(firestore, "users", uid);

  try {
    await runTransaction(firestore, async (tx) => {
      const existingClaim = await tx.get(newClaimRef);
      if (existingClaim.exists()) {
        const owner = (existingClaim.data() as { uid?: string }).uid;
        if (owner && owner !== uid) {
          throw new Error(`Nomor absen ${absen} sudah dipakai siswa lain di kelas ini.`);
        }
      }

      if (prevKode && prevAbsen && (prevKode !== kodeKelas || prevAbsen !== absen)) {
        const oldClaimRef = doc(firestore, "kelas", prevKode, "absenTerpakai", String(prevAbsen));
        const oldClaim = await tx.get(oldClaimRef);
        if (oldClaim.exists() && (oldClaim.data() as { uid?: string }).uid === uid) {
          tx.delete(oldClaimRef);
        }
      }

      tx.set(newClaimRef, { uid });
      tx.set(userRef, { kodeKelas, absen, updatedAt: Date.now() }, { merge: true });
    });
  } catch (err: unknown) {
    // Untuk Kelas Terbuka (KMA-E5UV), bila absen bentrok atau dokumen kelas belum dibuat di Firestore,
    // tetap izinkan pengunjung masuk agar akses kelas terbuka tidak terhambat.
    if (kodeKelas === "KMA-E5UV") {
      await setDoc(userRef, { kodeKelas, absen, updatedAt: Date.now() }, { merge: true }).catch(() => {});
      return;
    }
    throw err;
  }
}

export async function saveSiswaDoc(kodeKelas: string, uid: string, absen: number, d: UserData): Promise<void> {
  const firestore = requireDb();
  const payload: Omit<SiswaDoc, "uid"> = {
    nama: d.profile.name,
    absen,
    kodeKelas,
    xp: d.stats.xp,
    koin: d.stats.coins,
    progres: d.progress,
    terakhirAktif: Date.now(),
    deleted: false,
  };
  await Promise.all([
    setDoc(doc(firestore, "kelas", kodeKelas, "siswa", uid), payload, { merge: true }),
    setDoc(
      doc(firestore, "users", uid),
      {
        kodeKelas,
        absen,
        character: d.profile.character,
        petType: d.pet.type,
        petName: d.pet.name,
        updatedAt: Date.now(),
      },
      { merge: true }
    ),
  ]);
}

export async function loadUserClassPointer(uid: string): Promise<UserPointerDoc | null> {
  const firestore = requireDb();
  const snap = await getDoc(doc(firestore, "users", uid));
  if (!snap.exists()) return null;
  const data = snap.data() as UserPointerDoc;
  return data.kodeKelas ? data : null;
}

/**
 * Bersihkan pointer kelas terakhir (`users/{uid}`), klaim absen, dan dokumen progres siswa
 * (`kelas/{kodeKelas}/siswa/{uid}` termasuk `KMA-E5UV`) saat akun/data dihapus agar login ulang
 * memulai alur masuk kelas secara bersih tanpa sisa state lama.
 */
export async function deleteStudentAccountDocs(
  uid: string,
  kodeKelas?: string,
  absen?: number
): Promise<void> {
  if (!isFirebaseConfigured || !db || !uid) return;
  const firestore = db;
  const userRef = doc(firestore, "users", uid);

  let ptr: UserPointerDoc | null = null;
  try {
    ptr = await loadUserClassPointer(uid);
  } catch {
    // Tetap lanjut bersihkan target yang diketahui secara lokal
  }

  const classMap = new Map<string, number | undefined>();
  const addTarget = (k?: string, a?: number) => {
    const clean = (k || "").trim().toUpperCase();
    if (!clean) return;
    if (!classMap.has(clean) || (typeof a === "number" && classMap.get(clean) === undefined)) {
      classMap.set(clean, typeof a === "number" ? a : undefined);
    }
  };
  addTarget(kodeKelas, absen);
  addTarget(ptr?.kodeKelas, ptr?.absen);
  addTarget("KMA-E5UV", ptr?.kodeKelas === "KMA-E5UV" ? ptr.absen : kodeKelas === "KMA-E5UV" ? absen : undefined);

  const tasks: Promise<unknown>[] = [
    deleteDoc(userRef).catch(() =>
      setDoc(userRef, { kodeKelas: "", updatedAt: Date.now() }, { merge: false }).catch(() => {})
    ),
  ];

  for (const [k, a] of classMap.entries()) {
    const siswaRef = doc(firestore, "kelas", k, "siswa", uid);
    tasks.push(
      deleteDoc(siswaRef).catch(async () => {
        // Fallback jika aturan delete lama masih aktif: tandai deleted: true agar tidak pernah di-hydrate ulang
        try {
          const snap = await getDoc(siswaRef);
          if (snap.exists()) {
            await updateDoc(siswaRef, {
              deleted: true,
              xp: 0,
              koin: 0,
              terakhirAktif: Date.now(),
            });
          }
        } catch {
          // Abaikan jika dokumen memang tidak ada / tidak bisa diakses
        }
      })
    );
    if (typeof a === "number") {
      tasks.push(deleteDoc(doc(firestore, "kelas", k, "absenTerpakai", String(a))).catch(() => {}));
    }
  }

  await Promise.all(tasks);
}

export async function recordPercobaan(
  kodeKelas: string,
  uid: string,
  entry: Omit<PercobaanDoc, "id">
): Promise<void> {
  const firestore = requireDb();
  await addDoc(collection(firestore, "kelas", kodeKelas, "siswa", uid, "percobaan"), entry);
}

export async function fetchKelasSettings(kodeKelas: string): Promise<KelasDoc | null> {
  const firestore = requireDb();
  const snap = await getDoc(doc(firestore, "kelas", kodeKelas));
  if (!snap.exists()) return null;
  const raw = snap.data() as Omit<KelasDoc, "kodeKelas">;
  return {
    kodeKelas: snap.id,
    ...raw,
    pengaturan: { ...DEFAULT_PENGATURAN, ...(raw.pengaturan || {}) },
  };
}

export async function fetchCatatanSiswa(kodeKelas: string, uid: string): Promise<CatatanDoc | null> {
  const firestore = requireDb();
  const snap = await getDoc(doc(firestore, "kelas", kodeKelas, "catatan", uid));
  if (!snap.exists()) return null;
  return { uid, ...(snap.data() as Omit<CatatanDoc, "uid">) };
}

/* ==================== GURU OPERATIONS (TERBATAS KE MILIK GURU) ==================== */

export async function fetchGuruKelas(guruId: string): Promise<KelasDoc[]> {
  const firestore = requireDb();
  const q = query(collection(firestore, "kelas"), where("guruId", "==", guruId));
  const snaps = await getDocs(q);
  return snaps.docs.map((s) => {
    const raw = s.data() as Omit<KelasDoc, "kodeKelas">;
    return {
      kodeKelas: s.id,
      ...raw,
      pengaturan: { ...DEFAULT_PENGATURAN, ...(raw.pengaturan || {}) },
    };
  });
}

export async function createKelas(
  guruId: string,
  nama: string,
  kodeKelas: string,
  kkm = 70
): Promise<KelasDoc> {
  const firestore = requireDb();
  const cleanNama = nama.trim();
  if (cleanNama.length < 2) throw new Error("Nama kelas minimal 2 karakter.");

  const kode = (kodeKelas.trim() || generateClassCode()).toUpperCase().replace(/[^A-Z0-9_-]/g, "");
  if (!kode || kode.length < 4) throw new Error("Kode kelas minimal 4 karakter (huruf/angka).");

  const ref = doc(firestore, "kelas", kode);
  const existing = await getDoc(ref);
  if (existing.exists()) throw new Error(`Kode kelas "${kode}" sudah dipakai.`);

  const safeKkm = Math.max(1, Math.min(100, Math.round(Number(kkm) || 70)));
  const docData: Omit<KelasDoc, "kodeKelas"> = {
    nama: cleanNama,
    guruId,
    arsip: false,
    pengaturan: { ...DEFAULT_PENGATURAN, kkm: safeKkm },
    createdAt: Date.now(),
  };
  await setDoc(ref, docData);
  return { kodeKelas: kode, ...docData };
}

export async function updateKelasPengaturan(kodeKelas: string, pengaturan: PengaturanKelas): Promise<void> {
  const firestore = requireDb();
  await updateDoc(doc(firestore, "kelas", kodeKelas), { pengaturan });
}

export async function toggleArsipKelas(kodeKelas: string, arsip: boolean): Promise<void> {
  const firestore = requireDb();
  await updateDoc(doc(firestore, "kelas", kodeKelas), { arsip });
}

export async function fetchSiswaByKelas(kodeKelas: string): Promise<SiswaDoc[]> {
  const firestore = requireDb();
  const snaps = await getDocs(collection(firestore, "kelas", kodeKelas, "siswa"));
  return snaps.docs
    .map((s) => ({ uid: s.id, ...(s.data() as Omit<SiswaDoc, "uid">) }))
    .filter((s) => s.deleted !== true)
    .sort((a, b) => a.absen - b.absen);
}

export async function removeSiswaFromKelas(kodeKelas: string, uid: string, absen?: number): Promise<void> {
  const firestore = requireDb();
  const tasks: Promise<void>[] = [deleteDoc(doc(firestore, "kelas", kodeKelas, "siswa", uid))];
  if (typeof absen === "number") {
    tasks.push(deleteDoc(doc(firestore, "kelas", kodeKelas, "absenTerpakai", String(absen))));
  }
  await Promise.all(tasks);
}

export async function grantRemedialAttempt(kodeKelas: string, uid: string, kuisId: string, currentExtra = 0): Promise<void> {
  const firestore = requireDb();
  await updateDoc(doc(firestore, "kelas", kodeKelas, "siswa", uid), {
    [`percobaanTambahan.${kuisId}`]: currentExtra + 1,
  });
}

export async function fetchPercobaanSiswa(kodeKelas: string, uid: string): Promise<PercobaanDoc[]> {
  const firestore = requireDb();
  const q = query(collection(firestore, "kelas", kodeKelas, "siswa", uid, "percobaan"), orderBy("waktu", "desc"));
  const snaps = await getDocs(q);
  return snaps.docs.map((s) => ({ id: s.id, ...(s.data() as Omit<PercobaanDoc, "id">) }));
}

export async function saveCatatanGuru(kodeKelas: string, uid: string, guruId: string, teks: string): Promise<void> {
  const firestore = requireDb();
  await setDoc(doc(firestore, "kelas", kodeKelas, "catatan", uid), {
    teks: teks.trim(),
    guruId,
    diperbarui: Date.now(),
  });
}

export async function fetchBankSoal(): Promise<SoalDoc[]> {
  const firestore = requireDb();
  const snaps = await getDocs(collection(firestore, "soal"));
  return snaps.docs.map((s) => ({ id: s.id, ...(s.data() as Omit<SoalDoc, "id">) }));
}

export async function upsertSoalDoc(soal: SoalDoc): Promise<void> {
  const firestore = requireDb();
  const { id, ...rest } = soal;
  await setDoc(doc(firestore, "soal", id), rest, { merge: true });
}
