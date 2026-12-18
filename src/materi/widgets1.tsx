import { useMemo, useState, type ReactNode } from "react";
import { Check, RotateCcw } from "lucide-react";
import { Button, Legend } from "../components/ui";
import { cn } from "../utils/cn";
import { shuffle } from "../core/gamification";
import { sfx } from "../core/audio";

/* =========================================================
   Materi 1: hotspot bagian atom
   ========================================================= */
const HOT: Record<string, { judul: string; teks: string; warna: string }> = {
  inti: { judul: "Inti atom", teks: "Pusat atom yang sangat kecil dan padat. Berisi proton dan neutron, serta menyimpan hampir seluruh massa atom. Bermuatan positif.", warna: "#F57C1F" },
  proton: { judul: "Proton (p⁺)", teks: "Bermuatan +1, massa relatif 1. Jumlah proton menentukan jenis unsur (nomor atom).", warna: "#F57C1F" },
  neutron: { judul: "Neutron (n⁰)", teks: "Tidak bermuatan, massa relatif 1. Berada di inti dan berperan menstabilkan inti.", warna: "#9AA5BD" },
  elektron: { judul: "Elektron (e⁻)", teks: "Bermuatan −1, massanya sekitar 1/1840 massa proton. Bergerak cepat mengelilingi inti pada kulit atom.", warna: "#2563EB" },
  kosong: { judul: "Ruang kosong", teks: "Di antara inti dan elektron hampir tidak ada apa-apa! Itulah sebabnya sebagian besar sinar alfa menembus lempeng emas.", warna: "#4F9BFF" },
};

export function AtomHotspot() {
  const [sel, setSel] = useState<string>("inti");
  const [seen, setSeen] = useState<Set<string>>(new Set(["inti"]));
  const pick = (k: string) => {
    sfx("click");
    setSel(k);
    setSeen((s) => new Set(s).add(k));
  };
  const keyAct = (k: string) => (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      pick(k);
    }
  };
  const hs = (k: string) => ({ role: "button" as const, tabIndex: 0, "aria-label": HOT[k].judul, onClick: () => pick(k), onKeyDown: keyAct(k), style: { cursor: "pointer" } });
  const info = HOT[sel];
  return (
    <div className="grid items-center gap-4 md:grid-cols-2">
      <div>
        <svg viewBox="-110 -110 220 220" className="mx-auto w-full max-w-[380px]" role="group" aria-label="Model atom interaktif">
          <g {...hs("kosong")}>
            <circle r="104" fill="#CFE6FF" fillOpacity="0.55" stroke="#4F9BFF" strokeWidth="3" strokeDasharray="5 5" className={sel === "kosong" ? "" : ""} />
            {sel === "kosong" && <circle r="104" fill="none" stroke="#F5A623" strokeWidth="5" />}
          </g>
          <circle r="62" fill="none" stroke="var(--svg-stroke)" strokeOpacity="0.4" strokeWidth="2" strokeDasharray="3 4" />
          <circle r="92" fill="none" stroke="var(--svg-stroke)" strokeOpacity="0.4" strokeWidth="2" strokeDasharray="3 4" />
          <g {...hs("elektron")}>
            {[0, 100, 200].map((a) => (
              <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 62} cy={Math.sin((a * Math.PI) / 180) * 62} r="9" fill="var(--accent)" stroke="var(--svg-stroke)" strokeWidth="3" />
            ))}
            {[40, 170, 280].map((a) => (
              <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 92} cy={Math.sin((a * Math.PI) / 180) * 92} r="9" fill="var(--accent)" stroke="var(--svg-stroke)" strokeWidth="3" />
            ))}
            {sel === "elektron" && <circle cx={Math.cos((40 * Math.PI) / 180) * 92} cy={Math.sin((40 * Math.PI) / 180) * 92} r="14" fill="none" stroke="var(--accent-gold)" strokeWidth="4" />}
          </g>
          <g {...hs("inti")}>
            <circle r="30" fill="#FFF3E0" stroke={sel === "inti" ? "var(--accent-gold)" : "var(--svg-stroke)"} strokeWidth={sel === "inti" ? 5 : 3} />
          </g>
          <g {...hs("proton")}>
            {[[-9, -8], [9, 6], [-4, 12]].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="10" fill="#F57C1F" stroke="var(--svg-stroke)" strokeWidth="2.5" />
            ))}
            <text x="-9" y="-4" fontSize="12" textAnchor="middle" fill="#fff" fontWeight="800" pointerEvents="none">+</text>
          </g>
          <g {...hs("neutron")}>
            {[[10, -10], [-12, 4], [6, 16]].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="9" fill="#E3E8F4" stroke="var(--svg-stroke)" strokeWidth="2.5" />
            ))}
          </g>
        </svg>
        <Legend items={[{ color: "#F57C1F", label: "Proton (+)" }, { color: "#E3E8F4", label: "Neutron (0)" }, { color: "#2563EB", label: "Elektron (−)" }]} />
      </div>
      <div className="space-y-3">
        <div className="panel animate-pop p-4" key={sel}>
          <h4 className="flex items-center gap-2 font-display text-xl font-bold text-[var(--text-main)]">
            <span className="inline-block size-5 rounded-full border-2 border-[var(--line)]" style={{ background: info.warna }} />
            {info.judul}
          </h4>
          <p className="mt-1 leading-relaxed">{info.teks}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {Object.entries(HOT).map(([k, v]) => (
            <button
              key={k}
              type="button"
              onClick={() => pick(k)}
              className={cn(
                "min-chip-btn",
                sel === k && "is-active",
                seen.has(k) && sel !== k && "!border-[var(--success)] !bg-[var(--bg-success-soft)] !text-[var(--text-success-soft)]"
              )}
            >
              {seen.has(k) && <Check className="size-4" aria-hidden />}
              {v.judul.split(" (")[0]}
            </button>
          ))}
        </div>
        <p className="text-sm font-semibold">Dijelajahi: {seen.size}/5 bagian</p>
      </div>
    </div>
  );
}

/* =========================================================
   Materi 2: linimasa model atom
   ========================================================= */
type ModelKey = "dalton" | "thomson" | "rutherford" | "bohr" | "kuantum";
const MODELS: { key: ModelKey; tahun: string; tokoh: string; nama: string; bukti: string; ciri: string }[] = [
  { key: "dalton", tahun: "1803", tokoh: "Dalton", nama: "Bola pejal", bukti: "Hukum kekekalan massa dan perbandingan tetap", ciri: "Atom berupa bola pejal yang tidak dapat dibagi." },
  { key: "thomson", tahun: "1897", tokoh: "Thomson", nama: "Roti kismis", bukti: "Tabung sinar katoda: ditemukan elektron", ciri: "Bola bermuatan positif dengan elektron tersebar di dalamnya." },
  { key: "rutherford", tahun: "1911", tokoh: "Rutherford", nama: "Model inti atom", bukti: "Hamburan sinar alfa pada lempeng emas", ciri: "Inti kecil bermuatan positif; elektron mengelilingi inti; sebagian besar atom ruang kosong." },
  { key: "bohr", tahun: "1913", tokoh: "Bohr", nama: "Model kulit", bukti: "Spektrum garis atom hidrogen", ciri: "Elektron mengorbit di kulit dengan tingkat energi tertentu." },
  { key: "kuantum", tahun: "1926", tokoh: "Schrödinger dan Heisenberg", nama: "Mekanika kuantum", bukti: "Dualisme gelombang-partikel dan prinsip ketidakpastian", ciri: "Elektron berada dalam orbital, yaitu daerah peluang." },
];

export function ModelSvg({ kind, size = 150 }: { kind: ModelKey; size?: number }) {
  return (
    <svg viewBox="-60 -60 120 120" width={size} height={size} role="img" aria-label={`Ilustrasi model ${kind}`}>
      <defs>
        <radialGradient id={`g-${kind}`} cx="35%" cy="30%" r="80%">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor={kind === "dalton" ? "#4F9BFF" : "#FFB3B3"} />
        </radialGradient>
        <radialGradient id="cloud">
          <stop offset="0" stopColor="#2563EB" stopOpacity="0.75" />
          <stop offset="1" stopColor="#4F9BFF" stopOpacity="0" />
        </radialGradient>
      </defs>
      {kind === "dalton" && <circle r="46" fill="url(#g-dalton)" stroke="var(--svg-stroke)" strokeWidth="3" />}
      {kind === "thomson" && (
        <g>
          <circle r="50" fill="url(#g-thomson)" stroke="var(--svg-stroke)" strokeWidth="3" />
          {[[-20, -20], [18, -26], [26, 6], [-6, 8], [-28, 18], [10, 30], [-2, -38]].map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r="6" fill="var(--accent)" stroke="var(--svg-stroke)" strokeWidth="2" />
              <text x={x} y={y + 3} fontSize="9" textAnchor="middle" fill="#fff" fontWeight="800">−</text>
            </g>
          ))}
        </g>
      )}
      {kind === "rutherford" && (
        <g>
          <circle r="50" fill="none" stroke="var(--primary-light)" strokeWidth="2" strokeDasharray="4 4" />
          <circle r="5" fill="#F57C1F" stroke="var(--svg-stroke)" strokeWidth="2" />
          <circle cx="50" cy="0" r="5" fill="var(--accent)" stroke="var(--svg-stroke)" strokeWidth="2" />
          <circle cx="-35" cy="-35" r="5" fill="var(--accent)" stroke="var(--svg-stroke)" strokeWidth="2" />
        </g>
      )}
      {kind === "bohr" && (
        <g>
          {[16, 32, 50].map((r) => (
            <circle key={r} r={r} fill="none" stroke="var(--svg-stroke)" strokeOpacity="0.5" strokeWidth="2" />
          ))}
          <circle r="7" fill="#F57C1F" stroke="var(--svg-stroke)" strokeWidth="2" />
          {[[16, 0], [-16, 0], [0, -32], [22, 23], [-50, 0], [35, 35]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="4.5" fill="var(--accent)" stroke="var(--svg-stroke)" strokeWidth="2" />
          ))}
        </g>
      )}
      {kind === "kuantum" && (
        <g>
          <circle r="52" fill="url(#cloud)" />
          <ellipse rx="52" ry="20" fill="url(#cloud)" opacity="0.6" />
          <ellipse rx="20" ry="52" fill="url(#cloud)" opacity="0.6" />
          <circle r="6" fill="#F57C1F" stroke="var(--svg-stroke)" strokeWidth="2" />
          {[[20, 10], [-30, 6], [8, -34], [-12, 22], [34, -14]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="2.5" fill="var(--svg-stroke)" />
          ))}
        </g>
      )}
    </svg>
  );
}

function ModelCard({ k }: { k: ModelKey }) {
  const m = MODELS.find((x) => x.key === k)!;
  return (
    <div className="panel animate-pop flex h-full flex-col items-center gap-2 p-4 text-center">
      <ModelSvg kind={k} />
      <h4 className="font-display text-lg font-bold">
        {m.tokoh} ({m.tahun})
      </h4>
      <p className="chip bg-ice">{m.nama}</p>
      <p className="text-sm leading-relaxed">{m.ciri}</p>
      <p className="text-sm leading-relaxed">
        <strong>Bukti:</strong> {m.bukti}
      </p>
    </div>
  );
}

export function TimelineWidget() {
  const [sel, setSel] = useState<ModelKey>("dalton");
  const [a, setA] = useState<ModelKey>("thomson");
  const [b, setB] = useState<ModelKey>("rutherford");
  const [pool, setPool] = useState(() => shuffle(MODELS.map((m) => m.key)));
  const [chosen, setChosen] = useState<ModelKey[]>([]);
  const [shake, setShake] = useState<ModelKey | null>(null);
  const done = chosen.length === MODELS.length;
  const nextKey = MODELS[chosen.length]?.key;

  const tap = (k: ModelKey) => {
    if (k === nextKey) {
      sfx("correct");
      setChosen([...chosen, k]);
    } else {
      sfx("wrong");
      setShake(k);
      window.setTimeout(() => setShake(null), 400);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h4 className="mb-2 font-display text-lg font-bold">1. Linimasa</h4>
        <ol className="scroll-thin flex gap-2 overflow-x-auto pb-2" aria-label="Linimasa model atom">
          {MODELS.map((m) => (
            <li key={m.key} className="flex-1">
              <button
                type="button"
                onClick={() => { sfx("click"); setSel(m.key); }}
                className={cn("min-chip-btn w-full min-w-[104px] flex-col !gap-0 !py-2", sel === m.key && "is-active")}
                aria-pressed={sel === m.key}
              >
                <span className="block text-base">{m.tahun}</span>
                <span className="block text-[11px] opacity-85">{m.tokoh.split(" ")[0]}</span>
              </button>
            </li>
          ))}
        </ol>
        <ModelCard k={sel} />
      </div>

      <div>
        <h4 className="mb-2 font-display text-lg font-bold">2. Bandingkan dua model</h4>
        <div className="mb-3 grid grid-cols-2 gap-3">
          {[[a, setA, "Model pertama"], [b, setB, "Model kedua"]].map(([v, set, label], i) => (
            <select key={i} aria-label={label as string} value={v as string} onChange={(e) => (set as (x: ModelKey) => void)(e.target.value as ModelKey)} className="min-input">
              {MODELS.map((m) => (
                <option key={m.key} value={m.key}>
                  {m.tokoh.split(" ")[0]}
                </option>
              ))}
            </select>
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <ModelCard k={a} />
          <ModelCard k={b} />
        </div>
      </div>

      <div>
        <h4 className="mb-2 font-display text-lg font-bold">3. Urutkan dari yang terlama</h4>
        <ol className="mb-3 flex flex-wrap gap-2" aria-label="Urutan yang sudah dipilih">
          {MODELS.map((_, i) => (
            <li
              key={i}
              className={cn(
                "flex min-h-[42px] min-w-[96px] items-center justify-center rounded-2xl border-[1.5px] px-3 font-display text-sm font-bold",
                chosen[i]
                  ? "border-[var(--success)] bg-[var(--bg-success-soft)] text-[var(--text-success-soft)] shadow-[0_2px_0_var(--min-card-edge)]"
                  : "border-dashed border-[var(--min-border-strong)] bg-[var(--min-surface-alt)] text-[var(--min-muted)]"
              )}
            >
              {i + 1}. {chosen[i] ? MODELS.find((m) => m.key === chosen[i])!.tokoh.split(" ")[0] : "?"}
            </li>
          ))}
        </ol>
        <div className="flex flex-wrap gap-2">
          {pool
            .filter((k) => !chosen.includes(k))
            .map((k) => (
              <button key={k} type="button" onClick={() => tap(k)} className={cn("min-chip-btn !min-h-[44px]", shake === k && "animate-shake !bg-softred !text-white")}>
                <ModelSvg kind={k} size={28} />
                <span>{MODELS.find((m) => m.key === k)!.nama}</span>
              </button>
            ))}
        </div>
        {chosen.length > 0 && !done && <p className="mt-2 text-sm font-semibold">Lanjutkan ke model berikutnya.</p>}
        {done && (
          <p className="mt-3 rounded-2xl border-[1.5px] border-[var(--success)] bg-[var(--bg-success-soft)] p-3 font-display text-sm font-bold text-[var(--text-success-soft)] shadow-[0_2px_0_var(--min-card-edge)]">
            ✓ Tepat: Dalton → Thomson → Rutherford → Bohr → Mekanika kuantum.
          </p>
        )}
        <Button variant="secondary" size="sm" className="mt-3" onClick={() => { setChosen([]); setPool(shuffle(MODELS.map((m) => m.key))); }}>
          <RotateCcw className="size-4" /> Acak ulang
        </Button>
      </div>
    </div>
  );
}

export function WidgetFrame({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="font-display text-xl font-bold">{title}</h3>
      <p className="mb-4 text-sm font-semibold text-royal">{hint}</p>
      {children}
    </div>
  );
}

export const useShuffled = <T,>(arr: T[]) => useMemo(() => shuffle(arr), [arr]);
