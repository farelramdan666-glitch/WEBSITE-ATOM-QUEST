import { ArrowLeft, Code2, Cpu, GraduationCap, Mail, ShieldAlert, Sparkles, Users } from "lucide-react";
import { AtomLogo } from "../components/art/AtomLogo";
import { MinimalAtomicBg } from "../components/art/MinimalAtomicBg";
import { Reveal } from "../components/Reveal";
import { Button, MuteButton, ThemeToggleButton } from "../components/ui";
import { go } from "../core/router";
import { useApp } from "../core/store";
import { PENGEMBANG_INFO } from "../data/pengembang";

export function PengembangPage() {
  const { accessStage } = useApp();
  const dosen = PENGEMBANG_INFO.identitasAkademik.dosenPengampu.trim();
  const emailKontak = PENGEMBANG_INFO.kontak.email.trim();

  return (
    <div className="relative min-h-screen text-[var(--min-text)]">
      <MinimalAtomicBg variant="home" />
      <header className="sticky top-0 z-20 border-b border-[var(--min-border)] bg-[var(--nav-bg)] backdrop-blur-md">
        <div className="mx-auto flex h-[64px] max-w-[1180px] items-center justify-between gap-3 px-4 sm:px-6">
          <Button variant="secondary" size="sm" onClick={() => go(accessStage === "siap" ? "/home" : "/")}>
            <ArrowLeft className="size-4" /> Kembali
          </Button>
          <span className="font-display text-base font-bold text-[var(--min-text)] sm:text-lg">Tentang</span>
          <div className="flex items-center gap-2">
            <ThemeToggleButton className="!size-[40px] !min-h-[40px] !min-w-[40px]" />
            <MuteButton className="!size-[40px] !min-h-[40px] !min-w-[40px]" />
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-[1040px] space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        {/* Identitas Proyek */}
        <Reveal>
          <section className="hero-card grid items-center gap-5 p-6 sm:p-8 md:grid-cols-[1fr_auto]">
            <div className="relative z-10 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="chip text-xs">{PENGEMBANG_INFO.versi}</span>
                <span className="text-xs font-bold text-[var(--text-muted)]">Pembaruan: {PENGEMBANG_INFO.tanggalPembaruan}</span>
              </div>
              <h1 className="font-display text-2xl font-bold text-[var(--text-main)] sm:text-4xl">{PENGEMBANG_INFO.namaProyek}</h1>
              <p className="text-sm font-semibold text-[var(--text-muted)] sm:text-base">{PENGEMBANG_INFO.tagline}</p>
              <p className="text-sm font-semibold text-[var(--text-muted)]">{PENGEMBANG_INFO.tujuanSingkat}</p>
            </div>
            <div className="relative z-10 flex justify-center">
              <AtomLogo size={135} />
            </div>
          </section>
        </Reveal>

        {/* Identitas Akademik & Sasaran */}
        <Reveal delay={60}>
          <section className="grid gap-4 md:grid-cols-2">
            <div className="glass-soft p-5">
              <h2 className="mb-2 flex items-center gap-2 font-display text-lg font-bold text-[var(--text-main)]">
                <GraduationCap className="size-5 text-[var(--accent)]" aria-hidden /> Identitas Pengembangan
              </h2>
              <dl className="space-y-1.5 text-sm">
                <div>
                  <dt className="text-xs font-bold uppercase text-[var(--text-muted)]">Program Studi</dt>
                  <dd className="font-bold text-[var(--text-main)]">
                    {PENGEMBANG_INFO.identitasAkademik.prodi}, {PENGEMBANG_INFO.identitasAkademik.fakultas}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-bold uppercase text-[var(--text-muted)]">Mata Kuliah</dt>
                  <dd className="font-bold text-[var(--text-main)]">{PENGEMBANG_INFO.identitasAkademik.mataKuliah}</dd>
                </div>
                {dosen && (
                  <div>
                    <dt className="text-xs font-bold uppercase text-[var(--text-muted)]">Dosen Pengampu</dt>
                    <dd className="font-bold text-[var(--text-main)]">{dosen}</dd>
                  </div>
                )}
              </dl>
            </div>

            <div className="glass-soft p-5">
              <h2 className="mb-2 flex items-center gap-2 font-display text-lg font-bold text-[var(--text-main)]">
                <Sparkles className="size-5 text-[var(--accent-gold)]" aria-hidden /> Sasaran Pembelajaran
              </h2>
              <p className="text-sm font-bold text-[var(--text-main)]">{PENGEMBANG_INFO.sasaranPengguna}</p>
              <p className="mt-1 text-xs font-semibold text-[var(--text-muted)]">{PENGEMBANG_INFO.kontak.institusi}</p>
              {emailKontak && (
                <div className="mt-3 flex items-center gap-2.5 rounded-xl border border-[var(--line)] bg-[var(--surface-soft)] p-3 text-sm">
                  <Mail className="size-4 shrink-0 text-[var(--accent)]" aria-hidden />
                  <p className="font-bold text-[var(--text-main)]">{emailKontak}</p>
                </div>
              )}
            </div>
          </section>
        </Reveal>

        {/* Daftar Mahasiswa S1 Teknologi Pendidikan — PSDKU Kampus 5 Magetan (urut NIM) */}
        <Reveal delay={120}>
          <section className="glass-soft p-5 sm:p-6">
            <h2 className="mb-4 flex items-center gap-2 font-display text-xl font-bold text-[var(--text-main)]">
              <Users className="size-5 text-[var(--accent)]" aria-hidden /> Tim Pengembang
            </h2>
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {PENGEMBANG_INFO.anggota.map((a, idx) => (
                <div
                  key={a.nim}
                  className="flex flex-col rounded-2xl border border-[var(--line)] bg-[var(--surface-soft)] p-4 text-left"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-[var(--navy-ink)] bg-[var(--surface)] font-display text-base font-bold text-[var(--accent)]">
                      {idx + 1}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-bold text-[var(--text-main)] sm:text-base">{a.nama}</p>
                      <p className="text-xs font-bold text-[var(--accent)]">NIM {a.nim}</p>
                    </div>
                  </div>
                  <p className="mt-2.5 flex items-center gap-1.5 break-all text-xs font-semibold text-[var(--text-muted)]">
                    <Mail className="size-3.5 shrink-0 text-[var(--accent)]" aria-hidden />
                    <span>{a.email}</span>
                  </p>
                  <p className="mt-2 border-t border-[var(--line)] pt-2 text-xs font-semibold leading-relaxed text-[var(--text-muted)]">
                    {a.peran}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </Reveal>

        {/* Teknologi & Sumber Aset */}
        <Reveal delay={180}>
          <section className="grid gap-4 md:grid-cols-2">
            <div className="glass-soft p-5">
              <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-bold text-[var(--text-main)]">
                <Cpu className="size-5 text-[var(--accent)]" aria-hidden /> Teknologi
              </h2>
              <ul className="space-y-1.5 text-sm font-semibold text-[var(--text-main)]">
                {PENGEMBANG_INFO.teknologi.map((t) => (
                  <li key={t} className="flex items-center gap-2">
                    <Code2 className="size-4 shrink-0 text-[var(--accent)]" aria-hidden />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="glass-soft p-5">
              <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-bold text-[var(--text-main)]">
                <ShieldAlert className="size-5 text-[var(--accent-gold)]" aria-hidden /> Sumber Aset
              </h2>
              <ul className="list-disc space-y-1.5 pl-5 text-sm font-semibold text-[var(--text-muted)]">
                {PENGEMBANG_INFO.sumberAsetDanLisensi.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          </section>
        </Reveal>
      </main>
    </div>
  );
}
