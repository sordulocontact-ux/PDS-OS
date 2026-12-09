"use client";

import { IconCalendarDays, IconPenWriting2 } from "nucleo-sharp-essential";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { DecisionSheet } from "@/components/legal/contracts/decision-sheet";
import type { RequestState } from "@/components/legal/contracts/mapping-row";
import { DelegateForm } from "@/components/legal/tracking/delegate-button";
import { RowActions, type RowAction } from "@/components/ui/row-actions";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import type { AgreementRow } from "@/lib/legal/contracts/mapping";

const fr = { legalDemarches };

/**
 * The « ⋯ » of an open person's card in « Accords » (audit du Juridique du
 * 04/12/2026, § 4 n° 4 and 8): the rare gestures, out of the card's reading
 * — « Changer l'accord » (the decision's side sheet, same form and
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
}) {
  const t = fr.legalDemarches.cards;
  const router = useRouter();
  const [sheet, setSheet] = useState(false);
  const actions: RowAction[] = [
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
