"use client";

import { IconPlus } from "nucleo-sharp-essential";
import { useEffect, useRef, useState, useTransition } from "react";

import { Field } from "@/components/auth/field";
import { FieldError, FormMessage } from "@/components/auth/form-message";
import { SplitEditorRow } from "@/components/legal/splits/split-editor-row";
import {
  SplitParts,
  SplitPublisherParts,
} from "@/components/legal/splits/split-parts";
import { SplitPublishingRow } from "@/components/legal/splits/split-publishing-row";
import { useSplitDraft } from "@/components/legal/splits/use-split-draft";
import { Fold } from "@/components/ui/fold";
import { StepSection } from "@/components/shell/journey/step-section";
import { Button } from "@/components/ui/button";
import { CheckboxField } from "@/components/ui/checkbox-field";
import { FactRows } from "@/components/ui/fact-row";
import { setMasterInstrumental } from "@/lib/catalog/master/instrumental-actions";
import { legalSplits } from "@/lib/i18n/fr/legal-splits";
import { saveSplitDraft } from "@/lib/legal/splits/actions";
import {
  draftErrors,
  entriesOf,
  isLyricRole,
  isMusicRole,
  type DraftErrors,
  type PublishingHint,
} from "@/lib/legal/splits/draft";
import type { SplitLine } from "@/lib/legal/splits/queries";

const fr = { legalSplits };

/**
 * A title's split (recette Juridique V1, JUR-01), in three distinct
 * sections: who created what, who publishes each creator's share, then the
 * parts of the work — one per creator and per publisher, typed by a
 * person, never proposed. Misses are shown on « Enregistrer » only, each on
 * its field, counted above the button, focus on the first. Under 100 % the
 * draft is saved with what is left to give; above, refused with the points
 * too many (spec PDS of 15/12/2026, § 5); the database checks it and whom
 * each publisher represents again.
 */
export function SplitEditor({
  projectId,
  masterId,
  initial,
  hints,
  instrumental: startInstrumental,
  version,
  onDone,
  onCancel,
}: {
  projectId: string;
  masterId: string;
  initial: SplitLine[];
  hints: Record<string, PublishingHint>;
  // « Instrumental » on the title as it is now.
  instrumental: boolean;
  // The version this one follows: why it changes is asked.
  version: number | null;
  onDone: () => void;
  onCancel: () => void;
}) {
  const t = fr.legalSplits.editor;
  const s = useSplitDraft(masterId, initial, hints, startInstrumental);
  const { draft, instrumental } = s;
  const [errors, setErrors] = useState<DraftErrors | null>(null);
  const [tried, setTried] = useState(0);
  const [failure, setFailure] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const [pending, startTransition] = useTransition();
  const withNote = version !== null;
  // Once tried, the errors follow what is corrected.
  const shown = errors ? draftErrors(draft, withNote, instrumental) : null;

  useEffect(() => {
    if (!tried) return;
    root.current
      ?.querySelector<HTMLElement>('[aria-invalid="true"]')
      ?.focus({ preventScroll: false });
  }, [tried]);

  function save() {
    setFailure(null);
    const found = draftErrors(draft, withNote, instrumental);
    setErrors(found);
    if (found.count > 0) return setTried((n) => n + 1);
    startTransition(async () => {
      // « Instrumental » belongs to the title: written there, once.
      if (instrumental !== startInstrumental) {
        const flag = await setMasterInstrumental(masterId, instrumental);
        if (!flag.ok) return setFailure(flag.error);
      }
      const result = await saveSplitDraft({
        projectId,
        masterId,
        note: draft.note,
        lines: entriesOf(draft),
      });
      if (!result.ok) return setFailure(result.error);
      onDone();
    });
  }

  const list = (kind: "lyrics" | "music") => {
    const rows = draft.creators.filter((c) =>
      kind === "lyrics"
        ? isLyricRole(c.role)
        : isMusicRole(c.role) || c.role === null,
    );
    return (
      <>
        {rows.length > 0 && (
          <ul className="flex flex-col gap-3">
            {rows.map((creator) => (
              <SplitEditorRow
                key={creator.key}
                kind={kind}
                row={creator}
                load={s.people}
                errors={shown?.creators[creator.key] ?? null}
                onPick={(change, credit) =>
                  s.pickIn(kind, creator.key, change, credit)
                }
                onRole={(role) => s.setCreator(creator.key, { role })}
                onRemove={() => s.remove(kind, creator.key)}
              />
            ))}
          </ul>
        )}
        {!(kind === "lyrics" && instrumental) && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="self-start"
            onClick={() => s.add(kind)}
          >
            <IconPlus aria-hidden />
            {t.add}
          </Button>
        )}
      </>
    );
  };

  return (
    <div ref={root} className="flex flex-col gap-3.5 modern:gap-4">
      <StepSection title={t.lyrics}>
        {list("lyrics")}
        <CheckboxField
          label={t.instrumental}
          checked={instrumental}
          onChange={s.setInstrumental}
        />
        {shown?.lyrics && (
          <FieldError id="split-lyrics-error">{shown.lyrics}</FieldError>
        )}
      </StepSection>
      <StepSection title={t.music}>
        {list("music")}
        {shown?.music && (
          <FieldError id="split-music-error">{shown.music}</FieldError>
        )}
      </StepSection>
      <StepSection title={t.parts}>
        <SplitParts
          draft={draft}
          errors={shown}
          onCreator={(key, share) => s.setCreator(key, { share })}
        />
      </StepSection>
      <StepSection title={t.publishing}>
        <FactRows>
          {draft.creators.map((creator) => (
            <SplitPublishingRow
              key={creator.key}
              creator={creator}
              load={s.publishers}
              errors={shown?.creators[creator.key] ?? null}
              onChange={(change) => s.setCreator(creator.key, change)}
            />
          ))}
        </FactRows>
        <SplitPublisherParts
          draft={draft}
          errors={shown}
          onPublisher={s.setPublisherShare}
        />
      </StepSection>
      {withNote && (
        <Field
          name="note"
          label={t.note}
          aria-required
          maxLength={2000}
          placeholder={t.notePlaceholder(version)}
          value={draft.note}
          error={shown?.note ?? undefined}
          onChange={(event) => s.setNote(event.target.value)}
        />
      )}
      <FormMessage kind="error">
        {failure ??
          (shown && shown.count > 0 ? t.missingCount(shown.count) : null)}
      </FormMessage>
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" size="lg" onClick={onCancel}>
          {fr.legalSplits.public.cancel}
        </Button>
        <Button
          type="button"
          size="lg"
          disabled={pending}
          aria-busy={pending || undefined}
          onClick={save}
        >
          {pending ? t.saving : t.save}
        </Button>
      </div>
      <Fold summary={t.helpTitle}>
        <ul className="flex flex-col gap-1.5 text-[length:var(--type-body-sm)] text-[color:var(--text-secondary)]">
          {t.help.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </Fold>
    </div>
  );
}
