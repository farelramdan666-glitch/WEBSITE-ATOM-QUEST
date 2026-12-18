import { useEffect, useMemo, useRef, useState } from "react";
import { Atom } from "lucide-react";
import { GameFrame, GameResult, useGameFinish } from "./common";
import { shuffle } from "../core/gamification";
import { sfx } from "../core/audio";
import { cn } from "../utils/cn";

const PAIRS: [string, string][] = [
  ["Dalton", "Atom = bola pejal"],
  ["Thomson", "Sinar katoda → elektron"],
  ["Rutherford", "Hamburan α pada emas → inti atom"],
  ["Bohr", "Spektrum hidrogen → kulit energi"],
  ["Schrödinger", "Elektron di orbital (awan peluang)"],
  ["Chadwick", "Penemuan neutron (1932)"],
];
const TIME = 90;

interface Card {
  id: number;
  pair: number;
  text: string;
  kind: "tokoh" | "bukti";
}

function makeDeck(): Card[] {
  const cards: Card[] = [];
  PAIRS.forEach(([a, b], i) => {
    cards.push({ id: i * 2, pair: i, text: a, kind: "tokoh" }, { id: i * 2 + 1, pair: i, text: b, kind: "bukti" });
  });
  return shuffle(cards);
}

export function Game1() {
  const { best, finish, reset } = useGameFinish("g1");
  const [deck, setDeck] = useState<Card[]>(() => makeDeck());
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [miss, setMiss] = useState(0);
  const [time, setTime] = useState(TIME);
  const [result, setResult] = useState<null | { score: number; xp: number; coins: number; record: boolean }>(null);
  const lock = useRef(false);
  const openRef = useRef<number[]>([]);
  const deadlineRef = useRef<number>(Date.now() + TIME * 1000);

  // Hitung mundur langsung berjalan saat masuk aktivitas berdasarkan selisih timestamp (Poin 10)
  useEffect(() => {
    if (result) return;
    const t = window.setInterval(() => {
      const rem = Math.max(0, Math.ceil((deadlineRef.current - Date.now()) / 1000));
      setTime(rem);
    }, 250);
    return () => window.clearInterval(t);
  }, [result]);

  const end = (pairs: number, left: number, m: number) => {
    const complete = pairs === PAIRS.length;
    const score = Math.min(100, Math.max(0, pairs * 10 + (complete ? Math.round((40 * left) / TIME) : 0) - m * 2));
    const r = finish(score);
    setResult({ score, ...r });
  };

  useEffect(() => {
    if (!result && time <= 0) end(matched.length / 2, 0, miss);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [time]);

  const flip = (c: Card) => {
    if (lock.current || openRef.current.includes(c.id) || matched.includes(c.id) || result) return;
    sfx("click");
    const next = [...openRef.current, c.id];
    openRef.current = next;
    setOpen(next);
    if (next.length === 2) {
      lock.current = true;
      const [a, b] = next.map((id) => deck.find((x) => x.id === id)!);
      window.setTimeout(() => {
        if (a.pair === b.pair) {
          sfx("pet_catch", { combo: matched.length });
          const m = [...matched, a.id, b.id];
          setMatched(m);
          if (m.length === deck.length) end(PAIRS.length, time, miss);
        } else {
          sfx("pet_miss");
          setMiss((x) => x + 1);
        }
        openRef.current = [];
        setOpen([]);
        lock.current = false;
      }, 750);
    }
  };

  const again = () => {
    reset();
    setDeck(makeDeck());
    openRef.current = [];
    setOpen([]);
    setMatched([]);
    setMiss(0);
    deadlineRef.current = Date.now() + TIME * 1000;
    setTime(TIME);
    setResult(null);
    lock.current = false;
  };

  const pct = useMemo(() => (time / TIME) * 100, [time]);

  return (
    <GameFrame
      title="Tebak Model Atom"
      active={!result}
      intro={[`Cocokkan 6 pasangan tokoh & bukti dalam ${TIME} detik. Salah kurangi 2 poin.`]}
    >
      {result ? (
        <GameResult {...result} best={best} onAgain={again} />
      ) : (
        <div className="space-y-4">
          <div className="panel flex flex-wrap items-center gap-4 px-4 py-2 font-display font-bold">
            <span>Pasangan: {matched.length / 2}/{PAIRS.length}</span>
            <span>Salah: {miss}</span>
            <div className="h-4 min-w-[120px] flex-1 overflow-hidden rounded-full border-[3px] border-navy bg-white" role="timer" aria-label={`Sisa waktu ${time} detik`}>
              <div className={cn("h-full transition-all duration-1000 ease-linear", time <= 15 ? "bg-softred" : "bg-gradient-to-b from-[#4FDC94] to-[#14854B]")} style={{ width: `${pct}%` }} />
            </div>
            <span>{Math.max(0, time)} dtk</span>
          </div>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
            {deck.map((c) => {
              const up = open.includes(c.id) || matched.includes(c.id);
              return (
                <button
                  key={c.id}
                  onClick={() => flip(c)}
                  aria-label={up ? `${c.kind === "tokoh" ? "Tokoh" : "Bukti"}: ${c.text}` : "Kartu tertutup"}
                  className={cn(
                    "flex min-h-[96px] items-center justify-center rounded-2xl border-4 border-navy p-2 text-center font-display text-sm font-bold leading-tight transition-all sm:min-h-[110px] sm:text-base",
                    matched.includes(c.id) ? "animate-pop bg-mint" : up ? (c.kind === "tokoh" ? "bg-gold" : "bg-white") : "bg-gradient-to-b from-[#4F9BFF] to-royal text-white hover:-translate-y-1"
                  )}
                >
                  {up ? c.text : <Atom className="size-9" aria-hidden />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </GameFrame>
  );
}
