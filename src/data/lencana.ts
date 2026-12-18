import type { UserData } from "../core/types";
import { getItem } from "./petItems";

export interface Lencana {
  id: string;
  nama: string;
  emoji: string;
  syarat: string;
  cek: (d: UserData) => boolean;
}

export const LENCANA: Lencana[] = [
  {
    id: "penjelajah-atom",
    nama: "Penjelajah Atom",
    emoji: "🧭",
    syarat: "Selesaikan semua 6 materi",
    cek: (d) => Object.values(d.progress.materi).filter((s) => s === "selesai").length >= 6,
  },
  {
    id: "ilmuwan-cilik",
    nama: "Ilmuwan Cilik",
    emoji: "🔬",
    syarat: "Selesaikan semua 3 eksperimen laboratorium",
    cek: (d) => d.progress.lab.e1 && d.progress.lab.e2 && d.progress.lab.e3,
  },
  {
    id: "master-konfigurasi",
    nama: "Master Konfigurasi",
    emoji: "🧪",
    syarat: "Capai level maksimal (level 6) di game Isi Kulit",
    cek: (d) => d.progress.g3Level >= 6,
  },
  {
    id: "sahabat-pet",
    nama: "Sahabat Pet",
    emoji: "🐾",
    syarat: "Beri makan pet 5 kali dan miliki 1 aksesori",
    cek: (d) => d.pet.feedCount >= 5 && d.pet.items.some((i) => getItem(i)?.tipe === "aksesori"),
  },
  {
    id: "juara-atom",
    nama: "Juara Atom",
    emoji: "🏆",
    syarat: "Lulus Kuis Akhir",
    cek: (d) => !!d.progress.kuis["akhir"]?.lulus,
  },
];

export const getLencana = (id: string) => LENCANA.find((l) => l.id === id);
