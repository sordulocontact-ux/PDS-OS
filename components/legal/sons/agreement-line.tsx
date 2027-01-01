"use client";

import { TextareaField } from "@/components/auth/textarea-field";
import { AgreementNetworkLine } from "@/components/legal/sons/agreement-network-line";
import { PersonLine } from "@/components/legal/sons/person-line";
import { OptionSelect } from "@/components/projects/option-select";
import { legalCollective } from "@/lib/i18n/fr/legal-collective";
import {
  SLOT_NO_AGREEMENT,
  SLOT_OPTIONS,
  type SlotChoice,
  type SonLine,
} from "@/lib/legal/confirmation/sons";

const fr = { legalCollective };
const t = fr.legalCollective.confirmation;

const items = Object.fromEntries(
  SLOT_OPTIONS.map((option) => [
    option,
    option === SLOT_NO_AGREEMENT ? t.noAgreement : t.natures[option],
  ]),
);

const small = (text: string | null | undefined) =>
  text ? (
    <span className="text-caption break-words text-[color:var(--text-secondary)]">
      {text}
    </span>
  ) : null;

/** What the menu says, as a choice; the reason already typed is kept when
 * « Pas d'accord nécessaire » is chosen again. */
function choiceOf(value: string, now: SlotChoice | undefined): SlotChoice {
  const nature = SLOT_OPTIONS.find((option) => option === value);
  if (!nature || nature === SLOT_NO_AGREEMENT)
    return {
      decision: "not_needed",
      reason: now?.decision === "not_needed" ? now.reason : "",
    };
  return { decision: "agreement", nature };
}

/**
 * A person of a son at the Confirmation (proto « Confirmer le dossier »,
 * Sacha 01/01/2027: « Formulaire »): their line with their role and, on the
 * right, the agreement planned (decided, or settled by the project's rule).
 * An exception (`choosable`) has its menu there, nothing to open nor to
 * save; « Pas d'accord nécessaire » asks why under the line (never without
 * its reason). `sameAs`: the son where this same person is already chosen,
 * once for all their sons. Read only, an exception still to choose says
 * « À choisir ». A project of its own's main artist not in the Réseau yet is
 * to add there first (AgreementNetworkLine, `canAddToNetwork`). `error`:
 * from the first try only.
 */
export function AgreementLine({
  id,
  line,
  choosable,
  choice,
  sameAs,
  error,
  onChange,
  canAddToNetwork = false,
}: {
  id: string;
  line: SonLine;
  choosable: boolean;
  choice: SlotChoice | undefined;
  sameAs: string | null;
  error: string | undefined;
  onChange: (choice: SlotChoice) => void;
  canAddToNetwork?: boolean;
}) {
  const sub = line.role || null;
  const { state } = line;
  if (state.kind === "network")
    return (
      <AgreementNetworkLine
        id={id}
        name={line.name}
        sub={sub}
        artistId={state.artistId}
        canAdd={choosable && canAddToNetwork}
        error={error}
      />
    );
  if (state.kind !== "choose")
    return (
      <PersonLine
        id={id}
        name={line.name}
        sub={sub}
        value={state.text}
        note={state.kind === "decided" ? small(state.note) : null}
      />
    );
  if (!choosable || sameAs)
    return (
      <PersonLine
        id={id}
        name={line.name}
        sub={sub}
        text={
          !choice
            ? t.slot
            : choice.decision === "agreement"
              ? t.natures[choice.nature]
              : t.noAgreement
        }
        note={small(sameAs && t.sameAs(sameAs))}
      />
    );
  const reason = choice?.decision === "not_needed" ? choice.reason : null;
  return (
    <PersonLine
      id={id}
      name={line.name}
      sub={sub}
      control={
        <OptionSelect
          id={`${id}-agreement`}
          name={`${id}-agreement`}
          label={t.slotLabel(line.name)}
          hideLabel
          required
          placeholder={t.pick}
          items={items}
          error={reason === null ? error : undefined}
          onValueChange={(value) => onChange(choiceOf(value, choice))}
        />
      }
      below={
        reason !== null && (
          <TextareaField
            id={`${id}-reason`}
            name={`${id}-reason`}
            label={t.reason}
            required
            rows={2}
            maxLength={500}
            placeholder={t.reasonExample}
            value={reason}
            error={error}
            onChange={(event) =>
              onChange({ decision: "not_needed", reason: event.target.value })
            }
          />
        )
      }
    />
  );
}
