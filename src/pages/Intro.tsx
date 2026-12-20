import { useEffect, useRef, useState } from "react";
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
import { Button, Modal, MuteButton, ThemeToggleButton } from "../components/ui";
import { Reveal } from "../components/Reveal";
import { go } from "../core/router";
import { sfx } from "../core/audio";
import { useApp } from "../core/store";
import { OPEN_CLASS_CODE, verifyClassCode } from "../firebase/auth";
import type { KelasDoc } from "../firebase/firestore";
import { MATERI } from "../data/materi";
import { TUJUAN } from "../data/tujuan";
import { PET_LABEL, cleanName, defaultPetName, hasSavedLearningProgress, levelFromXp, materiDone } from "../core/gamification";

function toTitleCase(raw: string): string {
  return raw
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}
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
      className="relative z-20 size-[54px] shrink-0 cursor-pointer border-0 bg-transparent p-0 transition-transform duration-150 hover:-translate-y-1 hover:scale-105 sm:size-[90px] lg:size-[106px] xl:size-[118px]"
    >
      {sparkId !== null && (
        <div key={sparkId} className="pointer-events-none absolute inset-x-0 -top-4 z-30 flex justify-center gap-1" aria-hidden>
          <span className="animate-emote text-base text-[var(--min-gold)]">✨</span>
          <span className="animate-emote text-sm text-[#ff5d7a]" style={{ animationDelay: "90ms" }}>
            ♥
          </span>
        </div>
      )}
      {/* Ground contact shadow menempel tepat di bawah telapak pet tanpa celah */}
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-x-[14%] bottom-[6px] z-0 h-3 rounded-full blur-[1.5px] transition-all duration-200",
          hop ? "scale-x-75 opacity-35" : "scale-x-100 opacity-95"
        )}
        style={{
          background:
            "radial-gradient(closest-side, rgba(9, 32, 109, 0.34), rgba(9, 32, 109, 0.12) 60%, transparent 100%)",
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
    <div className="relative mx-auto flex w-full max-w-[440px] items-end justify-center px-1 pb-3 pt-4 sm:pb-4 sm:pt-5 lg:max-w-[500px] xl:max-w-[560px]">
      {/* Formasi rapat Trainer + Partner sejajar tepat di garis lantai laboratorium */}
      <div className="relative z-10 flex items-end justify-center">
        <span
          aria-hidden
          className="pointer-events-none absolute -bottom-1 inset-x-4 z-0 h-4 rounded-full blur-[6px]"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(9, 32, 109, 0.26) 0%, rgba(9, 32, 109, 0.08) 58%, transparent 100%)",
          }}
        />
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
          className="relative z-10 -mr-3 h-[156px] w-[112px] shrink-0 translate-y-[5px] sm:h-[224px] sm:w-[162px] lg:h-[252px] lg:w-[180px] xl:h-[278px] xl:w-[198px]"
        />
        <Researcher
          kind="girl"
          mood="happy"
          interactive
          groundShadow
          idleOffsetMs={1400}
          idleIntensity="subtle"
          className="relative z-10 -ml-3 h-[156px] w-[112px] shrink-0 translate-y-[5px] sm:h-[224px] sm:w-[162px] lg:h-[252px] lg:w-[180px] xl:h-[278px] xl:w-[198px]"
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
  const [infoModal, setInfoModal] = useState<null | "panduan" | "privasi">(null);
  const navLockRef = useRef(false);

  useEffect(() => {
    if (guruRejectedMsg) {
      setErr(guruRejectedMsg);
    }
  }, [guruRejectedMsg]);

  const handleStudentLogin = async () => {
    if (busyRole || navLockRef.current) return;
    clearGuruRejectedMsg();
    setErr("");
    setBusyRole("siswa");
    sfx("click");
    try {
      const next = await loginStudentWithGoogle();
      if (next === "redirect") return;
      navLockRef.current = true;
      sfx("login_success");
      notify("ok", "Login Google berhasil.");
      go(stageToRoute(next));
      window.setTimeout(() => {
        navLockRef.current = false;
      }, 600);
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
        <div className="mx-auto flex min-h-[64px] w-full max-w-[1600px] items-center gap-3 px-4 py-1.5 sm:px-6 lg:px-8 xl:px-10">
          <div className="flex shrink-0 items-center gap-2 font-display text-base font-bold whitespace-nowrap text-[var(--min-text)] sm:gap-2.5 sm:text-xl">
            <span className="min-icon-box size-8 shrink-0 p-1.5 sm:size-9">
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
                sfx("nav_switch");
                go("/pengembang");
              }}
              className="min-btn min-btn-ghost hidden md:inline-flex"
            >
              Tentang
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

      <main className="relative z-10 mx-auto w-full max-w-[1600px] space-y-8 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 xl:px-10">
        {/* Hero Pembuka */}
        <section id="login-box" className="hero-card grid items-center gap-6 px-4 py-6 sm:px-9 sm:py-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-8 xl:gap-10">
          <div className="relative z-10 min-w-0 space-y-3.5">
            <span className="inline-block rounded-full border border-[var(--min-border)] bg-[var(--min-surface)] px-3.5 py-1 font-display text-xs font-bold uppercase tracking-wider text-[var(--min-link)]">
              Kimia Kelas X (Fase E) · SMA/MA
            </span>
            <h1 data-page-title tabIndex={-1} className="font-display text-3xl leading-[1.08] font-bold text-[var(--min-text)] focus:outline-none sm:text-5xl">
              ATOM QUEST
            </h1>
            <p className="max-w-xl text-sm font-semibold leading-relaxed text-[var(--min-muted)] sm:text-base">
              Platform belajar Struktur Atom interaktif untuk SMA/MA Kelas X. Pelajari konsep bertahap, bereksperimen di laboratorium virtual, dan pantau progres belajarmu dalam satu ruang.
            </p>

            {accessStage === "anonim" ? (
              <div className="space-y-3 pt-1">
                <div className="flex flex-wrap items-stretch gap-3">
                  <button
                    type="button"
                    disabled={busyRole !== null}
                    onClick={handleStudentLogin}
                    className="min-btn min-btn-secondary min-h-[54px] flex-1 basis-[210px] !justify-center !px-5 !py-3"
                  >
                    <GoogleLogoSvg className="size-5 shrink-0" />
                    <span className="text-left leading-tight">
                      <span className="block">{busyRole === "siswa" ? "Menghubungkan..." : "Masuk Siswa"}</span>
                      <span className="block text-[11px] font-semibold text-[var(--min-muted)]">Login akun Google</span>
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={busyRole !== null}
                    onClick={handleTeacherLogin}
                    className="min-btn min-btn-gold min-h-[54px] flex-1 basis-[210px] !justify-center !px-5 !py-3"
                  >
                    <GraduationCap className="size-5 shrink-0" aria-hidden />
                    <span className="text-left leading-tight">
                      <span className="block">{busyRole === "guru" ? "Memeriksa..." : "Masuk Guru"}</span>
                      <span className="block text-[11px] font-semibold text-[#09206d]/80">Kelola kelas &amp; rekap</span>
                    </span>
                  </button>
                </div>

                {err && (
                  <p role="alert" className="max-w-lg rounded-xl bg-[var(--bg-danger-soft)] px-3.5 py-2.5 text-sm font-bold text-[var(--text-danger-soft)]">
                    {err}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-[var(--min-muted)]">
                  <button
                    type="button"
                    onClick={() => {
                      sfx("nav_switch");
                      go("/pengembang");
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 border-0 bg-transparent p-0 font-display text-xs font-bold text-[var(--min-link)] hover:underline"
                  >
                    Tentang ATOM QUEST <ArrowRight className="size-3.5" aria-hidden />
                  </button>
                  <span aria-hidden>·</span>
                  <span>Data siswa minimal: nama, absen, kode kelas, progres &amp; skor.</span>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button type="button" onClick={() => go(stageToRoute(accessStage))} className="min-btn min-btn-primary">
                  <span>Lanjutkan Belajar</span>
                  <ArrowRight className="size-5" aria-hidden />
                </button>
                <Button variant="gold" onClick={handleTeacherLogin}>
                  <GraduationCap className="size-4" aria-hidden /> Masuk Guru
                </Button>
                <button
                  type="button"
                  onClick={() => {
                    sfx("nav_switch");
                    go("/pengembang");
                  }}
                  className="min-btn min-btn-ghost !min-h-[42px] !px-3 !text-sm"
                >
                  Tentang →
                </button>
              </div>
            )}
          </div>

          <div className="relative z-10 flex min-w-0 flex-col items-center justify-end pt-2 sm:pt-4">
            <HeroCast />
          </div>
        </section>

        {/* Daftar 5 Fitur Pembelajaran (Bento 3 + 2 penuh di desktop, tanpa ruang kosong janggal) */}
        <section aria-labelledby="fitur-heading" className="space-y-4">
          <h2 id="fitur-heading" className="font-display text-2xl font-bold text-[var(--min-text)]">
            Fitur Pembelajaran
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
            {lockedCards.map((c, idx) => {
              const Icon = c.icon;
              const spanClass =
                idx < 3
                  ? "lg:col-span-2"
                  : idx === 3
                    ? "lg:col-span-3"
                    : "sm:col-span-2 lg:col-span-3";
              return (
                <Reveal key={c.title} delay={idx * 60} className={cn("h-full", spanClass)}>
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
          <Reveal className="h-full">
            <div className="min-card h-full p-6">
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
          </Reveal>

          <Reveal delay={80} className="h-full">
            <div className="min-card h-full p-6">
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
          </Reveal>
        </section>
      </main>

      {/* Footer Standar Produk */}
      <footer className="relative z-10 border-t border-[var(--min-border)] bg-[var(--min-surface)] py-7 text-sm text-[var(--min-muted)]">
        <div className="mx-auto w-full max-w-[1600px] space-y-5 px-4 sm:px-6 lg:px-8 xl:px-10">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
            <div className="max-w-lg space-y-1">
              <p className="font-display text-base font-bold text-[var(--min-text)]">ATOM QUEST</p>
              <p className="text-xs font-semibold leading-relaxed text-[var(--min-muted)] sm:text-sm">
                Media pembelajaran interaktif Kimia Kelas X untuk eksplorasi struktur atom, laboratorium virtual, dan pelacakan progres kelas.
              </p>
            </div>

            <nav aria-label="Tautan footer" className="flex flex-wrap items-center gap-x-5 gap-y-2 font-display text-xs font-bold sm:text-sm">
              <button
                type="button"
                onClick={() => {
                  sfx("nav_switch");
                  go("/pengembang");
                }}
                className="min-h-[40px] cursor-pointer text-[var(--min-link)] hover:underline"
              >
                Tentang
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx("ui_click");
                  setInfoModal("panduan");
                }}
                className="min-h-[40px] cursor-pointer text-[var(--min-text)] hover:underline"
              >
                Panduan &amp; Aturan Kelas
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx("ui_click");
                  setInfoModal("privasi");
                }}
                className="min-h-[40px] cursor-pointer text-[var(--min-text)] hover:underline"
              >
                Privasi Data
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx("nav_switch");
                  go("/guru/masuk");
                }}
                className="min-h-[40px] cursor-pointer text-[var(--min-text)] hover:underline"
              >
                Masuk Guru
              </button>
            </nav>
          </div>

          <div className="border-t border-[var(--min-border)] pt-4 text-xs font-semibold text-[var(--min-muted)]">
            © 2026 ATOM QUEST
          </div>
        </div>
      </footer>

      <Modal
        open={infoModal === "panduan"}
        onClose={() => setInfoModal(null)}
        title="Panduan & Aturan Kelas"
        actions={<Button onClick={() => setInfoModal(null)}>Mengerti</Button>}
      >
        <ul className="list-disc space-y-2 pl-5 text-sm font-semibold leading-relaxed text-[var(--min-muted)]">
          <li>Siswa masuk menggunakan akun Google, lalu memasukkan kode kelas dari guru dan nomor absen.</li>
          <li>Materi 1–6 dipelajari bertahap dan progres tersimpan otomatis; materi yang selesai dapat dibuka kembali sebagai Materi Lengkap.</li>
          <li>Kuis Materi dan Evaluasi Akhir bersifat berwaktu (20 detik/soal); keluar di tengah kuis akan mereset percobaan.</li>
          <li>Laboratorium Virtual, Arena Game, dan Virtual Pet dapat dieksplorasi secara santai tanpa hukuman keluar.</li>
        </ul>
      </Modal>

      <Modal
        open={infoModal === "privasi"}
        onClose={() => setInfoModal(null)}
        title="Privasi Data"
        actions={<Button onClick={() => setInfoModal(null)}>Tutup</Button>}
      >
        <p className="text-sm font-semibold leading-relaxed text-[var(--min-muted)]">
          ATOM QUEST hanya menyimpan data minimal untuk keperluan belajar: nama tampilan, nomor absen, kode kelas, pilihan karakter/pet, progres materi, dan skor kuis. Data siswa hanya dapat diakses oleh akun siswa yang bersangkutan dan guru pemilik kelas.
        </p>
      </Modal>
    </div>
  );
}

/* ==================== 2. KODE KELAS & NOMOR ABSEN (/kode-kelas) ==================== */
export function KelasCodePage() {
  const {
    account,
    legacyCandidate,
    openClassResume,
    resumeOpenClassSession,
    restartOpenClassSession,
    resetOpenClassToOnboarding,
    dismissOpenClassResume,
    completeClassStep,
    linkLegacyProgress,
    dismissLegacyPrompt,
    logoutStudent,
    notify,
  } = useApp();

  const [kodeInput, setKodeInput] = useState(account?.kodeKelas && account.kodeKelas !== OPEN_CLASS_CODE ? account.kodeKelas : "");
  const [verifiedKelas, setVerifiedKelas] = useState<KelasDoc | null>(null);
  const [absenInput, setAbsenInput] = useState(account?.absen && !openClassResume ? String(account.absen) : "");
  const [errKode, setErrKode] = useState("");
  const [errAbsen, setErrAbsen] = useState("");
  const [busyVerify, setBusyVerify] = useState(false);
  const [busySave, setBusySave] = useState(false);
  const [busyOpenAction, setBusyOpenAction] = useState(false);
  const [confirmRestartOpen, setConfirmRestartOpen] = useState(false);
  const openNavLockRef = useRef(false);

  const [failCount, setFailCount] = useState(0);
  const [lockUntil, setLockUntil] = useState(0);
  const [secLeft, setSecLeft] = useState(0);
  const [showOpenClass, setShowOpenClass] = useState(false);

  const hasOpenResume = Boolean(openClassResume && openClassResume.userData);
  const openHasProgress = openClassResume?.userData ? hasSavedLearningProgress(openClassResume.userData) : false;

  // Reset state form secara bersih bila akun berganti atau berpindah antara kartu pilih sesi & form kode kelas
  useEffect(() => {
    openNavLockRef.current = false;
    setBusyOpenAction(false);
    setConfirmRestartOpen(false);
    setVerifiedKelas(null);
    setErrKode("");
    setErrAbsen("");
    setShowOpenClass(false);
    if (!hasOpenResume) {
      setKodeInput(account?.kodeKelas && account.kodeKelas !== OPEN_CLASS_CODE ? account.kodeKelas : "");
      setAbsenInput(account?.kodeKelas && account.kodeKelas !== OPEN_CLASS_CODE && account.absen ? String(account.absen) : "");
    }
  }, [account?.auth.uid, account?.kodeKelas, account?.absen, hasOpenResume]);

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

  const runVerifyCode = async (codeToCheck: string) => {
    const normalized = codeToCheck.trim().toUpperCase();
    if (!normalized || busyVerify || secLeft > 0) return;
    setErrKode("");
    setBusyVerify(true);
    try {
      const res = await verifyClassCode(normalized);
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
      setShowOpenClass(false);
      notify("ok", `Kelas ${res.kelas.nama} ditemukan.`);
    } finally {
      setBusyVerify(false);
    }
  };

  const handleVerifyKode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canVerify) return;
    await runVerifyCode(trimmedKode);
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
    <div className="relative flex min-h-dvh flex-col items-center justify-center px-4 py-8 sm:px-6 sm:py-10">
      <MinimalAtomicBg variant="home" />
      <div className="animate-page relative z-10 w-full max-w-xl">
        <div className="min-card p-6 sm:p-9">
          {/* Info akun Google aktif */}
          <div className="mb-6 flex items-center justify-between gap-3 rounded-2xl border border-[var(--min-border)] bg-[var(--min-surface-alt)] px-4 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="min-icon-box size-10 shrink-0 !rounded-full font-display text-base font-bold">
                {(account.auth.displayName.charAt(0) || "S").toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="truncate font-display text-base font-bold text-[var(--min-text)]">
                  {toTitleCase(account.auth.displayName) || "Siswa"}
                </p>
                <p className="truncate text-xs font-semibold text-[var(--min-muted)] sm:text-sm">{account.auth.email}</p>
              </div>
            </div>
            <button
              type="button"
              disabled={busyOpenAction || busySave}
              onClick={async () => {
                sfx("ui_click");
                await logoutStudent();
                go("/");
              }}
              className="min-btn min-btn-ghost !min-h-[38px] shrink-0 !px-3 !text-xs !text-[var(--danger)] sm:!text-sm"
            >
              <LogOut className="size-4" /> Keluar
            </button>
          </div>

          {openClassResume && openClassResume.userData ? (
            <div className="animate-pop space-y-5">
              <div>
                <span className="inline-flex items-center rounded-full border border-[var(--min-border)] bg-[var(--min-surface-alt)] px-3 py-0.5 font-display text-xs font-bold text-[var(--min-link)]">
                  Kelas Terbuka · {OPEN_CLASS_CODE}
                  {!openHasProgress ? " · Belum Ada Progres" : ""}
                </span>
                <h1 className="mt-2 font-display text-2xl font-bold text-[var(--min-text)] sm:text-3xl">
                  Pilih Sesi Belajarmu
                </h1>
                {openHasProgress ? (
                  <p className="mt-1 text-sm font-semibold text-[var(--min-muted)]">
                    Progres sesi terbukamu masih tersimpan aman ({materiDone(openClassResume.userData)}/6 materi selesai · Level{" "}
                    {levelFromXp(openClassResume.userData.stats.xp)} · {openClassResume.userData.stats.xp} XP).
                  </p>
                ) : (
                  <p className="mt-1 text-sm font-semibold text-[var(--min-muted)]">
                    Belum ada progres belajar tersimpan di sesi terbukamu (0/6 materi · 0 XP). Kamu bisa langsung masuk kelas terbuka, mengulang pilihan awal, atau memasukkan kode kelas guru.
                  </p>
                )}
              </div>

              <div className="space-y-3">
                <button
                  type="button"
                  disabled={busyOpenAction}
                  onClick={() => {
                    if (openNavLockRef.current || busyOpenAction) return;
                    openNavLockRef.current = true;
                    setBusyOpenAction(true);
                    sfx("login_success");
                    resumeOpenClassSession();
                    notify("ok", openHasProgress ? "Melanjutkan Sesi Terbuka." : "Masuk ke Kelas Terbuka.");
                    go("/home");
                  }}
                  className="min-btn min-btn-primary !min-h-[52px] w-full !justify-between !px-5 !text-base"
                >
                  <span>
                    {busyOpenAction ? "Membuka..." : openHasProgress ? "Lanjutkan Sesi Terbuka" : "Masuk ke Kelas Terbuka"}
                  </span>
                  <ArrowRight className="size-5" aria-hidden />
                </button>

                {openHasProgress ? (
                  !confirmRestartOpen ? (
                    <button
                      type="button"
                      disabled={busyOpenAction}
                      onClick={() => {
                        sfx("ui_click");
                        setConfirmRestartOpen(true);
                      }}
                      className="min-btn min-btn-secondary !min-h-[48px] w-full !justify-center !text-sm sm:!text-base"
                    >
                      Mulai Ulang Sesi Terbuka
                    </button>
                  ) : (
                    <div className="animate-pop space-y-2.5 rounded-2xl border border-amber-300/70 bg-[var(--bg-warn-soft)] p-4 text-left">
                      <p className="font-display text-sm font-bold text-[var(--text-warn-soft)]">
                        Reset progres di Kelas Terbuka ({OPEN_CLASS_CODE})?
                      </p>
                      <p className="text-xs font-semibold text-[var(--text-warn-soft)]/90">
                        Progres materi, kuis, lab, game, XP, dan koin pada sesi terbuka akan dikembalikan ke awal. Akun Google tidak dihapus.
                      </p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          disabled={busyOpenAction}
                          onClick={async () => {
                            if (busyOpenAction) return;
                            setBusyOpenAction(true);
                            sfx("ui_click");
                            try {
                              await restartOpenClassSession();
                              notify("ok", "Sesi Terbuka dimulai ulang dari awal.");
                              go("/home");
                            } finally {
                              setBusyOpenAction(false);
                            }
                          }}
                          className="min-btn min-btn-gold !min-h-[40px] !px-4 !text-xs sm:!text-sm"
                        >
                          {busyOpenAction ? "Mereset..." : "Ya, Mulai Ulang"}
                        </button>
                        <button
                          type="button"
                          disabled={busyOpenAction}
                          onClick={() => {
                            sfx("ui_click");
                            setConfirmRestartOpen(false);
                          }}
                          className="min-btn min-btn-secondary !min-h-[40px] !px-4 !text-xs sm:!text-sm"
                        >
                          Batal
                        </button>
                      </div>
                    </div>
                  )
                ) : (
                  <button
                    type="button"
                    disabled={busyOpenAction}
                    onClick={async () => {
                      if (busyOpenAction) return;
                      setBusyOpenAction(true);
                      sfx("ui_click");
                      try {
                        await resetOpenClassToOnboarding();
                        notify("info", "Sesi terbuka dibersihkan. Silakan pilih kelas dari awal.");
                      } finally {
                        setBusyOpenAction(false);
                      }
                    }}
                    className="min-btn min-btn-secondary !min-h-[48px] w-full !justify-center !text-sm sm:!text-base"
                  >
                    {busyOpenAction ? "Membersihkan..." : "Mulai Bersih dari Awal"}
                  </button>
                )}

                <button
                  type="button"
                  disabled={busyOpenAction}
                  onClick={() => {
                    sfx("nav_switch");
                    setConfirmRestartOpen(false);
                    setVerifiedKelas(null);
                    setKodeInput("");
                    setAbsenInput("");
                    setErrKode("");
                    setErrAbsen("");
                    dismissOpenClassResume();
                  }}
                  className="min-btn min-btn-ghost !min-h-[44px] w-full !justify-center !text-sm"
                >
                  Masukkan Kode Kelas Guru
                </button>
              </div>
            </div>
          ) : (
            <>
              <h1 className="font-display text-2xl font-bold text-[var(--min-text)] sm:text-3xl">Data Kelas Siswa</h1>
              <p className="mt-1.5 text-sm font-semibold text-[var(--min-muted)]">Masukkan kode kelas dari gurumu untuk mulai belajar.</p>

          {/* Kode Kelas */}
          <form onSubmit={handleVerifyKode} className="mt-5 space-y-3">
            <label htmlFor="kode-kelas-input" className="block font-display text-base font-bold text-[var(--min-text)]">
              Kode Kelas
            </label>
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <input
                id="kode-kelas-input"
                value={kodeInput}
                disabled={!!verifiedKelas || busyVerify}
                onChange={(e) => {
                  setKodeInput(e.target.value);
                  if (errKode) setErrKode("");
                }}
                onBlur={() => setKodeInput((v) => v.trim().toUpperCase())}
                maxLength={16}
                placeholder="Contoh: KMA-7G4P"
                className="min-input !min-h-[52px] !text-base font-bold uppercase tracking-wider disabled:opacity-65 sm:!text-lg"
              />
              {!verifiedKelas ? (
                <button type="submit" disabled={!canVerify} className="min-btn min-btn-primary !min-h-[52px] shrink-0 !px-6 !text-base">
                  {busyVerify ? "Cek..." : secLeft > 0 ? `${secLeft}s` : "Verifikasi"}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setVerifiedKelas(null);
                    setErrKode("");
                  }}
                  className="min-btn min-btn-secondary !min-h-[52px] shrink-0 !px-5 !text-base"
                >
                  Ubah
                </button>
              )}
            </div>
            {errKode && (
              <p role="alert" className="rounded-xl bg-[var(--bg-danger-soft)] px-3.5 py-2.5 text-sm font-bold text-[var(--text-danger-soft)]">
                {errKode}
              </p>
            )}

            {/* Pemicu kode kelas terbuka (tersembunyi secara default, muncul saat diklik) */}
            {!verifiedKelas && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => {
                    sfx("ui_click");
                    setShowOpenClass((v) => !v);
                  }}
                  aria-expanded={showOpenClass}
                  className="cursor-pointer border-0 bg-transparent p-0 font-display text-xs font-bold text-[var(--min-link)] underline underline-offset-4 hover:opacity-80 sm:text-sm"
                >
                  {showOpenClass ? "Sembunyikan kode kelas terbuka" : "Butuh kode kelas? Lihat kode kelas terbuka"}
                </button>

                {showOpenClass && (
                  <div className="animate-pop mt-2.5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--min-border)] bg-[var(--min-surface-alt)] px-4 py-3">
                    <div className="min-w-0">
                      <p className="font-display text-xs font-bold uppercase tracking-wider text-[var(--min-muted)]">
                        Kelas Terbuka
                      </p>
                      <p className="mt-0.5 font-display text-base font-extrabold tracking-wider text-[var(--min-text)]">
                        {OPEN_CLASS_CODE}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={busyVerify || secLeft > 0}
                      onClick={() => {
                        sfx("ui_click");
                        setKodeInput(OPEN_CLASS_CODE);
                        void runVerifyCode(OPEN_CLASS_CODE);
                      }}
                      className="min-btn min-btn-gold !min-h-[40px] shrink-0 !px-4 !text-xs sm:!text-sm"
                    >
                      Gunakan Kode
                    </button>
                  </div>
                )}
              </div>
            )}
          </form>

          {/* Nomor Absen setelah Kode Kelas lulus */}
          {verifiedKelas && (
            <form onSubmit={handleConfirmAbsen} className="animate-pop mt-6 space-y-4 border-t border-[var(--min-border)] pt-5">
              <div className="flex items-center gap-2.5 rounded-xl bg-[var(--bg-success-soft)] px-4 py-2.5 text-sm font-bold text-[var(--text-success-soft)] sm:text-base">
                <Check className="size-5 shrink-0" aria-hidden />
                <span>
                  {verifiedKelas.nama} ({verifiedKelas.kodeKelas})
                </span>
              </div>

              {legacyCandidate && (
                <div className="rounded-xl border border-amber-300/70 bg-[var(--bg-warn-soft)] p-3.5 text-xs font-semibold text-[var(--text-warn-soft)] sm:text-sm">
                  <p className="font-bold">Ditemukan progres lama: {legacyCandidate.profile.name} (Lv {levelFromXp(legacyCandidate.stats.xp)})</p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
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
                <label htmlFor="absen-input" className="block font-display text-base font-bold text-[var(--min-text)]">
                  Nomor Absen
                </label>
                <input
                  id="absen-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={3}
                  value={absenInput}
                  onChange={(e) => {
                    setAbsenInput(e.target.value);
                    if (errAbsen) setErrAbsen("");
                  }}
                  onBlur={() => setAbsenInput((v) => v.replace(/\D/g, "").slice(0, 3))}
                  placeholder="1–999"
                  className="min-input mt-1.5 !min-h-[52px] !text-lg font-bold"
                />
                {errAbsen && (
                  <p role="alert" className="mt-2 rounded-xl bg-[var(--bg-danger-soft)] px-3.5 py-2.5 text-sm font-bold text-[var(--text-danger-soft)]">
                    {errAbsen}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button type="submit" disabled={!absenValid || busySave} className="min-btn min-btn-primary !min-h-[52px] w-full !px-7 !text-base sm:w-auto">
                  {busySave ? "Menyimpan..." : "Lanjut"} <ArrowRight className="size-4" />
                </button>
              </div>
            </form>
          )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ==================== 3. PILIH KARAKTER -> ZOOM + NAMA (/karakter) ==================== */
export function KarakterPage() {
  const { account, selectCharacterStep, goBackOnboardingStep } = useApp();
  const [selected, setSelected] = useState<Character | null>(null);
  const [charName, setCharName] = useState(() => toTitleCase(cleanName(account?.auth.displayName || "", 20)));
  const [nameErr, setNameErr] = useState("");

  if (!account) return null;

  const fallbackName =
    cleanName(account.auth.displayName || "", 20) ||
    (selected === "girl" ? "Peneliti Cewek" : "Peneliti Cowok");

  const handleResetSelection = () => {
    sfx("nav_switch");
    setSelected(null);
    setNameErr("");
  };

  const handleBackToClass = () => {
    sfx("nav_switch");
    setSelected(null);
    setNameErr("");
    goBackOnboardingStep("login");
    go("/kode-kelas");
  };

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    const rawTrimmed = charName.trim();
    const cleaned = cleanName(charName, 20);
    if (rawTrimmed.length > 0 && cleaned.length < 2) {
      setNameErr("Nama minimal 2 huruf, atau kosongkan untuk memakai nama default.");
      sfx("wrong");
      return;
    }
    const finalName = cleaned.length >= 2 ? cleaned : fallbackName;
    setNameErr("");
    sfx("name_saved");
    selectCharacterStep(selected, finalName);
    go("/nama-pet");
  };

  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-x-hidden px-4 py-6 sm:px-6 sm:py-10">
      <MinimalAtomicBg variant="home" />
      <div className="animate-page relative z-10 w-full max-w-5xl">
        <div className="min-card overflow-hidden p-6 sm:p-10">
          {!selected ? (
            <div className="text-center">
              <h1 className="font-display text-3xl font-bold text-[var(--min-text)] sm:text-4xl">
                Pilih Karaktermu
              </h1>
              <p className="mt-1.5 text-sm font-semibold text-[var(--min-muted)] sm:text-base">
                Klik karakter untuk memilih dan memberi nama
              </p>

              <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-8">
                {(["boy", "girl"] as Character[]).map((c, idx) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => {
                      sfx("ui_click");
                      setNameErr("");
                      setSelected(c);
                    }}
                    aria-label={c === "boy" ? "Pilih peneliti cowok" : "Pilih peneliti cewek"}
                    className="group relative flex cursor-pointer flex-col items-center justify-end rounded-3xl border border-[var(--min-border)] bg-[var(--min-surface-alt)]/70 px-3 pb-6 pt-8 transition-all duration-300 ease-out hover:-translate-y-1.5 hover:scale-[1.02] hover:border-[var(--min-primary)]/50 hover:bg-[var(--min-surface)] hover:shadow-[0_18px_36px_rgba(9,32,109,0.12)] sm:px-6 sm:pb-8 sm:pt-10"
                  >
                    <span
                      aria-hidden
                      className="pointer-events-none absolute inset-x-6 bottom-16 top-8 rounded-full opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-70"
                      style={{ background: "var(--min-atom-glow)" }}
                    />
                    <Researcher
                      kind={c}
                      mood="normal"
                      idleOffsetMs={idx === 0 ? 500 : 1900}
                      groundShadow
                      className="relative z-10 h-[220px] w-auto transition-transform duration-300 group-hover:scale-105 sm:h-[310px] lg:h-[350px]"
                    />
                    <span className="relative z-10 mt-5 inline-flex items-center gap-2 rounded-full bg-[var(--min-surface)] px-5 py-2 font-display text-sm font-bold text-[var(--min-text)] shadow-sm ring-1 ring-[var(--min-border)] transition-colors group-hover:bg-[var(--min-primary)] group-hover:text-white group-hover:ring-transparent sm:text-base">
                      {c === "boy" ? "Peneliti Cowok" : "Peneliti Cewek"}
                    </span>
                  </button>
                ))}
              </div>

              <div className="relative z-20 mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={handleBackToClass}
                  className="min-btn min-btn-secondary !min-h-[48px] !px-5 !text-sm sm:!text-base"
                >
                  <ArrowLeft className="size-4" /> Kembali ke Data Kelas
                </button>
              </div>
            </div>
          ) : (
            <form
              key={selected}
              onSubmit={handleConfirm}
              className="animate-pop relative z-10 grid items-center gap-8 md:grid-cols-[1.05fr_1fr] md:gap-10"
            >
              {/* Zoom-in karakter terpilih */}
              <div className="relative flex flex-col items-center justify-center rounded-3xl bg-gradient-to-b from-[var(--min-surface-alt)]/90 to-[var(--min-surface-alt)]/40 px-6 py-8 sm:py-10">
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-6 rounded-full blur-3xl"
                  style={{ background: "var(--min-atom-glow)" }}
                />
                <Researcher
                  kind={selected}
                  mood="happy"
                  interactive
                  idleOffsetMs={400}
                  groundShadow
                  className="relative z-10 h-[270px] w-auto transition-transform duration-500 ease-out sm:h-[360px] lg:h-[400px]"
                />
              </div>

              {/* Input nama karakter + aksi */}
              <div className="relative z-20 flex flex-col justify-center space-y-5 text-left">
                <div>
                  <span className="inline-flex items-center rounded-full bg-[var(--min-tab-active-bg)] px-3.5 py-1 font-display text-xs font-bold text-[var(--min-tab-active-text)] sm:text-sm">
                    {selected === "boy" ? "Peneliti Cowok" : "Peneliti Cewek"}
                  </span>
                  <h1 className="mt-3 font-display text-3xl font-bold text-[var(--min-text)] sm:text-4xl">
                    Beri Nama Karaktermu
                  </h1>
                  <p className="mt-1.5 text-sm font-semibold text-[var(--min-muted)] sm:text-base">
                    Nama ini akan tampil di profil dan papan belajarmu.
                  </p>
                </div>

                <div>
                  <label htmlFor="char-name-input" className="block font-display text-base font-bold text-[var(--min-text)]">
                    Nama Karakter
                  </label>
                  <input
                    id="char-name-input"
                    value={charName}
                    maxLength={20}
                    autoFocus
                    onChange={(e) => {
                      setCharName(e.target.value);
                      if (nameErr) setNameErr("");
                    }}
                    placeholder={`Default: ${fallbackName}`}
                    className="min-input mt-2 !min-h-[54px] !text-lg font-bold"
                  />
                  {nameErr ? (
                    <p role="alert" className="mt-2 rounded-xl bg-[var(--bg-danger-soft)] px-3.5 py-2 text-xs font-bold text-[var(--text-danger-soft)] sm:text-sm">
                      {nameErr}
                    </p>
                  ) : (
                    <p className="mt-2 text-xs font-semibold text-[var(--min-muted)] sm:text-sm">
                      Kosongkan jika ingin memakai nama default: <span className="text-[var(--min-text)]">{fallbackName}</span>
                    </p>
                  )}
                </div>

                <div className="relative z-20 flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={handleResetSelection}
                    className="min-btn min-btn-secondary !min-h-[52px] !px-5 !text-base"
                  >
                    <ArrowLeft className="size-4" /> Ganti Karakter
                  </button>
                  <button
                    type="submit"
                    className="min-btn min-btn-primary !min-h-[52px] flex-1 !px-6 !text-base"
                  >
                    <span>Lanjut</span> <ArrowRight className="size-4" />
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

/* ==================== 4. PILIH TELUR PET -> ZOOM + NAMA (/nama-pet) ==================== */
const PETS: PetType[] = ["fox", "bunny", "cat", "penguin"];

export function NamaPetPage() {
  const { account, completeNamaPetStep, goBackOnboardingStep, notify } = useApp();
  const [selectedPet, setSelectedPet] = useState<PetType | null>(null);
  const [petName, setPetName] = useState("");
  const [submitted, setSubmitted] = useState(false);

  if (!account || !account.character) return null;

  const finalCharName =
    cleanName(account.auth.displayName || "", 20) ||
    (account.character === "girl" ? "Peneliti Cewek" : "Peneliti Cowok");

  const handleResetEgg = () => {
    sfx("nav_switch");
    setSelectedPet(null);
    setPetName("");
    setSubmitted(false);
  };

  const handleBackToCharacter = () => {
    sfx("nav_switch");
    setSelectedPet(null);
    setPetName("");
    setSubmitted(false);
    goBackOnboardingStep("kelas_terverifikasi");
    go("/karakter");
  };

  const handleFinish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPet || submitted) return;
    setSubmitted(true);
    const finalPet = cleanName(petName, 16) || defaultPetName(selectedPet);
    sfx("login_success");
    completeNamaPetStep(finalCharName, selectedPet, finalPet);
    notify("ok", `Selamat datang, ${finalCharName}!`);
    go("/home");
  };

  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-x-hidden px-4 py-6 sm:px-6 sm:py-10">
      <MinimalAtomicBg variant="pet" />
      <div className="animate-page relative z-10 w-full max-w-5xl">
        <div className="min-card overflow-hidden p-6 sm:p-10">
          {!selectedPet ? (
            <div className="text-center">
              <h1 className="font-display text-3xl font-bold text-[var(--min-text)] sm:text-4xl">
                Pilih Telur Pet
              </h1>
              <p className="mt-1.5 text-sm font-semibold text-[var(--min-muted)] sm:text-base">
                Pilih satu telur untuk menemanimu belajar struktur atom
              </p>

              <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6">
                {PETS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => {
                      sfx("pet_tap");
                      setPetName("");
                      setSubmitted(false);
                      setSelectedPet(p);
                    }}
                    aria-label={`Pilih telur ${PET_LABEL[p]}`}
                    className="group relative flex cursor-pointer flex-col items-center justify-end rounded-3xl border border-[var(--min-border)] bg-[var(--min-surface-alt)]/70 px-3 pb-5 pt-7 transition-all duration-300 ease-out hover:-translate-y-1.5 hover:scale-[1.03] hover:border-[var(--min-gold)]/70 hover:bg-[var(--min-surface)] hover:shadow-[0_18px_34px_rgba(9,32,109,0.12)] sm:px-4 sm:pb-6 sm:pt-8"
                  >
                    <span
                      aria-hidden
                      className="pointer-events-none absolute inset-4 rounded-full opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-65"
                      style={{ background: "rgba(245, 166, 35, 0.28)" }}
                    />
                    <div className="relative flex w-full flex-col items-center">
                      <Pet
                        type={p}
                        stage={0}
                        className="relative z-10 h-[126px] w-full transition-transform duration-300 group-hover:scale-108 sm:h-[158px] lg:h-[176px]"
                        label={`Telur ${PET_LABEL[p]}`}
                      />
                      <span
                        aria-hidden
                        className="pointer-events-none -mt-3 h-3 w-[68%] rounded-full blur-[5px]"
                        style={{ background: "radial-gradient(ellipse at center, rgba(15,38,94,0.38) 0%, rgba(15,38,94,0) 75%)" }}
                      />
                    </div>
                    <span className="relative z-10 mt-4 rounded-full bg-[var(--min-surface)] px-4 py-1.5 font-display text-sm font-bold text-[var(--min-text)] shadow-sm ring-1 ring-[var(--min-border)] transition-colors group-hover:bg-[var(--min-gold)] group-hover:text-[#09206d] group-hover:ring-transparent sm:text-base">
                      {PET_LABEL[p]}
                    </span>
                  </button>
                ))}
              </div>

              <div className="relative z-20 mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={handleBackToCharacter}
                  className="min-btn min-btn-secondary !min-h-[48px] !px-5 !text-sm sm:!text-base"
                >
                  <ArrowLeft className="size-4" /> Kembali ke Karakter
                </button>
              </div>
            </div>
          ) : (
            <form
              key={selectedPet}
              onSubmit={handleFinish}
              className="animate-pop relative z-10 grid items-center gap-8 md:grid-cols-[1fr_1.05fr] md:gap-10"
            >
              {/* Zoom-in telur terpilih */}
              <div className="relative flex flex-col items-center justify-center rounded-3xl bg-gradient-to-b from-[var(--min-surface-alt)]/90 to-[var(--min-surface-alt)]/40 px-6 py-10 sm:py-12">
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-8 rounded-full blur-3xl"
                  style={{ background: "rgba(245, 166, 35, 0.28)" }}
                />
                <div className="relative z-10 flex flex-col items-center">
                  <Pet
                    type={selectedPet}
                    stage={0}
                    interactive
                    className="animate-wobble h-[200px] w-[200px] sm:h-[250px] sm:w-[250px] lg:h-[280px] lg:w-[280px]"
                    label={`Telur ${PET_LABEL[selectedPet]}`}
                  />
                  <span
                    aria-hidden
                    className="pointer-events-none -mt-4 h-4 w-[70%] rounded-full blur-[6px]"
                    style={{ background: "radial-gradient(ellipse at center, rgba(15,38,94,0.42) 0%, rgba(15,38,94,0) 75%)" }}
                  />
                </div>
              </div>

              {/* Input nama pet + konfirmasi */}
              <div className="relative z-20 flex flex-col justify-center space-y-5 text-left">
                <div>
                  <span className="inline-flex items-center rounded-full bg-[var(--min-gold)]/20 px-3.5 py-1 font-display text-xs font-bold text-[var(--min-text)] sm:text-sm">
                    Telur {PET_LABEL[selectedPet]}
                  </span>
                  <h1 className="mt-3 font-display text-3xl font-bold text-[var(--min-text)] sm:text-4xl">
                    Beri Nama Pet-mu
                  </h1>
                  <p className="mt-1.5 text-sm font-semibold text-[var(--min-muted)] sm:text-base">
                    Telur ini akan menetas setelah kamu menyelesaikan Materi 1.
                  </p>
                </div>

                <div>
                  <label htmlFor="pet-nick" className="block font-display text-base font-bold text-[var(--min-text)]">
                    Nama Pet
                  </label>
                  <input
                    id="pet-nick"
                    value={petName}
                    onChange={(e) => setPetName(e.target.value)}
                    maxLength={16}
                    autoFocus
                    placeholder={`Default: ${defaultPetName(selectedPet)}`}
                    className="min-input mt-2 !min-h-[54px] !text-lg font-bold"
                  />
                  <p className="mt-2 text-xs font-semibold text-[var(--min-muted)] sm:text-sm">
                    Kosongkan untuk memakai nama default: <span className="text-[var(--min-text)]">{defaultPetName(selectedPet)}</span>
                  </p>
                </div>

                <div className="relative z-20 flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    disabled={submitted}
                    onClick={handleResetEgg}
                    className="min-btn min-btn-secondary !min-h-[52px] !px-5 !text-base"
                  >
                    <ArrowLeft className="size-4" /> Ganti Telur
                  </button>
                  <button
                    type="submit"
                    disabled={submitted}
                    className="min-btn min-btn-primary !min-h-[52px] flex-1 !px-6 !text-base"
                  >
                    <Sparkles className="size-4" aria-hidden />
                    <span>{submitted ? "Memproses..." : "Selesai & Masuk Beranda"}</span>
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
