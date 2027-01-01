"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { AgreementLine } from "@/components/legal/sons/agreement-line";
import { cardId, focusFirstMissing } from "@/components/legal/sons/focus";
import { ProjectRules } from "@/components/legal/sons/project-rules";
import { SonGroup } from "@/components/legal/sons/son-group";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { routes } from "@/lib/auth/redirects";
import { legalCollective } from "@/lib/i18n/fr/legal-collective";
import { confirmSonsDossier } from "@/lib/legal/confirmation/sons-actions";
import { prepareSonsDossier } from "@/lib/legal/confirmation/sons-prepare-actions";
import type { SlotChoice } from "@/lib/legal/confirmation/sons";
import { firstCards, slotErrors } from "@/lib/legal/confirmation/sons-slots";
import type { SonsConfirmation } from "@/lib/legal/confirmation/sons-queries";

const fr = { legalCollective };

/**
 * The Confirmation of the Dossier (proto « Confirmer le dossier », Sacha
 * 01/01/2027; a project of its own too): it decides every contract, once.
 * Each son or title with its cover and a line per person with the agreement
 * planned; only the exceptions are chosen, in the menu on their line
 * (AgreementLine), once for a person on several sons; a collective's main
 * artist is said once, in the project's rules, a project of its own's has a
 * line like anyone else. Nothing is decided before « Confirmer le
 * dossier »: it confirms it, generates the plan (Ibé, 30/11/2026) and comes
 * back to the Juridique's entry (a collective: its list with its banner; no
 * son is opened for the person, VISION-UX § 3, 28/11/2026).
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
  const [tried, setTried] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startConfirm] = useTransition();
  const all = slotErrors(view.cards, choices);
  const missing = Object.keys(all).length;
  const first = firstCards(view.cards);

  const submit = () => {
    setTried(true);
    setMessage(null);
    if (missing > 0) return focusFirstMissing();
    startConfirm(async () => {
      try {
        // A project of its own's main artist into the legal file first, in
        // its own request: the plan then holds their contract.
        const prepared = await prepareSonsDossier({ projectId, choices });
        if (!prepared.ok) return setMessage(prepared.error);
        const result = await confirmSonsDossier({ projectId, choices });
        if (!result.ok) return setMessage(result.error);
      } catch {
        // The network failed: what was chosen stays on screen.
        return setMessage(t.failed);
      }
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
          {card.lines.map((line) => {
            const chosenOn = first.get(line.personKey);
            return (
              <AgreementLine
                key={line.personKey}
                id={cardId(
                  "sons-accord",
                  card.masterId ?? "projet",
                  line.personKey,
                )}
                line={line}
                choosable={view.editable}
                canAddToNetwork={view.canAddToNetwork}
                choice={choices[line.personKey]}
                sameAs={chosenOn && chosenOn !== card ? chosenOn.label : null}
                error={tried ? all[line.personKey] : undefined}
                onChange={(choice) =>
                  setChoices((now) => ({ ...now, [line.personKey]: choice }))
                }
              />
            );
          })}
        </SonGroup>
      ))}
      <ProjectRules projectId={projectId} view={view} />
      {view.editable && (
        <div className="flex flex-col gap-2">
          {/* Counted again at each choice: gone once nothing is missing. */}
          <FormMessage kind="error">
            {tried && missing > 0 ? t.missing(missing) : message}
          </FormMessage>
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
