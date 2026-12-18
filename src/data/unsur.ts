import unsurJson from "./unsur.json";

export type Kategori =
  | "Logam alkali"
  | "Logam alkali tanah"
  | "Logam transisi"
  | "Lantanida"
  | "Aktinida"
  | "Logam lainnya"
  | "Metaloid"
  | "Nonlogam"
  | "Halogen"
  | "Gas mulia";

export interface Unsur {
  z: number;
  sym: string;
  nama: string;
  massa: number;
  row: number;
  col: number;
  period: number;
  golongan: string;
  kat: Kategori;
}

function pos(z: number): [number, number] {
  if (z === 1) return [1, 1];
  if (z === 2) return [1, 18];
  if (z <= 4) return [2, z - 2];
  if (z <= 10) return [2, z + 8];
  if (z <= 12) return [3, z - 10];
  if (z <= 18) return [3, z];
  if (z <= 36) return [4, z - 18];
  if (z <= 54) return [5, z - 36];
  if (z <= 56) return [6, z - 54];
  if (z <= 70) return [9, z - 54];
  if (z <= 86) return [6, z - 68];
  if (z <= 88) return [7, z - 86];
  if (z <= 102) return [10, z - 86];
  return [7, z - 100];
}

const GOL = ["IA", "IIA", "IIIB", "IVB", "VB", "VIB", "VIIB", "VIIIB", "VIIIB", "VIIIB", "IB", "IIB", "IIIA", "IVA", "VA", "VIA", "VIIA", "VIIIA"];
const METALOID = [5, 14, 32, 33, 51, 52];
const NONLOGAM = [1, 6, 7, 8, 15, 16, 34];

function period(z: number) {
  return z <= 2 ? 1 : z <= 10 ? 2 : z <= 18 ? 3 : z <= 36 ? 4 : z <= 54 ? 5 : z <= 86 ? 6 : 7;
}

function kategori(z: number, col: number): Kategori {
  if ((z >= 57 && z <= 70)) return "Lantanida";
  if ((z >= 89 && z <= 102)) return "Aktinida";
  if (METALOID.includes(z)) return "Metaloid";
  if (NONLOGAM.includes(z)) return "Nonlogam";
  if (col === 18) return "Gas mulia";
  if (col === 17) return "Halogen";
  if (col === 1) return "Logam alkali";
  if (col === 2) return "Logam alkali tanah";
  if (col >= 3 && col <= 12) return "Logam transisi";
  return "Logam lainnya";
}

export const UNSUR: Unsur[] = (unsurJson as { z: number; sym: string; nama: string; massa: number }[]).map((item) => {
  const { z, sym, nama, massa } = item;
  const [row, col] = pos(z);
  const lantAkt = (z >= 57 && z <= 70) || (z >= 89 && z <= 102);
  return {
    z,
    sym,
    nama,
    massa,
    row,
    col,
    period: period(z),
    golongan: lantAkt ? "IIIB (" + (z < 80 ? "Lantanida" : "Aktinida") + ")" : GOL[col - 1],
    kat: kategori(z, col),
  };
});

export const getUnsur = (z: number) => UNSUR[z - 1];
export const bySym = (s: string) => UNSUR.find((u) => u.sym === s);

export const KAT_COLOR: Record<Kategori, string> = {
  "Logam alkali": "#FFD6D6",
  "Logam alkali tanah": "#FFE6BF",
  "Logam transisi": "#CFE6FF",
  Lantanida: "#E3D6FF",
  Aktinida: "#F4CDEB",
  "Logam lainnya": "#D8EEDD",
  Metaloid: "#C8F0E8",
  Nonlogam: "#FFF3B8",
  Halogen: "#FFD9A8",
  "Gas mulia": "#E4D2FF",
};

// ---------- Konfigurasi elektron ----------
const ORDER = ["1s", "2s", "2p", "3s", "3p", "4s", "3d", "4p", "5s", "4d", "5p", "6s", "4f", "5d", "6p", "7s", "5f", "6d", "7p"];
const CAP: Record<string, number> = { s: 2, p: 6, d: 10, f: 14 };
const OVERRIDE: Record<number, Record<string, number>> = {
  24: { "4s": 1, "3d": 5 },
  29: { "4s": 1, "3d": 10 },
  41: { "5s": 1, "4d": 4 },
  42: { "5s": 1, "4d": 5 },
  44: { "5s": 1, "4d": 7 },
  45: { "5s": 1, "4d": 8 },
  46: { "5s": 0, "4d": 10 },
  47: { "5s": 1, "4d": 10 },
  57: { "4f": 0, "5d": 1, "6s": 2 },
  58: { "4f": 1, "5d": 1, "6s": 2 },
  64: { "4f": 7, "5d": 1, "6s": 2 },
  78: { "4f": 14, "5d": 9, "6s": 1 },
  79: { "5d": 10, "6s": 1 },
  89: { "5f": 0, "6d": 1, "7s": 2 },
  90: { "5f": 0, "6d": 2, "7s": 2 },
  91: { "5f": 2, "6d": 1, "7s": 2 },
  92: { "5f": 3, "6d": 1, "7s": 2 },
  93: { "5f": 4, "6d": 1, "7s": 2 },
  96: { "5f": 7, "6d": 1, "7s": 2 },
};
export const EXCEPTIONS = Object.keys(OVERRIDE).map(Number);

export interface Sub {
  sub: string;
  e: number;
}

const sortSub = (a: Sub, b: Sub) => {
  const n = (s: string) => parseInt(s, 10);
  const l = (s: string) => "spdf".indexOf(s[1]);
  return n(a.sub) - n(b.sub) || l(a.sub) - l(b.sub);
};

export function configSub(z: number): Sub[] {
  let rest = z;
  const counts: Record<string, number> = {};
  for (const s of ORDER) {
    const put = Math.min(CAP[s[1]], rest);
    counts[s] = put;
    rest -= put;
  }
  const ov = OVERRIDE[z];
  if (ov) Object.assign(counts, ov);
  return Object.entries(counts)
    .filter(([, e]) => e > 0)
    .map(([sub, e]) => ({ sub, e }))
    .sort(sortSub);
}

const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
export const sup = (n: number | string) => String(n).replace(/\d/g, (d) => SUP[+d]);
const SUBS = "₀₁₂₃₄₅₆₇₈₉";
export const subs = (n: number | string) => String(n).replace(/\d/g, (d) => SUBS[+d]);

export function configText(z: number): string {
  return configSub(z)
    .map((s) => s.sub + sup(s.e))
    .join(" ");
}

const NOBLE: [number, string][] = [
  [86, "Rn"],
  [54, "Xe"],
  [36, "Kr"],
  [18, "Ar"],
  [10, "Ne"],
  [2, "He"],
];

export function configShort(z: number): string {
  const ng = NOBLE.find(([n]) => n < z);
  if (!ng) return configText(z);
  const core: Record<string, number> = {};
  configSub(ng[0]).forEach((s) => (core[s.sub] = s.e));
  const rest = configSub(z).filter((s) => core[s.sub] !== s.e);
  return `[${ng[1]}] ` + rest.map((s) => s.sub + sup(s.e)).join(" ");
}

// Konfigurasi per kulit (model Bohr / jumlah elektron per kulit utama)
export function shells(z: number): number[] {
  const out: number[] = [];
  configSub(z).forEach((s) => {
    const n = parseInt(s.sub, 10);
    out[n - 1] = (out[n - 1] || 0) + s.e;
  });
  return out.map((v) => v || 0);
}

export function valence(z: number): number {
  const sh = shells(z);
  return sh[sh.length - 1];
}

// Diagram orbital: kotak untuk satu subkulit dengan aturan Hund dan Pauli
export function orbitals(e: number, sub: string): { up: boolean; down: boolean }[] {
  const n = { s: 1, p: 3, d: 5, f: 7 }[sub[1] as "s"];
  const boxes = Array.from({ length: n }, () => ({ up: false, down: false }));
  let left = e;
  for (let i = 0; i < n && left > 0; i++, left--) boxes[i].up = true;
  for (let i = 0; i < n && left > 0; i++, left--) boxes[i].down = true;
  return boxes;
}

export function posisiSPU(z: number): { golongan: string; periode: number; alasan: string } {
  const u = getUnsur(z);
  const cfg = configSub(z);
  const maxN = Math.max(...cfg.map((s) => parseInt(s.sub, 10)));
  const last = cfg.filter((s) => parseInt(s.sub, 10) === maxN);
  const outer = last.map((s) => s.sub + sup(s.e)).join(" ");
  const blok = u.col <= 2 ? "s" : u.col >= 13 ? "p" : u.z >= 57 && u.z <= 70 ? "f" : u.z >= 89 && u.z <= 102 ? "f" : "d";
  const alasan =
    `Periode = kulit terluar (n = ${maxN}) → periode ${u.period}. ` +
    `Subkulit terluar: ${outer}. ` +
    (blok === "s"
      ? `Elektron terakhir mengisi subkulit s → golongan A (IA/IIA), elektron valensi = ${valence(z)}.`
      : blok === "p"
        ? `Elektron terakhir mengisi subkulit p → golongan A, elektron valensi = ${valence(z)} → golongan ${u.golongan}.`
        : blok === "d"
          ? `Elektron terakhir mengisi subkulit d → golongan B (unsur transisi) → golongan ${u.golongan}.`
          : `Elektron terakhir mengisi subkulit f → unsur transisi dalam (${u.golongan}).`);
  return { golongan: u.golongan, periode: u.period, alasan };
}

export const isotopName = (z: number, a: number) => `${getUnsur(z).nama}-${a}`;
export const massNumberDefault = (z: number) => Math.round(getUnsur(z).massa);
