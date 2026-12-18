import { useEffect, useRef, useState, type ReactNode } from "react";
import { MOTION } from "../core/motion";
import { usePrefersReduced } from "./ui";
import { cn } from "../utils/cn";

/**
 * Komponen Scroll Reveal terpusat berbasis IntersectionObserver (Poin 2).
 * Hanya memakai transform & opacity, berjalan sekali per elemen, dan patuh prefers-reduced-motion.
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
    const checkVisible = () => {
      if (el.getBoundingClientRect().top < window.innerHeight + 180) {
        setShown(true);
        return true;
      }
      return false;
    };
    if (checkVisible()) return;

    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true);
          obs.disconnect();
        }
      },
      { threshold: 0.01, rootMargin: "180px 0px 180px 0px" }
    );
    const onScroll = () => {
      if (checkVisible()) {
        obs.disconnect();
        window.removeEventListener("scroll", onScroll);
      }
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
              transform: shown ? "translate3d(0, 0, 0)" : "translate3d(0, 16px, 0)",
              transition: `opacity ${MOTION.duration.reveal}ms ${MOTION.easing.standard} ${delay}ms, transform ${MOTION.duration.reveal}ms ${MOTION.easing.standard} ${delay}ms`,
            }
      }
    >
      {children}
    </div>
  );
}
