"use client";

import { Field } from "@/components/auth/field";
import type { TermControlProps } from "@/components/deals/terms/term-control";
import { useTermDraft } from "@/components/deals/terms/use-term-draft";
import { SegmentedControl } from "@/components/ui/segmented-control";
import type { TermValue } from "@/lib/deals/terms";
import { dealNegotiation } from "@/lib/i18n/fr/deal-negotiation";
import { deals } from "@/lib/i18n/fr/deals";

const t = dealNegotiation;

/** Yes or no, with « Oui » what it covers in a few words. */
export function TermYesNo({
  id,
  label,
  value,
  onChange,
  invalid,
  describedBy,
}: TermControlProps<TermValue<"yesno">>) {
  const { draft, setDraft, send } = useTermDraft(value, (v) => v?.detail ?? "");
  const give = (yes: boolean | null, detail: string) => {
    const next =
      yes === null ? null : { yes, detail: (yes && detail.trim()) || null };
    send(yes ? detail : "", next);
    onChange(next);
  };
  return (
    <div className="flex flex-wrap items-center gap-2 sm:justify-end">
      {value?.yes && (
        <span className="w-64 max-w-full">
          <Field
            id={id}
            name={id}
            label={t.detail}
            hideLabel
            autoComplete="off"
            maxLength={1000}
            placeholder={t.examples.detail}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={() =>
              draft.trim() !== (value.detail ?? "") && give(true, draft)
            }
            onKeyDown={(e) => {
              if (e.key !== "Enter") return;
              e.preventDefault();
              e.currentTarget.blur();
            }}
          />
        </span>
      )}
      <SegmentedControl<"yes" | "no">
        aria-label={label}
        aria-describedby={describedBy}
        value={value ? (value.yes ? "yes" : "no") : null}
        deselectable
        onChange={(next) => give(next === null ? null : next === "yes", draft)}
        options={[
          { value: "yes", label: deals.terms.yes },
          { value: "no", label: deals.terms.no },
        ]}
        className={invalid ? "border-error" : undefined}
      />
    </div>
  );
}
