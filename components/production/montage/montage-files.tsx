"use client";

import { IconPlus, IconXmark } from "nucleo-sharp-essential";
import { useRef, useState } from "react";

import { FieldError } from "@/components/auth/form-message";
import {
  FileTile,
  fileTilesClass,
  hostOf,
  shortUrl,
} from "@/components/production/montage/file-tile";
import { IconAction } from "@/components/ui/icon-action";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SavedInput } from "@/components/ui/saved-input";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { productionMontage } from "@/lib/i18n/fr/production-montage";
import { uploadProductionFile } from "@/lib/production/files/upload";
import type { MontageReference } from "@/lib/production/post/montage";
import { saveEditor } from "@/lib/production/post/montage-actions";
import {
  addPostReference,
  deletePostReference,
} from "@/lib/production/post/reference-actions";
import type { PostScope } from "@/lib/production/post/types";

const t = productionMontage.files;
const HTTPS = /^https:\/\/\S+\.\S+$/;

/**
 * What the editor works from: where the rushes are (told by the shoot, else
 * typed here), the Brief, the references of the Conception, then those added
 * for the edit, as tiles (Sacha, 01/01/2027). `canEdit`: « Ajouter une
 * référence », and a cross on the ones added here.
 */
export function MontageFiles({
  scope,
  rushes,
  briefHref,
  references,
  canEdit,
}: {
  scope: PostScope;
  rushes: string | null;
  briefHref: string | null;
  references: MontageReference[];
  canEdit: boolean;
}) {
  const [adding, setAdding] = useState(false);
  const remove = useWriteSubmit(undefined, t.removed);
  const link = rushes && /^https:\/\/\S+$/.test(rushes) ? rushes : null;
  return (
    <div className="flex flex-col gap-3">
      <ul className={fileTilesClass}>
        {rushes && (
          <FileTile
            kind="folder"
            name={t.rushes}
            detail={link ? hostOf(link) : rushes}
            href={link}
          />
        )}
        {briefHref && (
          <FileTile
            kind="file"
            name={t.brief}
            detail={t.briefFrom}
            href={briefHref}
          />
        )}
        {references.map((r) => {
          const name =
            r.title ?? (r.url ? shortUrl(r.url) : (r.note ?? t.reference));
          const id = r.id;
          return (
            <FileTile
              key={r.key}
              kind={r.kind}
              name={name}
              detail={[
                t.reference,
                r.kind === "link" && r.url ? hostOf(r.url) : null,
                r.kind === "file" ? t.file : null,
                r.note && r.note !== name ? r.note : null,
              ]
                .filter(Boolean)
                .join(" · ")}
              href={r.url}
              action={
                canEdit && id ? (
                  <IconAction
                    label={t.remove(name)}
                    icon={IconXmark}
                    variant="ghost"
                    size="icon-sm"
                    disabled={remove.pending}
                    onClick={() =>
                      remove.run(() =>
                        deletePostReference({
                          projectId: scope.projectId,
                          referenceId: id,
                        }),
                      )
                    }
                  />
                ) : undefined
              }
            />
          );
        })}
        {canEdit && !adding && (
          <li className="flex">
            <button
              type="button"
              onClick={() => setAdding(true)}
              className="flex min-h-14 flex-1 cursor-pointer items-center gap-3 rounded-lg border border-dashed border-[color:var(--border-default)] px-3 py-2.5 text-left text-body-sm font-medium outline-offset-2 hover:bg-[var(--surface-soft)] focus-visible:outline-2 focus-visible:outline-[color:var(--focus-ring)]"
            >
              <IconPlus
                aria-hidden
                className="size-4.5 text-[color:var(--text-secondary)]"
              />
              {t.add}
            </button>
          </li>
        )}
      </ul>
      {canEdit && !rushes && (
        <div className="flex max-w-2xl flex-col gap-1.5">
          <Label htmlFor="montage-rushes">{t.rushesField}</Label>
          <SavedInput
            id="montage-rushes"
            label={t.rushesField}
            value=""
            maxLength={1000}
            placeholder={t.rushesPlaceholder}
            doneMessage={t.rushesSaved}
            onSave={(text) =>
              saveEditor({
                projectId: scope.projectId,
                sheetId: scope.sheetId,
                rushes: text,
              })
            }
          />
        </div>
      )}
      {adding && <AddReference scope={scope} onDone={() => setAdding(false)} />}
      <FieldError id="montage-files-error">
        {remove.error ?? undefined}
      </FieldError>
    </div>
  );
}

function AddReference({
  scope,
  onDone,
}: {
  scope: PostScope;
  onDone: () => void;
}) {
  const [url, setUrl] = useState("");
  const picker = useRef<HTMLInputElement>(null);
  const { pending, error, setError, run } = useWriteSubmit(onDone, t.added);
  const base = {
    projectId: scope.projectId,
    sheetId: scope.sheetId,
    title: "",
    note: "",
  };
  const add = () => {
    const link = url.trim();
    if (!HTTPS.test(link)) {
      setError(t.missing);
      return document.getElementById("montage-reference")?.focus();
    }
    run(() => addPostReference({ ...base, kind: "link", url: link }));
  };
  return (
    <div className="flex max-w-2xl flex-col gap-1.5">
      <Label htmlFor="montage-reference">{t.addLabel}</Label>
      <div className="flex flex-wrap gap-2">
        <Input
          id="montage-reference"
          type="url"
          autoFocus
          autoComplete="off"
          value={url}
          placeholder={t.addPlaceholder}
          maxLength={2000}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "montage-reference-error" : undefined}
          className="h-10 min-w-48 flex-1"
          onChange={(e) => {
            setError(null);
            setUrl(e.target.value);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
            if (e.key === "Escape") {
              e.stopPropagation();
              onDone();
            }
          }}
        />
        <Button
          variant="outline"
          className="h-10"
          disabled={pending}
          onClick={add}
        >
          {t.addSubmit}
        </Button>
        <Button
          variant="outline"
          className="h-10"
          disabled={pending}
          onClick={() => picker.current?.click()}
        >
          {t.pickFile}
        </Button>
        <input
          ref={picker}
          type="file"
          hidden
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (!file) return;
            run(async () => {
              const uploaded = await uploadProductionFile({
                ...scope,
                kind: "reference",
                note: "",
                file,
              });
              if (!uploaded.ok) return uploaded;
              return addPostReference({
                ...base,
                kind: "file",
                fileId: uploaded.fileId,
              });
            });
          }}
        />
      </div>
      <FieldError id="montage-reference-error">{error ?? undefined}</FieldError>
    </div>
  );
}
