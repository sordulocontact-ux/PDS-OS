"use client";

import { useState } from "react";

import { DelegateForm } from "@/components/legal/tracking/delegate-button";
import { FactRow, FactRows } from "@/components/ui/fact-row";
import { usePickListDone } from "@/components/ui/pick-list-context";
import { legal } from "@/lib/i18n/fr/legal";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import { cn } from "@/lib/utils";
import { formatDay } from "@/lib/utils/day";

const fr = { legal, legalDemarches };

type Owner = {
  projectId: string;
  itemId: string;
  label: string;
  responsibleId: string | null;
  responsibleName: string | null;
  dueOn: string | null;
  people: Array<{ personId: string; name: string }>;
};

/**
 * Who answers for a démarche and by when, as the Master shows a fact
 * (`FactRow change`): one row, « Changer » opens the delegation's form in
 * place under it (no modal), « Échéance dépassée » when it is late.
 */
export function DemarcheOwner({
  owner,
  overdue,
  quiet = false,
}: {
  owner: Owner;
  overdue: boolean;
  // A collective's open line or point (Sacha, 03/12/2026): one discreet
  // line of text under the step, not a card.
  quiet?: boolean;
}) {
  const t = fr.legalDemarches.launched;
  const value = [
    owner.responsibleName ?? fr.legal.plan.noResponsible,
    owner.dueOn ? t.due(formatDay(owner.dueOn)) : null,
  ]
    .filter(Boolean)
    .join(" · ");
  if (quiet)
    return <QuietOwner owner={owner} overdue={overdue} value={value} />;
  return (
    <FactRows>
      <FactRow
        label={fr.legalDemarches.responsible}
        value={value}
        source={fr.legal.plan.title}
        state={overdue ? { tone: "danger", label: t.state.overdue } : null}
        change={
          owner.people.length > 0
            ? { list: <OwnerForm owner={owner} />, defaultOpen: false }
            : null
        }
      />
    </FactRows>
  );
}

/** The form under the row, closed by the row once saved or cancelled. */
function OwnerForm({ owner }: { owner: Owner }) {
  const close = usePickListDone();
  return (
    <div className="pt-2">
      <DelegateForm
        projectId={owner.projectId}
        itemId={owner.itemId}
        label={owner.label}
        responsibleId={owner.responsibleId}
        dueOn={owner.dueOn}
        people={owner.people}
        onDone={close}
      />
    </div>
  );
}

/** « Lina Haddad · avant le sam. 13/02/2027 » in small grey text, the whole
 * line opening the delegation's form under it; a due date passed in red. */
function QuietOwner({
  owner,
  overdue,
  value,
}: {
  owner: Owner;
  overdue: boolean;
  value: string;
}) {
  const [open, setOpen] = useState(false);
  const t = fr.legalDemarches;
  const text = (
    <>
      {value}
      {overdue && (
        <span className="text-[color:var(--tone-danger-fg)]">
          {" · "}
          {t.launched.state.overdue}
        </span>
      )}
    </>
  );
  const line =
    "self-start text-[length:var(--type-caption)] leading-[var(--type-caption-lh)] text-[color:var(--text-secondary)]";
  if (owner.people.length === 0) return <p className={line}>{text}</p>;
  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        aria-expanded={open}
        aria-label={`${t.responsible} : ${value}`}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          line,
          "cursor-pointer rounded-sm text-left underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:underline",
        )}
      >
        {text}
      </button>
      {open && (
        <DelegateForm
          projectId={owner.projectId}
          itemId={owner.itemId}
          label={owner.label}
          responsibleId={owner.responsibleId}
          dueOn={owner.dueOn}
          people={owner.people}
          onDone={() => setOpen(false)}
        />
      )}
    </div>
  );
}
