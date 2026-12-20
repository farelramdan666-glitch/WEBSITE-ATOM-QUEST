import { useState } from "react";
import { ArrowLeft, Check, Coins, KeyRound, Lock, Play, RotateCcw, Settings, Trash2, UserRound, Volume2, Target as TargetIcon, Circle } from "lucide-react";
import { AppShell, Button, Modal, ProgressBar, SectionCard } from "../components/ui";
import { Researcher } from "../components/art/Characters";
import { Reveal } from "../components/Reveal";
import { go } from "../core/router";
import { sfx } from "../core/audio";
import { useApp, useUser } from "../core/store";
import { cleanName, levelProgress, materiDone, REWARD } from "../core/gamification";
import { verifyClassCode } from "../firebase/auth";
import type { KelasDoc } from "../firebase/firestore";
import { LENCANA } from "../data/lencana";
import { TUJUAN } from "../data/tujuan";
import { MATERI } from "../data/materi";
import { PENGEMBANG_INFO } from "../data/pengembang";
import { cn } from "../utils/cn";

export function PetunjukContent() {
  const icons = [
    { i: <ArrowLeft className="size-6" />, t: "Panah kembali", d: "Kembali ke halaman sebelumnya." },
    { i: <UserRound className="size-6" />, t: "Profil", d: "Lihat nama, lencana, dan progresmu." },
    { i: <Settings className="size-6" />, t: "Pengaturan", d: "Atur suara dan ukuran teks." },
    { i: <Volume2 className="size-6" />, t: "Suara", d: "Hidupkan atau matikan musik dan efek suara." },
    { i: <Lock className="size-6" />, t: "Gembok", d: "Materi atau kuis belum terbuka." },
    { i: <Play className="size-6" />, t: "Segitiga", d: "Sedang berjalan. Ayo lanjutkan!" },
    { i: <Check className="size-6" />, t: "Centang", d: "Sudah selesai." },
    { i: <Coins className="size-6" />, t: "Koin", d: "Mata uang untuk Pet Shop." },
  ];
  return (
    <div className="space-y-5">
      <SectionCard title="1. Arti tombol dan ikon">
        <div className="grid gap-3 sm:grid-cols-2">
          {icons.map((x) => (
            <div key={x.t} className="flex items-center gap-3 rounded-2xl border border-[var(--min-border)] bg-[var(--min-surface-alt)] p-3 text-[var(--min-text)]">
              <span className="min-icon-box size-11 shrink-0">{x.i}</span>
              <div>
                <p className="font-display font-bold">{x.t}</p>
                <p className="text-sm text-[var(--min-muted)]">{x.d}</p>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="2. Cara mendapat XP dan koin">
        <div className="scroll-thin overflow-x-auto">
          <table className="table-atom">
            <thead>
              <tr>
                <th>Aktivitas</th>
                <th>XP</th>
                <th>Koin</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Menyelesaikan 1 materi</td><td>{REWARD.materi.xp}</td><td>{REWARD.materi.coins}</td></tr>
              <tr><td>Cek pemahaman benar (per soal, sekali)</td><td>{REWARD.cek.xp}</td><td>{REWARD.cek.coins}</td></tr>
              <tr><td>Menyelesaikan 1 eksperimen (sekali)</td><td>{REWARD.lab.xp}</td><td>{REWARD.lab.coins}</td></tr>
              <tr><td>Lulus kuis per materi (percobaan pertama yang lulus)</td><td>{REWARD.kuis.xp}</td><td>{REWARD.kuis.coins}</td></tr>
              <tr><td>Lulus kuis akhir (percobaan pertama yang lulus)</td><td>{REWARD.kuisAkhir.xp}</td><td>{REWARD.kuisAkhir.coins}</td></tr>
              <tr><td>Menyelesaikan game (skor baru tertinggi = hadiah penuh)</td><td>20–50</td><td>10–30</td></tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm">Level naik setiap XP mencapai 100, 250, 450, 700, dan seterusnya. Hadiah diberikan untuk belajar, bukan sekadar klik, jadi XP kuis tidak bisa diulang untuk "farming".</p>
      </SectionCard>

      <SectionCard title="3. Cara merawat pet">
        <ol className="prose-atom list-decimal pl-5">
          <li>Pilih telur pet saat awal. Telur menetas setelah Materi 1 selesai.</li>
          <li>Di menu Pet atau ikon pet melayang, ketuk Beri makan atau Main untuk menaikkan rasa kenyang dan senang.</li>
          <li>Beli makanan dan aksesori di Pet Shop memakai koin, lalu pasang di Inventori.</li>
          <li>Pet tumbuh saat kamu menyelesaikan 3 materi dan 6 materi.</li>
        </ol>
      </SectionCard>

      <SectionCard title="4. Cara membuka materi">
        <ol className="prose-atom list-decimal pl-5">
          <li>Pahami <strong>6 tujuan pembelajaran</strong> Fase E di menu Tujuan Pembelajaran.</li>
          <li>Materi dibuka berurutan (1–6). Selesaikan satu materi beserta cek pemahaman (minimal 2 dari 3 benar) untuk membuka materi berikutnya.</li>
          <li>Setelah semua 6 materi selesai, <strong>Evaluasi Akhir (10 soal)</strong> akan terbuka.</li>
        </ol>
      </SectionCard>

      <SectionCard title="5. Perangkat dan suara">
        <ul className="prose-atom">
          <li>Dapat dipakai di laptop/PC, tablet, dan HP dengan peramban modern (Chrome, Edge, Firefox, Safari).</li>
          <li>Progres tersimpan otomatis di peramban ini, jadi tetap ada saat kamu kembali, meski tanpa internet.</li>
          <li>Tombol speaker di navbar atau menu Pengaturan menghidupkan dan mematikan suara. Ukuran teks bisa diperbesar di Pengaturan.</li>
          <li>Gunakan Tab dan Enter untuk berpindah dan memilih jika memakai keyboard.</li>
        </ul>
      </SectionCard>
    </div>
  );
}

export function PetunjukPage() {
  return (
    <AppShell title="Petunjuk" dim>
      <PetunjukContent />
    </AppShell>
  );
}

export function TujuanContent({ onDoneAction }: { onDoneAction?: () => void }) {
  const d = useUser();
  const status = (m: number) => {
    const st = d.progress.materi[m];
    const lulus = d.progress.kuis[m]?.lulus;
    if (st === "selesai" && lulus) return 2;
    if (st === "selesai" || st === "berjalan") return 1;
    return 0;
  };
  const pts = TUJUAN.reduce((a, t) => a + status(t.materi), 0);
  const label = ["Belum", "Sedang", "Tercapai"];
  return (
    <div>
      <SectionCard title="Peta capaian" className="mb-4">
        <ProgressBar pct={(pts / (TUJUAN.length * 2)) * 100} label="Peta capaian" />
        <p className="mt-2 text-sm font-semibold">
          {TUJUAN.filter((t) => status(t.materi) === 2).length} dari {TUJUAN.length} tujuan tercapai. Tujuan tercapai jika materinya selesai dan kuis bab dinyatakan lulus (≥ 70).
        </p>
      </SectionCard>
      <p className="mb-3 font-display text-lg font-bold">Setelah menggunakan Atom Quest, kamu mampu:</p>
      <ol className="space-y-3">
        {TUJUAN.map((t) => {
          const s = status(t.materi);
          return (
            <li key={t.id} className="glass-soft flex items-center gap-4 p-4">
              <span className={cn("flex size-12 shrink-0 items-center justify-center rounded-full border-4 border-navy", s === 2 ? "bg-mint" : s === 1 ? "bg-gold" : "bg-white")} aria-hidden>
                {s === 2 ? <Check className="size-6" /> : s === 1 ? <TargetIcon className="size-6" /> : <Circle className="size-6" />}
              </span>
              <div className="flex-1">
                <p className="font-semibold leading-relaxed">
                  {t.id}. {t.teks}
                </p>
                <p className="mt-1 text-sm">
                  Materi {t.materi}: {MATERI[t.materi - 1].judul}
                </p>
              </div>
              <span className="chip shrink-0">{label[s]}</span>
            </li>
          );
        })}
      </ol>
      <div className="mt-5 text-center">
        <Button
          variant="gold"
          onClick={() => {
            onDoneAction?.();
            go("/materi");
          }}
        >
          Ke menu materi
        </Button>
      </div>
    </div>
  );
}

export function TujuanPage() {
  return (
    <AppShell title="Tujuan Pembelajaran" dim>
      <TujuanContent />
    </AppShell>
  );
}

export function ProfilPage() {
  const d = useUser();
  const {
    account,
    update,
    logoutStudent,
    switchStudentClass,
    resetActiveProgress,
    deleteAccountData,
    notify,
    catatanGuru,
    gamifikasiOn,
  } = useApp();
  const lp = levelProgress(d.stats.xp);
  const [edit, setEdit] = useState(false);
  const [name, setName] = useState(d.profile.name);

  // Ajukan / Ubah Kode Kelas (dengan konfirmasi keras + anti double-submit)
  const [classModalOpen, setClassModalOpen] = useState(false);
  const [classConfirmStep, setClassConfirmStep] = useState(false);
  const [newKode, setNewKode] = useState("");
  const [newAbsen, setNewAbsen] = useState(d.profile.absen ? String(d.profile.absen) : "");
  const [verifiedNewKelas, setVerifiedNewKelas] = useState<KelasDoc | null>(null);
  const [classErr, setClassErr] = useState("");
  const [busyClass, setBusyClass] = useState(false);

  // Guard konfirmasi bertingkat: Reset Progres Aktif & Reset Total / Hapus Akun
  const [resetMode, setResetMode] = useState<null | "progres" | "akun">(null);
  const [resetStep, setResetStep] = useState<1 | 2>(1);
  const [confirmWord, setConfirmWord] = useState("");
  const [busyReset, setBusyReset] = useState(false);

  const labDone = Object.values(d.progress.lab).filter(Boolean).length;
  const kuisLulus = Object.values(d.progress.kuis).filter((k) => k.lulus).length;
  const matDone = materiDone(d);

  const openClassModal = () => {
    sfx("ui_click");
    setNewKode("");
    setNewAbsen(d.profile.absen ? String(d.profile.absen) : "");
    setVerifiedNewKelas(null);
    setClassConfirmStep(false);
    setClassErr("");
    setClassModalOpen(true);
  };

  const handleVerifyNewClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busyClass) return;
    const code = newKode.trim().toUpperCase();
    if (!code) return;
    setClassErr("");
    setBusyClass(true);
    try {
      const res = await verifyClassCode(code);
      if (!res.ok) {
        setClassErr(res.message);
        sfx("wrong");
        return;
      }
      sfx("login_success");
      setVerifiedNewKelas(res.kelas);
    } finally {
      setBusyClass(false);
    }
  };

  const handleApplyNewClass = async () => {
    if (!verifiedNewKelas || busyClass) return;
    const absenNum = /^\d+$/.test(newAbsen.trim()) ? parseInt(newAbsen.trim(), 10) : NaN;
    if (!Number.isInteger(absenNum) || absenNum < 1 || absenNum > 999) {
      setClassErr("Nomor absen harus angka 1–999.");
      sfx("wrong");
      return;
    }
    setClassErr("");
    setBusyClass(true);
    try {
      await switchStudentClass(verifiedNewKelas.kodeKelas, absenNum, verifiedNewKelas);
      sfx("name_saved");
      notify("ok", `Berhasil pindah ke kelas ${verifiedNewKelas.nama} (${verifiedNewKelas.kodeKelas}).`);
      setClassModalOpen(false);
    } catch (error: unknown) {
      const msg = (error as Error)?.message || "Gagal memperbarui kode kelas.";
      setClassErr(msg);
      sfx("wrong");
    } finally {
      setBusyClass(false);
    }
  };

  const openResetModal = (mode: "progres" | "akun") => {
    sfx("ui_click");
    setResetMode(mode);
    setResetStep(1);
    setConfirmWord("");
  };

  const handleExecuteReset = async () => {
    if (!resetMode || busyReset) return;
    const expected = resetMode === "progres" ? "RESET" : "HAPUS";
    if (confirmWord.trim().toUpperCase() !== expected) {
      sfx("wrong");
      return;
    }
    setBusyReset(true);
    try {
      if (resetMode === "progres") {
        await resetActiveProgress();
        sfx("name_saved");
        notify("ok", "Progres belajar pada kelas aktif berhasil direset.");
        setResetMode(null);
      } else {
        await deleteAccountData();
        sfx("ui_click");
        notify("info", "Seluruh data akun, kelas, dan progres telah dihapus. Sesi ditutup.");
        setResetMode(null);
        go("/");
      }
    } finally {
      setBusyReset(false);
    }
  };

  const save = () => {
    const n = cleanName(name);
    if (!n) {
      sfx("wrong");
      return notify("bad", "Nama tidak boleh kosong.");
    }
    update((x) => ({ ...x, profile: { ...x.profile, name: n } }));
    sfx("name_saved");
    notify("ok", "Nama berhasil diperbarui!");
    setEdit(false);
  };

  return (
    <AppShell title="Profil" back="/home" wide>
      <div className="animate-page space-y-5">
        {/* Kartu Profil Utama (seragam glass/slate-blue dengan Beranda, Materi & Pet) */}
        <section className="min-card overflow-hidden p-5 sm:p-7">
          <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-end sm:gap-7">
            <div className="relative flex h-44 w-36 shrink-0 items-end justify-center rounded-2xl border border-[var(--min-border)] bg-[var(--min-surface-alt)]/80 px-2 pt-3 pb-1">
              <Researcher
                kind={d.profile.character}
                mood="happy"
                interactive
                groundShadow
                idleOffsetMs={450}
                className="h-[156px] w-auto"
              />
            </div>

            <div className="w-full min-w-0 flex-1 space-y-3 text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <span className="rounded-full border border-[var(--min-border)] bg-[var(--min-surface-alt)] px-3 py-0.5 font-display text-xs font-bold text-[var(--min-link)]">
                  Kelas {d.profile.kodeKelas || "-"}
                </span>
                {d.profile.absen != null && (
                  <span className="rounded-full border border-[var(--min-border)] bg-[var(--min-surface-alt)] px-3 py-0.5 font-display text-xs font-bold text-[var(--min-muted)]">
                    Absen {d.profile.absen}
                  </span>
                )}
                {gamifikasiOn && (
                  <span className="rounded-full bg-[var(--min-gold)]/20 px-3 py-0.5 font-display text-xs font-extrabold text-[var(--min-text)]">
                    Level {lp.level} · 🪙 {d.stats.coins}
                  </span>
                )}
              </div>

              <div>
                <h2 className="truncate font-display text-2xl font-bold text-[var(--min-text)] sm:text-3xl">
                  {d.profile.name}
                </h2>
                {account?.auth.email && (
                  <p className="mt-0.5 truncate text-xs font-semibold text-[var(--min-muted)] sm:text-sm">
                    {account.auth.email}
                  </p>
                )}
              </div>

              {catatanGuru && (
                <p className="rounded-2xl border border-amber-300/60 bg-[var(--bg-warn-soft)] px-3.5 py-2 text-sm font-semibold text-[var(--text-warn-soft)]">
                  <strong>Catatan Guru:</strong> {catatanGuru}
                </p>
              )}

              {gamifikasiOn && (
                <div className="space-y-1.5 pt-0.5">
                  <div className="flex items-center justify-between text-xs font-bold text-[var(--min-muted)]">
                    <span>{d.stats.xp} XP total</span>
                    <span>{lp.need - lp.cur} XP menuju Lv {lp.level + 1}</span>
                  </div>
                  <ProgressBar pct={lp.pct} label="Progres level" className="!h-2.5" />
                </div>
              )}

              <div className="flex flex-wrap justify-center gap-2.5 pt-1 sm:justify-start">
                <button
                  type="button"
                  onClick={() => {
                    sfx("ui_click");
                    setName(d.profile.name);
                    setEdit(true);
                  }}
                  className="min-btn min-btn-primary !min-h-[42px] !px-4 !text-sm"
                >
                  Ganti Nama
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    sfx("ui_click");
                    await logoutStudent();
                    go("/");
                  }}
                  className="min-btn min-btn-secondary !min-h-[42px] !px-4 !text-sm"
                >
                  Keluar Akun
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Grid 2 kolom seimbang di desktop, stack lega di HP */}
        <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
          {/* KIRI: Ringkasan Progres + Tabel Nilai */}
          <Reveal>
          <section className="min-card space-y-4 p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-lg font-bold text-[var(--min-text)] sm:text-xl">Ringkasan Progres</h3>
              <span className="text-xs font-bold text-[var(--min-muted)]">Kimia Kelas X</span>
            </div>

            <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
              <div className="rounded-2xl border border-[var(--min-border)] bg-[var(--min-surface-alt)] p-3 text-center">
                <p className="font-display text-2xl font-bold text-[var(--min-text)] sm:text-3xl">{matDone}/6</p>
                <p className="mt-0.5 text-[11px] font-bold text-[var(--min-muted)] sm:text-xs">Materi selesai</p>
              </div>
              <div className="rounded-2xl border border-[var(--min-border)] bg-[var(--min-surface-alt)] p-3 text-center">
                <p className="font-display text-2xl font-bold text-[var(--min-text)] sm:text-3xl">{labDone}/3</p>
                <p className="mt-0.5 text-[11px] font-bold text-[var(--min-muted)] sm:text-xs">Eksperimen</p>
              </div>
              <div className="rounded-2xl border border-[var(--min-border)] bg-[var(--min-surface-alt)] p-3 text-center">
                <p className="font-display text-2xl font-bold text-[var(--min-text)] sm:text-3xl">{kuisLulus}/7</p>
                <p className="mt-0.5 text-[11px] font-bold text-[var(--min-muted)] sm:text-xs">Kuis lulus</p>
              </div>
            </div>

            <div className="scroll-thin overflow-x-auto rounded-2xl border border-[var(--min-border)]">
              <table className="table-atom">
                <thead>
                  <tr>
                    <th>Aktivitas</th>
                    <th>Skor</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {[...MATERI.map((m) => String(m.id)), "akhir"].map((k) => {
                    const rec = d.progress.kuis[k];
                    return (
                      <tr key={k}>
                        <td className="font-semibold">{k === "akhir" ? "Evaluasi Akhir" : `Kuis Materi ${k}`}</td>
                        <td className="font-display font-bold">{rec?.best ?? "-"}</td>
                        <td>
                          {rec?.lulus ? (
                            <span className="inline-flex rounded-full bg-[var(--bg-success-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--text-success-soft)]">
                              ✓ Lulus
                            </span>
                          ) : rec?.best != null ? (
                            <span className="inline-flex rounded-full bg-[var(--bg-danger-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--text-danger-soft)]">
                              Belum lulus
                            </span>
                          ) : (
                            <span className="text-xs font-semibold text-[var(--min-muted)]">Belum dikerjakan</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                  <tr>
                    <td className="font-semibold">Game 1: Tebak Model Atom</td>
                    <td className="font-display font-bold">{d.progress.game.g1 || "-"}</td>
                    <td className="text-xs font-semibold text-[var(--min-muted)]">Arena Game</td>
                  </tr>
                  <tr>
                    <td className="font-semibold">Game 2: Susun Atom</td>
                    <td className="font-display font-bold">{d.progress.game.g2 || "-"}</td>
                    <td className="text-xs font-semibold text-[var(--min-muted)]">Arena Game</td>
                  </tr>
                  <tr>
                    <td className="font-semibold">Game 3: Isi Kulit</td>
                    <td className="font-display font-bold">{d.progress.game.g3 || "-"}</td>
                    <td className="text-xs font-semibold text-[var(--min-muted)]">Level {d.progress.g3Level}/6</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
          </Reveal>

          {/* KANAN: Lencana + Info Aplikasi */}
          <Reveal delay={80} className="space-y-5">
            {gamifikasiOn && (
              <section className="min-card space-y-3.5 p-5 sm:p-6">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-bold text-[var(--min-text)] sm:text-xl">Lencana</h3>
                  <span className="rounded-full bg-[var(--min-surface-alt)] px-2.5 py-0.5 font-display text-xs font-bold text-[var(--min-muted)]">
                    {d.badges.length}/{LENCANA.length}
                  </span>
                </div>
                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
                  {LENCANA.map((l) => {
                    const got = d.badges.includes(l.id);
                    return (
                      <div
                        key={l.id}
                        className={cn(
                          "flex items-center gap-3 rounded-2xl border p-3 transition-opacity",
                          got
                            ? "border-[var(--min-border)] bg-[var(--min-surface-alt)]"
                            : "border-dashed border-[var(--min-border)] bg-[var(--min-surface-alt)]/55 opacity-60"
                        )}
                      >
                        <span
                          className={cn(
                            "flex size-11 shrink-0 items-center justify-center rounded-xl text-2xl",
                            got ? "bg-[var(--min-gold)]/25" : "bg-[var(--min-surface)] grayscale"
                          )}
                          aria-hidden
                        >
                          {got ? l.emoji : "🔒"}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-display text-sm font-bold text-[var(--min-text)]">
                            {l.nama} <span className="sr-only">{got ? "(diraih)" : "(belum diraih)"}</span>
                          </p>
                          <p className="text-xs font-semibold leading-snug text-[var(--min-muted)]">{l.syarat}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            <section className="min-card space-y-3 p-5 sm:p-6">
              <h3 className="font-display text-lg font-bold text-[var(--min-text)]">Kelola Kelas &amp; Akun</h3>
              <p className="text-xs font-semibold leading-relaxed text-[var(--min-muted)] sm:text-sm">
                Pindah ke kode kelas guru baru atau kelola reset data belajar dengan konfirmasi keamanan bertingkat.
              </p>
              <div className="flex flex-col gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={openClassModal}
                  className="min-btn min-btn-secondary !min-h-[42px] w-full !justify-start !px-4 !text-sm"
                >
                  <KeyRound className="size-4 shrink-0 text-[var(--min-link)]" aria-hidden />
                  <span>Ajukan / Ubah Kode Kelas</span>
                </button>
                <button
                  type="button"
                  onClick={() => openResetModal("progres")}
                  className="min-btn min-btn-secondary !min-h-[42px] w-full !justify-start !px-4 !text-sm"
                >
                  <RotateCcw className="size-4 shrink-0 text-[var(--accent-gold)]" aria-hidden />
                  <span>Reset Progres Aktif</span>
                </button>
                <button
                  type="button"
                  onClick={() => openResetModal("akun")}
                  className="min-btn min-btn-secondary !min-h-[42px] w-full !justify-start !px-4 !text-sm !text-[var(--danger)]"
                >
                  <Trash2 className="size-4 shrink-0" aria-hidden />
                  <span>Reset Total / Hapus Akun</span>
                </button>
              </div>
            </section>

            <section className="min-card space-y-3 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-lg font-bold text-[var(--min-text)]">Tentang Aplikasi</h3>
                <span className="rounded-full border border-[var(--min-border)] bg-[var(--min-surface-alt)] px-2.5 py-0.5 font-display text-xs font-bold text-[var(--min-link)]">
                  {PENGEMBANG_INFO.versi} · {PENGEMBANG_INFO.tanggalPembaruan}
                </span>
              </div>
              <p className="text-sm font-semibold leading-relaxed text-[var(--min-muted)]">
                <strong className="text-[var(--min-text)]">ATOM QUEST: Petualangan Struktur Atom</strong> ({PENGEMBANG_INFO.versi}, pembaruan {PENGEMBANG_INFO.tanggalPembaruan}) adalah media pembelajaran interaktif Kimia Kelas X (Fase E) untuk SMA / MA, dikembangkan oleh mahasiswa S1 Teknologi Pendidikan, Universitas Negeri Surabaya — PSDKU Kampus 5 Magetan.
              </p>
              <button
                type="button"
                onClick={() => {
                  sfx("nav_switch");
                  go("/pengembang");
                }}
                className="min-btn min-btn-secondary !min-h-[42px] !px-4 !text-sm"
              >
                Buka Halaman Tentang
              </button>
            </section>
          </Reveal>
        </div>
      </div>

      {/* Modal Ajukan / Ubah Kode Kelas (konfirmasi keras + anti double-submit) */}
      <Modal
        open={classModalOpen}
        onClose={() => !busyClass && setClassModalOpen(false)}
        title="Ajukan / Ubah Kode Kelas"
      >
        <div className="space-y-4">
          <p className="text-xs font-semibold leading-relaxed text-[var(--min-muted)] sm:text-sm">
            Kelas saat ini: <strong className="text-[var(--min-text)]">{d.profile.kodeKelas || "-"}</strong> (Absen {d.profile.absen ?? "-"}). Masukkan kode kelas tujuan dari gurumu.
          </p>

          <form onSubmit={handleVerifyNewClass} className="space-y-2.5">
            <label htmlFor="switch-kode-input" className="block font-display text-sm font-bold text-[var(--min-text)]">
              Kode Kelas Baru
            </label>
            <div className="flex gap-2">
              <input
                id="switch-kode-input"
                value={newKode}
                disabled={!!verifiedNewKelas || busyClass}
                onChange={(e) => {
                  setNewKode(e.target.value);
                  if (classErr) setClassErr("");
                }}
                onBlur={() => setNewKode((v) => v.trim().toUpperCase())}
                maxLength={16}
                placeholder="Contoh: KMA-7G4P"
                className="min-input uppercase tracking-wider disabled:opacity-65"
              />
              {!verifiedNewKelas ? (
                <Button type="submit" disabled={!newKode.trim() || busyClass}>
                  {busyClass ? "Cek..." : "Verifikasi"}
                </Button>
              ) : (
                <Button
                  variant="secondary"
                  disabled={busyClass}
                  onClick={() => {
                    setVerifiedNewKelas(null);
                    setClassConfirmStep(false);
                    setClassErr("");
                  }}
                >
                  Ubah
                </Button>
              )}
            </div>
          </form>

          {verifiedNewKelas && (
            <div className="animate-pop space-y-3 border-t border-[var(--min-border)] pt-3">
              <div className="rounded-xl bg-[var(--bg-success-soft)] px-3.5 py-2 text-xs font-bold text-[var(--text-success-soft)] sm:text-sm">
                ✓ Kelas ditemukan: {verifiedNewKelas.nama} ({verifiedNewKelas.kodeKelas})
              </div>
              <div>
                <label htmlFor="switch-absen-input" className="block font-display text-sm font-bold text-[var(--min-text)]">
                  Nomor Absen
                </label>
                <input
                  id="switch-absen-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={3}
                  disabled={busyClass}
                  value={newAbsen}
                  onChange={(e) => {
                    setNewAbsen(e.target.value);
                    if (classErr) setClassErr("");
                  }}
                  onBlur={() => setNewAbsen((v) => v.replace(/\D/g, "").slice(0, 3))}
                  placeholder="1–999"
                  className="min-input mt-1"
                />
              </div>

              {!classConfirmStep ? (
                <div className="flex justify-end gap-2 pt-1">
                  <Button variant="secondary" disabled={busyClass} onClick={() => setClassModalOpen(false)}>
                    Batal
                  </Button>
                  <Button variant="gold" disabled={busyClass} onClick={() => setClassConfirmStep(true)}>
                    Lanjut Konfirmasi
                  </Button>
                </div>
              ) : (
                <div className="animate-pop space-y-2.5 rounded-xl border border-amber-300/70 bg-[var(--bg-warn-soft)] p-3.5">
                  <p className="font-display text-sm font-bold text-[var(--text-warn-soft)]">
                    Konfirmasi Perubahan Kelas
                  </p>
                  <p className="text-xs font-semibold text-[var(--text-warn-soft)]/90">
                    Akunmu akan dipindahkan ke <strong>{verifiedNewKelas.nama} ({verifiedNewKelas.kodeKelas})</strong> dengan nomor absen <strong>{newAbsen.trim() || "-"}</strong>.
                  </p>
                  <div className="flex justify-end gap-2 pt-1">
                    <Button size="sm" variant="secondary" disabled={busyClass} onClick={() => setClassConfirmStep(false)}>
                      Batal
                    </Button>
                    <Button size="sm" variant="primary" disabled={busyClass} onClick={() => void handleApplyNewClass()}>
                      {busyClass ? "Menyimpan..." : "Ya, Pindah Kelas"}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}

          {classErr && (
            <p role="alert" className="rounded-xl bg-[var(--bg-danger-soft)] px-3 py-2 text-xs font-bold text-[var(--text-danger-soft)]">
              {classErr}
            </p>
          )}
        </div>
      </Modal>

      {/* Modal Guard Konfirmasi Bertingkat: Reset Progres Aktif / Reset Total & Hapus Akun */}
      <Modal
        open={resetMode !== null}
        onClose={() => !busyReset && setResetMode(null)}
        title={resetMode === "akun" ? "Reset Total / Hapus Akun" : "Reset Progres Aktif"}
      >
        {resetMode && (
          <div className="space-y-4">
            {resetStep === 1 ? (
              <>
                <div className="rounded-2xl border border-amber-300/70 bg-[var(--bg-warn-soft)] p-4 text-xs font-semibold leading-relaxed text-[var(--text-warn-soft)] sm:text-sm">
                  {resetMode === "progres" ? (
                    <>
                      <strong>Tahap 1 dari 2:</strong> Seluruh progres materi, lab, kuis, game, XP, koin, dan tahap pet pada kelas aktif (<strong>{d.profile.kodeKelas || "-"}</strong>) akan dikembalikan ke awal. Akun Google dan keanggotaan kelas tetap terjaga.
                    </>
                  ) : (
                    <>
                      <strong>Tahap 1 dari 2:</strong> Seluruh data akun, pointer kelas terakhir, dan progres belajar (di perangkat maupun cloud) akan dihapus permanen, lalu kamu akan keluar ke halaman pembuka. Saat login ulang, kamu akan memulai dari langkah masuk kelas secara bersih.
                    </>
                  )}
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="secondary" onClick={() => setResetMode(null)}>
                    Batal
                  </Button>
                  <Button
                    variant={resetMode === "akun" ? "danger" : "gold"}
                    onClick={() => {
                      setConfirmWord("");
                      setResetStep(2);
                    }}
                  >
                    Lanjutkan ke Tahap 2
                  </Button>
                </div>
              </>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleExecuteReset();
                }}
                className="animate-pop space-y-3"
              >
                <p className="text-xs font-semibold leading-relaxed text-[var(--min-muted)] sm:text-sm">
                  <strong>Tahap 2 dari 2:</strong> Ketik{" "}
                  <code className="rounded bg-[var(--min-surface-alt)] px-1.5 py-0.5 font-extrabold text-[var(--min-text)]">
                    {resetMode === "progres" ? "RESET" : "HAPUS"}
                  </code>{" "}
                  untuk mengonfirmasi tindakan ini.
                </p>
                <input
                  value={confirmWord}
                  onChange={(e) => setConfirmWord(e.target.value)}
                  disabled={busyReset}
                  autoFocus
                  placeholder={resetMode === "progres" ? "Ketik RESET" : "Ketik HAPUS"}
                  className="min-input uppercase tracking-wider"
                  aria-label="Konfirmasi kata"
                />
                <div className="flex justify-end gap-2 pt-1">
                  <Button variant="secondary" disabled={busyReset} onClick={() => setResetStep(1)}>
                    Kembali
                  </Button>
                  <Button
                    type="submit"
                    variant="danger"
                    disabled={
                      busyReset ||
                      confirmWord.trim().toUpperCase() !== (resetMode === "progres" ? "RESET" : "HAPUS")
                    }
                  >
                    {busyReset
                      ? "Memproses..."
                      : resetMode === "progres"
                        ? "Konfirmasi Reset Progres"
                        : "Hapus Akun & Keluar"}
                  </Button>
                </div>
              </form>
            )}
          </div>
        )}
      </Modal>

      <Modal
        open={edit}
        onClose={() => setEdit(false)}
        title="Ganti Nama"
        actions={
          <>
            <Button variant="secondary" onClick={() => setEdit(false)}>
              Batal
            </Button>
            <Button variant="gold" silent onClick={save}>
              Simpan
            </Button>
          </>
        }
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
        >
          <label htmlFor="profile-rename-input" className="block font-display text-sm font-bold text-[var(--min-text)]">
            Nama (maks. 20 karakter)
          </label>
          <input
            id="profile-rename-input"
            className="min-input mt-1.5"
            value={name}
            maxLength={20}
            autoFocus
            onChange={(e) => setName(e.target.value)}
          />
        </form>
      </Modal>
    </AppShell>
  );
}
