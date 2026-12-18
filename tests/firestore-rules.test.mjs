/**
 * Uji Firestore Security Rules (@firebase/rules-unit-testing).
 * Membutuhkan Firebase Emulator + Java 11+ untuk dijalankan secara lokal:
 *   firebase emulators:exec --only firestore "node tests/firestore-rules.test.mjs"
 */
import fs from "node:fs";
import assert from "node:assert/strict";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from "@firebase/rules-unit-testing";
import { doc, getDoc, getDocs, query, collection, setDoc, where } from "firebase/firestore";

const rules = fs.readFileSync("firestore.rules", "utf8");

const testEnv = await initializeTestEnvironment({
  projectId: "atom-quest-rules-test",
  firestore: { rules },
});

try {
  // Seed admin: daftar guru & satu kelas milik Guru A + satu siswa
  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    const adminDb = ctx.firestore();
    await setDoc(doc(adminDb, "guruTerdaftar", "gurua@sekolah.sch.id"), { nama: "Guru A", aktif: true });
    await setDoc(doc(adminDb, "guruTerdaftar", "gurub@sekolah.sch.id"), { nama: "Guru B", aktif: true });
    await setDoc(doc(adminDb, "kelas", "KMA-A101"), {
      nama: "X IPA 1",
      guruId: "uid-guru-a",
      arsip: false,
      pengaturan: { kkm: 70 },
    });
    await setDoc(doc(adminDb, "kelas", "KMA-A101", "absenTerpakai", "7"), { uid: "uid-siswa-1" });
    await setDoc(doc(adminDb, "kelas", "KMA-A101", "siswa", "uid-siswa-1"), {
      nama: "Budi",
      absen: 7,
      kodeKelas: "KMA-A101",
      xp: 50,
    });
  });

  const siswa1 = testEnv.authenticatedContext("uid-siswa-1", {
    email: "budi@gmail.com",
    email_verified: true,
  }).firestore();

  const siswa2 = testEnv.authenticatedContext("uid-siswa-2", {
    email: "sari@gmail.com",
    email_verified: true,
  }).firestore();

  const guruA = testEnv.authenticatedContext("uid-guru-a", {
    email: "gurua@sekolah.sch.id",
    email_verified: true,
  }).firestore();

  const guruB = testEnv.authenticatedContext("uid-guru-b", {
    email: "gurub@sekolah.sch.id",
    email_verified: true,
  }).firestore();

  const nonGuru = testEnv.authenticatedContext("uid-orang-asing", {
    email: "orangasing@gmail.com",
    email_verified: true,
  }).firestore();

  // 1. Siswa 1 bisa baca/tulis datanya sendiri
  await assertSucceeds(getDoc(doc(siswa1, "kelas", "KMA-A101", "siswa", "uid-siswa-1")));

  // 2. Siswa 2 TIDAK bisa membaca data Siswa 1
  await assertFails(getDoc(doc(siswa2, "kelas", "KMA-A101", "siswa", "uid-siswa-1")));

  // 3. Siswa 2 TIDAK bisa mengambil nomor absen 7 yang sudah dipakai Siswa 1
  await assertFails(setDoc(doc(siswa2, "kelas", "KMA-A101", "absenTerpakai", "7"), { uid: "uid-siswa-2" }));

  // 4. Akun non-guru TIDAK bisa membuat kelas & TIDAK bisa menulis guruTerdaftar
  await assertFails(
    setDoc(doc(nonGuru, "kelas", "KMA-FAKE"), { nama: "Kelas Palsu", guruId: "uid-orang-asing", arsip: false })
  );
  await assertFails(
    setDoc(doc(nonGuru, "guruTerdaftar", "orangasing@gmail.com"), { aktif: true })
  );

  // 5. Guru A dapat membaca kelas miliknya dan daftar siswa di kelasnya
  await assertSucceeds(getDocs(query(collection(guruA, "kelas"), where("guruId", "==", "uid-guru-a"))));
  await assertSucceeds(getDocs(collection(guruA, "kelas", "KMA-A101", "siswa")));

  // 6. Guru B TIDAK dapat membaca, melist, atau mengubah kelas/siswa milik Guru A
  await assertFails(getDoc(doc(guruB, "kelas", "KMA-A101")));
  await assertFails(getDocs(query(collection(guruB, "kelas"), where("guruId", "==", "uid-guru-a"))));
  await assertFails(getDocs(collection(guruB, "kelas", "KMA-A101", "siswa")));
  await assertFails(setDoc(doc(guruB, "kelas", "KMA-A101"), { nama: "Dibajak" }, { merge: true }));

  // 7. Guru terdaftar dapat membuat kelas dengan guruId miliknya sendiri
  await assertSucceeds(
    setDoc(doc(guruB, "kelas", "KMA-B202"), { nama: "X IPA 2", guruId: "uid-guru-b", arsip: false })
  );

  assert.ok(true);
  console.log("SEMUA SKENARIO UJI FIRESTORE RULES LULUS!");
} finally {
  await testEnv.cleanup();
}
