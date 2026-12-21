"use client";

import { FormMessage } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import { legalDocuments } from "@/lib/i18n/fr/legal-documents";
import { legalFormalities } from "@/lib/i18n/fr/legal-formalities";
import type { TitleFormality } from "@/lib/legal/formalities/types";
import { cn } from "@/lib/utils";

import { FutureSigners } from "./signatures-list";

const fr = { legalDocuments, legalFormalities };

type Formality = NonNullable<TitleFormality["formality"]>;

/**
 * The foot of the SACEM dossier (DossierForm): who will sign, read again
 * just before generating (Sacha, 10/11/2026); the refusal and its count;
 * « Générer la version à signer » and « Générer un brouillon »; where the
 * autosave stands.
 */
export function DossierFooter({
  f,
  refused,
  pending,
  autosave,
  onGenerate,
  onDraft,
}: {
  f: Formality;
  refused: string | null;
  pending: boolean;
  autosave: "idle" | "saving" | "saved" | "failed";
  onGenerate: () => void;
  onDraft: () => void;
}) {
  const t = fr.legalFormalities;
  const b = fr.legalDocuments.bulletin;
  return (
    // No rule above the buttons, no sentence under them (proto « Épurée
    // v3 », 21/12/2026): « Générer un brouillon » says what it is.
    <div className="flex flex-col gap-3 pt-4">
      {f.signatures.length === 0 && <FutureSigners f={f} />}
      {refused && <FormMessage kind="error">{refused}</FormMessage>}
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="outline" disabled={pending} onClick={onDraft}>
          {b.draft}
        </Button>
        <Button
          disabled={pending}
          aria-busy={pending || undefined}
          onClick={onGenerate}
        >
          {pending ? t.page.validating : b.generate}
        </Button>
      </div>
      {autosave !== "idle" && (
        <p
          role="status"
          className={cn(
            "text-caption",
            autosave === "failed"
              ? "text-[color:var(--tone-danger-fg)]"
              : "text-muted-foreground",
          )}
        >
          {t.page.autosave[autosave]}
        </p>
      )}
    </div>
  );
}
