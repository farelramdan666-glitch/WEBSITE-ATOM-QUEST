import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { sfx } from "../core/audio";
import { cn } from "../utils/cn";

export interface SlidingTabItem<T extends string = string> {
  id: T;
  label: ReactNode;
  ariaLabel?: string;
}

/**
 * Indikator tab/navigasi meluncur mulus (shared sliding pill) berbasis pengukuran DOM.
 * Tidak lompat mendadak saat berpindah tab dan otomatis menyesuaikan lebar layar.
 */
export function SlidingTabs<T extends string>({
  items,
  activeId,
  onSelect,
  ariaLabel,
  role = "tablist",
  fullWidth = false,
  className,
  itemClassName,
}: {
  items: SlidingTabItem<T>[];
  activeId: T;
  onSelect: (id: T) => void;
  ariaLabel: string;
  role?: "tablist" | "navigation";
  fullWidth?: boolean;
  className?: string;
  itemClassName?: string;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [thumb, setThumb] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  useLayoutEffect(() => {
    const measure = () => {
      const btn = btnRefs.current[activeId];
      if (!btn) {
        setThumb((t) => (t.ready ? { ...t, ready: false } : t));
        return;
      }
      setThumb({
        left: btn.offsetLeft,
        width: btn.offsetWidth,
        ready: true,
      });
    };

    measure();
    if (typeof ResizeObserver === "undefined" || !trackRef.current) return;
    const ro = new ResizeObserver(measure);
    ro.observe(trackRef.current);
    return () => ro.disconnect();
  }, [activeId, items.length]);

  const isNav = role === "navigation";

  return (
    <div
      ref={trackRef}
      role={isNav ? undefined : "tablist"}
      aria-label={ariaLabel}
      className={cn("min-pill-track", fullWidth && "flex w-full", className)}
    >
      {thumb.ready && (
        <span
          aria-hidden
          className="min-pill-thumb"
          style={{
            width: `${thumb.width}px`,
            transform: `translate3d(${thumb.left}px, 0, 0)`,
          }}
        />
      )}
      {items.map((it) => {
        const active = it.id === activeId;
        return (
          <button
            key={it.id}
            ref={(el) => {
              btnRefs.current[it.id] = el;
            }}
            type="button"
            role={isNav ? undefined : "tab"}
            aria-selected={isNav ? undefined : active}
            aria-current={isNav && active ? "page" : undefined}
            aria-label={it.ariaLabel}
            onClick={() => {
              if (!isNav && it.id !== activeId) sfx("nav_switch");
              onSelect(it.id);
            }}
            className={cn("min-pill-item", fullWidth && "flex-1", active && "is-active", itemClassName)}
          >
            {it.label}
          </button>
        );
      })}
    </div>
  );
}
