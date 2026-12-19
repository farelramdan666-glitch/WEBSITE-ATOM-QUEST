import { sfx } from "./audio";
import { clamp, cleanName, petStage } from "./gamification";
import { useApp, useUser } from "./store";
import { PET_ITEMS, getItem, type PetItem } from "../data/petItems";

/**
 * Aksi perawatan pet tunggal yang dipakai bersama oleh FloatingPet dan PetPage
 * agar logika makan, bermain, ganti nama, dan aksesori tidak duplikat.
 */
export function usePetActions() {
  const d = useUser();
  const { update, notify, triggerPetReact } = useApp();
  const stage = petStage(d);

  const feed = (it: PetItem): boolean => {
    if ((d.pet.foods[it.id] ?? 0) <= 0) return false;
    if (d.pet.hunger >= 95) {
      notify("info", `${d.pet.name} sudah kenyang. Coba ajak bermain!`);
      return false;
    }
    update((x) => ({
      ...x,
      pet: {
        ...x.pet,
        hunger: clamp(x.pet.hunger + (it.hunger ?? 0)),
        happy: clamp(x.pet.happy + (it.happy ?? 0)),
        foods: { ...x.pet.foods, [it.id]: x.pet.foods[it.id] - 1 },
        feedCount: x.pet.feedCount + 1,
      },
    }));
    sfx("pet_feed");
    triggerPetReact("correct");
    notify("ok", `${d.pet.name} makan ${it.nama}. Nyam!`);
    return true;
  };

  /**
   * Beri makan cepat dari FloatingPet: pakai makanan di inventori bila ada,
   * atau beli apel (5 koin) langsung bila inventori habis.
   */
  const quickFeed = (): boolean => {
    if (stage === 0) {
      notify("info", "Telurnya belum menetas! Selesaikan Materi 1 dulu ya.");
      return false;
    }
    if (d.pet.hunger >= 95) {
      notify("info", `${d.pet.name} sudah kenyang. Ajak bermain saja!`);
      return false;
    }
    const ownedFood = PET_ITEMS.find((i) => i.tipe === "makanan" && (d.pet.foods[i.id] ?? 0) > 0);
    if (ownedFood) return feed(ownedFood);

    const apel = PET_ITEMS.find((i) => i.id === "apel");
    if (!apel) return false;
    if (d.stats.coins < apel.harga) {
      sfx("wrong");
      notify("info", "Makanan habis & koin belum cukup (perlu 5 koin). Belajar dulu yuk!");
      return false;
    }
    update((x) => ({
      ...x,
      stats: { ...x.stats, coins: x.stats.coins - apel.harga },
      pet: {
        ...x.pet,
        hunger: clamp(x.pet.hunger + (apel.hunger ?? 18)),
        happy: clamp(x.pet.happy + (apel.happy ?? 6)),
        feedCount: x.pet.feedCount + 1,
      },
    }));
    sfx("buy");
    triggerPetReact("correct");
    notify("ok", `Beli & beri ${apel.nama} (-${apel.harga} koin). Nyam!`);
    return true;
  };

  const play = (): boolean => {
    if (stage === 0) {
      notify("info", "Telurnya belum menetas! Selesaikan Materi 1 dulu ya.");
      return false;
    }
    if (d.pet.happy >= 98) {
      notify("info", `${d.pet.name} sudah sangat senang!`);
      return false;
    }
    update((x) => ({
      ...x,
      pet: {
        ...x.pet,
        happy: clamp(x.pet.happy + 12),
        hunger: clamp(x.pet.hunger - 4, 20),
        playCount: x.pet.playCount + 1,
      },
    }));
    sfx("correct");
    triggerPetReact("correct");
    return true;
  };

  const renamePet = (rawName: string): boolean => {
    const n = cleanName(rawName, 16);
    if (!n) return false;
    update((x) => ({ ...x, pet: { ...x.pet, name: n } }));
    sfx("name_saved");
    notify("ok", `Nama pet diganti jadi ${n}.`);
    return true;
  };

  const buy = (it: PetItem): boolean => {
    if (it.tipe === "aksesori") {
      notify("info", "Aksesori pet segera hadir (Coming Soon).");
      return false;
    }
    if (d.stats.coins < it.harga) {
      sfx("wrong");
      notify("info", "Koin belum cukup. Kumpulkan koin lewat materi, kuis, dan game!");
      return false;
    }
    update((x) => ({
      ...x,
      stats: { ...x.stats, coins: x.stats.coins - it.harga },
      pet: it.tipe === "aksesori" ? { ...x.pet, items: [...x.pet.items, it.id] } : { ...x.pet, foods: { ...x.pet.foods, [it.id]: (x.pet.foods[it.id] ?? 0) + 1 } },
    }));
    sfx("buy");
    notify("ok", `${it.nama} dibeli! Cek di Inventori.`);
    return true;
  };

  const equip = (it: PetItem) => {
    update((x) => {
      const has = x.pet.equipped.includes(it.id);
      const rest = x.pet.equipped.filter((e) => e !== it.id && getItem(e)?.slot !== it.slot);
      return { ...x, pet: { ...x.pet, equipped: has ? x.pet.equipped.filter((e) => e !== it.id) : [...rest, it.id] } };
    });
    sfx("click");
  };

  const elusCooldownRef = { last: 0 };

  const petTap = (): { ok: boolean; deltaHappy: number; message: string } => {
    if (stage === 0) {
      sfx("click");
      return {
        ok: true,
        deltaHappy: 0,
        message: "Telur bergoyang hangat! Selesaikan Materi 1.",
      };
    }
    sfx("click");
    triggerPetReact("correct");
    return {
      ok: true,
      deltaHappy: 0,
      message: `${d.pet.name} menyapamu!`,
    };
  };

  /** Long press (~1 detik): elus pet -> +5 Senang dengan cooldown singkat (15 detik). */
  const petElus = (lastElusAt: number): { deltaHappy: number; cooled: boolean } => {
    if (stage === 0) return { deltaHappy: 0, cooled: false };
    const now = Date.now();
    const cooled = now - lastElusAt >= 15000;
    const delta = cooled && d.pet.happy < 100 ? Math.min(5, 100 - Math.round(d.pet.happy)) : 0;
    if (delta > 0) {
      update((x) => ({
        ...x,
        pet: { ...x.pet, happy: clamp(x.pet.happy + 5) },
      }));
    }
    sfx("correct");
    triggerPetReact("correct");
    return { deltaHappy: delta, cooled };
  };

  /** Bayar 5 koin untuk Hint Kuis tambahan (setelah 1x gratis per sesi terpakai). */
  const spendHintCoins = (): boolean => {
    if (d.stats.coins < 5) {
      sfx("wrong");
      notify("info", "Koin belum cukup (perlu 5 koin untuk Hint).");
      return false;
    }
    update((x) => ({ ...x, stats: { ...x.stats, coins: x.stats.coins - 5 } }));
    sfx("buy");
    return true;
  };

  void elusCooldownRef;
  return { feed, quickFeed, play, petTap, petElus, spendHintCoins, renamePet, buy, equip };
}
