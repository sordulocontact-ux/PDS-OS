"use client";

import { useRef, useState } from "react";

import { Field } from "@/components/auth/field";
import { FieldError, FormMessage } from "@/components/auth/form-message";
import { YesNoLine, YesNoLines } from "@/components/legal/sons/yes-no-line";
import { Button } from "@/components/ui/button";
import { ChoiceCards } from "@/components/ui/choice-cards";
import { InfoButton } from "@/components/ui/info-button";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { masterSource } from "@/lib/i18n/fr/master-source";
import { confirmSource } from "@/lib/master-workflow/source-actions";
import type { SourceTitle } from "@/lib/master-workflow/source-step";
import { formatDay } from "@/lib/utils/day";

import { SourceVersionPick } from "./source-version-pick";

const fr = { masterSource };

const t = fr.masterSource;

/**
 * « Dernière version détectée » then the vocals and, when they are not
 * final, « Attendre / Anticiper » (proto `master-v2.html`): the newest
 * version shown as its document, another one picked from a menu, every missing
 * answer in red at the first try (never a disabled button).
 */
export function SourceForm({
  projectId,
  title,
  mixV1Due,
  imports,
  onCancel,
  organizationId,
}: {
  projectId: string;
  title: SourceTitle;
  mixV1Due: string | null;
  // manage_catalog: the file card's « Remplacer », « Supprimer ».
  organizationId: string | null;
  // « Importer une version », under the version (Sacha, 09/11/2026).
  imports?: React.ReactNode;
  // « Annuler » when the form reopens a confirmed source.
  onCancel?: () => void;
}) {
  const detected = title.candidates[0];
  // The confirmed source when « Changer la source » reopens the form and it
  // is still a candidate, else the newest.
  const kept = title.candidates.find(
    (c) => c.id === title.current?.version?.id,
  );
  const [fileId, setFileId] = useState<string | null>(
    kept?.id ?? detected?.id ?? null,
  );
  // A version dropped by « Remplacer » or « Importer une version » arrives
  // in the props after the revalidation: the form follows it, never the one
  // it replaced (test of 29/11/2026: v3 confirmed right after v4 was
  // dropped). Same when the picked version is deleted.
  const [newest, setNewest] = useState(detected?.id);
  if (
    detected?.id !== newest ||
    (fileId && !title.candidates.some((c) => c.id === fileId))
  ) {
    setNewest(detected?.id);
    setFileId(detected?.id ?? null);
  }
  const [vocals, setVocals] = useState<"yes" | "no" | null>(null);
  const [plan, setPlan] = useState<"wait" | "anticipate" | null>(null);
  const [pending, setPendingText] = useState("");
  const [tried, setTried] = useState(false);
  const first = useRef<HTMLDivElement>(null);
  const submit = useWriteSubmit(() => onCancel?.(), t.done);
  const chosen = title.candidates.find((c) => c.id === fileId);
  const errors = {
    version: !fileId ? t.errors.version : undefined,
    vocals: !vocals ? t.errors.vocals : undefined,
    plan: vocals === "no" && !plan ? t.errors.plan : undefined,
  };

  return (
    <form
      noValidate
      className="flex flex-col gap-9"
      onSubmit={(event) => {
        event.preventDefault();
        setTried(true);
        if (errors.version || errors.vocals || errors.plan || !fileId) {
          first.current?.querySelector<HTMLInputElement>("input")?.focus();
          return;
        }
        submit.run(() =>
          confirmSource({
            projectId,
            masterId: title.id,
            fileId,
            vocalsFinal: vocals === "yes",
            vocalsPending: pending.trim() || null,
            plan: vocals === "no" ? plan : null,
          }),
        );
      }}
    >
      <div ref={first} className="flex flex-col gap-1.5">
        <SourceVersionPick
          id={title.id}
          candidates={title.candidates}
          currentId={title.current?.version?.id ?? null}
          value={fileId ?? ""}
          onChange={setFileId}
          imports={imports}
          organizationId={organizationId}
        />
        {tried && (
          <FieldError id="source-version-error">{errors.version}</FieldError>
        )}
      </div>

      {/* A yes-or-no answer is a line (PRINCIPES 4, audit Master du
          04/12/2026: two cards of a sentence each for « Oui / Non »). */}
      <YesNoLines>
        <YesNoLine
          id={`vocals-${title.id}`}
          label={`${t.vocals.question} *`}
          value={vocals}
          onChange={setVocals}
          editable
          error={tried ? errors.vocals : undefined}
        />
      </YesNoLines>

      {vocals === "no" && (
        <>
          <Field
            name={`pending-${title.id}`}
            label={t.vocals.pending}
            hint={t.vocals.pendingHint}
            value={pending}
            maxLength={200}
            onChange={(e) => setPendingText(e.target.value)}
          />
          <div className="flex flex-col gap-1.5">
            <ChoiceCards
              name={`plan-${title.id}`}
              legend={t.plan.legendShort}
              required
              columns={2}
              value={plan}
              onChange={setPlan}
              // The consequence of each way in its ⓘ (audit du 04/12/2026:
              // three lines each, written for the code).
              choices={[
                {
                  value: "wait",
                  label: t.plan.wait,
                  aside: (
                    <InfoButton iconOnly label={t.plan.why} title={t.plan.wait}>
                      <p>
                        {t.plan.waitHint(
                          title.artists,
                          mixV1Due ? formatDay(mixV1Due) : null,
                        )}
                      </p>
                    </InfoButton>
                  ),
                },
                {
                  value: "anticipate",
                  label: t.plan.anticipate,
                  aside: (
                    <InfoButton
                      iconOnly
                      label={t.plan.why}
                      title={t.plan.anticipate}
                    >
                      <p>{t.plan.anticipateHint(chosen?.fileName ?? "")}</p>
                    </InfoButton>
                  ),
                },
              ]}
            />
            {tried && (
              <FieldError id="source-plan-error">{errors.plan}</FieldError>
            )}
          </div>
        </>
      )}

      <div className="flex flex-col gap-3">
        <FormMessage kind="error">{submit.error}</FormMessage>
        <div className="flex flex-wrap justify-end gap-2">
          {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel}>
              {t.current.cancel}
            </Button>
          )}
          <Button
            type="submit"
            disabled={submit.pending}
            aria-busy={submit.pending || undefined}
          >
            {submit.pending ? t.submitting : t.submit}
          </Button>
        </div>
      </div>
    </form>
  );
}
