"use client";

import { useState } from "react";

import { RulesForm } from "@/components/legal/confirmation/rules-form";
import { StepSection } from "@/components/shell/journey/step-section";
import { Button } from "@/components/ui/button";
import { FactRow, FactRows } from "@/components/ui/fact-row";
import { FormDialog } from "@/components/ui/form-dialog";
import { dialogs } from "@/lib/i18n/fr/dialogs";
import { legal } from "@/lib/i18n/fr/legal";
import { agreementNatureLabel } from "@/lib/legal/agreement-nature";
import type { ProjectRules } from "@/lib/legal/sacem-titles";

const fr = { dialogs, legal };

/**
 * « Règles du projet » (PDS MIC 3, 04 and 05), shown once above the titles:
 * the contract by default with a guest artist and with a beatmaker, and
 * whether the SACEM is handled outside PDS, with the titles that depart from
 * it. « Modifier » opens the three choices in a modal.
 */
export function RulesCard({
  projectId,
  rules,
  exceptions,
  canAct,
}: {
  projectId: string;
  rules: ProjectRules;
  // The titles whose SACEM is their own.
  exceptions: string[];
  canAct: boolean;
}) {
  const t = fr.legal.rules;
  const [open, setOpen] = useState(false);
  const nature = (n: ProjectRules["artistNature"]) =>
    n ? agreementNatureLabel(n) : undefined;
  const sacem =
    rules.sacemManagedOutside === null
      ? undefined
      : rules.sacemManagedOutside
        ? t.sacemValue.outside
        : t.sacemValue.pds;

  return (
    <StepSection
      title={t.title}
      aside={
        canAct && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="ml-auto"
            onClick={() => setOpen(true)}
          >
            {t.edit}
          </Button>
        )
      }
    >
      <FactRows>
        <FactRow
          label={t.artist}
          value={nature(rules.artistNature)}
          missing={rules.artistNature === null}
          missingAs="badge"
          missingLabel={t.unset}
        />
        <FactRow
          label={t.beatmaker}
          value={nature(rules.beatmakerNature)}
          missing={rules.beatmakerNature === null}
          missingAs="badge"
          missingLabel={t.unset}
        />
        <FactRow
          label={t.sacem}
          value={
            sacem && (
              <span className="flex flex-col gap-0.5">
                <span>{sacem}</span>
                {/* The titles that depart from it, in sight (05). */}
                {exceptions.length > 0 && (
                  <span className="text-caption text-[color:var(--text-secondary)]">
                    {t.exceptions(exceptions.map((x) => `« ${x} »`).join(", "))}
                  </span>
                )}
              </span>
            )
          }
          missing={rules.sacemManagedOutside === null}
          missingAs="badge"
          missingLabel={t.unset}
        />
      </FactRows>
      {canAct && (
        <FormDialog
          open={open}
          onOpenChange={setOpen}
          title={t.title}
          closeLabel={fr.dialogs.close}
        >
          <RulesForm
            projectId={projectId}
            rules={rules}
            fields={["natures", "sacem"]}
            onDone={() => setOpen(false)}
            onCancel={() => setOpen(false)}
          />
        </FormDialog>
      )}
    </StepSection>
  );
}
