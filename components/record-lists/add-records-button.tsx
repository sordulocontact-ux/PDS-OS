"use client";

import { IconPlus } from "nucleo-sharp-essential";
import { useState } from "react";

import { FieldError, FormMessage } from "@/components/auth/form-message";
import { useListRecords } from "@/components/record-lists/use-list-records";

import { CheckList } from "@/components/ui/check-list";
import { DialogButton } from "@/components/ui/dialog-button";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { recordLists as t } from "@/lib/i18n/fr/record-lists";
import type {
  RecordList,
  RecordListKind,
  RecordOption,
} from "@/lib/record-lists/types";

/** « Ajouter des artistes » (sessions, deals) to the list open: ticked
 * several at once in the centred modal, added on its button (Sacha,
 * 31/12/2026). Those already in it are not offered. */
export function AddRecordsButton({
  kind,
  list,
  options,
}: {
  kind: RecordListKind;
  list: RecordList;
  options: RecordOption[];
}) {
  return (
    <DialogButton
      label={t.add.button(kind)}
      icon={IconPlus}
      variant="default"
      size="lg"
      compact
      title={t.add.title(list.name)}
    >
      {(close) => (
        <AddRecordsForm
          kind={kind}
          list={list}
          options={options}
          onDone={close}
        />
      )}
    </DialogButton>
  );
}

const ERROR_ID = "add-records-error";

function AddRecordsForm({
  kind,
  list,
  options,
  onDone,
}: {
  kind: RecordListKind;
  list: RecordList;
  options: RecordOption[];
  onDone: () => void;
}) {
  const [ids, setIds] = useState<string[]>([]);
  const [missing, setMissing] = useState(false);
  const { pending, error, add } = useListRecords(kind);
  const held = new Set(list.recordIds);
  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        setMissing(ids.length === 0);
        if (ids.length > 0) add(list.id, ids, onDone);
      }}
    >
      <div className="flex flex-col gap-1.5">
        <CheckList
          label={t.pick.search[kind]}
          noResult={t.pick.none}
          options={options.filter((o) => !held.has(o.id))}
          value={ids}
          onChange={(next) => {
            setIds(next);
            setMissing(false);
          }}
          invalid={missing}
          describedBy={missing ? ERROR_ID : undefined}
        />
        {missing && (
          <FieldError id={ERROR_ID}>{t.pick.required(kind)}</FieldError>
        )}
      </div>
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <DialogFormActions
        pending={pending}
        submitLabel={t.add.submit(kind, ids.length)}
        onCancel={onDone}
      />
    </form>
  );
}
