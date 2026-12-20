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

    // Jika elemen sudah terlihat di dalam viewport saat mount (atau sudah terlewati di atasnya), tampilkan langsung
    const isPastFold = () => el.getBoundingClientRect().top < window.innerHeight - 12;
    if (isPastFold()) {
      setShown(true);
      return;
    }

    let done = false;
    const revealNow = () => {
      if (done) return;
      done = true;
      setShown(true);
      obs.disconnect();
      window.removeEventListener("scroll", onScroll);
    };

    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting || e.boundingClientRect.top < window.innerHeight - 12)) {
          revealNow();
        }
      },
      { threshold: 0.01, rootMargin: "0px 0px -12px 0px" }
    );
    const onScroll = () => {
      if (isPastFold()) revealNow();
    };
    obs.observe(el);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      obs.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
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
