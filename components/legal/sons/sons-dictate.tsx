"use client";

import { useState, useTransition } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { TextareaField } from "@/components/auth/textarea-field";
import { Button } from "@/components/ui/button";
import { VoiceFieldControl } from "@/components/voice/voice-field-control";
import { auth } from "@/lib/i18n/fr/auth";
import { legalCollective } from "@/lib/i18n/fr/legal-collective";
import type { DossierNoun } from "@/lib/legal/intake/sons";
import {
  readSonsPeople,
  type SonsReading,
} from "@/lib/legal/intake/sons-read-actions";

const fr = { auth, legalCollective };

const FIELD = "sons-dictate";

export type SonsRead = Extract<SonsReading, { ok: true }>["people"];

/**
 * « Dicter ou coller » (proto « juridique-par-son »): the shortcut by AI of
 * « Questions sur les sons ». What is said or pasted, PO reads it son by
 * son (readSonsPeople) and the same list is filled, each line with the
 * words it comes from; the person corrects line by line, nothing is kept
 * before « Passer à la confirmation ».
 */
export function SonsDictate({
  projectId,
  onRead,
  onClose,
  noun,
}: {
  projectId: string;
  noun: DossierNoun;
  onRead: (people: SonsRead) => void;
  onClose: () => void;
}) {
  const t = fr.legalCollective.dictate;
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [reading, startReading] = useTransition();
  const read = () =>
    startReading(async () => {
      setError(null);
      if (!text.trim()) return setError(fr.legalCollective.errors.field);
      const result = await readSonsPeople({ projectId, text });
      if (result.ok) return onRead(result.people);
      setError(
        result.error === "quota"
          ? result.message
          : result.error === "provider"
            ? t.failed
            : fr.auth.errors.forbidden,
      );
    });
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-[color:var(--border-hairline)] bg-card p-4">
      <TextareaField
        id={FIELD}
        name="text"
        label={fr.legalCollective.nouns[noun].dictate}
        hint={fr.legalCollective.nouns[noun].hint}
        rows={4}
        maxLength={4000}
        value={text}
        onChange={(event) => setText(event.target.value)}
        addon={<VoiceFieldControl fieldId={FIELD} />}
        autoFocus
      />
      <FormMessage kind="error">{error}</FormMessage>
      <div className="flex flex-wrap justify-end gap-2">
        <Button type="button" variant="outline" onClick={onClose}>
          {t.close}
        </Button>
        <Button
          type="button"
          disabled={reading}
          aria-busy={reading || undefined}
          onClick={read}
        >
          {reading ? t.reading : t.read}
        </Button>
      </div>
    </div>
  );
}
