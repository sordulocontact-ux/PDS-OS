"use client";

import { StepSection } from "@/components/shell/journey/step-section";
import { Button } from "@/components/ui/button";
import { legalFormalities } from "@/lib/i18n/fr/legal-formalities";
import { FORMALITY_SECTIONS } from "@/lib/legal/formalities/definition";

const fr = { legalFormalities };

type Section = (typeof FORMALITY_SECTIONS)[number];
type Part = "decide" | "filled" | "other";

/**
 * The SACEM bulletin's sections (DossierForm). While it is filled, or
 * modified once generated: « À choisir » — the decisions and what is
 * missing — then « Repris par PDS OS », open, every value a field that can
 * be corrected, and « Tout confirmer » under it (proto « Épurée v3 », Sacha
 * 21/12/2026: one column, nothing folded); otherwise the five numbered
 * sections whole, read only.
 */
export function DossierSections({
  twoSteps,
  section,
  toDecide,
  filled,
  optional,
  taken,
  onConfirmTaken,
}: {
  twoSteps: boolean;
  section: (
    section: Section,
    keys?: ReadonlySet<string>,
    part?: Part,
  ) => React.ReactNode;
  toDecide: ReadonlySet<string>;
  filled: ReadonlySet<string>;
  // Optional and empty: « Autres informations », last.
  optional: ReadonlySet<string>;
  taken: number;
  onConfirmTaken: () => void;
}) {
  const t = fr.legalFormalities;
  if (!twoSteps) return <>{FORMALITY_SECTIONS.map((s) => section(s))}</>;
  return (
    <>
      <StepSection title={t.toDecide}>
        <div className="flex flex-col gap-5">
          {FORMALITY_SECTIONS.map((s) => section(s, toDecide, "decide"))}
        </div>
      </StepSection>
      {filled.size > 0 && (
        <StepSection
          title={t.filledByPds}
          className="[&:not(:first-child)]:mt-6"
        >
          <div className="flex flex-col gap-5">
            {FORMALITY_SECTIONS.map((s) => section(s, filled, "filled"))}
          </div>
          {taken > 0 && (
            <Button
              variant="outline"
              size="sm"
              className="mt-3 self-start"
              onClick={onConfirmTaken}
            >
              {t.confirmTaken(taken)}
            </Button>
          )}
        </StepSection>
      )}
      {optional.size > 0 && (
        <StepSection
          title={t.otherFields}
          className="[&:not(:first-child)]:mt-6"
        >
          <div className="flex flex-col gap-5">
            {FORMALITY_SECTIONS.map((s) => section(s, optional, "other"))}
          </div>
        </StepSection>
      )}
    </>
  );
}
