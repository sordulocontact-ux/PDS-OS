"use client";

import { toast } from "@/components/ui/toast";

import { ConfirmButton } from "@/components/ui/confirm-button";
import { cancelPlannedExchange } from "@/lib/calls/prep/cancel-actions";
import { callPrep } from "@/lib/i18n/fr/call-prep";

const fr = { callPrep };

/**
 * « Annuler l'échange » (« le call »), beside « Enregistrer… » while the
 * exchange is only planned, in every module (PlannedCallInPlace `beside`):
 * asked first, then the module goes back to its start choice
 * (cancel_planned_exchange) — « Commencer directement » is offered again.
 */
export function CancelExchangeButton({
  callId,
  noun,
  when,
}: {
  callId: string;
  noun: "exchange" | "call";
  when: string;
}) {
  const t = fr.callPrep.planned.cancel;
  return (
    <ConfirmButton
      size="lg"
      label={t.label[noun]}
      title={t.title[noun]}
      body={t.body(noun, when)}
      confirmLabel={t.label[noun]}
      cancelLabel={t.keep[noun]}
      pendingLabel={t.pending}
      done={t.done[noun]}
      run={async () => {
        const result = await cancelPlannedExchange(callId, noun);
        if (result.ok && result.notice) toast.warning(result.notice);
        return result;
      }}
    />
  );
}
