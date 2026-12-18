import { useCallback, useEffect, useRef, useState } from "react";
import { EyeOff, Lightbulb, Maximize2, Minimize2, MoreHorizontal, Move, PawPrint, VolumeX, X } from "lucide-react";
import { useApp, useUser } from "../core/store";
import { currentPath } from "../core/router";
import { levelFromXp, materiDone, petMood, petStage } from "../core/gamification";
import { sfx } from "../core/audio";
import { useFocusGuardActive } from "../core/focusGuard";
import {
  CORNER_ORDER,
  getCompanionPrefs,
  onPetEvent,
  setCompanionPrefs,
  useActiveQuizContext,
  useCompanionPrefs,
  type Corner,
  type PetEventKind,
} from "../core/petBus";
import { usePetActions } from "../core/petActions";
import { usePetInteract, type PetInteractResult } from "../core/usePetInteract";
import { EVENT_HAPPY, EVENT_LINE, EVENT_PRIORITY } from "../data/petUcapan";
import { PetSprite, type PetPose } from "./PetSprite";
import { cn } from "../utils/cn";

const EVENT_GAP_MS = 3200;
const BUBBLE_MS = 3800;
const MERGE_MS = 1000;
const QUEUE_EXPIRE_MS = 18000;
const SLEEPY_AFTER_MS = 90000;
const AWAY_MS = 6 * 3600 * 1000;
const DRAG_THRESHOLD = 6;

interface Queued {
  kind: PetEventKind;
  at: number;
}

interface DragState {
  sx: number;
  sy: number;
  ox: number;
  oy: number;
  w: number;
  h: number;
  lx: number;
  ly: number;
  moved: boolean;
}

export function FloatingPet() {
  const d = useUser();
  const { petReaction, gamifikasiOn } = useApp();
  const [prefs, setPrefs] = useCompanionPrefs();
  const { spendHintCoins } = usePetActions();
  const quizActive = useFocusGuardActive();
  const activeQuiz = useActiveQuizContext();
  const path = currentPath();

  const stage = petStage(d);
  const mood = petMood(d);
  const hungry = stage > 0 && d.pet.hunger < 30;
  const tired = stage > 0 && (d.pet.hunger < 30 || d.pet.happy < 30);

  // Sembunyikan di /pet (pet utama sudah besar di tengah) dan /home (pet hero sudah interaktif di beranda)
  const routeHidden = path === "/home" || path === "/pet" || path.startsWith("/pet/");
  const inMateriDetail = path.startsWith("/materi/");
  const inKuis = path.startsWith("/kuis");

  const [bubble, setBubble] = useState<{ id: number; text: string; emoji?: string; delta?: string } | null>(null);
  const [tempPose, setTempPose] = useState<PetPose | null>(null);
  const [sleepy, setSleepy] = useState(false);
  const [hop, setHop] = useState(false);
  const [hearts, setHearts] = useState<number | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [hintOpen, setHintOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [dragPos, setDragPos] = useState<{ x: number; y: number } | null>(null);

  // Tracking Hint Kuis per sesi: 1x gratis per sesi, sisanya 5 koin; soal yang sudah dibuka tidak dicharge ulang
  const [freeUsedSession, setFreeUsedSession] = useState<string | null>(null);
  const [unlockedHints, setUnlockedHints] = useState<Record<string, string>>({});

  const wrapRef = useRef<HTMLDivElement>(null);
  const queueRef = useRef<Queued[]>([]);
  const lastBubbleAt = useRef(0);
  const lastActivity = useRef(Date.now());
  const dragRef = useRef<DragState | null>(null);
  const justDragged = useRef(false);
  const uidRef = useRef(1);

  const live = useRef({ routeHidden, hiddenPref: prefs.hidden, quiet: prefs.quiet, enabled: gamifikasiOn, inMateriDetail, inKuis, stage, quizActive });
  live.current = { routeHidden, hiddenPref: prefs.hidden, quiet: prefs.quiet, enabled: gamifikasiOn, inMateriDetail, inKuis, stage, quizActive };

  const timers = useRef<number[]>([]);
  const later = useCallback((fn: () => void, ms: number) => {
    const t = window.setTimeout(fn, ms);
    timers.current.push(t);
    return t;
  }, []);
  useEffect(() => {
    const list = timers.current;
    return () => list.forEach((t) => window.clearTimeout(t));
  }, []);

  const flashPose = useCallback(
    (p: PetPose, ms = 1800) => {
      setTempPose(p);
      later(() => setTempPose((cur) => (cur === p ? null : cur)), ms);
    },
    [later]
  );

  const showBubble = useCallback(
    (text: string, emoji?: string, delta?: string) => {
      const id = uidRef.current++;
      lastBubbleAt.current = Date.now();
      setBubble({ id, text, emoji, delta });
      later(() => setBubble((cur) => (cur?.id === id ? null : cur)), BUBBLE_MS);
    },
    [later]
  );

  // Tutup panel hint & menu saat rute atau soal berganti
  useEffect(() => {
    setHintOpen(false);
    setMenuOpen(false);
  }, [path, activeQuiz?.soalId, activeQuiz?.sessionId]);

  /* ---------- Interaksi langsung (tap 1x, spam tap, long press, lapar) ---------- */
  const onInteract = useCallback(
    (r: PetInteractResult) => {
      setHop(true);
      later(() => setHop(false), 520);
      setSleepy(false);
      flashPose(r.pose, r.kind === "petting" || r.kind === "tickle" ? 2200 : 1800);
      if (r.kind === "petting" || r.kind === "tickle") {
        const hid = uidRef.current++;
        setHearts(hid);
        later(() => setHearts((cur) => (cur === hid ? null : cur)), 1300);
      }
      if (!prefs.quiet) {
        showBubble(r.speech, r.emoji, r.delta);
      }
    },
    [flashPose, later, prefs.quiet, showBubble]
  );

  const { startPress, cancelLongPress, handleTap } = usePetInteract(onInteract);

  /* ---------- Antrian & reaksi event halaman lain ---------- */
  const enqueue = useCallback(
    (kind: PetEventKind) => {
      const l = live.current;
      if (!l.enabled || l.routeHidden || l.hiddenPref) return;

      // Reaksi instan di Kuis (benar/streak -> celebrate, salah -> sad)
      if (kind === "kuis_benar" || kind === "kuis_streak") {
        setHop(true);
        later(() => setHop(false), 520);
        flashPose("celebrate", 1800);
        if (!l.quiet && kind === "kuis_streak") showBubble(EVENT_LINE.kuis_streak);
        return;
      }
      if (kind === "kuis_salah") {
        flashPose("sad", 1800);
        return;
      }

      if (l.quiet) return;
      const now = Date.now();
      const q = queueRef.current;
      const last = q[q.length - 1];
      if (last && now - last.at < MERGE_MS) {
        if (EVENT_PRIORITY[kind] > EVENT_PRIORITY[last.kind]) q[q.length - 1] = { kind, at: now };
        return;
      }
      q.push({ kind, at: now });
      if (q.length > 3) q.shift();
    },
    [flashPose, later, showBubble]
  );

  useEffect(() => onPetEvent(enqueue), [enqueue]);

  // Pantau progres data
  const done = materiDone(d);
  const unlocked = Object.values(d.progress.materi).filter((s) => s !== "terkunci").length;
  const level = levelFromXp(d.stats.xp);
  const coins = d.stats.coins;
  const base = useRef({ done, unlocked, level, stage, coins });
  useEffect(() => {
    const b = base.current;
    if (stage > 0 && b.stage === 0) enqueue("menetas");
    else if (done > b.done) enqueue("materi_selesai");
    if (unlocked > b.unlocked) enqueue("materi_baru");
    if (level > b.level) enqueue("level_naik");
    if (coins > b.coins) enqueue("koin");
    base.current = { done, unlocked, level, stage, coins };
  }, [done, unlocked, level, stage, coins, enqueue]);

  // Pemroses antrian
  useEffect(() => {
    const t = window.setInterval(() => {
      const l = live.current;
      if (l.quizActive || l.quiet || !l.enabled || l.routeHidden || l.hiddenPref) return;
      if (!queueRef.current.length) return;
      const now = Date.now();
      queueRef.current = queueRef.current.filter((e) => now - e.at < QUEUE_EXPIRE_MS);
      if (!queueRef.current.length) return;
      if (now - lastBubbleAt.current < EVENT_GAP_MS) return;
      if (document.querySelector('[aria-modal="true"]')) return;
      const next = queueRef.current.shift()!;
      if (l.inMateriDetail && EVENT_PRIORITY[next.kind] < 5 && next.kind !== "tahap") return;
      const id = uidRef.current++;
      lastBubbleAt.current = now;
      setBubble({ id, text: EVENT_LINE[next.kind] });
      if (next.kind === "lab_ok") flashPose("confident", 2400);
      else if (EVENT_HAPPY.includes(next.kind)) flashPose("celebrate", 2400);
      else if (next.kind === "kuis_belum") flashPose("sad", 2600);
      else if (next.kind === "mengantuk") setSleepy(true);
      else setSleepy(false);
      window.setTimeout(() => setBubble((cur) => (cur?.id === id ? null : cur)), BUBBLE_MS);
    }, 500);
    return () => window.clearInterval(t);
  }, [flashPose]);

  /* ---------- Idle sleepy & away ---------- */
  useEffect(() => {
    const mark = () => {
      lastActivity.current = Date.now();
      setSleepy((s) => (s ? false : s));
    };
    const evs: (keyof WindowEventMap)[] = ["pointerdown", "keydown", "wheel", "touchstart"];
    evs.forEach((e) => window.addEventListener(e, mark, { passive: true }));

    const idle = window.setInterval(() => {
      const l = live.current;
      if (l.quiet || l.quizActive || l.inKuis || l.stage === 0 || l.routeHidden || l.hiddenPref) return;
      if (Date.now() - lastActivity.current > SLEEPY_AFTER_MS) {
        lastActivity.current = Date.now() + 10 * 60 * 1000;
        if (l.inMateriDetail) setSleepy(true);
        else enqueue("mengantuk");
      }
    }, 10000);

    const checkAway = () => {
      const seen = getCompanionPrefs().lastSeen;
      if (seen > 0 && Date.now() - seen > AWAY_MS) enqueue("kembali");
      setCompanionPrefs({ lastSeen: Date.now() });
    };
    checkAway();
    const onVis = () => {
      if (document.visibilityState === "visible") checkAway();
      else setCompanionPrefs({ lastSeen: Date.now() });
    };
    document.addEventListener("visibilitychange", onVis);
    const beat = window.setInterval(() => setCompanionPrefs({ lastSeen: Date.now() }), 60000);

    return () => {
      evs.forEach((e) => window.removeEventListener(e, mark));
      window.clearInterval(idle);
      window.clearInterval(beat);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [enqueue]);

  // Sembunyikan saat modal penuh tampil
  useEffect(() => {
    let raf = 0;
    const check = () => setModalOpen(!!document.querySelector('[aria-modal="true"]'));
    check();
    const mo = new MutationObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(check);
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      cancelAnimationFrame(raf);
      mo.disconnect();
    };
  }, []);

  // Tutup menu dengan Esc / klik luar
  useEffect(() => {
    if (!menuOpen && !hintOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setHintOpen(false);
      }
    };
    const onDown = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
        setHintOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [menuOpen, hintOpen]);

  /* ---------- Drag + Long-Press + Tap ---------- */
  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!wrapRef.current) return;
    const r = wrapRef.current.getBoundingClientRect();
    dragRef.current = { sx: e.clientX, sy: e.clientY, ox: r.left, oy: r.top, w: r.width, h: r.height, lx: r.left, ly: r.top, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
    if (!activeQuiz) startPress();
  };
  const onPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const g = dragRef.current;
    if (!g) return;
    const dx = e.clientX - g.sx;
    const dy = e.clientY - g.sy;
    if (!g.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    g.moved = true;
    cancelLongPress();
    setMenuOpen(false);
    g.lx = Math.max(0, Math.min(window.innerWidth - g.w, g.ox + dx));
    g.ly = Math.max(0, Math.min(window.innerHeight - g.h, g.oy + dy));
    setDragPos({ x: g.lx, y: g.ly });
  };
  const endDrag = (e: React.PointerEvent<HTMLButtonElement>) => {
    const g = dragRef.current;
    dragRef.current = null;
    cancelLongPress();
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    if (!g?.moved) return;
    justDragged.current = true;
    window.setTimeout(() => (justDragged.current = false), 0);
    const cx = g.lx + g.w / 2;
    const cy = g.ly + g.h / 2;
    const corner = `${cy < window.innerHeight / 2 ? "t" : "b"}${cx < window.innerWidth / 2 ? "l" : "r"}` as Corner;
    setDragPos(null);
    setPrefs({ corner });
  };

  /* ---------- Klik Pet (normal vs Hint Kuis) ---------- */
  const onPetClick = () => {
    if (justDragged.current) return;
    if (activeQuiz) {
      sfx("click");
      setHop(true);
      later(() => setHop(false), 450);
      if (stage === 0) {
        showBubble("Telur belum menetas! Selesaikan Materi 1 dulu.");
        return;
      }
      if (stage === 1) {
        flashPose("cheer", 1800);
        showBubble("Hint Kuis terbuka di Lv 3 Remaja (3 materi selesai)!");
        return;
      }
      flashPose("confident", 2000);
      setMenuOpen(false);
      setHintOpen((v) => !v);
      return;
    }
    handleTap();
  };

  const revealQuizHint = () => {
    if (!activeQuiz) return;
    const hintKey = `${activeQuiz.sessionId}:${activeQuiz.soalId}`;
    if (unlockedHints[hintKey]) return;
    const isFree = freeUsedSession !== activeQuiz.sessionId;
    if (isFree) {
      setFreeUsedSession(activeQuiz.sessionId);
      sfx("correct");
    } else {
      if (!spendHintCoins()) return;
    }
    setUnlockedHints((prev) => ({ ...prev, [hintKey]: activeQuiz.hint }));
    flashPose("confident", 2400);
  };

  /* ---------- Render ---------- */
  if (!gamifikasiOn || routeHidden || modalOpen) return null;

  if (prefs.hidden) {
    return (
      <div className="pet-comp" data-corner={prefs.corner}>
        <button type="button" className="pet-comp-btn" aria-label="Tampilkan pet pendamping" onClick={() => setPrefs({ hidden: false })}>
          <PawPrint className="size-5" aria-hidden />
        </button>
      </div>
    );
  }

  const motionOn = !prefs.quiet;
  const pose: PetPose = prefs.quiet
    ? hungry
      ? "sad"
      : "cheer"
    : sleepy
      ? "tidur"
      : (tempPose ?? (hungry ? "sad" : "cheer"));
  const small = prefs.small;
  const emote = petReaction && !prefs.quiet && (petReaction.kind === "correct" || petReaction.kind === "levelup");
  const leftSide = prefs.corner === "bl" || prefs.corner === "tl";

  const hintKey = activeQuiz ? `${activeQuiz.sessionId}:${activeQuiz.soalId}` : "";
  const unlockedHintText = hintKey ? unlockedHints[hintKey] : undefined;
  const freeHintLeft = activeQuiz ? freeUsedSession !== activeQuiz.sessionId : false;

  return (
    <div
      ref={wrapRef}
      className="pet-comp"
      data-corner={prefs.corner}
      data-quiz="false"
      data-dragging={dragPos ? "true" : "false"}
      style={dragPos ? { left: dragPos.x, top: dragPos.y } : undefined}
    >
      <span className="sr-only" aria-live="polite">
        {!prefs.quiet ? bubble?.text : ""}
      </span>

      {/* Panel Hint Kuis (muncul saat pet Lv 3/4 diklik di dalam kuis) */}
      {hintOpen && activeQuiz && stage >= 2 && (
        <div role="region" aria-label="Hint Kuis dari Pet" className="pet-surface animate-pop w-[min(272px,calc(100vw-28px))] p-3.5 text-left">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-display text-xs font-extrabold uppercase tracking-wide text-[var(--min-link)]">
              <Lightbulb className="size-4 text-[var(--min-gold)]" aria-hidden /> Hint Konsep · Materi {activeQuiz.materi}
            </span>
            <button
              type="button"
              onClick={() => setHintOpen(false)}
              aria-label="Tutup hint"
              className="flex size-7 cursor-pointer items-center justify-center rounded-full text-[var(--min-muted)] hover:bg-[var(--min-surface-alt)]"
            >
              <X className="size-4" />
            </button>
          </div>
          {unlockedHintText ? (
            <p className="text-xs font-semibold leading-relaxed text-[var(--min-text)]">{unlockedHintText}</p>
          ) : (
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-[var(--min-muted)]">
                Pengingat konsep singkat tanpa membocorkan jawaban.
              </p>
              <button type="button" onClick={revealQuizHint} className="pet-btn pet-btn-gold !min-h-[40px] w-full !text-xs">
                <Lightbulb className="size-4" aria-hidden />
                {freeHintLeft ? "Buka Hint (Gratis 1x)" : "Buka Hint (5 Koin)"}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Balon ucapan 1 baris */}
      {bubble && !hintOpen && !prefs.quiet && (
        <button
          key={bubble.id}
          type="button"
          onClick={() => setBubble(null)}
          aria-label={`${bubble.text} (ketuk untuk menutup)`}
          className="pet-bubble animate-pop max-w-[min(240px,calc(100vw-32px))] cursor-pointer text-left"
        >
          <span>{bubble.text}</span>
          {bubble.delta && (
            <span className="ml-1.5 inline-block rounded-full bg-[var(--min-gold)] px-1.5 py-0.5 text-[10px] font-extrabold text-[var(--min-gold-text)]">
              {bubble.delta}
            </span>
          )}
        </button>
      )}

      {/* Menu kontrol ringkas (minimize / hide / pindah sudut / pet diam) */}
      {menuOpen && (
        <div role="menu" aria-label="Pengaturan pet" className="pet-surface w-[208px] p-1.5">
          <button
            type="button"
            role="menuitem"
            className="pet-menu-item"
            onClick={() => {
              const i = CORNER_ORDER.indexOf(prefs.corner);
              setPrefs({ corner: CORNER_ORDER[(i + 1) % CORNER_ORDER.length] });
              setMenuOpen(false);
            }}
          >
            <Move className="size-4" aria-hidden /> Pindah sudut
          </button>
          <button
            type="button"
            role="menuitem"
            className="pet-menu-item"
            onClick={() => {
              setPrefs({ small: !prefs.small });
              setMenuOpen(false);
            }}
          >
            {prefs.small ? <Maximize2 className="size-4" aria-hidden /> : <Minimize2 className="size-4" aria-hidden />}
            {prefs.small ? "Besarkan" : "Kecilkan"}
          </button>
          <button
            type="button"
            role="menuitemcheckbox"
            aria-checked={prefs.quiet}
            className="pet-menu-item"
            onClick={() => {
              setPrefs({ quiet: !prefs.quiet });
              setBubble(null);
              queueRef.current = [];
            }}
          >
            <VolumeX className="size-4" aria-hidden />
            <span className="flex-1">Pet diam</span>
            <span aria-hidden className="text-xs font-extrabold text-[var(--min-muted)]">
              {prefs.quiet ? "Aktif" : "Mati"}
            </span>
          </button>
          <button
            type="button"
            role="menuitem"
            className="pet-menu-item"
            onClick={() => {
              setMenuOpen(false);
              setPrefs({ hidden: true });
            }}
          >
            <EyeOff className="size-4" aria-hidden /> Sembunyikan
          </button>
        </div>
      )}

      <div className={cn("flex items-end gap-1", leftSide && "flex-row-reverse")}>
        <div className="relative">
          {(emote || hearts !== null) && (
            <div key={hearts ?? petReaction?.id} className="pointer-events-none absolute inset-x-0 -top-5 flex justify-center gap-1" aria-hidden>
              <span className="animate-emote text-xl text-[#ff5d7a]">{hearts !== null ? "❤️" : petReaction!.kind === "levelup" ? "★" : "♥"}</span>
              {hearts !== null && (
                <span className="animate-emote text-base text-[#ff5d7a]" style={{ animationDelay: "120ms" }}>
                  ♥
                </span>
              )}
            </div>
          )}

          {activeQuiz && stage >= 2 && !hintOpen && (
            <span
              className="pointer-events-none absolute -top-2 right-0 z-10 rounded-full bg-[var(--min-gold)] px-2 py-0.5 font-display text-[10px] font-extrabold text-[var(--min-gold-text)] shadow-xs"
              aria-hidden
            >
              💡 Hint
            </span>
          )}

          <button
            type="button"
            onClick={onPetClick}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            aria-label={
              activeQuiz
                ? stage >= 2
                  ? `Buka Hint Kuis dari ${d.pet.name}`
                  : `Pet ${d.pet.name}`
                : stage === 0
                  ? `Ketuk telur ${d.pet.name}`
                  : `Ketuk atau tahan untuk mengelus ${d.pet.name}. Seret untuk memindahkan`
            }
            data-small={small ? "true" : "false"}
            className={cn(
              "pet-comp-size relative block cursor-grab select-none touch-none border-0 bg-transparent p-0 active:cursor-grabbing focus-visible:outline-offset-4",
              hop && "animate-hop"
            )}
          >
            <span className="pet-floor pointer-events-none absolute inset-x-[10%] -bottom-1 h-3 rounded-full" aria-hidden />
            <PetSprite
              type={d.pet.type}
              stage={stage}
              pose={pose}
              equipped={d.pet.equipped}
              motion={motionOn}
              tired={tired && mood !== "happy"}
              className="size-full"
              label={d.pet.name}
            />
          </button>
        </div>

        <button
          type="button"
          className="pet-comp-btn mb-1 opacity-85 hover:opacity-100 focus-visible:opacity-100"
          aria-label="Opsi pet pendamping"
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          onClick={() => {
            setHintOpen(false);
            setMenuOpen((v) => !v);
          }}
        >
          <MoreHorizontal className="size-5" aria-hidden />
        </button>
      </div>
    </div>
  );
}
