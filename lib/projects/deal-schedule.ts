// The PDS MIC's retro-planning (Ibé 02/12/2026, docs/reunions/
// 2026-12-02-process-pds-mic.md), computed by code from the shoot's date,
// never stored (rule 6): the artists transmitted to the business manager at
// S-4, the accords at S-3, the contracts signed at S-1 — the last two moved
// by the project's owner (an offset in days, null = the default).
// Client-safe and import-free (scripts/deal-schedule.test.mjs runs it).

/** S-4: the list goes to the business manager. */
export const TRANSMIT_OFFSET_DAYS = 28;
/** S-3: the accords are due (projects.deals_due_offset_days when null). */
export const DEALS_DUE_OFFSET_DAYS = 21;
/** S-1: the contracts are signed (projects.contracts_due_offset_days). */
export const CONTRACTS_DUE_OFFSET_DAYS = 7;

export type DealScheduleInput = {
  // The shoot, "YYYY-MM-DD"; null: no retro-planning.
  shootOn: string | null;
  dealsOffset: number | null;
  contractsOffset: number | null;
};

export type DealSchedule = {
  shootOn: string;
  transmitBy: string;
  dealsDueOn: string;
  contractsDueOn: string;
};

const DAY = /^(\d{4})-(\d{2})-(\d{2})$/;

/** `day` moved by `days` (negative: before), "YYYY-MM-DD" in, out. */
export function shiftDay(day: string, days: number): string {
  const m = DAY.exec(day);
  if (!m) throw new Error(`shiftDay: not a day: ${day}`);
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Whole days from `from` to `to` (positive when `to` is later). */
export function daysBetween(from: string, to: string): number {
  const at = (day: string) => {
    const m = DAY.exec(day);
    if (!m) throw new Error(`daysBetween: not a day: ${day}`);
    return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  };
  return Math.round((at(to) - at(from)) / 86_400_000);
}

/** The project's deadlines; null without a shoot. */
export function dealScheduleOf(input: DealScheduleInput): DealSchedule | null {
  if (!input.shootOn || !DAY.test(input.shootOn)) return null;
  const shoot = input.shootOn;
  return {
    shootOn: shoot,
    transmitBy: shiftDay(shoot, -TRANSMIT_OFFSET_DAYS),
    dealsDueOn: shiftDay(shoot, -(input.dealsOffset ?? DEALS_DUE_OFFSET_DAYS)),
    contractsDueOn: shiftDay(
      shoot,
      -(input.contractsOffset ?? CONTRACTS_DUE_OFFSET_DAYS),
    ),
  };
}

/** The offset stored for a date chosen before the shoot: null when it is
 * the default (the default then follows a later change of rule). */
export function offsetOf(
  shootOn: string,
  day: string | null,
  fallback: number,
): number | null {
  if (!day) return null;
  const offset = daysBetween(day, shootOn);
  return offset === fallback ? null : offset;
}
