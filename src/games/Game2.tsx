import { useMemo, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { GameFrame, GameResult, useGameFinish } from "./common";
import { Button, Notasi } from "../components/ui";
import { shuffle } from "../core/gamification";
import { sfx } from "../core/audio";
import { getUnsur, massNumberDefault } from "../data/unsur";
import { cn } from "../utils/cn";

type P = "p" | "n" | "e";
const INFO: Record<P, { l: string; c: string }> = { p: { l: "Proton", c: "#F57C1F" }, n: { l: "Neutron", c: "#E3E8F4" }, e: { l: "Elektron", c: "#2563EB" } };

interface Target {
  z: number;
  a: number;
  ch: number;
}
function makeTargets(): Target[] {
  const zs = shuffle([3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 15, 16, 17, 19, 20]).slice(0, 5);
  const chs = shuffle([0, 0, 1, -1, 2]);
  return zs.map((z, i) => {
    let ch = chs[i];
    if (ch > 0 && [5, 6, 7, 8, 9, 15, 16, 17].includes(z)) ch = 0;
    if (ch < 0 && ![7, 8, 9, 15, 16, 17].includes(z)) ch = 0;
    if (ch === 2 && ![4, 12, 20].includes(z)) ch = z >= 11 ? 1 : 0;
    return { z, a: massNumberDefault(z), ch };
  });
}

export function Game2() {
  const { best, finish, reset } = useGameFinish("g2");
  const [targets, setTargets] = useState(makeTargets);
  const [round, setRound] = useState(0);
  const [cnt, setCnt] = useState<Record<P, number>>({ p: 0, n: 0, e: 0 });
  const [tries, setTries] = useState(0);
  const [score, setScore] = useState(0);
  const [msg, setMsg] = useState("");
  const [shake, setShake] = useState(false);
  const [result, setResult] = useState<null | { score: number; xp: number; coins: number; record: boolean }>(null);
  const t = targets[round];
  const u = useMemo(() => getUnsur(t.z), [t.z]);

  const add = (k: P, d: number) => setCnt((c) => ({ ...c, [k]: Math.max(0, Math.min(60, c[k] + d)) }));

  const check = () => {
    const ok = cnt.p === t.z && cnt.n === t.a - t.z && cnt.e === t.z - t.ch;
    if (ok) {
      sfx("correct");
      const pts = [20, 10, 5][Math.min(tries, 2)];
      const total = score + pts;
      setScore(total);
      setMsg(`Keren! Atom ${u.nama} tersusun tepat (+${pts}).`);
      window.setTimeout(() => {
        if (round === targets.length - 1) setResult({ score: total, ...finish(total) });
        else {
          setRound(round + 1);
          setCnt({ p: 0, n: 0, e: 0 });
          setTries(0);
          setMsg("");
        }
      }, 1100);
    } else {
      sfx("wrong");
      setShake(true);
      window.setTimeout(() => setShake(false), 400);
      setTries(tries + 1);
      const wrongs: string[] = [];
      if (cnt.p !== t.z) wrongs.push("proton (nomor atom)");
      if (cnt.n !== t.a - t.z) wrongs.push("neutron (A − Z)");
      if (cnt.e !== t.z - t.ch) wrongs.push("elektron (Z − muatan)");
      setMsg(`Hampir! Cek lagi jumlah ${wrongs.join(", ")}.`);
    }
  };

  const again = () => {
    reset();
    setTargets(makeTargets());
    setRound(0);
    setCnt({ p: 0, n: 0, e: 0 });
    setTries(0);
    setScore(0);
    setMsg("");
    setResult(null);
  };

  const dots = (k: P) => Array.from({ length: Math.min(cnt[k], 40) }, (_, i) => <span key={i} className="inline-block size-5 rounded-full border-2 border-navy" style={{ background: INFO[k].c }} />);

  return (
    <GameFrame
      title="Susun Atom"
      active={!result}
      intro={["Seret partikel ke area rakit atau gunakan tombol +/− (5 ronde; benar pertama 20 poin)."]}
    >
      {result ? (
        <GameResult {...result} best={best} onAgain={again} />
      ) : (
        <div className="space-y-4">
          <div className="panel flex flex-wrap items-center justify-between gap-3 px-4 py-2 font-display font-bold">
            <span>
              Ronde {round + 1}/{targets.length}
            </span>
            <span>Skor: {score}</span>
          </div>
          <div className="glass flex flex-col items-center gap-2 p-4">
            <p className="font-display text-lg font-bold">Susun atom ini:</p>
            <Notasi a={t.a} z={t.z} sym={u.sym} charge={t.ch} big />
            <p className="text-sm font-semibold">
              {u.nama}-{t.a} · {t.ch === 0 ? "atom netral" : t.ch > 0 ? "kation" : "anion"}
            </p>
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            {(Object.keys(INFO) as P[]).map((k) => (
              <div
                key={k}
                draggable
                onDragStart={(e) => e.dataTransfer.setData("text/plain", k)}
                className="panel flex cursor-grab items-center justify-between gap-2 p-2 active:cursor-grabbing"
              >
                <span className="flex items-center gap-2 font-display font-bold">
                  <span className="size-7 rounded-full border-[3px] border-navy" style={{ background: INFO[k].c }} />
                  {INFO[k].l}
                </span>
                <span className="flex items-center gap-1">
                  <Button round variant="secondary" aria-label={`Kurangi ${INFO[k].l}`} className="!size-11" onClick={() => add(k, -1)}>
                    <Minus className="size-4" />
                  </Button>
                  <span className="w-8 text-center font-display text-xl font-bold">{cnt[k]}</span>
                  <Button round variant="primary" aria-label={`Tambah ${INFO[k].l}`} className="!size-11" onClick={() => add(k, 1)}>
                    <Plus className="size-4" />
                  </Button>
                </span>
              </div>
            ))}
          </div>
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              const k = e.dataTransfer.getData("text/plain") as P;
              if (INFO[k]) {
                sfx("click");
                add(k, 1);
              }
            }}
            className={cn("min-h-[150px] rounded-3xl border-4 border-dashed border-navy bg-white/80 p-3", shake && "animate-shake")}
            aria-label="Area rakit atom"
          >
            <p className="mb-2 text-sm font-bold text-royal">Area rakit: jatuhkan partikel di sini</p>
            <div className="grid gap-2 sm:grid-cols-3">
              {(Object.keys(INFO) as P[]).map((k) => (
                <div key={k}>
                  <p className="text-xs font-bold">
                    {INFO[k].l}: {cnt[k]}
                  </p>
                  <div className="flex flex-wrap gap-1">{dots(k)}</div>
                </div>
              ))}
            </div>
          </div>
          <p className="min-h-6 font-semibold" role="status">
            {msg}
          </p>
          <div className="flex gap-3">
            <Button variant="gold" size="lg" onClick={check} disabled={cnt.p + cnt.n + cnt.e === 0}>
              Periksa
            </Button>
            <Button variant="secondary" onClick={() => setCnt({ p: 0, n: 0, e: 0 })}>
              Kosongkan
            </Button>
          </div>
        </div>
      )}
    </GameFrame>
  );
}
