import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ButtonHTMLAttributes, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, Check, ChevronRight, Coins, Info, Minus, Moon, Plus, Sun, Volume2, VolumeX, X } from "lucide-react";
import { cn } from "../utils/cn";
import { bgmTrackForRoute, isAutoplayBlocked, setBgmTrack, sfx, subscribeAudioState, unlockAudio, wasJustAutoUnlocked } from "../core/audio";
import { DEFAULT_FONT_SCALE } from "../core/storage";
import { currentPath, go } from "../core/router";
import { useApp, useUser } from "../core/store";
import { levelProgress, petMood } from "../core/gamification";
import { AvatarHead } from "./art/Characters";
import { EGG_SRC, PET_SRC } from "./art/Pets";
import { petHdSrc } from "./PetSprite";
import { sup } from "../data/unsur";

type Variant = "primary" | "gold" | "green" | "danger" | "secondary";

export function Button({
  variant = "primary",
  size = "md",
  round = false,
  className,
  onClick,
  children,
  silent,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: "sm" | "md" | "lg"; round?: boolean; silent?: boolean }) {
  return (
    <button
      type="button"
      {...props}
      onClick={(e) => {
        if (!silent) sfx("click");
        onClick?.(e);
      }}
      className={cn("btn", `btn-${variant}`, round && "btn-round", size === "sm" && "btn-sm", size === "lg" && "btn-lg", className)}
    >
      {children}
    </button>
  );
}

export function AssetButton({
  src,
  alt,
  className = "",
  imgClassName = "",
  onClick,
  silent,
  disabled,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { src: string; alt: string; imgClassName?: string; silent?: boolean }) {
  return (
    <button
      type="button"
      aria-label={alt}
      disabled={disabled}
      {...props}
      onClick={(e) => {
        if (!silent) sfx("click");
        onClick?.(e);
      }}
      className={cn("btn-asset group relative inline-flex items-center justify-center overflow-hidden bg-transparent p-0 border-0", className)}
    >
      <img src={src} alt={alt} draggable={false} className={cn("block h-full w-full object-contain select-none", imgClassName)} />
      <span aria-hidden className="btn-asset-shine" />
    </button>
  );
}

export function usePrefersReduced() {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

export function Typewriter({ text, speed = 18, onDone }: { text: string; speed?: number; onDone?: () => void }) {
  const reduced = usePrefersReduced();
  const [n, setN] = useState(reduced ? text.length : 0);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    if (reduced) {
      done.current?.();
      return;
    }
    setN(0);
    let i = 0;
    const t = window.setInterval(() => {
      i++;
      setN(i);
      if (i >= text.length) {
        window.clearInterval(t);
        done.current?.();
      }
    }, speed);
    return () => window.clearInterval(t);
  }, [text, speed, reduced]);
  return (
    <span aria-label={text}>
      <span aria-hidden>{text.slice(0, n)}</span>
    </span>
  );
}

export function Bubble({
  children,
  tail = "none",
  className,
}: {
  children: ReactNode;
  tail?: "bottom-left" | "bottom-right" | "left" | "none";
  className?: string;
}) {
  return (
    <div data-tail={tail} className={cn("bubble", className)}>
      {children}
    </div>
  );
}

export function ProgressBar({ pct, className, label }: { pct: number; className?: string; label?: string }) {
  return (
    <div
      className={cn("min-progress", className)}
      role="progressbar"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <div className="min-progress-fill is-gold" style={{ width: `${Math.max(0, Math.min(100, pct))}%` }} />
    </div>
  );
}

export function Modal({ open, onClose, title, children, actions }: { open: boolean; onClose?: () => void; title?: string; children: ReactNode; actions?: ReactNode }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    // Hanya fokuskan kontainer modal bila belum ada input/elemen di dalam modal yang sudah mendapat fokus (mis. autoFocus)
    if (boxRef.current && !boxRef.current.contains(document.activeElement)) {
      boxRef.current.focus({ preventScroll: true });
    }
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current?.();
    };
    window.addEventListener("keydown", k);
    return () => {
      window.removeEventListener("keydown", k);
      prev?.focus?.({ preventScroll: true });
    };
  }, [open]);
  if (!open) return null;
  const content = (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-navy/50 px-3 pt-[max(12px,env(safe-area-inset-top))] pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur-[2px] sm:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && onClose) {
          sfx("ui_click");
          onClose();
        }
      }}
    >
      <div
        ref={boxRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title || "Dialog"}
        className="glass animate-pop flex max-h-[85dvh] w-full max-w-[92vw] flex-col overflow-hidden !p-0 focus:outline-none sm:max-w-lg"
      >
        {(title || onClose) && (
          <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-[var(--min-border)] bg-[var(--min-surface)]/95 px-4 py-3 backdrop-blur-md sm:px-6 sm:py-3.5">
            <h2 className="min-w-0 flex-1 truncate font-display text-lg font-bold text-[var(--min-text)] sm:text-xl">
              {title ?? ""}
            </h2>
            {onClose && (
              <button
                type="button"
                aria-label="Tutup popup"
                onClick={() => {
                  sfx("ui_click");
                  onClose();
                }}
                className="flex size-11 min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--min-border)] bg-[var(--min-surface-alt)] text-[var(--min-text)] transition-colors hover:bg-[var(--min-surface)]"
              >
                <X className="size-5" aria-hidden />
              </button>
            )}
          </div>
        )}
        <div className="scroll-thin flex-1 overflow-y-auto px-4 py-4 text-[var(--min-text)] sm:px-6 sm:py-5">
          {children}
        </div>
        {actions && (
          <div className="flex flex-wrap items-center justify-center gap-3 border-t border-[var(--min-border)] bg-[var(--min-surface)]/95 px-4 py-3 sm:px-6 sm:py-3.5">
            {actions}
          </div>
        )}
      </div>
    </div>
  );
  return typeof document !== "undefined" ? createPortal(content, document.body) : content;
}

export function ConfirmModal({
  open,
  title,
  text,
  yes = "Ya",
  no = "Tidak",
  danger,
  onYes,
  onNo,
}: {
  open: boolean;
  title: string;
  text: string;
  yes?: string;
  no?: string;
  danger?: boolean;
  onYes: () => void;
  onNo: () => void;
}) {
  return (
    <Modal
      open={open}
      onClose={onNo}
      title={title}
      actions={
        <>
          <Button variant="secondary" onClick={onNo}>
            {no}
          </Button>
          <Button variant={danger ? "danger" : "primary"} onClick={onYes}>
            {yes}
          </Button>
        </>
      }
    >
      <p className="text-center text-base leading-relaxed">{text}</p>
    </Modal>
  );
}

export function ToastLayer() {
  const { toasts } = useApp();
  const visible = toasts.slice(-3);
  if (visible.length === 0) return null;

  const layer = (
    <div
      className="pointer-events-none fixed left-1/2 top-[max(68px,calc(60px+env(safe-area-inset-top)))] z-[120] flex w-[min(92vw,380px)] -translate-x-1/2 flex-col items-center gap-2.5 sm:left-auto sm:right-5 sm:top-[78px] sm:w-auto sm:max-w-[380px] sm:translate-x-0 sm:items-end"
      role="status"
      aria-live="polite"
    >
      {visible.map((t) => (
        <div
          key={t.id}
          style={{ animation: "toastIn .22s ease both" }}
          className={cn(
            "pointer-events-none flex w-full max-w-full items-center gap-2.5 rounded-2xl border-[1.5px] border-[var(--min-border)] px-4 py-2.5 font-display text-sm font-bold leading-snug shadow-[var(--min-shadow-hover)] backdrop-blur-md sm:w-auto",
            t.kind === "ok" && "bg-[var(--bg-success-soft)] text-[var(--text-success-soft)]",
            t.kind === "bad" && "bg-[#c92a2a] text-white",
            t.kind === "reward" && "bg-gold text-[#09206d]",
            t.kind === "info" && "bg-[var(--navy-deep)] text-white"
          )}
        >
          {t.kind === "ok" && <Check className="size-4 shrink-0 sm:size-5" aria-hidden />}
          {t.kind === "bad" && <X className="size-4 shrink-0 sm:size-5" aria-hidden />}
          {t.kind === "reward" && <Coins className="size-4 shrink-0 sm:size-5" aria-hidden />}
          {t.kind === "info" && <Info className="size-4 shrink-0 sm:size-5" aria-hidden />}
          <span className="line-clamp-2 break-words">{t.text}</span>
        </div>
      ))}
    </div>
  );

  return typeof document !== "undefined" ? createPortal(layer, document.body) : layer;
}

export function CelebrationLayer() {
  const { celebrations, dismissCelebration, data } = useApp();
  const c = celebrations[0];
  const isHatch = !!c && c.title.includes("Menetas") && !!data;
  const [hatchPhase, setHatchPhase] = useState<"shake" | "crack" | "pop">("shake");

  useEffect(() => {
    if (!isHatch) return;
    setBgmTrack("pet");
    setHatchPhase("shake");
    const t1 = window.setTimeout(() => setHatchPhase("crack"), 650);
    const t2 = window.setTimeout(() => setHatchPhase("pop"), 1450);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      // Kembalikan BGM ke track rute aktif setelah selebrasi menetas selesai
      const p = currentPath();
      if (p && p !== "/") setBgmTrack(bgmTrackForRoute(p));
    };
  }, [c?.id, isHatch]);

  const pieces = useMemo(
    () =>
      Array.from({ length: 34 }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 1.4,
        dur: 2.4 + Math.random() * 1.8,
        e: ["⚛️", "✨", "⭐", "🔹", "🟡"][i % 5],
        size: 16 + Math.random() * 18,
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [c?.id]
  );
  if (!c) return null;
  return (
    <div className="fixed inset-0 z-[130] flex items-center justify-center bg-navy/60 p-4 backdrop-blur-xs">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        {(!isHatch || hatchPhase === "pop") &&
          pieces.map((p, i) => (
            <span key={i} className="absolute top-0" style={{ left: `${p.left}%`, fontSize: p.size, animation: `confetti ${p.dur}s linear ${p.delay}s infinite` }}>
              {p.e}
            </span>
          ))}
      </div>
      <div role="alertdialog" aria-label={c.title} className="glass animate-pop relative w-full max-w-sm p-7 text-center">
        {isHatch && data ? (
          <div className="relative mx-auto flex h-44 w-44 items-center justify-center">
            {hatchPhase !== "pop" ? (
              <div className={cn("relative h-40 w-32", hatchPhase === "shake" ? "animate-shake" : "animate-shake scale-105")}>
                <img src={EGG_SRC[data.pet.type]} alt="Telur menetas" className="size-full object-contain drop-shadow-lg" />
                {hatchPhase === "crack" && (
                  <svg viewBox="0 0 100 130" className="pointer-events-none absolute inset-0 size-full animate-pop" aria-hidden>
                    <path d="M50 22 L42 46 L58 58 L40 82 L55 102" fill="none" stroke="#09206D" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M58 58 L74 48 M42 46 L26 52" fill="none" stroke="#F5A623" strokeWidth="3" strokeLinecap="round" />
                  </svg>
                )}
              </div>
            ) : (
              <img
                src={petHdSrc(data.pet.type, 1, "celebrate")}
                alt={data.pet.name}
                onError={(e) => {
                  if (e.currentTarget.src !== PET_SRC[data.pet.type]) e.currentTarget.src = PET_SRC[data.pet.type];
                }}
                className="h-44 w-44 animate-hop object-contain drop-shadow-[0_14px_20px_rgba(9,32,109,0.3)]"
              />
            )}
          </div>
        ) : (
          <div className="animate-bounce-soft text-7xl" aria-hidden>
            {c.emoji}
          </div>
        )}
        <h2 className="mt-2 font-display text-3xl font-bold text-[var(--min-text)]">{c.title}</h2>
        <p className="mt-2 text-base font-semibold text-[var(--min-text)]">{c.text}</p>
        <Button variant="gold" className="mt-5" onClick={dismissCelebration}>
          Lanjut!
        </Button>
      </div>
    </div>
  );
}

export function MuteButton({ className }: { className?: string }) {
  const { settings, setSettings } = useApp();
  const on = settings.music || settings.sfx;
  const autoplayWaiting = useSyncExternalStore(subscribeAudioState, isAutoplayBlocked, () => false);
  const needsStart = on && autoplayWaiting;

  return (
    <Button
      variant="secondary"
      round
      className={cn("relative", className)}
      title={needsStart ? "Ketuk untuk menyalakan musik" : on ? "Matikan suara" : "Hidupkan suara"}
      aria-label={needsStart ? "Aktifkan musik latar" : on ? "Matikan suara" : "Hidupkan suara"}
      aria-pressed={!on}
      onClick={() => {
        // Jika browser menahan autoplay awal, klik pertama langsung menyalakan BGM (tidak perlu mati-nyalakan)
        if (on && (autoplayWaiting || wasJustAutoUnlocked(600))) {
          unlockAudio(true);
          return;
        }
        if (!on) unlockAudio(false);
        setSettings({ music: !on, sfx: !on });
      }}
    >
      {on ? <Volume2 className="size-6" /> : <VolumeX className="size-6" />}
      {needsStart && (
        <span
          aria-hidden
          className="pointer-events-none absolute -top-0.5 -right-0.5 flex size-2.5"
        >
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-[var(--min-accent)] opacity-75" />
          <span className="relative inline-flex size-2.5 rounded-full bg-[var(--min-accent)]" />
        </span>
      )}
    </Button>
  );
}

export function ThemeToggleButton({ className }: { className?: string }) {
  const { settings, setSettings } = useApp();
  const isDark =
    settings.theme === "dark" ||
    ((settings.theme ?? "auto") === "auto" &&
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-color-scheme: dark)").matches);

  return (
    <Button
      variant="secondary"
      round
      className={className}
      aria-label={isDark ? "Ganti ke mode terang" : "Ganti ke mode gelap"}
      title={isDark ? "Mode Terang" : "Mode Gelap"}
      onClick={() => setSettings({ theme: isDark ? "light" : "dark" })}
    >
      {isDark ? <Sun className="size-5 text-gold" /> : <Moon className="size-5" />}
    </Button>
  );
}

export function StatusBar() {
  const d = useUser();
  const lp = levelProgress(d.stats.xp);
  const mood = petMood(d);
  return (
    <div className="panel flex flex-wrap items-center gap-x-4 gap-y-1 px-3 py-2 text-sm font-bold">
      <div className="flex items-center gap-2">
        <AvatarHead kind={d.profile.character} size={34} />
        <span className="max-w-[9rem] truncate font-display text-base">{d.profile.name}</span>
      </div>
      <span className="chip bg-[var(--accent)] text-[var(--text-on-accent)]">
        Lv {lp.level}
      </span>
      <div className="flex min-w-[8rem] flex-1 items-center gap-2">
        <span className="font-display text-[var(--accent-gold)]">
          XP
        </span>
        <ProgressBar pct={lp.pct} className="h-4 flex-1" label="Progres XP level" />
        <span className="whitespace-nowrap text-xs">
          {lp.cur}/{lp.need}
        </span>
      </div>
      <span className="flex items-center gap-1" aria-label={`${d.stats.coins} koin`}>
        <Coins className="size-5 text-gold" aria-hidden /> {d.stats.coins}
      </span>
      <span title={`Mood ${d.pet.name}`} aria-label={`Mood pet: ${mood}`}>
        {mood === "happy" ? "😊" : mood === "sad" ? "😢" : "🙂"}
      </span>
    </div>
  );
}

export function SettingsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { settings, setSettings } = useApp();
  const [isNativeFs, setIsNativeFs] = useState(false);
  const [focusWide, setFocusWide] = useState(() =>
    typeof document !== "undefined" ? document.documentElement.dataset.wideMode === "true" : false
  );
  const [fsNote, setFsNote] = useState("");

  useEffect(() => {
    const syncFs = () => {
      const doc = document as Document & { webkitFullscreenElement?: Element | null };
      const active = Boolean(document.fullscreenElement || doc.webkitFullscreenElement);
      setIsNativeFs(active);
      if (!active) {
        setFsNote((prev) => (prev.includes("Layar penuh aktif") ? "" : prev));
      }
    };
    syncFs();
    document.addEventListener("fullscreenchange", syncFs);
    document.addEventListener("webkitfullscreenchange", syncFs);
    return () => {
      document.removeEventListener("fullscreenchange", syncFs);
      document.removeEventListener("webkitfullscreenchange", syncFs);
    };
  }, []);

  const fsActive = isNativeFs || focusWide;

  const toggleFullscreen = async () => {
    sfx("ui_click");
    const doc = document as Document & {
      webkitFullscreenElement?: Element | null;
      webkitExitFullscreen?: () => Promise<void> | void;
    };
    const rootEl = document.documentElement as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void> | void;
    };

    if (fsActive) {
      try {
        if (document.fullscreenElement && document.exitFullscreen) {
          await document.exitFullscreen();
        } else if (doc.webkitFullscreenElement && doc.webkitExitFullscreen) {
          await doc.webkitExitFullscreen();
        }
      } catch {
        // abaikan
      }
      delete document.documentElement.dataset.wideMode;
      setFocusWide(false);
      setIsNativeFs(false);
      setFsNote("Mode layar penuh dinonaktifkan.");
      return;
    }

    try {
      if (rootEl.requestFullscreen) {
        await rootEl.requestFullscreen();
        setIsNativeFs(true);
        setFsNote("Layar penuh aktif (tekan Esc untuk keluar).");
        return;
      }
      if (rootEl.webkitRequestFullscreen) {
        await rootEl.webkitRequestFullscreen();
        setIsNativeFs(true);
        setFsNote("Layar penuh aktif.");
        return;
      }
    } catch {
      // Fallback ke Mode Fokus Layar Lebar (mis. iOS Safari / WebKit)
    }

    document.documentElement.dataset.wideMode = "true";
    setFocusWide(true);
    setFsNote("Perangkat memakai Mode Fokus Layar Lebar sebagai pengganti layar penuh.");
  };

  const tog = (label: string, on: boolean, f: () => void) => (
    <div className="flex items-center justify-between gap-3 py-2">
      <span className="font-display text-base font-bold text-[var(--min-text)] sm:text-lg">{label}</span>
      <button role="switch" aria-checked={on} aria-label={label} onClick={f} className={`relative h-8 w-14 shrink-0 cursor-pointer rounded-full border border-[var(--min-border-strong)] transition-colors ${on ? "bg-[var(--min-primary)]" : "bg-[var(--min-track)]"}`}>
        <span className={`absolute top-0.5 size-6.5 rounded-full bg-white shadow-xs transition-all ${on ? "left-7" : "left-0.5"}`} />
      </button>
    </div>
  );
  return (
    <Modal open={open} onClose={onClose} title="Pengaturan" actions={<Button onClick={onClose}>Selesai</Button>}>
      {tog("Musik latar (BGM)", settings.music, () => {
        sfx("ui_click");
        if (!settings.music) unlockAudio(false);
        setSettings({ music: !settings.music });
      })}
      {tog("Efek suara (SFX)", settings.sfx, () => {
        sfx("ui_click");
        setSettings({ sfx: !settings.sfx });
      })}
      {tog("Layar Penuh", fsActive, () => void toggleFullscreen())}
      {fsNote && (
        <p role="status" className="mb-2 rounded-xl border border-[var(--min-border)] bg-[var(--min-surface-alt)] px-3 py-2 text-xs font-semibold text-[var(--min-muted)]">
          {fsNote}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3 py-2">
        <span className="font-display text-base font-bold sm:text-lg">Tema tampilan</span>
        <div className="flex items-center gap-1.5">
          {(
            [
              ["auto", "Otomatis"],
              ["light", "Terang"],
              ["dark", "Gelap"],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => {
                sfx("ui_click");
                setSettings({ theme: val });
              }}
              aria-pressed={(settings.theme ?? "auto") === val}
              className={cn(
                "min-h-[40px] cursor-pointer rounded-full border-2 px-3 py-1 font-display text-xs font-bold transition-colors",
                (settings.theme ?? "auto") === val ? "border-[var(--accent)] bg-[var(--ice)] text-[var(--text-main)]" : "border-[var(--line)] bg-[var(--surface)] text-[var(--text-muted)]"
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 py-2">
        <span className="font-display text-base font-bold sm:text-lg">Ukuran teks</span>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            round
            variant="secondary"
            aria-label="Perkecil teks"
            disabled={settings.fontScale <= 0.9}
            onClick={() =>
              setSettings({
                fontScale: Math.max(0.9, +(settings.fontScale - 0.1).toFixed(1)),
                fontScaleManual: true,
              })
            }
          >
            <Minus className="size-5" />
          </Button>
          <span className="w-12 text-center font-bold">{Math.round(settings.fontScale * 100)}%</span>
          <Button
            round
            variant="primary"
            aria-label="Perbesar teks"
            disabled={settings.fontScale >= 1.5}
            onClick={() =>
              setSettings({
                fontScale: Math.min(1.5, +(settings.fontScale + 0.1).toFixed(1)),
                fontScaleManual: true,
              })
            }
          >
            <Plus className="size-5" />
          </Button>
          <button
            type="button"
            disabled={Math.round(settings.fontScale * 100) === Math.round(DEFAULT_FONT_SCALE * 100)}
            onClick={() => {
              sfx("ui_click");
              setSettings({ fontScale: DEFAULT_FONT_SCALE, fontScaleManual: true });
            }}
            className="min-btn min-btn-secondary !min-h-[38px] !px-3 !text-xs disabled:opacity-50"
          >
            Normal (120%)
          </button>
        </div>
      </div>
      <p className="mt-2 text-xs font-semibold text-[var(--min-muted)] sm:text-sm">
        Animasi otomatis berkurang jika perangkatmu memakai mode kurangi gerakan.
      </p>
    </Modal>
  );
}

const PARENT_LABEL: Record<string, string> = {
  "/materi": "Materi",
  "/lab": "Laboratorium",
  "/game": "Game",
  "/kuis": "Kuis",
  "/pet": "Pet",
};

export function AppShell({
  title,
  back = "/home",
  children,
  right,
}: {
  title: string;
  back?: string | null;
  children: ReactNode;
  wide?: boolean;
  dim?: boolean;
  right?: ReactNode;
  hideStatus?: boolean;
}) {
  const path = currentPath();
  const parentLabel = back && back !== "/home" ? PARENT_LABEL[back] : null;
  const isChild = back && back !== "/home";

  return (
    <div className="w-full space-y-4">
      {/* Breadcrumb sederhana */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm font-semibold text-[var(--text-muted)]">
        <button
          type="button"
          onClick={() => {
            sfx("nav_switch");
            go("/home");
          }}
          className="cursor-pointer rounded px-1 py-0.5 hover:text-[var(--text-main)] hover:underline"
        >
          Beranda
        </button>
        {parentLabel && back && (
          <>
            <ChevronRight className="size-4 shrink-0 opacity-70" aria-hidden />
            <button
              type="button"
              onClick={() => {
                sfx("nav_switch");
                go(back);
              }}
              className="cursor-pointer rounded px-1 py-0.5 hover:text-[var(--text-main)] hover:underline"
            >
              {parentLabel}
            </button>
          </>
        )}
        {path !== "/home" && (
          <>
            <ChevronRight className="size-4 shrink-0 opacity-70" aria-hidden />
            <span className="font-bold text-[var(--text-main)]" aria-current="page">
              {title}
            </span>
          </>
        )}
      </nav>

      {/* Judul halaman di dalam konten */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {isChild && back && (
            <button
              type="button"
              onClick={() => go(back)}
              aria-label={`Kembali ke ${parentLabel ?? "sebelumnya"}`}
              className="flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--text-main)] shadow-xs transition-colors hover:bg-[var(--surface-soft)]"
            >
              <ArrowLeft className="size-5" />
            </button>
          )}
          <h1 data-page-title tabIndex={-1} className="truncate font-display text-2xl font-bold text-[var(--text-main)] focus:outline-none sm:text-[32px]">
            {title}
          </h1>
        </div>
        {right && <div className="flex items-center gap-2">{right}</div>}
      </div>

      <div className="animate-page">{children}</div>
    </div>
  );
}

export function HeaderIcons({ onSettings }: { onSettings: () => void }) {
  return (
    <>
      <AssetButton src="/aset-asli/btn-setting.png" alt="Pengaturan" className="size-12 shrink-0" onClick={onSettings} />
      <AssetButton src="/aset-asli/btn-profil.png" alt="Profil" className="size-12 shrink-0" onClick={() => go("/profil")} />
    </>
  );
}

export function Notasi({ a, z, sym, charge = 0, big }: { a: number | string; z: number | string; sym: string; charge?: number; big?: boolean }) {
  const ch = charge === 0 ? "" : `${Math.abs(charge) > 1 ? Math.abs(charge) : ""}${charge > 0 ? "+" : "−"}`;
  return (
    <span className="inline-flex items-center align-middle font-display font-bold" aria-label={`${sym} nomor massa ${a} nomor atom ${z}${ch ? " muatan " + ch : ""}`}>
      <span className={cn("mr-0.5 flex flex-col items-end leading-none", big ? "text-lg" : "text-xs")}>
        <span>{a}</span>
        <span className="mt-0.5">{z}</span>
      </span>
      <span className={big ? "text-5xl" : "text-2xl"}>{sym}</span>
      {ch && <span className={cn("self-start font-bold", big ? "text-xl" : "text-sm")}>{ch}</span>}
    </span>
  );
}

export function SectionCard({ title, children, className }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section className={cn("glass-soft p-5", className)}>
      {title && <h2 className="mb-3 font-display text-xl font-bold text-[var(--text-main)]">{title}</h2>}
      {children}
    </section>
  );
}

export function Legend({ items }: { items: { color: string; label: string }[] }) {
  return (
    <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold" aria-label="Legenda">
      {items.map((i) => (
        <li key={i.label} className="flex items-center gap-1.5">
          <span
            className="inline-block size-3.5 rounded-full shadow-xs"
            style={{
              background: `radial-gradient(circle at 35% 30%, #ffffff 0%, ${i.color} 55%, rgba(9,32,109,0.45) 100%)`,
            }}
            aria-hidden
          />
          {i.label}
        </li>
      ))}
    </ul>
  );
}

export { sup };
