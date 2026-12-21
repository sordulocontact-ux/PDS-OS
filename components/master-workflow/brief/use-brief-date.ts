"use client";

import { useState, useTransition } from "react";

import { toast } from "@/components/ui/toast";
import { masterBrief } from "@/lib/i18n/fr/master-brief";
import { saveBriefFact } from "@/lib/master-workflow/brief-fact-actions";
import type { BriefDate } from "@/lib/master-workflow/brief-types";

const fr = { masterBrief };

const t = fr.masterBrief;

/**
 * The gestures on one date of the Brief, saved at once: the day picked in
 * its calendar (or typed), back to the date the code proposes from the
 * master final (`null`). The order of the four dates is refused by the
 * server with its reason (`error`), and the field then shows the saved day
 * again. `day` is what the field shows: the day just picked until the Brief
 * holds it.
 */
export function useBriefDate(
  projectId: string,
  dateKey: BriefDate,
  value: string | null,
) {
  const [picked, setPicked] = useState<{
    base: string | null;
    day: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const save = (next: string | null) =>
    start(async () => {
      setError(null);
      const result = await saveBriefFact(projectId, { [dateKey]: next });
      if (!result.ok) {
        setPicked(null);
        return setError(result.error);
      }
      toast.success(t.cards.saved);
    });
  return {
    day: picked && picked.base === value ? picked.day : (value ?? ""),
    error,
    pending,
    // A day typed or picked; an emptied field is not a date (nothing saved).
    change: (day: string) => {
      if (!day || day === value) return;
      setPicked({ base: value, day });
      save(day);
    },
    backToProposed: () => {
      setPicked(null);
      save(null);
    },
  };
}
