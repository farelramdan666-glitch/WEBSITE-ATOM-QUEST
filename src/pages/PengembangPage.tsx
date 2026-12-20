import { useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  Check,
  ClipboardCheck,
  Code2,
  Copy,
  Cpu,
  FlaskConical,
  GraduationCap,
  Layers,
  Mail,
  PawPrint,
  Sparkles,
  Users,
} from "lucide-react";
import { AtomLogo } from "../components/art/AtomLogo";
import { MinimalAtomicBg } from "../components/art/MinimalAtomicBg";
import { Reveal } from "../components/Reveal";
import { Button, MuteButton, ThemeToggleButton } from "../components/ui";
import { sfx } from "../core/audio";
import { go } from "../core/router";
import { useApp } from "../core/store";
import { PENGEMBANG_INFO, type FiturUtamaItem } from "../data/pengembang";

function FiturIcon({ id }: { id: FiturUtamaItem["id"] }) {
  switch (id) {
    case "materi":
      return (
        <span className="min-icon-box size-10 shrink-0">
          <BookOpen className="size-5" aria-hidden />
        </span>
      );
    case "lab":
      return (
        <span className="min-icon-box is-green size-10 shrink-0">
          <FlaskConical className="size-5" aria-hidden />
        </span>
      );
    case "kuis":
      return (
        <span className="min-icon-box is-gold size-10 shrink-0">
          <ClipboardCheck className="size-5" aria-hidden />
        </span>
      );
    case "pet":
      return (
        <span className="min-icon-box size-10 shrink-0">
          <PawPrint className="size-5" aria-hidden />
        </span>
      );
  }
}

export function PengembangPage() {
  const { accessStage, notify } = useApp();
  const [copiedNim, setCopiedNim] = useState<string | null>(null);
  const dosen = PENGEMBANG_INFO.identitasAkademik.dosenPengampu.trim();
  const emailKontak = PENGEMBANG_INFO.kontak.email.trim();

  const handleCopyEmail = async (nim: string, email: string) => {
    sfx("ui_click");
    try {
      await navigator.clipboard.writeText(email);
      setCopiedNim(nim);
      notify("ok", `Email ${email} disalin.`);
      window.setTimeout(() => setCopiedNim((cur) => (cur === nim ? null : cur)), 1800);
    } catch {
      notify("info", `Salin manual: ${email}`);
    }
  };

  return (
    <div className="relative min-h-screen text-[var(--min-text)]">
      <MinimalAtomicBg variant="home" />
      <header className="sticky top-0 z-20 border-b border-[var(--min-border)] bg-[var(--nav-bg)] backdrop-blur-md">
        <div className="mx-auto flex min-h-[64px] w-full max-w-[1600px] items-center justify-between gap-3 px-4 py-1.5 sm:px-6 lg:px-8 xl:px-10">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => go(accessStage === "siap" ? "/home" : "/")}
          >
            <ArrowLeft className="size-4" /> Kembali
          </Button>
          <span className="font-display text-base font-bold text-[var(--min-text)] sm:text-lg">Tentang</span>
          <div className="flex items-center gap-2">
            <ThemeToggleButton className="!size-[40px] !min-h-[40px] !min-w-[40px]" />
            <MuteButton className="!size-[40px] !min-h-[40px] !min-w-[40px]" />
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-[1600px] space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 xl:px-10">
        {/* Hero Identitas Proyek */}
        <Reveal>
          <section className="hero-card grid items-center gap-5 p-6 sm:p-8 md:grid-cols-[1fr_auto]">
            <div className="relative z-10 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="chip text-xs">{PENGEMBANG_INFO.versi}</span>
                <span className="text-xs font-bold text-[var(--text-muted)]">
                  Pembaruan: {PENGEMBANG_INFO.tanggalPembaruan}
                </span>
              </div>
              <h1 className="font-display text-2xl font-bold text-[var(--text-main)] sm:text-4xl">
                {PENGEMBANG_INFO.namaProyek}
              </h1>
              <p className="max-w-2xl text-sm font-semibold text-[var(--text-muted)] sm:text-base">
                {PENGEMBANG_INFO.tagline}
              </p>
              <p className="max-w-2xl text-sm font-semibold leading-relaxed text-[var(--text-muted)]">
                {PENGEMBANG_INFO.tujuanSingkat}
              </p>
            </div>
            <div className="relative z-10 flex justify-center">
              <AtomLogo size={135} />
            </div>
          </section>
        </Reveal>

        {/* 1. Identitas Pengembangan & Sasaran Pembelajaran (2 kolom sejajar tinggi sama) */}
        <Reveal delay={50}>
          <section className="grid items-stretch gap-4 md:grid-cols-2">
            <div className="min-card flex h-full flex-col p-5 sm:p-6">
              <h2 className="mb-3.5 flex items-center gap-2 font-display text-lg font-bold text-[var(--min-text)]">
                <GraduationCap className="size-5 text-[var(--min-link)]" aria-hidden /> Identitas Pengembangan
              </h2>
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wider text-[var(--min-muted)]">
                    Program Studi
                  </dt>
                  <dd className="mt-0.5 font-bold leading-snug text-[var(--min-text)]">
                    {PENGEMBANG_INFO.identitasAkademik.prodi}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wider text-[var(--min-muted)]">
                    Mata Kuliah
                  </dt>
                  <dd className="mt-0.5 font-bold text-[var(--min-text)]">
                    {PENGEMBANG_INFO.identitasAkademik.mataKuliah}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wider text-[var(--min-muted)]">
                    Versi / Pembaruan
                  </dt>
                  <dd className="mt-0.5 font-bold text-[var(--min-text)]">
                    {PENGEMBANG_INFO.versi} · {PENGEMBANG_INFO.tanggalPembaruan}
                  </dd>
                </div>
                {dosen && (
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-wider text-[var(--min-muted)]">
                      Dosen Pengampu
                    </dt>
                    <dd className="mt-0.5 font-bold text-[var(--min-text)]">{dosen}</dd>
                  </div>
                )}
              </dl>
            </div>

            <div className="min-card flex h-full flex-col p-5 sm:p-6">
              <h2 className="mb-3.5 flex items-center gap-2 font-display text-lg font-bold text-[var(--min-text)]">
                <Sparkles className="size-5 text-[var(--accent-gold)]" aria-hidden /> Sasaran Pembelajaran
              </h2>
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wider text-[var(--min-muted)]">
                    Jenjang
                  </dt>
                  <dd className="mt-0.5 font-bold text-[var(--min-text)]">
                    {PENGEMBANG_INFO.sasaranPengguna}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wider text-[var(--min-muted)]">
                    Fokus Kompetensi
                  </dt>
                  <dd className="mt-0.5 font-semibold leading-relaxed text-[var(--min-muted)]">
                    {PENGEMBANG_INFO.fokusKompetensi}
                  </dd>
                </div>
              </dl>
              {emailKontak && (
                <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-[var(--min-border)] bg-[var(--min-surface-alt)] p-3 text-sm">
                  <Mail className="size-4 shrink-0 text-[var(--min-link)]" aria-hidden />
                  <p className="font-bold text-[var(--min-text)]">{emailKontak}</p>
                </div>
              )}
            </div>
          </section>
        </Reveal>

        {/* 2. Fitur Utama Media (4 kartu ringkas) */}
        <Reveal delay={90}>
          <section className="space-y-3.5">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-[var(--min-text)]">
              <Layers className="size-5 text-[var(--min-link)]" aria-hidden /> Fitur Utama Media
            </h2>
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              {PENGEMBANG_INFO.fiturUtama.map((f) => (
                <div key={f.id} className="min-card flex h-full flex-col gap-2.5 p-4 sm:p-5">
                  <FiturIcon id={f.id} />
                  <h3 className="font-display text-base font-bold leading-snug text-[var(--min-text)]">
                    {f.judul}
                  </h3>
                  <p className="text-xs font-semibold leading-relaxed text-[var(--min-muted)] sm:text-sm">
                    {f.deskripsi}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </Reveal>

        {/* 3. Tim Pengembang (Grid 3x2 desktop, 2 kolom tablet, 1 kolom HP) */}
        <Reveal delay={130}>
          <section className="min-card p-5 sm:p-6">
            <h2 className="mb-4 flex items-center gap-2 font-display text-xl font-bold text-[var(--min-text)]">
              <Users className="size-5 text-[var(--min-link)]" aria-hidden /> Tim Pengembang
            </h2>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {PENGEMBANG_INFO.anggota.map((a, idx) => {
                const isCopied = copiedNim === a.nim;
                return (
                  <div
                    key={a.nim}
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--min-border)] bg-[var(--min-surface-alt)] p-4"
                  >
                    <div className="flex items-start gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-[var(--min-border-strong)] bg-[var(--min-surface)] font-display text-sm font-extrabold text-[var(--min-link)] shadow-xs">
                        {idx + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-display text-sm font-bold leading-snug text-[var(--min-text)] sm:text-base">
                          {a.nama}
                        </p>
                        <span className="mt-1 inline-block rounded-full bg-[var(--min-tab-active-bg)] px-2.5 py-0.5 font-display text-[11px] font-bold text-[var(--min-tab-active-text)]">
                          NIM {a.nim}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--min-border)] bg-[var(--min-surface)] px-3 py-2">
                      <a
                        href={`mailto:${a.email}`}
                        onClick={() => sfx("ui_click")}
                        className="flex min-w-0 flex-1 items-center gap-1.5 text-xs font-semibold text-[var(--min-link)] hover:underline"
                        title={a.email}
                      >
                        <Mail className="size-3.5 shrink-0" aria-hidden />
                        <span className="truncate">{a.email}</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => void handleCopyEmail(a.nim, a.email)}
                        aria-label={`Salin email ${a.nama}`}
                        title="Salin email"
                        className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[var(--min-border)] bg-[var(--min-surface-alt)] text-[var(--min-muted)] transition-colors hover:text-[var(--min-text)]"
                      >
                        {isCopied ? <Check className="size-3.5 text-[var(--success)]" /> : <Copy className="size-3.5" />}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </Reveal>

        {/* 4. Teknologi Pengembangan & Sumber Aset & Referensi (2 kolom sejajar tinggi sama) */}
        <Reveal delay={170}>
          <section className="grid items-stretch gap-4 md:grid-cols-2">
            <div className="min-card flex h-full flex-col p-5 sm:p-6">
              <h2 className="mb-3.5 flex items-center gap-2 font-display text-lg font-bold text-[var(--min-text)]">
                <Cpu className="size-5 text-[var(--min-link)]" aria-hidden /> Teknologi Pengembangan
              </h2>
              <ul className="space-y-2.5 text-sm font-semibold text-[var(--min-text)]">
                {PENGEMBANG_INFO.teknologi.map((t) => (
                  <li
                    key={t}
                    className="flex items-center gap-2.5 rounded-xl border border-[var(--min-border)] bg-[var(--min-surface-alt)] px-3.5 py-2"
                  >
                    <Code2 className="size-4 shrink-0 text-[var(--min-link)]" aria-hidden />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="min-card flex h-full flex-col p-5 sm:p-6">
              <h2 className="mb-3.5 flex items-center gap-2 font-display text-lg font-bold text-[var(--min-text)]">
                <BookOpen className="size-5 text-[var(--accent-gold)]" aria-hidden /> Sumber Aset &amp; Referensi
              </h2>
              <dl className="space-y-2.5 text-sm">
                {PENGEMBANG_INFO.sumberAsetDanLisensi.map((s) => (
                  <div
                    key={s.label}
                    className="rounded-xl border border-[var(--min-border)] bg-[var(--min-surface-alt)] px-3.5 py-2.5"
                  >
                    <dt className="font-display text-xs font-bold uppercase tracking-wider text-[var(--min-link)]">
                      {s.label}
                    </dt>
                    <dd className="mt-0.5 text-xs font-semibold leading-relaxed text-[var(--min-muted)] sm:text-sm">
                      {s.detail}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        </Reveal>

        {/* 5. Strip Catatan Produk di Bagian Bawah */}
        <Reveal delay={200}>
          <footer className="min-card px-5 py-4 text-center">
            <p className="mx-auto max-w-3xl text-xs font-semibold leading-relaxed text-[var(--min-muted)] sm:text-sm">
              {PENGEMBANG_INFO.catatanFooter}
            </p>
          </footer>
        </Reveal>
      </main>
    </div>
  );
}
