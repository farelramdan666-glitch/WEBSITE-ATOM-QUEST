import { useEffect, useState, type CSSProperties } from "react";

export type MicroIdleKind = "calm" | "blink" | "tilt" | "breath";

export interface MicroIdleOpts {
  enabled?: boolean;
  /** Offset awal berbeda per karakter/pet agar tidak sinkron kaku */
  offsetMs?: number;
  /** subtle = halaman pembuka (paling halus), normal = dashboard / ruang kapsul */
  intensity?: "subtle" | "normal";
}

/**
 * 3 pola micro-idle berjeda dengan kondisi default diam tenang (tidak memantul terus-menerus):
 * (a) blink  : kedip cepat ~150ms pada timer acak
 * (b) tilt   : miring kepala tipis ~1.5°–3° lalu kembali netral
 * (c) breath : micro-shift 1–2px / scaleY halus lalu kembali netral
 */
export function useMicroIdle({ enabled = true, offsetMs = 0, intensity = "normal" }: MicroIdleOpts = {}) {
  const [kind, setKind] = useState<MicroIdleKind>("calm");
  const [tiltDir, setTiltDir] = useState<1 | -1>(1);

  useEffect(() => {
    if (!enabled) {
      setKind("calm");
      return;
    }
    const reduced = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    let cancelled = false;
    let waitTimer: number | null = null;
    let holdTimer: number | null = null;

    const scheduleNext = (first = false) => {
      if (cancelled) return;
      // Jeda tenang antar-aksi: lebih renggang pada mode subtle (Hero)
      const minGap = intensity === "subtle" ? 3200 : 2400;
      const randSpan = intensity === "subtle" ? 2800 : 2200;
      const delay = (first ? offsetMs : 0) + minGap + Math.floor(Math.random() * randSpan);

      waitTimer = window.setTimeout(() => {
        if (cancelled) return;
        if (document.hidden) {
          scheduleNext(false);
          return;
        }
        const roll = Math.random();
        let nextKind: MicroIdleKind;
        let holdMs: number;
        if (roll < 0.45) {
          nextKind = "blink";
          holdMs = 150;
        } else if (roll < 0.72) {
          nextKind = "tilt";
          setTiltDir(Math.random() < 0.5 ? 1 : -1);
          holdMs = 680;
        } else {
          nextKind = "breath";
          holdMs = 950;
        }

        setKind(nextKind);
        holdTimer = window.setTimeout(() => {
          if (cancelled) return;
          setKind("calm");
          scheduleNext(false);
        }, holdMs);
      }, delay);
    };

    scheduleNext(true);
    return () => {
      cancelled = true;
      if (waitTimer !== null) window.clearTimeout(waitTimer);
      if (holdTimer !== null) window.clearTimeout(holdTimer);
    };
  }, [enabled, offsetMs, intensity]);

  const deg = intensity === "subtle" ? 1.6 : 2.6;
  const shiftY = intensity === "subtle" ? -1.5 : -2;
  const scaleY = intensity === "subtle" ? 1.01 : 1.016;

  let transform = "translate3d(0, 0, 0) rotate(0deg) scale(1, 1)";
  let transition = "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)";

  if (kind === "tilt") {
    transform = `translate3d(0, 0, 0) rotate(${tiltDir * deg}deg) scale(1, 1)`;
    transition = "transform 340ms cubic-bezier(0.22, 1, 0.36, 1)";
  } else if (kind === "breath") {
    transform = `translate3d(0, ${shiftY}px, 0) rotate(0deg) scale(1.004, ${scaleY})`;
    transition = "transform 460ms ease-in-out";
  } else if (kind === "blink") {
    transform = "translate3d(0, 0, 0) rotate(0deg) scale(1.006, 0.975)";
    transition = "transform 75ms ease-in-out";
  }

  const style: CSSProperties = {
    transform,
    transition,
    transformOrigin: "50% 92%",
  };

  return { kind, isBlinking: kind === "blink", style };
}
