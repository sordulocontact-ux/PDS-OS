"use client";

import { IconUnorderedList, IconXmark } from "nucleo-sharp-essential";
import { useState, type ReactNode } from "react";

import { AddToRecordListForm } from "@/components/record-lists/add-to-record-list-form";
import { useListRecords } from "@/components/record-lists/use-list-records";
import { Button } from "@/components/ui/button";
import { FormDialog } from "@/components/ui/form-dialog";
import { RowSelection, useRowSelection } from "@/components/ui/row-selection";
import { SelectionBar } from "@/components/ui/selection-bar";
import { dialogs } from "@/lib/i18n/fr/dialogs";
import { recordLists as t } from "@/lib/i18n/fr/record-lists";
import type { RecordList, RecordListKind } from "@/lib/record-lists/types";

/** What the tables of a page with lists are given. */
export type TableLists = {
  kind: RecordListKind;
  lists: RecordList[];
  // The list open: its rows can be taken out of it.
  current: RecordList | null;
};

/** « Ajouter à une liste » and, in a list, « Retirer de la liste », on the
 * rows ticked. */
export function ListSelectionGestures({
  kind,
  lists,
  current,
  onOpenChange,
}: TableLists & { onOpenChange?: (open: boolean) => void }) {
  const { selected, clear } = useRowSelection();
  const [open, setOpen] = useState(false);
  const { pending, remove } = useListRecords(kind);
  const show = (next: boolean) => {
    setOpen(next);
    onOpenChange?.(next);
  };
  const done = () => {
    show(false);
    clear();
  };
  const ids = selected.map((row) => row.id);
  return (
    <>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        onClick={() => show(true)}
      >
        <IconUnorderedList aria-hidden data-icon="inline-start" />
        {t.addTo.button}
      </Button>
      {current && (
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={pending}
          onClick={() => remove(current.id, ids, clear)}
        >
          <IconXmark aria-hidden data-icon="inline-start" />
          {t.remove.button}
        </Button>
      )}
      <FormDialog
        size="compact"
        open={open}
        onOpenChange={show}
        title={t.addTo.title(kind, ids.length)}
        closeLabel={dialogs.close}
      >
        {open && (
          <AddToRecordListForm
            kind={kind}
            lists={lists.filter((l) => l.id !== current?.id)}
            recordIds={ids}
            onCancel={() => show(false)}
            onDone={done}
          />
        )}
      </FormDialog>
    </>
  );
}

/** A table whose rows are ticked for the lists alone (sessions, deals). */
export function ListSelection({
  children,
  ...lists
}: TableLists & { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <RowSelection>
      {children}
      <SelectionBar paused={open}>
        <ListSelectionGestures {...lists} onOpenChange={setOpen} />
      </SelectionBar>
    </RowSelection>
  );
}
