"use client";

import { IconMicrophone } from "nucleo-sharp-essential";
import { useState, useTransition } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { TextareaField } from "@/components/auth/textarea-field";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { VoiceFieldControl } from "@/components/voice/voice-field-control";
import { readBriefNotes } from "@/lib/framing/actions/brief-form";
import { talkWords } from "@/lib/i18n/fr/brief-talk";
import { framingBrief } from "@/lib/i18n/fr/framing-brief";

const fr = { framingBrief, talkWords };
const NOTES = "brief-notes";

/**
 * « Dicter ou coller des notes » (proto cadrage-simple, kept by the Brief
 * in conversation, 14/12/2026): a discreet action at the head of the
 * conversation, never imposed on its way. PO reads the notes as it reads
 * an exchange and fills only the empty lines; what it understood comes
 * back in its recap, to confirm (« C'est bien ça ? »).
 */
export function BriefNotes({ projectId }: { projectId: string }) {
  const t = fr.framingBrief.notes;
  const [notes, setNotes] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reading, start] = useTransition();

  const fill = () =>
    start(async () => {
      setError(null);
      if (!notes?.trim()) return setError(t.empty);
      const result = await readBriefNotes(projectId, notes);
      if (!result.ok) return setError(result.error);
      toast.success(t.filled(result.filled));
      setNotes(null);
    });

  if (notes === null)
    return (
      <Button size="sm" variant="outline" onClick={() => setNotes("")}>
        <IconMicrophone aria-hidden />
        {fr.talkWords.notes.open}
      </Button>
    );
  return (
    <div className="flex w-full flex-col gap-3 rounded-xl border border-[color:var(--border-hairline)] bg-[var(--surface-soft)] p-4">
      <TextareaField
        id={NOTES}
        name="notes"
        label={t.label}
        rows={4}
        maxLength={6000}
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        addon={<VoiceFieldControl fieldId={NOTES} />}
        autoFocus
      />
      <FormMessage kind="error">{error}</FormMessage>
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="outline" size="sm" onClick={() => setNotes(null)}>
          {t.close}
        </Button>
        <Button
          size="sm"
          disabled={reading}
          aria-busy={reading || undefined}
          onClick={fill}
        >
          {reading ? t.filling : t.fill}
        </Button>
      </div>
    </div>
  );
}
