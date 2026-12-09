import { FactSourceHint } from "@/components/ui/fact-source-hint";
import { ToneCallout } from "@/components/ui/tone-callout";
import { cn } from "@/lib/utils";
import { nestedCardClass } from "@/components/ui/nested-card";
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
 * « Aperçu des DEP et DR » under the rubrique D (JUR-23): what each right
 * holder gets of the DEP and DR with the choice made, the effect of the
 * other choice line by line, the alerts, the rule and its version, and that
 * a person confirms it. Computed by the code at every change.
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
    <section
      aria-labelledby="dep-dr-preview"
      className={cn(nestedCardClass, "flex flex-col gap-3")}
    >
      {/* What DEP and DR are, the rule and its version: behind the ⓘ
          (audit du Juridique du 04/12/2026, G6); one line per right holder,
          never a table of five columns (G2). */}
      <h4
        id="dep-dr-preview"
        className="flex items-center gap-1 text-body-md font-semibold"
      >
        {t.title}
        <FactSourceHint
          label={[
            t.intro,
            shown.rule ? t.rule(shown.rule.source) : null,
            t.confirm,
          ]
            .filter(Boolean)
            .join(" ")}
        />
      </h4>
      {shown.alerts.map((alert, i) => (
        <ToneCallout key={i} tone="warning">
          {alertText(alert, quality)}
        </ToneCallout>
      ))}
      <ul className="flex flex-col divide-y divide-[color:var(--border-hairline)]">
        {shown.lines.map((line, i) => (
          <li
            key={i}
            className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-2"
          >
            <span className="min-w-0 break-words">
              <span className="font-medium">{line.name}</span>
              <span className="text-[color:var(--text-secondary)]">
                {" · "}
                {quality(line.quality)}
              </span>
            </span>
            <span className="text-body-sm">
              {t.columns.phono} {share(line.phono)} · {t.columns.dep}{" "}
              {share(line.dep)} · {t.columns.dr} {share(line.dr)}
            </span>
          </li>
        ))}
      </ul>
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium">{t.effectTitle}</p>
        {effects.length === 0 ? (
          <p className="text-body-sm text-muted-foreground">{t.effectNone}</p>
        ) : (
          <>
            <p className="text-body-sm text-muted-foreground">
              {t.effectIntro}
            </p>
            <ul className="flex list-disc flex-col gap-0.5 pl-5 text-sm">
              {effects.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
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
