import { usePrefersReduced } from "./ui";

export function BohrDiagram({
  config,
  z,
  size = 280,
  spin = true,
  highlightValence = true,
  nucleus,
}: {
  config: number[];
  z: number;
  size?: number;
  spin?: boolean;
  highlightValence?: boolean;
  nucleus?: string;
}) {
  const reduced = usePrefersReduced();
  const shellsUsed = Math.max(config.filter((c) => c > 0).length, 1);
  const total = Math.max(shellsUsed, 3);
  const r0 = 26;
  const step = (88 - r0) / total;
  const last = config.reduce((a, c, i) => (c > 0 ? i : a), 0);

  return (
    <svg
      viewBox="-100 -100 200 200"
      width={size}
      height={size}
      role="img"
      aria-label={`Diagram kulit atom nomor ${z}: ${config.filter((c) => c > 0).join(", ")}`}
      className="max-w-full drop-shadow-[0_10px_22px_rgba(9,32,109,0.16)]"
    >
      <defs>
        <radialGradient id="nuc" cx="32%" cy="28%" r="78%">
          <stop offset="0" stopColor="#FEF3C7" />
          <stop offset="0.45" stopColor="#F59E0B" />
          <stop offset="1" stopColor="#B45309" />
        </radialGradient>
        <radialGradient id="min-el-b" cx="32%" cy="28%" r="75%">
          <stop offset="0" stopColor="#E0F2FE" />
          <stop offset="0.52" stopColor="#0A6AF0" />
          <stop offset="1" stopColor="#061E69" />
        </radialGradient>
        <radialGradient id="min-val-b" cx="32%" cy="28%" r="75%">
          <stop offset="0" stopColor="#FEF9C3" />
          <stop offset="0.52" stopColor="#F5A623" />
          <stop offset="1" stopColor="#9A3412" />
        </radialGradient>
        <filter id="bohrGlow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="2" stdDeviation="2.2" floodColor="#09206D" floodOpacity="0.28" />
        </filter>
      </defs>

      {config.map((cnt, i) => {
        if (cnt === 0 && i > 0 && i >= shellsUsed) return null;
        const r = r0 + step * (i + 1) - step * 0.35;
        const dur = 14 + i * 6;
        const valence = highlightValence && i === last && cnt > 0;
        return (
          <g key={i}>
            <circle r={r} fill="none" stroke="var(--svg-stroke)" strokeOpacity="0.26" strokeWidth="1.4" />
            <text x={r * 0.707 + 2} y={-r * 0.707 - 2} fontSize="7" fill="var(--svg-stroke)" fillOpacity="0.72" fontWeight="700">
              {"KLMNOPQ"[i]}
            </text>
            <g>
              {spin && !reduced && cnt > 0 && <animateTransform attributeName="transform" type="rotate" from="0" to={i % 2 ? "-360" : "360"} dur={`${dur}s`} repeatCount="indefinite" />}
              {Array.from({ length: cnt }, (_, k) => {
                const a = (k / cnt) * Math.PI * 2 - Math.PI / 2;
                const cx = Math.cos(a) * r;
                const cy = Math.sin(a) * r;
                return (
                  <g key={k} filter="url(#bohrGlow)">
                    {valence && <circle cx={cx} cy={cy} r="7" fill="rgba(245, 166, 35, 0.28)" />}
                    <circle cx={cx} cy={cy} r="4.8" fill={valence ? "url(#min-val-b)" : "url(#min-el-b)"} />
                    <circle cx={cx - 1.3} cy={cy - 1.4} r="1.2" fill="rgba(255,255,255,0.65)" />
                  </g>
                );
              })}
            </g>
          </g>
        );
      })}

      <g filter="url(#bohrGlow)">
        <circle r="21" fill="url(#nuc)" />
        <ellipse cx="-6" cy="-8" rx="7" ry="3.8" transform="rotate(-24 -6 -8)" fill="rgba(255,255,255,0.45)" />
      </g>
      <text textAnchor="middle" y="4" fontSize={nucleus && nucleus.length > 3 ? 9 : 11} fontWeight="800" fill="#ffffff">
        {nucleus ?? `${z}p`}
      </text>
    </svg>
  );
}
