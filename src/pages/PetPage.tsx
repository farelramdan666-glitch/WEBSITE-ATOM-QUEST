import { useCallback, useEffect, useState } from "react";
import { Backpack, Check, Gamepad2, Heart, Lock, Pencil, Sparkles, Utensils, X } from "lucide-react";
import { AppShell, Button, Modal, ProgressBar, SectionCard } from "../components/ui";
import { SlidingTabs } from "../components/SlidingTabs";
import { PetSprite, type PetPose } from "../components/PetSprite";
import { useApp, useUser } from "../core/store";
import { STAGE_NAME, petMood, petStage } from "../core/gamification";
import { usePetActions } from "../core/petActions";
import { usePetInteract, type PetInteractResult } from "../core/usePetInteract";
import { sfx } from "../core/audio";
import { PET_ITEMS, type PetItem } from "../data/petItems";
import { cn } from "../utils/cn";
import { currentPath, go } from "../core/router";
import "../styles/pet.css";

type Tab = "status" | "shop";

interface PetBurst {
  id: number;
  emoji: string;
  delta?: string;
  speech: string;
}

const TAHAP_SYARAT = ["Telur", "Bayi · Materi 1", "Remaja · Hint", "Dewasa · +10%"];

const ACCESSORY_SLOTS = [
  { id: "topi", emoji: "🎓", label: "Topi & Penutup Kepala" },
  { id: "kacamata", emoji: "🕶️", label: "Kacamata Sains" },
  { id: "jaket", emoji: "🥼", label: "Baju & Jas Lab" },
  { id: "mahkota", emoji: "👑", label: "Mahkota & Hiasan" },
  { id: "pita", emoji: "🎀", label: "Aksesori Leher / Syal" },
];

export function PetPage() {
  const d = useUser();
  const { notify, gamifikasiOn } = useApp();
  const { feed, play: doPlay, buy, renamePet } = usePetActions();
  const [tab, setTab] = useState<Tab>(currentPath() === "/pet/shop" ? "shop" : "status");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [pose, setPose] = useState<PetPose | null>(null);
  const [hop, setHop] = useState(false);
  const [burst, setBurst] = useState<PetBurst | null>(null);
  const [rename, setRename] = useState(false);
  const [newName, setNewName] = useState(d.pet.name);
  const stage = petStage(d);
  const mood = petMood(d);
  const tired = stage > 0 && (d.pet.hunger < 30 || d.pet.happy < 30);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  const triggerFeedback = useCallback((emoji: string, delta: string | undefined, speech: string, p: PetPose = "celebrate") => {
    const id = Date.now();
    setPose(p);
    setHop(true);
    setBurst({ id, emoji, delta, speech });
    window.setTimeout(() => setHop(false), 520);
    window.setTimeout(() => setPose((cur) => (cur === p ? null : cur)), 2000);
    window.setTimeout(() => setBurst((cur) => (cur?.id === id ? null : cur)), 2800);
  }, []);

  const onInteract = useCallback(
    (r: PetInteractResult) => {
      triggerFeedback(r.emoji, r.delta, r.speech, r.pose);
    },
    [triggerFeedback]
  );

  const { startPress, cancelLongPress, handleTap } = usePetInteract(onInteract);

  const handleFeed = (it: PetItem) => {
    if (feed(it)) {
      const parts: string[] = [];
      if (it.hunger) parts.push(`+${it.hunger} Kenyang`);
      if (it.happy) parts.push(`+${it.happy} Senang`);
      triggerFeedback(it.emoji, parts.join(" · ") || "Nyam!", "Nyam, enak sekali!", "love");
    } else {
      sfx("ui_click");
    }
  };

  const handlePlay = () => {
    sfx("ui_click");
    if (doPlay()) triggerFeedback("🎉", "+12 Senang", "Seru sekali!", "celebrate");
  };

  if (!gamifikasiOn) {
    return (
      <AppShell title="Pet">
        <SectionCard title="Pet dinonaktifkan">
          <p className="mb-4 text-base">Gurumu menonaktifkan fitur ini untuk kelasmu.</p>
          <Button onClick={() => go("/home")}>Ke Beranda</Button>
        </SectionCard>
      </AppShell>
    );
  }

  const foods = PET_ITEMS.filter((i) => i.tipe === "makanan");
  const accs = PET_ITEMS.filter((i) => i.tipe === "aksesori");

  const defaultLine =
    stage === 0 ? "Selesaikan Materi 1." : d.pet.hunger < 30 ? "Perutku keroncongan… kasih makan, yuk!" : mood === "happy" ? "Senang bersamamu!" : "Ayo belajar bareng!";
  const line = burst?.speech ?? defaultLine;

  return (
    <AppShell title="Pet" wide>
      {/* Bar tab 2 saja: Status & Pet Shop */}
      <div className="mb-4">
        <SlidingTabs<Tab>
          ariaLabel="Menu pet"
          fullWidth
          items={[
            { id: "status", label: "Status" },
            { id: "shop", label: "Pet Shop" },
          ]}
          activeId={tab}
          onSelect={(next) => {
            setDrawerOpen(false);
            setTab(next);
          }}
        />
      </div>

      {tab === "status" && (
        <div className="pet-stage-room animate-page" data-drawer-open={drawerOpen ? "true" : "false"}>
          {/* Layer belakang: BG ruang kapsul biru */}
          <img
            src="/aset-asli/bg-pet-room.jpg"
            alt=""
            aria-hidden
            className="pet-stage-bg"
          />
          <div className="pet-stage-overlay" aria-hidden />

          <div className="pet-stage-content grid items-center gap-5 p-4 sm:p-6 lg:min-h-[500px] lg:grid-cols-[minmax(0,255px)_minmax(0,1fr)_minmax(0,265px)] lg:gap-6">
            {/* KIRI: Aksi cepat + Inventori + 3 Makanan */}
            <section aria-label="Aksi pet" className="pet-glass-panel order-3 space-y-4 p-4 sm:p-5 lg:order-1">
              <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-1">
                {stage === 0 && (
                  <button
                    type="button"
                    className="pet-btn pet-btn-primary"
                    onClick={() => {
                      sfx("ui_click");
                      handleTap();
                    }}
                  >
                    <Sparkles className="size-4" aria-hidden /> Hangatkan
                  </button>
                )}
                <button type="button" className="pet-btn pet-btn-gold" onClick={handlePlay}>
                  <Gamepad2 className="size-4" aria-hidden /> Bermain
                </button>
                <button
                  type="button"
                  className={cn("pet-btn", stage > 0 ? "col-span-1" : "col-span-2 lg:col-span-1")}
                  onClick={() => {
                    sfx("ui_click");
                    setDrawerOpen(true);
                  }}
                >
                  <Backpack className="size-4 text-[var(--min-link)]" aria-hidden /> Inventori
                </button>
              </div>

              <div className="border-t border-[var(--min-border)] pt-3">
                <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-[var(--min-muted)]">Makanan</p>
                <ul className="grid grid-cols-3 gap-2 lg:grid-cols-1" aria-label="Makanan">
                  {foods.map((f) => {
                    const n = d.pet.foods[f.id] ?? 0;
                    return (
                      <li key={f.id}>
                        <button
                          type="button"
                          onClick={() => handleFeed(f)}
                          disabled={n <= 0}
                          aria-label={`Beri ${f.nama}, stok ${n}`}
                          className="pet-btn w-full flex-col !min-h-[44px] !gap-0 !px-2 !py-2 lg:flex-row lg:!justify-start lg:!gap-2.5 lg:!px-3"
                        >
                          <span className="text-2xl leading-none" aria-hidden>
                            {f.emoji}
                          </span>
                          <span className="mt-1 text-center text-[12px] leading-tight lg:mt-0 lg:flex-1 lg:text-left lg:text-sm">{f.nama}</span>
                          <span className="text-[11px] font-extrabold text-[var(--min-muted)] lg:text-xs">x{n}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                {foods.every((f) => (d.pet.foods[f.id] ?? 0) <= 0) && (
                  <button
                    type="button"
                    className="mt-2.5 cursor-pointer text-xs font-bold text-[var(--min-link)] underline"
                    onClick={() => {
                      sfx("nav_switch");
                      setTab("shop");
                    }}
                  >
                    Beli makanan di Pet Shop →
                  </button>
                )}
              </div>
            </section>

            {/* TENGAH: Pet / Telur proporsional berdiri di ring lantai kapsul dengan ruang napas lega */}
            <section aria-label="Pet" className="order-1 flex flex-col items-center justify-center py-3 sm:py-4 lg:order-2 lg:py-5">
              <p key={line} role="status" className="pet-bubble animate-pop mb-3 max-w-[260px] text-center">
                {line}
              </p>

              <div className="relative flex w-full justify-center py-1">
                {burst && (
                  <div key={`fx-${burst.id}`} className="pointer-events-none absolute inset-x-0 -top-2 z-10 flex flex-col items-center gap-1" aria-hidden>
                    <span className="text-3xl" style={{ animation: "floatUp 1.3s ease-out both" }}>
                      {burst.emoji}
                    </span>
                    {burst.delta && (
                      <span
                        className="rounded-full bg-[var(--min-gold)] px-2.5 py-0.5 font-display text-xs font-extrabold text-[var(--min-gold-text)]"
                        style={{ animation: "floatUp 1.4s ease-out 0.08s both" }}
                      >
                        {burst.delta}
                      </span>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleTap}
                  onPointerDown={startPress}
                  onPointerUp={cancelLongPress}
                  onPointerLeave={cancelLongPress}
                  onPointerCancel={cancelLongPress}
                  aria-label={stage === 0 ? `Ketuk telur ${d.pet.name}` : `Ketuk atau tahan untuk mengelus ${d.pet.name}`}
                  className="group relative block size-[min(56vw,224px)] cursor-pointer select-none border-0 bg-transparent p-0 transition-transform duration-150 hover:scale-[1.03] active:scale-95 lg:size-[clamp(210px,34vh,286px)]"
                >
                  {/* Ground contact shadow menyatu di ring lantai, ikut mengecil saat memantul */}
                  <span
                    aria-hidden
                    className={cn(
                      "pointer-events-none absolute inset-x-[16%] bottom-[6px] z-0 h-4 rounded-full blur-[2px] transition-all duration-200",
                      hop ? "scale-x-75 opacity-35" : "scale-x-100 opacity-95"
                    )}
                    style={{
                      background:
                        "radial-gradient(closest-side, rgba(9, 32, 109, 0.34), rgba(9, 32, 109, 0.12) 60%, transparent 100%)",
                    }}
                  />
                  <div className={cn("relative z-10 size-full", hop && "animate-hop")}>
                    <PetSprite
                      type={d.pet.type}
                      stage={stage}
                      pose={pose ?? (tired ? "sad" : "cheer")}
                      equipped={d.pet.equipped}
                      tired={tired && mood !== "happy"}
                      className="size-full"
                      label={d.pet.name}
                    />
                  </div>
                </button>
              </div>

              <div className="pet-glass-panel mt-3 flex flex-col items-center px-5 py-2">
                <div className="flex items-center justify-center gap-1.5">
                  <h2 className="font-display text-lg font-bold text-[var(--min-text)] sm:text-xl">{d.pet.name}</h2>
                  <button
                    type="button"
                    aria-label="Ganti nama pet"
                    className="flex size-7 cursor-pointer items-center justify-center rounded-full text-[var(--min-muted)] hover:bg-[var(--min-surface-alt)] hover:text-[var(--min-text)]"
                    onClick={() => {
                      sfx("ui_click");
                      setNewName(d.pet.name);
                      setRename(true);
                    }}
                  >
                    <Pencil className="size-3.5" aria-hidden />
                  </button>
                </div>
                <p className="text-xs font-bold text-[var(--min-link)]">
                  {STAGE_NAME[stage]}
                  {stage === 3 ? " · Bonus +10% Koin/XP" : stage === 2 ? " · Hint Kuis Aktif" : ""}
                </p>
              </div>
            </section>

            {/* KANAN: Status bar Kenyang/Senang + strip Lv 1–4 */}
            <section aria-label="Status & Tahap" className="pet-glass-panel order-2 space-y-4 p-4 sm:p-5 lg:order-3">
              <div className="space-y-3.5">
                <Meter icon={<Utensils className="size-4 text-fox" aria-hidden />} label="Kenyang" value={d.pet.hunger} />
                <Meter icon={<Heart className="size-4 text-[var(--danger)]" aria-hidden />} label="Senang" value={d.pet.happy} />
              </div>

              <div className="border-t border-[var(--min-border)] pt-3">
                <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-[var(--min-muted)]">Tahap Tumbuh</p>
                <ol className="grid grid-cols-2 gap-2">
                  {STAGE_NAME.map((_, i) => {
                    const reached = i <= stage;
                    const current = i === stage;
                    return (
                      <li
                        key={i}
                        aria-current={current ? "step" : undefined}
                        className={cn(
                          "flex flex-col items-center gap-0.5 rounded-2xl border px-2 py-2 text-center transition-opacity",
                          current
                            ? "border-[var(--min-primary)] bg-[var(--min-surface)] shadow-xs"
                            : reached
                              ? "border-[var(--min-border)] bg-[var(--min-surface-alt)] opacity-90"
                              : "border-transparent bg-[var(--min-surface-alt)]/60 opacity-55"
                        )}
                      >
                        <span className="inline-flex items-center gap-1 font-display text-xs font-extrabold text-[var(--min-text)]">
                          {reached ? <Check className="size-3.5 text-[var(--success)]" aria-hidden /> : <Lock className="size-3" aria-hidden />}
                          Lv {i + 1}
                        </span>
                        <span className="text-[10px] font-semibold leading-tight text-[var(--min-muted)]">{TAHAP_SYARAT[i]}</span>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </section>
          </div>
        </div>
      )}

      {tab === "shop" && (
        <div className="pet-stage-room animate-page" role="tabpanel">
          <img
            src="/aset-asli/bg-pet-room.jpg"
            alt=""
            aria-hidden
            className="pet-stage-bg"
          />
          <div className="pet-stage-overlay" aria-hidden />

          <div className="pet-stage-content flex flex-col justify-between gap-4 p-4 sm:p-6 lg:min-h-[500px]">
            {/* Header persegi panjang Pet Shop */}
            <div className="pet-glass-panel flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
              <div>
                <h2 className="font-display text-xl font-bold text-[var(--min-text)] sm:text-2xl">Pet Shop</h2>
                <p className="text-xs font-semibold text-[var(--min-muted)] sm:text-sm">
                  Beli makanan untuk menjaga pet tetap kenyang dan senang
                </p>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--min-border)] bg-[var(--min-surface)] px-4 py-1.5 font-display text-sm font-extrabold text-[var(--min-text)] shadow-xs sm:text-base">
                <span aria-hidden>🪙</span>
                <span>{d.stats.coins} Koin</span>
              </div>
            </div>

            {/* Panel Makanan (fungsi beli & pakai tetap aktif) */}
            <section aria-label="Makanan pet" className="pet-glass-panel p-4 sm:p-5">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-bold text-[var(--min-text)] sm:text-lg">Makanan</h3>
                <span className="text-xs font-bold text-[var(--min-muted)]">Siap dibeli &amp; dipakai</span>
              </div>
              <div className="grid gap-3 md:grid-cols-3">
                {foods.map((it) => {
                  const stock = d.pet.foods[it.id] ?? 0;
                  return (
                    <ShopFoodCard
                      key={it.id}
                      it={it}
                      coins={d.stats.coins}
                      stock={stock}
                      onBuy={() => buy(it)}
                      onUse={() => handleFeed(it)}
                    />
                  );
                })}
              </div>
            </section>

            {/* Panel Aksesori (terkunci seluruhnya: Coming Soon) */}
            <section aria-label="Aksesori pet coming soon" className="pet-glass-panel p-4 sm:p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-base font-bold text-[var(--min-text)] sm:text-lg">Aksesori</h3>
                  <p className="text-xs font-semibold text-[var(--min-muted)]">
                    Aksesori dan kostum pet segera hadir di pembaruan berikutnya.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--min-gold)] px-3 py-1 font-display text-xs font-extrabold text-[var(--min-gold-text)]">
                  <Lock className="size-3.5" aria-hidden /> Coming Soon
                </span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {accs.map((it) => (
                  <ShopLockedCard key={it.id} it={it} />
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* Drawer Samping Inventori (Aksesori / Baju Pet: Coming Soon) */}
      {drawerOpen && (
        <>
          <div
            className="pet-drawer-backdrop"
            onClick={() => {
              sfx("ui_click");
              setDrawerOpen(false);
            }}
            aria-hidden
          />
          <aside role="dialog" aria-modal="true" aria-label="Inventori Pet" className="pet-drawer">
            <div className="flex items-center justify-between border-b border-[var(--min-border)] px-5 py-4">
              <div className="flex items-center gap-2">
                <Backpack className="size-5 text-[var(--min-link)]" aria-hidden />
                <h2 className="font-display text-lg font-bold text-[var(--min-text)]">Inventori Pet</h2>
              </div>
              <button
                type="button"
                aria-label="Tutup inventori"
                onClick={() => {
                  sfx("ui_click");
                  setDrawerOpen(false);
                }}
                className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-[var(--min-border)] bg-[var(--min-surface)] text-[var(--min-text)] hover:bg-[var(--min-surface-alt)]"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="scroll-thin flex-1 space-y-5 overflow-y-auto p-5">
              <div>
                <div className="mb-2.5 flex items-center justify-between">
                  <h3 className="font-display text-sm font-bold uppercase tracking-wide text-[var(--min-muted)]">Slot Aksesori &amp; Baju</h3>
                  <span className="rounded-full bg-[var(--min-gold)] px-2.5 py-0.5 font-display text-[11px] font-extrabold text-[var(--min-gold-text)]">
                    Coming Soon
                  </span>
                </div>
                <div className="space-y-2.5">
                  {ACCESSORY_SLOTS.map((slot) => (
                    <div
                      key={slot.id}
                      aria-disabled="true"
                      className="flex items-center gap-3 rounded-2xl border border-dashed border-[var(--min-border-strong)] bg-[var(--min-surface)]/75 p-3 opacity-75"
                    >
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[var(--min-surface-alt)] text-2xl" aria-hidden>
                        {slot.emoji}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-display text-sm font-bold text-[var(--min-text)]">{slot.label}</p>
                        <p className="text-xs font-semibold text-[var(--min-muted)]">Belum dapat dipasang</p>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--min-surface-alt)] px-2.5 py-1 text-[11px] font-bold text-[var(--min-muted)]">
                        <Lock className="size-3" aria-hidden /> Coming Soon
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-[var(--min-border)] pt-4">
                <h3 className="mb-2 font-display text-sm font-bold uppercase tracking-wide text-[var(--min-muted)]">Stok Makanan</h3>
                <ul className="flex flex-wrap gap-2">
                  {foods.map((f) => (
                    <li key={f.id} className="chip text-xs">
                      {f.emoji} {f.nama} ×{d.pet.foods[f.id] ?? 0}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </aside>
        </>
      )}

      <Modal
        open={rename}
        onClose={() => setRename(false)}
        title="Ganti nama pet"
        actions={
          <>
            <Button variant="secondary" onClick={() => setRename(false)}>
              Batal
            </Button>
            <Button
              variant="gold"
              onClick={() => {
                if (!renamePet(newName)) return notify("bad", "Nama tidak boleh kosong.");
                setRename(false);
              }}
            >
              Simpan
            </Button>
          </>
        }
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!renamePet(newName)) return notify("bad", "Nama tidak boleh kosong.");
            setRename(false);
          }}
        >
          <input
            className="min-input"
            value={newName}
            maxLength={16}
            autoFocus
            onChange={(e) => setNewName(e.target.value)}
            aria-label="Nama pet"
          />
        </form>
      </Modal>
    </AppShell>
  );
}

function Meter({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-sm font-bold text-[var(--min-text)]">
        <span className="inline-flex items-center gap-1.5">
          {icon} {label}
        </span>
        <span>{Math.round(value)}%</span>
      </div>
      <ProgressBar pct={value} label={label} className="!h-2.5" />
    </div>
  );
}

function ShopFoodCard({
  it,
  coins,
  stock,
  onBuy,
  onUse,
}: {
  it: PetItem;
  coins: number;
  stock: number;
  onBuy: () => void;
  onUse: () => void;
}) {
  const can = coins >= it.harga;
  return (
    <div className="flex min-w-0 flex-col justify-between gap-3 rounded-2xl border border-[var(--min-border)] bg-[var(--min-surface)]/92 p-3.5 shadow-xs">
      <div className="flex items-start gap-3">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[var(--min-surface-alt)] text-3xl" aria-hidden>
          {it.emoji}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate font-display text-sm font-bold text-[var(--min-text)] sm:text-base">{it.nama}</p>
            <span className="shrink-0 rounded-full bg-[var(--min-surface-alt)] px-2 py-0.5 text-[11px] font-extrabold text-[var(--min-muted)]">
              Stok {stock}
            </span>
          </div>
          <p className="mt-0.5 text-xs font-semibold leading-snug text-[var(--min-muted)]">{it.deskripsi}</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onBuy}
          className={cn(
            "pet-btn !min-h-[40px] flex-1 !rounded-xl !px-3 !py-1.5 !text-xs sm:!text-sm",
            can ? "pet-btn-gold" : ""
          )}
          aria-label={`Beli ${it.nama} seharga ${it.harga} koin`}
        >
          Beli · 🪙 {it.harga}
        </button>
        {stock > 0 && (
          <button
            type="button"
            onClick={onUse}
            className="pet-btn pet-btn-primary !min-h-[40px] !rounded-xl !px-3 !py-1.5 !text-xs sm:!text-sm"
            aria-label={`Berikan ${it.nama} ke pet`}
          >
            Pakai
          </button>
        )}
      </div>
    </div>
  );
}

function ShopLockedCard({ it }: { it: PetItem }) {
  return (
    <div
      aria-disabled="true"
      className="flex min-w-0 items-center gap-3 rounded-2xl border border-dashed border-[var(--min-border-strong)] bg-[var(--min-surface)]/70 p-3.5 opacity-75 select-none"
    >
      <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[var(--min-surface-alt)] text-2xl grayscale" aria-hidden>
        {it.emoji}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-display text-sm font-bold text-[var(--min-text)]">{it.nama}</p>
        <p className="truncate text-xs font-semibold text-[var(--min-muted)]">Segera hadir</p>
      </div>
      <button
        type="button"
        disabled
        className="inline-flex shrink-0 cursor-not-allowed items-center gap-1 rounded-full border border-[var(--min-border)] bg-[var(--min-surface-alt)] px-2.5 py-1 font-display text-[11px] font-extrabold text-[var(--min-muted)]"
      >
        <Lock className="size-3" aria-hidden /> Coming Soon
      </button>
    </div>
  );
}
