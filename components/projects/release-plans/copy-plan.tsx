"use client";

import { useState } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { usePlanDraft } from "@/components/projects/release-plans/plan-draft";
import { OptionSelect } from "@/components/projects/option-select";
import { CheckboxField } from "@/components/ui/checkbox-field";
import { DialogButton } from "@/components/ui/dialog-button";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { titleReleasePlans } from "@/lib/i18n/fr/title-release-plans";
import {
  copyPatch,
  copySources,
  PLAN_PARTS,
  partContent,
  type PlanCopySource,
  type PlanPart,
} from "@/lib/projects/title-plan/copy";
import { draftId } from "@/lib/projects/title-plan/model";

const c = titleReleasePlans.forms.copy;

/**
 * « Reprendre d'un autre titre » (Sacha, 01/01/2027: a PDS Mic has 7 to 11
 * titles, whose platforms and phases are often the same). Shown only when
 * another title's plan holds something to take.
 */
export function CopyPlanButton({ sources }: { sources: PlanCopySource[] }) {
  const { plan } = usePlanDraft();
  const offered = copySources(
    sources,
    plan.actions.map((x) => x.key),
  );
  if (offered.length === 0) return null;
  return (
    <DialogButton label={c.open} title={c.open}>
      {(close) => <CopyPlanForm sources={offered} onDone={close} />}
    </DialogButton>
  );
}

function CopyPlanForm({
  sources,
  onDone,
}: {
  sources: PlanCopySource[];
  onDone: () => void;
}) {
  const [titleId, setTitleId] = useState(sources[0].titleId);
  const source = sources.find((x) => x.titleId === titleId) ?? sources[0];
  return (
    <div className="flex flex-col gap-5">
      <OptionSelect
        id="plan-copy-title"
        name="title"
        label={c.title}
        items={Object.fromEntries(sources.map((x) => [x.titleId, x.label]))}
        defaultValue={sources[0].titleId}
        onValueChange={setTitleId}
      />
      {/* Another title: its own parts, ticked afresh. */}
      <CopyParts key={source.titleId} source={source} onDone={onDone} />
    </div>
  );
}

function CopyParts({
  source,
  onDone,
}: {
  source: PlanCopySource;
  onDone: () => void;
}) {
  const { plan, config, write } = usePlanDraft();
  const keys = plan.actions.map((x) => x.key);
  const parts = PLAN_PARTS.flatMap((part) => {
    const content = partContent(source.config, part, keys);
    return content.length === 0
      ? []
      : [
          {
            part,
            says:
              part === "actions"
                ? c.actions(content.length)
                : content.join(", "),
            // Something is already there: taken only if asked.
            replaces: partContent(config, part, keys).length > 0,
          },
        ];
  });
  const [ticked, setTicked] = useState<PlanPart[]>(
    parts.filter((x) => !x.replaces).map((x) => x.part),
  );
  const [tried, setTried] = useState(false);
  const { pending, error, run } = useWriteSubmit(onDone, c.done(source.label));
  return (
    <form
      noValidate
      className="flex flex-col gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        setTried(true);
        if (ticked.length === 0) return;
        run(() =>
          write((now) =>
            copyPatch({
              source: source.config,
              target: now,
              parts: ticked,
              actionKeys: keys,
              shown: new Set(plan.visuals.map((v) => v.key)),
              newId: draftId,
            }),
          ),
        );
      }}
    >
      <div role="group" aria-label={c.parts} className="flex flex-col gap-4">
        {parts.map(({ part, says, replaces }) => (
          <CheckboxField
            key={part}
            pick
            label={c.names[part]}
            hint={replaces ? `${says}. ${c.replaces}` : says}
            checked={ticked.includes(part)}
            onChange={(on) =>
              setTicked((list) =>
                on ? [...list, part] : list.filter((x) => x !== part),
              )
            }
          />
        ))}
      </div>
      <FormMessage kind="error">
        {error ?? (tried && ticked.length === 0 ? c.none : null)}
      </FormMessage>
      <DialogFormActions
        pending={pending}
        submitLabel={c.submit}
        onCancel={onDone}
      />
    </form>
  );
}
