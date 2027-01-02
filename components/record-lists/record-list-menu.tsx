"use client";

import {
  IconLock,
  IconPenWriting2,
  IconTrash,
  IconUsers2,
} from "nucleo-sharp-essential";
import { useState } from "react";

import { FormMessage } from "@/components/auth/form-message";
import {
  ListNameField,
  readListName,
} from "@/components/record-lists/list-name-field";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FormDialog } from "@/components/ui/form-dialog";
import { RowActions } from "@/components/ui/row-actions";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { dialogs } from "@/lib/i18n/fr/dialogs";
import { recordLists } from "@/lib/i18n/fr/record-lists";
import { deleteRecordList, updateRecordList } from "@/lib/record-lists/actions";
import type { RecordList, RecordListKind } from "@/lib/record-lists/types";

const t = recordLists.menu;

/** « ⋯ » of the list open, for its author: rename, share or keep, delete. */
export function RecordListMenu({
  kind,
  list,
}: {
  kind: RecordListKind;
  list: RecordList;
}) {
  const [open, setOpen] = useState<"rename" | "delete" | null>(null);
  const [missing, setMissing] = useState(false);
  const close = () => setOpen(null);
  const renaming = useWriteSubmit(close, t.renamed);
  const sharing = useWriteSubmit(undefined, t.shared);
  const deleting = useWriteSubmit(close, t.deleted);
  if (!list.mine) return null;
  return (
    <>
      <RowActions
        label={t.label(list.name)}
        size="icon-lg"
        actions={[
          {
            key: "rename",
            label: t.rename,
            icon: IconPenWriting2,
            onSelect: () => setOpen("rename"),
          },
          {
            key: "share",
            label: list.shared ? t.unshare : t.share,
            icon: list.shared ? IconLock : IconUsers2,
            onSelect: () =>
              sharing.run(
                () =>
                  updateRecordList({
                    kind,
                    listId: list.id,
                    shared: !list.shared,
                  }),
                list.shared ? t.unshared : t.shared,
              ),
          },
          {
            key: "delete",
            label: t.delete,
            icon: IconTrash,
            onSelect: () => setOpen("delete"),
          },
        ]}
      />
      <FormDialog
        size="compact"
        open={open === "rename"}
        onOpenChange={(next) => !next && close()}
        title={t.renameTitle}
        closeLabel={dialogs.close}
      >
        {open === "rename" && (
          <form
            noValidate
            className="flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              const name = readListName(event.currentTarget);
              setMissing(!name);
              if (name)
                renaming.run(() =>
                  updateRecordList({ kind, listId: list.id, name }),
                );
            }}
          >
            <ListNameField
              missing={missing}
              onFilled={() => setMissing(false)}
              defaultValue={list.name}
            />
            {renaming.error && (
              <FormMessage kind="error">{renaming.error}</FormMessage>
            )}
            <DialogFormActions
              pending={renaming.pending}
              submitLabel={t.save}
              onCancel={close}
            />
          </form>
        )}
      </FormDialog>
      <ConfirmDialog
        open={open === "delete"}
        onOpenChange={(next) => !next && !deleting.pending && close()}
        title={t.deleteTitle(list.name)}
        description={t.deleteBody[kind]}
        cancelLabel={t.cancel}
        closeLabel={dialogs.close}
        confirmLabel={t.delete}
        pendingLabel={t.deleting}
        pending={deleting.pending}
        error={deleting.error}
        destructive
        onConfirm={() =>
          // Success goes back to the folders (deleteRecordList).
          deleting.run(() => deleteRecordList({ kind, listId: list.id }))
        }
      />
    </>
  );
}
