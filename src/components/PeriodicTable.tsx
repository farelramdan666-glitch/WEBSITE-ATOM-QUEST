import { KAT_COLOR, UNSUR, type Kategori } from "../data/unsur";
import { cn } from "../utils/cn";

export function PeriodicTable({ selected, onSelect, className }: { selected?: number; onSelect: (z: number) => void; className?: string }) {
  return (
    <div className={cn("min-card scroll-thin overflow-x-auto p-3 text-[var(--min-text)]", className)}>
      <div
        className="grid min-w-[760px] gap-1"
        style={{ gridTemplateColumns: "repeat(18, minmax(0, 1fr))", gridTemplateRows: "repeat(7, auto) 10px repeat(2, auto)" }}
        role="grid"
        aria-label="Tabel sistem periodik"
      >
        {UNSUR.map((u) => {
          const sel = selected === u.z;
          return (
            <button
              key={u.z}
              type="button"
              role="gridcell"
              aria-label={`${u.nama}, nomor atom ${u.z}`}
              aria-selected={sel}
              onClick={() => onSelect(u.z)}
              style={{ gridRow: u.row, gridColumn: u.col, background: KAT_COLOR[u.kat] }}
              className={cn(
                "min-pt-tile pastel-ink flex min-h-[44px] flex-col items-center justify-center py-0.5 leading-none",
                sel && "is-selected z-10"
              )}
            >
              <span className="text-[9px] font-bold opacity-80">{u.z}</span>
              <span className="font-display text-sm font-bold">{u.sym}</span>
            </button>
          );
        })}
      </div>
      <ul className="mt-3 flex min-w-[760px] flex-wrap gap-x-3 gap-y-1 text-xs font-semibold text-[var(--min-text)]" aria-label="Legenda kategori unsur">
        {(Object.keys(KAT_COLOR) as Kategori[]).map((k) => (
          <li key={k} className="flex items-center gap-1.5">
            <span className="inline-block size-3.5 rounded border border-black/10" style={{ background: KAT_COLOR[k] }} />
            {k}
          </li>
        ))}
      </ul>
    </div>
  );
}
