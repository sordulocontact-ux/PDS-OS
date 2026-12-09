"use client";

import { StepSection } from "@/components/shell/journey/step-section";
import { Button } from "@/components/ui/button";
import { Fold } from "@/components/ui/fold";
import { legalFormalities } from "@/lib/i18n/fr/legal-formalities";
import { FORMALITY_SECTIONS } from "@/lib/legal/formalities/definition";

const fr = { legalFormalities };

type Section = (typeof FORMALITY_SECTIONS)[number];

/**
 * The SACEM bulletin's five sections (DossierForm). While it is filled, or
 * modified once generated: « À décider » first — the decisions and what is
 * missing — then « Confirmer les n valeurs reprises » and « Ce que PDS OS a
 * rempli » folded (audit du Juridique du 04/12/2026, lot 5); otherwise the
 * five sections whole, read only.
 */
export function DossierSections({
  twoSteps,
  section,
  toDecide,
  filled,
  taken,
  onConfirmTaken,
  restMissed,
}: {
  twoSteps: boolean;
  section: (
    section: Section,
    keys?: ReadonlySet<string>,
    bare?: boolean,
  ) => React.ReactNode;
  toDecide: ReadonlySet<string>;
  filled: ReadonlySet<string>;
  taken: number;
  onConfirmTaken: () => void;
  restMissed: boolean;
}) {
  const t = fr.legalFormalities;
  if (!twoSteps) return <>{FORMALITY_SECTIONS.map((s) => section(s))}</>;
  return (
    <>
      <StepSection title={t.toDecide}>
        {FORMALITY_SECTIONS.map((s) => section(s, toDecide, true))}
      </StepSection>
      {taken > 0 && (
        <Button
          variant="outline"
          size="sm"
          className="self-start"
          onClick={onConfirmTaken}
        >
          {t.confirmTaken(taken)}
        </Button>
      )}
      <Fold
        summary={t.filledByPds}
        defaultOpen={restMissed}
        key={String(restMissed)}
      >
        <div className="flex flex-col gap-3.5 pt-3 modern:gap-4">
          {FORMALITY_SECTIONS.map((s) => section(s, filled))}
        </div>
      </Fold>
    </>
  );
}
