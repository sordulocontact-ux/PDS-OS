"use client";

import { useRef, useState } from "react";

import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { marketingPlanche } from "@/lib/i18n/fr/marketing-planche";
import {
  addMarketingAction,
  removeAddedAction,
  type AddActionInput,
  type AddedRef,
} from "@/lib/marketing/actions/add";

const t = marketingPlanche.collective;

/** An action added from the Marketing page, then said beside the board's
 * title with « Annuler » for a while (as a move is). */
export function useAddAction(projectId: string) {
  const write = useWriteSubmit(undefined, "");
  const [added, setAdded] = useState<{ text: string; ref: AddedRef } | null>(
    null,
  );
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clear = () => {
    if (timer.current) clearTimeout(timer.current);
    setAdded(null);
    write.setError(null);
  };
  // `title`: the pushed title's name, null for the whole show.
  const add = (input: AddActionInput, title: string | null) => {
    clear();
    write.run(async () => {
      const result = await addMarketingAction(projectId, input);
      if (result.ok) {
        const text = title ? t.addedTo(input.name, title) : t.added(input.name);
        setAdded({ text, ref: result.ref });
        timer.current = setTimeout(() => setAdded(null), 8000);
      }
      return result;
    });
  };
  const undo = () => {
    if (!added) return;
    const { ref } = added;
    clear();
    write.run(() => removeAddedAction(projectId, ref));
  };
  return {
    pending: write.pending,
    error: write.error,
    notice: added?.text ?? null,
    add,
    undo,
    clear,
  };
}
