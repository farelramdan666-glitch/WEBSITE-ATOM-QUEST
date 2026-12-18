import { useId } from "react";
import { cn } from "../../utils/cn";
import { usePrefersReduced } from "../ui";

const ellipse = (rx: number, ry: number) => `M ${rx} 0 A ${rx} ${ry} 0 1 1 ${-rx} 0 A ${rx} ${ry} 0 1 1 ${rx} 0`;

export function AtomLogo({ size = 220, className = "", speed = 1 }: { size?: number; className?: string; speed?: number }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const reduced = usePrefersReduced();
  const orbits = [
    { rot: -28, dur: 4.4 / speed, color: "#F5A623" },
    { rot: 32, dur: 5.4 / speed, color: "#38BDF8" },
    { rot: 90, dur: 6.2 / speed, color: "#F5A623" },
  ];

  return (
    <div
      className={cn("relative inline-flex items-center justify-center select-none", className)}
      style={{ width: size, height: size }}
      role="img"
      aria-label="Logo atom dengan elektron mengorbit"
    >
      <img
        src="/aset-asli/atom.png"
        alt="Logo atom"
        draggable={false}
        className="h-[88%] w-[88%] object-contain drop-shadow-[0_14px_24px_rgba(9,32,109,0.25)]"
      />
      {/* 3 lintasan elips dengan elektron yang benar-benar mengorbit */}
      <svg viewBox="-100 -100 200 200" className="pointer-events-none absolute inset-0 size-full overflow-visible" aria-hidden>
        <defs>
          <radialGradient id={`eg${id}`} cx="35%" cy="30%" r="75%">
            <stop offset="0%" stopColor="#fff" />
            <stop offset="55%" stopColor="#FFD36B" />
            <stop offset="100%" stopColor="#F5A623" />
          </radialGradient>
        </defs>
        {orbits.map((o, i) => (
          <g key={o.rot} transform={`rotate(${o.rot})`}>
            <path d={ellipse(88, 32)} fill="none" stroke="rgba(10,170,253,0.22)" strokeWidth="2" />
            <circle r="7.5" fill={i === 1 ? "#38BDF8" : `url(#eg${id})`} stroke="#09206D" strokeWidth="2.5">
              {!reduced ? (
                <animateMotion dur={`${o.dur}s`} repeatCount="indefinite" path={ellipse(88, 32)} />
              ) : (
                <animateMotion dur="1s" path={ellipse(88, 32)} keyPoints={`${i * 0.33};${i * 0.33}`} keyTimes="0;1" fill="freeze" />
              )}
            </circle>
          </g>
        ))}
      </svg>
    </div>
  );
}
