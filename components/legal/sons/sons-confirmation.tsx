"use client";

import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useState, useTransition } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { AgreementCard } from "@/components/legal/sons/agreement-card";
import {
  cardId,
  focusCard,
  focusFirstMissing,
} from "@/components/legal/sons/focus";
import { ProjectRules } from "@/components/legal/sons/project-rules";
import { SonGroup } from "@/components/legal/sons/son-group";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { routes } from "@/lib/auth/redirects";
import { legalCollective } from "@/lib/i18n/fr/legal-collective";
import { confirmSonsDossier } from "@/lib/legal/confirmation/sons-actions";
import { prepareSonsDossier } from "@/lib/legal/confirmation/sons-prepare-actions";
import type { SlotChoice } from "@/lib/legal/confirmation/sons";
import { slotErrors, slotsOf } from "@/lib/legal/confirmation/sons-slots";
import type { SonsConfirmation } from "@/lib/legal/confirmation/sons-queries";

const fr = { legalCollective };

// The card open: its son (null: « Projet ») and its person, and what was
// chosen before it opened (« Annuler » puts it back).
type Open = {
  masterId: string | null;
  personKey: string;
  before: SlotChoice | undefined;
};
const idOf = (masterId: string | null, personKey: string) =>
  cardId("sons-accord", masterId ?? "projet", personKey);

/**
 * The Confirmation of the Dossier (proto « Cartes », Sacha 04/12/2026; a
 * project of its own too): it decides every contract, once. Each son or
 * title with its cover and a card per person with the agreement planned;
 * only the exceptions are chosen, on the card opened (AgreementCard); a
 * collective's main artist is said once, in the project's rules, a project
 * of its own's has a card like anyone else. « Confirmer le dossier »
 * confirms it, generates the plan (Ibé, 30/11/2026) and comes back to the
 * Juridique's entry (a collective: its list with its banner; no son is
 * opened for the person, VISION-UX § 3, 28/11/2026).
 */
export function SonsConfirmationView({
  projectId,
  view,
}: {
  projectId: string;
  view: SonsConfirmation;
}) {
  const t = fr.legalCollective.confirmation;
  const router = useRouter();
  const [choices, setChoices] = useState<Record<string, SlotChoice>>({});
  const [open, setOpen] = useState<Open | null>(null);
  const [tried, setTried] = useState(false);
  // The card whose « Enregistrer » was tried: only its error shows before
  // the dossier is sent.
  const [checked, setChecked] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startConfirm] = useTransition();
  const all = slotErrors(view.cards, choices);
  const errors = tried
    ? all
    : checked && all[checked]
      ? { [checked]: all[checked] }
      : {};
  const slots = new Set(slotsOf(view.cards).map(([key]) => key));

  const setChoice = (key: string, choice: SlotChoice | undefined) =>
    setChoices((now) => {
      const next = { ...now };
      if (choice) next[key] = choice;
      else delete next[key];
      return next;
    });
  // « Annuler » or Échap: what was chosen before, the focus on the card.
  const cancel = () => {
    if (!open) return;
    setChoice(open.personKey, open.before);
    setOpen(null);
    focusCard(idOf(open.masterId, open.personKey));
  };
  const onEscape = useEffectEvent(cancel);
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onEscape();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const openCard = (masterId: string | null, personKey: string) => {
    if (open) cancel();
    setOpen({ masterId, personKey, before: choices[personKey] });
    focusCard(idOf(masterId, personKey), true);
  };
  // « Enregistrer »: closed once chosen (and « Pas d'accord » said why),
  // else what it lacks shows on the card at once.
  const save = () => {
    if (!open) return;
    if (all[open.personKey]) return setChecked(open.personKey);
    setOpen(null);
    focusCard(idOf(open.masterId, open.personKey));
  };

  const submit = () => {
    setTried(true);
    setMessage(null);
    const found = Object.keys(all);
    if (found.length > 0) {
      setMessage(t.missing(found.length));
      focusFirstMissing();
      return;
    }
    startConfirm(async () => {
      // A project of its own's main artist into the legal file first, in
      // its own request: the plan then holds their contract.
      const prepared = await prepareSonsDossier({ projectId, choices });
      if (!prepared.ok) return setMessage(prepared.error);
      const result = await confirmSonsDossier({ projectId, choices });
      if (!result.ok) return setMessage(result.error);
      toast.success(fr.legalCollective.steps.confirmation.summary);
      router.push(`${routes.projectLegal(projectId)}?dossier=confirme`);
    });
  };

  // Before the questions are answered, the step is locked: nothing to show.
  if (view.open) return null;
  return (
    <div className="flex min-w-0 flex-col gap-8">
      {view.cards.map((card) => (
        <SonGroup
          key={card.masterId ?? "project"}
          label={card.label}
          coverUrl={card.masterId ? card.coverUrl : undefined}
          guests={card.guests}
          lines
        >
          {card.lines.map((line) => (
            <AgreementCard
              key={line.personKey}
              id={idOf(card.masterId, line.personKey)}
              line={line}
              choosable={
                view.editable &&
                (slots.has(line.personKey) || line.state.kind === "network")
              }
              canAddToNetwork={view.canAddToNetwork}
              choice={choices[line.personKey]}
              error={errors[line.personKey]}
              open={
                open?.masterId === card.masterId &&
                open.personKey === line.personKey
              }
              onOpen={() => openCard(card.masterId, line.personKey)}
              onChange={(choice) => setChoice(line.personKey, choice)}
              onCancel={cancel}
              onSave={save}
            />
          ))}
        </SonGroup>
      ))}
      <ProjectRules projectId={projectId} view={view} />
      {view.editable && (
        <div className="flex flex-col gap-2">
          <FormMessage kind="error">{message}</FormMessage>
          <Button
            type="button"
            className="self-start"
            disabled={pending}
            aria-busy={pending || undefined}
            onClick={submit}
          >
            {pending ? t.confirming : t.submit}
          </Button>
        </div>
      )}
    </div>
  );
}
