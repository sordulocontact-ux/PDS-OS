"use client";

import { useState, useTransition } from "react";

import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import type { ArtistContact } from "@/lib/catalog/contacts";
import { deleteContact } from "@/lib/catalog/profile-actions";
import { catalog } from "@/lib/i18n/fr/catalog";

const fr = { catalog };

// Confirms a definitive deletion; stays open with the error if it fails.
export function DeleteContactDialog({
  artistId,
  contact,
  onClose,
}: {
  artistId: string;
  contact: ArtistContact | null;
  onClose: () => void;
}) {
  const t = fr.catalog.contacts;
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function close() {
    setError(null);
    onClose();
  }

  function confirm() {
    if (!contact) return;
    startTransition(async () => {
      const result = await deleteContact({ artistId, contactId: contact.id });
      if (result.ok) close();
      else setError(result.error);
    });
  }

  return (
    <ConfirmDialog
      open={contact !== null}
      onOpenChange={(open) => !open && close()}
      title={t.confirmTitle}
      description={contact ? t.confirmBody(contact.name) : ""}
      cancelLabel={t.form.cancel}
      closeLabel={t.form.close}
      confirmLabel={t.confirm}
      pendingLabel={t.deleting}
      pending={pending}
      destructive
      error={error}
      onConfirm={confirm}
    />
  );
}
