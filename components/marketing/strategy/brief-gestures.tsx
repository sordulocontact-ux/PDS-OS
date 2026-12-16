"use client";

import { useRouter } from "next/navigation";

import { FormMessage } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import { DialogButton } from "@/components/ui/dialog-button";
import { ReasonForm } from "@/components/ui/reason-form";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { routes } from "@/lib/auth/redirects";
import { marketingStrategy } from "@/lib/i18n/fr/marketing-strategy";
import { sendMarketingBrief } from "@/lib/marketing/strategy/send";
import { decideBriefOut } from "@/lib/strategy/actions/brief-out";

import { useBriefErrors, type BriefMissing } from "./brief-errors";
import { BRIEF_TALK_DOCK } from "./brief-talk-view";

const t = marketingStrategy;

/** « Envoyer à Claire Morel » / « Renvoyer » (the owner, under the Brief).
 * Always active: a click with something missing turns each missing line red
 * with its reason and focuses the first; the server checks again. */
export function BriefSend({
  projectId,
  label,
  missing,
}: {
  projectId: string;
  label: string;
  missing: BriefMissing[];
}) {
  const { pending, error, run } = useWriteSubmit(undefined, label);
  const errors = useBriefErrors();
  const counted = missing.filter((m) => errors.shown.has(m)).length;
  const send = () => {
    errors.show(missing);
    if (missing.length > 0) {
      const first = missing[0] === "proposals" ? "actions" : missing[0];
      // The positioning and the public are asked by PO's panel, above.
      (
        document.getElementById(`brief-missing-${first}`) ??
        document.getElementById(BRIEF_TALK_DOCK)
      )?.focus();
      return;
    }
    run(() => sendMarketingBrief(projectId));
  };
  return (
    <div className="flex flex-col gap-2">
      {error && <span className="text-xs font-medium text-error">{error}</span>}
      <div className="flex flex-wrap items-center gap-3">
        <Button
          aria-busy={pending || undefined}
          onClick={() => !pending && send()}
        >
          {label}
        </Button>
        {counted > 0 && (
          <FormMessage kind="error">{t.errors.missing(counted)}</FormMessage>
        )}
      </div>
    </div>
  );
}

/**
 * The direction's decision, under the Brief she has just read (Sacha
 * 04/12/2026: the buttons are at the bottom of the document): « Valider la
 * stratégie » as the main button, « Demander une modification » in outline,
 * which opens the modal asking its reason (`ReasonForm`). Validated, the
 * Marketing page opens on its rétroplanning.
 */
export function BriefDecide({
  projectId,
  documentId,
  count,
}: {
  projectId: string;
  documentId: string;
  count: number;
}) {
  const router = useRouter();
  const validate = useWriteSubmit(
    () => router.push(routes.projectMarketing(projectId)),
    t.decide.validated(count),
  );
  return (
    <div className="flex flex-col gap-2">
      {validate.error && (
        <span className="text-xs font-medium text-error">{validate.error}</span>
      )}
      <div className="flex flex-wrap gap-2">
        <Button
          aria-busy={validate.pending || undefined}
          onClick={() =>
            !validate.pending &&
            validate.run(() =>
              decideBriefOut(projectId, documentId, "approve", ""),
            )
          }
        >
          {t.decide.validate}
        </Button>
        <DialogButton
          compact
          label={t.decide.changes}
          title={t.decide.changes}
          size="default"
        >
          {(close) => (
            <ReasonForm
              label={t.decide.reason}
              submitLabel={t.decide.sendChanges}
              doneMessage={t.decide.asked}
              run={(reason) =>
                decideBriefOut(projectId, documentId, "request_changes", reason)
              }
              onDone={close}
            />
          )}
        </DialogButton>
      </div>
    </div>
  );
}
