import { useCallback, useState, type ReactNode } from "react";
import { cn } from "../utils/cn";
import { usePrefersReduced } from "./ui";

/**
 * Pembungkus 3D ringan berbasis CSS perspective + transform yang miring mengikuti kursor & sentuhan.
 */
export function Tilt3D({
  children,
  maxDeg = 10,
  scale = 1.03,
  className = "",
}: {
  children: ReactNode;
  maxDeg?: number;
  scale?: number;
  className?: string;
}) {
  const reduced = usePrefersReduced();
  const [rot, setRot] = useState({ rx: 0, ry: 0, active: false });

  const updateTilt = useCallback(
    (clientX: number, clientY: number, el: HTMLDivElement) => {
      if (reduced) return;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const px = Math.max(-0.5, Math.min(0.5, (clientX - r.left) / r.width - 0.5));
      const py = Math.max(-0.5, Math.min(0.5, (clientY - r.top) / r.height - 0.5));
      setRot({ rx: -py * maxDeg * 2, ry: px * maxDeg * 2, active: true });
    },
    [maxDeg, reduced]
  );

  return (
    <div
      className={cn("transition-transform duration-200 ease-out will-change-transform", className)}
      onMouseMove={(e) => updateTilt(e.clientX, e.clientY, e.currentTarget)}
      onTouchMove={(e) => {
        if (e.touches[0]) updateTilt(e.touches[0].clientX, e.touches[0].clientY, e.currentTarget);
      }}
      onMouseLeave={() => setRot({ rx: 0, ry: 0, active: false })}
      onTouchEnd={() => setRot({ rx: 0, ry: 0, active: false })}
      style={{
        transform:
          reduced || !rot.active
            ? "perspective(800px) rotateX(0deg) rotateY(0deg) scale(1)"
            : `perspective(800px) rotateX(${rot.rx.toFixed(1)}deg) rotateY(${rot.ry.toFixed(1)}deg) scale(${scale})`,
      }}
    >
      {children}
    </div>
  );
}
