"use client";

import dynamic from "next/dynamic";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { deals } from "@/lib/i18n/fr/deals";

const fr = { deals };

// The form and its options are loaded when the dialog first opens.
const QuickDeal = dynamic(
  () => import("@/components/shell/quick-create/quick-deal"),
);

/**
 * « Nouveau deal » on a project's page (Ibé 30/11/2026: the project manager
 * opens the deal of her project from it, not only from Deals): the shell's
 * form with the project already chosen, still changeable. The dialog keeps
 * the reader on the page until the deal is saved, then the form opens it.
 */
export function ProjectDealButton({ projectId }: { projectId: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        {fr.deals.create.button}
      </Button>
      {open && (
        <QuickDeal
          open={open}
          onClose={() => setOpen(false)}
          projectId={projectId}
        />
      )}
    </>
  );
}
