import { useMemo, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { GameFrame, GameResult, useGameFinish } from "./common";
import { Button } from "../components/ui";
import { BohrDiagram } from "../components/BohrDiagram";
import { useApp, useUser } from "../core/store";
import { shuffle } from "../core/gamification";
import { sfx } from "../core/audio";
import { configSub, getUnsur, shells } from "../data/unsur";
import { cn } from "../utils/cn";

interface Level {
  mode: "bohr" | "sub";
  pool: number[];
  pts: number;
  nama: string;
}
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const LEVELS: Level[] = [
  { mode: "bohr", pool: range(1, 6), pts: 10, nama: "Kulit K dan L" },
  { mode: "bohr", pool: range(7, 12), pts: 15, nama: "Kulit L dan M" },
  { mode: "bohr", pool: range(13, 20), pts: 15, nama: "Kulit sampai N" },
  { mode: "sub", pool: range(3, 18), pts: 20, nama: "Subkulit s dan p" },
  { mode: "sub", pool: range(19, 28), pts: 20, nama: "Subkulit d" },
  { mode: "sub", pool: [24, 29, 31, 33, 35, 36], pts: 20, nama: "Level maksimal: termasuk pengecualian" },
];
const SUBS = ["1s", "2s", "2p", "3s", "3p", "4s", "3d", "4p"];
const KULIT = ["K", "L", "M", "N"];

export function Game3() {
  const d = useUser();
  const { update } = useApp();
  const { best, finish, reset } = useGameFinish("g3");
  const [seed, setSeed] = useState(0);
  const picks = useMemo(() => LEVELS.map((l) => shuffle(l.pool)[0]), [seed]);
  const [lvl, setLvl] = useState(0);
  const [bohr, setBohr] = useState<number[]>([0, 0, 0, 0]);
  const [sub, setSub] = useState<Record<string, number>>({});
  const [tries, setTries] = useState(0);
  const [score, setScore] = useState(0);
  const [msg, setMsg] = useState("");
  const [shake, setShake] = useState(false);
  const [solved, setSolved] = useState(false);
  const [result, setResult] = useState<null | { score: number; xp: number; coins: number; record: boolean }>(null);

  const L = LEVELS[lvl];
  const z = useMemo(() => picks[lvl], [picks, lvl]);
  const u = getUnsur(z);
  const targetBohr = shells(z);
  const targetSub = Object.fromEntries(configSub(z).map((s) => [s.sub, s.e]));
  const total = L.mode === "bohr" ? bohr.reduce((a, b) => a + b, 0) : Object.values(sub).reduce((a, b) => a + b, 0);

  const capBohr = (i: number) => 2 * (i + 1) * (i + 1);
  const capSub = (s: string) => ({ s: 2, p: 6, d: 10, f: 14 })[s[1] as "s"];

  const setB = (i: number, dlt: number) => setBohr((b) => b.map((v, k) => (k === i ? Math.max(0, Math.min(capBohr(i), v + dlt)) : v)));
  const setS = (s: string, dlt: number) => setSub((m) => ({ ...m, [s]: Math.max(0, Math.min(capSub(s), (m[s] ?? 0) + dlt)) }));

  const next = (gain: number, ok: boolean) => {
    const sc = score + gain;
    setScore(sc);
    if (ok) {
      const lv = lvl + 1;
      if (lv > d.progress.g3Level) update((x) => ({ ...x, progress: { ...x.progress, g3Level: Math.max(x.progress.g3Level, lv) } }));
    }
    window.setTimeout(() => {
      if (lvl === LEVELS.length - 1) setResult({ score: sc, ...finish(sc) });
      else {
        setLvl(lvl + 1);
        setBohr([0, 0, 0, 0]);
        setSub({});
        setTries(0);
        setMsg("");
        setSolved(false);
      }
    }, 1500);
  };

  const check = () => {
    const ok = L.mode === "bohr" ? targetBohr.every((v, i) => bohr[i] === v) && bohr.slice(targetBohr.length).every((v) => v === 0) : SUBS.every((s) => (sub[s] ?? 0) === (targetSub[s] ?? 0)) && Object.keys(targetSub).every((s) => SUBS.includes(s));
    if (ok) {
      sfx("correct");
      const gain = Math.round(L.pts * [1, 0.5, 0][Math.min(tries, 2)]);
      setSolved(true);
      setMsg(`Keren! Elektronmu pas di kulitnya! (+${gain})`);
      next(gain, true);
    } else {
      sfx("wrong");
      setShake(true);
      window.setTimeout(() => setShake(false), 400);
      const t = tries + 1;
      setTries(t);
      if (t >= 3) {
        setSolved(true);
        setMsg(`Jawaban: ${L.mode === "bohr" ? targetBohr.join(" ") : configSub(z).map((s) => s.sub + s.e).join(" ")}. Tenang, lanjut ke level berikutnya!`);
        next(0, false);
      } else
        setMsg(
          total !== z
            ? `Hampir! Total elektron harus ${z}, sekarang ${total}.`
            : L.mode === "bohr"
              ? "Hampir! Isi kulit dari dalam: K maksimal 2, L maksimal 8, lalu kulit berikutnya."
              : "Hampir! Ikuti urutan Aufbau: 1s 2s 2p 3s 3p 4s 3d 4p, dan ingat pengecualian Cr dan Cu."
        );
    }
  };

  const again = () => {
    reset();
    setSeed((s) => s + 1);
    setLvl(0);
    setBohr([0, 0, 0, 0]);
    setSub({});
    setTries(0);
    setScore(0);
    setMsg("");
    setSolved(false);
    setResult(null);
  };

  const renderStepper = ({ label, val, onMinus, onPlus }: { label: string; val: number; onMinus: () => void; onPlus: () => void }) => (
    <div key={label} className="panel flex items-center justify-between gap-2 px-3 py-1">
      <span className="font-display font-bold">{label}</span>
      <span className="flex items-center gap-1">
        <Button round variant="secondary" className="!size-11" aria-label={`Kurangi ${label}`} disabled={solved} onClick={() => onMinus()}>
          <Minus className="size-4" />
        </Button>
        <span className="w-8 text-center font-display text-xl font-bold">{val}</span>
        <Button round className="!size-11" aria-label={`Tambah ${label}`} disabled={solved} onClick={() => onPlus()}>
          <Plus className="size-4" />
        </Button>
      </span>
    </div>
  );

  return (
    <GameFrame
      title="Isi Kulit"
      active={!result}
      intro={["6 level: Level 1–3 mengisi kulit Bohr, Level 4–6 mengisi subkulit (3 percobaan/level)."]}
    >
      {result ? (
        <GameResult {...result} best={best} onAgain={again} extra={d.progress.g3Level >= 6 ? <p className="mt-2 font-display font-bold text-[var(--text-success-soft)]">🧪 Level maksimal tercapai!</p> : undefined} />
      ) : (
        <div className="space-y-4" key={`${seed}-${lvl}`}>
          <div className="panel flex flex-wrap items-center justify-between gap-3 px-4 py-2 font-display font-bold">
            <span>
              Level {lvl + 1}/6: {L.nama}
            </span>
            <span>Skor: {score}</span>
          </div>
          <div className="glass flex flex-wrap items-center justify-center gap-4 p-4 text-center">
            <div>
              <p className="font-display text-lg font-bold">Isi elektron untuk unsur:</p>
              <p className="font-display text-4xl font-bold">
                {u.nama} ({u.sym})
              </p>
              <p className="font-semibold">Nomor atom {z}: total {z} elektron</p>
              <p className={cn("mt-1 chip", total === z ? "bg-mint" : total > z ? "bg-softred text-white" : "bg-white")}>
                Terpakai: {total}/{z}
              </p>
            </div>
            {L.mode === "bohr" && <BohrDiagram config={bohr} z={z} size={190} highlightValence={false} nucleus={`${z}p`} />}
          </div>
          <div className={cn("grid gap-2 sm:grid-cols-2", shake && "animate-shake")}>
            {L.mode === "bohr"
              ? KULIT.map((k, i) => renderStepper({ label: `Kulit ${k} (maks ${capBohr(i)})`, val: bohr[i], onMinus: () => setB(i, -1), onPlus: () => setB(i, 1) }))
              : SUBS.map((s) => renderStepper({ label: `Subkulit ${s} (maks ${capSub(s)})`, val: sub[s] ?? 0, onMinus: () => setS(s, -1), onPlus: () => setS(s, 1) }))}
          </div>
          <p className="min-h-6 font-semibold" role="status">
            {msg} {tries > 0 && !solved && <span className="text-sm">(Percobaan {tries}/3)</span>}
          </p>
          <Button variant="gold" size="lg" onClick={check} disabled={solved || total === 0}>
            Periksa
          </Button>
        </div>
      )}
    </GameFrame>
  );
}
