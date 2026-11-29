"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Fragment, useState, useTransition } from "react";

import { FormMessage } from "@/components/auth/form-message";
import {
  PlanItemRow,
  type PlanChoice,
} from "@/components/legal/plan/plan-item-row";
import { EmptyNote } from "@/components/shell/empty-state";
import { StepSection } from "@/components/shell/journey/step-section";
import { Button } from "@/components/ui/button";
import { FactRows } from "@/components/ui/fact-row";
import { Fold } from "@/components/ui/fold";
import { toast } from "@/components/ui/toast";
import { ToneCallout } from "@/components/ui/tone-callout";
import { legal } from "@/lib/i18n/fr/legal";
import { legalContracts } from "@/lib/i18n/fr/legal-contracts";
import { joinNames } from "@/lib/legal/contracts/decision-view";
import { demarcheOfItem } from "@/lib/legal/demarches/build";
import { launchLegalPlan } from "@/lib/legal/plan/actions";
import type { PlanRow } from "@/lib/legal/plan/queries";

const fr = { legal, legalContracts };

// The fiches of every incomplete person: one item, no démarche of its own
// (each person's fiche is the first step of their démarche).
const FICHES = "onboarding";

/**
 * The proposed plan (JUR-05), one line per démarche as the journey will
 * show it once launched (Sacha, 06/11/2026: « Sami Kader · fiche et
 * contrat », not the items grouped by kind): the immediate ones apart from
 * the dependent ones, each with what it holds or waits for, who answers for
 * it and by when; a click opens the fields. What launching creates is said
 * once and folded; then « Lancer le plan », the one human decision. The
 * server rebuilds the items; only these choices are sent. The shared
 * fiches follow the démarches: kept while one that needs them is kept.
 */
export function PlanForm({
  projectId,
  items,
  people,
  undecided = [],
}: {
  projectId: string;
  items: PlanRow[];
  people: Array<{ personId: string; name: string }>;
  // The people whose agreement is still to decide: the launch is refused
  // while one is left, so it is said before the click, each with the link
  // that opens their decision (audit du 29/11/2026).
  undecided?: Array<{ key: string; name: string }>;
}) {
  const t = fr.legal.plan;
  const d = t.demarches;
  const [choices, setChoices] = useState<Record<string, PlanChoice>>(() =>
    Object.fromEntries(
      items.map((item) => [
        item.key,
        { include: true, responsibleId: item.responsibleId, dueOn: item.dueOn },
      ]),
    ),
  );
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  const demarches = items.flatMap((item) => {
    const demarche = demarcheOfItem(item);
    return demarche ? [{ item, ...demarche }] : [];
  });
  const kept = (key: string) => choices[key]?.include ?? false;
  // The fiches stay while a démarche that needs them stays (or while
  // nothing else needs them: an incomplete person already under contract).
  const needFiches = items.filter((i) => i.dependsOn.includes(FICHES));
  const fichesKept =
    needFiches.length === 0 || needFiches.some((i) => kept(i.key));
  const titleOf = new Map(demarches.map((x) => [x.item.key, x.title]));
  // What a démarche waits for, among what is kept; a person's own fiche is
  // the first step of their démarche, not something it waits for.
  const waitsFor = (item: PlanRow) =>
    item.dependsOn.filter(
      (key) =>
        !(key === FICHES && item.kind === "contract") &&
        (key === FICHES ? fichesKept : kept(key)),
    );
  const sourceOf = (item: PlanRow) => {
    if (item.kind === "contract")
      return d.person(item.dependsOn.includes(FICHES));
    const waits = waitsFor(item);
    if (waits.length > 0)
      return d.after(
        waits
          .map((key) => (key === FICHES ? d.fiches : titleOf.get(key)))
          .join(", "),
      );
    return item.detail;
  };

  const launch = () =>
    startTransition(async () => {
      setError(null);
      const result = await launchLegalPlan(
        projectId,
        items.map((item) => ({
          key: item.key,
          ...choices[item.key],
          include: item.key === FICHES ? fichesKept : kept(item.key),
        })),
      );
      if (!result.ok) return setError(result.error);
      setOpenKey(null);
      // A toast only (PDS MIC 3, 06): the plan shows at once what to do
      // now, no banner over it.
      if (result.notice) toast.warning(result.notice);
      else if (result.done) toast.success(`${result.done}.`);
      router.refresh();
    });

  if (items.length === 0) return <EmptyNote>{t.nothing}</EmptyNote>;

  const section = (immediate: boolean) => {
    const rows = demarches.filter(
      (x) => (waitsFor(x.item).length === 0) === immediate,
    );
    if (rows.length === 0) return null;
    const s = immediate ? t.sections.immediate : t.sections.dependent;
    return (
      <StepSection title={s.title(rows.filter((x) => kept(x.item.key)).length)}>
        <FactRows>
          {rows.map(({ item, kind, title }) => (
            <PlanItemRow
              key={item.key}
              itemKey={item.key}
              kind={kind}
              title={title}
              source={sourceOf(item)}
              choice={choices[item.key]}
              people={people}
              open={openKey === item.key}
              onToggle={() =>
                setOpenKey((current) =>
                  current === item.key ? null : item.key,
                )
              }
              onChange={(choice) =>
                setChoices((current) => ({ ...current, [item.key]: choice }))
              }
            />
          ))}
        </FactRows>
      </StepSection>
    );
  };
  const created = items.filter((item) =>
    item.key === FICHES ? fichesKept : kept(item.key),
  );

  return (
    <div className="flex flex-col gap-3.5 modern:gap-4">
      {section(true)}
      {section(false)}
      <Fold
        className="mt-3.5"
        summary={
          <>
            {t.creates.title}
            <span className="font-medium text-[color:var(--text-tertiary)]">
              · {t.creates.aside}
            </span>
          </>
        }
      >
        <ul className="flex list-disc flex-col gap-1 pl-5 text-[length:var(--type-body-sm)] leading-[var(--type-body-sm-lh)]">
          {created.map((item) => (
            <li key={item.key}>
              {t.creates.line(
                titleOf.get(item.key) ?? item.label,
                t.creates.kind[item.kind],
              )}
            </li>
          ))}
        </ul>
        <p className="text-[length:var(--type-body-sm)] text-[color:var(--text-secondary)]">
          {t.creates.then}
        </p>
      </Fold>
      <div className="flex flex-col items-start gap-3">
        {undecided.length > 0 && (
          <ToneCallout tone="warning">
            {fr.legalContracts.agreements.plan.launchFirst(
              joinNames(undecided.map((u) => u.name)),
              undecided.length > 1,
            )}{" "}
            {undecided.map((u, index) => (
              <Fragment key={u.key}>
                {index > 0 && " · "}
                <Link
                  href={`?ouvrir=${encodeURIComponent(u.key)}`}
                  scroll={false}
                  className="font-medium underline underline-offset-2"
                >
                  {fr.legalContracts.agreements.plan.decideOf(u.name)}
                </Link>
              </Fragment>
            ))}
          </ToneCallout>
        )}
        <Button
          type="button"
          size="lg"
          disabled={pending}
          aria-busy={pending || undefined}
          onClick={launch}
        >
          {pending ? t.launching : t.launch}
        </Button>
        {error && <FormMessage kind="error">{error}</FormMessage>}
      </div>
    </div>
  );
}
