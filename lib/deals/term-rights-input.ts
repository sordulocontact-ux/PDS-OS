// « Droits d'auteur et édition de l'artiste » in its form (spec PDS of
// 15/12/2026, § 4): the fields as typed, the value they make, what is wrong
// with each field said in words, the rest to give computed by the code.
// Client-safe.

import {
  POINT,
  formatPoints,
  rightsRest,
  type RightsPublisherChoice,
  type RightsRole,
  type RightsStatus,
  type RightsValue,
} from "@/lib/deals/term-rights";
import { dealTerms } from "@/lib/i18n/fr/deal-terms";
import { exactShare, unitsOf } from "@/lib/legal/splits/shares";

const t = dealTerms.rights;

/** The form's fields: a share as typed, the publisher as chosen. */
export type RightsDraft = {
  role: RightsRole | null;
  creator: string;
  publisher: RightsPublisherChoice | null;
  // The other publisher, a person or a structure of the Réseau.
  contact: { id: string; name: string } | null;
  editorial: string;
  status: RightsStatus | null;
};

export type RightsField =
  | "role"
  | "creator"
  | "publisher"
  | "contact"
  | "editorial"
  | "status"
  | "rest";
export type RightsErrors = Partial<Record<RightsField, string>>;

/** The fields to start from: the value written (or PO's reading), else a
 * provisional position, everything to give. */
export function draftOf(value: RightsValue | null): RightsDraft {
  if (!value)
    return {
      role: null,
      creator: "",
      publisher: null,
      contact: null,
      editorial: "",
      status: "provisional",
    };
  const p = value.publisher;
  return {
    role: value.role,
    creator: value.creatorUnits ? exactShare(value.creatorUnits) : "",
    publisher: p.kind === "contact" ? "other" : p.kind,
    contact: p.kind === "contact" ? { id: p.contactId, name: p.name } : null,
    editorial: value.publisherUnits ? exactShare(value.publisherUnits) : "",
    status: value.status,
  };
}

// A share out of 100, two decimals at most (« 12,5 »); null when unreadable.
function pointsOf(text: string): number | null {
  const units = unitsOf(text);
  return units !== null && units % (POINT / 100) === 0 ? units : null;
}

/** The editorial share has its field: a publisher, or one to confirm. */
export const hasEditorial = (draft: RightsDraft) =>
  draft.publisher !== null && draft.publisher !== "none";

/** The shares typed so far, unreadable ones counting 0. */
const typed = (draft: RightsDraft) => ({
  creatorUnits: pointsOf(draft.creator),
  publisherUnits: hasEditorial(draft) ? pointsOf(draft.editorial) : null,
});

/** « Reste à attribuer », as the form shows it while typing. */
export const draftRest = (draft: RightsDraft) => rightsRest(typed(draft));

/** The value of the fields, or what is wrong with each one. */
export function rightsFromDraft(
  draft: RightsDraft,
): { value: RightsValue } | { errors: RightsErrors } {
  const errors: RightsErrors = {};
  const { creatorUnits, publisherUnits } = typed(draft);
  if (!draft.role) errors.role = t.errors.role;
  if (!draft.creator.trim()) errors.creator = t.errors.creator;
  else if (creatorUnits === null) errors.creator = t.errors.points;
  if (!draft.publisher) errors.publisher = t.errors.publisher;
  if (draft.publisher === "other" && !draft.contact)
    errors.contact = t.errors.contact;
  if (hasEditorial(draft) && draft.editorial.trim() && publisherUnits === null)
    errors.editorial = t.errors.points;
  if (!draft.status) errors.status = t.errors.status;
  const rest = rightsRest({ creatorUnits, publisherUnits });
  if (rest < 0) errors.rest = t.errors.over(formatPoints(-rest));
  if (Object.keys(errors).length > 0) return { errors };
  return {
    value: {
      role: draft.role as RightsRole,
      creatorUnits,
      publisher:
        draft.publisher === "other" && draft.contact
          ? {
              kind: "contact",
              contactId: draft.contact.id,
              name: draft.contact.name,
            }
          : { kind: draft.publisher as "none" | "pds" | "to_confirm" },
      publisherUnits,
      status: draft.status as RightsStatus,
    },
  };
}

/** Why the server refuses a value of the artist's rights, in words: more
 * than 100 points together (« 12,5 points de trop »), a share with more
 * than two decimals; null for any other reason. */
export function rightsRefusal(raw: unknown): string | null {
  if (typeof raw !== "object" || raw === null) return null;
  const { creatorUnits, publisherUnits } = raw as Record<string, unknown>;
  const shares = [creatorUnits, publisherUnits].filter(
    (u): u is number => typeof u === "number" && Number.isInteger(u),
  );
  if (shares.some((u) => u % (POINT / 100) !== 0)) return t.errors.points;
  const rest = rightsRest({
    creatorUnits: shares[0] ?? null,
    publisherUnits: shares[1] ?? null,
  });
  return rest < 0 ? t.errors.over(formatPoints(-rest)) : null;
}
