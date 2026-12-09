// A share counted in ten-thousandths of a percent (lib/legal/splits/shares.ts):
// no import, so node's tests (scripts/*.test.mjs) run it as is. Client-safe.

export const FULL = 1_000_000;

/** Units from a typed share (« 33,3334 », « 50 »), or null. */
export function unitsOf(text: string | number): number | null {
  const clean = String(text).trim().replace(",", ".").replace(/\s*%$/, "");
  const m = /^(\d{1,3})(?:\.(\d{1,4}))?$/.exec(clean);
  if (!m) return null;
  const units = Number(m[1]) * 10_000 + Number((m[2] ?? "").padEnd(4, "0"));
  return units > 0 && units <= FULL ? units : null;
}
