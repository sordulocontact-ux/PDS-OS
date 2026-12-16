// What a text field's history says to the conversation (proto
// brief-questions, version 13): understood by PO (a row from an exchange,
// notes, an import: said in the recap, never asked, even once corrected),
// its answer replaced by another (« modifié »), « Passer » recorded. Rows
// of field_values in the order written. Pure.

export type FieldHistoryRow = {
  field_key: string | null;
  value: unknown;
  status: string | null;
  source_type: string | null;
  created_at: string | null;
};

/** The day the conversation began (14/12/2026): a row set aside before it
 * comes from an older screen of the Cadrage (« Écarter », the dimensions'
 * « Passer »), never from this conversation. */
export const TALK_SINCE = "2026-12-14";

/** The marker « Passer » writes: `{ dismissed: true }` for a question of
 * the Cadrage (dismissQuestion), an empty text for a brief's text field
 * (passField). */
export type PassMarker = "dismissed" | "empty";

/**
 * « Passer », as the conversation records it: the latest row set aside
 * with the conversation's marker, written since the conversation exists.
 * An older rejection (an empty proposal refused, the old screens) makes no
 * « Je passe » nobody gave.
 */
export function isTalkPass(
  row: Pick<FieldHistoryRow, "status" | "value" | "created_at"> | undefined,
  marker: PassMarker,
): boolean {
  if (!row || row.status !== "rejected") return false;
  if ((row.created_at ?? "") < TALK_SINCE) return false;
  const v = row.value;
  if (marker === "empty") return v === "";
  return (
    typeof v === "object" &&
    v !== null &&
    (v as { dismissed?: unknown }).dismissed === true
  );
}

export function fieldHistory(
  rows: FieldHistoryRow[],
  key: string,
  proposed: boolean,
  marker: PassMarker,
) {
  const own = rows.filter((r) => r.field_key === key);
  const values = new Set(
    own
      .filter((r) => r.status !== "rejected")
      .map((r) => JSON.stringify(r.value)),
  );
  return {
    fromPo: proposed || own.some((r) => r.source_type !== "manual"),
    edited: values.size > 1,
    passed: isTalkPass(own.at(-1), marker),
  };
}

/**
 * Whether the answers' history holds a row the page's view does not show
 * yet (« Aube », 14/12/2026: PO's reading of the initial context, written
 * a few seconds after the Cadrage started in the same gesture, missing
 * from the step's kept view): for one of `keys`, the latest row written is
 * not the one the view reads as current. The page then reads the Brief
 * again, fresh.
 */
export function historyAhead(
  rows: Array<Pick<FieldHistoryRow, "field_key"> & { id: string }>,
  current: Array<{ field_key: string | null; id: string | null }>,
  keys: readonly string[],
): boolean {
  return keys.some((key) => {
    const last = rows.filter((r) => r.field_key === key).at(-1);
    if (!last) return false;
    return current.find((r) => r.field_key === key)?.id !== last.id;
  });
}
