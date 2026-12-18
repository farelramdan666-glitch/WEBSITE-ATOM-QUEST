import { ArrowRight, Atom, Check, Flame, FlaskConical, Gamepad2, Layers, Sparkles, Table2, Trophy, Zap } from "lucide-react";
import type { ReactNode } from "react";
import { AppShell } from "../components/ui";
import { Reveal } from "../components/Reveal";
import { Tilt3D } from "../components/Tilt3D";
import { go } from "../core/router";
import { sfx } from "../core/audio";
import { useUser } from "../core/store";

function Tile({
  to,
  icon,
  title,
  sub,
  done,
  tone = "blue",
}: {
  to: string;
  icon: ReactNode;
  title: string;
  sub: string;
  done?: boolean | string;
  tone?: "blue" | "gold";
}) {
  return (
    <Reveal className="h-full">
      <Tilt3D maxDeg={4} scale={1.01} className="h-full">
        <button
          type="button"
          onClick={() => {
            sfx("click");
            go(to);
          }}
          className="min-card min-card-interactive flex h-full min-h-[104px] w-full items-center gap-4 p-4 text-left sm:p-5"
        >
          <span className={tone === "gold" ? "min-icon-box is-gold size-13 shrink-0" : "min-icon-box size-13 shrink-0"}>{icon}</span>
          <span className="min-w-0 flex-1">
            <span className="block font-display text-lg font-bold leading-tight text-[var(--min-text)] sm:text-xl">{title}</span>
            <span className="mt-0.5 block text-sm font-semibold text-[var(--min-muted)]">{sub}</span>
          </span>
          {done === true && (
            <span className="min-icon-box is-green size-9 shrink-0 !rounded-full" aria-label="Selesai">
              <Check className="size-5" />
            </span>
          )}
          {typeof done === "string" && (
            <span className="chip shrink-0 bg-[var(--bg-warn-soft)] text-[var(--text-warn-soft)]">{done}</span>
          )}
        </button>
      </Tilt3D>
    </Reveal>
  );
}

export function LabMenu() {
  const d = useUser();
  const p = d.progress;
  const labDone = [p.lab.e1, p.lab.e2, p.lab.e3].filter(Boolean).length;

  return (
    <AppShell
      title="Laboratorium"
      right={
        <span className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[var(--min-border)] bg-[var(--min-surface)] px-3 py-1 font-display text-xs font-bold text-[var(--min-link)] shadow-xs">
          <FlaskConical className="size-3.5" aria-hidden /> {labDone}/3 Selesai
        </span>
      }
    >
      <div className="grid gap-4 md:grid-cols-2">
        <Tile
          to="/lab/periodik"
          icon={<Table2 className="size-7" />}
          title="Tabel Sistem Periodik"
          sub="Data unsur & model Bohr interaktif"
        />
        <Tile
          to="/lab/e1"
          icon={<Zap className="size-7" />}
          title="Hamburan Sinar Alfa"
          sub="Pembuktian inti atom (Rutherford)"
          done={p.lab.e1}
        />
        <Tile
          to="/lab/e2"
          icon={<Atom className="size-7" />}
          title="Atom Builder"
          sub="Rakit proton, neutron, dan elektron"
          done={p.lab.e2}
        />
        <Tile
          to="/lab/e3"
          icon={<Flame className="size-7" />}
          title="Uji Nyala & Spektrum"
          sub="Warna nyala & transisi elektron (Bohr)"
          done={p.lab.e3}
        />
      </div>

      <div className="min-card mt-6 flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5">
        <div className="flex items-center gap-3.5">
          <span className="min-icon-box is-gold size-11 shrink-0">
            <Gamepad2 className="size-5" aria-hidden />
          </span>
          <div>
            <h2 className="font-display text-lg font-bold text-[var(--min-text)]">Uji pemahaman di Arena Game</h2>
            <p className="text-sm font-semibold text-[var(--min-muted)]">Kumpulkan skor tertinggi &amp; koin.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            sfx("click");
            go("/game");
          }}
          className="min-btn min-btn-gold shrink-0"
        >
          <span>Buka Arena Game</span>
          <ArrowRight className="size-4" aria-hidden />
        </button>
      </div>
    </AppShell>
  );
}

export function GameMenu() {
  const d = useUser();
  const p = d.progress;
  const totalSkor = (p.game.g1 ?? 0) + (p.game.g2 ?? 0) + (p.game.g3 ?? 0);

  return (
    <AppShell
      title="Arena Game"
      right={
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[var(--min-border)] bg-[var(--min-surface)] px-3 py-1 font-display text-xs font-bold text-[var(--min-text)] shadow-xs">
            <Trophy className="size-3.5 text-[var(--min-gold)]" aria-hidden /> Skor: {totalSkor}
          </span>
          <button
            type="button"
            onClick={() => {
              sfx("click");
              go("/lab");
            }}
            className="min-btn min-btn-secondary !min-h-[36px] !px-3 !text-xs"
          >
            <FlaskConical className="size-3.5" aria-hidden /> Lab
          </button>
        </div>
      }
    >
      <div className="grid gap-4 md:grid-cols-3">
        <Tile
          tone="gold"
          to="/game/1"
          icon={<Layers className="size-7" />}
          title="Tebak Model Atom"
          sub="Cocokkan tokoh & bukti · 90s"
          done={p.game.g1 ? `Skor ${p.game.g1}` : undefined}
        />
        <Tile
          tone="gold"
          to="/game/2"
          icon={<Gamepad2 className="size-7" />}
          title="Susun Atom"
          sub="Rakit partikel sesuai target"
          done={p.game.g2 ? `Skor ${p.game.g2}` : undefined}
        />
        <Tile
          tone="gold"
          to="/game/3"
          icon={<Sparkles className="size-7" />}
          title="Isi Kulit Elektron"
          sub="Lengkapi kulit K, L, M, N"
          done={p.game.g3 ? `Skor ${p.game.g3}` : undefined}
        />
      </div>
    </AppShell>
  );
}
