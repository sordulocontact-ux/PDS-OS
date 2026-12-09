import Link from "next/link";

import { StatusBadge } from "@/components/ui/status-badge";
import type { WrittenRecord } from "@/lib/assistant/drafts";
import { assistant } from "@/lib/i18n/fr/assistant";
import { reviewTone } from "@/lib/ui/state-tones";

const fr = { assistant };

/**
 * What PO saved at once because the user asked (Sacha, 07/12/2026: « presque
 * pas de validation »): one line each, its values and where it is seen. Kept
 * in the conversation's history with the answer, so a reload shows it saved.
 */
export function WrittenCard({ records }: { records: WrittenRecord[] }) {
  const t = fr.assistant.drafts;
  return (
    <section
      aria-label={t.writtenCard(records.length)}
      className="grid gap-3 rounded-xl border border-border bg-card p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium">{t.writtenCard(records.length)}</p>
        <StatusBadge tone={reviewTone.confirmed} size="sm">
          {t.saved}
        </StatusBadge>
      </div>
      <ul className="grid divide-y divide-border">
        {records.map((r, i) => (
          <li
            key={i}
            className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-2 first:pt-0 last:pb-0"
          >
            <div className="grid min-w-0 gap-0.5">
              <p className="text-sm">{r.title}</p>
              {(r.detail || r.note) && (
                <p className="text-xs text-muted-foreground">
                  {[r.detail, r.note].filter(Boolean).join(" · ")}
                </p>
              )}
            </div>
            <Link
              href={r.link.href}
              className="text-xs font-medium underline underline-offset-4"
            >
              {t.open} : {r.link.label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
