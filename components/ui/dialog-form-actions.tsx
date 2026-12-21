"use client";

import { Button } from "@/components/ui/button";
import { dialogs } from "@/lib/i18n/fr/dialogs";

const fr = { dialogs };

/** The app's order of a form's foot (Sacha, 17/12/2026, as macOS and the
 * web Midday follows: the gesture that concludes where the reading ends):
 * « Annuler » then the main button, on the right; stacked on a phone, the
 * main one on top. The one place a dialog form lays out its buttons
 * (docs/DESIGN.md « Ordre des boutons »). `secondary`: another way to
 * answer, in outline between them (« Déplacer sur ce titre » beside
 * « L'inviter aussi »). */
export function DialogFormActions({
  pending,
  submitLabel,
  pendingLabel,
  onCancel,
  cancelLabel,
  secondary,
}: {
  pending: boolean;
  submitLabel: string;
  // While pending, instead of « Enregistrement… » (« Envoi 2/3… »).
  pendingLabel?: string;
  onCancel: () => void;
  // Instead of « Annuler », for a question (« Non merci »).
  cancelLabel?: string;
  secondary?: { label: string; onClick: () => void };
}) {
  const t = fr.dialogs;
  return (
    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
      {/* The cancel is the outlined secondary; it drops to ghost only beside
          another outlined button (docs/DESIGN.md « Bouton secondaire »). */}
      <Button
        type="button"
        variant={secondary ? "ghost" : "outline"}
        size="lg"
        onClick={onCancel}
      >
        {cancelLabel ?? t.cancel}
      </Button>
      {secondary && (
        <Button
          type="button"
          variant="outline"
          size="lg"
          disabled={pending}
          onClick={secondary.onClick}
        >
          {secondary.label}
        </Button>
      )}
      <Button
        type="submit"
        size="lg"
        disabled={pending}
        aria-busy={pending || undefined}
      >
        {pending ? (pendingLabel ?? t.saving) : submitLabel}
      </Button>
    </div>
  );
}
