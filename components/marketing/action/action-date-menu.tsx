"use client";

import { useState, type ReactNode } from "react";

import {
  ActionPanel,
  type PanelState,
  type PanelValues,
} from "@/components/marketing/planche/action-panel";
import type { BoardLane } from "@/components/ui/planche/model";
import { Button } from "@/components/ui/button";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { marketingPlanche } from "@/lib/i18n/fr/marketing-planche";
import { moveMarketingAction } from "@/lib/marketing/actions/gestures";
import { endAfter, type PlancheType } from "@/lib/marketing/planche/types";

const t = marketingPlanche;

export type ActionDateRef = { kind: "deliverable" | "lever"; id: string };

/**
 * The date in the head of an action's page (Sacha 17/12/2026, at the head
 * since 30/12/2026): it opens the panel of the Planche at the right — its
 * day, its release, its sort and a period's end (move_marketing_action).
 * The Marketing page's cards open the action at once; moving one there stays
 * the drag and the arrows. Only for the project's owner, the Stratégie
 * validated, on an action written in the Brief (a deliverable or its one
 * lever).
 */
export function ActionDateMenu({
  projectId,
  actionRef,
  lanes,
  values,
  releaseId,
  label,
  children,
}: {
  projectId: string;
  actionRef: ActionDateRef;
  lanes: BoardLane[];
  values: PanelValues & { type: PlancheType };
  // A collective: the release the action is written with, kept as is.
  releaseId?: string | null;
  // The button's accessible name; its content is the date as shown.
  label: string;
  children: ReactNode;
}) {
  const [panel, setPanel] = useState<PanelState | null>(null);
  const saving = useWriteSubmit(() => setPanel(null), t.saved);
  const form = panel?.step === "form" ? panel : null;
  const open = () => {
    saving.setError(null);
    setPanel({
      step: "form",
      key: "action",
      isNew: false,
      values,
      nameError: false,
      typeLocked: true,
      proposal: null,
      removable: false,
    });
  };
  const save = () => {
    if (!form) return;
    const v = form.values;
    const period = v.timing === "period";
    saving.run(() =>
      moveMarketingAction(
        projectId,
        actionRef,
        releaseId !== undefined
          ? releaseId
          : v.lane === "project"
            ? null
            : v.lane,
        v.offset,
        v.timing,
        period ? (v.end ?? endAfter(v.offset, null)) : null,
      ),
    );
  };
  return (
    <>
      <Button variant="outline" aria-label={label} onClick={open}>
        {children}
      </Button>
      <ActionPanel
        state={panel}
        lanes={lanes}
        pending={saving.pending}
        error={saving.error}
        returnFocusId={null}
        onChange={(next) =>
          setPanel((p) =>
            p?.step === "form" ? { ...p, values: { ...p.values, ...next } } : p,
          )
        }
        onType={() => undefined}
        onSave={save}
        onRemove={() => undefined}
        onClose={() => setPanel(null)}
        dateOnly={{}}
      />
    </>
  );
}
