import { useEffect, useState } from "react";
import { cn } from "../../utils/cn";

export type MinimalBgVariant = "home" | "materi" | "lab" | "game" | "kuis" | "pet";

const VARIANT_ACCENT: Record<MinimalBgVariant, { primary: string; secondary: string; orb: string }> = {
  home: { primary: "#0a6af0", secondary: "#38bdf8", orb: "#f5a623" },
  materi: { primary: "#0a6af0", secondary: "#60a5fa", orb: "#f5a623" },
  lab: { primary: "#0284c7", secondary: "#2dd4bf", orb: "#38bdf8" },
  game: { primary: "#4f46e5", secondary: "#38bdf8", orb: "#f5a623" },
  kuis: { primary: "#d97706", secondary: "#38bdf8", orb: "#fbbf24" },
  pet: { primary: "#059669", secondary: "#38bdf8", orb: "#f5a623" },
};

/**
 * Latar belakang minimalis bertema atom yang hidup tapi tenang.
 * Elemen orbit tipis dan partikel melayang hanya berada di sudut/pinggir
 * dengan opacity rendah, berhenti saat tab tidak aktif, dan patuh prefers-reduced-motion.
 */
export function MinimalAtomicBg({
  variant = "home",
  contained = false,
  className,
}: {
  variant?: MinimalBgVariant;
  contained?: boolean;
  className?: string;
}) {
  const [hidden, setHidden] = useState(typeof document !== "undefined" ? document.hidden : false);

  useEffect(() => {
    const onVis = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const tone = VARIANT_ACCENT[variant];

  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none overflow-hidden select-none",
        contained ? "absolute inset-0 z-0" : "fixed inset-0 z-0",
        hidden && "is-paused",
        className
      )}
    >
      {/* Nuansa cahaya sudut yang sangat halus per menu */}
      <div
        className="absolute -left-24 -top-24 size-[380px] rounded-full opacity-20 blur-3xl transition-colors duration-500"
        style={{ background: `radial-gradient(circle, ${tone.secondary} 0%, transparent 70%)` }}
      />
      <div
        className="absolute -bottom-24 -right-24 size-[360px] rounded-full opacity-15 blur-3xl transition-colors duration-500"
        style={{ background: `radial-gradient(circle, ${tone.orb} 0%, transparent 70%)` }}
      />

      {/* Sudut Kiri Atas: Orbit tipis berputar sangat pelan + 2 elektron kecil */}
      <svg
        viewBox="0 0 320 320"
        className="absolute -left-16 -top-16 size-[270px] opacity-25 sm:-left-12 sm:-top-12 sm:size-[340px]"
      >
        <g className="min-orbit-cw">
          <circle cx="160" cy="160" r="126" fill="none" stroke={tone.primary} strokeWidth="1.2" strokeDasharray="4 6" />
          <circle cx="160" cy="34" r="4.5" fill={tone.primary} />
        </g>
        <g className="min-orbit-ccw">
          <ellipse cx="160" cy="160" rx="138" ry="64" transform="rotate(-24 160 160)" fill="none" stroke={tone.secondary} strokeWidth="1.1" />
          <circle cx="298" cy="160" r="4" fill={tone.orb} transform="rotate(-24 160 160)" />
        </g>
      </svg>

      {/* Sudut Kanan Bawah: Cincin tipis & partikel halus (tersembunyi sebagian di layar HP sempit agar ringan) */}
      <svg
        viewBox="0 0 300 300"
        className="absolute -bottom-16 -right-14 hidden size-[280px] opacity-25 sm:block lg:size-[340px]"
      >
        <g className="min-orbit-ccw">
          <circle cx="150" cy="150" r="118" fill="none" stroke={tone.primary} strokeWidth="1.1" />
          <circle cx="150" cy="32" r="4.5" fill={tone.orb} />
        </g>
        <g className="min-orbit-cw">
          <ellipse cx="150" cy="150" rx="124" ry="54" transform="rotate(32 150 150)" fill="none" stroke={tone.secondary} strokeWidth="1" strokeDasharray="3 5" />
          <circle cx="26" cy="150" r="3.5" fill={tone.secondary} transform="rotate(32 150 150)" />
        </g>
      </svg>

      {/* Titik-titik partikel melayang pelan hanya di tepi kiri/kanan */}
      <svg viewBox="0 0 1200 720" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full opacity-35">
        <circle cx="62" cy="430" r="3.5" fill={tone.secondary} className="min-drift" />
        <circle cx="96" cy="540" r="2.5" fill={tone.orb} className="min-drift-delay hidden sm:block" />
        <circle cx="1142" cy="165" r="4" fill={tone.primary} className="min-drift" />
        <circle cx="1105" cy="275" r="2.5" fill={tone.orb} className="min-drift-delay hidden sm:block" />
        <circle cx="48" cy="640" r="2.5" fill={tone.primary} className="min-drift-delay" />
      </svg>
    </div>
  );
}
