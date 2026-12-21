"use client";

import { useState } from "react";

import { Field } from "@/components/auth/field";
import { FormMessage } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { legal } from "@/lib/i18n/fr/legal";
import { saveTitleSacem } from "@/lib/legal/confirmation/actions";
import {
  SACEM_DECLARATIONS,
  SACEM_HANDLERS,
  SACEM_STATES,
  type SacemDeclaration,
  type SacemHandler,
  type SacemState,
  type TitleSacem,
} from "@/lib/legal/sacem-titles";

const fr = { legal };

/** One question and its answer, on two lines: the words, the segments. */
function Question({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <p id={id} className="text-[length:var(--type-body-sm)] text-foreground">
        {label}
      </p>
      {children}
    </div>
  );
}

/**
 * A title's SACEM, decided or changed in its own step (audit du 04/12/2026,
 * B3: « Décider pour ce titre » led to the former Plan d'action, redirected
 * to a Confirmation that decides no title). « Une déclaration SACEM est-elle
 * à prévoir pour ce titre ? » Oui / Non / À confirmer; if yes, who declares
 * it (PDS or a named third party) and whether it is to do or already done.
 * Saving makes the title an exception to the project's rule; « Revenir à la
 * règle du projet » removes it (set_legal_sacem_title). `onDone`: the form
 * was opened by « Changer pour ce titre » and closes after.
 */
export function SacemTitleForm({
  projectId,
  masterId,
  title,
  sacem,
  onDone,
}: {
  projectId: string;
  masterId: string;
  title: string;
  sacem: TitleSacem | null;
  onDone?: () => void;
}) {
  const t = fr.legal.titles.sacemForm;
  const [declaration, setDeclaration] = useState<SacemDeclaration>(
    sacem?.declaration ?? "to_confirm",
  );
  const [handledBy, setHandledBy] = useState<SacemHandler>(
    sacem?.handledBy ?? "pds",
  );
  const [state, setState] = useState<SacemState>(sacem?.state ?? "to_do");
  const [thirdParty, setThirdParty] = useState(sacem?.thirdParty ?? "");
  const save = useWriteSubmit(onDone, t.saved(title));
  const reset = useWriteSubmit(onDone, t.reset(title));
  const id = `sacem-${masterId}`;
  const busy = save.pending || reset.pending;

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        save.run(() =>
          saveTitleSacem({
            projectId,
            masterId,
            declaration,
            handledBy: declaration === "yes" ? handledBy : null,
            state: declaration === "yes" ? state : null,
            thirdParty: thirdParty.trim() || null,
          }),
        );
      }}
    >
      <Question id={`${id}-q`} label={t.question}>
        <SegmentedControl<SacemDeclaration>
          aria-labelledby={`${id}-q`}
          options={SACEM_DECLARATIONS.map((value) => ({
            value,
            label: t.answers[value],
          }))}
          value={declaration}
          onChange={(value) => value && setDeclaration(value)}
        />
      </Question>
      {declaration === "yes" && (
        <>
          <Question id={`${id}-who`} label={t.who}>
            <SegmentedControl<SacemHandler>
              aria-labelledby={`${id}-who`}
              options={SACEM_HANDLERS.map((value) => ({
                value,
                label: t.handlers[value],
              }))}
              value={handledBy}
              onChange={(value) => value && setHandledBy(value)}
            />
          </Question>
          {handledBy === "third_party" && (
            <Field
              name={`${id}-third`}
              label={t.thirdParty}
              value={thirdParty}
              maxLength={200}
              onChange={(e) => setThirdParty(e.target.value)}
            />
          )}
          <Question id={`${id}-state`} label={t.state}>
            <SegmentedControl<SacemState>
              aria-labelledby={`${id}-state`}
              options={SACEM_STATES.map((value) => ({
                value,
                label: t.states[value],
              }))}
              value={state}
              onChange={(value) => value && setState(value)}
            />
          </Question>
        </>
      )}
      {(save.error || reset.error) && (
        <FormMessage kind="error">{save.error ?? reset.error}</FormMessage>
      )}
      <div className="flex flex-wrap justify-end gap-2">
        {sacem && !sacem.inherited && (
          <Button
            type="button"
            variant="outline"
            className="mr-auto"
            disabled={busy}
            onClick={() =>
              reset.run(() =>
                saveTitleSacem({
                  projectId,
                  masterId,
                  declaration: null,
                  handledBy: null,
                  state: null,
                  thirdParty: null,
                }),
              )
            }
          >
            {t.backToRule}
          </Button>
        )}
        {onDone && (
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={onDone}
          >
            {t.cancel}
          </Button>
        )}
        <Button type="submit" disabled={busy} aria-busy={save.pending}>
          {save.pending ? t.saving : t.save}
        </Button>
      </div>
    </form>
  );
}

/** « Changer pour ce titre »: the title's SACEM form, opened on demand. */
export function SacemTitleChange(
  props: Omit<Parameters<typeof SacemTitleForm>[0], "onDone">,
) {
  const [open, setOpen] = useState(false);
  if (!open)
    return (
      <Button
        variant="outline"
        className="self-start"
        onClick={() => setOpen(true)}
      >
        {fr.legal.titles.sacemForm.change}
      </Button>
    );
  return <SacemTitleForm {...props} onDone={() => setOpen(false)} />;
}
