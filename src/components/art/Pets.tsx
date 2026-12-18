import { useState } from "react";
import type { Mood, PetType } from "../../core/types";
import { sfx } from "../../core/audio";
import { cn } from "../../utils/cn";

export const EGG_SRC: Record<PetType, string> = {
  fox: "/aset-asli/telur-rubah.png",
  bunny: "/aset-asli/telur-kelinci.png",
  cat: "/aset-asli/telur-kucing.png",
  penguin: "/aset-asli/telur-pinguin.png",
};

export const PET_SRC: Record<PetType, string> = {
  fox: "/aset-asli/pet-rubah.png",
  bunny: "/aset-asli/pet-kelinci.png",
  cat: "/aset-asli/pet-kucing.png",
  penguin: "/aset-asli/pet-pinguin.png",
};

const NAVY = "#09206D";

export function AccessoryOverlay({ equipped }: { equipped: string[] }) {
  if (!equipped.length) return null;
  const has = (id: string) => equipped.includes(id);
  return (
    <svg viewBox="0 0 200 200" className="pointer-events-none absolute inset-0 size-full" aria-hidden>
      {has("jaket") && (
        <g opacity="0.9">
          <path d="M58 142 Q56 178 68 184 L132 184 Q144 178 142 142 L122 138 L100 152 L78 138 Z" fill="#fff" stroke={NAVY} strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M100 152 L100 184" stroke={NAVY} strokeWidth="2.5" />
        </g>
      )}
      {has("kacamata") && (
        <g stroke={NAVY} strokeWidth="3.5" strokeLinejoin="round">
          <rect x="64" y="64" width="32" height="22" rx="7" fill="#FF4F6D" fillOpacity="0.45" />
          <rect x="104" y="64" width="32" height="22" rx="7" fill="#0AAAFD" fillOpacity="0.45" />
          <path d="M96 72 L104 72" fill="none" />
        </g>
      )}
      {has("mahkota") && (
        <path d="M74 36 L78 14 L90 26 L100 10 L110 26 L122 14 L126 36 Z" fill="#F5A623" stroke={NAVY} strokeWidth="3.5" strokeLinejoin="round" />
      )}
      {has("topi") && (
        <g stroke={NAVY} strokeWidth="3.5" strokeLinejoin="round">
          <path d="M84 30 L84 42 Q100 48 116 42 L116 30 Z" fill="#2563EB" />
          <path d="M100 14 L142 26 L100 38 L58 26 Z" fill="#09206D" />
          <path d="M135 28 L135 46" stroke="#F5A623" />
        </g>
      )}
      {has("pita") && (
        <g stroke={NAVY} strokeWidth="3" strokeLinejoin="round" transform="translate(132 34)">
          <path d="M0 0 L-16 -10 L-16 10 Z" fill="#F9B8C4" />
          <path d="M0 0 L16 -10 L16 10 Z" fill="#F9B8C4" />
          <circle r="4.5" fill="#EE7C95" />
        </g>
      )}
    </svg>
  );
}

export function Pet({
  type,
  stage,
  mood = "normal",
  equipped = [],
  interactive = false,
  className = "",
  label,
}: {
  type: PetType;
  stage: 0 | 1 | 2 | 3;
  mood?: Mood;
  equipped?: string[];
  interactive?: boolean;
  className?: string;
  label?: string;
}) {
  const [bouncing, setBouncing] = useState(false);
  const alt = label ?? `Pet ${type}`;

  const onClick = () => {
    if (!interactive) return;
    sfx("click");
    setBouncing(false);
    window.requestAnimationFrame(() => setBouncing(true));
    window.setTimeout(() => setBouncing(false), 500);
  };

  if (stage === 0) {
    return (
      <div
        onClick={interactive ? onClick : undefined}
        className={cn(
          "relative inline-flex items-center justify-center select-none",
          interactive && "cursor-pointer",
          bouncing && "animate-hop",
          className
        )}
        role="img"
        aria-label={`${alt} (telur)`}
      >
        <img
          src={EGG_SRC[type]}
          alt={`${alt} (telur)`}
          draggable={false}
          className="h-full w-full object-contain drop-shadow-[0_12px_16px_rgba(9,32,109,0.22)] animate-wobble"
          style={{ transformOrigin: "50% 90%" }}
        />
      </div>
    );
  }

  const scale = [1, 0.9, 0.96, 1.02][stage];
  const stageFolder = stage === 1 ? "bayi" : stage === 2 ? "remaja" : "dewasa";
  const expr = mood === "sad" ? "sad" : mood === "happy" ? "celebrate" : mood === "think" ? "confident" : "cheer";
  const hdSrc = `/aset-asli/pet-hd/${stageFolder}/${type}-${expr}.png`;
  return (
    <div
      onClick={interactive ? onClick : undefined}
      className={cn(
        "relative inline-flex items-center justify-center select-none",
        interactive && "cursor-pointer",
        bouncing && "animate-hop",
        className
      )}
      role="img"
      aria-label={`${alt}, mood ${mood}`}
      data-mood={mood}
    >
      <div className="relative flex h-full w-full items-center justify-center animate-breathe transition-transform duration-300" style={{ transform: `scale(${scale})` }}>
        <img
          src={hdSrc}
          alt={alt}
          draggable={false}
          onError={(e) => {
            if (e.currentTarget.src !== PET_SRC[type]) e.currentTarget.src = PET_SRC[type];
          }}
          className="h-full w-full object-contain drop-shadow-[0_12px_16px_rgba(9,32,109,0.25)]"
        />
        <AccessoryOverlay equipped={equipped} />
      </div>
    </div>
  );
}
