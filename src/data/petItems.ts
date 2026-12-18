export interface PetItem {
  id: string;
  nama: string;
  harga: number;
  tipe: "makanan" | "aksesori";
  slot?: "kepala" | "wajah" | "badan";
  hunger?: number;
  happy?: number;
  emoji: string;
  deskripsi: string;
}

export const PET_ITEMS: PetItem[] = [
  { id: "apel", nama: "Apel Atom", harga: 5, tipe: "makanan", hunger: 20, happy: 2, emoji: "🍎", deskripsi: "Camilan segar. Kenyang +20" },
  { id: "biskuit", nama: "Biskuit Proton", harga: 8, tipe: "makanan", hunger: 30, happy: 5, emoji: "🍪", deskripsi: "Renyah dan manis. Kenyang +30" },
  { id: "kue", nama: "Kue Neutron", harga: 15, tipe: "makanan", hunger: 45, happy: 10, emoji: "🧁", deskripsi: "Hidangan spesial. Kenyang +45" },
  { id: "pita", nama: "Pita Elektron", harga: 25, tipe: "aksesori", slot: "kepala", emoji: "🎀", deskripsi: "Pita kecil yang imut" },
  { id: "topi", nama: "Topi Laboratorium", harga: 35, tipe: "aksesori", slot: "kepala", emoji: "🎓", deskripsi: "Topi peneliti muda" },
  { id: "kacamata", nama: "Kacamata 3D", harga: 40, tipe: "aksesori", slot: "wajah", emoji: "🕶️", deskripsi: "Terlihat pintar dan keren" },
  { id: "jaket", nama: "Jaket Lab", harga: 50, tipe: "aksesori", slot: "badan", emoji: "🥼", deskripsi: "Jas lab mini berwarna putih" },
  { id: "mahkota", nama: "Mahkota Emas", harga: 60, tipe: "aksesori", slot: "kepala", emoji: "👑", deskripsi: "Untuk petualang sejati" },
];

export const getItem = (id: string) => PET_ITEMS.find((i) => i.id === id);
