// Karakter aman untuk kode kelas: tanpa O, 0, I, 1 agar mudah diketik siswa
const SAFE_CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateClassCode(existingCodes: string[] = []): string {
  const existing = new Set(existingCodes.map((c) => c.toUpperCase()));
  for (let attempt = 0; attempt < 25; attempt++) {
    let suffix = "";
    for (let i = 0; i < 4; i++) {
      suffix += SAFE_CODE_CHARS[Math.floor(Math.random() * SAFE_CODE_CHARS.length)];
    }
    const candidate = `KMA-${suffix}`;
    if (!existing.has(candidate)) return candidate;
  }
  return `KMA-${Date.now().toString(36).toUpperCase().slice(-4)}`;
}

export function normalizeClassCode(raw: string): string {
  return raw.trim().toUpperCase();
}

export function validateClassCodeFormat(code: string): string | null {
  if (!code) return "Masukkan kode kelas.";
  if (!/^[A-Z0-9-]{4,16}$/.test(code)) {
    return "Format kode kelas 4–16 karakter (huruf, angka, atau tanda hubung).";
  }
  return null;
}
