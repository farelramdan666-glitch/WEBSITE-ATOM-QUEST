import { useRef, useState, type ReactNode } from "react";
import { ArrowLeft, BookOpen, Check, ChevronLeft, ChevronRight, Lock, Play, RotateCcw, Target } from "lucide-react";
import { AppShell, Bubble, Button, SectionCard, Typewriter } from "../components/ui";
import { Mascot } from "../components/art/Mascot";
import { Researcher } from "../components/art/Characters";
import { MateriVisual } from "../components/MateriVisual";
import { Tilt3D } from "../components/Tilt3D";
import { Reveal } from "../components/Reveal";
import { QuestionView } from "../components/QuestionView";
import { MATERI, getMateri, type Blok, type Materi as MateriType } from "../data/materi";
import { DIALOG_PENGANTAR } from "../data/dialogPengantar";
import { go } from "../core/router";
import { useApp, useUser } from "../core/store";
import { emitPetEvent } from "../core/petBus";
import { REWARD, getMateriDisplayState, materiDone } from "../core/gamification";
import { cn } from "../utils/cn";
import type { MateriStatus } from "../core/types";
import { AtomHotspot, TimelineWidget, WidgetFrame } from "../materi/widgets1";
import { KeperiodikanWidget, Materi3Widget, OrbitalWidget, ShellWidget } from "../materi/widgets2";
import { sfx } from "../core/audio";

const MAP_NODES = [
  { x: 14, y: 26 },
  { x: 50, y: 20 },
  { x: 84, y: 30 },
  { x: 78, y: 74 },
  { x: 46, y: 80 },
  { x: 16, y: 72 },
];

const STEPS = ["Pembuka", "Penjelasan", "Interaksi", "Contoh Soal", "Cek Pemahaman", "Rangkuman"];

function stepLabelForPos(pos: { step: number; bagian: number }): string {
  if (pos.step <= 1) return `Konsep ${pos.bagian + 1}`;
  if (pos.step === 2) return "Aktivitas Interaksi";
  if (pos.step === 3) return "Contoh Soal";
  if (pos.step === 4) return "Cek Pemahaman";
  return "Rangkuman";
}

function MateriFrame({
  id,
  judul,
  ringkas,
  badgeRight,
  children,
}: {
  id: number;
  judul: string;
  ringkas?: string;
  badgeRight?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-[1400px] space-y-5">
      {/* Breadcrumb sejajar container utama */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm font-semibold text-[var(--min-muted)]">
        <button
          type="button"
          onClick={() => {
            sfx("click");
            go("/home");
          }}
          className="cursor-pointer rounded px-1 py-0.5 hover:text-[var(--min-text)] hover:underline"
        >
          Beranda
        </button>
        <ChevronRight className="size-4 shrink-0 opacity-70" aria-hidden />
        <button
          type="button"
          onClick={() => {
            sfx("click");
            go("/materi");
          }}
          className="cursor-pointer rounded px-1 py-0.5 hover:text-[var(--min-text)] hover:underline"
        >
          Materi
        </button>
        <ChevronRight className="size-4 shrink-0 opacity-70" aria-hidden />
        <span className="font-bold text-[var(--min-text)]" aria-current="page">
          Materi {id}
        </span>
      </nav>

      {/* Header Materi Terpadu: identitas "MATERI X" + judul pokok + ringkasan sejajar simetris */}
      <header className="min-card flex flex-col gap-3.5 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex min-w-0 items-start gap-3.5 sm:items-center">
          <button
            type="button"
            onClick={() => {
              sfx("click");
              go("/materi");
            }}
            aria-label="Kembali ke Peta Materi"
            className="min-btn min-btn-secondary !size-11 !min-h-[44px] !min-w-[44px] shrink-0 !rounded-2xl !p-0"
          >
            <ArrowLeft className="size-5" aria-hidden />
          </button>
          <div className="min-w-0">
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full border border-[var(--min-border-strong)] bg-[var(--min-squircle-bg)] px-2.5 py-0.5 font-display text-[11px] font-extrabold uppercase tracking-wider text-[var(--min-squircle-fg)]">
                Materi {id} dari {MATERI.length}
              </span>
            </div>
            <h1
              data-page-title
              tabIndex={-1}
              className="font-display text-xl font-bold leading-snug text-[var(--min-text)] focus:outline-none sm:text-[26px]"
            >
              {judul}
            </h1>
            {ringkas && <p className="mt-0.5 text-xs font-semibold text-[var(--min-muted)] sm:text-sm">{ringkas}</p>}
          </div>
        </div>

        {badgeRight && <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">{badgeRight}</div>}
      </header>

      <div className="animate-page space-y-5">{children}</div>
    </div>
  );
}

function MateriWidget({ kunci }: { kunci: MateriType["interaksi"]["kunci"] }) {
  switch (kunci) {
    case "hotspot":
      return <AtomHotspot />;
    case "timeline":
      return <TimelineWidget />;
    case "materi3":
      return <Materi3Widget />;
    case "kulit":
      return <ShellWidget />;
    case "orbital":
      return <OrbitalWidget />;
    case "keperiodikan":
      return <KeperiodikanWidget />;
  }
}

export function MateriMenu() {
  const d = useUser();
  const { notify, kelasConfig } = useApp();
  const done = materiDone(d);

  return (
    <AppShell title="Peta Petualangan Materi" back="/home" wide>
      <div className="mb-4 flex items-center gap-3">
        <Mascot className="size-20 shrink-0 animate-breathe" interactive mood="happy" />
        <Bubble tail="left" className="flex-1 text-sm sm:text-base">
          {done === 6
            ? "Semua 6 materi selesai! Klik bab mana saja untuk membuka Materi Lengkap."
            : `Selesaikan 6 materi berurutan. Progresmu: ${done} / 6.`}
        </Bubble>
      </div>

      {/* Desktop / Tablet: Peta Petualangan 6 titik */}
      <div className="min-card relative hidden min-h-[430px] overflow-hidden p-6 md:block">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 size-full" aria-hidden>
          <path
            d="M 14 26 Q 32 14 50 20 T 84 30 Q 90 54 78 74 Q 62 84 46 80 Q 30 78 16 72"
            fill="none"
            stroke="var(--svg-track)"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M 14 26 Q 32 14 50 20 T 84 30 Q 90 54 78 74 Q 62 84 46 80 Q 30 78 16 72"
            fill="none"
            stroke="var(--min-primary)"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeDasharray="100"
            strokeDashoffset={Math.max(0, 100 - (done / 6) * 100)}
            pathLength={100}
            className="transition-all duration-700"
          />
        </svg>

        {MATERI.map((m, i) => {
          const closedByTeacher = Boolean(kelasConfig.materiTerbuka && !kelasConfig.materiTerbuka.includes(m.id));
          const displayState = getMateriDisplayState(d, m.id, closedByTeacher);
          const locked = displayState === "terkunci";
          const isDone = displayState === "selesai";
          const pos = MAP_NODES[i];
          const savedPos = d.progress.lastPos?.[m.id];
          const savedIdx = d.progress.lastBagian?.[m.id];
          const resumeText =
            savedPos && (savedPos.step > 0 || savedPos.bagian > 0)
              ? `Lanjut: ${stepLabelForPos(savedPos)}`
              : savedIdx !== undefined
                ? `Lanjut: Konsep ${savedIdx + 1}`
                : null;

          return (
            <div
              key={m.id}
              className="absolute z-10 -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
            >
              <Tilt3D maxDeg={10} scale={1.06}>
                <button
                  type="button"
                  onClick={() => {
                    if (locked) {
                      sfx("wrong");
                      notify("info", closedByTeacher ? `Materi ${m.id} sedang dikunci oleh gurumu.` : `Selesaikan Materi ${m.id - 1} dulu ya!`);
                    } else {
                      sfx("click");
                      go(`/materi/${m.id}`);
                    }
                  }}
                  aria-label={`Materi ${m.id}: ${m.judul}, status ${locked ? "terkunci" : isDone ? "selesai" : displayState === "sedang" ? "sedang berjalan" : "belum dimulai"}`}
                  className={cn("group flex w-44 cursor-pointer flex-col items-center text-center focus-visible:outline-gold", locked && "opacity-65")}
                >
                  <span
                    className={cn(
                      "min-node relative flex size-18 items-center justify-center rounded-full",
                      isDone
                        ? "min-node-done"
                        : !locked
                          ? "min-node-current"
                          : "min-node-locked is-locked"
                    )}
                  >
                    {isDone ? <Check className="size-8" strokeWidth={2.8} /> : locked ? <Lock className="size-7" /> : <Play className="ml-0.5 size-7 fill-current" />}
                    <span className="absolute -bottom-1 -right-1 flex size-6 items-center justify-center rounded-full border border-[var(--min-border-strong)] bg-[var(--min-surface)] font-display text-[11px] font-bold text-[var(--min-text)] shadow-xs">
                      {m.id}
                    </span>
                  </span>
                  <span className="mt-2 rounded-xl border border-[var(--min-border)] bg-[var(--min-surface)] px-2.5 py-1 font-display text-xs font-bold leading-tight text-[var(--min-text)] shadow-xs">
                    {m.judul}
                    {isDone && <span className="block text-[10px] text-[var(--text-success-soft)]">Materi Lengkap</span>}
                    {!isDone && !locked && resumeText && <span className="block text-[10px] text-[var(--min-link)]">{resumeText}</span>}
                  </span>
                </button>
              </Tilt3D>
            </div>
          );
        })}
      </div>

      {/* HP: Daftar kartu peta perjalanan */}
      <div className="grid gap-3 md:hidden">
        {MATERI.map((m) => {
          const closedByTeacher = Boolean(kelasConfig.materiTerbuka && !kelasConfig.materiTerbuka.includes(m.id));
          const displayState = getMateriDisplayState(d, m.id, closedByTeacher);
          const locked = displayState === "terkunci";
          const isDone = displayState === "selesai";
          const savedPos = d.progress.lastPos?.[m.id];
          const savedIdx = d.progress.lastBagian?.[m.id];
          const resumeLabel =
            savedPos && (savedPos.step > 0 || savedPos.bagian > 0)
              ? `Sedang berjalan · ${stepLabelForPos(savedPos)}`
              : savedIdx !== undefined
                ? `Sedang berjalan · Konsep ${savedIdx + 1}`
                : m.ringkas;

          return (
            <Reveal key={m.id} delay={Math.min(m.id - 1, 4) * 45}>
            <button
              type="button"
              onClick={() => {
                if (locked) {
                  sfx("wrong");
                  notify("info", closedByTeacher ? `Materi ${m.id} dikunci guru.` : `Selesaikan Materi ${m.id - 1} dulu!`);
                } else {
                  sfx("click");
                  go(`/materi/${m.id}`);
                }
              }}
              className={cn("min-card min-card-interactive flex min-h-[84px] w-full items-center gap-3.5 p-4 text-left", locked && "opacity-65")}
            >
              <span
                className={cn(
                  "min-node flex size-11 shrink-0 items-center justify-center rounded-full font-display font-bold",
                  isDone ? "min-node-done" : locked ? "min-node-locked is-locked" : "min-node-current"
                )}
              >
                {isDone ? <Check className="size-5" /> : locked ? <Lock className="size-4" /> : m.id}
              </span>
              <span className="flex-1">
                <span className="block font-display text-lg font-bold leading-tight text-[var(--text-main)]">{m.judul}</span>
                <span className="block text-xs font-semibold text-[var(--text-muted)]">
                  {isDone ? "Selesai · Materi Lengkap" : locked ? "Terkunci" : resumeLabel}
                </span>
              </span>
            </button>
            </Reveal>
          );
        })}
      </div>
    </AppShell>
  );
}

function BlokView({ b }: { b: Blok }) {
  if (b.t === "p") return <p>{b.s}</p>;
  if (b.t === "ul")
    return (
      <ul>
        {b.items.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
    );
  if (b.t === "info")
    return (
      <p className="rounded-2xl border-[1.5px] border-amber-300/70 bg-[var(--bg-warn-soft)] px-4 py-3 text-sm font-semibold text-[var(--text-warn-soft)] shadow-[0_2px_0_rgba(245,166,35,0.18)]">
        <strong className="mr-1">💡 Info:</strong>
        {b.s}
      </p>
    );
  return (
    <div className="scroll-thin mb-4 overflow-x-auto">
      <table className="table-atom">
        <thead>
          <tr>
            {b.head.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {b.rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j} className={j === 0 ? "font-bold" : ""}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Tampilan Materi Lengkap untuk materi yang sudah selesai (§6.1B) */
function MateriLengkapView({ m, id }: { m: MateriType; id: number }) {
  const { kelasConfig, notify } = useApp();
  const [practiceOpen, setPracticeOpen] = useState(false);
  const [ci, setCi] = useState(0);
  const [cekOk, setCekOk] = useState(0);
  const [round, setRound] = useState(0);
  const [donePractice, setDonePractice] = useState(false);

  const nextId = id + 1;
  const nextClosed = Boolean(kelasConfig.materiTerbuka && !kelasConfig.materiTerbuka.includes(nextId));

  const scrollToSection = (targetId: string) => {
    sfx("click");
    document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const openPractice = () => {
    sfx("click");
    setCi(0);
    setCekOk(0);
    setRound((r) => r + 1);
    setDonePractice(false);
    setPracticeOpen(true);
    window.setTimeout(() => {
      document.getElementById("bagian-latihan")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  return (
    <MateriFrame
      id={id}
      judul={m.judul}
      ringkas={m.ringkas}
      badgeRight={
        <>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--min-border)] bg-[var(--bg-success-soft)] px-3 py-1 font-display text-xs font-bold text-[var(--text-success-soft)]">
            <BookOpen className="size-3.5" aria-hidden /> Materi Lengkap
          </span>
          <Button size="sm" variant="secondary" onClick={openPractice}>
            <RotateCcw className="size-4" /> Latihan lagi
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        {/* Daftar Isi (§6.1B) */}
        <SectionCard>
          <nav aria-label="Daftar isi materi lengkap">
            <p className="mb-2.5 font-display text-xs font-bold uppercase tracking-wider text-[var(--min-muted)]">Daftar Isi</p>
            <div className="scroll-thin flex flex-wrap gap-2">
              {m.bagian.map((b, idx) => (
                <button
                  key={b.judul}
                  type="button"
                  onClick={() => scrollToSection(`konsep-${idx + 1}`)}
                  className="min-btn min-btn-secondary !min-h-[36px] !px-3 !py-1 !text-xs"
                >
                  {idx + 1}. {b.judul}
                </button>
              ))}
              <button
                type="button"
                onClick={() => scrollToSection("bagian-interaksi")}
                className="min-btn min-btn-secondary !min-h-[36px] !px-3 !py-1 !text-xs"
              >
                Interaksi
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("bagian-contoh")}
                className="min-btn min-btn-secondary !min-h-[36px] !px-3 !py-1 !text-xs"
              >
                Contoh Soal
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("bagian-rangkuman")}
                className="min-btn min-btn-secondary !min-h-[36px] !px-3 !py-1 !text-xs"
              >
                Rangkuman
              </button>
            </div>
          </nav>
        </SectionCard>

        {/* Seluruh konsep beserta visual interaktifnya */}
        {m.bagian.map((bag, idx) => (
          <section key={bag.judul} id={`konsep-${idx + 1}`} className="scroll-mt-24">
            <div className="grid items-stretch gap-5 md:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
              <div className="min-card flex min-w-0 flex-col items-center justify-center p-5 sm:p-6">
                <MateriVisual materiId={id} slideIndex={idx} />
              </div>
              <div className="min-card prose-atom min-w-0 p-5 text-[1.02rem] sm:p-7">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full border border-[var(--min-border)] bg-[var(--min-surface-alt)] px-3 py-1 font-display text-xs font-bold text-[var(--min-link)]">
                    Konsep {idx + 1} dari {m.bagian.length}
                  </span>
                </div>
                <h3 className="mb-3 font-display text-xl font-bold text-[var(--min-text)] sm:text-2xl">{bag.judul}</h3>
                {bag.isi.map((x, i) => (
                  <BlokView key={i} b={x} />
                ))}
              </div>
            </div>
          </section>
        ))}

        {/* Simulasi Interaktif */}
        <section id="bagian-interaksi" className="scroll-mt-24">
          <SectionCard>
            <WidgetFrame title={m.interaksi.judul} hint={m.interaksi.petunjuk}>
              <MateriWidget kunci={m.interaksi.kunci} />
            </WidgetFrame>
          </SectionCard>
        </section>

        {/* Contoh Soal Lengkap */}
        <section id="bagian-contoh" className="scroll-mt-24 space-y-4">
          {m.contoh.map((c, idx) => (
            <SectionCard key={idx} title={`Contoh Soal ${m.contoh.length > 1 ? idx + 1 : ""}`}>
              <p className="mb-3 text-lg font-semibold leading-relaxed text-[var(--text-main)]">{c.soal}</p>
              <ol className="space-y-2">
                {c.langkah.map((l, stepI) => (
                  <li key={stepI} className="flex gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface-soft)] px-4 py-3 text-[var(--text-main)]">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] font-display text-sm font-bold text-[var(--text-on-accent)]">
                      {stepI + 1}
                    </span>
                    <span>{l}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-3 rounded-2xl bg-[var(--bg-success-soft)] px-4 py-3 font-bold text-[var(--text-success-soft)]">
                ✓ Jawaban: {c.jawab}
              </p>
            </SectionCard>
          ))}
        </section>

        {/* Rangkuman */}
        <section id="bagian-rangkuman" className="scroll-mt-24">
          <SectionCard title="Rangkuman">
            <ul className="prose-atom">
              {m.rangkuman.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </SectionCard>
        </section>

        {/* Latihan Lagi (Opsional, tanpa XP tambahan dan tanpa menurunkan status) */}
        {practiceOpen && (
          <section id="bagian-latihan" className="scroll-mt-24">
            <SectionCard title="Latihan Lagi (Opsional · Tanpa XP Ganda)">
              {!donePractice ? (
                <QuestionView
                  key={`repeat-${round}-${ci}-${m.id}`}
                  soal={m.cek[ci]}
                  index={ci}
                  total={m.cek.length}
                  onResult={(ok) => {
                    if (ok) setCekOk((n) => n + 1);
                  }}
                  nextLabel={ci === m.cek.length - 1 ? "Lihat hasil latihan" : "Soal berikutnya"}
                  onNext={() => {
                    if (ci === m.cek.length - 1) setDonePractice(true);
                    else setCi((i) => i + 1);
                  }}
                />
              ) : (
                <div className="space-y-3 text-center">
                  <p className="font-display text-2xl font-bold text-[var(--text-main)]">
                    Latihan Selesai: Benar {cekOk} dari {m.cek.length}
                  </p>
                  <p className="text-sm font-semibold text-[var(--text-muted)]">
                    Status materimu tetap <strong>Selesai</strong> dan tidak ada XP tambahan pada latihan ulang.
                  </p>
                  <div className="flex flex-wrap justify-center gap-3">
                    <Button variant="secondary" onClick={openPractice}>
                      Ulangi latihan
                    </Button>
                    <Button variant="gold" onClick={() => setPracticeOpen(false)}>
                      Tutup latihan
                    </Button>
                  </div>
                </div>
              )}
            </SectionCard>
          </section>
        )}

        {/* Navigasi bawah */}
        <div className="flex flex-wrap justify-center gap-3 pb-4">
          <Button variant="secondary" onClick={() => go("/materi")}>
            Peta materi
          </Button>
          <Button variant="secondary" onClick={() => go(`/kuis/${id}`)}>
            Kuis Materi {id}
          </Button>
          {id < 6 ? (
            <Button
              variant="gold"
              onClick={() => {
                if (nextClosed) notify("info", `Materi ${nextId} sedang dikunci oleh gurumu.`);
                else go(`/materi/${nextId}`);
              }}
            >
              Lanjut ke Materi {nextId}
            </Button>
          ) : (
            <Button variant="gold" onClick={() => go("/kuis/akhir")}>
              Lanjut ke Evaluasi Akhir
            </Button>
          )}
        </div>
      </div>
    </MateriFrame>
  );
}

export function MateriDetail({ id }: { id: number }) {
  const m = getMateri(id)!;
  const dialog = DIALOG_PENGANTAR[id];
  const d = useUser();
  const { update, reward, notify, markMission, kelasConfig } = useApp();

  // Bekukan status awal saat halaman dibuka agar finishing di langkah 5 tetap menampilkan layar perayaan!
  const [initialDone] = useState(() => d.progress.materi[id] === "selesai");
  const [justCompleted, setJustCompleted] = useState(false);

  const savedPos = d.progress.lastPos?.[id];
  const savedBagian = d.progress.lastBagian?.[id];
  const resumeTarget =
    !initialDone && savedPos && (savedPos.step > 0 || savedPos.bagian > 0)
      ? { step: Math.min(5, Math.max(0, savedPos.step)), bagian: Math.min(m.bagian.length - 1, Math.max(0, savedPos.bagian)) }
      : !initialDone && savedBagian !== undefined
        ? { step: 1, bagian: Math.min(m.bagian.length - 1, Math.max(0, savedBagian)) }
        : null;

  const [resumePromptVisible, setResumePromptVisible] = useState<boolean>(() => Boolean(resumeTarget));
  const [step, setStep] = useState<number>(() => (resumeTarget ? resumeTarget.step : 0));
  const [maxStepReached, setMaxStepReached] = useState<number>(() => (resumeTarget ? resumeTarget.step : 0));
  const [bagianIdx, setBagianIdx] = useState<number>(() => (resumeTarget ? resumeTarget.bagian : 0));

  // State dialog bertahap (Poin 7)
  const [dialogIdx, setDialogIdx] = useState(0);
  const [typingDone, setTypingDone] = useState(false);

  const [langkah, setLangkah] = useState<number[]>(m.contoh.map(() => 0));
  const [ci, setCi] = useState(0);
  const [cekOk, setCekOk] = useState(0);
  const cekOkRef = useRef(0);
  const [cekRound, setCekRound] = useState(0);
  const [cekFinished, setCekFinished] = useState(false);
  const [cekPassed, setCekPassed] = useState(false);

  // Jika materi sudah selesai sebelumnya -> Materi Lengkap (§6.1B)
  if (initialDone && !justCompleted) {
    return <MateriLengkapView m={m} id={id} />;
  }

  const saveCheckpoint = (nextStep: number, nextBagian: number) => {
    if (justCompleted || initialDone) return;
    // §5: bila keluar di tengah Cek Pemahaman (step 4), simpan posisi step 4 (saat masuk lagi cek dimulai dari soal 1 tanpa hukuman)
    const persistedBagian = nextStep >= 4 ? m.bagian.length - 1 : nextBagian;
    update((x) => ({
      ...x,
      progress: {
        ...x.progress,
        lastPos: { ...(x.progress.lastPos ?? {}), [id]: { step: nextStep, bagian: persistedBagian } },
        lastBagian: { ...(x.progress.lastBagian ?? {}), [id]: persistedBagian },
      },
    }));
  };

  const resetToStart = () => {
    sfx("click");
    update((x) => {
      const lp = { ...(x.progress.lastPos ?? {}) };
      const lb = { ...(x.progress.lastBagian ?? {}) };
      delete lp[id];
      delete lb[id];
      return { ...x, progress: { ...x.progress, lastPos: lp, lastBagian: lb } };
    });
    setStep(0);
    setMaxStepReached(0);
    setBagianIdx(0);
    setDialogIdx(0);
    setTypingDone(false);
    setResumePromptVisible(false);
  };

  const selectBagian = (idx: number) => {
    const clamped = Math.max(0, Math.min(m.bagian.length - 1, idx));
    sfx("nav_switch");
    setBagianIdx(clamped);
    saveCheckpoint(1, clamped);
  };

  const onCek = (soalId: string, ok: boolean) => {
    if (!ok) return;
    cekOkRef.current += 1;
    setCekOk(cekOkRef.current);
    if (!d.progress.cekRewarded.includes(soalId)) {
      update((x) => ({ ...x, progress: { ...x.progress, cekRewarded: [...x.progress.cekRewarded, soalId] } }));
      reward(REWARD.cek.xp, REWARD.cek.coins);
    }
  };

  const finish = () => {
    if (justCompleted) return;
    update((x) => {
      const mat: Record<string, MateriStatus> = { ...x.progress.materi, [id]: "selesai" };
      if (id < 6) {
        const nxt = String(id + 1);
        if (mat[nxt] !== "selesai") mat[nxt] = "berjalan";
      }
      const lp = { ...(x.progress.lastPos ?? {}) };
      const lb = { ...(x.progress.lastBagian ?? {}) };
      delete lp[id];
      delete lb[id];
      return {
        ...x,
        progress: {
          ...x.progress,
          materi: mat,
          lastPos: lp,
          lastBagian: lb,
          materiCompletedAt: { ...(x.progress.materiCompletedAt ?? {}), [id]: Date.now() },
        },
      };
    });
    reward(REWARD.materi.xp, REWARD.materi.coins, `Materi ${id} selesai!`);
    sfx("materi_done");
    setJustCompleted(true);
  };

  const goStep = (n: number) => {
    sfx("nav_switch");
    if (n === 4) {
      // Mulai Cek Pemahaman selalu dari soal 1
      setCi(0);
      setCekOk(0);
      cekOkRef.current = 0;
      setCekFinished(false);
      setCekPassed(false);
    }
    if (n > maxStepReached) emitPetEvent("tahap");
    if (n >= 1) {
      markMission("concept");
      saveCheckpoint(n, bagianIdx);
    }
    setStep(n);
    setMaxStepReached((prev) => Math.max(prev, n));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const currentBagian = m.bagian[Math.min(bagianIdx, m.bagian.length - 1)];
  const currentBaris = dialog.baris[dialogIdx];
  const isLastDialog = dialogIdx === dialog.baris.length - 1;
  const nextId = id + 1;
  const nextClosed = Boolean(kelasConfig.materiTerbuka && !kelasConfig.materiTerbuka.includes(nextId));

  return (
    <MateriFrame id={id} judul={m.judul}>
      {/* Kartu lanjutkan posisi terakhir (§6.1A & Skenario 8) — sejajar penuh dengan header */}
      {resumePromptVisible && resumeTarget && !justCompleted ? (
        <div className="animate-page w-full">
          <div className="min-card flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
            <div className="space-y-1">
              <p className="font-display text-xs font-bold uppercase tracking-wider text-[var(--min-link)]">
                Progres Tersimpan
              </p>
              <h2 className="font-display text-lg font-bold text-[var(--min-text)] sm:text-xl">
                Lanjutkan belajarmu dari {stepLabelForPos(resumeTarget)}?
              </h2>
              {resumeTarget.step === 4 && (
                <p className="text-xs font-semibold text-[var(--min-muted)]">
                  Cek pemahaman dimulai dari soal pertama.
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  sfx("click");
                  setResumePromptVisible(false);
                }}
                className="min-btn min-btn-primary !min-h-[42px] !px-4 !text-sm"
              >
                Lanjutkan dari {stepLabelForPos(resumeTarget)} <ChevronRight className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx("ui_click");
                  resetToStart();
                }}
                className="min-btn min-btn-ghost !text-xs"
              >
                Mulai dari awal
              </button>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Stepper 6 Langkah (Desktop) + Progress bar ringkas (HP) — sejajar persis dengan header & konten */}
          <nav aria-label="Langkah materi" className="w-full">
            <div className="min-card hidden px-5 py-4 md:block">
              <div className="relative grid grid-cols-6 items-start">
                <div className="absolute left-[8.333%] right-[8.333%] top-3.5 h-1 rounded-full bg-[var(--min-border)]" aria-hidden>
                  <div
                    className="h-full rounded-full bg-[var(--min-primary)] transition-all duration-300 ease-out"
                    style={{ width: `${(step / (STEPS.length - 1)) * 100}%` }}
                  />
                </div>
                {STEPS.map((label, i) => {
                  const reachable = i <= maxStepReached;
                  const isDoneStep = i < step;
                  const isCurrent = i === step;
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => reachable && goStep(i)}
                      disabled={!reachable}
                      aria-current={isCurrent ? "step" : undefined}
                      className={cn(
                        "relative z-10 flex flex-col items-center gap-1.5 bg-transparent px-1 text-center transition-transform",
                        reachable ? "cursor-pointer hover:-translate-y-0.5" : "cursor-not-allowed opacity-55"
                      )}
                    >
                      <span
                        className={cn(
                          "flex size-7 items-center justify-center rounded-full text-xs font-bold transition-all",
                          isDoneStep
                            ? "bg-[var(--min-primary)] text-white shadow-[0_2px_0_var(--min-primary-edge)]"
                            : isCurrent
                              ? "scale-110 bg-[var(--min-gold)] text-[#09206d] shadow-[0_2px_0_var(--min-gold-edge)] ring-4 ring-[var(--min-gold)]/22"
                              : "border-[1.5px] border-[var(--min-border-strong)] bg-[var(--min-surface)] text-[var(--min-muted)]"
                        )}
                      >
                        {isDoneStep ? <Check className="size-3.5" strokeWidth={3} /> : i + 1}
                      </span>
                      <span className={cn("font-display text-xs font-bold leading-tight", isCurrent ? "text-[var(--min-text)]" : "text-[var(--min-muted)]")}>
                        {label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="min-card p-3.5 md:hidden">
              <div className="mb-1.5 flex items-center justify-between text-xs font-bold">
                <span className="text-[var(--min-text)]">
                  Tahap {step + 1}/{STEPS.length} · {STEPS[step]}
                </span>
                <span className="text-[var(--min-muted)]">{Math.round(((step + 1) / STEPS.length) * 100)}%</span>
              </div>
              <div className="min-progress">
                <div className="min-progress-fill is-gold" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
              </div>
            </div>
          </nav>

          {/* Step 0: Dialog pengantar bertahap (Poin 7) — sejajar penuh & proporsional */}
          {step === 0 && (
            <div className="animate-page w-full space-y-4">
              <div className="min-card flex flex-col items-center gap-6 p-5 sm:p-8 md:flex-row">
                <Tilt3D maxDeg={8} className="shrink-0">
                  {dialog.pembicara === "pet" ? (
                    <Mascot className="size-32 sm:size-44 md:size-48" interactive mood="happy" />
                  ) : (
                    <Researcher kind={d.profile.character} mood="happy" interactive className="h-40 w-auto sm:h-52" />
                  )}
                </Tilt3D>

                <div className="w-full min-w-0 flex-1 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[var(--min-muted)]">
                    <span className="rounded-full border border-[var(--min-border)] bg-[var(--min-surface-alt)] px-3 py-1 font-display text-[var(--min-text)]">
                      {currentBaris.tahap} · Dialog {dialogIdx + 1} dari {dialog.baris.length}
                    </span>
                    <div className="flex items-center gap-1.5" aria-label={`Posisi dialog ${dialogIdx + 1} dari ${dialog.baris.length}`}>
                      {dialog.baris.map((_, idx) => (
                        <span
                          key={idx}
                          className={cn(
                            "h-2.5 rounded-full transition-all duration-200",
                            idx === dialogIdx ? "w-6 bg-[var(--min-primary)]" : idx < dialogIdx ? "w-2.5 bg-mint" : "w-2.5 bg-[var(--min-border-strong)]"
                          )}
                        />
                      ))}
                    </div>
                  </div>

                  <div
                    key={dialogIdx}
                    className="bubble min-h-[84px] cursor-pointer text-base leading-relaxed sm:text-lg"
                    data-tail="left"
                    onClick={() => setTypingDone(true)}
                    title="Klik untuk mempercepat teks"
                  >
                    {typingDone ? (
                      <span>{currentBaris.teks}</span>
                    ) : (
                      <Typewriter text={currentBaris.teks} speed={14} onDone={() => setTypingDone(true)} />
                    )}
                  </div>

                  {isLastDialog && (
                    <div className="animate-pop rounded-2xl border border-[var(--min-border)] bg-[var(--min-surface-alt)] p-4">
                      <p className="flex items-center gap-2 font-display text-sm font-bold text-[var(--min-link)]">
                        <Target className="size-4 shrink-0" aria-hidden /> Tujuan materi ini:
                      </p>
                      <p className="mt-1 text-sm font-semibold text-[var(--min-text)]">{dialog.tujuan}</p>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    {!typingDone ? (
                      <button
                        type="button"
                        onClick={() => {
                          sfx("ui_click");
                          setTypingDone(true);
                        }}
                        className="cursor-pointer text-xs font-bold text-[var(--min-link)] underline"
                      >
                        Tampilkan teks penuh
                      </button>
                    ) : (
                      <span />
                    )}

                    {!isLastDialog ? (
                      <Button
                        variant="primary"
                        onClick={() => {
                          setTypingDone(false);
                          setDialogIdx((i) => Math.min(dialog.baris.length - 1, i + 1));
                        }}
                      >
                        Lanjut <ChevronRight className="size-5" />
                      </Button>
                    ) : (
                      <Button variant="gold" size="lg" onClick={() => goStep(1)}>
                        {dialog.tombolMulai} <ChevronRight className="size-5" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 1: Penjelasan (2 kolom seimbang, tanpa progres dobel) */}
          {step === 1 && (
            <div className="animate-page w-full space-y-4">
              <div className="grid items-stretch gap-5 md:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
                <div className="min-card flex min-w-0 flex-col items-center justify-center p-5 sm:p-6">
                  <MateriVisual materiId={id} slideIndex={bagianIdx} />
                </div>

                <div className="min-card prose-atom flex min-w-0 flex-col justify-between p-5 text-[1.03rem] sm:p-7">
                  <div>
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <h2 className="font-display text-2xl font-bold text-[var(--min-text)]">{currentBagian.judul}</h2>
                      {m.bagian.length > 1 && (
                        <span className="rounded-full bg-[var(--min-surface-alt)] px-3 py-1 font-display text-xs font-bold text-[var(--min-muted)]">
                          Konsep {bagianIdx + 1}/{m.bagian.length}
                        </span>
                      )}
                    </div>
                    {currentBagian.isi.map((x, i) => (
                      <BlokView key={i} b={x} />
                    ))}
                  </div>
                  {m.bagian.length > 1 && (
                    <div className="mt-5 flex items-center justify-between gap-2 border-t border-[var(--min-border)] pt-4">
                      <button
                        type="button"
                        disabled={bagianIdx === 0}
                        onClick={() => selectBagian(bagianIdx - 1)}
                        className="min-btn min-btn-secondary !min-h-[40px] !px-4 !text-sm"
                      >
                        <ChevronLeft className="size-4" /> Sebelumnya
                      </button>
                      {bagianIdx < m.bagian.length - 1 ? (
                        <button
                          type="button"
                          onClick={() => selectBagian(bagianIdx + 1)}
                          className="min-btn min-btn-primary !min-h-[40px] !px-4 !text-sm"
                        >
                          Konsep berikutnya <ChevronRight className="size-4" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => goStep(2)}
                          className="min-btn min-btn-gold !min-h-[40px] !px-4 !text-sm"
                        >
                          Coba berinteraksi <ChevronRight className="size-4" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {m.bagian.length === 1 && (
                <div className="text-center">
                  <button type="button" onClick={() => goStep(2)} className="min-btn min-btn-gold">
                    Coba berinteraksi
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Step 2: Interaksi */}
          {step === 2 && (
            <div className="animate-page space-y-4">
              <SectionCard>
                <WidgetFrame title={m.interaksi.judul} hint={m.interaksi.petunjuk}>
                  <MateriWidget kunci={m.interaksi.kunci} />
                </WidgetFrame>
              </SectionCard>
              <div className="text-center">
                <Button variant="gold" size="lg" onClick={() => goStep(3)}>
                  Lihat contoh soal
                </Button>
              </div>
            </div>
          )}

          {/* Step 3: Contoh Soal */}
          {step === 3 && (
            <div className="animate-page space-y-4">
              {m.contoh.map((c, ci2) => (
                <SectionCard key={ci2} title={`Contoh soal ${m.contoh.length > 1 ? ci2 + 1 : ""}`}>
                  <p className="mb-3 text-lg font-semibold leading-relaxed text-[var(--text-main)]">{c.soal}</p>
                  <ol className="space-y-2">
                    {c.langkah.slice(0, langkah[ci2]).map((l, i) => (
                      <li key={i} className="animate-pop flex gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface-soft)] px-4 py-3 text-[var(--text-main)]">
                        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] font-display text-sm font-bold text-[var(--text-on-accent)]">
                          {i + 1}
                        </span>
                        <span>{l}</span>
                      </li>
                    ))}
                  </ol>
                  {langkah[ci2] < c.langkah.length ? (
                    <Button className="mt-3" onClick={() => setLangkah((a) => a.map((v, i) => (i === ci2 ? v + 1 : v)))}>
                      {langkah[ci2] === 0 ? "Tampilkan langkah pertama" : "Langkah berikutnya"}
                    </Button>
                  ) : (
                    <p className="animate-pop mt-3 rounded-2xl bg-[var(--bg-success-soft)] px-4 py-3 font-bold text-[var(--text-success-soft)]">
                      ✓ Jawaban: {c.jawab}
                    </p>
                  )}
                </SectionCard>
              ))}
              <div className="text-center">
                <Button variant="gold" size="lg" onClick={() => goStep(4)}>
                  Cek pemahaman
                </Button>
              </div>
            </div>
          )}

          {/* Step 4: Cek Pemahaman */}
          {step === 4 && (
            <SectionCard title="Cek Pemahaman (3 soal)">
              {!cekFinished ? (
                <QuestionView
                  key={`${ci}-${cekRound}-${m.id}`}
                  soal={m.cek[ci]}
                  index={ci}
                  total={m.cek.length}
                  onResult={(ok) => onCek(m.cek[ci].id, ok)}
                  nextLabel={ci === m.cek.length - 1 ? "Lihat hasil" : "Soal berikutnya"}
                  onNext={() => {
                    if (ci === m.cek.length - 1) {
                      const passed = cekOkRef.current >= 2;
                      setCekFinished(true);
                      setCekPassed(passed);
                      if (!passed) notify("info", "Belum cukup. Baca lagi lalu coba ulang, ya!");
                    } else {
                      setCi((i) => i + 1);
                    }
                  }}
                />
              ) : (
                <div className="space-y-3 text-center">
                  <div className="text-6xl" aria-hidden>
                    {cekPassed ? "🎉" : "📖"}
                  </div>
                  <p className="font-display text-2xl font-bold text-[var(--text-main)]">
                    Benar {cekOk} dari {m.cek.length}
                  </p>
                  <p className="text-[var(--text-muted)]">
                    {cekPassed ? "Mantap! Kamu siap ke rangkuman." : "Kamu perlu minimal 2 jawaban benar. Yuk baca penjelasan lagi, lalu coba lagi!"}
                  </p>
                  {cekPassed ? (
                    <Button variant="gold" size="lg" onClick={() => goStep(5)}>
                      Lanjut ke rangkuman
                    </Button>
                  ) : (
                    <div className="flex flex-wrap justify-center gap-3">
                      <Button variant="secondary" onClick={() => goStep(1)}>
                        Baca ulang materi
                      </Button>
                      <Button
                        onClick={() => {
                          setCi(0);
                          setCekOk(0);
                          cekOkRef.current = 0;
                          setCekRound((r) => r + 1);
                          setCekFinished(false);
                        }}
                      >
                        Ulangi cek
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </SectionCard>
          )}

          {/* Step 5: Rangkuman & Penutup (§6.3) */}
          {step === 5 && (
            <SectionCard title="Rangkuman">
              <ul className="prose-atom">
                {m.rangkuman.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
              <div className="mt-5 border-t border-[var(--min-border)] pt-4 text-center">
                {!justCompleted ? (
                  <Button variant="gold" size="lg" onClick={finish}>
                    Selesai
                  </Button>
                ) : (
                  <div className="space-y-3">
                    <p className="animate-pop rounded-2xl bg-[var(--bg-success-soft)] p-3 font-display text-lg font-bold text-[var(--text-success-soft)]">
                      🎉 Materi {id} selesai! {id < 6 ? `Materi ${id + 1} sudah terbuka.` : "Semua materi tuntas. Evaluasi Akhir terbuka!"}
                    </p>
                    <div className="flex flex-wrap justify-center gap-3">
                      <Button variant="secondary" onClick={() => go("/materi")}>
                        Peta materi
                      </Button>
                      <Button variant="secondary" onClick={() => go(`/kuis/${id}`)}>
                        Kerjakan kuis bab ini
                      </Button>
                      {id < 6 ? (
                        <Button
                          variant="gold"
                          onClick={() => {
                            if (nextClosed) notify("info", `Materi ${nextId} sedang dikunci oleh gurumu.`);
                            else go(`/materi/${nextId}`);
                          }}
                        >
                          Lanjut ke Materi {nextId} <ChevronRight className="size-4" />
                        </Button>
                      ) : (
                        <Button variant="gold" onClick={() => go("/kuis/akhir")}>
                          Lanjut ke Evaluasi Akhir <ChevronRight className="size-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </SectionCard>
          )}
        </>
      )}
    </MateriFrame>
  );
}
