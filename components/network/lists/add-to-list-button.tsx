"use client";

import { IconUnorderedList } from "nucleo-sharp-essential";
import { useState } from "react";

import { AddToListForm } from "@/components/network/lists/add-to-list-form";
import { Button } from "@/components/ui/button";
import { FormDialog } from "@/components/ui/form-dialog";
import { useRowSelection } from "@/components/ui/row-selection";
import { dialogs } from "@/lib/i18n/fr/dialogs";
import { networkLists } from "@/lib/i18n/fr/network-lists";
import type { NetworkListOption } from "@/lib/network/lists-types";

const fr = { networkLists, dialogs };

/**
 * « Ajouter à une liste », in the Réseau's selection bar (Ibé, 18/11/2026:
 * « je clique sur les 3 et je fais créer une nouvelle liste »): the people
 * ticked go to one of the viewer's lists or to a new one (its name, shared
 * or not), whose page then opens. The selection is let go once added.
 */
export function AddToListButton({ lists }: { lists: NetworkListOption[] }) {
  const t = fr.networkLists.addTo;
  const { selected, clear } = useRowSelection();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        onClick={() => setOpen(true)}
      >
        <IconUnorderedList aria-hidden data-icon="inline-start" />
        {t.button}
      </Button>
      <FormDialog
        size="compact"
        open={open}
        onOpenChange={setOpen}
        title={t.title(selected.length)}
        description={t.description}
        closeLabel={fr.dialogs.close}
      >
        {open && (
          <AddToListForm
            lists={lists}
            contactIds={selected.map((row) => row.id)}
            onCancel={() => setOpen(false)}
            onDone={() => {
              setOpen(false);
              clear();
            }}
          />
        )}
      </FormDialog>
    </>
  );
}
