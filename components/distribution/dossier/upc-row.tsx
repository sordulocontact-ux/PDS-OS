"use client";

import { useState } from "react";

import { SettingsRow } from "@/components/settings/settings-row";
import { Input } from "@/components/ui/input";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import type { ParamsData } from "@/lib/distribution/params-view";
import { setReleaseUpc } from "@/lib/distribution/upc-actions";
import { distributionJourney } from "@/lib/i18n/fr/distribution-journey";

const fr = { distributionJourney };

const t = fr.distributionJourney.upc;
const doc = fr.distributionJourney.doc;

/** The release's UPC in « Prix et dates » being prepared, saved when its
 * field is left; the code checks it (12 or 13 digits, its check digit) and
 * says why in red. Once the dossier is sent, `UpcCard` keeps it editable. */
export function UpcRow({ id, data }: { id: string; data: ParamsData }) {
  const saved = data.upc ?? "";
  const [text, setText] = useState(saved);
  const { error, setError, run } = useWriteSubmit(undefined, t.saved);
  return (
    <SettingsRow
      label={doc.upc}
      htmlFor={id}
      error={error}
      errorId={`${id}-error`}
    >
      <Input
        id={id}
        value={text}
        inputMode="numeric"
        maxLength={40}
        placeholder={doc.upcPlaceholder}
        readOnly={!data.upcEditable}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className="h-10 w-48 tabular-nums"
        onChange={(e) => {
          setError(null);
          setText(e.target.value);
        }}
        onBlur={() => {
          if (text.trim() === saved) return;
          run(() =>
            setReleaseUpc(
              data.projectId,
              text.trim(),
              data.releaseId ?? undefined,
            ),
          );
        }}
        onKeyDown={(e) => {
          if (e.key !== "Enter") return;
          e.preventDefault();
          e.currentTarget.blur();
        }}
      />
    </SettingsRow>
  );
}
