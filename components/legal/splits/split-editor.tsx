"use client";

import { IconPaperPlane2, IconPlus } from "nucleo-sharp-essential";
import { useEffect, useState } from "react";

import { Field } from "@/components/auth/field";
import { FieldError, FormMessage } from "@/components/auth/form-message";
import { AddHolder } from "@/components/legal/splits/add-holder";
import { HolderGroup } from "@/components/legal/splits/holder-group";
import { LinkHolderButton } from "@/components/legal/splits/link-holder-button";
import { SendMissList } from "@/components/legal/splits/send-miss-list";
import { SplitTotal } from "@/components/legal/splits/split-total";
import { useSplitDraft } from "@/components/legal/splits/use-split-draft";
import { useSplitSubmit } from "@/components/legal/splits/use-split-submit";
import { CreateContactDialog } from "@/components/network/create-contact-dialog";
import { StepSection } from "@/components/shell/journey/step-section";
import { Button } from "@/components/ui/button";
import { legalSplits } from "@/lib/i18n/fr/legal-splits";
import { publishersOf, type PublishingHint } from "@/lib/legal/splits/draft";
import { groupHolders, publisherKeysOf } from "@/lib/legal/splits/holders";
import type { SplitPersonOption } from "@/lib/legal/splits/party-actions";
import { publisherShareOf } from "@/lib/legal/splits/publisher-share";
import type { SplitLine } from "@/lib/legal/splits/queries";
import { unitsOf } from "@/lib/legal/splits/shares";

const fr = { legalSplits };

/**
 * A title's split as one list of right holders (proto « Proposé v3 »,
 * validated by Sacha on 17/12/2026): « Qui a créé « … » ? », a card per
 * creator — or per creators sharing a publisher, that publisher once under
 * them —, « Ajouter une personne » beside the title, the total under the
 * list, then « Annuler », « Enregistrer en brouillon », « Envoyer pour
 * confirmation ». No « Instrumental » box: nobody on the words is an
 * instrumental, deduced. Same rules as before (JUR-01, spec PDS of
 * 15/12/2026, § 5): one part per creator and per publisher in the same
 * 100 %, a publisher never chosen for the user, PDS Éditions without a
 * link; the database checks it all again.
 */
export function SplitEditor({
  projectId,
  masterId,
  title,
  initial,
  hints,
  version,
  onDone,
  onCancel,
}: {
  projectId: string;
  masterId: string;
  title: string;
  initial: SplitLine[];
  hints: Record<string, PublishingHint>;
  // The version this one follows: why it changes is asked.
  version: number | null;
  onDone: () => void;
  // « Annuler » only when there is somewhere to go back to (the split read,
  // opened by « Modifier la répartition »); a first split has none (Sacha,
  // 17/12/2026: « si j'appuie sur annuler, quoi ? »).
  onCancel?: () => void;
}) {
  const t = fr.legalSplits.editor;
  const s = useSplitDraft(masterId, initial, hints);
  const { draft } = s;
  const withNote = version !== null;
  const {
    root,
    errors,
    failure,
    misses,
    emailAdded,
    pending,
    sendingNow,
    saveDraft,
    send,
  } = useSplitSubmit({
    projectId,
    masterId,
    title,
    draft,
    withNote,
    onDone,
  });
  const [adding, setAdding] = useState(false);
  const [options, setOptions] = useState<SplitPersonOption[] | null>(null);
  // The creator whose « Nouvel éditeur dans le Réseau » is open.
  const [newFor, setNewFor] = useState<number | null>(null);
  const { publishers: loadPublishers } = s;
  useEffect(() => {
    void loadPublishers().then(setOptions);
    // Read once, when the editor opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const byKey = new Map(publishersOf(draft.creators).map((p) => [p.key, p]));
  const groups = groupHolders(draft.creators, publisherKeysOf).map((g) => ({
    creators: g.creators,
    publishers: g.publishers.flatMap((k) => byKey.get(k) ?? []),
  }));
  const partOf = (v: string) => unitsOf(v) ?? 0;
  const units = groups.flatMap((g) => [
    ...g.creators.map((c) => partOf(c.share)),
    ...g.publishers.map((p) => partOf(publisherShareOf(draft, p))),
  ]);

  return (
    // More air between the list and its total (Sacha, 17/12/2026).
    <div ref={root} className="flex flex-col gap-10">
      <StepSection
        title={t.title(title)}
        aside={
          !adding && (
            <Button
              type="button"
              variant="outline"
              className="ml-auto"
              onClick={() => setAdding(true)}
            >
              <IconPlus aria-hidden />
              {t.add}
            </Button>
          )
        }
      >
        <div className="flex flex-col gap-3">
          {groups.map((g) => (
            <HolderGroup
              key={g.creators[0]!.key}
              creators={g.creators}
              publishers={g.publishers}
              draft={draft}
              errors={errors}
              options={options}
              s={s}
              onNewPublisher={setNewFor}
            />
          ))}
          {adding && <AddHolder s={s} onClose={() => setAdding(false)} />}
          <FieldError id="split-music-error">
            {errors?.music ?? undefined}
          </FieldError>
        </div>
      </StepSection>
      <SplitTotal units={units} error={errors?.total} />
      {withNote && (
        <Field
          name="note"
          label={t.note}
          aria-required
          maxLength={2000}
          placeholder={t.notePlaceholder(version)}
          value={draft.note}
          error={errors?.note ?? undefined}
          onChange={(event) => s.setNote(event.target.value)}
        />
      )}
      <div className="flex flex-col gap-1.5">
        <FormMessage kind="error">
          {failure ??
            (errors && errors.count > 0 ? t.missingCount(errors.count) : null)}
        </FormMessage>
        <SendMissList
          projectId={projectId}
          misses={misses}
          onEmailAdded={emailAdded}
          linkButton={(name) => <LinkHolderButton s={s} name={name} />}
        />
      </div>
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        {onCancel && (
          <Button type="button" variant="ghost" onClick={onCancel}>
            {t.cancel}
          </Button>
        )}
        <Button
          type="button"
          variant="outline"
          disabled={pending}
          aria-busy={(pending && !sendingNow) || undefined}
          onClick={saveDraft}
        >
          {pending && !sendingNow ? t.saving : t.save}
        </Button>
        <Button
          type="button"
          disabled={pending}
          aria-busy={(pending && sendingNow) || undefined}
          onClick={send}
        >
          <IconPaperPlane2 aria-hidden />
          {pending && sendingNow ? t.sending : t.send}
        </Button>
      </div>
      <CreateContactDialog
        open={newFor !== null}
        onOpenChange={(open) => !open && setNewFor(null)}
        name=""
        roles={["publisher"]}
        kind="organization"
        onCreated={(id) => {
          const key = newFor;
          setNewFor(null);
          void loadPublishers(true).then((list) => {
            setOptions(list);
            const made = list.find((o) => o.contactId === id);
            if (key !== null && made)
              s.setPublisher(key, made.id, { contactId: id, name: made.label });
          });
        }}
      />
    </div>
  );
}
