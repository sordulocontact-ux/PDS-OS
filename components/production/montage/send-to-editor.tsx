"use client";

import { useState } from "react";

import { FieldError, FormMessage } from "@/components/auth/form-message";
import {
  DueField,
  WordField,
  type EditorBriefProps,
} from "@/components/production/montage/editor-brief";
import { EditorSelect } from "@/components/production/montage/editor-select";
import { MontageFiles } from "@/components/production/montage/montage-files";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { productionMontage } from "@/lib/i18n/fr/production-montage";
import { sendToEditor } from "@/lib/production/post/montage-actions";
import type { PostPeople } from "@/lib/production/post/types";
import type { Holder } from "@/lib/production/sheet";

const t = productionMontage.send;

/**
 * « Envoyer au monteur »: who, for when, what they will receive, a word,
 * then « Envoyer le lien » — last, once everything was seen (Sacha,
 * 01/01/2027). A member of PDS has no link: the deposit under it is theirs.
 */
export function SendToEditor({
  brief,
  holder,
  people,
  canAddContact,
}: {
  brief: EditorBriefProps;
  holder: Holder | null;
  people: PostPeople;
  canAddContact: boolean;
}) {
  const { scope } = brief;
  const [missing, setMissing] = useState(false);
  const { pending, error, run } = useWriteSubmit(undefined, t.submit);
  const member = holder?.kind === "person";
  const red = missing && !holder;
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="montage-editor">{t.editor}</Label>
          <EditorSelect
            projectId={scope.projectId}
            sheetId={scope.sheetId}
            holder={holder}
            people={people}
            canAddContact={canAddContact}
            invalid={red}
            describedBy={red ? "montage-editor-error" : undefined}
          />
          <FieldError id="montage-editor-error">
            {red ? t.missing : undefined}
          </FieldError>
        </div>
        {!member && <DueField {...brief} />}
      </div>
      {!member && (
        <>
          <div className="flex flex-col gap-2.5">
            <span className="text-body-sm text-[color:var(--text-secondary)]">
              {t.receives(brief.name)}
            </span>
            <MontageFiles {...brief} />
          </div>
          <WordField {...brief} />
          <div className="flex flex-col items-start gap-2">
            <Button
              disabled={pending}
              onClick={() => {
                setMissing(true);
                if (!holder)
                  return document.getElementById("montage-editor")?.focus();
                run(() =>
                  sendToEditor({
                    projectId: scope.projectId,
                    sheetId: scope.sheetId,
                    dueOn: brief.dueOn,
                    rushes: brief.rushes ?? "",
                  }),
                );
              }}
            >
              {t.submit}
            </Button>
            <FormMessage kind="error">{error}</FormMessage>
          </div>
        </>
      )}
    </div>
  );
}
