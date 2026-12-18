import { useState } from "react";
import { AtomLogo } from "./art/AtomLogo";
import { RotateCw } from "lucide-react";
import { cn } from "../utils/cn";

/**
 * Ilustrasi/model 3D interaktif untuk halaman Materi (Poin 6).
 * Mendukung rotasi 3D ringan (slider/drag), klik label bagian, dan mode hemat-gerak / mode gelap.
 */
export function MateriVisual({ materiId, slideIndex = 0 }: { materiId: number; slideIndex?: number }) {
  const [rotY, setRotY] = useState(0);
  const [pickedLabel, setPickedLabel] = useState<string>("");
  const [exZ, setExZ] = useState<number>(11); // contoh Na untuk materi 4
  const [trendMode, setTrendMode] = useState<"jari" | "ei" | "en">("jari");
  const [mat5Group, setMat5Group] = useState<"IA" | "VIIA" | "VIIIA">("IA");

  const wrapperStyle = {
    transform: `perspective(900px) rotateY(${rotY}deg)`,
    transition: "transform 180ms ease-out",
  };

  const rotateBar = (label?: string) => (
    <div className="mt-2.5 flex flex-col items-center gap-1.5">
      <div className="flex items-center gap-1.5 rounded-full border border-[var(--min-border)] bg-[var(--min-surface-alt)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--min-muted)] opacity-85 transition-opacity hover:opacity-100">
        <RotateCw className="size-3 text-[var(--min-link)]" aria-hidden />
        <label htmlFor={`rot-${materiId}-${slideIndex}`} className="sr-only">
          Putar sudut 3D model
        </label>
        <input
          id={`rot-${materiId}-${slideIndex}`}
          type="range"
          min={-28}
          max={28}
          value={rotY}
          onChange={(e) => setRotY(+e.target.value)}
          className="w-16 cursor-pointer accent-royal"
        />
        {rotY !== 0 && (
          <button type="button" onClick={() => setRotY(0)} className="cursor-pointer text-[10px] font-bold text-[var(--min-link)] underline">
            Reset
          </button>
        )}
      </div>
      {(pickedLabel || label) && (
        <p className="rounded-xl border border-[var(--min-border)] bg-[var(--min-surface-alt)] px-3 py-1 text-center font-display text-xs font-bold text-[var(--min-text)]">
          {pickedLabel || label}
        </p>
      )}
    </div>
  );

  // Materi 1: Perkembangan Model Atom (6 slide)
  if (materiId === 1) {
    const idx = slideIndex % 6;
    if (idx === 0) {
      return (
        <div className="flex flex-col items-center justify-center py-3 select-none">
          <div style={wrapperStyle} onClick={() => setPickedLabel("Atomos = tidak dapat dibagi lagi")} className="cursor-pointer transition-transform duration-150 hover:scale-105 active:scale-95 animate-float">
            <svg viewBox="0 0 220 220" className="size-56 drop-shadow-[0_18px_28px_rgba(9,32,109,0.28)]" role="img" aria-label="Model atom Democritus">
              <defs>
                <radialGradient id="demoSphere" cx="32%" cy="28%" r="72%">
                  <stop offset="0%" stopColor="#F1F5F9" />
                  <stop offset="55%" stopColor="#94A3B8" />
                  <stop offset="100%" stopColor="#334155" />
                </radialGradient>
              </defs>
              <circle cx="110" cy="110" r="80" fill="url(#demoSphere)" />
              <ellipse cx="78" cy="72" rx="24" ry="12" transform="rotate(-28 78 72)" fill="rgba(255,255,255,0.55)" />
            </svg>
          </div>
          <span className="mt-1 font-display text-base font-bold text-[var(--min-text)]">Democritus (± 400 SM)</span>
          {rotateBar("Klik bola model")}
        </div>
      );
    }
    if (idx === 1) {
      return (
        <div className="flex flex-col items-center justify-center py-3 select-none">
          <div style={wrapperStyle} onClick={() => setPickedLabel("Dalton: bola pejal identik tiap unsur")} className="cursor-pointer transition-transform duration-150 hover:scale-105 active:scale-95 animate-float">
            <svg viewBox="0 0 220 220" className="size-56 drop-shadow-[0_18px_28px_rgba(9,32,109,0.3)]" role="img" aria-label="Model atom bola pejal Dalton">
              <defs>
                <radialGradient id="daltonSphere" cx="32%" cy="28%" r="72%">
                  <stop offset="0%" stopColor="#93C5FD" />
                  <stop offset="50%" stopColor="#2563EB" />
                  <stop offset="100%" stopColor="#09206D" />
                </radialGradient>
              </defs>
              <circle cx="110" cy="110" r="82" fill="url(#daltonSphere)" />
              <ellipse cx="78" cy="72" rx="26" ry="14" transform="rotate(-28 78 72)" fill="rgba(255,255,255,0.45)" />
            </svg>
          </div>
          <span className="mt-1 font-display text-base font-bold text-[var(--min-text)]">John Dalton (1803)</span>
          {rotateBar("Klik bola model")}
        </div>
      );
    }
    if (idx === 2) {
      const electrons = [
        [75, 78], [140, 74], [108, 112], [72, 138], [142, 136], [108, 62], [112, 156],
      ];
      return (
        <div className="flex flex-col items-center justify-center py-3 select-none">
          <div style={wrapperStyle} className="animate-float">
            <svg viewBox="0 0 220 220" className="size-56 drop-shadow-[0_18px_28px_rgba(9,32,109,0.25)]" role="img" aria-label="Model atom roti kismis Thomson">
              <defs>
                <radialGradient id="plumSphere" cx="35%" cy="30%" r="72%">
                  <stop offset="0%" stopColor="#FBCFE8" />
                  <stop offset="55%" stopColor="#F472B6" />
                  <stop offset="100%" stopColor="#BE185D" />
                </radialGradient>
                <radialGradient id="plumEl" cx="32%" cy="28%" r="75%">
                  <stop offset="0%" stopColor="#BAE6FD" />
                  <stop offset="55%" stopColor="#0AAAFD" />
                  <stop offset="100%" stopColor="#075985" />
                </radialGradient>
              </defs>
              <circle cx="110" cy="110" r="82" fill="url(#plumSphere)" className="cursor-pointer" onClick={() => setPickedLabel("Bola bermuatan positif merata")} />
              <ellipse cx="78" cy="70" rx="22" ry="11" transform="rotate(-26 78 70)" fill="rgba(255,255,255,0.4)" pointerEvents="none" />
              <text x="110" y="96" textAnchor="middle" fill="#fff" fontSize="22" fontWeight="bold" opacity="0.65">+</text>
              <text x="86" y="122" textAnchor="middle" fill="#fff" fontSize="20" fontWeight="bold" opacity="0.65">+</text>
              <text x="132" y="120" textAnchor="middle" fill="#fff" fontSize="20" fontWeight="bold" opacity="0.65">+</text>
              {electrons.map(([x, y], i) => (
                <g key={i} className="cursor-pointer transition-transform duration-150 hover:scale-110" style={{ transformOrigin: `${x}px ${y}px` }} onClick={() => setPickedLabel("Elektron (−) tersebar seperti kismis")}>
                  <circle cx={x} cy={y} r="11" fill="url(#plumEl)" stroke="#09206D" strokeWidth="2" />
                  <text x={x} y={y + 4} textAnchor="middle" fill="#fff" fontSize="14" fontWeight="bold">−</text>
                </g>
              ))}
            </svg>
          </div>
          <span className="mt-1 font-display text-base font-bold text-[var(--min-text)]">J.J. Thomson (1904)</span>
          {rotateBar("Klik bola atau elektron (−)")}
        </div>
      );
    }
    if (idx === 3) {
      return (
        <div className="flex flex-col items-center justify-center py-3 select-none">
          <div style={wrapperStyle} className="animate-float">
            <svg viewBox="0 0 220 220" className="size-56 drop-shadow-[0_18px_28px_rgba(9,32,109,0.24)]" role="img" aria-label="Model atom inti Rutherford">
              <defs>
                <radialGradient id="mv-nuc-r" cx="32%" cy="28%" r="75%">
                  <stop offset="0%" stopColor="#FEF3C7" />
                  <stop offset="55%" stopColor="#F5A623" />
                  <stop offset="100%" stopColor="#B45309" />
                </radialGradient>
                <radialGradient id="mv-el-r" cx="32%" cy="28%" r="75%">
                  <stop offset="0%" stopColor="#E0F2FE" />
                  <stop offset="55%" stopColor="#0A6AF0" />
                  <stop offset="100%" stopColor="#09206D" />
                </radialGradient>
              </defs>
              {[0, 60, 120].map((r) => (
                <ellipse key={r} cx="110" cy="110" rx="86" ry="30" fill="none" stroke="var(--accent)" strokeWidth="2.8" transform={`rotate(${r} 110 110)`} opacity="0.72" />
              ))}
              <g className="cursor-pointer transition-transform duration-150 hover:scale-110" style={{ transformOrigin: "110px 110px" }} onClick={() => setPickedLabel("Inti atom: kecil, padat, bermuatan positif (+)")}>
                <circle cx="110" cy="110" r="20" fill="url(#mv-nuc-r)" />
                <ellipse cx="103" cy="102" rx="6" ry="3" transform="rotate(-24 103 102)" fill="rgba(255,255,255,0.55)" />
                <text x="110" y="116" textAnchor="middle" fill="#fff" fontSize="16" fontWeight="bold">+</text>
              </g>
              {[
                [188, 110],
                [68, 40],
                [72, 180],
              ].map(([cx, cy], i) => (
                <g key={i} className="cursor-pointer transition-transform duration-150 hover:scale-125" style={{ transformOrigin: `${cx}px ${cy}px` }} onClick={() => setPickedLabel("Elektron (−) bergerak di ruang kosong")}>
                  <circle cx={cx} cy={cy} r="9" fill="url(#mv-el-r)" />
                  <circle cx={cx - 2.5} cy={cy - 2.5} r="2.2" fill="rgba(255,255,255,0.65)" />
                </g>
              ))}
            </svg>
          </div>
          <span className="mt-1 font-display text-base font-bold text-[var(--min-text)]">Ernest Rutherford (1911)</span>
          {rotateBar("Klik inti atau elektron")}
        </div>
      );
    }
    if (idx === 4) {
      return (
        <div className="flex flex-col items-center justify-center py-3 select-none">
          <div style={wrapperStyle} className="animate-float">
            <svg viewBox="0 0 220 220" className="size-56 drop-shadow-[0_14px_24px_rgba(9,32,109,0.2)]" role="img" aria-label="Model atom kulit energi Bohr">
              <defs>
                <radialGradient id="mv-nuc-b" cx="35%" cy="30%" r="70%">
                  <stop offset="0%" stopColor="#FEF3C7" />
                  <stop offset="55%" stopColor="#F5A623" />
                  <stop offset="100%" stopColor="#B45309" />
                </radialGradient>
                <radialGradient id="mv-el-b" cx="35%" cy="30%" r="70%">
                  <stop offset="0%" stopColor="#E0F2FE" />
                  <stop offset="55%" stopColor="#0A6AF0" />
                  <stop offset="100%" stopColor="#09206D" />
                </radialGradient>
              </defs>
              {[
                { r: 36, lbl: "Kulit K (n=1): energi terendah" },
                { r: 62, lbl: "Kulit L (n=2): energi lebih tinggi" },
                { r: 88, lbl: "Kulit M (n=3): serap energi saat naik" },
              ].map((s, i) => (
                <circle
                  key={s.r}
                  cx="110"
                  cy="110"
                  r={s.r}
                  fill="none"
                  stroke={i === 2 ? "var(--accent)" : "var(--primary-light)"}
                  strokeOpacity={0.55}
                  strokeWidth="2"
                  strokeDasharray={i === 1 ? "5 4" : undefined}
                  className="cursor-pointer transition-opacity hover:stroke-opacity-100"
                  onClick={() => setPickedLabel(s.lbl)}
                />
              ))}
              <circle cx="110" cy="110" r="15" fill="url(#mv-nuc-b)" className="cursor-pointer" onClick={() => setPickedLabel("Inti atom di pusat lintasan")} />
              <ellipse cx="105" cy="104" rx="4.5" ry="2.2" transform="rotate(-24 105 104)" fill="rgba(255,255,255,0.5)" pointerEvents="none" />
              {[
                [146, 110],
                [74, 110],
                [110, 48],
                [172, 110],
                [110, 198],
              ].map(([cx, cy], idx2) => (
                <g key={idx2} pointerEvents="none">
                  <circle cx={cx} cy={cy} r="6.2" fill="url(#mv-el-b)" />
                  <circle cx={cx - 1.6} cy={cy - 1.6} r="1.6" fill="rgba(255,255,255,0.65)" />
                </g>
              ))}
            </svg>
          </div>
          <span className="mt-1 font-display text-base font-bold text-[var(--min-text)]">Niels Bohr (1913)</span>
          {rotateBar("Pilih cincin K, L, M")}
        </div>
      );
    }
    return (
      <div className="flex flex-col items-center justify-center py-3 select-none">
        <div style={wrapperStyle} className="animate-float">
          <svg viewBox="0 0 220 220" className="size-56 drop-shadow-[0_18px_28px_rgba(9,32,109,0.24)]" role="img" aria-label="Model mekanika kuantum orbital">
            <defs>
              <radialGradient id="qCloud" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#0AAAFD" stopOpacity="0.92" />
                <stop offset="58%" stopColor="#2563EB" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#2563EB" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="mv-nuc-q" cx="32%" cy="28%" r="75%">
                <stop offset="0%" stopColor="#FEF3C7" />
                <stop offset="55%" stopColor="#F5A623" />
                <stop offset="100%" stopColor="#B45309" />
              </radialGradient>
            </defs>
            <circle cx="110" cy="110" r="86" fill="url(#qCloud)" className="cursor-pointer" onClick={() => setPickedLabel("Orbital: daerah peluang terbesar menemukan elektron")} />
            <ellipse cx="110" cy="110" rx="72" ry="22" fill="rgba(56,189,248,0.28)" stroke="var(--accent)" strokeWidth="2" transform="rotate(45 110 110)" className="cursor-pointer" onClick={() => setPickedLabel("Orbital: peluang posisi elektron")} />
            <ellipse cx="110" cy="110" rx="72" ry="22" fill="rgba(56,189,248,0.28)" stroke="var(--accent)" strokeWidth="2" transform="rotate(-45 110 110)" className="cursor-pointer" onClick={() => setPickedLabel("Orbital: peluang posisi elektron")} />
            <circle cx="110" cy="110" r="13" fill="url(#mv-nuc-q)" className="cursor-pointer" onClick={() => setPickedLabel("Inti atom di tengah awan elektron")} />
            <ellipse cx="106" cy="105" rx="4" ry="2" transform="rotate(-24 106 105)" fill="rgba(255,255,255,0.55)" pointerEvents="none" />
          </svg>
        </div>
        <span className="mt-1 font-display text-base font-bold text-[var(--min-text)]">Mekanika Kuantum (1925–1926)</span>
        {rotateBar("Klik awan orbital")}
      </div>
    );
  }

  if (materiId === 2) {
    return (
      <div className="flex flex-col items-center justify-center py-3 select-none">
        <div style={wrapperStyle}>
          <AtomLogo size={210} />
        </div>
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          <button type="button" onClick={() => setPickedLabel("Proton (+1): di inti, tentukan nomor atom (Z)")} className="min-chip-btn">
            <span className="size-3 rounded-full bg-fox" /> Proton (+1)
          </button>
          <button type="button" onClick={() => setPickedLabel("Neutron (0): di inti bersama proton")} className="min-chip-btn">
            <span className="size-3 rounded-full bg-slate-300" /> Neutron (0)
          </button>
          <button type="button" onClick={() => setPickedLabel("Elektron (−1): mengorbit inti (≈ 1/1836 p)")} className="min-chip-btn">
            <span className="size-3 rounded-full bg-sky-400" /> Elektron (−1)
          </button>
        </div>
        {rotateBar("Klik partikel")}
      </div>
    );
  }

  if (materiId === 3) {
    return (
      <div className="flex flex-col items-center justify-center py-3 select-none">
        <div style={wrapperStyle} className="animate-float">
          <div className="flex flex-col items-center justify-center rounded-3xl border-[1.5px] border-white/25 bg-gradient-to-b from-sky-400 to-blue-600 px-10 py-6 text-white shadow-[inset_0_2px_0_rgba(255,255,255,0.45),0_6px_0_#1e40af,0_18px_36px_rgba(9,32,109,0.28)]">
            <div className="flex items-center gap-2 font-display font-bold">
              <div className="flex flex-col items-end text-2xl leading-none">
                <button type="button" onClick={() => setPickedLabel("A = 23 (Nomor Massa = p + n)")} className="cursor-pointer text-gold transition-transform hover:scale-110 active:scale-95">
                  23
                </button>
                <button type="button" onClick={() => setPickedLabel("Z = 11 (Nomor Atom = proton)")} className="mt-1 cursor-pointer text-sky-100 transition-transform hover:scale-110 active:scale-95">
                  11
                </button>
              </div>
              <button type="button" onClick={() => setPickedLabel("Na = Lambang unsur Natrium")} className="cursor-pointer text-7xl leading-none transition-transform hover:scale-105 active:scale-95">
                Na
              </button>
              <button type="button" onClick={() => setPickedLabel("Muatan +1 (melepas 1 elektron → e = 10)")} className="cursor-pointer self-start text-3xl text-gold transition-transform hover:scale-125 active:scale-95">
                +
              </button>
            </div>
            <span className="mt-2 text-xs font-bold tracking-wider uppercase text-sky-100">Klik 23, 11, Na, atau +</span>
          </div>
        </div>
        {rotateBar("p = 11 · n = 12 · e = 10")}
      </div>
    );
  }

  if (materiId === 4) {
    const k = Math.min(2, exZ);
    const l = Math.min(8, Math.max(0, exZ - 2));
    const m = Math.max(0, exZ - 10);
    const val = m > 0 ? m : l > 0 ? l : k;
    return (
      <div className="flex flex-col items-center justify-center py-3 select-none">
        <div style={wrapperStyle}>
          <svg viewBox="0 0 220 220" className="size-52 drop-shadow-[0_16px_26px_rgba(9,32,109,0.22)]" role="img" aria-label={`Konfigurasi elektron Z=${exZ}`}>
            <defs>
              <radialGradient id="mv-nuc-4" cx="32%" cy="28%" r="75%">
                <stop offset="0%" stopColor="#FEF3C7" />
                <stop offset="55%" stopColor="#F5A623" />
                <stop offset="100%" stopColor="#B45309" />
              </radialGradient>
              <radialGradient id="mv-el-4" cx="32%" cy="28%" r="75%">
                <stop offset="0%" stopColor="#E0F2FE" />
                <stop offset="55%" stopColor="#0A6AF0" />
                <stop offset="100%" stopColor="#09206D" />
              </radialGradient>
            </defs>
            {[36, 62, 88].map((r) => (
              <circle key={r} cx="110" cy="110" r={r} fill="none" stroke="var(--accent)" strokeWidth="2" strokeOpacity="0.65" />
            ))}
            <circle cx="110" cy="110" r="19" fill="url(#mv-nuc-4)" />
            <ellipse cx="104" cy="103" rx="6" ry="3" transform="rotate(-24 104 103)" fill="rgba(255,255,255,0.5)" />
            <text x="110" y="115" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="bold">Z={exZ}</text>
            {Array.from({ length: k }, (_, i) => i * (360 / k)).map((a, idx) => (
              <circle key={`k${idx}`} cx={110 + 36 * Math.cos((a * Math.PI) / 180)} cy={110 + 36 * Math.sin((a * Math.PI) / 180)} r="5.5" fill="url(#mv-el-4)" />
            ))}
            {Array.from({ length: l }, (_, i) => i * (360 / l)).map((a, idx) => (
              <circle key={`l${idx}`} cx={110 + 62 * Math.cos((a * Math.PI) / 180)} cy={110 + 62 * Math.sin((a * Math.PI) / 180)} r="5.5" fill="url(#mv-el-4)" />
            ))}
            {Array.from({ length: m }, (_, i) => i * (360 / m)).map((a, idx) => (
              <circle key={`m${idx}`} cx={110 + 88 * Math.cos((a * Math.PI) / 180)} cy={110 + 88 * Math.sin((a * Math.PI) / 180)} r="6" fill="url(#mv-nuc-4)" />
            ))}
          </svg>
        </div>
        <label className="mt-2 flex items-center gap-2 text-xs font-bold text-[var(--min-text)]">
          <span>Elektron (Z = {exZ}):</span>
          <input type="range" min={1} max={18} value={exZ} onChange={(e) => setExZ(+e.target.value)} className="w-28 cursor-pointer accent-royal" />
        </label>
        <span className="mt-1 font-display text-sm font-bold text-[var(--min-text)]">
          K({k}){l > 0 ? ` · L(${l})` : ""}{m > 0 ? ` · M(${m})` : ""} · Valensi = {val}
        </span>
        {rotateBar()}
      </div>
    );
  }

  if (materiId === 5) {
    const tiles = [
      { s: "H", g: "IA" }, { s: "", g: "" }, { s: "", g: "" }, { s: "", g: "" }, { s: "He", g: "VIIIA" },
      { s: "Li", g: "IA" }, { s: "Be", g: "IIA" }, { s: "O", g: "VIA" }, { s: "F", g: "VIIA" }, { s: "Ne", g: "VIIIA" },
      { s: "Na", g: "IA" }, { s: "Mg", g: "IIA" }, { s: "S", g: "VIA" }, { s: "Cl", g: "VIIA" }, { s: "Ar", g: "VIIIA" },
    ];
    return (
      <div className="flex flex-col items-center justify-center py-3 select-none">
        <div style={wrapperStyle} className="grid grid-cols-5 gap-1.5">
          {tiles.map((t, i) =>
            t.s ? (
              <div
                key={i}
                className={cn(
                  "flex size-11 items-center justify-center rounded-xl font-display text-sm font-bold transition-transform duration-150",
                  t.g === mat5Group
                    ? "scale-110 bg-gradient-to-b from-[#FFD36B] to-gold text-navy shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_3px_0_#b47506]"
                    : "bg-gradient-to-b from-sky-400 to-blue-600 text-white opacity-80 shadow-[0_3px_0_#1e40af]"
                )}
              >
                {t.s}
              </div>
            ) : (
              <div key={i} className="size-11" />
            )
          )}
        </div>
        <div className="mt-3 flex flex-wrap justify-center gap-1.5">
          {(
            [
              ["IA", "Alkali (IA)"],
              ["VIIA", "Halogen (VIIA)"],
              ["VIIIA", "Gas Mulia (VIIIA)"],
            ] as const
          ).map(([g, label]) => (
            <button
              key={g}
              type="button"
              onClick={() => setMat5Group(g)}
              className={cn("min-chip-btn !min-h-[34px] !px-2.5 !text-xs", mat5Group === g && "is-active")}
            >
              {label}
            </button>
          ))}
        </div>
        {rotateBar("Sorot golongan mini SPU")}
      </div>
    );
  }

  // Materi 6: Sifat keperiodikan unsur (interaktif toggle)
  return (
    <div className="flex flex-col items-center justify-center py-3 select-none">
      <div style={wrapperStyle}>
        <svg viewBox="0 0 220 190" className="size-56 drop-shadow-[0_14px_24px_rgba(9,32,109,0.2)]" role="img" aria-label="Tren sifat keperiodikan unsur">
          <rect x="20" y="20" width="180" height="145" rx="22" fill="var(--surface)" stroke="var(--min-border-strong)" strokeWidth="2" />
          <path
            d={trendMode === "jari" ? "M165 55 L55 55" : "M55 55 L165 55"}
            stroke="var(--accent-gold)"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d={trendMode === "jari" ? "M67 45 L51 55 L67 65" : "M153 45 L169 55 L153 65"}
            fill="none"
            stroke="var(--accent-gold)"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text x="110" y="84" textAnchor="middle" fill="var(--text-main)" fontSize="11" fontWeight="bold">
            {trendMode === "jari" ? "1 Periode: ke kiri membesar" : trendMode === "ei" ? "1 Periode: ke kanan naik" : "1 Periode: F tertinggi"}
          </text>
          <path
            d={trendMode === "jari" ? "M110 98 L110 142" : "M110 142 L110 98"}
            stroke="var(--accent)"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d={trendMode === "jari" ? "M100 130 L110 146 L120 130" : "M100 110 L110 94 L120 110"}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text x="110" y="158" textAnchor="middle" fill="var(--text-main)" fontSize="10" fontWeight="bold">
            {trendMode === "jari" ? "1 Golongan: ke bawah membesar" : "1 Golongan: ke atas naik"}
          </text>
        </svg>
      </div>
      <div className="mt-2 flex flex-wrap justify-center gap-1.5">
        {(
          [
            ["jari", "Jari-jari Atom"],
            ["ei", "Energi Ionisasi"],
            ["en", "Keelektronegatifan"],
          ] as const
        ).map(([k, lbl]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTrendMode(k)}
            className={cn("min-chip-btn !min-h-[34px] !px-2.5 !text-xs", trendMode === k && "is-active")}
          >
            {lbl}
          </button>
        ))}
      </div>
      {rotateBar()}
    </div>
  );
}
