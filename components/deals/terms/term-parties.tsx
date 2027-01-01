"use client";

import { IconXmark } from "nucleo-sharp-essential";

import { Field } from "@/components/auth/field";
import { SplitPartyButton } from "@/components/deals/split-party-button";
import type { TermControlProps } from "@/components/deals/terms/term-control";
import { useTermDraft } from "@/components/deals/terms/use-term-draft";
import { IconAction } from "@/components/ui/icon-action";
import {
  MIN_SHARES,
  partyKey,
  type PartiesValue,
} from "@/lib/deals/term-shares";
import {
  rowName,
  rowOf,
  rowsTotal,
  sharesFromRows,
  startRows,
  totalComplete,
  type ShareRow,
} from "@/lib/deals/term-split-input";
import { dealTerms } from "@/lib/i18n/fr/deal-terms";
import {
  FULL,
  exactShare,
  formatShare,
  unitsOf,
} from "@/lib/legal/splits/shares";
import { cn } from "@/lib/utils";

const t = dealTerms.split;

// A line by its party, so the field keeps the focus once it is saved.
const keyOf = (row: ShareRow) => (row.party ? partyKey(row.party) : row.id);

/**
 * A split as its shares side by side, each under its party's name: no frame
 * of their own (Sacha, 01/01/2027: the grey ground means « à confirmer »,
 * nothing else). Between two parties, a share typed gives the other its rest.
 * Saved once it makes 100 %; until then its total is said in red. « Ajouter
 * une partie » of the Réseau, each removable past two.
 */
export function TermParties({
  id,
  value,
  onChange,
  onIncomplete,
  invalid,
  describedBy,
  artist,
}: TermControlProps<PartiesValue> & { artist: string }) {
  const {
    draft: rows,
    setDraft,
    send,
  } = useTermDraft(value, (v) => startRows("parties", v, artist));
  const typed = rows.some((r) => r.share.trim() !== "");
  const complete = totalComplete(rows);
  const give = (next: ShareRow[]) => {
    const begun = next.some((r) => r.share.trim() !== "");
    const read = sharesFromRows("parties", next);
    const written = "value" in read ? (read.value as PartiesValue) : null;
    onIncomplete(begun && written === null);
    if (begun && written === null) return setDraft(next);
    send(next, written);
    onChange(written);
  };
  const type = (i: number, share: string) => {
    const units = unitsOf(share);
    setDraft(
      rows.map((r, j) =>
        j === i
          ? { ...r, share }
          : rows.length === 2 && units !== null && units <= FULL
            ? { ...r, share: exactShare(FULL - units) }
            : r,
      ),
    );
  };
  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-2 items-end gap-3 sm:grid-cols-3">
        {rows.map((row, i) => {
          const name = rowName(row);
          return (
            <div key={keyOf(row)} className="flex min-w-0 items-end gap-1">
              <div className="min-w-0 flex-1">
                <Field
                  id={i === 0 ? id : `${id}-${keyOf(row)}`}
                  name={`${id}-${keyOf(row)}`}
                  label={name}
                  inputMode="decimal"
                  autoComplete="off"
                  suffix="%"
                  value={row.share}
                  aria-invalid={invalid || undefined}
                  aria-describedby={describedBy}
                  onChange={(e) => type(i, e.target.value)}
                  onBlur={() => give(rows)}
                  onKeyDown={(e) => {
                    if (e.key !== "Enter") return;
                    e.preventDefault();
                    e.currentTarget.blur();
                  }}
                />
              </div>
              {rows.length > MIN_SHARES.parties && (
                <IconAction
                  label={t.remove(name)}
                  icon={IconXmark}
                  variant="ghost"
                  onClick={() => give(rows.filter((_, j) => j !== i))}
                />
              )}
            </div>
          );
        })}
        <div className="flex h-10 items-center">
          <SplitPartyButton
            artist={artist}
            taken={rows.flatMap((r) => (r.party ? [partyKey(r.party)] : []))}
            onPick={({ party, caption }) =>
              give([...rows, rowOf(party, caption)])
            }
          />
        </div>
      </div>
      <p
        aria-live="polite"
        className={cn(
          "text-caption text-error",
          (!typed || complete) && "sr-only",
        )}
      >
        {typed && !complete ? t.totalIs(formatShare(rowsTotal(rows))) : ""}
      </p>
    </div>
  );
}
