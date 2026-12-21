import { ToneCallout } from "@/components/ui/tone-callout";
import { legalFormalities } from "@/lib/i18n/fr/legal-formalities";
import type {
  Creator,
  PhonoSplit,
  Publisher,
} from "@/lib/legal/formalities/definition";
import {
  bulletinShares,
  creatorName,
} from "@/lib/legal/formalities/participants";
import {
  sharingPreview,
  type SharingAlert,
} from "@/lib/legal/formalities/sharing-rule";
import { formatShare, shareOf } from "@/lib/legal/splits/shares";

const fr = { legalFormalities };

/**
 * The DEP and DR under the rubrique D (JUR-23): what each right holder gets
 * with the choice made, the alerts, and what the other choice would change
 * when it changes something. Computed by the code at every change.
 */
export function DepDrPreview({
  creators,
  publishers,
  split,
  choice,
  ruleId,
}: {
  creators: Creator[];
  publishers: Publisher[];
  split: PhonoSplit;
  choice: string;
  ruleId: string;
}) {
  const t = fr.legalFormalities.sharing;
  // One line per role of the bulletin, its Phono share derived from the
  // categories (retour d'Ibé du 02/11/2026).
  const derived = bulletinShares(creators, publishers, split);
  const people = {
    creators: creators.flatMap((c, i) =>
      derived.creators[i].map((line) => ({
        name: creatorName(c) || "—",
        quality: line.quality,
        phono: shareOf(line.phono),
      })),
    ),
    publishers: publishers.map((p, i) => ({
      name: p.name || "—",
      phono: shareOf(derived.publishers[i]),
    })),
    ruleId,
  };
  const follow = choice === "follow_phono";
  const shown = sharingPreview({ ...people, followPhono: follow });
  const other = sharingPreview({ ...people, followPhono: !follow });
  if (shown.lines.length === 0) return null;
  const share = (units: number | null) =>
    units === null ? t.notComputed : formatShare(units);
  const effects = shown.lines.flatMap((line, i) => {
    const o = other.lines[i];
    return [
      ...(line.dep !== o.dep
        ? [t.effect(line.name, t.columns.dep, share(line.dep), share(o.dep))]
        : []),
      ...(line.dr !== o.dr
        ? [t.effect(line.name, t.columns.dr, share(line.dr), share(o.dr))]
        : []),
    ];
  });
  const quality = (q: string) =>
    q === "publisher"
      ? t.publisher
      : (fr.legalFormalities.qualities as Record<string, string>)[q] || "—";

  return (
    // The shares only, one line per right holder, no card nor title (proto
    // « Épurée v3 », Sacha 21/12/2026); what DEP and DR are sits behind the
    // field's ⓘ. The other choice is said only when it changes something.
    <div className="flex flex-col gap-2">
      {shown.alerts.map((alert, i) => (
        <ToneCallout key={i} tone="warning">
          {alertText(alert, quality)}
        </ToneCallout>
      ))}
      <ul className="flex flex-col gap-1.5 text-body-sm">
        {shown.lines.map((line, i) => (
          <li
            key={i}
            className="flex flex-wrap items-baseline justify-between gap-x-4"
          >
            <span className="min-w-0 break-words">
              {line.name}
              <span className="text-[color:var(--text-tertiary)]">
                {" · "}
                {quality(line.quality)}
              </span>
            </span>
            <span className="tabular-nums">
              {t.columns.dep} {share(line.dep)} · {t.columns.dr}{" "}
              {share(line.dr)}
            </span>
          </li>
        ))}
      </ul>
      {effects.length > 0 && (
        <p className="text-caption text-muted-foreground">
          {t.effectIntro} {effects.join(" ; ")}.
        </p>
      )}
    </div>
  );
}

function alertText(
  alert: SharingAlert,
  quality: (q: string) => string,
): string {
  const a = fr.legalFormalities.sharing.alerts;
  switch (alert.kind) {
    case "phono_total":
      return a.phono_total(formatShare(alert.total));
    case "empty_category":
      return a.empty_category(
        fr.legalFormalities.sharing.categories[alert.category],
      );
    case "not_covered":
      return a.not_covered(alert.name, quality(alert.quality));
    case "unknown_rule":
      return a.unknown_rule;
  }
}
