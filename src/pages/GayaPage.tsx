import { useState } from "react";
import {
  ArrowLeft,
  Atom,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  FlaskConical,
  GraduationCap,
  HelpCircle,
  Lock,
  Moon,
  Pause,
  PawPrint,
  Play,
  RotateCw,
  Sun,
  Target,
} from "lucide-react";
import "../styles/minimal.css";
import { MinimalAtomicBg, type MinimalBgVariant } from "../components/art/MinimalAtomicBg";
import { Researcher } from "../components/art/Characters";
import { Pet } from "../components/art/Pets";
import { KAT_COLOR, type Kategori } from "../data/unsur";
import { go } from "../core/router";
import type { Character, PetType } from "../core/types";
import { cn } from "../utils/cn";

const SAMPLE_ELEMENTS: { z: number; sym: string; nama: string; kat: Kategori; shell: string }[] = [
  { z: 1, sym: "H", nama: "Hidrogen", kat: "Nonlogam", shell: "1" },
  { z: 3, sym: "Li", nama: "Litium", kat: "Logam alkali", shell: "2, 1" },
  { z: 6, sym: "C", nama: "Karbon", kat: "Nonlogam", shell: "2, 4" },
  { z: 17, sym: "Cl", nama: "Klorin", kat: "Halogen", shell: "2, 8, 7" },
  { z: 18, sym: "Ar", nama: "Argon", kat: "Gas mulia", shell: "2, 8, 8" },
  { z: 26, sym: "Fe", nama: "Besi", kat: "Logam transisi", shell: "2, 8, 14, 2" },
];

const MATERI_STEPS = ["Pembuka", "Penjelasan", "Interaksi", "Contoh Soal", "Cek", "Rangkuman"];

const BG_VARIANTS: { id: MinimalBgVariant; label: string }[] = [
  { id: "home", label: "Beranda" },
  { id: "materi", label: "Materi" },
  { id: "lab", label: "Lab" },
  { id: "game", label: "Game" },
  { id: "kuis", label: "Kuis" },
];

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 shrink-0" aria-hidden>
      <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8Z" />
      <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-3l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.2 0-5.9-2.1-6.8-5H1.2v3.1A12 12 0 0 0 12 24Z" />
      <path fill="#FBBC05" d="M5.2 14.2A7.2 7.2 0 0 1 4.8 12c0-.8.1-1.5.4-2.2V6.7H1.2A12 12 0 0 0 0 12c0 1.9.5 3.8 1.2 5.3l4-3.1Z" />
      <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A11.9 11.9 0 0 0 12 0 12 12 0 0 0 1.2 6.7l4 3.1c.9-2.9 3.6-5 6.8-5Z" />
    </svg>
  );
}

function MinimalAtomSvg({
  selectedRing,
  onSelectRing,
  rotating,
}: {
  selectedRing: "K" | "L" | "M";
  onSelectRing: (r: "K" | "L" | "M") => void;
  rotating: boolean;
}) {
  const rings: { id: "K" | "L" | "M"; r: number; electrons: number; angleOffset: number }[] = [
    { id: "K", r: 34, electrons: 2, angleOffset: 25 },
    { id: "L", r: 60, electrons: 8, angleOffset: 10 },
    { id: "M", r: 86, electrons: 1, angleOffset: -35 },
  ];

  return (
    <svg viewBox="-105 -105 210 210" className="mx-auto size-56 select-none sm:size-64" role="img" aria-label="Model atom Natrium dengan kulit K, L, M">
      <defs>
        <radialGradient id="min-nuc" cx="35%" cy="32%" r="70%">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="55%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#c2410c" />
        </radialGradient>
        <radialGradient id="min-el" cx="35%" cy="32%" r="70%">
          <stop offset="0%" stopColor="#e0f2fe" />
          <stop offset="55%" stopColor="#0a6af0" />
          <stop offset="100%" stopColor="#09206d" />
        </radialGradient>
      </defs>

      {rings.map((ring) => {
        const active = selectedRing === ring.id;
        return (
          <g key={ring.id} className="cursor-pointer" onClick={() => onSelectRing(ring.id)}>
            <circle
              r={ring.r}
              fill="none"
              stroke={active ? "#f59e0b" : "var(--min-muted)"}
              strokeOpacity={active ? 0.9 : 0.28}
              strokeWidth={active ? 2 : 1.15}
            />
            <circle r={ring.r} fill="none" stroke="transparent" strokeWidth="14" />
            <g className={rotating ? (ring.id === "L" ? "min-orbit-ccw" : "min-orbit-cw") : ""}>
              {Array.from({ length: ring.electrons }, (_, i) => {
                const a = ((i * 360) / ring.electrons + ring.angleOffset) * (Math.PI / 180);
                const x = Math.cos(a) * ring.r;
                const y = Math.sin(a) * ring.r;
                return <circle key={i} cx={x} cy={y} r={active ? 5.2 : 4.3} fill="url(#min-el)" />;
              })}
            </g>
            <text
              x={ring.r * 0.72}
              y={-ring.r * 0.72}
              fontSize="9"
              fontWeight="700"
              fill={active ? "#d97706" : "var(--min-muted)"}
            >
              {ring.id}
            </text>
          </g>
        );
      })}

      {/* Inti atom dengan proton & neutron halus */}
      <circle r="15" fill="url(#min-nuc)" />
      <text x="0" y="3.5" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#ffffff">
        Na
      </text>
    </svg>
  );
}

export function GayaPage() {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [bgVariant, setBgVariant] = useState<MinimalBgVariant>("materi");
  const [activeTab, setActiveTab] = useState("ringkasan");
  const [selectedEl, setSelectedEl] = useState(SAMPLE_ELEMENTS[2]);
  const [pickedChar, setPickedChar] = useState<Character | null>("boy");
  const [pickedPet, setPickedPet] = useState<PetType | null>("fox");
  const [activeStep, setActiveStep] = useState(1);
  const [konsepIdx, setKonsepIdx] = useState(4); // Konsep 5/6 contoh
  const [ringSel, setRingSel] = useState<"K" | "L" | "M">("M");
  const [rotating, setRotating] = useState(true);
  const [kode, setKode] = useState("XIPA-26");
  const [absen, setAbsen] = useState("14");
  const [nama, setNama] = useState("Raka");

  const ringDesc: Record<"K" | "L" | "M", string> = {
    K: "Kulit K (n = 1): terisi maksimal 2 elektron, paling dekat dengan inti.",
    L: "Kulit L (n = 2): menampung hingga 8 elektron dengan tingkat energi lebih tinggi.",
    M: "Kulit M (n = 3): kulit terluar Na berisi 1 elektron valensi.",
  };

  return (
    <div data-min-theme={theme} className="min-scope relative min-h-screen">
      {/* Background atom bergerak bersama di sudut & pinggir */}
      <MinimalAtomicBg variant={bgVariant} />

      {/* Topbar Sticky Galeri */}
      <header className="sticky top-0 z-30 border-b border-[var(--min-border)] bg-[var(--min-surface)]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1120px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => go("/")} className="min-btn min-btn-secondary !min-h-[38px] !px-3 !text-sm">
              <ArrowLeft className="size-4" /> Kembali
            </button>
            <div>
              <h1 data-page-title tabIndex={-1} className="font-display text-lg font-bold leading-tight text-[var(--min-text)] focus:outline-none">
                Galeri Gaya Minimalis Atom Quest
              </h1>
              <p className="text-xs text-[var(--min-muted)]">Pratinjau komponen bersih, lega, tenang — sebelum diterapkan</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-xl border border-[var(--min-border)] bg-[var(--min-surface-alt)] p-1">
              {BG_VARIANTS.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setBgVariant(v.id)}
                  className={cn(
                    "cursor-pointer rounded-lg px-2.5 py-1 font-display text-xs font-bold transition-colors",
                    bgVariant === v.id ? "bg-[var(--min-surface)] text-[var(--min-link)] shadow-xs" : "text-[var(--min-muted)]"
                  )}
                >
                  {v.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
              className="min-btn min-btn-primary !min-h-[38px] !px-3.5 !text-sm"
            >
              {theme === "light" ? <Moon className="size-4" /> : <Sun className="size-4" />}
              {theme === "light" ? "Mode Gelap" : "Mode Terang"}
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-[1120px] space-y-10 px-4 py-8 sm:px-6">
        {/* 0. BACKGROUND ATOM BERGERAK */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-bold">0. Background Atom Bergerak</h2>
              <p className="text-sm text-[var(--min-muted)]">
                Aktif juga di belakang galeri ini. Ganti tombol menu di header kanan atas untuk melihat perbedaan tipis warna aksen.
              </p>
            </div>
            <span className="text-xs font-semibold text-[var(--min-muted)]">
              Nuansa aktif: <strong className="text-[var(--min-text)]">{BG_VARIANTS.find((b) => b.id === bgVariant)?.label}</strong>
            </span>
          </div>

          <div className="min-card relative h-44 overflow-hidden p-6">
            <MinimalAtomicBg variant={bgVariant} contained />
            <div className="relative z-10 flex h-full flex-col items-center justify-center text-center">
              <p className="font-display text-lg font-bold">Area Konten Utama Tetap Tenang &amp; Bersih</p>
              <p className="mt-1 max-w-md text-sm text-[var(--min-muted)]">
                Orbit tipis &amp; partikel halus hanya bergerak pelan di sudut-pinggir (berhenti otomatis saat tab nonaktif atau prefers-reduced-motion).
              </p>
            </div>
          </div>
        </section>

        {/* 1. TOMBOL */}
        <section className="min-card space-y-5 p-6">
          <div>
            <h2 className="font-display text-xl font-bold">1. Tombol Datar &amp; Bersih</h2>
            <p className="text-sm text-[var(--min-muted)]">Sudut membulat lembut, bayangan tipis, tanpa sisi bawah tebal dan tanpa sorot glossy.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" className="min-btn min-btn-primary">Utama</button>
            <button type="button" className="min-btn min-btn-gold">Emas</button>
            <button type="button" className="min-btn min-btn-green">Selesai</button>
            <button type="button" className="min-btn min-btn-danger">Hapus</button>
            <button type="button" className="min-btn min-btn-secondary">Sekunder</button>
            <button type="button" className="min-btn min-btn-ghost">Tautan ringan</button>
            <button type="button" disabled className="min-btn min-btn-primary">Nonaktif</button>
          </div>
          <div className="flex flex-wrap items-center gap-3 border-t border-[var(--min-border)] pt-4 text-xs text-[var(--min-muted)]">
            <span>State interaksi:</span>
            <button type="button" className="min-btn min-btn-primary is-hover !min-h-[38px] !text-xs">Hover</button>
            <button type="button" className="min-btn min-btn-primary is-pressed !min-h-[38px] !text-xs">Ditekan</button>
            <button type="button" className="min-btn min-btn-secondary is-hover !min-h-[38px] !text-xs">Sekunder Hover</button>
          </div>
        </section>

        {/* 2. KARTU, TAB, PROGRESS BAR, IKON */}
        <section className="grid gap-6 md:grid-cols-2">
          <div className="min-card space-y-5 p-6">
            <h2 className="font-display text-xl font-bold">2a. Tab &amp; Progress Bar</h2>

            <div className="min-tabs" role="tablist" aria-label="Contoh tab minimalis">
              {[
                { id: "ringkasan", label: "Ringkasan" },
                { id: "progres", label: "Progres" },
                { id: "catatan", label: "Catatan" },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={cn("min-tab", activeTab === t.id && "is-active")}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="space-y-4">
              <div>
                <div className="mb-1.5 flex justify-between text-xs font-semibold text-[var(--min-muted)]">
                  <span>Progres Materi</span>
                  <span>65%</span>
                </div>
                <div className="min-progress"><div className="min-progress-fill" style={{ width: "65%" }} /></div>
              </div>
              <div>
                <div className="mb-1.5 flex justify-between text-xs font-semibold text-[var(--min-muted)]">
                  <span>XP Level 4</span>
                  <span>80%</span>
                </div>
                <div className="min-progress"><div className="min-progress-fill is-gold" style={{ width: "80%" }} /></div>
              </div>
            </div>
          </div>

          <div className="min-card space-y-4 p-6">
            <h2 className="font-display text-xl font-bold">2b. Ikon Menu Squircle Lembut</h2>
            <p className="text-sm text-[var(--min-muted)]">Ikon sederhana dalam wadah lembut, jarak antar kartu lega.</p>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
              {[
                { icon: BookOpen, label: "Petunjuk", cls: "" },
                { icon: Target, label: "Tujuan", cls: "is-gold" },
                { icon: Atom, label: "Materi", cls: "" },
                { icon: FlaskConical, label: "Lab", cls: "is-green" },
                { icon: HelpCircle, label: "Kuis", cls: "is-gold" },
                { icon: PawPrint, label: "Pet", cls: "is-green" },
              ].map((it) => {
                const Ico = it.icon;
                return (
                  <div key={it.label} className="flex flex-col items-center gap-2 rounded-2xl border border-[var(--min-border)] bg-[var(--min-surface-alt)] p-3">
                    <span className={cn("min-icon-box size-11", it.cls)}>
                      <Ico className="size-5" aria-hidden />
                    </span>
                    <span className="font-display text-xs font-bold">{it.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. AKSEN HALUS: PETA, TABEL PERIODIK, VISUAL ATOM */}
        <section className="min-card space-y-6 p-6">
          <div>
            <h2 className="font-display text-xl font-bold">3. Aksen Halus (Peta, Tabel Periodik, Atom)</h2>
            <p className="text-sm text-[var(--min-muted)]">Gradasi tipis dan bayangan lembut sebagai pemanis kecil.</p>
          </div>

          {/* Peta tipis bersih */}
          <div className="relative rounded-2xl border border-[var(--min-border)] bg-[var(--min-surface-alt)] px-4 py-6">
            <div className="relative mx-auto flex max-w-2xl items-center justify-between">
              <div className="absolute left-8 right-8 top-6 h-0.5 bg-[var(--min-border-strong)]" aria-hidden />
              <div className="absolute left-8 top-6 h-0.5 w-1/3 bg-[var(--min-primary)]" aria-hidden />
              {[
                { id: 1, title: "Model Atom", state: "done" },
                { id: 2, title: "Partikel", state: "current" },
                { id: 3, title: "Isotop & Ion", state: "locked" },
                { id: 4, title: "Konfigurasi", state: "locked" },
              ].map((n) => (
                <div key={n.id} className="relative z-10 flex flex-col items-center gap-2 text-center">
                  <span
                    className={cn(
                      "min-node size-12 text-base",
                      n.state === "done" && "min-node-done",
                      n.state === "current" && "min-node-current",
                      n.state === "locked" && "min-node-locked is-locked"
                    )}
                  >
                    {n.state === "done" ? <Check className="size-5" /> : n.state === "locked" ? <Lock className="size-4" /> : n.id}
                  </span>
                  <span className="font-display text-xs font-bold text-[var(--min-muted)]">{n.title}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Ubin Tabel Periodik datar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--min-border)] pt-5">
            <div className="flex flex-wrap gap-2">
              {SAMPLE_ELEMENTS.map((el) => {
                const isSel = selectedEl.z === el.z;
                return (
                  <button
                    key={el.z}
                    type="button"
                    onClick={() => setSelectedEl(el)}
                    style={{ background: KAT_COLOR[el.kat] }}
                    className={cn("min-pt-tile flex size-14 flex-col items-center justify-center leading-tight", isSel && "is-selected")}
                  >
                    <span className="text-[10px] font-bold opacity-75">{el.z}</span>
                    <span className="font-display text-base font-bold">{el.sym}</span>
                  </button>
                );
              })}
            </div>
            <div className="text-sm">
              <p className="font-display font-bold">{selectedEl.nama} ({selectedEl.sym})</p>
              <p className="text-xs text-[var(--min-muted)]">{selectedEl.kat} · Kulit: {selectedEl.shell}</p>
            </div>
          </div>
        </section>

        {/* 4. LAYAR PILIH KARAKTER & TELUR (TANPA KOTAK/KARTU) */}
        <section className="space-y-4">
          <div>
            <h2 className="font-display text-xl font-bold">4. Layar Pilih Karakter &amp; Telur (Tanpa Frame/Kotak)</h2>
            <p className="text-sm text-[var(--min-muted)]">Tampil langsung di latar gradasi; pilihan ditandai skala halus, pendar cahaya, dan label kecil.</p>
          </div>

          <div className="grid gap-8 py-4 lg:grid-cols-2">
            {/* Pilih Karakter tanpa kotak */}
            <div className="flex flex-col items-center justify-center text-center">
              <p className="mb-4 font-display text-lg font-bold">Pilih Peneliti</p>
              <div className="flex items-end justify-center gap-6 sm:gap-10">
                {(["boy", "girl"] as Character[]).map((c) => {
                  const active = pickedChar === c;
                  const dimmed = pickedChar !== null && !active;
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setPickedChar(c)}
                      aria-pressed={active}
                      className={cn(
                        "group relative flex cursor-pointer flex-col items-center bg-transparent p-1 transition-transform duration-300",
                        active ? "scale-105" : dimmed ? "scale-95" : "hover:scale-[1.03]"
                      )}
                    >
                      {active && (
                        <span
                          aria-hidden
                          className="pointer-events-none absolute inset-x-2 bottom-8 top-4 rounded-full blur-2xl"
                          style={{ background: "var(--min-atom-glow)" }}
                        />
                      )}
                      <Researcher
                        kind={c}
                        mood={active ? "happy" : "normal"}
                        className={cn(
                          "relative z-10 h-44 w-auto drop-shadow-[0_14px_20px_rgba(9,32,109,0.16)] transition-opacity duration-300 sm:h-52",
                          dimmed && "opacity-55 group-hover:opacity-85"
                        )}
                      />
                      <span
                        className={cn(
                          "mt-2 rounded-full px-3 py-0.5 font-display text-xs font-bold transition-colors",
                          active ? "bg-[var(--min-primary)] text-white" : "text-[var(--min-muted)]"
                        )}
                      >
                        {c === "boy" ? "Cowok" : "Cewek"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Pilih Telur tanpa kartu */}
            <div className="flex flex-col items-center justify-center text-center">
              <p className="mb-4 font-display text-lg font-bold">Pilih Telur Pet</p>
              <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
                {(
                  [
                    { id: "fox", label: "Rubah" },
                    { id: "bunny", label: "Kelinci" },
                    { id: "cat", label: "Kucing" },
                    { id: "penguin", label: "Pinguin" },
                  ] as { id: PetType; label: string }[]
                ).map((p) => {
                  const active = pickedPet === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPickedPet(p.id)}
                      aria-pressed={active}
                      className={cn(
                        "group relative flex cursor-pointer flex-col items-center bg-transparent p-1 transition-transform duration-300",
                        active ? "scale-110" : "hover:scale-105"
                      )}
                    >
                      {active && (
                        <span
                          aria-hidden
                          className="pointer-events-none absolute inset-1 rounded-full blur-xl"
                          style={{ background: "rgba(245, 166, 35, 0.25)" }}
                        />
                      )}
                      <Pet
                        type={p.id}
                        stage={0}
                        className={cn(
                          "relative z-10 size-24 drop-shadow-[0_10px_14px_rgba(9,32,109,0.16)] transition-opacity duration-300",
                          !active && "opacity-75 group-hover:opacity-100"
                        )}
                        label={`Telur ${p.label}`}
                      />
                      <span
                        className={cn(
                          "mt-1 rounded-full px-2.5 py-0.5 font-display text-xs font-bold transition-colors",
                          active ? "bg-[var(--min-gold)] text-[#09206d]" : "text-[var(--min-muted)]"
                        )}
                      >
                        {p.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 5. FORM LOGIN & DATA SISWA RINGKAS (TANPA MODE DEMO) */}
        <section className="grid gap-6 md:grid-cols-2">
          {/* Login Google Bersih */}
          <div className="min-card flex flex-col justify-between p-6">
            <div>
              <span className="font-display text-xs font-bold uppercase tracking-wider text-[var(--min-link)]">Atom Quest</span>
              <h2 className="mt-1 font-display text-2xl font-bold">Masuk ke Kelas</h2>
              <p className="mt-1 text-sm text-[var(--min-muted)]">Gunakan akun Google sekolah atau pribadimu.</p>
            </div>
            <div className="mt-6 space-y-3">
              <button type="button" className="min-btn min-btn-secondary w-full !justify-center">
                <GoogleMark />
                <span>Masuk dengan Google</span>
              </button>
              <button type="button" className="min-btn min-btn-ghost w-full !justify-center !text-sm">
                <GraduationCap className="size-4" /> Masuk sebagai Guru
              </button>
            </div>
          </div>

          {/* Data Siswa Ringkas */}
          <form onSubmit={(e) => e.preventDefault()} className="min-card space-y-4 p-6">
            <h2 className="font-display text-2xl font-bold">Data Siswa</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="font-display text-xs font-bold text-[var(--min-muted)]">Kode Kelas</span>
                <input className="min-input uppercase" value={kode} onChange={(e) => setKode(e.target.value)} maxLength={12} />
              </label>
              <label className="block space-y-1">
                <span className="font-display text-xs font-bold text-[var(--min-muted)]">Nomor Absen</span>
                <input className="min-input" value={absen} onChange={(e) => setAbsen(e.target.value.replace(/\D/g, "").slice(0, 3))} />
              </label>
            </div>
            <label className="block space-y-1">
              <span className="font-display text-xs font-bold text-[var(--min-muted)]">Nama Panggilan</span>
              <input className="min-input" value={nama} onChange={(e) => setNama(e.target.value)} maxLength={20} />
            </label>
            <button type="submit" className="min-btn min-btn-primary w-full">
              Lanjutkan
            </button>
          </form>
        </section>

        {/* 6. PENATAAN HALAMAN MATERI BARU */}
        <section className="space-y-6">
          <div>
            <h2 className="font-display text-xl font-bold">6. Penataan Halaman Materi</h2>
            <p className="text-sm text-[var(--min-muted)]">
              Stepper tipis (progress bar di HP), kartu lanjutkan progres ringkas, 2 kolom lega tanpa titik progres dobel, kontrol putar kecil, dan petunjuk pendek.
            </p>
          </div>

          {/* 6a. Kartu Lanjutkan Progres Ringkas */}
          <div className="min-card flex flex-wrap items-center justify-between gap-4 p-5">
            <div>
              <p className="font-display text-xs font-bold uppercase tracking-wider text-[var(--min-link)]">Materi 4 · Konfigurasi Elektron</p>
              <h3 className="font-display text-lg font-bold">Lanjutkan belajarmu dari Konsep {konsepIdx + 1}?</h3>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" className="min-btn min-btn-primary !min-h-[42px] !px-4 !text-sm">
                Lanjutkan dari Konsep {konsepIdx + 1} <ChevronRight className="size-4" />
              </button>
              <button type="button" className="min-btn min-btn-ghost !text-xs">
                Mulai dari awal
              </button>
            </div>
          </div>

          {/* 6b. Stepper Desktop + Simulasi Progress Bar HP */}
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
            {/* Desktop Stepper Tipis */}
            <div className="min-card scroll-thin min-w-0 overflow-x-auto p-4 sm:p-5">
              <p className="mb-3 font-display text-xs font-bold uppercase tracking-wider text-[var(--min-muted)]">Stepper Desktop (6 Tahap)</p>
              <div className="relative flex min-w-[360px] items-start justify-between sm:min-w-0">
                <div className="absolute left-5 right-5 top-3.5 h-0.5 bg-[var(--min-border-strong)]" aria-hidden />
                <div
                  className="absolute left-5 top-3.5 h-0.5 bg-[var(--min-primary)] transition-all duration-300"
                  style={{ width: `${(activeStep / (MATERI_STEPS.length - 1)) * 90}%` }}
                  aria-hidden
                />
                {MATERI_STEPS.map((st, idx) => {
                  const done = idx < activeStep;
                  const curr = idx === activeStep;
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setActiveStep(idx)}
                      className="relative z-10 flex cursor-pointer flex-col items-center gap-1.5 bg-transparent px-1 text-center"
                    >
                      <span
                        className={cn(
                          "flex size-7 items-center justify-center rounded-full text-xs font-bold transition-colors",
                          done
                            ? "bg-[var(--min-primary)] text-white"
                            : curr
                              ? "bg-[var(--min-gold)] text-[#09206d] ring-4 ring-[var(--min-gold)]/20"
                              : "bg-[var(--min-surface-alt)] text-[var(--min-muted)] border border-[var(--min-border-strong)]"
                        )}
                      >
                        {done ? <Check className="size-3.5" strokeWidth={3} /> : idx + 1}
                      </span>
                      <span className={cn("font-display text-[11px] font-bold", curr ? "text-[var(--min-text)]" : "text-[var(--min-muted)]")}>
                        {st}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* HP Ringkas */}
            <div className="min-card flex flex-col justify-center p-5">
              <p className="mb-2 font-display text-xs font-bold uppercase tracking-wider text-[var(--min-muted)]">Tampilan HP (Ringkas)</p>
              <div className="mb-2 flex items-center justify-between text-xs font-bold">
                <span>Tahap {activeStep + 1}/6 · {MATERI_STEPS[activeStep]}</span>
                <span className="text-[var(--min-muted)]">{Math.round(((activeStep + 1) / 6) * 100)}%</span>
              </div>
              <div className="min-progress">
                <div className="min-progress-fill is-gold" style={{ width: `${((activeStep + 1) / 6) * 100}%` }} />
              </div>
            </div>
          </div>

          {/* 6c. Tata Letak 2-Kolom Materi (Visual Atom Kiri + Penjelasan Kanan Sejajar) */}
          <div className="grid items-stretch gap-6 md:grid-cols-[minmax(0,340px)_1fr]">
            {/* Kiri: Visual Atom tanpa bingkai berat, kontrol putar kecil, petunjuk pendek, tanpa titik dobel */}
            <div className="min-card flex flex-col items-center justify-between p-6 text-center">
              <div className="flex w-full items-center justify-between text-xs text-[var(--min-muted)]">
                <span>Model Bohr · ₁₁Na</span>
                <button
                  type="button"
                  onClick={() => setRotating((r) => !r)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[var(--min-border)] bg-[var(--min-surface-alt)] px-2.5 py-1 text-[11px] font-semibold text-[var(--min-muted)] hover:text-[var(--min-text)]"
                  title={rotating ? "Jeda putaran orbit" : "Putar orbit"}
                >
                  {rotating ? <Pause className="size-3" /> : <Play className="size-3" />}
                  {rotating ? "Jeda" : "Putar"}
                </button>
              </div>

              <MinimalAtomSvg selectedRing={ringSel} onSelectRing={setRingSel} rotating={rotating} />

              <div className="space-y-1">
                <p className="font-display text-xs font-bold text-[var(--min-link)]">Pilih kulit K, L, atau M</p>
                <p className="text-xs leading-relaxed text-[var(--min-muted)]">{ringDesc[ringSel]}</p>
              </div>
            </div>

            {/* Kanan: Kartu penjelasan lega, hanya 1 indikator "Konsep X/6", tombol bersih */}
            <div className="min-card flex flex-col justify-between p-6 sm:p-7">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-xs font-bold uppercase tracking-wider text-[var(--min-link)]">
                    Konfigurasi Kulit
                  </span>
                  <span className="rounded-full bg-[var(--min-surface-alt)] px-3 py-1 font-display text-xs font-bold text-[var(--min-muted)]">
                    Konsep {konsepIdx + 1}/6
                  </span>
                </div>

                <h3 className="font-display text-2xl font-bold leading-snug">Susunan Elektron pada Kulit Atom</h3>
                <p className="text-[1.03rem] leading-relaxed text-[var(--min-muted)]">
                  Elektron mengisi kulit dari energi terendah ke tertinggi: K (maks. 2), L (maks. 8), M (maks. 18), dan seterusnya dengan batas maksimal 2n².
                </p>
                <p className="text-[1.03rem] leading-relaxed text-[var(--min-muted)]">
                  Untuk Natrium (Z = 11), susunannya menjadi <strong className="text-[var(--min-text)]">2, 8, 1</strong> sehingga elektron valensinya berjumlah 1.
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between gap-2 border-t border-[var(--min-border)] pt-4">
                <button
                  type="button"
                  disabled={konsepIdx <= 0}
                  onClick={() => setKonsepIdx((i) => Math.max(0, i - 1))}
                  className="min-btn min-btn-secondary !min-h-[40px] whitespace-nowrap !px-3.5 !text-xs sm:!px-4 sm:!text-sm"
                >
                  <ChevronLeft className="size-4" /> Sebelumnya
                </button>
                <button
                  type="button"
                  onClick={() => setKonsepIdx((i) => (i + 1) % 6)}
                  className="min-btn min-btn-primary !min-h-[40px] whitespace-nowrap !px-3.5 !text-xs sm:!px-4 sm:!text-sm"
                >
                  <RotateCw className="size-3.5 opacity-80" /> Konsep berikutnya <ChevronRight className="size-4" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 7. TEMUAN 2 BUG */}
        <section className="min-card space-y-3 p-6">
          <h2 className="font-display text-lg font-bold">7. Catatan 2 Bug yang Diperiksa</h2>
          <ul className="list-disc space-y-1.5 pl-5 text-sm text-[var(--min-muted)]">
            <li>
              <strong className="text-[var(--min-text)]">Kartu &ldquo;Eksperimen 2: Atom Builder&rdquo; (Lab):</strong> Penyebab sebelumnya adalah wrapper <code>&lt;Reveal&gt;</code> &amp; <code>&lt;Tilt3D&gt;</code> tidak memiliki <code>h-full</code>; sudah diperbaiki dan terverifikasi sejajar.
            </li>
            <li>
              <strong className="text-[var(--min-text)]">Kotak oranye di judul &ldquo;Materi 1&rdquo;:</strong> Terjadi karena aturan <code>:focus-visible &#123; outline: 4px solid #f5a623 &#125;</code> di <code>src/index.css</code> berada di luar <code>@layer</code> sehingga mengalahkan kelas Tailwind <code>focus:outline-none</code> pada <code>&lt;h1 data-page-title tabIndex=&#123;-1&#125;&gt;</code> saat fokus berpindah ke judul halaman. Saat penerapan nanti, aturan <code>outline</code> akan dibatasi ke elemen interaktif (<code>:focus-visible</code> dalam <code>@layer base</code> dan <code>outline: none</code> untuk <code>[data-page-title]</code>).
            </li>
          </ul>
        </section>
      </main>
    </div>
  );
}
