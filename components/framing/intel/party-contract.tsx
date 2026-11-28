"use client";

import { useState } from "react";

import { TextareaField } from "@/components/auth/textarea-field";
import { useFramingAction } from "@/components/framing/use-framing-action";
import { Button } from "@/components/ui/button";
import { ChoiceCards } from "@/components/ui/choice-cards";
import { toast } from "@/components/ui/toast";
import { decidePartyContract } from "@/lib/framing/actions/legal-parties";
import type { LegalPartyLine } from "@/lib/framing/legal-parties";
import { naturesFor, natureOf } from "@/lib/framing/legal-party-words";
import { framingIntel } from "@/lib/i18n/fr/framing-intel";
import {
  agreementNatureLabel,
  type AgreementNature,
} from "@/lib/legal/agreement-nature";
import { isOnlyPaid } from "@/lib/legal/contracts/no-deal";
import { legalContracts } from "@/lib/i18n/fr/legal-contracts";

const fr = { framingIntel, legalContracts };

type Choice = AgreementNature | "not_needed";

/**
 * « Quelle est la nature du contrat avec cet artiste ? » (PDS MIC 3, 02): the
 * natures shared with the Juridique (Licence du master, Coproduction,
 * Participation · featuring, Licence instrumentale for whoever composes,
 * Autre accord), or « Pas d'accord nécessaire » with why. PO's proposal is
 * tagged, never chosen for the person. A nature is saved at the click as
 * the Juridique's decision of the person; the document it calls for shows
 * under it, its object and what the Juridique checks in one line.
 */
export function PartyContract({
  projectId,
  line,
  canDecide,
  onSaved,
}: {
  projectId: string;
  line: LegalPartyLine;
  canDecide: boolean;
  onSaved: () => void;
}) {
  const t = fr.framingIntel.parties;
  const a = line.agreement;
  const saved: Choice | null =
    a.kind === "agreement"
      ? a.nature
      : a.kind === "not_needed"
        ? "not_needed"
        : null;
  const [choice, setChoice] = useState<Choice | null>(saved);
  const [reason, setReason] = useState(line.decision?.note ?? "");
  const [tried, setTried] = useState(false);
  const { pending, run } = useFramingAction();
  const locked = !canDecide || (a.kind === "agreement" && a.generated);

  const save = (next: Choice, why: string | null) =>
    run(
      () =>
        decidePartyContract(projectId, {
          key: line.key,
          decision: next === "not_needed" ? "not_needed" : "agreement",
          nature: next === "not_needed" ? null : next,
          reason: why,
        }),
      () => {
        toast.success(t.card.saved(line.name));
        setTried(false);
        onSaved();
      },
    );
  const pick = (next: Choice) => {
    setChoice(next);
    if (next !== "not_needed" && next !== saved) save(next, null);
  };
  const reasonError =
    tried && choice === "not_needed"
      ? !reason.trim()
        ? t.noteRequired
        : isOnlyPaid(reason)
          ? fr.legalContracts.agreements.plan.onlyPaid
          : undefined
      : undefined;

  const shown = choice && choice !== "not_needed" ? choice : natureOf(line);
  const document =
    choice === "not_needed" ? null : shown ? t.documents.natures[shown] : null;

  return (
    <div className="flex flex-col gap-4" aria-busy={pending || undefined}>
      {locked ? (
        <p className="text-caption text-[color:var(--text-secondary)]">
          {a.kind === "agreement" && a.generated
            ? t.card.generated
            : t.card.readOnly}
        </p>
      ) : (
        <ChoiceCards<Choice>
          name={`party-contract-${line.key}`}
          legend={t.card.legend}
          required
          variant="list"
          value={choice}
          disabled={pending}
          onChange={pick}
          choices={[
            ...naturesFor(line).map((nature) => ({
              value: nature,
              label: agreementNatureLabel(nature),
              hint: t.card.natureHints[nature],
              tag:
                nature === line.proposed
                  ? line.fromRule
                    ? t.card.fromRule
                    : t.card.proposed
                  : undefined,
            })),
            {
              value: "not_needed" as const,
              label: t.card.notNeeded,
              hint: t.card.notNeededHint,
            },
          ]}
        />
      )}
      {!locked && choice === "not_needed" && (
        <form
          className="flex flex-col gap-3"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            setTried(true);
            if (!reason.trim() || isOnlyPaid(reason)) return;
            save("not_needed", reason.trim());
          }}
        >
          <TextareaField
            name={`party-reason-${line.key}`}
            label={t.card.reasonLabel}
            hint={t.card.reasonHint}
            required
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            error={reasonError}
            rows={2}
            maxLength={500}
            autoFocus
          />
          <Button
            type="submit"
            size="sm"
            className="self-start"
            disabled={pending}
          >
            {t.saveReason}
          </Button>
        </form>
      )}
      {document && (
        <div className="flex flex-col gap-0.5 rounded-lg bg-[var(--surface-soft)] p-3">
          <span className="text-caption text-[color:var(--text-secondary)]">
            {t.documents.label}
          </span>
          <span className="text-body-md font-semibold">{document.title}</span>
          {document.clauses && (
            <span className="text-caption text-[color:var(--text-secondary)]">
              {document.clauses}
            </span>
          )}
          {shown === "instrumental_licence" && (
            <span className="text-caption text-[color:var(--text-secondary)]">
              {t.documents.splitApart}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
