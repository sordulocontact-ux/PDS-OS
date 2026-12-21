"use client";

import { IconPenWriting2, IconUsers2 } from "nucleo-sharp-essential";
import { useState } from "react";

import { FieldError } from "@/components/auth/form-message";
import { CallPrepForm } from "@/components/calls/prep/call-prep-form";
import { AnswerTiles } from "@/components/ui/answer-tiles";
import { StartChoices } from "@/components/ui/start-choices";
import { useTalkOpeningClose } from "@/components/ui/talk/tiles-opening";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import type { CallPrepDefaults } from "@/lib/calls/prep/types";
import { decisions } from "@/lib/i18n/fr/decisions";
import { marketingStrategy } from "@/lib/i18n/fr/marketing-strategy";
import { strategyJourney } from "@/lib/i18n/fr/strategy-journey";
import { routes } from "@/lib/auth/redirects";
import { startStrategyDirect } from "@/lib/strategy/actions/add-line";
import { cn } from "@/lib/utils";

const fr = { strategyJourney, marketingStrategy, decisions };

/**
 * The two ways in (proto stratEntry / prepGate « strat »): « Commencer la
 * stratégie » (straight on the 8 dimensions) and « Préparer un échange »
 * (the common call form, in the step). « Recommandé » on the one the code
 * chose (no reason under the cards, Sacha 03/12/2026). The form's « Revenir au choix » goes back to
 * the cards until the exchange is created (as the Cadrage, Sacha 29/10).
 * Once started directly (`started`), the cards stay while the strategy is
 * open: « Reprendre la stratégie » or an exchange after all — the way in
 * can always change, as the Cadrage's (Sacha 06/11/2026).
 *
 * `tiles`: the first screen of the Stratégie's conversation (Sacha
 * 17/12/2026), two tiles « Préparer un échange » / « Commencer
 * directement » as a question's answers; started, the second is the one
 * chosen and leads back to the Brief.
 */
export function StrategyStartWays({
  projectId,
  recommended,
  callDefaults,
  started = false,
  startedOn = null,
  tiles = false,
}: {
  projectId: string;
  recommended: "call" | "po";
  callDefaults: CallPrepDefaults;
  started?: boolean;
  // « 28/10 »: when it was started, said on « Reprendre la stratégie ».
  startedOn?: string | null;
  tiles?: boolean;
}) {
  const t = fr.strategyJourney.start;
  const [way, setWay] = useState<"call" | null>(null);
  const { pending, error, run } = useWriteSubmit(() => undefined, t.started);
  const startDirectly = () => run(() => startStrategyDirect(projectId));
  const po = started ? t.choices.resume : t.choices.po;
  const close = useTalkOpeningClose();

  if (way === "call")
    return (
      <CallPrepForm defaults={callDefaults} stay onBack={() => setWay(null)} />
    );

  const status = (
    <>
      {pending && (
        <p
          role="status"
          className="text-caption text-[color:var(--text-secondary)]"
        >
          {t.starting}
        </p>
      )}
      <FieldError id="strategy-start-error">{error ?? undefined}</FieldError>
    </>
  );

  if (tiles) {
    const m = fr.marketingStrategy.start;
    const advised = (way: "call" | "po") =>
      !started && recommended === way ? fr.decisions.start.recommended : null;
    return (
      <div className="flex flex-col gap-2" aria-busy={pending || undefined}>
        <AnswerTiles
          label={m.ask}
          tiles={[
            {
              key: "call",
              label: m.exchange,
              sub: advised("call"),
              icon: <IconUsers2 />,
              onSelect: () => setWay("call"),
            },
            {
              key: "po",
              label: m.direct,
              sub: startedOn
                ? t.choices.resume.startedOn(startedOn)
                : advised("po"),
              icon: <IconPenWriting2 />,
              pressed: started,
              onSelect: started ? () => close?.() : startDirectly,
            },
          ]}
        />
        {status}
      </div>
    );
  }

  return (
    <div
      // Started, « Continuer ou changer de départ » is a new section, set
      // apart from the step's title (as the Cadrage).
      className={cn("flex flex-col gap-2", started && "pt-6")}
      aria-busy={pending || undefined}
    >
      <StartChoices
        legend={started ? t.changeLegend : undefined}
        recommended={recommended}
        pending={pending ? "po" : null}
        choices={[
          {
            value: "po",
            title: po.title,
            body: po.body,
            badge: startedOn
              ? t.choices.resume.startedOn(startedOn)
              : undefined,
            // Started, its dimensions are where it resumes.
            ...(started
              ? { href: routes.projectStrategyStep(projectId, "dimensions") }
              : { onChoose: startDirectly }),
          },
          {
            value: "call",
            title: t.choices.call.title,
            body: t.choices.call.body,
            onChoose: () => setWay("call"),
          },
        ]}
      />
      {status}
    </div>
  );
}
