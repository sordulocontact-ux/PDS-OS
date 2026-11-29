"use client";

import { useTransition } from "react";

import {
  ContractTable,
  ContractTableRow,
  rolesOf,
} from "@/components/legal/contracts/contract-table";
import { DecisionSheet } from "@/components/legal/contracts/decision-sheet";
import type { RequestState } from "@/components/legal/contracts/mapping-row";
import { Button, buttonVariants } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { toast } from "@/components/ui/toast";
import { useSheetRow } from "@/components/ui/use-sheet-row";
import { legalContracts } from "@/lib/i18n/fr/legal-contracts";
import { verifyAgreementDecisions } from "@/lib/legal/contracts/actions";
import {
  decisionOf,
  ficheBadgeOf,
  isToDecide,
  nextOf,
} from "@/lib/legal/contracts/decision-view";
import type { AgreementRow } from "@/lib/legal/contracts/mapping";

const fr = { legalContracts };

/**
 * « Contrats des intervenants » (retours d'Ibé PDS MIC 3, 08 et 09): every
 * person in one list, each one openable whatever their fiche or their
 * contact — their fiche and their decision side by side, what blocks next.
 * A line opens the person's decision in a side sheet (`?ouvrir=<key>` opens
 * it from a link: their démarche, a fiche received), where it is saved
 * alone and at once. « Vérifier les décisions du projet » only checks: it
 * names who is still to decide.
 */
export function MappingPanel({
  projectId,
  rows,
  organizationId,
  requests,
  direction,
  onChange,
}: {
  projectId: string;
  rows: AgreementRow[];
  // Who confirmed last (kept for the callers; not shown, Sacha 06/11/2026).
  approval?: { by: string; at: string } | null;
  organizationId: string | null;
  requests: Record<string, RequestState>;
  direction: string;
  // Read the rows again after a change, where no page refresh brings them.
  onChange?: () => void;
}) {
  const t = fr.legalContracts.agreements;
  const d = t.decisions;
  const [index, setSheet] = useSheetRow(rows.map((r) => r.key));
  const [pending, startTransition] = useTransition();
  const toDecide = rows.filter(isToDecide).length;

  const verify = () =>
    startTransition(async () => {
      const result = await verifyAgreementDecisions(projectId);
      if (!result.ok) return void toast.error(result.error);
      if (result.remaining.length === 0)
        return void toast.success(d.allDecided);
      toast.warning(d.remaining(result.remaining.join(", ")));
      const first = rows.findIndex(isToDecide);
      if (first >= 0) setSheet(first);
    });

  return (
    <div className="flex flex-col gap-3">
      {toDecide > 0 && (
        <p className="text-body-sm text-[color:var(--text-secondary)]">
          {d.toDecide(toDecide)}
        </p>
      )}
      <ContractTable>
        {rows.map((row, i) => {
          const decision = decisionOf(row);
          const next = nextOf(row);
          return (
            <ContractTableRow
              key={row.key}
              name={row.name}
              roles={rolesOf(row)}
              fiche={ficheBadgeOf(row.fiche)}
              decision={
                "text" in decision ? (
                  decision.text
                ) : (
                  <StatusBadge tone={decision.tone} size="sm">
                    {decision.label}
                  </StatusBadge>
                )
              }
              next={
                next && typeof next !== "string" ? (
                  <StatusBadge tone={next.tone} size="sm">
                    {next.label}
                  </StatusBadge>
                ) : (
                  (next ??
                  // Still to decide: the line's gesture in view, never a
                  // click to guess (audit du 29/11/2026).
                  (isToDecide(row) ? (
                    <span
                      aria-hidden
                      className={buttonVariants({
                        variant: "outline",
                        size: "sm",
                      })}
                    >
                      {d.act}
                    </span>
                  ) : null))
                )
              }
              label={d.openOf(row.name)}
              onClick={() => setSheet(i)}
            />
          );
        })}
      </ContractTable>
      <Button
        type="button"
        variant="outline"
        className="self-start"
        disabled={pending}
        aria-busy={pending || undefined}
        onClick={verify}
      >
        {pending ? d.verifying : d.verify}
      </Button>
      {index !== null && (
        <DecisionSheet
          projectId={projectId}
          rows={rows}
          index={index}
          onMove={setSheet}
          onClose={() => setSheet(null)}
          organizationId={organizationId}
          requests={requests}
          direction={direction}
          onChange={onChange}
        />
      )}
    </div>
  );
}
