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
    sfx("correct");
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
        hunger: clamp(x.pet.hunger - 4, 10),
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
    sfx("click");
    notify("ok", `Nama pet diganti jadi ${n}.`);
    return true;
  };

  const buy = (it: PetItem): boolean => {
    if (it.tipe === "aksesori" && d.pet.items.includes(it.id)) return false;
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

  const petTap = (): { ok: boolean; deltaHappy: number; message: string } => {
    if (stage === 0) {
      update((x) => ({
        ...x,
        pet: { ...x.pet, happy: clamp(x.pet.happy + 3) },
      }));
      sfx("click");
      triggerPetReact("correct");
      return {
        ok: true,
        deltaHappy: 3,
        message: "Telur menghangat & bergoyang! Selesaikan Materi 1 agar segera menetas.",
      };
    }
    const delta = d.pet.happy >= 98 ? 0 : 4;
    if (delta > 0) {
      update((x) => ({
        ...x,
        pet: { ...x.pet, happy: clamp(x.pet.happy + delta) },
      }));
    }
    sfx("correct");
    triggerPetReact("correct");
    return {
      ok: true,
      deltaHappy: delta,
      message: delta > 0 ? `${d.pet.name} senang sekali dielus!` : `${d.pet.name} sudah sangat ceria hari ini!`,
    };
  };

  return { feed, quickFeed, play, petTap, renamePet, buy, equip };
}
