"use client";

import { useState } from "react";

import { IntakeAnswers } from "@/components/legal/intake/intake-answers";
import { QuestionCard } from "@/components/legal/intake/question-card";
import { Fold } from "@/components/ui/fold";
import { FormDialog } from "@/components/ui/form-dialog";
import { dialogs } from "@/lib/i18n/fr/dialogs";
import { legal } from "@/lib/i18n/fr/legal";
import { answerKey } from "@/lib/legal/intake/questions";
import type {
  IntakeQuestion,
  NotAskedQuestion,
} from "@/lib/legal/intake/types";

const fr = { dialogs, legal };

const keyOf = (q: IntakeQuestion) => answerKey(q.key, q.masterId);

/**
 * « Voir les réponses sources », folded under the dossier (PDS MIC 3, 05:
 * kept, discreet): the Cadrage juridique's answers as its step lists them;
 * a row opens its question in a modal, answered or corrected without
 * leaving the Confirmation (Sacha, 05/11/2026). Saving revalidates the page.
 */
export function SourceAnswers({
  projectId,
  questions,
  notAsked,
  canAct,
}: {
  projectId: string;
  questions: IntakeQuestion[];
  notAsked: NotAskedQuestion[];
  canAct: boolean;
}) {
  const t = fr.legal.confirmation;
  const [open, setOpen] = useState<IntakeQuestion | null>(null);
  if (questions.length === 0 && notAsked.length === 0) return null;
  const close = () => setOpen(null);
  return (
    <Fold summary={t.sourceAnswers}>
      <div className="pt-3">
        <IntakeAnswers
          questions={questions}
          notAsked={notAsked}
          activeKey={null}
          keyOf={keyOf}
          onOpen={(q) => canAct && setOpen(q)}
          heading={false}
        />
      </div>
      {open && (
        <FormDialog
          open
          onOpenChange={(next) => !next && close()}
          title={t.questionDialog.title[open.answered ? "correct" : "answer"]}
          closeLabel={fr.dialogs.close}
        >
          <QuestionCard
            projectId={projectId}
            question={open}
            position={questions.indexOf(open) + 1}
            total={questions.length}
            correcting={open.answered}
            onCancel={close}
            onSaved={close}
          />
        </FormDialog>
      )}
    </Fold>
  );
}
