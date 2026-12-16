"use client";

import { IconXmark } from "nucleo-sharp-essential";
import { useState, useTransition } from "react";

import { IconArrowUpRight } from "@/components/icons";
import { AddToListForm } from "@/components/network/lists/add-to-list-form";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FormDialog } from "@/components/ui/form-dialog";
import { useRowSelection } from "@/components/ui/row-selection";
import { SelectionBar } from "@/components/ui/selection-bar";
import { toast } from "@/components/ui/toast";
import { dialogs } from "@/lib/i18n/fr/dialogs";
import { networkLists } from "@/lib/i18n/fr/network-lists";
import { removeContactsFromNetworkList } from "@/lib/network/list-people-actions";
import type { NetworkListOption } from "@/lib/network/lists-types";

const fr = { networkLists, dialogs };

type Open = "none" | "move" | "remove";

/**
 * The bar of a list's ticked people (Sacha, 09/12/2026): « Déplacer » sends
 * them to another list, existing or new, with their follow-up; « Retirer de
 * la liste » takes them out of this one, once confirmed (their follow-up
 * here is lost). The selection is let go once done.
 */
export function ListSelectionBar({
  listId,
  lists,
}: {
  listId: string;
  // The lists the viewer keeps up, this one among them.
  lists: NetworkListOption[];
}) {
  const t = fr.networkLists;
  const { selected, clear } = useRowSelection();
  const [open, setOpen] = useState<Open>("none");
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const count = selected.length;

  function remove() {
    setError(null);
    startTransition(async () => {
      const result = await removeContactsFromNetworkList({
        listId,
        contactIds: selected.map((row) => row.id),
      });
      if (!result.ok) return setError(result.error);
      toast.success(result.notice ?? result.done ?? "");
      setOpen("none");
      clear();
    });
  }

  return (
    <>
      <SelectionBar paused={open !== "none"}>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => setOpen("move")}
        >
          <IconArrowUpRight aria-hidden data-icon="inline-start" />
          {t.move.button}
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => setOpen("remove")}
        >
          <IconXmark aria-hidden data-icon="inline-start" />
          {t.removePeople.button}
        </Button>
      </SelectionBar>

      <FormDialog
        size="compact"
        open={open === "move" && count > 0}
        onOpenChange={(next) => !next && setOpen("none")}
        title={t.move.title}
        closeLabel={fr.dialogs.close}
      >
        {open === "move" && (
          <AddToListForm
            lists={lists}
            people={selected.map((row) => ({ id: row.id, name: row.name }))}
            from={{ id: listId }}
            onCancel={() => setOpen("none")}
            onDone={() => {
              setOpen("none");
              clear();
            }}
          />
        )}
      </FormDialog>

      <ConfirmDialog
        open={open === "remove" && count > 0}
        onOpenChange={(next) => !next && !pending && setOpen("none")}
        title={t.removePeople.title(count)}
        description={t.removePeople.body}
        cancelLabel={t.removePeople.cancel}
        closeLabel={fr.dialogs.close}
        confirmLabel={t.removePeople.submit}
        pendingLabel={t.removePeople.pending}
        pending={pending}
        error={error}
        onConfirm={remove}
      />
    </>
  );
}
