"use client";

import type { TermControlProps } from "@/components/deals/terms/term-control";
import { useTermDraft } from "@/components/deals/terms/use-term-draft";
import { Textarea } from "@/components/ui/textarea";
import type { TermValue } from "@/lib/deals/terms";
import { dealNegotiation } from "@/lib/i18n/fr/deal-negotiation";

const t = dealNegotiation.examples;

/** A term in words, given when its zone is left, emptied with it. A term a
 * person added keeps its name (changed from its pencil). */
export function TermText({
  id,
  label,
  value,
  onChange,
  invalid,
  describedBy,
  termKey,
  artist,
}: TermControlProps<TermValue<"text" | "custom">> & {
  termKey: string;
  artist: string;
}) {
  const { draft, setDraft, send } = useTermDraft(value, (v) => v?.text ?? "");
  const named = value && "label" in value ? value.label : null;
  const examples: Record<string, string> = {
    credits: t.credits(artist),
    promo: t.promo,
  };
  return (
    <Textarea
      id={id}
      aria-label={label}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
      value={draft}
      rows={2}
      maxLength={1000}
      placeholder={examples[termKey]}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => {
        const text = draft.trim();
        if (text === (value?.text ?? "")) return;
        // The name of a term added without its words says nothing: what was
        // agreed stays until it is taken out.
        if (!text && named !== null) return setDraft(value?.text ?? "");
        const next = !text
          ? null
          : named !== null
            ? { label: named, text }
            : { text };
        send(draft, next);
        onChange(next);
      }}
    />
  );
}
