"use client";

import { useId, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { FieldFrame, useFormLayout } from "@/components/ui/form-layout";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { core } from "@/lib/i18n/fr/core";

const fr = { core };

/** A checkbox with its label and an optional hint under it, the whole line
 * clickable. Uncontrolled (`defaultChecked`, submitted under `name`) or
 * controlled (`checked` + `onChange`). In a modal (rows, FieldFrame) a yes /
 * no is a row « Label · Non | Oui » (Sacha 30/11/2026: « un oui / non se fait
 * au SegmentedControl »), submitted as the checkbox would be (`on` when yes). */
export function CheckboxField({
  name,
  label,
  hint,
  defaultChecked,
  checked,
  onChange,
  disabled,
  pick = false,
}: {
  name?: string;
  label: string;
  hint?: string;
  defaultChecked?: boolean;
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  // Shown ticked but fixed (a reserve that may not be left out).
  disabled?: boolean;
  // One item ticked in a list of things to choose (spends to attach, titles
  // concerned): stays a checkbox, never a « Non | Oui » row.
  pick?: boolean;
}) {
  const id = useId();
  const rows = useFormLayout() === "rows";
  const [own, setOwn] = useState(Boolean(defaultChecked));
  if (rows && !pick) {
    const yes = checked ?? own;
    const t = fr.core.forms.yesNo;
    return (
      <FieldFrame label={label} hint={hint}>
        {name && yes && <input type="hidden" name={name} value="on" />}
        {disabled ? (
          <span className="pt-2.5 text-sm">{yes ? t.yes : t.no}</span>
        ) : (
          <div>
            <SegmentedControl
              aria-label={label}
              options={[
                { value: "no", label: t.no },
                { value: "yes", label: t.yes },
              ]}
              value={yes ? "yes" : "no"}
              onChange={(value) => {
                const next = value === "yes";
                setOwn(next);
                onChange?.(next);
              }}
            />
          </div>
        )}
      </FieldFrame>
    );
  }
  return (
    <label htmlFor={id} className="flex cursor-pointer items-start gap-3">
      <Checkbox
        id={id}
        name={name}
        size="md"
        className="mt-0.5"
        defaultChecked={defaultChecked}
        checked={checked}
        disabled={disabled}
        onChange={onChange ? (e) => onChange(e.target.checked) : undefined}
      />
      <span className="flex flex-col gap-0.5">
        <span className="text-sm font-medium">{label}</span>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </span>
    </label>
  );
}
