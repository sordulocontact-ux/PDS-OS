// The Brief's fields as anchors (FactRow `id`): « À décider » and a refused
// « Enregistrer le Brief » open the field itself and focus it (goToField),
// never its section only (audit of 29/11/2026). Client-safe.

import type { BriefDate } from "@/lib/master-workflow/brief-types";

export const BRIEF_FIELDS = {
  mix: "brief-field-mix",
  mastering: "brief-field-mastering",
  direction: "brief-field-direction",
} as const;

/** A date of the Brief's « Dates » section. */
export const briefDateField = (key: BriefDate) => `brief-field-${key}`;
