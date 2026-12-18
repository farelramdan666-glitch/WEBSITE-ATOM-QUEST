import { generateClassCode, normalizeClassCode, validateClassCodeFormat } from "./classCode";
import {
  DEFAULT_PENGATURAN,
  type CatatanDoc,
  type KelasDoc,
  type PengaturanKelas,
  type PercobaanDoc,
  type SiswaDoc,
  type SoalDoc,
  type UserPointerDoc,
} from "./firestore";
import type { UserData } from "../core/types";

const STORAGE_KEY = "aq_local_db_v1";

interface LocalDb {
  kelas: Record<string, KelasDoc>;
  siswa: Record<string, SiswaDoc>;
  absenTerpakai: Record<string, string>;
  pointers: Record<string, UserPointerDoc>;
  percobaan: Record<string, PercobaanDoc[]>;
  catatan: Record<string, CatatanDoc>;
  soal: Record<string, SoalDoc>;
}

function defaultSeed(): LocalDb {
  return {
    kelas: {
      "XIPA-1": {
        kodeKelas: "XIPA-1",
        nama: "Kelas X IPA 1",
        guruId: "local-guru",
        arsip: false,
        pengaturan: { ...DEFAULT_PENGATURAN },
        createdAt: Date.now(),
      },
    },
    siswa: {},
    absenTerpakai: {},
    pointers: {},
    percobaan: {},
    catatan: {},
    soal: {},
  };
}

function readDb(): LocalDb {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = defaultSeed();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as Partial<LocalDb>;
    const seed = defaultSeed();
    return {
      kelas: parsed.kelas && Object.keys(parsed.kelas).length > 0 ? parsed.kelas : seed.kelas,
      siswa: parsed.siswa || {},
      absenTerpakai: parsed.absenTerpakai || {},
      pointers: parsed.pointers || {},
      percobaan: parsed.percobaan || {},
      catatan: parsed.catatan || {},
      soal: parsed.soal || {},
    };
  } catch {
    return defaultSeed();
  }
}

function writeDb(db: LocalDb): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // abaikan
  }
}

export function localVerifyClassCode(
  rawCode: string
): { ok: true; kelas: KelasDoc } | { ok: false; message: string } {
  const kode = normalizeClassCode(rawCode);
  const fmtErr = validateClassCodeFormat(kode);
  if (fmtErr) return { ok: false, message: fmtErr };

  const db = readDb();
  const found = db.kelas[kode];
  if (!found) {
    return { ok: false, message: "Kode kelas tidak ditemukan." };
  }
  if (found.arsip) {
    return { ok: false, message: "Kelas ini sedang dinonaktifkan oleh guru." };
  }
  return {
    ok: true,
    kelas: {
      ...found,
      pengaturan: { ...DEFAULT_PENGATURAN, ...(found.pengaturan || {}) },
    },
  };
}

export function localLoadSiswaDoc(kodeKelas: string, uid: string): SiswaDoc | null {
  const db = readDb();
  return db.siswa[`${kodeKelas}__${uid}`] || null;
}

export function localClaimClassAndAbsen(
  kodeKelas: string,
  uid: string,
  absen: number,
  prevKode?: string,
  prevAbsen?: number
): void {
  const db = readDb();
  const newKey = `${kodeKelas}__${absen}`;
  const owner = db.absenTerpakai[newKey];
  if (owner && owner !== uid) {
    throw new Error(`Nomor absen ${absen} sudah dipakai siswa lain di kelas ini.`);
  }
  if (prevKode && prevAbsen && (prevKode !== kodeKelas || prevAbsen !== absen)) {
    const oldKey = `${prevKode}__${prevAbsen}`;
    if (db.absenTerpakai[oldKey] === uid) {
      delete db.absenTerpakai[oldKey];
    }
  }
  db.absenTerpakai[newKey] = uid;
  const prevPtr = db.pointers[uid];
  db.pointers[uid] = {
    ...(prevPtr || {}),
    kodeKelas,
    absen,
    updatedAt: Date.now(),
  };
  writeDb(db);
}

export function localSaveSiswaDoc(kodeKelas: string, uid: string, absen: number, d: UserData): void {
  const db = readDb();
  const key = `${kodeKelas}__${uid}`;
  const existing = db.siswa[key];
  db.siswa[key] = {
    uid,
    nama: d.profile.name,
    absen,
    kodeKelas,
    xp: d.stats.xp,
    koin: d.stats.coins,
    progres: d.progress,
    terakhirAktif: Date.now(),
    percobaanTambahan: existing?.percobaanTambahan,
  };
  db.pointers[uid] = {
    kodeKelas,
    absen,
    character: d.profile.character,
    petType: d.pet.type,
    petName: d.pet.name,
    updatedAt: Date.now(),
  };
  writeDb(db);
}

export function localLoadUserClassPointer(uid: string): UserPointerDoc | null {
  const db = readDb();
  const ptr = db.pointers[uid];
  return ptr?.kodeKelas ? ptr : null;
}

export function localRecordPercobaan(
  kodeKelas: string,
  uid: string,
  entry: Omit<PercobaanDoc, "id">
): void {
  const db = readDb();
  const key = `${kodeKelas}__${uid}`;
  const list = db.percobaan[key] || [];
  list.unshift({ id: `local_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, ...entry });
  db.percobaan[key] = list;
  writeDb(db);
}

export function localFetchKelasSettings(kodeKelas: string): KelasDoc | null {
  const db = readDb();
  const found = db.kelas[kodeKelas];
  if (!found) return null;
  return {
    ...found,
    pengaturan: { ...DEFAULT_PENGATURAN, ...(found.pengaturan || {}) },
  };
}

export function localFetchCatatanSiswa(kodeKelas: string, uid: string): CatatanDoc | null {
  const db = readDb();
  return db.catatan[`${kodeKelas}__${uid}`] || null;
}

export function localFetchGuruKelas(guruId: string): KelasDoc[] {
  const db = readDb();
  return Object.values(db.kelas)
    .filter((k) => k.guruId === guruId)
    .map((k) => ({ ...k, pengaturan: { ...DEFAULT_PENGATURAN, ...(k.pengaturan || {}) } }))
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

export function localCreateKelas(
  guruId: string,
  nama: string,
  kodeKelas: string,
  kkm = 70
): KelasDoc {
  const cleanNama = nama.trim();
  if (cleanNama.length < 2) throw new Error("Nama kelas minimal 2 karakter.");

  const kode = (kodeKelas.trim() || generateClassCode()).toUpperCase().replace(/[^A-Z0-9_-]/g, "");
  if (!kode || kode.length < 4) throw new Error("Kode kelas minimal 4 karakter (huruf/angka).");

  const db = readDb();
  if (db.kelas[kode]) throw new Error(`Kode kelas "${kode}" sudah dipakai.`);

  const safeKkm = Math.max(1, Math.min(100, Math.round(Number(kkm) || 70)));
  const docData: KelasDoc = {
    kodeKelas: kode,
    nama: cleanNama,
    guruId,
    arsip: false,
    pengaturan: { ...DEFAULT_PENGATURAN, kkm: safeKkm },
    createdAt: Date.now(),
  };
  db.kelas[kode] = docData;
  writeDb(db);
  return docData;
}

export function localUpdateKelasPengaturan(kodeKelas: string, pengaturan: PengaturanKelas): void {
  const db = readDb();
  if (!db.kelas[kodeKelas]) return;
  db.kelas[kodeKelas] = { ...db.kelas[kodeKelas], pengaturan };
  writeDb(db);
}

export function localToggleArsipKelas(kodeKelas: string, arsip: boolean): void {
  const db = readDb();
  if (!db.kelas[kodeKelas]) return;
  db.kelas[kodeKelas] = { ...db.kelas[kodeKelas], arsip };
  writeDb(db);
}

export function localFetchSiswaByKelas(kodeKelas: string): SiswaDoc[] {
  const db = readDb();
  return Object.values(db.siswa)
    .filter((s) => s.kodeKelas === kodeKelas)
    .sort((a, b) => a.absen - b.absen);
}

export function localRemoveSiswaFromKelas(kodeKelas: string, uid: string, absen?: number): void {
  const db = readDb();
  delete db.siswa[`${kodeKelas}__${uid}`];
  if (typeof absen === "number") {
    delete db.absenTerpakai[`${kodeKelas}__${absen}`];
  }
  writeDb(db);
}

export function localGrantRemedialAttempt(
  kodeKelas: string,
  uid: string,
  kuisId: string,
  currentExtra = 0
): void {
  const db = readDb();
  const key = `${kodeKelas}__${uid}`;
  const s = db.siswa[key];
  if (!s) return;
  s.percobaanTambahan = { ...(s.percobaanTambahan || {}), [kuisId]: currentExtra + 1 };
  writeDb(db);
}

export function localFetchPercobaanSiswa(kodeKelas: string, uid: string): PercobaanDoc[] {
  const db = readDb();
  return db.percobaan[`${kodeKelas}__${uid}`] || [];
}

export function localSaveCatatanGuru(
  kodeKelas: string,
  uid: string,
  guruId: string,
  teks: string
): void {
  const db = readDb();
  db.catatan[`${kodeKelas}__${uid}`] = {
    uid,
    teks: teks.trim(),
    guruId,
    diperbarui: Date.now(),
  };
  writeDb(db);
}

export function localFetchBankSoal(): SoalDoc[] {
  const db = readDb();
  return Object.values(db.soal);
}

export function localUpsertSoalDoc(soal: SoalDoc): void {
  const db = readDb();
  db.soal[soal.id] = soal;
  writeDb(db);
}
