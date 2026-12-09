"use client";

import { FieldError } from "@/components/auth/form-message";
import { PartyShareRow } from "@/components/deals/party-share-row";
import { ShareRangeFields } from "@/components/deals/share-range-fields";
import { ShareTotalBadge } from "@/components/deals/share-total-badge";
import { RequiredMark } from "@/components/ui/required-mark";
import {
  rangesOf,
  restOf,
  restText,
  type ObjectiveErrors,
  type ObjectiveInput,
} from "@/lib/deals/objective";
import { dealObjective } from "@/lib/i18n/fr/deal-objective";

const t = dealObjective;

/**
 * « Part du master * » of the objective, its total in a pill on the right
 * (updated while typing): PDS Records' range, each other party's with its
 * bin, then the artist's row with the rest, computed by the code. Its
 * errors below, one per refused row.
 */
export function ObjectiveShares({
  input,
  artist,
  errors,
  onChange,
}: {
  input: ObjectiveInput;
  artist: string;
  errors: ObjectiveErrors;
  onChange: (patch: Partial<ObjectiveInput>) => void;
}) {
  const ranges = rangesOf(input);
  const rest = ranges ? restOf(ranges) : null;
  const pad = input.parties.length > 0;
  const labels = (whose: string) => ({
    atLeast: t.fields.atLeast,
    atMost: t.fields.atMost,
    to: t.fields.to,
    whose,
  });
  const partyErrors = Object.entries(errors.parties ?? {}).map(([i, kind]) => {
    const name = input.parties[Number(i)]?.name ?? "";
    return `${name} : ${kind === "twice" ? t.errors.partyTwice : t.errors.partyRange}`;
  });
  return (
    <div
      role="group"
      aria-labelledby="objective-master"
      className="flex flex-col gap-2"
    >
      <div className="flex items-center justify-between gap-2">
        <span
          id="objective-master"
          className="text-[length:var(--type-body-sm)] leading-[var(--type-body-sm-lh)] text-[color:var(--text-secondary)]"
        >
          {t.fields.master}
          <RequiredMark announce />
        </span>
        <ShareTotalBadge
          complete={rest !== null}
          completeLabel={t.total.ok}
          incompleteLabel={t.total.todo}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <PartyShareRow
          name={t.pds}
          role={t.pdsRole}
          pad={pad}
          invalid={Boolean(errors.pds || errors.split)}
          share={
            <ShareRangeFields
              id="objective-pds"
              value={input.pds}
              onChange={(pds) => onChange({ pds })}
              invalid={Boolean(errors.pds || errors.split)}
              labels={labels(t.pds)}
            />
          }
        />
        {input.parties.map((party, i) => (
          <PartyShareRow
            key={party.contactId}
            name={party.name}
            role={party.role}
            invalid={Boolean(errors.parties?.[i])}
            onRemove={() =>
              onChange({ parties: input.parties.filter((_, j) => j !== i) })
            }
            removeLabel={t.removeParty(party.name)}
            share={
              <ShareRangeFields
                id={`objective-party-${i}`}
                value={party}
                onChange={(range) =>
                  onChange({
                    parties: input.parties.map((p, j) =>
                      j === i ? { ...p, ...range } : p,
                    ),
                  })
                }
                invalid={Boolean(errors.parties?.[i])}
                labels={labels(party.name)}
              />
            }
          />
        ))}
        <PartyShareRow
          name={artist}
          role={t.artistRole}
          pad={pad}
          share={
            <span
              aria-live="polite"
              className="text-[length:var(--type-body-sm)] text-[color:var(--text-secondary)]"
            >
              {restText(rest) ?? t.rest}
            </span>
          }
        />
      </div>
      <FieldError id="objective-pds-error">
        {errors.pds ? t.errors.pds : errors.split ? t.errors.over : undefined}
      </FieldError>
      {partyErrors.map((message, i) => (
        <FieldError key={message} id={`objective-party-error-${i}`}>
          {message}
        </FieldError>
      ))}
    </div>
  );
}
