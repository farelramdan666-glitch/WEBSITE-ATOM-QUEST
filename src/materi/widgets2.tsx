import { useMemo, useState } from "react";
import { Check, X } from "lucide-react";
import { Button, Notasi } from "../components/ui";
import { BohrDiagram } from "../components/BohrDiagram";
import { PeriodicTable } from "../components/PeriodicTable";
import { cn } from "../utils/cn";
import { sfx } from "../core/audio";
import { shuffle } from "../core/gamification";
import { configShort, configSub, configText, getUnsur, massNumberDefault, orbitals, posisiSPU, shells, sup, valence, UNSUR } from "../data/unsur";

/* =========================================================
   Materi 3: kalkulator atom + latihan cepat
   ========================================================= */
export function CalculatorWidget() {
  const [z, setZ] = useState(11);
  const [a, setA] = useState(23);
  const [ch, setCh] = useState(0);
  const u = getUnsur(z);
  const p = z;
  const n = a - z;
  const e = z - ch;
  const jenis = ch === 0 ? "Atom netral" : ch > 0 ? `Kation (melepas ${ch} elektron)` : `Anion (menerima ${-ch} elektron)`;

  const changeZ = (v: number) => {
    setZ(v);
    setA(massNumberDefault(v));
    if (v - ch < 0) setCh(0);
  };

  const [q, setQ] = useState(() => newQ());
  const [ans, setAns] = useState("");
  const [res, setRes] = useState<null | boolean>(null);
  const [streak, setStreak] = useState(0);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3">
          <label className="block font-display font-bold">
            Unsur
            <select value={z} onChange={(e2) => changeZ(+e2.target.value)} className="min-input mt-1">
              {UNSUR.slice(0, 54).map((x) => (
                <option key={x.z} value={x.z}>
                  {x.z}. {x.nama} ({x.sym})
                </option>
              ))}
            </select>
          </label>
          <Stepper label="Nomor massa (A)" value={a} min={z} max={z + 80} onChange={setA} />
          <Stepper label="Muatan" value={ch} min={-3} max={Math.min(4, z)} onChange={setCh} signed />
        </div>
        <div className="panel flex flex-col items-center justify-center gap-2 p-4">
          <Notasi a={a} z={z} sym={u.sym} charge={ch} big />
          <p className="font-display font-bold">
            {u.nama}-{a}
          </p>
          <p className="chip bg-ice">{jenis}</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 text-center">
        {[
          { l: "Proton", v: p, f: "= Z", c: "#F57C1F" },
          { l: "Neutron", v: n, f: "= A − Z", c: "#E3E8F4" },
          { l: "Elektron", v: e, f: "= Z − muatan", c: "#2563EB" },
        ].map((x) => (
          <div key={x.l} className="min-card p-3">
            <div className="mx-auto mb-1.5 size-8 rounded-full border-[1.5px] border-[var(--min-border-strong)] shadow-[inset_0_2px_0_rgba(255,255,255,0.5),0_2px_0_var(--min-card-edge)]" style={{ background: x.c }} />
            <div className="font-display text-3xl font-bold">{x.v}</div>
            <div className="text-sm font-bold">{x.l}</div>
            <div className="text-xs">{x.f}</div>
          </div>
        ))}
      </div>
      <p className="rounded-2xl bg-ice p-3 text-sm leading-relaxed">
        <strong>Langkah:</strong> proton = {z}; neutron = {a} − {z} = {n}; elektron = {z} {ch >= 0 ? "−" : "+"} {Math.abs(ch)} = {e}.
      </p>

      <div className="glass p-4">
        <h4 className="font-display text-lg font-bold">Isian cepat (streak: {streak})</h4>
        <p className="my-2 flex flex-wrap items-center gap-2 text-lg font-bold">
          Untuk <Notasi a={q.a} z={q.z} sym={getUnsur(q.z).sym} charge={q.ch} />, berapa jumlah <span className="text-royal">{q.ask}</span>?
        </p>
        <form
          className="flex flex-col gap-3 sm:flex-row"
          onSubmit={(ev) => {
            ev.preventDefault();
            if (res !== null || ans === "") return;
            const ok = +ans === q.answer;
            setRes(ok);
            setStreak(ok ? streak + 1 : 0);
            sfx(ok ? "correct" : "wrong");
          }}
        >
          <input inputMode="numeric" className="input" value={ans} onChange={(ev) => setAns(ev.target.value.replace(/\D/g, ""))} placeholder="Jawaban angka" aria-label="Jawaban" disabled={res !== null} />
          <Button type="submit" variant="gold" disabled={res !== null || ans === ""}>
            Periksa
          </Button>
        </form>
        {res !== null && (
          <div className={cn("animate-pop mt-3 flex flex-wrap items-center gap-3 rounded-2xl border-[1.5px] p-3 shadow-[0_2px_0_var(--min-card-edge)]", res ? "border-[var(--success)] bg-[var(--bg-success-soft)] text-[var(--text-success-soft)]" : "border-[var(--danger)] bg-[var(--bg-danger-soft)] text-[var(--text-danger-soft)]")}>
            <p className="flex-1 font-semibold">
              {res ? <Check className="mr-1 inline size-5" /> : <X className="mr-1 inline size-5" />}
              {res ? "Keren! Perhitunganmu pas!" : `Hampir! Jawaban yang benar ${q.answer}. ${q.how}`}
            </p>
            <Button size="sm" onClick={() => { setQ(newQ()); setAns(""); setRes(null); }}>
              Soal baru
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

function newQ() {
  const z = 3 + Math.floor(Math.random() * 18);
  const a = massNumberDefault(z) + (Math.random() < 0.3 ? 1 : 0);
  const ch = shuffle([0, 0, 1, 2, -1, -2])[0];
  const kind = shuffle(["neutron", "elektron", "proton"])[0];
  if (kind === "neutron") return { z, a, ch, ask: "neutron", answer: a - z, how: `Neutron = A − Z = ${a} − ${z}.` };
  if (kind === "elektron") return { z, a, ch, ask: "elektron", answer: z - ch, how: `Elektron = Z − muatan = ${z} − (${ch}).` };
  return { z, a, ch, ask: "proton", answer: z, how: "Proton sama dengan nomor atom (Z)." };
}

function Stepper({ label, value, min, max, onChange, signed }: { label: string; value: number; min: number; max: number; onChange: (n: number) => void; signed?: boolean }) {
  return (
    <div>
      <span className="block font-display font-bold">{label}</span>
      <div className="mt-1 flex items-center gap-3">
        <Button round variant="secondary" aria-label={`Kurangi ${label}`} disabled={value <= min} onClick={() => onChange(value - 1)}>
          −
        </Button>
        <span className="min-w-[3.5rem] text-center font-display text-3xl font-bold" aria-live="polite">
          {signed && value > 0 ? "+" : ""}
          {value}
        </span>
        <Button round variant="primary" aria-label={`Tambah ${label}`} disabled={value >= max} onClick={() => onChange(value + 1)}>
          +
        </Button>
      </div>
    </div>
  );
}
export { Stepper };

/* =========================================================
   Materi 4: klasifikasi drag-and-drop
   ========================================================= */
type Kind = "isotop" | "isobar" | "isoton";
interface Pair {
  id: string;
  a: [number, number];
  b: [number, number];
  kind: Kind;
}
const PAIRS: Pair[] = [
  { id: "p1", a: [12, 6], b: [14, 6], kind: "isotop" },
  { id: "p2", a: [14, 6], b: [14, 7], kind: "isobar" },
  { id: "p3", a: [31, 15], b: [32, 16], kind: "isoton" },
  { id: "p4", a: [35, 17], b: [37, 17], kind: "isotop" },
  { id: "p5", a: [40, 18], b: [40, 20], kind: "isobar" },
  { id: "p6", a: [13, 6], b: [14, 7], kind: "isoton" },
];
const KASUS = [
  { j: "Karbon-14: penanggalan fosil", t: "Makhluk hidup menyerap C-14 dari udara. Setelah mati, C-14 meluruh dengan waktu paruh ±5.730 tahun. Dengan mengukur sisanya, umur fosil dapat diperkirakan." },
  { j: "Iodin-131: kesehatan tiroid", t: "Kelenjar tiroid menyerap iodin. I-131 digunakan untuk memeriksa fungsi tiroid dan terapi kelebihan hormon tiroid." },
  { j: "Kobalt-60: radioterapi", t: "Sinar gamma dari Co-60 dipakai untuk membunuh sel kanker dan mensterilkan alat kesehatan." },
  { j: "Uranium-235: energi", t: "Pembelahan inti U-235 melepas energi besar yang dipakai untuk membangkitkan listrik di PLTN." },
];

function Sp({ v }: { v: [number, number] }) {
  return <Notasi a={v[0]} z={v[1]} sym={getUnsur(v[1]).sym} />;
}

export function ClassifierWidget() {
  const [placed, setPlaced] = useState<Record<string, Kind>>({});
  const [sel, setSel] = useState<string | null>(null);
  const [msg, setMsg] = useState("Seret kartu ke kelompok yang tepat, atau ketuk kartu lalu ketuk kelompoknya.");
  const [shakeBin, setShakeBin] = useState<Kind | null>(null);
  const [open, setOpen] = useState<number | null>(0);
  const cards = useMemo(() => shuffle(PAIRS), []);
  const left = cards.filter((c) => !placed[c.id]);
  const done = left.length === 0;

  const drop = (id: string, bin: Kind) => {
    const c = PAIRS.find((p) => p.id === id)!;
    setSel(null);
    if (c.kind === bin) {
      sfx("correct");
      setPlaced((p) => ({ ...p, [id]: bin }));
      setMsg("Keren! Pasangan itu sudah tepat.");
    } else {
      sfx("wrong");
      setShakeBin(bin);
      window.setTimeout(() => setShakeBin(null), 400);
      const na = c.a[0] - c.a[1];
      const nb = c.b[0] - c.b[1];
      setMsg(`Hampir! Coba bandingkan Z (${c.a[1]} dan ${c.b[1]}), A (${c.a[0]} dan ${c.b[0]}), dan neutron (${na} dan ${nb}).`);
    }
  };
  const BINS: { k: Kind; l: string; d: string }[] = [
    { k: "isotop", l: "Isotop", d: "Z sama" },
    { k: "isobar", l: "Isobar", d: "A sama" },
    { k: "isoton", l: "Isoton", d: "Neutron sama" },
  ];
  return (
    <div className="space-y-5">
      <p className="rounded-2xl bg-ice p-3 text-sm font-semibold" role="status">
        {msg}
      </p>
      <div className="flex min-h-[72px] flex-wrap gap-3">
        {left.map((c) => (
          <button
            key={c.id}
            draggable
            onDragStart={(e) => e.dataTransfer.setData("text/plain", c.id)}
            onClick={() => setSel(sel === c.id ? null : c.id)}
            aria-pressed={sel === c.id}
            className={cn("panel flex min-h-[56px] cursor-grab items-center gap-3 px-4 py-2 active:cursor-grabbing", sel === c.id && "bg-gold ring-4 ring-gold/50")}
          >
            <Sp v={c.a} />
            <span className="font-bold">&amp;</span>
            <Sp v={c.b} />
          </button>
        ))}
        {done && <p className="font-display text-lg font-bold text-[var(--text-success-soft)]">🎉 Semua pasangan terklasifikasi dengan benar!</p>}
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {BINS.map((b) => (
          <div
            key={b.k}
            role="button"
            tabIndex={0}
            aria-label={`Kelompok ${b.l}`}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => drop(e.dataTransfer.getData("text/plain"), b.k)}
            onClick={() => sel && drop(sel, b.k)}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && sel && drop(sel, b.k)}
            className={cn("min-h-[140px] rounded-2xl border-2 border-dashed border-[var(--min-border-strong)] bg-[var(--min-surface-alt)] p-3.5 transition-colors", sel && "bg-[var(--min-surface-tint)] border-[var(--min-primary)]", shakeBin === b.k && "animate-shake")}
          >
            <h4 className="font-display text-lg font-bold">{b.l}</h4>
            <p className="mb-2 text-xs font-bold text-[var(--min-link)]">{b.d}</p>
            <div className="space-y-2">
              {PAIRS.filter((p) => placed[p.id] === b.k).map((p) => (
                <div key={p.id} className="animate-pop flex items-center gap-2 rounded-xl border-[1.5px] border-[var(--success)] bg-[var(--bg-success-soft)] px-2.5 py-1 text-[var(--text-success-soft)]">
                  <Check className="size-4 shrink-0" aria-label="Benar" />
                  <Sp v={p.a} />
                  <span>&amp;</span>
                  <Sp v={p.b} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      {done && (
        <div>
          <h4 className="mb-2 font-display text-lg font-bold">Studi kasus: isotop dalam kehidupan</h4>
          <div className="space-y-2">
            {KASUS.map((k, i) => (
              <div key={k.j} className="panel overflow-hidden">
                <button className="flex min-h-[48px] w-full items-center justify-between px-4 text-left font-display font-bold" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
                  {k.j}
                  <span aria-hidden>{open === i ? "−" : "+"}</span>
                </button>
                {open === i && <p className="animate-page px-4 pb-3 leading-relaxed">{k.t}</p>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================================================
   Materi 5: simulasi pengisian kulit
   ========================================================= */
export function ShellWidget() {
  const [z, setZ] = useState(11);
  const [count, setCount] = useState(0);
  const target = shells(z);
  const caps = target;
  const placed = useMemo(() => {
    let left = count;
    return caps.map((c) => {
      const put = Math.min(c, left);
      left -= put;
      return put;
    });
  }, [count, caps]);
  const curShell = placed.findIndex((p, i) => p < caps[i]);
  const filling = count < z ? Math.max(0, curShell) : -1;
  const NAMES = "KLMN";
  const changeZ = (v: number) => {
    setZ(v);
    setCount(0);
  };
  const u = getUnsur(z);
  return (
    <div className="grid items-center gap-4 md:grid-cols-2">
      <div className="space-y-3">
        <Stepper label="Nomor atom (1–20)" value={z} min={1} max={20} onChange={changeZ} />
        <p className="font-display text-lg font-bold">
          {u.nama} ({u.sym}): {z} elektron
        </p>
        <div className="flex flex-wrap gap-2">
          <Button variant="gold" disabled={count >= z} onClick={() => setCount(count + 1)}>
            + Tambah elektron
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setCount(z)}>
            Isi semua
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setCount(0)}>
            Ulang
          </Button>
        </div>
        <p className="rounded-2xl bg-ice p-3 text-sm font-semibold leading-relaxed" role="status">
          {count === 0 && "Atom masih kosong. Tambahkan elektron pertama!"}
          {count > 0 && count < z && `Elektron ke-${count} masuk ke kulit ${NAMES[filling]}. Kulit ${NAMES[filling]} terisi ${placed[filling]} dari maksimal ${caps[filling]} untuk atom ini.`}
          {count >= z && `Selesai! Konfigurasi ${target.join(" ")}. Elektron valensi = ${valence(z)} (kulit ${NAMES[target.length - 1] ?? ""}).`}
        </p>
        <table className="table-atom">
          <thead>
            <tr>
              <th>Kulit</th>
              <th>Terisi</th>
              <th>Maks (2n²)</th>
            </tr>
          </thead>
          <tbody>
            {target.map((_, i) => (
              <tr key={i}>
                <td>
                  {NAMES[i]} (n = {i + 1})
                </td>
                <td>{placed[i]}</td>
                <td>{2 * (i + 1) * (i + 1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-col items-center">
        <BohrDiagram config={placed} z={z} nucleus={`${z}p`} size={300} highlightValence={count >= z} />
        <p className="text-sm font-semibold">Elektron emas = elektron valensi.</p>
      </div>
    </div>
  );
}

/* =========================================================
   Materi 6: diagram orbital + tabel periodik
   ========================================================= */
export function OrbitalWidget() {
  const [z, setZ] = useState(26);
  const u = getUnsur(z);
  const subsList = configSub(z);
  const pos = posisiSPU(z);
  return (
    <div className="space-y-4">
      <PeriodicTable selected={z} onSelect={(n) => { sfx("click"); setZ(n); }} />
      <div className="glass space-y-3 p-4">
        <h4 className="font-display text-xl font-bold">
          {u.nama} ({u.sym}), Z = {z}
        </h4>
        <p className="font-semibold">
          Konfigurasi: <span className="font-display text-lg">{configText(z)}</span>
        </p>
        <p className="font-semibold">
          Singkat: <span className="font-display text-lg">{configShort(z)}</span>
        </p>
        <div>
          <p className="mb-1 text-sm font-bold">Diagram orbital (tiap kotak = 1 orbital; panah = elektron):</p>
          <div className="scroll-thin flex flex-wrap gap-x-4 gap-y-3">
            {subsList.map((s) => (
              <div key={s.sub} className="text-center">
                <div className="flex">
                  {orbitals(s.e, s.sub).map((o, i) => (
                    <span key={i} className="-ml-[1.5px] flex h-11 w-9 items-center justify-center border-[1.5px] border-[var(--min-border-strong)] bg-[var(--min-surface)] font-display text-xl font-bold shadow-[0_2px_0_var(--min-card-edge)] first:ml-0 first:rounded-l-xl last:rounded-r-xl">
                      <span className={o.up ? "text-royal" : "text-transparent"}>↑</span>
                      <span className={o.down ? "text-fox" : "text-transparent"}>↓</span>
                    </span>
                  ))}
                </div>
                <div className="mt-1 font-display text-sm font-bold">
                  {s.sub}
                  {sup(s.e)}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          <div className="panel p-3 text-center">
            <div className="text-xs font-bold">Periode</div>
            <div className="font-display text-2xl font-bold">{pos.periode}</div>
          </div>
          <div className="panel p-3 text-center">
            <div className="text-xs font-bold">Golongan</div>
            <div className="font-display text-2xl font-bold">{pos.golongan}</div>
          </div>
          <div className="panel p-3 text-center">
            <div className="text-xs font-bold">Elektron valensi (kulit terluar)</div>
            <div className="font-display text-2xl font-bold">{valence(z)}</div>
          </div>
        </div>
        <p className="rounded-2xl bg-ice p-3 text-sm leading-relaxed">
          <strong>Penalaran:</strong> {pos.alasan}
        </p>
      </div>
    </div>
  );
}

/* =========================================================
   Materi 3 gabungan: Kalkulator + Klasifikasi Isotop/Isobar/Isoton
   ========================================================= */
export function Materi3Widget() {
  const [mode, setMode] = useState<"calc" | "klas">("calc");
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant={mode === "calc" ? "gold" : "secondary"} onClick={() => setMode("calc")}>
          Kalkulator Atom & Ion
        </Button>
        <Button size="sm" variant={mode === "klas" ? "gold" : "secondary"} onClick={() => setMode("klas")}>
          Klasifikasi Isotop / Isobar / Isoton
        </Button>
      </div>
      {mode === "calc" ? <CalculatorWidget /> : <ClassifierWidget />}
    </div>
  );
}

/* =========================================================
   Materi 6: Tren Sifat Keperiodikan Unsur
   ========================================================= */
const TREND_INFO = {
  jari: {
    nama: "Jari-Jari Atom",
    periode: "Dari kiri ke kanan cenderung mengecil karena muatan inti makin kuat menarik elektron.",
    golongan: "Dari atas ke bawah cenderung membesar karena jumlah kulit elektron bertambah.",
    contoh: "Contoh periode 2: Li (152 pm) > Be (112 pm) > C (77 pm) > F (71 pm).",
  },
  ionisasi: {
    nama: "Energi Ionisasi",
    periode: "Dari kiri ke kanan cenderung meningkat karena muatan inti makin kuat menarik elektron valensi.",
    golongan: "Dari atas ke bawah cenderung menurun karena jarak elektron terluar makin jauh.",
    contoh: "Contoh periode 2: Li (520 kJ/mol) < N (1402 kJ/mol) < Ne (2081 kJ/mol).",
  },
  afinitas: {
    nama: "Afinitas Elektron",
    periode: "Dari kiri ke kanan kecenderungan menerima elektron makin besar (lebih negatif).",
    golongan: "Perubahan dalam satu golongan cenderung berkurang ke bawah dengan beberapa pengecualian.",
    contoh: "Halogen (golongan VIIA) paling mudah menangkap 1 elektron.",
  },
  elektronegatif: {
    nama: "Keelektronegatifan",
    periode: "Dari kiri ke kanan cenderung meningkat hingga puncaknya di halogen.",
    golongan: "Dari atas ke bawah cenderung menurun karena jari-jari membesar.",
    contoh: "Fluorin (F = 3,98) memiliki keelektronegatifan tertinggi di tabel periodik.",
  },
} as const;

export function KeperiodikanWidget() {
  const [prop, setProp] = useState<keyof typeof TREND_INFO>("jari");
  const info = TREND_INFO[prop];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(Object.keys(TREND_INFO) as (keyof typeof TREND_INFO)[]).map((k) => (
          <Button key={k} size="sm" variant={prop === k ? "gold" : "secondary"} onClick={() => setProp(k)}>
            {TREND_INFO[k].nama}
          </Button>
        ))}
      </div>

      <div className="glass-soft space-y-3 p-5">
        <h4 className="font-display text-xl font-bold text-navy">{info.nama}</h4>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl bg-white/85 p-3">
            <p className="font-display text-sm font-bold text-royal">Dalam 1 Periode (Kiri → Kanan)</p>
            <p className="mt-1 text-sm">{info.periode}</p>
          </div>
          <div className="rounded-2xl bg-white/85 p-3">
            <p className="font-display text-sm font-bold text-royal">Dalam 1 Golongan (Atas → Bawah)</p>
            <p className="mt-1 text-sm">{info.golongan}</p>
          </div>
        </div>
        <p className="rounded-2xl bg-[var(--bg-warn-soft)] p-3 text-sm font-semibold text-[var(--text-warn-soft)]">{info.contoh}</p>
      </div>
    </div>
  );
}
