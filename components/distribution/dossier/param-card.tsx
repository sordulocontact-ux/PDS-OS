"use client";

import { useState } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { fieldIcon } from "@/components/distribution/dossier/field-icon";
import {
  dossierAnchor,
  useDossierError,
} from "@/components/distribution/dossier/dossier-try";
import { CoverThumb } from "@/components/distribution/params/cover-thumb";
import {
  patchOf,
  TerritoriesEditor,
} from "@/components/distribution/params/param-editors";
import { Button } from "@/components/ui/button";
import { FactCard, FactSlot } from "@/components/ui/fact-card";
import { FactSourceHint } from "@/components/ui/fact-source-hint";
import { PickList } from "@/components/ui/pick-list";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { updateDistributionParams } from "@/lib/distribution/params-actions";
import { paramValue, type ParamsData } from "@/lib/distribution/params-view";
import { distributionJourney } from "@/lib/i18n/fr/distribution-journey";

const fr = { distributionJourney };

const t = fr.distributionJourney.params;
const doc = fr.distributionJourney.doc;

type CardField = "territories" | "cover";

/**
 * The territories or the cover as a card of the delivery file, among the
 * values read there (audit du 04/12/2026: the Paramètres folded into the
 * Dossier; the price, the dates and who validates are a form of their own,
 * `PricingForm`). At rest it reads; a click opens its field on place (a list
 * for the cover), « Enregistrer » writes it (updateDistributionParams, the
 * owner only, until the sending). Still to say and expected: a dashed slot,
 * in red with its reason once a sending was tried. `hint`: where it comes
 * from, behind ⓘ, only where it teaches the reader something.
 */
export function ParamCard({
  data,
  field,
  hint,
  alsoKey,
}: {
  data: ParamsData;
  field: CardField;
  hint?: string | null;
  // A blocker of the Préparation this card settles (the cover not chosen
  // yet): its reason in red here, and the focus here.
  alsoKey?: string;
}) {
  const [open, setOpen] = useState(false);
  const icon = fieldIcon(field);
  const [fieldError, setFieldError] = useState<string>();
  const ownError = useDossierError(`param:${field}`);
  const alsoError = useDossierError(alsoKey ?? "");
  const error = ownError ?? (alsoKey ? alsoError : null);
  const close = () => {
    setOpen(false);
    setFieldError(undefined);
  };
  const submit = useWriteSubmit(close, t.done[field]);
  const value = paramValue(data, field);
  const label = t.labels[field];
  const id = dossierAnchor(alsoKey ?? `param:${field}`);
  // Inside a card that is itself the button: read with it, not focusable.
  const badge = hint ? (
    <FactSourceHint label={hint} inert={data.canEdit} />
  ) : undefined;

  if (open && data.canEdit) {
    const save = (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (field === "cover") return;
      const result = patchOf(field, new FormData(event.currentTarget), data);
      if ("error" in result) return setFieldError(result.error);
      submit.run(() =>
        updateDistributionParams(
          {
            projectId: data.projectId,
            releaseId: data.releaseId,
            patch: result.patch,
          },
          t.done[field],
        ),
      );
    };
    const editor =
      field === "territories" ? (
        <TerritoriesEditor data={data} error={fieldError} />
      ) : (
        <PickList
          groups={[
            {
              options: data.sheets.map((s) => ({
                id: s.id,
                label: s.title,
                detail: s.line,
              })),
            },
          ]}
          selectedId={data.cover?.id ?? null}
          done={t.done.cover}
          onChoose={(sheet) =>
            updateDistributionParams(
              {
                projectId: data.projectId,
                releaseId: data.releaseId,
                patch: { coverSheetId: sheet },
              },
              t.done.cover,
            )
          }
          onDone={close}
        />
      );
    return (
      <form
        id={id}
        noValidate
        onSubmit={save}
        onKeyDown={(e) => e.key === "Escape" && close()}
        className="flex min-w-0 flex-col gap-3 rounded-xl border border-[color:var(--selection-border)] bg-card p-4 md:col-span-2"
      >
        <span className="text-caption text-[color:var(--text-secondary)]">
          {label}
        </span>
        {editor}
        <FormMessage kind="error">{submit.error}</FormMessage>
        <div className="flex flex-wrap justify-end gap-2">
          <Button type="button" variant="outline" size="sm" onClick={close}>
            {t.cancel}
          </Button>
          {field !== "cover" && (
            <Button
              type="submit"
              size="sm"
              disabled={submit.pending}
              aria-busy={submit.pending || undefined}
            >
              {t.save}
            </Button>
          )}
        </div>
      </form>
    );
  }

  if (value === null || (field === "cover" && !data.cover))
    return (
      <FactSlot
        id={id}
        icon={icon}
        label={`${label}${data.canEdit && field !== "cover" ? " *" : ""}`}
        actionText={doc.choose[field]}
        emptyLabel={t.toFill}
        onClick={data.canEdit ? () => setOpen(true) : undefined}
        error={error}
      />
    );

  return (
    <FactCard
      id={id}
      icon={icon}
      label={label}
      badge={badge}
      value={
        field === "cover" && data.cover ? (
          <span className="flex items-center gap-3">
            <CoverThumb title={data.cover.title} />
            <span>{data.cover.title}</span>
          </span>
        ) : (
          value
        )
      }
      error={error}
      onClick={data.canEdit ? () => setOpen(true) : undefined}
      actionLabel={doc.changeOf(label)}
    />
  );
}
