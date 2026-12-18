/**
 * Sistem token animasi terpusat Atom Quest (Poin 2).
 * Seluruh durasi & kurva easing mengacu ke satu sumber kebenaran.
 */
export const MOTION = {
  duration: {
    micro: 180,
    ui: 250,
    page: 340,
    reveal: 420,
  },
  easing: {
    standard: "cubic-bezier(0.22, 1, 0.36, 1)",
    pop: "cubic-bezier(0.2, 1.4, 0.4, 1)",
  },
  staggerMs: 70,
} as const;
