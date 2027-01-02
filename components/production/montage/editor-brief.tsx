"use client";

import { MontageFiles } from "@/components/production/montage/montage-files";
import { FieldError } from "@/components/auth/form-message";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SavedTextArea } from "@/components/ui/saved-text-area";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { productionMontage } from "@/lib/i18n/fr/production-montage";
import type { MontageReference } from "@/lib/production/post/montage";
import { saveEditor } from "@/lib/production/post/montage-actions";
import type { PostScope } from "@/lib/production/post/types";

const t = productionMontage.send;

/** What the page gives the editor, edited on both of its states. */
export type EditorBriefProps = {
  scope: PostScope;
  // Their first name, for the words around; null while nobody is chosen.
  name: string | null;
  dueOn: string | null;
  word: string | null;
  rushes: string | null;
  briefHref: string | null;
  references: MontageReference[];
  canEdit: boolean;
};

/** When the edit is awaited, saved at the choice. */
export function DueField({
  scope,
  dueOn,
}: Pick<EditorBriefProps, "scope" | "dueOn">) {
  const { error, run } = useWriteSubmit(undefined, t.dueSaved);
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor="montage-due">{t.due}</Label>
      <Input
        key={dueOn}
        id="montage-due"
        type="date"
        defaultValue={dueOn ?? ""}
        className="h-10 w-44"
        onChange={(e) => {
          const day = e.target.value || null;
          if (day !== dueOn)
            run(() =>
              saveEditor({
                projectId: scope.projectId,
                sheetId: scope.sheetId,
                dueOn: day,
              }),
            );
        }}
      />
      <FieldError id="montage-due-error">{error ?? undefined}</FieldError>
    </div>
  );
}

/** A word for the editor: what is expected, what to keep. */
export function WordField({
  scope,
  name,
  word,
}: Pick<EditorBriefProps, "scope" | "name" | "word">) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor="montage-word">{t.word(name)}</Label>
      <SavedTextArea
        id="montage-word"
        label={t.word(name)}
        value={word ?? ""}
        rows={2}
        placeholder={t.wordPlaceholder}
        doneMessage={t.wordSaved}
        onSave={(text) =>
          saveEditor({
            projectId: scope.projectId,
            sheetId: scope.sheetId,
            word: text,
          })
        }
      />
    </div>
  );
}

/** « Ce que Hugo a reçu »: the files, the word and the date, folded under
 * the link once it left. */
export function EditorBrief(props: EditorBriefProps) {
  return (
    <div className="flex flex-col gap-4">
      <MontageFiles {...props} />
      {props.canEdit ? (
        <>
          <WordField {...props} />
          <DueField {...props} />
        </>
      ) : (
        props.word && (
          <p className="text-body-sm whitespace-pre-line">{props.word}</p>
        )
      )}
    </div>
  );
}
