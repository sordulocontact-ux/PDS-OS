import { StatusDot } from "@/components/ui/status-dot";
import { ViewLink } from "@/components/ui/view-link";
import { masterReceived } from "@/lib/i18n/fr/master-received";
import {
  sourceCounts,
  sourceTone,
  type TitleAudioStatus,
} from "@/lib/master-workflow/title-audio";
import { masterStepHref } from "@/lib/ui/master-steps";
import { cn } from "@/lib/utils";

const fr = { masterReceived };

const t = fr.masterReceived;

export type SourceListItem = {
  id: string;
  label: string;
  status: TitleAudioStatus;
};

/** What a title's dot says on the Source (title-audio.ts). */
export function sourceStateLabel(status: TitleAudioStatus): string {
  switch (status.source) {
    case "missing":
      return status.reopened ? t.state.reopened : t.state.missing;
    case "to_confirm":
      return t.state.toConfirm;
    case "confirmed":
      return t.state.confirmed;
    case "received":
      return status.master === "to_check" ? t.state.toCheck : t.state.checked;
  }
}

/** « 6 titres prêts · 1 à confirmer »: the Source of every title at once. */
export function SourceCounts({ items }: { items: SourceListItem[] }) {
  const { ready, toConfirm, missing } = sourceCounts(
    items.map((x) => x.status),
  );
  return (
    <p className="text-body-sm font-medium text-[color:var(--text-secondary)]">
      {t.counts(ready, toConfirm, missing)}
    </p>
  );
}

/**
 * The project's titles on the Source (subject 03, maquette « Sources
 * audio »), each with its state as a dot — never tabs to decipher; the one
 * shown is marked. One link per title, kept on the Source.
 */
export function SourceTitleList({
  projectId,
  items,
  activeId,
}: {
  projectId: string;
  items: SourceListItem[];
  activeId: string;
}) {
  const base = masterStepHref(projectId, "source");
  return (
    <nav aria-label={t.titles}>
      <ul className="flex flex-col gap-0.5">
        {items.map((item) => {
          const current = item.id === activeId;
          return (
            <li key={item.id}>
              <ViewLink
                href={`${base}?titre=${item.id}`}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "flex items-center justify-between gap-3 rounded-md px-3 py-2 text-body-sm transition-colors hover:bg-[var(--surface-soft)]",
                  current &&
                    "bg-[var(--surface-sunken)] font-semibold hover:bg-[var(--surface-sunken)]",
                )}
              >
                <span className="min-w-0 truncate">{item.label}</span>
                <StatusDot
                  tone={sourceTone(item.status)}
                  label={sourceStateLabel(item.status)}
                />
              </ViewLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
