"use client";

import { useEffect, useState } from "react";

import { PageAside } from "@/components/shell/page-aside";
import { Button } from "@/components/ui/button";
import { distributionJourney } from "@/lib/i18n/fr/distribution-journey";

const fr = { distributionJourney };

const t = fr.distributionJourney;

/**
 * « Anomalies » in the head of every step (audit du 04/12/2026, lot 8,
 * D-G10): the list opens in a frame anchored at the right, no shadow nor
 * scrim, beside the step one keeps working on — no page apart any more
 * (its old address still opens it). `children`: the anomalies, drawn on
 * the server.
 */
export function AnomaliesAside({
  open: count,
  startOpen = false,
  children,
}: {
  // The anomalies still open, said on the button.
  open: number;
  // Opened from the old page's address.
  startOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(startOpen);
  // The old page's address leads here with « #anomalies »: opened.
  useEffect(() => {
    if (window.location.hash !== "#anomalies") return;
    const frame = requestAnimationFrame(() => setOpen(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <>
      <Button
        id="distribution-anomalies"
        variant="outline"
        size="sm"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {count ? t.footer.anomaliesOpen(count) : t.footer.anomalies}
      </Button>
      <PageAside
        open={open}
        title={t.views.anomalies}
        onClose={() => setOpen(false)}
        returnFocusId="distribution-anomalies"
      >
        {children}
      </PageAside>
    </>
  );
}
