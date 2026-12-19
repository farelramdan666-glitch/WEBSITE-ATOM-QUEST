import { useRef, useState } from "react";
import type { Character, Mood } from "../../core/types";
import { sfx } from "../../core/audio";
import { useMicroIdle } from "../../core/useMicroIdle";
import { cn } from "../../utils/cn";

const GREETINGS = [
  "Semangat belajar, ya!",
  "Ayo pecahkan misteri atom!",
  "Siap jelajahi struktur atom?",
  "Kamu pasti bisa kuasai materi ini!",
];

export function Researcher({
  kind,
  mood = "normal",
  pose,
  interactive = false,
  speech,
  hideBubble = false,
  idleOffsetMs = 0,
  idleIntensity = "normal",
  groundShadow = false,
  className = "",
}: {
  kind: Character;
  mood?: Mood;
  pose?: "stand" | "jump";
  interactive?: boolean;
  speech?: string;
  hideBubble?: boolean;
  idleOffsetMs?: number;
  idleIntensity?: "subtle" | "normal";
  groundShadow?: boolean;
  className?: string;
}) {
  const [reactPose, setReactPose] = useState<null | "wave" | "thumbs" | "jump">(null);
  const [bouncing, setBouncing] = useState(false);
  const [sparkId, setSparkId] = useState<number | null>(null);
  const [hovered, setHovered] = useState(false);
  const [bubble, setBubble] = useState<string | null>(null);
  const [fallback, setFallback] = useState(false);
  const lastHoverSfx = useRef(0);

  const isReacting = pose === "jump" || reactPose !== null || bouncing;
  const micro = useMicroIdle({
    enabled: !isReacting && !hovered,
    offsetMs: idleOffsetMs + (kind === "girl" ? 1300 : 200),
    intensity: idleIntensity,
  });

  const triggerClick = () => {
    if (!interactive) return;
    sfx("ui_click");
    const next: "wave" | "thumbs" | "jump" = Math.random() < 0.45 ? "wave" : Math.random() < 0.75 ? "thumbs" : "jump";
    const id = Date.now();
    setReactPose(next);
    setBouncing(false);
    setSparkId(id);
    window.requestAnimationFrame(() => setBouncing(true));
    window.setTimeout(() => setBouncing(false), 540);
    window.setTimeout(() => setReactPose((cur) => (cur === next ? null : cur)), 820);
    window.setTimeout(() => setSparkId((cur) => (cur === id ? null : cur)), 1100);
    if (!hideBubble) {
      const msg = speech || GREETINGS[Math.floor(Math.random() * GREETINGS.length)];
      setBubble(msg);
      window.setTimeout(() => setBubble((cur) => (cur === msg ? null : cur)), 2200);
    }
  };

  const handleMouseEnter = () => {
    if (!interactive) return;
    setHovered(true);
    const now = performance.now();
    if (now - lastHoverSfx.current > 900) {
      lastHoverSfx.current = now;
      sfx("ui_click");
    }
  };

  let src: string;
  if (fallback) {
    src =
      kind === "boy"
        ? isReacting
          ? "/aset-asli/cowok-lompat.png"
          : "/aset-asli/cowok-full.png"
        : isReacting
          ? "/aset-asli/cewek-lompat.png"
          : "/aset-asli/cewek-full.png";
  } else if (pose === "jump" || reactPose === "jump") {
    src = `/aset-asli/char-hd/${kind}-jump.png`;
  } else if (reactPose === "wave") {
    src = `/aset-asli/char-hd/${kind}-wave.png`;
  } else if (reactPose === "thumbs" || hovered) {
    src = `/aset-asli/char-hd/${kind}-thumbs.png`;
  } else if (mood === "think" && kind === "boy") {
    src = `/aset-asli/char-hd/boy-think.png`;
  } else if (micro.isBlinking) {
    src = `/aset-asli/char-hd/${kind}-blink.png`;
  } else {
    src = `/aset-asli/char-hd/${kind}-idle.png`;
  }

  // Pada blink frame asli (foto mata tertutup), jangan squash vertikal lagi agar kepala tidak bergeser
  const imgStyle = micro.isBlinking && !fallback ? { transformOrigin: "50% 92%" } : micro.style;

  return (
    <div
      className={cn(
        "relative inline-flex items-end justify-center select-none",
        interactive && "cursor-pointer",
        className
      )}
      onClick={interactive ? triggerClick : undefined}
      onMouseEnter={interactive ? handleMouseEnter : undefined}
      onMouseLeave={interactive ? () => setHovered(false) : undefined}
      onKeyDown={
        interactive
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                triggerClick();
              }
            }
          : undefined
      }
      tabIndex={interactive ? 0 : undefined}
      role={interactive ? "button" : undefined}
      aria-label={interactive ? `Sapa ${kind === "girl" ? "peneliti cewek" : "peneliti cowok"}` : undefined}
      data-mood={mood}
    >
      {!hideBubble && bubble && (
        <span
          role="status"
          className="animate-pop pointer-events-none absolute -top-7 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-full border-2 border-navy bg-white px-3 py-1 font-display text-xs font-bold text-navy shadow-md"
        >
          {bubble}
        </span>
      )}
      {sparkId !== null && (
        <div key={sparkId} className="pointer-events-none absolute inset-x-0 top-1 z-20 flex justify-center gap-2" aria-hidden>
          <span className="animate-emote text-base text-[var(--min-gold)]">✨</span>
          <span className="animate-emote text-sm text-[var(--min-primary)]" style={{ animationDelay: "90ms" }}>
            ★
          </span>
        </div>
      )}
      {groundShadow && (
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-x-[20%] bottom-[10px] z-0 h-3.5 rounded-full blur-[1.5px] transition-all duration-200",
            bouncing ? "scale-x-75 opacity-35" : "scale-x-100 opacity-95"
          )}
          style={{
            background:
              "radial-gradient(closest-side, rgba(9, 32, 109, 0.34), rgba(9, 32, 109, 0.12) 60%, transparent 100%)",
          }}
        />
      )}
      <img
        src={src}
        alt={kind === "girl" ? "Karakter peneliti cewek" : "Karakter peneliti cowok"}
        draggable={false}
        onError={() => setFallback(true)}
        style={imgStyle}
        className={cn(
          "relative z-10 h-full w-full object-contain drop-shadow-[0_10px_14px_rgba(9,32,109,0.18)]",
          bouncing && "animate-hop",
          hovered && !bouncing && "-translate-y-1 scale-[1.03] transition-transform duration-150"
        )}
      />
    </div>
  );
}

export function AvatarHead({ kind, size = 40, className = "" }: { kind: Character; size?: number; className?: string }) {
  const src = kind === "girl" ? "/aset-asli/cewek-avatar.png" : "/aset-asli/cowok-avatar.png";
  return (
    <img
      src={src}
      width={size}
      height={size}
      alt={kind === "girl" ? "Avatar cewek" : "Avatar cowok"}
      draggable={false}
      style={{ width: size, height: size }}
      className={cn("rounded-full border-[2.5px] border-navy bg-[#e4f0fe] object-cover object-top select-none", className)}
    />
  );
}
