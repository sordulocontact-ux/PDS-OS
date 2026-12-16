// « Droits d'auteur et édition de l'artiste », the term `songwriting_split`
// of a music deal (spec PDS of 15/12/2026, § 4, docs/reunions/): only the
// position of the deal's artist on the future work, never the whole split
// (the beatmaker and the other writers are often unknown at the deal). Its
// role, its share in PHONO points out of 100, its publisher and the
// editorial share, its own status. What is not given stays « Non attribué »,
// never PDS's nor the artist's; more than 100 points together is refused.
// The full split is made later in the Juridique (Répartition SACEM).
// Client-safe.

import { z } from "zod";

import { FULL } from "@/lib/legal/splits/units";

export const RIGHTS_ROLES = [
  "author",
  "composer",
  "author_composer",
  "arranger",
  "adapter",
  "to_confirm",
] as const;
export type RightsRole = (typeof RIGHTS_ROLES)[number];

export const RIGHTS_PUBLISHERS = [
  "none",
  "pds",
  "other",
  "to_confirm",
] as const;
export type RightsPublisherChoice = (typeof RIGHTS_PUBLISHERS)[number];

export const RIGHTS_STATUSES = [
  "provisional",
  "to_confirm",
  "validated",
] as const;
export type RightsStatus = (typeof RIGHTS_STATUSES)[number];

// A share in units (ten-thousandths of a point, as every split of PDS OS):
// two decimals at most (« 12,5 », « 33,33 »).
export const POINT = 10_000;
const CENT_OF_POINT = 100;
const share = z
  .number()
  .int()
  .positive()
  .max(FULL)
  .refine((units) => units % CENT_OF_POINT === 0);

const name = z.string().trim().min(1).max(200);

const shown = new Intl.NumberFormat("fr-FR", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

/** « 12,5 », a share in points out of 100. */
export const formatPoints = (units: number) => shown.format(units / POINT);

/** The artist's publisher: none, PDS, a person or a structure of the Réseau
 * (its id, its name kept beside it for a memo's photo), or to confirm. */
export const rightsPublisherSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("none") }),
  z.object({ kind: z.literal("pds") }),
  z.object({ kind: z.literal("contact"), contactId: z.uuid(), name }),
  z.object({ kind: z.literal("to_confirm") }),
]);
export type RightsPublisher = z.infer<typeof rightsPublisherSchema>;

/** Units given together (creator and editorial shares). */
export const rightsGiven = (value: {
  creatorUnits: number | null;
  publisherUnits: number | null;
}) => (value.creatorUnits ?? 0) + (value.publisherUnits ?? 0);

/** « Reste à attribuer », by the code: 100 points less the shares given
 * (negative: over 100). */
export const rightsRest = (value: {
  creatorUnits: number | null;
  publisherUnits: number | null;
}) => FULL - rightsGiven(value);

const shape = {
  role: z.enum(RIGHTS_ROLES),
  publisher: rightsPublisherSchema,
  status: z.enum(RIGHTS_STATUSES),
};

/** The value as it is written: the artist's share given, an editorial
 * share only with a publisher, 100 points at most together. */
export const rightsValue = z
  .object({
    ...shape,
    creatorUnits: share,
    publisherUnits: share.nullable(),
  })
  .refine(
    (v) => v.publisher.kind !== "none" || v.publisherUnits === null,
    "editorial share without a publisher",
  )
  .refine((v) => rightsRest(v) >= 0, "over 100 points");

// A share as it may be read back: PO read a figure with more decimals, a
// value written before 15/12/2026 (a split by role) had any share.
const anyShare = z.number().int().positive().max(FULL);

/** The value as it is read: written, PO's reading (the artist's share may
 * be unknown), or the split written before 15/12/2026, converted. */
export type RightsValue = {
  role: RightsRole;
  creatorUnits: number | null;
  publisher: RightsPublisher;
  publisherUnits: number | null;
  status: RightsStatus;
};

const current = z.object({
  ...shape,
  creatorUnits: anyShare.nullable(),
  publisherUnits: anyShare.nullable(),
});

// Before 15/12/2026 the term was the work's whole split, a line by party
// and role (lib/deals/term-shares.ts then), or by role alone (before
// 02/12/2026). Only the artist's position is kept: its creator line (the
// only line when no party was named), its publisher's line; the other
// writers' lines belong to the Juridique's split. Never a share moved.
const legacyParty = z
  .object({ kind: z.enum(["pds", "artist", "contact"]) })
  .loose()
  .nullable();
const legacyLine = z.object({
  party: legacyParty.optional(),
  role: z.enum([
    "author",
    "composer",
    "author_composer",
    "arranger",
    "publisher",
    "other",
  ]),
  units: anyShare,
});
const legacy = z
  .union([
    z.object({ shares: z.array(legacyLine).min(1).max(12) }),
    z
      .object({ entries: z.array(legacyLine).min(1).max(12) })
      .transform(({ entries }) => ({ shares: entries })),
  ])
  .transform(({ shares }): RightsValue => {
    const creators = shares.filter((s) => s.role !== "publisher");
    const artist =
      creators.find((s) => s.party?.kind === "artist") ??
      (creators.length === 1 && !shares.some((s) => s.party)
        ? creators[0]
        : null);
    const editor = shares.find((s) => s.role === "publisher") ?? null;
    const contact = z
      .object({ kind: z.literal("contact"), contactId: z.uuid(), name })
      .safeParse(editor?.party);
    return {
      role:
        artist && artist.role !== "other" && artist.role !== "publisher"
          ? artist.role
          : "to_confirm",
      creatorUnits: artist?.units ?? null,
      publisher: !editor
        ? { kind: "to_confirm" }
        : editor.party?.kind === "pds"
          ? { kind: "pds" }
          : contact.success
            ? contact.data
            : { kind: "to_confirm" },
      publisherUnits: editor?.units ?? null,
      status: "provisional",
    };
  });

export const rightsRead = z.union([current, legacy]);
