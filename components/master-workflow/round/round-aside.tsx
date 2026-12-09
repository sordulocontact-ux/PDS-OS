"use client";

import { useState } from "react";

import { PageAside } from "@/components/shell/page-aside";
import { Button } from "@/components/ui/button";

/**
 * The follow-up of a round — the engineer's rate, private link and
 * exchanges — in a frame anchored at the right (audit Master du
 * 04/12/2026, M-G9: folded under « Détails du mixage » or « Tarif, lien
 * privé et échanges »). They serve the follow-up, not the gesture: when one
 * asks something (a rate proposed, a question, a closed package), it heads
 * the step instead (RoundStepPage's todos). No shadow nor scrim
 * (PRINCIPES 6): the step stays usable beside it.
 */
export function RoundAside({
  label,
  title,
  children,
}: {
  label: string;
  title: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        id="round-aside-button"
        variant="outline"
        className="self-start"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {label}
      </Button>
      <PageAside
        open={open}
        title={title}
        onClose={() => setOpen(false)}
        returnFocusId="round-aside-button"
      >
        <div className="flex flex-col gap-5">{children}</div>
      </PageAside>
    </>
  );
}
