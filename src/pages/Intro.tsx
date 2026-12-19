import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardCheck,
  FlaskConical,
  Gamepad2,
  GraduationCap,
  Lock,
  LogOut,
  PawPrint,
  Sparkles,
} from "lucide-react";
import { MinimalAtomicBg } from "../components/art/MinimalAtomicBg";
import { Researcher } from "../components/art/Characters";
import { Pet } from "../components/art/Pets";
import { PetSprite, type PetPose } from "../components/PetSprite";
import { Button, MuteButton, ThemeToggleButton } from "../components/ui";
import { Reveal } from "../components/Reveal";
import { go } from "../core/router";
import { sfx, startBgm } from "../core/audio";
import { useApp } from "../core/store";
import { verifyClassCode } from "../firebase/auth";
import type { KelasDoc } from "../firebase/firestore";
import { MATERI } from "../data/materi";
import { TUJUAN } from "../data/tujuan";
import { PET_LABEL, cleanName, defaultPetName, levelFromXp } from "../core/gamification";
import type { AccessStage, Character, PetType } from "../core/types";
import { cn } from "../utils/cn";

export function GoogleLogoSvg({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  );
}

function StepPill({ step }: { step: 2 | 3 | 4 }) {
  const steps = ["1. Login", "2. Kelas & Absen", "3. Karakter", "4. Nama & Pet"];
  return (
    <ol aria-label="Langkah masuk siswa" className="mb-5 flex flex-wrap items-center justify-center gap-2 text-xs font-bold">
      {steps.map((label, i) => {
        const idx = i + 1;
        const done = idx < step;
        const now = idx === step;
        return (
          <li
            key={label}
            className={cn(
              "rounded-full border px-3 py-1 font-display transition-colors",
              done && "border-[var(--success)] bg-[var(--bg-success-soft)] text-[var(--text-success-soft)]",
              now && "border-[var(--min-primary)] bg-[var(--min-tab-active-bg)] text-[var(--min-tab-active-text)]",
              !done && !now && "border-[var(--min-border)] bg-[var(--min-surface)] text-[var(--min-muted)]"
            )}
          >
            {done ? "✓ " : ""}
            {label}
          </li>
        );
      })}
    </ol>
  );
}

export function stageToRoute(stage: AccessStage): string {
  switch (stage) {
    case "anonim":
      return "/";
    case "login":
      return "/kode-kelas";
    case "kelas_terverifikasi":
      return "/karakter";
    case "karakter_dipilih":
      return "/nama-pet";
    case "siap":
      return "/home";
  }
}

function HeroPet({ type, label, offsetMs }: { type: "cat" | "fox"; label: string; offsetMs: number }) {
  const [react, setReact] = useState<PetPose | null>(null);
  const [hop, setHop] = useState(false);
  const [sparkId, setSparkId] = useState<number | null>(null);

  const trigger = () => {
    sfx("pet_tap");
    const id = Date.now();
    setReact("celebrate");
    setHop(false);
    setSparkId(id);
    window.requestAnimationFrame(() => setHop(true));
    window.setTimeout(() => setHop(false), 540);
    window.setTimeout(() => setReact(null), 950);
    window.setTimeout(() => setSparkId((cur) => (cur === id ? null : cur)), 1100);
  };

  return (
    <button
      type="button"
      onClick={trigger}
      onMouseEnter={() => {
        setReact("love");
        sfx("pet_tap");
      }}
      onMouseLeave={() => setReact(null)}
      aria-label={`Sapa pet ${label}`}
      className="relative z-20 size-[74px] shrink-0 cursor-pointer border-0 bg-transparent p-0 transition-transform duration-150 hover:-translate-y-1 hover:scale-105 sm:size-[92px] lg:size-[104px]"
    >
      {sparkId !== null && (
        <div key={sparkId} className="pointer-events-none absolute inset-x-0 -top-4 z-30 flex justify-center gap-1" aria-hidden>
          <span className="animate-emote text-base text-[var(--min-gold)]">✨</span>
          <span className="animate-emote text-sm text-[#ff5d7a]" style={{ animationDelay: "90ms" }}>
            ♥
          </span>
        </div>
      )}
      {/* Ground contact shadow lembut menyatu ke lantai: mengecil halus saat pet memantul */}
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-x-[14%] bottom-[2px] z-0 h-3.5 rounded-full blur-[2px] transition-all duration-200",
          hop ? "scale-x-75 opacity-40" : "scale-x-100 opacity-95"
        )}
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(9, 32, 109, 0.36) 0%, rgba(9, 32, 109, 0.15) 48%, transparent 76%)",
        }}
      />
      <div className={cn("relative z-10 size-full", hop && "animate-hop")}>
        <PetSprite
          type={type}
          stage={1}
          pose={react ?? "cheer"}
          idleOffsetMs={offsetMs}
          idleIntensity="subtle"
          className="size-full"
          label={label}
        />
      </div>
    </button>
  );
}

function HeroCast() {
  return (
    <div className="relative mx-auto flex w-full max-w-[440px] items-end justify-center px-1 pb-3 pt-4 sm:pb-4 sm:pt-5">
      {/* Formasi rapat Trainer + Partner sejajar tepat di garis lantai laboratorium */}
      <div className="relative z-10 flex items-end justify-center">
        <div className="relative z-20 -mr-5 sm:-mr-6">
          <HeroPet type="cat" label="Kucing Hiu" offsetMs={400} />
        </div>
        <Researcher
          kind="boy"
          mood="happy"
          interactive
          groundShadow
          idleOffsetMs={0}
          idleIntensity="subtle"
          className="relative z-10 -mr-3 h-[184px] w-[132px] shrink-0 translate-y-[5px] sm:h-[224px] sm:w-[162px] lg:h-[248px] lg:w-[178px]"
        />
        <Researcher
          kind="girl"
          mood="happy"
          interactive
          groundShadow
          idleOffsetMs={1400}
          idleIntensity="subtle"
          className="relative z-10 -ml-3 h-[184px] w-[132px] shrink-0 translate-y-[5px] sm:h-[224px] sm:w-[162px] lg:h-[248px] lg:w-[178px]"
        />
        <div className="relative z-20 -ml-5 sm:-ml-6">
          <HeroPet type="fox" label="Rubah" offsetMs={2100} />
        </div>
      </div>
    </div>
  );
}

/* ==================== 1. BERANDA PUBLIK (/) ==================== */
export function PublicHomePage() {
  const {
    accessStage,
    guru,
    guruRejectedMsg,
    clearGuruRejectedMsg,
    loginStudentWithGoogle,
    loginTeacherWithGoogle,
    notify,
  } = useApp();
  const [busyRole, setBusyRole] = useState<null | "siswa" | "guru">(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (guruRejectedMsg) {
      setErr(guruRejectedMsg);
    }
  }, [guruRejectedMsg]);

  const handleStudentLogin = async () => {
    if (busyRole) return;
    clearGuruRejectedMsg();
    setErr("");
    setBusyRole("siswa");
    startBgm();
    sfx("click");
    try {
      const next = await loginStudentWithGoogle();
      if (next === "redirect") return;
      sfx("login_success");
      notify("ok", "Login Google berhasil.");
      go(stageToRoute(next));
    } catch (e: unknown) {
      const msg = (e as Error)?.message || "Gagal login. Coba lagi.";
      setErr(msg);
      notify("bad", msg);
    } finally {
      setBusyRole(null);
    }
  };

  const handleTeacherLogin = async () => {
    if (busyRole) return;
    clearGuruRejectedMsg();
    setErr("");
    if (guru) {
      sfx("click");
      go("/guru");
      return;
    }
    setBusyRole("guru");
    sfx("click");
    try {
      const status = await loginTeacherWithGoogle();
      if (status === "redirect") return;
      if (status === "pending") {
        go("/guru/masuk");
        return;
      }
      notify("ok", "Selamat datang di Mode Guru.");
      go("/guru");
    } catch (e: unknown) {
      const msg = (e as Error)?.message || "Gagal login dengan Google.";
      setErr(msg);
      notify("bad", msg);
    } finally {
      setBusyRole(null);
    }
  };

  const lockedCards = [
    { icon: BookOpen, title: "Materi 1–6", desc: "Alur belajar berurutan dilengkapi visual atom." },
    { icon: FlaskConical, title: "Laboratorium", desc: "Tabel periodik, Hamburan Alfa, Atom Builder, & Uji Nyala." },
    { icon: Gamepad2, title: "Arena Game", desc: "3 mini-game struktur atom." },
    { icon: ClipboardCheck, title: "Kuis & Evaluasi", desc: "Latihan berwaktu lengkap dengan pembahasan." },
    { icon: PawPrint, title: "Virtual Pet", desc: "Pendamping belajar yang ikut bertumbuh." },
  ];

  const promptLogin = () => {
    sfx("click");
    notify("info", "Masuk sebagai Siswa dulu untuk mengakses.");
    document.getElementById("login-box")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="relative min-h-screen text-[var(--min-text)]">
      <MinimalAtomicBg variant="home" />

      {/* Header Publik */}
      <header className="sticky top-0 z-30 border-b border-[var(--min-border)] bg-[var(--nav-bg)] backdrop-blur-md">
        <div className="mx-auto flex h-[64px] max-w-[1180px] items-center gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-2.5 font-display text-xl font-bold text-[var(--min-text)]">
            <span className="min-icon-box size-9 p-1.5">
              <img src="/aset-asli/atom.png" alt="Logo Atom Quest" className="size-full object-contain" />
            </span>
            <span>Atom Quest</span>
          </div>

          <nav aria-label="Navigasi publik" className="ml-auto flex items-center gap-2 sm:gap-2.5">
            <ThemeToggleButton className="!size-[40px] !min-h-[40px] !min-w-[40px]" />
            <MuteButton className="!size-[40px] !min-h-[40px] !min-w-[40px]" />
            <button
              type="button"
              onClick={() => {
                sfx("click");
                go("/pengembang");
              }}
              className="min-btn min-btn-ghost hidden md:inline-flex"
            >
              Pengembang
            </button>
            <button
              type="button"
              disabled={busyRole !== null}
              onClick={handleTeacherLogin}
              className="min-btn min-btn-gold hidden !min-h-[40px] !px-3.5 !text-sm sm:inline-flex"
            >
              <GraduationCap className="size-4" aria-hidden />
              <span>{busyRole === "guru" ? "Memeriksa..." : "Guru"}</span>
            </button>
            {accessStage === "anonim" ? (
              <button
                type="button"
                disabled={busyRole !== null}
                onClick={handleStudentLogin}
                className="min-btn min-btn-secondary !min-h-[40px] !px-3.5 !text-sm"
              >
                <GoogleLogoSvg className="size-4 shrink-0" />
                <span>{busyRole === "siswa" ? "Masuk..." : "Siswa"}</span>
              </button>
            ) : (
              <Button size="sm" variant="primary" onClick={() => go(stageToRoute(accessStage))}>
                Lanjutkan Belajar →
              </Button>
            )}
          </nav>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-[1180px] space-y-8 px-4 py-6 sm:px-6 sm:py-8">
        {/* Hero Publik */}
        <section id="login-box" className="hero-card grid items-center gap-6 px-5 py-6 sm:px-9 sm:py-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-8">
          <div className="relative z-10 space-y-3.5">
            <span className="inline-block rounded-full border border-[var(--min-border)] bg-[var(--min-surface)] px-3.5 py-1 font-display text-xs font-bold uppercase tracking-wider text-[var(--min-link)]">
              Kimia Kelas X · SMA / MA
            </span>
            <h1 data-page-title tabIndex={-1} className="font-display text-3xl leading-[1.1] font-bold text-[var(--min-text)] focus:outline-none sm:text-5xl">
              Jelajahi Dunia Struktur Atom Secara Interaktif
            </h1>
            <p className="max-w-xl text-base font-semibold text-[var(--min-muted)] sm:text-lg">
              Materi bertahap, laboratorium virtual, mini-game, kuis berwaktu, dan pet pendamping dalam satu website belajar.
            </p>

            {accessStage === "anonim" ? (
              <div className="space-y-3 pt-1">
                <div className="flex flex-wrap items-stretch gap-3">
                  <button
                    type="button"
                    disabled={busyRole !== null}
                    onClick={handleStudentLogin}
                    className="min-btn min-btn-secondary min-h-[54px] flex-1 basis-[220px] !justify-center !px-5 !py-3"
                  >
                    <GoogleLogoSvg className="size-5 shrink-0" />
                    <span className="text-left leading-tight">
                      <span className="block">{busyRole === "siswa" ? "Menghubungkan..." : "Masuk sebagai Siswa"}</span>
                      <span className="block text-[11px] font-semibold text-[var(--min-muted)]">Login akun Google</span>
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={busyRole !== null}
                    onClick={handleTeacherLogin}
                    className="min-btn min-btn-gold min-h-[54px] flex-1 basis-[220px] !justify-center !px-5 !py-3"
                  >
                    <GraduationCap className="size-5 shrink-0" aria-hidden />
                    <span className="text-left leading-tight">
                      <span className="block">{busyRole === "guru" ? "Memeriksa..." : "Masuk sebagai Guru"}</span>
                      <span className="block text-[11px] font-semibold text-[#09206d]/80">Google Guru Terdaftar</span>
                    </span>
                  </button>
                </div>

                {err && (
                  <p role="alert" className="max-w-lg rounded-xl bg-[var(--bg-danger-soft)] px-3.5 py-2.5 text-sm font-bold text-[var(--text-danger-soft)]">
                    {err}
                  </p>
                )}

                <p className="text-xs font-semibold text-[var(--min-muted)]">
                  Siswa hanya menyimpan nama tampilan, nomor absen, kode kelas, progres, dan skor belajar.
                </p>
              </div>
            ) : (
              <div className="flex flex-wrap gap-3 pt-1">
                <button type="button" onClick={() => go(stageToRoute(accessStage))} className="min-btn min-btn-primary">
                  <span>Lanjutkan Belajar</span>
                  <ArrowRight className="size-5" aria-hidden />
                </button>
                <Button variant="gold" onClick={handleTeacherLogin}>
                  <GraduationCap className="size-4" aria-hidden /> Mode Guru
                </Button>
              </div>
            )}
          </div>

          <div className="relative z-10 flex flex-col items-center justify-end pt-2 sm:pt-4">
            <HeroCast />
          </div>
        </section>

        {/* Daftar Fitur */}
        <section aria-labelledby="fitur-heading" className="space-y-4">
          <h2 id="fitur-heading" className="font-display text-2xl font-bold text-[var(--min-text)]">
            Fitur Pembelajaran
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {lockedCards.map((c, idx) => {
              const Icon = c.icon;
              return (
                <Reveal key={c.title} delay={idx * 60} className="h-full">
                  <button
                    type="button"
                    onClick={promptLogin}
                    className="min-card min-card-interactive flex h-full min-h-[126px] w-full flex-col items-start gap-2.5 p-5 text-left"
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="min-icon-box size-11">
                        <Icon className="size-5" aria-hidden />
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--min-surface-alt)] px-2.5 py-1 font-display text-xs font-bold text-[var(--min-muted)]">
                        <Lock className="size-3.5" aria-hidden /> Login dulu
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-[var(--min-text)]">{c.title}</h3>
                    <p className="text-sm font-semibold text-[var(--min-muted)]">{c.desc}</p>
                  </button>
                </Reveal>
              );
            })}
          </div>
        </section>

        {/* Gambaran Materi & Tujuan Pembelajaran */}
        <section className="grid gap-6 lg:grid-cols-2">
          <div className="min-card p-6">
            <h2 className="mb-3 font-display text-xl font-bold text-[var(--min-text)]">Materi (6 Bab)</h2>
            <ol className="space-y-2.5">
              {MATERI.map((m) => (
                <li key={m.id} className="flex items-start gap-3 rounded-xl border border-[var(--min-border)] bg-[var(--min-surface-alt)] px-3.5 py-2.5">
                  <span className="min-icon-box size-7 shrink-0 !rounded-full font-display text-xs font-extrabold">
                    {m.id}
                  </span>
                  <div>
                    <p className="font-display font-bold text-[var(--min-text)]">{m.judul}</p>
                    <p className="text-xs font-semibold text-[var(--min-muted)]">{m.ringkas}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="min-card p-6">
            <h2 className="mb-3 font-display text-xl font-bold text-[var(--min-text)]">Tujuan Pembelajaran</h2>
            <ul className="space-y-2.5">
              {TUJUAN.map((t) => (
                <li key={t.id} className="flex items-start gap-2.5 text-sm font-semibold text-[var(--min-text)]">
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-[var(--success)]" aria-hidden />
                  <span>{t.teks}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-[var(--min-border)] bg-[var(--min-surface)] py-6 text-sm text-[var(--min-muted)]">
        <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
          <div>
            <p className="font-display font-bold text-[var(--min-text)]">ATOM QUEST</p>
            <p className="text-xs">Kimia Kelas X SMA · S1 Teknologi Pendidikan, UNESA</p>
          </div>
          <div className="flex flex-wrap items-center gap-4 font-display font-bold">
            <button type="button" onClick={() => go("/pengembang")} className="min-h-[44px] cursor-pointer text-[var(--min-link)] hover:underline">
              Pengembang Website
            </button>
            <button type="button" onClick={() => go("/guru/masuk")} className="min-h-[44px] cursor-pointer text-[var(--min-text)] hover:underline">
              Masuk sebagai Guru
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

/* ==================== 2. KODE KELAS & NOMOR ABSEN (/kode-kelas) ==================== */
export function KelasCodePage() {
  const { account, legacyCandidate, completeClassStep, linkLegacyProgress, dismissLegacyPrompt, logoutStudent, notify } = useApp();

  const [kodeInput, setKodeInput] = useState(account?.kodeKelas || "");
  const [verifiedKelas, setVerifiedKelas] = useState<KelasDoc | null>(null);
  const [absenInput, setAbsenInput] = useState(account?.absen ? String(account.absen) : "");
  const [errKode, setErrKode] = useState("");
  const [errAbsen, setErrAbsen] = useState("");
  const [busyVerify, setBusyVerify] = useState(false);
  const [busySave, setBusySave] = useState(false);

  const [failCount, setFailCount] = useState(0);
  const [lockUntil, setLockUntil] = useState(0);
  const [secLeft, setSecLeft] = useState(0);

  useEffect(() => {
    if (!lockUntil) return;
    const tick = () => {
      const rem = Math.max(0, Math.ceil((lockUntil - Date.now()) / 1000));
      setSecLeft(rem);
      if (rem === 0) {
        setLockUntil(0);
        setFailCount(0);
      }
    };
    tick();
    const t = window.setInterval(tick, 500);
    return () => window.clearInterval(t);
  }, [lockUntil]);

  if (!account) return null;

  const trimmedKode = kodeInput.trim().toUpperCase();
  const canVerify = trimmedKode.length > 0 && !busyVerify && secLeft === 0;

  const absenClean = absenInput.trim();
  const absenNum = /^\d+$/.test(absenClean) ? parseInt(absenClean, 10) : NaN;
  const absenValid = Number.isInteger(absenNum) && absenNum >= 1 && absenNum <= 999;

  const handleVerifyKode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canVerify) return;
    setErrKode("");
    setBusyVerify(true);
    try {
      const res = await verifyClassCode(trimmedKode);
      if (!res.ok) {
        const nextFails = failCount + 1;
        setFailCount(nextFails);
        if (nextFails >= 5) {
          setLockUntil(Date.now() + 15000);
          setErrKode(`${res.message} Tunggu 15 detik.`);
        } else {
          setErrKode(res.message);
        }
        sfx("wrong");
        return;
      }
      sfx("login_success");
      setFailCount(0);
      setVerifiedKelas(res.kelas);
      notify("ok", `Kelas ${res.kelas.nama} ditemukan.`);
    } finally {
      setBusyVerify(false);
    }
  };

  const handleConfirmAbsen = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifiedKelas || busySave) return;
    if (!absenValid) {
      setErrAbsen("Isi nomor absen 1–999.");
      sfx("wrong");
      return;
    }
    setErrAbsen("");
    setBusySave(true);
    try {
      const nextStage = await completeClassStep(verifiedKelas.kodeKelas, absenNum, verifiedKelas);
      sfx("click");
      go(stageToRoute(nextStage));
    } catch (error: unknown) {
      const msg = (error as Error)?.message || "Gagal menyimpan nomor absen.";
      setErrAbsen(msg);
      sfx("wrong");
    } finally {
      setBusySave(false);
    }
  };

  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center px-4 py-8">
      <MinimalAtomicBg variant="home" />
      <div className="relative z-10 w-full max-w-md space-y-4">
        <StepPill step={2} />

        <div className="min-card p-6 sm:p-7">
          {/* Info akun Google aktif */}
          <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-[var(--min-border)] bg-[var(--min-surface-alt)] px-3.5 py-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="min-icon-box size-9 shrink-0 !rounded-full font-display font-bold">
                {account.auth.displayName.charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-bold text-[var(--min-text)]">{account.auth.displayName}</p>
                <p className="truncate text-xs font-semibold text-[var(--min-muted)]">{account.auth.email}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={async () => {
                await logoutStudent();
                go("/");
              }}
              className="min-btn min-btn-ghost !min-h-[36px] shrink-0 !px-2.5 !text-xs !text-[var(--danger)]"
            >
              <LogOut className="size-3.5" /> Keluar
            </button>
          </div>

          <h1 className="font-display text-2xl font-bold text-[var(--min-text)]">Data Kelas Siswa</h1>
          <p className="mt-1 text-xs font-semibold text-[var(--min-muted)]">Belum punya kode kelas? Minta kode kelas ke gurumu.</p>

          {/* Langkah 1: Kode Kelas */}
          <form onSubmit={handleVerifyKode} className="mt-4 space-y-3">
            <label htmlFor="kode-kelas-input" className="block font-display text-sm font-bold text-[var(--min-text)]">
              Kode Kelas
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id="kode-kelas-input"
                value={kodeInput}
                disabled={!!verifiedKelas || busyVerify}
                onChange={(e) => {
                  setKodeInput(e.target.value.toUpperCase());
                  if (errKode) setErrKode("");
                }}
                maxLength={16}
                placeholder="Contoh: KMA-7G4P"
                className="min-input uppercase tracking-wider disabled:opacity-65"
              />
              {!verifiedKelas ? (
                <button type="submit" disabled={!canVerify} className="min-btn min-btn-primary shrink-0">
                  {busyVerify ? "Cek..." : secLeft > 0 ? `${secLeft}s` : "Verifikasi"}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setVerifiedKelas(null);
                    setErrKode("");
                  }}
                  className="min-btn min-btn-secondary shrink-0"
                >
                  Ubah
                </button>
              )}
            </div>
            {errKode && (
              <p role="alert" className="rounded-xl bg-[var(--bg-danger-soft)] px-3 py-2 text-xs font-bold text-[var(--text-danger-soft)]">
                {errKode}
              </p>
            )}
          </form>

          {/* Langkah 2: Nomor Absen setelah Kode Kelas lulus */}
          {verifiedKelas && (
            <form onSubmit={handleConfirmAbsen} className="animate-pop mt-5 space-y-4 border-t border-[var(--min-border)] pt-4">
              <div className="flex items-center gap-2 rounded-xl bg-[var(--bg-success-soft)] px-3.5 py-2 text-sm font-bold text-[var(--text-success-soft)]">
                <Check className="size-4 shrink-0" aria-hidden />
                <span>
                  {verifiedKelas.nama} ({verifiedKelas.kodeKelas})
                </span>
              </div>

              {legacyCandidate && (
                <div className="rounded-xl border border-amber-300/70 bg-[var(--bg-warn-soft)] p-3 text-xs font-semibold text-[var(--text-warn-soft)]">
                  <p className="font-bold">Ditemukan progres lama: {legacyCandidate.profile.name} (Lv {levelFromXp(legacyCandidate.stats.xp)})</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Button size="sm" variant="gold" onClick={() => linkLegacyProgress()}>
                      Tautkan Progres
                    </Button>
                    <Button size="sm" variant="secondary" onClick={dismissLegacyPrompt}>
                      Mulai Baru
                    </Button>
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="absen-input" className="block font-display text-sm font-bold text-[var(--min-text)]">
                  Nomor Absen
                </label>
                <input
                  id="absen-input"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={absenInput}
                  onChange={(e) => {
                    setAbsenInput(e.target.value.replace(/\D/g, "").slice(0, 3));
                    if (errAbsen) setErrAbsen("");
                  }}
                  placeholder="1–999"
                  className="min-input mt-1 text-base font-bold"
                />
                {errAbsen && (
                  <p role="alert" className="mt-1.5 rounded-xl bg-[var(--bg-danger-soft)] px-3 py-2 text-xs font-bold text-[var(--text-danger-soft)]">
                    {errAbsen}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button type="submit" disabled={!absenValid || busySave} className="min-btn min-btn-primary w-full sm:w-auto">
                  {busySave ? "Menyimpan..." : "Lanjutkan"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

/* ==================== 3. PILIH KARAKTER (/karakter) — TANPA KOTAK/KARTU ==================== */
export function KarakterPage() {
  const { account, selectCharacterStep } = useApp();
  const [selected, setSelected] = useState<Character | null>(account?.character ?? null);

  if (!account) return null;

  const handleNext = () => {
    if (!selected) return;
    sfx("click");
    selectCharacterStep(selected);
    go("/nama-pet");
  };

  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-x-hidden px-4 py-8 text-center">
      <MinimalAtomicBg variant="home" />
      <div className="animate-page relative z-10 w-full max-w-4xl">
        <StepPill step={3} />
        <h1 className="font-display text-3xl font-bold text-[var(--min-text)] sm:text-4xl">
          Pilih Karakter
        </h1>
        <p className="mt-1 text-sm font-semibold text-[var(--min-muted)]">
          {account.kodeKelas} · Absen {account.absen}
        </p>

        {/* Karakter tampil langsung di latar, tanpa kotak/frame */}
        <div className="my-8 flex items-end justify-center gap-8 sm:gap-16">
          {(["boy", "girl"] as Character[]).map((c) => {
            const active = selected === c;
            const dimmed = selected !== null && !active;
            return (
              <button
                key={c}
                type="button"
                onClick={() => {
                  sfx("click");
                  setSelected(c);
                }}
                aria-pressed={active}
                aria-label={c === "boy" ? "Pilih peneliti cowok" : "Pilih peneliti cewek"}
                className={cn(
                  "group relative flex cursor-pointer flex-col items-center bg-transparent p-1 transition-transform duration-500 ease-out",
                  active ? "scale-110 z-10" : dimmed ? "scale-90" : "hover:scale-105"
                )}
              >
                {active && (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 bottom-10 top-4 rounded-full blur-2xl"
                    style={{ background: "var(--min-atom-glow)" }}
                  />
                )}
                <span
                  aria-hidden
                  className={cn(
                    "pointer-events-none absolute bottom-8 h-4 w-28 rounded-full blur-md transition-opacity duration-300",
                    active ? "opacity-50" : "opacity-20"
                  )}
                  style={{ background: "rgba(9, 32, 109, 0.4)" }}
                />
                <Researcher
                  kind={c}
                  mood={active ? "happy" : "normal"}
                  className={cn(
                    "relative z-10 h-[min(38vh,280px)] w-auto max-[719px]:h-[28vh] animate-breathe transition-opacity duration-500",
                    dimmed && "opacity-45 group-hover:opacity-80"
                  )}
                />
                <span
                  className={cn(
                    "relative z-10 mt-3 rounded-full px-3.5 py-1 font-display text-xs font-bold transition-colors",
                    active ? "bg-[var(--min-primary)] text-white" : "text-[var(--min-muted)]"
                  )}
                >
                  {c === "boy" ? "Cowok" : "Cewek"}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button type="button" onClick={() => go("/kode-kelas?ganti=1")} className="min-btn min-btn-secondary">
            <ArrowLeft className="size-4" /> Kembali
          </button>
          <button type="button" disabled={!selected} onClick={handleNext} className="min-btn min-btn-primary">
            Lanjutkan <ArrowRight className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ==================== 4. NAMA PANGGILAN & PILIH PET (/nama-pet) — TELUR TANPA KOTAK ==================== */
const PETS: PetType[] = ["fox", "bunny", "cat", "penguin"];

export function NamaPetPage() {
  const { account, completeNamaPetStep, notify } = useApp();
  const [name, setName] = useState(() => cleanName(account?.auth.displayName || "", 20));
  const [selectedPet, setSelectedPet] = useState<PetType | null>(account?.petType ?? null);
  const [petName, setPetName] = useState("");
  const [submitted, setSubmitted] = useState(false);

  if (!account || !account.character) return null;

  const cleanedName = cleanName(name, 20);
  const nameOk = cleanedName.length >= 2;
  const canStart = nameOk && selectedPet !== null && !submitted;

  const handleFinish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canStart || !selectedPet) return;
    setSubmitted(true);
    sfx("click");
    completeNamaPetStep(cleanedName, selectedPet, petName);
    notify("ok", `Selamat datang, ${cleanedName}!`);
    go("/home");
  };

  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-x-hidden px-4 py-8 text-center">
      <MinimalAtomicBg variant="pet" />
      <form onSubmit={handleFinish} className="animate-page relative z-10 w-full max-w-4xl space-y-6">
        <StepPill step={4} />
        <h1 className="font-display text-3xl font-bold text-[var(--min-text)] sm:text-4xl">
          Nama &amp; Pilih Pet
        </h1>

        {/* Nama panggilan ringkas */}
        <div className="min-card mx-auto flex max-w-md flex-col gap-2 p-5 text-left">
          <label htmlFor="nickname-input" className="font-display text-sm font-bold text-[var(--min-text)]">
            Nama Panggilan
          </label>
          <input
            id="nickname-input"
            value={name}
            maxLength={20}
            onChange={(e) => setName(e.target.value)}
            placeholder="Minimal 2 huruf"
            className="min-input"
          />
          {!nameOk && (
            <p className="text-xs font-semibold text-[var(--danger)]">Minimal 2 huruf.</p>
          )}
        </div>

        {/* Pilih Telur Pet langsung di latar tanpa frame/kotak */}
        <div className="space-y-4">
          <p className="font-display text-base font-bold text-[var(--min-text)]">Pilih Telur Pet</p>
          <div className="flex flex-wrap items-end justify-center gap-6 sm:gap-10">
            {PETS.map((p) => {
              const active = selectedPet === p;
              const dimmed = selectedPet !== null && !active;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => {
                    sfx("click");
                    setSelectedPet(p);
                  }}
                  aria-pressed={active}
                  aria-label={`Telur ${PET_LABEL[p]}`}
                  className={cn(
                    "group relative flex w-[112px] cursor-pointer flex-col items-center bg-transparent p-1 transition-transform duration-300 sm:w-[134px]",
                    active ? "scale-110" : dimmed ? "scale-95" : "hover:scale-105"
                  )}
                >
                  {active && (
                    <span
                      aria-hidden
                      className="pointer-events-none absolute inset-1 rounded-full blur-xl"
                      style={{ background: "rgba(245, 166, 35, 0.28)" }}
                    />
                  )}
                  <Pet
                    type={p}
                    stage={0}
                    interactive={active}
                    className={cn(
                      "relative z-10 h-[min(17vh,120px)] w-full drop-shadow-[0_12px_16px_rgba(9,32,109,0.16)] transition-opacity duration-300",
                      active && "animate-wobble",
                      dimmed && "opacity-55 group-hover:opacity-85"
                    )}
                    label={`Telur ${PET_LABEL[p]}`}
                  />
                  <span
                    className={cn(
                      "relative z-10 mt-2 rounded-full px-3 py-0.5 font-display text-xs font-bold transition-colors",
                      active ? "bg-[var(--min-gold)] text-[#09206d]" : "text-[var(--min-muted)]"
                    )}
                  >
                    {PET_LABEL[p]}
                  </span>
                </button>
              );
            })}
          </div>

          {selectedPet && (
            <div className="mx-auto max-w-xs pt-1">
              <label htmlFor="pet-nick" className="sr-only">
                Nama pet (opsional)
              </label>
              <input
                id="pet-nick"
                value={petName}
                onChange={(e) => setPetName(e.target.value)}
                maxLength={16}
                placeholder={`Nama pet (default: ${defaultPetName(selectedPet)})`}
                className="min-input text-center text-sm"
              />
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pb-4">
          <button type="button" onClick={() => go("/karakter")} className="min-btn min-btn-secondary">
            <ArrowLeft className="size-4" /> Kembali
          </button>
          <button type="submit" disabled={!canStart} className="min-btn min-btn-primary">
            <Sparkles className="size-4" aria-hidden />
            <span>Mulai Belajar</span>
          </button>
        </div>
      </form>
    </div>
  );
}
