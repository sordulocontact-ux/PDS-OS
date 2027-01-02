"use client";

import { useState } from "react";

import { FieldError, FormMessage } from "@/components/auth/form-message";
import {
  ListNameField,
  readListName,
} from "@/components/record-lists/list-name-field";
import { useListRecords } from "@/components/record-lists/use-list-records";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";

import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { recordLists as t } from "@/lib/i18n/fr/record-lists";
import { createRecordList } from "@/lib/record-lists/actions";
import type { RecordList, RecordListKind } from "@/lib/record-lists/types";

const NEW = "new";
const ERROR_ID = "add-to-list-error";

/** The rows ticked sent to one of the lists, or to a new one named here;
 * the page stays. */
export function AddToRecordListForm({
  kind,
  lists,
  recordIds,
  onCancel,
  onDone,
}: {
  kind: RecordListKind;
  lists: RecordList[];
  recordIds: string[];
  onCancel: () => void;
  onDone: () => void;
}) {
  // No list yet: a new one, without asking.
  const [target, setTarget] = useState(lists.length === 0 ? NEW : "");
  const [missing, setMissing] = useState<"list" | "name" | null>(null);
  const adding = useListRecords(kind);
  const creating = useWriteSubmit(onDone, t.form.done);
  const error = adding.error ?? creating.error;
  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (!target) return setMissing("list");
        if (target !== NEW) return adding.add(target, recordIds, onDone);
        const name = readListName(event.currentTarget);
        setMissing(name ? null : "name");
        if (name)
          creating.run(() =>
            createRecordList({ kind, name, shared: false, recordIds }),
          );
      }}
    >
      {lists.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <div
            role="radiogroup"
            aria-label={t.addTo.label}
            aria-describedby={missing === "list" ? ERROR_ID : undefined}
            className="flex max-h-60 flex-col overflow-y-auto overscroll-contain rounded-lg border border-input p-1"
          >
            {[
              ...lists.map((l) => ({
                id: l.id,
                name: l.name,
                count: l.recordIds.length,
              })),
              { id: NEW, name: t.addTo.newList, count: null },
            ].map((option) => (
              <label
                key={option.id}
                className="flex min-h-10 cursor-pointer items-center gap-2.5 rounded-md px-2 hover:bg-[var(--control-bg-hover)]"
              >
                <input
                  type="radio"
                  name="list"
                  value={option.id}
                  checked={target === option.id}
                  onChange={() => {
                    setTarget(option.id);
                    setMissing(null);
                  }}
                  className="size-4 shrink-0 accent-[var(--selection)]"
                />
                <span className="min-w-0 flex-1 truncate" title={option.name}>
                  {option.name}
                </span>
                {option.count !== null && (
                  <span className="text-caption text-[color:var(--text-secondary)] tabular-nums">
                    {option.count}
                  </span>
                )}
              </label>
            ))}
          </div>
          {missing === "list" && (
            <FieldError id={ERROR_ID}>{t.addTo.required}</FieldError>
          )}
        </div>
      )}
      {target === NEW && (
        <ListNameField
          missing={missing === "name"}
          onFilled={() => setMissing(null)}
        />
      )}
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <DialogFormActions
        pending={adding.pending || creating.pending}
        submitLabel={t.addTo.submit}
        onCancel={onCancel}
      />
    </form>
  );
}
