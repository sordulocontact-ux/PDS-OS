"use client";

import {
  IconCalendarDays,
  IconMoneyBillCoin,
  IconPenWriting2,
} from "nucleo-sharp-essential";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { DecisionSheet } from "@/components/legal/contracts/decision-sheet";
import { FeeForm } from "@/components/legal/contracts/fee-form";
import type { RequestState } from "@/components/legal/contracts/mapping-row";
import { DelegateForm } from "@/components/legal/tracking/delegate-button";
import { RowActions, type RowAction } from "@/components/ui/row-actions";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import type { AgreementRow } from "@/lib/legal/contracts/mapping";
import type { WriteResult } from "@/lib/utils/write-result";

const fr = { legalDemarches };

/**
 * The « ⋯ » of a person's Contrat card in « Accords » (audit du Juridique du
 * 04/12/2026, § 4 n° 4 and 8; one card per object, Sacha 17/12/2026): the
 * rare gestures, out of the card's reading — « Modifier la rémunération »
 * before the contract is generated (`fee`, a dialog), « Changer l'accord »
 * (the decision's side sheet, same form and
 * refusals) while the contract is not generated, « Changer le responsable
 * ou l'échéance » (reason required, kept in the plan's journal). Nothing
 * when neither applies.
 */
export function CardMenu({
  projectId,
  name,
  agreement,
  organizationId,
  requests,
  direction,
  delegation,
  fee = null,
}: {
  projectId: string;
  name: string;
  // The agreement to change, when it can be.
  agreement: AgreementRow | null;
  organizationId: string | null;
  requests: Record<string, RequestState>;
  direction: string;
  delegation: {
    itemId: string;
    label: string;
    responsibleId: string | null;
    dueOn: string | null;
    people: Array<{ personId: string; name: string }>;
  } | null;
  // The fee before generation (a bound `saveAgreementFee`).
  fee?: {
    value: string;
    onSave: (value: string) => Promise<WriteResult>;
  } | null;
}) {
  const t = fr.legalDemarches.cards;
  const router = useRouter();
  const [sheet, setSheet] = useState(false);
  const actions: RowAction[] = [
    ...(fee
      ? [
          {
            key: "fee",
            label: t.feeChange,
            icon: IconMoneyBillCoin,
            dialog: {
              title: t.feeChange,
              size: "compact" as const,
              body: (close: () => void) => (
                <FeeForm
                  name={`fee-${name}`}
                  value={fee.value}
                  onSave={fee.onSave}
                  onDone={close}
                />
              ),
            },
          },
        ]
      : []),
    ...(agreement
      ? [
          {
            key: "change",
            label: t.change,
            icon: IconPenWriting2,
            onSelect: () => setSheet(true),
          },
        ]
      : []),
    ...(delegation && delegation.people.length > 0
      ? [
          {
            key: "owner",
            label: t.owner,
            icon: IconCalendarDays,
            dialog: {
              title: t.owner,
              body: (close: () => void) => (
                <DelegateForm
                  projectId={projectId}
                  {...delegation}
                  onDone={close}
                  showLabel
                />
              ),
            },
          },
        ]
      : []),
  ];
  return (
    <>
      <RowActions label={t.menu(name)} actions={actions} />
      {sheet && agreement && (
        <DecisionSheet
          projectId={projectId}
          rows={[agreement]}
          index={0}
          onMove={() => undefined}
          onClose={() => setSheet(false)}
          organizationId={organizationId}
          requests={requests}
          direction={direction}
          onChange={() => router.refresh()}
        />
      )}
    </>
  );
}
