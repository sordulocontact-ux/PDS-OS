import { Fragment } from "react";

import { ViewLink } from "@/components/ui/view-link";
import { masterReceived } from "@/lib/i18n/fr/master-received";
import {
  sourceReady,
  type TitleAudioStatus,
} from "@/lib/master-workflow/title-audio";
import { masterStepHref } from "@/lib/ui/master-steps";

const fr = { masterReceived };

const t = fr.masterReceived.groups;

export type SourceListItem = {
  id: string;
  label: string;
  status: TitleAudioStatus;
  // Its final vocals awaited (« Attendre » or « Anticiper »): confirmed,
  // but not ready for its mix final.
  awaited?: boolean;
};

type Group = keyof typeof t;

// What the Source still asks first, what is settled last.
const ORDER: Group[] = ["toConfirm", "missing", "awaited", "ready"];

/** Where a title stands on the Source, as sourceCounts counts it (a step
 * reopened on a received master: to confirm, never « sans fichier »), its
 * awaited vocals apart from the titles really ready. */
function groupOf(item: SourceListItem): Group {
  const s = item.status;
  if (s.source === "to_confirm" || (s.source === "missing" && s.reopened))
    return "toConfirm";
  if (s.source === "missing") return "missing";
  if (sourceReady(s) && item.awaited) return "awaited";
  return "ready";
}

/**
 * « À confirmer : Marée basse · Sans fichier : Velours · Prêt : Ciel bas »:
 * the Source of every title at once, each title named and leading to its
 * own Source, the one shown marked (Sacha, 29/11/2026: « on ne sait pas
 * c'est quel son et où le faire »). Never a bare count.
 */
export function SourceCounts({
  projectId,
  items,
  activeId,
}: {
  projectId: string;
  items: SourceListItem[];
  activeId: string | null;
}) {
  const base = masterStepHref(projectId, "source");
  const groups = ORDER.map((group) => ({
    group,
    items: items.filter((item) => groupOf(item) === group),
  })).filter((g) => g.items.length > 0);
  return (
    <p className="text-body-sm text-[color:var(--text-secondary)]">
      {groups.map(({ group, items: titles }, index) => (
        <Fragment key={group}>
          {index > 0 && " · "}
          {t[group]}
          {" : "}
          {titles.map((item, i) => (
            <Fragment key={item.id}>
              {i > 0 && ", "}
              {item.id === activeId ? (
                <b
                  aria-current="page"
                  className="font-semibold text-foreground"
                >
                  {item.label}
                </b>
              ) : (
                <ViewLink
                  href={`${base}?titre=${item.id}`}
                  className="font-medium text-foreground underline decoration-[color:var(--border-default)] underline-offset-2 hover:decoration-current"
                >
                  {item.label}
                </ViewLink>
              )}
            </Fragment>
          ))}
        </Fragment>
      ))}
    </p>
  );
}
