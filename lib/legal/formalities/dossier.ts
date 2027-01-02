// What the pieces of the SACEM dossier share while it is filled
// (components/legal/formalities/dossier-form.tsx). Client-safe.

import type { DossierErrors } from "@/lib/legal/formalities/field-errors";
import type { Shared } from "@/lib/legal/formalities/phono-lines";
import type { FormalityView } from "@/lib/legal/formalities/types";

export type Dossier = {
  projectId: string;
  masterId: string;
  f: FormalityView;
  // Said in red once « Générer la version à signer » was tried.
  errors: DossierErrors | null;
  value: <T>(key: string, fallback: T) => T;
  text: (key: string) => string;
  set: (key: string, value: unknown) => void;
  editable: (key: string) => boolean;
  // « Repris de : … » behind the ⓘ of a value PDS OS took.
  source: (key: string) => string | null;
  shared: Shared;
  setShared: (next: Shared) => void;
};
