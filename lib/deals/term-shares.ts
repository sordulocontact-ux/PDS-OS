// A split negotiated in a deal, one line a named party (Ibé, réunion du
// 30/11/2026: « 50 % du master, ça ne veut rien dire, il faudrait dire pour
// qui »): PDS Records itself, the deal's artist, or a person or a structure
// of the Réseau (its id, never a free name; its name kept beside it so a
// memo's photo still reads it). Exactly 100 %, no rest left implicit. The
// master's share names parties only; the songwriting split also gives each
// line its role (the Juridique's roles). Client-safe.

import { z } from "zod";

import { FULL, SPLIT_ROLES, type SplitRole } from "@/lib/legal/splits/shares";

const name = z.string().trim().min(1).max(200);

export const termPartySchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("pds") }),
  z.object({ kind: z.literal("artist"), name }),
  z.object({ kind: z.literal("contact"), contactId: z.uuid(), name }),
]);
export type TermParty = z.infer<typeof termPartySchema>;

/** One party once: PDS, the artist, or a contact by its id. */
export const partyKey = (party: TermParty) =>
  party.kind === "contact" ? party.contactId : party.kind;

// A share of a written split: more than 0, at most 100 %.
const units = z.number().int().positive().max(FULL);
// No split of a deal has more lines than that.
export const MAX_SHARES = 12;

/** What is wrong with a split, for its form and its action (null: none). */
export type SharesProblem =
  | { kind: "few"; min: number }
  | { kind: "party" }
  | { kind: "role" }
  | { kind: "share" }
  | { kind: "twice" }
  | { kind: "missing"; units: number }
  | { kind: "over"; units: number };

/** A split as the database will keep it: at least `min` lines, each party
 * named and once, each share given, exactly 100 % together. */
export function sharesProblem(
  shares: readonly { party: TermParty | null; units: number | null }[],
  min: number,
): SharesProblem | null {
  if (shares.length < min) return { kind: "few", min };
  if (shares.some((s) => s.party === null)) return { kind: "party" };
  if (shares.some((s) => s.units === null || s.units <= 0))
    return { kind: "share" };
  const keys = shares.map((s) => partyKey(s.party as TermParty));
  if (new Set(keys).size !== keys.length) return { kind: "twice" };
  const total = shares.reduce((sum, s) => sum + (s.units ?? 0), 0);
  if (total < FULL) return { kind: "missing", units: FULL - total };
  if (total > FULL) return { kind: "over", units: total - FULL };
  return null;
}

// The fewest lines: the master is shared (PDS and at least one other); a
// songwriting split may name its only writer.
export const MIN_SHARES = { parties: 2, split: 1 } as const;

const holds =
  (min: number) => (shares: { party: TermParty; units: number }[]) =>
    sharesProblem(shares, min) === null;

/** The written values: every line named, exactly 100 %. */
export const partiesValue = z.object({
  shares: z
    .array(z.object({ party: termPartySchema, units }))
    .max(MAX_SHARES)
    .refine(holds(MIN_SHARES.parties)),
});
export const splitValue = z.object({
  shares: z
    .array(
      z.object({ party: termPartySchema, role: z.enum(SPLIT_ROLES), units }),
    )
    .max(MAX_SHARES)
    .refine(holds(MIN_SHARES.split)),
});

// Read back: a split PO read in a call may name only some parties (« on
// garde 60 % du master »), and the values written before 02/12/2026 named
// none: the master's share was one figure, PDS's (the objective compared it
// to PDS's range), the songwriting split a share by role (its party
// unknown, null). Never completed by the code.
const readShare = z.object({
  party: termPartySchema.nullable(),
  units,
});
const anyShares = <T extends z.ZodType>(line: T) =>
  z.array(line).min(1).max(MAX_SHARES);

export const partiesRead = z.union([
  z.object({ shares: anyShares(readShare) }),
  z.object({ units }).transform(({ units }) => ({
    shares: [{ party: { kind: "pds" } as TermParty | null, units }],
  })),
]);
export const splitRead = z.union([
  z.object({
    shares: anyShares(readShare.extend({ role: z.enum(SPLIT_ROLES) })),
  }),
  z
    .object({
      entries: anyShares(z.object({ role: z.enum(SPLIT_ROLES), units })),
    })
    .transform(({ entries }) => ({
      shares: entries.map((e) => ({ ...e, party: null })),
    })),
]);

export type PartiesValue = z.output<typeof partiesRead>;
export type SplitValue = z.output<typeof splitRead>;
export type TermShare = {
  party: TermParty | null;
  role?: SplitRole;
  units: number;
};

/** PDS's share of the master, for the objective and the Excel recap. */
export function pdsUnitsOf(value: PartiesValue): number | null {
  return value.shares.find((s) => s.party?.kind === "pds")?.units ?? null;
}
