"use client";

import { useState } from "react";

import { ChipChoice } from "@/components/ui/chip-choice";
import { ARTIST_RELATIONS, type ArtistRelation } from "@/lib/catalog/types";
import { catalog } from "@/lib/i18n/fr/catalog";

const fr = { catalog };

// "Relation avec PDS" of an artist form: Signé or Collaboration, as two
// segments (the artist's page says the same fact). No default on creation:
// someone always decides.
export function ArtistRelationField({
  defaultValue,
  hint,
  error,
}: {
  defaultValue?: ArtistRelation | null;
  hint?: string;
  error?: string;
}) {
  const t = fr.catalog.relation;
  const [value, setValue] = useState<ArtistRelation | null>(
    defaultValue ?? null,
  );
  return (
    <ChipChoice
      name="relation"
      legend={t.legend}
      required
      hint={hint}
      options={ARTIST_RELATIONS.map((relation) => ({
        value: relation,
        label: t.labels[relation],
      }))}
      value={value}
      onChange={setValue}
      error={error}
    />
  );
}
