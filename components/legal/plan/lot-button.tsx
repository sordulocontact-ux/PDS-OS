"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { buttonVariants, Button, ButtonRoll } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { ViewLink } from "@/components/ui/view-link";
import { legal } from "@/lib/i18n/fr/legal";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import {
  addLegalPlanItems,
  prepareLegalFormLinks,
  remindLegalForms,
} from "@/lib/legal/plan/actions";
import type { LotAction } from "@/lib/legal/plan/work";
import type { WriteResult } from "@/lib/utils/write-result";

const fr = { legal, legalDemarches };

/**
 * The one button of a lot of the Plan d'action (PDS MIC 3, 10): a link to
 * where the gesture is made, or the gesture made at once for everyone in
 * the lot (« Préparer les N liens », « Relancer », « Ajouter au plan »),
 * the result in a toast, the plan read again. `primary`: the priority's
 * button; any other is outlined.
 */
export function LotButton({
  projectId,
  label,
  run,
  primary = false,
}: {
  projectId: string;
  label: string;
  run: LotAction;
  primary?: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const variant = primary ? "default" : "outline";
  const size = primary ? "default" : "sm";
  if (run.kind === "href")
    return (
      <ViewLink href={run.href} className={buttonVariants({ variant, size })}>
        <ButtonRoll>{label}</ButtonRoll>
      </ViewLink>
    );
  const w = fr.legalDemarches.work;
  const act = (): Promise<WriteResult> => {
    switch (run.kind) {
      case "prepareLinks":
        return prepareLegalFormLinks(projectId, run.keys);
      case "remind":
        return remindLegalForms(projectId, run.contactIds);
      case "addItems":
        return addLegalPlanItems(projectId).then((result) =>
          result.ok
            ? { ok: true as const, done: fr.legal.tracking.added.done }
            : result,
        );
    }
  };
  const pendingLabel =
    run.kind === "prepareLinks"
      ? w.lots.prepareLinks.pending
      : run.kind === "remind"
        ? w.waiting.reminding
        : w.lots.addItems.pending;
  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      disabled={pending}
      aria-busy={pending || undefined}
      onClick={() =>
        startTransition(async () => {
          const result = await act();
          if (!result.ok) return void toast.error(result.error);
          // A toast only, no banner over the plan (PDS MIC 3, 06).
          if (result.notice) toast.warning(result.notice);
          else if (result.done) toast.success(`${result.done}.`);
          router.refresh();
        })
      }
    >
      {pending ? pendingLabel : label}
    </Button>
  );
}
