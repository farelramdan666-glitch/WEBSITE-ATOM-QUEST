import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
import { setBgmTrack, sfx, type BgmTrack } from "../core/audio";
import { cn } from "../utils/cn";

export { SettingsModal } from "../components/ui";

const KIMIA_FUN_FACTS = [
  "Lebih dari 99,99% volume atom sebenarnya adalah ruang kosong di sekitar inti.",
  "Warna kembang api berasal dari loncatan elektron logam saat kembali ke tingkat energi rendah.",
  "Karbon-14 adalah isotop radioaktif yang dipakai ilmuwan untuk mengukur usia fosil.",
  "Gas mulia (Golongan VIIIA) sangat stabil karena kulit elektron terluarnya sudah penuh.",
  "Massa 1 proton hampir 1.836 kali lebih berat daripada massa 1 elektron.",
  "Nomor atom menentukan identitas unsur—setiap atom karbon selalu memiliki tepat 6 proton.",
];

function toTitleCaseName(raw: string): string {
  return raw
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

export function HomePage() {
  const d = useUser();
  const { kelasConfig, catatanGuru, notify, gamifikasiOn, dailyMission } = useApp();

  const [tipIdx, setTipIdx] = useState(0);
  const [tipNonce, setTipNonce] = useState(0);
  const [charReact, setCharReact] = useState(false);

  const [factIdx, setFactIdx] = useState(() => new Date().getDate() % KIMIA_FUN_FACTS.length);
  const [factNonce, setFactNonce] = useState(0);
  const [factPaused, setFactPaused] = useState(false);

  const [petHop, setPetHop] = useState(false);
  const [heroPose, setHeroPose] = useState<PetPose | null>(null);
  const [heroSpeech, setHeroSpeech] = useState<{ id: number; text: string; delta?: string } | null>(null);
  const [heroHearts, setHeroHearts] = useState<number | null>(null);

  const navLockRef = useRef(false);
  const safeNavigate = useCallback((to: string, bgm?: BgmTrack) => {
    if (navLockRef.current) return;
    navLockRef.current = true;
    sfx("nav_switch");
    if (bgm) setBgmTrack(bgm);
    go(to);
    window.setTimeout(() => {
      navLockRef.current = false;
    }, 350);
  }, []);

  const stage = petStage(d);
  const hungry = stage > 0 && d.pet.hunger < 30;
  const done = materiDone(d);
  const labDone = Object.values(d.progress.lab).filter(Boolean).length;
  const kuisLulus = Object.values(d.progress.kuis).filter((k) => k.lulus).length;
  const kuisTerkunci = d.progress.materi["1"] !== "selesai";
  const friendlyName = toTitleCaseName(d.profile.name) || "Petualang";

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

  // Dialog murni ucapan karakter (ajakan materi, misi harian, kuis, virtual pet — tanpa fun fact kimia)
  const characterDialogs = useMemo(() => {
    const list: string[] = [];
    if (catatanGuru) list.push(`Pesan gurumu: "${catatanGuru}"`);
    if (kelasConfig.pengumuman) list.push(`Pengumuman: ${kelasConfig.pengumuman}`);
    if (nextMateri) {
      list.push(`Yuk lanjut eksplorasi Materi ${nextMateri.id}: ${nextMateri.judul}!`);
    } else if (!d.progress.kuis["akhir"]?.lulus) {
      list.push("Semua materi sudah tuntas! Siap taklukkan Evaluasi Akhir?");
    }
    if (gamifikasiOn) {
      if (stage === 0) {
        list.push(`Telur ${d.pet.name} menunggumu—selesaikan Materi 1 supaya menetas, ya!`);
      } else if (d.pet.hunger < 45) {
        list.push(`${d.pet.name} mulai lapar nih, yuk mampir ke menu Pet sebentar!`);
      } else {
        list.push(`Jangan lupa tengok dan ajak main ${d.pet.name} di ruang kapsul!`);
      }
      if (!dailyMission.concept || !dailyMission.lab || !dailyMission.game) {
        list.push("Cek Misi Hari Ini di samping untuk kumpulkan XP tambahan!");
      }
    }
    if (!kuisTerkunci) {
      list.push("Latihan soal di Kuis bisa bantu kamu makin mantap pahami struktur atom!");
    }
    list.push("Coba juga Laboratorium Virtual dan Arena Game biar belajar makin seru!");
    return list;
  }, [
    catatanGuru,
    kelasConfig.pengumuman,
    nextMateri,
    d.progress.kuis,
    gamifikasiOn,
    stage,
    d.pet.name,
    d.pet.hunger,
    dailyMission.concept,
    dailyMission.lab,
    dailyMission.game,
    kuisTerkunci,
  ]);

  // Rotasi otomatis dialog karakter setiap 5.5 detik (reset saat klik karakter/bubble)
  useEffect(() => {
    const t = window.setInterval(() => {
      if (document.hidden) return;
      setTipIdx((i) => (i + 1) % characterDialogs.length);
    }, 5500);
    return () => window.clearInterval(t);
  }, [characterDialogs.length, tipNonce]);

  // Rotasi otomatis kartu Info (fun fact kimia) setiap 7.5 detik, pause saat hover/fokus/tab tersembunyi
  useEffect(() => {
    if (factPaused) return;
    const t = window.setInterval(() => {
      if (document.hidden) return;
      setFactIdx((i) => (i + 1) % KIMIA_FUN_FACTS.length);
    }, 7500);
    return () => window.clearInterval(t);
  }, [factPaused, factNonce]);

  const handleCharacterInteract = () => {
    sfx("ui_click");
    setHeroSpeech(null);
    setTipIdx((i) => (i + 1) % characterDialogs.length);
    setTipNonce((n) => n + 1);
    setCharReact(false);
    window.requestAnimationFrame(() => setCharReact(true));
    window.setTimeout(() => setCharReact(false), 480);
  };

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

  const activeDialog = heroSpeech?.text ?? characterDialogs[tipIdx % characterDialogs.length];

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

  const quickFeatures = [
    {
      to: "/lab",
      icon: FlaskConical,
      iconClass: "",
      title: "Laboratorium",
      desc: "Simulasi atom, orbital & uji nyala.",
      status: `${labDone}/3 selesai`,
      cta: "Eksperimen",
      locked: false,
    },
    {
      to: "/game",
      icon: Gamepad2,
      iconClass: "is-gold",
      title: "Game",
      desc: "Latih konsep lewat 3 mini-game seru.",
      status: "3 mini-game",
      cta: "Mainkan",
      locked: false,
    },
    {
      to: "/kuis",
      icon: ClipboardCheck,
      iconClass: "is-green",
      title: "Kuis",
      desc: "Uji pemahaman berwaktu + pembahasan.",
      status: kuisTerkunci ? "Terkunci" : kuisLulus > 0 ? `${kuisLulus} lulus` : "Siap",
      cta: kuisTerkunci ? "Selesaikan Materi 1" : "Kerjakan",
      locked: kuisTerkunci,
    },
  ];

  return (
    <div className="animate-page space-y-5">
      <h1 data-page-title tabIndex={-1} className="sr-only focus:outline-none">
        Beranda Atom Quest
      </h1>

      {/* 1. HERO BERANDA — proporsi 2 kolom seimbang, grup karakter+pet di tengah-kanan (~65–72% lebar banner) */}
      <section aria-label="Ringkasan petualangan" className="hero-card grid min-h-[285px] items-center lg:min-h-[320px] lg:grid-cols-[1.08fr_0.92fr] lg:gap-4 xl:gap-6">
        <div className="relative z-10 min-w-0 px-5 pt-5 pb-3 min-[720px]:px-8 min-[720px]:py-6 xl:pl-10">
          <span className="mb-3 inline-block rounded-full border-[1.5px] border-[var(--min-border-strong)] bg-[var(--min-surface)] px-3.5 py-1 font-display text-xs font-bold tracking-wide text-[var(--min-link)] shadow-xs">
            {gamifikasiOn ? (stage === 0 ? "Petmu Menunggu" : "Lanjutkan Petualangan") : "Struktur Atom · Kelas X"}
          </span>

          <h2 className="font-display text-[26px] leading-[1.12] font-bold text-[var(--text-main)] sm:text-[34px] lg:text-[38px]">
            Hei, {friendlyName}!<br />
            {gamifikasiOn && stage === 0 ? "Ada telur untukmu!" : "Siap jelajahi atom?"}
          </h2>

          <p className="mt-2.5 max-w-[520px] text-sm font-semibold text-[var(--text-muted)] sm:text-base">{heroSubtitle}</p>

          {(catatanGuru || kelasConfig.pengumuman) && (
            <div className="mt-2.5 max-w-[520px] rounded-2xl border border-[var(--min-border)] bg-[var(--surface)]/92 px-3.5 py-2 text-sm font-semibold text-[var(--text-main)]">
              {catatanGuru && <p className="m-0">💬 Guru: {catatanGuru}</p>}
              {kelasConfig.pengumuman && <p className="m-0">📢 {kelasConfig.pengumuman}</p>}
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() =>
                nextMateri
                  ? safeNavigate(`/materi/${nextMateri.id}`, "materi")
                  : safeNavigate("/kuis/akhir")
              }
              className="min-btn min-btn-primary !min-h-[46px] !px-5"
            >
              <span>{done === 0 ? "Mulai Belajar" : nextMateri ? "Lanjutkan Belajar" : "Evaluasi Akhir"}</span>
              <ArrowRight className="size-5" aria-hidden />
            </button>

            <button
              type="button"
              onClick={() => {
                sfx("ui_click");
                document.getElementById("peta-materi")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="min-btn min-btn-secondary !min-h-[46px] !px-4"
            >
              Lihat peta materi
            </button>
          </div>
        </div>

        {/* Karakter & Pet / Telur di posisi tengah-kanan (~65–72% dari kiri banner) + SATU bubble dialog sejajar */}
        <div className="relative z-10 flex min-h-[268px] items-end justify-center px-4 pb-4 pt-20 sm:min-h-[296px] sm:pb-5 sm:pt-18 lg:min-h-[328px] lg:justify-start lg:pl-8 lg:pr-6 lg:pb-5 xl:pl-14">
          <div className="relative z-10 flex items-end justify-center pb-1">
            {/* Satu bubble dialog karakter menempel proporsional tepat di atas kelompok karakter */}
            <button
              type="button"
              key={activeDialog}
              onClick={handleCharacterInteract}
              aria-label="Klik untuk ganti ucapan karakter"
              className="animate-pop absolute -top-13 left-1/2 z-20 w-[min(86vw,290px)] -translate-x-1/2 cursor-pointer rounded-2xl border-[1.5px] border-[var(--min-border-strong)] bg-[var(--bubble-fill)] px-3.5 py-2 text-center font-display text-xs font-bold leading-snug text-[var(--min-text)] shadow-[var(--min-shadow)] transition-transform hover:scale-[1.02] active:scale-95 sm:-top-14 sm:w-[295px] sm:text-sm"
            >
              {activeDialog}
              {heroSpeech?.delta && (
                <span className="ml-1 inline-block rounded-full bg-[var(--min-gold)] px-1.5 py-0.5 text-[10px] font-extrabold text-[var(--min-gold-text)]">
                  {heroSpeech.delta}
                </span>
              )}
            </button>

            {/* Floor contact shadow lembut menyatu di bawah kaki karakter & pet */}
            <span
              aria-hidden
              className="pointer-events-none absolute -bottom-0.5 inset-x-1 z-0 h-4 rounded-full blur-[5px]"
              style={{
                background:
                  "radial-gradient(ellipse at center, rgba(9, 32, 109, 0.28) 0%, rgba(9, 32, 109, 0.1) 55%, transparent 100%)",
              }}
            />

            <div
              onClick={handleCharacterInteract}
              className={cn(
                "relative z-10 h-[176px] w-[124px] shrink-0 translate-y-[5px] cursor-pointer sm:h-[234px] sm:w-[164px] lg:h-[262px] lg:w-[184px] xl:h-[280px] xl:w-[198px]",
                charReact && "animate-hop"
              )}
            >
              <Researcher
                kind={d.profile.character}
                mood="happy"
                interactive
                hideBubble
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

      {/* 2. STRIP LANJUT MATERI & KARTU INFO (2 kolom sejajar, tinggi & alignment identik) */}
      <Reveal>
        <section aria-label="Ringkasan materi dan info kimia" className="grid items-stretch gap-4 md:grid-cols-2">
          <div className="min-card flex h-full min-w-0 items-center justify-between gap-3.5 p-4 sm:p-5">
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
              onClick={() =>
                nextMateri
                  ? safeNavigate(`/materi/${nextMateri.id}`, "materi")
                  : safeNavigate("/kuis/akhir")
              }
              className="min-btn min-btn-primary !min-h-[42px] shrink-0 !px-3.5 !text-xs sm:!px-4 sm:!text-sm"
            >
              <span>{nextMateri ? `Materi ${nextMateri.id}` : "Evaluasi"}</span>
              <ArrowRight className="size-4" aria-hidden />
            </button>
          </div>

          <div
            onMouseEnter={() => setFactPaused(true)}
            onMouseLeave={() => setFactPaused(false)}
            onFocus={() => setFactPaused(true)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                setFactPaused(false);
              }
            }}
            className="min-card flex h-full min-w-0 items-center justify-between gap-3.5 p-4 sm:p-5"
          >
            <div className="flex min-w-0 items-center gap-3.5">
              <span className="min-icon-box is-gold size-11 shrink-0">
                <Lightbulb className="size-5" aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="font-display text-xs font-bold uppercase tracking-wider text-[var(--min-link)]">
                  Info
                </p>
                <p
                  key={factIdx}
                  className="animate-page mt-0.5 line-clamp-2 text-xs font-semibold leading-relaxed text-[var(--min-text)] sm:text-sm"
                >
                  {KIMIA_FUN_FACTS[factIdx]}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                sfx("ui_click");
                setFactIdx((i) => (i + 1) % KIMIA_FUN_FACTS.length);
                setFactNonce((n) => n + 1);
              }}
              aria-label="Lihat info kimia berikutnya"
              className="min-btn min-btn-secondary !min-h-[40px] shrink-0 !px-3 !text-xs sm:!px-3.5"
            >
              Lainnya
            </button>
          </div>
        </section>
      </Reveal>

      {/* 3. GRID UTAMA: Peta + Fitur Cepat (Kiri), Misi + Lencana (Kanan jika gamifikasi aktif) */}
      <div className={cn("grid gap-5", gamifikasiOn && "lg:grid-cols-[1fr_320px] lg:items-start")}>
        <div className="min-w-0 space-y-5">
          {/* Peta Petualangan 6 Materi (node sejajar horizontal, tinggi label seragam) */}
          <Reveal>
            <section id="peta-materi" className="min-card p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-[22px] font-bold text-[var(--min-text)]">Peta Petualangan</h2>
                  <p className="text-sm font-semibold text-[var(--min-muted)]">{done} dari 6 materi selesai</p>
                </div>
                <button
                  type="button"
                  onClick={() => safeNavigate("/materi")}
                  className="min-btn min-btn-secondary !min-h-[38px] !px-3.5 !text-sm"
                >
                  Daftar Materi →
                </button>
              </div>

              <div className="aq-path scroll-thin mt-5 !items-start">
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
                        if (locked) {
                          sfx("wrong");
                          notify("info", closedByTeacher ? `Materi ${m.id} sedang dikunci gurumu.` : `Selesaikan Materi ${m.id - 1} dulu, ya.`);
                        } else {
                          safeNavigate(`/materi/${m.id}`, "materi");
                        }
                      }}
                      className="relative z-10 flex min-h-[44px] w-[96px] shrink-0 cursor-pointer flex-col items-center justify-start gap-2 border-0 bg-transparent px-1 text-center sm:w-auto sm:flex-1"
                    >
                      <span
                        className={cn(
                          "min-node size-12 shrink-0 text-lg",
                          isDone && "min-node-done",
                          !isDone && (isNow || !locked) && "min-node-current",
                          locked && "min-node-locked is-locked"
                        )}
                      >
                        {isDone ? <Check className="size-5" /> : locked ? <Lock className="size-4" /> : m.id}
                      </span>
                      <span
                        title={m.judul}
                        className={cn(
                          "line-clamp-2 max-w-[120px] overflow-hidden text-[11px] font-bold leading-[1.35] sm:text-xs",
                          locked ? "text-[var(--min-muted)] opacity-75" : "text-[var(--min-text)]"
                        )}
                      >
                        {m.judul}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          </Reveal>

          {/* Grid Fitur Cepat: Laboratorium, Game, Kuis (deskripsi 1 baris + status + CTA mikro) */}
          <Reveal delay={60}>
            <section aria-label="Menu aktivitas" className="grid items-stretch gap-4 sm:grid-cols-3">
              {quickFeatures.map((f) => {
                const Icon = f.icon;
                return (
                  <button
                    key={f.title}
                    type="button"
                    onClick={() => safeNavigate(f.to)}
                    className="min-card min-card-interactive flex h-full min-h-[158px] flex-col justify-between gap-3 p-5 text-left"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className={cn("min-icon-box size-11", f.iconClass)}>
                          <Icon className="size-5" aria-hidden />
                        </span>
                        <span
                          className={cn(
                            "rounded-full bg-[var(--min-surface-alt)] px-2.5 py-0.5 font-display text-[11px] font-bold",
                            f.locked ? "text-[var(--min-muted)]" : "text-[var(--min-link)]"
                          )}
                        >
                          {f.status}
                        </span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-[var(--min-text)] sm:text-xl">{f.title}</h3>
                      <p className="text-xs font-semibold leading-snug text-[var(--min-muted)] sm:text-[13px]">{f.desc}</p>
                    </div>

                    <span className="inline-flex items-center gap-1 font-display text-xs font-bold text-[var(--min-link)]">
                      <span>{f.cta}</span>
                      {!f.locked && <ArrowRight className="size-3.5" aria-hidden />}
                    </span>
                  </button>
                );
              })}
            </section>
          </Reveal>
        </div>

        {/* Kolom Samping: Misi Hari Ini & Lencana (simetris 3+2) */}
        {gamifikasiOn && (
          <aside className="min-w-0 space-y-5">
            <Reveal delay={40}>
              <section className="min-card p-5">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-[20px] font-bold text-[var(--min-text)]">Misi hari ini</h2>
                    <p className="text-xs font-semibold text-[var(--min-muted)]">
                      {missions.filter((ms) => ms.done).length}/{missions.length} selesai
                    </p>
                  </div>
                  <span className="min-icon-box is-gold size-9">
                    <Sparkles className="size-4" aria-hidden />
                  </span>
                </div>
                <div className="divide-y divide-[var(--min-border)]">
                  {missions.map((ms) => (
                    <div key={ms.title} className="flex items-center gap-3 py-3 first:pt-1 last:pb-1">
                      <span
                        className={cn(
                          "flex size-7 shrink-0 items-center justify-center rounded-lg border-2 transition-colors",
                          ms.done ? "border-[var(--success)] bg-[var(--success)] text-white" : "border-[var(--line)] bg-[var(--surface)] text-transparent"
                        )}
                        aria-label={ms.done ? "Selesai" : "Belum selesai"}
                      >
                        <Check className="size-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className={cn("font-display text-[15px] font-bold leading-tight", ms.done ? "text-[var(--min-muted)] line-through" : "text-[var(--text-main)]")}>
                          {ms.title}
                        </p>
                        <p className="text-xs font-semibold text-[var(--text-muted)]">{ms.sub}</p>
                      </div>
                      <span className="shrink-0 rounded-full bg-[var(--bg-warn-soft)] px-2 py-0.5 font-display text-[11px] font-extrabold text-[var(--text-warn-soft)]">
                        +{ms.xp} XP
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </Reveal>

            <Reveal delay={90}>
              <section className="min-card p-5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-[20px] font-bold text-[var(--min-text)]">Lencana</h2>
                    <p className="text-xs font-semibold text-[var(--min-muted)]">
                      {d.badges.length} dari {LENCANA.length} terkumpul
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => safeNavigate("/profil")}
                    className="cursor-pointer font-display text-xs font-bold text-[var(--min-link)] hover:underline"
                  >
                    Lihat profil →
                  </button>
                </div>
                {/* 5 Lencana tersusun simetris 3 + 2 rata tengah tanpa ruang kosong janggal */}
                <div className="mt-4 flex flex-wrap justify-center gap-x-3 gap-y-4">
                  {LENCANA.map((b) => {
                    const owned = d.badges.includes(b.id);
                    return (
                      <div
                        key={b.id}
                        title={`${b.nama}: ${b.syarat}`}
                        className={cn(
                          "flex w-[calc(33.333%-0.5rem)] min-w-[78px] flex-col items-center text-center",
                          !owned && "opacity-75"
                        )}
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
            </Reveal>
          </aside>
        )}
      </div>
    </div>
  );
}
