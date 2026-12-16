"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { DealAbandonForm } from "@/components/deals/deal-abandon-form";
import { IconBan } from "@/components/icons";
import { FormDialog } from "@/components/ui/form-dialog";
import { RowActions } from "@/components/ui/row-actions";
import { routes } from "@/lib/auth/redirects";
import type { Deal } from "@/lib/deals/types";
import { deals } from "@/lib/i18n/fr/deals";
import { dialogs } from "@/lib/i18n/fr/dialogs";

const fr = { deals, dialogs };

/**
 * « ⋯ » beside a deal's title, for whoever writes it: « Abandonner » with
 * how it ends (DealAbandonForm, PDS MIC 04/12/2026). « Changer d'étape » is
 * gone (Sacha 16/12/2026: not asked by Ibé, the deal moves on by its own
 * gestures). The deal's own gesture stays in « Maintenant ». Open from any
 * stage's view: once abandoned, the page goes back to the stage in progress
 * (Sacha 01/12/2026, never stuck on an old view).
 */
export function DealStageMenu({ deal, name }: { deal: Deal; name: string }) {
  const t = fr.deals.page;
  const [open, setOpen] = useState<"abandon" | null>(null);
  const router = useRouter();
  const close = () => setOpen(null);
  const moved = () => {
    close();
    router.replace(routes.deal(deal.id), { scroll: false });
  };
  return (
    <>
      <RowActions
        size="icon-lg"
        label={t.menu(name)}
        actions={[
          {
            key: "abandon",
            label: t.abandon,
            icon: IconBan,
            onSelect: () => setOpen("abandon"),
          },
        ]}
      />
      <FormDialog
        open={open === "abandon"}
        onOpenChange={(o) => !o && close()}
        title={t.abandonTitle}
        description={t.abandonDescription}
        closeLabel={fr.dialogs.close}
      >
        {open === "abandon" && (
          <DealAbandonForm dealId={deal.id} onDone={moved} onCancel={close} />
        )}
      </FormDialog>
    </>
  );
}
