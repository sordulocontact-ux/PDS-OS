"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { buttonVariants } from "@/components/ui/button";
import { FactRowFrame } from "@/components/ui/fact-row-frame";
import { masterRound } from "@/lib/i18n/fr/master-round";
import { HIDDEN_IN_LOCKED_STEP } from "@/lib/ui/journey";
import { cn } from "@/lib/utils";

const fr = { masterRound };

const t = fr.masterRound.before;

// The modal is loaded on the first click only.
const StemsDialog = dynamic(() =>
  import("./stems-dialog").then((m) => m.StemsDialog),
);

/**
 * « Pistes séparées · Manquant » for one title, before the mix is sent:
 * the whole row opens « Ajouter les pistes séparées » (StemsDialog), and
 * says it on its right like a button (audit of 29/11/2026: a grey line
 * that hid its gesture). Without manage_catalog (`organizationId` null),
 * the row only says what is missing, in a pill. `value`,
 * `source`, `missingLabel`: the wording of the step it sits in.
 */
export function MissingStemsRow({
  organizationId,
  masterId,
  title,
  value,
  source,
  missingLabel,
}: {
  organizationId: string | null;
  masterId: string;
  title: string;
  value?: string;
  source?: string;
  missingLabel?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  // Mounted from the first click on, so that it can close with its exit.
  const [loaded, setLoaded] = useState(false);
  const row = (
    <FactRowFrame
      label={t.stems}
      value={value ?? t.stemsNone(title)}
      source={source}
      state={
        organizationId
          ? null
          : { tone: "warning", label: missingLabel ?? t.missing }
      }
      side={
        organizationId && (
          // Inside the row's own button: its look, never a second button.
          <span
            aria-hidden
            // A locked step's package is read only: no gesture shown.
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              HIDDEN_IN_LOCKED_STEP,
            )}
          >
            {t.stemsAddShort}
          </span>
        )
      }
      onClick={
        organizationId
          ? () => {
              setLoaded(true);
              setOpen(true);
            }
          : undefined
      }
      hrefLabel={organizationId ? t.stemsAdd(title) : undefined}
    />
  );
  if (!organizationId) return row;
  return (
    <>
      {row}
      {loaded && (
        <StemsDialog
          open={open}
          onOpenChange={setOpen}
          organizationId={organizationId}
          masterId={masterId}
          title={title}
          onAdded={() => {
            setOpen(false);
            router.refresh();
          }}
        />
      )}
    </>
  );
}
