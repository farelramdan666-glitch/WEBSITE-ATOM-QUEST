import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowRight, BookOpen, Check, ClipboardCheck, FlaskConical, Gamepad2, Lightbulb, Lock, Sparkles } from "lucide-react";
import { Researcher } from "../components/art/Characters";
import { PetSprite, type PetPose } from "../components/PetSprite";
import { Reveal } from "../components/Reveal";
import { go } from "../core/router";
import { useApp, useUser } from "../core/store";
import { getMateriDisplayState, materiDone, petMood, petStage, STAGE_NAME } from "../core/gamification";
import { usePetInteract, type PetInteractResult } from "../core/usePetInteract";
import { LENCANA } from "../data/lencana";
import { MATERI } from "../data/materi";
import { setBgmTrack, sfx } from "../core/audio";
import { cn } from "../utils/cn";

export { SettingsModal } from "../components/ui";

const INFO_UNIK_KIMIA = [
  "Lebih dari 99,99% volume atom sebenarnya adalah ruang kosong di sekitar inti.",
  "Warna kembang api berasal dari loncatan elektron logam saat kembali ke tingkat energi rendah.",
  "Karbon-14 adalah isotop radioaktif yang dipakai ilmuwan untuk mengukur usia fosil.",
  "Gas mulia (Golongan VIIIA) sangat stabil karena kulit elektron terluarnya sudah penuh.",
  "Massa 1 proton hampir 1.836 kali lebih berat daripada massa 1 elektron.",
];

export function HomePage() {
  const d = useUser();
  const { kelasConfig, catatanGuru, notify, gamifikasiOn, dailyMission } = useApp();

  const [tipIdx, setTipIdx] = useState(0);
  const [factIdx, setFactIdx] = useState(() => new Date().getDate() % INFO_UNIK_KIMIA.length);
  const [petHop, setPetHop] = useState(false);
  const [heroPose, setHeroPose] = useState<PetPose | null>(null);
  const [heroSpeech, setHeroSpeech] = useState<{ id: number; text: string; delta?: string } | null>(null);
  const [heroHearts, setHeroHearts] = useState<number | null>(null);

  const stage = petStage(d);
  const hungry = stage > 0 && d.pet.hunger < 30;
  const done = materiDone(d);
  const labDone = Object.values(d.progress.lab).filter(Boolean).length;
  const kuisLulus = Object.values(d.progress.kuis).filter((k) => k.lulus).length;
  const kuisTerkunci = d.progress.materi["1"] !== "selesai";

  const nextMateri =
    MATERI.find(
      (m) =>
        d.progress.materi[m.id] === "berjalan" &&
        (!kelasConfig.materiTerbuka || kelasConfig.materiTerbuka.includes(m.id))
    ) ??
    MATERI.find(
      (m) =>
        d.progress.materi[m.id] !== "selesai" &&
        (!kelasConfig.materiTerbuka || kelasConfig.materiTerbuka.includes(m.id))
    ) ??
    null;

  const tips = useMemo(() => {
    const t: string[] = [];
    if (stage === 0) t.push("Ketuk telurku 3 kali, ya!");
    if (catatanGuru) t.push(`Pesan gurumu: "${catatanGuru}"`);
    if (kelasConfig.pengumuman) t.push(`Pengumuman: ${kelasConfig.pengumuman}`);
    if (stage > 0 && d.pet.hunger < 45) t.push(`${d.pet.name} lapar. Mampir ke Pet, yuk!`);
    if (nextMateri) t.push(`Ayo lanjut Materi ${nextMateri.id}: ${nextMateri.judul}!`);
    if (done === 6 && !d.progress.kuis["akhir"]?.lulus) t.push("Semua materi selesai! Saatnya Evaluasi Akhir!");
    t.push("Tahukah kamu? Atom sebagian besar adalah ruang kosong!");
    return t;
  }, [stage, catatanGuru, kelasConfig.pengumuman, d.pet.hunger, d.pet.name, nextMateri, done, d.progress.kuis]);

  useEffect(() => {
    const t = window.setInterval(() => setTipIdx((i) => i + 1), 8500);
    return () => window.clearInterval(t);
  }, []);

  const onHeroInteract = useCallback((r: PetInteractResult) => {
    const id = Date.now();
    setPetHop(true);
    setHeroPose(r.pose);
    setHeroSpeech({ id, text: r.speech, delta: r.delta });
    if (r.kind === "petting" || r.kind === "tickle") {
      setHeroHearts(id);
      window.setTimeout(() => setHeroHearts((cur) => (cur === id ? null : cur)), 1300);
    }
    window.setTimeout(() => setPetHop(false), 520);
    window.setTimeout(() => setHeroPose((cur) => (cur === r.pose ? null : cur)), 2000);
    window.setTimeout(() => setHeroSpeech((cur) => (cur?.id === id ? null : cur)), 3200);
  }, []);

  const { startPress, cancelLongPress, handleTap } = usePetInteract(onHeroInteract);

  const tip = heroSpeech?.text ?? tips[tipIdx % tips.length];

  const heroSubtitle =
    done === 0
      ? `Mulai dari Materi 1: ${MATERI[0].judul}.`
      : nextMateri
        ? `Lanjut Materi ${nextMateri.id}: ${nextMateri.judul}.`
        : "Semua materi selesai. Siap Evaluasi Akhir.";

  const missions = [
    { done: dailyMission.concept, title: "Baca 1 konsep", sub: "Materi mana saja", xp: 10 },
    { done: dailyMission.lab, title: "Selesaikan eksperimen", sub: "Coba Lab virtual", xp: 20 },
    { done: dailyMission.game, title: "Mainkan 1 game", sub: "Selesaikan 1 ronde", xp: 15 },
  ];

  return (
    <div className="animate-page space-y-5">
      <h1 data-page-title tabIndex={-1} className="sr-only focus:outline-none">
        Beranda Atom Quest
      </h1>

      {/* 1. HERO BERANDA (proporsional untuk laptop 13-15" & stack lega di HP) */}
      <section aria-label="Ringkasan petualangan" className="hero-card grid min-h-[275px] items-center lg:min-h-[300px] lg:grid-cols-[1.12fr_0.95fr]">
        <div className="relative z-10 px-5 pt-5 pb-2 min-[720px]:px-8 min-[720px]:py-6">
          <span className="mb-2.5 inline-block rounded-full border-[1.5px] border-[var(--min-border-strong)] bg-[var(--min-surface)] px-3.5 py-1 font-display text-xs font-bold uppercase tracking-wider text-[var(--min-link)] shadow-xs">
            {gamifikasiOn ? (stage === 0 ? "Petmu menunggu" : "Lanjutkan petualangan") : "Struktur Atom · Kelas X"}
          </span>

          <h2 className="font-display text-[28px] leading-[1.1] font-bold text-[var(--text-main)] sm:text-[36px] lg:text-[40px]">
            Hei, {d.profile.name}!<br />
            {gamifikasiOn && stage === 0 ? "Ada telur untukmu!" : "Siap jelajahi atom?"}
          </h2>

          <p className="mt-2.5 max-w-[460px] text-[15px] font-semibold text-[var(--text-muted)] sm:text-base">{heroSubtitle}</p>

          {(catatanGuru || kelasConfig.pengumuman) && (
            <div className="mt-2.5 max-w-[460px] rounded-2xl border border-[var(--min-border)] bg-[var(--surface)]/92 px-3.5 py-2 text-sm font-semibold text-[var(--text-main)]">
              {catatanGuru && <p className="m-0">💬 Guru: {catatanGuru}</p>}
              {kelasConfig.pengumuman && <p className="m-0">📢 {kelasConfig.pengumuman}</p>}
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                sfx("nav_switch");
                if (nextMateri) {
                  setBgmTrack("materi");
                  go(`/materi/${nextMateri.id}`);
                } else {
                  go("/kuis/akhir");
                }
              }}
              className="min-btn min-btn-primary !min-h-[46px] !px-5"
            >
              <span>{done === 0 ? "Mulai Belajar" : nextMateri ? "Lanjutkan Belajar" : "Evaluasi Akhir"}</span>
              <ArrowRight className="size-5" aria-hidden />
            </button>

            <button
              type="button"
              onClick={() => {
                sfx("click");
                document.getElementById("peta-materi")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="min-btn min-btn-secondary !min-h-[46px] !px-4"
            >
              Lihat peta materi
            </button>
          </div>
        </div>

        {/* Karakter & Pet / Telur dalam formasi trainer + partner rapat di depan lantai */}
        <div className="relative z-10 flex min-h-[235px] items-end justify-center px-4 pb-4 pt-10 sm:min-h-[268px] sm:pb-5 lg:min-h-[296px] lg:pb-5">
          {gamifikasiOn && (
            <div
              key={tip}
              className="animate-pop absolute right-3 top-3 z-20 max-w-[190px] rounded-2xl border-[1.5px] border-[var(--min-border-strong)] bg-[var(--bubble-fill)] px-3 py-1.5 text-center font-display text-xs font-bold leading-snug text-[var(--min-text)] shadow-[var(--min-shadow)] sm:right-6 sm:top-4 sm:max-w-[235px] sm:text-sm"
            >
              {tip}
              {heroSpeech?.delta && (
                <span className="ml-1 inline-block rounded-full bg-[var(--min-gold)] px-1.5 py-0.5 text-[10px] font-extrabold text-[var(--min-gold-text)]">
                  {heroSpeech.delta}
                </span>
              )}
            </div>
          )}

          <div className="relative z-10 flex items-end justify-center pb-1">
            <div className="relative z-10 h-[176px] w-[124px] shrink-0 translate-y-[5px] sm:h-[234px] sm:w-[164px] lg:h-[262px] lg:w-[184px]">
              <Researcher
                kind={d.profile.character}
                mood="happy"
                interactive
                groundShadow
                idleOffsetMs={300}
                idleIntensity="normal"
                className="size-full"
              />
            </div>

            {gamifikasiOn && (
              <button
                type="button"
                onClick={handleTap}
                onPointerDown={startPress}
                onPointerUp={cancelLongPress}
                onPointerLeave={cancelLongPress}
                onPointerCancel={cancelLongPress}
                aria-label={`${d.pet.name}, ketuk atau tahan untuk mengelus (${STAGE_NAME[stage]})`}
                className="group relative z-20 -ml-6 shrink-0 cursor-pointer select-none border-0 bg-transparent p-0 focus-visible:outline-royal sm:-ml-7"
              >
                {(heroHearts !== null || petHop) && (
                  <div key={heroHearts ?? "hop"} className="pointer-events-none absolute inset-x-0 -top-6 z-20 flex justify-center gap-1" aria-hidden>
                    <span className="animate-emote text-xl text-[#ff5d7a]">{heroHearts !== null ? "❤️" : "✨"}</span>
                    <span className="animate-emote text-base text-[var(--min-gold)]" style={{ animationDelay: "100ms" }}>
                      ★
                    </span>
                  </div>
                )}
                {/* Ground contact shadow menempel tepat di bawah telapak pet tanpa celah */}
                <span
                  aria-hidden
                  className={cn(
                    "pointer-events-none absolute inset-x-[12%] bottom-[6px] z-0 h-3 rounded-full blur-[1.5px] transition-all duration-200",
                    petHop ? "scale-x-75 opacity-35" : "scale-x-100 opacity-95"
                  )}
                  style={{
                    background:
                      "radial-gradient(closest-side, rgba(9, 32, 109, 0.34), rgba(9, 32, 109, 0.12) 60%, transparent 100%)",
                  }}
                />
                <div
                  className={cn(
                    "relative z-10 transition-transform",
                    stage === 0 ? "h-[92px] w-[78px] sm:h-[108px] sm:w-[92px] lg:h-[118px] lg:w-[100px]" : "h-[98px] w-[98px] sm:h-[118px] sm:w-[118px] lg:h-[132px] lg:w-[132px]",
                    petHop && "animate-hop"
                  )}
                >
                  <PetSprite
                    type={d.pet.type}
                    stage={stage}
                    pose={heroPose ?? (hungry ? "sad" : "cheer")}
                    equipped={d.pet.equipped}
                    tired={hungry && petMood(d) !== "happy"}
                    idleOffsetMs={1100}
                    idleIntensity="normal"
                    className="size-full"
                    label={d.pet.name}
                  />
                </div>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 1.5 WIDGET INFO UMUM: Lanjut Materi & Info Unik Kimia (seragam glass/slate-blue) */}
      <section aria-label="Info umum pembelajaran" className="grid gap-4 md:grid-cols-2">
        <div className="min-card flex min-w-0 items-center justify-between gap-3.5 p-4 sm:p-5">
          <div className="flex min-w-0 items-center gap-3.5">
            <span className="min-icon-box size-11 shrink-0">
              <BookOpen className="size-5" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="font-display text-xs font-bold uppercase tracking-wider text-[var(--min-link)]">
                {nextMateri ? `Lanjut Materi ${nextMateri.id}` : "Semua Materi Selesai"}
              </p>
              <h3 className="truncate font-display text-base font-bold text-[var(--min-text)] sm:text-lg">
                {nextMateri ? nextMateri.judul : "Siap Evaluasi Akhir"}
              </h3>
              <p className="truncate text-xs font-semibold text-[var(--min-muted)]">
                {done}/6 materi tuntas · Struktur Atom
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              sfx("nav_switch");
              if (nextMateri) {
                setBgmTrack("materi");
                go(`/materi/${nextMateri.id}`);
              } else {
                go("/kuis/akhir");
              }
            }}
            className="min-btn min-btn-primary !min-h-[42px] shrink-0 !px-3.5 !text-xs sm:!px-4 sm:!text-sm"
          >
            <span>{nextMateri ? `Materi ${nextMateri.id}` : "Evaluasi"}</span>
            <ArrowRight className="size-4" aria-hidden />
          </button>
        </div>

        <div className="min-card flex min-w-0 items-center justify-between gap-3.5 p-4 sm:p-5">
          <div className="flex min-w-0 items-start gap-3.5">
            <span className="min-icon-box is-gold mt-0.5 size-11 shrink-0">
              <Lightbulb className="size-5" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="font-display text-xs font-bold uppercase tracking-wider text-[var(--min-link)]">
                Info Unik · Kimia X
              </p>
              <p className="mt-0.5 line-clamp-2 text-xs font-semibold leading-relaxed text-[var(--min-text)] sm:text-sm">
                {INFO_UNIK_KIMIA[factIdx]}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              sfx("ui_click");
              setFactIdx((i) => (i + 1) % INFO_UNIK_KIMIA.length);
            }}
            aria-label="Lihat info unik berikutnya"
            className="min-btn min-btn-secondary !min-h-[38px] shrink-0 !px-3 !text-xs"
          >
            Lainnya
          </button>
        </div>
      </section>

      {/* 2. GRID UTAMA: Peta + Fitur (Kiri), Misi + Lencana (Kanan jika gamifikasi aktif) */}
      <Reveal>
        <div className={cn("grid gap-5", gamifikasiOn && "lg:grid-cols-[1fr_320px]")}>
        <div className="min-w-0 space-y-5">
          {/* Peta Petualangan 6 Materi */}
          <section id="peta-materi" className="min-card p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-[22px] font-bold text-[var(--min-text)]">Peta Petualangan</h2>
                <p className="text-sm font-semibold text-[var(--min-muted)]">{done} dari 6 materi selesai</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  sfx("click");
                  go("/materi");
                }}
                className="min-btn min-btn-secondary !min-h-[38px] !px-3.5 !text-sm"
              >
                Daftar Materi →
              </button>
            </div>

            <div className="aq-path scroll-thin mt-5">
              <div className="aq-path-line" aria-hidden />
              <div
                className="aq-path-fill"
                style={{ width: `calc((100% - 100% / 6) * ${Math.min(1, done / 5)})` }}
                aria-hidden
              />
              {MATERI.map((m) => {
                const closedByTeacher = Boolean(kelasConfig.materiTerbuka && !kelasConfig.materiTerbuka.includes(m.id));
                const disp = getMateriDisplayState(d, m.id, closedByTeacher);
                const isDone = disp === "selesai";
                const locked = disp === "terkunci";
                const isNow = m.id === nextMateri?.id || disp === "sedang";
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      sfx("click");
                      if (locked) {
                        notify("info", closedByTeacher ? `Materi ${m.id} sedang dikunci gurumu.` : `Selesaikan Materi ${m.id - 1} dulu, ya.`);
                      } else {
                        go(`/materi/${m.id}`);
                      }
                    }}
                    className="relative z-10 flex min-h-[44px] cursor-pointer flex-col items-center gap-2 border-0 bg-transparent px-1 text-center"
                  >
                    <span
                      className={cn(
                        "min-node size-12 text-lg",
                        isDone && "min-node-done",
                        !isDone && (isNow || !locked) && "min-node-current",
                        locked && "min-node-locked is-locked"
                      )}
                    >
                      {isDone ? <Check className="size-5" /> : locked ? <Lock className="size-4" /> : m.id}
                    </span>
                    <span className={cn("max-w-[105px] text-xs font-bold leading-snug sm:text-[13px]", locked ? "text-[var(--min-muted)] opacity-75" : "text-[var(--min-text)]")}>
                      {m.judul}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Kartu Fitur: Lab, Game, Kuis */}
          <section aria-label="Menu aktivitas" className="grid gap-4 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => {
                sfx("click");
                go("/lab");
              }}
              className="min-card min-card-interactive flex min-h-[120px] flex-col items-start gap-2 p-5 text-left"
            >
              <span className="min-icon-box size-11">
                <FlaskConical className="size-5" aria-hidden />
              </span>
              <h3 className="font-display text-xl font-bold text-[var(--min-text)]">Laboratorium</h3>
              <span className="rounded-full bg-[var(--min-surface-alt)] px-2.5 py-0.5 font-display text-xs font-bold text-[var(--min-link)]">{labDone}/3 selesai</span>
            </button>

            <button
              type="button"
              onClick={() => {
                sfx("click");
                go("/game");
              }}
              className="min-card min-card-interactive flex min-h-[120px] flex-col items-start gap-2 p-5 text-left"
            >
              <span className="min-icon-box is-gold size-11">
                <Gamepad2 className="size-5" aria-hidden />
              </span>
              <h3 className="font-display text-xl font-bold text-[var(--min-text)]">Game</h3>
              <span className="rounded-full bg-[var(--min-surface-alt)] px-2.5 py-0.5 font-display text-xs font-bold text-[var(--min-link)]">3 mini-game</span>
            </button>

            <button
              type="button"
              onClick={() => {
                sfx("click");
                go("/kuis");
              }}
              className="min-card min-card-interactive flex min-h-[120px] flex-col items-start gap-2 p-5 text-left"
            >
              <span className="min-icon-box is-green size-11">
                <ClipboardCheck className="size-5" aria-hidden />
              </span>
              <h3 className="font-display text-xl font-bold text-[var(--min-text)]">Kuis</h3>
              <span
                className={cn(
                  "rounded-full bg-[var(--min-surface-alt)] px-2.5 py-0.5 font-display text-xs font-bold",
                  kuisTerkunci ? "text-[var(--min-muted)]" : "text-[var(--min-link)]"
                )}
              >
                {kuisTerkunci ? "Terkunci" : kuisLulus > 0 ? `${kuisLulus} lulus` : "Siap"}
              </span>
            </button>
          </section>
        </div>

        {/* Kolom Samping (Tahap 5): Misi Hari Ini & Lencana (hilang jika gamifikasi dimatikan guru) */}
        {gamifikasiOn && (
          <aside className="min-w-0 space-y-6">
            <section className="min-card p-5">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="font-display text-[20px] font-bold text-[var(--min-text)]">Misi hari ini</h2>
                <span className="min-icon-box is-gold size-8">
                  <Sparkles className="size-4" aria-hidden />
                </span>
              </div>
              <div className="divide-y divide-[var(--min-border)]">
                {missions.map((ms) => (
                  <div key={ms.title} className="flex items-center gap-3 py-3 first:pt-1 last:pb-1">
                    <span
                      className={cn(
                        "flex size-7 shrink-0 items-center justify-center rounded-lg border-2",
                        ms.done ? "border-[var(--success)] bg-[var(--success)] text-white" : "border-[var(--line)] bg-[var(--surface)] text-transparent"
                      )}
                      aria-label={ms.done ? "Selesai" : "Belum selesai"}
                    >
                      <Check className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-[15px] font-bold leading-tight text-[var(--text-main)]">{ms.title}</p>
                      <p className="text-xs font-semibold text-[var(--text-muted)]">{ms.sub}</p>
                    </div>
                    <span className="shrink-0 font-display text-xs font-bold text-[var(--text-warn-soft)]">+{ms.xp} XP</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="min-card p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-[20px] font-bold text-[var(--min-text)]">Lencana</h2>
                  <p className="text-xs font-semibold text-[var(--min-muted)]">
                    {d.badges.length} dari {LENCANA.length} terkumpul
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    sfx("click");
                    go("/profil");
                  }}
                  className="cursor-pointer text-xs font-bold text-[var(--min-link)] underline"
                >
                  Lihat profil
                </button>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-3">
                {LENCANA.map((b) => {
                  const owned = d.badges.includes(b.id);
                  return (
                    <div
                      key={b.id}
                      title={`${b.nama}: ${b.syarat}`}
                      className={cn("flex flex-col items-center text-center", !owned && "opacity-75")}
                    >
                      <span
                        className={cn(
                          "mb-1.5 flex size-12 items-center justify-center rounded-2xl text-2xl",
                          owned ? "bg-[var(--min-squircle-gold-bg)]" : "bg-[var(--min-surface-alt)] grayscale"
                        )}
                        aria-hidden
                      >
                        {owned ? b.emoji : "🔒"}
                      </span>
                      <span className="text-xs font-bold leading-tight text-[var(--min-text)]">{b.nama}</span>
                    </div>
                  );
                })}
              </div>
            </section>
          </aside>
        )}
        </div>
      </Reveal>
    </div>
  );
}
