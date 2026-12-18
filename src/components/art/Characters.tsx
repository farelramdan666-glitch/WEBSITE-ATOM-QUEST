import { useEffect, useState } from "react";
import type { Character, Mood } from "../../core/types";
import { sfx } from "../../core/audio";
import { cn } from "../../utils/cn";

const GREETINGS = [
  "Semangat belajar, ya!",
  "Ayo pecahkan misteri atom!",
  "Klik lagi kalau butuh semangat!",
  "Kamu pasti bisa kuasai materi ini!",
];

export function Researcher({
  kind,
  mood = "normal",
  pose,
  interactive = false,
  speech,
  className = "",
}: {
  kind: Character;
  mood?: Mood;
  pose?: "stand" | "jump";
  interactive?: boolean;
  speech?: string;
  className?: string;
}) {
  const [hopping, setHopping] = useState(false);
  const [bubble, setBubble] = useState<string | null>(null);
  const [blinking, setBlinking] = useState(false);

  // Kedipan berkala halus (simulasi hidup untuk gambar 1 pose)
  useEffect(() => {
    const iv = window.setInterval(() => {
      setBlinking(true);
      window.setTimeout(() => setBlinking(false), 160);
    }, 4400);
    return () => window.clearInterval(iv);
  }, []);

  const triggerHop = () => {
    if (!interactive) return;
    sfx("click");
    setHopping(false);
    window.requestAnimationFrame(() => setHopping(true));
    window.setTimeout(() => setHopping(false), 520);
    const msg = speech || GREETINGS[Math.floor(Math.random() * GREETINGS.length)];
    setBubble(msg);
    window.setTimeout(() => setBubble((cur) => (cur === msg ? null : cur)), 2200);
  };

  const isJump = pose === "jump" || hopping;
  const src =
    kind === "boy"
      ? isJump
        ? "/aset-asli/cowok-lompat.png"
        : "/aset-asli/cowok-full.png"
      : isJump
        ? "/aset-asli/cewek-lompat.png"
        : "/aset-asli/cewek-full.png";

  return (
    <div
      className={cn(
        "relative inline-flex items-end justify-center select-none",
        interactive && "cursor-pointer",
        className
      )}
      onClick={interactive ? triggerHop : undefined}
      onKeyDown={
        interactive
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                triggerHop();
              }
            }
          : undefined
      }
      tabIndex={interactive ? 0 : undefined}
      role={interactive ? "button" : undefined}
      aria-label={interactive ? `Sapa ${kind === "girl" ? "peneliti cewek" : "peneliti cowok"}` : undefined}
      data-mood={mood}
    >
      {bubble && (
        <span
          role="status"
          className="animate-pop pointer-events-none absolute -top-7 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-full border-2 border-navy bg-white px-3 py-1 font-display text-xs font-bold text-navy shadow-md"
        >
          {bubble}
        </span>
      )}
      {blinking && !isJump && (
        <span
          aria-hidden
          className="pointer-events-none absolute top-[18%] left-1/2 z-20 -translate-x-1/2 rounded-full bg-gold/90 px-2 py-0.5 text-[10px] font-bold text-navy opacity-75"
        >
          ✦
        </span>
      )}
      <img
        src={src}
        alt={kind === "girl" ? "Karakter peneliti cewek" : "Karakter peneliti cowok"}
        draggable={false}
        className={cn(
          "h-full w-full object-contain drop-shadow-[0_12px_18px_rgba(9,32,109,0.22)] transition-transform duration-200",
          hopping && "animate-hop",
          mood === "think" && "brightness-[0.98]"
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
