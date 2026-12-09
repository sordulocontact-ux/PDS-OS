"use client";

import Link from "next/link";

import { rolesOf } from "@/components/legal/contracts/contract-table";
import { DecisionEditor } from "@/components/legal/contracts/decision-editor";
import { GenerateDialog } from "@/components/legal/contracts/generate-dialog";
import type { RequestState } from "@/components/legal/contracts/mapping-row";
import { Button } from "@/components/ui/button";
import { SheetFactBlocks } from "@/components/ui/record-sheet";
import { SideSheet } from "@/components/ui/side-sheet";
import { StatusBadge } from "@/components/ui/status-badge";
import { routes } from "@/lib/auth/redirects";
import { legalContracts } from "@/lib/i18n/fr/legal-contracts";
import {
  decisionOf,
  ficheBadgeOf,
  nextOf,
} from "@/lib/legal/contracts/decision-view";
import type { AgreementRow } from "@/lib/legal/contracts/mapping";
import { isAwaitingAgreement } from "@/lib/legal/title-contracts-rules";

const fr = { legalContracts };

/**
 * A person of « Contrats des intervenants », opened from their line (PDS
 * MIC 3, 08): their role and fiche, then their decision, which can always be
 * changed — whatever their fiche — until their contract exists; then the
 * contract, read only. ↑ ↓ go to the person before or after.
 */
export function DecisionSheet({
  projectId,
  rows,
  index,
  onMove,
  onClose,
  organizationId,
  requests,
  direction,
  onChange,
}: {
  projectId: string;
  rows: AgreementRow[];
  index: number;
  onMove: (to: number) => void;
  onClose: () => void;
  organizationId: string | null;
  requests: Record<string, RequestState>;
  direction: string;
  onChange?: () => void;
}) {
  const t = fr.legalContracts.agreements;
  const row = rows[index];
  const fiche = ficheBadgeOf(row.fiche);
  const decision = decisionOf(row);
  const next = nextOf(row);
  const ready = row.state === "ready_to_generate" && !isAwaitingAgreement(row);
  return (
    <SideSheet
      open
      onClose={onClose}
      title={row.name}
      index={index}
      total={rows.length}
      onMove={onMove}
    >
      <SheetFactBlocks
        blocks={[
          {
            title: t.decisions.sheetTitle,
            lines: [
              { icon: "role", label: t.decisions.role, value: rolesOf(row) },
              {
                icon: "fiche",
                label: t.decisions.fiche,
                value: (
                  <StatusBadge tone={fiche.tone} size="sm">
                    {fiche.label}
                  </StatusBadge>
                ),
              },
              row.contract
                ? {
                    icon: "decision",
                    label: t.decisions.legend,
                    value: "text" in decision ? decision.text : decision.label,
                  }
                : null,
              row.contract && next && typeof next !== "string"
                ? {
                    icon: "contract",
                    label: t.plan.contract,
                    value: (
                      <StatusBadge tone={next.tone} size="sm">
                        {next.label}
                      </StatusBadge>
                    ),
                  }
                : null,
            ],
          },
        ]}
      />
      {row.contract ? (
        <Button
          variant="outline"
          className="self-start"
          nativeButton={false}
          render={<Link href={routes.contract(row.contract.id)} />}
        >
          {t.open}
        </Button>
      ) : (
        <>
          <DecisionEditor
            // A new person, or their decision changed elsewhere: from it.
            key={`${row.key}:${JSON.stringify(row.decision)}:${row.template?.id ?? ""}`}
            projectId={projectId}
            row={row}
            organizationId={organizationId}
            request={requests[row.key] ?? null}
            direction={direction}
            onSaved={() => {
              onClose();
              onChange?.();
            }}
            onRequested={onChange}
            secondary={ready}
          />
          {ready && (
            <GenerateDialog projectId={projectId} row={row} size="sm" />
          )}
        </>
      )}
    </SideSheet>
  );
}
