"use client";

import { Field } from "@/components/auth/field";
import { FieldError } from "@/components/auth/form-message";
import { PartyShareRow } from "@/components/deals/party-share-row";
import { ShareTotalBadge } from "@/components/deals/share-total-badge";
import { SplitPartyButton } from "@/components/deals/split-party-button";
import { OptionSelect } from "@/components/projects/option-select";
import { RequiredMark } from "@/components/ui/required-mark";
import {
  rowName,
  rowOf,
  rowsTotal,
  totalComplete,
  type ShareRow,
  type SplitFormat,
} from "@/lib/deals/term-split-input";
import { MIN_SHARES, partyKey } from "@/lib/deals/term-shares";
import { dealTerms } from "@/lib/i18n/fr/deal-terms";
import { legalSplits } from "@/lib/i18n/fr/legal-splits";
import { formatShare } from "@/lib/legal/splits/shares";

const fr = { dealTerms, legalSplits };
const t = fr.dealTerms;

/**
 * A split in its form (proto « Parcours d'un deal » v5, fiche `term`):
 * « Répartition * » and its total in a pill (« ✓ 100 % » in green, else the
 * total so far), one line a party on a soft ground — its picture, its name
 * and what it is, its role in a songwriting split, its share —, a bin when
 * more lines than needed, « + Ajouter une partie », then what is wrong in
 * red after a try. Controlled: the form holds the lines.
 */
export function TermSplitFields({
  id,
  format,
  rows,
  onChange,
  artist,
  error,
}: {
  id: string;
  format: SplitFormat;
  rows: ShareRow[];
  onChange: (rows: ShareRow[]) => void;
  // The deal's artist, a party to pick.
  artist: string;
  error?: string;
}) {
  const taken = rows.flatMap((r) => (r.party ? [partyKey(r.party)] : []));
  const removable = rows.length > MIN_SHARES[format];
  const set = (i: number, patch: Partial<ShareRow>) =>
    onChange(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  return (
    <div
      role="group"
      aria-labelledby={`${id}-label`}
      className="flex flex-col gap-2"
    >
      <div className="flex items-center justify-between gap-2">
        <span
          id={`${id}-label`}
          className="text-[length:var(--type-body-sm)] leading-[var(--type-body-sm-lh)] text-[color:var(--text-secondary)]"
        >
          {t.split.label}
          <RequiredMark announce />
        </span>
        <ShareTotalBadge
          complete={totalComplete(rows)}
          completeLabel={t.split.total.ok}
          incompleteLabel={t.split.total.todo(formatShare(rowsTotal(rows)))}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        {rows.map((row, i) => {
          const name = rowName(row);
          return (
            <PartyShareRow
              key={row.id}
              name={name}
              role={row.caption}
              invalid={Boolean(error)}
              pad={removable}
              onRemove={
                removable || !row.party
                  ? () => onChange(rows.filter((_, j) => j !== i))
                  : undefined
              }
              removeLabel={t.split.remove(name)}
              share={
                <>
                  {!row.party && (
                    <SplitPartyButton
                      artist={artist}
                      taken={taken}
                      label={t.split.choose}
                      title={t.split.choose}
                      onPick={({ party, caption }) =>
                        set(i, { party, caption })
                      }
                    />
                  )}
                  {format === "split" && (
                    <span className="w-44">
                      <OptionSelect
                        id={`${id}-${row.id}-role`}
                        name={`${id}-${row.id}-role`}
                        label={t.split.role(name)}
                        hideLabel
                        items={fr.legalSplits.roles}
                        defaultValue={row.role}
                        onValueChange={(role) =>
                          set(i, { role: role as ShareRow["role"] })
                        }
                      />
                    </span>
                  )}
                  <span className="w-[5.5rem] shrink-0">
                    <Field
                      id={`${id}-${row.id}-share`}
                      name={`${id}-${row.id}-share`}
                      label={t.split.share(name)}
                      hideLabel
                      inputMode="decimal"
                      autoComplete="off"
                      suffix="%"
                      value={row.share}
                      aria-invalid={error ? true : undefined}
                      onChange={(e) => set(i, { share: e.target.value })}
                    />
                  </span>
                </>
              }
            />
          );
        })}
      </div>
      <div className="self-start">
        <SplitPartyButton
          artist={artist}
          taken={taken}
          onPick={({ party, caption }) =>
            onChange([
              ...rows,
              {
                ...rowOf(party, caption),
                role: format === "split" ? "author_composer" : null,
              },
            ])
          }
        />
      </div>
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </div>
  );
}
