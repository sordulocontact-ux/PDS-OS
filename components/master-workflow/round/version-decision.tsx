"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { DecisionPanel } from "@/components/ui/decision-panel";
import { FormDialog } from "@/components/ui/form-dialog";
import { ReasonForm } from "@/components/ui/reason-form";
import { dialogs } from "@/lib/i18n/fr/dialogs";
import { masterRound } from "@/lib/i18n/fr/master-round";
import { decideRound, reopenMix } from "@/lib/master-workflow/round-actions";

const fr = { dialogs, masterRound };

const t = fr.masterRound;

/** « Valider ce mix » / « Demander une modification » at the foot of the
 * version's card (the validator, the latest version undecided): the
 * buttons alone, the change asked in a window (DecisionPanel
 * `reasonInDialog`, as the proto); the team's feedback is the card's. */
export function VersionDecision({
  projectId,
  versionId,
  label,
  engineer,
  working,
}: {
  projectId: string;
  versionId: string;
  label: string;
  engineer: string;
  // Made on a working version: it cannot become the final.
  working: boolean;
}) {
  return (
    <DecisionPanel
      id={`decision-${versionId}`}
      title={null}
      reasonInDialog
      commentLabel={t.decision.comment}
      commentHint={t.decision.commentHint(engineer)}
      commentRequired={t.decision.commentRequired(engineer)}
      outcomes={[
        ...(working
          ? []
          : [
              {
                kind: "approve" as const,
                label: t.decision.approve(label),
                done: t.decision.approved(label),
              },
            ]),
        {
          kind: "request_changes" as const,
          label: t.decision.changes,
          done: t.decision.changed,
        },
      ]}
      onDecide={(kind, comment) =>
        decideRound(
          projectId,
          versionId,
          kind === "approve" ? "approved" : "changes_requested",
          comment,
          kind === "approve" ? t.decision.approved(label) : t.decision.changed,
        )
      }
    />
  );
}

/**
 * « Rouvrir le mix / le master » on the validated version, in outline
 * (Ibé, 04/11/2026: the validated mix's page keeps only the essential),
 * its reason asked in a modal (rule 6).
 */
export function ReopenMenu({
  projectId,
  versionId,
  stage = "mix",
}: {
  projectId: string;
  versionId: string;
  stage?: "mix" | "mastering";
}) {
  const [open, setOpen] = useState(false);
  const r = stage === "mix" ? t.reopen : t.reopen.master;
  return (
    <>
      {/* Its own words, in outline: never a mute « ⋯ » (audit du
          04/12/2026, M-G9). */}
      <Button
        size="sm"
        variant="outline"
        className="self-start"
        onClick={() => setOpen(true)}
      >
        {r.button}
      </Button>
      <FormDialog
        size="compact"
        open={open}
        onOpenChange={setOpen}
        title={r.button}
        closeLabel={fr.dialogs.close}
      >
        <ReasonForm
          label={r.reason}
          submitLabel={r.button}
          doneMessage={r.done}
          run={(reason) => reopenMix(projectId, versionId, reason, stage)}
          onDone={() => setOpen(false)}
        />
      </FormDialog>
    </>
  );
}
