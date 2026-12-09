"use client";

import { useState, useTransition } from "react";

import {
  FileImport,
  useFileImportPick,
} from "@/components/catalog/files/file-import";
import { IconTrash } from "nucleo-sharp-essential";

import { IconRefresh } from "@/components/icons";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { RowActions } from "@/components/ui/row-actions";
import { toast } from "@/components/ui/toast";
import { deleteCatalogFile } from "@/lib/catalog/file-actions";
import type { AudioState } from "@/lib/catalog/title-rules";
import { dialogs } from "@/lib/i18n/fr/dialogs";
import { masterReceived } from "@/lib/i18n/fr/master-received";

const fr = { dialogs, masterReceived };

const t = fr.masterReceived.file;

/**
 * The « ⋯ » of an audio card (audit Master du 04/12/2026, M-G13: « Remplacer »
 * in outline beside « Supprimer » in text): « Remplacer le fichier » (a new
 * version of the file, its state asked again) and « Supprimer le fichier »
 * (confirmed; only while no step depends on it), for whoever writes the
 * Catalogue (`organizationId`). « Télécharger » is the player's.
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
        <FileMenu
          name={file.fileName}
          canDelete={!file.locked}
          onDelete={() => setDeleting(true)}
        />
      </FileImport>
      {!file.locked && (
        <>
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

/** The menu itself, inside FileImport (its picker). */
function FileMenu({
  name,
  canDelete,
  onDelete,
}: {
  name: string;
  canDelete: boolean;
  onDelete: () => void;
}) {
  const pick = useFileImportPick();
  return (
    <RowActions
      label={t.menu(name)}
      actions={[
        ...(pick
          ? [
              {
                key: "replace",
                label: t.replaceFile,
                icon: IconRefresh,
                onSelect: pick,
              },
            ]
          : []),
        ...(canDelete
          ? [
              {
                key: "delete",
                label: t.deleteFile,
                icon: IconTrash,
                onSelect: onDelete,
              },
            ]
          : []),
      ]}
    />
  );
}
