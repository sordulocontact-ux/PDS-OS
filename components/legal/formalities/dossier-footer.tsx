"use client";

import { FormMessage } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { legalBulletin } from "@/lib/i18n/fr/legal-bulletin";
import { legalDocuments } from "@/lib/i18n/fr/legal-documents";
import { legalFormalities } from "@/lib/i18n/fr/legal-formalities";
import { cn } from "@/lib/utils";

const fr = { legalBulletin, legalDocuments, legalFormalities };

/**
 * The foot of the SACEM dossier: who will sign, read again just before
 * generating; the one confirmation of everything above; what is missing once
 * « Générer » was tried; where the autosave stands; « Annuler » while a
 * generated version is modified.
 */
export function DossierFooter({
  signers,
  checked,
  onCheck,
  tried,
  left,
  pending,
  autosave,
  onGenerate,
  onDraft,
  onCancel,
}: {
  signers: string[];
  checked: boolean;
  onCheck: (checked: boolean) => void;
  // « Générer la version à signer » was refused here.
  tried: boolean;
  left: number;
  pending: boolean;
  autosave: "idle" | "saving" | "saved" | "failed";
  onGenerate: () => void;
  onDraft: () => void;
  onCancel?: () => void;
}) {
  const t = fr.legalBulletin.foot;
  const unchecked = tried && !checked;
  return (
    <div className="flex flex-col gap-3 pt-2">
      <p className="text-sm">
        <span className="text-muted-foreground">{t.willSign}</span>{" "}
        {signers.join(", ") || t.nobody}
      </p>
      <div className="flex flex-col gap-1">
        <label className="flex w-fit cursor-pointer items-center gap-2.5 text-sm">
          <Checkbox
            size="md"
            checked={checked}
            aria-invalid={unchecked || undefined}
            aria-describedby={unchecked ? "bulletin-confirm-error" : undefined}
            onChange={(e) => onCheck(e.target.checked)}
          />
          {t.confirm}
        </label>
        {unchecked && (
          <p
            id="bulletin-confirm-error"
            className="text-caption font-medium text-error"
          >
            {t.confirmMissing}
          </p>
        )}
      </div>
      {tried && left > 0 && (
        <FormMessage kind="error">{t.missing(left)}</FormMessage>
      )}
      <div className="flex flex-wrap items-center justify-end gap-2">
        {autosave !== "idle" && (
          <span
            role="status"
            className={cn(
              "mr-auto text-caption",
              autosave === "failed"
                ? "text-[color:var(--tone-danger-fg)]"
                : "text-muted-foreground",
            )}
          >
            {fr.legalFormalities.page.autosave[autosave]}
          </span>
        )}
        {onCancel && (
          <Button variant="outline" disabled={pending} onClick={onCancel}>
            {t.cancel}
          </Button>
        )}
        {/* A draft saves the dossier: on a generated version, that alone
            would void its signatures. */}
        {!onCancel && (
          <Button variant="outline" disabled={pending} onClick={onDraft}>
            {t.draft}
          </Button>
        )}
        <Button
          disabled={pending}
          aria-busy={pending || undefined}
          onClick={onGenerate}
        >
          {pending
            ? fr.legalFormalities.page.validating
            : fr.legalDocuments.bulletin.generate}
        </Button>
      </div>
    </div>
  );
}
