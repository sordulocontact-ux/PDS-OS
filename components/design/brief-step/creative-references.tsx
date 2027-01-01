"use client";

import { IconPlus, IconXmark } from "nucleo-sharp-essential";
import { useState } from "react";

import { FieldError } from "@/components/auth/form-message";
import { AddLinkButton } from "@/components/design/brief-step/add-link-button";
import { TileName } from "@/components/design/refs/reference-tile";
import { ReferenceThumbnail } from "@/components/design/references/reference-thumbnail";
import { SettingsRow } from "@/components/settings/settings-row";
import { FileDropZone } from "@/components/ui/file-drop-zone";
import { IconAction } from "@/components/ui/icon-action";
import { toast } from "@/components/ui/toast";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { setReferenceTargets } from "@/lib/design/actions/reference-links";
import {
  DIRECTION_TARGET,
  REFERENCE_ACCEPT,
} from "@/lib/design/reference-rules";
import { uploadReferenceFile } from "@/lib/design/upload-reference";
import { designSteps } from "@/lib/i18n/fr/design-steps";
import { cn } from "@/lib/utils";

const fr = { designSteps };

const t = fr.designSteps.creativeBrief;

export type BriefReference = {
  id: string;
  name: string;
  href: string | null;
  thumbnail: string | null;
  // The groups it serves (target keys): the direction, a deliverable.
  targets: string[];
};

export const REFERENCES_FIELD = "creative-refs";

const gridClass =
  "grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))]";

/**
 * The references of the direction in the form: the pictures, each removed by
 * its cross (it leaves the brief, its file stays in the project), then the
 * zone that takes several files at once, and « Ajouter un lien ». A file is
 * named after itself, its rights « À vérifier », as the form of a reference
 * proposes.
 */
export function CreativeReferences({
  projectId,
  organizationId,
  references,
  error,
}: {
  projectId: string;
  organizationId: string;
  references: BriefReference[];
  error: string | null;
}) {
  const [left, setLeft] = useState(0);
  const [failures, setFailures] = useState<string[]>([]);
  const remove = useWriteSubmit(undefined, t.refRemoved);
  const errorId = `${REFERENCES_FIELD}-error`;
  const upload = async (files: File[]) => {
    setFailures([]);
    setLeft(files.length);
    const refused: string[] = [];
    for (const file of files) {
      const result = await uploadReferenceFile({
        organizationId,
        projectId,
        file,
        title: file.name.replace(/\.[^.]+$/, "").slice(0, 200),
        note: "",
        targets: [DIRECTION_TARGET],
        type: "reference",
        usage: "to_check",
      });
      if (!result.ok) refused.push(result.error);
      setLeft((n) => n - 1);
    }
    setFailures(refused);
    const done = files.length - refused.length;
    if (done > 0) toast.success(t.refsAdded(done));
  };
  return (
    <SettingsRow
      label={t.labels.refs}
      required
      error={error}
      errorId={errorId}
      stack
    >
      <div className="flex flex-col items-start gap-3">
        <div id={REFERENCES_FIELD} className={cn(gridClass, "w-full")}>
          {references.map((r) => (
            <div key={r.id} className="relative">
              <ReferencePicture reference={r} />
              <span className="absolute top-1.5 right-1.5 rounded-lg bg-card">
                <IconAction
                  label={t.removeRef(r.name)}
                  icon={IconXmark}
                  size="icon-sm"
                  disabled={remove.pending}
                  onClick={() =>
                    remove.run(() =>
                      setReferenceTargets(
                        projectId,
                        r.id,
                        r.targets.filter((k) => k !== DIRECTION_TARGET),
                      ),
                    )
                  }
                />
              </span>
            </div>
          ))}
          <FileDropZone
            label={left > 0 ? t.refsSending(left) : t.addImages}
            accept={REFERENCE_ACCEPT}
            multiple
            disabled={left > 0}
            icon={IconPlus}
            describedBy={error ? errorId : undefined}
            className={cn("aspect-[4/3] px-2 py-2", error && "border-error")}
            onFiles={(files) => void upload(files)}
          />
        </div>
        <AddLinkButton projectId={projectId} />
        {(failures.length > 0 || remove.error) && (
          <FieldError id={`${REFERENCES_FIELD}-refusal`}>
            {remove.error ?? failures.join(" ")}
          </FieldError>
        )}
      </div>
    </SettingsRow>
  );
}

/** One reference as its picture (or its name), which opens it. */
export function ReferencePicture({
  reference: r,
}: {
  reference: BriefReference;
}) {
  return (
    <a
      href={r.href ?? undefined}
      target="_blank"
      rel="noreferrer"
      title={r.name}
      aria-label={r.name}
      className="relative block aspect-[4/3] overflow-hidden rounded-xl bg-[var(--surface-soft)]"
    >
      {r.thumbnail ? (
        <ReferenceThumbnail
          src={r.thumbnail}
          fallback={<TileName name={r.name} />}
        />
      ) : (
        <TileName name={r.name} />
      )}
    </a>
  );
}

/** The references to read, in the brief sent. */
export function ReferencePictures({
  references,
}: {
  references: BriefReference[];
}) {
  return (
    <span className="block">
      {/* A line of no height: the row's label sits at the top of the
          pictures, not on their foot. */}
      <span aria-hidden className="block h-0">
        &#8203;
      </span>
      <span className={gridClass}>
        {references.map((r) => (
          <ReferencePicture key={r.id} reference={r} />
        ))}
      </span>
    </span>
  );
}
