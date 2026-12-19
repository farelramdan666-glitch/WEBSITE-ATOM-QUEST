import { useRef, useState, type ReactNode } from "react";
import { Gamepad2 } from "lucide-react";
import { AppShell, Button, SectionCard } from "../components/ui";
import { BriefingCard } from "../components/BriefingCard";
import { setBgmTrack } from "../core/audio";
import { go } from "../core/router";
import { useApp, useUser } from "../core/store";
import { emitPetEvent } from "../core/petBus";

export type GameKey = "g1" | "g2" | "g3";

export function useGameFinish(key: GameKey) {
  const d = useUser();
  const { update, reward, notify, markMission } = useApp();
  const done = useRef(false);
  const best = d.progress.game[key];
  return {
    best,
    finish: (score: number) => {
      if (done.current) return { xp: 0, coins: 0, record: false };
      done.current = true;
      emitPetEvent(score >= 50 ? "game_bagus" : "game_biasa");
      markMission("game");
      const record = score > best;
      update((x) => ({ ...x, progress: { ...x.progress, game: { ...x.progress.game, [key]: Math.max(best, score) } } }));
      if (score <= 0) {
        notify("info", "Belum ada skor. Coba lagi, ya!");
        return { xp: 0, coins: 0, record: false };
      }
      const xp = record ? 20 + Math.round((30 * score) / 100) : 5;
      const coins = record ? 10 + Math.round((20 * score) / 100) : 2;
      reward(xp, coins, record ? "Rekor baru!" : "Game selesai!");
      return { xp, coins, record };
    },
    reset: () => {
      done.current = false;
    },
  };
}

export function GameResult({ score, best, record, xp, coins, onAgain, extra }: { score: number; best: number; record: boolean; xp: number; coins: number; onAgain: () => void; extra?: ReactNode }) {
  return (
    <SectionCard className="animate-pop text-center">
      <div className="text-7xl" aria-hidden>
        {score >= 80 ? "🏆" : score >= 50 ? "🎉" : "💪"}
      </div>
      <h2 className="mt-2 font-display text-3xl font-bold">Skor: {score}</h2>
      <p className="font-semibold">Skor tertinggi: {Math.max(best, score)} {record && "· 🎖️ Rekor baru!"}</p>
      <p className="mt-2 font-display text-lg font-bold">
        +{xp} XP · +{coins} koin
      </p>
      {!record && <p className="text-sm">Hadiah penuh diberikan saat kamu memecahkan skor tertinggimu.</p>}
      {extra}
      <div className="mt-4 flex flex-wrap justify-center gap-3">
        <Button variant="gold" onClick={onAgain}>
          Main lagi
        </Button>
        <Button variant="secondary" onClick={() => go("/game")}>
          Kembali ke Game
        </Button>
      </div>
    </SectionCard>
  );
}

/**
 * Kerangka game langsung masuk bermain tanpa konfirmasi Mulai.
 * Sesuai aturan tabel §5: keluar dari Game langsung keluar tanpa dialog konfirmasi.
 */
export function GameFrame({
  title,
  intro,
  active = true,
  children,
}: {
  title: string;
  intro: string[];
  started?: boolean;
  onStart?: () => void;
  active?: boolean;
  children: ReactNode;
}) {
  const [ready, setReady] = useState(false);

  const points = intro.length > 0
    ? [...intro.slice(0, 2), "Raih skor tertinggi untuk mendapatkan bonus XP & koin."]
    : ["Ikuti instruksi permainan dengan cepat dan tepat.", "Pecahkan rekor skor untuk hadiah penuh XP & koin."];

  return (
    <AppShell title={title} back="/game">
      {!ready ? (
        <BriefingCard
          badge="Arena Game"
          icon={<Gamepad2 className="size-8" aria-hidden />}
          title={title}
          points={points}
          startLabel="Mulai"
          onBack={() => go("/game")}
          onStart={() => {
            setBgmTrack("game");
            setReady(true);
          }}
        />
      ) : (
        <>
          {intro.length > 0 && active && (
            <div className="mb-3 rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-4 py-2.5 text-xs font-semibold text-[var(--text-muted)] sm:text-sm">
              {intro[0]}
            </div>
          )}
          {children}
        </>
      )}
    </AppShell>
  );
}
