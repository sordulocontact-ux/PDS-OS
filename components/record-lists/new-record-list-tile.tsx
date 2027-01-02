"use client";

import { IconPlus } from "nucleo-sharp-essential";
import { useState } from "react";

import { NewRecordListForm } from "@/components/record-lists/new-record-list-form";
import { newFolderTileClass } from "@/components/ui/folder-tile";
import { FormDialog } from "@/components/ui/form-dialog";
import { dialogs } from "@/lib/i18n/fr/dialogs";
import { recordLists as t } from "@/lib/i18n/fr/record-lists";
import type { RecordListKind, RecordOption } from "@/lib/record-lists/types";

/** The dashed tile that ends the lists of a page. */
export function NewRecordListTile({
  kind,
  options,
}: {
  kind: RecordListKind;
  options: RecordOption[];
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className={newFolderTileClass}
        onClick={() => setOpen(true)}
      >
        <IconPlus aria-hidden className="size-4" />
        {t.form.button}
      </button>
      <FormDialog
        size="compact"
        open={open}
        onOpenChange={setOpen}
        title={t.form.title}
        closeLabel={dialogs.close}
      >
        {open && (
          <NewRecordListForm
            kind={kind}
            options={options}
            onDone={() => setOpen(false)}
          />
        )}
      </FormDialog>
    </>
  );
}
