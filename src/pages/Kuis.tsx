import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ClipboardCheck, Clock, Lock, X } from "lucide-react";
import { AppShell, Button, SectionCard } from "../components/ui";
import { BriefingCard } from "../components/BriefingCard";
import { Tilt3D } from "../components/Tilt3D";
import { QuestionView } from "../components/QuestionView";
import { MATERI } from "../data/materi";
import { KKM, REWARD, materiDone, shuffle } from "../core/gamification";
import { go } from "../core/router";
import { useApp, useUser } from "../core/store";
import { setFocusGuard } from "../core/focusGuard";
import { emitPetEvent, setActiveQuizContext } from "../core/petBus";
import { setBgmTrack, sfx } from "../core/audio";
import { getQuizConceptHint } from "../data/petUcapan";
import { fetchPercobaanSiswa } from "../firebase/firestore";
import type { Soal } from "../core/types";
import { cn } from "../utils/cn";

const DEFAULT_SEC = 20;

export function KuisMenu() {
  const d = useUser();
  const { notify, kelasConfig } = useApp();
  const done = materiDone(d);
  const kkm = kelasConfig.kkm || KKM;
  const openList = kelasConfig.kuisTerbuka;
  const sec = kelasConfig.timerDetik > 0 ? kelasConfig.timerDetik : DEFAULT_SEC;

  const item = (id: string, title: string, sub: string, locked: boolean, lockMsg: string) => {
    const rec = d.progress.kuis[id];
    return (
      <Tilt3D key={id} maxDeg={5} scale={1.01}>
        <button
          type="button"
          onClick={() => {
            if (locked) {
              sfx("wrong");
              notify("info", lockMsg);
            } else {
              sfx("nav_switch");
              go(`/kuis/${id}`);
            }
          }}
          className={cn("min-card min-card-interactive flex min-h-[100px] w-full items-center gap-3.5 p-4 text-left", locked && "opacity-65")}
          aria-label={`${title}${locked ? ", terkunci" : ""}`}
        >
          <span className={cn("min-node size-11 shrink-0", rec?.lulus ? "min-node-done" : locked ? "min-node-locked is-locked" : "min-node-current")}>
            {rec?.lulus ? <Check className="size-5" /> : locked ? <Lock className="size-4" /> : <span className="font-display font-bold">?</span>}
          </span>
          <span className="flex-1">
            <span className="block font-display text-lg font-bold leading-tight text-[var(--min-text)]">{title}</span>
            <span className="block text-sm font-semibold text-[var(--min-muted)]">{sub}</span>
          </span>
          {rec?.best != null && <span className="chip bg-[var(--bg-warn-soft)] text-[var(--text-warn-soft)]">{rec.best}</span>}
        </button>
      </Tilt3D>
    );
  };

  return (
    <AppShell
      title="Kuis"
      right={
        <span className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[var(--min-border)] bg-[var(--min-surface)] px-3 py-1 font-display text-xs font-bold text-[var(--min-muted)] shadow-xs">
          <Clock className="size-3.5 text-[var(--min-link)]" aria-hidden /> {sec}s/soal · KKM {kkm}
        </span>
      }
    >
      <div className="grid gap-4 md:grid-cols-2">
        {MATERI.map((m) => {
          const closedByTeacher = openList && !openList.includes(String(m.id));
          const locked = closedByTeacher || d.progress.materi[m.id] !== "selesai";
          const msg = closedByTeacher ? "Kuis ini sedang dikunci oleh gurumu." : `Selesaikan Materi ${m.id} dulu.`;
          return item(String(m.id), `Kuis Materi ${m.id}`, `${m.judul} · 10 soal`, locked, msg);
        })}
      </div>
      <div className="mt-4">
        {item(
          "akhir",
          "Evaluasi Akhir",
          "25 soal acak (Materi 1–6)",
          (openList && !openList.includes("akhir")) || done < 6,
          openList && !openList.includes("akhir") ? "Evaluasi Akhir sedang dikunci oleh gurumu." : "Selesaikan semua 6 materi dulu."
        )}
      </div>
    </AppShell>
  );
}

interface Ans {
  soalId: string;
  materi: number;
  tanya: string;
  userAnswer: string;
  keyAnswer: string;
  bahas: string;
  ok: boolean;
}

function buildBalancedFinalSet(bank: Soal[]): Soal[] {
  const picked: Soal[] = [];
  const usedIds = new Set<string>();
  // Ambil 4 soal acak dari tiap materi 1–6 = 24 soal
  for (let m = 1; m <= 6; m++) {
    const pool = shuffle(bank.filter((s) => s.materi === m));
    for (const s of pool.slice(0, 4)) {
      picked.push(s);
      usedIds.add(s.id);
    }
  }
  // Tambah dari sisa bank hingga genap 25 soal
  const rest = shuffle(bank.filter((s) => !usedIds.has(s.id)));
  while (picked.length < 25 && rest.length > 0) {
    picked.push(rest.pop()!);
  }
  return shuffle(picked).slice(0, 25);
}

export function KuisRun({ id }: { id: string }) {
  const d = useUser();
  const { update, reward, activeSoalBank, kelasConfig, session, percobaanTambahan, logQuizAttempt } = useApp();
  const isFinal = id === "akhir";
  const kkm = kelasConfig.kkm || KKM;
  const secPerQ = kelasConfig.timerDetik > 0 ? kelasConfig.timerDetik : DEFAULT_SEC;
  const maxAllowed = kelasConfig.batasPercobaan > 0 ? kelasConfig.batasPercobaan + (percobaanTambahan[id] ?? 0) : 0;

  const makeSet = (): Soal[] => {
    if (isFinal) return buildBalancedFinalSet(activeSoalBank);
    const list = activeSoalBank.filter((s) => s.materi === +id);
    return shuffle(list).slice(0, 10);
  };

  const [set, setSet] = useState<Soal[]>(makeSet);
  const [phase, setPhase] = useState<"briefing" | "play" | "result">("briefing");
  const [qi, setQi] = useState(0);
  const [ans, setAns] = useState<Ans[]>([]);
  const [left, setLeft] = useState(secPerQ);
  const [answered, setAnswered] = useState(false);
  const [usedAttempts, setUsedAttempts] = useState(0);
  const [res, setRes] = useState<null | { score: number; lulus: boolean; first: boolean }>(null);
  const deadlineRef = useRef<number>(Date.now() + secPerQ * 1000);
  const ansRef = useRef<Ans[]>([]);
  const autoNextTimerRef = useRef<number | null>(null);
  const advancingRef = useRef(false);
  const finishedRef = useRef(false);

  const clearAutoNext = () => {
    if (autoNextTimerRef.current !== null) {
      window.clearTimeout(autoNextTimerRef.current);
      autoNextTimerRef.current = null;
    }
  };

  useEffect(() => clearAutoNext, []);

  const limitReached = maxAllowed > 0 && usedAttempts >= maxAllowed;

  useEffect(() => {
    if (session?.mode === "firebase" && session.kodeKelas && session.uid && maxAllowed > 0) {
      fetchPercobaanSiswa(session.kodeKelas, session.uid)
        .then((list) => setUsedAttempts(list.filter((p) => p.kuisId === id).length))
        .catch(() => {});
    }
  }, [session?.mode, session?.kodeKelas, session?.uid, id, maxAllowed]);

  const streakRef = useRef(0);
  const quizSessionRef = useRef(`${id}-${Date.now()}`);

  // Mode fokus (Poin 9): aktif selama fase play dan belum mencapai limit
  useEffect(() => {
    setFocusGuard(phase === "play" && !limitReached);
    return () => setFocusGuard(false);
  }, [phase, limitReached]);

  // Publikasikan konteks soal aktif untuk fitur Hint Kuis di FloatingPet (Lv 3+)
  useEffect(() => {
    if (phase === "play" && !limitReached && set[qi]) {
      setActiveQuizContext({
        sessionId: quizSessionRef.current,
        soalId: set[qi].id,
        materi: set[qi].materi,
        hint: getQuizConceptHint(set[qi].materi, qi),
      });
    } else {
      setActiveQuizContext(null);
    }
    return () => setActiveQuizContext(null);
  }, [phase, limitReached, set, qi]);

  // Timer berbasis selisih timestamp (tetap akurat meski tab sempat idle)
  useEffect(() => {
    if (phase !== "play" || limitReached || answered) return;
    deadlineRef.current = Date.now() + secPerQ * 1000;
    setLeft(secPerQ);
    const t = window.setInterval(() => {
      const rem = Math.max(0, Math.ceil((deadlineRef.current - Date.now()) / 1000));
      setLeft(rem);
    }, 250);
    return () => window.clearInterval(t);
  }, [phase, limitReached, answered, qi, secPerQ]);

  const wrongMateri = useMemo(() => [...new Set(ans.filter((a) => !a.ok).map((a) => a.materi))].sort(), [ans]);

  const finishQuiz = (all: Ans[]) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setFocusGuard(false);
    const correct = all.filter((a) => a.ok).length;
    const score = all.length > 0 ? Math.round((correct / all.length) * 100) : 0;
    const lulus = score >= kkm;
    const prev = d.progress.kuis[id];
    const first = lulus && !prev?.lulus;
    update((x) => {
      const old = x.progress.kuis[id];
      return { ...x, progress: { ...x.progress, kuis: { ...x.progress.kuis, [id]: { best: Math.max(old?.best ?? 0, score), lulus: lulus || !!old?.lulus } } } };
    });
    setUsedAttempts((n) => n + 1);
    logQuizAttempt({
      kuisId: id,
      jawaban: all.map((a) => ({ soalId: a.soalId, materi: a.materi, benar: a.ok })),
      skor: score,
      lulus,
    });
    if (first) {
      const r = isFinal ? REWARD.kuisAkhir : REWARD.kuis;
      reward(r.xp, r.coins, "Kuis lulus!");
    }
    setRes({ score, lulus, first });
    setPhase("result");
    if (lulus) sfx("quiz_finish");
    emitPetEvent(lulus ? "kuis_lulus" : "kuis_belum");
  };

  const restart = () => {
    clearAutoNext();
    advancingRef.current = false;
    finishedRef.current = false;
    streakRef.current = 0;
    quizSessionRef.current = `${id}-${Date.now()}`;
    const nextSet = makeSet();
    setSet(nextSet);
    setQi(0);
    setAns([]);
    ansRef.current = [];
    setAnswered(false);
    deadlineRef.current = Date.now() + secPerQ * 1000;
    setLeft(secPerQ);
    setRes(null);
    setPhase("play");
  };

  const title = isFinal ? "Evaluasi Akhir" : `Kuis Materi ${id}`;

  return (
    <AppShell title={title} back="/kuis">
      {!limitReached && phase === "briefing" && (
        <BriefingCard
          badge={isFinal ? "Evaluasi Akhir" : `Kuis Materi ${id}`}
          icon={<ClipboardCheck className="size-8" aria-hidden />}
          title={title}
          points={[
            `Terdiri dari ${set.length} soal acak dengan KKM ${kkm}.`,
            `Batas waktu ${secPerQ} detik per soal (otomatis lanjut jika habis).`,
            "Keluar di tengah kuis akan mereset percobaan saat ini.",
          ]}
          startLabel="Mulai"
          onBack={() => go("/kuis")}
          onStart={() => {
            setBgmTrack("quiz");
            deadlineRef.current = Date.now() + secPerQ * 1000;
            setLeft(secPerQ);
            setPhase("play");
          }}
        />
      )}

      {limitReached && phase !== "result" && (
        <SectionCard title="Batas Percobaan Tercapai">
          <div className="rounded-2xl bg-[var(--bg-danger-soft)] p-4 font-semibold text-[var(--text-danger-soft)]">
            Batas percobaan kuis ini ({usedAttempts}/{maxAllowed}) sudah tercapai. Minta gurumu membuka percobaan tambahan di menu Remedial jika diperlukan.
          </div>
          <Button className="mt-4" variant="secondary" onClick={() => go("/kuis")}>
            Kembali ke Menu Kuis
          </Button>
        </SectionCard>
      )}

      {!limitReached && phase === "play" && (
        <div className="mx-auto max-w-[860px]">
          <SectionCard>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="font-display text-sm font-bold text-[var(--min-link)]">
                Soal {qi + 1} / {set.length} <span className="font-semibold text-[var(--min-muted)]">· KKM {kkm}</span>
              </span>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border-[1.5px] px-3 py-1 font-display text-sm font-bold transition-colors",
                  left <= 5
                    ? "border-[var(--danger)] bg-[var(--bg-danger-soft)] text-[var(--text-danger-soft)]"
                    : "border-[var(--min-border)] bg-[var(--min-surface-alt)] text-[var(--min-text)]"
                )}
              >
                <Clock className="size-4" aria-hidden /> {left}d
              </span>
            </div>

            <div className="mb-5 flex items-center gap-3" role="timer" aria-label={`Sisa waktu ${left} detik`}>
              <div className="min-progress flex-1">
                <div className={cn("min-progress-fill", left <= 5 ? "is-danger" : "is-green")} style={{ width: `${(left / secPerQ) * 100}%` }} />
              </div>
            </div>

            <QuestionView
              key={`${qi}-${set[qi].id}`}
              soal={set[qi]}
              index={qi}
              total={set.length}
              hideCounter
              expired={left === 0 && !answered}
            onResult={(ok, userAnswer = "", keyAnswer = "", expiredNow = false) => {
              setAnswered(true);
              advancingRef.current = false;
              if (ok) {
                streakRef.current += 1;
                emitPetEvent(streakRef.current >= 2 ? "kuis_streak" : "kuis_benar");
              } else {
                streakRef.current = 0;
                emitPetEvent("kuis_salah");
              }
              const nextAns: Ans[] = [
                ...ansRef.current,
                {
                  soalId: set[qi].id,
                  materi: set[qi].materi,
                  tanya: set[qi].tanya,
                  userAnswer,
                  keyAnswer,
                  bahas: set[qi].bahas,
                  ok,
                },
              ];
              ansRef.current = nextAns;
              setAns(nextAns);
              // §7.1: Jika waktu habis, soal dihitung salah dan otomatis lanjut ke soal berikutnya / selesai
              if (expiredNow) {
                clearAutoNext();
                autoNextTimerRef.current = window.setTimeout(() => {
                  if (advancingRef.current) return;
                  advancingRef.current = true;
                  if (qi >= set.length - 1) finishQuiz(nextAns);
                  else {
                    advancingRef.current = false;
                    deadlineRef.current = Date.now() + secPerQ * 1000;
                    setLeft(secPerQ);
                    setQi((x) => x + 1);
                    setAnswered(false);
                  }
                }, 450);
              }
            }}
            nextLabel={qi === set.length - 1 ? "Lihat hasil" : "Soal berikutnya"}
            onNext={() => {
              if (advancingRef.current) return;
              advancingRef.current = true;
              clearAutoNext();
              if (qi === set.length - 1) finishQuiz(ansRef.current);
              else {
                deadlineRef.current = Date.now() + secPerQ * 1000;
                setLeft(secPerQ);
                setQi((x) => x + 1);
                setAnswered(false);
              }
            }}
          />
          </SectionCard>
        </div>
      )}

      {phase === "result" && res && (
        <div className="mx-auto max-w-[860px] space-y-5">
          <SectionCard className="animate-pop text-center">
            <div className="text-6xl" aria-hidden>
              {res.lulus ? "🏆" : "📚"}
            </div>
            <h2 className="mt-2 font-display text-4xl font-bold text-[var(--min-text)]">Skor {res.score}</h2>
            <p className="mt-1 flex items-center justify-center gap-2 font-display text-lg font-bold text-[var(--min-text)]">
              {res.lulus ? <Check className="size-5 text-[var(--success)]" /> : <X className="size-5 text-[var(--danger)]" />}
              {res.lulus ? "Lulus!" : `Belum lulus (KKM ${kkm})`}
            </p>
            <p className="mt-1 text-sm font-semibold text-[var(--min-muted)]">Benar {ans.filter((a) => a.ok).length} dari {ans.length} soal</p>
            {res.lulus && res.first && (
              <p className="mt-2 font-display text-sm font-bold text-[var(--text-success-soft)]">
                +{(isFinal ? REWARD.kuisAkhir : REWARD.kuis).xp} XP · +{(isFinal ? REWARD.kuisAkhir : REWARD.kuis).coins} koin{isFinal ? " · Lencana Juara Atom" : ""}
              </p>
            )}
            {res.lulus && !res.first && <p className="mt-2 text-xs font-semibold text-[var(--min-muted)]">Skor terbaik diperbarui.</p>}
            {!res.lulus && wrongMateri.length > 0 && (
              <div className="mt-4 rounded-2xl bg-[var(--bg-warn-soft)] p-3 text-left text-[var(--text-warn-soft)]">
                <p className="font-display font-bold">Saran: ulangi materi berikut</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {wrongMateri.map((m) => (
                    <Button key={m} size="sm" variant="secondary" onClick={() => go(`/materi/${m}`)}>
                      Materi {m}: {MATERI[m - 1].judul}
                    </Button>
                  ))}
                </div>
              </div>
            )}
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              {!limitReached && (
                <Button variant="gold" onClick={restart}>
                  Ulangi kuis
                </Button>
              )}
              <Button variant="secondary" onClick={() => go("/kuis")}>
                Menu kuis
              </Button>
              <Button variant="secondary" onClick={() => go("/home")}>
                Beranda
              </Button>
            </div>
          </SectionCard>

          {/* Pembahasan lengkap tiap soal */}
          <SectionCard title="Pembahasan Jawaban">
            <div className="space-y-3">
              {ans.map((a, idx) => (
                <div
                  key={`${a.soalId}-${idx}`}
                  className={cn(
                    "rounded-2xl border border-[var(--line)] border-l-[6px] bg-[var(--surface)] p-3.5 text-sm",
                    a.ok ? "border-l-mint" : "border-l-softred"
                  )}
                >
                  <p className="font-bold text-[var(--text-main)]">
                    {idx + 1}. {a.tanya}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-[var(--text-muted)]">
                    Jawabanmu:{" "}
                    <span className={a.ok ? "text-[var(--text-success-soft)]" : "text-[var(--danger)]"}>
                      {a.userAnswer || "-"} {a.ok ? "✓" : "✗"}
                    </span>
                    {!a.ok && (
                      <>
                        {" · "}Kunci: <strong className="text-[var(--text-success-soft)]">{a.keyAnswer}</strong>
                      </>
                    )}
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    <strong>Pembahasan:</strong> {a.bahas}
                  </p>
                </div>
              ))}
            </div>
          </SectionCard>
        </div>
      )}
    </AppShell>
  );
}
