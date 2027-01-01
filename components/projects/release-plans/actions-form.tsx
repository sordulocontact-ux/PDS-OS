"use client";

import {
  caption,
  secondary,
} from "@/components/projects/release-plans/plan-classes";
import { usePlanDraft } from "@/components/projects/release-plans/plan-draft";
import { PlanImages } from "@/components/projects/release-plans/plan-images";
import { PageSection } from "@/components/shell/page-section";
import { Rows } from "@/components/ui/rows";
import { SavedTextArea } from "@/components/ui/saved-text-area";
import { Switch } from "@/components/ui/switch";
import { titleReleasePlans } from "@/lib/i18n/fr/title-release-plans";
import type { PlanAction } from "@/lib/projects/title-plan/build";
import type { ActionChoice } from "@/lib/projects/title-plan/model";
import { formatShortDate } from "@/lib/release/format";
import { cn } from "@/lib/utils";

const t = titleReleasePlans;
const a = t.sections.actions;
const f = t.forms.action;

const BLANK: ActionChoice = { include: true, text: "", visuals: [] };

/** « Actions » in place: on each line whether it is in the document, then
 * its page's text and images while it is. The title's own, then the
 * project's (targeted in the Marketing). */
export function ActionsForm() {
  const { plan } = usePlanDraft();
  const groups = [
    {
      title: a.dedicated,
      empty: a.noDedicated,
      actions: plan.actions.filter((x) => x.dedicated),
    },
    {
      title: a.global,
      empty: a.noGlobal,
      actions: plan.actions.filter((x) => !x.dedicated),
    },
  ];
  return (
    <PageSection id="plan-actions" title={a.title}>
      <div className="flex flex-col gap-5">
        {groups.map((group) => (
          <div key={group.title} className="flex flex-col gap-2">
            <h3 className={cn("text-sm", secondary)}>{group.title}</h3>
            {group.actions.length === 0 ? (
              <p className={caption}>{group.empty}</p>
            ) : (
              <Rows label={group.title}>
                {group.actions.map((action) => (
                  <ActionRow key={action.key} action={action} />
                ))}
              </Rows>
            )}
          </div>
        ))}
      </div>
    </PageSection>
  );
}

/** « Livrable · 12 févr. 2027 · Lina Haddad ». */
export function actionFacts(
  action: PlanAction,
  members: { personId: string; name: string }[],
): string {
  return [
    a.kinds[action.kind],
    action.date ? formatShortDate(action.date) : a.noDate,
    members.find((m) => m.personId === action.ownerId)?.name,
  ]
    .filter(Boolean)
    .join(" · ");
}

function ActionRow({ action }: { action: PlanAction }) {
  const { plan, config, write, run } = usePlanDraft();
  const choice = config.actions?.[action.key] ?? BLANK;
  // From the latest draft: another action may be saving at the same time.
  const patch = (change: Partial<ActionChoice>) => (now: typeof config) => ({
    actions: {
      ...(now.actions ?? {}),
      [action.key]: {
        ...(now.actions?.[action.key] ?? BLANK),
        ...change,
      },
    },
  });
  return (
    <li className="flex flex-col gap-3 px-5 py-4">
      <div className="flex items-center justify-between gap-3">
        <span className="flex min-w-0 flex-col gap-0.5">
          <span
            className={cn(
              "font-medium break-words",
              !choice.include && secondary,
            )}
          >
            {action.title}
          </span>
          <span className={caption}>{actionFacts(action, plan.members)}</span>
        </span>
        <span className="flex shrink-0 items-center gap-2.5">
          <span aria-hidden className={cn("hidden sm:inline", caption)}>
            {choice.include ? a.inDocument : a.outOfDocument}
          </span>
          <Switch
            id={`plan-action-${action.key}`}
            label={a.include(action.title)}
            checked={choice.include}
            onChange={(include) => run(patch({ include }))}
          />
        </span>
      </div>
      {choice.include && (
        <div className="flex flex-wrap items-start gap-2.5">
          <div className="min-w-60 flex-1">
            <SavedTextArea
              id={`plan-action-text-${action.key}`}
              label={f.textOf(action.title)}
              value={choice.text}
              maxLength={800}
              rows={1}
              placeholder={f.text}
              doneMessage={t.forms.saved}
              onSave={(text) => write(patch({ text }))}
            />
          </div>
          <PlanImages
            id={`plan-action-images-${action.key}`}
            label={f.imagesOf(action.title)}
            chosen={choice.visuals}
            max={5}
            button={t.forms.images.one}
            onChange={(visuals) => write(patch({ visuals }))}
          />
        </div>
      )}
    </li>
  );
}
