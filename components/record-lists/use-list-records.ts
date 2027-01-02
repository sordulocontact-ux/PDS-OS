"use client";

import { useState, useTransition } from "react";

import { toast } from "@/components/ui/toast";
import { recordLists as t } from "@/lib/i18n/fr/record-lists";
import {
  addToRecordList,
  removeFromRecordList,
} from "@/lib/record-lists/actions";
import type { RecordListKind } from "@/lib/record-lists/types";

/** Adds records to a list or takes them out, each with « Annuler » in its
 * toast; an error stays with the form (`error`). */
export function useListRecords(kind: RecordListKind) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  // Back as it was: the reverse gesture on the same records.
  const undo = (
    task: () => Promise<{ ok: true } | { ok: false; error: string }>,
  ) => ({
    label: t.undo,
    onClick: () =>
      startTransition(async () => {
        const result = await task();
        if (!result.ok) toast.error(result.error);
      }),
  });

  function add(listId: string, recordIds: string[], onDone: () => void) {
    setError(null);
    startTransition(async () => {
      const result = await addToRecordList({ kind, listId, recordIds });
      if (!result.ok) return setError(result.error);
      const { added } = result;
      toast.success(t.add.done(kind, added.length), {
        action:
          added.length > 0
            ? undo(() =>
                removeFromRecordList({ kind, listId, recordIds: added }),
              )
            : undefined,
      });
      onDone();
    });
  }

  function remove(listId: string, recordIds: string[], onDone: () => void) {
    startTransition(async () => {
      const result = await removeFromRecordList({ kind, listId, recordIds });
      if (!result.ok) return void toast.error(result.error);
      toast.success(t.remove.done(kind, recordIds.length), {
        action: undo(() => addToRecordList({ kind, listId, recordIds })),
      });
      onDone();
    });
  }

  return { pending, error, add, remove };
}
