"use client";

import { useState } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { TextareaField } from "@/components/auth/textarea-field";
import { useDistributionRelease } from "@/components/distribution/frame/release-scope";
import { Button } from "@/components/ui/button";
import { ChipMultiChoice } from "@/components/ui/chip-choice";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FormDialog } from "@/components/ui/form-dialog";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { decideDossier } from "@/lib/distribution/dossier-actions";
import {
  REFUSAL_MODULES,
  type RefusalModule,
} from "@/lib/distribution/validation";
import { dialogs } from "@/lib/i18n/fr/dialogs";
import { distribution } from "@/lib/i18n/fr/distribution";
import { distributionJourney } from "@/lib/i18n/fr/distribution-journey";

const fr = { dialogs, distribution, distributionJourney };

const t = fr.distributionJourney.dossier;

/**
 * The validator decides at the foot of the document (audit Distribution du
 * 04/12/2026, D-B3: « À corriger dans » and « Motif » were shown beside
 * « Valider la V1 », so one could not tell whether validating needed a
 * reason): « Valider la Vn », then « Demander une modification » in
 * outline, which opens what is to correct and why — both required, said in
 * red after a try. Same server action as before (decide_distribution_version).
 */
export function DecideDossier({
  projectId,
  versionId,
  number,
  owner,
}: {
  projectId: string;
  versionId: string;
  number: number;
  owner: string;
}) {
  const releaseId = useDistributionRelease();
  const [open, setOpen] = useState(false);
  const [modules, setModules] = useState<RefusalModule[]>([]);
  const [note, setNote] = useState("");
  const [tried, setTried] = useState(false);
  const approve = useWriteSubmit(undefined, t.approved(number));
  const refuse = useWriteSubmit(() => setOpen(false), t.refused(number, owner));
  const decide = (yes: boolean) =>
    decideDossier({
      projectId,
      releaseId,
      versionId,
      number,
      approve: yes,
      note: yes ? "" : note.trim(),
      owner,
      modules: yes ? [] : modules,
    });
  const noModules = tried && modules.length === 0;
  const noNote = tried && !note.trim();
  return (
    <div id="dossier-decision" className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-end gap-2">
        <Button
          variant="outline"
          disabled={approve.pending}
          onClick={() => {
            setTried(false);
            setOpen(true);
          }}
        >
          {t.askChanges}
        </Button>
        <Button
          disabled={approve.pending}
          aria-busy={approve.pending || undefined}
          onClick={() => approve.run(() => decide(true))}
        >
          {t.approve(number)}
        </Button>
      </div>
      <FormMessage kind="error">{approve.error}</FormMessage>
      <FormDialog
        open={open}
        onOpenChange={setOpen}
        title={t.askChangesTitle(number)}
        closeLabel={fr.dialogs.close}
      >
        <form
          className="flex flex-col gap-5"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            setTried(true);
            if (modules.length === 0 || !note.trim()) return;
            refuse.run(() => decide(false));
          }}
        >
          <ChipMultiChoice
            name="refusal-modules"
            legend={t.refuseModules}
            options={REFUSAL_MODULES.map((m) => ({
              value: m,
              label: fr.distribution.anomalies.modules[m],
            }))}
            defaultValue={modules}
            onChange={setModules}
            error={noModules ? t.refuseModulesRequired : undefined}
          />
          <TextareaField
            name="refusal-note"
            label={t.reason}
            required
            rows={3}
            maxLength={2000}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            hint={t.reasonHint(owner)}
            error={noNote ? t.reasonRequired : undefined}
          />
          <FormMessage kind="error">{refuse.error}</FormMessage>
          <DialogFormActions
            pending={refuse.pending}
            submitLabel={t.askChanges}
            onCancel={() => setOpen(false)}
          />
        </form>
      </FormDialog>
    </div>
  );
}
