"use client";

import { useState } from "react";
import { toast } from "@/components/ui/toast";

import { TextareaField } from "@/components/auth/textarea-field";
import { useFramingAction } from "@/components/framing/use-framing-action";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { FormDialog } from "@/components/ui/form-dialog";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FormRow, FormRows } from "@/components/ui/form-row";
import { ToneCallout } from "@/components/ui/tone-callout";
import type { ActionResult } from "@/lib/framing/result";
import { strategyDocuments } from "@/lib/i18n/fr/strategy-documents";
import {
  requestBriefValidation,
  sendStrategyDocument,
} from "@/lib/strategy/actions/documents";

const fr = { strategyDocuments };

type Person = { personId: string; name: string };

/**
 * « Demander la validation » (ticket Stratégie § 9): the director always
 * validates; the owner may add the project's creative directors, whose
 * answers are then required too. `target`: the Brief de sortie (snapshotted
 * by the server on sending) or a version already written (any kind).
 */
export function SendForValidation({
  projectId,
  target,
  directorName,
  creatives,
  title,
  description,
  recap,
}: {
  projectId: string;
  target: { brief: true } | { documentId: string };
  directorName: string | null;
  creatives: Person[];
  // Dialog copy; defaults to the Brief de sortie's.
  title?: string;
  description?: string;
  // What is sent, said above the reviewers (MKT-S1-16).
  recap?: string;
}) {
  const t = fr.strategyDocuments;
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size="lg" onClick={() => setOpen(true)}>
        {t.request.open}
      </Button>
      <FormDialog
        open={open}
        onOpenChange={setOpen}
        title={title ?? t.request.title}
        description={description ?? t.request.body}
        closeLabel={t.close}
      >
        <SendForm
          send={(ids, note) =>
            "brief" in target
              ? requestBriefValidation(projectId, ids, note)
              : sendStrategyDocument(projectId, target.documentId, ids, note)
          }
          directorName={directorName}
          creatives={creatives}
          recap={recap}
          onDone={() => {
            setOpen(false);
            toast.success(t.request.sent);
          }}
          onCancel={() => setOpen(false)}
        />
      </FormDialog>
    </>
  );
}

function SendForm({
  send,
  directorName,
  creatives,
  recap,
  onDone,
  onCancel,
}: {
  send: (reviewerIds: string[], note: string) => Promise<ActionResult>;
  directorName: string | null;
  creatives: Person[];
  recap?: string;
  onDone: () => void;
  onCancel: () => void;
}) {
  const t = fr.strategyDocuments.request;
  const { pending, run } = useFramingAction();
  const [chosen, setChosen] = useState<Set<string>>(new Set());
  const [note, setNote] = useState("");
  const toggle = (id: string) =>
    setChosen((set) => {
      const next = new Set(set);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        run(() => send([...chosen], note), onDone);
      }}
    >
      {recap && <ToneCallout tone="info">{recap}</ToneCallout>}
      <FormRows>
        <FormRow label={t.director}>
          <p className="pt-2.5 text-body-md max-sm:pt-0">
            <span className="font-semibold">{directorName ?? t.director}</span>
            <span className="text-muted-foreground">
              {" · "}
              {t.directorAlways}
            </span>
          </p>
        </FormRow>
        <FormRow label={t.addReviewers}>
          {creatives.length === 0 ? (
            <p className="pt-2.5 text-body-md text-muted-foreground max-sm:pt-0">
              {t.noCreatives}
            </p>
          ) : (
            <ul className="flex flex-col gap-2 pt-2">
              {creatives.map((c) => (
                <li key={c.personId}>
                  <label className="flex items-center gap-3 text-body-md">
                    <Checkbox
                      checked={chosen.has(c.personId)}
                      onChange={() => toggle(c.personId)}
                    />
                    <span>
                      {c.name}
                      <span className="text-muted-foreground">
                        {" · "}
                        {t.creativeRole}
                      </span>
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          )}
        </FormRow>
        <TextareaField
          id="send-note"
          name="note"
          label={t.note}
          rows={3}
          maxLength={1000}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </FormRows>
      <DialogFormActions
        pending={pending}
        submitLabel={t.send}
        pendingLabel={t.sending}
        onCancel={onCancel}
      />
    </form>
  );
}
