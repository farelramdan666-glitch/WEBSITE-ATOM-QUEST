import { useState } from "react";
import type { Mood } from "../../core/types";
import { sfx } from "../../core/audio";
import { cn } from "../../utils/cn";

const CHEERS = ["Meong~ Semangat!", "Kamu pasti bisa!", "Ayo klik aku lagi! ✨", "Jangan lupa beri makan pet-mu!"];

// Maskot: kucing berhoodie hiu memakai aset PNG asli dengan reaksi interaksi & bubble.
export function Mascot({
  mood = "normal",
  interactive = false,
  className = "",
}: {
  mood?: Mood;
  interactive?: boolean;
  className?: string;
}) {
  const [hopping, setHopping] = useState(false);
  const [spark, setSpark] = useState<string | null>(null);

  const onClick = () => {
    if (!interactive) return;
    sfx("click");
    setHopping(false);
    window.requestAnimationFrame(() => setHopping(true));
    window.setTimeout(() => setHopping(false), 480);
    const text = CHEERS[Math.floor(Math.random() * CHEERS.length)];
    setSpark(text);
    window.setTimeout(() => setSpark((cur) => (cur === text ? null : cur)), 2000);
  };

  return (
    <div className={cn("relative inline-flex items-center justify-center select-none", className)}>
      {spark && (
        <span className="animate-pop pointer-events-none absolute -top-6 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-full border-2 border-navy bg-white px-2.5 py-0.5 font-display text-xs font-bold text-navy shadow">
          {spark}
        </span>
      )}
      <img
        src="/aset-asli/pet-kucing.png"
        alt="Maskot kucing berhoodie hiu"
        draggable={false}
        data-mood={mood}
        onClick={interactive ? onClick : undefined}
        className={cn(
          "h-full w-full object-contain drop-shadow-[0_10px_16px_rgba(9,32,109,0.25)] transition-transform duration-200",
          interactive && "cursor-pointer hover:scale-105",
          hopping && "animate-hop"
        )}
      />
    </div>
  );
}
