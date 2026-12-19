import type { ReactNode } from "react";
import { ArrowLeft, Play } from "lucide-react";
import { Button, SectionCard } from "./ui";
import { sfx } from "../core/audio";

export function BriefingCard({
  badge,
  icon,
  title,
  points,
  startLabel = "Mulai",
  onStart,
  onBack,
}: {
  badge: string;
  icon: ReactNode;
  title: string;
  points: string[];
  startLabel?: string;
  onStart: () => void;
  onBack: () => void;
}) {
  return (
    <SectionCard className="animate-pop mx-auto max-w-lg text-center">
      <div className="mx-auto mb-3 flex size-16 items-center justify-center rounded-2xl border-[1.5px] border-[var(--min-border-strong)] bg-[var(--min-surface-alt)] text-[var(--min-link)] shadow-xs">
        {icon}
      </div>

      <span className="inline-block rounded-full border border-[var(--min-border)] bg-[var(--min-surface-alt)] px-3 py-0.5 font-display text-xs font-bold uppercase tracking-wider text-[var(--min-link)]">
        {badge}
      </span>

      <h2 className="mt-2 font-display text-2xl font-bold text-[var(--min-text)]">{title}</h2>

      <ul className="mx-auto mt-4 max-w-md space-y-2 text-left text-sm font-semibold text-[var(--min-muted)]">
        {points.slice(0, 3).map((p, i) => (
          <li key={i} className="flex items-start gap-2.5 rounded-xl border border-[var(--min-border)] bg-[var(--min-surface-alt)]/75 px-3.5 py-2.5 text-[var(--min-text)]">
            <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-[var(--min-primary)] font-display text-[11px] font-extrabold text-white">
              {i + 1}
            </span>
            <span className="leading-snug">{p}</span>
          </li>
        ))}
      </ul>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Button
          variant="secondary"
          silent
          onClick={() => {
            sfx("nav_switch");
            onBack();
          }}
        >
          <ArrowLeft className="size-4" aria-hidden /> Kembali
        </Button>
        <Button
          variant="gold"
          silent
          onClick={() => {
            sfx("ui_click");
            onStart();
          }}
        >
          <Play className="size-4" aria-hidden /> {startLabel}
        </Button>
      </div>
    </SectionCard>
  );
}
