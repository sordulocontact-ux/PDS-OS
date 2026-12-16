"use client";

import { useState } from "react";

import { FormMessage } from "@/components/auth/form-message";
import {
  ListLookField,
  lookFormData,
  lookValueOf,
} from "@/components/network/lists/list-look-field";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { networkFolders } from "@/lib/i18n/fr/network-folders";
import type { NetworkListLook } from "@/lib/network/list-look";
import { setNetworkListLook } from "@/lib/network/list-look-actions";

const fr = { networkFolders };

/** « Changer l'image » of a list, in the modal of its page's « ⋯ ». */
export function ListLookForm({
  listId,
  look,
  onDone,
}: {
  listId: string;
  look: NetworkListLook;
  onDone: () => void;
}) {
  const t = fr.networkFolders.look;
  const [value, setValue] = useState(() => lookValueOf(look));
  const { pending, error, run } = useWriteSubmit(onDone, t.done);
  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        run(() => setNetworkListLook(lookFormData(listId, value)));
      }}
    >
      <ListLookField
        value={value}
        onChange={setValue}
        currentImageUrl={look.imageUrl}
      />
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <DialogFormActions
        pending={pending}
        submitLabel={t.submit}
        onCancel={onDone}
      />
    </form>
  );
}
