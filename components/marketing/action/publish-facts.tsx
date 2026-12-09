import { IconCalendarDays, IconFilm } from "nucleo-sharp-essential";

import { IconMobile } from "@/components/icons/mobile";
import { ButtonRoll, buttonVariants } from "@/components/ui/button";
import { FactCard, FactCards } from "@/components/ui/fact-card";
import { FactSourceHint } from "@/components/ui/fact-source-hint";
import { designSteps } from "@/lib/i18n/fr/design-steps";
import { marketingActions } from "@/lib/i18n/fr/marketing-actions";
import type { PublishFacts as Facts } from "@/lib/marketing/actions/publish";
import type { MarketingAction } from "@/lib/marketing/actions/types";
import { formatDay } from "@/lib/utils/day";

import { PlatformsSlot } from "./platforms-slot";

const fr = { designSteps, marketingActions };

const t = fr.marketingActions;

/**
 * What a publication rests on (Sacha, 07/12/2026, proto ptPub): its day
 * (Brief de sortie), the platforms written in the Fiche (none for a cover;
 * an older Fiche without them: a slot the owner fills here), the delivered
 * file with « Télécharger ». PDS OS publishes nothing itself.
 */
export function PublishFacts({
  projectId,
  action,
  diffusion,
  facts,
  canFill,
}: {
  projectId: string;
  action: MarketingAction;
  diffusion: boolean;
  facts: Facts;
  canFill: boolean;
}) {
  return (
    <FactCards>
      <FactCard
        label={diffusion ? t.view.diffusionOn : t.view.publishOn}
        icon={IconCalendarDays}
        badge={<FactSourceHint label={t.action.source} />}
        value={
          action.date
            ? `${formatDay(action.date)}${action.offsetDays !== null ? `, ${t.jn(action.offsetDays)}` : ""}`
            : t.view.noDate
        }
      />
      {facts.platforms !== null &&
        (facts.platforms.length > 0 ? (
          <FactCard
            label={t.publish.platforms}
            icon={IconMobile}
            badge={<FactSourceHint label={t.publish.platformsSource} />}
            value={facts.platforms
              .map((p) => fr.designSteps.sheets.platformNames[p])
              .join(fr.designSteps.sheets.platformsJoin)}
          />
        ) : (
          <PlatformsSlot
            projectId={projectId}
            sheetId={facts.sheetId}
            canFill={canFill}
          />
        ))}
      {facts.file && (
        <FactCard
          label={t.publish.file}
          icon={IconFilm}
          value={facts.file.name}
          action={
            <a
              href={facts.file.url}
              target="_blank"
              rel="noopener noreferrer"
              download
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <ButtonRoll>{t.publish.download}</ButtonRoll>
            </a>
          }
        />
      )}
    </FactCards>
  );
}
