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
import {
  localClaimClassAndAbsen,
  localCreateKelas,
  localFetchBankSoal,
  localFetchCatatanSiswa,
  localFetchGuruKelas,
  localFetchKelasSettings,
  localFetchPercobaanSiswa,
  localFetchSiswaByKelas,
  localGrantRemedialAttempt,
  localLoadSiswaDoc,
  localLoadUserClassPointer,
  localRecordPercobaan,
  localRemoveSiswaFromKelas,
  localSaveCatatanGuru,
  localSaveSiswaDoc,
  localToggleArsipKelas,
  localUpdateKelasPengaturan,
  localUpsertSoalDoc,
} from "./localFallback";
import type { Character, PetType, Soal, UserData } from "../core/types";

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

/**
 * Data siswa yang disimpan di Firestore dibuat seminimal mungkin:
 * hanya nama tampilan, nomor absen, kode kelas, progres belajar, dan skor.
 */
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

/* ==================== SISWA SYNC ==================== */

export async function loadSiswaDoc(kodeKelas: string, uid: string): Promise<SiswaDoc | null> {
  if (!isFirebaseConfigured || !db) return localLoadSiswaDoc(kodeKelas, uid);
  const snap = await getDoc(doc(db, "kelas", kodeKelas, "siswa", uid));
  if (!snap.exists()) return null;
  return { uid, ...(snap.data() as Omit<SiswaDoc, "uid">) };
}

/**
 * Mengunci nomor absen agar satu nomor absen tidak bisa dipakai dua akun berbeda
 * dalam kelas yang sama (dicek lewat transaksi + aturan keamanan Firestore).
 */
export async function claimClassAndAbsen(
  kodeKelas: string,
  uid: string,
  absen: number,
  prevKode?: string,
  prevAbsen?: number
): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    localClaimClassAndAbsen(kodeKelas, uid, absen, prevKode, prevAbsen);
    return;
  }
  const firestore = db;
  const absenKey = String(absen);
  const newClaimRef = doc(firestore, "kelas", kodeKelas, "absenTerpakai", absenKey);
  const userRef = doc(firestore, "users", uid);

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
}

export async function saveSiswaDoc(kodeKelas: string, uid: string, absen: number, d: UserData): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    localSaveSiswaDoc(kodeKelas, uid, absen, d);
    return;
  }
  const payload: Omit<SiswaDoc, "uid"> = {
    nama: d.profile.name,
    absen,
    kodeKelas,
    xp: d.stats.xp,
    koin: d.stats.coins,
    progres: d.progress,
    terakhirAktif: Date.now(),
  };
  await Promise.all([
    setDoc(doc(db, "kelas", kodeKelas, "siswa", uid), payload, { merge: true }),
    setDoc(
      doc(db, "users", uid),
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
  if (!isFirebaseConfigured || !db) return localLoadUserClassPointer(uid);
  const snap = await getDoc(doc(db, "users", uid));
  if (!snap.exists()) return null;
  const data = snap.data() as UserPointerDoc;
  return data.kodeKelas ? data : null;
}

export async function recordPercobaan(
  kodeKelas: string,
  uid: string,
  entry: Omit<PercobaanDoc, "id">
): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    localRecordPercobaan(kodeKelas, uid, entry);
    return;
  }
  await addDoc(collection(db, "kelas", kodeKelas, "siswa", uid, "percobaan"), entry);
}

export async function fetchKelasSettings(kodeKelas: string): Promise<KelasDoc | null> {
  if (!isFirebaseConfigured || !db) return localFetchKelasSettings(kodeKelas);
  const snap = await getDoc(doc(db, "kelas", kodeKelas));
  if (!snap.exists()) return null;
  const raw = snap.data() as Omit<KelasDoc, "kodeKelas">;
  return {
    kodeKelas: snap.id,
    ...raw,
    pengaturan: { ...DEFAULT_PENGATURAN, ...(raw.pengaturan || {}) },
  };
}

export async function fetchCatatanSiswa(kodeKelas: string, uid: string): Promise<CatatanDoc | null> {
  if (!isFirebaseConfigured || !db) return localFetchCatatanSiswa(kodeKelas, uid);
  const snap = await getDoc(doc(db, "kelas", kodeKelas, "catatan", uid));
  if (!snap.exists()) return null;
  return { uid, ...(snap.data() as Omit<CatatanDoc, "uid">) };
}

/* ==================== GURU OPERATIONS (TERBATAS KE MILIK GURU) ==================== */

export async function fetchGuruKelas(guruId: string): Promise<KelasDoc[]> {
  if (!isFirebaseConfigured || !db) {
    return localFetchGuruKelas(guruId);
  }
  const q = query(collection(db, "kelas"), where("guruId", "==", guruId));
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
  if (!isFirebaseConfigured || !db) {
    return localCreateKelas(guruId, nama, kodeKelas, kkm);
  }
  const cleanNama = nama.trim();
  if (cleanNama.length < 2) throw new Error("Nama kelas minimal 2 karakter.");

  const kode = (kodeKelas.trim() || generateClassCode()).toUpperCase().replace(/[^A-Z0-9_-]/g, "");
  if (!kode || kode.length < 4) throw new Error("Kode kelas minimal 4 karakter (huruf/angka).");

  const ref = doc(db, "kelas", kode);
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
  if (!isFirebaseConfigured || !db) {
    localUpdateKelasPengaturan(kodeKelas, pengaturan);
    return;
  }
  await updateDoc(doc(db, "kelas", kodeKelas), { pengaturan });
}

export async function toggleArsipKelas(kodeKelas: string, arsip: boolean): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    localToggleArsipKelas(kodeKelas, arsip);
    return;
  }
  await updateDoc(doc(db, "kelas", kodeKelas), { arsip });
}

export async function fetchSiswaByKelas(kodeKelas: string): Promise<SiswaDoc[]> {
  if (!isFirebaseConfigured || !db) return localFetchSiswaByKelas(kodeKelas);
  const snaps = await getDocs(collection(db, "kelas", kodeKelas, "siswa"));
  return snaps.docs
    .map((s) => ({ uid: s.id, ...(s.data() as Omit<SiswaDoc, "uid">) }))
    .sort((a, b) => a.absen - b.absen);
}

export async function removeSiswaFromKelas(kodeKelas: string, uid: string, absen?: number): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    localRemoveSiswaFromKelas(kodeKelas, uid, absen);
    return;
  }
  const tasks: Promise<void>[] = [deleteDoc(doc(db, "kelas", kodeKelas, "siswa", uid))];
  if (typeof absen === "number") {
    tasks.push(deleteDoc(doc(db, "kelas", kodeKelas, "absenTerpakai", String(absen))));
  }
  await Promise.all(tasks);
}

export async function grantRemedialAttempt(kodeKelas: string, uid: string, kuisId: string, currentExtra = 0): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    localGrantRemedialAttempt(kodeKelas, uid, kuisId, currentExtra);
    return;
  }
  await updateDoc(doc(db, "kelas", kodeKelas, "siswa", uid), {
    [`percobaanTambahan.${kuisId}`]: currentExtra + 1,
  });
}

export async function fetchPercobaanSiswa(kodeKelas: string, uid: string): Promise<PercobaanDoc[]> {
  if (!isFirebaseConfigured || !db) return localFetchPercobaanSiswa(kodeKelas, uid);
  const q = query(collection(db, "kelas", kodeKelas, "siswa", uid, "percobaan"), orderBy("waktu", "desc"));
  const snaps = await getDocs(q);
  return snaps.docs.map((s) => ({ id: s.id, ...(s.data() as Omit<PercobaanDoc, "id">) }));
}

export async function saveCatatanGuru(kodeKelas: string, uid: string, guruId: string, teks: string): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    localSaveCatatanGuru(kodeKelas, uid, guruId, teks);
    return;
  }
  await setDoc(doc(db, "kelas", kodeKelas, "catatan", uid), {
    teks: teks.trim(),
    guruId,
    diperbarui: Date.now(),
  });
}

export async function fetchBankSoal(): Promise<SoalDoc[]> {
  if (!isFirebaseConfigured || !db) return localFetchBankSoal();
  const snaps = await getDocs(collection(db, "soal"));
  return snaps.docs.map((s) => ({ id: s.id, ...(s.data() as Omit<SoalDoc, "id">) }));
}

export async function upsertSoalDoc(soal: SoalDoc): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    localUpsertSoalDoc(soal);
    return;
  }
  const { id, ...rest } = soal;
  await setDoc(doc(db, "soal", id), rest, { merge: true });
}
