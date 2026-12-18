import { useEffect, useState } from "react";
import { Heart, Pencil, Sparkles, Utensils, X } from "lucide-react";
import { useApp, useUser } from "../core/store";
import { currentPath, go } from "../core/router";
import { PET_LABEL, petMood, petStage, STAGE_NAME } from "../core/gamification";
import { usePetActions } from "../core/petActions";
import { EGG_SRC, PET_SRC } from "./art/Pets";
import { ProgressBar } from "./ui";
import { cn } from "../utils/cn";

export function FloatingPet() {
  const d = useUser();
  const { petReaction, gamifikasiOn } = useApp();
  const { quickFeed, play, renamePet } = usePetActions();
  const path = currentPath();

  const [open, setOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [draftName, setDraftName] = useState(d.pet.name);

  useEffect(() => {
    setDraftName(d.pet.name);
  }, [d.pet.name]);

  // Sembunyikan di Beranda, Pet, atau saat aktivitas fokus aktif (/kuis/*, /lab/*, /game/*) agar tidak menabrak jawaban/kontrol
  if (!gamifikasiOn) return null;
  if (
    path === "/home" ||
    path.startsWith("/pet") ||
    path.startsWith("/kuis/") ||
    path.startsWith("/lab/") ||
    path.startsWith("/game/")
  ) {
    return null;
  }
  const hideOnMobile = path.startsWith("/materi/");

  const stage = petStage(d);
  const mood = petMood(d);
  const needsCare = stage > 0 && (d.pet.hunger < 45 || d.pet.happy < 45);
  const imgSrc = stage === 0 ? EGG_SRC[d.pet.type] : PET_SRC[d.pet.type];

  const speech =
    stage === 0
      ? "Selesaikan Materi 1 agar telurku segera menetas!"
      : d.pet.hunger < 30
        ? `${d.pet.name} lapar. Beri makan, yuk!`
        : d.pet.happy < 35
          ? `Ajak ${d.pet.name} bermain sebentar, yuk!`
          : mood === "happy"
            ? `${d.pet.name} senang menemanimu belajar!`
            : `Semangat belajar, ${d.profile.name}!`;

  const saveName = (e: React.FormEvent) => {
    e.preventDefault();
    if (renamePet(draftName)) setRenaming(false);
  };

  return (
    <div
      className={cn(
        "fixed right-3.5 bottom-[82px] z-30 flex flex-col items-end gap-3 lg:right-6 lg:bottom-6",
        hideOnMobile && "max-md:hidden"
      )}
    >
      {open && (
        <div
          role="dialog"
          aria-label={`Panel ${d.pet.name}`}
          className="animate-pop w-[min(290px,calc(100vw-28px))] rounded-[20px] border border-[var(--line)] bg-[var(--surface-elevated)] p-4 shadow-[var(--shadow-card)]"
        >
          <div className="mb-1 flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-bold leading-tight text-[var(--text-main)]">{d.pet.name}</h3>
              <p className="text-xs font-semibold text-[var(--text-muted)]">
                {PET_LABEL[d.pet.type]} · {STAGE_NAME[stage]}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Tutup panel pet"
              className="flex size-9 min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full text-[var(--text-main)] hover:bg-[var(--surface-soft)]"
            >
              <X className="size-4" />
            </button>
          </div>

          <p className="mb-3 rounded-xl bg-[var(--surface-soft)] px-3 py-2 text-xs font-semibold text-[var(--text-main)]">{speech}</p>

          <div className="space-y-2 text-xs font-bold text-[var(--text-main)]">
            <div>
              <div className="mb-0.5 flex items-center justify-between">
                <span className="flex items-center gap-1">
                  <Heart className="size-3.5 text-[var(--danger)]" aria-hidden /> Senang
                </span>
                <span>{Math.round(d.pet.happy)}%</span>
              </div>
              <ProgressBar pct={d.pet.happy} className="h-3 border-2" label="Senang" />
            </div>
            <div>
              <div className="mb-0.5 flex items-center justify-between">
                <span className="flex items-center gap-1">
                  <Utensils className="size-3.5 text-fox" aria-hidden /> Kenyang
                </span>
                <span>{Math.round(d.pet.hunger)}%</span>
              </div>
              <ProgressBar pct={d.pet.hunger} className="h-3 border-2" label="Kenyang" />
            </div>
          </div>

          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={quickFeed}
              className="min-h-[44px] flex-1 cursor-pointer rounded-full border-2 border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 font-display text-sm font-bold text-[var(--text-main)] transition-colors hover:bg-[var(--surface-soft)]"
            >
              Beri makan
            </button>
            <button
              type="button"
              onClick={play}
              className="min-h-[44px] flex-1 cursor-pointer rounded-full border-2 border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 font-display text-sm font-bold text-[var(--text-main)] transition-colors hover:bg-[var(--surface-soft)]"
            >
              Main
            </button>
          </div>

          {renaming ? (
            <form onSubmit={saveName} className="mt-2.5 flex gap-1.5">
              <input
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                maxLength={16}
                aria-label="Nama pet baru"
                className="min-w-0 flex-1 rounded-full border-2 border-[var(--line)] bg-[var(--surface)] px-3 py-1 text-sm font-semibold text-[var(--text-main)]"
              />
              <button type="submit" className="cursor-pointer rounded-full bg-[var(--accent)] px-3 py-1 font-display text-xs font-bold text-[var(--text-on-accent)]">
                Simpan
              </button>
            </form>
          ) : (
            <div className="mt-2.5 flex items-center justify-between text-xs font-semibold text-[var(--text-muted)]">
              <button
                type="button"
                onClick={() => {
                  setDraftName(d.pet.name);
                  setRenaming(true);
                }}
                className="inline-flex cursor-pointer items-center gap-1 underline hover:text-navy"
              >
                <Pencil className="size-3" /> Ganti nama
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  go("/pet");
                }}
                className="cursor-pointer font-bold text-royal underline hover:text-navy"
              >
                Toko &amp; Inventori →
              </button>
            </div>
          )}
        </div>
      )}

      {/* Tombol bulat Pet Melayang: 92px desktop, 70px HP */}
      <div className="relative">
        {petReaction && (
          <div key={petReaction.id} className="pointer-events-none absolute inset-x-0 -top-6 flex justify-center gap-1" aria-hidden>
            {petReaction.kind === "correct" && (
              <>
                <span className="animate-emote text-xl text-[#ff5d7a]">♥</span>
                <span className="animate-emote text-lg text-[#ff5d7a]" style={{ animationDelay: "120ms" }}>
                  ♥
                </span>
              </>
            )}
            {petReaction.kind === "levelup" && (
              <>
                <Sparkles className="animate-emote size-5 text-gold" />
                <span className="animate-emote text-xl text-gold" style={{ animationDelay: "100ms" }}>
                  ★
                </span>
              </>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={`Buka pet pendamping (${d.pet.name})`}
          aria-expanded={open}
          className={cn(
            "relative flex size-[66px] cursor-pointer items-end justify-center overflow-hidden rounded-full bg-[var(--surface)] shadow-[0_0_0_3px_var(--panel-border),0_10px_22px_rgba(9,32,109,0.22)] transition-transform hover:-translate-y-1 xl:size-[82px]",
            petReaction?.kind === "wrong" && "animate-shake",
            (petReaction?.kind === "correct" || petReaction?.kind === "levelup") && "animate-hop"
          )}
        >
          <img
            src={imgSrc}
            alt={d.pet.name}
            draggable={false}
            className="animate-pet-bob mb-1 h-[56px] w-[56px] object-contain sm:h-[74px] sm:w-[74px]"
          />
          {needsCare && (
            <span
              className="absolute right-1.5 top-1.5 size-4 rounded-full border-2 border-white bg-[#ff5d7a]"
              aria-label="Pet butuh perhatian"
              title="Pet butuh makan atau bermain"
            />
          )}
        </button>
      </div>
    </div>
  );
}
