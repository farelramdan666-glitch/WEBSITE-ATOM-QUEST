import { useEffect, useRef, useState } from "react";
import { ExperimentShell } from "./Experiment";
import { Button } from "../components/ui";
import { sfx } from "../core/audio";
import type { Soal } from "../core/types";
import { cn } from "../utils/cn";

const W = 640;
const H = 340;
const FOIL_X = 360;
const K = 21.6; // kekuatan tolakan Coulomb (satuan simulasi)
const SPEED = 6;

type Model = "rutherford" | "thomson";
interface Alpha {
  pts: [number, number][];
  cls: 0 | 1 | 2;
}
const COLORS = ["#4F9BFF", "#F5A623", "#F25555"];
const LABELS = ["Lurus (< 10°)", "Dibelokkan (10°–90°)", "Dipantulkan balik (> 90°)"];

function buildNuclei(layers: number): [number, number][] {
  const out: [number, number][] = [];
  for (let l = 0; l < layers; l++) {
    const x = FOIL_X + (l - (layers - 1) / 2) * 22;
    const off = Math.random() * 70;
    for (let y = -off; y < H + 70; y += 70) if (y > 10 && y < H - 10) out.push([x, y]);
  }
  return out;
}

function simulate(n: number, layers: number, model: Model): { alphas: Alpha[]; nuclei: [number, number][] } {
  const nuclei = model === "rutherford" ? buildNuclei(layers) : [];
  const alphas: Alpha[] = [];
  for (let i = 0; i < n; i++) {
    let x = 12;
    let y = 16 + Math.random() * (H - 32);
    let vx = SPEED;
    let vy = 0;
    if (model === "thomson") vy = (Math.random() - 0.5) * 0.1;
    const pts: [number, number][] = [[x, y]];
    let last = [x, y];
    let iter = 0;
    while (iter++ < 4000 && x > -10 && x < W + 10 && y > -10 && y < H + 10) {
      let rMin = 1e9;
      let ax = 0;
      let ay = 0;
      for (const [nx, ny] of nuclei) {
        const dx = x - nx;
        const dy = y - ny;
        const r2 = dx * dx + dy * dy + 0.05;
        const r = Math.sqrt(r2);
        if (r < rMin) rMin = r;
        const a = K / r2;
        ax += (a * dx) / r;
        ay += (a * dy) / r;
      }
      const sp = Math.hypot(vx, vy);
      const dt = Math.min(1, Math.max(0.01, (0.15 * rMin) / sp));
      vx += ax * dt;
      vy += ay * dt;
      x += vx * dt;
      y += vy * dt;
      if (Math.hypot(x - last[0], y - last[1]) > 4) {
        pts.push([x, y]);
        last = [x, y];
      }
    }
    pts.push([x, y]);
    const ang = Math.abs((Math.atan2(vy, vx) * 180) / Math.PI);
    alphas.push({ pts, cls: ang < 10 ? 0 : ang < 90 ? 1 : 2 });
  }
  return { alphas, nuclei };
}

const PERTANYAAN: Soal[] = [
  { id: "e1-1", materi: 2, tipe: "pg", tanya: "Mengapa sebagian besar partikel alfa menembus lempeng emas tanpa dibelokkan?", opsi: ["Atom sebagian besar berupa ruang kosong", "Atom adalah bola pejal", "Partikel alfa tidak bermuatan", "Inti atom sangat besar"], kunci: 0, bahas: "Inti sangat kecil dibandingkan atom, sehingga sebagian besar partikel alfa lewat di ruang kosong." },
  { id: "e1-2", materi: 2, tipe: "pg", tanya: "Partikel alfa yang dipantulkan balik menunjukkan bahwa dalam atom terdapat ...", opsi: ["Elektron yang tersebar", "Inti kecil, padat, dan bermuatan positif", "Neutron yang bermuatan negatif", "Kulit dengan energi tertentu"], kunci: 1, bahas: "Partikel alfa (+) ditolak kuat oleh muatan positif yang terpusat di inti." },
  { id: "e1-3", materi: 2, tipe: "bs", tanya: "Pada simulasi model Thomson (tanpa inti), sebagian partikel alfa dipantulkan balik.", kunci: false, bahas: "Pada model Thomson muatan positif tersebar merata, sehingga semua partikel alfa melewati foil dengan hampir lurus. Hasil nyata menunjukkan ada yang terpantul, jadi model Thomson tidak cukup." },
];

export function RutherfordLab({ rows, setRows }: { rows: string[][]; setRows: (r: string[][]) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [n, setN] = useState(60);
  const [layers, setLayers] = useState(2);
  const [model, setModel] = useState<Model>("rutherford");
  const [running, setRunning] = useState(false);
  const [counts, setCounts] = useState<number[] | null>(null);
  const raf = useRef(0);
  const sim = useRef<{ alphas: Alpha[]; nuclei: [number, number][] } | null>(null);

  const drawBase = (ctx: CanvasRenderingContext2D, nuclei: [number, number][], m: Model) => {
    ctx.clearRect(0, 0, W, H);
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#0B1F6B");
    g.addColorStop(1, "#16318f");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // sumber
    ctx.fillStyle = "#CFE6FF";
    ctx.fillRect(0, H / 2 - 22, 10, 44);
    ctx.fillStyle = "#fff";
    ctx.font = "bold 11px Nunito, sans-serif";
    ctx.fillText("Sumber α", 14, 16);
    // foil
    const fw = m === "rutherford" ? 22 * (layers - 1) + 26 : 40;
    ctx.fillStyle = m === "rutherford" ? "rgba(245,166,35,0.15)" : "rgba(249,184,196,0.28)";
    ctx.fillRect(FOIL_X - fw / 2, 0, fw, H);
    ctx.strokeStyle = "rgba(245,166,35,0.6)";
    ctx.setLineDash([5, 5]);
    ctx.strokeRect(FOIL_X - fw / 2, 0, fw, H);
    ctx.setLineDash([]);
    ctx.fillStyle = "#FFE8B0";
    ctx.fillText(m === "rutherford" ? "Lempeng emas" : "Model Thomson", FOIL_X - 38, H - 8);
    nuclei.forEach(([x, y]) => {
      const gg = ctx.createRadialGradient(x, y, 0, x, y, 9);
      gg.addColorStop(0, "#fff");
      gg.addColorStop(0.35, "#F57C1F");
      gg.addColorStop(1, "rgba(245,124,31,0)");
      ctx.fillStyle = gg;
      ctx.beginPath();
      ctx.arc(x, y, 9, 0, Math.PI * 2);
      ctx.fill();
    });
    // layar detektor
    ctx.strokeStyle = "rgba(255,255,255,0.35)";
    ctx.beginPath();
    ctx.arc(FOIL_X, H / 2, 150, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
  };

  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx || running) return;
    if (sim.current) return;
    const previewNuclei = model === "rutherford" ? buildNuclei(layers) : [];
    drawBase(ctx, previewNuclei, model);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [model, layers, running]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const fire = () => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx || running) return;
    sfx("click");
    const s = simulate(n, layers, model);
    sim.current = s;
    setRunning(true);
    setCounts(null);
    let t = 1;
    const maxLen = Math.max(...s.alphas.map((a) => a.pts.length));
    const frame = () => {
      drawBase(ctx, s.nuclei, model);
      ctx.lineWidth = 1.4;
      s.alphas.forEach((a) => {
        const idx = Math.min(t, a.pts.length - 1);
        ctx.strokeStyle = COLORS[a.cls];
        ctx.globalAlpha = 0.75;
        ctx.beginPath();
        ctx.moveTo(a.pts[0][0], a.pts[0][1]);
        for (let i = 1; i <= idx; i++) ctx.lineTo(a.pts[i][0], a.pts[i][1]);
        ctx.stroke();
        ctx.globalAlpha = 1;
        if (idx < a.pts.length - 1) {
          ctx.fillStyle = "#fff";
          ctx.beginPath();
          ctx.arc(a.pts[idx][0], a.pts[idx][1], 2.6, 0, Math.PI * 2);
          ctx.fill();
        }
      });
      t += 2;
      if (t <= maxLen + 2) raf.current = requestAnimationFrame(frame);
      else {
        const c = [0, 0, 0];
        s.alphas.forEach((a) => c[a.cls]++);
        setCounts(c);
        setRunning(false);
        const pct = (c[2] / n) * 100;
        setRows([...rows, [model === "rutherford" ? `Rutherford (${layers} lapis)` : "Thomson (tanpa inti)", String(n), String(c[0]), String(c[1]), String(c[2]), `${pct.toFixed(1)}%`]]);
        sfx("correct");
      }
    };
    raf.current = requestAnimationFrame(frame);
  };

  return (
    <div className="space-y-4">
      <canvas ref={canvas} width={W} height={H} className="w-full rounded-2xl border-[1.5px] border-[var(--min-border-strong)] shadow-[0_4px_0_var(--min-card-edge)]" role="img" aria-label="Simulasi hamburan sinar alfa pada lempeng emas" />
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold" aria-label="Legenda">
        {LABELS.map((l, i) => (
          <li key={l} className="flex items-center gap-1.5">
            <span className="inline-block h-1.5 w-6 rounded" style={{ background: COLORS[i] }} /> {l}
          </li>
        ))}
        <li className="flex items-center gap-1.5">
          <span className="inline-block size-3 rounded-full bg-fox" /> Inti emas
        </li>
      </ul>
      <div className="grid gap-4 md:grid-cols-3">
        <label className="block font-display font-bold">
          Jumlah partikel α: {n}
          <input type="range" min={10} max={200} step={10} value={n} onChange={(e) => setN(+e.target.value)} className="mt-2 w-full accent-royal" disabled={running} />
        </label>
        <label className="block font-display font-bold">
          Tebal lempeng: {layers} lapis
          <input type="range" min={1} max={3} value={layers} onChange={(e) => { sim.current = null; setLayers(+e.target.value); }} className="mt-2 w-full accent-royal" disabled={running || model === "thomson"} />
        </label>
        <div>
          <span className="block font-display font-bold">Model atom</span>
          <div className="mt-1 flex gap-2">
            {(["rutherford", "thomson"] as Model[]).map((m) => (
              <button key={m} type="button" onClick={() => { if (running) return; sim.current = null; setModel(m); }} aria-pressed={model === m} className={cn("min-chip-btn flex-1", model === m && "is-active")}>
                {m === "rutherford" ? "Ada inti" : "Thomson"}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="gold" size="lg" onClick={fire} disabled={running}>
          {running ? "Menembak..." : "Tembakkan partikel α"}
        </Button>
        {counts && (
          <p className="animate-pop rounded-2xl border-[1.5px] border-[var(--min-border)] bg-[var(--min-surface)] px-4 py-2 text-sm font-semibold shadow-[0_2px_0_var(--min-card-edge)]" role="status">
            Lurus: <strong>{counts[0]}</strong> · Dibelokkan: <strong>{counts[1]}</strong> · Dipantulkan: <strong>{counts[2]}</strong>
          </p>
        )}
      </div>
    </div>
  );
}

export function RutherfordExperiment() {
  const [rows, setRows] = useState<string[][]>([]);
  return (
    <ExperimentShell
      id="e1"
      title="Hamburan Sinar Alfa"
      tujuan={["Mengamati pola hamburan partikel alfa yang ditembakkan ke lempeng emas tipis.", "Menyimpulkan keberadaan inti atom berdasarkan hasil pengamatan."]}
      alat={["Sumber partikel alfa (α, bermuatan positif)", "Lempeng emas tipis (virtual)", "Layar detektor berbentuk lengkung", "Pengatur jumlah partikel dan tebal lempeng"]}
      langkah={["Atur jumlah partikel α dan tebal lempeng emas.", "Pilih model atom: Ada inti (Rutherford) atau Thomson (tanpa inti).", "Tekan Tembakkan dan amati jalur partikel α.", "Lakukan minimal 3 percobaan, termasuk 1 percobaan dengan model Thomson sebagai pembanding.", "Tabel hasil terisi otomatis. Bandingkan hasilnya."]}
      columns={["Model", "Jumlah α", "Lurus", "Dibelokkan", "Dipantulkan", "% dipantulkan"]}
      rows={rows}
      minRows={3}
      pertanyaan={PERTANYAAN}
      kesimpulan={["Sebagian besar partikel α menembus lempeng: atom sebagian besar ruang kosong.", "Sebagian kecil dibelokkan dan sangat sedikit dipantulkan balik: ada inti kecil, padat, dan bermuatan positif.", "Model Thomson tidak mampu menjelaskan pemantulan balik, sehingga digantikan model Rutherford."]}
    >
      <RutherfordLab rows={rows} setRows={setRows} />
    </ExperimentShell>
  );
}
