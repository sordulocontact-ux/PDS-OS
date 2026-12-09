"use client";

import { Button } from "@/components/ui/button";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { marketingActions } from "@/lib/i18n/fr/marketing-actions";
import {
  startActionActivation,
  startActionFiche,
} from "@/lib/marketing/actions/gestures";

const t = marketingActions;

/** The owner's gesture at the head of a point that has nothing yet: its
 * Fiche to start, its activation to prepare or its publication to
 * programme. One click, its result said in place. */
export function StartActionButton({
  projectId,
  actionId,
  what,
  label,
}: {
  projectId: string;
  actionId: string;
  what: "fiche" | "activation";
  label: string;
}) {
  const { pending, error, run } = useWriteSubmit(undefined, label);
  return (
    <div id="a-vous" className="flex flex-col gap-2">
      {error && <span className="text-xs font-medium text-error">{error}</span>}
      <div>
        <Button
          disabled={pending}
          onClick={() =>
            run(() =>
              what === "fiche"
                ? startActionFiche(projectId, actionId)
                : startActionActivation(projectId, actionId),
            )
          }
        >
          {label}
        </Button>
      </div>
      <span className="sr-only">{t.title}</span>
    </div>
  );
}
