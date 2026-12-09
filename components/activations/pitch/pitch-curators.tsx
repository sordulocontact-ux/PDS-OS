"use client";

import { IconTrash } from "nucleo-sharp-essential";
import { useState, type FormEvent } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { PersonCard } from "@/components/legal/sons/person-card";
import { PersonPickerField } from "@/components/network/person-picker-field";
import { usePickerLoad } from "@/components/network/use-picker-load";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FactCards } from "@/components/ui/fact-card";
import { FormDialog } from "@/components/ui/form-dialog";
import { RowActions } from "@/components/ui/row-actions";
import { toast } from "@/components/ui/toast";
import { addTarget, setTargetOutcome } from "@/lib/activations/target-actions";
import { activationPitch } from "@/lib/i18n/fr/activation-pitch";
import { dialogs } from "@/lib/i18n/fr/dialogs";
import { listNetworkForRole } from "@/lib/network/role-people-actions";
import type { RankedPerson } from "@/lib/network/ranked-people";

const fr = { activationPitch, dialogs };

const t = fr.activationPitch.prepare;

/**
 * « Curateurs du Réseau » of the pitch (facultative): one card per curator
 * — chosen in the Réseau, never typed —, « Retirer » in its « ⋯ » while the
 * campaign is prepared, then « Ajouter un curateur ».
 */
export function PitchCurators({
  projectId,
  activationId,
  curators,
  editable,
}: {
  projectId: string;
  activationId: string;
  curators: { targetId: string; name: string; email: string | null }[];
  editable: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [contactId, setContactId] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const load = usePickerLoad(() => listNetworkForRole(["other"]));
  async function submit(event: FormEvent<HTMLFormElement>) {
    if (event.target !== event.currentTarget) return;
    event.preventDefault();
    if (!contactId) return setError(t.curatorMissing);
    setPending(true);
    const result = await addTarget({
      projectId,
      activationId,
      contactId,
      journalistId: null,
      priority: "normal",
      angle: "",
      justification: "",
      confirmedWarnings: [],
    });
    setPending(false);
    if (!result.ok) return setError(result.error);
    toast.success(t.curatorAdded);
    setOpen(false);
  }
  if (!editable && curators.length === 0) return null;
  return (
    <section className="flex flex-col gap-3">
      <h3 className="font-semibold">{t.curators}</h3>
      <FactCards>
        {curators.map((c) => (
          <PersonCard
            key={c.targetId}
            name={c.name}
            sub={c.email}
            aside={
              editable ? (
                <RowActions
                  label={c.name}
                  actions={[
                    {
                      key: "remove",
                      label: t.remove,
                      icon: IconTrash,
                      onSelect: () =>
                        void setTargetOutcome({
                          projectId,
                          targetId: c.targetId,
                          outcome: "cancelled",
                          reason: "",
                        }),
                    },
                  ]}
                />
              ) : undefined
            }
          />
        ))}
        {editable && (
          <PersonCard
            name=""
            slot={t.addCurator}
            onClick={() => {
              setError(null);
              setContactId(null);
              setOpen(true);
            }}
          />
        )}
      </FactCards>
      <FormDialog
        open={open}
        onOpenChange={setOpen}
        title={t.addCurator}
        closeLabel={fr.dialogs.close}
      >
        <form noValidate onSubmit={submit} className="flex flex-col gap-4">
          <PersonPickerField<RankedPerson>
            refName="contactId"
            nameName="contactName"
            legend={t.curator}
            load={load}
            defaultRef={null}
            defaultName={null}
            createRoles={["other"]}
            createKind="person"
            refOfContact={(id) => id}
            allowNameOnly={false}
            required
            onPick={(o) => setContactId(o?.id ?? null)}
          />
          {error && <FormMessage kind="error">{error}</FormMessage>}
          <DialogFormActions
            pending={pending}
            submitLabel={t.addCurator}
            onCancel={() => setOpen(false)}
          />
        </form>
      </FormDialog>
    </section>
  );
}
