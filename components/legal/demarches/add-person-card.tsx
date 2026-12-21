"use client";

import { useState, useTransition, type FormEvent } from "react";

import { PersonCard } from "@/components/legal/sons/person-card";
import { PersonPickerField } from "@/components/network/person-picker-field";
import { OptionSelect } from "@/components/projects/option-select";
import { Button } from "@/components/ui/button";
import { FormDialog } from "@/components/ui/form-dialog";
import { toast } from "@/components/ui/toast";
import { legal } from "@/lib/i18n/fr/legal";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import { legalForms } from "@/lib/i18n/fr/legal-forms";
import {
  addLegalProjectContact,
  listLegalContactOptions,
  type LegalContactOption,
} from "@/lib/legal/project-contacts/actions";

const fr = { legal, legalDemarches, legalForms };

/**
 * « Ajouter une personne » at the foot of « Accords » (audit du Juridique du
 * 04/12/2026, lot 3: « Ajouter un intervenant » came back): someone who works
 * on the project without a credit — a studio, a lawyer — picked in the Réseau
 * (or added there on the spot, never a name alone), their role pre-filled
 * from their roles in the Réseau, correctable. Saved, their démarche joins
 * the plan and their card is in « Accords » (fiche, then agreement).
 */
export function AddPersonCard({ projectId }: { projectId: string }) {
  const t = fr.legal.projectContacts;
  const c = fr.legalDemarches.cards;
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const [role, setRole] = useState("other");
  const [error, setError] = useState<string | null>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    // A contact created from the picker submits its own form (in a modal),
    // which bubbles here through the portal: not this form's submit.
    if (event.target !== event.currentTarget) return;
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const contactId = String(data.get("contactId") ?? "");
    if (!contactId) {
      setError(t.contactRequired);
      form.querySelector<HTMLInputElement>("input:not([type=hidden])")?.focus();
      return;
    }
    setError(null);
    start(async () => {
      const result = await addLegalProjectContact({
        projectId,
        contactId,
        role: String(data.get("role") ?? role),
      });
      if (!result.ok) return void toast.error(result.error);
      setOpen(false);
    });
  }

  return (
    <>
      <PersonCard
        name=""
        slot={c.addPerson}
        onClick={() => setOpen(true)}
        actionLabel={c.addPerson}
      />
      <FormDialog
        open={open}
        onOpenChange={setOpen}
        title={c.addPersonTitle}
        closeLabel={c.closeDialog}
      >
        <form noValidate className="flex flex-col gap-4" onSubmit={submit}>
          <PersonPickerField<LegalContactOption>
            refName="contactId"
            nameName="contactName"
            legend={t.contact}
            load={() => listLegalContactOptions(projectId)}
            defaultRef={null}
            defaultName={null}
            createRoles={[]}
            refOfContact={(id) => id}
            allowNameOnly={false}
            required
            onPick={(option) => option && setRole(option.role)}
            error={error ?? undefined}
          />
          <OptionSelect
            // Remounted on each suggestion: the picked person's role shows.
            key={role}
            name="role"
            label={t.role}
            items={fr.legalForms.roles}
            defaultValue={role}
            onValueChange={setRole}
            required
          />
          <div className="flex flex-wrap justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={() => setOpen(false)}
            >
              {c.cancel}
            </Button>
            <Button type="submit" disabled={pending} aria-busy={pending}>
              {pending ? t.pending : t.submit}
            </Button>
          </div>
        </form>
      </FormDialog>
    </>
  );
}
