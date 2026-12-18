import { useEffect, useRef, useState } from "react";
import { ExperimentShell } from "./Experiment";
import { Button } from "../components/ui";
import { sfx } from "../core/audio";
import type { Soal } from "../core/types";
import { cn } from "../utils/cn";

interface Garam {
  id: string;
  rumus: string;
  nama: string;
  logam: string;
  warna: string;
  hex: string;
  wl: number[]; // panjang gelombang dominan (nm)
}
const GARAM: Garam[] = [
  { id: "li", rumus: "LiCl", nama: "Litium klorida", logam: "Litium (Li)", warna: "Merah tua", hex: "#E8334A", wl: [671] },
  { id: "na", rumus: "NaCl", nama: "Natrium klorida", logam: "Natrium (Na)", warna: "Kuning", hex: "#FFD400", wl: [589] },
  { id: "k", rumus: "KCl", nama: "Kalium klorida", logam: "Kalium (K)", warna: "Ungu muda", hex: "#B07CFF", wl: [766, 404] },
  { id: "ca", rumus: "CaCl₂", nama: "Kalsium klorida", logam: "Kalsium (Ca)", warna: "Jingga kemerahan", hex: "#FF7A2F", wl: [622] },
  { id: "sr", rumus: "SrCl₂", nama: "Stronsium klorida", logam: "Stronsium (Sr)", warna: "Merah terang", hex: "#E3102B", wl: [650, 461] },
  { id: "ba", rumus: "BaCl₂", nama: "Barium klorida", logam: "Barium (Ba)", warna: "Hijau kekuningan", hex: "#A8D83A", wl: [524, 553] },
  { id: "cu", rumus: "CuCl₂", nama: "Tembaga(II) klorida", logam: "Tembaga (Cu)", warna: "Hijau kebiruan", hex: "#2CD6B3", wl: [510, 578] },
];

export function wlToColor(wl: number): string {
  let r = 0, g = 0, b = 0;
  if (wl >= 380 && wl < 440) { r = -(wl - 440) / 60; b = 1; }
  else if (wl < 490) { g = (wl - 440) / 50; b = 1; }
  else if (wl < 510) { g = 1; b = -(wl - 510) / 20; }
  else if (wl < 580) { r = (wl - 510) / 70; g = 1; }
  else if (wl < 645) { r = 1; g = -(wl - 645) / 65; }
  else if (wl <= 780) { r = 1; }
  const f = wl < 420 ? 0.3 + (0.7 * (wl - 380)) / 40 : wl > 700 ? 0.3 + (0.7 * (780 - wl)) / 80 : 1;
  return `rgb(${Math.round(r * f * 255)},${Math.round(g * f * 255)},${Math.round(b * f * 255)})`;
}

const PERTANYAAN: Soal[] = [
  { id: "e3-1", materi: 2, tipe: "pg", tanya: "Warna nyala timbul karena ...", opsi: ["Elektron tereksitasi kembali ke kulit lebih rendah dan memancarkan cahaya", "Inti atom meluruh", "Proton berpindah ke elektron", "Atom membelah menjadi dua"], kunci: 0, bahas: "Panas mengeksitasi elektron ke kulit lebih tinggi. Ketika kembali, selisih energi dipancarkan sebagai cahaya." },
  { id: "e3-2", materi: 2, tipe: "pg", tanya: "Mengapa setiap logam memberi warna nyala yang berbeda?", opsi: ["Tingkat energi kulit tiap unsur berbeda sehingga cahaya yang dipancarkan berbeda", "Semua logam memiliki jumlah neutron berbeda", "Warna nyala ditentukan oleh warna garam padatnya", "Api memiliki warna acak"], kunci: 0, bahas: "Selisih tingkat energi khas bagi tiap unsur, sehingga panjang gelombang cahayanya khas pula." },
  { id: "e3-3", materi: 2, tipe: "bs", tanya: "Pada model Bohr, elektron yang turun dari kulit lebih luar ke kulit lebih dalam akan memancarkan energi.", kunci: true, bahas: "Energi sebesar selisih tingkat energi dipancarkan sebagai foton." },
];

function Flame({ color, on }: { color: string; on: boolean }) {
  return (
    <svg viewBox="0 0 160 220" className="mx-auto h-56" role="img" aria-label={on ? "Nyala api berwarna" : "Nyala api biru normal"}>
      <defs>
        <radialGradient id="fl" cx="50%" cy="80%" r="70%">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.35" stopColor={on ? color : "#8EC5FF"} />
          <stop offset="1" stopColor={on ? color : "#3B82F6"} stopOpacity="0.75" />
        </radialGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>
      {on && <ellipse cx="80" cy="110" rx="52" ry="70" fill={color} opacity="0.35" filter="url(#glow)" />}
      <g className={on ? "animate-flame" : ""} style={{ transformOrigin: "80px 160px" }}>
        <path d="M80 18 C108 60 124 90 112 126 C104 150 92 160 80 160 C68 160 56 150 48 126 C36 90 52 60 80 18 Z" fill="url(#fl)" stroke="#0B1F6B" strokeWidth="2" strokeOpacity="0.25" />
        <path d="M80 78 C92 100 98 118 92 134 C88 146 84 150 80 150 C76 150 72 146 68 134 C62 118 68 100 80 78 Z" fill="#fff" opacity="0.6" />
      </g>
      <rect x="62" y="158" width="36" height="46" rx="6" fill="#9AA5BD" stroke="#0B1F6B" strokeWidth="4" />
      <rect x="44" y="200" width="72" height="14" rx="7" fill="#2563EB" stroke="#0B1F6B" strokeWidth="4" />
      <rect x="62" y="172" width="36" height="8" fill="#F5A623" />
    </svg>
  );
}

function Spektrum({ wl }: { wl: number[] }) {
  return (
    <div>
      <div className="relative h-12 overflow-hidden rounded-2xl border-[1.5px] border-[var(--min-border-strong)] shadow-[0_3px_0_var(--min-card-edge)]" style={{ background: "linear-gradient(90deg,#000 0%,#000 2%, #5b2ee0 8%, #2b6cff 22%, #19d3e6 36%, #3ddc5c 48%, #e5e63a 58%, #ff9a2a 70%, #ff2a2a 88%, #3a0000 100%)" }} role="img" aria-label={`Spektrum garis pada ${wl.join(", ")} nanometer`}>
        {wl.map((w) => (
          <span key={w} className="absolute top-0 h-full w-[3px] bg-white shadow-[0_0_6px_#fff]" style={{ left: `${((w - 380) / (750 - 380)) * 100}%` }} />
        ))}
      </div>
      <div className="mt-1 flex justify-between text-xs font-bold">
        <span>380 nm</span>
        <span>565 nm</span>
        <span>750 nm</span>
      </div>
    </div>
  );
}

function BohrTransisi() {
  const [ni, setNi] = useState(3);
  const [cur, setCur] = useState(1);
  const [photon, setPhoton] = useState<string | null>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const E = 13.6 * (1 / 4 - 1 / (ni * ni));
  const wl = 1240 / E;
  const radius = (n: number) => 16 + n * 15;
  const run = () => {
    if (cur !== 1) return;
    sfx("click");
    setPhoton(null);
    setCur(ni);
    timers.current.push(window.setTimeout(() => setCur(2), 900), window.setTimeout(() => { setPhoton(wlToColor(wl)); sfx("correct"); }, 950), window.setTimeout(() => setPhoton(null), 2600));
    // elektron kembali ke n = 1 secara visual setelah foton
    timers.current.push(window.setTimeout(() => setCur(1), 2700));
  };
  const a = -Math.PI / 4;
  const pos = (n: number) => [Math.cos(a) * radius(n), Math.sin(a) * radius(n)];
  const [x, y] = pos(cur);
  return (
    <div className="grid items-center gap-4 sm:grid-cols-2">
      <svg viewBox="-110 -110 220 220" className="mx-auto w-full max-w-[260px]" role="img" aria-label="Transisi elektron model Bohr">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <g key={n}>
            <circle r={radius(n)} fill="none" stroke="var(--svg-stroke)" strokeOpacity={n === ni || n <= 2 ? 0.6 : 0.25} strokeWidth="2" strokeDasharray="3 3" />
            <text x={radius(n) * 0.72} y={radius(n) * 0.72 + 10} fontSize="8" fontWeight="700" fill="var(--svg-stroke)">n={n}</text>
          </g>
        ))}
        <circle r="10" fill="#F57C1F" stroke="var(--svg-stroke)" strokeWidth="2.5" />
        <circle cx={x} cy={y} r="6" fill="var(--accent)" stroke="var(--svg-stroke)" strokeWidth="2.5" style={{ transition: "all .8s ease" }} />
        {photon && (
          <path d={`M${x + 8} ${y + 8} q 6 -10 12 0 t 12 0 t 12 0 t 12 0 t 12 0`} fill="none" stroke={photon} strokeWidth="4" strokeLinecap="round" className="animate-pop" transform={`rotate(35 ${x} ${y})`} />
        )}
      </svg>
      <div className="space-y-3">
        <label className="block font-display font-bold">
          Elektron dieksitasi ke n =
          <select className="min-input ml-2 !inline-block !w-auto" value={ni} onChange={(e) => setNi(+e.target.value)}>
            {[3, 4, 5, 6].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <Button onClick={run} disabled={cur !== 1}>
          Panaskan: eksitasi lalu pancarkan cahaya
        </Button>
        <p className="rounded-2xl border border-[var(--min-border)] bg-[var(--min-surface-alt)] p-3 text-sm leading-relaxed">
          Transisi n = {ni} → 2 pada atom hidrogen: ΔE = 13,6 (1/2² − 1/{ni}²) = <strong>{E.toFixed(2)} eV</strong>, λ ≈ <strong>{wl.toFixed(0)} nm</strong>
          <span className="ml-2 inline-block size-4 rounded-full border-[1.5px] border-[var(--min-border-strong)] align-middle" style={{ background: wlToColor(wl) }} aria-hidden />
        </p>
      </div>
    </div>
  );
}

function FlameLab({ rows, setRows }: { rows: string[][]; setRows: (r: string[][]) => void }) {
  const [sel, setSel] = useState<Garam>(GARAM[0]);
  const [burning, setBurning] = useState(false);
  const burn = () => {
    sfx("click");
    setBurning(true);
    if (!rows.some((r) => r[0] === sel.rumus)) {
      setRows([...rows, [sel.rumus, sel.logam, sel.warna, sel.wl.map((w) => `±${w} nm`).join(", ")]]);
      sfx("correct");
    }
  };
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <p className="mb-2 font-display font-bold">1. Pilih garam logam</p>
          <div className="grid grid-cols-2 gap-2">
            {GARAM.map((g) => (
              <button
                key={g.id}
                onClick={() => { sfx("click"); setSel(g); setBurning(false); }}
                aria-pressed={sel.id === g.id}
                className={cn(
                  "min-card min-card-interactive flex min-h-[56px] flex-col items-start px-3 py-1.5 text-left font-display",
                  sel.id === g.id && "!border-[var(--min-gold-edge)] !bg-gold !text-[#09206d]"
                )}
              >
                <span className="text-lg font-bold">{g.rumus}</span>
                <span className="text-xs font-semibold">{g.nama}</span>
              </button>
            ))}
          </div>
          <Button variant="gold" className="mt-3" onClick={burn}>
            2. Celupkan kawat dan bakar
          </Button>
        </div>
        <div className="panel p-3">
          <Flame color={sel.hex} on={burning} />
          <p className="text-center font-display text-lg font-bold" role="status">
            {burning ? `${sel.logam}: nyala ${sel.warna.toLowerCase()}` : "Nyala api biru (tanpa garam)"}
          </p>
        </div>
      </div>
      {burning && (
        <div className="animate-pop">
          <p className="mb-1 font-display font-bold">Spektrum garis {sel.logam}</p>
          <Spektrum wl={sel.wl} />
        </div>
      )}
      <div>
        <p className="mb-2 font-display font-bold">3. Hubungkan dengan perpindahan elektron (atom hidrogen)</p>
        <BohrTransisi />
      </div>
    </div>
  );
}

export function FlameExperiment() {
  const [rows, setRows] = useState<string[][]>([]);
  return (
    <ExperimentShell
      id="e3"
      title="Uji Nyala dan Spektrum"
      tujuan={["Mengamati warna nyala berbagai garam logam.", "Menghubungkan warna nyala dengan perpindahan elektron antar-kulit menurut model Bohr."]}
      alat={["Pembakar Bunsen virtual", "Kawat nikrom", "Garam: LiCl, NaCl, KCl, CaCl₂, SrCl₂, BaCl₂, CuCl₂", "Spektrum cahaya tampak"]}
      langkah={["Pilih salah satu garam logam.", "Tekan Celupkan kawat dan bakar. Amati warna nyala dan spektrum garisnya.", "Ulangi dengan garam lain hingga terkumpul minimal 4 data.", "Coba simulasi transisi elektron atom hidrogen untuk memahami asal cahaya."]}
      columns={["Garam", "Logam", "Warna nyala", "Panjang gelombang"]}
      rows={rows}
      minRows={4}
      pertanyaan={PERTANYAAN}
      kesimpulan={["Setiap logam memberi warna nyala yang khas.", "Panas mengeksitasi elektron ke kulit lebih tinggi. Saat kembali ke kulit lebih rendah, elektron memancarkan cahaya.", "Selisih tingkat energi tiap unsur berbeda, sehingga spektrumnya khas dan dapat dipakai untuk mengidentifikasi unsur."]}
    >
      <FlameLab rows={rows} setRows={setRows} />
    </ExperimentShell>
  );
}
