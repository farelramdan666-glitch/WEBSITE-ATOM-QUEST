import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePrefersReduced } from "./ui";
import { cn } from "../utils/cn";

/**
 * Komponen Scroll Reveal ringan berbasis IntersectionObserver (once: true).
 * - threshold: 0.12 & rootMargin bawah aman (-32px) agar elemen muncul halus saat masuk viewport.
 * - Hanya animasikan opacity & translateY (14px, 420ms, easing lembut).
 * - Hormati prefers-reduced-motion: reduce (tampil langsung tanpa animasi).
 */
export function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduced = usePrefersReduced();
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(reduced);

  useEffect(() => {
    if (reduced || shown) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }

    // Jika elemen sudah terlihat di dalam viewport saat mount (above-the-fold), tampilkan halus langsung
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) {
      setShown(true);
      return;
    }

    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true);
          obs.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -32px 0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [reduced, shown]);

  return (
    <div
      ref={ref}
      className={cn(className)}
      style={
        reduced
          ? undefined
          : {
              opacity: shown ? 1 : 0,
              transform: shown ? "translate3d(0, 0, 0)" : "translate3d(0, 14px, 0)",
              transition: `opacity 420ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms, transform 420ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`,
              willChange: shown ? "auto" : "opacity, transform",
            }
      }
    >
      {children}
    </div>
  );
}
