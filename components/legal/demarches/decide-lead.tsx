"use client";

import { useRouter } from "next/navigation";

import { DecisionSheet } from "@/components/legal/contracts/decision-sheet";
import type { RequestState } from "@/components/legal/contracts/mapping-row";
import { Button } from "@/components/ui/button";
import { useSheetRow } from "@/components/ui/use-sheet-row";
import type { AgreementRow } from "@/lib/legal/contracts/mapping";

/**
 * « Décider l'accord de X » at the head of the person's démarche (audit du
 * 29/11/2026: the step said « À vous » with no gesture on its page): the
 * button opens their decision in its side sheet, here, as the Plan d'action
 * does; `?ouvrir=<key>` (Travail, the home) opens it at once.
 */
export function DecideLead({
  projectId,
  row,
  label,
  organizationId,
  requests,
  direction,
  variant = "default",
}: {
  projectId: string;
  row: AgreementRow;
  label: string;
  organizationId: string | null;
  requests: Record<string, RequestState>;
  direction: string;
  // « Changer l'accord » once decided: a secondary, in outline.
  variant?: "default" | "outline";
}) {
  const router = useRouter();
  const [index, setSheet] = useSheetRow([row.key]);
  return (
    <>
      <Button
        className="self-start"
        variant={variant}
        onClick={() => setSheet(0)}
      >
        {label}
      </Button>
      {index !== null && (
        <DecisionSheet
          projectId={projectId}
          rows={[row]}
          index={0}
          onMove={() => undefined}
          onClose={() => setSheet(null)}
          organizationId={organizationId}
          requests={requests}
          direction={direction}
          onChange={() => router.refresh()}
        />
      )}
    </>
  );
}
