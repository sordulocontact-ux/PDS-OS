"use client";

import {
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableHeader,
  DataTableLink,
  DataTableMedia,
  DataTableRow,
  EMPTY_CELL,
} from "@/components/ui/data-table";
import { StatusBadge } from "@/components/ui/status-badge";
import { legal } from "@/lib/i18n/fr/legal";
import { sacemKey } from "@/lib/legal/sacem-titles";
import type { TitleSynthesis } from "@/lib/legal/title-synthesis";
import { titleContractTone, titleSacemTone } from "@/lib/ui/state-tones";

const fr = { legal };

/** The title's contracts in one pill and one line: a contract still to
 * choose first, else how many are left to secure, else signed. */
function contractCell(title: TitleSynthesis) {
  const t = fr.legal.titles.contract;
  const toChoose = title.contracts.filter(
    (c) => c.status === "to_choose" || c.status === "to_confirm",
  );
  const pending = title.contracts.filter(
    (c) =>
      c.status !== "to_choose" &&
      c.status !== "to_confirm" &&
      c.status !== "not_needed" &&
      c.state !== "signed" &&
      c.state !== "ended",
  );
  const natures = [
    ...new Set(
      title.contracts.flatMap((c) => (c.nature ? [c.natureText] : [])),
    ),
  ].join(" + ");
  if (toChoose.length > 0)
    return {
      tone: titleContractTone.toChoose,
      label: t.toChoose,
      line: toChoose.map((c) => c.natureText ?? c.name).join(" · "),
    };
  if (pending.length > 0)
    return {
      tone: titleContractTone.pending,
      label: t.pending(pending.length),
      line: natures,
    };
  if (title.contracts.some((c) => c.state === "signed"))
    return { tone: titleContractTone.signed, label: t.signed, line: natures };
  return { tone: titleContractTone.none, label: t.none, line: "" };
}

/**
 * One line per title (PDS MIC 3, 05): the title and its parties, its
 * contracts, its SACEM decision (and whether it follows the project's rule),
 * its next action. To read: the line opens the title's side sheet, where
 * everything is decided.
 */
export function TitleTable({
  titles,
  onOpen,
}: {
  titles: TitleSynthesis[];
  onOpen: (masterId: string) => void;
}) {
  const t = fr.legal.titles;
  return (
    <DataTable>
      <DataTableHeader>
        {/* The title takes what the three others leave (max-w-0: its
            parties are cut rather than pushing the table out). */}
        <DataTableHead icon="master" fill className="max-w-0">
          {t.columns.title}
        </DataTableHead>
        <DataTableHead icon="contract">{t.columns.contract}</DataTableHead>
        <DataTableHead icon="decision" hideBelow="md">
          {t.columns.sacem}
        </DataTableHead>
        <DataTableHead icon="next" hideBelow="lg">
          {t.columns.next}
        </DataTableHead>
      </DataTableHeader>
      <DataTableBody>
        {titles.map((title) => {
          const contract = contractCell(title);
          const key = sacemKey(title.sacem);
          return (
            <DataTableRow key={title.masterId}>
              <DataTableCell fill className="max-w-0">
                <DataTableMedia
                  title={
                    <DataTableLink
                      href={null}
                      onOpen={() => onOpen(title.masterId)}
                    >
                      {title.title}
                    </DataTableLink>
                  }
                  subtitle={title.parties.join(" · ") || undefined}
                />
              </DataTableCell>
              <DataTableCell>
                <Pair
                  badge={
                    <StatusBadge tone={contract.tone} size="sm">
                      {contract.label}
                    </StatusBadge>
                  }
                  line={contract.line}
                />
              </DataTableCell>
              <DataTableCell hideBelow="md">
                <Pair
                  badge={
                    <StatusBadge tone={titleSacemTone[key]} size="sm">
                      {t.sacem[key]}
                    </StatusBadge>
                  }
                  line={
                    title.sacem.inherited
                      ? t.sacem.inherited
                      : t.sacem.exception
                  }
                />
              </DataTableCell>
              <DataTableCell hideBelow="lg">
                <span className="line-clamp-2 break-words whitespace-normal">
                  {title.next ?? EMPTY_CELL}
                </span>
              </DataTableCell>
            </DataTableRow>
          );
        })}
      </DataTableBody>
    </DataTable>
  );
}

/** A pill and a grey line under it, in one cell. */
function Pair({ badge, line }: { badge: React.ReactNode; line: string }) {
  return (
    <span className="flex min-w-0 flex-col items-start gap-1">
      {badge}
      {line && (
        <span className="text-caption break-words whitespace-normal text-[color:var(--text-secondary)]">
          {line}
        </span>
      )}
    </span>
  );
}
