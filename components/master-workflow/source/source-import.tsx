"use client";

import {
  FileImport,
  FileImportButton,
} from "@/components/catalog/files/file-import";
import { masterSource } from "@/lib/i18n/fr/master-source";

const fr = { masterSource };

/** « Importer une version »: another audio version of the title, next to
 * the one shown (manage_catalog). A title without audio has SourceStart
 * instead, its question then its import. `vocals`: the title waits for its
 * final vocals, the step's gesture (« Importer les voix définitives »). */
export function SourceImport({
  organizationId,
  masterId,
  vocals = false,
}: {
  organizationId: string | null;
  masterId: string;
  vocals?: boolean;
}) {
  if (!organizationId) return null;
  return (
    <div className="flex">
      <FileImport
        organizationId={organizationId}
        owner={{ kind: "master", id: masterId }}
        audio={{ defaultState: "demo" }}
      >
        {vocals ? (
          <FileImportButton label={fr.masterSource.importVocals} />
        ) : (
          <FileImportButton plain label={fr.masterSource.importVersion} />
        )}
      </FileImport>
    </div>
  );
}
