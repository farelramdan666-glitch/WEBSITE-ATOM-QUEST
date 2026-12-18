import { useState } from "react";
import { Plus, Minus } from "lucide-react";
import { ExperimentShell } from "./Experiment";
import { Button, Notasi } from "../components/ui";
import { BohrDiagram } from "../components/BohrDiagram";
import { getUnsur, massNumberDefault, shells, sup, subs } from "../data/unsur";
import type { Soal } from "../core/types";
import { sfx } from "../core/audio";
import { cn } from "../utils/cn";

const PERTANYAAN: Soal[] = [
  { id: "e2-1", materi: 3, tipe: "pg", tanya: "Atom A: 6 proton, 6 neutron. Atom B: 6 proton, 8 neutron. Hubungan keduanya adalah ...", opsi: ["Isotop", "Isobar", "Isoton", "Ion"], kunci: 0, bahas: "Jumlah proton (nomor atom) sama, neutron berbeda → nomor massa berbeda → isotop." },
  { id: "e2-2", materi: 3, tipe: "pg", tanya: "Jika atom natrium (11 proton, 11 elektron) melepas 1 elektron, ion yang terbentuk bermuatan ...", opsi: ["−1", "0", "+1", "+2"], kunci: 2, bahas: "Proton 11, elektron 10 → muatan = 11 − 10 = +1 (Na⁺)." },
  { id: "e2-3", materi: 3, tipe: "pg", tanya: "Bagian atom yang menentukan jenis unsur adalah jumlah ...", opsi: ["Neutron", "Elektron", "Proton", "Neutron dan elektron"], kunci: 2, bahas: "Nomor atom (jumlah proton) adalah identitas unsur. Mengubah neutron menghasilkan isotop, mengubah elektron menghasilkan ion." },
];

const PRESETS = [
  { l: "Karbon-12", p: 6, n: 6, e: 6 },
  { l: "Karbon-14", p: 6, n: 8, e: 6 },
  { l: "Na⁺", p: 11, n: 12, e: 10 },
  { l: "O²⁻", p: 8, n: 8, e: 10 },
  { l: "Ca²⁺", p: 20, n: 20, e: 18 },
];

function Counter({ label, value, set, max, color }: { label: string; value: number; set: (n: number) => void; max: number; color: string }) {
  return (
    <div className="min-card flex items-center justify-between gap-2 p-3">
      <div className="flex items-center gap-2.5">
        <span
          className="size-7 rounded-full border-[1.5px] border-[var(--min-border-strong)] shadow-[inset_0_2px_0_rgba(255,255,255,0.55),0_2px_0_var(--min-card-edge)]"
          style={{ background: color }}
          aria-hidden
        />
        <span className="font-display text-lg font-bold text-[var(--min-text)]">{label}</span>
      </div>
      <div className="flex items-center gap-2">
        <Button round variant="secondary" aria-label={`Kurangi ${label}`} disabled={value <= 0} onClick={() => set(value - 1)}>
          <Minus className="size-5" />
        </Button>
        <span className="w-10 text-center font-display text-2xl font-bold" aria-live="polite">
          {value}
        </span>
        <Button round variant="primary" aria-label={`Tambah ${label}`} disabled={value >= max} onClick={() => set(value + 1)}>
          <Plus className="size-5" />
        </Button>
      </div>
    </div>
  );
}

function BuilderLab({ rows, setRows }: { rows: string[][]; setRows: (r: string[][]) => void }) {
  const [p, setP] = useState(6);
  const [n, setN] = useState(6);
  const [e, setE] = useState(6);
  const el = p > 0 ? getUnsur(p) : null;
  const a = p + n;
  const charge = p - e;
  const jenis = p === 0 ? "-" : charge === 0 ? "Atom netral" : charge > 0 ? `Kation (${charge}+)` : `Anion (${-charge}−)`;
  const common = el ? massNumberDefault(p) : 0;
  const isoInfo = !el ? "" : a === common ? "Isotop yang paling umum di alam." : `Isotop ${el.nama}-${a} (isotop paling umum: ${el.nama}-${common}).`;
  const chStr = charge === 0 ? "" : (Math.abs(charge) > 1 ? sup(Math.abs(charge)) : "") + (charge > 0 ? "⁺" : "⁻");
  const text = el ? `${sup(a)}${subs(p)}${el.sym}${chStr}` : "-";

  const record = () => {
    if (!el) return;
    const row = [String(p), String(n), String(e), `${el.nama} (${el.sym})`, text, charge > 0 ? `+${charge}` : String(charge), jenis];
    if (rows.some((r) => r[0] === row[0] && r[1] === row[1] && r[2] === row[2])) return;
    sfx("lab_complete");
    setRows([...rows, row]);
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="space-y-3">
        <Counter label="Proton" value={p} set={(v) => { sfx("lab_particle_add", { particle: "proton" }); setP(v); }} max={36} color="#F57C1F" />
        <Counter label="Neutron" value={n} set={(v) => { sfx("lab_particle_add", { particle: "neutron" }); setN(v); }} max={50} color="#E3E8F4" />
        <Counter label="Elektron" value={e} set={(v) => { sfx("lab_particle_add", { particle: "electron" }); setE(v); }} max={40} color="#2563EB" />
        <div className="flex flex-wrap gap-2" aria-label="Contoh cepat">
          {PRESETS.map((x) => (
            <button
              key={x.l}
              type="button"
              className={cn("min-chip-btn", p === x.p && n === x.n && e === x.e && "is-active")}
              onClick={() => {
                sfx("click");
                setP(x.p);
                setN(x.n);
                setE(x.e);
              }}
            >
              {x.l}
            </button>
          ))}
        </div>
        <Button variant="gold" onClick={record} disabled={!el}>
          Catat ke tabel hasil
        </Button>
      </div>
      <div className="min-card space-y-2 p-5 text-center">
        {el ? (
          <>
            <Notasi a={a} z={p} sym={el.sym} charge={charge} big />
            <p className="font-display text-xl font-bold">
              {el.nama}-{a}
            </p>
            <p className="chip bg-ice">{jenis}</p>
            <div className="flex justify-center">
              <BohrDiagram config={shells(Math.max(e, 1)).map((c) => (e === 0 ? 0 : c))} z={p} nucleus={`${p}p ${n}n`} size={230} />
            </div>
            <p className="text-sm font-semibold">{isoInfo}</p>
            <p className="text-sm">
              Golongan {el.golongan}, periode {el.period}
            </p>
          </>
        ) : (
          <p className="py-16 font-display text-lg font-bold">Tambahkan proton untuk membentuk sebuah unsur!</p>
        )}
      </div>
    </div>
  );
}

export function BuilderExperiment() {
  const [rows, setRows] = useState<string[][]>([]);
  return (
    <ExperimentShell
      id="e2"
      title="Atom Builder"
      tujuan={["Menyusun atom dengan menambah atau mengurangi proton, neutron, dan elektron.", "Menentukan unsur, notasi atom, muatan, dan isotop dari susunan partikel."]}
      alat={["Penghitung proton, neutron, dan elektron", "Papan notasi atom otomatis", "Diagram kulit atom", "Tabel hasil pengamatan"]}
      langkah={["Atur jumlah proton dan perhatikan unsur yang terbentuk.", "Ubah jumlah neutron dan amati nomor massa serta isotopnya.", "Ubah jumlah elektron dan amati muatan atom.", "Tekan Catat ke tabel hasil. Kumpulkan minimal 4 susunan berbeda."]}
      columns={["Proton", "Neutron", "Elektron", "Unsur", "Notasi", "Muatan", "Jenis"]}
      rows={rows}
      minRows={4}
      pertanyaan={PERTANYAAN}
      kesimpulan={["Jumlah proton (nomor atom) menentukan jenis unsur.", "Mengubah jumlah neutron menghasilkan isotop dengan nomor massa berbeda.", "Mengubah jumlah elektron menghasilkan ion. Muatan = proton − elektron."]}
    >
      <BuilderLab rows={rows} setRows={setRows} />
    </ExperimentShell>
  );
}
