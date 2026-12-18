import { useState } from "react";
import { Gamepad2, HandHeart, Heart, Pencil, Sparkles, Utensils } from "lucide-react";
import { AppShell, Button, Modal, ProgressBar, SectionCard } from "../components/ui";
import { SlidingTabs } from "../components/SlidingTabs";
import { Pet } from "../components/art/Pets";
import { useApp, useUser } from "../core/store";
import { STAGE_NAME, petMood, petStage } from "../core/gamification";
import { usePetActions } from "../core/petActions";
import { PET_ITEMS, getItem, type PetItem } from "../data/petItems";
import { cn } from "../utils/cn";
import { currentPath, go } from "../core/router";

type Tab = "status" | "shop" | "inv";

interface PetBurst {
  id: number;
  emoji: string;
  delta: string;
  speech: string;
}

export function PetPage() {
  const d = useUser();
  const { notify, gamifikasiOn } = useApp();
  const { feed, play: doPlay, petTap, buy, equip, renamePet } = usePetActions();
  const [tab, setTab] = useState<Tab>(currentPath() === "/pet/shop" ? "shop" : "status");
  const [react, setReact] = useState<"happy" | null>(null);
  const [burst, setBurst] = useState<PetBurst | null>(null);
  const [rename, setRename] = useState(false);
  const [newName, setNewName] = useState(d.pet.name);
  const stage = petStage(d);
  const mood = react ?? petMood(d);

  const triggerFeedback = (emoji: string, delta: string, speech: string) => {
    const id = Date.now();
    setReact("happy");
    setBurst({ id, emoji, delta, speech });
    window.setTimeout(() => setReact(null), 1600);
    window.setTimeout(() => {
      setBurst((cur) => (cur?.id === id ? null : cur));
    }, 2400);
  };

  const handleFeed = (it: PetItem) => {
    if (feed(it)) {
      const parts: string[] = [];
      if (it.hunger) parts.push(`+${it.hunger} Kenyang`);
      if (it.happy) parts.push(`+${it.happy} Senang`);
      triggerFeedback(it.emoji, parts.join(" · ") || "Nyam!", `${d.pet.name} lahap makan ${it.nama}!`);
    }
  };

  const handlePlay = () => {
    if (doPlay()) {
      triggerFeedback("🎉", "+12 Senang", `${d.pet.name} melompat gembira diajak main!`);
    }
  };

  const handlePetTap = () => {
    const res = petTap();
    triggerFeedback(
      stage === 0 ? "✨" : "❤️",
      res.deltaHappy > 0 ? `+${res.deltaHappy} Senang` : "Ceria!",
      res.message
    );
  };

  const handleEquip = (it: PetItem) => {
    const wasOn = d.pet.equipped.includes(it.id);
    equip(it);
    triggerFeedback(
      it.emoji,
      wasOn ? "Dilepas" : "Terpasang!",
      wasOn ? `${it.nama} dilepas.` : `${d.pet.name} makin keren pakai ${it.nama}!`
    );
  };

  if (!gamifikasiOn) {
    return (
      <AppShell title="Pet">
        <SectionCard title="Fitur Gamifikasi Dinonaktifkan">
          <p className="mb-4 text-base">Gurumu sedang menonaktifkan fitur gamifikasi untuk kelas ini, jadi halaman Pet &amp; Pet Shop disembunyikan sementara.</p>
          <Button onClick={() => go("/home")}>Kembali ke Beranda</Button>
        </SectionCard>
      </AppShell>
    );
  }

  const foods = PET_ITEMS.filter((i) => i.tipe === "makanan");
  const accs = PET_ITEMS.filter((i) => i.tipe === "aksesori");

  return (
    <AppShell title="Pet">
      <div className="mb-5">
        <SlidingTabs<Tab>
          ariaLabel="Menu pet"
          fullWidth
          items={[
            { id: "status", label: "Status" },
            { id: "shop", label: "Pet Shop" },
            { id: "inv", label: "Inventori" },
          ]}
          activeId={tab}
          onSelect={setTab}
        />
      </div>

      <div className="grid items-start gap-5 md:grid-cols-[minmax(0,340px)_1fr]">
        <SectionCard className="text-center">
          {/* Panggung Pet Interaktif */}
          <div className="relative pt-8">
            {burst && (
              <div
                key={burst.id}
                className="animate-pop absolute inset-x-2 top-0 z-20 mx-auto w-fit max-w-[260px] rounded-2xl border-[1.5px] border-[var(--min-border-strong)] bg-[var(--bubble-fill)] px-3 py-1.5 font-display text-xs font-bold text-[var(--min-text)] shadow-sm"
              >
                {burst.speech}
              </div>
            )}

            <button
              type="button"
              onClick={handlePetTap}
              aria-label={stage === 0 ? `Ketuk untuk menghangatkan telur ${d.pet.name}` : `Elus ${d.pet.name}`}
              className="group relative mx-auto block cursor-pointer border-0 bg-transparent p-0 focus-visible:outline-royal"
            >
              <Pet
                type={d.pet.type}
                stage={stage}
                mood={mood}
                equipped={d.pet.equipped}
                className={cn("mx-auto h-52 transition-transform group-hover:scale-105 group-active:scale-95", react ? "animate-hop" : "")}
                label={d.pet.name}
              />
              {burst && (
                <div key={`fx-${burst.id}`} className="pointer-events-none absolute inset-x-0 top-2 flex flex-col items-center gap-1" aria-hidden>
                  <span className="text-3xl" style={{ animation: "floatUp 1.3s ease-out both" }}>{burst.emoji}</span>
                  <span
                    className="rounded-full bg-[var(--min-gold)] px-2.5 py-0.5 font-display text-xs font-extrabold text-[#09206d] shadow-xs"
                    style={{ animation: "floatUp 1.4s ease-out 0.08s both" }}
                  >
                    {burst.delta}
                  </span>
                </div>
              )}
            </button>
            <p className="mt-1 text-xs font-semibold text-[var(--min-muted)]">
              {stage === 0 ? "Ketuk telur untuk menghangatkan" : "Ketuk pet untuk mengelus langsung"}
            </p>
          </div>

          <div className="mt-2 flex items-center justify-center gap-2">
            <h2 className="font-display text-2xl font-bold">{d.pet.name}</h2>
            <button
              type="button"
              aria-label="Ganti nama pet"
              className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-[var(--min-border)] bg-[var(--min-surface-alt)] hover:bg-[var(--min-surface-tint)]"
              onClick={() => {
                setNewName(d.pet.name);
                setRename(true);
              }}
            >
              <Pencil className="size-4" />
            </button>
          </div>

          <p className="chip mt-1 bg-ice">Tahap: {STAGE_NAME[stage]}</p>
          {stage === 0 && <p className="mt-2 text-xs font-semibold text-[var(--min-muted)]">Selesaikan Materi 1 untuk menetaskan telurmu. Aksesori terlihat setelah menetas.</p>}

          <div className="mt-4 space-y-2.5 text-left text-sm font-bold">
            <div>
              <div className="mb-1 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5"><Utensils className="size-4 text-fox" /> Kenyang</span>
                <span>{Math.round(d.pet.hunger)}%</span>
              </div>
              <ProgressBar pct={d.pet.hunger} label="Kenyang" />
            </div>
            <div>
              <div className="mb-1 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5"><Heart className="size-4 text-[var(--danger)]" /> Senang</span>
                <span>{Math.round(d.pet.happy)}%</span>
              </div>
              <ProgressBar pct={d.pet.happy} label="Senang" />
            </div>
          </div>
        </SectionCard>

        <div className="space-y-4" role="tabpanel">
          {tab === "status" && (
            <>
              <SectionCard title="Interaksi & Perawatan">
                <p className="mb-3 text-sm font-semibold text-[var(--min-muted)]">
                  {petMood(d) === "sad" ? `${d.pet.name} agak kesepian. Yuk elus, beri makan, atau ajak bermain!` : `${d.pet.name} dalam kondisi baik. Rawat rutin agar makin ceria!`}
                </p>
                <div className="flex flex-wrap gap-3">
                  <Button variant="primary" onClick={handlePetTap}>
                    {stage === 0 ? <Sparkles className="size-4" /> : <HandHeart className="size-4" />}
                    <span>{stage === 0 ? "Hangatkan Telur" : "Elus Pet"}</span>
                  </Button>
                  <Button variant="gold" onClick={handlePlay}>
                    <Gamepad2 className="size-4" /> Bermain
                  </Button>
                </div>

                <h3 className="mb-2 mt-5 font-display text-lg font-bold">Beri makan</h3>
                <div className="grid gap-2.5 sm:grid-cols-3">
                  {foods.map((f) => {
                    const n = d.pet.foods[f.id] ?? 0;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => handleFeed(f)}
                        disabled={n <= 0}
                        className="min-card min-card-interactive flex min-h-[86px] flex-col items-center justify-center gap-0.5 p-3 disabled:opacity-50"
                        aria-label={`Beri ${f.nama}, tersisa ${n}`}
                      >
                        <span className="text-3xl">{f.emoji}</span>
                        <span className="text-sm font-bold text-[var(--min-text)]">{f.nama}</span>
                        <span className="chip text-xs">x{n} · +{f.hunger ?? 0}⚡</span>
                      </button>
                    );
                  })}
                </div>
                {foods.every((f) => (d.pet.foods[f.id] ?? 0) <= 0) && (
                  <p className="mt-3 rounded-2xl bg-ice p-3 text-sm font-semibold">
                    Belum punya makanan.{" "}
                    <button type="button" className="cursor-pointer font-bold underline" onClick={() => setTab("shop")}>
                      Beli di Pet Shop
                    </button>
                    .
                  </p>
                )}
              </SectionCard>

              <SectionCard title="Level & Tahap Pertumbuhan Pet">
                <ol className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {STAGE_NAME.map((s, i) => (
                    <li
                      key={s}
                      className={cn(
                        "rounded-2xl border-[1.5px] border-[var(--min-border)] bg-[var(--min-surface)] p-2.5 text-center font-display text-sm font-bold shadow-[0_2px_0_var(--min-card-edge)]",
                        i <= stage ? "bg-[var(--bg-success-soft)] text-[var(--text-success-soft)]" : "opacity-65 text-[var(--text-muted)]"
                      )}
                    >
                      {i <= stage ? "✓ " : "🔒 "}
                      {s}
                      <span className="mt-0.5 block text-xs font-semibold">{["Awal (Telur)", "Materi 1 selesai", "3 materi selesai", "Semua materi selesai"][i]}</span>
                    </li>
                  ))}
                </ol>
              </SectionCard>
            </>
          )}

          {tab === "shop" && (
            <SectionCard title={`Pet Shop · 🪙 ${d.stats.coins}`}>
              <h3 className="mb-2 font-display text-lg font-bold">Makanan</h3>
              <div className="mb-4 grid gap-3 sm:grid-cols-2">
                {foods.map((it) => (
                  <ShopCard key={it.id} it={it} coins={d.stats.coins} owned={false} extra={`Punya: ${d.pet.foods[it.id] ?? 0}`} onBuy={() => buy(it)} />
                ))}
              </div>
              <h3 className="mb-2 font-display text-lg font-bold">Aksesori</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {accs.map((it) => (
                  <ShopCard key={it.id} it={it} coins={d.stats.coins} owned={d.pet.items.includes(it.id)} onBuy={() => buy(it)} />
                ))}
              </div>
              <p className="mt-3 text-sm font-semibold text-[var(--min-muted)]">Koin didapat dari materi, kuis, eksperimen, dan game.</p>
            </SectionCard>
          )}

          {tab === "inv" && (
            <SectionCard title="Inventori">
              <h3 className="mb-2 font-display text-lg font-bold">Aksesori</h3>
              {d.pet.items.length === 0 ? (
                <p className="rounded-2xl bg-ice p-3 text-sm font-semibold">Belum ada aksesori. Beli di Pet Shop!</p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {d.pet.items.map((id) => {
                    const it = getItem(id)!;
                    const on = d.pet.equipped.includes(id);
                    return (
                      <div key={id} className={cn("min-card flex min-w-0 items-center gap-3 p-3", on && "bg-[var(--bg-success-soft)] text-[var(--text-success-soft)]")}>
                        <span className="shrink-0 text-3xl">{it.emoji}</span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-display font-bold">{it.nama}</p>
                          <p className="text-xs">Slot: {it.slot}</p>
                        </div>
                        <Button size="sm" className="shrink-0 whitespace-nowrap" variant={on ? "secondary" : "primary"} onClick={() => handleEquip(it)} aria-pressed={on}>
                          {on ? "Lepas" : "Pasang"}
                        </Button>
                      </div>
                    );
                  })}
                </div>
              )}
              <h3 className="mb-2 mt-4 font-display text-lg font-bold">Makanan</h3>
              <ul className="flex flex-wrap gap-2">
                {foods.map((f) => (
                  <li key={f.id} className="chip">
                    {f.emoji} {f.nama} x{d.pet.foods[f.id] ?? 0}
                  </li>
                ))}
              </ul>
            </SectionCard>
          )}
        </div>
      </div>

      <Modal
        open={rename}
        onClose={() => setRename(false)}
        title="Ganti nama pet"
        actions={
          <>
            <Button variant="secondary" onClick={() => setRename(false)}>Batal</Button>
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
        <input className="min-input" value={newName} maxLength={16} onChange={(e) => setNewName(e.target.value)} aria-label="Nama pet" />
      </Modal>
    </AppShell>
  );
}

function ShopCard({ it, coins, owned, extra, onBuy }: { it: PetItem; coins: number; owned: boolean; extra?: string; onBuy: () => void }) {
  const can = coins >= it.harga;
  return (
    <div className={cn("min-card flex min-w-0 items-center gap-2.5 p-3", owned && "bg-[var(--bg-success-soft)] text-[var(--text-success-soft)]")}>
      <span className="shrink-0 text-3xl" aria-hidden>{it.emoji}</span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-display font-bold leading-tight">{it.nama}</p>
        <p className="text-xs leading-snug">{it.deskripsi}</p>
        {extra && <p className="text-xs font-bold">{extra}</p>}
      </div>
      <Button size="sm" className="shrink-0 whitespace-nowrap" variant={owned ? "secondary" : can ? "gold" : "secondary"} disabled={owned} onClick={onBuy} aria-label={`Beli ${it.nama} seharga ${it.harga} koin`}>
        {owned ? "Dimiliki" : `🪙 ${it.harga}`}
      </Button>
    </div>
  );
}
