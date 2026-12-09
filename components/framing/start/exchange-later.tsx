"use client";

import { useState } from "react";

import { CallPrepForm } from "@/components/calls/prep/call-prep-form";
import { Button } from "@/components/ui/button";
import type { CallPrepDefaults } from "@/lib/calls/prep/types";
import { framingJourney } from "@/lib/i18n/fr/framing-journey";

const fr = { framingJourney };

/**
 * Started directly, an exchange can still be prepared (Sacha 01/11/2026:
 * the way in can always change): one outline button under « Départ », the
 * common call form in the step once clicked; what it says pre-fills the
 * Brief's empty lines.
 */
export function ExchangeLater({ defaults }: { defaults: CallPrepDefaults }) {
  const [open, setOpen] = useState(false);
  if (open)
    return (
      <CallPrepForm defaults={defaults} stay onBack={() => setOpen(false)} />
    );
  return (
    <div>
      <Button variant="outline" onClick={() => setOpen(true)}>
        {fr.framingJourney.start.exchangeLater}
      </Button>
    </div>
  );
}
