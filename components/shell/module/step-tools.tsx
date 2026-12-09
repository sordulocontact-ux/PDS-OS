"use client";

import { IconPenWriting2, IconTriangleWarning } from "nucleo-sharp-essential";
import { stepTools } from "@/lib/i18n/fr/step-tools";
import type { StepChoice, StepNote, StepRef } from "@/lib/step-tools/model";

import { BlockerForm } from "./blocker-form";
import { ModuleMenu } from "./module-menu";
import { NoteForm } from "./note-form";

const fr = { stepTools };

const t = fr.stepTools;

/**
 * « Signaler un blocage » and « Noter une information » in the module
 * header's « ⋯ », beside « Qui fait quoi », each opening its form in a
 * modal (decision of 05/12/2026, audit des parcours, CODER.md: two text
 * buttons alone at the foot of every step broke « jamais une rangée de
 * boutons texte seuls »). The menu goes into ModuleHeader's slot, shared
 * with the object's own entries (`ModuleMenu`, 07/12/2026); on a page
 * without one, it stays at the foot of the step. The caller
 * shows it to the team only, never on a locked step (`StepToolsBlock`).
 */
export function StepTools({
  stepRef,
  steps,
  notes,
}: {
  stepRef: StepRef;
  steps?: StepChoice[];
  notes: StepNote[];
}) {
  return (
    <ModuleMenu
      menuKey="step-tools"
      order={0}
      label={t.more}
      actions={[
        {
          key: "blocker",
          label: t.report,
          icon: IconTriangleWarning,
          dialog: {
            title: t.blocker.title,
            body: (close) => (
              <BlockerForm stepRef={stepRef} bare onDone={close} />
            ),
          },
        },
        {
          key: "note",
          label: t.note,
          icon: IconPenWriting2,
          dialog: {
            title: t.noteForm.title,
            body: (close) => (
              <NoteForm
                stepRef={stepRef}
                steps={steps}
                notes={notes}
                bare
                onDone={close}
              />
            ),
          },
        },
      ]}
    />
  );
}
