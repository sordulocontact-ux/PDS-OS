"use client";

import {
  FileImport,
  FileImportButton,
} from "@/components/catalog/files/file-import";
import { masterSource } from "@/lib/i18n/fr/master-source";

const fr = { masterSource };

/** « Importer une version »: another audio version of the title, next to
 * the one shown (manage_catalog). A title without audio has SourceStart
 * instead, its question then its import. */
export function SourceImport({
  organizationId,
  masterId,
}: {
  organizationId: string | null;
  masterId: string;
}) {
  if (!organizationId) return null;
  return (
    <div className="flex">
      <FileImport
        organizationId={organizationId}
        owner={{ kind: "master", id: masterId }}
        audio={{ defaultState: "demo" }}
      >
        <FileImportButton plain label={fr.masterSource.importVersion} />
      </FileImport>
    </div>
  );
}
