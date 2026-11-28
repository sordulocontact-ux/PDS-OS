"use client";

import { useState, useTransition } from "react";

import {
  FileImport,
  FileImportButton,
} from "@/components/catalog/files/file-import";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { toast } from "@/components/ui/toast";
import { deleteCatalogFile } from "@/lib/catalog/file-actions";
import type { AudioState } from "@/lib/catalog/title-rules";
import { dialogs } from "@/lib/i18n/fr/dialogs";
import { masterReceived } from "@/lib/i18n/fr/master-received";

const fr = { dialogs, masterReceived };

const t = fr.masterReceived.file;

/**
 * « Remplacer » (a new version of the file, its state asked again) and
 * « Supprimer » (confirmed; shown only while no step depends on it), for
 * whoever writes the Catalogue (`organizationId`). « Télécharger » is the
 * player's.
 */
export function AudioFileActions({
  organizationId,
  masterId,
  file,
}: {
  organizationId: string;
  masterId: string;
  file: {
    id: string;
    fileName: string;
    audioState: AudioState;
    locked: boolean;
  };
}) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  return (
    <>
      <FileImport
        organizationId={organizationId}
        owner={{ kind: "master", id: masterId }}
        audio={{ defaultState: file.audioState, replacesId: file.id }}
      >
        <FileImportButton plain label={t.replace} />
      </FileImport>
      {!file.locked && (
        <>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setDeleting(true)}
          >
            {t.delete}
          </Button>
          <ConfirmDialog
            open={deleting}
            onOpenChange={(open) => {
              if (open) return;
              setError(null);
              setDeleting(false);
            }}
            title={t.deleteTitle(file.fileName)}
            description={t.deleteBody}
            cancelLabel={fr.dialogs.cancel}
            closeLabel={fr.dialogs.close}
            confirmLabel={t.delete}
            pendingLabel={t.deleting}
            pending={pending}
            destructive
            error={error}
            onConfirm={() =>
              startTransition(async () => {
                const result = await deleteCatalogFile({
                  owner: { kind: "master", id: masterId },
                  fileId: file.id,
                });
                if (!result.ok) return setError(result.error);
                setDeleting(false);
                toast.success(t.deleted);
              })
            }
          />
        </>
      )}
    </>
  );
}
