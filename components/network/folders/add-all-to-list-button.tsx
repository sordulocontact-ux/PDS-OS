"use client";

import { IconUnorderedList } from "nucleo-sharp-essential";
import { useState } from "react";

import { AddToListForm } from "@/components/network/lists/add-to-list-form";
import { Button } from "@/components/ui/button";
import { FormDialog } from "@/components/ui/form-dialog";
import { dialogs } from "@/lib/i18n/fr/dialogs";
import { networkFolders } from "@/lib/i18n/fr/network-folders";
import { networkLists } from "@/lib/i18n/fr/network-lists";
import type { NetworkListOption } from "@/lib/network/lists-types";

const fr = { networkFolders, networkLists, dialogs };

/**
 * « Tout ajouter à une liste », in a category's header: the same dialog as
 * the ticked people's, with every contact of the category and its name
 * proposed for a new list, so a list is made without ticking line by line.
 */
export function AddAllToListButton({
  lists,
  contactIds,
  categoryName,
}: {
  lists: NetworkListOption[];
  contactIds: string[];
  categoryName: string;
}) {
  const t = fr.networkLists.addTo;
  const [open, setOpen] = useState(false);
  if (contactIds.length === 0) return null;
  return (
    <>
      <Button variant="outline" size="lg" onClick={() => setOpen(true)}>
        <IconUnorderedList aria-hidden data-icon="inline-start" />
        {fr.networkFolders.addAll}
      </Button>
      <FormDialog
        size="compact"
        open={open}
        onOpenChange={setOpen}
        title={t.title(contactIds.length)}
        description={t.description}
        closeLabel={fr.dialogs.close}
      >
        {open && (
          <AddToListForm
            lists={lists}
            contactIds={contactIds}
            defaultName={categoryName}
            onCancel={() => setOpen(false)}
            onDone={() => setOpen(false)}
          />
        )}
      </FormDialog>
    </>
  );
}
