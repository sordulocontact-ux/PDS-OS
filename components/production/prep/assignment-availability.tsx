"use client";

import { useState } from "react";

import { ChipChoice } from "@/components/ui/chip-choice";
import { productionNeeds } from "@/lib/i18n/fr/production-needs";
import type { Availability } from "@/lib/production/sheet";

const fr = { productionNeeds };

const AVAILABILITIES = ["to_confirm", "available", "unavailable"] as const;

/** The availability a person sets (a row of segments in a modal) for whoever holds a position: never
 * confirmed by PO. */
export function AvailabilityChoices({
  name,
  defaultValue,
}: {
  name: string;
  defaultValue: Availability;
}) {
  const t = fr.productionNeeds.availability;
  const [value, setValue] = useState<Availability>(defaultValue);
  return (
    <ChipChoice
      name={name}
      legend={t.legend}
      options={AVAILABILITIES.map((v) => ({ value: v, label: t.values[v] }))}
      value={value}
      onChange={(next) => setValue(next ?? "to_confirm")}
    />
  );
}

/** Reads the availability a form sent; anything else stays « à confirmer ». */
export function availabilityOf(value: FormDataEntryValue | null): Availability {
  return value === "available" || value === "unavailable"
    ? value
    : "to_confirm";
}
